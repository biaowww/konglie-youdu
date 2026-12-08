import {clearSign,signTarget} from './guidance'
import {playCue} from './soundscape'
import './bridge-scene.css'
import {labLogic} from './play-mode'

type Observation='water'|'sole'|'wear'
type Aid=()=>boolean

type Art=(name:string)=>string
export function yiMini(art:Art){
  return '<section class="trial-paper bridge-live"><div class="bridge-stage trial-portrait"><img class="bridge-art" draggable="false" src="'+art('yi-bridge-v1')+'" alt="黑猫在左侧，三块旧桥石在浅水中延伸，石面完整可见"></div><div id="mini"></div></section>'
}

export function bridge(host:HTMLElement,random:()=>number,hard:boolean,win:()=>void):Aid{
  const correct=Math.floor(random()*3)
  const required:Observation[]=hard?['water','sole','wear']:['water','sole']
  const positions=[26,52,77]
  const stoneTops=[73,69,64]
  const printTops=[59,55,50]
  const seen=new Set<Observation>()
  const scene=host.closest('.bridge-live')!.querySelector<HTMLElement>('.bridge-stage')!
  scene.dataset.correct=String(correct)
  const stoneLayer=document.createElement('div')
  stoneLayer.className='bridge-stones'
  scene.append(stoneLayer)
  host.innerHTML='<div class="puzzle-head"><small>观察 · 回身桥</small><h2>哪串脚印往山上去？</h2><p>找出湿痕没有断、鞋尖又朝山上的那块石头。</p></div><div class="bridge-observations"></div><div class="bridge-stones"></div><p class="puzzle-note" aria-live="polite"></p>'+labLogic('yi',['左','中','右'][correct]+'边那块')
  const note=host.querySelector<HTMLElement>('.puzzle-note')!
  function draw(){
    host.dataset.stage=required.every(item=>seen.has(item))?'choose':'observe'
    host.querySelector('.bridge-observations')!.innerHTML=(['water','sole','wear'] as Observation[]).map(id=>'<button data-inspect="'+id+'">'+(seen.has(id)?'再看':'查看')+({water:'水痕',sole:'鞋尖',wear:'裂隙'}[id])+'</button>').join('')
    stoneLayer.innerHTML=positions.map((x,i)=>'<button data-stone="'+i+'" style="left:'+x+'%;top:'+stoneTops[i]+'%" '+(host.dataset.stage==='choose'?'':'disabled')+' aria-label="踏上'+['左','中','右'][i]+'桥石">踏上'+['左','中','右'][i]+'石</button>').join('')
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
      print.style.top=printTops[i]+'%'
      print.innerHTML='<path d="M8 10Q7 2 15 2Q23 2 22 10L20 19Q26 31 20 38Q15 43 10 37Q6 30 11 20Z"/><circle cx="10" cy="6" r="2.2"/><circle cx="15" cy="4" r="2.4"/><circle cx="20" cy="6" r="2.1"/>'
      scene.append(print)
    })
    if(seen.has('wear'))positions.forEach((x,i)=>{
      if(i===correct)return
      const crack=document.createElement('i')
      crack.className='bridge-crack bridge-evidence'
      crack.style.left=x+'%'
      crack.style.top=([64,59,52] as number[])[i]+'%'
      scene.append(crack)
    })
  }
  function observe(id:Observation){
    clearSign(host)
    seen.add(id)
    note.textContent=id==='water'?'只有一串湿痕从岸边连到山上。它经过哪块石头？':id==='sole'?'顺着鞋尖看：一串往山上，另外两串往回望。':'险径还要排除有裂隙的石头。'
    playCue('turn')
    draw()
    if(host.dataset.stage==='choose')note.textContent+=' 两条证据指向同一块，就可以选了。'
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
  note.textContent='先查看水痕和鞋尖，再选桥石。'
  return()=>{
    const next=required.find(item=>!seen.has(item))
    if(next){signTarget(host,'[data-inspect="'+next+'"]');note.textContent=next==='water'?'先看水面，别急着看哪块更大。':next==='sole'?'再看鞋印的方向，不要只看形状。':'最后看看裂隙，完整不等于能承力。';return true}
    signTarget(host,'[data-inspect="sole"]')
    note.textContent='把鞋印朝向和水痕的去向放在一起看。你想清楚了，再选石头。'
    return true
  }
}
