![Banner](https://te.legra.ph/file/e8d9ff2115f795a67a673.jpg)

**dAppStore** — 以去中心化方式分发应用、游戏和服务的应用商店。

# dStore：应用商店目录与自托管

欢迎！  
这里可以找到替代应用商店相关资源，或部署你自己的自托管 dStore 实例。

> 其他语言：[English](README.md) · [Русский](README.ru.md)

---

## 🌟 应用商店目录

[**探索所有替代应用商店**](https://dstore.one/listing)  
涵盖 iOS、Android、PWA、macOS、Windows、Linux 以及 Telegram（机器人、应用）的替代应用商店大全。  
你可以在此发布自己的项目，或发现新应用。

---

## 🛠️ dStore 自托管指南

[**如何连接和配置 dStore（自托管），包括域名（CNAME）设置**](http://dstore.one/self)

分步说明如何部署自己的 dStore 实例，或绑定自定义域名。

---

## 📄 Manifest 文档

[**最完整的 PWA Manifest 文档**](https://dstore.one/manifest)  
基于商店中 **686** 款应用整理的 PWA manifest 参数指南——包括未来可能纳入官方规范的实验性字段。  
若希望详细描述项目并在商店中获得精美展示页，请务必阅读。

---

## 🌐 网站

访问 dStore 首个实例：[dstore.one](https://dstore.one)  
[部署自己的实例](http://dstore.one/self)

---

## 📬 联系我们

如有问题，请发送邮件至 [mail@dstore.one](mailto:mail@dstore.one) ✉️

---

## 🤝 贡献与反馈

欢迎贡献代码！  
如需贡献或报告 bug，请在 GitHub 提交 issue 或 pull request，或发送邮件至 [mail@dstore.one](mailto:mail@dstore.one)。  
你的反馈帮助我们为世界带来更好的应用。

---

## 📁 仓库结构

| 路径 | 说明 |
|------|------|
| `views/dstore.html` | SPA 商店前端（单一 HTML 源文件） |
| `assets/` | PWA 资源：`sw.js`、manifest、图标、第三方库 |
| `docker/` | 自托管代理 — 在你的域名上提供 `dstore.html` |
| `docs/` | 前端开发笔记 |

自托管实例镜像 UI，并通过 [dstore.one](https://dstore.one) 获取目录数据。配置详情请参阅[自托管指南](http://dstore.one/self)。
