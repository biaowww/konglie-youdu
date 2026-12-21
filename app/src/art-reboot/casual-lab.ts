import './casual-lab.css'
import {playCue} from './soundscape'

type Prototype='catch'|'slide'|'match'|'echo'
const asset=(name:string)=>import.meta.env.BASE_URL+'assets/art-reboot/'+name

function frame(kind:Prototype,title:string,subtitle:string){
  const dialog=document.createElement('dialog')
  dialog.className='casual-lab';dialog.dataset.prototype=kind
  dialog.innerHTML='<div class="casual-head"><div><small>测试版 · 独立玩法原型</small><h2>'+title+'</h2><p>'+subtitle+'</p></div><button data-close aria-label="关闭原型">关闭 ×</button></div><div class="casual-body"></div>'
  document.body.append(dialog);dialog.showModal()
  dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>dialog.close()
  dialog.addEventListener('close',()=>dialog.remove(),{once:true})
  return{dialog,body:dialog.querySelector<HTMLElement>('.casual-body')!}
}

const catchItems=[
  {name:'旧鱼铃',image:'relic-tan.webp',keep:true},
  {name:'碎石',image:'relic-tide.webp',keep:false},
  {name:'家书',image:'relic-affidavit-cut.png',keep:true},
  {name:'灯芯',image:'relic-chi.webp',keep:true},
  {name:'空匣',image:'relic-idol-cut.png',keep:false},
  {name:'水尺',image:'relic-tide.webp',keep:true},
]
function catchPrototype(){
  const {dialog,body}=frame('catch','贪 · 接与放','拖动布囊接下旧物。袋子只有三格，长按右侧袋中旧物可以放下。')
  body.innerHTML='<div class="catch-layout"><div class="catch-stage" tabindex="0" aria-label="接物区域，拖动或使用左右方向键移动布囊"><img class="catch-backdrop" src="'+asset('tan-market-v1.webp')+'" alt=""><div class="falling-object" data-falling><img alt=""></div><div class="cloth-bag" data-basket><i></i><span>布囊</span></div></div><aside class="catch-side"><div class="catch-progress">还有 <b data-left>6</b> 件落下</div><div class="catch-slots" aria-label="布囊中的旧物"></div><p class="casual-note" aria-live="polite">接满以后，长按一件旧物放下，再决定接什么。</p><button data-restart>重新开始</button></aside></div>'
  const stage=body.querySelector<HTMLElement>('.catch-stage')!,falling=body.querySelector<HTMLElement>('[data-falling]')!,basket=body.querySelector<HTMLElement>('[data-basket]')!,slots=body.querySelector<HTMLElement>('.catch-slots')!,note=body.querySelector<HTMLElement>('.casual-note')!
  let index=0,x=50,y=-12,basketX=50,raf=0,last=performance.now(),resolveTimer=0,dragging=false
  const bag:number[]=[]
  const lanes=[28,48,67,39,72,53]
  function drawBag(){
    slots.innerHTML=[0,1,2].map(slot=>bag[slot]===undefined?'<div class="catch-slot empty">空位</div>':'<button class="catch-slot" data-slot="'+slot+'" title="长按放下"><img src="'+asset(catchItems[bag[slot]].image)+'" alt=""><span>'+catchItems[bag[slot]].name+'</span><small>长按放下</small></button>').join('')
    body.querySelector('[data-left]')!.textContent=String(catchItems.length-index)
    slots.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach(button=>{
      let timer=0,held=false
      const drop=()=>{const slot=Number(button.dataset.slot);if(bag[slot]===undefined)return;note.textContent='放下了'+catchItems[bag[slot]].name+'。空出的位置，可以留给下一件。';bag.splice(slot,1);held=true;playCue('turn');drawBag()}
      button.onpointerdown=()=>{held=false;timer=window.setTimeout(drop,600)}
      button.onpointerup=button.onpointercancel=()=>{window.clearTimeout(timer);if(held)button.blur()}
      button.onkeydown=e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();drop()}}
    })
  }
  function finish(){
    cancelAnimationFrame(raf);falling.hidden=true
    note.innerHTML=bag.length?'物件都落完了。最后，只留一件作纪念。<div class="catch-final">'+bag.map((item,slot)=>'<button data-final="'+slot+'">留下'+catchItems[item].name+'</button>').join('')+'</div>':'没有接到旧物。可以重新慢慢试一次。'
    note.querySelectorAll<HTMLButtonElement>('[data-final]').forEach(button=>button.onclick=()=>{const item=bag[Number(button.dataset.final)];note.textContent='你留下了'+catchItems[item].name+'。原型到此完成，正式版再接入收藏册。';playCue('jade')})
  }
  function next(){
    if(index>=catchItems.length){finish();return}
    x=lanes[index];y=-12;falling.hidden=false;falling.dataset.keep=String(catchItems[index].keep)
    falling.querySelector<HTMLImageElement>('img')!.src=asset(catchItems[index].image)
    falling.querySelector<HTMLImageElement>('img')!.alt=catchItems[index].name
    falling.setAttribute('aria-label',catchItems[index].name)
    last=performance.now();raf=requestAnimationFrame(tick)
  }
  function resolve(){
    if(Math.abs(x-basketX)<16&&bag.length<3){
      bag.push(index);note.textContent='接住了'+catchItems[index].name+(catchItems[index].keep?'。它占着一格，也值得留吗？':'。它也会占位置，可以长按放下。');playCue('ink')
    }else{
      note.textContent=bag.length>=3&&Math.abs(x-basketX)<16?'布囊已经满了。'+catchItems[index].name+'从袋口滑了过去。':catchItems[index].name+'落在了布囊外。没有关系，下一件还在落下。';playCue('slide')
    }
    index++;drawBag();falling.hidden=true;resolveTimer=window.setTimeout(next,420)
  }
  function tick(now:number){
    const dt=Math.min(.04,(now-last)/1000);last=now;y+=dt*22
    falling.style.left=x+'%';falling.style.top=y+'%';basket.style.left=basketX+'%'
    if(y>=80){resolve();return}
    raf=requestAnimationFrame(tick)
  }
  function move(clientX:number){const r=stage.getBoundingClientRect();basketX=Math.max(10,Math.min(90,(clientX-r.left)/r.width*100));basket.style.left=basketX+'%'}
  stage.onpointerdown=e=>{dragging=true;stage.setPointerCapture(e.pointerId);move(e.clientX)}
  stage.onpointermove=e=>{if(dragging)move(e.clientX)}
  stage.onpointerup=stage.onpointercancel=()=>{dragging=false}
  stage.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();basketX=Math.max(10,Math.min(90,basketX+(e.key==='ArrowLeft'?-7:7)));basket.style.left=basketX+'%'}}
  body.querySelector<HTMLButtonElement>('[data-restart]')!.onclick=()=>{dialog.close();openCasualPrototype('catch')}
  dialog.addEventListener('close',()=>{cancelAnimationFrame(raf);window.clearTimeout(resolveTimer)})
  drawBag();next()
}

