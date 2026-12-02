import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import {cueFilm,film} from './motion'
import './eaves.css'
import './cooperation.css'

type Aid=()=>boolean
export function testimony(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void):Aid{
  const evidence:Record<number,{name:string,line:string}>={
    0:{name:'看断梁',line:'木心早已发黑，瓦是自己朽落的。忿没有抓断它。'},
    1:{name:'听瓦下',line:'小鼠毫发无伤。它回了两声，不是求救的惊叫。'},
    3:{name:'看护瓦的爪',line:'忿的爪一直撑着斜瓦，给小鼠留出空隙。它怕一松爪，瓦会落下。'}
  }
  const required=hard?[0,1,3]:[1,3]
  const side=random()<.5?'左侧石阶':'右侧窗边'
  let stage:'blocked'|'observe'|'reply'|'open'='blocked'
  let attempts=0,knocks=0,knockedAt=0
  const seen=new Set<number>()
  host.innerHTML='<div class="puzzle-head"><small>解结 ／ 嗔</small><h2>瓦下是谁？</h2><p>先看现场。弄清忿在护着什么，再决定怎么让它让路。</p></div><div class="eaves-actions"></div><div class="evidence-list"></div><p class="puzzle-note" aria-live="polite"></p><div class="knock-reply" hidden><button data-knock>到'+side+'轻敲 <span data-knock-count>○ ○</span></button></div>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  const scene=host.closest('.trial-paper')!.querySelector<HTMLElement>('.trial-portrait')!
  scene.dataset.eaves=stage
  scene.dataset.seen=''
  const release=document.createElement('div')
  release.className='eaves-release'
  release.innerHTML='<img src="'+import.meta.env.BASE_URL+'assets/art-reboot/after-chen.webp" alt="忿抬起爪，小鼠从瓦下出来">'+film('after-chen','再看忿抬爪')
  release.hidden=true
  scene.append(release)
  const exit=document.createElement('button')
  exit.className='eaves-exit'
  exit.textContent='拨开瓦，看看出口'
  scene.append(exit)
  const marks:HTMLButtonElement[]=[]
  Object.entries(evidence).forEach(([key,piece])=>{
    const i=Number(key)
    const mark=document.createElement('button')
    mark.className='evidence-mark mark-'+i
    mark.textContent=piece.name
    mark.setAttribute('aria-label',piece.name)
    mark.dataset.inspect=String(i)
    mark.onclick=()=>inspect(i)
    scene.append(mark)
    marks.push(mark)
  })
  function draw(){
    scene.dataset.eaves=stage
    scene.dataset.seen=[...seen].join(',')
    host.dataset.stage=stage
    release.hidden=stage!=='open'
    cueFilm(release,stage==='open')
    exit.hidden=stage!=='blocked'
    exit.textContent=attempts?'再试试拨开瓦':'拨开瓦，看看出口'
    host.querySelector('.evidence-list')!.innerHTML=stage==='observe'?required.map(i=>'<button data-inspect="'+i+'">'+(seen.has(i)?'再看':'查看')+' · '+evidence[i].name+'</button>').join(''):''
    host.querySelector<HTMLElement>('.knock-reply')!.hidden=stage!=='reply'
    host.querySelector('.eaves-actions')!.innerHTML=stage==='open'?'<button data-take>让小鼠先走</button><details class="old-report"><summary>翻看巷里留下的报验单</summary><p>“须由受惊者填报。”鼠不会写字，今日遂记平安。里长把“凶猫一头”划去，改成“平安一户”。</p></details>':''
    marks.forEach(mark=>{mark.hidden=stage!=='observe';mark.classList.toggle('observed',seen.has(Number(mark.dataset.inspect)))})
  }
  function inspect(i:number){
    if(stage!=='observe')return
    clearSign(host)
    seen.add(i)
    note.textContent=evidence[i].line
    if(required.every(piece=>seen.has(piece))){
      stage='reply'
      note.textContent+=' 它不是扑鼠，是在护鼠。到'+side+'分两次轻敲，让它听见安全的回应。'
    }
    playCue('turn')
    draw()
  }
  exit.onclick=()=>{
    if(stage!=='blocked')return
    attempts++
    scene.classList.remove('paw-tighten')
    void scene.offsetWidth
    scene.classList.add('paw-tighten')
    note.textContent=attempts===1?'忿把爪收紧，瓦又落下一片。这条路被它挡住了。瓦下却有两声很轻的“吱”。':'它还是不放。硬拨只会伤到瓦下的小生命。先听小鼠，再看看它的爪。'
    playCue('incorrect')
    if(attempts===1){stage='observe';draw()}
  }
  host.querySelector('[data-knock]')!.addEventListener('click',()=>{
    if(stage!=='reply')return
    const now=performance.now()
    if(now-knockedAt<420){note.textContent='轻一点，给它留出回答的空隙。';return}
    knockedAt=now;knocks++
    host.querySelector('[data-knock-count]')!.textContent=knocks===1?'● ○':'● ●'
    scene.dataset.knocks=String(knocks)
    playCue('jade')
    if(knocks<2){note.textContent='笃。忿的耳朵转向另一侧。它还在等第二声。';return}
    stage='open'
    note.textContent='笃、笃。小鼠也回了两声。忿听清了，自己慢慢抬起爪。'
    draw()
  })
  host.onclick=e=>{
    const b=(e.target as Element).closest<HTMLElement>('button');if(!b)return
    if(b.dataset.inspect!==undefined)inspect(Number(b.dataset.inspect))
    if(b.hasAttribute('data-take')&&stage==='open')win()
  }
  draw()
  note.textContent='先点一次出口，看看忿会怎样。'
  return()=>{
    if(stage==='blocked'){signTarget(scene,'.eaves-exit');note.textContent='先点一次出口，亲耳听听瓦下。';return true}
    if(stage==='observe'){
      const next=required.find(i=>!seen.has(i))??1
      signTarget(scene,'.mark-'+next)
      note.textContent=next===1?'先听瓦下的小鼠，再决定要不要赶忿。':next===3?'看忿的爪与斜瓦接触的地方。它在扑鼠，还是撑瓦？':'先看看断梁的木头，是抓痕还是腐朽。'
      return true
    }
    if(stage==='reply'){signTarget(host,'[data-knock]');note.textContent='到'+side+'，分两次轻敲。第二声落下，忿才会抬爪。';return true}
    signTarget(host,'[data-take]');note.textContent='忿已经让开。让小鼠先走，报验单可以稍后再读。';return true
  }
}

export function perspective(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void):Aid{
  const flood=random()<.5
  const tracks=[
    {actor:'小鼠',object:flood?'水洞':'窄洞',action:'衔绳',why:flood?'洞里有水。先把绳圈放进水里，小鼠才能衔住带过去。':'只有小鼠能穿过窄洞，把露在外面的绳头衔回来。',path:'M454 225 Q385 218 315 200'},
    {actor:'游',object:flood?'柳梢':'绳结',action:flood?'放绳':'系绳',why:flood?'绳圈还挂在柳梢。游先把它拨进水里，小鼠才有绳可衔。':'绳头已经到游爪边。游把它系到柳枝上，忿才能借绳托石。',path:'M176 146 Q250 183 315 200'},
    {actor:'忿',object:'石板',action:'托石',why:'石板很重。先让绳固定，忿再用肩托住，大家才能从低处通过。',path:'M454 225 Q555 250 646 208'}
  ]
  const steps=flood?[1,0,2]:[0,1,2]
  const order=random()<.5?[2,0,1]:[1,2,0]
  const seen=new Set<number>()
  let placed=0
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
