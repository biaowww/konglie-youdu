# 验收记录

## 1223 · 成套概念美术与四种机制原型

- 角色页与主要场景已逐张查看并整理为两张场景评审图。山顶误用红猫的 A1 标为弃图，A2 改为蓝紫渡；痴与守闩由 AutoDL 补齐。候选的不确定项全部保留给主创，不以生成成功代替风格验收。
- Kaboom 接物使用红猫投掷、黑猫接取、三条命，无背包。记忆配对支持三对／六对，新增玉衡称物与有合法解的一笔过隙。四个原型分别记录本地最佳用时。
- 原型 13 项检查通过，覆盖漏接扣命、十二团完整接取、六对记忆、唯一平衡解、合法路径和最佳时间写入，`problems: []`，报告为 `1223-casual-report.json`。实图为 `1223-catch-prototype.jpg`、`1223-match-prototype.jpg`、`1223-balance-prototype.jpg`、`1223-path-prototype.jpg`。
- 本地完整五路线通过：wind 263、wick 262、slip 267、borrow 264、late 254，`problems: []`，报告为 `1223-local-full-report.json`。`npm run build`、`npm run lint`、验收脚本语法检查与 `git diff --check` 通过。
- 公开四种机制 13 项检查通过，`problems: []`，报告为 `1223-public-casual-report.json`。公开完整五路线通过：wind 263、wick 262、slip 267、borrow 264、late 254，报告为 `1223-public-full-report.json`。线上 JS/CSS 与本地构建哈希一致，工作流 `51131305197` 成功。公开验收与发布信息另记 `PUBLISHING.md`。角色、场景和机制是否进入正式关卡仍由主创决定。

## 1222 · 追踪式红猫、双猫评审与独立机制原型

- 红猫从较近一侧追随当前探照灯，接近和短暂停留后自动离开；探照灯移动时目标会更新。桌面 21 项、触屏 19 项通过，`problems: []`。
- GPT 双猫新构图进入主创评审；AutoDL 拼版与写实线稿变体均不采用，弃图、提示词与实测记录均保留。详见 `ART_REVIEW_1222.md`。
- 新增同源虚影记忆配对、听声辨灯，与接物、滑动组成四个独立原型；合计 16 项实际浏览器检查通过，`problems: []`。实图为 `1222-match-prototype.jpg`、`1222-echo-prototype.jpg`。
- 本地完整五路线通过：wind 263、wick 262、slip 267、borrow 264、late 254，`problems: []`，报告为 `1222-local-full-report.json`。1000 个种子未改变，仍为 23 节点、6 条完整路线。
- 公开痴关桌面与触屏各 21／19 项通过，四个原型合计 16 项通过，`problems: []`，报告为 `1222-public-chi-report.json`、`1222-public-chi-report-touch.json`、`1222-public-casual-report.json`。公开完整五路线以相同数量通过，报告为 `1222-public-full-report.json`。线上 JS/CSS 与本地构建哈希一致，工作流 `50876286473` 成功。
- `npm run build`、`npm run lint`、验收脚本语法检查与 `git diff --check` 通过。公开验收与发布信息另记 `PUBLISHING.md`。美术与机制是否进入正式关卡仍由主创决定。

## 1211 · 痴关原画衍生与卷轴后段分支

- 追赶只使用整张原画衍生的 `chi-chase-derived.mp4`，实际解码播放；旧拟人步行和独立红猫贴图均未出现在场景中。红猫使用忿四足原稿衍生的连续动作，经过时探灯短暂受扰。
- 原始灯影透明前景位于痴字前方，不再只是文字浮在贴图上。收齐后难度按钮锁定，重复点击仍保留“回到佛龛”和 3／3 完成态。桌面与 375px 触屏各 19 项通过，`problems: []`。
- 遮挡资源从约 3.3MB PNG 压为约 0.96MB WebP；追赶视频约 0.53MB，红猫动作约 0.65MB。
- 地图含山脚共 23 节点，后段增加两个“未知／歇脚”分支；桌面与触屏卷轴有木轴、纸边厚度，后段节点间距已复查。`node tools/route-research.mjs` 为 1000／1000 个种子通过，完整路径仍为 6 条。
- 本地完整五路线通过：wind 263、wick 262、slip 267、borrow 264、late 254，`problems: []`，报告为 `1211-local-report.json`。卷轴实图为 `1211-scroll-desktop.jpg`、`1211-scroll-touch.jpg`。
- 公开痴关桌面与触屏各 19 项通过；公开完整五路线以相同数量通过，`problems: []`，报告为 `1211-public-chi-report.json`、`1211-public-chi-report-touch.json`、`1211-public-full-report.json`。线上 JS/CSS 与本地构建哈希一致，工作流 `48605045768` 成功。
- `npm run build`、`npm run lint`、两个验收脚本语法检查与 `git diff --check` 均通过。发布信息另记 `PUBLISHING.md`。本记录不等于主创已通过新动画和卷轴的审美审核。