const patterns=[
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 27Q4 14 15 8Q29 3 33 16Q36 29 22 34Q12 36 8 27Z"/><path d="M14 23Q20 13 27 21"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5Q33 17 27 31Q17 38 8 27Q4 13 20 5Z"/><circle cx="20" cy="21" r="4"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 29Q14 18 10 9M20 31Q27 18 21 6M31 29Q35 22 31 13"/></svg>'
]
const initial=[0,1,2,0,1,2,0,1,2,0,1,2,0,1,2,1]
function slidePrototype(){
  const {dialog,body}=frame('slide','疑 · 滑开虚影','拖动一整行或一整列。三个相同虚影连线就会散开；消除六枚朱色虚影后，脚印自动接通。')
  body.innerHTML='<div class="slide-layout"><div><div class="slide-board" role="grid" aria-label="四乘四滑动墨块棋盘"></div><div class="ink-path" aria-label="尚未接通的脚印"><i></i><i></i><i></i><i></i><i></i></div></div><aside class="slide-side"><p>目标<br><strong>消除 <b data-target>0</b> / 6 枚朱色虚影</strong></p><p>已移动 <b data-moves>0</b> 步 · 最多 18 步</p><div class="slide-actions"><button data-undo disabled>撤销一步</button><button data-reset>重开</button></div><p class="casual-note" aria-live="polite">先试着拖动一行。形状也能区分墨块，不只看颜色。</p></aside></div>'
  const board=body.querySelector<HTMLElement>('.slide-board')!,note=body.querySelector<HTMLElement>('.casual-note')!,undo=body.querySelector<HTMLButtonElement>('[data-undo]')!
  let tiles=initial.slice(),moves=0,cleared=0,refill=0,start:{x:number,y:number,cell:number}|null=null
  let previous:{tiles:number[],moves:number,cleared:number}|null=null,won=false
  function matches(){
    const found=new Set<number>()
    for(let r=0;r<4;r++)for(let c=0;c<2;c++){const a=r*4+c;if(tiles[a]===tiles[a+1]&&tiles[a]===tiles[a+2]){found.add(a);found.add(a+1);found.add(a+2)}if(c===0&&tiles[a]===tiles[a+2]&&tiles[a]===tiles[a+3])for(let n=0;n<4;n++)found.add(r*4+n)}
    for(let c=0;c<4;c++)for(let r=0;r<2;r++){const a=r*4+c;if(tiles[a]===tiles[a+4]&&tiles[a]===tiles[a+8]){found.add(a);found.add(a+4);found.add(a+8)}if(r===0&&tiles[a]===tiles[a+8]&&tiles[a]===tiles[a+12])for(let n=0;n<4;n++)found.add((r+n)*4+c)}
    return found
  }
  function draw(){
    board.innerHTML=tiles.map((tile,i)=>'<button class="ink-tile ink-'+tile+'" role="gridcell" data-cell="'+i+'" data-symbol="'+tile+'" aria-label="第'+(Math.floor(i/4)+1)+'行第'+(i%4+1)+'列，'+['朱色虚影','灰色圆影','枝形虚影'][tile]+'">'+patterns[tile]+'</button>').join('')
    body.querySelector('[data-target]')!.textContent=String(Math.min(6,cleared));body.querySelector('[data-moves]')!.textContent=String(moves)
    undo.disabled=!previous||won;body.classList.toggle('slide-won',won)
  }
  function shift(cell:number,dx:number,dy:number){
    if(won)return
    previous={tiles:tiles.slice(),moves,cleared}
    const r=Math.floor(cell/4),c=cell%4
    if(Math.abs(dx)>Math.abs(dy)){
      const row=tiles.slice(r*4,r*4+4),direction=dx>0?1:-1
      for(let col=0;col<4;col++)tiles[r*4+((col+direction+4)%4)]=row[col]
    }else{
      const col=[tiles[c],tiles[c+4],tiles[c+8],tiles[c+12]],direction=dy>0?1:-1
      for(let row=0;row<4;row++)tiles[((row+direction+4)%4)*4+c]=col[row]
    }
    moves++
    const found=matches()
    if(!found.size){note.textContent='这一滑没有连成三枚。可以撤销，也可以换个方向。';playCue('slide');draw();return}
    let target=0
    found.forEach(i=>{if(tiles[i]===0)target++})
    cleared+=target
    found.forEach(i=>{let next=(++refill+i)%3;const left=i%4>=2?[i-2,i-1]:[],up=i>=8?[i-8,i-4]:[];if((left.length===2&&left.every(n=>tiles[n]===next))||(up.length===2&&up.every(n=>tiles[n]===next)))next=(next+1)%3;tiles[i]=next})
    note.textContent=found.size+'枚虚影散开了'+(target?'，其中 '+target+' 枚是朱色目标。':'，朱色目标还要继续找。');playCue('ink')
    if(cleared>=6){won=true;note.textContent='朱色虚影已经散完。剩下的石纹自动接成一串脚印，路出现了。';playCue('jade')}
    else if(moves>=18){note.textContent='这一步之后可以重开。原型不限时间，慢慢试就好。'}
    draw()
  }
  board.onpointerdown=e=>{const tile=(e.target as Element).closest<HTMLButtonElement>('[data-cell]');if(!tile)return;start={x:e.clientX,y:e.clientY,cell:Number(tile.dataset.cell)};board.setPointerCapture(e.pointerId)}
  board.onpointerup=e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y,cell=start.cell;start=null;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;shift(cell,dx,dy)}
  board.onpointercancel=()=>{start=null}
  board.onkeydown=e=>{const tile=(e.target as Element).closest<HTMLButtonElement>('[data-cell]');if(!tile)return;const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];if(!keys.includes(e.key))return;e.preventDefault();shift(Number(tile.dataset.cell),e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0)}
  undo.onclick=()=>{if(!previous)return;tiles=previous.tiles;moves=previous.moves;cleared=previous.cleared;previous=null;won=false;note.textContent='退回上一滑。';draw()}
  body.querySelector<HTMLButtonElement>('[data-reset]')!.onclick=()=>{dialog.close();openCasualPrototype('slide')}
  draw()
}

