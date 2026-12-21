// 把"每天换 URL"的订阅镜像到仓库固定路径，供客户端以固定地址自动跟新。
// 源定义在 sources.json；日期按北京时间计算。拉取失败时保留上一次的文件。
import fs from 'node:fs'

const sources = JSON.parse(fs.readFileSync(new URL('./sources.json', import.meta.url), 'utf8'))

const now = new Date(Date.now() + 8 * 3600 * 1000) // 北京时间
const YYYY = String(now.getUTCFullYear())
const MM = String(now.getUTCMonth() + 1).padStart(2, '0')
const DD = String(now.getUTCDate()).padStart(2, '0')

for (const src of sources) {
  const url = src.urlPattern
    .replaceAll('{YYYY}', YYYY)
    .replaceAll('{MM}', MM)
    .replaceAll('{YYYYMMDD}', YYYY + MM + DD)
  let res
  try {
    res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(60_000) })
  } catch (e) {
    console.error(`[skip] ${src.id}: fetch error ${e.message}, keeping previous mirror`)
    continue
  }
  if (!res.ok) {
    console.error(`[skip] ${src.id}: ${res.status} ${url}, keeping previous mirror`)
    continue
  }
  const body = await res.text()
  if (!body.trim()) {
    console.error(`[skip] ${src.id}: empty body, keeping previous mirror`)
    continue
  }
  fs.writeFileSync(new URL(`./${src.id}.yaml`, import.meta.url), body)
  console.log(`[ok] ${src.id}: mirrored ${body.length} bytes from ${url}`)
}