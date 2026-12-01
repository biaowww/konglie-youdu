// Render the two original scores using macOS's installed GM DLS instruments.
// Usage: node tools/score_climb.mjs app/public/assets/art-reboot [path/to/GM.dls]
// Outputs contain the completed mixes. The sound bank stays on the rendering machine.
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'

const destination=process.argv[2]
if(!destination)throw new Error('Supply a destination directory')
const bank=fs.readFileSync(process.argv[3]??'/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls')
const rate=32000
function chunks(start,end){
  const result=[]
  for(let i=start;i+8<=end;){
    const len=bank.readUInt32LE(i+4),p=i+8,k=bank.toString('ascii',i,i+4)
    const type=k==='LIST'?bank.toString('ascii',p,p+4):k
    result.push({type,p,len})
    i=p+len+(len%2)
  }
  return result
}
const children=c=>chunks(c.p+4,c.p+c.len)
const pick=(list,type)=>list.find(x=>x.type===type)
const root=chunks(12,bank.length)
const instruments=new Map()
for(const instrument of children(pick(root,'lins'))){
  const entries=children(instrument),header=pick(entries,'insh').p
  if(bank.readUInt32LE(header+4)!==0)continue
  const regions=children(pick(entries,'lrgn')).map(r=>{
    const fields=children(r),h=pick(fields,'rgnh').p,w=pick(fields,'wsmp').p
    return {
      lo:bank.readUInt16LE(h),hi:bank.readUInt16LE(h+2),unity:bank.readUInt16LE(w+4),
      cents:bank.readInt16LE(w+6),sample:bank.readUInt32LE(pick(fields,'wlnk').p+8),
      loop:bank.readUInt32LE(w+16)>0,
      from:bank.readUInt32LE(w+28),size:bank.readUInt32LE(w+32)
    }
  })
  instruments.set(bank.readUInt32LE(header+8),regions)
}
const samples=children(pick(root,'wvpl')).map(w=>{
  const fields=children(w),fmt=pick(fields,'fmt ').p,data=pick(fields,'data')
  const bits=bank.readUInt16LE(fmt+14)
  if(bits!==8&&bits!==16)throw new Error('Unsupported DLS sample format')
  const wave=new Float32Array(data.len/(bits/8))
  for(let i=0;i<wave.length;i++)
    wave[i]=bits===8?(bank[data.p+i]-128)/128:bank.readInt16LE(data.p+2*i)/32768
  return {wave,hz:bank.readUInt32LE(fmt+4)}
})
const tau=2*Math.PI
class Mix{
  constructor(seconds,loop){
    this.count=Math.round(seconds*rate);this.loop=loop
    this.left=new Float32Array(this.count);this.right=new Float32Array(this.count)
  }
  hit(program,pitch,seconds,offset,volume,pan=0,attack=.004,release=.26){
    const region=instruments.get(program)?.find(r=>pitch>=r.lo&&pitch<=r.hi)
    if(!region)throw new Error('No instrument '+program+' for '+pitch)
    const {wave,hz}=samples[region.sample],increment=hz/rate*2**((pitch-region.unity+region.cents/100)/12)
    const decay=program===0?.30:program===107?.8:.10
    const start=Math.round(offset*rate),end=Math.ceil((seconds+release*6)*rate)
    let pos=0,at=start,tail=1
    const damp=Math.exp(-decay/rate),letGo=Math.exp(-1/(release*rate))
    const l=volume*Math.sqrt((1-pan)/2),r=volume*Math.sqrt((1+pan)/2)
    for(let i=0;i<end;i++,at++,pos+=increment){
      if(at>=this.count){if(!this.loop)break;at%=this.count}
      if(region.loop && region.size>1 && pos>=region.from+region.size)pos=region.from+(pos-region.from)%region.size
      const n=Math.floor(pos)
      if(n+1>=wave.length)break
      const f=pos-n
      const env=Math.min(1,i/(rate*attack))*tail
      const sample=((1-f)*wave[n]+f*wave[n+1])*env
      this.left[at]+=sample*l;this.right[at]+=sample*r
      tail*=i<seconds*rate?damp:letGo
    }
  }
  drum(seconds,amp,deep=true){
    const start=Math.round(seconds*rate)
    for(let i=0;i<rate*1.5&&start+i<this.count;i++){
      const t=i/rate,hz=deep?47:96
      const s=amp*Math.min(1,900*t)*(Math.sin(tau*hz*t+3*(1-Math.exp(-30*t)))*Math.exp(-5*t)+.2*Math.sin(2.32*tau*hz*t)*Math.exp(-15*t))
      this.left[start+i]+=s;this.right[start+i]+=s*.92
    }
  }
  save(name){
    const raw=Buffer.alloc(this.count*4)
    const dl=this.left.slice(),dr=this.right.slice()
    for(const [delay,gain] of [[.031,.12],[.051,.09],[.109,.07],[.184,.06],[.26,.035]]){
      const shift=Math.round(delay*rate)
      for(let i=this.loop?0:shift;i<this.count;i++){
        const j=(i-shift+this.count)%this.count
        this.left[i]+=dr[j]*gain;this.right[i]+=dl[j]*gain
      }
    }
    // Release the last few milliseconds into the next downbeat at the stored loop seam.
    if(this.loop){
      const length=Math.round(rate*.008)
      for(const channel of [this.left,this.right]){
        const delta=channel[0]-channel[this.count-1]
        for(let i=0;i<length;i++){
          const phase=i/(length-1)
          channel[this.count-length+i]+=delta*phase*phase*(3-2*phase)
        }
      }
    }
    let peak=.00001
    for(let i=0;i<this.count;i++)peak=Math.max(peak,Math.abs(this.left[i]),Math.abs(this.right[i]))
    for(let i=0;i<this.count;i++){
      const env=this.loop?1:Math.min(1,(this.count-i)/(rate*.4))
      for(const [j,v] of [this.left[i],this.right[i]].entries())raw.writeInt16LE(Math.round(30500*Math.tanh(1.45*v/peak)*env),i*4+j*2)
    }
    const args=['-v','error','-y','-f','s16le','-ar',String(rate),'-ac','2','-i','pipe:0','-compression_level','8',path.join(destination,name+'.flac')]
    const result=spawnSync('ffmpeg',args,{input:raw,stdio:['pipe','inherit','inherit']})
    if(result.status!==0)throw new Error('Encoding '+name+' failed')
  }
}

