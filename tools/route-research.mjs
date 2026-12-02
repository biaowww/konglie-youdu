import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const out=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','qa','route-research')
fs.mkdirSync(out,{recursive:true})
const randomSource=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const point=(id,x,y,kind)=>({id,x,y,kind})
function generate(seed){
  const random=randomSource(seed)
  const start=point('start',50,94,'start')
  const first=[point('safe-foothill',30,77,'knot'),point('hard-foothill',70,77,'knot')]
  const middle=random()>.3
    ?[point('left-switchback',24,59,'knot'),point('old-memory',50,59,'story'),point('right-switchback',76,59,'knot')]
    :[point('left-switchback',29,59,'knot'),point('right-switchback',71,59,'knot')]
  const restOnRight=random()>.5
  const last=[point('left-saddle',32,41,'knot'),point('right-saddle',68,41,restOnRight?'rest':'knot')]
  const tea=point('mountain-shop',50,25,'shop')
  const top=point('summit',50,9,'summit')
  const layers=[[start],first,middle,last,[tea],[top]]
  const edges=[]
  const mergeLeft=random()>.5
  const join=(a,b)=>edges.push([a.id,b.id])
  for(const node of first)join(start,node)
  if(middle.length===3){
    join(first[0],middle[0]);join(first[0],middle[1]);join(first[1],middle[1]);join(first[1],middle[2])
  }else{
    join(first[0],middle[0]);join(first[1],middle[1])
    join(mergeLeft?first[1]:first[0],mergeLeft?middle[0]:middle[1])
  }
  for(const parent of middle){
    if(middle.length===2){
      join(middle[0],last[0]);join(middle[1],last[1])
      join(mergeLeft?middle[1]:middle[0],mergeLeft?last[0]:last[1]);break
    }
    else if(parent===middle[0])join(parent,last[0])
    else if(parent===middle[2])join(parent,last[1])
    else{join(parent,last[0]);join(parent,last[1])}
  }
  for(const parent of last)join(parent,tea)
  join(tea,top)
  const nodes=layers.flat()
  for(const node of nodes){
    if(node===start||node===top)continue
    node.x+=Math.round((random()-.5)*2*1.4*10)/10
    node.y+=Math.round((random()-.5)*2*.8*10)/10
  }
  return{seed,nodes,layers,edges}
}
function paths(graph){
  const found=[]
  function walk(id,visited){
    if(id==='summit'){found.push(visited);return}
    for(const [,next] of graph.edges.filter(([from])=>from===id))walk(next,[...visited,next])
  }
  walk('start',['start'])
  return found
}
function reachable(graph,start,target){
  const seen=new Set([start]),queue=[start]
  for(let i=0;i<queue.length;i++)for(const [a,b] of graph.edges)if(a===queue[i]&&!seen.has(b)){seen.add(b);queue.push(b)}
  return seen.has(target)
}
function cross(a,b,c){return(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)}
function intersects(a,b,c,d){
  return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0
}
function validate(graph){
  const nodes=new Map(graph.nodes.map(node=>[node.id,node]))
  const lines=graph.edges.map(([a,b])=>[nodes.get(a),nodes.get(b)])
  const checks={}
  checks['只向更高层前进']=lines.every(([a,b])=>a.y>b.y)
  checks['节点标识唯一']=nodes.size===graph.nodes.length
  checks['每个节点都能从山脚到达']=graph.nodes.every(node=>reachable(graph,'start',node.id))
  checks['每个节点都能到达山顶']=graph.nodes.every(node=>reachable(graph,node.id,'summit'))
  const journeys=paths(graph)
  checks['至少四条完整路线']=journeys.length>=4
  checks['路线均经过三层山路与山铺']=journeys.every(journey=>journey.length===6&&journey[4]==='mountain-shop')
  checks['不存在孤立岔口']=graph.nodes.every(node=>node.id==='start'||graph.edges.some(([,to])=>to===node.id))
  const crossings=[]
  for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){
    const [a,b]=lines[i],[c,d]=lines[j]
    if(new Set([a.id,b.id,c.id,d.id]).size<4)continue
    if(intersects(a,b,c,d))crossings.push([a.id,b.id,c.id,d.id])
  }
  checks['连线不交叉']=crossings.length===0
  const again=generate(graph.seed)
  checks['种子完全可复现']=JSON.stringify(graph)===JSON.stringify(again)
  return{checks,journeys,crossings}
}
function svg(graph){
  const nodes=new Map(graph.nodes.map(node=>[node.id,node]))
  const color={start:'#4b5e4d',knot:'#87503a',story:'#65705b',rest:'#9c7940',shop:'#536c5a',summit:'#99452f'}
  const lines=graph.edges.map(([a,b])=>{
    const from=nodes.get(a),to=nodes.get(b),bend=(from.x+to.x)/2
    return `<path d="M${from.x} ${from.y} Q${bend} ${(from.y+to.y)/2} ${to.x} ${to.y}" fill="none" stroke="#74654e" stroke-width=".36" stroke-dasharray="1.1 .8"/>`
  }).join('')
  const dots=graph.nodes.map(node=>`<g><circle cx="${node.x}" cy="${node.y}" r="2.2" fill="${color[node.kind]}"/><text x="${node.x+3.5}" y="${node.y+1}" font-size="2.6" fill="#354236">${({start:'山脚',knot:'心结',story:'旧事',rest:'歇脚',shop:'山铺',summit:'两界交界'})[node.kind]}</text></g>`).join('')
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#eee7d4"/><path d="M2 82Q14 70 8 55T19 30M95 82Q83 70 90 52T82 23" fill="none" stroke="#c2c5b3" stroke-width="5" stroke-linecap="round" stroke-dasharray=".2 2.5"/>${lines}${dots}</svg>`
}
const results=[]
const distribution={}
for(let seed=0;seed<1000;seed++){
  const graph=generate(seed),result=validate(graph)
  const failed=Object.entries(result.checks).filter(([,pass])=>!pass)
  if(failed.length){
    console.error(JSON.stringify({seed,failed,crossings:result.crossings},null,2))
    throw Error(`seed ${seed}: ${failed.map(([name])=>name).join(', ')}`)
  }
  const key=graph.nodes.length+' 节点 / '+result.journeys.length+' 条完整路线'
  distribution[key]=(distribution[key]??0)+1
  if(seed===0||seed===2){results.push({graph,journeys:result.journeys});fs.writeFileSync(path.join(out,`seed-${seed}.svg`),svg(graph))}
}
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({seeds:1000,passed:1000,checks:Object.keys(validate(results[0].graph).checks),distribution,examples:results},null,2))
console.log(JSON.stringify({seeds:1000,passed:1000,examples:results.map(result=>({seed:result.graph.seed,paths:result.journeys.length,nodes:result.graph.nodes.length}))},null,2))
