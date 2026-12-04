import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import type {Approach} from './trail'
import './bridge-scene.css'

type Art=(name:string)=>string
type Observation='water'|'sole'|'wear'
type Aid=()=>boolean

export function yiMini(art:Art){
  return '<section class="trial-paper bridge-live"><div class="bridge-stage trial-portrait"><img class="bridge-art" draggable="false" src="'+art('yi-bridge-v1')+'" alt="黑猫在左侧，三块旧桥石在浅水中延伸，石面完整可见"></div><div id="mini"></div></section>'
}

export function bridge(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void,approach?:Approach):Aid{
  const correct=Math.floor(random()*3)
  const required:Observation[]=hard?['water','sole','wear']:['water','sole']
  const positions=[26,52,77]
  const seen=new Set<Observation>()
  const scene=host.closest('.bridge-live')!.querySelector<HTMLElement>('.bridge-stage')!
  scene.dataset.correct=String(correct)
  const stoneLayer=document.createElement('div')
  stoneLayer.className='bridge-stones'
  scene.append(stoneLayer)
  host.innerHTML='<div class="puzzle-head"><small>观察 · 回身桥</small><h2>哪一块能走？</h2><p>跟着那个人的脚印，不跟着最显眼的那块。先看水面、鞋纹和裂隙，再踏上桥石。</p></div><div class="bridge-observations"></div><div class="bridge-stones"></div><p class="puzzle-note" aria-live="polite"></p>'
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  function draw(){
    host.dataset.stage=required.every(item=>seen.has(item))?'choose':'observe'
    host.querySelector('.bridge-observations')!.innerHTML=(['water','sole','wear'] as Observation[]).map(id=>'<button data-inspect="'+id+'">'+(seen.has(id)?'再看':'查看')+({water:'水面',sole:'鞋纹',wear:'裂隙'}[id])+'</button>').join('')
    stoneLayer.innerHTML=positions.map((x,i)=>'<button data-stone="'+i+'" style="left:'+x+'%;top:57%" '+(host.dataset.stage==='choose'?'':'disabled')+' aria-label="踏上'+['左','中','右'][i]+'桥石">踏上'+['左','中','右'][i]+'石</button>').join('')
    scene.querySelectorAll('.bridge-evidence').forEach(el=>el.remove())
    if(seen.has('water')){
      const path=document.createElementNS('http://www.w3.org/2000/svg','svg')
      path.setAttribute('class','bridge-water bridge-evidence')
      path.setAttribute('viewBox','0 0 100 100')
      path.setAttribute('preserveAspectRatio','none')
      path.innerHTML='<path d="M50 96 Q'+positions[correct]+' 74 '+positions[correct]+' 54 T'+(positions[correct]+5)+' 18"/>'
      scene.append(path)
    }
    if(seen.has('sole'))positions.forEach((x,i)=>{
      const print=document.createElementNS('http://www.w3.org/2000/svg','svg')
      print.setAttribute('class','bridge-sole bridge-evidence '+(i===correct?'outward':'backward'))
      print.setAttribute('viewBox','0 0 30 42')
      print.style.left=x+'%'
      print.style.top='46%'
      print.innerHTML='<path d="M14 3C7 8 6 16 10 21S18 32 19 38 27 37 25 29 23 17 20 9 18 2 14 3Z"/>'
      scene.append(print)
    })
    if(seen.has('wear'))positions.forEach((x,i)=>{
      if(i===correct)return
      const crack=document.createElement('i')
      crack.className='bridge-crack bridge-evidence'
      crack.style.left=x+'%'
      crack.style.top='62%'
      scene.append(crack)
    })
  }
  function observe(id:Observation){
    clearSign(host)
    seen.add(id)
    note.textContent=id==='water'?'湿痕没有平均落在三块石头上。哪一条能从岸边一直连到上方？':id==='sole'?'三块石面都有鞋印，方向却不同。那个人的右脚总是稍微向外，不要只看“有脚印”。':'裂隙和鞋纹不是一回事。看似完整的石面，也可能吃不住爪。'
    if(id==='sole'&&approach?.keepsakes.has('letter'))note.textContent+=' 家书最后一行，正是这个记法。'
    playCue('turn')
    draw()
    if(host.dataset.stage==='choose')note.textContent+=' 现在可以把几条证据拼起来了。'
  }
  host.onclick=e=>{
    const inspect=(e.target as Element).closest<HTMLButtonElement>('[data-inspect]')
    if(inspect)observe(inspect.dataset.inspect as Observation)
  }
  stoneLayer.onclick=e=>{
    const stone=(e.target as Element).closest<HTMLButtonElement>('[data-stone]')
    if(!stone||host.dataset.stage!=='choose')return
    const chosen=Number(stone.dataset.stone)
    if(chosen!==correct){
      scene.classList.remove('strain')
      void scene.offsetWidth
      scene.classList.add('strain')
      note.textContent='这块的鞋印往回走，水痕也在这里断开。退回岸边，不扣进度。'
      playCue('incorrect')
      return
    }
    scene.dataset.crossed='true'
    note.textContent='湿痕在脚下接上了。黑猫没有回头，沿着那个人走过的地方继续向上。'
    playCue('jade')
    win()
  }
  draw()
  note.textContent='先看清证据，再踩上去。三块石头的答案会随山路改变。'
  return()=>{
    const next=required.find(item=>!seen.has(item))
    if(next){signTarget(host,'[data-inspect="'+next+'"]');note.textContent=next==='water'?'先看水面，别急着看哪块更大。':next==='sole'?'再看鞋印的方向，不要只看形状。':'最后看看裂隙，完整不等于能承力。';return true}
    signTarget(host,'[data-inspect="sole"]')
    note.textContent='把鞋印朝向和水痕的去向放在一起看。你想清楚了，再选石头。'
    return true
  }
}
