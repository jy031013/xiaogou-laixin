# 小狗来信

这是 [LuluConnect](https://github.com/richardzhuang0412/LuluConnect) 的**线条小狗版本**，角色为小鸡毛和小白，供两个人私下使用。原项目作者为 Richard Zhuang，代码继续遵循 [MIT 协议](LICENSE)，保留原作者版权声明。

本版仅支持 **macOS 14+ 桌宠与桌面网页版**。保留配对、串门、消息、表情、小工具和群客厅；每个角色提供一套基础形象、21 个表情和 7 段双人动画。素材来源与逐文件记录见 [assets/line-dogs](assets/line-dogs/README.md)，素材不适用代码的 MIT 协议，详见 [NOTICE.md](NOTICE.md)。

## Mac 本地构建与安装

需要 macOS 14+、Xcode Command Line Tools 和 Swift。在项目根目录运行：

```sh
bash scripts/build_private_mac.sh
```

构建产物为 `dist/小狗来信.app` 和 `dist/小狗来信-mac.zip`。退出已运行的 App，解压后将 `小狗来信.app` 拖进「应用程序」，再打开“小狗来信”。当前安装包为本机架构，使用本地 ad-hoc 签名，未经 Apple 公证；首次打开如被系统阻止，可在「系统设置 → 隐私与安全性」中允许打开。

私用版已关闭原作者的自动更新。以后更新请重新本地构建，退出 App 后用新包替换旧包。配对设置和本地记录保存在 App 包之外。

## 桌面网页本地预览

在项目根目录运行：

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory web
```

在桌面浏览器打开 <http://127.0.0.1:4173>。本机地址只能在这台电脑使用；另一台电脑可以各自启动一份，也可以以后将静态文件托管到 HTTPS 网站。

网页由 `web/` 下的静态文件组成。不需要购买自己的域名，静态托管平台可以提供 HTTPS 地址。网页托管与消息中转独立：托管这份网页不会改变默认中转地址，也不会创建自己的中转服务。已有的 `scripts/deploy_web.sh` 用于部署到自己的 Firebase Hosting；本地构建和预览不执行部署。

帮助说明随网页保存在 [web/help.html](web/help.html)，可从网页设置里的“帮助 / 常见问题”打开。

当前使用 Cloudflare Pages 免费静态托管，访问地址：**https://xiaogou-laixin.pages.dev/**。后续重新部署已生成的网页资源：

```sh
source scripts/lib/web_build.sh
web_stage dist/web "$(cat VERSION)"
npx --yes wrangler@4.173.1 pages deploy dist/web --project-name xiaogou-laixin --branch main
```

首次使用需要登录 Cloudflare。`web/_headers` 保留现有 CSP、禁止索引和缓存策略。页面网址可供知道链接的人访问，`noindex` 不构成访问控制；配对码仍只私下分享给另一半。


## 两个人开始使用

两个人各选小鸡毛或小白，一个人生成配对码，另一个人粘贴同一个配对码。配对码只私下分享给另一半。也可以先选“一个人”模式，之后再配对。

当前沿用原项目作者提供的中转：`https://relay.richzlulupet.com`。本版不运营自己的中转；连接协议、端到端加密与内部角色标识保持原样。

以后需要自己的数据库时，按 [Firebase 配置说明](docs/firebase-setup.md) 创建 Realtime Database，再在两端选择“高级：自己的 Firebase”。中转的 `R1-` 配对码与 Firebase 模式的 24 位配对码不同，切换时需要重新生成并分享。旧中转记录不会自动迁到 Firebase。

## 素材与验证

源 GIF、固定来源提交和 SHA-256 记录在 [assets/line-dogs](assets/line-dogs/README.md)。重建资源、使用说明和验证范围见 [私用版说明](docs/line-dogs.md)；更新兼容约定见 [upgrade-compat.md](docs/upgrade-compat.md)。

```sh
node --test "web/tests/**/*.test.mjs"
swift run LuluCoreTests
```

测试使用本地假服务，不向真实配对、群或作者中转发送测试消息。


本轮清理验收 85 项、原生核心 3458 项通过。当前 Node 23 下完整网页套件仍有上游原有的 2 项网络超时失败和 3 项取消；本机 Command Line Tools 的兼容构建说明见 [私用版说明](docs/line-dogs.md)，完整验证记录见 [实施记录](docs/superpowers/plans/2026-12-11-line-dogs-progress.md)。
