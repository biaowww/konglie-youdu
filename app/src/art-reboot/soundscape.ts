type Cue='step'|'ink'|'hint'|'jade'|'found'|'incorrect'|'solve'|'turn'|'slide'
type Score='climb'|'puzzle'|'reunion'
type SoundScene='map'|'puzzle'|'story'|'reunion'
const asset=(name:string)=>import.meta.env.BASE_URL+'assets/art-reboot/'+name+'.flac'
const scoreFiles:Record<Score,string>={climb:'climb-theme-seedance',puzzle:'puzzle-theme-seedance',reunion:'reunion-coda-seedance'}
const music=new Audio()
music.id='climb-theme'
music.preload='none'
music.volume=.33
document.body.append(music)

function preference(key:string){
  try{return localStorage.getItem('youdu-audio-'+key)!=='off'}catch{return true}
}
let musicEnabled=preference('music'),effectsEnabled=preference('effects')
let track:Score|undefined, pendingTrack:Score|undefined
let scene:SoundScene='map'
let fadeFrame=0,duckTimer=0,duckUntil=0,trackTransition=0
let suspended=false
let cuePlayer:HTMLAudioElement|undefined
function rampVolume(duration=1000,targetOverride?:number){
  cancelAnimationFrame(fadeFrame)
  const from=music.volume,start=performance.now()
  const ducked=start<duckUntil
  const target=targetOverride??(ducked?(scene==='puzzle'?.035:.08):scene==='puzzle'?.33*Math.pow(10,-10/20):scene==='story'?.23:.33)
  const tick=(now:number)=>{
    const progress=Math.min(1,Math.max(0,(now-start)/duration))
    music.volume=from+(target-from)*progress
    fadeFrame=progress<1?requestAnimationFrame(tick):0
  }
  fadeFrame=requestAnimationFrame(tick)
}
export function sceneScore(next:SoundScene){
  scene=next
  const desired:Score=next==='puzzle'?'puzzle':next==='reunion'?'reunion':'climb'
  if(track&&(desired!==track||pendingTrack&&pendingTrack!==desired)){
    const token=++trackTransition
    pendingTrack=desired
    rampVolume(450,0)
    window.setTimeout(()=>{
      if(token!==trackTransition)return
      pendingTrack=undefined
      setTrack(desired)
      rampVolume(550)
    },450)
  }else rampVolume()
}
export const effectsOn=()=>effectsEnabled

export function soundControls(){
  return ([['music','音乐',musicEnabled],['effects','音效',effectsEnabled]] as const)
    .map(([id,title,on])=>'<button id="'+id+'" aria-pressed="'+on+'">'+title+' '+(on?'开':'关')+'</button>').join('')
}
function syncButton(id:string,title:string,on:boolean){
  const el=document.getElementById(id)
  if(el){el.textContent=title+' '+(on?'开':'关');el.setAttribute('aria-pressed',String(on))}
  try{localStorage.setItem('youdu-audio-'+id,on?'on':'off')}catch{/* usable for this page */}
}
function playMusic(){
  if(track&&musicEnabled&&!suspended&&!document.hidden&&!music.ended)void music.play().catch(()=>{})
}
function setTrack(next:Score){
  music.pause()
  track=next
  music.src=asset(scoreFiles[next])
  music.dataset.score=next
  music.loop=next!=='reunion'
  playMusic()
}
export function startScore(){++trackTransition;pendingTrack=undefined;suspended=false;scene='map';setTrack('climb')}
export function reuniteScore(){++trackTransition;pendingTrack=undefined;suspended=false;scene='reunion';if(track!=='reunion')setTrack('reunion');rampVolume()}
export function suspendScore(){++trackTransition;pendingTrack=undefined;suspended=true;cancelAnimationFrame(fadeFrame);clearTimeout(duckTimer);duckUntil=0;music.pause();cuePlayer?.pause()}
export function resumeScore(){suspended=false;sceneScore(scene);playMusic()}
export function stopScore(){suspendScore();track=undefined;music.removeAttribute('src');delete music.dataset.score;music.load()}
export function flipMusic(){
  musicEnabled=!musicEnabled
  syncButton('music','音乐',musicEnabled)
  if(musicEnabled)playMusic()
  else music.pause()
}
export function flipEffects(){
  effectsEnabled=!effectsEnabled
  syncButton('effects','音效',effectsEnabled)
  if(!effectsEnabled){
    cuePlayer?.pause()
    document.querySelector<HTMLAudioElement>('#folio-foley')?.pause()
  }else playCue('jade')
}
export function playCue(name:Cue){
  if(!effectsEnabled||suspended||document.hidden)return
  if(!cuePlayer){
    cuePlayer=new Audio()
    cuePlayer.preload='none'
    cuePlayer.id='climb-effect'
    document.body.append(cuePlayer)
  }
  cuePlayer.pause()
  cuePlayer.src=asset('cue-'+name)
  cuePlayer.volume=.36
  duckUntil=performance.now()+900
  rampVolume(350)
  clearTimeout(duckTimer)
  duckTimer=window.setTimeout(()=>rampVolume(),950)
  void cuePlayer.play().catch(()=>{})
}