function matchPrototype(){
  const {dialog,body}=frame('match','疑 · 同源虚影','翻开两枚，找出三种同源墨形。只看轮廓，不限时间，也不考剧情。')
  body.innerHTML='<div class="memory-layout"><div class="memory-board" role="grid" aria-label="六枚记忆墨牌"></div><aside class="slide-side"><p>已找齐 <strong><b data-pairs>0</b> / 3 对</strong></p><p>翻了 <b data-moves>0</b> 次</p><button data-reset>重新开始</button><p class="casual-note" aria-live="polite">每次只能翻两枚。相同的墨形会留下。</p></aside></div>'
  const board=body.querySelector<HTMLElement>('.memory-board')!,note=body.querySelector<HTMLElement>('.casual-note')!
  const deck=[0,1,2,1,0,2],matched=new Set<number>()
  let opened:number[]=[],moves=0,locked=false
  function draw(){
    board.innerHTML=deck.map((symbol,index)=>{
      const shown=matched.has(index)||opened.includes(index)
      return '<button class="memory-card" role="gridcell" data-index="'+index+'" data-state="'+(matched.has(index)?'matched':shown?'open':'closed')+'" aria-label="第'+(index+1)+'枚墨牌，'+(shown?'已翻开':'未翻开')+'">'+(shown?patterns[symbol]:'<span class="card-back">·</span>')+'</button>'
    }).join('')
    body.querySelector('[data-pairs]')!.textContent=String(matched.size/2)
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
        opened.forEach(i=>matched.add(i));opened=[];locked=false
        note.textContent='这一对同源墨形留下了。';playCue('ink')
        if(matched.size===6){note.textContent='三对都找齐了。机制测试完成。';playCue('jade')}
      }else{
        note.textContent='轮廓不同。记住它们的位置，再看下一枚。'
        window.setTimeout(()=>{opened=[];locked=false;draw()},650)
      }
    }
    draw()
  }
  body.querySelector<HTMLButtonElement>('[data-reset]')!.onclick=()=>{dialog.close();openCasualPrototype('match')}
  draw()
}

