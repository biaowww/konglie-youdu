import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import {pigmentGauge} from './trail'
import './boss.css'

type Art=(name:string)=>string
type Stage='doors'|'listen'|'release'
type Aid=()=>boolean

export function bossEncounter(art:Art,inside:boolean){
  return '<section class="play-layout encounter" data-boss-intro><div class="scene crossing real-across"><div class="cross-leaf"><figure class="clue-cut"><img src="'+art(inside?'fen-latch':'owner-shadow')+'" alt="'+(inside?'忿把爪扣在门闩上':'门里有人反复起身查看门闩')+'"></figure></div></div><div class="guidance"><div class="speaker person person-3">忿</div><div><h2>“闩好了，就不会再走丢了。”</h2><p>忿把主人留在门里，也把下山的路闩上。它不是在等人来打败它。它在等一个不用把谁关住，也能安心的人。</p></div><button class="primary" data-do="'+(inside?'enter':'meet')+'">先听门后的动静<span aria-hidden="true">→</span></button></div></section>'
}

export function bossMini(art:Art){
  return '<section class="trial-paper painted-trial"><div class="world-pair"><figure class="place-before"><img src="'+art('owner-shadow')+'" alt="门里有人反复查看门闩"><figcaption>山中 · 守闩终关</figcaption></figure><figure class="trial-portrait"><img src="'+art('fen-latch')+'" alt="忿把爪扣在门闩上"><figcaption>线索 · 忿</figcaption></figure></div><div id="mini"></div></section>'
}

export function bossCleared(art:Art,earned:number,pigment=earned){
  return '<section class="story-page"><div class="after-scene cleared-wash outcome"><img class="story-art" src="'+art('fen-soft')+'" alt="忿收起了扣在门闩上的爪子"></div><div class="story-copy"><small>守闩终关　／　忿亲手抬闩</small><h1>闩开了，路还在。</h1><p>忿没有把主人交给谁。它只是把爪从闩上收回来。门里那位，也终于肯自己推门。</p><p class="knock-reply">我没有再推。门后先响了两下，这一次，是里面的人回答我。</p><p class="route-sign">带回墨钱 '+earned+' 枚。稳焰灯和问路签，都留在了真正用得上的地方。</p>'+pigmentGauge(pigment,earned)+'<button class="primary" data-do="onward">去山顶，听渡的回答<span aria-hidden="true">→</span></button><button class="quiet" data-do="back">回望来路</button></div></section>'
}

export function bossPuzzle(host:HTMLElement,random:()=>number,lantern:boolean,win:()=>void):Aid{
  let stage:Stage='doors',blocked=0,knocks=0,lastKnock=0
  const correct=Math.floor(random()*3)
  const doors=Array.from({length:3},(_,i)=>i===correct?{name:'双扣旧痕',detail:'两短，中间留着回答的空隙'}:i===(correct+1)%3?{name:'反复的新抓痕',detail:'抓痕很新，却没有回声'}:{name:'封死的木楔',detail:'闩得很紧，不像暗号'})
  host.innerHTML='<div class="puzzle-head"><small>终关 ／ 忿 · 守闩</small><h2>先别推门。</h2><p class="boss-stage"></p></div><div class="boss-options"></div><p class="puzzle-note" aria-live="polite"></p>'
  const paper=host.closest('.trial-paper')!
  const scene=paper.querySelector<HTMLElement>('.trial-portrait')!
  const before=paper.querySelector<HTMLImageElement>('.place-before img')!
  const portrait=scene.querySelector<HTMLImageElement>('img')!
  before.src=import.meta.env.BASE_URL+'assets/art-reboot/owner-shadow.webp'
  before.alt='门里有人反复查看门闩'
  portrait.src=import.meta.env.BASE_URL+'assets/art-reboot/fen-latch.webp'
  portrait.alt='忿把爪扣在门闩上'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  function registerBlock(){
    blocked++;host.dataset.blocked=String(blocked);scene.dataset.blocked=String(blocked)
    playCue('incorrect')
  }
  function draw(){
    host.dataset.bossStage=stage
    scene.dataset.boss=stage
    scene.dataset.knocks=String(knocks)
    host.dataset.blocked=String(blocked)
    clearSign(host)
    host.querySelector('.boss-stage')!.textContent=stage==='doors'?'一 · 找到真正的双扣，不要只看哪扇门闩得最紧。':stage==='listen'?'二 · 分两次轻叩，再听回答。':'三 · 不替它决定，让忿自己抬闩。'
    const options=host.querySelector('.boss-options')!
    if(stage==='doors'){
      options.innerHTML=doors.map((door,i)=>'<button data-door="'+i+'"><strong>'+door.name+'</strong><span>'+door.detail+'</span></button>').join('')
      if(lantern){signTarget(host,'[data-door="'+correct+'"]');note.textContent='稳焰灯照出了双扣旧痕。其它门只是闩得很紧。'}
      else note.textContent='先观察门上的旧痕，再点一扇。新抓痕不一定是回应。'
    }else if(stage==='listen'){
      options.innerHTML='<button data-knock>轻叩</button><button data-answer>听回答</button><button data-rush>连推三下</button>'
      if(lantern)note.textContent='灯还亮着。别急，双叩之后要留一点空隙。'
    }else{
      options.innerHTML='<button data-release>不推门，请忿自己开</button><button data-rush>再推一下</button>'
      note.textContent='忿认出了暗号，可它还在等主人先伸手。你可以让它自己决定。'
    }
  }
  host.onclick=e=>{
    const button=(e.target as Element).closest<HTMLButtonElement>('button');if(!button)return
    if(button.dataset.door!==undefined){
      if(stage!=='doors')return
      const chosen=Number(button.dataset.door)
      if(chosen!==correct){
        registerBlock()
        note.textContent='这扇门后没有回应。忿把爪压得更紧。先听双扣，不要只看新抓痕。'
        return
      }
      stage='listen';note.textContent='门后也响了两下。它还守着门。先别推，轻轻回答它。';draw();return
    }
    if(button.hasAttribute('data-rush')){
      registerBlock()
      note.textContent='闩又紧了一寸。急躁不能替任何人开门。回到真正的双扣。'
      return
    }
    if(button.hasAttribute('data-knock')){
      if(stage!=='listen')return
      const now=performance.now()
      if(now-lastKnock<400){note.textContent='别急，给它留一点回答的空隙。';return}
      lastKnock=now;knocks++
      scene.dataset.knocks=String(knocks)
      playCue('jade')
      note.textContent=knocks===1?'一声轻叩。门里的爪子停了一下。再敲一声，然后听。':'两声了。先别推，听听它有没有回答。'
      return
    }
    if(button.hasAttribute('data-answer')){
      if(stage!=='listen')return
      if(knocks<2){note.textContent='还没听清。不是每扇门都会回应。先轻轻敲够两下。';return}
      stage='release';draw();return
    }
    if(button.hasAttribute('data-release')&&stage==='release'){note.textContent='忿看了一眼门里，终于自己抬起了门闩。';win()}
  }
  draw()
  return()=>{
    if(stage==='doors'){
      signTarget(host,'[data-door="'+correct+'"]')
      note.textContent='找“'+doors[correct].name+'”：'+doors[correct].detail+'。点这一扇。'
      return true
    }
    if(stage==='listen'){
      signTarget(host,knocks<2?'[data-knock]':'[data-answer]')
      note.textContent=knocks<2?'轻叩，给另一声留出空隙。':'两下够了，点“听回答”。'
      return true
    }
    signTarget(host,'[data-release]');note.textContent='不必再推。点“不推门，请忿自己开”。';return true
  }
}
