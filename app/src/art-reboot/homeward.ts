import {go} from './chapters'
import {film} from './motion'
import {sites,type Mountain} from './trail'
import {guest} from './desk'
import {album,relicName,type Relic} from './reliquary'

type Art=(name:string)=>string
type Stop=Mountain['visited'][number]['stop']
const shots:Record<Stop,[string,string]>={
  chi:['after-chi','青灯照见了原先藏在灰里的石阶。那声“游”，这次只从一盏灯里传出来。'],
  yi:['after-yi-v1','右脚外撇的湿鞋印没有断。游已经沿着渡走过的桥石，继续向上。'],
  tan:['after-tan','旧铃旁的赭红沿绳结洇开。原来信封上那一点颜色，是鱼铃留下的锈。'],
  chen:['after-chen','印泥渗过那张平安告示，纸底露出一行小脚印。后来再有瓦响，街坊先抬头看梁。'],
  man:['after-man','青苔爬过碑上的名次。石缝里的细绳沾上土黄，这回谁都看得见它从哪里来。'],
  tea:['yin-awakes','亭边又见一片青叶。雨过了，叶尖还替另一边的山挂着一滴水。'],
  eaves:['owner-shadow','门闩上有一圈淡黄的灯光。门里的人终于睡着，爪印还在门外。'],
  top:['peak-together','山这边的呼吸和山那边的掌心，终于落在同一张纸上。'],
  boss:['fen-soft','忿把爪从闩上收回来。门里那位，终于肯自己推门。'],
  start:['door-rhythm','山脚的第一声敲门，还是习惯先替别人回答。']
}
const pigmentKey='youdu-afterimages-pigment-v1'
const colour:Partial<Record<Stop,number>>={}
try{
  const stored=guest?{}:JSON.parse(localStorage.getItem(pigmentKey)??localStorage.getItem('youdu-doorway-pigment-v1')??localStorage.getItem('youdu-five-pigment-v1')??localStorage.getItem('youdu-return-pigment-v1')??'{}')
  for(const k of Object.keys(shots) as Stop[]){
    if(Number.isInteger(stored?.[k])&&stored[k]>0&&stored[k]<=5)colour[k]=stored[k]
  }
}catch{/* An unavailable store only affects future visits. */}
export function restore(stops:Mountain['visited'],bonus:number){
  const knots=stops.filter(n=>'poison' in sites[n.stop]).length
  for(const {stop} of stops)colour[stop]=Math.min(5,Math.max(knots,(colour[stop]??0)+1+bonus))
  try{if(!guest)localStorage.setItem(pigmentKey,JSON.stringify(colour))}catch{/* Keep the current journey. */}
}
export function fenScene(which:'gate'|'hearth'|'peak',step:number,art:Art){
  const faces={
    gate:[
      ['fen-guard','不许开。','守门的红猫叫忿。它爪下压着一张纸：“我家那个人一听见关门就醒。上山可以，先签个‘一定回来’。”我低头看，纸上全是它自己的爪印。'],
      ['fen-guard','越推，爪扣得越紧。','石缝里簌簌落灰。忿朝我龇牙，身子却一直横在风口，替什么人挡着冷风。'],
      ['fen-soft','等它把话说完。','红色退下去，我才看见它冻得发抖。“上回门一开，他等了一夜。”我把半玉给它看：“我也等过。我要去找渡。”它挪开了一只爪。']
    ],
    hearth:[['fen-latch','同一道门闩','神像照出忿家里的夜晚。门里是它的主人。门闩已磨出槽。那人躺下又爬起来，摸了第三遍。门外，忿睡着的爪子也跟着扣紧了一下。“我看着呢。”忿说得太轻，门里没听见。它只好冲着门外喊：“都别走！”']],
    peak:[
      ['fen-rage','最后一道门闩','渡就在雾的那一边。忿又挡在我前面，这回爪尖都在抖。“你过去了，谁告诉我，这条路还能回来？”'],
      ['fen-soft','听见了吗？','我把半玉贴在它爪上。渡的声音顺着裂口传过来。它听了很久，才把玉推回我胸前：“去吧。我替你听着路。”'],
      ['fen-soft','那就一起等。','我在它身边坐下。风从我们中间过去，谁也没少。忿把压在石头上的爪放开一点：“那我送你到这里。”']
    ]
  }
  const [image,title,text]=faces[which][step]
  const watch=which==='hearth'?'<div class="watch-response">'+film('fen-watch','再看守闩')+'</div>':
    which==='gate'&&step===0?'<div class="watch-response">'+film('fen-guard','再看拦门')+'</div>':''
  let acts=go('听忿说完','listen')
  if(which==='gate')acts=step===2?go('从它让出的路进山','walk'): (step===0?go('试着推开山门','push'):'')+go('收回爪，听一听','listen')
  else if(which==='hearth')acts=go('把它的这句话记住','walk')
  else acts=step===0?go('让它听半玉里的声音','lend')+go('陪它在门边坐一会儿','sit'):go('和它一起推开雾','cross')
  return '<section class="story-page fen-turn"><div class="fen-frame"><img src="'+art(image)+'" alt="忿在'+(image==='fen-latch'?'门后守夜':(image==='fen-rage'||image==='fen-guard')?'风口拦路':'风中松开了爪')+'">'+watch+'<b aria-hidden="true">'+((image==='fen-rage'||image==='fen-guard')?'止':image==='fen-soft'?'息':'')+'</b></div><div class="story-copy"><small>忿　／　'+({gate:'山门',hearth:'门内',peak:'山脊'}[which])+'</small><h1>'+title+'</h1><p>'+text+'</p><div class="turn-acts">'+acts+'</div></div></section>'
}
export function replay(stops:Mountain['visited'],i:number,final:boolean,art:Art){
  const n=stops[i],s=shots[n.stop],layers=n.stop==='top'?5:colour[n.stop]??1
  const next=i+1<stops.length?'<button class="quiet" data-do="forward">下一幕</button>':go(final?'收卷':'回山图','leave-replay')
  return '<section class="homeward return-film" data-stop="'+n.stop+'" data-repeat="'+i+'"><div class="return-view" style="--colour:'+Math.min(1,.38+layers*.155)+'"><img class="return-grey" src="'+art(s[0])+'" alt=""><img class="return-colour" src="'+art(s[0])+'" alt="'+s[1]+'"></div><div class="return-copy"><h1>'+sites[n.stop].name+'</h1><small>'+ (i+1)+' / '+stops.length+'</small></div><div class="turn-acts"><button class="quiet" data-break>暂停与退出</button>'+next+(final&&i+1<stops.length?'<button class="quiet" data-do="skip-replay">跳至卷尾</button>':'')+'</div></section>'
}
export function colophon(m:Mountain,art:Art,shared:boolean,found:Relic|undefined){
  const echoes:Partial<Record<Stop,string>>={
    chi:'渡又说“没事”。我习惯性地往床下缩。他改了口：“其实手有点疼。”我趴在他手边，这回不用猜。',
    chen:'隔壁哐当一响，渡脱口喊我的名字。他停了一下，自己去看。是窗栓松了。我那只抬起来准备逃的爪子，慢慢放回地上。',
    man:'渡换上灯芯才发觉，灯挂得太高，我的碗全在阴影里。他把脸降到我耳边看了一眼。那盏灯从此低了一截。',
    yi:'入夜，渡又折回来查门。往常他走几趟，我就起来几趟。这次他摸到我的耳尖，把凳子拉过来，陪我在门边睡着了。',
    tan:'搬家那年，渡把每件旧物都塞进箱子，我也学会往窝里叼东西。今夜他清空一只抽屉。我把旧鱼铃放进去，当啷，只响了一声。'
  }
  const home=echoes[m.visited[0].stop]
  const lastKnock=shared?'门外的忿松了爪。门里，有人给它垫了一块旧衣。':'忿挪开一只爪。门里的人坐下来，陪它等了一会儿。'
  return '<section class="door-cover home-cover"><img src="'+art('peak-together')+'" alt="渡和游在山脊以手与爪相认"><div class="cover-copy"><small>卷终 · 今夜有人应门</small><h1>空裂：游渡</h1><p data-home-echo>'+home+'</p><details><summary>山下的忿</summary><p>'+lastKnock+'</p></details><p class="route-sign">再攀会换一条路，信物重新选择，山色重新铺开。'+(guest?'本次访客的藏品仍在。':'已得藏品留在图册。')+'</p>'+go('再攀一次','new-walk')+album()+'<div class="turn-acts"><button class="quiet" data-do="look-back">重看归途</button><button class="quiet" data-do="home-cover">回到序章封面</button></div>'+(found?'<small class="home-found">本程拾得 · '+relicName(found)+'</small>':'')+'</div></section>'
}
