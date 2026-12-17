# MYSTIC · 星夜塔罗

通过手势、触屏或鼠标完成洗牌、切牌和三张牌的抽取。提供 78 张牌的本地基础解读，仅供娱乐和自我探索。

## 本地启动

在仓库根目录运行 `node serve.mjs`，打开 http://127.0.0.1:4347/ 。使用 `node test.mjs` 检查牌组逻辑。

## 运行说明

- 静态网站目录为 `dist/`，线上摄像头模式需要 HTTPS。只有主动授权才开启摄像头，视频留在本机。
- 默认点击或触屏抽牌，无需下载语言模型。摄像头只在选择手势模式后启用。
- 不要将密钥提交到仓库。
- 操作说明见 [README.txt](README.txt)，牌面来源见 [署名文件](dist/faces/ATTRIBUTION.txt)。

## DeepSeek 云端解读

在 Node.js 22.9+ 或 24 下运行，无需安装依赖。复制 .env.example 为 .env.local，仅在本机填写 DEEPSEEK_API_KEY。DEEPSEEK_MODEL 默认使用 deepseek-v4-pro，测试可选 deepseek-flash。不要提交密钥。

运行 `node --env-file-if-exists=.env.local serve.mjs`，打开 http://127.0.0.1:4347/ 。运行 `node test.mjs` 和 `node api-test.mjs` 检查牌组和 HTTP 接口。接口测试使用模拟上游，不消耗额度。

Vercel 导入本仓库，根目录保持仓库根，框架选择 Other，输出 dist，无构建步骤。Settings → Environment Variables 添加上述变量，生产密钥标为 Sensitive，保存后重新部署。GitHub Pages 与原 Sites 页面仅在玩家主动选择云端解读后请求 Vercel 接口。

在本地或 Vercel 的问题页勾选云端解读后，第三张翻开时仅提交问题、三张牌名、位置和方向。也可以在结果页单次授权。浏览器 Network 检查 POST /api/tarot 返回 200、五段解读、model、provider、requestId。将 requestId 与 Vercel Logs 中 tarot 对应记录和 DeepSeek 用量核对。取消等待不保证撤销已经发出的计费请求。

请求体最多 4096 字节，问题最多 200 个 UTF-16 代码单元。每个函数实例按 IP 每分钟最多 5 次有效请求，实例回收或横向扩展会重置计数。公开运营前建议在 Vercel Firewall 加入站点级限流并监控供应商额度。

生产环境设置 G11 时，后端优先将其用作 DeepSeek 密钥。仅在 G11 留空或未设置时读取 DEEPSEEK_API_KEY。认证失败时不自动切换账户。