## 1210 · 最小可玩单元与横向卷轴

- 痴关使用红黑猫角色精灵步行追赶、沿用触像 CG 溶解进入灯海、三种不同书形寻字、找到后消散、同机位复色。没有独立神像贴图或错位灯芯光点。
- 普通与高难度均实际触发透明红猫跑场；普通字不动，高难度未找到的字移位，已找到的不动。桌面与 375px 触屏各 15 项通过，`problems: []`，报告为 `1209-chi-report.json`、`1209-chi-report-touch.json`。
- 地图从左向右展开，真实路网不变。桌面完整呈现；375px 竖屏与 812px 横屏保留 860px 卷轴并可横滑，后续节点自动进入视野，短字不压图标。修复了过宽卷轴被居中裁切和内层隐藏滚动导致触摸落空的问题。
- 本地完整五路线通过：wind 258、wick 257、slip 260、borrow 259、late 249，`problems: []`。报告为 `1209-minimum-playable-report.json`。桌面与横屏地图实图为 `1209-horizontal-map-desktop.jpg`、`1209-horizontal-map-touch.jpg`。
- `npm run build`、`npm run lint`、两个验收脚本语法检查、`git diff --check` 均通过；`node tools/route-research.mjs` 为 1000／1000 个种子通过，仍为 19 节点、6 条完整路线。
- 公开痴关桌面与触屏各 15 项通过；公开完整五路线以相同数量通过，`problems: []`，报告为 `1209-public-chi-report.json`、`1209-public-chi-report-touch.json`、`1209-public-minimum-playable-report.json`。线上 JS/CSS 与本地构建哈希一致，工作流 `48349092760` 成功。
- 本地 Flux 参考图与 GPT 同原图对比见 `FUSION.md`。这些结果不等于主创已通过地图或生成美术的风格审核；其他四关仍标 `Teaser · to be finished`。发布信息另记 `PUBLISHING.md`。

## 1209 · 具体美术回调、地图秩序与双玩法原型

- 五关恢复完整场景，横向纪事恢复具体原画；红猫守门、终关与对应纪事统一为水彩长毛形象。古寺触像及痴、嗔、慢、贪结算动画实际解码，开场漫画和最终重逢保持回归。
- 地图取消随机坐标扰动，连线在节点前收笔；手机卷轴增加实际高度，未开放节点不抢触摸。1000／1000 个种子继续通过，19 节点、6 条完整路线及一个未知事件未改变。
- 本地完整五路线通过：wind 260、wick 260、slip 258、borrow 257、late 251，`problems: []`。报告为 `1209-rebalance-report.json`；测试版 28 项通过，报告为 `1209-lab-report.json`。
- 接物与滑动原型八项专项通过：真实接取、长按放下、整行拖动、撤销、六枚目标与自动接路；滑动在测试中四步完成。375px 触屏另实际拖动一行，无横向溢出。报告为 `1209-casual-report.json`。
- 实图为 `1209-ordered-map.jpg`、`1209-concrete-timeline.jpg`、`1209-catch-prototype.jpg`、`1209-slide-prototype.jpg`。
- 公开地址以相同数量完成五路线，公开测试版 28 项、公开原型 8 项、三轨十二项与漫画二十四格均通过。公开报告为 `1209-public-report.json`、`1209-public-lab-report.json`、`1209-public-casual-report.json` 等。
- 原型仅在测试版，未替换正式五关。美术恢复不等于风格定稿；叙事与玩法仍以主创对两份 Word 评审稿的批注为准。

## 1208 · Less is more、卷轴路网与双版本验收

