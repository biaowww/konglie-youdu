import {spawn} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const output=process.env.QA_OUTPUT??path.dirname(fileURLToPath(import.meta.url));fs.mkdirSync(output,{recursive:true})
const base=process.env.GAME_URL??'http://127.0.0.1:7434/art-reboot.html'
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'youdu-casual-'))
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-pipe','--no-first-run','--disable-extensions','--disable-gpu','--mute-audio','--user-data-dir='+temp,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending=new Map(),problems=[],checks=[];let id=0,buffer=Buffer.alloc(0),session
chrome.stdio[4].on('data',chunk=>{buffer=Buffer.concat([buffer,chunk]);let end;while((end=buffer.indexOf(0))!==-1){const event=JSON.parse(buffer.subarray(0,end).toString());buffer=buffer.subarray(end+1);if(event.id&&pending.has(event.id)){const p=pending.get(event.id);pending.delete(event.id);event.error?p.reject(Error(event.error.message)):p.resolve(event.result)}else if(event.method==='Runtime.exceptionThrown'||event.method==='Network.loadingFailed'&&!event.params.canceled||event.method==='Network.responseReceived'&&event.params.response.status>=400)problems.push(event)}})
function send(method,params={},sessionId){return new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});chrome.stdio[3].write(JSON.stringify({id:next,method,params,sessionId})+'\0')})}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function check(label,pass){checks.push({label,pass:!!pass});if(!pass)throw Error(label)}
function matched(tiles){const found=new Set();for(let r=0;r<4;r++)for(let c=0;c<2;c++){const a=r*4+c;if(tiles[a]===tiles[a+1]&&tiles[a]===tiles[a+2]){found.add(a);found.add(a+1);found.add(a+2)}}for(let c=0;c<4;c++)for(let r=0;r<2;r++){const a=r*4+c;if(tiles[a]===tiles[a+4]&&tiles[a]===tiles[a+8]){found.add(a);found.add(a+4);found.add(a+8)}}return found}
function shifted(tiles,cell,key){const out=tiles.slice(),r=Math.floor(cell/4),c=cell%4;if(key==='ArrowLeft'||key==='ArrowRight'){const row=out.slice(r*4,r*4+4),d=key==='ArrowRight'?1:-1;for(let col=0;col<4;col++)out[r*4+(col+d+4)%4]=row[col]}else{const col=[out[c],out[c+4],out[c+8],out[c+12]],d=key==='ArrowDown'?1:-1;for(let row=0;row<4;row++)out[((row+d+4)%4)*4+c]=col[row]}return out}
const watchdog=setTimeout(()=>{chrome.kill();process.exit(2)},120000)
try{
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});session=sessionId
  const call=(method,params={})=>send(method,params,sessionId);await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
  const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails){console.error(expression,JSON.stringify(r.exceptionDetails));throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text)}return r.result.value}
  const point=async selector=>ev('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e)throw Error("missing");e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}})()')
  async function click(selector){const p=await point(selector);await call('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',buttons:1,clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',buttons:0,clickCount:1});await pause(90)}
  async function key(name){const code={ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40}[name];await call('Input.dispatchKeyEvent',{type:'keyDown',key:name,code:name,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code});await call('Input.dispatchKeyEvent',{type:'keyUp',key:name,code:name,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code});await pause(90)}
  async function shot(name){const r=await call('Page.captureScreenshot',{format:'jpeg',quality:84});fs.writeFileSync(path.join(output,name+'.jpg'),Buffer.from(r.data,'base64'))}
  const url=new URL(base);url.searchParams.set('lab','1');await call('Page.navigate',{url:url.href});for(let i=0;i<60&&!await ev('document.querySelector("[data-lab=catch-proto]")');i++)await pause(100)
  await click('[data-lab=catch-proto]');check('接物原型打开且有六件物件',await ev('document.querySelector("[data-prototype=catch]")&&document.querySelector("[data-left]").textContent==="6"'))
  await pause(400);const stage=await point('.catch-stage'),basket=await point('[data-basket]'),falling=await point('[data-falling]');const targetX=stage.left+stage.width*parseFloat(await ev('document.querySelector("[data-falling]").style.left'))/100
  await call('Input.dispatchMouseEvent',{type:'mousePressed',x:basket.x,y:basket.y,button:'left',buttons:1,clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:targetX,y:stage.bottom-35,button:'left',buttons:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:targetX,y:stage.bottom-35,button:'left',buttons:0,clickCount:1})
  for(let i=0;i<75&&!await ev('document.querySelector(".catch-slot[data-slot]")');i++)await pause(100)
  check('拖布囊能真实接到第一件旧物',await ev('document.querySelector(".catch-slot[data-slot] span")?.textContent==="旧鱼铃"'));await shot('1209-catch-prototype')
  const slot=await point('.catch-slot[data-slot]');await call('Input.dispatchMouseEvent',{type:'mousePressed',x:slot.x,y:slot.y,button:'left',buttons:1,clickCount:1});await pause(720);await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:slot.x,y:slot.y,button:'left',buttons:0,clickCount:1});await pause(100)
  check('长按能放下且不会要求复杂背包',await ev('document.querySelectorAll(".catch-slot.empty").length===3'));await click('[data-close]')
  await click('[data-lab=slide-proto]');check('滑动原型为四乘四墨块',await ev('document.querySelectorAll(".ink-tile").length===16'))
  const first=await point('[data-cell="0"]');await call('Input.dispatchMouseEvent',{type:'mousePressed',x:first.x,y:first.y,button:'left',buttons:1,clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:first.x+80,y:first.y,button:'left',buttons:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:first.x+80,y:first.y,button:'left',buttons:0,clickCount:1});await pause(100)
  check('整行拖动产生真实一步',await ev('document.querySelector("[data-moves]").textContent==="1"'));await click('[data-undo]');check('撤销恢复棋盘和步数',await ev('document.querySelector("[data-moves]").textContent==="0"'))
  const keys=['ArrowLeft','ArrowRight']
  for(let step=0;step<18&&!await ev('document.querySelector(".casual-body").classList.contains("slide-won")');step++){
    const tiles=await ev('Array.from(document.querySelectorAll(".ink-tile"),el=>Number(el.dataset.symbol))');let best={score:-1,total:-1,cell:0,key:'ArrowRight'}
    for(let r=0;r<4;r++)for(const name of keys){const cell=r*4,after=shifted(tiles,cell,name),found=matched(after);let target=0;found.forEach(i=>{if(after[i]===0)target++});if(target>best.score||target===best.score&&found.size>best.total)best={score:target,total:found.size,cell,key:name}}
    for(let c=0;c<4;c++)for(const name of ['ArrowUp','ArrowDown']){const cell=c,after=shifted(tiles,cell,name),found=matched(after);let target=0;found.forEach(i=>{if(after[i]===0)target++});if(target>best.score||target===best.score&&found.size>best.total)best={score:target,total:found.size,cell,key:name}}
    await click('[data-cell="'+best.cell+'"]');await key(best.key)
  }
  check('十八步内可完成六枚目标并自动接路',await ev('document.querySelector(".casual-body").classList.contains("slide-won")&&document.querySelector("[data-target]").textContent==="6"'));await shot('1209-slide-prototype')
  await click('[data-close]');await click('[data-lab=match-proto]')
  check('记忆配对原型有六枚墨牌',await ev('document.querySelectorAll(".memory-card").length===6'))
  await click('[data-index="0"]');await click('[data-index="4"]');check('同源墨形会成对保留',await ev('document.querySelector("[data-pairs]").textContent==="1"&&document.querySelectorAll(".memory-card[data-state=matched]").length===2'))
  await click('[data-index="1"]');await click('[data-index="2"]');await pause(720);check('不同墨形会重新盖上',await ev('document.querySelectorAll(".memory-card[data-state=closed]").length===4'))
  await click('[data-index="1"]');await click('[data-index="3"]');await click('[data-index="2"]');await click('[data-index="5"]');check('三对墨形均可完成',await ev('document.querySelector("[data-pairs]").textContent==="3"'));await shot('1222-match-prototype')
  await click('[data-close]');await click('[data-lab=echo-proto]');await click('[data-listen]');check('听声辨灯有真实声音任务',await ev('document.querySelector(".echo-layout")&&Number(document.querySelector(".casual-body").dataset.sound)===1'))
  for(let round=0;round<3;round++){
    const target=await ev('document.querySelector(".casual-body").dataset.sound')
    await click('[data-lamp="'+target+'"]')
    const score=await ev('Number(document.querySelector("[data-score]").textContent)')
    check('第 '+(round+1)+' 轮方向判断可完成',score===round+1)
    if(round<2)await click('[data-listen]')
  }
  await shot('1222-echo-prototype')
  check('原型无浏览器或资源错误',problems.length===0)
  await send('Target.closeTarget',{targetId})
}catch(error){console.error(error);problems.push(String(error));process.exitCode=1}
finally{clearTimeout(watchdog);fs.writeFileSync(path.join(output,'1209-casual-report.json'),JSON.stringify({url:base,checks,problems},null,2));console.log(JSON.stringify({checks:checks.length,problems:problems.length,last:checks.at(-1)}));chrome.kill()}
