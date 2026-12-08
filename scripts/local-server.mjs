/**
 * scripts/local-server.mjs —— 本地静态服务器（离线用，不依赖 vite preview）
 * ---------------------------------------------------------------------------
 * 为什么不用 `vite preview`：构建产物按 GitHub Pages 子路径 /china-history-focus/ 写死，
 * vite preview 把 dist 挂在根路径下，/china-history-focus/assets/*.js 会被兜底成 index.html，
 * 浏览器拿到 text/html 的脚本，整页白屏。这里按子路径把 dist 挂上去，只做三件事：
 *   1) /china-history-focus/ → dist 里的文件；
 *   2) 找不到文件 → 回退 index.html（BrowserRouter 深链接不 404）；
 *   3) 防目录穿越，只读 dist。
 *
 * 用法：node scripts/local-server.mjs [dist] [/china-history-focus] [5180]
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'

const root = resolve(process.argv[2] ?? 'dist')
const base = `/${(process.argv[3] ?? 'china-history-focus').replace(/^\/+|\/+$/g, '')}`
const port = Number(process.argv[4] ?? 5180)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
}

const send = (res, code, body, type = 'text/plain; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-cache' })
  res.end(body)
}

const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0])

  if (urlPath === '/') {
    res.writeHead(302, { Location: `${base}/` })
    return res.end()
  }
  if (!urlPath.startsWith(`${base}/`)) {
    send(res, 404, 'Not found')
    return
  }

  const rel = urlPath.slice(base.length + 1) || 'index.html'
  const file = resolve(join(root, rel))
  if (file !== root && !file.startsWith(root + sep)) {
    send(res, 403, 'Forbidden')
    return
  }

  try {
    const data = await readFile(file)
    send(res, 200, data, TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream')
  } catch {
    /* SPA 兜底：/dynasty/tang 这类深链接回 index.html，交给 BrowserRouter */
    try {
      const html = await readFile(join(root, 'index.html'))
      send(res, 200, html, TYPES['.html'])
    } catch {
      send(res, 404, 'Not found')
    }
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log(`[china-history] serving ${root}`)
  console.log(`[china-history] open http://127.0.0.1:${port}${base}/`)
})