- 五关、终关、守门、归途和九件纪事统一使用 `ink-art.ts` 的程序墨笔符号草图，不再混用具象主人和不一致猫形；开场定格漫画与最终重逢动画保留，中段旧 CG 已撤下并删除不再引用的派生视频。痴关十二盏灯均为三横墨线与墨点。
- 地图改为行路卷轴，白色椭圆底盘为零；起点／终点更大，问号事件层每条路线恰好出现一次。1000／1000 个种子通过：含山脚 19 节点、6 条完整路线、五关换序、中央入口、真实分叉、无孤岛与无 X 交叉。
- 触屏专项发现山顶的大图标遮住终关入口；已让未开放节点不接收指针并提高可选节点层级。修复后横屏触屏完整通关，不是跳过终关。
- 疑关以连续湿痕和不对称鞋尖为证据，按钮移至桥石下方。玩家版不显示设计说明；`?lab=1` 固定种子，可直跳五关、回退并展开观察、推理、通过条件和本局答案。
- 本地完整五路线全部通过：wind 259、wick 254、slip 257、borrow 251、late 250，`problems: []`。报告为 `1208-less-report.json`；测试版 28 项通过，报告为 `1208-lab-report.json`。
- 实图为 `1208-scroll-map.jpg`、`1208-horizontal-timeline.jpg`、`1208-yi-evidence.jpg`。构建、lint、路网与验收脚本语法检查通过。
- 公开玩家版以相同数量完成五路线，公开测试版同样通过 28 项，`problems: []`。公开报告为 `1208-less-public-report.json`、`1208-less-public-lab-report.json`；公开三轨十二项与漫画四窗口二十四格也通过。
- 本轮无 OpenRouter 或图像生成费用，未启用 AutoDL。程序符号是统一方向的可玩草图，不冒充原画师清稿；风格、笔触与抽象程度仍需主创审核。

## 1208 · 墨点界面、真实路径与通用道具

- 首页只保留标题、一个短句和开始入口；设定→收藏图志会先关闭设定，不再留下遮挡“开始”的嵌套弹窗。已验证开场音乐、完整序章与弹窗关闭。
- 地图不再使用复杂山形图片，墨线和落墨平台就是地形。三个入口均有真实后续岔路，第二层四平台自然合流；中央入口真实存在。`node tools/route-research.mjs` 通过 1000／1000 个种子：每张含山脚 17 个节点、6 条完整路线，无孤岛、无 X 交叉。
- 玩法统一使用墨点候选场景，黑猫、红猫参考同一组素材；煤油灯为三横墨线和三个墨点。叙事 CG 与玩法画风分开。没有启用 AutoDL。
- 探灯只作通用观察辅助；旧鱼铃仅为随身收藏；短笺提供路线信息。收藏关只选一件纪念物，可以改选，不影响后续关卡；不再要求先理解五毒专用 buff。
- 时间线按“空裂之后、回避、守门、回应、放手”组织，标明角色，每阶段可有多个事件，含独立“群猫议事”插图。
- `npm run build`、`npm run lint`、`node --check qa/mountain-pass/check.mjs`、`git diff --check` 通过。完整五路线为 wind 257、wick 259、slip 254、borrow 256、late 248，`problems: []`，报告为 `1208-art-direction-report.json`。实图为 `1208-map.jpg`、`1208-chen.jpg`、`1208-chi.jpg`、`1208-timeline.jpg`。
- 公开地址 `https://biaowww.github.io/konglie-youdu/fusion/` 同样完成 wind 257、wick 259、slip 254、borrow 256、late 248 项，`problems: []`。公开报告为 `1208-public-report.json`，三轨与漫画报告为 `1208-public-listening-report.json`、`1208-public-folio-report.json`。
- 生成候选与费用见 `FUSION.md`。四张旧卡牌源 PNG 不在原路径，运行所需既有派生图仍在；不宣称源素材完整。生成图仍需主创进行风格审核。

## 1204 · 观察者叙事、无框器物页与终关空白

- 开场六格不再出现游、渡、忿、隐的名字或主人关系；开局明确玩家是观察者而非黑猫本人。游、渡及“养它的人”只在最终第三次触碰后揭示。收藏纪事与玩法手记同步去除提前剧透。
- 关卡改为现场观察和简短操作说明，保留五关与终关原有机制。黑猫、红猫与守像猫称谓统一。
- 卡牌改为无框纸本器物页，不再调用 `artist-frame-*.webp`。终关把步骤文字从场景的 16:9 样式中分离，消除截图中的大块空白。所有 `art('…')` 字面引用均有对应文件；本轮五路线无浏览器或资源错误。
- 本地五路线全部通过：wind 260、wick 261、slip 259、borrow 261、late 249，`problems: []`。报告为 `qa/mountain-pass/1204-observer-report.json`，实图为 `1204-opening.jpg`、`1204-card-unframed.jpg`、`1204-boss-release.jpg`。
- 统一公开地址 `https://biaowww.github.io/konglie-youdu/fusion/` 以同一标准完成 wind 260、wick 261、slip 259、borrow 261、late 249 项，`problems: []`。公开报告为 `1204-public-report.json`，三轨与漫画报告为 `1204-public-listening-report.json`、`1204-public-folio-report.json`。
- 这组检查只证明当前叙事、布局与素材引用正确，不代表偏具象的关卡美术、跨图角色一致性或地形合理性已经通过主创审核。

## 1203 · 五关、地图、纹饰与独立纪事

