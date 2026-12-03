import type {Trial} from './trail'

export type RouteStop=Trial|'tea'|'eaves'|'boss'|'top'|'start'
export type Point=[number,number]
export type RouteNode={id:string,stop:RouteStop,pos:Point,hard:boolean,theme?:Trial,event?:'memory',earned?:number}
export type RouteEdge=[string,string]
export const start:Point=[50,96]
export const trialLabels:Record<Trial,string>={chi:'痴',chen:'嗔',man:'慢',yi:'疑',tan:'贪'}
export function seeded(seed:number){
  return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function generateRoute(seed:number){
  const random=seeded(seed)
  const themes:Trial[]=['chi','chen','man','yi','tan']
  for(let i=themes.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[themes[i],themes[j]]=[themes[j],themes[i]]}
  const specs=[
    {id:'foothill',xs:[30,70],y:83},
    {id:'switchback',xs:random()>.3?[24,50,76]:[29,71],y:71},
    {id:'hollow',xs:[30,70],y:59},
    {id:'saddle',xs:[30,70],y:47},
    {id:'ridge',xs:[30,70],y:35},
  ]
  const tiers:RouteNode[][]=specs.map((spec,tier)=>spec.xs.map((x,index)=>({
    id:spec.id+'-'+index,
    stop:themes[tier],
    pos:[x,spec.y] as Point,
    hard:index===1,
    theme:themes[tier],
    ...(tier===1&&index===1&&spec.xs.length===3?{event:'memory' as const}:{}),
  })))
  const layers:RouteNode[][]=[
    [{id:'start',stop:'start',pos:start,hard:false}],
    ...tiers,
    [{id:'mountain-echo',stop:'eaves',pos:[50,25],hard:false}],
    [{id:'summit-boss',stop:'boss',pos:[50,15],hard:true}],
    [{id:'summit',stop:'top',pos:[50,6],hard:false}],
  ]
  const edges:RouteEdge[]=[]
  const join=(a:RouteNode,b:RouteNode)=>{
    if(!edges.some(([from,to])=>from===a.id&&to===b.id))edges.push([a.id,b.id])
  }
  for(let tier=1;tier<layers.length;tier++){
    const parents=layers[tier-1],children=layers[tier]
    for(const parent of parents){
      if(parents.length===1){for(const child of children)join(parent,child);continue}
      if(children.length===1){join(parent,children[0]);continue}
      const index=parents.indexOf(parent)
      if(children.length===3){
        join(parent,children[parents.length===2&&index===1?2:Math.min(index,1)])
        if(parents.length===2)join(parent,children[1])
      }else if(parents.length===3){
        join(parent,children[Math.min(index,1)])
        if(index===1){join(parent,children[0]);join(parent,children[1])}
      }else if(parents.length===2)join(parent,children[index])
    }
    if(parents.length===2&&children.length===2){
      const mergeLeft=random()>.5
      join(mergeLeft?parents[1]:parents[0],mergeLeft?children[0]:children[1])
    }
  }
  for(const node of layers.flat()){
    if(node.stop==='start'||node.stop==='top')continue
    node.pos[0]+=Math.round((random()-.5)*2*1.2*10)/10
    node.pos[1]+=Math.round((random()-.5)*2*.6*10)/10
  }
  return{seed,layers,edges}
}
export function routeCurve(a:Point,b:Point){
  if(a[1]<=b[1])return null
  const bend=(a[0]+b[0])/2
  return'M'+a.join(' ')+' Q'+bend+' '+((a[1]+b[1])/2)+' '+b.join(' ')
}
