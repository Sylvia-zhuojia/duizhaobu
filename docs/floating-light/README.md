# 兔不乖 · 知间｜浮光胶囊

这是「三星入轨」桌面和手机交互原型。下载 [index.html](index.html) 后在浏览器打开，可离线使用。GitHub 文件页上的下载按钮会保存完整 HTML。

选择「浏览示例」直接进入工作台，或保留预填的示例邮箱，依次点击「获取验证码」「一键填入」「验证并登录」「填入示例」。建档后可从右上角直接退出。

**仅使用虚构资料。** 验证码由页面生成，演示流程不发送邮件、不验证邮箱归属，也不连接正式账户、云同步、排盘或 AI 服务。报告使用示例文案。刷新或退出会清除本次录入。

## 登录与建档

![桌面登录与建档](desktop-login.jpg)

![手机登录与建档](mobile-login.jpg)

## 工作台内页

![桌面内页](desktop-pages.jpg)

![手机内页](mobile-pages.jpg)

## 修改与重建

在仓库根目录运行以下命令，生成的单文件预览保存在本目录。正式应用的构建入口保持独立。

```sh
npm ci
node docs/floating-light/src/build.cjs
```

登录和建档位于 `src/access.js` 和 `src/access.css`。首页和内页分别见 `src/home.js` 和 `src/pages.js`。品牌图标复用仓库中的 `kit/duizhaobu.png`。第三方许可见 [NOTICES.txt](NOTICES.txt)。
