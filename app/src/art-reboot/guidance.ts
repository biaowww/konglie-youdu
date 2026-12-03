import type {Trial} from './trail'
import './guidance.css'

const lessons: Record<Trial, [string,string]> = {
  chi: ['.glyph.lit', '看我把灯推过来。点亮处的“痴”试试；下一处，你可以自己拖灯。'],
  yi: ['[data-inspect="sole"]', '先看水痕和鞋印的方向，再看哪块石头能承力。别只看“有脚印”。'],
  tan: ['[data-object]', '先点一件旧物听懂它，再点一次决定带不带。袋口装不下全部，想想你更需要哪种联系。'],
  chen: ['.chen-observe', '先看断梁、撑瓦爪和小鼠的位置。别急着动瓦，看清谁承着力。'],
  man: ['[data-track]', '先点“看……”认清谁够得着，再点对应动作。别按碑上的名次抢。']
}

export function teachFirstTrial(game:HTMLElement,kind:Trial){
  const [selector,line]=lessons[kind]
  const host=game.querySelector<HTMLElement>('#mini .puzzle-head, .guide-text')
  const target=game.querySelector<HTMLElement>(selector)
  if(!host||!target)return
  const aside=document.createElement('aside')
  aside.className='first-gesture'
  const portrait=document.createElement('img')
  portrait.src=import.meta.env.BASE_URL+'assets/art-reboot/yin-cut.png'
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
