# 空裂：游渡

《空裂：游渡》Web playable。玩家作为观察者，在空裂后的两界与五处心结中，通过痕迹、物件和回应，逐步理解这里发生了什么。游、渡的名字及关系留到最终重逢揭示。

**[当前 playable](https://biaowww.github.io/konglie-youdu/fusion/)** · [三轨试听](https://biaowww.github.io/konglie-youdu/fusion/listening.html)

## 单一事实来源

- 本地项目根：`/Users/wvngbvao483/offcircle_dev/konglie-youdu`。
- 源码仓：`https://github.com/biaowww/konglie-youdu`，默认分支 `develop`。
- 新功能从 `develop` 切 `feature/<主题>`，验收后合回，不按 AI 平台或试验建立新仓库。
- `preview` 仅存放静态发布产物；`main`、`v1-playable` 和其他分支保留历史。
- 旧 worktree 和未提交草稿保存在本地 `.worktrees/`；旧预览仓已备份，删除操作需要 `delete_repo` 授权，备份已通过实际恢复检查。

详见 `docs/PROJECT_SSOT.md` 与 `docs/PUBLISHING.md`。旧 V1 根链接保留：`https://biaowww.github.io/konglie-youdu/`。

## 本地开发

```bash
cd app
npm install
npm run dev -- --host 127.0.0.1 --port 7434 --strictPort
```

打开 `http://127.0.0.1:7434/art-reboot.html`。正式 playable 的源码入口为 `app/src/art-reboot/main.ts`。

## 构建与验收

```bash
npm --prefix app run build
npm --prefix app run lint
npm --prefix app run preview -- --host 127.0.0.1 --port 7434 --strictPort
```

另开终端，在项目根执行：

```bash
GAME_URL=http://127.0.0.1:7434/art-reboot.html \
QA_OUTPUT=/tmp/youdu-check \
node qa/mountain-pass/check.mjs
```

该脚本覆盖五条路线、桌面与触控、五关、终关、最终揭示、收藏与重开。补充检查：

```bash
GAME_URL=http://127.0.0.1:7434/listening.html node qa/mountain-pass/listening-check.mjs
GAME_URL=http://127.0.0.1:7434/art-reboot.html node qa/mountain-pass/folio-check.mjs
node tools/route-research.mjs
```

## 目录

- `app/`：Vite + TypeScript 工程与网页派生资产。
- `docs/`：当前设计、SSOT、验收与发布约定。
- `qa/`：可复跑的验收脚本、报告与实图，不含浏览器临时档。
- `tools/`：资产、路网和发布工具。

玩法与 GUI 使用主创提供的墨点参考，叙事保留具体 CG；地图以墨线表示真实路径。道具只提供通用观察辅助、收藏与路线信息，不再要求玩家先学会某一关。时间线按阶段与角色组织，每个阶段允许多个事件。

原画与 AI 原始候选沿用 Drive 的分类目录，原画只读；不再为单个模型或一次试验新建项目。生成图、程序音频和 Web 原型均不冒充人工定稿或 Godot 工程。
