import type {Trial} from './trail'

export const labMode=new URLSearchParams(location.search).get('lab')==='1'
const logic:Record<Trial,{observe:string,reason:string,pass:string}>={
  chi:{observe:'字形，而不是灯的明暗或位置。',reason:'“痴”与形近字混在一起；探灯只负责看清，不负责报答案。',pass:'照亮并收下三个“痴”。'},
  chen:{observe:'断梁是否稳定、小鼠是否离开落瓦区。',reason:'松爪是两个前置条件都满足后的动作，不是第一个动作。',pass:'先稳梁、再引鼠，最后让红猫松爪；普通难度可调整前两步顺序。'},
  man:{observe:'窄洞／水洞、绳结／柳梢、石板之间的可达关系。',reason:'每一步让下一步够得着，不比较角色名次。',pass:'按当前水位完成三步协作；错误顺序不扣进度。'},
  yi:{observe:'连续湿痕与鞋尖朝向；险径另看裂隙。',reason:'两块干扰石各有一部分相似信息，只有一块同时满足关键证据。',pass:'先查看证据，再踏上湿痕连续且鞋尖朝上的桥石。'},
  tan:{observe:'三件旧物各自的来历。',reason:'这是无标准答案的收藏选择，不是价值排序或后续关卡加成。',pass:'听懂至少一件后选中它，再确认带走。'}
}
export function labLogic(kind:Trial,answer=''){
  if(!labMode)return ''
  const item=logic[kind]
  return '<details class="lab-logic" open><summary>测试说明 · '+({chi:'痴',chen:'嗔',man:'慢',yi:'疑',tan:'贪'}[kind])+'</summary><dl><dt>观察</dt><dd>'+item.observe+'</dd><dt>推理</dt><dd>'+item.reason+'</dd><dt>通过</dt><dd>'+item.pass+'</dd>'+(answer?'<dt>本局答案</dt><dd>'+answer+'</dd>':'')+'</dl></details>'
}
