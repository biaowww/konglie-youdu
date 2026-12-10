import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const output = process.env.QA_OUTPUT ?? path.dirname(fileURLToPath(import.meta.url))
fs.mkdirSync(output,{recursive:true})
const url = process.env.GAME_URL ?? 'http://127.0.0.1:7344/mountain-pass/'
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
      problems.push({event:event.method,url:requests.get(event.sessionId+':'+event.params.requestId),detail:event.params.response?.url??event.params.exceptionDetails?.exception?.description??event.params.exceptionDetails?.text??event.params.errorText??'console.error'})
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
  const wide=mobile&&mode==='wick';const width=mobile?(wide?812:375):1440,height=mobile?(wide?375:812):900
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile})
  if(mobile) await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
  const device={mode,seed,width,height,input:mobile?'touch':'mouse',checks:[]};report.devices.push(device)
  function check(label,value){device.checks.push({label,pass:!!value});if(!value)throw Error(label)}
  const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(expression+'\n'+(r.exceptionDetails.exception?.description??r.exceptionDetails.text));return r.result.value}
  const point=async selector=>ev("(()=>{const el=document.querySelector("+JSON.stringify(selector)+");if(!el)throw Error('missing');el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()")
  const take=async name=>{await pause(240);const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(path.join(output,mode+'-'+device.input+'-'+name+'.jpg'),Buffer.from(shot.data,'base64'))}
  const press=async(x,y)=>{
    if(mobile) await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]})
    else await call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1})
  }
  const release=async(x,y)=>{
    if(mobile) await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',buttons:0,clickCount:1})
  }
  const tap=async selector=>{if(!await exists(selector))throw Error('missing selector '+selector+' at '+await phase());const {x,y}=await point(selector);await press(x,y);await release(x,y);await pause(90)}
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
    if(!mobile)await ev('document.querySelector('+JSON.stringify(sel)+').play().catch(()=>{})')
    for(let i=0;i<200;i++){
      if(await ev('document.querySelector('+JSON.stringify(sel)+').currentTime>.12'))break
      await pause(100)
    }
    check('短片实际解码 '+parent,await ev('document.querySelector('+JSON.stringify(sel)+').videoWidth>0 && document.querySelector('+JSON.stringify(sel)+').currentTime>.1'))
  }
  if(mobile)await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await call('Page.addScriptToEvaluateOnNewDocument',{source:'crypto.getRandomValues=a=>{a[0]='+seed+';return a}'})
  const ownerStore=()=>ev('JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith("youdu-")&&!k.startsWith("youdu-audio-")).sort())')
  const pageURL=new URL(url)
  if(mode==='borrow')pageURL.searchParams.set('seat','guest')
  await call('Page.bringToFront')
  await call('Page.navigate',{url:pageURL.href})
  for(let i=0;i<180&&!await exists('[data-do=start]');i++)await pause(100)
  const beforeOwner=await ownerStore()
  check('顶栏只有两个图标按钮',await ev('document.querySelectorAll(".tools button").length===2 && document.querySelectorAll(".tools img").length===2'))
  await tap('[data-settings]');await tap('[data-desk=album]');check('设置打开透明扉页',await ev('document.querySelector(".album-cover img").src.endsWith("artist-card-cut.png")'))
  await tap('[data-timeline]');check('纪事按五个横轴章节排列',await ev('document.querySelectorAll(".story-chapter").length===5&&document.querySelectorAll(".story-chapter-axis").length===5&&document.querySelectorAll(".story-node").length===9&&Array.from(document.querySelectorAll(".story-node")).every((el,i)=>Number(el.dataset.order)===i)'))
  check('纪事九幅恢复具体原画且红猫同图',await ev('(()=>{const images=Array.from(document.querySelectorAll(".story-node-art"));return images.length===9&&images.every(img=>img.tagName==="IMG"&&img.src.includes("/assets/art-reboot/story-"))&&document.querySelector("[data-story=affidavit] img").src===document.querySelector("[data-story=fen] img").src})()'))
  check('同一阶段事件向上叠放',await ev('document.querySelector(".story-chapter").querySelectorAll(".story-node").length===2&&getComputedStyle(document.querySelector(".story-events")).flexDirection==="column-reverse"&&document.querySelector(".story-node[data-story=council]")!==null'))
  const collectionFull=(await content('[data-timeline]')).includes('9 / 9')
  await take('timeline-locked');await tap('[data-objects]');await tap('[data-leave]');if(await exists('[data-desk=close]'))await tap('[data-desk=close]')
  check('可停留的中文封面',await phase()==='title')
  await ev('document.fonts.ready')
  check('手写字体实际载入',await ev('document.fonts.check("40px 归山题字","空裂游渡") && getComputedStyle(document.querySelector("h1")).fontFamily.includes("归山题字")'))
  check('序章封面静音',await ev('document.querySelector("#climb-theme").paused && !document.querySelector("#climb-theme").currentSrc'))
  await tap('[data-settings]');await tap('[data-desk=guide]')
  for(const id of ['people','knots','world','walk']){
    await tap('[data-topic="'+id+'"]');check('手记可查 '+id,(await content('.ink-entries')).length>40)
  }
  await tap('[data-desk=close]')
  if(mode==='borrow'){
    await tap('[data-settings]');await tap('[data-desk=album]')
    check('观众拥有空白物志',(await content('.cab-caption')).includes('行囊还是空的'))
    await tap('[data-leave]')
  }
  await tap('[data-settings]');await tap('[data-desk=album]')
  await ev('document.querySelector(".album-cover img").decode()');await take('album')
  await ev('Promise.all(Array.from(document.querySelectorAll(".specimens img"),el=>el.decode()))')
  check('两件旧物有独立器物正面',await ev('["relic-affidavit-cut.png","relic-tide.webp"].every(n=>Array.from(document.querySelectorAll(".specimens img"),e=>e.src).some(url=>url.endsWith(n)))'))
  await tap('[data-leave]')
  let openingStory=''
  check('开玩前弹窗已关闭',!await exists('dialog[open]'))
  await go('start')
  for(let i=0;i<80&&!await ev('document.querySelector("#climb-theme").currentTime>.05');i++)await pause(80)
  check('开玩后四十八秒 Seedance 主题循环',await ev('document.querySelector("#climb-theme").currentSrc.endsWith("/climb-theme-seedance.flac")&&document.querySelector("#climb-theme").loop && Math.abs(document.querySelector("#climb-theme").duration-48)<.05 && !document.querySelector("#climb-theme").paused'))
  await tap('[data-settings]'); await tap('#music')
  check('只关音乐',await ev('document.querySelector("#climb-theme").paused&&document.querySelector("#effects").getAttribute("aria-pressed")==="true"'))
  await tap('#music');await tap('[data-desk=guide]')
  check('打开手记时音乐暂停',await ev('document.querySelector("#climb-theme").paused'))
  await tap('[data-desk=close]')
  check('开场六格仅显一格',await ev('document.querySelectorAll(".ink-panel").length===6&&document.querySelectorAll(".ink-panel.opened").length===1'))
  await ev('document.querySelector(".petting-cut").decode()');device.firstFrame=await ev(`({action:document.querySelector(".cut-0").dataset.action,pet:getComputedStyle(document.querySelector(".petting-cut")).display,door:getComputedStyle(document.querySelector(".cut-0 .panel-window>img:first-child")).display,video:getComputedStyle(document.querySelector(".cut-0 .gate-film")).display})`);check('首格任一时刻只显示一个画源',await ev(`(()=>{const first=document.querySelector(".cut-0");return['petting','door'].includes(first.dataset.action)&&Array.from(first.querySelectorAll('.panel-window>img,.panel-window>video')).filter(el=>{const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.05}).length===1})()`))
  await filmPlayed('.reading');check('敲门时不叠静帧或抚猫画面',await ev(`document.querySelector(".cut-0").dataset.action==='door' && getComputedStyle(document.querySelector(".petting-cut")).display==='none' && Array.from(document.querySelectorAll(".cut-0 .panel-window>img,.cut-0 .panel-window>video")).filter(el=>{const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.05}).length===1`))
  await take('opening')
  await tap('[data-settings]');await tap('#effects');await tap('[data-desk=close]');device.effectState=await ev('({themePaused:document.querySelector("#climb-theme").paused,themeSrc:document.querySelector("#climb-theme").currentSrc,foleyPaused:document.querySelector("#folio-foley").paused,effects:document.querySelector("#effects")?.getAttribute("aria-pressed"),preference:localStorage.getItem("youdu-audio-music"),ended:document.querySelector("#climb-theme").ended,time:document.querySelector("#climb-theme").currentTime,hidden:document.hidden,score:document.querySelector("#climb-theme").dataset.score,phase:document.querySelector("#game").dataset.phase})');check('可单独关拟音',await ev('document.querySelector("#folio-foley").paused && !document.querySelector("#climb-theme").paused'))
  await tap('[data-settings]');await tap('#effects');await tap('[data-desk=close]')
  await tap('.reading .replay-wind')
  for(let i=0;i<6;i++){
    if(i)await go('next')
    openingStory+=await content('.reading')
    for(let t=0;t<60&&!await ev('document.querySelector("#folio-foley").currentTime>.03');t++)await pause(70)
    check('本格拟音已解码 '+i,await ev('document.querySelector("#folio-foley").currentSrc.endsWith("folio-'+i+'.flac") && document.querySelector("#folio-foley").currentTime>.03'))
    check('两段原文在当前画格',await ev('document.querySelectorAll(".reading .folio-balloon").length===2 && (()=>{const a=document.querySelector(".reading .folio-lettering").getBoundingClientRect(),b=document.querySelector(".reading .panel-window").getBoundingClientRect();return a.top>=b.bottom-1 || a.left>=b.right-1})()'))
    if(i===5)check('序章预告五处心结',(await content('.reading')).includes('五处心结'))
    if(i===0||i===2||i===4)await take('bubble-'+i)
  }
  check('开场不提前揭示角色名与关系',!/[游渡忿隐]/.test(openingStory))
  await go('next')
  check('守门统一水彩长毛红猫',await ev('document.querySelector(".fen-frame img").src.endsWith("story-affidavit-v1.webp")&&!document.querySelector(".watch-response video")'))
  await take('gate')
  await go('push');await go('listen');await go('walk')
  const pathKind=mode==='slip'||mode==='late'?'bell':mode==='borrow'?'cord':'flame'
  check('开局三选一且有得有失',await ev('document.querySelectorAll(".origin-choice").length===3&&Array.from(document.querySelectorAll(".origin-choice span")).every(el=>el.textContent.length>5)'))
  check('开局没有货币或商店',!await ev('document.querySelector("#game").textContent.includes("墨钱")&&!document.querySelector("#game").textContent.includes("问路签")'))
  check('开局以观察者而非黑猫本人行动',await ev('!document.querySelector(".origin-intro").textContent.includes("你是")&&!document.querySelector(".origin-intro").textContent.includes("找渡")'))
  await take('origin');await go('path-'+pathKind)
  if(pathKind==='bell'){
    await tap('[data-settings]');await tap('[data-desk=album]')
    check('旧鱼铃只是开局收藏',await ev('document.querySelector(".cabinet").textContent.includes("鱼形旧铃")'))
    await tap('[data-leave]')
  }
  check('信物决定本程打法',await ev('document.querySelector("#game").dataset.path==="'+pathKind+'"'))
  const actual=[]
  const solved=[]
  let pigment=0,obtained=0
  let referenceVolume=0
  async function replay(){
    for(let i=0;i<actual.length;i++){
      check('重走 '+actual[i],await content('.return-copy h1')===actual[i])
      if(i+1<actual.length)await go('forward')
    }
    await go('leave-replay')
  }
  for(let stage=0;stage<11;stage++){
    check('山图完整可读',await ev('document.querySelectorAll(".landmark").length===22 && document.documentElement.scrollWidth===innerWidth'))
    check('复色按实得墨累加 · '+stage,await ev('Number(document.querySelector("[data-pigment]").dataset.pigment)')===pigment)
    check('山色只沿已解谜路线洇开',await ev('document.querySelectorAll(".map-paint mask").length')===solved.length)
    if(!stage){
      check('卷轴起点清晰且不叠猫头像',await ev('document.querySelector(".map-start svg")!==null&&getComputedStyle(document.querySelector(".traveller")).display==="none"&&document.querySelector(".traveller").getBoundingClientRect().width===0'))
      await ev('document.querySelector(".route-landscape").getBoundingClientRect().width>0')
      device.atlas=await ev('({terrain:document.querySelector(".route-landscape").dataset.terrain,paths:document.querySelector(".trail-bed").getAttribute("d").length,platforms:document.querySelectorAll(".path-terrace").length,scroll:{width:document.querySelector(".map-scroll").scrollWidth,client:document.querySelector(".map-scroll").clientWidth,paint:document.querySelector(".map-paint").getBoundingClientRect().width,css:getComputedStyle(document.querySelector(".map-paint")).width},unknown:document.querySelectorAll(".stop-memory").length,legends:document.querySelectorAll(".dot-legend svg").length})')
      check('路径本身就是卷轴地形',await ev('document.querySelector(".route-landscape").dataset.terrain==="walkable-paths" && !document.querySelector(".map-paint>img.mountains") && document.querySelector(".trail-bed").getAttribute("d").length>0 && document.querySelectorAll(".path-terrace").length===0 && document.querySelectorAll(".stop-memory").length===4 && document.querySelectorAll(".dot-legend svg").length===6'))
      check('横向卷轴从左侧起点可向右到达',await ev('document.querySelector(".map-scroll")!==null&&Array.from(document.querySelectorAll(".landmark.ready")).every(el=>el.dataset.node&&parseFloat(el.style.left)>parseFloat(document.querySelector(".map-start").style.left))'))
      if(mobile)check('手机卷轴确实可以横向滑动',await ev('document.querySelector(".map-scroll").scrollWidth>document.querySelector(".map-scroll").clientWidth+100'))
      check('可选节点有克制呼吸且终点更大',(mobile?await ev('getComputedStyle(document.querySelector(".landmark.ready .trail-mark")).animationName==="none"'):await ev('getComputedStyle(document.querySelector(".landmark.ready .trail-mark")).animationName==="node-breathe"'))&&await ev('document.querySelector(".stop-top .trail-mark").getBoundingClientRect().width>=40'))
      await take('map');device.layout=await ev('document.querySelector(".future-way").getAttribute("d")')
      for(let i=0;i<35;i++){referenceVolume=await ev('document.querySelector("#climb-theme").volume');if(Math.abs(referenceVolume-.33)<.008)break;await pause(100)}check('地图音乐音量基准',referenceVolume>.3)}
    const restStage=7
    const preferred=(stage===0?Number(mode==='wick'):stage===restStage?Number(mode==='slip'||mode==='late'):mode==='wind'||stage===3&&mode==='wick'?1:0)
    const key=await exists('.landmark.ready[data-do=route-'+preferred+']')?preferred:0
    if(stage===1)check('第一层后仍保留岔路',await ev('document.querySelectorAll(".landmark.ready").length')>=2)
    const landmark='.landmark.ready[data-do=route-'+key+']'
    if(mobile&&stage===9){device.bossMap=await ev('(()=>{const el=document.querySelector(".landmark.ready");el.scrollIntoView({block:"nearest"});const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{rect:{x:r.x,y:r.y,width:r.width,height:r.height},scrollY,hit:hit?.outerHTML.slice(0,300),viewport:{width:innerWidth,height:innerHeight},choices:document.querySelector(".map-key nav").textContent}})()');await take('boss-map')}
    actual.push((await ev('document.querySelector('+JSON.stringify(landmark)+').getAttribute("aria-label")')).slice(2))
    const forecast=(await content('.map-key nav [data-do=route-'+key+']')).includes('二墨')
    if(stage===0)device.firstRouteHit=await ev('(()=>{const el=document.querySelector('+JSON.stringify(landmark)+');el.scrollIntoView({block:"nearest"});const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{rect:{x:r.x,y:r.y,width:r.width,height:r.height},hit:hit?.outerHTML.slice(0,240),scroll:document.querySelector(".map-scroll").scrollLeft}})()')
    await tap(landmark)
    if(!mobile)check('游沿选中道路行走',await exists('.map-paint[data-walking]'))
    for(let n=0;n<40&&await phase()==='map';n++)await pause(60)
    device['arrival-'+stage]=await ev('({phase:document.querySelector("#game").dataset.phase,hidden:document.hidden,walking:document.querySelector(".map-paint")?.hasAttribute("data-walking"),dialog:!!document.querySelector("dialog[open]")})')
    check('抵达选中路标',await phase()!=='map')
    if(stage===10)break
    if(await phase()==='rest'){
      const solvedBeforeRest=solved.length
      if(await ev('document.querySelector(".story-copy").textContent.includes("未知节点")')){
        check('未知节点是一段轻量收集叙事',await ev('document.querySelector(".story-art").src.endsWith("story-council-v1.webp")'))
        await go('rested')
        check('未知事件不消耗解谜进度',solved.length===solvedBeforeRest&&await phase()==='map')
      }else{
        check('安全节点不掉藏品',!await exists('[data-relic]'))
        check('歇脚保留两盏灯叙事',await ev('document.querySelector(".story-copy").textContent.includes("两盏灯")&&document.querySelector(".story-art").src.endsWith("owner-shadow.webp")'))
        await take('echo');await go('rested')
      }
      continue
    }
    const bossRoute=await exists('[data-boss-intro]')
    const chiRoute=await exists('.chi-approach')
    let kind='',inside=''
    if(chiRoute){
      check('痴先展示原画衍生追赶CG',await ev('document.querySelector(".chase-background").src.endsWith("inside-chi.webp")&&document.querySelector(".chase-video").src.endsWith("chi-chase-derived.mp4")&&!document.querySelector(".chase-red")&&!document.querySelector(".chase-black")'))
      await go('meet')
      check('触碰神像沿用触像CG',await ev('document.querySelector(".chi-contact-scene>img").src.endsWith("shrine-contact.webp")&&document.querySelectorAll(".chi-station img").length===0'))
      inside=await ev('document.querySelector(".chi-contact-scene>img").src');kind='chi'
      await tap('.chi-station');await pause(1000)
    }else{
      const outer=await ev('document.querySelector(".crossing .grey")?.src')
      if(!stage){check('可触碰画中的神像',await exists('.shrine-insert'));await tap('.shrine-insert')}
      else await go('meet')
      await ev('document.querySelector(".clue-cut img").decode()')
      inside=await ev('document.querySelector(".clue-cut img").src')
      check('表里采用完整场景',bossRoute?inside.endsWith("story-affidavit-v1.webp"):inside!==outer&&inside.includes('/inside-'))
      kind=bossRoute?'boss':inside.match(/inside-([a-z]+)\.webp/)[1]
      check('未解线索保持灰阶',await ev('getComputedStyle(document.querySelector(".clue-cut img")).filter.includes("grayscale(1)")'))
      if(!stage){await filmPlayed('.shrine-response');await take('shrine')}
      await go('enter')
    }
    device['kind-'+stage]=kind
    await ev('Promise.all(Array.from(document.querySelectorAll("#field img,.trial-portrait img"),img=>img.decode()))')
    for(let i=0;i<100;i++){
      if(await ev('document.querySelector("#climb-theme").dataset.score==="puzzle"&&Math.abs(document.querySelector("#climb-theme").volume-'+referenceVolume*Math.pow(10,-10/20)+')<.012'))break
      await pause(100)
    }
    device['mix-'+stage]=await ev('({map:'+referenceVolume+',puzzle:document.querySelector("#climb-theme").volume,paused:document.querySelector("#climb-theme").paused,score:document.querySelector("#climb-theme").dataset.score,src:document.querySelector("#climb-theme").currentSrc})')
    check('使用解谜专属变奏 '+stage,await ev('document.querySelector("#climb-theme").dataset.score==="puzzle"&&document.querySelector("#climb-theme").currentSrc.endsWith("/puzzle-theme-seedance.flac")'))
    check('解谜音乐比地图低约十分贝 '+stage,await ev('Math.abs(document.querySelector("#climb-theme").volume-'+referenceVolume*Math.pow(10,-10/20)+')<.012'))
    if(!stage){
      check(kind==='chi'?'痴使用三种书形而非旧教学':'非古寺首关不凭空出现隐',kind==='chi'?await ev('document.querySelectorAll(".chi-glyph").length===3&&document.querySelectorAll(".chi-glyph span").length===3&&document.querySelector(".chi-variant-2 span")!==null'):!await exists('.first-gesture'))
      await take('inner-'+kind)
    }
    if(kind==='chen'||kind==='man')await take(kind+'-puzzle')
    if(bossRoute){
      device.bossScene={expected:inside,...await ev(`({
        phase:document.querySelector("#game").dataset.phase,
        clue:document.querySelector(".clue-cut img")?.src,
        images:Array.from(document.querySelectorAll(".trial-portrait img"),x=>x.src)
      })`)}
      check('终关只有一扇门且统一红猫',await ev('document.querySelector("#game").dataset.place==="守闩终关"&&!document.querySelector(".world-pair")&&document.querySelector(".boss-art").src.endsWith("story-affidavit-v1.webp")'))
    }
    check('进入对应关卡绘景',await ev('Array.from(document.querySelectorAll("#field img,.trial-portrait img"),x=>x.src)').then(list=>kind==='boss'?list.some(src=>src.endsWith("/story-affidavit-v1.webp")):kind==='chen'?list.some(src=>src.endsWith("/chen-scene-v1.webp")):kind==='yi'?list.some(src=>src.endsWith("/yi-bridge-v1.webp")):kind==='man'?list.some(src=>src.endsWith("/man-cooperation-v1.webp")):kind==='tan'?list.some(src=>src.endsWith("/tan-market-v1.webp")):kind==='chi'?list.some(src=>src.endsWith("/chi-lamp-field-original.webp")):list.includes(inside)))
    check('探灯只作为通用观察辅助',pathKind==='flame'?await exists('[data-ask-slip]')&&!await exists('[data-relic]'):!await exists('[data-ask-slip]'))
    if(stage===0){
      const field=await content('#mini').catch(()=>content('#count'))
      await tap('[data-break]');await tap('[data-desk=shelf]');await tap('[data-desk=close]')
      check('暂退可接回同题',await phase()==='inner'&&(await content('#mini').catch(()=>content('#count')))===field)
      await tap('[data-settings]');await tap('[data-desk=guide]');await tap('[data-topic=people]');await tap('[data-desk=close]')
    }
    const hard=(await ev('document.querySelector("#game").dataset.difficulty'))==='hard'
    check('难度与选路预告一致',hard===forecast)
    if(mode==='wind'&&stage===9)check('终关不靠付费降低难度',hard)
    if((stage===0||((mode==='wind'||mode==='slip'||mode==='borrow')&&stage===3))&&pathKind==='flame'){
      await tap('[data-ask-slip]')
      if(kind==='chi')check('痴提示只指区域不报字',await ev('document.querySelector("#guide-title").textContent.includes("这一带")&&!document.querySelector("[data-glyph].signed-target")'))
      else check('提示指向观察处',await exists('.signed-target'))
      check('提示不消耗货币',await ev('!document.querySelector("[data-ask-slip]").disabled'))
    }
    if(await exists('#field')){
      check('痴使用原画灯海与三种书形',await ev('document.querySelector(".chi-lamp-field").naturalWidth>0&&document.querySelectorAll(".chi-glyph").length===3&&document.querySelector(".chi-variant-0 span")!==null&&document.querySelector(".chi-variant-1 span")!==null&&document.querySelector(".chi-variant-2 span")!==null'))
      solved.push('痴')
      for(let n=0;n<3;n++){
        await tap('[data-do=hint]')
        const lit=await ev('Array.from(document.querySelectorAll(".chi-glyph.lit:not(.taken)"),el=>el.dataset.glyph)')
        if(!lit.length)throw Error('no currently lit chi glyph')
        await tap('[data-glyph="'+lit[0]+'"]')
        check('当前灯影可收回 '+(n+1),await ev('document.querySelector("#count").textContent.trim()==="'+(n+1)+' / 3"'))
      }
      await go('finish')
    }else if(await exists('[data-boss-stage]')){
      solved.push('忿')
      check('终关只有连续揭示',await ev('document.querySelector("#mini").dataset.bossStage==="listen"&&!document.querySelector("[data-door]")&&document.querySelector(".boss-art").src.endsWith("story-affidavit-v1.webp")'))
      if(pathKind==='flame'){
        await tap('[data-ask-slip]');check('终关提示只指观察方向',await ev('document.querySelector(".puzzle-note").textContent.includes("先听")&&document.querySelector(".signed-target")'))
      }else check('无探灯也能自行观察',!await exists('[data-ask-slip]'))
      await tap('[data-listen]')
      check('双扣后由玩家回应',await ev('document.querySelector("#mini").dataset.bossStage==="respond"'))
      await tap('[data-knock]')
      check('第一声后还不能听全回应',await ev('document.querySelector(".boss-stage").dataset.knocks==="1"&&!document.querySelector("[data-answer]")'))
      await pause(440);await tap('[data-knock]')
      check('第二声后允许听回应',await ev('document.querySelector(".boss-stage").dataset.knocks==="2"&&document.querySelector("#mini").dataset.bossStage==="answer"'))
      await pause(400)
      await tap('[data-answer]')
      check('听清后由玩家选择停手',await ev('document.querySelector("#mini").dataset.bossStage==="release"'))
      await take('boss-release')
      await tap('[data-release]')
      check('忿亲手抬闩才完成终关',await phase()==='clear')
    }else if(await exists('.chen-stage')){
      solved.push('嗔')
      check('嗔只有一幅完整场景',await ev('document.querySelectorAll(".chen-stage").length===1&&!document.querySelector(".world-pair")'))
      check('嗔原图等比无裁切',await ev('(()=>{const img=document.querySelector(".chen-art"),r=img.getBoundingClientRect();return img.naturalWidth===1536&&img.naturalHeight===864&&Math.abs(r.width/r.height-16/9)<.02&&img.src.endsWith("chen-scene-v1.webp")})()'))
      check('嗔不再出现里长',!await ev('document.querySelector("#game").textContent.includes("里长")'))
      for(const id of ['beam','paw','mouse'])await tap('[data-observe="'+id+'"]')
      check('观察后才出现行动选择',await ev('document.querySelector("#mini").dataset.stage==="plan"&&document.querySelectorAll("[data-action]").length===4'))
      await take('eaves-observation')
      if(hard){
        await tap('[data-action="guide"]')
        check('难关先引鼠会晃动',await ev('document.querySelector("#mini").dataset.mouseSafe==="false"&&document.querySelector(".puzzle-note").textContent.includes("先稳梁")'))
        await tap('[data-action="stabilize"]')
        check('稳梁改变现场',await ev('document.querySelector("#mini").dataset.stable==="true"&&document.querySelector(".chen-stage").dataset.stable==="true"'))
        await tap('[data-action="guide"]')
      }else{
        await tap('[data-action="release"]')
        check('鼠未脱险不能松爪',await ev('document.querySelector("#mini").dataset.mouseSafe==="false"&&document.querySelector("#game").dataset.phase==="inner"'))
        await tap('[data-action="guide"]')
      }
      check('小鼠实际离开瓦下',await ev('document.querySelector(".chen-art").src.endsWith("chen-mouse-safe-v1.webp")&&document.querySelector("#mini").dataset.mouseSafe==="true"'))
      if(await ev('document.querySelector("#mini").dataset.stable==="false"')){
        await tap('[data-action="release"]')
        check('梁未稳仍不能松爪',await ev('document.querySelector("#game").dataset.phase==="inner"&&document.querySelector(".puzzle-note").textContent.includes("没有稳住")'))
        await tap('[data-action="stabilize"]')
      }
      await take('eaves-release')
      await tap('[data-action="release"]')
      device.eavesDifficulty=hard
      check('梁稳鼠安后才放行',await phase()==='clear')
    }else if(await exists('.cooperation-scene')){
      solved.push('慢')
      check('没有独立水位滑块',!await exists('.view-height'))
      check('量高坪只有完整场景',await ev('document.querySelectorAll(".man-stage").length===1&&!document.querySelector(".world-pair")&&document.querySelector(".man-art").naturalWidth===1536&&document.querySelector(".man-art").naturalHeight===864'))
      check('不预先公布完整顺序',!await ev('document.querySelector(".puzzle-head p").textContent.includes("小鼠衔绳，游来系牢")'))
      check('先观察才显示动作',await ev(`document.querySelector('[data-lead="0"]').disabled`))
      await tap('[data-track="2"]');await tap('[data-lead="2"]');check('顺序矛盾获反馈',(await content('.puzzle-note')).includes('绳'))
      const steps=await ev('document.querySelector(".man-stage").dataset.weather')==='flood'?[1,0,2]:[0,1,2]
      device.manWeather=await ev('document.querySelector(".man-stage").dataset.weather')
      for(let n=0;n<3;n++){
        await tap('[data-track="'+steps[n]+'"]')
        await tap('[data-lead="'+steps[n]+'"]')
        if(n<2)check('协作第 '+(n+1)+' 步改变绳结',await ev('document.querySelector(".cooperation-scene").dataset.cooperation==="'+(n+1)+'"&&document.querySelectorAll(".rope-layer .rope-done").length==='+(n+1)))
        if(n===1)await take('cooperation')
      }
      device.manWeather??=await ev('document.querySelector(".cooperation-scene")?.dataset.weather??"completed"')
    }else if(await exists('.bridge-stage')){
      solved.push('疑')
      check('疑只有完整桥景且游不切换',await ev('document.querySelectorAll(".bridge-stage").length===1&&!document.querySelector(".world-pair")&&!document.querySelector("#game").textContent.includes("忿用肩")'))
      check('桥石保持原图比例',await ev('(()=>{const img=document.querySelector(".bridge-art"),r=img.getBoundingClientRect();return img.naturalWidth===1536&&img.naturalHeight===864&&Math.abs(r.width/r.height-16/9)<.02})()'))
      check('没有三连消除棋盘',!await exists('.tiles'))
      await tap('[data-inspect="water"]');await tap('[data-inspect="sole"]')
      if(hard)await tap('[data-inspect="wear"]')
      check('证据拼合后才可选石',await ev('document.querySelector("#mini").dataset.stage==="choose"&&document.querySelectorAll(".bridge-sole").length===3&&document.querySelectorAll(".bridge-sole circle").length===9&&document.querySelectorAll(".bridge-water").length===1'))
      if(hard)check('险径还要检查裂隙',await ev('document.querySelectorAll(".bridge-crack").length===2'))
      await take('yi-evidence')
      const correct=Number(await ev('document.querySelector(".bridge-stage").dataset.correct'))
      await tap('[data-stone="'+((correct+1)%3)+'"]')
      check('错误桥石可以退回',await ev('document.querySelector("#game").dataset.phase==="inner"&&document.querySelector(".puzzle-note").textContent.includes("退回")'))
      await tap('[data-stone="'+correct+'"]')
      check('湿痕与鞋印共同决定过桥',await phase()==='clear')
    }else if(await exists('.market-objects')){
      solved.push('贪')
      check('贪不再做接物反应测试',!await exists('.falling')&&!await exists('[data-catch]'))
      check('贪只有完整取舍场景',await ev('document.querySelector(".market-art").naturalWidth===1536&&document.querySelector(".market-art").naturalHeight===864&&!document.querySelector(".world-pair")'))
      const objects=await ev('Array.from(document.querySelectorAll("[data-object]"),el=>el.dataset.object)')
      for(const id of objects)await tap('[data-object="'+id+'"]')
      check('先听懂每件旧物',await ev('Array.from(document.querySelectorAll("[data-object]")).every(el=>el.dataset.inspected==="true")'))
      await take('tan-puzzle')
      const first=mode==='wind'?objects[0]:objects[1],second=mode==='wind'?objects[1]:objects[0]
      await tap('[data-object="'+first+'"]')
      check('只选一件纪念品',await ev('document.querySelectorAll("[data-object][data-chosen=true]").length===1'))
      await tap('[data-object="'+second+'"]')
      const selection=await ev('Array.from(document.querySelectorAll("[data-object]"),el=>({id:el.dataset.object,chosen:el.dataset.chosen}))')
      check('可以改选而不是凑关卡 buff',selection.find(item=>item.id===first)?.chosen==='false'&&selection.find(item=>item.id===second)?.chosen==='true')
      device.bag='1 件 / '+second
      await tap('[data-confirm]')
    }
    check('顺利解结 '+solved.at(-1),await phase()==='clear')
    if(kind==='chi'){
      check('痴回到同机位佛龛并复色',await ev('document.querySelector(".restored-under").src.endsWith("chi-shrine-original.webp")&&document.querySelector(".restored-colour").src.endsWith("chi-scene.webp")&&document.querySelector(".colour-return")!==null&&!document.querySelector(".outcome video")'))
    }else{
      await ev('document.querySelector(".outcome .story-art").decode()')
      if(kind==='boss')check('终关统一红猫形象',await ev('document.querySelector(".outcome .story-art").src.endsWith("story-affidavit-v1.webp")'))
      else if(kind==='yi')check('疑使用独立过关图',await ev('document.querySelector(".outcome .story-art").src.endsWith("after-yi-v1.webp")'))
      else check('关卡专属结果画',await ev('document.querySelector(".outcome .story-art").src.endsWith("after-'+kind+'.webp")'))
      if(kind==='boss'||kind==='yi')check('终关与疑不强制播放视频',await ev('!document.querySelector(".outcome video")'))
      else await filmPlayed('.outcome')
    }
    await take('outcome-'+kind)
    check('每结都有完整过场回声',kind==='boss'||await ev('document.querySelector(".story-copy>p").textContent.length>10&&!document.querySelector(".story-copy>p").textContent.includes("undefined")'))
    pigment+=hard?2:1
    check('本关新增墨量与累计山色',await ev('Number(document.querySelector("[data-pigment]").dataset.pigment)')===pigment&&await ev('document.querySelectorAll(".new-ink").length')===(hard?2:1))
    if(await exists('[data-relic]')){
      obtained++;await tap('[data-relic]');await take('card-front')
      check('卡面使用无框器物页不套纹饰',await ev('getComputedStyle(document.querySelector(".recto"),"::before").content==="none"&&getComputedStyle(document.querySelector(".recto")).boxShadow==="none"&&getComputedStyle(document.querySelector(".folio-card")).boxShadow==="none"'))
      check('终关步骤不套用场景比例',await ev('!document.querySelector(".boss-instruction")||getComputedStyle(document.querySelector(".boss-instruction")).aspectRatio==="auto"'))
      await tap('[data-flip]');check('收藏翻面',await exists('.folio-card.turned'))
      await tap('[data-story]');await ev('document.querySelector(".story-spread img").decode()')
      check('纪事恢复具体原画且不套第二层卡框',await ev('document.querySelectorAll(".story-spread mark").length<=2&&document.querySelector(".story-spread img").naturalWidth>0&&!document.querySelector(".story-spread .folio-card")'))
      check('纪事页面无横向溢出',await ev('document.querySelector(".cabinet").scrollWidth<=document.querySelector(".cabinet").clientWidth+1'));await take('story-page')
      await tap('[data-story-index]');check('拾得旧物解锁对应纪事',await ev('document.querySelectorAll(".story-node:not(:disabled)").length>=1'));await tap('[data-objects]');await tap('[data-leave]')
    }
    check('旧物不抢占过关主操作',await exists('[data-do=onward]')&&!await exists('dialog[open]'))
    if(stage===3||stage===7||stage===0&&mode==='wind'){
      await go('back');check('回望场景没有漂移猫影',!await exists('.ink-spirit'));await replay()
    }else await go('onward')
    if(solved.length===2){check('忿主人的夜班',await phase()==='fen');check('守门红猫保持同一水彩形象',await ev('document.querySelector(".fen-frame img").src.endsWith("story-affidavit-v1.webp")&&!document.querySelector(".watch-response")'));await go('walk')}
  }
  await go(mode==='wick'?'sit':'lend');await go('cross')
  check('山顶前仍不点名',await ev('!document.querySelector(".story-copy").textContent.includes("渡")&&!document.querySelector(".story-copy").textContent.includes("游")'))
  for(let n=0;n<3;n++){
    if(n===2){
      check('合玉前出现断口近景',await ev('document.querySelector(".summit-pair i").style.backgroundImage.includes("jade-align.webp")'))
      await take('jade-alignment')
    }
    await tap('.touch-paper')
  }
  check('最终重逢才揭示游渡关系',await ev('document.querySelector(".story-copy").textContent.includes("门后的人叫渡")&&document.querySelector(".story-copy").textContent.includes("黑猫叫游")&&document.querySelector(".story-copy").textContent.includes("养它的人")'))
  check('合玉切换独立终曲',await ev('document.querySelector("#climb-theme").currentSrc.endsWith("/reunion-coda-seedance.flac")&&!document.querySelector("#climb-theme").loop'))
  for(let i=0;i<25&&!await ev('document.querySelector("#climb-theme").volume>.3');i++)await pause(100)
  check('合玉音量展开',await ev('document.querySelector("#climb-theme").volume>.3'))
  await filmPlayed('.peak-film');await take('summit');await go('homeward')
  check('归途只留地点和镜次',await exists('.return-film')&&!await exists('.return-copy p'))
  await take('return')
  if(mode==='wind'){
    await go('pause-film'); const first=await content('.return-copy h1'); await pause(3380)
    check('归途能停步',await content('.return-copy h1')===first)
    await go('pause-film')
    const frames=Number((await content('.return-copy small')).split(' / ')[1])
    for(let i=0;i<frames*25&&await phase()==='replay';i++)await pause(200)
    device.replayEnd=await ev('({phase:document.querySelector("#game").dataset.phase,step:document.querySelector(".return-copy small")?.textContent,hidden:document.hidden,actions:document.querySelector(".turn-acts")?.textContent})')
    check('自动归途完整进入卷尾',await phase()==='colophon')
  }else if(mode==='late'){await go('skip-replay')}
  else await replay()
  device.colophon=await content('#game');device.colophonPhase=await phase()
  check('卷尾停留且点题',await phase()==='colophon'&&!/[A-Za-z]/.test(await content('#game')))
  check('未集齐者一程一张卡',collectionFull || obtained===1)
  check('卷尾能回封面、再攀或看归途',await exists('[data-do=home-cover]')&&await exists('[data-do=new-walk]')&&await exists('[data-do=look-back]'))
  await take('closing')
  check('山路带回了家里的细节',(await content('[data-home-echo]')).length>20)
  if(await exists('[data-relic]')){await tap('[data-relic]');await tap('[data-flip]');check('卷尾拾物可翻面',await exists('.folio-card.turned'));await tap('[data-leave]')}
  await go('new-walk')
  check('重开重新选择信物且无货币',await phase()==='path'&&await ev('document.querySelectorAll(".origin-choice").length===3&&!document.querySelector("#game").textContent.includes("墨钱")'))
  await go('path-'+pathKind)
  if(mode==='borrow'){
    check('访客不写本机玩家档',beforeOwner===await ownerStore())
    await tap('[data-break]');await tap('[data-desk=guest]');await tap('[data-desk=yes]')
    for(let i=0;i<100&&!await exists('[data-do=start]');i++)await pause(100)
    await tap('[data-settings]');await tap('[data-desk=album]')
    check('交棒从新封面与空册开始',await phase()==='title'&&(await content('.cab-caption')).includes('行囊还是空的'))
    await tap('[data-leave]')
  }
  else{
    await tap('[data-break]');await tap('[data-desk=exit]');await tap('[data-desk=yes]')
    check('可结束本程并停在静音封面',await phase()==='title'&&await ev('document.querySelector("#climb-theme").paused'))
  }
  device.solved=solved;device.itinerary=actual;device.gainedInk=pigment;device.cards=obtained
  await send('Target.closeTarget',{targetId})
}
const journeys=[[false,0,'wind'],[true,0,'wick'],[false,5,'slip'],[true,8,'borrow'],[false,6,'late']]
const selected=journeys.filter(([, , mode])=>!process.env.QA_MODE||process.env.QA_MODE===mode)
const watchdog=setTimeout(()=>{console.error('QA timeout');chrome.kill();process.exit(2)},420000)
try{
  if(!selected.length)throw Error('Unknown QA_MODE '+process.env.QA_MODE)
  for(const [mobile,seed,mode] of selected){await play(mobile,seed,mode);console.log('通过 '+mode)}
  if(selected.length===5){
    if(new Set(report.devices.map(d=>d.itinerary.join('→'))).size<3)throw Error('路线主题顺序未更换')
    const poisons=['痴','嗔','慢','疑','贪']
    if(report.devices.some(d=>poisons.some(k=>!d.solved.includes(k))||d.solved.at(-1)!=='忿'))throw Error('五毒或终关未全覆盖')
    if(new Set(report.devices.map(d=>d.bag).filter(Boolean)).size<2)throw Error('行囊方案未发生变化')
  }
  if(problems.length)throw Error('Browser/network errors')
}
catch(e){report.error=String(e);process.exitCode=1}
finally{clearTimeout(watchdog);fs.writeFileSync(path.join(output,'report-'+(process.env.QA_MODE||'all')+'.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({devices:report.devices.map(d=>({mode:d.mode,checks:d.checks.length,last:d.checks.at(-1),solved:d.solved})),problems,error:report.error}));chrome.kill()}
