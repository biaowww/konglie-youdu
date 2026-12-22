import './casual-lab.css'
import {playCue} from './soundscape'

type Prototype='catch'|'match'|'balance'|'path'
const asset=(name:string)=>import.meta.env.BASE_URL+'assets/art-reboot/'+name
const original=(name:string)=>import.meta.env.BASE_URL+'assets/'+name
const clock=(seconds:number)=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')

function frame(kind:Prototype,title:string,subtitle:string){
  const dialog=document.createElement('dialog')
  dialog.className='casual-lab';dialog.dataset.prototype=kind
  dialog.innerHTML='<div class="casual-head"><div><small>测试版 · 独立玩法原型</small><h2>'+title+'</h2><p>'+subtitle+'</p></div><button data-close aria-label="关闭原型">关闭 ×</button></div><div class="casual-body"></div><div class="casual-clock"><span>本次 <b data-time>0:00</b></span><span data-best>最佳 --:--</span></div>'
  document.body.append(dialog);dialog.showModal()
  dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>dialog.close()
  const started=performance.now(),key='youdu-prototype-best-'+kind
  const timer=window.setInterval(()=>{dialog.querySelector('[data-time]')!.textContent=clock(Math.floor((performance.now()-started)/1000))},1000)
  const previous=Number(localStorage.getItem(key)||0)
  if(previous)dialog.querySelector('[data-best]')!.textContent='最佳 '+clock(previous)
  dialog.addEventListener('close',()=>{window.clearInterval(timer);dialog.remove()},{once:true})
  const complete=()=>{
    window.clearInterval(timer)
    const seconds=Math.max(1,Math.floor((performance.now()-started)/1000)),best=previous?Math.min(previous,seconds):seconds
    localStorage.setItem(key,String(best));dialog.querySelector('[data-best]')!.textContent='本次 '+clock(seconds)+' · 最佳 '+clock(best)
  }
  return{dialog,body:dialog.querySelector<HTMLElement>('.casual-body')!,complete}
}

