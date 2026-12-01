<template>
  <view class="page">
    <view class="hero" :style="{ paddingTop: nav.statusBarHeight + 'px' }">
      <view class="hero-bar" :style="{ height: nav.navBarHeight + 'px' }"><text class="hero-title serif">{{ $t('tab.mine') }}</text></view>
      <view class="profile" @tap="onProfile">
        <image class="avatar" :src="avatarUrl" mode="aspectFill" />
        <view class="p-info">
          <text class="p-name serif">{{ displayName }}</text>
          <view class="p-sub" v-if="token"><text class="level" @tap.stop="goLevel">{{ levelInfo.current ? levelInfo.current.name : $t('level.normal') }}</text><text class="p-mobile">{{ mobile || '' }}</text></view>
          <text class="p-sub login-tip" v-else>{{ $t('mine.loginTip') }}</text>
        </view>
        <view class="p-btn" v-if="!token">{{ $t('mine.login') }}</view>
        <text class="p-arrow" v-else>›</text>
      </view>
      <view class="lv-bar" v-if="token && levelInfo.levels.length" @tap="goLevel">
        <view class="lv-fill" :style="{ width: lvPercent + '%' }"></view>
        <text class="lv-text">{{ lvText }} ›</text>
      </view>
    </view>

    <view class="assets cc-card">
      <view class="asset" @tap="go('/pages/member/balance')"><text class="asset-n serif">{{ $money(wallet.balance) }}</text><text class="asset-l">{{ $t('mine.balance') }}</text></view>
      <view class="asset" @tap="go('/pages/score/index')"><text class="asset-n serif">{{ wallet.score }}</text><text class="asset-l">{{ $t('mine.score') }}</text></view>
      <view class="asset" @tap="go('/pages/member/coupons')"><text class="asset-n serif">{{ couponCount }}</text><text class="asset-l">{{ $t('mine.coupon') }}</text></view>
    </view>

    <view class="orders cc-card">
      <view class="orders-head" @tap="go('/pages/order/index')"><text class="sec-t">{{ $t('mine.myOrders') }}</text><text class="sec-more">{{ $t('mine.allOrders') }} ›</text></view>
      <view class="orders-row">
        <view class="od" v-for="o in orderEntries" :key="o.key" @tap="go('/pages/order/index?tab=' + o.key)">
          <view class="od-ico"><text>{{ o.icon }}</text><view class="badge" v-if="counts[o.key]">{{ counts[o.key] }}</view></view>
          <text class="od-t">{{ $t('order.tab.' + o.key) }}</text>
        </view>
      </view>
    </view>

    <view class="menu cc-card">
      <view class="m-item" v-for="m in menus" :key="m.key" @tap="onMenu(m)">
        <text class="m-ico">{{ m.icon }}</text>
        <text class="m-t">{{ $t(m.text) }}</text>
        <text class="m-extra" v-if="m.key === 'lang'">{{ langLabel }}</text>
        <text class="m-extra" v-if="m.key === 'birthday' && birthdayCount">{{ birthdayCount }}</text>
        <text class="m-arrow">›</text>
      </view>
    </view>

    <view class="logout" v-if="token" @tap="logout">{{ $t('mine.logout') }}</view>
    <view class="copy"><text>{{ $mallName() }} · {{ $mallSlogan() }}</text><text class="copy-s">Powered by SweetCircle 甜圈</text></view>
    <view style="height: 40rpx"></view>
  </view>
</template>

<script>
import { getNavBarInfo } from '@/common/navbar.js'
import { applyTabBar } from '@/services/cart.js'
import { getWallet, refreshUserInfo } from '@/services/user.js'
import { getLevelInfo } from '@/services/level.js'
import { listBirthdays } from '@/services/birthday.js'
import { listCoupons } from '@/services/coupon.js'
import { listOrders, countByStage } from '@/services/order.js'
import AUTH from '@/common/auth.js'
import { LANGS } from '@/utils/i18n.js'

