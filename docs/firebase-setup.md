# 小狗来信 · 以后使用自己的 Firebase

当前默认沿用作者中转 `https://relay.richzlulupet.com`，本地使用不需要创建 Firebase。本说明供以后主动切换时使用，仅涉及 macOS 14+ App 和桌面网页版。

随网页附带的操作说明在 [帮助页](../web/help.html#firebase)（`web/help.html#firebase`）。帮助页与本文的完整 rules 由 `web/tests/help.test.mjs` 检查保持一致。网页部署到哪里，帮助页就跟随那份网页，不依赖原作者网站。

## 1. 创建项目与实时数据库

只需一个人操作，再把数据库地址私下发给另一半。

1. 打开 [Firebase 控制台](https://console.firebase.google.com)，登录自己的 Google 账号并创建项目；不需要开启 Google Analytics。
2. 找到 **Realtime Database**，创建数据库；不要选择 Firestore Database。
3. 选择数据库位置，以锁定模式启动，然后进入 **Rules / 规则**。
4. 两端日常使用时都需要能够连接自己的 Firebase；网络无法连接时，可继续使用作者中转。

## 2. 配对规则

只使用两人配对时，可以将规则编辑框全部替换为以下内容，再点 **Publish / 发布**：

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "pairs": {
      "$code": {
        ".read": "$code.matches(/^[A-HJ-NP-Z2-9]{24}$/)",
        ".write": "$code.matches(/^[A-HJ-NP-Z2-9]{24}$/)",
        "messages": {
          ".indexOn": ["ts"],
          "$id": {
            ".validate": "newData.hasChildren(['from','kind','ts']) && newData.child('ts').isNumber() && newData.child('ts').val() <= now + 86400000 && (!newData.child('text').exists() || (newData.child('text').isString() && newData.child('text').val().length <= 500)) && (!newData.child('stickerId').exists() || (newData.child('stickerId').isString() && newData.child('stickerId').val().length <= 64)) && (!newData.child('outfit').exists() || (newData.child('outfit').isString() && newData.child('outfit').val().length <= 64)) && (!newData.child('remind').exists() || (newData.child('remind').isString() && newData.child('remind').val().length <= 64)) && (!newData.child('answer').exists() || (newData.child('answer').isString() && newData.child('answer').val().length <= 64))"
          }
        }
      }
    }
  }
}
```

规则默认禁止根路径读写，仅允许符合格式的配对路径；消息必须包含 `from`、`kind`、`ts`，时间和短字段有长度或类型限制。配对码相当于访问钥匙，只私下分享。

## 3. 配对与群的完整规则

如果也要使用群客厅，整段替换为下面的规则，再发布。`pairs` 部分保持不变，额外允许现有群协议需要的路径：

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "pairs": {
      "$code": {
        ".read": "$code.matches(/^[A-HJ-NP-Z2-9]{24}$/)",
        ".write": "$code.matches(/^[A-HJ-NP-Z2-9]{24}$/)",
        "messages": {
          ".indexOn": ["ts"],
          "$id": {
            ".validate": "newData.hasChildren(['from','kind','ts']) && newData.child('ts').isNumber() && newData.child('ts').val() <= now + 86400000 && (!newData.child('text').exists() || (newData.child('text').isString() && newData.child('text').val().length <= 500)) && (!newData.child('stickerId').exists() || (newData.child('stickerId').isString() && newData.child('stickerId').val().length <= 64)) && (!newData.child('outfit').exists() || (newData.child('outfit').isString() && newData.child('outfit').val().length <= 64)) && (!newData.child('remind').exists() || (newData.child('remind').isString() && newData.child('remind').val().length <= 64)) && (!newData.child('answer').exists() || (newData.child('answer').isString() && newData.child('answer').val().length <= 64))"
          }
        }
      }
    },
    "groups": {
      "$gid": {
        ".read": "$gid.matches(/^[a-z2-7]{32}$/)",
        ".write": "$gid.matches(/^[a-z2-7]{32}$/) && (!data.child('meta').child('closed').exists() || !newData.exists())",
        "meta": {
          "name": {
            ".validate": "newData.hasChildren(['at','n','c']) && newData.child('at').isNumber() && newData.child('n').isString() && newData.child('c').isString() && newData.child('c').val().length <= 1024"
          },
          "closed": {
            ".validate": "newData.hasChildren(['at']) && newData.child('at').isNumber()"
          },
          "$other": { ".validate": false }
        },
        "members": {
          "$slot": {
            ".validate": "$slot.matches(/^m[1-8]$/) && newData.hasChildren(['k','at','n','c']) && newData.child('k').isString() && newData.child('k').val().matches(/^[a-z2-7]{16}$/) && (!data.exists() || data.child('k').val() === newData.child('k').val()) && newData.child('at').isNumber() && newData.child('n').isString() && newData.child('c').isString() && newData.child('c').val().length <= 4096"
          }
        },
        "presence": {
          "$slot": {
            ".validate": "$slot.matches(/^m[1-8]$/) && root.child('groups').child($gid).child('members').child($slot).exists() && newData.hasChildren(['lastSeen','n','c']) && newData.child('lastSeen').isNumber() && newData.child('c').isString() && newData.child('c').val().length <= 4096",
            "room": {
              ".validate": "newData.hasChildren(['n','c']) && newData.child('c').isString() && newData.child('c').val().length <= 1024"
            }
          }
        },
        "read": {
          "$slot": {
            ".validate": "$slot.matches(/^m[1-8]$/) && root.child('groups').child($gid).child('members').child($slot).exists() && newData.hasChildren(['ts']) && newData.child('ts').isNumber()"
          }
        },
        "messages": {
          ".indexOn": ["ts"],
          "$id": {
            ".validate": "newData.hasChildren(['from','ts','kind','n','c']) && newData.child('from').isString() && newData.child('from').val().matches(/^m[1-8]$/) && newData.child('kind').val() === 'sealed' && newData.child('ts').isNumber() && newData.child('ts').val() <= now + 86400000 && newData.child('c').isString() && newData.child('c').val().length <= 8192"
          }
        },
        "$other": { ".validate": false }
      }
    }
  }
}
```

