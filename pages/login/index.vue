<template>
  <view class="page">
    <nav-bar overlay :opacity="0" />
    <view class="deco d1"></view><view class="deco d2"></view>

    <view class="logo-area" :style="{ paddingTop: nav.totalNavHeight + 'px' }">
      <image class="logo" src="/static/brand/logo.png" mode="aspectFit" />
      <text class="app-name serif">{{ $mallName() }}</text>
      <text class="app-slogan">{{ $mallSlogan() }}</text>
    </view>

    <view class="card cc-card">
      <view class="tabs">
        <view class="tab" :class="{ on: mode === 'account' }" @tap="mode = 'account'">{{ $t('login.account') }}</view>
        <view class="tab" :class="{ on: mode === 'sms' }" @tap="switchSms">{{ $t('login.sms') }}</view>
      </view>

      <view v-if="mode === 'account'" class="form">
        <view class="field"><text class="f-ico">👤</text><input class="f-input" v-model="username" :placeholder="$t('login.username')" placeholder-class="ph" maxlength="30" autocomplete="new-password" name="sc_user_x" /></view>
        <view class="field"><text class="f-ico">🔒</text><input class="f-input pwd-field" :class="{ 'pwd-mask': !showPwd }" v-model="password" :password="pwdAttr" @focus="applyMask" @input="applyMask" :placeholder="$t('login.password')" placeholder-class="ph" maxlength="30" autocomplete="new-password" name="sc_pwd_x" /><text class="f-eye" @tap="toggleEye">{{ showPwd ? '🙈' : '👁' }}</text></view>
        <view class="field" v-if="isRegister"><text class="f-ico">🔒</text><input class="f-input pwd-field" :class="{ 'pwd-mask': !showPwd }" v-model="confirmPwd" :password="pwdAttr" @focus="applyMask" @input="applyMask" :placeholder="$t('login.confirm')" placeholder-class="ph" maxlength="30" autocomplete="new-password" name="sc_pwd2_x" /></view>
        <view class="cc-btn" :class="{ disabled: loading }" @tap="doAccount">{{ isRegister ? $t('login.register') : $t('login.login') }}</view>
        <text class="switch" @tap="toggleReg">{{ isRegister ? $t('login.toLogin') : $t('login.toRegister') }}</text>
      </view>

      <view v-else class="form">
        <view class="field"><text class="f-ico">📱</text><input class="f-input" type="number" v-model="mobileInput" :placeholder="$t('login.mobile')" placeholder-class="ph" maxlength="11" autocomplete="off" name="sc_mobile_x" /></view>
        <view class="field" v-if="captchaUrl"><text class="f-ico">🧩</text><input class="f-input" v-model="picCode" :placeholder="$t('login.picCode')" placeholder-class="ph" maxlength="6" /><image class="captcha" :src="captchaUrl" mode="aspectFit" @tap="refreshCaptcha" /></view>
        <view class="field"><text class="f-ico">✉️</text><input class="f-input" type="number" v-model="smsCode" :placeholder="$t('login.code')" placeholder-class="ph" maxlength="6" autocomplete="off" name="sc_code_x" /><text class="f-code" :class="{ dis: cd > 0 }" @tap="sendCode">{{ cd > 0 ? cd + 's' : $t('login.getCode') }}</text></view>
        <view class="cc-btn" :class="{ disabled: loading }" @tap="doSms">{{ $t('login.login') }}</view>
      </view>

      <!-- 微信 / TG 一键 -->
      <view class="quick" v-if="plat === 'mp-weixin' || plat === 'tg'">
        <view class="q-line"><view class="q-hr"></view><text class="q-t">{{ $t('login.or') }}</text><view class="q-hr"></view></view>
        <view class="cc-btn ghost" v-if="plat === 'mp-weixin'" @tap="doWx">🟢 {{ $t('login.wx') }}</view>
        <view class="cc-btn ghost" v-if="plat === 'tg'" @tap="doTg">✈️ {{ $t('login.tg') }}</view>
      </view>
    </view>

    <view class="agree" @tap="toggleAgree">
      <view class="cbox" :class="{ on: agreed }"><text v-if="agreed">✓</text></view>
      <text class="agree-t">{{ $t('login.agree') }}<text class="link" @tap.stop="openPage('agreement_user')">{{ $t('mine.agreement') }}</text>{{ $t('login.and') }}<text class="link" @tap.stop="openPage('agreement_privacy')">{{ $t('mine.privacy') }}</text></text>
    </view>
    <view class="guest" @tap="back">{{ $t('login.guest') }}</view>
  </view>
