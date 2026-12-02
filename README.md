# 1000 亿分之一 · 无限抽卡版

[游戏](https://8cbca403.github.io/human-cards-unlimited/) · [管理后台](https://8cbca403.github.io/human-cards-unlimited/admin.html)

游戏与管理页面由 GitHub Pages 从 main 的 docs 目录发布。玩家中心和管理接口由独立的 Sites Worker 和 D1 数据库提供。主页的「玩家中心」支持注册、登录，以及手动备份和恢复当前浏览器的游戏进度。

管理员在后台查看或封禁玩家、设置公告、暂停开包，并为八种卡包配置稀有度权重。客户端在启动、回到窗口和游玩期间定时读取设置。抽卡和本机存档由浏览器执行。后台密钥通过服务端 ADMIN_KEY 注入。运行 node build.mjs 可在 server 目录中重建 Worker。

原作出自 Shenhu Xiaode 的 [100bcards.com](https://100bcards.com/)，本地版基于 [eric-thy/100bcards 的 original 目录](https://github.com/eric-thy/100bcards/tree/da1ece74f2b6e04dc1a7426f41a70a0375f6045f/original)。原游戏及素材保留原权利归属。