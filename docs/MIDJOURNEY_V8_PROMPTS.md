# 《空裂：游渡》Midjourney V8.2 概念美术提示词

用途：基于画师原画做 refinement、构图扩展、角色与场景变体，以及时间线叙事插画。目标不是把原画变成“更精致的 AI 插画”，而是保留墨点、干马克笔、水粉颗粒、留白与不完全对称的手感。

版本核对：2026-12-02。官方版本页目前列出 V8.2（2026-07-24）。下列提示词以 V8.2 为主；V8.1 的 Raw、原生 2K 与 SD／HD 选择也可沿用。生成前仍以你账户中实际可用的模型和参数为准。

官方资料：

- [Version / V8.2、V8.1](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version)
- [Edit Model](https://docs.midjourney.com/hc/en-us/articles/48495453462797-Edit-Model)

## 一、先准备四张参考图

从 `游戏共创Callab（x甜菜）/03 Art/` 选择**原始画作**，不要优先使用已压缩的游戏 WebP。每种用途只放最相关的图，不要一次塞进全部美术。

| 参考 | 建议原画 | 主要教给模型什么 |
|---|---|---|
| A · 人与猫 | 门边游与渡的漫画／CG；游戏中对应 `door-rhythm` | 黑猫的耳朵与墨团轮廓、渡的手、门缝关系、纸张与笔触 |
| B · 忿与物件 | 忿守闩、托石或护鼠的原画；对应 `fen-latch`、`inside-man`、`inside-chen` | 忿的红色毛流、爪与真实物件的接触、不是反派海报的叙事感 |
| C · 山水与关卡 | 柳绳、窄洞、石板、水线的原画 | 灰蓝、苔绿、赭石灰、非对称留白、可玩的物件位置 |
| D · 抽象墨点 | `卡牌框1.jpg`、`卡牌框2.jpg`、`卡牌框+形象.jpg`，以及画师猫神、龙、树、鸟等原作 | 点染的密度、抽象形象、手绘边饰；不要再套规则卡框 |

使用方式：

1. 在 Midjourney 网页上传图片，打开图片设置，按用途将其作为 **Image Prompt** 或 **Style Reference**。
2. 角色／物件需要保留原构图时，用 **Edit Model** 打开原图，再写修改指令。不要只用一段风格提示词重新抽一张。
3. 新构图可用 1–2 张 Image Prompt，加 1 张 Style Reference。Edit Model 最多可用四张参考图，但参考越多不一定越容易保持原作。
4. 下文 `[REFERENCE_URLS]` 是占位符。若在界面里已经附好参考图，删除占位符即可；若使用链接，将其换成实际上传的图片地址。
5. 先做 4 张小样，选“最像原画”的，不是选“最华丽”的。确认材质与角色后，再批量生成。

## 二、V8 最值得用的功能

### 1. Personalization：教它选择“我们的画”，不是选择“精致 AI 图”

你截图里的 **V8 personalization is live** 对本项目很重要。V8.2 官方说明强化了 aesthetics、image quality 与 Personalization，点数较多的个性化档案收益更明显。

- 新建一个“游渡 · 原画”专用档案，不与日常喜欢的电影感、厚涂、3D 或现代扁平 UI 混用。
- 评价时优先选：干笔、墨点、水粉颗粒、留白、灰蓝与苔绿、略有抽象的形象、实物与角色真的有接触。
- 不因为一张图更清晰、更立体就选它。若它把原画变成了通用 AI 插画，应选另一张。
- 先用原画和已确认的小样建立偏好，再开启该档案做同组对照。提示词中不写死他人的 profile code；在网页里切换自己的档案。

### 2. Raw：减少默认美化

在提示词末尾加 `--style raw`，让文本和参考图更有控制力。它适合本项目，因为 Midjourney 默认的“更美”有时恰好是更光滑、更现代、更不像原画。

### 3. SD 小样，HD 交付候选

- 构图、风格与物件关系筛选：用 `--sd`，先看小样的画风，不急着烧高分辨率。
- 通过风格审核的候选：用 `--hd` 生成原生 2K，再进入人工修整与切图。
- 官方版本页给出的 V8.1 示例成本为 SD 0.8、HD 1.3 GPU 分钟；实际扣费以你的账户显示为准。

### 4. 新 Edit Model：保留这一张，再改局部

V8.2 的 Edit Model 支持文字改图、最多四张参考图、局部 inpainting 与 outpainting，并兼容 Image Prompts、Style References、Moodboards、Personalization 与 `--hd`。

**不要继续照搬旧教程的 `--cref`、`--oref` 或 Retexture 工作流。** V8.2 已用新的 Edit Model 替代这些路径。局部修改时选中要改的区域，明确写“其余区域、笔触、颜色和构图保持不变”。

限制：Edit Model 不兼容 `--tile`；Edit Model 的结果不兼容 Remix。需要可重复图案时不要走这条路线。

## 三、所有提示词共同遵守的风格约束

保留：

- dry marker strokes、granular gouache washes、ink flecks、visible rice-paper texture；
- generous negative space、asymmetrical composition、slightly abstract silhouettes；
- muted gray-blue、moss green、charcoal、small restrained vermilion accents；
- 物件与角色之间的真实接触、遮挡和重量感。

避免：8K、hyper-detailed、cinematic lighting、 polished digital illustration、3D render、glossy、anime、thick impasto、modern flat UI、generic fantasy poster。它们会把画面带向现代数字插画，而不是原画。

通用后缀可复用：

```text
--style raw --ar 16:9 --sd --no 3d render, glossy digital painting, cinematic lighting, anime, photorealism, neon colors, text, logo, watermark
```

交付候选把 `--sd` 改成 `--hd`。比例按用途改成 `--ar 3:2`、`--ar 4:3` 或 `--ar 9:16`，不要生成后才强行裁成另一个比例。

## 四、可直接复制的提示词

### A. 风格校准：门边的一人一猫

用途：第一组四宫格评估，不直接进入游戏。检查黑猫轮廓、手的材质、留白与原作相似度。

```text
[REFERENCE_URLS]
A quiet narrative illustration of a small black cat and a human hand on opposite sides of a weathered wooden doorway. The cat looks up, the hand pauses before knocking; emotional restraint, not a dramatic poster. Preserve the original cat silhouette and the tactile relationship between paw, hand, wood and paper. Hand-drawn Chinese marker and gouache, dry broken strokes, granular washes, scattered ink flecks, warm rice paper, generous negative space, asymmetrical framing, muted gray-blue and moss green with a tiny warm lantern accent. No polished digital finish.
--style raw --ar 16:9 --sd --no 3d render, glossy digital painting, cinematic lighting, anime, photorealism, text, logo, watermark
```

通过标准：先遮住 UI 也能认出“这是我们的游与渡”；猫的墨团、纸张和干笔没有被磨成光滑矢量形。

### B. 忿：守闩但不是反派

用途：终关与人物时间线。重点是高自主意志的守护者，不是凶兽。

```text
[REFERENCE_URLS]
A red long-haired cat named Fen holding a wooden latch with one paw, protecting the person inside without understanding that protection has become confinement. The cat is alert, conflicted and gentle underneath the tension, never a snarling villain. The paw visibly presses on the latch with believable weight and contact. Keep the windswept red fur made of dry marker flecks, the worn wood and the quiet human presence behind the door. Chinese hand-drawn marker and gouache, ink speckles, granular washed pigment, warm paper, asymmetrical composition, large quiet areas, muted charcoal and gray-blue with restrained red.
--style raw --ar 16:9 --sd --no monster, horror, battle pose, evil eyes, 3d render, glossy fur, cinematic rim light, anime, text, watermark
```

### C. 游：从抢先回应到先听清

用途：游的角色时间线，表现变化而非重复“可爱猫咪”。

```text
[REFERENCE_URLS]
The same small black cat from the reference, sitting beside a closed door and listening before answering. One ear turns toward the sound; the raised paw hesitates instead of rushing forward. A subtle emotional shift from anxious vigilance to chosen response. Keep the cat's recognizable dry-ink silhouette and the half-jade pendant physically resting against its chest, attached by a simple cord, never floating as a separate sticker. Hand-drawn Chinese marker and gouache, broken dry strokes, rice-paper grain, ink flecks, quiet negative space, muted gray-blue and moss green.
--style raw --ar 4:3 --sd --no cute sticker, floating pendant, extra tails, glossy digital painting, 3d render, anime, text, watermark
```

### D. 慢关：鼠衔绳、游系绳、忿托石

用途：玩法规格图。先保证三个动作和物件关系清楚，再考虑山水的装饰。

```text
[REFERENCE_URLS]
A cooperative scene beside a weathered stone marker in shallow mountain water: a tiny mouse brings a rope end through a low opening, a small black cat ties the rope at a reachable branch, and a red long-haired cat braces and lifts a heavy stone slab. Three distinct readable actions, believable contact, weight and scale; the rope is continuous and physically touches the mouse, paws and stone. Chinese narrative marker and gouache, dry brush edges, granular washes, scattered ink dots, rice paper, muted gray-blue water and moss green, asymmetrical composition, clear quiet space reserved for a few interaction markers.
--style raw --ar 16:9 --sd --no floating objects, disconnected rope, modern game UI, 3d render, glossy digital painting, cinematic lighting, text, watermark
```

### E. 上行肉鸽山图：先有路径，再有山形

用途：地图构图研究，不直接生成可点击节点。节点、连线和碰撞仍由程序完成。

```text
[REFERENCE_URLS]
A single continuous mountain ascent in layered Chinese marker and gouache, viewed as a gentle oblique landscape. A narrow trail begins at the lower center and climbs through five distinct resting places, a small sheltered shop, a final closed gate, then the summit. Paths only travel upward and merge without backtracking or X-shaped crossings. Leave clear breathing room around each resting place for programmatic markers. Dry marker contours, stippled trees, granular gray-blue and moss-green washes, warm paper, asymmetrical mountain silhouettes, generous negative space, hand-drawn imperfections.
--style raw --ar 4:3 --sd --no symmetrical fantasy map, modern game interface, labels, icons, text, roads going downhill, intersecting paths, 3d render, glossy digital painting, watermark
```

注意：生成图里若出现错误路径，不能用“好看”掩盖拓扑错误。正式路网继续以 `route-model.ts` 为准。

### F. 时间线原画：章节插图，不是第二层卡框

用途：章节标题 → 大幅原画 → 少量文字。不要生成规则卡框、属性栏或伪文字。

```text
[REFERENCE_URLS]
A full-page narrative illustration for a quiet chapter about a cat learning that listening is different from immediately answering. A small black cat and a human presence share the same domestic space but are separated by a door edge; one ordinary object tells the story. Preserve the original dry marker flecks, granular gouache, rice-paper texture and slightly abstract forms. Compose with a large expressive image area and a separate calm area for later typesetting, but include no frame and no writing. Muted gray-blue, moss green, charcoal, one restrained vermilion detail, generous negative space.
--style raw --ar 4:3 --sd --no trading card frame, border ornament, game statistics, interface panel, text, letters, logo, glossy digital painting, 3d render, watermark
```

### G. 抽象猫神与世界观碎片

用途：延续画师的墨点抽象形象，不重新设计成写实雕塑。

```text
[REFERENCE_URLS]
An ancient cat spirit suggested by clustered ink dots and dry marker marks, half emerging from the paper and half disappearing into silence. Abstract, poetic, slightly strange, with recognizably hand-placed speckles and broken gouache washes rather than smooth vector shapes. Preserve the asymmetry and accidental-looking ink flecks of the original artist. Warm light paper, charcoal, moss green, faint gray-blue, sparse mineral-yellow accents, generous empty space. The image itself may carry an irregular hand-drawn ornamental rhythm, but no rectangular card frame.
--style raw --ar 3:4 --sd --no realistic statue, polished 3d sculpture, symmetrical corporate icon, vector logo, modern flat design, text, watermark
```

### H. 手绘 UI 小件：先做纸上的母版，再程序切图

用途：少量地图、暂停、目录、上下页图标。Midjourney 输出不等于透明 PNG，需要后续人工或管线切图。

```text
[REFERENCE_URLS]
A small family of hand-drawn navigation marks painted on one warm rice-paper sheet: a closed door, an open door, a listening ear, two gentle knocks, a curled cat tail, a mountain path, a closed book and an open book. Each mark is separate, sparse and readable at small size, using the same dry marker and granular gouache language as the reference. Irregular ink flecks, muted charcoal and moss green, ample space between marks, no polished icon-pack symmetry.
--style raw --ar 1:1 --sd --no text, letters, numbers, modern flat UI, glossy icons, 3d icons, gradients, drop shadows, rectangular app buttons, watermark
```

## 五、局部编辑模板：只在 Edit Model 中使用

### 1. 玉饰与猫颈重新连成一体

选中玉饰、绳子和与猫胸相接的局部，不要整图重抽：

```text
Rebuild the simple cord and the contact between the half-jade pendant and the cat's chest. The pendant rests naturally against the fur with believable weight, partially tucked into the dry-ink silhouette. Match the original pale mineral color, dry marker edges and gouache grain. Preserve every other part of the image, including the cat silhouette, composition, paper texture, lighting and all surrounding brush marks. Do not beautify or modernize the original.
--style raw
```

### 2. 改掉贴纸感，保留原构图

```text
Integrate the selected figure into the original painting through shared dry brush edges, overlapping ink flecks, contact shadows made of sparse pigment, and the same rice-paper grain. Keep the original silhouette and pose. Do not add glossy shading, realistic rendering, a new outline, or a separate sticker border. Leave all unselected areas unchanged.
--style raw
```

### 3. 扩成横幅，不裁掉角色和关键物件

用 outpainting 向左右扩展，而不是把 4:3 原图硬裁成 16:9：

```text
Extend the original rice-paper painting sideways into a quiet mountain environment. Continue the exact dry marker strokes, granular gouache washes, muted gray-blue and moss-green palette, irregular ink flecks and negative space. Preserve the original figures, objects, scale and central composition unchanged. Add only restrained environmental context; no new characters, no new focal point, no modern lighting, no text.
--style raw --ar 16:9
```

### 4. 删除多余尾巴、浮件或现代物件

```text
Remove only the selected extra object and reconstruct the underlying paper and brush marks with the same sparse ink and gouache texture. Keep all other silhouettes, colors, composition and unselected brushwork unchanged. Do not redraw the whole image.
--style raw
```

## 六、建议的筛选与落地流程

1. **一组只验证一个问题。** 例如先看游的玉饰是否连体，再看忿的爪是否压住门闩，不要同组同时改风格、角色、构图和 UI。
2. **SD 出小样。** 每组保留“最接近原作”与“最精致但偏题”的对照，方便和原画师讨论为什么选它。
3. **原画师确认材质。** 尤其检查墨点大小、干笔边缘、水粉颗粒、留白和抽象程度；清晰度高不等于还原。
4. **HD 只做入选稿。** 将最终图、参考图、提示词、模型版本、日期和人工修改记录一起保存。
5. **进入既有美术管线。** 需要切图、透明化、压缩或生成动画时，先读 `AI_Art_Pipeline_Runtime.md`，不要更换其中的模型路径或 API Key。
6. **游戏中先做一个 playable 小样。** 检查真实场景里的比例、点击位置、文字留白和原作是否协调，再批量铺开。

生成图是创作候选，不称为“原画师清稿”。最终卡框、字体和按钮排版在程序里完成；Midjourney 不负责生成可读中文 UI。
