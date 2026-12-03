import {film} from './motion'
import {chenMini} from './chen-scene'
import {yiMini} from './bridge-scene'
import {manMini} from './man-scene'
import {tanMini} from './market-scene'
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
    line:'石碑记得谁高谁低，却不记得谁够得到窄洞。游得自己看清。',
    inner:'看窄洞、绳结和石板各自能让谁够到。水位会变，谁先行动不能照碑上的名次。',
    end:'鼠从绳上抖掉水珠，钻回了洞。我们三个都过来了。我擦掉石碑上的名次，露出旧日水位线。原来这块碑，是提醒大家涨水时互相叫醒的。',
    heading:'低处也有人认路'},
  chi:{
    outer:'渡越是忍着疼，越爱说“没事”。那些年我听见这两个字就钻到床下。寺里百盏灯一齐说“没事”，哪一声才是他？',
    line:'隐是守像的花脸猫。它只教我们怎样把灯移近，不替我们认字。',
    inner:'隐就在神像旁。把灯拖近，听清三个“痴”字，渡散落的三个音节就能回来。',
    end:'“游，我在山上。”百盏灯静下来，我头一回听清他叫我的名字。',
    heading:'灯影有了来处',card:'一截灯芯',memory:'渡剪灯芯时留一小截，说夜里有人回家，总要认得门。'},
  yi:{
    outer:'桥石上留着渡的鞋纹。三块都像真的，游不能靠“看着眼熟”选一块。',
    line:'渡走湿路时，右脚总稍稍往外撇。游认得这道弯，隔着雾也认得。',
    inner:'先看水痕、鞋印方向和裂隙。几块石头都真实存在，但只有一条能把脚印连起来。',
    end:'游踏上那块有连续湿痕的桥石。右脚外撇的鞋印没有断，渡走过的路还在前面。',
    heading:'脚印朝山上去',card:'拓下的鞋纹',memory:'渡走湿路时右脚总稍稍往外撇。游认得这道弯，隔着雾也认得。'},
  tan:{
    outer:'集市要收了。渡的家书、旧鱼铃和灯芯都在摊上。游想把它们全带走，却发现一拿满，就听不见半玉的回应。',
    line:'“留一件给别人，也算给自己留条路。”',
    inner:'先点每件旧物听懂它，再点一次决定带不带。带走什么，会改变后面的观察与行动。',
    end:'我把能带的旧物收进布囊，回头看了一眼留在石台上的那一件。半玉贴着布囊，轻轻应了一声。',
    heading:'有些联系跟你上山',card:'鱼形旧铃',memory:'铃舌掉过一次。渡用烧黑的小铜丝修好，从此它只响很轻的一声。'}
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
  return '<section class="play-layout encounter"><div class="scene crossing '+(inside?'real-across':'')+'">'+picture+'<div class="scene-label">'+label+'　／　'+site.name+'</div></div><div class="guidance"><div class="speaker person person-0">游</div><div><h2>'+(inside?scene.line:site.poison+' · '+knots[kind].habit)+'</h2><p>'+(inside?scene.inner:scene.outer)+'</p></div>'+go(inside?site.task:'把半玉贴在猫神像上',inside?'enter':'meet')+'</div></section>'
}
export function mini(kind:Exclude<Trial,'chi'>,art:Art){
  if(kind==='chen')return chenMini(art)
  if(kind==='yi')return yiMini(art)
  if(kind==='man')return manMini(art)
  return tanMini(art)
}
export function cleared(kind:Trial,art:Art,reward:Relic|undefined,earn:number,index:number,pigment=earn){
  const s=scenes[kind]
  const result=kind==='yi'?'after-yi-v1':'after-'+kind
  return '<section class="story-page"><div class="after-scene cleared-wash outcome"><img class="story-art" src="'+art(result)+'" alt="'+s.heading+'">'+(kind==='yi'?'':kind==='chi'?film('chi-step','再看游踏上石阶'):film('after-'+kind,{tan:'再听旧铃',chen:'再看瓦下',man:'再看水落'}[kind]))+'</div><div class="story-copy"><small>卦山行旅　／　解开第'+index+'处心结</small><h1>'+s.heading+'</h1><p>'+s.end+'</p><p class="knock-reply">'+['半玉轻震。山那边，渡第一次听见我走路的声音。','我敲了敲半玉。渡回了两声，这次听得清了。','山顶传来两声轻叩。我抬头，已经看得见渡的手。','我把一路听见的声音收进半玉。门后不再只有“没事”。','守闩的暗号从山下传回来。渡在山那边，等我一起回答。'][index-1]+'</p>'+'<p class="route-sign">山色 +'+earn+' 墨。'+(earn===2?'两墨沿山脊洇开。':'一墨在脚下洇开。')+'</p>'+pigmentGauge(pigment,earn)+(reward?rewardSlip(reward):'')+go('沿复色的路继续','onward')+'<button class="quiet" data-do="back">回望来路</button>'+'</div></section>'
}
export function rest(_tea:boolean,art:Art,m:Mountain){
  return '<section class="story-page"><img class="story-art" src="'+art('owner-shadow')+'" alt="门后有人终于睡着，门外还留着一盏灯"><div class="story-copy"><small>'+m.purse()+(_tea?' · 听雨亭':' · 半山回声')+'</small><h1>半山 · 两盏灯</h1><p>门里的人终于睡下。忿没有再拦路，只把门闩轻轻扶着。游坐下来听了一会儿：有人守夜，不等于要把谁留下。</p><p>这里没有东西要买。带上来的信物，已经够你走完这条路。</p><div class="turn-acts">'+go('记住灯光，继续走','rested')+'</div></div></section>'
}
export function summit(step:number,art:Art){
  if(step===3)return '<section class="story-page"><div class="after-scene peak-film"><img class="story-art" src="'+art('peak-together')+'" alt="手与爪在纸缝处相遇，两半玉合成一枚">'+film('summit-answer','再看这一叩')+'</div><div class="story-copy"><small>山顶交界　／　重逢</small><h1>第三下，是我敲的。</h1><p>渡摸到我耳后的硬毛，手停了。“我赶着出门的那些年，你连睡觉也朝着门。”这回他把手放平。我自己凑过去。两半玉磕出一声，接缝还在。</p>'+go('带渡走一遍来时路','homeward')+'</div></section>'
  const picture=art(step===2?'jade-align':'peak-apart')
  const lines=['渡伸出手，我把爪搭过去。一脚踩了个空，手还在裂缝那边。他在自己的半玉上敲了两下。','我的半玉也震了两下。我拨动断口，渡跟着转动手腕。两边的山脊，第一次在同一处接上。','他等着。我也可以转身。风落下来，我伸出爪尖。']
  return '<section class="story-page"><div class="summit-pair step-'+step+'" role="img" aria-label="山脊两岸渐渐合拢，一只手在等猫的回答"><i style="background-image:url('+picture+')"></i><i style="background-image:url('+picture+')"></i><b class="bank left-bank">渡 · 门那边</b><b class="bank right-bank">游 · 门这边</b><button class="touch-paper" data-do="join">'+['隔纸听一听','把两半玉对齐','在他掌心敲一下'][step]+'</button></div><div class="story-copy"><small>山顶交界　／　'+(step+1)+' · 三次轻触</small><h1>等一声回答</h1><p>'+lines[step]+'</p>'+go(['听他敲门','把半玉推近','用爪轻叩第三下'][step],'join')+'</div></section>'
}
