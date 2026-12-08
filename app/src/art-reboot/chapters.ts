import {film} from './motion'
import {chenMini} from './chen-scene'
import {yiMini} from './bridge-scene'
import {manMini} from './man-scene'
import {tanMini} from './market-scene'
import {knots} from './fieldbook'
import { rewardSlip,type Relic } from './reliquary'
import { sites, pigmentGauge, type Trial, type Mountain } from './trail'
import {inkScene} from './ink-art'
type Art=(name:string)=>string
export const go=(text:string,key:string)=>'<button class="primary" data-do="'+key+'">'+text+'<span aria-hidden="true">→</span></button>'
const scenes={
  chen:{
    outer:'落瓦处，红猫压低脊背，爪撑斜瓦。瓦下有一只小鼠。',
    line:'它不是扑食，是在怕下一片瓦落下。',
    inner:'先看断梁、撑瓦爪和小鼠。梁稳、鼠安以后，红猫才能松爪。',
    end:'小鼠从空隙钻出。红猫等它走远才松爪，路让开了。',
    heading:'这声吼有个去处'},
  man:{
    outer:'石碑刻着过山名次。小鼠够不到刻名处，前面的路也屡走不通。',
    line:'名次不会告诉你，谁够得着窄洞。',
    inner:'看窄洞、绳结和石板各自能让谁够到。水位会变，谁先行动不能照碑上的名次。',
    end:'小鼠、黑猫和红猫都过来了。碑下露出的旧水位线，原是用来提醒彼此涨水的。',
    heading:'低处也有人认路'},
  chi:{
    outer:'寺里百盏灯都说“没事”。其中哪一声，才来自门那边？',
    line:'守像的花脸猫只示范怎样移灯，不替人认字。',
    inner:'把灯移近，辨认三处藏着“痴”的灯影。',
    end:'“回来，我在山上。”百盏灯静下来，那个声音终于完整了。',
    heading:'灯影有了来处',card:'一截灯芯',memory:'那个人剪灯芯时留一小截，说夜里有人回家，总要认得门。'},
  yi:{
    outer:'桥石上留着鞋纹。三块都像真的，不能只凭眼熟。',
    line:'那个人的右脚总稍稍向外撇。',
    inner:'先看水痕、鞋印方向和裂隙。几块石头都真实存在，但只有一条能把脚印连起来。',
    end:'黑猫踏上湿痕连续的桥石。外撇的右脚印没有断，路还在前面。',
    heading:'脚印朝山上去',card:'拓下的鞋纹',memory:'那个人走湿路时右脚总稍稍往外撇。隔着雾也能辨认。'},
  tan:{
    outer:'家书、旧鱼铃和灯芯都在石台上，却不能全带走。',
    line:'留下一些，才能听见半玉的回应。',
    inner:'先点每件旧物听懂它，再点一次决定带不带。带走什么，会改变后面的观察与行动。',
    end:'旧物收进布囊，另一些留在石台上。半玉轻轻应了一声。',
    heading:'有些联系跟你上山',card:'鱼形旧铃',memory:'铃舌掉过一次。那个人用烧黑的小铜丝修好，从此它只响很轻的一声。'}
}
const clues:Record<Trial,string>={
  chi:'层层虚灯都是倒影，石阶尽头只有一盏真灯。',
  yi:'水下的鞋纹穿过断口，桥石上的纹路可以互相印证。',
  tan:'只有那封信和旧铃，带着同一个人的痕迹。',
  chen:'断梁、爪印、报验单，三处痕迹能重新查验。',
  man:'石碑脚下露出了柳绳、窄洞和一块能托起的石板。'
}
export function encounter(kind:Trial,inside:boolean,_art:Art,first:boolean){
  const scene=scenes[kind],site=sites[kind]
  const label=inside?'山中线索':'尚待复色'
  const picture=inside
    ? '<div class="cross-leaf"><figure class="clue-cut" aria-label="'+clues[kind]+'">'+inkScene(kind)+'</figure></div>'
    : inkScene(kind,false,'plate grey')+(first?'<button class="shrine-insert" data-do="meet"><b>触猫神像</b></button>':'')
  return '<section class="play-layout encounter"><div class="scene crossing '+(inside?'real-across':'')+'">'+picture+'<div class="scene-label">'+label+'　／　'+site.name+'</div></div><div class="guidance"><div class="speaker person person-0">观察</div><div><h2>'+(inside?scene.line:site.poison+' · '+knots[kind].habit)+'</h2><p>'+(inside?scene.inner:scene.outer)+'</p></div>'+go(inside?site.task:'把半玉贴在猫神像上',inside?'enter':'meet')+'</div></section>'
}
export function mini(kind:Exclude<Trial,'chi'>){
  if(kind==='chen')return chenMini()
  if(kind==='yi')return yiMini()
  if(kind==='man')return manMini()
  return tanMini()
}
export function cleared(kind:Trial,_art:Art,reward:Relic|undefined,earn:number,index:number,pigment=earn){
  const s=scenes[kind]
  return '<section class="story-page"><div class="after-scene cleared-wash outcome">'+inkScene(kind,true,'story-art')+'</div><div class="story-copy"><small>卦山行旅　／　解开第'+index+'处心结</small><h1>'+s.heading+'</h1><p>'+s.end+'</p>'+pigmentGauge(pigment,earn)+(reward?rewardSlip(reward):'')+go('沿复色的路继续','onward')+'<button class="quiet" data-do="back">回望来路</button>'+'</div></section>'
}
export function rest(stop:'tea'|'eaves'|'memory',_art:Art,m:Mountain){
  if(stop==='memory')return '<section class="story-page"><div class="rest-ink">'+inkScene('memory')+'</div><div class="story-copy"><small>山中异响　／　未知节点</small><h1>几件小事，围成半圈。</h1><p>废殿里没有争吵。几枚墨色不同的印子围着一张白纸，各自补上一笔。空裂以后，猫们也试着弄明白山上发生了什么。</p><div class="turn-acts">'+go('收下这页，继续走','rested')+'</div></div></section>'
  return '<section class="story-page"><div class="rest-ink">'+inkScene('eaves')+'</div><div class="story-copy"><small>'+m.purse()+(stop==='tea'?' · 听雨亭':' · 半山回声')+'</small><h1>半山 · 两盏灯</h1><p>两盏灯隔着一道门。门闩没有锁死，门外也不必一直守着。黑猫坐下来听了一会儿：守夜，不等于要把谁留下。</p><div class="turn-acts">'+go('记住灯光，继续走','rested')+'</div></div></section>'
}
export function summit(step:number,art:Art){
  if(step===3)return '<section class="story-page"><div class="after-scene peak-film"><img class="story-art" src="'+art('peak-together')+'" alt="手与爪在纸缝处相遇，两半玉合成一枚">'+film('summit-answer','再看这一叩')+'</div><div class="story-copy"><small>山顶交界　／　重逢</small><h1>第三下，终于有了回答。</h1><p>门后的人叫渡，黑猫叫游。原来它一路寻找的，是养它的人。渡把手放平，游自己凑过去。两半玉磕出一声，接缝还在。</p>'+go('陪他们走一遍来时路','homeward')+'</div></section>'
  const picture=art(step===2?'jade-align':'peak-apart')
  const lines=['门后的人伸出手，黑猫把爪搭过去。两边各有一声轻叩，还没有完整的回应。','两半玉隔着裂缝轻轻震动。转动断口，让山脊在同一处对齐。','门后的人没有催促。黑猫也可以自己决定是否靠近。']
  return '<section class="story-page"><div class="summit-pair step-'+step+'" role="img" aria-label="山脊两岸渐渐合拢，两半玉等待回应"><i style="background-image:url('+picture+')"></i><i style="background-image:url('+picture+')"></i><button class="touch-paper" data-do="join">'+['隔纸听一听','把两半玉对齐','在他掌心敲一下'][step]+'</button></div><div class="story-copy"><small>山顶交界　／　'+(step+1)+' · 三次轻触</small><h1>等一声回答</h1><p>'+lines[step]+'</p>'+go(['听他敲门','把半玉推近','用爪轻叩第三下'][step],'join')+'</div></section>'
}
