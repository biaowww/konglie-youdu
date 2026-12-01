import type {Trial} from './trail'
import './guidance.css'

const lessons: Record<Trial, [string,string]> = {
  chi: ['.glyph.lit', '看我把灯推过来。点亮处的“痴”试试；下一处，你可以自己拖灯。'],
  yi: ['[data-cell="0"]', '我的爪从这一格往旁边划，整排石纹都能动。也可以先点石头，再按箭头。'],
  tan: ['[data-drop]', '点一下袋里的东西就能放下。看看袋口还剩几格，再决定接什么。'],
  chen: ['[data-inspect]', '先跟我的爪印去看证物，再把它拿给说话的人看。点一下，看看能发现什么。'],
  man: ['.view-height input', '站高了看不见脚下。把这根标尺拖向“低”，我们一起看看小鼠能看见什么。']
}

export function teachFirstTrial(game:HTMLElement,kind:Trial){
  const [selector,line]=lessons[kind]
  const host=game.querySelector<HTMLElement>('#mini .puzzle-head, .guide-text')
  const target=game.querySelector<HTMLElement>(selector)
  if(!host||!target)return
  const aside=document.createElement('aside')
  aside.className='first-gesture'
  const portrait=document.createElement('img')
  portrait.src=import.meta.env.BASE_URL+'assets/art-reboot/yin-icon.webp'
  portrait.alt='守山的花脸猫隐'
  const text=document.createElement('span')
  text.textContent='隐轻轻伸爪。'+line
  aside.append(portrait,text)
  host.append(aside)
  target.classList.add('yin-gesture')
  const field=game.querySelector<HTMLElement>('#mini, #field')
  const dismiss=()=>{
    aside.remove()
    target.classList.remove('yin-gesture')
  }
  // Keep the touched control in place until the browser has delivered its click.
  field?.addEventListener('click',dismiss,{once:true})
}

export function clearSign(host:HTMLElement){
  host.querySelectorAll('.signed-target').forEach(node=>node.classList.remove('signed-target'))
}

export function signTarget(host:HTMLElement,selector:string){
  clearSign(host)
  host.querySelector(selector)?.classList.add('signed-target')
}

export function fenInset(host:HTMLElement,scene:'market'|'bridge',alt:string){
  const existing=host.querySelector<HTMLElement>('.fen-witness')
  if(existing)return
  const image=document.createElement('img')
  image.className='fen-witness'
  image.src=import.meta.env.BASE_URL+'assets/art-reboot/fen-'+scene+'-cut.webp'
  image.alt=alt
  const figure=host.closest('.trial-paper')?.querySelector('.place-before')
  figure?.querySelector('figcaption')?.remove()
  figure?.append(image)
  // Mobile retains the close-up alongside the decision it motivates.
  const note=host.querySelector('.puzzle-note')
  const mobile=image.cloneNode() as HTMLImageElement
  mobile.classList.add('fen-field-cut')
  note?.before(mobile)
}