function echoPrototype(){
  const {dialog,body}=frame('echo','痴 · 听声辨灯','先听声音来自左、中、右哪一盏灯，再点对应位置。三轮即可，不要求戴耳机。')
  body.innerHTML='<div class="echo-layout"><div class="echo-lamps" aria-label="左中右三盏灯">'+[0,1,2].map(i=>'<button class="echo-lamp" data-lamp="'+i+'" aria-label="'+['左侧灯','中间灯','右侧灯'][i]+'">'+patterns[0]+'<span>'+['左','中','右'][i]+'</span></button>').join('')+'</div><aside class="slide-side"><button data-listen>听一遍</button><p>答对 <strong><b data-score>0</b> / 3</strong></p><p class="casual-note" aria-live="polite">声音只来自其中一盏。听不清可以再听。</p></aside></div>'
  const note=body.querySelector<HTMLElement>('.casual-note')!
  let round=0,context:AudioContext|undefined
  const targets=[1,2,0],frequencies=[330,440,550]
  function listen(){
    context??=new AudioContext();void context.resume()
    const target=targets[round]
    body.dataset.sound=String(target)
    for(let i=0;i<3;i++){
      const oscillator=context.createOscillator(),gain=context.createGain(),pan=context.createStereoPanner()
      oscillator.type='sine';oscillator.frequency.value=frequencies[target];pan.pan.value=(target-1)*.85
      const start=context.currentTime+[0,.24,.7][i]
      gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.16,start+.035);gain.gain.exponentialRampToValueAtTime(.0001,start+.18)
      oscillator.connect(gain).connect(pan).connect(context.destination);oscillator.start(start);oscillator.stop(start+.2)
    }
    note.textContent='两短、一长。声音来自哪一盏？'
  }
  body.querySelector<HTMLButtonElement>('[data-listen]')!.onclick=listen
  body.querySelectorAll<HTMLButtonElement>('[data-lamp]').forEach(button=>button.onclick=()=>{
    if(round>=3)return
    if(Number(button.dataset.lamp)===targets[round]){
      round++;body.querySelector('[data-score]')!.textContent=String(round);playCue('ink')
      note.textContent=round===3?'三次都听清了。机制测试完成。':'就是这一盏。再听下一种方向。'
      if(round===3)playCue('jade')
    }else{note.textContent='这一声不在这里。可以再听一次，不扣进度。';playCue('incorrect')}
  })
  dialog.addEventListener('close',()=>{if(context)void context.close()})
}

export function openCasualPrototype(kind:Prototype){
  if(kind==='catch')catchPrototype()
  else if(kind==='slide')slidePrototype()
  else if(kind==='match')matchPrototype()
  else echoPrototype()
}
