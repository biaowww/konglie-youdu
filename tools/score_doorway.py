"""Render the original 16-bar doorway theme as a seamless 48s mono PCM wave."""
from array import array
from math import exp, pi, sin, tanh
from pathlib import Path
import sys
import wave

RATE = 32000
BEAT = 0.75
BAR = BEAT * 4
LENGTH = int(RATE * BAR * 16)
mix = array("f", [0]) * LENGTH

def note(bar, beat, pitch, beats, voice, level):
    start = int((bar * BAR + beat * BEAT) * RATE)
    duration = beats * BEAT
    hz = 440 * 2 ** ((pitch - 69) / 12)
    for i in range(int((duration + 0.68) * RATE)):
        t = i / RATE
        angle = 2 * pi * hz * t
        tail = exp(-max(t-duration, 0) * 9)
        if voice == "reed":
            env = (1-exp(-t*9)) * tail
            phase = angle + 0.11*sin(2*pi*4.7*t) * min(t,1)
            sample = sin(phase) + .23*sin(2*phase) + .09*sin(3*phase)
        else:
            env = (1-exp(-t*110))*exp(-t*(1.9 if voice=="silk" else 1.3))*tail
            sample = sin(angle) + .38*exp(-t*3)*sin(2.002*angle) + .2*exp(-t*6)*sin(3.01*angle)
        mix[(start+i)%LENGTH] += level * env * sample

# Two short taps, one long answer. The upper register takes the answering phrase in B.
melody = [
 [(0,62,.7),(1,69,.55),(2,67,1.5)],[(.5,64,1),(2,62,1.5)],
 [(0,57,1),(1.5,62,.6),(2.5,64,.9)],[(0,67,2.1)],
 [(0,62,.65),(1,69,.6),(2,71,1.35)],[(0,69,1.4),(2,67,.75),(3,64,.6)],
 [(.5,62,1),(2,59,1.4)],[(0,57,1.7),(3,62,.65)],
 [(0,74,1.3),(1.75,71,.6),(2.75,69,.9)],[(0,67,1.6),(2.25,69,1.3)],
 [(0,71,.85),(1.25,74,.65),(2.25,76,1.2)],[(0,74,2.5)],
 [(0,69,.65),(1,71,.7),(2,74,1.3)],[(0,71,.75),(1.25,69,.75),(2.5,67,1)],
 [(0,64,1.25),(2,62,1.25)],[(0,57,1.4),(2.5,62,.8)]]
roots = [50,43,47,45,50,43,47,45,50,43,47,50,43,47,45,50]
for bar, phrase in enumerate(melody):
    root=roots[bar]
    note(bar,0,root,2.8,"bass",.16)
    note(bar,1.5,root+7,1.7,"silk",.09)
    note(bar,3,root+12,.85,"silk",.07)
    for beat,pitch,length in phrase:
        note(bar,beat,pitch,length,"silk" if bar<8 else "reed",.25 if bar<8 else .16)
        if bar>=8:
            note(bar,beat,pitch-12,.8,"silk",.1)
dry=mix[:]
for delay,level in [(0.17,.16),(.31,.09),(.53,.05)]:
    offset=int(delay*RATE)
    for i,sample in enumerate(dry):
        mix[(i+offset)%LENGTH]+=sample*level
pcm=array("h",(round(27000*tanh(v)) for v in mix))
with wave.open(str(Path(sys.argv[1])),"wb") as audio:
    audio.setparams((1,2,RATE,LENGTH,"NONE","PCM"))
    audio.writeframes(pcm.tobytes())
