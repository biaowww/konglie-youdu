import type { Trial } from './trail'

export const knots:Record<Trial,{name:string,habit:string,action:string,tint:string}>={
  chi:{name:'痴',habit:'看不清就当了真',action:'提灯辨出渡的声音',tint:'#365f71'},
  yi:{name:'疑',habit:'查了还不敢信',action:'辨清水痕与鞋纹，再踏上桥石',tint:'#555073'},
  tan:{name:'贪',habit:'什么都舍不得丢',action:'读懂旧物，决定带走哪几件',tint:'#795722'},
  chen:{name:'嗔',habit:'一着急就怪错人',action:'看清梁与鼠，再让忿松爪',tint:'#8e3e2c'},
  man:{name:'慢',habit:'只看谁比谁高',action:'看水位与绳索，安排协作',tint:'#416447'}
}
const people=[
  ['游','你扮演的黑猫','渡一赶时间，它就往门边跑。空裂以后，隔着两界，它的身体还记得这件事。'],
  ['渡','游的主人','出门前他会敲两下门。现在他握着半块玉，在卦山另一边等游。'],
  ['隐','守猫神像的花脸猫','游把半玉往石像上一碰，这只花脸猫就会醒来。它只在守像时教游怎样观察，不替游选择答案。'],
  ['忿','守门的猫','主人半夜总要起身查闩。忿学会了用身体顶门，拦下每一个要走的人。量高坪上，它用同一副肩膀托住大家需要固定的石板。']
]
const worlds=[
  ['空裂','城与卦山裂成了彼此碰不到的两面。同一扇门，游和渡各站一边。'],
  ['失色的山','断桥、落瓦、百盏一样的灯。半玉贴上石像，游能听到这里发生过的事。解开一处，颜色就沿着走过的路回来。'],
  ['五毒','贪、嗔、痴、慢、疑。人把这些习惯带回家，猫也学会了攥紧、戒备和躲藏。卦山把这种牵连留在五处地方。']
]
const walk=[
  ['开局信物','山脚只能选择一件信物：稳焰灯、旧鱼铃或麻绳短笺。每种都有收益与代价，决定这一程怎样观察和行动。'],
  ['选路','一回上山解五处心结。朱砂线通往眼下能走的地方，淡墨线画出后面的路。半山只听一段旧事，没有商店；终关与山顶仍在上方。'],
  ['解结','用半玉触碰猫神像，看看眼前哪里不对。照灯、辨物、观察现场或与同伴协作。寻常题添一墨，难题添两墨。山色只用来复色，不是货币。'],
  ['半玉提示','看不出下一步时，点“半玉指向一个观察处”。它不消耗任何东西，只提示该看哪里，不告诉你选什么。'],
  ['山中物志','旧物在解结后才可能出现。有尚未收齐的旧物时，走完一趟攀登至少能拾到一件。点已获得的卡面可翻看背面的来历，重新攀登后仍能翻阅。'],
  ['游渡纪事','每件旧物还对应一章短故事。拾得后，从收藏册的“游渡纪事”按章节阅读；故事顺序固定，新的章节随重玩逐步解锁。']
]
export function chapter(topic:string){
  if(topic==='people')return '<dl class="ink-entries cast">'+people.map(([name,role,detail],i)=>'<div><dt><b class="person person-'+i+'">'+name+'</b>'+role+'</dt><dd>'+detail+'</dd></div>').join('')+'</dl>'
  if(topic==='knots')return '<dl class="ink-entries">'+Object.values(knots).map(k=>'<div><dt><b class="poison-mark" style="--tint:'+k.tint+'">'+k.name+'</b>'+k.habit+'</dt><dd>'+k.action+'。</dd></div>').join('')+'</dl>'
  return '<dl class="ink-entries">'+(topic==='world'?worlds:walk).map(([term,detail])=>'<div><dt>'+term+'</dt><dd>'+detail+'</dd></div>').join('')+'</dl>'
}
