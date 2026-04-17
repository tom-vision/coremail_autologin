# 招商局集团邮件系统自动登录插件

![Version](https://img.shields.io/badge/version-1.0-blue)
![Platform](https://img.shields.io/badge/platform-Chrome%20%7C%20Edge-lightgrey)

一款专为**招商局集团邮件系统 (Coremail)** 打造的浏览器扩展程序。它可以自动拦截并暂存用户登录后的 Token (`sid`)，在用户下一次访问登录页时，自动携带 Token 跳转至邮箱内部，免去每次重复登录的烦恼。

## ✨ 核心特性

- **无感自动登录**：自动提取 URL 中的 `sid` 参数并加密暂存到浏览器本地存储中，下次访问登录页（`/coremail/`）直接跳转至收件箱。
- **智能防死循环保护**：如果检测到暂存的 Token 已失效（发生重定向循环），插件会自动切断循环，清除无效 Token 并停留至正常登录页。
- **会话过期自动识别**：当邮件系统提示“会话已过期, 请重新登录”时，插件能敏锐捕捉页面状态，主动清理缓存凭据，保证下次登录顺畅。
- **主动退出监听**：深度适配 Coremail 页面 DOM，当用户点击“退出”按钮时，插件同步抹除本地 Token 记录，保护账号安全。

## 📦 安装指南

由于插件目前未上架 Chrome 网上应用店，请通过“开发者模式”手动加载安装：

1. **下载源码**
   - 点击本仓库右上角的 `Code` -> `Download ZIP` 并解压，或者通过 Git 克隆到本地：
     ```bash
     git clone https://github.com/tom-vision/coremail_autologin.git
     ```
2. **打开扩展管理页面**
   - 在 Chrome 浏览器地址栏输入：`chrome://extensions/`
   - 或者在 Edge 浏览器地址栏输入：`edge://extensions/`
3. **开启开发者模式**
   - 找到页面右上角（或左下角）的 **开发者模式 (Developer mode)** 开关并打开。
4. **加载扩展程序**
   - 点击 **加载已解压的扩展程序 (Load unpacked)** 按钮。
   - 选择你刚刚下载并解压的 `coremail_autologin` 文件夹。
5. **安装成功**
   - 看到名为“招商局集团邮件系统自动登录插件”的卡片，即表示安装成功！

## 🚀 使用方法

1. 安装成功后，正常访问邮件系统登录页：`https://jtyxxc-hk.cm-worklink.com/coremail/`。
2. 像往常一样手动输入账号密码或通过扫码完成**首次登录**。
3. 登录成功后，插件会在后台静默抓取并保存你的登录 Token。
4. **测试自动登录**：关掉邮箱标签页，重新在地址栏输入 `https://jtyxxc-hk.cm-worklink.com/coremail/` 并回车。你会发现页面会自动跳转，直接进入你的邮箱首页！

## 🔒 隐私与安全声明

本插件秉持**绝对的安全与隐私保护原则**：
- **数据本地化**：所有提取的 Token (`sid`) 均仅通过 `chrome.storage.local` 保存在您的个人浏览器本地存储中。
- **零网络请求**：本插件不包含任何外发网络请求（没有后台服务器），您的任何数据绝不会被上传、收集或分享给任何第三方。
- **严格的域名限制**：在 `manifest.json` 中配置了严格的 `host_permissions`，插件仅在 `jtyxxc-hk.cm-worklink.com` 域名下才会运行，不会读取您访问的其他网站数据。

## 🛠️ 技术栈

- 原生 JavaScript (ES6+)
- Chrome Extension API (Manifest V3)

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 协议开源。欢迎自由 Fork、修改和使用。

---
*注：本插件为第三方开源工具，仅用于优化个人工作效率体验，非招商局官方出品。请妥善保管个人电脑及账号安全。*
