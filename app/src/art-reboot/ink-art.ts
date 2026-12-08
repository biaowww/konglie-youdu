export type StoryMarkId='idol'|'council'|'chi'|'tan'|'affidavit'|'fen'|'yi'|'tide'|'sprig'
let roughId=0
const rough=(id:string,scale:number)=>'<defs><filter id="'+id+'" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035 .12" numOctaves="2" seed="11" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="'+scale+'"/></filter></defs>'

const lamp=(x:number,y:number,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})" class="ink-lamp"><path d="M-28 0Q0-4 28 0M-23 10Q0 7 23 10M-17 20Q0 17 17 20"/><g class="ink-dots"><circle cx="-11" cy="31" r="2.4"/><circle cy="33" r="2.8"/><circle cx="12" cy="30" r="2"/></g></g>`
const stone=(x:number,y:number,scale=1)=>`<path class="ink-stone" transform="translate(${x} ${y}) scale(${scale})" d="M-66 9Q-56-18-19-20Q25-29 58-7Q74 10 47 22Q4 31-42 24Q-70 22-66 9Z"/>`
const bell=(x:number,y:number,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-40 5Q-17-31 21-17Q47-7 38 12Q22 33-16 23Q-39 18-40 5ZM-20 25Q-7 39 9 27M30-12L46-26"/><circle class="ink-fill" cx="48" cy="-28" r="4"/></g>`
const latch=(open=false)=>`<g class="ink-latch" transform="${open?'rotate(-17 320 176)':''}"><path d="M219 84L211 278M426 75L433 275M213 170Q321 164 433 170M241 153L244 192M405 150L409 191"/><path class="ink-wash-line" d="M210 176Q316 173 431 177"/></g>`
const catSeal=(x:number,y:number,tone:'ink'|'red'='ink',scale=1)=>`<g class="ink-cat-seal ${tone}" transform="translate(${x} ${y}) scale(${scale})"><path d="M-35 35Q-48 2-28-27L-25-52L-7-36Q10-42 24-31L39-49L42-18Q55 12 34 38Q2 52-35 35Z"/><path class="ink-fine" d="M-9-7L-4-6M17-8L22-9M-31 39Q-58 44-63 24"/></g>`

export function storyMark(id:StoryMarkId,label:string,className=''){
  const pictures:Record<StoryMarkId,string>={
    idol:`<path class="ink-wash" d="M42 138Q99 109 156 137Q109 157 42 138Z"/>${catSeal(154,91,'ink',.9)}<path class="ink-rain" d="M57 31L50 48M73 51L65 72M48 84L43 99M92 22L87 35"/>`,
    council:`<path class="ink-wash" d="M54 125Q156 88 267 125Q183 151 54 125Z"/>${[[76,94],[118,68],[164,79],[208,59],[247,96]].map(([x,y],i)=>catSeal(x,y,i===3?'red':'ink',.34)).join('')}<path class="ink-fine" d="M126 122Q163 109 201 122"/>`,
    chi:`${lamp(164,61,1.35)}<path class="ink-fine" d="M71 135Q157 124 249 135M100 146Q161 139 223 146"/>`,
    tan:`${bell(155,80,1.15)}<path class="ink-fine" d="M73 128Q156 139 247 125"/><circle class="ink-red-dot" cx="229" cy="55" r="5"/>`,
    affidavit:`<g transform="translate(-5 -48) scale(.52)">${latch(false)}${catSeal(457,313,'red',1.15)}</g>`,
    fen:`<g transform="translate(-5 -48) scale(.52)">${latch(true)}${catSeal(492,313,'red',1.15)}</g><path class="ink-fine" d="M211 131Q240 125 264 132"/>`,
    yi:`<path class="ink-water" d="M39 132Q121 115 280 130M68 145Q164 133 248 142"/>${stone(88,107,.42)}${stone(163,91,.42)}${stone(239,75,.42)}<path class="ink-foot" d="M87 86Q79 75 87 66Q97 74 96 85M159 68Q151 57 159 48Q169 56 168 67M237 51Q228 41 237 30Q247 39 246 50"/>`,
    tide:`<path class="ink-water" d="M37 126Q94 114 143 127T277 124M55 141Q128 132 263 142"/><path d="M71 87Q124 39 176 92Q212 119 253 79M157 82Q171 67 184 84Q172 102 157 82Z"/>${stone(241,104,.35)}<circle class="ink-fill" cx="67" cy="91" r="4"/>`,
    sprig:`<path d="M63 135Q137 89 249 40M132 99Q112 62 89 57M170 78Q196 94 219 90M201 62Q192 37 172 28"/><path class="ink-leaf" d="M87 57Q107 45 119 72Q96 76 87 57ZM218 90Q231 65 245 74Q243 93 218 90ZM171 28Q187 12 199 24Q192 43 171 28Z"/><circle class="ink-red-dot" cx="245" cy="42" r="4"/>`
  }
  const filter='story-rough-'+(++roughId)
  return `<svg class="story-mark ${className}" data-mark="${id}" viewBox="0 0 320 170" role="img" aria-label="${label}">${rough(filter,.75)}<g class="story-mark-lines" filter="url(#${filter})">${pictures[id]}</g></svg>`
}

export function inkScene(kind:string,cleared=false,className=''){
  const scenes:Record<string,string>={
    chi:`<path class="ink-wash" d="M74 286Q309 244 565 285Q335 324 74 286Z"/><path d="M254 231L267 110L290 77L318 105L346 75L371 111L384 231M239 237Q321 224 401 237M219 264Q318 248 421 264M186 294Q318 276 454 294"/><path class="ink-fine" d="M284 139L300 137M340 137L356 139M309 172Q320 178 331 171"/>${lamp(130,111,.85)}${lamp(496,96,.72)}${lamp(466,214,.58)}${cleared?'<path class="ink-repaired" d="M191 294Q318 277 451 294"/>':''}`,
    yi:`<path class="ink-water" d="M26 282Q143 262 249 281T614 271M52 310Q194 291 335 306T590 300M360 93Q468 68 589 90"/>${stone(166,231,.82)}${stone(333,213,.82)}${stone(493,187,.82)}<path class="ink-bank" d="M519 111Q557 67 620 47M532 120Q580 92 627 86"/>${cleared?'<path class="ink-repaired" d="M103 287Q175 252 214 242Q291 232 339 218Q432 208 507 184"/>':''}`,
    man:`<path class="ink-water" d="M39 281Q159 260 285 280T604 275M72 309Q211 288 349 306T575 298"/><path d="M110 191Q95 117 151 70Q183 47 216 34M150 72Q116 50 92 59M177 53Q194 80 219 82"/><path class="ink-fine" d="M71 235Q52 214 74 196Q104 185 122 208Q126 233 101 237Z"/><circle class="ink-fill" cx="91" cy="218" r="5"/><path d="M148 141Q238 157 294 213Q351 249 421 224"/><path class="ink-knot" d="M284 205Q299 187 313 208Q296 229 284 205Z"/>${stone(513,234,.95)}<path class="ink-red-line" d="M479 223Q509 182 550 214"/>${cleared?'<path class="ink-repaired" d="M148 141Q238 157 294 213Q351 249 421 224Q470 210 510 201"/>':''}`,
    tan:`<path class="ink-wash" d="M84 263Q315 231 560 263Q334 295 84 263Z"/><path class="ink-fine" d="M90 268Q314 252 550 268"/><g transform="translate(256 217) rotate(-4)"><path d="M-53 22L-44-35L45-29L53 26Z"/><path class="ink-fine" d="M-43-34L2 4L44-28M-27 10L23 8"/></g>${bell(390,193,.85)}${lamp(518,183,.7)}${cleared?'<circle class="ink-repaired-fill" cx="390" cy="193" r="65"/>':''}`,
    chen:`<path class="ink-wash" d="M53 287Q292 253 582 282Q325 320 53 287Z"/><path d="M45 62L253 139L438 76M62 80L247 153"/><path class="ink-fine" d="M93 70L110 91M131 85L149 106M176 103L193 121"/><path d="M339 96L512 139L576 212L379 177Z"/><path class="ink-red-line" d="M458 117Q431 161 457 196Q477 215 498 193"/><path class="ink-fine" d="M371 184L385 217M410 195L424 230M498 199L511 224"/><g class="ink-mouse" transform="translate(${cleared?550:418} 276)"><circle class="ink-fill" r="5"/><circle class="ink-fill" cx="-7" cy="-5" r="2.5"/><path class="ink-fine" d="M5 2Q20 4 24-5"/></g><path class="ink-fine" d="M526 279Q554 261 582 278"/>${cleared?'<path class="ink-repaired" d="M62 80L247 153L339 96"/>':''}`,
    memory:`<path class="ink-wash" d="M108 277Q319 239 531 277Q328 312 108 277Z"/>${[[205,205],[271,172],[347,184],[420,150]].map(([x,y],i)=>catSeal(x,y,i===3?'red':'ink',.58)).join('')}<path class="ink-fine" d="M244 263Q327 241 411 261"/>`,
    eaves:`${lamp(209,115,1.15)}${lamp(430,147,.9)}<path class="ink-fine" d="M99 280Q317 249 543 280M316 58L317 248"/>`,
    gate:`${latch(cleared)}${catSeal(462,259,'red',.85)}<path class="ink-wash" d="M99 303Q325 267 545 300Q335 329 99 303Z"/>`,
    boss:`${latch(cleared)}${catSeal(462,259,'red',.85)}`,
    top:`<path d="M66 267Q198 187 286 228M575 267Q449 187 355 228M285 228Q320 207 355 228"/><circle class="ink-jade" cx="320" cy="195" r="31"/><path class="ink-fine" d="M320 164L320 226"/>`,
    start:`<path d="M202 295L211 83L425 83L435 295M212 171Q321 164 425 171"/><path class="ink-wash" d="M103 309Q319 270 539 309Q317 333 103 309Z"/>`
  }
  const filter='scene-rough-'+(++roughId)
  return `<svg class="ink-composition ${className}" data-ink-scene="${kind}" viewBox="0 0 640 360" role="img" aria-label="${kind}的墨笔物件构图">${rough(filter,1.25)}<g class="ink-lines" filter="url(#${filter})">${scenes[kind]??scenes.eaves}</g></svg>`
}
