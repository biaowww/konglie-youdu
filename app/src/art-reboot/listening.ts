import {startScore,sceneScore,reuniteScore,suspendScore,stopScore,resumeScore} from './soundscape'

const audition=document.querySelector<HTMLAudioElement>('audio')!
const status=document.querySelector<HTMLElement>('#status')!
const sceneButtons=[...document.querySelectorAll<HTMLButtonElement>('[data-scene]')]
const codaButton=document.querySelector<HTMLButtonElement>('[data-coda]')!
const player=document.querySelector<HTMLAudioElement>('#climb-theme')!
player.addEventListener('play',()=>audition.pause())
function sync(){
  sceneButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.scene===player.dataset.score&&!player.paused)))
  codaButton.setAttribute('aria-pressed',String(player.dataset.score==='reunion'&&!player.paused))
}
function start(scene:'map'|'puzzle'){
  audition.pause()
  if(!player.currentSrc)startScore()
  else resumeScore()
  sceneScore(scene)
  status.textContent=scene==='puzzle'?'解谜中 · 换为薄编制，音量退后 10 dB':'地图中 · 归山主题，约一秒过渡'
  sync()
}
sceneButtons.forEach(button=>button.addEventListener('click',()=>start(button.dataset.scene as 'map'|'puzzle')))
codaButton.onclick=()=>{
  audition.pause();reuniteScore()
  status.textContent='合玉 · 独立尾声，自然结束'
  sync()
}
player.addEventListener('ended',()=>{if(player.dataset.score==='reunion'){status.textContent='尾声已自然结束。';sync()}})
document.querySelector('[data-stop]')!.addEventListener('click',()=>{
  stopScore();audition.pause();status.textContent='已暂停。';sync()
})
audition.addEventListener('play',()=>{
  suspendScore();status.textContent='正在试听十二秒生成动机。';sync()
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopScore();audition.pause()}
})
