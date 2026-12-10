import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  // 相对路径：构建产物可在任意目录、file:// 协议下打开
  base: './',
  plugins: [
    react(),
    // 将 JS/CSS 全部内联进单个 HTML，实现"双击即用"
    viteSingleFile({ removeViteModuleLoader: true }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  build: {
    // 目标环境对目录删除有保护机制，跳过清空 dist；构建产物按新文件名覆盖写入。
    emptyOutDir: false,
    // 单文件：不拆分包、不生成 manifest
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
})
