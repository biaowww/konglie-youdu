import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const output = path.dirname(fileURLToPath(import.meta.url))
const url = process.env.GAME_URL ?? 'http://127.0.0.1:7331/dotted-trail/'
const temp = fs.mkdtempSync(path.join(os.tmpdir(),'youdu-qa-'))
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new','--remote-debugging-pipe','--no-first-run','--disable-extensions',
  '--disable-gpu','--mute-audio','--user-data-dir='+temp,'about:blank'
], {stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending = new Map()
const problems = []
const requests = new Map()
let counter=0, buffer=Buffer.alloc(0)
chrome.stdio[4].on('data',chunk=>{
  buffer=Buffer.concat([buffer,chunk])
  let end
  while((end=buffer.indexOf(0))!==-1) {
    const event=JSON.parse(buffer.subarray(0,end).toString())
    buffer=buffer.subarray(end+1)
    if(event.method==='Network.requestWillBeSent')requests.set(event.sessionId+':'+event.params.requestId,event.params.request.url)
    if(event.id && pending.has(event.id)) {
      const {resolve,reject}=pending.get(event.id);pending.delete(event.id)
      if(event.error) reject(Error(event.error.message)); else resolve(event.result)
    } else if(event.method==='Runtime.exceptionThrown' || (event.method==='Runtime.consoleAPICalled'&&event.params.type==='error') || (event.method==='Network.responseReceived' && event.params.response.status>=400) || (event.method==='Network.loadingFailed' && !event.params.canceled)) {
      problems.push({event:event.method,url:requests.get(event.sessionId+':'+event.params.requestId),detail:event.params.response?.url??event.params.exceptionDetails?.text??event.params.errorText??'console.error'})
    }
  }
})
function send(method,params={},sessionId) {
  const id=++counter
  return new Promise((resolve,reject)=>{
    pending.set(id,{resolve,reject});chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
  })
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const report={url,devices:[],problems}
async function play(mobile,seed,mode) {
  const {targetId}=await send('Target.createTarget',{url:'about:blank'})
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  const call=(method,params)=>send(method,params,sessionId)
  await call('Runtime.enable'); await call('Page.enable');await call('Network.enable')
  const width=mobile?375:1440,height=mobile?812:900
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile})
  if(mobile) await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
  const device={width,height,input:mobile?'touch':'mouse',checks:[]};report.devices.push(device)
  function check(label,value){device.checks.push({label,pass:!!value});if(!value)throw Error(label)}
  const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value}
  const point=async selector=>ev("(()=>{const el=document.querySelector("+JSON.stringify(selector)+");if(!el)throw Error('missing');el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()")
  const take=async name=>{await pause(240);const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(path.join(output,device.input+'-'+name+'.jpg'),Buffer.from(shot.data,'base64'))}
  const press=async(x,y)=>{
    if(mobile) await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]})
    else await call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1})
  }
  const release=async(x,y)=>{
    if(mobile) await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',buttons:0,clickCount:1})
  }
  const tap=async selector=>{const {x,y}=await point(selector);await press(x,y);await release(x,y);await pause(90)}
  async function drag(from,to) {
    await press(from.x,from.y)
    for(let i=1;i<=4;i++){
      const x=from.x+(to.x-from.x)*i/4,y=from.y+(to.y-from.y)*i/4
      if(mobile)await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y,id:1}]})
      else await call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,button:'left',buttons:1})
    }
    await release(to.x,to.y);await pause(80)
  }
  const phase=()=>ev('document.querySelector("#game").dataset.phase')
  const go=key=>tap('[data-do="'+key+'"]')
  const exists=s=>ev('!!document.querySelector('+JSON.stringify(s)+')')
  const content=s=>ev('document.querySelector('+JSON.stringify(s)+').textContent')
  async function filmPlayed(parent){
    const sel=parent+' video'
    if(mobile){check('静读模式等候点播',await ev('!document.querySelector('+JSON.stringify(sel)+').hasAttribute("src")'));await tap(parent+' .replay-wind')}
    for(let i=0;i<120;i++){
      if(await ev('document.querySelector('+JSON.stringify(sel)+').currentTime>.12'))break
      await pause(100)
    }
    check('短片实际解码 '+parent,await ev('document.querySelector('+JSON.stringify(sel)+').videoWidth>0 && document.querySelector('+JSON.stringify(sel)+').currentTime>.1'))
  }
  if(mobile)await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await call('Page.addScriptToEvaluateOnNewDocument',{source:'crypto.getRandomValues=a=>{a[0]='+seed+';return a}'})
  const ownerStore=()=>ev('JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith("youdu-")).sort())')
  const pageURL=new URL(url)
  if(mode==='borrow')pageURL.searchParams.set('seat','guest')
  await call('Page.navigate',{url:pageURL.href})
  for(let i=0;i<180&&!await exists('[data-do=start]');i++)await pause(100)
  await ev('localStorage.clear();localStorage.setItem("youdu-afterimages-cards-v1",JSON.stringify(["idol","chi","tide","sprig"]))')
  await call('Page.reload')
  for(let i=0;i<100&&!await exists('[data-cabinet]');i++)await pause(100)
  await tap('[data-cabinet]')
  check('四件旧收藏与本次拾得分开', (await content('.cab-caption')).includes('旧版沿用 4 件。本次拾得 0 件'))
  await tap('[data-piece=tide]')
  await tap('[data-flip]')
  check('原画卡框背面仍可读', (await content('.verso')).includes('水来时'))
  await take('legacy-card')
  await send('Target.closeTarget',{targetId})
}
const watchdog=setTimeout(()=>{console.error('QA timeout');chrome.kill();process.exit(2)},210000)
try{await play(true,19,'legacy');if(problems.length)throw Error('browser/network errors')}
catch(e){report.error=String(e);process.exitCode=1}
finally{clearTimeout(watchdog);fs.writeFileSync(path.join(output,'legacy.json'),JSON.stringify(report,null,2));console.log(report.error??'Legacy collection verified');chrome.kill()}
