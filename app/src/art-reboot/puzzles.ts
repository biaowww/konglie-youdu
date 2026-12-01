import {clearSign,fenInset,signTarget} from './guidance'

const forms = [
  ['叶','M7 24Q7 7 28 6Q29 23 9 25ZM7 27L23 12'],
  ['水','M3 14Q8 6 15 12T29 10M3 22Q8 15 15 20T30 18'],
  ['山','M3 25L11 9L16 19L21 5L30 25ZM6 25L24 25'],
  ['月','M23 5Q8 7 9 19Q12 29 26 25Q15 24 16 15Q16 9 23 5Z'],
  ['铜钱','M16 3A13 13 0 1 0 16.1 3ZM12 12H20V20H12Z'],
  ['包袱','M5 21Q6 14 14 11L11 5L16 7L22 4L19 12Q29 15 28 24Q19 30 6 25ZM12 13L23 18'],
  ['旧鱼铃','M3 17Q12 6 21 14L29 9L27 24L21 19Q12 27 3 17ZM9 16L10 16'],
  ['渡的家书','M3 7L28 5L30 24L5 27ZM4 9L17 18L27 8'],
]
const icon=(i:number)=>'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+forms[i][1]+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const dirNames=['向左','向右','向上','向下']
type Move={cell:number, dir:number}
function shift(board:number[],{cell,dir}:Move){
  const row=Math.floor(cell/5),col=cell%5
  const ids=dir<2?Array.from({length:5},(_,i)=>row*5+i):Array.from({length:4},(_,i)=>i*5+col)
  const next=board.slice(),step=dir%2?1:-1
  ids.forEach((id,i)=>{next[ids[(i+step+ids.length)%ids.length]]=board[id]})
  return next
}
function links(board:number[]){
  const hit=new Set<number>()
  board.forEach((v,i)=>{
    for(const d of [1,5]){
      if((d===1&&i%5>2)||(d===5&&i>=10))continue
      if(board[i+d]===v && board[i+2*d]===v){hit.add(i);hit.add(i+d);hit.add(i+2*d)}
    }
  })
  return [...hit]
}
function solve(board:number[]):Move|undefined{
  for(let dir=0;dir<4;dir++)for(let line=0;line<(dir<2?4:5);line++){
    const move={cell:dir<2?line*5:line,dir}
    if(links(shift(board,move)).length)return move
  }
}
export function bridge(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void){
  const goal=hard?9:6
  const roll=()=>Math.floor(random()*4)
  function deal(){
    for(let i=0;i<200;i++){
      const trial=Array.from({length:20},roll)
      if(!links(trial).length && solve(trial))return trial
    }
    return [1,2,2,0,3,0,3,0,2,1,2,1,0,1,2,3,2,1,3,0]
  }
  const original=deal()
  let board=original.slice(),chosen=0,count=0,locked=false
  host.innerHTML='<div class="puzzle-head"><small>解结 ／ 疑</small><h2>把断纹接起来</h2><p>滑动一整行或一整列。三个相同纹样连成直线，就能铺回桥面。</p></div><div class="tiles" aria-label="四行五列的桥纹"></div><div class="directions"></div><div class="puzzle-note" aria-live="polite"></div><div class="small-actions"><button data-tip>请忿试一步</button><button data-reset>重铺桥面</button><strong data-score></strong></div>'
  const tiles=host.querySelector<HTMLElement>('.tiles')!,note=host.querySelector<HTMLElement>('.puzzle-note')!
  const directions=host.querySelector<HTMLElement>('.directions')!
  directions.innerHTML=dirNames.map((n,i)=>'<button data-dir="'+i+'" aria-label="'+n+'移动">'+['←','→','↑','↓'][i]+'</button>').join('')
  tiles.innerHTML=board.map((_,i)=>'<button data-cell="'+i+'"></button>').join('')
  function draw(){
    tiles.querySelectorAll<HTMLButtonElement>('button').forEach((b,i)=>{
      b.innerHTML=icon(board[i]);b.dataset.symbol=String(board[i]);b.setAttribute('aria-label',Math.floor(i/5)+1+'行'+(i%5+1)+'列，'+forms[board[i]][0]);b.setAttribute('aria-pressed',String(i===chosen))
    })
    host.querySelector('[data-score]')!.textContent='已接回　'+Math.min(count,goal)+' / '+goal
  }
  function move(m:Move){
    if(locked)return
    clearSign(host);note.classList.remove('ink-hint')
    directions.querySelectorAll("button").forEach(b=>b.classList.remove("pointed"))
    board=shift(board,m);chosen=m.cell
    const hit=links(board)
    note.textContent=hit.length?'接上了！这一线铺回 '+hit.length+' 块桥石。':'桥石挪开一格。再看看哪三道纹能对上。'
    if(hit.length){
      count+=hit.length
      const removed=new Set(hit)
      for(let c=0;c<5;c++){
        const ids=[c,c+5,c+10,c+15],kept=ids.filter(i=>!removed.has(i)).map(i=>board[i])
        const values=[...Array.from({length:4-kept.length},roll),...kept]
        ids.forEach((i,n)=>{board[i]=values[n]})
      }
      if(count<goal && (links(board).length || !solve(board)))board=deal()
      if(count<goal){
        fenInset(host,'bridge','忿用肩顶住了松动的桥石，游的爪才有落脚处')
        const foothold=solve(board)
        if(foothold){chosen=foothold.cell;directions.children[foothold.dir].classList.add('pointed')
          note.textContent='忿用肚皮托住了松石：“别学我来回查。趁我撑得住，往'+dirNames[foothold.dir].slice(1)+'移。”'}
      }
      hit.forEach(i=>tiles.children[i].animate([{background:'#d1a05c'},{background:'#f0e5c9'}],{duration:520}))
    }else if(!solve(board)){board=deal();note.textContent+=' 溪水翻来了一组新纹。'}
    draw()
    if(count>=goal){locked=true;win()}
  }
  let down:{x:number,y:number,cell:number,id:number}|null=null
  let swiped=false
  tiles.onpointerdown=e=>{
    const b=(e.target as Element).closest<HTMLElement>('[data-cell]');if(!b)return
    down={x:e.clientX,y:e.clientY,cell:Number(b.dataset.cell),id:e.pointerId};swiped=false;b.setPointerCapture(e.pointerId)
  }
  tiles.onpointercancel=()=>{down=null}
  tiles.onpointerup=e=>{
    if(!down||e.pointerId!==down.id)return
    const dx=e.clientX-down.x,dy=e.clientY-down.y,cell=down.cell;down=null
    if(Math.max(Math.abs(dx),Math.abs(dy))<16)return
    swiped=true;move({cell,dir:Math.abs(dx)>Math.abs(dy)?(dx<0?0:1):(dy<0?2:3)})
  }
  tiles.onclick=e=>{
    const b=(e.target as Element).closest<HTMLElement>('[data-cell]')
    if(b&&!swiped){
      const previous=chosen
      chosen=Number(b.dataset.cell)
      if(chosen!==previous){
        clearSign(host);note.classList.remove('ink-hint')
        directions.querySelectorAll('.pointed').forEach(arrow=>arrow.classList.remove('pointed'))
        note.textContent='已选第'+(Math.floor(chosen/5)+1)+'行、第'+(chosen%5+1)+'列。点箭头移动桥纹。'
      }
      draw()
    }
    swiped=false
  }
  directions.onclick=e=>{const b=(e.target as Element).closest<HTMLElement>('[data-dir]');if(b)move({cell:chosen,dir:Number(b.dataset.dir)})}
  host.querySelector<HTMLButtonElement>('[data-tip]')!.onclick=()=>{
    const hint=solve(board);if(!hint)return
    clearSign(host);note.classList.remove('ink-hint');chosen=hint.cell;draw()
    note.textContent='忿把一只爪伸上桥：“这块我试过。” 点'+dirNames[hint.dir]+'的箭头。'
    directions.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('pointed',i===hint.dir))
  }
  host.querySelector<HTMLButtonElement>('[data-reset]')!.onclick=()=>{clearSign(host);note.classList.remove('ink-hint');directions.querySelectorAll('.pointed').forEach(b=>b.classList.remove('pointed'));board=original.slice();count=0;chosen=0;draw();note.textContent='桥石回到了起点。'}
  draw();note.textContent='也可以先点一块桥石，再点箭头移动。'
  return ()=>{
    const hint=solve(board)
    if(locked||!hint)return false
    chosen=hint.cell;draw()
    const lane=hint.dir<2?'第'+(Math.floor(chosen/5)+1)+'行':'第'+(chosen%5+1)+'列'
    directions.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('pointed',i===hint.dir))
    signTarget(host,'[data-dir="'+hint.dir+'"]')
    note.classList.add('ink-hint')
    note.textContent='隐按住了'+lane+'。点亮起的“'+['←','→','↑','↓'][hint.dir]+'”，'+dirNames[hint.dir]+'移一格，三道纹就能接上。'
    return true
  }
}
const loads=[
  {letter:3,bell:1,junk:'晒谷的空袋',size:3,line:'它把三只空袋叠得很齐。“家里断过粮，叠好了，好像就还满着。”'},
  {letter:1,bell:3,junk:'冬天的厚被',size:4,line:'它把厚被也推过来。“上回他在门口等了一夜，天亮才想起来冷。”'},
  {letter:2,bell:2,junk:'旧藤筐',size:3,line:'它先放进一只旧筐。“这个要还能用，他就不必再跑一趟集。”'},
  {letter:3,bell:2,junk:'成串的铜钱',size:4,line:'它舍不得放下铜钱。“他以前每次回家，都要先数一遍。”'},
  {letter:2,bell:1,junk:'补过的布卷',size:3,line:'它把布卷压进袋底。“他给我缝过三回窝，总会用得上的。”'}
]
export function market(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void){
  const load=loads[Math.floor(random()*loads.length)]
  const spare=hard?0:1+Math.floor(random()*2)
  const capacity=load.letter+load.bell+spare
  const objects=[
    {name:'铜钱',size:1},{name:load.junk,size:Math.min(capacity,load.size)},
    {name:'旧鱼铃',size:load.bell},{name:'渡的家书',size:load.letter}
  ]
  const bag:number[]=[1]
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  let index=0,paused=still,folded=false
  const order=[0,1,0,2,3,1]
  for(let i=order.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    const original=order[i]
    order[i]=order[j];order[j]=original
  }
  host.innerHTML='<div class="puzzle-head"><small>解结 ／ 贪</small><h2>带得走的家当</h2><p>袋子能装'+capacity+'格。留住渡的家书和旧鱼铃，其余行李可以放下。</p><div class="bag-aim"></div></div><div class="fall-field"><button class="falling"></button></div><div class="catch-actions"><button data-catch>接住</button><button data-pass>放它过去</button><button data-pause>慢点看</button></div><div class="satchel"></div><div class="puzzle-note" aria-live="polite"></div>'
  const falling=host.querySelector<HTMLButtonElement>('.falling')!,bagBox=host.querySelector<HTMLElement>('.satchel')!,note=host.querySelector<HTMLElement>('.puzzle-note')!
  const pauseButton=host.querySelector<HTMLButtonElement>('[data-pause]')!
  const size=(k:number)=>folded&&k===1?1:objects[k].size
  const weight=()=>bag.reduce((sum,k)=>sum+size(k),0)
  const key=()=>order[index%order.length]
  function drawBag(){
    host.querySelector('.bag-aim')!.innerHTML=[3,2].map(k=>'<span class="'+(bag.includes(k)?'kept':'')+'">'+(bag.includes(k)?'已留':'待收')+' · '+objects[k].name+' '+size(k)+'格</span>').join('')
    bagBox.innerHTML='<div class="capacity"><strong>布袋　'+weight()+' / '+capacity+'</strong><span>'+Array.from({length:capacity},(_,i)=>i<weight()?'▰':'▱').join('')+'</span></div><div class="bag-items">'+bag.map((k,i)=>'<button data-drop="'+i+'" aria-label="放下'+objects[k].name+'">'+icon(k+4)+objects[k].name+' '+size(k)+'格　↓</button>').join('')+
      (bag.includes(1)&&!folded&&spare?' <button data-fold>请忿重新捆紧 · 压成一格</button>':'')+'</div>'
  }
  function drawObject(){
    const k=key(),obj=objects[k]
    falling.innerHTML=icon(k+4)+'<span>'+obj.name+' · '+size(k)+'格</span>'
    falling.setAttribute('aria-label','接住'+obj.name);falling.dataset.item=String(k)
    falling.style.left=(17+random()*63)+'%';falling.style.animation='none';void falling.offsetWidth
    falling.style.animation='fall '+(7+random()*4)+'s linear both';falling.style.animationPlayState=paused?'paused':'running'
    host.querySelector('[data-catch]')!.textContent='接住'+obj.name
  }
  function hold(){
    paused=true;falling.style.animationPlayState='paused'
    pauseButton.textContent='继续落物'
  }
  function next(){clearSign(host);note.classList.remove('ink-hint');index++;drawObject()}
  function take(){
    const k=key(),obj=objects[k]
    if(k>=2&&bag.includes(k)){note.textContent='袋里已经有'+obj.name+'。这一件就留给下一个人。';next();return}
    if(weight()+size(k)>capacity){
      note.textContent='忿托住了'+obj.name+'。还差 '+(weight()+size(k)-capacity)+' 格，点袋里一件行李放下，再接。'
      hold();return
    }
    bag.push(k);drawBag()
    if(bag.includes(2)&&bag.includes(3)){win();return}
    note.textContent=obj.name+'进袋了。还要找到'+(bag.includes(2)?'渡的家书':bag.includes(3)?'旧鱼铃':'旧鱼铃和渡的家书')+'。'
    next()
  }
  falling.onclick=take;falling.onanimationend=()=>{if(!still&&!paused)next()}
  if(still)pauseButton.hidden=true
  host.querySelector<HTMLButtonElement>('[data-catch]')!.onclick=take
  host.querySelector<HTMLButtonElement>('[data-pass]')!.onclick=next
  pauseButton.onclick=()=>{
    paused=!paused;falling.style.animationPlayState=paused?'paused':'running'
    pauseButton.textContent=paused?'继续落物':'慢点看'
  }
  bagBox.onclick=e=>{
    const b=(e.target as Element).closest<HTMLElement>('button');if(!b)return
    clearSign(host);note.classList.remove('ink-hint')
    if(b.hasAttribute('data-fold')){
      folded=true
      note.textContent='忿重新打了结。'+load.junk+'现在占一格。它把余下的袋口留给了你。'
    }else{
      const [k]=bag.splice(Number(b.dataset.drop),1)
      note.textContent=k===1?'忿把'+load.junk+'留在檐下，迟迟没松爪。“我以为他牵挂的东西，全要我背着。”':'放下了'+objects[k].name+'。袋口松了一些。'
    }
    fenInset(host,'market','赭红的忿抱着旧行李，绳结慢慢松开')
    drawBag()
  }
  drawBag();drawObject();note.textContent=load.line
  if(still)note.textContent+=' 点“放它过去”看下一件。'
  return ()=>{
    hold()
    const k=key()
    const wanted=k>=2&&!bag.includes(k)
    let selector='[data-pass]',message='眼前是'+objects[k].name+'。'+(k<2?'袋口要留给信和铃。':'这件你已经收过了。')+'点“放它过去”。'
    if(wanted){
      if(weight()+size(k)<=capacity){selector='[data-catch]';message=objects[k].name+'需要 '+size(k)+' 格，空位够。点“接住'+objects[k].name+'”。'}
      else{
        const junk=bag.findIndex(item=>item<2)
        selector='[data-drop="'+junk+'"]'
        message=objects[k].name+'需要 '+size(k)+' 格。先点袋里的“'+objects[bag[junk]].name+'”腾位，再接眼前这件。'
      }
    }
    signTarget(host,selector);note.classList.add('ink-hint')
    note.textContent='问路签 · 隐按住落物。'+message
    return true
  }
}