- 嗔、贪、疑、慢、痴均改为单幅完整玩法场景；嗔需要梁稳、鼠安才松爪，贪先听懂再取舍，疑以游辨认水痕与鞋纹，慢由物件和水位推导协作，痴只保留神像教学与漂浮煤油灯。终关为“听双扣 → 回两声 → 听回应 → 停手，由忿抬闩”，没有三选一战斗。
- 地图使用服从上行结构的独立山形，不再拉伸旧地图。`node tools/route-research.mjs` 再次通过 1000／1000 个种子；山路仍由正式路网决定。非古寺首关不再凭空出现隐，首关引导的旧三消选择器已移除。
- 卡牌正反面分别使用画师 `卡牌框1.jpg`、`卡牌框2.jpg` 的透明派生纹饰，不用 CSS 再套第二重框。纪事八张图全部独立，不能复用 `after-*`、`inside-*`、主流程忿镜头或隐的旧图。
- `npm run build`、`npm run lint`、`node --check qa/mountain-pass/check.mjs`、`git diff --check` 通过。最终本地五路线全部完成五结、终关、山顶、归途和卷尾：wind 255、wick 256、slip 254、borrow 256、late 244 项，`problems: []`。报告为 `qa/mountain-pass/1203-gameplay-report.json`；实图为 `1203-map.jpg`、`1203-card-frame.jpg`、`1203-story-page.jpg` 与 `1203-tan-puzzle.jpg`。
- 桌面内置浏览器实际走过“封面 → 序章 → 忿让路 → 开局信物 → 新地图 → 疑完整场景”，确认图片比例、画内物件与操作页。贪另有横屏专项完整路线通过及实图。
- 本地三轨试听页十二项通过，报告为 `1203-listening-report.json`；漫画四窗口二十四格无叠图、比例失配、布局失败或资源错误，报告为 `1203-folio-report.json`。
- 生成素材来源、候选费用与限制见 `docs/FUSION.md`。公开地址以同一标准再次完成 wind 255、wick 256、slip 254、borrow 256、late 244 项，`problems: []`，报告为 `1203-public-gameplay-report.json`；公开三轨与漫画报告为 `1203-public-listening-report.json`、`1203-public-folio-report.json`。发布与哈希核对另记 `PUBLISHING.md`。
- 以上是 playable 与技术验收，不等于主创或原画师已经认可全部生成图，也不等于首次玩家无需引导即可理解全部规则。

## 1203 · 开局流派与无货币

- 开局三选一：稳焰灯、旧鱼铃、麻绳短笺，收益和代价都进入实际关卡逻辑。半山改为纯叙事停靠，不出售道具；墨钱、问路签与购买逻辑移除，山色只用于复色。
- 稳焰灯在痴减少两盏假灯，在嗔要求先罩灯；旧鱼铃可在嗔引鼠，在痴增加两道仿声；麻绳短笺让慢先完成一段绳结，并让贪只能带走一件。
- 贪取消接物，改为先听懂三样旧物再有限取舍；物品会影响后续观察与行动。半玉提示免费，只指观察方向；痴不再出现忿，新增漂浮煤油灯。
- `npm run build`、`npm run lint`、`node tools/route-research.mjs`、`node --check qa/mountain-pass/check.mjs` 均通过，1000 个种子全部通过路网检查。完整五路线为 wind 244、wick 246、slip 245、borrow 248、late 234，`problems: []`。报告为 `qa/mountain-pass/1203-origins-report.json`，开局实图为 `1203-origin-choices.jpg`。
- 已验证市集取得灯芯后，嗔也会新增罩灯步骤；三种开局与后续信物组合、普通／困难、横屏、访客和重开均实际走过。

## 1203 · 嗔单幅美术与因果样关

- 使用两张同构图的生成候选，不用 GPT 的旧玩法贴图。整张 1536×864 图片按 16:9 显示，无双图、无 `cover`／`fill`、无 3:1 裁切，游、忿、小鼠四肢与尾巴完整。生成记录见 `docs/FUSION.md`。
- `npm run build`、`npm run lint`、`node --check qa/mountain-pass/check.mjs`、`git diff --check` 通过。完整五路线为 wind 234、wick 238、slip 237、borrow 240、late 228，`problems: []`，报告为 `qa/mountain-pass/1203-chen-report.json`。
- 普通难度验证先引鼠再稳梁；困难难度验证先稳梁才能引鼠。未稳梁或鼠未脱险均不能放行。操作后真实切换为小鼠在右下空地的场景，不以文本代替现场变化。实图为 `1203-chen-observe.jpg`、`1203-chen-safe.jpg`。
- `art-reboot.html?scene=chen` 已在桌面内置浏览器直接进入新场景并检查实际画面；正式流程不经过此审阅参数。
- 公开地址按该提交的脚本再次完成同样五路线，`problems: []`，报告为 `qa/mountain-pass/1203-chen-public-report.json`。审阅入口为 `/fusion/?scene=chen`。
- 这是供主创评审美术与因果的 playable，不代表其他四关、地图、卡牌或时间线已按 1203 要求完成。

