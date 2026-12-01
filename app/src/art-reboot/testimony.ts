import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import {cueFilm,film} from './motion'
import './eaves.css'

type Aid=()=>boolean
export function testimony(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void):Aid{
  const evidence=[
    {name:'断梁',line:'木心早已发黑。红毛只粘在新落的碎瓦上。'},
    {name:'爪印',line:'爪印朝外。瓦下的小鼠毫发无伤，背上盖着猫的红毛。'},
    {name:'报验单',line:'“须由受惊者填报。”鼠不会写字，今日遂记平安。'}
  ]
  const claims=[
    {line:'“瓦是它发火抓掉的。”',proof:0},
    {line:'“它伏在这里，是要扑那只鼠。”',proof:1}
  ]
  if(random()<.5)claims.reverse()
  let stage:'blocked'|'investigate'|'reply'|'open'='blocked'
  let round=0,knocks=0,attempts=0
  const needed=hard?3:2
  let collected=false
  let knockedAt=0
  const seen=new Set<number>()
  host.innerHTML='<div class="puzzle-head"><small>解结 ／ 嗔</small><h2>瓦下是谁？</h2><p>先弄清忿为什么拦路，再让它听见你。</p></div><blockquote data-claim hidden></blockquote><div class="eaves-actions"></div><div class="evidence-list"></div><p class="puzzle-note" aria-live="polite"></p><div class="proofs"></div><div class="knock-reply" hidden><button data-knock>在另一侧轻敲 <span data-knock-count>○ ○</span></button><button data-listen>先听瓦下</button></div>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  const scene=host.closest('.trial-paper')!.querySelector<HTMLElement>('.trial-portrait')!
  scene.dataset.eaves=stage
  const release=document.createElement('div')
  release.className='eaves-release'
  release.innerHTML='<img src="'+import.meta.env.BASE_URL+'assets/art-reboot/after-chen.webp" alt="忿抬起爪，小鼠从瓦下出来">'+film('after-chen','再看忿抬爪')
  release.hidden=true
  scene.append(release)
  const exit=document.createElement('button')
  exit.className='eaves-exit'
  exit.textContent='拨开瓦，看看出口'
  scene.append(exit)
  const mouseMark=document.createElement('button')
  mouseMark.className='evidence-mark mark-1'
  mouseMark.textContent='听瓦下'
  mouseMark.setAttribute('aria-label','听瓦下的小鼠')
  scene.append(mouseMark)
  evidence.forEach((piece,i)=>{
    if(i===1)return
    const mark=document.createElement('button')
    mark.className='evidence-mark mark-'+i;mark.textContent=piece.name
    mark.setAttribute('aria-label','勘验'+piece.name)
    mark.onclick=()=>inspect(i);scene.append(mark)
  })
  mouseMark.onclick=()=>{if(stage!=='blocked')inspect(1)}
  function draw(){
    scene.dataset.eaves=stage
    host.dataset.stage=stage
    release.hidden=stage!=='open'
    cueFilm(release,stage==='open')
    exit.hidden=stage!=='blocked'
    exit.textContent=attempts?'再试试拨开瓦':'拨开瓦，看看出口'
    host.querySelector('[data-claim]')!.textContent=claims[Math.min(round,1)].line
    host.querySelector<HTMLElement>('[data-claim]')!.hidden=stage==='blocked'||stage==='open'
    host.querySelector('.evidence-list')!.innerHTML=stage==='investigate'?evidence.map((v,i)=>'<button data-inspect="'+i+'">'+(seen.has(i)?'已看':'查看')+' · '+v.name+'</button>').join(''):''
    host.querySelector('.proofs')!.innerHTML=stage==='investigate'?[...seen].map(i=>'<button data-proof="'+i+'">出示'+evidence[i].name+'</button>').join(''):''
    host.querySelector<HTMLElement>('.knock-reply')!.hidden=stage!=='reply'
    host.querySelector<HTMLButtonElement>('[data-knock]')!.disabled=stage!=='reply'
    host.querySelector('.eaves-actions')!.innerHTML=stage==='open'?'<button data-take>拾起报验单，让小鼠出来</button>':''
  }
  function say(text:string){note.textContent=text}
  function inspect(i:number){
    if(stage==='blocked')return
    clearSign(host);note.classList.remove('ink-hint')
    seen.add(i);say(evidence[i].line);draw()
    if(collected&&seen.size>=needed)win()
  }
  exit.onclick=()=>{
    if(stage!=='blocked')return
    attempts++
    scene.classList.remove('paw-tighten')
    void scene.offsetWidth
    scene.classList.add('paw-tighten')
    say(attempts===1?'忿把爪收紧，瓦又落下一片。这条路被它挡住了。瓦下却有两声很轻的“吱”。':'它还是不放。硬拨只会伤到瓦下的小生命。先听听，或看看断梁。')
    playCue('incorrect')
    if(attempts===1){stage='investigate';draw()}
  }
  host.querySelector('[data-listen]')!.addEventListener('click',()=>{inspect(1);say('瓦下回了两声细弱的“吱”。它不是猎物，是被护住的小鼠。')})
  host.querySelector('[data-knock]')!.addEventListener('click',()=>{
    if(stage!=='reply')return
    const now=performance.now()
    if(now-knockedAt<420){say('轻一点，给它留出回答的空隙。');return}
    knockedAt=now;knocks++
    host.querySelector('[data-knock-count]')!.textContent=knocks===1?'● ○':'● ●'
    scene.dataset.knocks=String(knocks)
    playCue('jade')
    if(knocks<2){say('笃。忿的耳朵转向另一侧。它还在等第二声。');return}
    stage='open';say('笃、笃。小鼠在瓦下回了两声。忿听清了：它不是被赶走，而是被听见了。它慢慢抬起爪。');draw()
  })
  host.onclick=e=>{
    const b=(e.target as Element).closest<HTMLElement>('button');if(!b)return
    if(b.dataset.inspect!==undefined)inspect(Number(b.dataset.inspect))
    if(b.dataset.proof!==undefined){
      clearSign(host);note.classList.remove('ink-hint')
      if(Number(b.dataset.proof)!==claims[Math.min(round,1)].proof){say('这件东西是真的，可它回答不了眼前这句话。再看看别处。');return}
      round++;say('里长看了看爪印，不再催着按爪。忿仍挡着出口：它怕自己的守护赶走了小住户。换到另一侧，轻敲两下，让它听见回应。')
      stage='reply';draw();return
    }
    if(b.hasAttribute('data-take')&&stage==='open'){
      collected=true
      seen.add(2);say('你拾起报验单。小鼠从忿刚让开的空隙钻出来，山色沿着瓦背回来了。')
      if(seen.size>=needed){win();return}
      stage='investigate';say('再看清剩下的痕迹，就能替这一户把前因说完。');draw()
    }
  }
  draw()
  return ()=>{
    if(stage==='blocked'){signTarget(scene,'.eaves-exit');say('先点一次出口，亲耳听听瓦下。忿的阻拦不是一道台词。');return true}
    if(stage==='investigate'){
      const proof=claims[Math.min(round,1)].proof
      inspect(proof)
      signTarget(host,'[data-proof="'+proof+'"]')
      note.classList.add('ink-hint')
      say('问路签 · '+evidence[proof].line+' 点“出示'+evidence[proof].name+'”，回应眼前这句证词。')
      return true
    }
    if(stage==='reply'){signTarget(host,'[data-knock]');say('到另一侧，分两次轻敲。第二声落下，忿才会抬爪。');return true}
    signTarget(host,'[data-take]');say('忿已经让开。拾起报验单，让瓦下的小鼠出来。');return true
  }
}
export function perspective(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void):Aid{
  const tracks=[['小鼠','窄洞','一双小爪印进了细缝。只有探路的鼠能先穿过去，带回绳头。'],['游','绳结','绳头高过鼠的肩，只有游够得着。它得等绳从洞里出来。'],['忿','石板','石板要靠忿的肩托起，托稳前得先把绳子系牢。']]
  const flood=random()<.5
  if(flood){
    tracks[0]=['小鼠','水洞','绳圈垂进洞里，鼠才能衔绳泅过去。先得等游放绳。']
    tracks[1]=['游','柳梢','涨水了。绳圈挂在柳枝上，游能先拨它下水。']
    tracks[2]=['忿','湿石','对岸系住绳头以后，忿才能托开湿石，带大家离开。']
  }
  const steps=flood?[1,0,2]:[0,1,2]
  const order=random()<.5?[2,0,1]:[1,2,0]
  let low=false,placed=0
  host.innerHTML='<div class="puzzle-head"><small>解结 ／ 慢</small><h2>谁该走在前面？</h2><p>碑上按个头排着名次。调低视线，看看它们各自够得到什么。</p></div><label class="view-height">视线　低 <input type="range" min="0" max="100" value="100" aria-label="调整视线高度"> 高</label><div class="ground-tracks"></div><div class="queue"></div><p class="puzzle-note" aria-live="polite"></p>'
  host.querySelector('.puzzle-head p')!.textContent+=(flood?' 今夜涨水，柳枝上挂着绳圈。':' 今夜水落，窄洞里露着绳头。')
  const slider=host.querySelector('input')!,note=host.querySelector<HTMLElement>('.puzzle-note')!
  function draw(){
    low=Number(slider.value)<=38
    const plate=host.closest('.trial-paper') as HTMLElement
    plate.style.setProperty('--eye-level',slider.value+'%');plate.classList.add('height-scene')
    host.querySelector('.ground-tracks')!.innerHTML=low?order.map(i=>'<button data-track="'+i+'">'+tracks[i][1]+'</button>').join(''):'<em>石碑上的大字挡住了地面。</em>'
    host.querySelector('.queue')!.innerHTML=order.map(i=>'<button data-lead="'+i+'" '+(!low||steps.slice(0,placed).includes(i)?'disabled':'')+'>'+tracks[i][0]+(steps.slice(0,placed).includes(i)?' 已过':'先行')+'</button>').join('')
  }
  slider.oninput=()=>{
    clearSign(host);note.classList.remove('ink-hint');note.textContent='';draw()
  }
  host.onclick=e=>{
    const b=(e.target as Element).closest<HTMLElement>('button');if(!b)return
    if(b.dataset.lead!==undefined||b.dataset.track!==undefined){
      clearSign(host);note.classList.remove('ink-hint')
    }
    if(b.dataset.track!==undefined)note.textContent=tracks[Number(b.dataset.track)][2]
    if(b.dataset.lead!==undefined){
      const i=Number(b.dataset.lead)
      if(i!==steps[placed]){note.textContent=i===2?'石板只托起来一寸。先让同伴把绳系好。':tracks[i][2];return}
      placed++;if(placed===(hard?3:2)){win();return}
      note.textContent=placed===1?(flood?'游把绳圈按进水里。谁能从水洞穿过去？':'鼠衔着绳头回来了。现在谁能把绳挂上？'):'绳系好了。还得有人托住石板。';draw()
    }
  }
  draw()
  return ()=>{
    slider.value='15';draw()
    const next=steps[placed]
    signTarget(host,'[data-lead="'+next+'"]')
    note.classList.add('ink-hint')
    note.textContent='问路签 · '+tracks[next][2]+' 点“'+tracks[next][0]+'先行”。'
    return true
  }
}
