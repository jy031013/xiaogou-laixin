# SDD ledger — plan: docs/superpowers/plans/2026-12-11-line-dogs.md

- Pre-flight: Task 1 produces manifest v2 and classic outfits consumed by Task 2 icons and Task 3 previews; preserve interfaces.
- Ruling: no Git metadata exists — execute in the explicitly opened project and keep a source baseline in `/tmp/lulu-line-dogs-baseline`; no worktree, init, or commits.
- Ruling: CSS, copy and generated assets are reversible appearance changes — verify visually and through existing checks; new tests focus on resource integrity and update safety.
- Baseline: `node --test web/tests/assets.test.mjs`: 9 passed, 0 failed.
- Task 1: in progress.

- Task 1: complete. Rebuilt Resources + web assets; 12 focused resource/catalog tests pass. All sources are 21 transparent dog GIFs, no character sounds.
- Task 2: branding, icons and upstream-update guard implemented; validation in progress.
- Task 3: web preview shows transparent 小鸡毛 and new palette; native styles implemented.
- Ruling: room focus rendering hardcoded upstream `tool_F01` — use the existing manifest focus pool so 小白 can read; no protocol change.
- Ruling: keep engine prank tests with a synthetic fixture rather than shipping absent/misleading artwork; update catalog-specific tests for the approved smaller collection.
- Mac build investigation: system CLT has a 2024 private PackageDescription interface paired with a 2025 library, and duplicate SwiftBridging module maps. Package.swift restored; attempting temporary VFS-only compiler workaround, no system files changed.
- Full web test initial unrestricted run: 358 passed, 30 failed, 3 cancelled. Appearance/catalog failures addressed; two unchanged networking timeouts and AbortSignal timer cancellation under Node 23 remain under investigation. Windows-only suite not in delivery scope.

## 最终验证（2026-12-11）

- Task 2: complete. 两端显示名、图标、21 表情、7 双人互动已替换；原作者更新检查与安装被拦住，私用更新说明已修正。
- Task 3: complete. 浏览器确认小鸡毛/小白切换、奶白金黄界面和窄窗布局；Mac 内置截图确认小白与最终面板。截图：`docs/line-dogs-preview.png`。
- Task 4: complete. `bash scripts/build_private_mac.sh` 从源码生成 App，`codesign --verify --deep --strict` 和两份 ZIP 完整性检查通过。
- Mac 核心测试：3458 passed, 0 failed。编译与运行日志：`/tmp/line-dog-native-tests-build.log`、`/tmp/line-dog-native-tests-run.log`。
- 本次换肤验收：134 passed, 0 failed（资源、双人互动、客厅、表情搜索、消息与协议向量等）。日志：`/tmp/line-dog-acceptance.log`。
- 桌面网页完整用例（排除 Windows 专属文件）：351 项，346 passed、2 failed、3 cancelled。日志：`/tmp/line-dog-web-desktop-final.log`。
- 两项失败：`net.channel.test.mjs` 的 Web Locks 等待超时；`net.socket.test.mjs` 的无 WebSocket 回退连接超时。均已在改动前源码快照复现，日志 `/tmp/line-dog-baseline-locks.log`、`/tmp/line-dog-baseline-socket.log`。
- 三项取消：`net.weather.test.mjs` 的 fetchCurrent、scheduler、createLocalStore；Node 23 中测试等待的超时信号未保持事件循环，原快照同样复现。日志 `/tmp/line-dog-baseline-weather.log`。未改动这些无关网络逻辑。
- 共享向量仅更新 `stickers` 与 `stickerSearch` 的默认排列预期；消息、加密、配对及读写协议向量不变。
- 独立审阅：无 Critical/Important 遗留；对比度、更新文案与应用标题反馈已修正，并经审阅者复核。
- 交付：`dist/LuluPet.app`（18 MB）、`dist/LuluPet.zip`（7.2 MB）、`dist/web/`（190 文件，4.6 MB）、`dist/小狗来信-web.zip`（3.5 MB）。静态分发目录与网页源码一致，仅版本戳不同。
- 全程未部署云端服务，未使用真实配对码发送消息。实际两台设备配对与公网托管留给用户配置时验证。
- Ruling: 使用项目本地构建脚本与 VFS 映射绕过当前 CLT 安装残留；系统未修改。新 SDK 的定位 API 加编译器条件，旧 SDK 继续用原有 CLGeocoder。代价：当前安装包仅本机 Apple Silicon 架构、ad-hoc 签名，无 Apple 公证。
- Ruling: 已有上游网络测试在当前 Node 23 下失败，保留原通信代码并披露基线复现；不为换肤扩大功能修改。
- Deferred minors: 无未处理的审阅建议。


