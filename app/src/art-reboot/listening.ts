const asset=(name:string)=>import.meta.env.BASE_URL+'assets/art-reboot/'+name+'.flac'
const theme=new Audio(asset('climb-piano'))
theme.loop=true
const coda=new Audio(asset('reunion-coda'))
const audition=document.querySelector<HTMLAudioElement>('audio')!
let target=0,fade=0
const status=document.querySelector<HTMLElement>('#status')!
const sceneButtons=[...document.querySelectorAll<HTMLButtonElement>('[data-scene]')]
const codaButton=document.querySelector<HTMLButtonElement>('[data-coda]')!
function sync(){
  sceneButtons.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.gain)===target&&!theme.paused)))
  codaButton.setAttribute('aria-pressed',String(!coda.paused))
}
function ramp(){
  cancelAnimationFrame(fade)
  const from=theme.volume,start=performance.now()
  const tick=(now:number)=>{
    const progress=Math.min(1,Math.max(0,(now-start)/1000))
    theme.volume=from+(target-from)*progress
    if(progress<1)fade=requestAnimationFrame(tick)
  }
  fade=requestAnimationFrame(tick)
}
function stop(){
  cancelAnimationFrame(fade)
  theme.pause();coda.pause();audition.pause();target=0
  status.textContent='已暂停。'
  sync()
}
sceneButtons.forEach(button=>{
  button.dataset.gain=button.dataset.scene==='puzzle'?String(.33*Math.pow(10,-10/20)):'.33'
  button.onclick=()=>{
    audition.pause();coda.pause()
    target=Number(button.dataset.gain)
    if(theme.paused){theme.volume=0;void theme.play().catch(()=>{status.textContent='浏览器尚未允许播放，请再点一次。'})}
    status.textContent=button.dataset.scene==='puzzle'?'解谜中 · 音乐退后 10 dB，约一秒过渡':'地图中 · 恢复原音量，约一秒过渡'
    ramp();sync()
  }
})
codaButton.onclick=()=>{
  audition.pause()
  cancelAnimationFrame(fade)
  theme.pause();target=0
  coda.currentTime=0;coda.volume=.33
  void coda.play().catch(()=>{status.textContent='浏览器尚未允许播放，请再点一次。'})
  status.textContent='合玉 · 独立尾声'
  sync()
}
coda.onended=()=>{status.textContent='尾声已自然结束。';sync()}
audition.addEventListener('play',()=>{
  cancelAnimationFrame(fade)
  theme.pause();coda.pause();target=0
  status.textContent='正在试听十二秒生成动机。'
  sync()
})
document.querySelector('[data-stop]')!.addEventListener('click',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
