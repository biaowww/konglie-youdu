import {cueFilm} from './motion'
import './style.css'
import { comicSpread, panelCount, showPanel, playFolioSound, stopFolioSound } from './folio'

import './mountain.css'
import './print.css'
import './return.css'
import './five.css'
import './doorway.css'
import './afterimages.css'
import './dots.css'
import './journey.css'
import './chi-rebuild.css'
import {startScore,reuniteScore,suspendScore,resumeScore,stopScore,playCue,sceneScore} from './soundscape'
import {openDesk} from './desk'
import {testimony,perspective} from './testimony'
import {replay,restore,fenScene,colophon} from './homeward'
import {rollRelic, registerKeepsake, type Relic, openCabinet} from './reliquary'
import { Mountain, sites, type Trial, type PathKind } from './trail'
import { encounter, mini, cleared, rest, summit } from './chapters'
import { bridge, market } from './puzzles'
import {bossEncounter,bossCleared,bossMini,bossPuzzle} from './boss'
import {originChoices} from './origins'
import {labMode,labLogic} from './play-mode'
import {openCasualPrototype} from './casual-lab'
type Phase = 'comic' | 'title' | 'path' | 'map' | 'outer' | 'guide' | 'inner' | 'clear' | 'rest' | 'summit' | 'fen' | 'replay' | 'colophon'
const newMountain = () => new Mountain(crypto.getRandomValues(new Uint32Array(1))[0])
let mountain = newMountain()
let active:Trial='chi'
let reunion=0
let earned=0
let reward:Relic|undefined
let found:Relic|undefined
let meeting:'gate'|'hearth'|'peak'='gate'
let fenStep=0, replayStep=0, replayTimer=0
let shared=false, finalWalk=false, paused=false
function startReplay(final:boolean){finalWalk=final;replayStep=0;paused=false;phase='replay'}
function meetFen(where:typeof meeting){meeting=where;fenStep=0;phase='fen'}
const game = document.querySelector<HTMLElement>('#game')!
const art = (name: string) => import.meta.env.BASE_URL + 'assets/art-reboot/' + name + '.webp'
const originalArt = (name:string) => import.meta.env.BASE_URL + 'assets/' + name
let chiMoveTimer=0,chiCatTimer=0,chiCatAnimation=0
let phase: Phase = 'title'
let frame = 0
let furthestFrame = 0
let hintTimer = 0
const collected = new Set<number>()
const memories = ['回来', '我在', '山上']
const positions = [
  { x: 19, y: 28, id: 0 }, { x: 67, y: 25, id: 1 }, { x: 52, y: 68, id: 2 },
]
const chiSpots:[number,number][]=[[19,28],[37,20],[67,25],[81,40],[28,48],[52,43],[70,59],[18,72],[42,75],[61,82],[82,76],[52,68]]
let words=positions.map(w=>({...w}))
let focus = { x: 22, y: 44 }
let pointer: { id: number, x: number, y: number, moved: boolean } | null = null
let hintActive = false

