import {soundControls,flipMusic,flipEffects} from './soundscape'
import {chapter} from './fieldbook'

export const guest=new URLSearchParams(location.search).get('seat')==='guest'
export function changeSeat(nextGuest:boolean){
  const destination=new URL(location.href)
  if(nextGuest)destination.searchParams.set('seat','guest')
  else destination.searchParams.delete('seat')
  location.replace(destination.href)
}
type Page='settings'|'guide'|'pause'|'shelf'|'confirm'
export function openDesk(first:'settings'|'guide'|'pause',resume:()=>void,exit:()=>void,library:()=>void){
  const dialog=document.createElement('dialog')
  dialog.className='fieldbook'
  dialog.setAttribute('aria-label','玩法手记与暂停')
  document.body.append(dialog)
  let page:Page=first,topic='walk'
  let pending:'exit'|'guest'|'owner'='exit'
  const button=(key:string,label:string)=>'<button type="button" data-desk="'+key+'">'+label+'</button>'
  function paint(){
    let title='',body=''
    if(page==='settings'){
      title='设定';body='<div class="desk-actions">'+soundControls()+button('guide','玩法手记')+button('album','收藏图志')+'</div>'
    }else if(page==='guide'){
      title='玩法手记'
      const topics=[['walk','怎么玩'],['people','人物'],['knots','五毒'],['world','两界']]
      body='<nav aria-label="手记章节">'+topics.map(([id,name])=>'<button data-topic="'+id+'" aria-pressed="'+(id===topic)+'">'+name+'</button>').join('')+'</nav>'+chapter(topic)
    }else if(page==='confirm'){
      title=pending==='guest'?'换下一位观众？':pending==='owner'?'回到本机手记？':'结束这次攀登？'
      body='<p>'+(pending==='guest'?'下一位从空白物志开始。本机玩家的收藏会保留。':pending==='owner'?'这位观众的临时行程到此结束。':'将回到游戏封面。本程路线结束，已收藏的卡保留。')+'</p>'+button('yes','确定')+button('cancel','再想想')
    }else{
      const shelf=page==='shelf'
      title=shelf?'卦山来信':'山间歇脚'
      body='<p>'+(shelf?'这一程已经收起。回到画里，可以接着刚才那一步走。':'画面停在这里。合上手记，就从原处继续。')+'</p><div class="desk-actions">'+button('close',shelf?'继续这一程':'回到画里')+button('guide','查玩法手记')+(shelf?'':button('shelf','暂退到封面'))+button('exit','结束本程，回到封面')+button('guest','交给下一位观众')+(guest?button('owner','回到本机手记'):'')+'</div><small>'+(guest?'展场访客 · 收藏只留在这次打开的页面。':'本机玩家 · 收藏随此浏览器保留。')+' 刷新页面会重新开局。</small>'
    }
    dialog.innerHTML='<header><h2>'+title+'</h2>'+button('close','合上　×')+'</header>'+body
  }
  dialog.onclick=e=>{
    const b=(e.target as Element).closest<HTMLButtonElement>('button');if(!b)return
    if(b.dataset.topic){topic=b.dataset.topic;paint();dialog.querySelector<HTMLButtonElement>('[data-topic="'+topic+'"]')?.focus();return}
    if(b.id==='music'){flipMusic();return}
    if(b.id==='effects'){flipEffects();return}
    const key=b.dataset.desk
    if(key==='album'){dialog.close();library();return}
    if(key==='close'){dialog.close();return}
    if(key==='yes'){dialog.close();if(pending==='exit')exit();else changeSeat(pending==='guest');return}
    if(key==='guest'||key==='owner'||key==='exit'){pending=key;page='confirm'}
    else if(key==='guide'||key==='shelf')page=key
    else page='pause'
    paint();dialog.querySelector<HTMLButtonElement>('button')?.focus()
  }
  dialog.addEventListener('close',()=>{dialog.remove();resume()},{once:true})
  paint();dialog.showModal()
}
