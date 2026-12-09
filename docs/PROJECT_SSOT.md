# 《空裂：游渡》单一事实来源（SSOT）

## 唯一入口

- 本地项目根：`/Users/wvngbvao483/offcircle_dev/konglie-youdu`。
- GitHub：`https://github.com/biaowww/konglie-youdu`。
- 集成主线：`develop`。日常功能从它切 `feature/<主题>`，验收后合回，不再为 AI 平台或单次试验建立仓库。
- `main`、`v1-playable` 及其他既有分支保留历史，不作为当前开发主线。
- `preview` 只存放静态发布产物，不编辑成另一套源码。

## 文件夹职责

| 位置 | 内容 | 修改规则 |
|---|---|---|
| `app/` | Web 源码、依赖清单和构建配置 | 当前唯一应用工程 |
| `app/public/assets/` | 网页使用的派生图片、字体与音频 | 由资产脚本生成，保留来源，不当作原画 |
| `docs/` | 当前设计、验收和发布约定 | 当前有效结论优先，旧稿标为历史 |
| `qa/` | 可复跑验收脚本、报告与实图 | 不把临时浏览器档写入仓库 |
| `tools/` | 资产处理、路网和发布工具 | 与当前源码同源维护 |
| `preview` 分支 | GitHub Pages 的静态文件 | 只由构建和发布流程更新 |

原画继续留在 Drive 的只读目录；AI 原始候选及调用 JSON 留在既有 `ProjectBreach/美术Art/` 分类目录。代码和构建产物不复制回 Drive。美术再按场景、角色、UI、叙事等文件夹组织，不按模型或 AI 平台分项目。

## 发布边界

- 正式 playable：`https://biaowww.github.io/konglie-youdu/fusion/`。
- 旧 V1 的根链接 `https://biaowww.github.io/konglie-youdu/` 保留，并保存它实际使用的历史静态文件。
- 两个旧预览仓 `konglie-youdu-preview` 与 `youdu-ink-preview` 已于 2026-12-08 按用户确认删除，不再承担源码或发布职责。`youdu-ink-preview` 的历史另存于主仓 `archive/ink-preview`，旧 `konglie-youdu-preview` 的历史另存于 `archive/konglie-youdu-preview`。
- 完整历史已备份到 `.worktrees/backups/konglie-youdu-all-refs.bundle`，通过 `git bundle verify` 与实际镜像恢复检查；删除前已取得 GitHub `delete_repo` 权限。
- 本地遗留 worktree 只作为历史或未提交文件的保存位置，统一收进项目根的 `.worktrees/`，不出现在工作区根目录的并列项目中。

## 当前叙事约定

玩家是观察现场的人，不是黑猫本人。开场只呈现黑猫、红猫、门后的人、空裂与五毒；游、渡的名字和关系只在最终重逢揭示。关卡文案以观察、证据和操作为主，收藏册也不能提前泄底。

## 当前美术约定

玩法使用完整、可读的场景与独立可动精灵，不以整幅程序符号替代美术；纪事使用较具体的叙事原画。红猫统一采用水彩长毛形象，火焰、绿色和其他明显不一致版本停用。开场定格漫画、最终重逢及已筛选的中段 GPT 动效保留。地图以真实路径为地形，不使用白色节点底盘；固定列层、连线收笔与手机卷轴高度共同避免节点和图标重叠。道具分为通用观察辅助、随身收藏与路线信息，不要求先学会关卡。卡牌使用无框纸本器物页，不再套原画纹饰。纪事使用从左到右的章节横轴，同一阶段的多个事件在时间节点上方叠放。接物与滑动消除先作为测试版独立原型，未经主创评审不替换正式五关。痴关按主创三张原画采用“追赶 CG → 灰白佛龛 → 原画灯海 → 同机位复色”，三种书形、高难度移位与同轮廓红猫干扰为当前评审候选。其他四关仍为 `Teaser · to be finished`。地图当前仅维持合法路网与基础阅读修复，横向卷轴、宣纸材质与图标体系尚未定稿。
