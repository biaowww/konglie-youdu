import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import './market-scene.css'

type Keepsake='letter'|'bell'|'wick'
type Aid=()=>boolean
type Art=(name:string)=>string

export function tanMini(art:Art){
  return '<section class="trial-paper market-live"><div class="market-stage trial-portrait"><img class="market-art" draggable="false" src="'+art('tan-market-v1')+'" alt="墨点黑猫观察石台上的家书、旧鱼铃和灯芯"></div><div id="mini"></div></section>'
}

const items:{id:Keepsake,name:string,use:string,story:string}[]=[
  {id:'letter',name:'折起的家书',use:'来自门边的一封信。',story:'信末没有“早点回来”，只有一行小字：“门响时，先听清是谁。”'},
  {id:'bell',name:'旧鱼铃',use:'修补过的一只铃。',story:'铃舌补过，只响很轻的一声。那个人修它时，黑猫总把耳朵贴在工作台边。'},
  {id:'wick',name:'一截灯芯',use:'被留下的一小段光。',story:'那个人剪灯芯总留一小截，说火要慢慢续，不必一次烧得通明。'}
]

export function market(host:HTMLElement,random:()=>number,_hard:boolean,win:()=>void):Aid{
  const order=items.slice()
  if(random()<.5)order.reverse()
  const inspected=new Set<Keepsake>()
  let selected:Keepsake|undefined
  const scene=host.closest('.market-live')!.querySelector<HTMLElement>('.market-stage')!
  const spots:Record<Keepsake,[number,number]>={letter:[40,62],bell:[61,55],wick:[81,62]}
  for(const item of items){
    const mark=document.createElement('button')
    mark.className='market-observe'
    mark.dataset.observeObject=item.id
    mark.style.left=spots[item.id][0]+'%'
    mark.style.top=spots[item.id][1]+'%'
    mark.textContent=item.name
    mark.setAttribute('aria-label','查看'+item.name)
    mark.onclick=()=>inspect(item.id)
    scene.append(mark)
  }
  host.innerHTML='<div class="puzzle-head"><small>观察 · 松下集</small><h2>选一件，留作纪念。</h2><p>先听懂，再决定。</p></div><div class="market-objects">'+order.map(item=>'<button data-object="'+item.id+'" data-inspected="false" data-chosen="false"><strong>'+item.name+'</strong><span>'+item.use+'</span><small>先听懂，再选择</small></button>').join('')+'</div><p class="puzzle-note" aria-live="polite"></p><button class="market-confirm" data-confirm disabled>先选一件</button>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  const confirm=host.querySelector<HTMLButtonElement>('[data-confirm]')!
  function draw(){
    host.querySelectorAll<HTMLButtonElement>('[data-object]').forEach(button=>{
      const id=button.dataset.object as Keepsake,chosen=selected===id
      button.dataset.inspected=String(inspected.has(id))
      button.dataset.chosen=String(chosen)
      button.querySelector('small')!.textContent=chosen?'留作纪念 · 再点换一件':inspected.has(id)?'已听懂 · 再点留下':'先听懂，再选择'
      const mark=scene.querySelector<HTMLElement>('[data-observe-object="'+id+'"]')!
      mark.dataset.inspected=String(inspected.has(id))
      mark.dataset.chosen=String(chosen)
      mark.setAttribute('aria-pressed',String(chosen))
    })
    confirm.disabled=!selected
    confirm.textContent=selected?'收下这件旧物':'先选一件'
  }
  function inspect(id:Keepsake){
    clearSign(scene)
    if(inspected.has(id))return
    const item=items.find(piece=>piece.id===id)!
    inspected.add(id)
    note.textContent=item.story
    playCue('turn')
    draw()
  }
  host.onclick=e=>{
    const button=(e.target as Element).closest<HTMLButtonElement>('[data-object]')
    if(!button)return
    const id=button.dataset.object as Keepsake
    clearSign(scene)
    if(!inspected.has(id)){inspect(id);return}
    selected=id
    playCue('slide')
    note.textContent='就把'+items.find(item=>item.id===id)!.name+'留在身边。'
    draw()
  }
  confirm.onclick=()=>{
    if(!selected)return
    note.textContent='这件旧物，之后可以在收藏册里回看。'
    win()
  }
  draw()
  note.textContent='它们只作纪念，不影响后面的关卡。'
  return()=>{
    const next=order.find(item=>!inspected.has(item.id))
    if(next){signTarget(host,'[data-object="'+next.id+'"]');note.textContent='先听懂'+next.name+'，再决定。';return true}
    if(!selected){note.textContent='哪一件愿意留作纪念？没有标准答案。';return true}
    signTarget(host,'[data-confirm]')
    note.textContent='想好了，就收下它。'
    return true
  }
}
