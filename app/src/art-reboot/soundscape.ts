type Cue='step'|'ink'|'hint'|'jade'|'found'|'incorrect'|'solve'|'turn'|'slide'
type Score='climb'|'reunion'
const asset=(name:string)=>import.meta.env.BASE_URL+'assets/art-reboot/'+name+'.flac'
const scoreFiles:Record<Score,string>={climb:'climb-piano',reunion:'reunion-coda'}
const music=new Audio()
music.id='climb-theme'
music.preload='none'
music.volume=.33
document.body.append(music)

function preference(key:string){
  try{return localStorage.getItem('youdu-audio-'+key)!=='off'}catch{return true}
}
let musicEnabled=preference('music'),effectsEnabled=preference('effects')
let track:Score|undefined
let suspended=false
let cuePlayer:HTMLAudioElement|undefined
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
  music.loop=next==='climb'
  playMusic()
}
export function startScore(){suspended=false;setTrack('climb')}
export function reuniteScore(){if(track!=='reunion')setTrack('reunion')}
export function suspendScore(){suspended=true;music.pause();cuePlayer?.pause()}
export function resumeScore(){suspended=false;playMusic()}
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
  void cuePlayer.play().catch(()=>{})
}
