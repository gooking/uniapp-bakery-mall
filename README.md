<div align="center">

<img src="static/brand/logo.png" width="96" alt="甜圈烘焙 Logo">

# 甜圈烘焙 · 蛋糕定制小程序

**基于 uni-app + Vue3 的烘焙 / 蛋糕定制全端应用，后端由 [api工厂](https://www.it120.cc/) 驱动。**
**无需自建服务器，克隆代码、替换专属域名和商户 ID 即可运行。**

[![GitHub stars](https://img.shields.io/github/stars/gooking/uniapp-bakery-mall?style=social)](https://github.com/gooking/uniapp-bakery-mall/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/gooking/uniapp-bakery-mall?style=social)](https://github.com/gooking/uniapp-bakery-mall/fork)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![uni-app](https://img.shields.io/badge/uni--app-Vue3-42b883.svg)](https://uniapp.dcloud.net.cn/)
[![api工厂](https://img.shields.io/badge/backend-api%E5%B7%A5%E5%8E%82-orange.svg)](https://www.it120.cc/)

[官网 it120.cc](https://www.it120.cc/) ·
[SDK 文档](https://www.it120.cc/) ·
[更多开源项目](https://www.it120.cc/help/uq920k.html) ·
[GitHub 镜像](https://github.com/gooking/uniapp-bakery-mall) ·
[码云镜像](https://gitee.com/javazj/uniapp-bakery-mall) ·
[GitCode 镜像](https://gitcode.com/gooking2/uniapp-bakery-mall)

</div>

> 如果这个项目对你有帮助，请点击右上角的 **⭐ Star** 支持一下，这是我们持续维护的最大动力。

---

## 目录

- [项目简介](#项目简介)
- [扫码体验](#扫码体验)
- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [配置专属域名和商户 ID](#配置专属域名和商户-id)
- [测试数据与克隆数据](#测试数据与克隆数据)
- [演示模式](#演示模式)
- [前端 SDK 使用方法](#前端-sdk-使用方法)
- [MCP 配置：让 AI 帮你写前端](#mcp-配置让-ai-帮你写前端)
- [多语言与脚本](#多语言与脚本)
- [目录结构](#目录结构)
- [api工厂开源项目大全](#api工厂开源项目大全)
- [参与贡献](#参与贡献)
- [交流与支持](#交流与支持)
- [开源协议](#开源协议)

---

## 项目简介

「甜圈烘焙」是一套面向烘焙店、蛋糕店的 uni-app 小程序前端，覆盖商品浏览、蛋糕定制、下单支付、会员权益等完整业务流程。

所有业务数据（商品、订单、用户、优惠券、积分、内容等）都来自 [api工厂](https://www.it120.cc/) 提供的 SaaS 后台，前端只需通过 SDK 调用接口，**不用写后端、不用买服务器**。

一套代码可发布到微信小程序、H5 等多个平台。

## 扫码体验

使用微信扫描下方二维码，即可在手机上体验小程序：

<div align="center">
  <img src="https://s3.omnigrabs.com/cichangelte/2026/12/01/97167c5c-e360-40bd-b104-6ac49188a3e9.png" width="220" alt="扫码体验">
</div>

## 功能特性

- **首页与分类**：Banner、分类导航、商品卡片、CMS 内容页、公告详情
- **蛋糕定制**：选款式、尺寸，选择取货时段，支持最小提前预订时长与每日截单时间，定制商品标价即定金
- **购物车与下单**：购物车、结算、支付、订单列表与详情、取货票据、退款、评价
- **门店与地址**：门店列表、收货地址管理（含地址选择器组件）
- **会员体系**：会员等级、余额与充值、优惠券、积分与积分明细、生日礼
- **个人中心**：资料设置、多语言切换（简体中文 / 繁体中文 / English）
- **演示模式**：后台没有数据时自动使用内置演示数据，可完整走通下单流程

## 技术栈

| 类别 | 说明 |
| --- | --- |
| 前端框架 | [uni-app](https://uniapp.dcloud.net.cn/)（Vue3） |
| 开发工具 | [HBuilderX](https://www.dcloud.io/hbuilderx.html) |
| 后端服务 | [api工厂](https://www.it120.cc/)（SaaS 后台 + 开放接口） |
| SDK | [`apifm-uniapp`](https://www.npmjs.com/package/apifm-uniapp) |
| 工具库 | dayjs |

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/gooking/uniapp-bakery-mall.git
cd uniapp-bakery-mall
```

国内网络可使用码云或 GitCode 镜像：

```bash
# 码云
git clone https://gitee.com/javazj/uniapp-bakery-mall.git
# GitCode
git clone https://gitcode.com/gooking2/uniapp-bakery-mall.git
```

### 2. 安装依赖

```bash
npm install
```

### 3. 运行

1. 打开 [HBuilderX](https://www.dcloud.io/hbuilderx.html)，选择 **文件 → 导入 → 从本地目录导入**，选中本项目目录。
2. 运行到微信小程序：**运行 → 运行到小程序模拟器 → 微信开发者工具**（需先安装微信开发者工具，并开启服务端口）。
3. 运行到浏览器：**运行 → 运行到浏览器**。

项目开箱即用。`config.js` 中已默认填入测试商户 ID `190`，不改任何配置就能看到效果。

## 配置专属域名和商户 ID

要连接你自己的后台数据，需要把项目中的专属域名（subDomain）和商户 ID 换成你自己的。

### 第 1 步：获取专属域名和商户 ID

1. 打开 [api工厂官网](https://www.it120.cc/)，注册并登录管理后台（免费会员即可体验）。
2. 在左侧菜单点击 **工厂设置 → 商户信息**。
3. 页面里可以看到 **商户 ID** 和 **专属域名**，直接复制。

> 专属域名默认是 32 位长度，可以在后台改成更短、更好记的名字。修改后，代码里也要同步替换。

### 第 2 步：修改 `config.js`

```js
// config.js
const config = {
  subDomain: '你的专属域名',   // 替换为后台「商户信息」中的专属域名
  merchantId: 你的商户ID,       // 替换为后台「商户信息」中的商户 ID（数字）

  // ……其余配置保持不变
}

export default config
```

当前仓库默认使用测试商户：

```js
subDomain: '190',
merchantId: 190,
```

`main.js` 会在启动时读取这两个值并初始化 SDK：

```js
WXAPI.init(config.subDomain)
WXAPI.setMerchantId(config.merchantId)
```

### 第 3 步：在后台配置系统参数

App 启动时会批量读取后台「系统参数」，用于控制商城行为：

| 参数 key | 说明 |
| --- | --- |
| `mallName` | 商城名称 |
| `slogan` | 口号 |
| `servicePhone` | 客服电话 |
| `serviceLink` | 客服链接（H5 使用） |
| `customGoodsId` | 定制蛋糕对应的商品 ID，商品标价即定金（所有款式定金相同） |
| `leadTimeHours` | 定制蛋糕最小提前预订小时数 |
| `slots` | 取货时段，逗号分隔，如 `10:00-12:00,14:00-16:00,16:00-18:00` |
| `dailyCutoff` | 每日截单时间，如 `16:00`（该时间之后，次日单截止） |

## 测试数据与克隆数据

为了让你不用从零录入数据，我们准备了一套现成的测试数据：

| 项目 | 值 |
| --- | --- |
| 测试商户 ID | `190` |
| 测试专属域名 | `190` |

### 直接使用测试数据

保持 `config.js` 里的 `subDomain: '190'`、`merchantId: 190` 不变，运行项目后即可读取测试商户 190 的商品、Banner、分类等数据。测试商户的数据只用于体验，请不要在上面写入你自己的业务数据。

### 克隆数据到你自己的商户

想用同一套数据做自己的店铺，可以把商户 `190` 的数据克隆到你自己的账号下：

1. 登录 [api工厂管理后台](https://www.it120.cc/)。
2. 使用后台的「克隆数据」功能，**源商户 ID 填 `190`**，将商品、分类、Banner 等数据克隆到你的账号。
3. 克隆完成后，按上一节的方法把 `config.js` 中的 `subDomain` 和 `merchantId` 改成你自己的值。
4. 在后台根据实际情况修改商品、价格和图片，应用端实时同步，无需改代码、无需重新发布。

## 演示模式

`config.js` 中的 `demoMode` 默认为 `true`：

- 后台没有商品或门店数据时，自动使用 `data/demo.js` 的内置演示数据。
- 下单走本地模拟订单，钱包、优惠券也走本地模拟，可以完整体验下单流程。
- 未配置 `customGoodsId` 时，定制订单走本地模拟。

接入真实后台并准备上线时，把 `demoMode` 改为 `false`，并在后台配置好 `customGoodsId` 等系统参数。

## 前端 SDK 使用方法

本项目使用 api工厂的 uni-app SDK：[`apifm-uniapp`](https://www.npmjs.com/package/apifm-uniapp)。

### 1. 安装

```bash
npm install apifm-uniapp
```

### 2. 全局初始化

在 `main.js` 中设置专属域名和商户 ID，并挂载到全局（本项目已完成）：

```js
import WXAPI from 'apifm-uniapp'
import config from './config.js'

WXAPI.init(config.subDomain)          // 你的专属域名
WXAPI.setMerchantId(config.merchantId) // 你的商户 ID

// Vue3 全局挂载
app.config.globalProperties.$wxapi = WXAPI
```

### 3. 调用接口

所有方法都返回 Promise，数据结构为 `{ code, data, msg }`，`code == 0` 表示成功。

**方式一：通过全局属性调用**

```js
const res = await this.$wxapi.banners()
if (res.code == 0) {
  this.banners = res.data
}
```

**方式二：按需引入**（已全局初始化，无需再次 `init`）

```js
import WXAPI from 'apifm-uniapp'

const res = await WXAPI.banners()
if (res.code == 0) {
  console.log(res.data)
}
```

本项目的 `services/` 目录按业务封装了 SDK 调用（商品、购物车、订单、优惠券、积分、地址等），可作为二次开发的参考。

### 4. 其他平台的 SDK

| 平台 | 安装 | 初始化 |
| --- | --- | --- |
| uni-app | `npm install apifm-uniapp` | `WXAPI.init('subDomain')` |
| 微信小程序 | `npm install apifm-wxapi` | `WXAPI.init('subDomain')` |
| Vue / H5 | `npm install apifm-webapi` | `WEBAPI.init('subDomain')` |
| 抖音小程序 | `npm install apifm-ttapi` | `WXAPI.init('subDomain')` |
| Flutter | `apifm: ^0.0.5` | `WXAPI.init('subDomain')` |
| 纯 HTML | `<script src="https://www.apifm.com/apifm.min.js"></script>` | `APIFM.init('subDomain')` |

完整的 SDK 方法文档和在线调试，请访问 [api工厂官网](https://www.it120.cc/)。

## MCP 配置：让 AI 帮你写前端

api工厂提供 MCP 服务。在 AI 开发工具里添加一段配置后，AI 会自动检索 SDK 文档、选择合适的方法并生成调用代码。你只需要用自然语言说出需求，例如「开发一个 3 级商品分类页面」。

支持 Cursor、Claude、Trae、Qoder、Windsurf、Codex、Kiro、Copilot 等工具。

### 配置方法

把下面的内容加入你所用工具的 MCP 配置文件，并把 `你的subDomain` 换成后台「工厂设置 → 商户信息」里的专属域名。本项目测试商户可填 `190`。

```json
{
  "mcpServers": {
    "api工厂": {
      "type": "http",
      "url": "https://common.apifm.com/你的subDomain/mcp/endpoint",
      "autoRecall": true
    }
  }
}
```

### 常见工具的配置位置

| 工具 | 配置文件 |
| --- | --- |
| Kiro | 工作区 `.kiro/settings/mcp.json` 或用户级 `~/.kiro/settings/mcp.json` |
| Cursor | `.cursor/mcp.json` 或 `~/.cursor/mcp.json` |
| Claude Code / Claude Desktop | 参考对应工具的 MCP 配置文档 |
| 其他工具 | 在工具的 MCP 设置页添加同样的服务地址 |

> 配置后重启或重新连接 MCP 服务即可生效。不同工具对 `type` 等字段的写法可能略有差异，以所用工具的文档为准。

## 多语言与脚本

- 多语言文件在 `locale/` 目录：简体中文、繁体中文、English。
- 校验多语言 key 是否一致：

  ```bash
  node scripts/check-i18n.js
  ```

- 由简体中文生成繁体中文：`node scripts/gen-zh-tw.js`
- 素材脚本：`scripts/gen-icons.js`（TabBar 图标）、`scripts/gen-art.js`（蛋糕插画 SVG）、`scripts/gen-banners.js`（Banner 图）

## 目录结构

```text
uniapp-bakery-mall
├── App.vue / main.js / config.js   # 入口与商家配置
├── pages.json / manifest.json      # 页面路由与应用配置
├── pages/                          # 页面：首页、分类、定制、购物车、订单、会员、设置等
├── components/                     # 公共组件：导航栏、商品卡片、地址选择器、空状态
├── services/                       # 业务层：封装对 apifm-uniapp 的调用
├── common/ utils/ store/           # 登录、支付、工具函数与状态管理
├── data/demo.js                    # 演示模式内置数据
├── locale/                         # 多语言文案
├── scripts/                        # 校验与素材生成脚本
└── static/                         # 静态资源
```

## api工厂开源项目大全

本项目只是 api工厂生态中的一个例子。更多后端同样由 api工厂驱动、克隆即可运行的开源项目，涵盖小程序、H5、uni-app、Flutter 等平台：

👉 **[api工厂开源项目大全](https://www.it120.cc/help/uq920k.html)**

精选推荐：

| 项目 | 说明 | 地址 |
| --- | --- | --- |
| 光影集市 | 照片浏览与交易，支持 AI 人脸识别找照片 | [GitHub](https://github.com/gooking/photo-trading) |
| 盲盒交友 | uni-app 盲盒玩法 + 匿名社交 | [GitHub](https://github.com/gooking/blindBoxDating) |
| 静筑 Apistatic | 一键生成纯静态站点的 CLI 工具 | [GitHub](https://github.com/gooking/apistatic) |
| wechat-app-mall | 微信商城小程序 | [GitHub](https://github.com/EastWorld/wechat-app-mall) |
| 天使童装 uni-app 版 | 跨端商城 | [GitHub](https://github.com/gooking/uni-app-mall) |
| 简约商城 | uni-app 商城 | [GitHub](https://github.com/gooking/uni-app--mini-mall) |
| bee | 扫码点餐 | [GitHub](https://github.com/woniudiancang/bee) |
| mealcard | 会员卡（饭卡）储值消费系统 | [GitHub](https://github.com/gooking/mealcard) |
| recycle | 旧物回收 / 废品回收 | [GitHub](https://github.com/gooking/recycle) |
| dingzuopaidui | 仿海底捞订座排队 | [GitHub](https://github.com/gooking/dingzuopaidui) |
| vueMinishop | Vue H5 商城 | [GitHub](https://github.com/gooking/vueMinishop) |
| apifm-flutter-demo | Flutter 示例 | [GitHub](https://github.com/gooking/apifm-flutter-demo) |

完整清单见：<https://www.it120.cc/help/uq920k.html>

## 参与贡献

这是一个开源项目，欢迎所有人参与，一起把它做得更好。

### 先点个 ⭐ Star

如果你觉得项目有用，请先点击页面右上角的 **Star**。Star 能让更多开发者发现这个项目。

### 贡献流程

1. **Fork** 本仓库：点击页面右上角的 **Fork** 按钮，把项目复制到你自己的账号下。
2. **Clone** 你 Fork 后的仓库：

   ```bash
   git clone https://github.com/<你的用户名>/uniapp-bakery-mall.git
   cd uniapp-bakery-mall
   ```

3. 创建功能分支：

   ```bash
   git checkout -b feature/your-feature
   ```

4. 修改代码并提交：

   ```bash
   git add .
   git commit -m "feat: 描述你的改动"
   git push origin feature/your-feature
   ```

5. 在 GitHub 上打开你的 Fork 仓库，点击 **Compare & pull request**，提交 **Pull Request** 请求合并到本仓库的主分支。

### 贡献建议

- Bug 修复、功能完善、文档改进、多语言翻译、UI 优化，都欢迎提交。
- 提交前请运行 `node scripts/check-i18n.js`，确认多语言 key 一致。
- 一个 PR 只做一件事，并在描述里写清改动内容和原因。
- 发现问题或有想法，欢迎先提 [Issue](https://github.com/gooking/uniapp-bakery-mall/issues) 讨论。

## 交流与支持

遇到问题、想交流 SDK 使用经验，欢迎加入社区。

<table align="center">
  <tr>
    <th align="center">加入企业微信交流群</th>
    <th align="center">添加作者微信好友</th>
  </tr>
  <tr>
    <td align="center"><img src="https://cdn.nlark.com/yuque/0/2021/png/572726/1638925657534-e0374638-ae10-42cd-b35c-4dba633728b1.png" width="220" alt="企业微信"></td>
    <td align="center"><img src="https://cdn.nlark.com/yuque/0/2026/png/572726/1768359743269-63d05d92-d809-4b18-8465-6fa0dbc438f4.png" width="220" alt="微信好友"></td>
  </tr>
</table>

- 代码仓库（三处同步）：[GitHub](https://github.com/gooking/uniapp-bakery-mall) · [码云](https://gitee.com/javazj/uniapp-bakery-mall) · [GitCode](https://gitcode.com/gooking2/uniapp-bakery-mall)
- 官网与 SDK 文档：<https://www.it120.cc/>
- 开源项目大全：<https://www.it120.cc/help/uq920k.html>
- Bug 与建议：[GitHub Issues](https://github.com/gooking/uniapp-bakery-mall/issues)

## 开源协议

本项目基于 [Apache License 2.0](LICENSE) 开源。

---

<div align="center">

**如果这个项目帮到了你，请别忘了点一下右上角的 ⭐ Star，谢谢！**

</div>
