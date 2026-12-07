import './origins.css'

type Art=(name:string)=>string
export function originChoices(art:Art){
  const choices=[
    {id:'flame',image:'relic-chi',name:'探灯',gain:'需要时，指到一个观察处。'},
    {id:'bell',image:'relic-tan',name:'旧鱼铃',gain:'随身收藏，不解题。'},
    {id:'cord',image:'relic-tide',name:'行前短笺',gain:'看清接下来要去哪里。'}
  ]
  return '<section class="origin-page"><div class="origin-intro"><small>山脚 · 随身带一件</small><h1>路上用什么？</h1><p>有的帮你观察，有的只作纪念。</p></div><div class="origin-choices">'+choices.map(choice=>'<button class="origin-choice" data-do="path-'+choice.id+'"><img src="'+art(choice.image)+'" alt=""><strong>'+choice.name+'</strong><span>'+choice.gain+'</span></button>').join('')+'</div></section>'
}
