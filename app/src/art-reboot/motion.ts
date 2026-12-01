export function film(name:string,label:string){
  return '<video class="gate-film" muted playsinline preload="none" aria-hidden="true" data-file="'+import.meta.env.BASE_URL+'assets/art-reboot/'+name+'.mp4"></video><button type="button" class="replay-wind" hidden>'+label+' ↻</button>'
}
export function cueFilm(container:Element,active:boolean){
  const video=container.querySelector<HTMLVideoElement>('video'),button=container.querySelector<HTMLButtonElement>('.replay-wind')
  if(!video||!button)return
  const play=()=>{
    if(!video.hasAttribute('src'))video.src=video.dataset.file!
    video.currentTime=0
    void video.play().then(()=>{if(video.dataset.current==='yes')video.classList.add('playing')}).catch(()=>video.classList.remove('playing'))
  }
  button.hidden=!active
  if(active){
    button.onclick=play
    if(video.dataset.current!=='yes'){
      video.dataset.current='yes'
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play()
    }
  }else{
    video.pause();video.classList.remove('playing');delete video.dataset.current
  }
}
