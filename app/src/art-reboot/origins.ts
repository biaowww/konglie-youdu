import './origins.css'

type Art=(name:string)=>string
export function originChoices(art:Art){
  const choices=[
    {id:'flame',image:'relic-chi',name:'稳焰灯',gain:'痴少两盏假灯。',cost:'嗔先罩灯，才能听清小鼠。'},
    {id:'bell',image:'relic-tan',name:'旧鱼铃',gain:'嗔可以把小鼠引出。',cost:'痴会多两道仿声。'},
    {id:'cord',image:'relic-tide',name:'麻绳短笺',gain:'慢先完成一段绳结。',cost:'贪只能带走一件。'}
  ]
  return '<section class="origin-page"><div class="origin-intro"><small>山脚 · 观察者的选择</small><h1>带一件，也要放下一件。</h1><p>选择一件信物，也接受它带来的限制。观察现场，不替任何角色抢答。</p></div><div class="origin-choices">'+choices.map(choice=>'<button class="origin-choice" data-do="path-'+choice.id+'"><img src="'+art(choice.image)+'" alt=""><strong>'+choice.name+'</strong><span>'+choice.gain+'</span><em>'+choice.cost+'</em></button>').join('')+'</div></section>'
}
