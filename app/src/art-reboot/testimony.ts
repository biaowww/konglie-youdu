import {clearSign,signTarget} from './guidance'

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
  let round=0
  const seen=new Set<number>()
  host.innerHTML='<div class="puzzle-head"><small>解结 ／ 嗔</small><h2>谁先动的手？</h2><p>去现场看，再选一件能推翻街坊说法的证物。</p></div><blockquote data-claim></blockquote><div class="evidence-list"></div><p class="puzzle-note" aria-live="polite"></p><div class="proofs"></div>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  function draw(){
    host.querySelector('[data-claim]')!.textContent=claims[round].line
    host.querySelector('.evidence-list')!.innerHTML=evidence.map((v,i)=>'<button data-inspect="'+i+'">'+(seen.has(i)?'已看':'查看')+' · '+v.name+'</button>').join('')
    host.querySelector('.proofs')!.innerHTML=[...seen].map(i=>'<button data-proof="'+i+'">出示'+evidence[i].name+'</button>').join('')
  }
  function inspect(i:number){
    clearSign(host);note.classList.remove('ink-hint')
    seen.add(i);note.textContent=evidence[i].line;draw()
  }
  const scene=host.closest('.trial-paper')!.querySelector('.trial-portrait')!
  evidence.forEach((piece,i)=>{
    const mark=document.createElement('button')
    mark.className='evidence-mark mark-'+i;mark.textContent=piece.name
    mark.setAttribute('aria-label','勘验'+piece.name)
    mark.onclick=()=>inspect(i);scene.append(mark)
  })
  host.onclick=e=>{
    const b=(e.target as Element).closest<HTMLElement>('button');if(!b)return
    if(b.dataset.inspect!==undefined)inspect(Number(b.dataset.inspect))
    if(b.dataset.proof!==undefined){
      clearSign(host);note.classList.remove('ink-hint')
      if(Number(b.dataset.proof)!==claims[round].proof){note.textContent='这件东西是真的，可它回答不了眼前这句话。再看看别处。';return}
      if(!hard||round===1){win();return}
      round++;note.textContent='验单改了一行。旁边的人还有一句说法。';draw()
    }
  }
  draw()
  return ()=>{
    const proof=claims[round].proof
    inspect(proof)
    signTarget(host,'[data-proof="'+proof+'"]')
    note.classList.add('ink-hint')
    note.textContent='问路签 · '+evidence[proof].line+' 点“出示'+evidence[proof].name+'”，回应眼前这句证词。'
    return true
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