export default {
  data() {
    return {
      nav: getNavBarInfo(),
      wallet: { balance: 0, score: 0 }, couponCount: 0, birthdayCount: 0, counts: {}, levelInfo: { levels: [], current: null, next: null, progress: null },
      orderEntries: [
        { key: 'unpaid', icon: '💳' }, { key: 'making', icon: '🧁' }, { key: 'ready', icon: '🎁' }, { key: 'done', icon: '⭐' },
      ],
      menus: [
        { key: 'birthday', icon: '🎂', text: 'mine.birthday', url: '/pages/member/birthday' },
        { key: 'recharge', icon: '💎', text: 'mine.recharge', url: '/pages/member/recharge' },
        { key: 'coupons', icon: '🎫', text: 'mine.couponCenter', url: '/pages/member/coupons' },
        { key: 'address', icon: '🏠', text: 'mine.address', url: '/pages/address/list' },
        { key: 'shop', icon: '📍', text: 'mine.shops', url: '/pages/shop/list' },
        { key: 'gallery', icon: '🖼️', text: 'mine.gallery', url: '/pages/gallery/index' },
        { key: 'lang', icon: '🌐', text: 'mine.lang', url: '/pages/settings/lang' },
        { key: 'agreement', icon: '📄', text: 'mine.agreement', url: '/pages/cms/page?key=agreement_user' },
        { key: 'privacy', icon: '🔒', text: 'mine.privacy', url: '/pages/cms/page?key=agreement_privacy' },
        { key: 'service', icon: '💬', text: 'mine.service', url: '' },
      ],
    }
  },
  computed: {
    displayName() {
      if (!this.token) return this.$t('mine.guest')
      const info = this.apiUserInfoMap
      return this.nickName || (info && info.base && info.base.nick) || this.mobile || this.$t('mine.member')
    },
    avatarUrl() {
      const info = this.apiUserInfoMap
      return (this.token && info && info.base && info.base.avatarUrl) || '/static/brand/logo.png'
    },
    // 升级进度条百分比 / 文案：读自会员等级接口
    lvPercent() {
      const l = this.levelInfo
      if (!l.next) return 100
      return l.progress ? l.progress.percent : 0
    },
    lvText() {
      const { next, progress } = this.levelInfo
      if (!next) return this.$t('level.top')
      if (!progress) return this.$t('level.view')
      const key = { amount: 'level.needAmount', payNumber: 'level.needPay', score: 'level.needScore' }[progress.type]
      return this.$t(key, { n: progress.type === 'amount' ? this.$money(progress.remain) : progress.remain, name: next.name })
    },    langLabel() { return (LANGS.find(l => l.key === this.lang) || LANGS[0]).label },
  },
  onShow() {
    applyTabBar()
    this.load()
  },
  onPullDownRefresh() { this.load().then(() => uni.stopPullDownRefresh()) },
  methods: {
    async load() {
      refreshUserInfo()
      listBirthdays().then(l => { this.birthdayCount = l.length })
      getLevelInfo().then(r => { this.levelInfo = r })
      this.wallet = await getWallet()
      const cs = await listCoupons()
      this.couponCount = cs.filter(c => c.status === 0).length
      const orders = await listOrders()
      this.counts = countByStage(orders)
    },
    go(url) { uni.navigateTo({ url }) },
    goLevel() { uni.navigateTo({ url: '/pages/member/level' }) },
    onProfile() {
      if (!this.token) return this.go('/pages/login/index')
      this.go('/pages/settings/profile')
    },
    onMenu(m) {
      if (m.key === 'service') {
        return this.$callService()
      }
      this.go(m.url)
    },
    logout() {
      uni.showModal({
        content: this.$t('mine.logoutConfirm'), confirmColor: '#E8843C',
        success: async r => {
          if (!r.confirm) return
          await AUTH.loginOut()
          this.vuex('apiUserInfoMap', undefined)
          this.load()
        },
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.hero { padding-bottom: 150rpx; background: $grad-dark; position: relative; overflow: hidden; border-radius: 0 0 56rpx 56rpx; }
.hero::before { content: ''; position: absolute; right: -120rpx; top: -80rpx; width: 460rpx; height: 460rpx; border-radius: 50%; background: radial-gradient(circle, rgba(240, 151, 90, 0.45), transparent 68%); }
.hero-bar { display: flex; align-items: center; padding-left: 32rpx; }
.hero-title { font-size: 38rpx; font-weight: 800; color: #FFE9D2; letter-spacing: 4rpx; }
.profile { position: relative; display: flex; align-items: center; margin: 24rpx 32rpx 0; }
.avatar { width: 124rpx; height: 124rpx; border-radius: 50%; border: 6rpx solid rgba(255, 233, 210, 0.9); background: #FFF9F3; }
.p-info { flex: 1; margin-left: 26rpx; display: flex; flex-direction: column; min-width: 0; }
.p-name { font-size: 38rpx; font-weight: 800; color: #FFE9D2; }
.p-sub { margin-top: 10rpx; display: flex; align-items: center; font-size: 23rpx; color: #D9C3AE; &.login-tip { display: block; } }
.level { padding: 2rpx 18rpx; border-radius: 999rpx; background: linear-gradient(135deg, #E9C46A, #C9A227); color: #3D2B1F; font-weight: 700; font-size: 21rpx; margin-right: 14rpx; }
.p-btn { padding: 14rpx 36rpx; border-radius: 999rpx; background: $grad-primary; color: #fff; font-size: 26rpx; font-weight: 700; }
.p-arrow { color: #D9C3AE; font-size: 44rpx; }
.lv-bar { position: relative; margin: 30rpx 32rpx 0; height: 44rpx; border-radius: 999rpx; background: rgba(255, 255, 255, 0.12); overflow: hidden; }
.lv-fill { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(90deg, #F0975A, #E9C46A); border-radius: 999rpx; }
.lv-text { position: relative; line-height: 44rpx; text-align: center; font-size: 21rpx; color: #fff; display: block; }

.assets { position: relative; margin: -100rpx 28rpx 0; padding: 34rpx 0; display: flex; }
.asset { flex: 1; display: flex; flex-direction: column; align-items: center; & + .asset { border-left: 2rpx solid $border; } }
.asset-n { font-size: 46rpx; font-weight: 800; color: $text; }
.asset-l { margin-top: 6rpx; font-size: 23rpx; color: $text-2; }
.orders { margin: 22rpx 28rpx 0; padding: 28rpx 20rpx 30rpx; }
.orders-head { display: flex; justify-content: space-between; align-items: baseline; padding: 0 12rpx 22rpx; }
.sec-t { font-size: 30rpx; font-weight: 800; }
.sec-more { font-size: 23rpx; color: $text-2; }
.orders-row { display: flex; }
.od { flex: 1; display: flex; flex-direction: column; align-items: center; }
.od-ico { position: relative; width: 92rpx; height: 92rpx; border-radius: 32rpx; background: $primary-light; display: flex; align-items: center; justify-content: center; font-size: 42rpx; }
.badge { position: absolute; top: -8rpx; right: -8rpx; min-width: 34rpx; height: 34rpx; padding: 0 8rpx; box-sizing: border-box; border-radius: 17rpx; background: $danger; color: #fff; font-size: 20rpx; text-align: center; line-height: 34rpx; }
.od-t { margin-top: 12rpx; font-size: 23rpx; color: $text; }
.menu { margin: 22rpx 28rpx 0; padding: 8rpx 28rpx; }
.m-item { display: flex; align-items: center; padding: 30rpx 0; border-bottom: 2rpx solid $border; &:last-child { border-bottom: none; } }
.m-ico { font-size: 38rpx; width: 64rpx; }
.m-t { flex: 1; font-size: 28rpx; }
.m-extra { font-size: 23rpx; color: $text-3; margin-right: 10rpx; }
.m-arrow { color: $text-3; font-size: 34rpx; }
.logout { margin: 28rpx 28rpx 0; height: 88rpx; line-height: 88rpx; text-align: center; border-radius: 999rpx; background: #fff; color: $text-2; font-size: 27rpx; box-shadow: $shadow; }
.copy { margin-top: 40rpx; display: flex; flex-direction: column; align-items: center; font-size: 22rpx; color: $text-3; }
.copy-s { margin-top: 6rpx; font-size: 19rpx; letter-spacing: 2rpx; }
</style>