function catchPrototype(){
  const {dialog,body,complete}=frame('catch','贪 · 忿的墨火','忿在顶端投下墨火。移动游接住十二团；漏接一团少一命，三次漏接则本局结束。')
  body.innerHTML='<div class="catch-layout"><div class="catch-stage" tabindex="0" aria-label="接物区域，拖动或使用左右方向键移动游"><img class="catch-backdrop" src="'+asset('tan-market-v1.webp')+'" alt=""><img class="thrower" src="'+original('fen-run-derived.webp')+'" alt="忿在顶端投掷"><div class="falling-object" data-falling aria-label="墨火"></div><img class="player-cat" data-player src="'+original('you-mj-abstract.webp')+'" alt="游在底端接取"></div><aside class="catch-side"><p>已接 <strong><b data-caught>0</b> / 12</strong></p><p>剩余 <b data-left>12</b> 团墨火</p><p>命 <b data-lives>3</b> / 3</p><button data-restart>重新开始</button><p class="casual-note" aria-live="polite">拖动游，或用左右方向键。接住就好，不需要背包。</p></aside></div>'
  const stage=body.querySelector<HTMLElement>('.catch-stage')!,falling=body.querySelector<HTMLElement>('[data-falling]')!,player=body.querySelector<HTMLElement>('[data-player]')!,thrower=body.querySelector<HTMLElement>('.thrower')!,note=body.querySelector<HTMLElement>('.casual-note')!
  let index=0,lives=3,caught=0,x=50,y=-12,playerX=50,raf=0,last=performance.now(),resolveTimer=0,dragging=false,ended=false
  function stats(){body.querySelector('[data-caught]')!.textContent=String(caught);body.querySelector('[data-left]')!.textContent=String(12-index);body.querySelector('[data-lives]')!.textContent=String(lives)}
  function finish(){
    ended=true;cancelAnimationFrame(raf);window.clearTimeout(resolveTimer);falling.hidden=true
    note.textContent=lives?'接完了。你留下 '+caught+' 团墨火，还有 '+lives+' 条命。':'三次漏接，本局结束。再试一次就好。'
    if(lives)complete()
  }
  function next(){
    if(ended)return
    if(index>=12){finish();return}
    x=22+(index*37)%62;y=-12;falling.hidden=false;falling.style.left=x+'%';falling.style.top=y+'%'
    last=performance.now();raf=requestAnimationFrame(tick)
  }
  function resolve(){
    if(Math.abs(x-playerX)<15){caught++;note.textContent='接住了。没有背包，也没有额外操作。';playCue('ink')}
    else{lives--;note.textContent=lives?'漏了一团。还剩 '+lives+' 条命。':'第三次漏接。';playCue('incorrect')}
    index++;stats();falling.hidden=true
    if(!lives)finish();else resolveTimer=window.setTimeout(next,360)
  }
  function tick(now:number){
    const dt=Math.min(.04,(now-last)/1000);last=now;y+=dt*24
    falling.style.top=y+'%';player.style.left=playerX+'%';thrower.style.left=(20+(x-20)*.7)+'%'
    if(y>=78){resolve();return}
    raf=requestAnimationFrame(tick)
  }
  function move(clientX:number){const r=stage.getBoundingClientRect();playerX=Math.max(9,Math.min(91,(clientX-r.left)/r.width*100));player.style.left=playerX+'%'}
  stage.onpointerdown=e=>{dragging=true;stage.setPointerCapture(e.pointerId);move(e.clientX)}
  stage.onpointermove=e=>{if(dragging)move(e.clientX)}
  stage.onpointerup=stage.onpointercancel=()=>{dragging=false}
  stage.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();playerX=Math.max(9,Math.min(91,playerX+(e.key==='ArrowLeft'?-8:8)));player.style.left=playerX+'%'}}
  body.querySelector<HTMLButtonElement>('[data-restart]')!.onclick=()=>{dialog.close();catchPrototype()}
  dialog.addEventListener('close',()=>{ended=true;cancelAnimationFrame(raf);window.clearTimeout(resolveTimer)})
  falling.hidden=true;stats();next()
}