const action = (label: string, key: string) => '<button class="primary" data-do="' + key + '">' + label + '<span aria-hidden="true">→</span></button>'
const stamp = '<img class="brand-cat" src="'+art('artist-logo')+'" alt="">'
function header() {
  const tools='<header><div class="brand">' + stamp + '<strong>空裂：游渡</strong></div><div class="tools"><button data-settings aria-label="设定" title="设定"><img src="'+import.meta.env.BASE_URL+'assets/art-reboot/menu-settings.png" alt=""></button><button data-break aria-label="暂停与退出" title="暂停与退出"><img src="'+import.meta.env.BASE_URL+'assets/art-reboot/menu-pause.png" alt=""></button></div></header>'
  if(!labMode)return tools
  return tools+'<nav class="lab-strip" aria-label="测试版关卡导航"><strong>测试版 · 固定种子 0</strong><button data-lab="back">← 回退</button><button data-lab="map">地图</button>'+(['chi','chen','man','yi','tan'] as Trial[]).map(id=>'<button data-lab="'+id+'">'+({chi:'痴',chen:'嗔',man:'慢',yi:'疑',tan:'贪'}[id])+'</button>').join('')+'<span>新玩法</span><button data-lab="catch-proto">接物原型</button><button data-lab="match-proto">记忆配对</button><button data-lab="balance-proto">玉衡称物</button><button data-lab="path-proto">一笔过隙</button></nav>'
}
function titlePage() {
  return '<section class="door-cover title-cover"><img src="'+art('home-ink-v1')+'" alt="墨点聚成的黑猫坐在门缝旁"><div class="cover-copy"><h1>空裂：游渡</h1><p>门那边，还有回应。</p>'+action('开始','start')+'</div></section>'
}
function inner() {
  return '<section class="play-layout chi-inner-layout"><div class="scene inner chi-lamp-sea" id="field" aria-label="在原画灯海中拖动探灯寻找痴字"><img draggable="false" class="plate chi-lamp-field" src="'+originalArt('chi-lamp-field-original.webp')+'" alt="原画灯海，由无数三横线煤油灯和墨点构成">' +
  '<div class="scene-label">山腰古寺　／　灯海寻痴</div><div class="progress" aria-label="收回的声音"><span>玉玦</span> <strong id="count">0 / 3</strong></div>' +
  '<div class="glyphs">' + words.map((w,i)=>'<button class="glyph chi-glyph chi-variant-'+w.id+'" data-glyph="'+i+'" aria-label="辨认第'+(i+1)+'种痴字" style="left:'+w.x+'%;top:'+w.y+'%">'+'<span>痴</span>'+'</button>').join('') +
  '</div><img class="chi-lamp-ink-layer" src="'+originalArt('chi-lamp-ink-mask.webp')+'" alt="" aria-hidden="true" draggable="false"><img class="chi-redcat" src="'+originalArt('fen-run-derived.webp')+'" alt="" aria-hidden="true" draggable="false"><div class="fog"></div><div class="lens"></div><div class="wisp" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div id="echo" aria-live="polite"></div></div>' +
  '<div class="guidance"><div class="guide-text"><h2 id="guide-title">在灯海里，找三种“痴”。</h2><p id="guide" aria-live="polite">拖动光圈，看清后轻点。三处书形都不一样。</p></div><div class="chi-guide-actions"><button class="hint" data-do="hint">照向一处</button><button class="hint" data-do="chi-toggle" aria-pressed="'+mountain.hard+'" '+(collected.size===3?'disabled':'')+'>'+(mountain.hard?'高难度 · 字会移位':'普通难度 · 字不移动')+'</button></div></div></section>'
}
function render() {
  window.clearTimeout(replayTimer)
  window.clearTimeout(hintTimer);  pointer = null
  window.clearInterval(chiMoveTimer);window.clearInterval(chiCatTimer);cancelAnimationFrame(chiCatAnimation);chiCatAnimation=0
  const views:Record<Phase,()=>string>={
    comic:()=>comicSpread(art), title:titlePage, path:()=>originChoices(art), map:()=>mountain.draw(art),
    outer:()=>mountain.current?.stop==='boss'?bossEncounter(art,false):encounter(active,false,art,mountain.knotsCleared===0),guide:()=>mountain.current?.stop==='boss'?bossEncounter(art,true):encounter(active,true,art,mountain.knotsCleared===0),
    inner:()=>mountain.current?.stop==='boss'?bossMini(art):active==='chi'?inner():mini(active,art),
    clear:()=>mountain.visited.at(-1)?.stop==='boss'?bossCleared(art,earned,mountain.pigment):cleared(active,art,reward,earned,mountain.knotsCleared,mountain.pigment), rest:()=>rest(mountain.current?.stop==='tea'?'tea':mountain.current?.stop==='memory'?'memory':'eaves',art,mountain),
    summit:()=>summit(reunion,art),
    fen:()=>fenScene(meeting,fenStep,art),
    replay:()=>replay(mountain.visited,replayStep,finalWalk,art),
    colophon:()=>colophon(mountain,art,shared,found)
  }
  const place=phase==='clear'?mountain.visited.at(-1)?.stop:mountain.current?.stop
  game.innerHTML = '<div class="shell">'+header()+views[phase]()+'<footer><span>空裂：游渡</span><span>'+(({comic:'归山序卷',title:'卦山来信',path:'山脚信物',map:'卦山行旅',rest:'山中歇脚',summit:'山顶交界',fen:'红猫的门',replay:'回望卦山',colophon:'卷终'} as Record<string,string>)[phase]??(place?sites[place].name:sites[active].name))+'</span></footer></div>'
  game.dataset.phase = phase
  game.dataset.place = place?sites[place].name:sites[active].name
  game.dataset.path = mountain.path??''
  if(phase==='map')mountain.revealRoute()
  sceneScore(phase==='summit'&&reunion===3?'reunion':phase==='inner'?'puzzle':phase==='map'?'map':'story')
  game.querySelectorAll('.watch-response,.shrine-response').forEach(el=>cueFilm(el,true))
  if(phase==='replay' && (finalWalk||replayStep<mountain.visited.length-1)){
    const pause=document.createElement('button');pause.className='quiet';pause.dataset.do='pause-film'
    pause.textContent=paused?'自动行走':'停步细看';game.querySelector('.turn-acts')!.append(pause)
    if(!paused)replayTimer=window.setTimeout(()=>{if(document.hidden){paused=true;render()}else advance(replayStep===mountain.visited.length-1?'leave-replay':'forward')},finalWalk?3200:5600)
  }
  if(phase==='clear')cueFilm(game.querySelector('.after-scene')!,true)
  if (phase==='comic') showPanel(frame,furthestFrame,false)
  if(phase==='summit'&&reunion===3)cueFilm(game.querySelector('.peak-film')!,true)
  if (phase==='inner') {
    const host=game.querySelector<HTMLElement>('#mini')
    let assist:()=>boolean
    if(active==='chi'){
      bindField();startChiChaos()
      assist=()=>{const i=words.findIndex(w=>w.id!==undefined&&!collected.has(w.id));if(i<0)return false;showHint(false);return true}
    }else{
      const puzzles={yi:bridge,tan:market,chen:testimony,man:perspective}
      assist=mountain.current?.stop==='boss'?bossPuzzle(host!,mountain.random,()=>advance('finish')):puzzles[active](host!,mountain.random,mountain.hard,()=>advance('finish'))
    }
    game.dataset.difficulty=mountain.hard?'hard':'normal'
    if(mountain.path==='flame'){
      const help=document.createElement('button')
      help.className='ask-slip';help.dataset.askSlip=''
      help.textContent='探灯 · 指向一个观察处'
      help.onclick=()=>{
        const marked=game.querySelector<HTMLElement>('.signed-target')
        if(marked){marked.focus({preventScroll:true});return}
        if(!assist())help.disabled=true;else playCue('hint')
      }
      ;(host??game.querySelector('.guidance')!).append(help)
    }
    if(labMode&&mountain.current?.stop!=='boss'&&active!=='yi')(host??game.querySelector('.guidance')!).insertAdjacentHTML('beforeend',labLogic(active))
  }
}
function startChiChaos(){
  const relocate=()=>{
    if(phase!=='inner'||active!=='chi'||collected.size===3)return
    words.forEach((w,i)=>{
      if(collected.has(w.id))return
      const occupied=new Set(words.filter((_,j)=>j!==i).map(v=>v.x+','+v.y))
      const options=chiSpots.filter(([x,y])=>!occupied.has(x+','+y))
      const spot=options[Math.floor(mountain.random()*options.length)]
      w.x=spot[0];w.y=spot[1]
      const glyph=document.querySelector<HTMLElement>('[data-glyph="'+i+'"]')!
      glyph.style.left=w.x+'%';glyph.style.top=w.y+'%'
      glyph.animate([{opacity:.15},{opacity:1}],{duration:420})
    })
    focusAt(focus.x,focus.y)
    setGuide('灯影刚刚换了位置。','已经找到的不会离开。移动光圈，重新看清剩下的字。')
  }
  const runCat=()=>{
    const cat=document.querySelector<HTMLElement>('.chi-redcat');if(!cat||collected.size===3||chiCatAnimation)return
    const s=field(),rect=s.getBoundingClientRect(),width=cat.offsetWidth,height=cat.offsetHeight
    const fromLeft=focus.x<50,startX=fromLeft?-width:rect.width+width,endX=fromLeft?rect.width+width:-width
    const startY=Math.min(rect.height*.72,focus.y/100*rect.height+80)
    const started=performance.now(),duration=3000
    let exit:{x:number,y:number}|null=null
    cat.classList.add('running');s.classList.add('cat-crossing')
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const tick=(now:number)=>{
      const t=Math.min(1,(now-started)/duration)
      const targetX=Math.max(-width*.15,Math.min(rect.width-width*.85,focus.x/100*rect.width-width/2))
      const targetY=Math.max(0,Math.min(rect.height-height,focus.y/100*rect.height-height*.55))
      let x=targetX,y=targetY
      if(t<.58){
        const p=1-Math.pow(1-t/.58,3)
        x=startX+(targetX-startX)*p;y=startY+(targetY-startY)*p
      }else if(t>=.72){
        if(!exit)exit={x:targetX,y:targetY}
        const p=Math.pow((t-.72)/.28,2)
        x=exit.x+(endX-exit.x)*p;y=exit.y+(startY-exit.y)*p
      }
      cat.style.left=x+'px';cat.style.top=y+'px';cat.style.opacity=t<.08?String(t/.08):t>.9?String((1-t)/.1):'.88'
      cat.dataset.targetX=String(Math.round(targetX));cat.dataset.phase=t<.58?'approach':t<.72?'dwell':'leave'
      s.classList.toggle('cat-dwell',t>=.5&&t<.76)
      if(t<1)chiCatAnimation=requestAnimationFrame(tick)
      else{
        chiCatAnimation=0;cat.classList.remove('running');s.classList.remove('cat-crossing','cat-dwell');cat.style.opacity='0'
      }
    }
    chiCatAnimation=requestAnimationFrame(tick)
  }
  if(mountain.hard)chiMoveTimer=window.setInterval(relocate,5200)
  chiCatTimer=window.setInterval(runCat,mountain.hard?6800:12000)
  window.setTimeout(runCat,900)
}
function beginInner(){
  phase='inner';collected.clear();hintActive=false
  const spots=chiSpots.slice()
  for(let i=spots.length-1;i>0;i--){const j=Math.floor(mountain.random()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]]}
  words=positions.map((w,i)=>({...w,x:spots[i][0],y:spots[i][1]}))
  focus={x:50,y:52}
}
function jumpLab(key:string){
  if(key==='catch-proto'||key==='match-proto'||key==='balance-proto'||key==='path-proto'){
    const prototypes={ 'catch-proto':'catch', 'match-proto':'match', 'balance-proto':'balance', 'path-proto':'path' } as const
    openCasualPrototype(prototypes[key]);return
  }
  if(key==='back'){
    mountain.current=null
    mountain.visited.pop()
    phase='map';render();return
  }
  mountain=new Mountain(0);mountain.path='flame'
  if(key==='map'){phase='map';render();return}
  if(!(['chi','chen','man','yi','tan'] as string[]).includes(key))return
  const layer=mountain.layers.findIndex(nodes=>nodes.some(node=>node.stop===key))
  if(layer<0)return
  for(let i=0;i<layer;i++)mountain.visited.push(mountain.layers[i][0])
  mountain.current=mountain.layers[layer].find(node=>node.stop===key)!
  active=key as Trial;beginInner();render()
}
function advance(key: string) {
  if(key==='chi-toggle'&&collected.size===3)return
  if(key==='chi-toggle'&&phase==='inner'&&active==='chi'&&mountain.current){mountain.current.hard=!mountain.hard;playCue('turn')}
  if(key==='meet'||key==='join'||key.startsWith('path-'))playCue('jade')
  else if(key==='cross')playCue('step')
  if (phase === 'comic' && (key === 'next' || key === 'previous')) {
    if (key === 'next' && frame === panelCount - 1) {
      stopFolioSound();meetFen('gate')
    } else {
      frame = Math.max(0, frame + (key === 'next' ? 1 : -1))
      furthestFrame = Math.max(furthestFrame, frame)
      showPanel(frame, furthestFrame);playFolioSound(frame)
      return
    }
  }
  if (key === 'start' && phase==='title'){phase='comic';startScore();playFolioSound(0)}
  if(phase==='path'&&key.startsWith('path-')){mountain.path=key.slice(5) as PathKind;if(mountain.path==='bell')registerKeepsake('tan');phase='map'}
  if (phase==='map' && key.startsWith('route-')) {
    const node=mountain.choose(Number(key.slice(6)));if(!node)return
    if(node.stop==='top'){reunion=0;meetFen('peak')}
    else if(node.stop==='tea'||node.stop==='eaves'||node.stop==='memory'){phase='rest'}
    else if(node.stop==='boss'){active='chen';phase='outer'}
    else {active=node.stop as Trial;phase='outer'}
  }
  if(phase==='fen'){
    if(key==='push'&&meeting==='gate'&&fenStep===0)fenStep=1
    if(key==='listen'&&meeting==='gate')fenStep=2
    if(key==='walk'&&meeting==='hearth')phase='map'
    else if(key==='walk'&&meeting==='gate'&&fenStep===2)phase='path'
    if((key==='lend'||key==='sit')&&meeting==='peak'){shared=key==='lend';fenStep=shared?1:2}
    if(key==='cross'&&meeting==='peak'&&fenStep>0)phase='summit'
  }
  if(key==='join'&&phase==='summit'&&reunion<3){
    reunion++;if(reunion===3){mountain.complete();reuniteScore()}
  }
  if(key==='homeward'&&phase==='summit'&&reunion===3)startReplay(true)
  if(key==='look-back'&&phase==='colophon')startReplay(true)
  if(key==='new-walk'&&phase==='colophon'){
    mountain=newMountain();found=undefined;reward=undefined;reunion=0;shared=false;finalWalk=false;phase='path';startScore()
  }
  if(key==='onward'&&phase==='clear'){if(mountain.knotsCleared===2)meetFen('hearth');else phase='map'}
  if(key==='back'&&phase==='clear')startReplay(false)
  if(phase==='rest'&&key==='rested'){if(mountain.current?.stop==='memory')registerKeepsake('council');mountain.complete();phase='map'}
  if(phase==='replay'){
    if(key==='pause-film')paused=!paused
    if(key==='forward')replayStep=Math.min(replayStep+1,mountain.visited.length-1)
    if(key==='rewind')replayStep=Math.max(0,replayStep-1)
    if(key==='skip-replay'||(key==='leave-replay'&&replayStep===mountain.visited.length-1)){
      if(finalWalk){stopScore();phase='colophon'}
      else if(mountain.knotsCleared===2)meetFen('hearth')
      else phase='map'
    }
  }
  if (key === 'meet') phase = 'guide'
  if(key==='enter'&&phase==='guide'&&active==='chi'){
    const scene=game.querySelector<HTMLElement>('.chi-contact-scene')
    if(scene&&!scene.classList.contains('is-dissolving')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      scene.classList.add('is-dissolving')
      game.querySelector<HTMLButtonElement>('.chi-station')!.disabled=true
      game.querySelector('.guidance h2')!.textContent='灯影漫过来了。'
      game.querySelector('.guidance p')!.textContent='沿着玉上的青光，走进同一座寺的灯海。'
      window.setTimeout(()=>{beginInner();render()},900)
      return
    }
    beginInner()
  }else if (key === 'enter') beginInner()
  if(key==='finish'&&phase==='inner'&&mountain.current){
    const resting=mountain.visited.find(n=>n.stop==='tea'||n.stop==='eaves')
    reward=found?undefined:rollRelic(active,resting?.stop,mountain.rewardRandom,mountain.knotsCleared>=4)
    if(reward)found=reward
    playCue(reward?'found':'solve')
    earned=mountain.hard?2:1;mountain.complete();restore(mountain.visited,earned-1);phase='clear'
  }
  render()
}
function field() { return document.querySelector<HTMLElement>('#field')! }
function setGuide(title: string, text: string) {
  document.querySelector('#guide-title')!.textContent = title
  document.querySelector('#guide')!.textContent = text
}
function focusAt(x: number, y: number) {
  focus = { x: Math.min(100, Math.max(0,x)), y: Math.min(100,Math.max(0,y)) }
  const s = field(), r = s.getBoundingClientRect()
  s.style.setProperty('--fx', focus.x + '%'); s.style.setProperty('--fy', focus.y + '%')
  const radius = Math.min(104, Math.max(mountain.hard?39:58, r.width * (mountain.hard?.09:.13)))
  s.style.setProperty('--radius', radius + 'px')
  s.querySelectorAll<HTMLElement>('.glyph').forEach(el=>{
    const w = words[Number(el.dataset.glyph)]
    el.classList.toggle('lit', Math.hypot((w.x-focus.x)*r.width/100,(w.y-focus.y)*r.height/100) < radius * .91)
  })
}
function showHint(sound=true) {
  const i = words.findIndex(w=>w.id !== undefined && !collected.has(w.id))
  if (i < 0) return
  const w = words[i]; hintActive = true
  focusAt(Math.min(92,w.x+7),Math.max(8,w.y-5))
  setGuide('这一带的回声似曾相识。','别只追最亮的灯。把光在附近慢慢移动，听清哪一声像门那边，再决定点不点。')
  if(sound)playCue('hint')
}
function remind() {
  window.clearTimeout(hintTimer)
  if (collected.size < 3) hintTimer = window.setTimeout(()=>{
    if (phase !== 'inner' || hintActive) return
    setGuide('需要一处方向。','点“照向一处”，光圈会移到尚未找到的痴字附近。')
  }, 17000)
}
function pick(i: number) {
  if (collected.size === 3) return
  const w = words[i], s = field(), el = s.querySelector<HTMLButtonElement>('[data-glyph="'+i+'"]')!
  if (!el.classList.contains('lit')) { setGuide('这里还看不真切。','把亮处拖到字上，再轻点一次。'); return }
  if (w.id === undefined) { setGuide('这盏灯只会照出自己的影子。','看准病字旁里藏着“知”的那个“痴”。玉玦会留住已经收回的声音。'); playCue('incorrect'); remind(); return }
  if (collected.has(w.id)) return
  collected.add(w.id); hintActive = false; el.disabled = true; el.classList.add('taken');el.classList.remove('signed-target')
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const origin = el.getBoundingClientRect()
    const jade = s.querySelector('.progress')!.getBoundingClientRect()
    const fleck = document.createElement('span')
    fleck.className = 'flying-ink'
    fleck.setAttribute('aria-hidden', 'true')
    fleck.textContent = '痴'
    const startX = origin.x + origin.width/2, startY = origin.y + origin.height/2
    fleck.style.left = startX + 'px'; fleck.style.top = startY + 'px'
    document.body.append(fleck)
    const dx = jade.x + jade.width/2 - startX, dy = jade.y + jade.height/2 - startY
    const flight = fleck.animate([
      {transform:'translate(-50%, -50%) scale(1)', opacity:1},
      {transform:'translate('+dx+'px, '+dy+'px) scale(.15)', opacity:0}
    ], {duration:650,easing:'cubic-bezier(.3,.05,.35,1)'})
    flight.onfinish = () => fleck.remove()
  }
  const n=collected.size
  s.style.setProperty('--recovery', String(n/3))
  s.querySelector('#count')!.textContent = n+' / 3'
  const echo=s.querySelector<HTMLElement>('#echo')!; echo.textContent='“'+memories.slice(0,n).join('，')+'……”'
  playCue('ink')
  if (n===3) {
    window.clearTimeout(hintTimer);  s.classList.remove('fen')
    echo.textContent='“回来，我在山上。”'; s.classList.add('complete')
    setGuide('三种书形都找到了。','回到同一座佛龛，看颜色慢慢回来。')
    const toggle=document.querySelector<HTMLButtonElement>('[data-do="chi-toggle"]');if(toggle)toggle.disabled=true
    document.querySelector('.hint')!.outerHTML=action('回到佛龛','finish'); return
  }
  setGuide('这个书形接上了。','还剩 '+(3-n)+' 处。继续移动光圈，别急着点。')
  remind()
}
function bindField() {
  const s=field()
  const coords=(e:PointerEvent)=>{ const r=s.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100} }
  s.onpointerdown=e=>{
    if (pointer || e.button!==0 || collected.size===3) return
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};s.setPointerCapture(e.pointerId)
  }
  s.onpointermove=e=>{
    if (!pointer || e.pointerId!==pointer.id) return
    if (Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5) pointer.moved=true
    if (pointer.moved) { const p=coords(e); focusAt(p.x,p.y); hintActive=false; remind() }
  }
  s.onpointerup=e=>{
    if (!pointer || e.pointerId!==pointer.id) return
    const moved=pointer.moved; pointer=null
    if (moved) return
    const glyph=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-glyph]')
    if (glyph) pick(Number(glyph.dataset.glyph))
    else { const p=coords(e); focusAt(p.x,p.y) }
  }
  s.onpointercancel=s.onlostpointercapture=()=>{pointer=null}
  s.querySelectorAll<HTMLButtonElement>('.glyph').forEach((el,i)=>{
    el.onfocus=()=>{ if(el.matches(':focus-visible')) focusAt(words[i].x,words[i].y) }
    el.onclick=e=>{ if(e.detail===0) { focusAt(words[i].x,words[i].y);pick(i) } }
  })
  focusAt(focus.x,focus.y);remind()
}
function consult(page:'settings'|'guide'|'pause'){
  if(document.querySelector('dialog[open]'))return
  const previous=game.firstElementChild
  window.clearTimeout(replayTimer);window.clearTimeout(hintTimer);
  const animations=game.getAnimations({subtree:true}).filter(a=>a.playState==='running')
  animations.forEach(a=>a.pause())
  const videos=[...game.querySelectorAll('video')].filter(v=>v.hasAttribute('src')&&!v.ended&&!v.paused)
  videos.forEach(v=>v.pause())
  stopFolioSound()
  suspendScore()
  openDesk(page,()=>{
    if(game.firstElementChild!==previous)return
    resumeScore()
    animations.forEach(a=>{if(a.playState==='paused')a.play()})
    videos.forEach(v=>{void v.play().catch(()=>{})})
    if(phase==='replay'&&!paused){render();return}
    if(phase==='inner'&&active==='chi'){
      remind()
    }
  },exitToCover,()=>openCabinet())
}
function exitToCover(){
  stopFolioSound();stopScore()
  mountain=newMountain();reward=undefined;found=undefined;reunion=0;shared=false;finalWalk=false
  frame=0;furthestFrame=0;phase='title';render()
}
game.addEventListener('click',e=>{
  const target=e.target as Element
  if(phase==='comic'&&target.closest('.reading .replay-wind'))playFolioSound(frame)
  if(target.closest('[data-settings]')){consult('settings');return}
  if(target.closest('[data-break]')){consult('pause');return}
  const labButton=target.closest<HTMLElement>('[data-lab]')
  if(labButton&&labMode){jumpLab(labButton.dataset.lab!);return}
  const item=(e.target as Element).closest<HTMLElement>('[data-relic],[data-cabinet]')
  if(item){playCue('turn');openCabinet(item.dataset.relic);return}
  const btn=(e.target as Element).closest<HTMLButtonElement>('[data-do]')
  if(!btn) return
  if(btn.dataset.do==='home-cover'){exitToCover();return}
  if(phase==='map'&&btn.dataset.do?.startsWith('route-')){
    const key=btn.dataset.do,m=mountain
    if(game.querySelector('.map-paint[data-walking]'))return
    playCue('step')
    void m.walkTo(Number(key.slice(6))).then(arrived=>{if(arrived&&phase==='map'&&m===mountain)advance(key)})
    return
  }
  if(btn.dataset.do==='hint') showHint()
  else advance(btn.dataset.do!)
})
game.addEventListener('click',e=>{
  if(phase!=='inner')return
  const target=e.target as Element
  if(target.closest('[data-dir],[data-cell],[data-drop],[data-fold],[data-catch],[data-lead]'))playCue('slide')
  else if(target.closest('[data-inspect],[data-track],.evidence-mark'))playCue('turn')
},true)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)suspendScore()
  else if(!document.querySelector('.fieldbook[open]'))resumeScore()
  if(document.hidden&&phase!=='title'&&phase!=='colophon')consult('pause')
})
window.addEventListener('resize', () => {
  if (phase === 'inner' && active==='chi') focusAt(focus.x, focus.y)
  if (phase === 'comic') showPanel(frame, furthestFrame, false)
})
game.addEventListener('keydown', e => {
  if (phase !== 'comic' || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
  e.preventDefault()
  advance(e.key === 'ArrowRight' ? 'next' : 'previous')
})
const reviewedTrial=new URLSearchParams(location.search).get('scene')
if(reviewedTrial&&(['chi','chen','man','yi','tan'] as string[]).includes(reviewedTrial)){
  const layer=mountain.layers.findIndex(nodes=>nodes.some(node=>node.stop===reviewedTrial))
  if(layer>=0){
    for(let i=0;i<layer;i++)mountain.visited.push(mountain.layers[i][0])
    mountain.current=mountain.layers[layer].find(node=>node.stop===reviewedTrial)!
    active=reviewedTrial as Trial;phase='outer'
  }
}
render()
