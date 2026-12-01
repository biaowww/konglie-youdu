import {spawn} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const url=process.env.GAME_URL??'http://127.0.0.1:7432/listening.html'
const output=process.env.QA_OUTPUT??'/tmp/youdu-listening'
fs.mkdirSync(output,{recursive:true})
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'youdu-listening-'))
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-pipe','--no-first-run','--disable-extensions','--disable-gpu','--mute-audio','--user-data-dir='+temp,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending=new Map(),problems=[]
let counter=0,buffer=Buffer.alloc(0)
chrome.stdio[4].on('data',chunk=>{
  buffer=Buffer.concat([buffer,chunk]);let end
  while((end=buffer.indexOf(0))!==-1){
    const event=JSON.parse(buffer.subarray(0,end).toString());buffer=buffer.subarray(end+1)
    if(event.id&&pending.has(event.id)){const {resolve,reject}=pending.get(event.id);pending.delete(event.id);event.error?reject(Error(event.error.message)):resolve(event.result)}
    else if(event.method==='Runtime.exceptionThrown'||(event.method==='Runtime.consoleAPICalled'&&event.params.type==='error')||(event.method==='Network.responseReceived'&&event.params.response.status>=400))problems.push(event.params)
  }
})
function send(method,params={},sessionId){const id=++counter;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const report={url,checks:[],problems}
const check=(label,pass)=>{report.checks.push({label,pass:!!pass});if(!pass)throw Error(label)}
try{
  const {targetId}=await send('Target.createTarget',{url:'about:blank'})
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  const call=(method,params={})=>send(method,params,sessionId)
  const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value}
  await call('Runtime.enable');await call('Page.enable');await call('Network.enable')
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`window.__auditionTracks=[];const NativeAudio=window.Audio;window.Audio=function(...args){const audio=new NativeAudio(...args);window.__auditionTracks.push(audio);return audio};window.Audio.prototype=NativeAudio.prototype`})
  await call('Page.navigate',{url})
  for(let i=0;i<100&&!await ev('typeof document.querySelector("[data-scene=map]")?.onclick==="function"&&window.__auditionTracks.length===2');i++)await pause(100)
  const click=async selector=>{
    const {x,y}=await ev('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()')
    await call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1})
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',buttons:0,clickCount:1})
  }
  const theme='window.__auditionTracks.find(a=>a.src.endsWith("climb-piano.flac"))'
  const coda='window.__auditionTracks.find(a=>a.src.endsWith("reunion-coda.flac"))'
  check('点击前全部静音',await ev('window.__auditionTracks.every(a=>a.paused)'))
  await click('[data-scene=map]')
  for(let i=0;i<50&&!await ev(theme+'.currentTime>.1');i++)await pause(100)
  await pause(1050)
  report.mapVolume=await ev(theme+'.volume')
  check('地图主题实际播放',await ev(theme+'.currentTime>.1&&'+theme+'.loop'))
  check('地图使用基准音量',Math.abs(report.mapVolume-.33)<.01)
  await click('[data-scene=puzzle]');await pause(1200)
  report.puzzleVolume=await ev(theme+'.volume')
  check('解谜音量比地图低十分贝',Math.abs(report.puzzleVolume-report.mapVolume*Math.pow(10,-10/20))<.01)
  check('过渡没有切换曲目',await ev(theme+'.currentTime>1'))
  await click('[data-coda]')
  for(let i=0;i<50&&!await ev(coda+'.currentTime>.1');i++)await pause(100)
  check('合玉接管并暂停循环',await ev(theme+'.paused&&'+coda+'.currentTime>.1&&!'+coda+'.loop'))
  await click('[data-stop]');check('停止同时停两轨',await ev(theme+'.paused&&'+coda+'.paused'))
  await ev('document.querySelector("audio").play()')
  for(let i=0;i<50&&!await ev('document.querySelector("audio").currentTime>.1');i++)await pause(100)
  check('十二秒试听真实解码',await ev('document.querySelector("audio").currentTime>.1&&Math.abs(document.querySelector("audio").duration-12.064)<.1'))
  await click('[data-scene=map]');await pause(200)
  check('主题试听不叠放生成音频',await ev('document.querySelector("audio").paused'))
  await ev('document.querySelector("audio").play()')
  const {targetId:away}=await send('Target.createTarget',{url:'about:blank'})
  await send('Target.activateTarget',{targetId:away});await pause(150)
  report.hidden=await ev('document.hidden')
  check('离开页面即停止',await ev('document.hidden&&window.__auditionTracks.every(a=>a.paused)&&document.querySelector("audio").paused'))
  await send('Target.activateTarget',{targetId});await send('Target.closeTarget',{targetId:away})
  const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:86})
  fs.writeFileSync(path.join(output,'listening.jpg'),Buffer.from(shot.data,'base64'))
  await call('Emulation.setDeviceMetricsOverride',{width:375,height:812,deviceScaleFactor:1,mobile:true})
  check('手机试听页无横向溢出',await ev('document.documentElement.scrollWidth===innerWidth'))
  const touchShot=await call('Page.captureScreenshot',{format:'jpeg',quality:86})
  fs.writeFileSync(path.join(output,'listening-touch.jpg'),Buffer.from(touchShot.data,'base64'))
  if(problems.length)throw Error('浏览器或网络错误')
}catch(error){report.error=String(error);process.exitCode=1}
finally{fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));chrome.kill()}
