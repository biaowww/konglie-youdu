import {spawn} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const url=process.env.GAME_URL??'http://127.0.0.1:7432/art-reboot.html'
const output=process.env.QA_OUTPUT??'/tmp/youdu-mount-review'
const phase=process.env.MOUNT_PHASE??'after'
fs.mkdirSync(output,{recursive:true})
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'youdu-mount-'))
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-pipe','--no-first-run','--disable-extensions','--disable-gpu','--mute-audio','--user-data-dir='+temp,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']})
const pending=new Map(),problems=[]
let counter=0,buffer=Buffer.alloc(0)
chrome.stdio[4].on('data',chunk=>{
  buffer=Buffer.concat([buffer,chunk])
  let end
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
  for(const [width,height] of [[1440,900],[375,812],[812,375]]){
    const {targetId}=await send('Target.createTarget',{url:'about:blank'})
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
    const call=(method,params={})=>send(method,params,sessionId)
    const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value}
    const tap=async selector=>{await ev('document.querySelector('+JSON.stringify(selector)+').click()');await pause(100)}
    const take=async name=>{await pause(220);const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:88});fs.writeFileSync(path.join(output,phase+'-'+width+'x'+height+'-'+name+'.jpg'),Buffer.from(shot.data,'base64'))}
    await call('Runtime.enable');await call('Page.enable');await call('Network.enable')
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900})
    await call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("youdu-dots-cards-v1",JSON.stringify(["idol","affidavit"]))'})
    await call('Page.navigate',{url})
    for(let i=0;i<100&&!await ev('!!document.querySelector("[data-cabinet]")');i++)await pause(100)
    const device={width,height,cards:[],mounts:{}};report.devices.push(device)
    await tap('[data-cabinet]');await take('index')
    for(const id of ['idol','affidavit']){
      await tap('[data-piece="'+id+'"]')
      device.mounts[id]=await ev('document.querySelector(".card-view").dataset.mount')
      if(device.mounts[id]!=='paper')throw Error('默认装裱不是暖纸 '+id)
      for(const mount of ['paper','ink']){
        await ev('document.querySelector(".card-view").dataset.mount='+JSON.stringify(mount))
        const image=await ev('(()=>{const img=document.querySelector(".recto>img"),card=document.querySelector(".folio-card").getBoundingClientRect(),r=img.getBoundingClientRect();return{loaded:img.complete&&img.naturalWidth>0,inside:r.left>=card.left&&r.right<=card.right&&r.top>=card.top&&r.bottom<=card.bottom}})()')
        if(!image.loaded||!image.inside)throw Error('卡面图片未加载或出界 '+id)
        await take(id+'-'+mount)
      }
      await tap('[data-flip]')
      if(!await ev('document.querySelector(".folio-card").classList.contains("turned")'))throw Error('卡背未翻开 '+id)
      await take(id+'-back');await tap('[data-flip]');await tap('[data-index]')
      device.cards.push(id)
    }
    await tap('[data-leave]')
    if(await ev('document.querySelector("#climb-theme").currentTime>0'))throw Error('未开始游戏却播放音乐')
    await send('Target.closeTarget',{targetId})
  }
  if(problems.length)throw Error('浏览器或网络错误')
}catch(error){report.error=String(error);process.exitCode=1}
finally{fs.writeFileSync(path.join(output,phase+'-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({phase,devices:report.devices,problems:problems.length,error:report.error}));chrome.kill()}
