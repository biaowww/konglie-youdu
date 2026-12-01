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
  const beforeOwner=await ownerStore()
  check('可停留的中文封面',await phase()==='title')
  await ev('document.fonts.ready')
  check('手写字体实际载入',await ev('document.fonts.check("40px 山中字")'))
  await tap('#sound')
  for(let i=0;i<100&&!await ev('document.querySelector("#climb-theme").currentTime>0.05');i++)await pause(80)
  check('四十八秒主题循环播放',await ev('document.querySelector("#climb-theme").loop && Math.abs(document.querySelector("#climb-theme").duration-48)<.01 && !document.querySelector("#climb-theme").paused'))
  await tap('[data-book]')
  check('看手记时音乐暂停',await ev('document.querySelector("#climb-theme").paused'))
  for(const id of ['people','knots','world','walk']){
    await tap('[data-topic="'+id+'"]');check('手记可查 '+id,(await content('.ink-entries')).length>40)
  }
  await tap('[data-desk=close]')
  if(mode==='borrow'){check('观众拥有空白物志',(await content('[data-cabinet]')).includes('0 / 8'))}
  await tap('[data-cabinet]')
  await ev('document.querySelector(".album-cover img").decode()');await take('album')
  await ev('Promise.all(Array.from(document.querySelectorAll(".specimens img"),el=>el.decode()))')
  check('两件旧物有独立器物正面',await ev('["relic-affidavit.webp","relic-tide.webp"].every(n=>Array.from(document.querySelectorAll(".specimens img"),e=>e.src).some(url=>url.endsWith(n)))'))
  await tap('[data-leave]')
  await go('start')
  check('开场六格仅显一格',await ev('document.querySelectorAll(".ink-panel").length===6&&document.querySelectorAll(".ink-panel.opened").length===1'))
  await ev('document.querySelector(".petting-cut").decode()');check('首格抚猫整玉和敲门同页',await ev('document.querySelector(".petting-cut").src.endsWith("jade-whole.webp") && document.querySelector(".petting-cut").getBoundingClientRect().width>30'));
  await filmPlayed('.reading');await take('opening')
  for(let i=0;i<6;i++)await go('next')
  await go('push');await go('listen');await go('walk')
  const actual=[]
  const solved=[]
  async function replay(){
    for(let i=0;i<actual.length;i++){
      check('重走 '+actual[i],await content('.return-copy h1')===actual[i])
      if(i+1<actual.length)await go('forward')
    }
    await go('leave-replay')
  }
  for(let stage=0;stage<5;stage++){
    check('山图完整可读',await ev('document.querySelectorAll(".landmark").length===8 && document.documentElement.scrollWidth===innerWidth'))
    if(!stage){check('墨点山路与五种图例',await ev('document.querySelector(".mountains").src.endsWith("dot-map.webp") && document.querySelectorAll(".dot-legend svg").length===5 && !document.querySelector(".landmark span")'));await take('map');device.layout=await ev('document.querySelector(".future-way").getAttribute("d")')}
    const restStage=mode==='late'?2:1
    const key=(stage===0?Number(mode==='wick'):stage===restStage?Number(mode==='slip'||mode==='late'):stage===3?Number(mode==='wick'):0)
    if(stage===1)check('第一条路限制后续可走地点',await ev('document.querySelectorAll(".landmark.ready").length')===(mode==='wick'?1:2))
    const landmark='.landmark.ready[data-do=route-'+key+']'
    actual.push((await ev('document.querySelector('+JSON.stringify(landmark)+').getAttribute("aria-label")')).slice(2))
    await tap(landmark)
    if(stage===4)break
    if(stage===restStage){
      check('安全节点不掉藏品',await phase()==='rest'&&!await exists('[data-relic]'))
      if(mode==='wick'||mode==='late'){await go('buy-wick');check('升级持久生效', (await content('.map-key small')).includes('稳焰灯'))}
      else if(mode==='wind'){await go('take-wind');check('交易风灯加两签', (await content('.map-key small')).includes('问路签 2')&&(await content('.map-key small')).includes('迎风'))}
      else if(mode==='borrow'){await go('borrow');check('借光到账',(await content('.map-key small')).includes('借光一次'))}
      else{check('不足两墨不能改灯',await ev('document.querySelector("[data-do=buy-wick]").disabled'));await go('buy-slip')}
      continue
    }
    const outer=await ev('document.querySelector(".crossing .grey").src')
    if(!stage){check('可触碰画中的神像',await exists('.shrine-insert'));await tap('.shrine-insert')}
    else await go('meet')
    await ev('document.querySelector(".clue-cut img").decode()')
    const inside=await ev('document.querySelector(".clue-cut img").src')
    check('表里采用独立画面',inside!==outer&&inside.includes('/inside-'))
    const kind=inside.match(/inside-([a-z]+)\.webp/)[1]
    await go('enter')
    if(kind==='chen'||kind==='man')await take(kind+'-puzzle')
    check('进入对应关卡绘景',await ev('Array.from(document.querySelectorAll("#field img,.trial-portrait img"),x=>x.src)').then(list=>list.includes(inside)))
    check('只在谜题里用签',await exists('[data-ask-slip]')&&!await exists('[data-relic]'))
    if(stage===0){
      const field=await content('#mini').catch(()=>content('#count'))
      await tap('[data-break]');await tap('[data-desk=shelf]');await tap('[data-desk=close]')
      check('暂退可接回同题',await phase()==='inner'&&(await content('#mini').catch(()=>content('#count')))===field)
      await tap('[data-book]');await tap('[data-topic=people]');await tap('[data-desk=close]')
    }
    const hard=(await content('[data-ask-slip]')).includes('险径')
    if(stage>=2)check('后程难度兑现',hard===(mode==='wind'))
    if(stage===0||((mode==='wind'||mode==='slip'||mode==='borrow')&&stage===2)){
      await tap('[data-ask-slip]')
      if(stage===0)check('用签即扣',await ev('document.querySelector("[data-ask-slip]").disabled'))
    }
    if(await exists('#field')){
      solved.push('痴')
      for(let i=0;i<3;i++){
        if(await ev('document.querySelector("[data-glyph=\\"'+i+'\\"]").disabled'))continue
        const from=await point('[data-glyph="0"]'),to=await point('[data-glyph="'+i+'"]')
        if(i)await drag(from,to)
        await tap('[data-glyph="'+i+'"]')
      }
      await go('finish')
    }else if(await exists('[data-claim]')){
      solved.push('嗔')
      await take('eaves')
      for(let n=0;n<2&&await phase()==='inner';n++){
        const proof=(await content('[data-claim]')).includes('瓦')?0:1
        await tap('[data-inspect="2"]');await tap('[data-proof="2"]');check('证据错误可恢复',(await content('.puzzle-note')).includes('回答不了'))
        await tap('[data-inspect="'+proof+'"]');await tap('[data-proof="'+proof+'"]')
      }
    }else if(await exists('.view-height')){
      solved.push('慢')
      const slider=await point('.view-height input')
      const left=await ev('document.querySelector(".view-height input").getBoundingClientRect().x+5')
      await press(left,slider.y);await release(left,slider.y);await pause(120)
      await tap('[data-track="0"]');await tap('[data-lead="2"]');check('顺序矛盾获反馈',(await content('.puzzle-note')).includes('绳'))
      const steps=(await content('.puzzle-head p')).includes('涨水')?[1,0,2]:[0,1,2]
      for(let n=0;n<3&&await phase()==='inner';n++)await tap('[data-lead="'+steps[n]+'"]')
    }else if(await exists('.tiles')){
      solved.push('疑')
      for(let n=0;n<4&&await phase()==='inner';n++){await tap('[data-tip]');await tap('.pointed')}
    }else{
      solved.push('贪')
      if(await exists('[data-drop]'))await tap('[data-drop]')
      const caught=new Set()
      for(let n=0;n<18&&await phase()==='inner';n++){
        const k=await ev('document.querySelector(".falling").dataset.item')
        if((k==='2'||k==='3')&&!caught.has(k)){caught.add(k);await tap('[data-catch]')}else await tap('[data-pass]')
      }
    }
    check('顺利解结 '+solved.at(-1),await phase()==='clear')
    await ev('document.querySelector(".outcome .story-art").decode()')
    check('结算镜头与线索不同',await ev('document.querySelector(".outcome .story-art").src')!==inside)
    if(kind!=='yi')check('关卡专属结果画',await ev('document.querySelector(".outcome .story-art").src.endsWith("/after-'+kind+'.webp")'))
    await filmPlayed('.outcome')
    await take('outcome-'+kind)
    check('墨钱按实际难度发放',(await content('.route-sign')).includes(hard?'2 枚':'1 枚'))
    if(await exists('[data-relic]')){await tap('[data-relic]');await take('card-front');await tap('[data-flip]');check('收藏翻面',await exists('.folio-card.turned'));await tap('[data-leave]')}
    check('旧物不抢占过关主操作',await exists('[data-do=onward]')&&!await exists('dialog[open]'))
    if(stage===2||stage===0&&mode==='wind'){
      await go('back');check('回望场景没有漂移猫影',!await exists('.ink-spirit'));await replay()
    }else await go('onward')
    if(solved.length===2){check('忿主人的夜班',await phase()==='fen');await go('walk')}
  }
  await go(mode==='wick'?'sit':'lend');await go('cross')
  for(let n=0;n<3;n++){
    if(n===2){
      check('合玉前出现断口近景',await ev('document.querySelector(".summit-pair i").style.backgroundImage.includes("jade-align.webp")'))
      await take('jade-alignment')
    }
    await tap('.touch-paper')
  }
  await filmPlayed('.peak-film');await take('summit');await go('homeward');await replay()
  check('卷尾停留且点题',await phase()==='colophon'&&!/[A-Za-z]/.test(await content('#game')))
  check('山路带回了家里的细节',(await content('[data-home-echo]')).length>20)
  if(await exists('[data-relic]')){await tap('[data-relic]');await tap('[data-flip]');check('卷尾拾物可翻面',await exists('.folio-card.turned'));await tap('[data-leave]')}
  await go('new-walk')
  check('重走保留山色而重置道具',await ev('document.querySelector(".map-key small").textContent.includes("问路签 1　墨钱 0")'))
  if(mode==='borrow'){
    check('访客不写本机玩家档',beforeOwner===await ownerStore())
    await tap('[data-break]');await tap('[data-desk=guest]');await tap('[data-desk=yes]')
    for(let i=0;i<100&&!await exists('[data-do=start]');i++)await pause(100)
    check('交棒从新封面与空册开始',await phase()==='title'&&(await content('[data-cabinet]')).includes('0 / 8'))
  }
  device.solved=solved;device.itinerary=actual
  await send('Target.closeTarget',{targetId})
}
const watchdog=setTimeout(()=>{console.error('QA timeout');chrome.kill();process.exit(2)},210000)
try{await play(false,0,'wind');await play(true,0,'wick');await play(false,5,'slip');await play(true,8,'borrow');await play(false,6,'late');if(new Set(report.devices.map(d=>d.layout)).size<2)throw Error('路网未更换');if(problems.length)throw Error('browser/network errors')}
catch(e){report.error=String(e);process.exitCode=1}
finally{clearTimeout(watchdog);fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({devices:report.devices.map(d=>({checks:d.checks.length,last:d.checks.at(-1),solved:d.solved})),problems,error:report.error}));chrome.kill()}