</template>

<script>
import { getNavBarInfo } from '@/common/navbar.js'
import AUTH from '@/common/auth.js'
import { platform } from '@/utils/platform.js'

export default {
  data() {
    return {
      nav: getNavBarInfo(), plat: platform(),
      mode: 'account', isRegister: false, username: '', password: '', confirmPwd: '', showPwd: false,
      mobileInput: '', smsCode: '', picCode: '', captchaKey: '', captchaUrl: '', cd: 0, timer: null,
      loading: false, agreed: false,
    }
  },
  computed: {
    // H5：不使用 type=password（Chrome 会对密码框强制自动填充账号密码），改用文本框 + CSS 遮罩；小程序仍用原生密码框
    pwdAttr() {
      // #ifdef H5
      return false
      // #endif
      // #ifndef H5
      return !this.showPwd
      // #endif
    },
  },
  onReady() { this.applyMask() },
  onShow() { this.applyMask() },
  onUnload() { clearInterval(this.timer) },
  methods: {
    toggleEye() { this.showPwd = !this.showPwd; this.applyMask() },
    // H5：直接给真实 input 元素设置遮罩样式（不依赖样式穿透，输入框重新渲染后也会重设）
    applyMask() {
      // #ifdef H5
      setTimeout(() => {
        document.querySelectorAll('.pwd-field input').forEach(el => {
          el.style.webkitTextSecurity = this.showPwd ? 'none' : 'disc'
          el.style.textSecurity = this.showPwd ? 'none' : 'disc'
        })
      }, 30)
      // #endif
    },
    toggleReg() { this.isRegister = !this.isRegister; this.password = ''; this.confirmPwd = ''; this.applyMask() },
    toggleAgree() { this.agreed = !this.agreed },
    toast(t) { uni.showToast({ title: t, icon: 'none' }) },
    checkAgree() {
      if (this.agreed) return true
      uni.showModal({ title: this.$t('login.agreeTitle'), content: this.$t('login.agreeContent'), showCancel: false, confirmText: this.$t('common.gotIt'), confirmColor: '#E8843C' })
      return false
    },
    saveLogin(data, mobile) {
      this.vuex('token', data.token)
      this.vuex('uid', data.uid)
      if (mobile || data.mobile) this.vuex('mobile', mobile || data.mobile)
      if (this.referrer) AUTH.bindSeller()
      uni.showToast({ title: this.$t('login.ok'), icon: 'success' })
      setTimeout(() => this.back(), 600)
    },
    back() {
      if (getCurrentPages().length > 1) uni.navigateBack()
      else uni.switchTab({ url: '/pages/index/index' })
    },
    openPage(key) { uni.navigateTo({ url: '/pages/cms/page?key=' + key }) },

    // —— 账号密码 ——
    async doAccount() {
      if (!this.checkAgree() || this.loading) return
      if (!this.username.trim()) return this.toast(this.$t('login.username'))
      if (this.isRegister) {
        if (this.password.length < 6) return this.toast(this.$t('login.pwdShort'))
        if (this.password !== this.confirmPwd) return this.toast(this.$t('login.pwdDiff'))
      } else if (!this.password) return this.toast(this.$t('login.password'))
      this.loading = true
      try {
        const res = this.isRegister
          ? await this.$wxapi.register_username({ username: this.username.trim(), pwd: this.password, autoLogin: true, referrer: this.referrer || '' })
          : await this.$wxapi.login_username({ deviceId: 'uniapp', deviceName: 'uniapp', username: this.username.trim(), pwd: this.password })
        if (res.code === 0) this.saveLogin(res.data)
        else this.toast(res.msg || this.$t('common.fail'))
      } catch (e) { this.toast(this.$t('common.netError')) }
      this.loading = false
    },

    // —— 短信 ——
    switchSms() {
      this.mode = 'sms'
      if (!this.captchaKey) this.refreshCaptcha()
    },
    refreshCaptcha() {
      this.captchaKey = 'cc' + Date.now()
      try { this.captchaUrl = this.$wxapi.graphValidateCodeUrl(this.captchaKey) } catch (e) { this.captchaUrl = '' }
    },
    async sendCode() {
      if (this.cd > 0) return
      if (!/^1\d{10}$/.test(this.mobileInput)) return this.toast(this.$t('login.mobileErr'))
      try {
        const res = await this.$wxapi.smsValidateCode(this.mobileInput, this.captchaKey, this.picCode)
        if (res.code !== 0) { this.refreshCaptcha(); return this.toast(res.msg || this.$t('common.fail')) }
        this.toast(this.$t('login.sent'))
        this.cd = 60
        this.timer = setInterval(() => { this.cd--; if (this.cd <= 0) clearInterval(this.timer) }, 1000)
      } catch (e) { this.toast(this.$t('common.netError')) }
    },
    async doSms() {
      if (!this.checkAgree() || this.loading) return
      if (!/^1\d{10}$/.test(this.mobileInput)) return this.toast(this.$t('login.mobileErr'))
      if (!this.smsCode) return this.toast(this.$t('login.code'))
      this.loading = true
      try {
        const res = await this.$wxapi.loginMobileSmsCode({ mobile: this.mobileInput, code: this.smsCode, autoReg: true, referrer: this.referrer || '' })
        if (res.code === 0) this.saveLogin(res.data, this.mobileInput)
        else this.toast(res.msg || this.$t('common.fail'))
      } catch (e) { this.toast(this.$t('common.netError')) }
      this.loading = false
    },

    // —— 微信一键 ——
    async doWx() {
      if (!this.checkAgree() || this.loading) return
      this.loading = true
      try {
        let res = await AUTH.login20241224()
        if (res && res.code === 10000) {
          res = await AUTH.authorize()
        }
        if (res && res.code === 0) {
          this.vuex('token', this.$store.state.token)
          uni.showToast({ title: this.$t('login.ok'), icon: 'success' })
          setTimeout(() => this.back(), 600)
        }
      } catch (e) { this.toast(this.$t('common.netError')) }
      this.loading = false
    },

    // —— Telegram 一键（PRD 4.1.4：tg_{id} 账号；initDataUnsafe 未验签，仅低敏场景）——
    async doTg() {
      if (!this.checkAgree() || this.loading) return
      // #ifdef H5
      try {
        const u = window.Telegram.WebApp.initDataUnsafe.user
        const username = 'tg_' + u.id
        const pwd = 'Tg@' + u.id + '#cc'
        this.loading = true
        let res = await this.$wxapi.login_username({ deviceId: 'tg', deviceName: 'telegram', username, pwd })
        if (res.code !== 0) {
          res = await this.$wxapi.register_username({ username, pwd, autoLogin: true, nickName: u.first_name || username, postJsonString: JSON.stringify({ tgId: u.id, tgUsername: u.username || '', tgLang: u.language_code || '' }) })
        }
        this.loading = false
        if (res.code === 0) {
          this.vuex('nickName', u.first_name || '')
          return this.saveLogin(res.data)
        }
        this.toast(res.msg || this.$t('common.fail'))
      } catch (e) {
        this.loading = false
        this.toast(this.$t('common.netError'))
      }
      // #endif
    },
  },
}
</script>

