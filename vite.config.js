import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import { routes } from './vercel.json'

function sitemapPaths(file) {
  const xml = readFileSync(file, 'utf8')
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname)
  if (!paths.includes('/') || new Set(paths).size !== paths.length) {
    throw new Error('Missing or duplicate sitemap paths')
  }
  return paths
}

// Match the static deployment in vite preview without enabling the SPA fallback.
const staticPreview = {
  name: 'static-page-status',
  config(_, { isPreview }) {
    if (isPreview) return { appType: 'custom' }
  },
  configurePreviewServer({ config, middlewares }) {
    const dir = config.build.outDir
    const paths = new Set(sitemapPaths(dir + '/sitemap.xml'))
    const gone = new RegExp(routes.find(rule => rule.status === 410).src)
    const missing = routes.find(rule => rule.status === 404)
    const html = readFileSync(dir + missing.dest)
    middlewares.use((req, res, next) => {
      const path = req.url.split('?')[0]
      if (gone.test(path)) {
        res.writeHead(410).end()
        return
      }
      const page = paths.has(path) ? path : path + '/'
      if (paths.has(page)) req.url = page.replace(/\/$/, '') + '/index.html'
      next()
    })
    return () => middlewares.use((req, res) => {
      res.writeHead(missing.status, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
    staticPreview,
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  ssgOptions: {
    dirStyle: 'nested',
    onPageRendered(path, html) {
      // Vue can log a setup error and still render a placeholder in production.
      if (!/<h1[ >]/.test(html) || !/<p[ >]/.test(html)) {
        throw new Error('Incomplete prerender: ' + path)
      }
    },
    includedRoutes() {
      // Build precisely the paths emitted by the existing sitemap generator.
      return sitemapPaths(new URL('./public/sitemap.xml', import.meta.url))
    },
  },
  build: {
    // 简化的构建配置
    rollupOptions: {
      output: {
        // 基础代码分割 - 只分离第三方库
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            return 'vendor'
          }
        }
      }
    },
    // 使用默认压缩
    minify: 'esbuild',
    // 设置合理的chunk大小警告限制
    chunkSizeWarningLimit: 1000,
    // 启用CSS代码分割
    cssCodeSplit: true,
  },
  // 开发服务器配置
  server: {
    hmr: {
      overlay: false
    }
  }
})
