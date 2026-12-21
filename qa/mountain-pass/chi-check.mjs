import {spawn} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const output=process.env.QA_OUTPUT??path.dirname(fileURLToPath(import.meta.url));fs.mkdirSync(output,{recursive:true})
const base=process.env.GAME_URL??'http://127.0.0.1:7434/art-reboot.html'
const mobile=process.env.QA_MOBILE==='1'
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'youdu-chi-'))
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-pipe','--no-first-run','--disable-extensions','--disable-gpu','--mute-audio','--user-data-dir='+temp,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending=new Map(),problems=[],checks=[];let id=0,buffer=Buffer.alloc(0)
chrome.stdio[4].on('data',chunk=>{buffer=Buffer.concat([buffer,chunk]);let end;while((end=buffer.indexOf(0))!==-1){const event=JSON.parse(buffer.subarray(0,end).toString());buffer=buffer.subarray(end+1);if(event.id&&pending.has(event.id)){const p=pending.get(event.id);pending.delete(event.id);event.error?p.reject(Error(event.error.message)):p.resolve(event.result)}else if(event.method==='Runtime.exceptionThrown'||event.method==='Network.loadingFailed'&&!event.params.canceled||event.method==='Network.responseReceived'&&event.params.response.status>=400)problems.push(event)}})
function send(method,params={},sessionId){return new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});chrome.stdio[3].write(JSON.stringify({id:next,method,params,sessionId})+'\0')})}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function check(label,pass){checks.push({label,pass:!!pass});if(!pass)throw Error(label)}
const watchdog=setTimeout(()=>{chrome.kill();process.exit(2)},90000)
try{
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  const call=(method,params={})=>send(method,params,sessionId);await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Emulation.setDeviceMetricsOverride',{width:mobile?375:1440,height:mobile?812:900,deviceScaleFactor:1,mobile});if(mobile)await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
  const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value}
  const point=async selector=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error(${JSON.stringify('missing '+selector)});e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`)
  async function press(p){if(mobile)await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:1}]});else await call('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',buttons:1,clickCount:1})}
  async function release(p){if(mobile)await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await call('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',buttons:0,clickCount:1})}
  async function tap(selector){const p=await point(selector);await press(p);await release(p);await pause(100)}
  async function shot(name){await pause(180);const r=await call('Page.captureScreenshot',{format:'jpeg',quality:84});fs.writeFileSync(path.join(output,'1209-chi-'+name+(mobile?'-touch':'')+'.jpg'),Buffer.from(r.data,'base64'))}
  const url=new URL(base);url.searchParams.set('scene','chi');await call('Page.navigate',{url:url.href});for(let i=0;i<60&&!await ev('document.querySelector(".chi-approach")');i++)await pause(100)
  check('追赶只使用原画衍生整幅视频',await ev('document.querySelector(".chase-background").src.endsWith("inside-chi.webp")&&document.querySelector(".chase-video").src.endsWith("chi-chase-derived.mp4")&&!document.querySelector(".chase-red")&&!document.querySelector(".chase-black")'));if(!mobile)await ev('document.querySelector(".chase-video").play().catch(()=>{})');await pause(350);check('追赶视频实际解码',mobile||await ev('document.querySelector(".chase-video").videoWidth>0&&document.querySelector(".chase-video").currentTime>.1'));await shot('chase')
  await tap('[data-do=meet]');check('沿用触像CG且无独立神像',await ev('document.querySelector(".chi-contact-scene>img").src.endsWith("shrine-contact.webp")&&document.querySelectorAll(".chi-station").length===1&&document.querySelectorAll(".chi-station img").length===0&&!document.querySelector(".shrine-response video")'))
  await shot('shrine');await tap('.chi-station');await pause(1000)
  check('触碰神像进入原画灯海',await ev('document.querySelector(".chi-lamp-field").src.endsWith("chi-lamp-field-original.webp")&&document.querySelectorAll(".chi-glyph").length===3'))
  check('三种可辨认书形有不同大小与墨色',await ev('document.querySelectorAll(".chi-glyph span").length===3&&new Set(Array.from(document.querySelectorAll(".chi-glyph"),el=>getComputedStyle(el).width)).size===3&&new Set(Array.from(document.querySelectorAll(".chi-glyph"),el=>getComputedStyle(el).color)).size===3'))
  await ev('document.querySelector(".chi-lamp-ink-layer").decode()')
  check('原灯影位于文字前方形成遮挡',await ev('document.querySelector(".chi-lamp-ink-layer").naturalWidth>0&&Number(getComputedStyle(document.querySelector(".chi-lamp-ink-layer")).zIndex)>Number(getComputedStyle(document.querySelector(".chi-glyph")).zIndex)'))
  await pause(1000);check('普通难度也有红猫干扰',await ev('document.querySelector(".chi-redcat").classList.contains("running")&&document.querySelector(".chi-redcat").src.endsWith("fen-run-derived.webp")'))
  const oldTarget=await ev('document.querySelector(".chi-redcat").dataset.targetX')
  const fx=await ev('document.querySelector("#field").style.getPropertyValue("--fx")');const from=await point('#field'),to={x:from.x+100,y:from.y+60};await press(from);for(let i=1;i<=4;i++){const p={x:from.x+(to.x-from.x)*i/4,y:from.y+(to.y-from.y)*i/4};if(mobile)await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...p,id:1}]});else await call('Input.dispatchMouseEvent',{type:'mouseMoved',...p,button:'left',buttons:1})}await release(to);await pause(100)
  check('拖动真实移动探灯',fx!==await ev('document.querySelector("#field").style.getPropertyValue("--fx")'))
  if(!mobile)check('红猫追踪新的探照灯位置',oldTarget!==await ev('document.querySelector(".chi-redcat").dataset.targetX'))
  await shot('lamp-sea')
  const before=await ev('Array.from(document.querySelectorAll(".chi-glyph"),el=>el.style.left+","+el.style.top)');await tap('[data-do=chi-toggle]');check('可切换高难度',await ev('document.querySelector("#game").dataset.difficulty==="hard"&&document.querySelector("[data-do=chi-toggle]").getAttribute("aria-pressed")==="true"'))
  await pause(5600);const after=await ev('Array.from(document.querySelectorAll(".chi-glyph"),el=>el.style.left+","+el.style.top)');check('高难度让未找到的字移位',JSON.stringify(before)!==JSON.stringify(after))
  for(let i=0;i<25&&!await ev('document.querySelector(".chi-redcat").classList.contains("running")');i++)await pause(100)
  check('两档均为真实红猫跑场',await ev('document.querySelector(".chi-redcat").src.endsWith("fen-run-derived.webp")&&document.querySelector(".chi-redcat").classList.contains("running")&&document.querySelector("#field").classList.contains("cat-crossing")'))
  if(!mobile){
    await pause(3200)
    const departed=await ev('!document.querySelector("#field").classList.contains("cat-crossing") && getComputedStyle(document.querySelector(".chi-redcat")).opacity==="0"')
    check('红猫干扰后自动离开',departed)
  }
  await tap('[data-do=hint]');let lit=await ev('Array.from(document.querySelectorAll(".chi-glyph.lit:not(.taken)"),el=>el.dataset.glyph)');check('提示只照向未找到区域',lit.length>0);const first=lit[0];await tap('[data-glyph="'+first+'"]');check('找到一字后计数更新',await ev('document.querySelector("#count").textContent.trim()==="1 / 3"'))
  const fixedSelector='[data-glyph="'+first+'"]'
  const fixed=await ev(`document.querySelector(${JSON.stringify(fixedSelector)}).style.left+","+document.querySelector(${JSON.stringify(fixedSelector)}).style.top`);await pause(3900);check('已找到的字不移动',fixed===await ev(`document.querySelector(${JSON.stringify(fixedSelector)}).style.left+","+document.querySelector(${JSON.stringify(fixedSelector)}).style.top`))
  await tap('[data-do=chi-toggle]');for(let n=1;n<3;n++){await tap('[data-do=hint]');lit=await ev('Array.from(document.querySelectorAll(".chi-glyph.lit:not(.taken)"),el=>el.dataset.glyph)');if(!lit.length)throw Error('no lit glyph');await tap('[data-glyph="'+lit[0]+'"]')}
  check('三种痴字均可找到',await ev('document.querySelector("#count").textContent.trim()==="3 / 3"&&document.querySelector("[data-do=finish]")!==null'))
  check('收齐后难度锁定且保留返回操作',await ev('document.querySelector("[data-do=chi-toggle]").disabled'));await ev('document.querySelector("[data-do=chi-toggle]").click()');check('切换不会卡死或覆盖完成态',await ev('document.querySelector("[data-do=finish]")!==null&&document.querySelector("#count").textContent.trim()==="3 / 3"'));await tap('[data-do=finish]')
  check('回到同机位佛龛并复色',await ev('document.querySelector("#game").dataset.phase==="clear"&&document.querySelector(".restored-under").src.endsWith("chi-shrine-original.webp")&&document.querySelector(".restored-colour").src.endsWith("chi-scene.webp")&&document.querySelector(".colour-return")!==null&&!document.querySelector(".chi-lamp-flicker")&&!document.querySelector(".outcome video")'))
  await pause(2500);await shot('restored');check('桌面或触屏无浏览器资源错误',problems.length===0)
  await send('Target.closeTarget',{targetId})
}catch(error){problems.push(String(error));process.exitCode=1}
finally{clearTimeout(watchdog);fs.writeFileSync(path.join(output,'1209-chi-report'+(mobile?'-touch':'')+'.json'),JSON.stringify({url:base,mobile,checks,problems},null,2));console.log(JSON.stringify({mobile,checks:checks.length,problems:problems.length,last:checks.at(-1)}));chrome.kill()}
