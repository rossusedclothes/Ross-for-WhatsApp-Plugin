import { defineConfig } from 'vite'
import { crx } from '@crxjs/vite-plugin'
import vue from '@vitejs/plugin-vue'
import manifest from './src/manifest'
import obfuscatorPlugin from 'vite-plugin-javascript-obfuscator'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isProd = mode === 'production'

  return {
    build: {
      minify: isProd ? 'terser' : false, // 仅生产环境压缩
      sourcemap: false,
      target: 'esnext',
      cssCodeSplit: true,
      emptyOutDir: true,
      outDir: 'build',
      rollupOptions: {
        output: {
          chunkFileNames: 'assets/chunk-[hash].js',
        },
      },
      terserOptions: isProd
        ? {
            mangle: {
              toplevel: true,
            },
            compress: {
              drop_console: true,
              drop_debugger: true,
            },
            format: {
              comments: false,
            },
          }
        : {},
    },
    plugins: [
      crx({ manifest }),
      vue(),
      isProd &&
        obfuscatorPlugin({
          // 混淆器配置项（可自由调整强度）
          compact: true, // 紧凑输出
          controlFlowFlattening: true, // 控制流扁平化
          controlFlowFlatteningThreshold: 0.75,
          deadCodeInjection: true, // 注入无用代码
          deadCodeInjectionThreshold: 0.4,
          stringArray: true, // 启用字符串数组
          stringArrayEncoding: ['base64'], // base64 编码
          stringArrayThreshold: 1,
          rotateStringArray: true,
          selfDefending: true, // 防格式化、防调试
          disableConsoleOutput: true, // 移除 console
          transformObjectKeys: true, // 混淆对象属性名
          identifierNamesGenerator: 'hexadecimal', // 变量名混淆
          simplify: true,
          numbersToExpressions: true,
        }),
    ].filter(Boolean), // 过滤掉 false 插件
    legacy: {
      skipWebSocketTokenCheck: true,
    },
    server: {
      cors: {
        origin: '*', // Allow all origins to access the resources
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        preflightContinue: false,
        optionsSuccessStatus: 204,
      },
    },
  }
})
