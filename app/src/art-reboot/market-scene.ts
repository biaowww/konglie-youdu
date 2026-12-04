import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import type {Approach} from './trail'
import './market-scene.css'

type Keepsake='letter'|'bell'|'wick'
type Aid=()=>boolean
type Art=(name:string)=>string

export function tanMini(art:Art){
  return '<section class="trial-paper market-live"><div class="market-stage trial-portrait"><img class="market-art" draggable="false" src="'+art('tan-market-v1')+'" alt="黑猫在松下古寺石台前观察家书、旧鱼铃和灯芯"></div><div id="mini"></div></section>'
}

const items:{id:Keepsake,name:string,use:string,story:string}[]=[
  {id:'letter',name:'折起的家书',use:'疑关能辨认那个人右脚外撇的记法。',story:'信末没有“早点回来”，只有一行小字：“门响时，先听清是谁。”'},
  {id:'bell',name:'旧鱼铃',use:'嗔关能把小鼠引向安全空隙。',story:'铃舌补过，只响很轻的一声。那个人修它时，黑猫总把耳朵贴在工作台边。'},
  {id:'wick',name:'一截灯芯',use:'痴关少两盏假灯。',story:'那个人剪灯芯总留一小截，说火要慢慢续，不必一次烧得通明。'}
]

export function market(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void,approach?:Approach):Aid{
  const limit=approach?.cord||hard?1:2
  const order=items.slice()
  if(random()<.5)order.reverse()
  const inspected=new Set<Keepsake>(),selected=new Set<Keepsake>()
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
  host.innerHTML='<div class="puzzle-head"><small>观察 · 松下集</small><h2>只能带 '+limit+' 件。</h2><p>不是抢东西，也不是越贵越好。先点物品听懂它，再点一次决定带不带。</p></div><div class="market-objects">'+order.map(item=>'<button data-object="'+item.id+'" data-inspected="false" data-chosen="false"><strong>'+item.name+'</strong><span>'+item.use+'</span><small>先听懂，再选择</small></button>').join('')+'</div><p class="puzzle-note" aria-live="polite"></p><button class="market-confirm" data-confirm disabled>决定带哪件，再离开</button>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  const confirm=host.querySelector<HTMLButtonElement>('[data-confirm]')!
  function draw(){
    host.querySelectorAll<HTMLButtonElement>('[data-object]').forEach(button=>{
      const id=button.dataset.object as Keepsake
      button.dataset.inspected=String(inspected.has(id))
      button.dataset.chosen=String(selected.has(id))
      button.querySelector('small')!.textContent=selected.has(id)?'带走 · 再点放下':inspected.has(id)?'已听懂 · 再点带走':'先听懂，再选择'
      const mark=scene.querySelector<HTMLElement>('[data-observe-object="'+id+'"]')!
      mark.dataset.inspected=String(inspected.has(id))
      mark.dataset.chosen=String(selected.has(id))
      mark.setAttribute('aria-pressed',String(selected.has(id)))
    })
    confirm.disabled=selected.size===0
    confirm.textContent=selected.size?'带好 '+selected.size+' 件，离开集市':'决定带哪件，再离开'
  }
  function inspect(id:Keepsake){
    clearSign(scene)
    if(inspected.has(id))return
    const item=items.find(piece=>piece.id===id)!
    inspected.add(id)
    note.textContent=item.story+'　（'+item.use+'）'
    playCue('turn')
    draw()
  }
  host.onclick=e=>{
    const button=(e.target as Element).closest<HTMLButtonElement>('[data-object]')
    if(!button)return
    const id=button.dataset.object as Keepsake
    clearSign(scene)
    if(!inspected.has(id)){inspect(id);return}
    if(selected.has(id))selected.delete(id)
    else{
      if(selected.size>=limit){note.textContent='袋口已满。先点一件已选的物品放下，再重新决定。';playCue('incorrect');return}
      selected.add(id)
    }
    playCue('slide')
    note.textContent=selected.size?'现在的取舍是：'+[...selected].map(key=>items.find(piece=>piece.id===key)!.name).join('、')+'。':'还没有带走任何物品。'
    draw()
  }
  confirm.onclick=()=>{
    if(!selected.size)return
    for(const id of selected)approach?.keepsakes.add(id)
    note.textContent='有些东西留在集上，有些联系跟你上山。'
    win()
  }
  draw()
  note.textContent='三样都有用，但不能全带走。先听懂，再决定。'
  return()=>{
    const next=order.find(item=>!inspected.has(item.id))
    if(next){signTarget(host,'[data-object="'+next.id+'"]');note.textContent='先听懂'+next.name+'，再决定它和你的哪条路有关。';return true}
    if(!selected.size){note.textContent='想一想：你开局的选择，更需要哪一种补充？没有“全部带走”这个答案。';return true}
    signTarget(host,'[data-confirm]')
    note.textContent='你已经作了取舍。确认以后，这些旧物会影响后面的观察与行动。'
    return true
  }
}
