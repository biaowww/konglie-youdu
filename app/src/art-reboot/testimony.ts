import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import type {Approach} from './trail'
import './cooperation.css'

export {testimony} from './chen-scene'

type Aid=()=>boolean
export function perspective(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void,approach?:Approach):Aid{
  const flood=random()<.5
  const tracks=[
    {actor:'小鼠',object:flood?'水洞':'窄洞',action:'衔绳',why:flood?'洞里有水。先把绳圈放进水里，小鼠才能衔住带过去。':'只有小鼠能穿过窄洞，把露在外面的绳头衔回来。',path:'M454 225 Q385 218 315 200'},
    {actor:'游',object:flood?'柳梢':'绳结',action:flood?'放绳':'系绳',why:flood?'绳圈还挂在柳梢。游先把它拨进水里，小鼠才有绳可衔。':'绳头已经到游爪边。游把它系到柳枝上，忿才能借绳托石。',path:'M176 146 Q250 183 315 200'},
    {actor:'忿',object:'石板',action:'托石',why:'石板很重。先让绳固定，忿再用肩托住，大家才能从低处通过。',path:'M454 225 Q555 250 646 208'}
  ]
  const steps=flood?[1,0,2]:[0,1,2]
  const order=random()<.5?[2,0,1]:[1,2,0]
  const seen=new Set<number>()
  let placed=approach?.cord?1:0
  host.innerHTML='<div class="puzzle-head"><small>解结 ／ 慢</small><h2>谁够得着，谁先来。</h2><p>'+(flood?'涨水了。先放绳，再让小鼠带过去，最后托石。':'水落了。小鼠衔绳，游来系牢，忿最后托石。')+'</p></div><div class="ground-tracks">'+order.map(i=>'<div class="cooperation-step"><button data-track="'+i+'">看'+tracks[i].object+'</button><button data-lead="'+i+'">'+tracks[i].actor+tracks[i].action+'</button></div>').join('')+'</div><p class="puzzle-note" aria-live="polite"></p>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  const scene=host.closest('.trial-paper')!.querySelector<HTMLElement>('.trial-portrait')!
  scene.classList.add('cooperation-scene')
  scene.dataset.weather=flood?'flood':'ebb'
  scene.dataset.cooperation='0'
  scene.dataset.inspected=''
  const ropes=document.createElementNS('http://www.w3.org/2000/svg','svg')
  ropes.setAttribute('class','rope-layer')
  ropes.setAttribute('viewBox','0 0 887 295')
  ropes.setAttribute('preserveAspectRatio','none')
  ropes.setAttribute('aria-hidden','true')
  scene.append(ropes)
  function draw(){
    scene.dataset.cooperation=String(placed)
    scene.dataset.inspected=[...seen].join(',')
    ropes.innerHTML=steps.slice(0,placed).map(i=>'<path class="rope-done" d="'+tracks[i].path+'"/>').join('')+(placed>=2&&!flood?'<circle class="rope-knot" cx="176" cy="146" r="12"/>':'')+(placed>=2&&flood?'<circle class="rope-knot" cx="646" cy="208" r="12"/>':'')+(placed>=3&&!flood?'<circle class="rope-knot" cx="646" cy="208" r="10"/>':'')
    order.forEach(i=>{
      const button=host.querySelector<HTMLButtonElement>('[data-lead="'+i+'"]')!
      const done=steps.slice(0,placed).includes(i)
      button.disabled=done
      button.dataset.complete=String(done)
      button.textContent=done?tracks[i].actor+'已'+tracks[i].action:tracks[i].actor+tracks[i].action
    })
  }
  host.onclick=e=>{
    const b=(e.target as Element).closest<HTMLButtonElement>('button');if(!b)return
    if(b.dataset.track===undefined&&b.dataset.lead===undefined)return
    clearSign(host)
    if(b.dataset.track!==undefined){
      const i=Number(b.dataset.track)
      seen.add(i)
      note.textContent=tracks[i].why
      playCue('turn')
      draw()
      return
    }
    if(b.dataset.lead===undefined)return
    const i=Number(b.dataset.lead)
    if(hard&&!seen.has(i)){note.textContent='先点“看'+tracks[i].object+'”，确认'+tracks[i].actor+'够得着什么，再行动。';signTarget(host,'[data-track="'+i+'"]');return}
    if(i!==steps[placed]){
      note.textContent=i===2?'石板只托起一寸又落下了。先把绳固定，忿才腾得出肩。':i===0?'小鼠还没有绳可衔。先看看绳圈或绳头要怎样到它身边。':'绳头还没到游爪边。先让小鼠把它带回来。'
      playCue('incorrect')
      return
    }
    placed++
    note.textContent=placed===1?(flood?'游把绳圈放进水里。小鼠现在能衔住它了。':'小鼠把绳头衔到游爪边。现在可以系绳了。'):placed===2?(flood?'小鼠把绳头带到石边。忿可以借绳托石了。':'绳已经系牢。忿可以借绳稳住石板了。'):'绳稳住了石板。三个身影没有谁争先，路却开了。'
    draw()
    if(placed===3)win()
  }
  draw()
  note.textContent=hard?'先查看物件，再点动作。顺序错了不会扣掉进度。':'点物件可以看清谁够得着；按“'+(flood?'游放绳 → 小鼠衔绳 → 忿托石':'小鼠衔绳 → 游系绳 → 忿托石')+'”试一次。'
  return()=>{
    const next=steps[placed]
    if(hard&&!seen.has(next)){signTarget(host,'[data-track="'+next+'"]');note.textContent='先查看'+tracks[next].object+'。'+tracks[next].why;return true}
    signTarget(host,'[data-lead="'+next+'"]')
    note.textContent=tracks[next].why+' 点“'+tracks[next].actor+tracks[next].action+'”。'
    return true
  }
}
