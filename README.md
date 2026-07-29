![Banner](https://te.legra.ph/file/e8d9ff2115f795a67a673.jpg)

**dAppStore** – the store for apps, games, and services that are distributed in a decentralized way.

> Languages: [Русский](README.ru.md) · [简体中文](README.zh-CN.md)

# dStore Listings & Self-Hosted Setup

Welcome!  
Here you can find useful resources about alternative app stores, or set up your own self-hosted dStore.

---

## 🌟 App Store Listings

[**Explore All Alternative App Stores**](https://dstore.one/listing)  
A comprehensive listing of alternative app stores for iOS, Android, PWA, macOS, Windows, Linux, and Telegram (bots, apps).  
You can use this platform to publish your own projects, or discover something new!

---

## 🛠️ dStore Self-Hosted Guide

[**Self-hosted setup, custom domains (CNAME/A), and DNS TXT storefront config**](docs/self-hosted.md)

Step-by-step instructions for deploying your own instance of dStore, linking a custom domain, and curating categories via DNS (`style`, `nav`, collections).

Also available on the site: [dstore.one/self](https://dstore.one/self) · [fork.page](https://fork.page/0oxuo?lang)

---

## 📄 Manifest Documentation

[**The Most Complete PWA Manifest Documentation**](https://dstore.one/manifest)  
A thorough ultimate guide to all PWA manifest parameters we collect from **686** apps in the store—including experimental properties that may be added to official specifications in the future.  
If you want to describe your project in detail and get a beautiful showcase page in the store, this is a must-read!

---

## 🌐 Store / WebSite

Visit dStore first instance: [dstore.one](https://dstore.one)  
[Launch own instance](docs/self-hosted.md) · [dstore.one/self](https://dstore.one/self)

---

## 📬 Contact

If you want to get in touch with us, write to [mail@dstore.one](mailto:mail@dstore.one) ✉️

---

## 🤝 Contributing & Reporting Issues

Welcome contributions!  
If you'd like to contribute or report a bug, feel free to open an issue or pull request here on GitHub, or email us at [mail@dstore.one](mailto:mail@dstore.one).  
Your feedback helps us make the world better and deliver good applications for good people!

---

## 📁 Repository layout

| Path | Description |
|------|-------------|
| `views/dstore.html` | SPA storefront (single HTML source) |
| `assets/` | PWA assets: `sw.js`, manifest, icons, vendor libs |
| `docker/` | Self-hosted proxy — serves `dstore.html` on your domain |
| `docs/self-hosted.md` | Self-hosted + custom domain + DNS TXT parameters |
| `docs/` | Other frontend notes |

Self-hosted instance mirrors the UI and uses [dstore.one](https://dstore.one) for catalog data. See the [self-hosted guide](docs/self-hosted.md).
