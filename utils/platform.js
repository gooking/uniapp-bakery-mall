// 平台能力探测（PRD 8.3）：页面只依赖这里的输出，不散落 #ifdef
export function isTG() {
  // #ifdef H5
  try {
    return !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData)
  } catch (e) {
    return false
  }
  // #endif
  // #ifndef H5
  return false
  // #endif
}

export function platform() {
  // #ifdef MP-WEIXIN
  return 'mp-weixin'
  // #endif
  // #ifdef MP-ALIPAY
  return 'mp-alipay'
  // #endif
  // #ifdef MP-TOUTIAO
  return 'mp-toutiao'
  // #endif
  // #ifdef H5
  return isTG() ? 'tg' : 'h5'
  // #endif
  // #ifndef MP-WEIXIN || MP-ALIPAY || MP-TOUTIAO || H5
  return 'other'
  // #endif
}

export function isWeixinBrowser() {
  // #ifdef H5
  return /micromessenger/i.test(window.navigator.userAgent)
  // #endif
  // #ifndef H5
  return false
  // #endif
}
