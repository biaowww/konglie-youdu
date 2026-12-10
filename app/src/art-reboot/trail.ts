import './map-progress.css'
import {knots} from './fieldbook'
import {generateRoute,seeded,start,type RouteNode,type RouteEdge,type Point} from './route-model'
const mapPoint=([x,y]:Point):Point=>[6+(100-y)*.9,x]
function scrollCurve(from:Point,to:Point){
  const a=mapPoint(from),b=mapPoint(to)
  if(a[0]>=b[0])return null
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy),inset=Math.min(2.4,length/4)
  const left:Point=[a[0]+dx/length*inset,a[1]+dy/length*inset]
  const right:Point=[b[0]-dx/length*inset,b[1]-dy/length*inset]
  return'M'+left.join(' ')+' Q'+((left[0]+right[0])/2)+' '+((left[1]+right[1])/2+(left[1]===right[1]?2:0))+' '+right.join(' ')
}
export type Trial = 'chi' | 'yi' | 'tan' | 'chen' | 'man'
export type PathKind = 'flame' | 'bell' | 'cord'
type Node=RouteNode
export const sites:Record<string,{name:string,task:string,image:string,marker:string,poison?:string}>={
  chi: {name:'山腰古寺', task:'提灯辨影', image:'lanterns', marker:'site-chi', poison:'痴'},
  yi: {name:'回身桥',task:'辨认鞋纹与水痕',image:'fen-bridge',marker:'site-yi',poison:'疑'},
  tan: {name:'松下集',task:'旧物取舍',image:'fen-market',marker:'site-tan',poison:'贪'},
  chen:{name:'落瓦巷',task:'勘验瓦响',image:'ember-eaves',marker:'site-rest',poison:'嗔'},
  man:{name:'量高坪',task:'俯身认路',image:'rank-stones',marker:'site-yi',poison:'慢'},
  tea: {name:'听雨亭',task:'听雨歇脚',image:'site-rest',marker:'site-rest'},
  eaves: {name:'半山回声',task:'听一段旧事',image:'owner-shadow',marker:'site-rest'},
  memory: {name:'山中异响',task:'看一眼发生了什么',image:'story-council-v1',marker:'site-rest'},
  boss: {name:'守闩终关',task:'听懂红猫的阻拦',image:'fen-latch',marker:'site-chi'},
  top: {name:'山顶交界',task:'回应门后的暗号',image:'peak-apart',marker:'site-chi'},
}
const markPaths = {
  trial:'<path d="M8 24c-4-7 2-16 8-14 6 3 4 14-2 16-4 1-5-4-2-8s10-9 13-5c4 5-4 13-7 17"/>',
  hard:'<path d="M5 25 14 9l5 12 5-9 6 14M10 25l4-6"/>',
  tea:'<path d="M5 15q10-4 14-10 3 7 12 10M8 17l19-1M10 17l-1 10m15-10 1 10M6 28l23-1"/>',
  memory:'<path d="M13 10q4-7 11-3t3 9q-1 4-6 5l-1 5M17 30h4"/>',
  boss:'<path d="M8 12h20v17H8zM12 12V8a4 4 0 0 1 8 0v4M16 17v6"/>',
  top:'<path d="M16 6a11 11 0 1 0 0 22l-3-7 4-5-3-5zm5 1 3 7-4 5 3 6q14-9-2-18Z"/>'
}
function mark(n:Node,hard:boolean){
  const key=n.stop==='eaves'?'tea':n.stop==='top'||n.stop==='tea'||n.stop==='boss'||n.stop==='memory'?n.stop:hard?'hard':'trial'
  return '<svg class="trail-mark" viewBox="0 0 36 36" aria-hidden="true">'+markPaths[key]+'</svg>'
}
export function pigmentGauge(total:number,added=0){
  const marks=Array.from({length:Math.max(8,total)},(_,i)=>'<i class="'+(i<total?'filled ':'')+(i>=total-added&&i<total?'new-ink':'')+'"></i>').join('')
  return '<div class="pigment-gauge" data-pigment="'+total+'" aria-label="本程已为山染上'+total+'墨"><span>山色 · '+total+' 墨</span><div class="pigment-marks" aria-hidden="true">'+marks+'</div></div>'
}
function paintedGround(stops:Node[]){
  return stops.map((n,i)=>{
    if(!n.earned)return ''
    const [x,y]=mapPoint(n.pos), radius=n.earned===2?8:5
    const band=scrollCurve(i?stops[i-1].pos:start,n.pos)
    if(!band)return ''
    const key='paint-'+i, tone=knots[n.stop as Trial]?.tint??'#7c6845'
    return '<defs><mask id="'+key+'" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><g filter="url(#soft-ink)"><path d="'+band+'" style="stroke:white;stroke-width:'+radius*.8+'"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+radius+'" ry="'+radius*.65+'" fill="white"/></g></mask></defs><g mask="url(#'+key+')"><rect width="100" height="100" fill="'+tone+'" opacity=".38" style="mix-blend-mode:multiply"/></g>'
  }).join('')
}
export class Mountain{
  readonly random:()=>number
  readonly rewardRandom:()=>number
  readonly layers:Node[][]
  readonly edges:RouteEdge[]
  readonly visited:Node[]=[]
  current:Node|null=null
  path?:PathKind
  constructor(seed:number){
    const route=generateRoute(seed)
    this.layers=route.layers.slice(1)
    this.edges=route.edges
    this.random=seeded(seed)
    this.rewardRandom=seeded(seed^0x5927)
  }
  connected(_stage:number,parent:Node,child:Node){
    return this.edges.some(([from,to])=>from===parent.id&&to===child.id)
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
    else if(this.current.stop==='boss')this.current.earned=2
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
  difficulty(n:Node){return n.stop==='boss'||n.hard}
  get knotsCleared(){return this.visited.filter(n=>'poison' in sites[n.stop]).length}
  get hard(){return this.current?this.difficulty(this.current):false}
  kind(n:Node){
    if(n.stop==='top')return '交界'
    if(n.stop==='memory')return '未知'
    if(n.stop==='tea')return '歇脚'
    if(n.stop==='eaves')return '回声'
    if(n.stop==='boss')return '最终揭示'
    return (this.difficulty(n)?'险关':'普通关')+'·'+sites[n.stop].poison
  }
  purse(){return this.path?({flame:'探灯',bell:'旧鱼铃 · 收藏',cord:'行前短笺'} as const)[this.path]:'未选信物'}
  revealRoute(){
    const scroller=document.querySelector<HTMLElement>('.map-scroll'),target=scroller?.querySelector<HTMLElement>('.landmark.ready')
    if(!scroller||!target||scroller.scrollWidth<=scroller.clientWidth)return
    const left=this.visited.length?Math.max(0,target.offsetLeft-scroller.clientWidth*.38):0
    scroller.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  draw(asset:(k:string)=>string){
    const choices=this.choices,stage=this.visited.length
    const current=mapPoint(this.visited.at(-1)?.pos??start)
    const route=this.visited.map((n,i)=>scrollCurve(i?this.visited[i-1].pos:start,n.pos)).filter(Boolean).join(' ')
    const roads:string[]=[]
    for(const [i,layer] of this.layers.entries()){
      for(const n of layer){
        const parents=i?this.layers[i-1]:[{id:'start',stop:'top',pos:start,hard:false} as RouteNode]
        for(const parent of parents){if(!this.connected(i,parent,n))continue;const road=scrollCurve(parent.pos,n.pos);if(road)roads.push(road)}
      }
    }
    const signs=this.layers.flat().map(n=>{
      const idx=choices.indexOf(n),done=this.visited.includes(n)
      const inside=mark(n,this.difficulty(n))
      const [x,y]=mapPoint(n.pos)
      const attr='data-node="'+n.id+'" style="--tint:'+('poison' in sites[n.stop]?knots[n.stop as Trial].tint:'#61533c')+';left:'+x+'%;top:'+y+'%"'
      const caption=sites[n.stop].poison??({memory:'异',eaves:'声',boss:'闩',top:'合',tea:'亭'} as Record<string,string>)[n.stop]??''
      return idx>=0?'<button '+attr+' class="landmark ready stop-'+n.stop+'" data-do="route-'+idx+'" aria-label="前往'+sites[n.stop].name+'">'+inside+'<small>'+caption+'</small></button>':'<div '+attr+' class="landmark stop-'+n.stop+' '+(done?'done':'distant')+'">'+inside+'<small>'+caption+'</small></div>'
    }).join('')
    const routeNote=(n:Node)=>{
      if(n.stop==='memory')return '一件小事 · 不消耗墨色'
      if(n.stop==='tea')return '歇脚 · 不消耗墨色'
      if(n.stop==='eaves')return '听半山旧事'
      if(n.stop==='boss')return '最终揭示 · 山色二墨'
      if(n.stop==='top')return '回应那个人的暗号'
      const ahead=this.layers[stage+1]?.filter(next=>this.connected(stage+1,n,next))??[]
      const next=ahead.length===1?' · 通往'+sites[ahead[0].stop].name:' · 后有岔路'
      const effect=this.difficulty(n)?'多一步 · 山色二墨':'山色一墨'
      return effect+next
    }
    const selectedPaths=choices.map((n,i)=>{const road=scrollCurve(this.visited.at(-1)?.pos??start,n.pos);return road?'<path class="open-way" data-walk-to="'+i+'" d="'+road+'"/>':''}).join('')
    return '<section class="atlas five-map"><div class="map-scroll" aria-label="从左往右的上山卷轴"><div class="map-paint"><svg class="mountains route-landscape" data-terrain="walkable-paths" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="墨线和落墨平台构成的真实可行山路"><defs><filter id="soft-ink" filterUnits="userSpaceOnUse" x="-25" y="-25" width="150" height="150"><feGaussianBlur stdDeviation="2.2"/></filter></defs>'+paintedGround(this.visited)+'<path class="trail-bed" d="'+roads.join(' ')+'"/><path class="future-way" d="'+roads.join(' ')+'"/>'+selectedPaths+'<path class="walked" d="'+route+'"/></svg>'+signs+'<span class="traveller '+(stage?'at-stop':'')+'" style="left:'+current[0]+'%;top:'+current[1]+'%" role="img" aria-label="黑猫在'+(this.visited.length?sites[this.visited.at(-1)!.stop].name:'山脚')+'"><svg viewBox="78 110 166 158" aria-hidden="true"><image href="'+asset('you-icon')+'" width="366" height="512"/></svg></span><span class="map-start" style="left:'+mapPoint(start)[0]+'%;top:'+mapPoint(start)[1]+'%"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M6 28V13Q18 2 30 13v15M10 28V16Q18 8 26 16v12M4 29h28"/></svg><em>山脚</em></span>'+pigmentGauge(this.pigment)+'<div class="map-legend"><div class="dot-legend">'+(['trial','hard','memory','tea','boss','top'] as const).map((k,i)=>'<span><svg viewBox="0 0 36 36" aria-hidden="true">'+markPaths[k]+'</svg>'+['解结','险关','未知','回声','终关','山顶'][i]+'</span>').join('')+'</div></div></div></div><aside class="map-key"><small>行路册　／　'+this.purse()+'</small><h1>往山那边去</h1><p>从山脚往右走。墨线所到，才是山路；普通一墨，险径二墨。</p><div class="map-count">已解 '+this.knotsCleared+' / 5</div><nav>'+choices.map((n,i)=>'<button data-do="route-'+i+'"><strong>'+sites[n.stop].name+'</strong><span>'+this.kind(n)+'　'+routeNote(n)+'</span>'+('poison' in sites[n.stop]&&n.stop!=='chi'?'<em class="route-teaser">Teaser · to be finished</em>':'')+'</button>').join('')+'</nav></aside></section>'
  }
}