群最多 8 个成员位置。群名、昵称、消息和客厅位置在设备上加密后写入；成员位置不能被其他密钥覆盖，关闭的旧群不能继续写入。协议细节见 [group-protocol.md](group-protocol.md)。

规则允许持有配对码或群码的人访问相应数据，不使用账号登录隔离这些路径。不要公开配对码、群邀请或数据库地址。

## 4. 复制数据库地址

在数据库的 **Data / 数据** 页复制实际数据库地址，不要复制浏览器地址栏里的控制台网址。数据库地址以 `https://` 开头，主机以 `firebaseio.com` 或 `firebasedatabase.app` 结尾。两个人必须填写同一个地址。

## 5. 在两端切换连接

- **Mac**：菜单栏 🐾 → 设置 → 通用，将服务器改为“高级：自己的 Firebase”，填写数据库地址。一个人生成 24 位配对码并发给另一半，另一半填入同一个码；情侣模式分别选择小鸡毛和小白。
- **桌面网页版**：设置 → 连接 → 改连接设置，选择“高级：自己的 Firebase”，填写同一个数据库地址和配对码，两个人各选一个座位。配对码可由 Mac 生成，也可在 [帮助页的生成器](../web/help.html#firebase-code) 本地生成。

两端都保存后才能互通。中转的 `R1-` 配对码不能作为 Firebase 的 24 位配对码使用。切换不会把中转消息自动搬到自己的数据库，本地已有记录仍保留。

群不会跟着配对一起搬家。要使用自己的 Firebase，需要在群设置里重新建群，选择自己的 Firebase 并分享新邀请；邀请中包含数据库地址。详见 [帮助页的群说明](../web/help.html#firebase-group)。

## 6. 网页托管与数据库是两回事

桌面网页可部署到静态托管平台提供的 HTTPS 地址，无需购买自己的域名。托管网页不会自动切换通信后端；也可以托管网页后继续用作者中转。

项目已有 `scripts/deploy_web.sh` 用于自己的 Firebase Hosting。选择执行前需自行准备 Firebase 项目和登录信息；本地预览不部署、不创建云端服务。

## 兼容约定

消息字段只增加可选项，不改名或删除现有字段，不禁止未知字段。保留 `pairs` 和 `groups` 的路径及时间单位；完整约定见 [upgrade-compat.md](upgrade-compat.md)。
