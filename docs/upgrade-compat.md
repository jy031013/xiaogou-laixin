# 小狗来信 · 升级兼容约定

本版支持 macOS 14+ App 与桌面网页版。换肤保留原项目配对、串门、消息、小工具和群协议，不需要因显示名称或素材变化迁移用户数据。

## 保留的技术标识

- App 的包标识、二进制名、配置键与存储目录继续使用原有 `LuluPet` / `lulupet` 标识，不随外显名称“小狗来信”修改。
- 内部角色与座位为 `lulu` / `lumei`，显示为小鸡毛 / 小白；不要替换协议值。
- Mac 本地历史继续存放在 `~/Library/Application Support/LuluPet/<profile 或 default>/history.jsonl`；现有 UserDefaults 键和配置结构保持原样。
- 网页保留 `localStorage["lulupet.config"]`、`localStorage["lulupet.group"]` 等现有键；群配置不并入配对配置。
- Firebase 配对路径仍为 `/pairs/{pairCode}/messages/{pushId}` 与 `/pairs/{pairCode}/presence/{role}`。群协议见 [group-protocol.md](group-protocol.md)。

## 消息与本地记录

1. 字段只增不改：新增字段必须可缺省，不改已有字段名、类型或单位；`ts` 保持 Unix 毫秒。
2. 保留消息中的未知字段，不认识的消息类型继续记录，使用现有未知类型提示。
3. 发送时保留现有 schema 版本；缺省 `v` 仍按原规则读取，不因换肤改变。
4. 本地历史只追加，读取时跳过崩溃留下的半行，不能为迁移重写或截断记录。
5. 迁移只处理本地数据，不删除或改写远端消息。重新拉取的记录继续按消息 id 去重。
6. Firebase rules 保留对未知字段的容忍；配对与群规则见 [firebase-setup.md](firebase-setup.md)。

## 中转与加密

默认作者中转为 `https://relay.richzlulupet.com`，Mac 的 `HostedRelay.defaultURL` 和网页的 `RELAY_URL` 必须一致。以后改地址时，还需同步 `web/index.html` 与 `scripts/lib/web_build.sh` 中的 CSP。

- 中转配对码使用现有 `R1-` 格式，自己的 Firebase 使用 24 位配对码；两种格式不混用。
- 保留现有端到端加密、密钥派生、消息封装、presence 与群路由规则。
- 保留 WebSocket 连接与断线回退，以及现有心跳、退避和去重行为。
- 已失败的发送保留失败状态，由用户重发，不在恢复后悄悄补发。
- 切换通信后端需要两端使用相同设置；不自动迁移中转历史到 Firebase。

## 素材与显示回退

当前每个角色一套基础形象，表情与双人动作来自 [线条小狗素材](../assets/line-dogs/README.md)。角色名称、配色和素材清单的变更不改变消息协议。

- 表情 ID 只在画面含义一致时沿用，不将旧 ID 重新解释成另一种含义。
- 已移除表情不再出现在可选列表；读取旧收藏和历史时继续使用现有未知资源回退。
- 未知或已移除的造型按角色的默认形象显示，不要求对方拥有相同造型。
- 没有对应动画时沿用待机、开心或静帧等现有回退，不能引用已移除文件。
- 网页生成清单保留渲染器所需字段；Mac 与网页的表情 ID、含义和角色映射一致。

## 私用版更新

私用版不检查或安装原作者发布的 App 更新。修改根目录 `VERSION` 后，用 `bash scripts/build_private_mac.sh` 本地构建，退出 App 后替换旧包；不要求先初始化 Git 或提交。

网页更新由自己托管的静态文件决定。重新托管后按现有网页更新提示刷新，不将用户引导到原作者下载页。帮助入口始终打开同一份网页旁的 `help.html`。

## 验证

修改前后运行相关网页测试和 `swift run LuluCoreTests`，尤其保留现有消息解码、线格式、配对码、资源引用及假服务通信测试。不要通过改 golden fixture 来掩盖不必要的协议变化。

验证使用本地假服务，不向真实配对、群或作者中转发送测试消息。构建和网页本地预览见 [README](../README.md)，素材重建见 [line-dogs.md](line-dogs.md)。
