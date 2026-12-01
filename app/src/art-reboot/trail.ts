import './map-progress.css'
import {knots} from './fieldbook'
export type Trial = 'chi' | 'yi' | 'tan' | 'chen' | 'man'
type Stop = Trial | 'tea' | 'eaves' | 'top'
type Point = [number,number]
export const sites = {
  chi: {name:'山腰古寺', task:'提灯辨影', image:'lanterns', marker:'site-chi', poison:'痴'},
  yi: {name:'回身桥',task:'滑纹接桥',image:'fen-bridge',marker:'site-yi',poison:'疑'},
  tan: {name:'松下集',task:'接物取舍',image:'fen-market',marker:'site-tan',poison:'贪'},
  chen:{name:'落瓦巷',task:'勘验瓦响',image:'ember-eaves',marker:'site-rest',poison:'嗔'},
  man:{name:'量高坪',task:'俯身认路',image:'rank-stones',marker:'site-yi',poison:'慢'},
  tea: {name:'听雨亭',task:'山铺换签或改灯',marker:'site-rest'},
  eaves: {name:'避风檐',task:'歇脚借光或换签',marker:'site-rest'},
  top: {name:'山顶交界',task:'与渡重逢',marker:'site-chi'},
}
export function seeded(seed:number) {
  return () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed / 4294967296 }
}
type Node={stop:Stop,pos:Point,hard:boolean,earned?:number}
export const start:Point=[47,93]
const node=(stop:Stop,x:number,y:number,hard=false):Node=>({stop,pos:[x,y],hard})
// The foothill, western switchback and eastern saddle are traced on the producer's annotated plate.
const west:Point[]=[[47,93],[51,83],[50,71],[46,64],[49,56],[52,49],[48,43],[43,38],[45,32],[50,27]]
const east:Point[]=[[47,93],[51,83],[50,71],[48,65],[52,60],[62,59],[68,54],[73,49],[78,45],[79,37],[76,30],[69,27],[61,26],[55,29],[50,27]]
const westRidge:Point[]=[[50,27],[42,27],[34,29],[26,29],[19,31],[16,36],[16,41],[21,44]]
const foothillPass:Point[]=[west[4],[43,61],[36,57],[30,52],[25,48],westRidge[7]]
const summitRidge:Point[]=[[50,27],[54,22],[62,19],[67,17],[70,11],[71,8]]
const junctions:[Point,Point][]=[[west[4],east[5]],[west[6],east[8]],[westRidge[7],east[10]],[westRidge[2],east[13]]]
function curve(a:Point,b:Point){
  const graph=new Map<string,Map<string,number>>()
  for(const track of [west,east,westRidge,foothillPass,summitRidge]){
    for(let i=1;i<track.length;i++){
      const u=track[i-1],v=track[i],weight=Math.hypot(v[0]-u[0],v[1]-u[1])
      const key=u.join(' ')
      if(!graph.has(key))graph.set(key,new Map())
      graph.get(key)!.set(v.join(' '),weight)
    }
  }
  for(const [u,v] of junctions){
    for(const [from,to] of [[u,v],[v,u]]){
      const key=from.join(' ')
      if(!graph.has(key))graph.set(key,new Map())
      graph.get(key)!.set(to.join(' '),4)
    }
  }
  const from=a.join(' '),to=b.join(' ')
  if(from===to)return null
  const queue=[...graph.keys()],dist=new Map([[from,0]]),prev=new Map<string,string>()
  while(queue.length){
    queue.sort((u,v)=>(dist.get(u)??Infinity)-(dist.get(v)??Infinity))
    const k=queue.shift()!
    if(k===to)break
    for(const [next,w] of graph.get(k)??[]){
      const cost=dist.get(k)!+w
      if(cost<(dist.get(next)??Infinity)){dist.set(next,cost);prev.set(next,k)}
    }
  }
  if(!prev.has(to))return null
  const path=[to]
  while(prev.has(path[0]))path.unshift(prev.get(path[0])!)
  const pts=path.map(k=>k.split(' ').map(Number))
  let d='M'+from
  for(let i=1;i<pts.length-1;i++){const q=pts[i],n=pts[i+1];d+=' Q'+q.join(' ')+' '+[(q[0]+n[0])/2,(q[1]+n[1])/2].join(' ')}
  return d+' L'+to
}
const markPaths = {
  trial:'<path d="M8 24c-4-7 2-16 8-14 6 3 4 14-2 16-4 1-5-4-2-8s10-9 13-5c4 5-4 13-7 17"/>',
  hard:'<path d="M5 25 14 9l5 12 5-9 6 14M10 25l4-6"/>',
  tea:'<path d="M5 15q10-4 14-10 3 7 12 10M8 17l19-1M10 17l-1 10m15-10 1 10M6 28l23-1"/>',
  eaves:'<path d="M7 9q10-5 21 0l-1 12q-5 3-12 1l-7 5 1-7Q4 15 7 9Z"/><path d="m13 14 2-.4m5 0 2-.4"/>',
  top:'<path d="M16 6a11 11 0 1 0 0 22l-3-7 4-5-3-5zm5 1 3 7-4 5 3 6q14-9-2-18Z"/>'
}
function mark(n:Node,hard:boolean){
  const key=n.stop==='top'||n.stop==='tea'||n.stop==='eaves'?n.stop:hard?'hard':'trial'
  return '<svg class="trail-mark" viewBox="0 0 36 36" aria-hidden="true">'+markPaths[key]+'</svg>'
}
export function pigmentGauge(total:number,added=0){
  const marks=Array.from({length:6},(_,i)=>'<i class="'+(i<total?'filled ':'')+(i>=total-added&&i<total?'new-ink':'')+'"></i>').join('')
  return '<div class="pigment-gauge" data-pigment="'+total+'" aria-label="本程已为山染上'+total+'墨"><span>山色 · '+total+' 墨</span><div class="pigment-marks" aria-hidden="true">'+marks+'</div></div>'
}
function paintedGround(stops:Node[],asset:(k:string)=>string){
  return stops.map((n,i)=>{
    if(!n.earned)return ''
    const [x,y]=n.pos, radius=n.earned===2?21:13
    const band=curve(i?stops[i-1].pos:start,n.pos)
    if(!band)return ''
    const key='paint-'+i, tone=knots[n.stop as Trial].tint
    return '<defs><mask id="'+key+'" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><g filter="url(#soft-ink)"><path d="'+band+'" style="stroke:white;stroke-width:'+radius*.78+'"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+radius+'" ry="'+radius*.8+'" fill="white"/></g></mask></defs><g mask="url(#'+key+')"><image href="'+asset('dot-map')+'" width="100" height="100" preserveAspectRatio="none"/><rect width="100" height="100" fill="'+tone+'" opacity=".44" style="mix-blend-mode:multiply"/></g>'
  }).join('')
}
export class Mountain{
  readonly random:()=>number
  readonly rewardRandom:()=>number
  readonly layers:Node[][]
  readonly lateFork:boolean
  readonly restStage:number
  readonly visited:Node[]=[]
  current:Node|null=null
  slips=1
  ink=0
  lantern=false
  wind=false
  loan=false
  constructor(seed:number){
    this.random=seeded(seed);this.rewardRandom=seeded(seed^0x5927)
    const deck:Trial[]=['chi','yi','tan','chen','man']
    for(let i=deck.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    this.lateFork=(seed&1)===0
    this.restStage=(seed&3)===2?2:1
    const fork=(a:Trial,b:Trial)=>[node(a,0,0),node(b,0,0,true)]
    const rest=[node('eaves',0,0),node('tea',0,0)]
    const last=this.lateFork?[[node(deck[2],0,0)],fork(deck[3],deck[4])]:[fork(deck[2],deck[3]),[node(deck[4],0,0)]]
    this.layers=[fork(deck[0],deck[1]),...(this.restStage===2?[fork(deck[2],deck[3]),rest,[node(deck[4],0,0)]]:[rest,...last]),[node('top',71,8)]]
    const anchors:Point[][]=[[west[4],east[5]],[west[6],east[8]],[westRidge[7],east[10]],[westRidge[2],east[13]]]
    for(let i=0;i<4;i++){const pair=anchors[i],flip=(seed>>>i)&1
      this.layers[i].forEach((n,j)=>{n.pos=pair[(j+flip)%2]})
    }
    for(const layer of this.layers){
      for(const n of layer){if(n.stop==='tea')n.pos=this.restStage===2?east[10]:east[6]}
    }
  }
  connected(stage:number,parent:Node,child:Node){
    if(stage===this.restStage&&parent.hard)return child.stop==='tea'
    if(stage===this.restStage+1&&parent.stop==='eaves')return !child.hard
    return curve(parent.pos,child.pos)!==null
  }
  get choices(){
    const layer=this.layers[this.visited.length]??[]
    const previous=this.visited.at(-1)
    return previous?layer.filter(n=>this.connected(this.visited.length,previous,n)):layer
  }
  choose(i:number){const n=this.choices[i];if(n)this.current=n;return n}
  complete(){
    if(!this.current)return
    if('poison' in sites[this.current.stop])this.current.earned=this.hard?2:1
    this.visited.push(this.current);this.current=null
  }
  get pigment(){return this.visited.reduce((sum,n)=>sum+(n.earned??0),0)}
  async walkTo(i:number){
    const arrival=this.choices[i]
    const board=document.querySelector<HTMLElement>('.map-paint')
    const token=board?.querySelector<HTMLElement>('.traveller')
    if(!board||!token||!arrival||board.hasAttribute('data-walking'))return false
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return true
    board.setAttribute('data-walking','')
    const path=board.querySelector<SVGPathElement>('[data-walk-to="'+i+'"]')!
    const length=path.getTotalLength()
    const steps=Array.from({length:25},(_,idx)=>{
      const pt=path.getPointAtLength(length*idx/24)
      return {left:pt.x+'%',top:pt.y+'%'}
    })
    const slide=token.animate(steps,{duration:580,easing:'ease-in-out',fill:'forwards'})
    try{await slide.finished}finally{slide.cancel();board.removeAttribute('data-walking')}
    return board.isConnected&&!document.querySelector('dialog[open]')&&!document.hidden
  }
  difficulty(n:Node){return (n.hard||this.wind)&&!this.lantern}
  get knotsCleared(){return this.visited.filter(n=>'poison' in sites[n.stop]).length}
  get hard(){return this.current?this.difficulty(this.current):false}
  kind(n:Node){
    if(n.stop==='top')return '交界'
    if(n.stop==='tea')return '山铺'
    if(n.stop==='eaves')return '事件'
    return (this.difficulty(n)?'险关':'普通关')+'·'+sites[n.stop].poison
  }
  purse(){return '问路签 '+this.slips+'　墨钱 '+this.ink+(this.lantern?'　稳焰灯':this.wind?'　迎风':'')+(this.loan?'　借光一次':'')}
  draw(asset:(k:string)=>string){
    const choices=this.choices,stage=this.visited.length
    const current=this.visited.at(-1)?.pos??start
    const route=this.visited.map((n,i)=>curve(i?this.visited[i-1].pos:start,n.pos)).filter(Boolean).join(' ')
    const roads:string[]=[]
    for(const [i,layer] of this.layers.entries()){
      for(const n of layer){
        const parents=i?this.layers[i-1]:[node('top',...start)]
        for(const parent of parents){if(!this.connected(i,parent,n))continue;const road=curve(parent.pos,n.pos);if(road)roads.push(road)}
      }
    }
    const signs=this.layers.flat().map(n=>{
      const idx=choices.indexOf(n),done=this.visited.includes(n)
      const inside=mark(n,this.difficulty(n))
      const attr='style="--tint:'+('poison' in sites[n.stop]?knots[n.stop as Trial].tint:'#61533c')+';left:'+n.pos[0]+'%;top:'+n.pos[1]+'%"'
      return idx>=0?'<button '+attr+' class="landmark ready" data-do="route-'+idx+'" aria-label="前往'+sites[n.stop].name+'">'+inside+'</button>':'<div '+attr+' class="landmark '+(done?'done':'distant')+'">'+inside+'</div>'
    }).join('')
    const routeNote=(n:Node)=>{
      if(n.stop==='tea')return '用墨钱换签或改灯'
      if(n.stop==='eaves')return '借光或接下风灯'
      if(n.stop==='top')return '回应渡的暗号'
      const ahead=this.layers[stage+1]?.filter(next=>this.connected(stage+1,n,next))??[]
      const next=ahead.length===1?' · 通往'+sites[ahead[0].stop].name:' · 后有岔路'
      const effect=n.hard&&this.lantern?'稳焰灯已减弱 · 一墨':this.difficulty(n)?'难题 · 两墨':'一墨'
      return effect+next
    }
    const selectedPaths=choices.map((n,i)=>{const road=curve(current,n.pos);return road?'<path class="open-way" data-walk-to="'+i+'" d="'+road+'"/>':''}).join('')
    return '<section class="atlas five-map"><div class="map-paint"><img class="mountains" src="'+asset('dot-map')+'" alt="卦山五结及完整岔路"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="soft-ink" filterUnits="userSpaceOnUse" x="-25" y="-25" width="150" height="150"><feGaussianBlur stdDeviation="2.2"/></filter></defs>'+paintedGround(this.visited,asset)+'<path class="future-way" d="'+roads.join(' ')+'"/>'+selectedPaths+'<path class="walked" d="'+route+'"/></svg>'+signs+'<span class="traveller '+(stage?'at-stop':'')+'" style="left:'+current[0]+'%;top:'+current[1]+'%" role="img" aria-label="游在'+(this.visited.length?sites[this.visited.at(-1)!.stop].name:'山脚')+'"><svg viewBox="78 110 166 158" aria-hidden="true"><image href="'+asset('you-icon')+'" width="366" height="512"/></svg></span><span class="map-start">山脚</span>'+pigmentGauge(this.pigment)+'<div class="map-legend"><div class="dot-legend">'+(['trial','hard','tea','eaves','top'] as const).map((k,i)=>'<span><svg viewBox="0 0 36 36" aria-hidden="true">'+markPaths[k]+'</svg>'+['解结','险关','山铺','遇人','山顶'][i]+'</span>').join('')+'</div></div></div><aside class="map-key"><small>五结山图　／　'+this.purse()+'</small><h1>往山那边去</h1><p>选一条亮起的山路，解三结见渡。</p><div class="map-count">已解 '+this.knotsCleared+' / 3</div><nav>'+choices.map((n,i)=>'<button data-do="route-'+i+'"><strong>'+('poison' in sites[n.stop]?knots[n.stop as Trial].action:sites[n.stop].task)+'</strong><span>'+sites[n.stop].name+' · '+this.kind(n)+'　'+routeNote(n)+'</span></button>').join('')+'</nav></aside></section>'
  }
}
