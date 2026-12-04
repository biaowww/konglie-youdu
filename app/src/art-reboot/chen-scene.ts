import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import type {Approach} from './trail'
import './chen-scene.css'

type Art=(name:string)=>string
type Observation='beam'|'paw'|'mouse'
type Action='stabilize'|'guide'|'release'|'rush'|'cover'
type Aid=()=>boolean

export function chenMini(art:Art){
  return '<section class="trial-paper chen-live"><div class="chen-stage trial-portrait"><img class="chen-art" draggable="false" src="'+art('chen-scene-v1')+'" alt="黑猫在左侧观察，断梁在左，红猫在右侧撑瓦，小鼠在瓦下，右下有空隙"></div><div id="mini"></div></section>'
}

export function testimony(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void,approach?:Approach):Aid{
  const observations:{id:Observation,label:string,x:number,y:number,line:string}[]=[
    {id:'beam',label:'看断梁',x:7,y:10,line:'梁心已经朽空。直接拨瓦，整片都会滑下来。'},
    {id:'paw',label:'看撑瓦的爪',x:62,y:34,line:'红猫的爪一直承受斜瓦的重量。它若先松爪，小鼠就危险了。'},
    {id:'mouse',label:'看瓦下的小鼠',x:64,y:81,line:'小鼠避着红猫的爪。只有右下的空隙没有落瓦，可以出去。'}
  ]
  if(random()<.5)observations.reverse()
  const scene=host.closest('.chen-live')!.querySelector<HTMLElement>('.chen-stage')!
  const image=scene.querySelector<HTMLImageElement>('.chen-art')!
  const seen=new Set<Observation>()
  let stable=false,safe=false,covered=false
  host.innerHTML='<div class="puzzle-head"><small>观察 · 落瓦巷</small><h2>先别碰瓦。</h2><p>要穿过去，但别让任何人受伤。先看梁、爪和小鼠，再决定怎么做。</p></div><div class="chen-actions"></div><p class="puzzle-note" aria-live="polite"></p>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  for(const item of observations){
    const mark=document.createElement('button')
    mark.className='chen-observe'
    mark.dataset.observe=item.id
    mark.style.left=item.x+'%'
    mark.style.top=item.y+'%'
    mark.textContent=item.label
    mark.setAttribute('aria-label',item.label)
    mark.onclick=()=>observe(item.id)
    scene.append(mark)
  }
  function draw(){
    host.dataset.stage=safe?'safe':stable?'stable':seen.size===3?'plan':'observe'
    host.dataset.stable=String(stable)
    host.dataset.mouseSafe=String(safe)
    scene.dataset.stable=String(stable)
    scene.dataset.safe=String(safe)
    image.src=import.meta.env.BASE_URL+'assets/art-reboot/'+(safe?'chen-mouse-safe-v1':'chen-scene-v1')+'.webp'
    image.alt=safe?'小鼠已经到右下空地，红猫仍撑瓦，黑猫在观察':'黑猫在左侧观察，断梁在左，红猫在右侧撑瓦，小鼠在瓦下，右下有空隙'
    scene.querySelectorAll<HTMLButtonElement>('[data-observe]').forEach(mark=>mark.classList.toggle('observed',seen.has(mark.dataset.observe as Observation)))
    const cover=approach?.flame?'<button data-action="cover" '+(covered?'disabled':'')+'>'+(covered?'灯已罩住':'罩住灯火，听小鼠')+'</button>':''
    host.querySelector('.chen-actions')!.innerHTML=seen.size===3?cover+'<button data-action="stabilize" '+(stable?'disabled':'')+'>'+(stable?'梁已稳住':'用半玉稳住断梁')+'</button><button data-action="guide" '+(safe?'disabled':'')+'>'+(safe?'小鼠已脱险':'把光落在右下空隙')+'</button><button data-action="release">让红猫慢慢松爪</button><button class="chen-rush" data-action="rush">直接拨开瓦</button>':''
  }
  function observe(id:Observation){
    seen.add(id)
    const item=observations.find(piece=>piece.id===id)!
    note.textContent=item.line
    clearSign(scene)
    playCue('turn')
    draw()
    if(seen.size===3)note.textContent+=' 梁、爪、小鼠都在互相影响。先处理哪一处？'
  }
  function act(action:Action){
    clearSign(host)
    if(action==='rush'){
      note.textContent='瓦沿又滑下一寸。小鼠缩回暗处。硬拨不是答案。'
      scene.classList.remove('strain')
      void scene.offsetWidth
      scene.classList.add('strain')
      playCue('incorrect')
      return
    }
    if(action==='cover'){
      covered=true
      note.textContent='黑猫先把灯火罩暗。小鼠终于敢从瓦下探出头。'
      playCue('turn')
      draw()
      return
    }
    if(action==='stabilize'){
      if(stable){note.textContent='梁已经稳住了。';return}
      stable=true
      note.textContent='半玉的光沿梁心接住了瓦沿。现在小鼠离开时，瓦不会跟着落下。'
      playCue('jade')
      draw()
      return
    }
    if(action==='guide'){
      if(approach?.flame&&!covered){note.textContent='光太亮，小鼠不敢探头。先罩住灯，再引它去空隙。';playCue('incorrect');return}
      if(hard&&!stable&&!approach?.bell){note.textContent='梁还在晃。小鼠一动，瓦也会动。先稳梁，再引它出来。';playCue('incorrect');return}
      if(safe){note.textContent='小鼠已经在右下的空地上。';return}
      safe=true
      note.textContent='黑猫没有碰鼠，只把光落在右下空隙。小鼠沿着没有落瓦的地方出去了。'
      playCue('jade')
      draw()
      return
    }
    if(!safe){note.textContent='小鼠还在瓦下。红猫现在松爪，谁会受伤？';playCue('incorrect');return}
    if(!stable){note.textContent='小鼠虽已出来，梁却还没有稳住。先撑住梁，再让红猫松爪。';playCue('incorrect');return}
    scene.dataset.release='true'
    note.textContent='小鼠已安全，梁也稳了。红猫看了一眼，终于慢慢松开爪。黑猫可以穿过去了。'
    win()
  }
  host.onclick=e=>{
    const button=(e.target as Element).closest<HTMLButtonElement>('[data-action]')
    if(button)act(button.dataset.action as Action)
  }
  draw()
  note.textContent='先观察现场，不要急着点答案。'
  return()=>{
    const next=observations.find(item=>!seen.has(item.id))
    if(next){
      signTarget(scene,'[data-observe="'+next.id+'"]')
      note.textContent='半玉在'+next.label.slice(1)+'轻轻发亮。先看清这一处，再决定。'
      return true
    }
    if(!stable){signTarget(host,'[data-action="stabilize"]');note.textContent='想一想：小鼠离开时，哪一处必须不跟着动？';return true}
    if(!safe){signTarget(host,'[data-action="guide"]');note.textContent='哪一条出路不经过红猫的爪，也不经过落瓦？';return true}
    signTarget(host,'[data-action="release"]')
    note.textContent='小鼠和梁都安全了。现在，谁可以松爪？'
    return true
  }
}
