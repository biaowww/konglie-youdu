import './relic-mount.css'
import './timeline.css'
import {playCue} from './soundscape'
import {guest} from './desk'
const relics = {
  affidavit:{name:'平安底联',type:'街坊留档',place:'落瓦巷',hint:'验清落瓦的前因',inscription:'查无啮痕，仍有余温。',story:'底联比正本少一行。油灯一照，压痕里还有四个小字：“承蒙它挡。”第二天巷里的瓦匠牵来一架梯子。'},
  tide:{name:'无名水尺',type:'山坪石拓',place:'量高坪',hint:'在低处找到过路次序',inscription:'水来时，大家一样高。',story:'第一道刻痕齐过红猫的肩，最底下的一道只及鼠耳。最早知道水涨的，总是洞里的小住户。'},
  idol: {name:'守隙猫像', type:'山祠旧物', place:'卦山山脚', hint:'解开古寺心结后偶得', inscription:'石上双耳，一听此山，一听彼山。', story:'空裂过后的头一场雨，神像左耳生了苔，右耳还落着干灰。雨只下在山的一面。'},
  chi: {name:'一截灯芯', type:'灯下拾遗', place:'山腰古寺', hint:'在古寺辨清灯影', inscription:'灯尽可续，莫剪到根。', story:'那个人修灯时，总剪下焦黑的一截，再把新芯挑高。黑猫隔着冷灶，也认得这股油味。'},
  yi: {name:'拓下的鞋纹', type:'桥边拓片', place:'回身桥', hint:'在残桥接回石纹', inscription:'过桥的人去了，桥还认得脚。', story:'两张桥拓叠在灯下，水渍恰好合拢。最右边那道鞋纹偏出去一点，是那个人的记法。'},
  tan: {name:'鱼形旧铃', type:'补过的铜器', place:'松下集', hint:'在集市取舍行囊', inscription:'响一声，也够认人。', story:'鱼腹里缠着一圈黑铜丝。那个人修过它，铃声便低了半分。黑猫从未认错这只。'},
  sprig: {name:'听雨枝', type:'两界草木', place:'听雨亭', hint:'听雨后再解一结', inscription:'一枝分两岸，各听各的雨。', story:'老树向阳的一侧长青叶，背阴的一侧总沾着雨。两面叶子会在同一声呼唤里翻过来。'},
  fen: {name:'红猫 · 守闩相', type:'山中异相', place:'避风檐', hint:'接桥或避风后解结', inscription:'再摸一遍，就回去睡。', story:'门早闩好了。那人起来第三回，摸到的是一只温热的爪子。第二天，红猫身上多了一笔蓝痕。'},
  council: {name:'群猫议事帖', type:'废殿记事', place:'山间废殿', hint:'在古寺或旧铃旁拾得', inscription:'每只猫，都听见一点。', story:'黑猫想去找声音，红猫坚持闩门，守像猫负责记录。它们都在替主人担心，只是办法不同。'}
} as const
export type Relic = keyof typeof relics
const timeline:Relic[]=['idol','council','chi','tan','affidavit','fen','yi','tide','sprig']
type Story={phase:string,actor:string,chapter:string,title:string,image:string,body:string}
const stories:Record<Relic,Story>={
  idol:{phase:'01 · 空裂之后',actor:'守像猫',chapter:'事件一',title:'一只耳朵听雨',image:'story-idol-v1.webp',body:'空裂那天，雨只落在猫神像的一边。守像猫这才知道，山被分成了两边。'},
  council:{phase:'01 · 空裂之后',actor:'群猫',chapter:'事件二',title:'那次群猫开会',image:'story-council-v1.webp',body:'第二天，山里的猫聚到废殿。黑猫想找回门后的声音，红猫坚持先把门闩好，守像猫负责记录。<mark>它们都在替主人担心，只是办法不同</mark>。'},
  chi:{phase:'02 · 回避',actor:'黑猫',chapter:'事件一',title:'他总说没事',image:'story-chi-v1.webp',body:'那个人修灯时烫到了手，仍说<mark>没事</mark>。黑猫记住了这句没有说出口的疼。'},
  tan:{phase:'02 · 回避',actor:'黑猫',chapter:'事件二',title:'只带一只铃',image:'story-tan-v1.webp',body:'搬家时，那个人把旧物塞进箱子，黑猫也把铃叼进窝。后来他清空一只抽屉，说<mark>想念不必装满</mark>。黑猫把修过的旧铃放进去，只响一声。'},
  affidavit:{phase:'03 · 守门',actor:'红猫',chapter:'事件一',title:'红猫自己闩上了门',image:'story-affidavit-v1.webp',body:'主人一遍遍摸门闩。红猫想起他曾说“别再走了”，便自己把门扣死。它以为，<mark>闩住就是保护</mark>。'},
  fen:{phase:'03 · 守门',actor:'红猫',chapter:'事件二',title:'红猫自己松了爪',image:'story-affidavit-v1.webp',body:'两下轻叩之后，红猫听见主人，也听见门外的黑猫。它主动抬起门闩，让主人自己决定什么时候出门。'},
  yi:{phase:'04 · 回应',actor:'同行者',chapter:'事件一',title:'先听完，再回答',image:'story-yi-v2.webp',body:'黑猫听见脚步声总想先抬爪。这一次，它先听水声和门后的呼吸，才认出那个人右脚微撇的鞋印。<mark>回应不是抢答</mark>。'},
  tide:{phase:'04 · 回应',actor:'同行者',chapter:'事件二',title:'低处也有路',image:'story-tide-v1.webp',body:'水涨时，洞里的小鼠最先报信。黑猫系绳，红猫托石。没有谁名次更高，只有<mark>彼此叫醒</mark>。'},
  sprig:{phase:'05 · 放手',actor:'守像猫',chapter:'尾声',title:'答案还在路上',image:'story-sprig-v1.webp',body:'守像猫不告诉黑猫该往哪里走。它只提醒：<mark>先听清，再选择回应</mark>。剩下的路，要自己走完。'}
}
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
export function registerKeepsake(id:Relic){keepCard(id)}
const dropChance=.34
const allRelics=Object.keys(relics) as Relic[]
export const isAlbumComplete=()=>owned.size===allRelics.length
export function rollRelic(kind:import('./trail').Trial,rest:string|undefined,random:()=>number,lastTrial=false):Relic|undefined{
  if(!guest)for(const id of read(storeKey))owned.add(id)
  if(isAlbumComplete()||(!lastTrial&&random()>=dropChance))return
  const pool:Relic[]=kind==='chi'?['chi','idol','council']:kind==='yi'?['yi','fen']:kind==='chen'?['affidavit','fen','council']:kind==='man'?['tide','idol']:['tan']
  if(rest==='tea')pool.push('sprig')
  if(rest==='eaves'&&!pool.includes('fen'))pool.push('fen')
  let missing=pool.filter(id=>!owned.has(id))
  if(lastTrial&&!missing.length)missing=allRelics.filter(id=>!owned.has(id))
  if(!missing.length)return
  const found=missing[Math.floor(random()*missing.length)]
  keepCard(found);return found
}
export function album(){return '<button class="album-tab" data-cabinet>收藏图册　'+owned.size+' / '+allRelics.length+(isAlbumComplete()?' · 已集齐':'')+'</button>'}
const asset=(id:Relic)=>id==='council'?import.meta.env.BASE_URL+'assets/art-reboot/story-council-v1.webp':import.meta.env.BASE_URL+'assets/art-reboot/'+('relic-'+id)+(id==='affidavit'||id==='idol'?'-cut.png':'.webp')
export const relicName=(id:Relic)=>relics[id].name
export function rewardSlip(id:Relic){
  return '<button class="reward-slip" data-relic="'+id+'"><img src="'+asset(id)+'" alt=""><span><small>本程拾得 · 已收入收藏</small><b>'+relics[id].name+'</b></span><em>翻看 ↗</em></button>'
}
const storyArt=(id:Relic)=>import.meta.env.BASE_URL+'assets/art-reboot/'+stories[id].image
const phases=[...new Set(timeline.map(id=>stories[id].phase))]
export function openCabinet(first?:string){
  if(document.querySelector('.cabinet'))return
  const dialog=document.createElement('dialog')
  dialog.className='cabinet';dialog.setAttribute('aria-label','山中物志与游渡纪事')
  document.body.append(dialog)
  let selected:Relic|undefined=isRelic(first)&&owned.has(first)?first:undefined
  let storyId:Relic|undefined
  let mode:'objects'|'stories'='objects'
  function paint(){
    const tabs='<nav class="collection-tabs" aria-label="收藏分类"><button data-objects aria-pressed="'+(mode==='objects')+'">山中物志</button><button data-timeline aria-pressed="'+(mode==='stories')+'">游渡纪事　'+timeline.filter(id=>owned.has(id)).length+' / '+timeline.length+'</button></nav>'
    const heading='<div class="cab-head"><div><small>'+(mode==='stories'?'沿途拾得的短故事':'山中物志')+'</small><h2>'+(mode==='stories'?'游渡纪事':'收藏图册')+'</h2></div><button data-leave aria-label="合起物志">合册　×</button></div>'+tabs
    if(mode==='stories'){
      const story=storyId?stories[storyId]:undefined
      dialog.innerHTML=heading+(story&&storyId?
        '<article class="story-spread" data-story="'+storyId+'" data-order="'+timeline.indexOf(storyId)+'"><small>'+story.phase+' · '+story.actor+' · '+story.chapter+'</small><h3>'+story.title+'</h3><img src="'+storyArt(storyId)+'" alt="'+story.title+'"><p>'+story.body+'</p><button class="return-index" data-story-index>←　回到纪事时间线</button></article>':
        '<div class="timeline-shell"><p>沿墨线向右，拾起山中的小事。</p><div class="story-track" aria-label="从左到右的章节时间线">'+phases.map((phase,chapter)=>{
          const events=timeline.filter(id=>stories[id].phase===phase)
          return '<section class="story-chapter" data-chapter="'+chapter+'"><div class="story-events">'+events.map(id=>{
            const i=timeline.indexOf(id),unlocked=owned.has(id),story=stories[id]
            return '<button class="story-node '+(unlocked?'unlocked':'locked')+'" data-story="'+id+'" data-order="'+i+'" data-phase="'+story.phase+'" '+(unlocked?'':'disabled')+'><img class="story-node-art" src="'+storyArt(id)+'" alt=""><span class="story-event-copy"><small class="story-phase">'+story.actor+' · '+story.chapter+'</small><b>'+(unlocked?story.title:'尚未听见')+'</b></span></button>'
          }).join('')+'</div><div class="story-chapter-axis"><i></i><small>0'+(chapter+1)+'</small><h4>'+phase.slice(5)+'</h4></div></section>'
        }).join('')+'</div></div>')
      return
    }
    const gallery=Object.entries(relics).map(([key,r])=>{
      const id=key as Relic
      return owned.has(id)?'<button class="specimen" data-piece="'+id+'"><img src="'+asset(id)+'" alt=""><b>'+r.name+'</b></button>':'<div class="specimen unopened"><img class="faint-print" src="'+asset(id)+'" alt=""><small>'+r.place+'</small><small>'+r.hint+'</small></div>'
    }).join('')
    const card=selected?relics[selected]:undefined
    dialog.innerHTML=heading+(card&&selected?
      '<div class="card-view" data-relic-view="'+selected+'"><button class="folio-card" data-flip aria-label="翻至卡背" aria-pressed="false"><span class="card-face recto"><small>'+card.type+'</small><img src="'+asset(selected)+'" alt="'+card.name+'的手绘图"><b>'+card.name+'</b><em>轻点翻面　↻</em></span><span class="card-face verso" aria-hidden="true"><small>'+card.place+' · 物记</small><b>'+card.name+'</b><i>'+card.inscription+'</i><span>'+card.story+'</span><em>再看正面　↻</em></span></button></div><button class="return-index" data-story="'+selected+'">读这段旧事　→</button><button class="return-index" data-index>←　回到物志目录</button>':
      '<div class="album-cover"><img src="'+import.meta.env.BASE_URL+'assets/art-reboot/artist-card-cut.png" alt="画师的墨点原作与手绘卡框"><p class="cab-caption">'+(owned.size?'已收 '+owned.size+' 件。点开旧物，翻面读它的来历。':'行囊还是空的。路上解开心结，有时会拾到这些旧物。')+'<br>'+(!guest&&inherited.size?'旧版沿用 '+inherited.size+' 件。':'')+(priorHere?'此前已收 '+priorHere+' 件。':'')+'本次拾得 '+fresh.size+' 件。'+(isAlbumComplete()?'八件旧物已集齐，可以逐张翻阅来历。':'每次解结都有机会拾得。走完五结，至少带回一件尚未收藏的旧物。')+'</p></div><div class="specimens">'+gallery+'</div>')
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
    if(el.hasAttribute('data-timeline')){mode='stories';storyId=undefined;selected=undefined}
    else if(el.hasAttribute('data-objects')){mode='objects';storyId=undefined}
    else if(el.hasAttribute('data-story-index'))storyId=undefined
    else if(isRelic(el.dataset.story)&&owned.has(el.dataset.story)){mode='stories';storyId=el.dataset.story;selected=undefined}
    else if(el.hasAttribute('data-index')){selected=undefined;mode='objects'}
    else if(isRelic(el.dataset.piece)&&owned.has(el.dataset.piece)){selected=el.dataset.piece;mode='objects';storyId=undefined}
    paint()
    dialog.querySelector<HTMLElement>(mode==='stories'?(storyId?'[data-story-index]':'[data-timeline]'):(selected?'[data-flip]':'[data-objects]'))?.focus()
  }
  paint();dialog.showModal();dialog.querySelector<HTMLElement>(selected?'[data-flip]':'[data-leave]')?.focus()
}
