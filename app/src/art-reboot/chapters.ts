import {film} from './motion'
import {chenMini} from './chen-scene'
import {knots} from './fieldbook'
import { rewardSlip,type Relic } from './reliquary'
import { sites, pigmentGauge, type Trial, type Mountain } from './trail'
type Art=(name:string)=>string
export const go=(text:string,key:string)=>'<button class="primary" data-do="'+key+'">'+text+'<span aria-hidden="true">→</span></button>'
const scenes={
  chen:{
    outer:'游要穿过落瓦处。忿把脊背压低，爪撑着斜瓦，瓦下轻轻吱了一声。',
    line:'它不扑，也不让。原来它怕的是再有一片瓦落下。',
    inner:'先看清断梁、撑瓦爪和小鼠的位置。梁稳、鼠安全以后，忿才能松爪。',
    end:'小鼠从右下空隙钻出。忿等它走远了才慢慢松爪。游没有赶它，路却开了。',
    heading:'这声吼有个去处'},
  man:{
    outer:'石碑上刻着过山名次，第一名忿，第二名游。小鼠够不到刻名字的地方。我们按名次走了三遍，都卡在同一道缝里。',
    line:'“我家那位也有这么块碑，叫考评。上回排第一，奖他多看一夜门。”',
    inner:'把视线放低。看看窄洞、绳结、石板，各要谁先搭一把手。',
    end:'鼠从绳上抖掉水珠，钻回了洞。我们三个都过来了。我擦掉石碑上的名次，露出旧日水位线。原来这块碑，是提醒大家涨水时互相叫醒的。',
    heading:'低处也有人认路'},
  chi:{
    outer:'渡越是忍着疼，越爱说“没事”。那些年我听见这两个字就钻到床下。寺里百盏灯一齐说“没事”，哪一声才是他？',
    line:'“都点着保险。烧掉的灯油，明天再担心。”忿把最后一盏也点上了。',
    inner:'隐把一盏小灯推来。把灯拖近，看清三个“痴”字，渡散落的三个音节就能回来。',
    end:'“游，我在山上。”百盏灯静下来，我头一回听清他叫我的名字。',
    heading:'灯影有了来处',card:'一截灯芯',memory:'渡剪灯芯时留一小截，说夜里有人回家，总要认得门。'},
  yi:{
    outer:'桥石上刻着渡鞋底踩过的纹。每一块都像真的。忿来回试了三遍，一步也没过去。',
    line:'“此桥查过两回。第二回是谁查的？……我。那更得查。”它把爪垫伸到最松的石头下面。',
    inner:'让三道相同的纹彼此印证。滑一行或一列，接回足够的桥石，就能看出渡走的是哪条路。',
    end:'桥面合上，只有一串湿鞋印朝着山顶。忿先让我的爪落稳，才把自己的爪收回来。',
    heading:'脚印朝山上去',card:'拓下的鞋纹',memory:'渡走湿路时右脚总稍稍往外撇。游认得这道弯，隔着雾也认得。'},
  tan:{
    outer:'渡寄出的家书和旧鱼铃被扣在集市。忿收下每一样落物，连抬爪替我指路的空都没有。',
    line:'“这包要是明天用得上呢？”包袱绳崩开时，它先护住了我脚边的那封信。',
    inner:'布袋容量有限。接住渡的家书和旧鱼铃，点袋里的杂物就能放下。错过的东西还会落回来。',
    end:'信纸上印着一圈鱼铃的锈。渡记得我爱听这声响。我把两件东西贴在一起，铃轻轻响了。',
    heading:'有两样值得带走',card:'鱼形旧铃',memory:'铃舌掉过一次。渡用烧黑的小铜丝修好，从此它只响很轻的一声。'}
}
function motes(){
  return '<div class="pigment-drift" aria-hidden="true">'+[[17,62],[25,34],[33,68],[50,23],[56,58],[69,41],[82,63]].map(([x,y],i)=>'<i style="left:'+x+'%;top:'+y+'%;--delay:'+i*.19+'s"></i>').join('')+'</div>'
}
const clues:Record<Trial,string>={
  chi:'层层虚灯都是倒影，石阶尽头只有一盏真灯。',
  yi:'水下的鞋纹穿过断口，桥石上的纹路可以互相印证。',
  tan:'包袱里套着包袱，只有渡的信和游的铃认得出。',
  chen:'断梁、爪印、报验单，三处痕迹能重新查验。',
  man:'石碑脚下露出了柳绳、窄洞和一块能托起的石板。'
}
export function encounter(kind:Trial,inside:boolean,art:Art,first:boolean){
  const scene=scenes[kind],site=sites[kind]
  const label=inside?'山中线索':'尚待复色'
  const glimpse=first?'<div class="shrine-response"><img class="shrine-still" src="'+art('shrine-contact')+'" alt="游以半玉触像，隐在石纹间醒来">'+film('shrine-response','再看触像')+'</div>':''
  const picture=inside
    ? '<div class="cross-leaf"><figure class="clue-cut"><img src="'+art('inside-'+kind)+'" alt="'+clues[kind]+'"></figure>'+glimpse+motes()+'</div>'
    : '<img class="plate grey" src="'+art(site.image)+'" alt="'+site.name+'尚未复色的山路">'+(first?'<button class="shrine-insert" data-do="meet"><img src="'+art('shrine-contact')+'" alt="游颈前的半玉触到石猫，石纹透出青色"><b>触猫神像</b></button>':'')
  return '<section class="play-layout encounter"><div class="scene crossing '+(inside?'real-across':'')+'">'+picture+'<div class="scene-label">'+label+'　／　'+site.name+'</div></div><div class="guidance"><div class="speaker person person-'+(inside?3:0)+'">'+(inside?'忿':'游')+'</div><div><h2>'+(inside?scene.line:site.poison+' · '+knots[kind].habit)+'</h2><p>'+(inside?scene.inner:scene.outer)+'</p></div>'+go(inside?site.task:'把半玉贴在猫神像上',inside?'enter':'meet')+'</div></section>'
}
export function mini(kind:Trial,art:Art){
  if(kind==='chen')return chenMini(art)
  const site=sites[kind]
  return '<section class="trial-paper painted-trial"><div class="world-pair"><figure class="place-before"><img src="'+art(site.image)+'" alt="'+site.name+'尚未复色"><figcaption>山中 · '+site.name+'</figcaption></figure><figure class="trial-portrait"><img src="'+art('inside-'+kind)+'" alt="'+clues[kind]+'"><figcaption>线索 · '+site.poison+'</figcaption></figure></div><div id="mini"></div></section>'
}
export function cleared(kind:Trial,art:Art,reward:Relic|undefined,earn:number,index:number,pigment=earn){
  const s=scenes[kind]
  const result=kind==='yi'?sites.yi.image:'after-'+kind
  return '<section class="story-page"><div class="after-scene cleared-wash outcome"><img class="story-art" src="'+art(result)+'" alt="'+s.heading+'">'+(kind==='yi'?film('fen-bridge','再看忿松爪'):kind==='chi'?film('chi-step','再看游踏上石阶'):film('after-'+kind,{tan:'再听旧铃',chen:'再看瓦下',man:'再看水落'}[kind]))+'</div><div class="story-copy"><small>卦山行旅　／　解开第'+index+'处心结</small><h1>'+s.heading+'</h1><p>'+s.end+'</p><p class="knock-reply">'+['半玉轻震。山那边，渡第一次听见我走路的声音。','我敲了敲半玉。渡回了两声，这次听得清了。','山顶传来两声轻叩。我抬头，已经看得见渡的手。','我把一路听见的声音收进半玉。门后不再只有“没事”。','守闩的暗号从山下传回来。渡在山那边，等我一起回答。'][index-1]+'</p>'+'<p class="route-sign">带回墨钱 '+earn+' 枚。'+(earn===2?'两墨沿山脊洇开。':'一墨在脚下洇开。')+'</p>'+pigmentGauge(pigment,earn)+(reward?rewardSlip(reward):'')+go('沿复色的路继续','onward')+'<button class="quiet" data-do="back">回望来路</button>'+'</div></section>'
}
export function rest(tea:boolean,art:Art,m:Mountain){
  const choice=(name:string,key:string,ok=true)=>'<button class="quiet" data-do="'+key+'" '+(ok?'':'disabled')+'>'+name+'</button>'
  const goods=tea?choice('一墨 · 换一支问路签','buy-slip',m.ink>=1)+choice('两墨 · 改稳焰灯，余途险题变缓','buy-wick',m.ink>=2)+choice('接下风灯 · 得两签，余途皆险','take-wind')+choice('借一束光 · 免费指点一次','borrow'):choice('借一束光 · 免费指点一次','borrow')+choice('接下风灯 · 得两签，余途皆险','take-wind')
  return '<section class="story-page"><img class="story-art" src="'+art(tea?'yin-awakes':'owner-shadow')+'" alt="'+(tea?'隐在猫神像旁看店':'门后有人起身查闩')+'"><div class="story-copy"><small>'+m.purse()+'</small><h1>'+(tea?'听雨亭 · 只做一单':'檐下两盏灯')+'</h1><p>'+(tea?'隐摊开毛爪，墨钱把它染成了花脸。“庙里说，指路不得收费。灯油那边，可没接到通知。”它只够送你一程。':'门里的人睡了，忿还在值夜。“借光不用还。拿风灯的话，倒有两张签作工钱。就是上山会迎风。”')+'</p><div class="turn-acts">'+goods+go('收起行囊，继续走','rested')+'</div></div></section>'
}
export function summit(step:number,art:Art){
  if(step===3)return '<section class="story-page"><div class="after-scene peak-film"><img class="story-art" src="'+art('peak-together')+'" alt="手与爪在纸缝处相遇，两半玉合成一枚">'+film('summit-answer','再看这一叩')+'</div><div class="story-copy"><small>山顶交界　／　重逢</small><h1>第三下，是我敲的。</h1><p>渡摸到我耳后的硬毛，手停了。“我赶着出门的那些年，你连睡觉也朝着门。”这回他把手放平。我自己凑过去。两半玉磕出一声，接缝还在。</p>'+go('带渡走一遍来时路','homeward')+'</div></section>'
  const picture=art(step===2?'jade-align':'peak-apart')
  const lines=['渡伸出手，我把爪搭过去。一脚踩了个空，手还在裂缝那边。他在自己的半玉上敲了两下。','我的半玉也震了两下。我拨动断口，渡跟着转动手腕。两边的山脊，第一次在同一处接上。','他等着。我也可以转身。风落下来，我伸出爪尖。']
  return '<section class="story-page"><div class="summit-pair step-'+step+'" role="img" aria-label="山脊两岸渐渐合拢，一只手在等猫的回答"><i style="background-image:url('+picture+')"></i><i style="background-image:url('+picture+')"></i><b class="bank left-bank">渡 · 门那边</b><b class="bank right-bank">游 · 门这边</b><button class="touch-paper" data-do="join">'+['隔纸听一听','把两半玉对齐','在他掌心敲一下'][step]+'</button></div><div class="story-copy"><small>山顶交界　／　'+(step+1)+' · 三次轻触</small><h1>等一声回答</h1><p>'+lines[step]+'</p>'+go(['听他敲门','把半玉推近','用爪轻叩第三下'][step],'join')+'</div></section>'
}
