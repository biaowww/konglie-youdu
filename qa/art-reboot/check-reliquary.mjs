import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const output = path.dirname(fileURLToPath(import.meta.url))
const url = process.env.GAME_URL ?? 'http://127.0.0.1:7326/ink-lab/'
const temp = fs.mkdtempSync(path.join(os.tmpdir(),'youdu-qa-'))
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new','--remote-debugging-pipe','--no-first-run','--disable-extensions',
  '--disable-gpu','--mute-audio','--user-data-dir='+temp,'about:blank'
], {stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending = new Map()
const problems = []
let counter=0, buffer=Buffer.alloc(0)
chrome.stdio[4].on('data',chunk=>{
  buffer=Buffer.concat([buffer,chunk])
  let end
  while((end=buffer.indexOf(0))!==-1) {
    const event=JSON.parse(buffer.subarray(0,end).toString())
    buffer=buffer.subarray(end+1)
    if(event.id && pending.has(event.id)) {
      const {resolve,reject}=pending.get(event.id);pending.delete(event.id)
      if(event.error) reject(Error(event.error.message)); else resolve(event.result)
    } else if(event.method==='Runtime.exceptionThrown' || (event.method==='Runtime.consoleAPICalled'&&event.params.type==='error') || (event.method==='Network.responseReceived' && event.params.response.status>=400) || (event.method==='Network.loadingFailed' && !event.params.canceled)) {
      problems.push({event:event.method,detail:event.params.response?.url??event.params.exceptionDetails?.text??event.params.errorText??'console.error'})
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
async function play(mobile) {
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
  if(mobile)await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await call('Page.navigate',{url})
  for(let i=0;i<240;i++){if(await ev('!!document.querySelector("[data-do=next]")'))break;await pause(100)}
  await ev('Promise.all(Array.from(document.images,img=>img.decode()))')
  await pause(550);await take('opening');check('入口可见、原画载入',await phase()==='comic')
  await tap('#sound');check('音效开关',await ev('document.querySelector("#sound").getAttribute("aria-pressed")==="true"'))
  check('开篇有双页六格，只有首格显墨',await ev('document.querySelectorAll(".folio-leaf").length===2 && document.querySelectorAll(".ink-panel").length===6 && document.querySelectorAll(".ink-panel.opened").length===1'))
  for(let i=1;i<6;i++){
    await tap('[data-do=next]')
    if(i===3){
      if(mobile){check('减少动态时初始静止',await ev('!document.querySelector("video").getAttribute("src")'));await tap('.replay-wind')}
      for(let n=0;n<120;n++){if(await ev('document.querySelector("video").currentTime>.15'))break;await pause(100)}
      check('Seedance 视频已实际解码推进',await ev('document.querySelector("video").videoWidth>0 && document.querySelector("video").currentTime>.15'))
    }
    check('逐格揭示保留第'+i+'格',await ev('document.querySelectorAll(".ink-panel.opened").length==='+ (i+1)))
  }
  await pause(580);await take('spread')
  await tap('[data-do=previous]')
  check('回看保留已显墨的六格',await ev('document.querySelectorAll(".ink-panel.opened").length===6 && document.querySelector(".reading").dataset.panel==="4"'))
  await tap('[data-do=next]')
  await tap('[data-do=next]')
  check('漫画读完进入开始页',await phase()==='title')
  await tap('[data-relic=idol]');await take('idol-front');await tap('[data-flip]');await pause(550);await take('idol-reverse')
  check('猫神像背面的空裂物记',await ev('document.querySelector(".turned .verso").textContent.includes("空裂")'))
  await tap('[data-index]');check('六件物志统一编目',await ev('document.querySelectorAll(".specimen").length===6'));await tap('[data-leave]')
  await tap('[data-do=start]');check('进入正式选路地图',await phase()==='map');await take('mountain')
  const done=new Set()
  for(let stage=0;stage<5;stage++){
    const links=await ev('Array.from(document.querySelectorAll(".landmark.ready"),b=>b.textContent)')
    check('当前可达地标 '+stage,links.length===(stage<3?2:1))
    const choice=mobile?links.length-1:0
    await tap('.landmark.ready[data-do=route-'+choice+']')
    if(stage===4)break
    if(stage===2){
      check('可选的歇脚事件',await phase()==='rest');await take('rest');await tap('[data-relic]');check('歇脚收获对应支线物件',await ev('!!document.querySelector(".folio-card")'));await tap('[data-leave]');await tap('[data-do=rested]');continue
    }
    check('抵达地标表世界',await phase()==='outer')
    const exterior=await ev('document.querySelector(".grey").src')
    await tap('[data-do=meet]')
    check('同一幅灰墨场景局部显色',await ev('document.querySelector(".across .stain").src')===exterior)
    await tap('[data-do=enter]')
    check('进入可操作的里世界',await phase()==='inner')
    if(await ev('!!document.querySelector("#field")')){
      done.add('chi')
  const number=()=>ev('document.querySelector("#count").textContent')
  const a=await point('[data-glyph="0"]'),b=await point('[data-glyph="1"]'),c=await point('[data-glyph="2"]'),wrong=await point('[data-glyph="3"]')
  await drag(a,wrong);await tap('[data-glyph="3"]');check('错认灯影保留进度',await number()==='0 / 3')
  await drag(wrong,a);check('拖动和松手不收字',await number()==='0 / 3')
  await tap('[data-glyph="0"]');check('首次收集触发忿',await ev('document.querySelector("#field").classList.contains("fen")'))
  await take('lamps')
  check('蓝色忿绘入当前场景',await ev('document.querySelector(".fen-plate").naturalWidth > 0 && parseFloat(getComputedStyle(document.querySelector(".fen-plate")).opacity) > 0'))
  await drag(a,b);await tap('[data-glyph="1"]');check('第二段声音',await number()==='2 / 3')
  await tap('[data-do=hint]');check('主动提示照向剩余真字',await ev('document.querySelector(\'[data-glyph="2"]\').classList.contains("lit")'))
  await drag(b,c);await tap('[data-glyph="2"]');check('三个字均由实际输入收回',await number()==='3 / 3')
  check('无横向溢出',await ev('document.documentElement.scrollWidth===innerWidth'))
      await tap('[data-do=finish]')
    }else if(await ev('!!document.querySelector(".tiles")')){
      done.add('yi');await take('bridge');await tap('[data-reset]')
      for(let i=0;i<3&&await phase()==='inner';i++){
        await tap('[data-tip]')
        const dir=await ev('Number(document.querySelector(".pointed").dataset.dir)')
        const selected=await point('[data-cell][aria-pressed=true]')
        if(i===0){const offset=[[-32,0],[32,0],[0,-32],[0,32]][dir];await drag(selected,{x:selected.x+offset[0],y:selected.y+offset[1]})}
        else await tap('[data-dir="'+dir+'"]')
        if(i===0)check('滑动整行或列触发真实消除',await phase()==='clear'||await ev('!document.querySelector("[data-score]").textContent.includes("　0 /")'))
      }
    }else{
      done.add('tan');await take('market');await tap('[data-pause]')
      await tap('[data-catch]')
      for(let n=0;n<8;n++){
        const k=await ev('document.querySelector(".falling").dataset.item')
        if(k==='2'||k==='3')break
        await tap('[data-pass]')
      }
      await tap('[data-catch]');check('袋满时忿托住落物',await ev('document.querySelector(".puzzle-note").textContent.includes("托住")'))
      await tap('[aria-label="放下大包袱"]')
      for(let n=0;n<12&&await phase()==='inner';n++){
        const k=await ev('document.querySelector(".falling").dataset.item')
        await tap(k==='2'||k==='3'?'[data-catch]':'[data-pass]')
      }
    }
    check('完成真实小游戏 '+links[choice],await phase()==='clear')
    if(stage===0){await tap('[data-relic]');await ev('document.querySelector(".folio-card img").decode()');await tap('[data-flip]');check('关卡掉落有图可翻面',await ev('document.querySelector(".folio-card.turned img").naturalWidth>0'));await tap('[data-leave]')}
    await tap('[data-do=back]')
    if(stage===0){await tap('[data-cabinet]');check('山图能重读已收物件',await ev('document.querySelectorAll("[data-piece]").length>=2'));await tap('[data-leave]')}
    check('走过的地标记入山图',await ev('document.querySelectorAll(".landmark.done").length')===stage+1)
  }
  check('本局解开三个不同心结',done.size===3)
  check('到达两界交界',await phase()==='summit')
  for(let i=0;i<3;i++)await tap('[data-do=join]')
  await take('reunion');check('三次触碰后玉合为一',await ev('document.querySelector(".story-art").src.endsWith("/reunited.webp")'))
  await tap('[data-do=again]');check('重走重置路线',await ev('document.querySelectorAll(".landmark.done").length===0&&document.querySelectorAll(".landmark.ready").length===2'))
  const savedCount=await ev('JSON.parse(localStorage.getItem("youdu-ink-lab-cards-v1")).length')
  await ev('localStorage.setItem("youdu-mountain-letters-v1",JSON.stringify(["yi"]))')
  await call('Page.reload',{})
  for(let i=0;i<100;i++){if(await ev('!!document.querySelector("[data-do=next]")'))break;await pause(100)}
  for(let i=0;i<6;i++)await tap('[data-do=next]')
  await tap('[data-do=start]');await tap('[data-cabinet]')
  check('刷新后收藏仍在且可读旧路笺',await ev('document.querySelectorAll("[data-piece]").length')>=savedCount&&await ev('!!document.querySelector("[data-piece=yi]")'))
  check('旧版收藏键原样保留',await ev('localStorage.getItem("youdu-mountain-letters-v1")')==='["yi"]')
  await send('Target.closeTarget',{targetId})
}
const watchdog=setTimeout(()=>{console.error('QA timeout');chrome.kill();process.exit(2)},180000)
try{await play(false);await play(true);if(problems.length)throw Error('browser/network errors')}
catch(e){report.error=String(e);process.exitCode=1}
finally{clearTimeout(watchdog);fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));chrome.kill()}
