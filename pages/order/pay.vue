<template>
  <view class="page">
    <nav-bar :title="paid ? $t('pay.resultTitle') : $t('pay.title')" :show-back="!paid" />

    <!-- 支付成功 -->
    <view v-if="paid" class="result">
      <view class="ok-ring"><text class="ok-mark">✓</text></view>
      <text class="ok-title serif">{{ $t('pay.success') }}</text>
      <text class="ok-sub">{{ okSub }}</text>
      <view class="code-card cc-card" v-if="order">
        <text class="code-label">{{ $t('order.pickCode') }}</text>
        <text class="code-num serif">{{ order.qudanhao }}</text>
        <text class="code-order">{{ $t('order.no') }} {{ order.orderNumber }}</text>
        <view class="code-tip" v-if="order.balance > 0 && !order.balancePaid">💡 {{ $t('pay.balanceTip', { amount: $money(order.balance) }) }}</view>
      </view>
      <view class="cc-btn" @tap="goOrder">{{ $t('pay.viewOrder') }}</view>
      <view class="cc-btn ghost second" @tap="goHome">{{ $t('pay.backHome') }}</view>
    </view>

    <!-- 收银台 -->
    <view v-else-if="order">
      <view class="amount-card">
        <text class="amount-label">{{ kindLabel }}</text>
        <view class="amount-row"><text class="amount-yen">¥</text><text class="amount-num">{{ $money(amount) }}</text></view>
        <view class="timer" v-if="countdown">⏱ {{ $t('pay.remain') }} {{ countdown }}</view>
        <!-- <text class="amount-sub" v-if="kind === 'deposit'">{{ $t('pay.totalHint', { total: $money(order.total), balance: $money(order.balance) }) }}</text> -->
      </view>

      <view class="methods cc-card">
        <!-- TG：仅一个按钮 -->
        <template v-if="plat === 'tg'">
          <text class="m-tip">{{ $t('pay.tgTip') }}</text>
        </template>
        <template v-else>
          <view class="method" :class="{ on: method === 'balance' }" @tap="method = 'balance'">
            <text class="m-ico">💰</text>
            <view class="m-info"><text class="m-name">{{ $t('pay.balance') }}</text><text class="m-sub" :class="{ warn: balanceLack }">{{ $t('pay.balanceHas', { n: $money(wallet.balance) }) }}<text v-if="balanceLack"> · {{ $t('pay.lack') }}</text></text></view>
            <view class="radio"><view class="radio-in" v-if="method === 'balance'"></view></view>
          </view>
          <view class="method" :class="{ on: method === 'wxpay' }" @tap="method = 'wxpay'" v-if="plat !== 'offline'">
            <text class="m-ico">🟢</text>
            <view class="m-info"><text class="m-name">{{ $t('pay.wechat') }}</text><text class="m-sub" v-if="order.mock">{{ $t('pay.demo') }}</text></view>
            <view class="radio"><view class="radio-in" v-if="method === 'wxpay'"></view></view>
          </view>
          <view class="method" :class="{ on: method === 'alipay' }" @tap="method = 'alipay'" v-if="plat === 'h5'">
            <text class="m-ico">🔵</text>
            <view class="m-info"><text class="m-name">{{ $t('pay.alipay') }}</text></view>
            <view class="radio"><view class="radio-in" v-if="method === 'alipay'"></view></view>
          </view>
          <view class="method" :class="{ on: method === 'offline' }" @tap="method = 'offline'" v-if="plat === 'offline'">
            <text class="m-ico">🏪</text>
            <view class="m-info"><text class="m-name">{{ $t('pay.offline') }}</text><text class="m-sub">{{ $t('pay.offlineSub') }}</text></view>
            <view class="radio"><view class="radio-in" v-if="method === 'offline'"></view></view>
          </view>
        </template>
      </view>
      <view style="height: 180rpx"></view>
      <view class="bar">
        <view class="cc-btn pay-btn" :class="{ disabled: paying }" @tap="doPay">{{ plat === 'tg' ? $t('pay.payNow') : $t('pay.confirm', { n: $money(amount) }) }}</view>
      </view>
    </view>
    <view v-else class="loading skeleton"></view>
  </view>
</template>

<script>
import { getOrder, mockPay, payWithBalance } from '@/services/order.js'
import { getWallet, getLocalWallet } from '@/services/user.js'
import { platform } from '@/utils/platform.js'
import PAY from '@/common/pay.js'

