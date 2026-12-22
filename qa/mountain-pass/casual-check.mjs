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
const watchdog=setTimeout(()=>{chrome.kill();process.exit(2)},180000)
try{
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});session=sessionId
  const call=(method,params={})=>send(method,params,sessionId);await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
  const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails){console.error(expression,JSON.stringify(r.exceptionDetails));throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text)}return r.result.value}
  const point=async selector=>ev('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e)throw Error("missing");e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}})()')
  async function click(selector){const p=await point(selector);await call('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',buttons:1,clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',buttons:0,clickCount:1});await pause(90)}
  async function shot(name){const r=await call('Page.captureScreenshot',{format:'jpeg',quality:84});fs.writeFileSync(path.join(output,name+'.jpg'),Buffer.from(r.data,'base64'))}
  const url=new URL(base);url.searchParams.set('lab','1');await call('Page.navigate',{url:url.href});for(let i=0;i<60&&!await ev('document.querySelector("[data-lab=catch-proto]")');i++)await pause(100)
  await click('[data-lab=catch-proto]')
  check('红猫顶端投掷且黑猫底端接取',await ev('document.querySelector(".thrower").src.endsWith("fen-run-derived.webp")&&document.querySelector("[data-player]").src.endsWith("you-mj-abstract.webp")'))
  check('接物没有背包管理且初始三条命',await ev('document.querySelector("[data-lives]").textContent==="3"&&!document.querySelector(".catch-slots")'))
  const stage=await point('.catch-stage');await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:stage.right-20,y:stage.bottom-25,button:'left',buttons:0})
  for(let i=0;i<65&&await ev('document.querySelector("[data-lives]").textContent==="3"');i++)await pause(100)
  check('漏接墨火会失去一条命',await ev('document.querySelector("[data-lives]").textContent==="2"'))
  await call('Input.dispatchMouseEvent',{type:'mousePressed',x:stage.left+stage.width*.5,y:stage.bottom-25,button:'left',buttons:1,clickCount:1})
  for(let i=0;i<400;i++){
    const x=Number(await ev('parseFloat(document.querySelector("[data-falling]").style.left)||50'))
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:stage.left+stage.width*x/100,y:stage.bottom-25,button:'left',buttons:1})
    const left=Number(await ev('document.querySelector("[data-left]").textContent'))
    if(!left)break
    await pause(160)
  }
  await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:stage.left+stage.width*.5,y:stage.bottom-25,button:'left',buttons:0,clickCount:1})
  for(let i=0;i<30&&!await ev('localStorage.getItem("youdu-prototype-best-catch")');i++)await pause(100)
  console.log('catchState',await ev('({left:document.querySelector("[data-left]").textContent,lives:document.querySelector("[data-lives]").textContent,caught:document.querySelector("[data-caught]").textContent,best:localStorage.getItem("youdu-prototype-best-catch"),note:document.querySelector(".casual-note").textContent})'))
  check('十二团墨火可完成并记录最佳用时',await ev('document.querySelector("[data-left]").textContent==="0"&&localStorage.getItem("youdu-prototype-best-catch")!==null'));await shot('1223-catch-prototype')
  await ev('localStorage.removeItem("youdu-prototype-best-catch")')
  await click('[data-close]');await click('[data-lab=catch-proto]')
  for(let i=0;i<220&&Number(await ev('document.querySelector("[data-lives]").textContent'))>0;i++)await pause(100)
  console.log('lossState',await ev('({lives:document.querySelector("[data-lives]").textContent,best:localStorage.getItem("youdu-prototype-best-catch"),note:document.querySelector(".casual-note").textContent})'))
  check('失败局不写最佳成绩',await ev('document.querySelector("[data-lives]").textContent==="0"&&localStorage.getItem("youdu-prototype-best-catch")===null'))
  await click('[data-close]');await click('[data-lab=match-proto]')
  check('记忆配对保留三对入门',await ev('document.querySelectorAll(".memory-card").length===6'))
  await click('[data-difficulty]');check('挑战增加为六对十二枚',await ev('document.querySelectorAll(".memory-card").length===12'))
  for(const pair of [[0,9],[1,10],[2,11],[3,6],[4,7],[5,8]]){await click('[data-index="'+pair[0]+'"]');await click('[data-index="'+pair[1]+'"]')}
  check('六对全部完成并记录最佳用时',await ev('document.querySelector("[data-pairs]").textContent==="6"&&localStorage.getItem("youdu-prototype-best-match")!==null'));await shot('1223-match-prototype')
  await click('[data-close]');await click('[data-lab=balance-proto]')
  check('玉衡称物有五个候选砝码',await ev('document.querySelectorAll(".weight").length===5'))
  await click('[data-weight="4"]');await click('[data-weight="5"]');await click('[data-confirm]')
  check('四加五让秤平衡并记录最佳用时',await ev('document.querySelector(".casual-note").textContent.includes("秤平")&&localStorage.getItem("youdu-prototype-best-balance")!==null'));await shot('1223-balance-prototype')
  await click('[data-close]');await click('[data-lab=path-proto]')
  await click('[data-cell="3"]');check('直接点终点不能通关',await ev('localStorage.getItem("youdu-prototype-best-path")===null&&document.querySelector(".casual-note").textContent.includes("左下")'))
  const cells=[]
  for(const index of [12,8,9,10,11,7,3])cells.push(await point('[data-cell="'+index+'"]'))
  await call('Input.dispatchMouseEvent',{type:'mousePressed',x:cells[0].x,y:cells[0].y,button:'left',buttons:1,clickCount:1})
  for(const cell of cells.slice(1)){await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:cell.x,y:cell.y,button:'left',buttons:1});await pause(35)}
  await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:cells.at(-1).x,y:cells.at(-1).y,button:'left',buttons:0,clickCount:1})
  console.log('pathState',await ev('({steps:document.querySelector("[data-steps]").textContent,note:document.querySelector(".casual-note").textContent,best:localStorage.getItem("youdu-prototype-best-path")})'))
  check('一笔避开裂石可接通并记录最佳用时',await ev('document.querySelector(".casual-note").textContent.includes("路接上")&&localStorage.getItem("youdu-prototype-best-path")!==null'));await shot('1223-path-prototype')
  check('四个原型无浏览器或资源错误',problems.length===0)
  await send('Target.closeTarget',{targetId})
}catch(error){console.error(error);problems.push(String(error));process.exitCode=1}
finally{clearTimeout(watchdog);fs.writeFileSync(path.join(output,'1223-casual-report.json'),JSON.stringify({url:base,checks,problems},null,2));console.log(JSON.stringify({checks:checks.length,problems:problems.length,last:checks.at(-1)}));chrome.kill()}
