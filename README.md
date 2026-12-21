# sub-mirror

把"每天换 URL"的免费订阅镜像到本仓库的固定路径，让客户端可以用一个不变地址做
remote 订阅、按间隔自动跟新。

- `sources.json`：源清单，`urlPattern` 里 `{YYYY}` `{MM}` `{YYYYMMDD}` 按北京时间填充
- `mirror.mjs`：拉当天的源写入 `<id>.yaml`；拉失败/空响应保留上一次结果
- `.github/workflows/mirror.yml`：每 6 小时跑一次（cron `23 */6 * * *`）+ 手动 dispatch，有变化才提交

## 客户端用法（Clash Verge）

订阅 URL 走 gh-proxy 绕开 raw 直连被墙：

```
https://gh-proxy.com/https://raw.githubusercontent.com/LeoKeepFighting/sub-mirror/main/nodetoolbox.yaml
```

添加为 remote 订阅后按默认间隔自动重拉，即每天跟新。

## 加新源

往 `sources.json` 加一项 `{id, urlPattern}` 即可，产物为仓库根目录 `<id>.yaml`。