const patterns=[
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 24c-4-7 2-16 8-14 6 3 4 14-2 16-4 1-5-4-2-8s10-9 13-5c4 5-4 13-7 17"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5Q33 17 27 31Q17 38 8 27Q4 13 20 5Z"/><circle cx="20" cy="21" r="4"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 29Q14 18 10 9M20 31Q27 18 21 6M31 29Q35 22 31 13"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 5a13 13 0 1 0 0 26l-3-8 4-5-3-5zm5 1 3 7-4 5 3 6q14-9-2-18Z"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 15q10-4 14-10 3 7 12 10M8 17l19-1M10 17l-1 10m15-10 1 10M6 28l23-1"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 12h20v17H8zM12 12V8a4 4 0 0 1 8 0v4M16 17v6"/></svg>'
]
function matchPrototype(){
  const {dialog,body,complete}=frame('match','疑 · 同源虚影','翻开两枚，找出同源墨形。普通三对，挑战六对；只增加数量，不增加规则。')
  body.innerHTML='<div class="memory-layout"><div class="memory-board" role="grid" aria-label="记忆墨牌"></div><aside class="slide-side"><p>已找齐 <strong><b data-pairs>0</b> / <b data-total>3</b></strong></p><p>翻了 <b data-moves>0</b> 次</p><button data-difficulty>挑战 · 六对</button><button data-reset>重新开始</button><p class="casual-note" aria-live="polite">每次只能翻两枚。相同的墨形会留下。</p></aside></div>'
  const board=body.querySelector<HTMLElement>('.memory-board')!,note=body.querySelector<HTMLElement>('.casual-note')!
  const easy=[0,1,2,1,0,2],hard=[0,1,2,3,4,5,3,4,5,0,1,2]
  let deck=easy.slice(),opened:number[]=[],moves=0,locked=false,challenge=false
  const matched=new Set<number>()
  function draw(){
    board.classList.toggle('memory-hard',challenge)
    board.innerHTML=deck.map((symbol,index)=>{
      const shown=matched.has(index)||opened.includes(index)
      return '<button class="memory-card" role="gridcell" data-index="'+index+'" data-state="'+(matched.has(index)?'matched':shown?'open':'closed')+'" aria-label="第'+(index+1)+'枚墨牌，'+(shown?'已翻开':'未翻开')+'">'+(shown?patterns[symbol]:'<span class="card-back">·</span>')+'</button>'
    }).join('')
    body.querySelector('[data-pairs]')!.textContent=String(matched.size/2)
    body.querySelector('[data-total]')!.textContent=String(deck.length/2)
    body.querySelector('[data-moves]')!.textContent=String(moves)
  }
  board.onclick=e=>{
    const card=(e.target as Element).closest<HTMLButtonElement>('[data-index]')
    if(!card||locked)return
    const index=Number(card.dataset.index)
    if(matched.has(index)||opened.includes(index))return
    opened.push(index);moves++
    if(opened.length===2){
      locked=true
      if(deck[opened[0]]===deck[opened[1]]){
        opened.forEach(i=>matched.add(i));opened=[];locked=false;note.textContent='这一对同源墨形留下了。';playCue('ink')
        if(matched.size===deck.length){note.textContent='全部找齐了。机制测试完成。';playCue('jade');complete()}
      }else{
        note.textContent='轮廓不同。记住位置，再看下一枚。'
        window.setTimeout(()=>{opened=[];locked=false;draw()},650)
      }
    }
    draw()
  }
  body.querySelector<HTMLButtonElement>('[data-difficulty]')!.onclick=()=>{challenge=!challenge;deck=(challenge?hard:easy).slice();opened=[];matched.clear();moves=0;locked=false;body.querySelector<HTMLButtonElement>('[data-difficulty]')!.textContent=challenge?'普通 · 三对':'挑战 · 六对';draw()}
  body.querySelector<HTMLButtonElement>('[data-reset]')!.onclick=()=>{dialog.close();matchPrototype()}
  draw()
}

function balancePrototype(){
  const {body,complete}=frame('balance','慢 · 玉衡称物','右侧玉玦是九墨。只选两个砝码，让秤平衡。答案只有一组，选错可以重来。')
  body.innerHTML='<div class="balance-layout"><div class="balance-stage"><div class="balance-beam" data-beam><i class="balance-pan left">玉玦<br><b>9</b></i><i class="balance-pan right" data-pan>0</i></div><div class="weights">'+[2,3,4,5,8].map(value=>'<button class="weight" data-weight="'+value+'" aria-pressed="false">'+value+'</button>').join('')+'</div></div><aside class="slide-side"><p>已选 <strong><b data-sum>0</b> / 9</strong></p><button data-confirm>放上秤盘</button><button data-clear>清空</button><p class="casual-note" aria-live="polite">只选两个。数字相加等于九，就能平衡。</p></aside></div>'
  const selected:number[]=[],note=body.querySelector<HTMLElement>('.casual-note')!
  function draw(){
    const sum=selected.reduce((a,b)=>a+b,0)
    body.querySelector('[data-sum]')!.textContent=String(sum)
    body.querySelector('[data-pan]')!.textContent=String(sum)
    body.querySelector<HTMLElement>('[data-beam]')!.style.setProperty('--tilt',(selected.length?Math.max(-8,Math.min(8,(sum-9)*1.5)):0)+'deg')
    body.querySelectorAll<HTMLButtonElement>('[data-weight]').forEach(button=>button.setAttribute('aria-pressed',String(selected.includes(Number(button.dataset.weight)))))
  }
  body.querySelectorAll<HTMLButtonElement>('[data-weight]').forEach(button=>button.onclick=()=>{
    const value=Number(button.dataset.weight),index=selected.indexOf(value)
    if(index>=0)selected.splice(index,1)
    else if(selected.length<2)selected.push(value)
    else note.textContent='只选两个。可以先清空，再重新想。'
    playCue('turn');draw()
  })
  body.querySelector<HTMLButtonElement>('[data-clear]')!.onclick=()=>{selected.length=0;note.textContent='清空了。重新选两个就好。';draw()}
  body.querySelector<HTMLButtonElement>('[data-confirm]')!.onclick=()=>{
    const sum=selected.reduce((a,b)=>a+b,0)
    if(selected.length===2&&sum===9){note.textContent='四墨和五墨刚好是九墨，秤平了。';playCue('jade');complete()}
    else{note.textContent=selected.length<2?'还缺一个砝码。':'这两个不是九墨。换一组再试。';playCue('incorrect')}
  }
  draw()
}