## 融合第一轮 · 2026-12-01

源分支 `fusion/mountain-pass`，基线为 ChatGPT `b6920a9` 的交接源码。入口为独立 `art-reboot.html`，不覆盖原展台。

- `npm run build`、`npm run lint` 通过。字体改为 Vite 实际打包资源，避免发布到子路径时丢失手写标题字体。
- 真实 Chrome 在 `http://127.0.0.1:7432/art-reboot.html` 走完五条路线：wind 129 项、wick 133 项、slip 130 项、borrow 136 项、late 118 项，全部通过，`problems: []`。覆盖桌面鼠标、375×812 与 812×375 触控模拟、两种岔路、普通／难关预告、山铺道具在后程的作用、五关、收藏翻面、归途和访客交棒。
- 序章第一格先显示抚猫整玉，再只显示敲门视频。敲门时所有静态画源隐藏，不再从视频留边透出第二条猫影；减少动态效果时停在静帧，等待玩家点播。
- 隐头像使用新派生的 `yin-cut.png`，关内实际尺寸与浅色／深色底均已检查。原图未修改。
- 路线、可达按钮、行走和复色共用同一条顺行山径；两条实际去路可走，山铺改灯会在后程预告明确减弱难关。
- 证据：`qa/mountain-pass/fusion-01-*.jpg`、`qa/mountain-pass/fusion-01-report.json`；验收脚本为 `qa/mountain-pass/check.mjs`。浏览器内置面板另走过封面 → 序章，确认实际画面。
- 尚未替代团队试玩：路径是否易懂、触控手感与美术喜好仍需主创和首次玩家验收。

## 融合第二轮 · 卡面与试听

- `qa/mountain-pass/mount-review.mjs` 已用真实收藏界面检查“守隙猫像”“平安底联”：1440×900、375×812、812×375 三种尺寸，暖纸／深绿对照、正反面与缩略图均通过；无控制台或资源错误。暖纸保留墨点与旧纸本色，横屏卡背文字不再压在边花上。证据为 `fusion-02-*.jpg` 与 `fusion-02-mount-report.json`。
- `qa/mountain-pass/listening-check.mjs` 十一项通过：开始前静音、地图播放、地图 0.33、解谜约 0.104355（−10 dB）、同轨连续过渡、合玉接管、停止、十二秒试听解码、三类音频不叠放、离页停止，以及 375px 手机布局无横向溢出。`problems: []`，报告在 `fusion-02-listening-report.json`。手机外放与耳机的实际听感仍需主创确认。
- Seedance 的 46 秒请求被模型参数限制拒绝；另做一次 12 秒技术试听，成功生成音频。它不是完整配乐，也未接入正式游戏。平台、提示词、用量、实测时长和首尾样点见 `docs/FUSION.md`。
- 美术采用仍需主创听感与视觉审核；浏览器解码通过不代表音乐风格或画面风格已获认可。

**11 月 29 日接手入口**　请取 feature/mountain-pass，先阅读 docs/MOUNTAIN_PASS.md，再读下方 11 月 28 日以前的开发要求和资产路径。新试玩 https://biaowww.github.io/youdu-ink-preview/mountain-pass/?v=60507bc 。源码包《空裂游渡-横屏山径-源码与验收.zip》。请优先评审忿阻路的实际后果，用落瓦巷试跑「引子 → 选择 → 解谜 → 结果」。这两项目前是融合规划。

