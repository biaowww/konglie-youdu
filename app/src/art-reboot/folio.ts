import {film,cueFilm} from './motion'
import './folio.css'
import './folio-layout.css'
import {effectsOn} from './soundscape'

const shots = [
  { image: 'door-rhythm', title: '门响', text: '门响过两次，屋里便安静了。我停下来，听门另一边还有没有回应。', sound: '笃、笃。', next: '听玉响', alt: '一只手停在门边，黑猫颈上系着完整圆玉。' },
  { image: 'jade-break', title: '裂响', text: '一道白缝穿过门槛，把同一处地方分成两边。看得见，却碰不到。', sound: '', next: '睁开眼', alt: '同一枚玉沿断口分作两半。' },
  { image: 'silent-city', title: '空裂', text: '城里人叫它“空裂”。这一边的街失了颜色，另一边还有灯亮着。', sound: '', next: '走到城外', alt: '黑猫独自望向失了颜色的远山。' },
  { image: 'wandering', title: '回声', text: '山风吹来，胸前的半玉响了两下。像某种暗号，从卦山顶传来。', sound: '“……回来。”', next: '抬头看山', alt: '黑猫迎着风雨穿过城门。' },
  { image: 'yin-awakes', title: '守山', text: '花脸猫守着山脚的猫神像。“空裂把没说出口的心事，留在了这座山上。”', sound: '', next: '摸摸半玉', alt: '守像的花脸猫从山脚的石像旁抬头。' },
  { image: 'half-on-steps', title: '五结', text: '“沿路有五处心结：贪、嗔、痴、慢、疑。先看清它们，再决定怎样回应。”灰石露出一点青。', sound: '', next: '走到山门', alt: '黑猫停在石阶上，胸前只垂着一半玉。' },
]

export const panelCount = shots.length
const numerals = ['一','二','三','四','五','六']

let openingTimer = 0
const foley = new Audio()
foley.id='folio-foley'
foley.preload='none'
foley.volume=.48
document.body.append(foley)
export function stopFolioSound(){foley.pause()}
export function playFolioSound(index:number){
  stopFolioSound()
  if(!effectsOn()||document.hidden)return
  foley.src=import.meta.env.BASE_URL+'assets/art-reboot/folio-'+index+'.flac'
  void foley.play().catch(()=>{})
}
// Cut the original lines at a sentence boundary. The reader sees the same words in order.
const breaks=['我停','看得见','另一边','像某种','“空裂','灰石']
function bubbles(index:number,text:string){
  const split=text.indexOf(breaks[index])
  return [text.slice(0,split),text.slice(split)].map(line=>'<span class="folio-balloon">'+line+'</span>').join('')
}

function panel(index: number, asset: (name: string) => string) {
  const shot = shots[index]
  return `<figure class="ink-panel cut-${index}" data-panel="${index}" data-ratio="${index===2?1:2}" data-shape="${index===2?'square':'wide'}" ${index===0?'data-action="petting"':''} aria-hidden="true">
    <div class="panel-window"><img src="${asset(shot.image)}" alt="${shot.alt}" draggable="false">
      ${index===0?film('door-rhythm','重听门响'):index===2?film('silent-city','再看空裂'):index===3?film('gate-wind','再听山风'):''}
      ${index===0?'<img class="petting-cut" src="'+asset('jade-whole')+'" alt="一只手抚过黑猫的背，猫颈下仍是一整块刻有枝纹的圆玉">':''}
      ${index===1||index===5?'<b class="sound-ink" aria-hidden="true">'+(index===1?'喀':'叩')+'</b>':''}
      <span class="ink-fx" aria-hidden="true"></span>
      ${shot.sound ? `<span class="voice-slip">${shot.sound}</span>` : ''}

      <span class="folio-index" aria-hidden="true">${numerals[index]}</span>
    </div>
      <div class="folio-lettering"><span class="folio-speaker">${index===0?'门边 · 观察者':index===4?'守像猫 · 山脚':''}</span>${bubbles(index,shot.text)}</div>
  </figure>`
}

export function comicSpread(asset: (name: string) => string) {
  const leaf = (start: number) => `<section class="folio-leaf leaf-${start}" aria-label="${start ? '右页' : '左页'}">
    <div class="folio-head"><span>${start ? '位面城　至　卦山' : '空裂 · 游渡'}</span><b>${start ? '归途' : '归山'}</b><span>${start ? '下' : '序'}</span></div>
    <div class="folio-cells">${[start,start+1,start+2].map(i => panel(i, asset)).join('')}</div>
  </section>`
  return `<section class="comic-folio" aria-label="逐格漫画《归山》">
    <div class="folio-pages">${leaf(0)}${leaf(3)}</div>
    <nav class="folio-nav" aria-label="漫画阅读">
      <button type="button" data-do="previous" aria-label="回看上一格">← 回看</button>
      <span class="folio-progress" aria-live="polite"></span>
      <button type="button" class="primary" data-do="next"><span class="next-label"></span><span aria-hidden="true">→</span></button>
    </nav>
  </section>`
}

export function showPanel(index: number, furthest: number, move = true) {
  const current = shots[index]
  document.querySelectorAll<HTMLElement>('[data-panel]').forEach((el, i) => {
    el.classList.toggle('opened', i <= furthest)
    el.classList.toggle('reading', i === index)
    el.setAttribute('aria-hidden', String(i > furthest))
  })
  document.querySelector<HTMLButtonElement>('[data-do="previous"]')!.disabled = index === 0
  document.querySelector('.folio-progress')!.textContent = `${current.title} · ${index + 1} / ${shots.length}`
  document.querySelector('.next-label')!.textContent = current.next
  const pages = document.querySelector<HTMLElement>('.folio-pages')!
  const left = index >= 3 ? pages.scrollWidth - pages.clientWidth : 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const firstPanel = pages.querySelector<HTMLElement>('[data-panel="0"]')!
  window.clearTimeout(openingTimer)
  if (index === 0) {
    firstPanel.dataset.action = 'petting'
    pages.querySelectorAll('[data-panel]').forEach((panel) => cueFilm(panel, false))
    if (reduced) {
      firstPanel.dataset.action = 'door'
      cueFilm(firstPanel, true)
    } else {
      openingTimer = window.setTimeout(() => {
        firstPanel.dataset.action = 'door'
        cueFilm(firstPanel, true)
      }, 1700)
    }
  } else {
    firstPanel.dataset.action = 'door'
    pages.querySelectorAll('[data-panel]').forEach((panel,i)=>cueFilm(panel,i===index))
  }
  pages.scrollTo({ left, behavior: move && !reduced ? 'smooth' : 'instant' })

}
