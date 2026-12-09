# 给 Kimi Code 的接手提示词

**当前入口（2026-12-09）**　以 `docs/PROJECT_SSOT.md` 和 `docs/FUSION.md` 最新一节为准。源码主线为 `develop`；玩家版是 https://biaowww.github.io/konglie-youdu/fusion/ ，同源码测试版为 `?lab=1`。痴关按三张原画重做为追赶、佛龛、灯海与同机位复色，可用 `?scene=chi` 直达；其他四关保留完整场景但标为 `Teaser · to be finished`，纪事恢复具体原画，红猫统一水彩长毛形象；已筛选的中段 GPT 动效接回。测试版另有接物与滑动消除独立原型，未替换正式五关。叙事与玩法评审原稿分别为 `docs/NARRATIVE_REVIEW.md`、`docs/GAMEPLAY_REVIEW.md`。下方 11 月内容只作历史交接，不再描述当前玩法或资产状态。

**11 月 29 日接手入口**　请取 feature/mountain-pass，先阅读 docs/MOUNTAIN_PASS.md，再读下方 11 月 28 日以前的开发要求和资产路径。新试玩 https://biaowww.github.io/youdu-ink-preview/mountain-pass/?v=60507bc 。源码包《空裂游渡-横屏山径-源码与验收.zip》。请优先评审忿阻路的实际后果，用落瓦巷试跑「引子 → 选择 → 解谜 → 结果」。这两项目前是融合规划。

请接手《空裂：游渡》的融合评审。先从陌生玩家视角完整玩两条路，再选能用的模块在 Kimi 自己的融合分支落地。每轮保留一个独立 playable 和回退入口。

**11 月 28 日历史基线**　[本机玩家](https://biaowww.github.io/youdu-ink-preview/ink-journey/?v=0680ec6) · [独立访客](https://biaowww.github.io/youdu-ink-preview/ink-journey/?seat=guest&v=0680ec6)。源分支 `feature/ink-journey`，静态部署 `0680ec6`。下面的旧版试玩、掉率和音乐开关仅供回溯；本版以《山色归途》验收记录为准。

## 从哪里开始

1. 同机到 `/Users/wvngbvao483/offcircle_dev/konglie-youdu-art-reboot` 查 `feature/ink-journey`。异机解压《空裂游渡-山色归途-源码与验收.zip》，进入 app 执行 `npm ci`、`npm run build`、`npm run preview`，打开终端所示地址下的 `/art-reboot.html`。交互入口是 `app/src/art-reboot/main.ts`。独立公开仓只存构建产物。
2. 阅读 `docs/INK_JOURNEY.md`、`docs/FUSION_HANDOFF.md`、`docs/ACCEPTANCE_LEDGER.md` 与 `docs/DOTTED_TRAIL.md`。需求原文和三张制作者标图在 Google Drive 的 `biaoOS/domains/konglie/youdu/2026-11-27-交接前打磨/`；`domains/konglie/demo-dev/游渡-当前打磨入口.md` 为索引。
3. 资料根在 Google Drive 的 `元艺极客和超元/ProjectBreach/游戏共创Callab（x甜菜）/`。主策划和关卡流程在 `02 GDD/`，作者扫描件在 `03 Art/`，面向人的历史迭代资料在 `ai-playground/`。先核对正典和这里的迭代记录，再和 Claude 版逐镜、逐关比对。

## 希望玩家实际经历什么

一开始能说清自己是游，渡是谁，两声门响为何带它上山。整玉、断玉、合玉在每个镜头连续。隐教玩家完成第一手。忿阻路、托桥、护鼠和守门来自同一段关系。保留带生活气的黑色幽默。让人从主人和猫的动作中体会情绪如何传递。中文界面不打印英文主题句。

每局先看路网，选三处心结。痴要照清，疑要互证，贪要腾袋，嗔要查证，慢要俯身合作。选普通或险关分别得一墨或两墨，山铺花墨钱，已复色的山路保留。让非硬核玩家随时知道下一手；复玩应带来不同路径、题面和取舍。问路签是道具，收藏卡在解结后入册，一趟最多一张；尚未集齐时第三关保底。手记解释游戏，物志收藏故事。回程沿本局路径播放，停回封面，由玩家决定再攀。

## 资产怎么用

网页素材位于 `app/public/assets/art-reboot/`。原画扫描只读。墨点地图 `dot-map.webp` 与程序路标分层；地图角色用原游头像的局部。六格序章在 `folio.ts`，保留原图与台词；六条拟音对应 `folio-0..5.flac`。新增守门、触像、值夜短片为 `fen-guard/shrine-response/fen-watch.mp4`。忿参考 `03 Art/角色和关键道具/忿-反派/` 的 CATCAT24、27、28、29、30，三张水粉衍生画和原作者扫描的来源不同。卡框来自 `03 Art/卡牌/`；`artist-card.webp` 为图册扉页，`artist-rim.webp` 为提取的边饰，`relic-*.webp` 为各件物图。音乐分 `climb-piano.flac` 和 `reunion-coda.flac`。宣传概念来自 `03 Art/Concept Art （概念图，可用于网页、营销）/my_picks（宣发）/`；原标志、宣传版与其他关卡镜头的详细用途见 `docs/DOTTED_TRAIL.md`。

## ChatGPT 迭代顺序和下一步

独立视觉样片 → 山路复色与回望 → 五毒分岔地图 → 澳门展演与访客隔离 → 分镜物料及角色线索 → 墨点地图、1127 结算短片、原画卡框和宣发画 → 山色归途的漫画拟音、NPC 演出、可见移动、复色进度、钢琴主题和收藏保底。历版地址在 `docs/PUBLISHING.md`，本轮验收在 `qa/ink-journey/`。先保留已验证的通关路径，再评估 Kimi／Claude 哪部分叙事或美术值得替换。用真机试听和陌生玩家的原话判断是否看懂；画师确认忿、水粉笔触、卡面与地图。跨设备账号收藏、半程持久存档、整套英文版为后续产品工作。