**11 月 28 日现行基线**　[本机玩家](https://biaowww.github.io/youdu-ink-preview/ink-journey/?v=0680ec6) · [独立访客](https://biaowww.github.io/youdu-ink-preview/ink-journey/?seat=guest&v=0680ec6)。源分支 `feature/ink-journey`，静态部署 `0680ec6`。下面的旧版试玩、掉率和音乐开关仅供回溯；本版以《山色归途》验收记录为准。 [本轮验收、素材与限制](INK_JOURNEY.md)。

## 融合第二轮 · 落瓦巷与全流程

- 最新本机构建执行 `npm run build`、`npm run lint` 通过；`git diff --check` 通过。公开代码无 CloudBase、账号、后端、密钥或新增付费 SDK。
- 五条真实浏览器路线全部通过：wind 135、wick 146、slip 142、borrow 148、late 124 项，`problems: []`。报告为 `qa/mountain-pass/fusion-02-flow-report.json`。
- 落瓦巷实际验证：忿挡住出口并收紧爪；先查证再轻敲；第一次敲不会放行，第二声才抬爪；普通与困难关分别结算；提前点报验单不能绕过抬爪；未集齐时看完最后一件证物才完成。
- 矮横屏收起重复前景，保证拨开瓦的按钮完整可见。该布局改动后再次完成 wick 146 项，报告为 `fusion-02-layout-report.json`。
- 证据为 `fusion-02-eaves-*.jpg`。忿抬爪使用原有整幅 CG；减少动态效果的触控模式保留静帧与点播按钮。
- 在 `https://biaowww.github.io/konglie-youdu-preview/fusion/` 再次走完上述五条路线，数量相同，`problems: []`，报告为 `fusion-02-public-flow-report.json`。公开试听页十一项也通过，报告为 `fusion-02-public-listening-report.json`。桌面内置浏览器实际点击地图与解谜，确认状态切换和页面呈现。
- 此验收不等于陌生玩家已理解全部因果，主创仍需确认文案、音乐风格和原画表现。

## 漫画视觉优先修复 · 2026-12-02

- `npm run build`、`npm run lint` 通过。`qa/mountain-pass/folio-check.mjs` 在 1440×900、768×1024、375×812、812×375 四种窗口逐格检查六格，共 24 个当前画面：无叠图、无画框比例失配、无浏览器／资源错误，未启用视频原生控制条。报告为 `fusion-03-folio-report.json`。
- 首格离开后固定为敲门终帧，不再回到抚猫旧图；视频播放时隐藏对应静帧，减少动态效果时保留可点播静帧。
- 清除历史样式中右侧 31% 的强制裁切。横幅和方幅由素材比例决定画框，桌面方幅采用图／文并排，手机横屏采用相应宽度，不再先固定高框再裁图。
- 本次改动后重跑五条完整路线：wind 135、wick 146、slip 142、borrow 148、late 124 项，全部通过，`problems: []`。报告为 `fusion-03-flow-report.json`；实图见 `fusion-03-folio-desktop.jpg`、`fusion-03-folio-touch.jpg`。
- 地图、卡牌、五毒机制和叙事扩写不属于这个修复版本，另行提案评审。

## Seedance 三轨补充 · 2026-12-02

- 三轨均为 Seedance：A 为认可动机编排的 48 秒循环，B 为 12.064 秒解谜薄编制，C 为 12.064 秒合玉尾声。未引入 Suno 或其他 MCP；不再以同轨降音量冒充变奏。模型、提示词、用量与音频参数见 `docs/FUSION.md`。
- `npm run build`、`npm run lint` 通过。试听页十二项通过：开始前静音、A 实际播放、地图 0.33、B 低 10 dB、B 独立音轨、C 独立接管且不循环、停止、原始动机解码、互不叠音、离页停止、手机布局。报告为 `fusion-04-listening-report.json`。
- 五条完整路线通过：wind 138、wick 149、slip 145、borrow 151、late 127，`problems: []`。验证包括解谜专属音轨、音量稳定、只关拟音后恢复、暂停／离页、合玉和重开。报告为 `fusion-04-audio-flow-report.json`。
- 换轨逻辑修复了 `resumeScore()` 漏掉重新播放的问题；验收同时等待正确音轨与稳定音量，避免把淡出中途的音量经过误判为过渡完成。
- 公开地址再次完成五条路线与十二项试听检查，`problems: []`，报告为 `fusion-04-public-audio-flow-report.json`、`fusion-04-public-listening-report.json`。
- 这些是技术验收，不替代手机外放、耳机与主创的音乐审美判断。A 不是一次生成的完整十六小节新曲。

## 等宽书页与三轨入口 · 2026-12-02

- 左右书页等宽，预览格填满可用高度；当前阅读格仍保留素材比例。24 格检查无叠图、无比例失配、无书页尺寸／预览空白问题，报告为 `fusion-05-layout-report.json`，实图为 `fusion-05-folio-desktop.jpg`。
- 试听页改为明确 A／B／C 三个播放按钮：A 归山主题、B 解谜变奏、C 合玉尾声。原始十二秒动机只作对照样本，不称第四轨。十二项检查通过，报告为 `fusion-05-listening-report.json`，实图为 `fusion-05-three-tracks.jpg`。
- `npm run build`、`npm run lint` 通过。按用户批注，下一轮改为五类主题换序＋剧情／商铺＋高难度终关，不把山铺作为终点。

## 五结上行路网与守闩终关 · 2026-12-02

- 正式游戏与验证脚本共用 `route-model.ts`。1000／1000 个种子通过上行、可达、五类主题、山铺位于终关前、无交叉与复现检查；721 张为 15 节点，279 张为 14 节点，完整路线为 6–15 条。报告为 `qa/route-research/report.json`，样图为 `seed-0.svg(.png)`、`seed-2.svg(.png)`。
- `npm run build`、`npm run lint`、`node --check qa/mountain-pass/check.mjs`、`git diff --check` 通过。
- 最终构建的真实 Chrome 五路线全部通过：wind 226、wick 229、slip 229、borrow 232、late 220 项，`problems: []`。每局均完成五类五毒、山铺备战、守闩终关、山顶、归途和卷尾，覆盖桌面、375×812 与 812×375 触控、灯／签／借光、访客隔离及重开。报告为 `fusion-06-route-report.json`，实图为 `fusion-06-map.jpg`、`fusion-06-boss.jpg`、`fusion-06-boss-touch.jpg`、`fusion-06-colophon.jpg`。
- 终关实际验证“辨错门可恢复 → 双扣 → 一下不放行 → 两下后听回应 → 忿亲手抬闩”；不再误用落瓦巷标签。第四、五结都有独立过场回声，收藏保底说明同步为五结。
- 归途停顿的根因是旧测试只等约 21 秒，而新归途为八幕。计时器和源码断点确认八次推进与 `leave-replay` 正常；测试改为按实际幕数等待，不跳过归途。
- 三轨试听十二项与漫画四窗口二十四格回归通过，`problems: []`；报告为 `fusion-06-listening-report.json`、`fusion-06-folio-report.json`。构图比例、三轨按钮及 Seedance 播放行为未因地图改动回退。
- 本记录是技术验收，不替代主创对地图可读性、终关难度与叙事感的试玩评审。公开发布后的复验另记于 `PUBLISHING.md`。

## 可读性样关与游渡纪事 · 2026-12-02

- `npm run build`、`npm run lint`、`node --check qa/mountain-pass/check.mjs`、`git diff --check` 通过。最终构建五路线全部通过：wind 237、wick 239、slip 238、borrow 241、late 229 项，`problems: []`。报告为 `fusion-07-flow-report.json`。
- 落瓦巷以“出口受阻 → 听小鼠 → 看撑瓦爪 → 换侧双叩 → 忿主动抬爪 → 小鼠先走”完成；难关另查朽木。报验单只作可选故事，不再强制出示证物。
- 慢关不再使用独立滑块。水落与涨水分别验证三步协作，原画上逐步出现绳段和绳结；普通与困难分支均实际走到。修复了父容器把提示按钮当作物件操作、清除 `signed-target` 的事件顺序问题，慢作为首关时的借光提示也已通过。
- “游渡纪事”共八章，沿用旧物随机掉落与第五结保底，按固定顺序呈现章节标题、原画和短故事。检查锁定态、对应旧物解锁、少量关键字强调、原画解码、无第二层卡框及无横向溢出；访客不写本机档案。
- 序章同步为五处心结，玩法手记、首关引导与收藏保底说明均更新。漫画四窗口二十四格回归通过，报告为 `fusion-07-folio-report.json`。
- 实图：`fusion-07-story-page.jpg`、`fusion-07-story-touch.jpg`、`fusion-07-timeline-locked.jpg`、`fusion-07-cooperation.jpg`、`fusion-07-eaves.jpg`。桌面内置浏览器另实际走过“设定 → 收藏图志 → 游渡纪事”。
- 公开地址再次完成同样五路线，数量为 wind 237、wick 239、slip 238、borrow 241、late 229，`problems: []`；公开漫画二十四格与十二项试听也通过。报告为 `fusion-07-public-flow-report.json`、`fusion-07-public-folio-report.json`、`fusion-07-public-listening-report.json`。
- 这些是可玩候选与技术验收，不替代主创对首次理解成本、故事语气与原画风格的评审，也不自动更新主 GDD。发布信息另记于 `PUBLISHING.md`。

## V1：出城与 Pages 子路径候选版

- `npm run build`、`npm run lint` 通过。
- 在 `http://127.0.0.1:7103/konglie-youdu/` 模拟 GitHub Pages 子路径执行真实 Chrome 验收。
- 出城依次经过城门、地图、卦山三镜，镜头层透明度与截图一致，自然播放至第 240 帧。
- 375×812 触屏下舞台完整位于屏幕内，“跳过演出”可进入入山。
- 五关、卡牌翻面、复色地图和三次触碰结局全部通过；控制台错误 0，失败资源 0。
- 痴约 60 fps、慢约 54 fps；数字来自本次验收环境，不代表所有设备。
- 截图：`qa/full-flow/prologue-*.png`、`qa/mobile/mobile-prologue.png`；美术小样对照在 `qa/v1/`。

## V1 GitHub Pages 匿名验收

- 公开地址：`https://biaowww.github.io/konglie-youdu/`。
- 匿名 Chrome 完成三镜出城、五关、卡牌、复色地图与三次触碰结局。
- 375×812 完成出城跳过、痴触摸与贪背包检查。
- 桌面与移动端控制台错误均为 0，失败资源均为 0。

## 最终构建全流程

工具：`tools/qa_game.mjs`，真实 Chrome / CDP，1440 × 900。

- 标题名称为《空裂：游渡》。
- 出城三镜旅行与入山过场通过。
- 地图游头像加载成功。
- 五关顺序包含五个不同关卡。
- 隐对话框使用指定头像。
- 五关均从表世界进入里世界并成功完成。
- 贪背包达到目标回声。
- 卡牌可翻面。
- 五关后进入两界交界，三次触碰到达最终结局。
- 控制台错误：0。
- HTTP 失败资源：0。
- 验收环境帧率：痴约 60 fps，慢约 60 fps。

报告：`qa/full-flow/report.json`。截图：`qa/full-flow/*.png`。

## 移动端

工具：`tools/qa_mobile.mjs`，375 × 812，真实触摸事件。

- 标题和关卡无横向溢出。
- 痴进入里世界成功。
- 触摸拖动不会误收集。
- 触摸点选可收集目标。
- 触摸操作不会滚动页面。
- 贪背包完整位于屏幕内。
- 控制台错误与失败资源均为 0。

报告：`qa/mobile/report.json`。截图：`qa/mobile/*.png`。

## 旧版公开 URL 验收

在 `https://konglie-youdu.ok.kimi.link` 上再次完成五关、卡牌翻面、复色地图和三次触碰结局。全部检查通过，控制台错误与失败资源均为 0。

匿名 HTML 标题与本地构建一致；线上脚本与本地最终构建的 SHA-256 完全一致。发布信息见 `docs/PUBLISHING.md`。

## GitHub 源码包验收

从 `https://github.com/biaowww/konglie-youdu` 下载实际 `main` 分支源码包，执行 `npm ci` 与 `npm run build`，构建通过。随后在该下载版上再次完成五关、卡牌和三次触碰结局；控制台错误与失败资源均为 0。

GitHub 目录已核对：30 份美术文件、`package-lock.json`、资产管线、桌面与移动验收脚本、文档生成脚本均已入库。

## 注意

这些是浏览器自动化与人工截图检查，不等于团队试玩完成。手感、难度、文本与情绪反馈仍需真人验收。性能数字来自当前验收环境，不代表所有设备。

## 五结山图 · 独立功能分支

TypeScript、Vite 生产构建和 ESLint 通过。使用临时 Chrome profile、桌面 1440 × 900 鼠标与 375 × 812 触控模拟走完四局，覆盖全部五毒。QA 固定两组以上种子，游戏仍从系统随机源开局。每一局均经完整漫画、忿的三场戏、路线选择、三次解结、重访、山顶相认、卷终与自主重启。

四条实际走法为缓坡接风灯、险径改灯、山铺买签、檐下借光。覆盖用签扣除、选路约束、奖励按实际难度发放、灰墨复色、稀有掉落时翻面、剧情短片解码与结尾依据首关变化。验收脚本和逐项记录位于 qa/five-knots。减少动态的触控模式在松下集使用静止落物，可用按钮逐件挑选。

## 澳门展演版

新增 qa/doorway/check.mjs，覆盖本机玩家、访客和五条路线。qa/doorway/verify-map.cjs 穷举 128 种子、704 条完整路线与三种岔路结构。浏览器报告与 source 分支一起保存。


## 分镜物料版 · 2026 年 11 月 27 日

构建、lint、本机与 GitHub Pages 各五条指定路线通过。每组 326 项断言，覆盖五毒、险路、问路签、商铺、访客收藏、弱动效点播、回望和停在卷尾。桌面鼠标与 375 像素触控模拟均有覆盖。第一次公网通关记录两次连接断开，见 qa/afterimages/public-first.json；加入请求定位后的整组复跑零浏览器或网络错误，见 public.json。五个较早页面的线上入口文件与旧构建逐字节一致。

人工看过首格手机截图，调整了整玉和抚猫手的裁切；检视了古寺短片分帧、山顶对玉、瓦巷证据位置和五关美术对照。画师审稿、陌生观众实测和手机真机验收仍开放。

## 墨点山路评审 · 2026-11-27

本机及独立公开站点各用五局覆盖五关。每组 362 项断言，验证鼠标、375 像素触控模拟、主题播放及暂停、图例、完整路径、五关短片解码与静读点播、入册、翻面和访客。公网另用临时浏览器档导入四件历史卡，确认显示「旧版沿用 4 件。本次拾得 0 件」，可翻面。报告见 qa/dotted-trail。部署后六处旧入口的首页逐字节核对通过。地图美术仍待制作人选定。