## 平台与旧素材清理（2026-12-11）

- 按用户追加要求移除旧角色 GIF/语音/演示，Windows、Linux、手机云推送与发布辅助文件。首批 447 项约 865 MiB，项目外临时备份在 `/tmp/lulu-cleanup-backup-20261211`；后续删除的网页适配文件亦备份于其中。
- 仅保留 Mac 与桌面网页；网页保留本地通知、离线缓存、桌宠小窗与 PiP。移除 Windows 桥接和手机推送引用，更新私用帮助页与 README 上游署名。
- `lulu/lumei`、包标识与数据存储键继续用于现有通信和本地数据兼容。
- README 明确本项目为 https://github.com/richardzhuang0412/LuluConnect 的线条小狗版本，保留 Richard Zhuang 与 MIT 署名。
- 项目目录已改名为 `/Users/yangyifei/Desktop/小狗来信`。
- 资源从保留的源 GIF 重新生成成功；Mac 重新打包成功，codesign 和两个 ZIP 完整性检查通过。
- 本轮验收 85 passed、0 failed；原生核心 3458 passed、0 failed。日志：`/tmp/dog-cleanup-acceptance.log`、`/tmp/dog-cleanup-core.log`。
- 完整网页套件 316 项：311 passed、2 failed、3 cancelled；仍是上文已在修改前快照复现的 Node 23 网络/事件循环问题，没有新增失败。日志：`/tmp/dog-cleanup-web-final.log`。
- 浏览器实际检查首次入口、单人模式与设置页成功，角色为小鸡毛/小白，未见手机推送设置。
- 只读复核发现的测试 App 旧路径已改为 `/Applications/小狗来信.app`，已纳入范围检查。
- 当前交付：`dist/小狗来信.app`、`dist/小狗来信-mac.zip`、`dist/web/`（183 文件）、`dist/小狗来信-web.zip`。重新生成网页暂存目录，确认无已删除平台文件残留。


## 待机形象选择与免费网页托管（2026-12-11）

- 用户选定小鸡毛 A3（music.gif 第 10 帧）与小白 B4（music-dance.gif 第 12 帧）。idle 改为这两帧的 3.2 秒微呼吸，quiet 同步静帧，其余动作不变。
- 资源重新生成，VERSION 更新为 0.28.1，Mac 安装包和网页 ZIP 已重新打包。
- 资源、相对导入、项目范围及静态安全检查 17 passed、0 failed，日志 `/tmp/dog-idle-release-tests.log`。独立只读复核确认源 GIF、Resources、网页精灵表、打包 App 一致。
- 用户最终选择 Cloudflare Pages 免费版。发布目录 dist/web 共 184 个文件、约 4.5 MiB，包含沿用现有 CSP 的 _headers；ZIP 完整性检查通过。
- 当前 Cloudflare 尚未登录，正在启动官方 Wrangler OAuth，仅申请 account:read、user:read、pages:write 与 offline_access；未创建或发布云端站点。


### Cloudflare 正式发布完成（2026-12-11）

- Cloudflare Pages 项目：xiaogou-laixin，production branch 为 main，免费静态托管。
- 正式网址：https://xiaogou-laixin.pages.dev/ ；本次部署：https://e92df463.xiaogou-laixin.pages.dev 。
- 发布 v0.28.1，共上传 183 个静态文件及 _headers。登录授权为 User Read、Account Read、Pages Write、Background Access，没有申请 Workers 写权限。
- 新版 Wrangler 首次将 Pages 创建委派给 Workers，因仅授权 Pages 而失败；清理自动生成的 my-worker 配置，按 CLI 指引使用经典 Pages 创建后成功。没有扩大授权范围或开通付费服务。
- 浏览器实际验证生产网址、单人小鸡毛 A3、小白 B4 切换，以及设置中的 v0.28.1；未向作者中转发送测试消息。
- HTTP 检查：正式网址、version.json、assets/manifest.json 返回 200；线上版本和资源清单与本地发布包 SHA-256 一致；CSP 与 X-Robots-Tag 生效。
- README 已补充站点网址和重复部署命令；web/_headers 保存与本次发布一致的响应头。国内网络可用性尚未实测。
