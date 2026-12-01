# 山中物志试验版

开发分支为 feature/ink-reliquary。公开预览在 https://biaowww.github.io/youdu-ink-preview/ink-lab/ 。发布仓库的 preview/ink-reliquary 分支仅向原站增加 ink-lab/ 子目录。

漫画第四格用已公开的城门画作为首帧，由火山方舟 doubao-seedance-2-5-260628 生成一段无声短片。原片 928×462、24 fps、4.04 秒。网页使用 H.264 快启版本，揭到第四格才载入，静帧保底，开启减少动态时由玩家手动播放。

六件物记有独立物图、背铭与拾得处。山脚赠猫像，各关可掉落对应旧物，两个歇脚点各有一件。既有路笺按关卡 ID 读入，新物志使用独立浏览器存储键。卡面插图为内置生图生成，卷草纹、断墨边与墨点界面参考纸本样稿重新绘制。卡背题记为游戏原创。

在 app 执行 npm run lint 与 npm run build。qa/art-reboot/check-reliquary.mjs 用 GAME_URL 指定已部署的预览，验证鼠标、模拟触屏、动效偏好、视频解码、卡片、保存和三关通关。
