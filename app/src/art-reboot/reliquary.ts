import './relic-mount.css'
import {playCue} from './soundscape'
import {guest} from './desk'
const relics = {
  affidavit:{name:'平安底联',type:'街坊留档',place:'落瓦巷',hint:'验清落瓦的前因',inscription:'查无啮痕，仍有余温。',story:'底联比正本少一行。油灯一照，压痕里还有四个小字：“承蒙它挡。”第二天巷里的瓦匠牵来一架梯子。'},
  tide:{name:'无名水尺',type:'山坪石拓',place:'量高坪',hint:'在低处找到过路次序',inscription:'水来时，大家一样高。',story:'第一道刻痕齐过忿的肩，最底下的一道只及鼠耳。报水的人忘了署名。这许多年，最早知道水涨的，还是洞里的小住户。'},
  idol: {name:'守隙猫像', type:'山祠旧物', place:'卦山山脚', hint:'解开古寺心结后偶得', inscription:'石上双耳，一听此山，一听彼山。', story:'空裂过后的头一场雨，神像左耳生了苔，右耳还落着干灰。山民这才知道，雨只下在山的一面。'},
  chi: {name:'一截灯芯', type:'灯下拾遗', place:'山腰古寺', hint:'在古寺辨清灯影', inscription:'灯尽可续，莫剪到根。', story:'渡修灯有个习惯，剪下焦黑的一截，再把新芯挑高。空裂那夜，游隔着冷灶闻见了这股油味。'},
  yi: {name:'拓下的鞋纹', type:'桥边拓片', place:'回身桥', hint:'在残桥接回石纹', inscription:'过桥的人去了，桥还认得脚。', story:'两张桥拓叠在灯下，水渍恰好合拢。只有最右边那道鞋纹偏出去一点。渡走湿石，总这样撇脚。'},
  tan: {name:'鱼形旧铃', type:'补过的铜器', place:'松下集', hint:'在集市取舍行囊', inscription:'响一声，也够认人。', story:'鱼腹里缠着一圈黑铜丝。渡修过它，铃声便低了半分。集上同样的铃有百十只，游从未认错这只。'},
  sprig: {name:'听雨枝', type:'两界草木', place:'听雨亭', hint:'听雨后再解一结', inscription:'一枝分两岸，各听各的雨。', story:'老树向阳的一侧长青叶，背阴的一侧总沾着雨。有人在亭下叫名字时，两面的叶子会一齐翻过来。'},
  fen: {name:'忿 · 守闩相', type:'山中异相', place:'避风檐', hint:'接桥或避风后解结', inscription:'再摸一遍，就回去睡。', story:'门早闩好了。那人起来第三回，摸到的却是一只温热的爪子。第二天，忿身上多了一笔蓝痕。'}
} as const
export type Relic = keyof typeof relics
const isRelic=(v:unknown):v is Relic=>typeof v==='string' && Object.hasOwn(relics,v)
const storeKey='youdu-dots-cards-v1'
function read(key:string):Relic[]{
  try {const values:unknown=JSON.parse(localStorage.getItem(key)??'[]');return Array.isArray(values)?values.filter(isRelic):[]}catch{return []}
}
const inherited=new Set<Relic>(guest?[]:[...read('youdu-afterimages-cards-v1'),...read('youdu-doorway-cards-v1'),...read('youdu-five-cards-v1'),...read('youdu-mountain-letters-v1'),...read('youdu-ink-lab-cards-v1'),...read('youdu-return-cards-v1')])
const owned=new Set<Relic>([...inherited,...(guest?[]:read(storeKey))])
const priorHere=owned.size-inherited.size
const fresh=new Set<Relic>()
function keepCard(id:Relic){
  owned.add(id);fresh.add(id)
  if(guest)return
  try{for(const k of read(storeKey))owned.add(k);localStorage.setItem(storeKey,JSON.stringify([...owned]))}catch{/* Still kept in this session. */}
}
const dropChance=.34
const allRelics=Object.keys(relics) as Relic[]
export const isAlbumComplete=()=>owned.size===allRelics.length
export function rollRelic(kind:import('./trail').Trial,rest:string|undefined,random:()=>number,lastTrial=false):Relic|undefined{
  if(!guest)for(const id of read(storeKey))owned.add(id)
  if(isAlbumComplete()||(!lastTrial&&random()>=dropChance))return
  const pool:Relic[]=kind==='chi'?['chi','idol']:kind==='yi'?['yi','fen']:kind==='chen'?['affidavit','fen']:kind==='man'?['tide','idol']:['tan']
  if(rest==='tea')pool.push('sprig')
  if(rest==='eaves'&&!pool.includes('fen'))pool.push('fen')
  let missing=pool.filter(id=>!owned.has(id))
  if(lastTrial&&!missing.length)missing=allRelics.filter(id=>!owned.has(id))
  if(!missing.length)return
  const found=missing[Math.floor(random()*missing.length)]
  keepCard(found);return found
}
export function album(){return '<button class="album-tab" data-cabinet>收藏图册　'+owned.size+' / '+allRelics.length+(isAlbumComplete()?' · 已集齐':'')+'</button>'}
const asset=(id:Relic)=>import.meta.env.BASE_URL+'assets/art-reboot/'+('relic-'+id)+(id==='affidavit'||id==='idol'?'-cut.png':'.webp')
export const relicName=(id:Relic)=>relics[id].name
export function rewardSlip(id:Relic){
  return '<button class="reward-slip" data-relic="'+id+'"><img src="'+asset(id)+'" alt=""><span><small>本程拾得 · 已收入收藏</small><b>'+relics[id].name+'</b></span><em>翻看 ↗</em></button>'
}
export function openCabinet(first?:string){
  if(document.querySelector('.cabinet'))return
  const dialog=document.createElement('dialog')
  dialog.className='cabinet';dialog.setAttribute('aria-label','山中物志')
  document.body.append(dialog)
  let selected:Relic|undefined=isRelic(first)&&owned.has(first)?first:undefined
  function paint(){
    const gallery=Object.entries(relics).map(([key,r])=>{
      const id=key as Relic
      return owned.has(id)?'<button class="specimen" data-piece="'+id+'"><img src="'+asset(id)+'" alt=""><b>'+r.name+'</b></button>':'<div class="specimen unopened"><img class="faint-print" src="'+asset(id)+'" alt=""><small>'+r.place+'</small><small>'+r.hint+'</small></div>'
    }).join('')
    const card=selected?relics[selected]:undefined
    dialog.innerHTML='<div class="cab-head"><div><small>山中物志</small><h2>收藏图册</h2></div><button data-leave aria-label="合起物志">合册　×</button></div>'+(card&&selected?
      '<div class="card-view" data-relic-view="'+selected+'" data-mount="'+(selected==='idol'||selected==='affidavit'?'paper':'ink')+'" style="--mount:url('+new URL(import.meta.env.BASE_URL+'assets/art-reboot/artist-rim.webp',document.baseURI).href+')"><button class="folio-card" data-flip aria-label="翻至卡背" aria-pressed="false"><span class="card-face recto"><small>'+card.type+'</small><img src="'+asset(selected)+'" alt="'+card.name+'的手绘图"><b>'+card.name+'</b><em>轻点翻面　↻</em></span><span class="card-face verso" aria-hidden="true"><small>'+card.place+' · 物记</small><b>'+card.name+'</b><i>'+card.inscription+'</i><span>'+card.story+'</span><em>再看正面　↻</em></span></button></div><button class="return-index" data-index>←　回到物志目录</button>':
      '<div class="album-cover"><img src="'+import.meta.env.BASE_URL+'assets/art-reboot/artist-card-cut.png" alt="画师的墨点原作与手绘卡框"><p class="cab-caption">'+(owned.size?'已收 '+owned.size+' 件。点开旧物，翻面读它的来历。':'游的口袋还是空的。路上解开心结，有时会拾到这些旧物。')+'<br>'+(!guest&&inherited.size?'旧版沿用 '+inherited.size+' 件。':'')+(priorHere?'此前已收 '+priorHere+' 件。':'')+'本次拾得 '+fresh.size+' 件。'+(isAlbumComplete()?'八件旧物已集齐，可以逐张翻阅来历。':'每次解结都有机会拾得。走完五结，至少带回一件尚未收藏的旧物。')+'</p></div><div class="specimens">'+gallery+'</div>')
  }
  dialog.addEventListener('close',()=>dialog.remove(),{once:true})
  dialog.onclick=e=>{
    const el=(e.target as Element).closest<HTMLElement>('button')
    if(!el){if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}return}
    if(el.hasAttribute('data-leave')){dialog.close();return}
    if(el.hasAttribute('data-flip')){
      playCue('turn')
      const back=el.classList.toggle('turned')
      el.setAttribute('aria-pressed',String(back));el.setAttribute('aria-label',back?'翻至正面':'翻至卡背')
      el.querySelector('.recto')!.setAttribute('aria-hidden',String(back))
      el.querySelector('.verso')!.setAttribute('aria-hidden',String(!back));return
    }
    const old=selected
    if(el.hasAttribute('data-index'))selected=undefined
    else if(isRelic(el.dataset.piece)&&owned.has(el.dataset.piece))selected=el.dataset.piece
    paint()
    dialog.querySelector<HTMLElement>(selected?'[data-flip]':'[data-piece="'+old+'"]')?.focus()
  }
  paint();dialog.showModal();dialog.querySelector<HTMLElement>(selected?'[data-flip]':'[data-leave]')?.focus()
}
