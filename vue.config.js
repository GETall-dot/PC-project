const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // 请根据您的后端服务器地址修改
        changeOrigin: true,
        pathRewrite: {
          '^/api': '' // 如果后端API不需要/api前缀，可以去掉
        }
      }
    }
  }
})