import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import './cooperation.css'
import './man-scene.css'
import {inkScene} from './ink-art'

type Aid=()=>boolean

export function manMini(){
  return '<section class="trial-paper man-live"><div class="man-stage trial-portrait">'+inkScene('man',false,'man-art')+'</div><div id="mini"></div></section>'
}

export function perspective(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void):Aid{
  const flood=random()<.5
  const tracks=[
    {actor:'小鼠',object:flood?'水洞':'窄洞',action:'衔绳',why:flood?'洞里有水。先把绳圈放进水里，小鼠才能衔住带过去。':'只有小鼠能穿过窄洞，把露在外面的绳头衔回来。',path:'M500 235 Q420 230 330 210'},
    {actor:'黑猫',object:flood?'柳梢':'绳结',action:flood?'放绳':'系绳',why:flood?'绳圈还挂在柳梢。黑猫先把它拨进水里，小鼠才有绳可衔。':'绳头已经到黑猫爪边。黑猫把它系到柳枝上，红猫才能借绳托石。',path:'M148 141 Q240 180 330 210'},
    {actor:'红猫',object:'石板',action:'托石',why:'石板很重。先让绳固定，红猫再用肩托住，大家才能从低处通过。',path:'M500 235 Q550 250 580 215'}
  ]
  const steps=flood?[1,0,2]:[0,1,2]
  const order=random()<.5?[2,0,1]:[1,2,0]
  const seen=new Set<number>()
  let placed=0
  host.innerHTML='<div class="puzzle-head"><small>观察 · 量高坪</small><h2>谁够得着，谁先来。</h2><p>水在变。先看清每件物品，再决定谁来。这里没有名次。</p></div><div class="ground-tracks">'+order.map(i=>'<div class="cooperation-step"><button data-track="'+i+'">看'+tracks[i].object+'</button><button data-lead="'+i+'">'+tracks[i].actor+tracks[i].action+'</button></div>').join('')+'</div><p class="puzzle-note" aria-live="polite"></p>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  const scene=host.closest('.man-live')!.querySelector<HTMLElement>('.man-stage')!
  scene.classList.add('cooperation-scene')
  scene.dataset.weather=flood?'flood':'ebb'
  scene.dataset.cooperation=String(placed)
  scene.dataset.inspected=''
  const ropes=document.createElementNS('http://www.w3.org/2000/svg','svg')
  ropes.setAttribute('class','rope-layer')
  ropes.setAttribute('viewBox','0 0 640 360')
  ropes.setAttribute('preserveAspectRatio','none')
  ropes.setAttribute('aria-hidden','true')
  scene.append(ropes)
  function draw(){
    scene.dataset.cooperation=String(placed)
    scene.dataset.inspected=[...seen].join(',')
    ropes.innerHTML=steps.slice(0,placed).map(i=>'<path class="rope-done" d="'+tracks[i].path+'"/>').join('')+(placed>=2&&!flood?'<circle class="rope-knot" cx="148" cy="141" r="12"/>':'')+(placed>=2&&flood?'<circle class="rope-knot" cx="580" cy="215" r="12"/>':'')+(placed>=3&&!flood?'<circle class="rope-knot" cx="580" cy="215" r="10"/>':'')
    order.forEach(i=>{
      const button=host.querySelector<HTMLButtonElement>('[data-lead="'+i+'"]')!
      const done=steps.slice(0,placed).includes(i)
      button.disabled=done||!seen.has(i)
      button.dataset.complete=String(done)
      button.textContent=done?tracks[i].actor+'已'+tracks[i].action:seen.has(i)?tracks[i].actor+tracks[i].action:'先看'+tracks[i].object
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
      note.textContent=i===2?'石板只托起一寸又落下了。先把绳固定，红猫才腾得出肩。':i===0?'小鼠还没有绳可衔。先看看绳圈或绳头要怎样到它身边。':'绳头还没到黑猫爪边。先让小鼠把它带回来。'
      playCue('incorrect')
      return
    }
    placed++
    note.textContent=placed===1?(flood?'黑猫把绳圈放进水里。小鼠现在能衔住它了。':'小鼠把绳头衔到黑猫爪边。现在可以系绳了。'):placed===2?(flood?'小鼠把绳头带到石边。红猫可以借绳托石了。':'绳已经系牢。红猫可以借绳稳住石板了。'):'绳稳住了石板。三个身影没有谁争先，路却开了。'
    draw()
    if(placed===3)win()
  }
  draw()
  note.textContent='点物件看清谁够得着，再点动作。顺序错了不会扣掉进度。'
  return()=>{
    const next=steps[placed]
    if(hard&&!seen.has(next)){signTarget(host,'[data-track="'+next+'"]');note.textContent='先查看'+tracks[next].object+'。'+tracks[next].why;return true}
    signTarget(host,'[data-track="'+next+'"]')
    note.textContent='再看'+tracks[next].object+'，想想现在谁能够到它，谁又该等一等。'
    return true
  }
}