export default {
  data() {
    return {
      id: '', isMock: false, kind: 'full', order: null, wallet: { balance: 0, score: 0 },
      method: 'balance', paying: false, paid: false, countdown: '', timer: null, plat: 'h5',
    }
  },
  computed: {
    amount() {
      if (!this.order) return 0
      return this.kind === 'balance' ? this.order.balance : this.order.deposit
    },
    kindLabel() { return this.kind === 'deposit' ? this.$t('pay.depositLabel') : this.kind === 'balance' ? this.$t('pay.balanceLabel') : this.$t('pay.amountLabel') },
    balanceLack() { return this.wallet.balance < this.amount },
    okSub() { return this.kind === 'deposit' ? this.$t('pay.okDeposit') : this.kind === 'balance' ? this.$t('pay.okBalance') : this.$t('pay.okFull') },
  },
  async onLoad(opt) {
    this.id = opt.id
    this.isMock = opt.mock === '1'
    this.kind = opt.kind || 'full'
    this.plat = this.detectPlat()
    this.method = this.plat === 'offline' ? 'offline' : 'wxpay'
    await this.load()
    this.startTimer()
  },
  onUnload() { clearInterval(this.timer) },
  methods: {
    detectPlat() {
      const p = platform()
      if (p === 'tg') return 'tg'
      if (p === 'mp-weixin' || p === 'h5') return p === 'mp-weixin' ? 'mp' : 'h5'
      return 'offline'
    },
    async load() {
      this.order = await getOrder(this.id, this.isMock)
      this.wallet = this.order && !this.order.mock ? await getWallet() : await getLocalWallet()
      if (!this.order) {
        uni.showToast({ title: this.$t('common.notFound'), icon: 'none' })
        return setTimeout(() => uni.navigateBack(), 1200)
      }
      if (this.order.quoteStatus === 'pending') {
        uni.showToast({ title: this.$t('order.quoteWait'), icon: 'none' })
        return setTimeout(() => uni.redirectTo({ url: '/pages/order/detail?id=' + this.id + '&mock=' + (this.isMock ? 1 : 0) }), 1200)
      }
      if (this.order.status === -1) {
        uni.showToast({ title: this.$t('pay.closed'), icon: 'none' })
        setTimeout(() => uni.redirectTo({ url: '/pages/order/detail?id=' + this.id + '&mock=' + (this.isMock ? 1 : 0) }), 1200)
      }
      if (this.balanceLack && this.method === 'balance') this.method = this.plat === 'offline' ? 'offline' : 'wxpay'
    },
    startTimer() {
      if (!this.order || this.kind === 'balance' || !this.order.dateClose) return
      const tick = () => {
        const left = Math.max(0, Math.floor((this.order.dateClose - Date.now()) / 1000))
        const m = ('0' + Math.floor(left / 60)).slice(-2), s = ('0' + (left % 60)).slice(-2)
        this.countdown = `${m}:${s}`
        if (left <= 0) { clearInterval(this.timer); this.load() }
      }
      tick()
      this.timer = setInterval(tick, 1000)
    },
    async doPay() {
      if (this.paying) return
      // TG：弹框占位（PRD 4.6.5）
      if (this.plat === 'tg') return this.tgPopup()
      if (this.method === 'balance' && this.balanceLack) {
        return uni.showModal({
          content: this.$t('pay.lackConfirm'), confirmText: this.$t('pay.toRecharge'), confirmColor: '#E8843C',
          success: r => { if (r.confirm) uni.navigateTo({ url: '/pages/member/recharge' }) },
        })
      }
      this.paying = true
      try {
        if (this.method === 'balance') {
          const res = await payWithBalance(this.order, this.kind)
          if (res.code === 0) return this.onSuccess(res.order)
          return uni.showToast({ title: res.msg || this.$t('pay.failed'), icon: 'none' })
        }
        if (this.method === 'offline') {
          uni.showModal({ content: this.$t('pay.offlineDone'), showCancel: false, confirmColor: '#E8843C', success: () => this.goOrder() })
          return
        }
        if (this.order.mock) {
          // 演示环境：模拟第三方支付
          const ok = await new Promise(resolve => uni.showModal({ title: this.$t('pay.demoTitle'), content: this.$t('pay.demoContent', { n: this.$money(this.amount) }), confirmColor: '#E8843C', success: r => resolve(r.confirm) }))
          if (!ok) return
          const res = mockPay(this.order, this.kind, this.method)
          if (res.code === 0) this.onSuccess(res.order)
          return
        }
        // 真实支付：各端网关
        PAY.pay(this.method === 'alipay' ? 'alipay' : 'wxpay', {}, this.amount, this.$t('pay.payName'), this.order.orderNumber, { type: 0, id: this.order.id }, () => this.afterReal(), () => { this.paying = false; uni.showToast({ title: this.$t('pay.failed'), icon: 'none' }) })
      } finally {
        if (this.method === 'balance' || this.order.mock) this.paying = false
      }
    },
    async afterReal() {
      // 支付结果以服务端为准：轮询 3 次
      for (let i = 0; i < 3; i++) {
        const o = await getOrder(this.id, false)
        if (o && o.status >= 1) return this.onSuccess(o)
        await new Promise(r => setTimeout(r, 2000))
      }
      this.paying = false
      uni.showToast({ title: this.$t('pay.confirming'), icon: 'none' })
    },
    onSuccess(order) {
      clearInterval(this.timer)
      this.order = order
      this.paid = true
      this.paying = false
      try { uni.vibrateShort({ type: 'medium' }) } catch (e) { /* ignore */ }
    },
    tgPopup() {
      const msg = this.$t('pay.tgPopup')
      // #ifdef H5
      try {
        const tg = window.Telegram && window.Telegram.WebApp
        if (tg && tg.showPopup) {
          tg.showPopup({ message: msg, buttons: [{ id: 'service', type: 'default', text: this.$t('pay.contact') }, { id: 'ok', type: 'close', text: this.$t('common.gotIt') }] }, id => {
            if (id === 'service') this.contactTG()
          })
          return
        }
      } catch (e) { /* 降级到自绘弹框 */ }
      // #endif
      uni.showModal({
        content: msg, confirmText: this.$t('pay.contact'), cancelText: this.$t('common.gotIt'), confirmColor: '#E8843C',
        success: r => { if (r.confirm) this.contactTG() },
      })
    },
    contactTG() {
      const link = this.$sys('serviceLink')
      // #ifdef H5
      if (link) return window.open(link, '_blank')
      // #endif
      this.$callService()
    },
    goOrder() { uni.redirectTo({ url: `/pages/order/detail?id=${this.id}&mock=${this.isMock ? 1 : 0}` }) },
    goHome() { uni.switchTab({ url: '/pages/index/index' }) },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.amount-card { margin: 24rpx 28rpx 0; padding: 56rpx 32rpx 44rpx; border-radius: 36rpx; background: $grad-dark; display: flex; flex-direction: column; align-items: center; position: relative; overflow: hidden; }
.amount-card::after { content: ''; position: absolute; right: -80rpx; top: -80rpx; width: 300rpx; height: 300rpx; border-radius: 50%; background: radial-gradient(circle, rgba(240, 151, 90, 0.4), transparent 70%); }
.amount-label { font-size: 26rpx; color: #E8D5C2; }
.amount-row { display: flex; align-items: baseline; margin-top: 12rpx; color: #FFE9D2; }
.amount-yen { font-size: 40rpx; }
.amount-num { font-size: 96rpx; font-weight: 800; font-family: $serif; margin-left: 6rpx; line-height: 1.1; }
.timer { margin-top: 20rpx; padding: 8rpx 24rpx; border-radius: 999rpx; background: rgba(255, 255, 255, 0.12); color: #F0975A; font-size: 24rpx; }
.amount-sub { margin-top: 18rpx; font-size: 22rpx; color: #BBA894; }
.methods { margin: 24rpx 28rpx 0; padding: 12rpx 28rpx; }
.method { display: flex; align-items: center; padding: 30rpx 0; border-bottom: 2rpx solid $border; &:last-child { border-bottom: none; } }
.m-ico { font-size: 44rpx; }
.m-info { flex: 1; margin-left: 22rpx; display: flex; flex-direction: column; }
.m-name { font-size: 29rpx; font-weight: 700; }
.m-sub { font-size: 22rpx; color: $text-2; margin-top: 4rpx; &.warn { color: $danger; } }
.m-tip { padding: 30rpx 0; font-size: 25rpx; color: $text-2; line-height: 1.7; }
.radio { width: 38rpx; height: 38rpx; border-radius: 50%; border: 3rpx solid $text-3; display: flex; align-items: center; justify-content: center; }
.method.on .radio { border-color: $primary; }
.radio-in { width: 20rpx; height: 20rpx; border-radius: 50%; background: $primary; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
.pay-btn { width: 100%; box-sizing: border-box;}
.loading { margin: 40rpx 28rpx; height: 400rpx; }

.result { display: flex; flex-direction: column; align-items: center; padding: 60rpx 40rpx; }
.ok-ring { width: 160rpx; height: 160rpx; border-radius: 50%; background: linear-gradient(135deg, #8FC97A, #5FA85F); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 16rpx rgba(95, 168, 95, 0.15), 0 0 0 36rpx rgba(95, 168, 95, 0.07); animation: pop 0.5s cubic-bezier(0.2, 1.4, 0.4, 1); }
.ok-mark { font-size: 88rpx; color: #fff; font-weight: 700; }
@keyframes pop { 0% { transform: scale(0.3); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
.ok-title { margin-top: 56rpx; font-size: 44rpx; font-weight: 800; }
.ok-sub { margin-top: 12rpx; font-size: 26rpx; color: $text-2; text-align: center; }
.code-card { margin: 40rpx 0; width: 100%; padding: 36rpx; display: flex; flex-direction: column; align-items: center; box-sizing: border-box;  }
.code-label { font-size: 24rpx; color: $text-2; }
.code-num { font-size: 88rpx; font-weight: 800; letter-spacing: 16rpx; color: $primary-dark; margin: 8rpx 0; padding-left: 16rpx; }
.code-order { font-size: 22rpx; color: $text-3; }
.code-tip { margin-top: 24rpx; padding: 16rpx 22rpx; border-radius: 16rpx; background: $primary-light; color: $primary-dark; font-size: 23rpx; line-height: 1.6; }
.second { margin-top: 20rpx; }
.result .cc-btn { width: 100%; box-sizing: border-box; margin-top: 32rpx; }
</style>
