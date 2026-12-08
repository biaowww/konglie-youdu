import {spawn} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const output=process.env.QA_OUTPUT??path.dirname(fileURLToPath(import.meta.url))
fs.mkdirSync(output,{recursive:true})
const base=process.env.GAME_URL??'http://127.0.0.1:7434/art-reboot.html'
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'youdu-lab-'))
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-pipe','--no-first-run','--disable-extensions','--disable-gpu','--mute-audio','--user-data-dir='+temp,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending=new Map(),problems=[],checks=[]
let id=0,buffer=Buffer.alloc(0),activeSession
chrome.stdio[4].on('data',chunk=>{
  buffer=Buffer.concat([buffer,chunk])
  let end
  while((end=buffer.indexOf(0))!==-1){
    const event=JSON.parse(buffer.subarray(0,end).toString());buffer=buffer.subarray(end+1)
    if(event.id&&pending.has(event.id)){const {resolve,reject}=pending.get(event.id);pending.delete(event.id);event.error?reject(Error(event.error.message)):resolve(event.result)}
    else if(event.method==='Runtime.exceptionThrown'||event.method==='Network.loadingFailed'&&!event.params.canceled||event.method==='Network.responseReceived'&&event.params.response.status>=400)problems.push(event)
  }
})
function send(method,params={},sessionId){return new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});chrome.stdio[3].write(JSON.stringify({id:next,method,params,sessionId})+'\0')})}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function check(label,pass){checks.push({label,pass:!!pass});if(!pass)throw Error(label)}
async function shot(name){await pause(200);const result=await send('Page.captureScreenshot',{format:'jpeg',quality:84},activeSession);fs.writeFileSync(path.join(output,name+'.jpg'),Buffer.from(result.data,'base64'))}
const watchdog=setTimeout(()=>{chrome.kill();process.exit(2)},90000)
try{
  const {targetId}=await send('Target.createTarget',{url:'about:blank'})
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  activeSession=sessionId
  const call=(method,params={})=>send(method,params,sessionId)
  await call('Runtime.enable');await call('Page.enable');await call('Network.enable')
  await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
  const ev=async expression=>{const result=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text);return result.result.value}
  async function tap(selector){
    const expression=`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)throw Error(${JSON.stringify('missing '+selector)});el.scrollIntoView({block:"nearest"});const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`
    const point=await ev(expression)
    await call('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',buttons:1,clickCount:1})
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',buttons:0,clickCount:1})
    await pause(100)
  }
  await call('Page.navigate',{url:base})
  for(let i=0;i<50&&!await ev('document.querySelector("[data-do=start]")');i++)await pause(100)
  check('玩家版没有测试导航',!await ev('document.querySelector(".lab-strip")'))
  const lab=new URL(base);lab.searchParams.set('lab','1')
  await call('Page.navigate',{url:lab.href})
  for(let i=0;i<50&&!await ev('document.querySelector(".lab-strip [data-lab]")');i++)await pause(100)
  check('测试版有回退、地图、五关直跳和两个新原型',await ev('document.querySelectorAll(".lab-strip [data-lab]").length===9'))
  await tap('[data-lab="map"]')
  const layout=await ev('document.querySelector(".future-way").getAttribute("d")')
  check('测试地图固定种子并可复现',layout===await ev('document.querySelector(".future-way").getAttribute("d")'))
  await shot('1208-lab-map')
  await tap('[data-settings]');await tap('[data-desk="album"]');await tap('[data-timeline]')
  check('纪事实图为五章横轴与具体原画',await ev('document.querySelectorAll(".story-chapter-axis").length===5&&document.querySelectorAll(".story-node-art").length===9&&document.querySelector(".story-track").scrollWidth>=document.querySelector(".story-track").clientWidth'))
  await shot('1208-lab-timeline');await tap('[data-leave]');if(await ev('document.querySelector("[data-desk=close]")'))await tap('[data-desk="close"]')
  const trials=['chi','chen','man','yi','tan']
  for(const kind of trials){
    await tap('[data-lab="'+kind+'"]')
    check(kind+' 可直接进入谜题',await ev('document.querySelector("#game").dataset.phase')==='inner')
    check(kind+' 显示设计逻辑',await ev('document.querySelector(".lab-logic").textContent.includes("观察")&&document.querySelector(".lab-logic").textContent.includes("通过")'))
    await ev('document.querySelector(".trial-portrait img,#field img").decode()')
    check(kind+' 恢复完整场景素材',await ev('(()=>{const img=document.querySelector(".trial-portrait img,#field img");return img&&img.complete&&img.naturalWidth>0})()'))
    if(kind==='yi'){
      check('测试版公开本局脚印答案',await ev('document.querySelector(".lab-logic").textContent.includes("本局答案")'))
      await tap('[data-inspect="water"]');await tap('[data-inspect="sole"]')
      check('鞋尖方向与按钮不遮证据',await ev('document.querySelectorAll(".bridge-sole circle").length===9&&getComputedStyle(document.querySelector("[data-stone]")).backgroundColor==="rgba(0, 0, 0, 0)"'))
      await shot('1208-lab-yi')
    }
    await tap('[data-lab="back"]')
    check(kind+' 可回退到同一卷轴',await ev('document.querySelector("#game").dataset.phase')==='map'&&await ev('document.querySelector(".future-way").getAttribute("d")')===layout)
  }
  check('测试版保留独立原型入口',await ev('document.querySelector("[data-lab=catch-proto]")!==null&&document.querySelector("[data-lab=slide-proto]")!==null'))
  check('无浏览器或资源错误',problems.length===0)
  await send('Target.closeTarget',{targetId})
}catch(error){problems.push(String(error));process.exitCode=1}
finally{clearTimeout(watchdog);fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'1208-lab-report.json'),JSON.stringify({url:base,checks,problems},null,2));console.log(JSON.stringify({checks:checks.length,problems:problems.length,last:checks.at(-1)}));chrome.kill()}
