const {buildSync}=require('../../app/node_modules/esbuild')
const {resolve}=require('node:path')
const source=resolve(__dirname,'../../app/src/art-reboot/trail.ts')
const compiled=buildSync({entryPoints:[source],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports',compiled)(mod,mod.exports)
const {Mountain,sites}=mod.exports
const variants=new Set()
let routes=0
for(let seed=0;seed<128;seed++){
  const m=new Mountain(seed)
  variants.add(m.layers.map(layer=>layer.map(n=>'poison' in sites[n.stop]?'试':n.stop).join('+')).join('/'))
  function climb(){
    if(m.visited.length===5){
      if(m.knotsCleared!==3||m.visited.at(-1).stop!=='top'||new Set(m.visited.map(n=>n.stop)).size!==5)throw Error('坏路线 '+seed)
      routes++
      return
    }
    if(!m.choices.length)throw Error('断路 '+seed)
    for(let i=0;i<m.choices.length;i++){
      m.choose(i);m.complete();climb();m.visited.pop()
    }
  }
  climb()
}
console.log(JSON.stringify({seeds:128,routes,variants:[...variants]}))