function pathPrototype(){
  const {body,complete}=frame('path','疑 · 一笔过隙','从左下起笔，走到右上。只能上下左右相连，不碰裂石，也不重复经过。')
  body.innerHTML='<div class="path-layout"><div class="path-board" role="grid" aria-label="四乘四一笔路径"></div><aside class="slide-side"><p>已经走过 <strong><b data-steps>1</b> 格</strong></p><button data-reset>重新起笔</button><p class="casual-note" aria-live="polite">按住并拖过相邻石纹。裂石不能走。</p></aside></div>'
  const board=body.querySelector<HTMLElement>('.path-board')!,note=body.querySelector<HTMLElement>('.casual-note')!
  const blocked=new Set([1,4,6,13]),start=12,end=3
  let route=[start],drawing=false
  function draw(){
    board.innerHTML=Array.from({length:16},(_,index)=>'<button class="path-cell '+(blocked.has(index)?'broken ':'')+(route.includes(index)?'visited ':'')+(index===start?'start ':index===end?'end':'')+'" role="gridcell" data-cell="'+index+'" aria-label="'+(blocked.has(index)?'裂石':index===start?'起点':index===end?'终点':'石纹')+'">'+(blocked.has(index)?'×':index===start?'起':index===end?'合':'')+'</button>').join('')
    body.querySelector('[data-steps]')!.textContent=String(route.length)
  }
  function enter(index:number){
    if(!drawing||blocked.has(index))return
    const previous=route.at(-1)!
    if(index===route.at(-2)){route.pop();draw();return}
    if(route.includes(index))return
    const a=previous%4,b=index%4
    if(Math.abs(a-b)+Math.abs(Math.floor(previous/4)-Math.floor(index/4))!==1)return
    route.push(index);playCue('slide');draw()
  }
  board.onpointerdown=e=>{
    const cell=(e.target as Element).closest<HTMLButtonElement>('[data-cell]');if(!cell)return
    if(Number(cell.dataset.cell)!==start){note.textContent='请从左下的“起”开始。';return}
    route=[start];drawing=true;board.setPointerCapture(e.pointerId);draw()
  }
  board.onpointermove=e=>{if(!drawing)return;const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLButtonElement>('[data-cell]');if(cell)enter(Number(cell.dataset.cell))}
  board.onpointerup=()=>{
    if(!drawing)return;drawing=false
    if(route.at(-1)===end){note.textContent='这一笔没有碰到裂石，路接上了。';playCue('jade');complete()}
    else{note.textContent='还没有到右上。可以退回上一格，或重新起笔。'}
  }
  board.onpointercancel=()=>{drawing=false}
  body.querySelector<HTMLButtonElement>('[data-reset]')!.onclick=()=>{route=[start];note.textContent='重新从左下起笔。';draw()}
  draw()
}

export function openCasualPrototype(kind:Prototype){
  if(kind==='catch')catchPrototype()
  else if(kind==='match')matchPrototype()
  else if(kind==='balance')balancePrototype()
  else pathPrototype()
}