const beat=.75,bar=beat*4
const chords=[
  [38,57,62,65,69],[34,53,58,62,65],[41,53,57,60,67],[36,55,60,64,67],
  [43,55,58,62,69],[34,53,57,62,65],[33,52,57,62,64],[38,53,57,62,65],
  [38,57,62,65,69],[34,53,58,62,69],[41,53,57,60,67],[36,55,60,64,67],
  [43,55,58,62,69],[34,53,58,62,65],[33,52,57,61,67],[38,53,57,62,69]]
// Each triplet is onset in beats, MIDI pitch and sustain in beats.
// The repeated long note answers the two short knocks of the door.
const tune=[
 [[.5,69,.68],[1.5,69,.46],[2.25,74,1.55]],[[0,72,1.4],[1.75,69,.6],[2.7,65,1]],
 [[0,67,1.15],[1.5,69,.56],[2.4,72,1.25]],[[.15,67,2.45]],
 [[0,62,.9],[1.25,65,.65],[2.1,69,1.45]],[[0,70,1.05],[1.3,69,.66],[2.25,65,1.45]],
 [[.1,64,.9],[1.4,67,.65],[2.4,69,1.2]],[[0,62,2.4],[3.25,65,.55]],
 [[0,74,.8],[1.2,74,.68],[2.05,77,1.55]],[[0,76,1.48],[1.8,74,.65],[2.8,69,1]],
 [[0,72,.9],[1.14,74,.65],[2.05,79,1.6]],[[0,76,1.4],[2.15,72,1.35]],
 [[0,74,1.05],[1.25,77,.6],[2.25,81,1.5]],[[0,79,1.4],[1.8,77,.6],[2.7,74,1]],
 [[0,76,.7],[1.2,73,.7],[2.15,69,1.1]],[[0,74,1.85],[2.8,69,.78]]]
const climb=new Mix(48,true)
for(let b=0;b<16;b++){
 const t=b*bar,c=chords[b],bloom=b>=8
 climb.hit(0,c[0]+12,1.15,t,.24,-.18)
 for(const [i,on] of [.58,1.46,2.55,3.32].entries())climb.hit(0,c[i+1],.7,t+beat*on,.36+(i===2?.05:0),-.12+i*.06)
 for(const [on,p,hold] of tune[b]){
   climb.hit(0,p,hold*beat,t+on*beat,bloom?.84:.76,.08,.014)
   if(bloom)climb.hit(0,p-12,.65*beat,t+on*beat+.014,.16,-.12)
 }
 if(b%2===1){
   climb.hit(107,c[3]+12,.75,t+2.85*beat,.22,.34)
   climb.hit(107,c[2]+12,.8,t+3.55*beat,.22,.30)
 }
 if(bloom){
   climb.hit(48,c[0]+12,2.5,t,.20,-.32,.22,.40)
   climb.hit(48,c[3],2.6,t+.1,.10,.32,.38,.45)
   if(b%2===1)climb.hit(73,c[4]+7,1.3,t+beat*.45,.18,.24,.12,.17)
 }
}
climb.save('climb-piano')

const coda=new Mix(12.5,false)
for(const [at,bass,triad] of [[.10,38,[57,62,65]],[2.37,34,[58,62,65]],[4.45,36,[55,60,67]],[6.47,33,[57,61,69]],[8.3,38,[57,62,66,74]]]){
 coda.hit(0,bass,1.45,at,.49,-.1,.003,.44)
 for(const [i,p] of triad.entries()){
   coda.hit(0,p,1.70,at+.038*i,.74,.07*i,.003,.45)
   coda.hit(48,p,at>8?2.25:1.85,at+.028*i,.33-.035*i,.25-.15*i,.22,.55)
 }
 coda.hit(42,bass+12,1.8,at,.36,-.25,.10,.45)
 coda.drum(at,.26)
}
for(const [i,p] of [62,69,74,77,76,74,72,69,74,78,81,86].entries()){
 const t=[.25,.90,1.55,2.5,3.6,4.12,4.7,5.4,6.2,7.24,7.84,8.36][i]
 coda.hit(0,p,i===11?2.2:.8,t,.98,.05,.002,.5)
 coda.hit(107,p-12,.7,t+.055,.34,.35,.003,.4)
 if(i>4)coda.hit(73,p,.77,t+.035,.23,.24,.085,.25)
}
for(const [i,t] of [5.94,6.25,6.56,7.10,7.34,7.56,7.79,8.06,8.29].entries())coda.drum(t,.06+i*.014,i%3===0)
coda.save('reunion-coda')
