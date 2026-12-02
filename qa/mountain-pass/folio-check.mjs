import {spawn} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const url=process.env.GAME_URL??'http://127.0.0.1:7432/art-reboot.html'
const output=process.env.QA_OUTPUT??'/tmp/youdu-folio-check'
const phase=process.env.FOLIO_PHASE??'after'
const only=process.env.FOLIO_DEVICE
fs.mkdirSync(output,{recursive:true})
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'youdu-folio-'))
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
const report={url,phase,devices:[],problems}
try{
  for(const [width,height,mobile] of [[1440,900,false],[768,1024,false],[375,812,true],[812,375,true]]){
    if(only&&only!==`${width}x${height}`)continue
    const {targetId}=await send('Target.createTarget',{url:'about:blank'})
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
    const call=(method,params={})=>send(method,params,sessionId)
    const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value}
    await call('Runtime.enable');await call('Page.enable');await call('Network.enable')
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile})
    if(mobile){await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})}
    await call('Page.navigate',{url})
    for(let i=0;i<100&&!await ev('!!document.querySelector("[data-do=start]")');i++)await pause(100)
    const tap=async selector=>{
      const {x,y}=await ev('(()=>{const el=document.querySelector('+JSON.stringify(selector)+');el.scrollIntoView({block:"nearest"});const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()')
      if(mobile){await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
      else{await call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',buttons:0,clickCount:1})}
      await pause(180)
    }
    await tap('[data-do=start]');await pause(1900)
    const device={width,height,frames:[]};report.devices.push(device)
    for(let index=0;index<6;index++){
      const state=await ev(`(()=>{const first=document.querySelector('.cut-0'),visible=Array.from(first.querySelectorAll('.panel-window>img,.panel-window>video')).filter(img=>{const s=getComputedStyle(img);return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.05}).map(el=>({tag:el.tagName,src:el.getAttribute('src')}));const panel=document.querySelector('.ink-panel.reading'),frame=panel.querySelector('.panel-window').getBoundingClientRect();return{index:${index},action:first.dataset.action,visible,frameRatio:frame.width/frame.height,expectedRatio:Number(panel.dataset.ratio??(${index}===2?1:2)),videoState:Array.from(first.querySelectorAll('video')).map(v=>({opacity:getComputedStyle(v).opacity,className:v.className,current:v.dataset.current,time:v.currentTime})),nativeVideoControls:Array.from(document.querySelectorAll('video')).some(v=>v.controls)}})()`)
      state.layout=await ev(`(()=>{const leaves=Array.from(document.querySelectorAll('.folio-leaf')).filter(el=>el.getBoundingClientRect().width>0).map(el=>{const r=el.getBoundingClientRect();return{width:r.width,height:r.height}});return{equal:leaves.length===1||leaves.every(r=>Math.abs(r.width-leaves[0].width)<2&&Math.abs(r.height-leaves[0].height)<2),previewFull:Array.from(document.querySelectorAll('.ink-panel:not(.reading)')).every(panel=>{const r=panel.getBoundingClientRect(),w=panel.querySelector('.panel-window').getBoundingClientRect();return r.height<3||Math.abs(r.height-w.height)<=2})}})()`)
      state.width=width;state.height=height;device.frames.push(state)
      const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:86})
      fs.writeFileSync(path.join(output,`${phase}-${width}x${height}-${index}.jpg`),Buffer.from(shot.data,'base64'))
      if(index<5)await tap('[data-do=next]')
    }
    if(device.frames.some(frame=>frame.nativeVideoControls))throw Error('视频出现非预期原生控制条')
    await send('Target.closeTarget',{targetId})
  }
  const duplicates=report.devices.flatMap(device=>device.frames.filter(frame=>frame.index>0&&frame.visible.length!==1).map(frame=>({width:device.width,index:frame.index,visible:frame.visible})))
  const ratios=report.devices.flatMap(device=>device.frames.filter(frame=>Math.abs(frame.frameRatio-frame.expectedRatio)>.025).map(frame=>({width:device.width,index:frame.index,actual:frame.frameRatio,expected:frame.expectedRatio})))
  report.duplicates=duplicates;report.ratioMismatches=ratios
  report.layoutFailures=report.devices.flatMap(device=>device.frames.filter(frame=>!frame.layout.equal||!frame.layout.previewFull).map(frame=>({width:device.width,index:frame.index,...frame.layout})))
  if(duplicates.length||ratios.length||report.layoutFailures.length||problems.length)throw Error('漫画画面状态或比例验收失败')
}catch(error){report.error=String(error);process.exitCode=1}
finally{fs.writeFileSync(path.join(output,phase+'-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({phase,duplicates:report.duplicates,ratioMismatches:report.ratioMismatches,layoutFailures:report.layoutFailures,problems:problems.length,error:report.error}));chrome.kill()}
