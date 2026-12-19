# 小狗来信 · 两人私用版

角色为小鸡毛与小白，支持 macOS 14+ 和桌面网页版。保留原项目的配对、串门、消息、小工具及客厅功能；本版提供 21 个表情、7 段双人动画，每个角色一套基础形象。没有对应素材的跑步、天气与换装使用现有基础动作回退。

## Mac

安装包在 `dist/小狗来信-mac.zip`，解压后将 `小狗来信.app` 拖到「应用程序」。应用显示名称为“小狗来信”。目前安装包为本机架构 Apple Silicon，使用本地 ad-hoc 签名，未进行 Apple 公证。

两个人各选一个角色，一个人生成配对码，另一个人粘贴。同一个配对码只发给另一半。

私用版已关闭原作者应用更新，菜单的“私用版本说明…”会说明本地更新方式。以后更新请退出 App，再用我们自己构建的安装包替换旧版。

重新构建：

```sh
bash scripts/build_private_mac.sh
```

脚本使用已有 Swift 模块和原打包脚本。当前 Mac 的 Command Line Tools 安装中有旧模块文件残留，脚本通过仅限本次编译的临时文件映射避开重复定义，不改系统文件。对于使用较旧 SDK 的编译器，定位继续使用项目已有的 CLGeocoder 回退。

## 网页本机预览

在项目根目录运行：

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory web
```

浏览器打开 http://127.0.0.1:4173 。`localhost` 是本机地址，只能在运行该命令的电脑上使用；给另一半远程使用需要部署网页，或者在另一台电脑也启动一份。

可部署静态文件已经整理在 `dist/web/`，压缩包为 `dist/小狗来信-web.zip`。

不需要购买自己的域名。当前已部署至 Cloudflare Pages 免费版：https://xiaogou-laixin.pages.dev/ 。静态网页与消息中转独立，消息仍沿用原作者中转。大陆网络直连情况需要在实际使用网络中验证。

## 通信与以后切换 Firebase

当前继续使用原作者的 `https://relay.richzlulupet.com`。协议、端到端加密和内部角色标识保持原样；显示名称的修改不会改变配对格式。

以后切换自己的 Firebase：按 [Firebase 配置指南](firebase-setup.md)创建数据库，在两端的连接设置里选“高级：自己的 Firebase”，填入同一个数据库地址，重新生成并分享该模式的配对码。中转的 `R1-` 配对码与 Firebase 模式的配对码不同，不直接复用。旧中转聊天记录不会自动迁到 Firebase。

## 素材与重建

原始 GIF、逐文件来源与 SHA-256 保存在 [assets/line-dogs](../assets/line-dogs/README.md)，仅用于你们两人私用。原项目作者 Richard Zhuang 的 MIT 代码署名保留；素材不适用代码许可。

从源素材重建（需要 Python 与 Pillow）：

```sh
python3 tools/build_line_dog_sources.py
python3 tools/build_sprites.py
python3 tools/build_web_assets.py
python3 tools/make_icon.py
```

原角色语音未沿用；网页原有中性合成提示音保留。本版仅交付 macOS 14+ App 和桌面网页版。

## 验证说明

资源检查覆盖帧引用、文件哈希、透明素材来源、表情和工具动作映射。通信验证使用本地假服务，不向真实配对或作者中转发送测试消息。

本地构建与测试命令见 [README](../README.md)。
