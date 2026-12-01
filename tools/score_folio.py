"""Render the six short, original foley cues for the opening spread."""
from math import exp, sin, pi
from pathlib import Path
from random import Random
from array import array
import subprocess
import sys
import wave
import io

RATE = 32000
# Seconds from reveal, material, pitch in Hz, relative force.
beats = [
    [(0.13,"wood",148,.82),(.45,"wood",142,.71),(.96,"claw",390,.41)],
    [(.10,"crack",1380,.9),(.17,"crack",2100,.37),(.26,"jade",1310,.30)],
    [(.08,"rift",48,.71),(.48,"crack",750,.38),(.74,"claw",340,.31)],
    [(.14,"wind",210,.45),(.46,"jade",930,.41),(.79,"jade",936,.28)],
    [(.16,"wind",330,.34),(.61,"claw",460,.26)],
    [(.14,"wood",162,.64),(.34,"jade",1110,.48)]]
for n,events in enumerate(beats):
    rng = Random(1127+n)
    samples = [0.] * (RATE*2)
    for at,material,hz,amp in events:
        low=0.
        for i in range(int((2-at)*RATE)):
            t=i/RATE
            noise=rng.uniform(-1,1)
            low += .047*(noise-low)
            phase=2*pi*hz*t
            if material in ('wood','claw'):
                v=(.68*sin(phase)+.29*sin(1.59*phase))*exp(-26*t)+.46*noise*exp(-170*t)
            elif material=='jade':
                v=(.47*sin(phase)+.20*sin(2.72*phase)+.11*sin(4.21*phase))*exp(-5.6*t)
            elif material=='crack':
                v=(.82*noise+.18*sin(phase))*exp(-47*t)+.20*low*exp(-8*t)
            elif material=='rift':
                v=(2.6*low+.55*sin(phase+17*t*t))*min(1,9*t)*exp(-2.8*t)
            else:
                v=2.9*low*(1-exp(-8*t))*exp(-3.4*t)
            j=int(at*RATE)+i
            if j<len(samples): samples[j]+=amp*v*min(1,1600*t)
    data=array('h',(int(28800*max(-1,min(1,x))*min(1,(len(samples)-i)/500)) for i,x in enumerate(samples)))
    buf=io.BytesIO()
    with wave.open(buf,'wb') as w:
        w.setparams((1,2,RATE,0,'NONE','PCM'));w.writeframes(data.tobytes())
    subprocess.run(['ffmpeg','-v','error','-y','-i','pipe:0',str(Path(sys.argv[1])/f'folio-{n}.flac')],input=buf.getvalue(),check=True)
