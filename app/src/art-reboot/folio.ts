import {film,cueFilm} from './motion'
import './folio.css'
import './folio-layout.css'
import {effectsOn} from './soundscape'

const shots = [
  { image: 'door-rhythm', title: '掌心', text: '我叫游，是渡养的猫。出门前他敲两下门，我用爪回一下。后来他总赶时间。我一听见他穿鞋，耳朵就往后贴。', sound: '笃、笃。', next: '听玉响', alt: '渡的手停在门边，游颈上系着完整圆玉。' },
  { image: 'jade-break', title: '裂响', text: '那夜一道白缝穿过门槛。渡来抱我，手从我身上穿了过去。我的圆玉裂成两半，他手里留了一半。', sound: '', next: '睁开眼', alt: '同一枚玉沿断口分作两半。' },
  { image: 'silent-city', title: '流浪', text: '城里人叫它“空裂”。我这一边的街全灰了。隔着同一扇门，我看得见渡的灯，渡听不见我挠门。', sound: '', next: '走到城外', alt: '游独自望向失了颜色的远山。' },
  { image: 'wandering', title: '认路', text: '我在城里找了很久。直到山风吹来，胸前的半玉响了两下。是渡敲门的暗号，从卦山顶传来的。', sound: '“……游。”', next: '抬头看山', alt: '从背后看，游迎着风雨穿过城门。' },
  { image: 'yin-awakes', title: '守山', text: '“我叫隐，守这座猫神像。”花脸猫碰了碰我的耳朵。“渡都不在，你听见关门还会缩。空裂把人留给猫的心事，也留在了这座山上。”', sound: '', next: '摸摸半玉', alt: '花脸的隐从山脚的石像旁抬头。' },
  { image: 'half-on-steps', title: '归山', text: '隐把我的半玉按在神像上。灰石露出一点青。“这样能看见山的另一面。沿路解开五处心结，声音就能传过去。到山顶，你再敲给渡听。”', sound: '', next: '走到山门', alt: '游停在石阶上，胸前只垂着一半玉。' },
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
const breaks=['后来','我的圆玉','隔着','是渡','“渡都不在','沿路']
function bubbles(index:number,text:string){
  const split=text.indexOf(breaks[index])
  return [text.slice(0,split),text.slice(split)].map(line=>'<span class="folio-balloon">'+line+'</span>').join('')
}

function panel(index: number, asset: (name: string) => string) {
  const shot = shots[index]
  return `<figure class="ink-panel cut-${index}" data-panel="${index}" data-ratio="${index===2?1:2}" data-shape="${index===2?'square':'wide'}" ${index===0?'data-action="petting"':''} aria-hidden="true">
    <div class="panel-window"><img src="${asset(shot.image)}" alt="${shot.alt}" draggable="false">
      ${index===0?film('door-rhythm','重听门响'):index===2?film('silent-city','再看空裂'):index===3?film('gate-wind','再听山风'):''}
      ${index===0?'<img class="petting-cut" src="'+asset('jade-whole')+'" alt="渡出门前抚过游的背，猫颈下仍是一整块刻有枝纹的圆玉">':''}
      ${index===1||index===5?'<b class="sound-ink" aria-hidden="true">'+(index===1?'喀':'叩')+'</b>':''}
      <span class="ink-fx" aria-hidden="true"></span>
      ${shot.sound ? `<span class="voice-slip">${shot.sound}</span>` : ''}

      <span class="folio-index" aria-hidden="true">${numerals[index]}</span>
    </div>
      <div class="folio-lettering"><span class="folio-speaker">${index===0?'游 · 渡的猫':index===4?'隐 · 守山的猫':''}</span>${bubbles(index,shot.text)}</div>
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
