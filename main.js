import App from './App'
import store from '@/store'
import vuexStore from '@/store/$u.mixin.js'
import mixin from '@/common/mixin'
import WXAPI from 'apifm-uniapp'
import config from './config.js'
import { createSSRApp } from 'vue'

export function createApp() {
  const app = createSSRApp(App)

  // 初始化 SDK
  WXAPI.init(config.subDomain)
  WXAPI.setMerchantId(config.merchantId)

  app.use(store)
  app.mixin(vuexStore)
  app.mixin(mixin)
  // 全局挂载
  app.config.globalProperties.$wxapi = WXAPI
  app.config.globalProperties.$config = config

  return { app }
}
