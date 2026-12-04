import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import {pigmentGauge} from './trail'
import './boss.css'

type Art=(name:string)=>string
type Stage='listen'|'respond'|'answer'|'release'
type Aid=()=>boolean

export function bossEncounter(art:Art,inside:boolean){
  return '<section class="play-layout encounter" data-boss-intro><div class="scene crossing real-across"><div class="cross-leaf"><figure class="clue-cut"><img src="'+art(inside?'boss-latch-v1':'owner-shadow')+'" alt="'+(inside?'红猫用爪扣着唯一一扇门的门闩，黑猫在门外等':'门里有人反复起身查看门闩')+'"></figure></div></div><div class="guidance"><div class="speaker person person-3">红猫</div><div><h2>“闩好了，就不会再走丢了。”</h2><p>红猫把主人留在门里，也把下山的路闩上。它不是在等人来打败它。它在等一个不用把谁关住，也能安心的人。</p></div><button class="primary" data-do="'+(inside?'enter':'meet')+'">先听门后的动静<span aria-hidden="true">→</span></button></div></section>'
}

export function bossMini(art:Art){
  return '<section class="trial-paper boss-live"><div class="boss-stage trial-portrait"><img class="boss-art" draggable="false" src="'+art('boss-latch-v1')+'" alt="红猫用爪扣着唯一一扇门的门闩，黑猫在门外等，门缝里有一只手"></div><div id="mini"></div></section>'
}

export function bossCleared(art:Art,earned:number,pigment=earned){
  return '<section class="story-page"><div class="after-scene cleared-wash outcome"><img class="story-art" src="'+art('fen-soft')+'" alt="红猫收起了扣在门闩上的爪子"></div><div class="story-copy"><small>守闩终关　／　红猫亲手抬闩</small><h1>闩开了，路还在。</h1><p>红猫没有把主人交给谁。它只是把爪从闩上收回来。门里那位，也终于肯自己推门。</p><p class="knock-reply">我没有再推。门后先响了两下，这一次，是里面的人回答我。</p><p class="route-sign">山色 +'+earned+' 墨。信物改变了上山的方式，最后开门的是红猫自己。</p>'+pigmentGauge(pigment,earned)+'<button class="primary" data-do="onward">去山顶，听门后的回答<span aria-hidden="true">→</span></button><button class="quiet" data-do="back">回望来路</button></div></section>'
}

export function bossPuzzle(host:HTMLElement,random:()=>number,win:()=>void):Aid{
  let stage:Stage='listen',knocks=0,lastKnock=0,answerReady=0
  const responseDelay=200+Math.floor(random()*150)
  host.innerHTML='<div class="puzzle-head"><small>终关 ／ 红猫 · 守闩</small><h2>先别推门。</h2><p class="boss-instruction"></p></div><div class="boss-options"></div><p class="puzzle-note" aria-live="polite"></p>'
  const scene=host.closest('.boss-live')!.querySelector<HTMLElement>('.boss-stage')!
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  const echo=document.createElement('div')
  echo.className='boss-echo'
  echo.setAttribute('aria-hidden','true')
  echo.innerHTML='<i></i><i></i>'
  scene.append(echo)
  function draw(){
    host.dataset.bossStage=stage
    scene.dataset.boss=stage
    scene.dataset.knocks=String(knocks)
    host.querySelector('.boss-instruction')!.textContent=stage==='listen'?'一 · 先听门后的双扣。':stage==='respond'?'二 · 用同样的节奏回应。':stage==='answer'?'三 · 听完门内的回答。':'四 · 不替它决定，让红猫自己抬闩。'
    const options=host.querySelector('.boss-options')!
    if(stage==='listen')options.innerHTML='<button data-listen>听门后的双扣</button><button data-rush>推门试试</button>'
    else if(stage==='respond')options.innerHTML='<button data-knock>轻叩回应 <span data-knock-count>○ ○</span></button><button data-rush>连推三下</button>'
    else if(stage==='answer')options.innerHTML='<button data-answer>听门内回应</button><button data-rush>再推一下</button>'
    else options.innerHTML='<button data-release>停手，不替它开门</button>'
  }
  host.onclick=e=>{
    const button=(e.target as Element).closest<HTMLButtonElement>('button');if(!button)return
    if(button.hasAttribute('data-rush')){note.textContent='闩又紧了一寸。急躁不能替任何人开门。先听双扣。';playCue('incorrect');return}
    if(button.hasAttribute('data-listen')&&stage==='listen'){
      stage='respond'
      note.textContent='两短，中间留着回答的空隙。你也用这样的节奏回应它。'
      playCue('jade')
      draw()
      return
    }
    if(button.hasAttribute('data-knock')){
      if(stage!=='respond')return
      const now=performance.now()
      if(now-lastKnock<400){note.textContent='别急，给它留一点回答的空隙。';return}
      lastKnock=now;knocks++
      scene.dataset.knocks=String(knocks)
      host.querySelector('[data-knock-count]')!.textContent=knocks===1?'● ○':'● ●'
      playCue('jade')
      if(knocks<2){note.textContent='一声轻叩。门里的爪子停了一下。再敲一声，然后听。';return}
      answerReady=now+responseDelay
      stage='answer'
      note.textContent='门内也回了两声。先别推，听完它。'
      draw()
      return
    }
    if(button.hasAttribute('data-answer')){
      if(stage!=='answer')return
      if(performance.now()<answerReady){note.textContent='先听完，不要替它回答。';return}
      stage='release'
      note.textContent='红猫认出了暗号，可它还在等主人先伸手。你可以停手，让它自己决定。'
      playCue('turn')
      draw()
      return
    }
    if(button.hasAttribute('data-release')&&stage==='release'){note.textContent='红猫看了一眼门里，终于自己抬起了门闩。';win()}
  }
  draw()
  note.textContent='先听，不要替门里的人回答。'
  return()=>{
    clearSign(host)
    if(stage==='listen'){signTarget(host,'[data-listen]');note.textContent='先听门后的两下，不要推门。';return true}
    if(stage==='respond'){signTarget(host,'[data-knock]');note.textContent='回忆刚才的节奏，回以同样的轻叩。';return true}
    if(stage==='answer'){signTarget(host,'[data-answer]');note.textContent='门内也有回应。先听完，再决定。';return true}
    signTarget(host,'[data-release]');note.textContent='它需要的也许不是命令，而是一个可以停手的理由。';return true
  }
}
