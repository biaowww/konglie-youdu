import type {Trial} from './trail'

export type RouteStop=Trial|'tea'|'eaves'|'memory'|'boss'|'top'|'start'
export type Point=[number,number]
export type RouteNode={id:string,stop:RouteStop,pos:Point,hard:boolean,theme?:Trial,earned?:number}
export type RouteEdge=[string,string]
export const start:Point=[50,94]
export const trialLabels:Record<Trial,string>={chi:'痴',chen:'嗔',man:'慢',yi:'疑',tan:'贪'}
export function seeded(seed:number){
  return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function generateRoute(seed:number){
  const random=seeded(seed)
  const themes:Trial[]=['chi','chen','man','yi','tan']
  for(let i=themes.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[themes[i],themes[j]]=[themes[j],themes[i]]}
  const specs:{id:string,xs:number[],y:number,stop?:RouteStop,stops?:RouteStop[]}[]=[
    {id:'foothill',xs:[28,50,72],y:82},
    {id:'switchback',xs:[22,42,58,78],y:70},
    {id:'whisper',xs:[35,65],y:59,stop:'memory'},
    {id:'hollow',xs:[30,70],y:48},
    {id:'saddle',xs:[30,70],y:37},
    {id:'ridge',xs:[30,70],y:27},
    {id:'afterglow',xs:[30,70],y:21,stops:['memory','tea']},
    {id:'omen',xs:[30,70],y:15,stops:['tea','memory']},
  ]
  let trial=0
  const tiers:RouteNode[][]=specs.map(spec=>{
    const theme=spec.stop??themes[trial++]
    return spec.xs.map((x,index)=>({
      id:spec.id+'-'+index,
      stop:spec.stops?.[index]??theme,
      pos:[x,spec.y] as Point,
      hard:!spec.stop&&!spec.stops&&index===1,
      ...(!spec.stop&&!spec.stops?{theme:theme as Trial}:{})
    }))
  })
  const layers:RouteNode[][]=[
    [{id:'start',stop:'start',pos:start,hard:false}],
    ...tiers,
    [{id:'mountain-echo',stop:'eaves',pos:[50,9],hard:false}],
    [{id:'summit-boss',stop:'boss',pos:[40,5],hard:true}],
    [{id:'summit',stop:'top',pos:[60,1],hard:false}],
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
      if(children.length===4){join(parent,children[index]);join(parent,children[index+1]);continue}
      if(children.length===2&&parents.length===4){join(parent,children[index<2?0:1]);continue}
      if(children.length===3){
        join(parent,children[index])
        if(index===1)join(parent,children[random()>.5?0:2])
      }else if(parents.length===3){
        join(parent,children[Math.min(index,1)])
        if(index===1){join(parent,children[0]);join(parent,children[1])}
      }else join(parent,children[index])
    }
  }
  return{seed,layers,edges}
}
export function routeCurve(a:Point,b:Point){
  if(a[1]<=b[1])return null
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy),inset=Math.min(2.4,length/4)
  const from:Point=[a[0]+dx/length*inset,a[1]+dy/length*inset]
  const to:Point=[b[0]-dx/length*inset,b[1]-dy/length*inset]
  const bend=(from[0]+to[0])/2
  return'M'+from.join(' ')+' Q'+bend+' '+((from[1]+to[1])/2)+' '+to.join(' ')
}
