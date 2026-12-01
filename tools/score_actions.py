"""Original mono foley mixes for climbing, drawing a hint, solving and turning a card."""
from array import array
import io
from math import exp, pi, sin
from pathlib import Path
from random import Random
import subprocess
import sys
import wave

RATE = 32000
# onset, material, fundamental, strength
cues = {
    "step": [(0.0,"stone",138,.75),(.18,"stone",166,.56)],
    "slide": [(0.0,"scrape",510,.72),(.26,"stone",310,.60)],
    "ink": [(0.0,"water",460,.70),(.15,"water",325,.40),(.39,"bell",698,.35)],
    "hint": [(0.0,"paper",120,.52),(.21,"wood",580,.54),(.32,"bell",878,.36)],
    "jade": [(0.0,"bell",883,.61),(.16,"bell",1250,.38)],
    "found": [(0.0,"paper",178,.50),(.14,"bell",523,.47),(.27,"bell",784,.48),(.45,"bell",1046,.34)],
    "incorrect": [(0.0,"wood",210,.55),(.11,"wood",165,.34)],
    "solve": [(0.0,"stone",146,.42),(.08,"bell",587,.58),(.26,"bell",880,.46),(.48,"bell",1174,.29)],
    "turn": [(0.0,"paper",160,.67),(.17,"paper",240,.30),(.35,"wood",498,.19)],
}
for index,(cue,events) in enumerate(cues.items()):
    rng=Random(31127+index)
    out=[0.0]*int((events[-1][0]+1.16)*RATE)
    for at,material,hz,amp in events:
        start=round(at*RATE)
        low=0.0
        for i in range(len(out)-start):
            t=i/RATE
            white=rng.uniform(-1,1)
            low+=(white-low)*(.06 if material=="stone" else .18)
            angle=2*pi*hz*t
            if material=="bell":
                v=(.54*sin(angle)+.23*sin(2.78*angle)+.18*sin(4.17*angle))*exp(-5*t)
            elif material=="paper":
                v=low*2.5*(1-exp(-28*t))*exp(-11*t)*(1+.38*sin(angle/8))
            elif material=="water":
                v=.72*sin(angle+3*(1-exp(-23*t)))*exp(-14*t)+low*.45*exp(-25*t)
            elif material=="scrape":
                v=low*2*(1-exp(-35*t))*exp(-7*t)*(.7+.3*sin(angle/12))
            else:
                v=(.64*sin(angle)+.21*sin(1.59*angle))*exp(-26*t)+low*1.4*exp(-30*t)
            out[start+i]+=amp*v*min(1,i/28)
    data=array("h",(int(27800*max(-1,min(1,v))*min(1,(len(out)-i)/400)) for i,v in enumerate(out)))
    buf=io.BytesIO()
    with wave.open(buf,"wb") as w:
        w.setparams((1,2,RATE,0,"NONE","PCM"))
        w.writeframes(data.tobytes())
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i","pipe:0",str(Path(sys.argv[1])/f"cue-{cue}.flac")],input=buf.getvalue(),check=True)
