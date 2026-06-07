# 心电图识别小程序（Gly）

一个微信小程序：用户上传或拍摄心电图图谱，自动分析心率与节律并展示结果。

> 当前为「先做 UI + 预留接口」阶段，识别部分默认使用 **mock 模拟数据**，
> UI、交互、历史记录均已完整可用。接入真实识别服务时只需改一个文件。

## 功能

- 📷 相册选择 / 相机拍摄心电图图片
- 🔍 一键识别，展示心率、节律、分类、置信度及分析明细
- 🗂 本地历史记录（查看 / 删除 / 清空）
- ⚠️ 内置免责声明（仅供参考，不替代医师诊断）

## 目录结构

```
.
├── app.js / app.json / app.wxss   # 小程序全局配置
├── project.config.json            # 开发者工具项目配置
├── sitemap.json
├── pages/
│   ├── index/                     # 首页：上传/拍摄 + 识别
│   ├── result/                    # 识别结果详情
│   └── history/                   # 历史记录
└── utils/
    ├── api.js                     # 识别接口封装（mock / 真实接口切换）
    └── storage.js                 # 历史记录本地存储
```

## 本地运行

1. 安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 「导入项目」，目录选择本仓库根目录
3. AppID 可先选「测试号」体验（`project.config.json` 中已设为 `touristappid`）
4. 编译即可在模拟器中使用，识别会返回模拟结果

## 接入真实识别接口

打开 `utils/api.js`，修改顶部配置：

```js
const USE_MOCK = false;                         // 关闭 mock
const API_BASE_URL = 'https://your-domain.com'; // 你的后端地址
const RECOGNIZE_PATH = '/api/ecg/recognize';    // 识别接口路径
const UPLOAD_FIELD = 'file';                     // 上传字段名
```

小程序会通过 `wx.uploadFile` 把图片上传到 `API_BASE_URL + RECOGNIZE_PATH`，
后端返回 JSON。期望的返回结构（与 `normalizeResult` 一致）：

```json
{
  "heartRate": 72,
  "rhythm": "窦性心律",
  "classification": "正常心电图",
  "level": "normal",
  "confidence": 0.96,
  "findings": [
    { "label": "心率", "value": "72 次/分", "normal": true }
  ],
  "summary": "窦性心律，各波段在正常范围内。"
}
```

字段说明：
- `level`：`normal`（正常）/ `warning`（需关注）/ `danger`（建议就医），决定结果页配色
- `confidence`：0~1 之间的小数
- `findings`：分析明细数组，`normal` 控制每项的「正常/异常」标记

若后端返回结构不同，在 `api.js` 的 `uploadRecognize.success` 里做一次字段映射即可。

> 注意：正式上线需在微信公众平台「开发管理 → 服务器域名」里把 `API_BASE_URL`
> 配置为合法的 request/uploadFile 域名（需 HTTPS）。

## 关于「小程序码」

可扫码打开小程序的圆形「小程序码」图片，需要小程序**发布后**调用微信官方
[`wxacode` 接口](https://developers.weixin.qq.com/miniprogram/dev/OpenApiDoc/qrcode-link/qr-code/getQRCode.html)
（凭 AppID + AppSecret 换取 access_token 后生成）。如需该生成脚本可告知补充。

## 免责声明

本项目识别结果由算法自动生成，**仅供参考，不能替代专业医师诊断**。如有不适请及时就医。
