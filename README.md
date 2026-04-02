
<div align="center">
  <img src="./resources/icon.svg" width="96" height="96" alt="RabbitCraft Logo" />
  <h1>RabbitCraft</h1>
  <p><strong>自贡冷吃兔消费洞察演示应用</strong></p>
  <p>将论文中的双源数据结论，转成一个可交互、可演示、可落地说明的移动端原型。</p>

  <p>
    <img alt="Stars" src="https://img.shields.io/github/stars/SakuraMathcraft/RabbitCraft?style=for-the-badge&logo=github" />
    <img alt="Forks" src="https://img.shields.io/github/forks/SakuraMathcraft/RabbitCraft?style=for-the-badge&logo=github" />
    <img alt="License" src="https://img.shields.io/github/license/SakuraMathcraft/RabbitCraft?style=for-the-badge" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
    <img alt="React" src="https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
    <img alt="Capacitor" src="https://img.shields.io/badge/Capacitor-8-119EFF?style=for-the-badge&logo=capacitor&logoColor=white" />
  </p>
</div>

---

## Preview

<table>
  <tr>
    <td width="50%">
      <img src="./src/assets/%E5%AE%A3%E4%BC%A0%E5%B1%95%E7%A4%BA.png" alt="产品展示" />
    </td>
    <td width="50%">
      <img src="./src/assets/%E5%8C%85%E8%A3%85%E5%B1%95%E7%A4%BA.png" alt="包装展示" />
    </td>
  </tr>
</table>

## What It Demonstrates

RabbitCraft 不是一个纯电商模板，而是一个围绕论文结论搭建的演示型 App。它把“消费者场景、人群偏好、评论情感、包装/物流痛点、复购逻辑”做成了可交互界面，适合课程答辩、项目展示和论文成果落地说明。

### 对应论文结论的功能映射

| 研究结论 | 应用表达 |
| --- | --- |
| 消费场景具有明显分化 | `追剧 / 下酒 / 礼赠` 场景切换 |
| 不同规格和价格影响购买 | 规格配置、价格联动、加购与结算 |
| 复购具备运营价值 | 订单历史、复购提醒、一键再来一单 |
| 评论情感存在结构性差异 | `好评 / 中评 / 差评`、按 `口味 / 包装 / 物流 / 性价比` 筛选 |
| 包装与物流是关键痛点 | 差评一键反馈、包装/物流问题记录与历史 |
| 研究应走向产品化展示 | 移动端 UI + Android 壳 + 本地交互闭环 |

## Feature Highlights

- SwiftUI 风格玻璃态界面与移动端交互动效
- 商品规格选择、价格联动、购物车与结算流程
- 订单历史、复购提醒、分享链路
- 评论聚合视图，支持情感分档和维度筛选
- 点赞本地持久化
- 包装与物流问题反馈闭环
- Capacitor Android 封装，可直接作为移动端演示壳

## Tech Stack

```text
React 18
Vite 6
TypeScript
Tailwind CSS 4
Motion
Capacitor 8
Android Studio / Gradle
```

## Project Structure

```text
src/
  app/
    components/    UI 与业务组件
    lib/           本地存储、分享、物流时间线
  assets/          演示图片资源
  styles/          全局样式与主题
android/           Capacitor Android 壳
resources/         图标资源
```

## Run Locally

### Web

```bash
npm install
npm run dev
```

### Production Build

```bash
npm run build
```

### Android

```bash
npm install
npm run build
npx cap sync android
```

然后使用 Android Studio 打开 `android/` 目录运行项目。

## Open Source Scope

本仓库保留了运行与演示所需的源码、资源与 Android 壳配置；论文正文、临时说明文档、构建产物、本地环境文件、密钥和无关杂项不纳入开源内容。

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=SakuraMathcraft/RabbitCraft&type=Date)](https://www.star-history.com/#SakuraMathcraft/RabbitCraft&Date)

## License

MIT
  
