import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {generateRoute,trialLabels} from '../app/src/art-reboot/route-model.ts'

const out=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','qa','route-research')
fs.mkdirSync(out,{recursive:true})
function generate(seed){
  const route=generateRoute(seed)
  return{...route,nodes:route.layers.flat().map(node=>({
    id:node.id,x:node.pos[0],y:node.pos[1],
    kind:node.stop==='start'?'start':node.stop==='eaves'||node.stop==='memory'||node.stop==='tea'?'story':node.stop==='boss'?'boss':node.stop==='top'?'summit':'knot',
    theme:node.stop,
  }))}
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
function intersects(a,b,c,d){return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0}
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
  checks['五类主题均出现且顺序可变']=journeys.every(journey=>new Set(journey.map(id=>nodes.get(id)).filter(node=>node.kind==='knot').map(node=>node.theme)).size===5)
  checks['每条路线有一至三个未知事件']=journeys.every(journey=>journey.filter(id=>nodes.get(id).theme==='memory').length>=1&&journey.filter(id=>nodes.get(id).theme==='memory').length<=3)
  checks['后段有问号或歇脚分支']=graph.edges.some(([from,to])=>from==='afterglow-0'&&to==='afterglow-1')||graph.nodes.some(node=>node.id==='afterglow-1')&&graph.nodes.some(node=>node.id==='omen-1')
  checks['半山回声位于终关之前']=journeys.every(journey=>journey[9]==='mountain-echo'&&journey[10]==='summit-boss'&&journey[11]==='summit')
  checks['不存在孤立岔口']=graph.nodes.every(node=>node.id==='start'||graph.edges.some(([,to])=>to===node.id))
  const columns=new Map(graph.nodes.map(node=>[node.id,node.x]))
  checks['节点只连接同列或相邻列']=graph.edges.every(([from,to])=>from==='start'||Math.abs(columns.get(from)-columns.get(to))<=26)
  checks['首层之后保留岔路']=graph.nodes.filter(node=>node.id.startsWith('foothill-')).every(node=>graph.edges.filter(([from])=>from===node.id).length>=2)
  checks['中央入口真实存在']=graph.edges.some(([from,to])=>from==='start'&&to==='foothill-1')&&graph.edges.some(([from,to])=>from==='foothill-1'&&to==='switchback-1')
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
  const color={start:'#4b5e4d',knot:'#87503a',story:'#65705b',boss:'#99452f',summit:'#99452f'}
  const lines=graph.edges.map(([a,b])=>{
    const from=nodes.get(a),to=nodes.get(b),bend=(from.x+to.x)/2
    return `<path d="M${from.x} ${from.y} Q${bend} ${(from.y+to.y)/2} ${to.x} ${to.y}" fill="none" stroke="#74654e" stroke-width=".36" stroke-dasharray="1.1 .8"/>`
  }).join('')
  const dots=graph.nodes.map(node=>`<g><circle cx="${node.x}" cy="${node.y}" r="2.2" fill="${color[node.kind]}"/><text x="${node.x+3.5}" y="${node.y+1}" font-size="2.6" fill="#354236">${({start:'山脚',story:'旧事',boss:'终关',summit:'两界交界'})[node.kind]??trialLabels[node.theme]}</text></g>`).join('')
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#eee7d4"/>${lines}${dots}</svg>`
}
for(const name of ['seed-0.svg','seed-0.svg.png','seed-1.svg','seed-1.svg.png','seed-2.svg','seed-2.svg.png'])fs.rmSync(path.join(out,name),{force:true})
const results=[]
const distribution={}
for(let seed=0;seed<1000;seed++){
  const graph=generate(seed),result=validate(graph)
  const failed=Object.entries(result.checks).filter(([,pass])=>!pass)
  if(failed.length){
    console.error(JSON.stringify({seed,failed,crossings:result.crossings,unreachable:graph.nodes.filter(node=>!reachable(graph,'start',node.id)).map(node=>node.id),noIncoming:graph.nodes.filter(node=>node.id!=='start'&&!graph.edges.some(([,to])=>to===node.id)).map(node=>node.id)},null,2))
    throw Error(`seed ${seed}: ${failed.map(([name])=>name).join(', ')}`)
  }
  const key=graph.nodes.length+' 节点 / '+result.journeys.length+' 条完整路线'
  distribution[key]=(distribution[key]??0)+1
  if(seed===0||seed===2){results.push({graph,journeys:result.journeys});fs.writeFileSync(path.join(out,`seed-${seed}.svg`),svg(graph))}
}
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({seeds:1000,passed:1000,checks:Object.keys(validate(results[0].graph).checks),distribution,examples:results},null,2))
if(process.platform==='darwin')for(const {graph} of results)spawnSync('qlmanage',['-t','-s','1024','-o',out,path.join(out,`seed-${graph.seed}.svg`)],{stdio:'ignore'})
console.log(JSON.stringify({seeds:1000,passed:1000,examples:results.map(result=>({seed:result.graph.seed,paths:result.journeys.length,nodes:result.graph.nodes.length}))},null,2))