<style>
/* H5 密码遮罩（配合 pwdAttr，避免 Chrome 自动填充） */
.pwd-mask input, .pwd-mask .uni-input-input { -webkit-text-security: disc; }
</style>
<style lang="scss" scoped>
.page { min-height: 100vh; background: linear-gradient(180deg, #FFEBD8 0, #FFF9F3 600rpx); position: relative; overflow: hidden; padding-bottom: 60rpx; }
.deco { position: absolute; border-radius: 50%; pointer-events: none; }
.d1 { width: 520rpx; height: 520rpx; right: -180rpx; top: -120rpx; background: radial-gradient(circle, rgba(240, 151, 90, 0.28), transparent 70%); }
.d2 { width: 420rpx; height: 420rpx; left: -160rpx; top: 380rpx; background: radial-gradient(circle, rgba(244, 167, 185, 0.25), transparent 70%); }
.logo-area { position: relative; display: flex; flex-direction: column; align-items: center; padding-bottom: 44rpx; }
.logo { width: 150rpx; height: 150rpx; margin-top: 40rpx; border-radius: 50%; box-shadow: 0 16rpx 40rpx rgba(201, 106, 40, 0.3); }
.app-name { margin-top: 24rpx; font-size: 46rpx; font-weight: 800; letter-spacing: 6rpx; }
.app-slogan { margin-top: 8rpx; font-size: 24rpx; color: $text-2; letter-spacing: 4rpx; }
.card { position: relative; margin: 0 40rpx; padding: 12rpx 0 40rpx; border-radius: 40rpx; box-shadow: $shadow-lg; }
.tabs { display: flex; margin: 16rpx 36rpx 0; background: $surface-2; border-radius: 999rpx; padding: 6rpx; }
.tab { flex: 1; text-align: center; padding: 18rpx 0; border-radius: 999rpx; font-size: 27rpx; color: $text-2; &.on { background: #fff; color: $primary-dark; font-weight: 700; box-shadow: 0 4rpx 14rpx rgba(61, 43, 31, 0.1); } }
.form { padding: 34rpx 36rpx 0; display: flex; flex-direction: column; gap: 22rpx; }
.field { display: flex; align-items: center; height: 96rpx; padding: 0 28rpx; border-radius: 24rpx; background: $surface-2; border: 2rpx solid transparent; &:focus-within { border-color: $primary; background: #fff; } }
.f-ico { font-size: 32rpx; margin-right: 18rpx; }
.f-input { flex: 1; font-size: 28rpx; height: 100%; }
.f-eye { padding-left: 14rpx; font-size: 32rpx; opacity: 0.6; }
.f-code { padding-left: 20rpx; font-size: 25rpx; color: $primary-dark; font-weight: 700; &.dis { color: $text-3; } }
.captcha { width: 160rpx; height: 64rpx; margin-left: 12rpx; }
.ph { color: $text-3; }
.switch { text-align: center; font-size: 25rpx; color: $primary-dark; padding-top: 6rpx; }
.quick { padding: 30rpx 36rpx 0; }
.q-line { display: flex; align-items: center; margin-bottom: 24rpx; }
.q-hr { flex: 1; height: 2rpx; background: $border; }
.q-t { margin: 0 24rpx; font-size: 22rpx; color: $text-3; }
.agree { position: relative; display: flex; align-items: flex-start; margin: 36rpx 56rpx 0; }
.cbox { flex-shrink: 0; width: 36rpx; height: 36rpx; border-radius: 10rpx; border: 3rpx solid $text-3; margin-right: 16rpx; margin-top: 4rpx; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 22rpx; &.on { background: $primary; border-color: $primary; } }
.agree-t { flex: 1; font-size: 23rpx; color: $text-2; line-height: 1.7; }
.link { color: $primary-dark; }
.guest { position: relative; margin-top: 36rpx; text-align: center; font-size: 25rpx; color: $text-3; text-decoration: underline; }
</style>
