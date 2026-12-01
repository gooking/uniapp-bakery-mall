<template>
  <view class="page">
    <nav-bar :title="$t('coupon.title')" />
    <view class="seg">
      <view class="seg-i" :class="{ on: tab === 'mine' }" @tap="tab = 'mine'">{{ $t('coupon.mine') }}<text class="seg-n" v-if="usableCount">{{ usableCount }}</text></view>
      <view class="seg-i" :class="{ on: tab === 'center' }" @tap="tab = 'center'">{{ $t('coupon.center') }}</view>
    </view>

    <view class="list" v-if="tab === 'mine'">
      <cc-empty v-if="!token" :title="$t('coupon.loginTip')" :btn="$t('mine.login')" @action="goLogin" />
      <cc-empty v-else-if="!loading && !mine.length" :title="$t('coupon.empty')" :sub="$t('coupon.emptySub')" :btn="$t('coupon.toCenter')" @action="tab = 'center'" />
      <view class="cp" :class="{ used: c.status !== 0 }" v-for="c in mine" :key="c.id">
        <view class="cp-l"><view class="cp-m"><text class="cp-yen">¥</text><text class="cp-n serif">{{ c.money }}</text></view><text class="cp-th">{{ thText(c.threshold) }}</text></view>
        <view class="cp-r">
          <text class="cp-name">{{ c.name }}</text>
          <text class="cp-date">{{ $t('coupon.until', { d: c.dateEnd }) }}</text>
          <view class="cp-btn" v-if="c.status === 0" @tap="useNow">{{ $t('coupon.use') }}</view>
          <text class="cp-state" v-else>{{ stateText(c.status) }}</text>
        </view>
      </view>
    </view>

    <view class="list" v-else>
      <cc-empty v-if="!loading && !center.length" :title="$t('coupon.noCenter')" />
      <view class="cp" v-for="c in center" :key="c.id">
        <view class="cp-l"><view class="cp-m"><text class="cp-yen">¥</text><text class="cp-n serif" :class="{ sm: moneyText(c).length > 4 }">{{ moneyText(c) }}</text></view><text class="cp-th">{{ thText(c.threshold) }}</text></view>
        <view class="cp-r">
          <text class="cp-name">{{ c.name }}</text>
          <text class="cp-date">{{ validText(c) }}</text>
          <text class="cp-cost" v-if="costText(c)">{{ costText(c) }}</text>
          <view class="cp-btn" :class="{ dis: state(c) !== 'ok' }" @tap="claim(c)">{{ btnText(c) }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { listMyCoupons, listCenterCoupons, claimCoupon } from '@/services/coupon.js'

export default {
  data() { return { tab: 'mine', mine: [], center: [], loading: true, claiming: false } },
  computed: {
    usableCount() { return this.mine.filter(c => c.status === 0).length },
  },
  onLoad(opt) { if (opt && opt.tab === 'center') this.tab = 'center' },
  onShow() { this.load() },
  onPullDownRefresh() { this.load().then(() => uni.stopPullDownRefresh()) },
  methods: {
    async load() {
      const [mine, center] = await Promise.all([listMyCoupons(), listCenterCoupons()])
      this.mine = mine
      this.center = center
      this.loading = false
    },
    goLogin() { uni.navigateTo({ url: '/pages/login/index' }) },
    thText(n) { return n > 0 ? this.$t('coupon.threshold', { n }) : this.$t('coupon.noThreshold') },
    // 面额：固定面额显示一个数，区间面额显示 最小-最大
    moneyText(c) { return c.moneyMin === c.moneyMax ? String(c.moneyMax) : `${c.moneyMin}-${c.moneyMax}` },
    stateText(s) { return { 1: this.$t('coupon.invalid'), 2: this.$t('coupon.expired'), 3: this.$t('coupon.used') }[s] || this.$t('coupon.invalid') },
    validText(c) {
      if (c.days) return this.$t('coupon.valid', { n: c.days })
      return c.dateEnd ? this.$t('coupon.until', { d: c.dateEnd }) : ''
    },
    // 领取条件：积分兑换 / 付费购买
    costText(c) {
      if (c.needScore) return this.$t('coupon.needScore', { n: c.needScore })
      if (c.needAmount) return this.$t('coupon.needAmount', { n: c.needAmount })
      return ''
    },
    // ok 可领取 / done 已领满 / out 已抢光
    state(c) {
      if (c.left !== undefined && c.left !== null && c.left <= 0) return 'out'
      const got = this.mine.filter(m => m.pid === c.id).length
      if (c.personMax > 0 && got >= c.personMax) return 'done'
      return 'ok'
    },
    btnText(c) {
      const s = this.state(c)
      return s === 'out' ? this.$t('coupon.soldOut') : s === 'done' ? this.$t('coupon.claimed') : this.$t('coupon.claim')
    },
    async claim(c) {
      if (this.state(c) !== 'ok' || this.claiming) return
      if (!this.token) return this.goLogin()
      let pwd = ''
      // 口令券：先让用户输入口令
      if (c.needPwd) {
        pwd = await this.askPwd()
        if (!pwd) return
      }
      this.claiming = true
      uni.showLoading({ title: '', mask: true })
      try {
        const res = await claimCoupon(c, pwd)
        uni.hideLoading()
        this.claiming = false
        if (res.code === 0) {
          uni.showToast({ title: this.$t('coupon.claimOk'), icon: 'success' })
          return this.load()
        }
        uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
      } catch (e) {
        uni.hideLoading()
        this.claiming = false
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
    },
    askPwd() {
      return new Promise(resolve => {
        uni.showModal({
          title: this.$t('coupon.pwdTitle'), editable: true, placeholderText: this.$t('coupon.pwdPh'), confirmColor: '#E8843C',
          success: r => resolve(r.confirm ? String(r.content || '').trim() : ''),
          fail: () => resolve(''),
        })
      })
    },
    useNow() { uni.switchTab({ url: '/pages/custom/index' }) },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.seg { display: flex; margin: 12rpx 28rpx 0; background: $surface-2; border-radius: 999rpx; padding: 6rpx; }
.seg-i { flex: 1; text-align: center; padding: 18rpx 0; border-radius: 999rpx; font-size: 27rpx; color: $text-2; &.on { background: #fff; color: $primary-dark; font-weight: 700; box-shadow: 0 4rpx 14rpx rgba(61, 43, 31, 0.1); } }
.seg-n { margin-left: 8rpx; padding: 0 12rpx; border-radius: 999rpx; background: $primary; color: #fff; font-size: 20rpx; }
.list { padding: 24rpx 28rpx 0; }
.cp { display: flex; margin-bottom: 22rpx; border-radius: 28rpx; background: #fff; box-shadow: $shadow; overflow: hidden; position: relative; }
.cp::before, .cp::after { content: ''; position: absolute; left: 218rpx; width: 28rpx; height: 28rpx; border-radius: 50%; background: $bg; }
.cp::before { top: -14rpx; } .cp::after { bottom: -14rpx; }
.cp-l { width: 232rpx; padding: 34rpx 0; background: $grad-primary; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.cp-m { display: flex; align-items: baseline; }
.cp-yen { font-size: 28rpx; }
.cp-n { font-size: 68rpx; font-weight: 800; margin-left: 4rpx; line-height: 1; &.sm { font-size: 44rpx; } }
.cp-th { margin-top: 10rpx; font-size: 21rpx; opacity: 0.92; }
.cp-r { flex: 1; padding: 26rpx 28rpx; display: flex; flex-direction: column; position: relative; min-width: 0; }
.cp-name { font-size: 29rpx; font-weight: 700; }
.cp-date { margin-top: 8rpx; font-size: 22rpx; color: $text-3; }
.cp-cost { margin-top: 6rpx; font-size: 22rpx; color: $primary-dark; }
.cp-btn { align-self: flex-end; margin-top: 14rpx; padding: 10rpx 28rpx; border-radius: 999rpx; background: $grad-dark; color: #FFE9D2; font-size: 23rpx; &.dis { background: $surface-2; color: $text-3; } }
.cp-state { align-self: flex-end; margin-top: 14rpx; font-size: 23rpx; color: $text-3; }
.cp.used { opacity: 0.55; .cp-l { background: #BBA894; } }
</style>
