<template>
  <view class="page" v-if="order">
    <nav-bar :title="$t('order.detailTitle')" />

    <view class="banner" :class="stage">
      <text class="banner-t serif">{{ $t('order.stage.' + stage) }}</text>
      <text class="banner-s">{{ $t('order.stageTip.' + stage) }}</text>
      <view class="banner-time" v-if="stage === 'unpaid' && countdown">⏱ {{ $t('pay.remain') }} {{ countdown }}</view>
    </view>

    <!-- 取货码 -->
    <view class="code cc-card" v-if="showCode">
      <text class="code-label">{{ order.pickup && order.pickup.type === 'delivery' ? $t('order.recvCode') : $t('order.pickCode') }}</text>
      <text class="code-num serif">{{ order.qudanhao }}</text>
      <view class="code-qr"><uqrcode canvas-id="pickqr" :value="order.orderNumber" :size="132" /></view>
      <text class="code-tip">{{ $t('order.codeTip') }}</text>
      <view class="balance-box" v-if="!order.mock && order.balance > 0 && !order.balancePaid">
        <text class="balance-t">⚠️ {{ $t('order.balanceOffline', { n: $money(order.balance) }) }}</text>
      </view>
      <view class="balance-box" v-if="needBal">
        <text class="balance-t">⚠️ {{ $t('order.balanceDue', { n: $money(order.balance) }) }}</text>
        <view class="cc-btn sm" @tap="pay('balance')">{{ $t('order.payBalance') }}</view>
      </view>
    </view>

    <!-- 进度 -->
    <view class="block cc-card" v-if="stage !== 'closed' && stage !== 'refunded'">
      <text class="block-title">{{ $t('order.progress') }}</text>
      <view class="steps">
        <view class="step" v-for="(s, i) in steps" :key="s.key" :class="{ done: i <= stepIdx, cur: i === stepIdx }">
          <view class="step-dot"><text v-if="i < stepIdx">✓</text></view>
          <view class="step-line" v-if="i < steps.length - 1"></view>
          <view class="step-text"><text class="step-name">{{ $t('order.step.' + s.key) }}</text><text class="step-time" v-if="s.time">{{ s.time }}</text></view>
        </view>
      </view>
    </view>

    <!-- 定制确认单 -->
    <view class="block cc-card ticket" v-if="order.custom">
      <view class="block-head"><text class="block-title">📋 {{ $t('order.ticket') }}</text><text class="quote" v-if="order.custom.quoteStatus === 'pending'">{{ $t('order.quotePending') }}</text></view>
      <view class="tk-top">
        <view class="tk-cake" :style="{ background: order.custom.mainColor || '#FFF8EE' }">
          <text class="tk-text" v-if="order.custom.writing && order.custom.writing.enabled" :style="{ color: order.custom.writing.colorHex }">{{ order.custom.writing.text }}</text>
        </view>
        <view class="tk-info">
          <text class="tk-size serif">{{ ticketSize }}</text>
          <text class="tk-sub">{{ $t('size.serve', { n: order.custom.size.serve }) }}</text>
        </view>
      </view>
      <view class="tk-row" v-for="r in ticketRows" :key="r.k"><text class="tk-k">{{ r.k }}</text><text class="tk-v">{{ r.v }}</text></view>
      <view class="tk-refs" v-if="order.custom.refImages && order.custom.refImages.length">
        <image class="tk-ref" v-for="(im, i) in order.custom.refImages" :key="i" :src="im" mode="aspectFill" @tap="previewRef(i)" />
      </view>
    </view>

    <!-- 退款信息 -->
    <view class="block cc-card" v-if="order.refund">
      <text class="block-title">{{ $t('refund.title') }}</text>
      <view class="info-row"><text class="k">{{ $t('refund.reason') }}</text><text class="v">{{ order.refund.reason }}</text></view>
      <view class="info-row" v-if="order.refund.remark"><text class="k">{{ $t('order.remark') }}</text><text class="v">{{ order.refund.remark }}</text></view>
      <view class="info-row"><text class="k">{{ $t('order.time') }}</text><text class="v">{{ order.refund.time }}</text></view>
    </view>

    <!-- 取货信息 -->
    <view class="block cc-card" v-if="order.pickup">
      <text class="block-title">{{ order.pickup.type === 'delivery' ? $t('custom.delivery') : $t('custom.self') }}</text>
      <view class="info-row"><text class="k">{{ $t('custom.pickupTime') }}</text><text class="v">{{ $fmtDate(order.pickup.date) }} {{ $fmtSlot(order.pickup.slot) }}</text></view>
      <view class="info-row" v-if="order.pickup.type === 'self'"><text class="k">{{ $t('order.shop') }}</text><text class="v">{{ order.pickup.shopName }}</text></view>
      <view class="info-row" v-if="order.pickup.type === 'delivery' && order.pickup.address"><text class="k">{{ $t('order.address') }}</text><text class="v">{{ order.pickup.address.linkMan }} {{ order.pickup.address.mobile }} {{ order.pickup.address.full || order.pickup.address.address }}</text></view>
      <view class="info-row" v-if="order.remark"><text class="k">{{ $t('order.remark') }}</text><text class="v">{{ order.remark }}</text></view>
    </view>

    <!-- 商品 + 金额 -->
    <view class="block cc-card">
      <text class="block-title">{{ $t('checkout.goods') }}</text>
      <view class="goods" v-for="(it, i) in order.items" :key="i">
        <image class="goods-img" :src="it.pic" mode="aspectFill" />
        <view class="goods-info"><text class="goods-name">{{ $gname(it) }}</text><text class="goods-sku" v-if="it.skuName">{{ it.skuName }}</text></view>
        <text class="goods-num" v-if="!order.custom">×{{ it.number }}</text>
      </view>
      <view class="line"><text>{{ $t('checkout.goodsAmount') }}</text><text>¥{{ $money(order.goodsAmount) }}</text></view>
      <view class="line" v-if="order.deliveryFee"><text>{{ $t('custom.deliveryFee') }}</text><text>¥{{ $money(order.deliveryFee) }}</text></view>
      <view class="line" v-if="order.couponMoney"><text>{{ $t('custom.coupon') }}</text><text class="neg">-¥{{ $money(order.couponMoney) }}</text></view>
      <view class="line total"><text>{{ $t('order.total') }}</text><text class="price tot">¥{{ $money(order.total) }}</text></view>
      <view class="line" v-if="order.balance > 0"><text>{{ $t('custom.deposit') }}</text><text>¥{{ $money(order.deposit) }} <text class="tag" :class="{ ok: order.depositPaid }">{{ order.depositPaid ? $t('order.paid') : $t('order.unpaid') }}</text></text></view>
      <view class="line" v-if="order.balance > 0"><text>{{ $t('custom.balance') }}</text><text>¥{{ $money(order.balance) }} <text class="tag" :class="{ ok: order.balancePaid }">{{ order.balancePaid ? $t('order.paid') : $t('order.unpaid') }}</text></text></view>
      <view class="line sm"><text>{{ $t('order.no') }}</text><text>{{ order.orderNumber }}</text></view>
      <view class="line sm"><text>{{ $t('order.time') }}</text><text>{{ order.dateAdd }}</text></view>
    </view>

    <!-- 演示：推进状态 -->
    <view class="demo" v-if="order.mock && (stage === 'making' || stage === 'ready' || stage === 'quote' || stage === 'refunding')">
      <text class="demo-t">🧪 {{ $t('order.demoTitle') }}</text>
      <view class="cc-btn sm dark" @tap="advance">{{ stage === 'quote' ? $t('order.demoQuote') : stage === 'refunding' ? $t('order.demoRefund') : stage === 'making' ? $t('order.demoReady') : $t('order.demoDone') }}</view>
    </view>

    <view style="height: 180rpx"></view>
    <view class="bar">
      <view class="bar-ico" @tap="callService"><text>💬</text><text class="bar-l">{{ $t('goods.service') }}</text></view>
      <view class="bar-btns">
        <!-- #ifdef H5 -->
        <view class="cc-btn ghost bar-btn" v-if="order.custom" @tap="printTicket">{{ $t('order.print') }}</view>
        <!-- #endif -->
        <view class="cc-btn ghost bar-btn" v-if="stage === 'unpaid' || stage === 'quote'" @tap="cancel">{{ $t('order.cancel') }}</view>
        <view class="cc-btn ghost bar-btn" v-if="canRefundNow" @tap="toRefund">{{ $t('order.refund') }}</view>
        <view class="cc-btn bar-btn" v-if="stage === 'unpaid'" @tap="pay(order.kind === 'custom' ? 'deposit' : 'full')">{{ order.kind === 'custom' ? $t('order.payDeposit') : $t('order.payNow') }}</view>
        <view class="cc-btn bar-btn" v-if="stage === 'ready' && order.mock === false" @tap="receive">{{ $t('order.receive') }}</view>
        <view class="cc-btn bar-btn" v-if="stage === 'done'" @tap="review">{{ $t('order.review') }}</view>
        <view class="cc-btn ghost bar-btn" v-if="stage === 'closed' || stage === 'reviewed' || stage === 'refunded'" @tap="goCustom">{{ $t('order.again') }}</view>
      </view>
    </view>
  </view>
  <view v-else class="page"><nav-bar :title="$t('order.detailTitle')" /><view class="sk skeleton"></view></view>
</template>

<script>
import { getOrder, stageOf, needBalance, cancelOrder, advanceMock, confirmReceive, canRefund, confirmQuoteMock } from '@/services/order.js'
import { BASES, FILLINGS, CREAMS, SUGARS, DECOS, FONTS, POSITIONS } from '@/data/demo.js'

export default {
  data() { return { id: '', isMock: false, order: null, countdown: '', timer: null } },
  computed: {
    stage() { return this.order ? stageOf(this.order) : '' },
    needBal() { return this.order ? needBalance(this.order) : false },
    showCode() { return this.order && ['making', 'ready', 'done', 'reviewed'].indexOf(this.stage) >= 0 && this.order.qudanhao },
    stepIdx() { return Math.max(0, Math.min(4, this.order.status)) },
    canRefundNow() { return this.order ? canRefund(this.order) : false },
    steps() {
      const logs = this.order.logs || []
      const t = k => { const l = logs.find(x => x.key === k); return l ? l.time : '' }
      return [
        { key: 'created', time: this.order.dateAdd },
        { key: 'making', time: t('depositPaid') },
        { key: 'ready', time: t('ready') },
        { key: 'done', time: t('done') },
        { key: 'reviewed', time: t('reviewed') },
      ]
    },
    ticketSize() {
      const s = this.order.custom.size
      return this.$t('size.label', { n: this.inchOf(s.key), cm: s.diameterCm })
    },
    ticketRows() {
      const c = this.order.custom
      const nm = (list, key) => { const it = list.find(x => x.key === key); return it ? this.$pick(it.name) : key }
      const rows = [
        { k: this.$t('custom.base'), v: nm(BASES, c.base) },
        { k: this.$t('custom.filling'), v: (c.filling || []).map(k => nm(FILLINGS, k)).join('、') },
        { k: this.$t('custom.cream'), v: nm(CREAMS, c.cream) + ' / ' + nm(SUGARS, c.sugar) },
      ]
      if (c.decorations && c.decorations.length) rows.push({ k: this.$t('custom.decos'), v: c.decorations.map(d => nm(DECOS, d.key)).join('、') })
      const w = c.writing
      rows.push({ k: this.$t('custom.step4'), v: w && w.enabled ? `"${w.text}" · ${nm(FONTS, w.fontKey)} · ${nm(POSITIONS, w.position)}` : this.$t('custom.noWriting') })
      if (c.allergyNote) rows.push({ k: this.$t('custom.allergyTitle'), v: c.allergyNote })
      return rows
    },
  },
  async onLoad(opt) {
    this.id = opt.id
    this.isMock = opt.mock === '1'
  },
  onShow() { this.load() },
  onUnload() { clearInterval(this.timer) },
  methods: {
    inchOf(k) { return Number(k) },
    async load() {
      this.order = await getOrder(this.id, this.isMock)
      if (!this.order) {
        uni.showToast({ title: this.$t('common.notFound'), icon: 'none' })
        return
      }
      clearInterval(this.timer)
      if (this.stage === 'unpaid' && this.order.dateClose) {
        const tick = () => {
          const left = Math.max(0, Math.floor((this.order.dateClose - Date.now()) / 1000))
          this.countdown = ('0' + Math.floor(left / 60)).slice(-2) + ':' + ('0' + (left % 60)).slice(-2)
          if (left <= 0) { clearInterval(this.timer); this.load() }
        }
        tick()
        this.timer = setInterval(tick, 1000)
      }
    },
    pay(kind) { uni.navigateTo({ url: `/pages/order/pay?id=${this.order.id}&mock=${this.order.mock ? 1 : 0}&kind=${kind}` }) },
    cancel() {
      uni.showModal({
        content: this.$t('order.cancelConfirm'), confirmColor: '#E8843C',
        success: async r => { if (r.confirm) { await cancelOrder(this.order); this.load() } },
      })
    },
    toRefund() { uni.navigateTo({ url: `/pages/order/refund?id=${this.order.id}&mock=${this.order.mock ? 1 : 0}` }) },
    printTicket() { uni.navigateTo({ url: `/pages/order/ticket?id=${this.order.id}&mock=${this.order.mock ? 1 : 0}` }) },
    advance() {
      if (this.stage === 'quote') { confirmQuoteMock(this.order); return this.load() }
      const r = advanceMock(this.order)
      if (r.code === 1) {
        return uni.showModal({ content: this.$t('order.mustBalance'), confirmText: this.$t('order.payBalance'), confirmColor: '#E8843C', success: x => { if (x.confirm) this.pay('balance') } })
      }
      this.load()
    },
    async receive() { await confirmReceive(this.order); this.load() },
    review() { uni.navigateTo({ url: `/pages/order/review?id=${this.order.id}&mock=${this.order.mock ? 1 : 0}` }) },
    previewRef(i) { uni.previewImage({ urls: this.order.custom.refImages, current: i }) },
    callService() { this.$callService() },
    goCustom() {
      // 定制单：把上次的配置带回定制器继续修改；标品直接回商品
      if (this.order.custom) uni.setStorageSync('customReplay', this.order.custom)
      uni.switchTab({ url: '/pages/custom/index' })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.sk { margin: 40rpx 28rpx; height: 500rpx; }
.banner.quote { background: linear-gradient(135deg, #F5C26B, #E39A2B); }
.banner.refunding { background: linear-gradient(135deg, #8CA0D8, #5B6FC0); }
.banner.refunded { background: linear-gradient(135deg, #BBA894, #8A7563); }
.banner { margin: 16rpx 28rpx 0; padding: 40rpx 36rpx; border-radius: 32rpx; background: $grad-primary; color: #fff; display: flex; flex-direction: column; &.closed { background: linear-gradient(135deg, #BBA894, #8A7563); } &.reviewed, &.done { background: linear-gradient(135deg, #8FC97A, #5FA85F); } }
.banner-t { font-size: 40rpx; font-weight: 800; letter-spacing: 3rpx; }
.banner-s { margin-top: 10rpx; font-size: 24rpx; opacity: 0.92; }
.banner-time { margin-top: 16rpx; align-self: flex-start; padding: 6rpx 22rpx; border-radius: 999rpx; background: rgba(255, 255, 255, 0.22); font-size: 24rpx; }
.code { margin: 22rpx 28rpx 0; padding: 34rpx; display: flex; flex-direction: column; align-items: center; }
.code-label { font-size: 24rpx; color: $text-2; }
.code-num { font-size: 80rpx; font-weight: 800; letter-spacing: 14rpx; color: $primary-dark; padding-left: 14rpx; margin: 4rpx 0 14rpx; }
.code-qr { padding: 14rpx; border-radius: 20rpx; background: #fff; border: 2rpx solid $border; }
.code-tip { margin-top: 16rpx; font-size: 22rpx; color: $text-3; }
.balance-box { margin-top: 24rpx; width: 100%; padding: 20rpx 24rpx; border-radius: 20rpx; background: #FFF4DB; display: flex; justify-content: space-between; align-items: center; box-sizing: border-box; }
.balance-t { font-size: 23rpx; color: #A66A00; flex: 1; margin-right: 16rpx; line-height: 1.5; }
.block { margin: 22rpx 28rpx 0; padding: 28rpx 30rpx; }
.block-title { font-size: 29rpx; font-weight: 700; display: block; margin-bottom: 20rpx; }
.block-head { display: flex; justify-content: space-between; align-items: baseline; }
.quote { font-size: 22rpx; color: #A66A00; background: #FFF4DB; padding: 4rpx 16rpx; border-radius: 999rpx; }
.steps { padding-left: 6rpx; }
.step { position: relative; display: flex; padding-bottom: 34rpx; &:last-child { padding-bottom: 0; } }
.step-dot { width: 36rpx; height: 36rpx; border-radius: 50%; border: 4rpx solid $border; background: #fff; color: #fff; font-size: 22rpx; display: flex; align-items: center; justify-content: center; z-index: 1; flex-shrink: 0; }
.step-line { position: absolute; left: 16rpx; top: 36rpx; bottom: 0; width: 4rpx; background: $border; }
.step.done .step-dot { background: $primary; border-color: $primary; }
.step.done .step-line { background: $primary; }
.step.cur .step-dot { box-shadow: 0 0 0 8rpx rgba(232, 132, 60, 0.18); }
.step-text { margin-left: 24rpx; display: flex; flex-direction: column; margin-top: -4rpx; }
.step-name { font-size: 27rpx; color: $text-3; .done & { color: $text; font-weight: 700; } }
.step-time { font-size: 21rpx; color: $text-3; margin-top: 2rpx; }
.tk-top { display: flex; align-items: center; padding-bottom: 20rpx; margin-bottom: 10rpx; border-bottom: 2rpx dashed $border; }
.tk-cake { width: 130rpx; height: 130rpx; border-radius: 50%; border: 8rpx solid #fff; box-shadow: $shadow; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.tk-text { font-size: 22rpx; font-weight: 700; max-width: 110rpx; white-space: nowrap; overflow: hidden; }
.tk-info { margin-left: 24rpx; display: flex; flex-direction: column; }
.tk-size { font-size: 32rpx; font-weight: 800; }
.tk-sub { font-size: 23rpx; color: $text-2; margin-top: 4rpx; }
.tk-row { display: flex; justify-content: space-between; padding: 8rpx 0; font-size: 25rpx; }
.tk-k { color: $text-2; flex-shrink: 0; margin-right: 24rpx; }
.tk-v { text-align: right; flex: 1; }
.tk-refs { display: flex; gap: 14rpx; margin-top: 14rpx; }
.tk-ref { width: 120rpx; height: 120rpx; border-radius: 16rpx; }
.info-row { display: flex; justify-content: space-between; padding: 8rpx 0; font-size: 25rpx; }
.k { color: $text-2; flex-shrink: 0; margin-right: 24rpx; }
.v { text-align: right; flex: 1; }
.goods { display: flex; align-items: center; padding: 8rpx 0 14rpx; }
.goods-img { width: 112rpx; height: 112rpx; border-radius: 20rpx; }
.goods-info { flex: 1; margin-left: 20rpx; display: flex; flex-direction: column; min-width: 0; }
.goods-name { font-size: 27rpx; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.goods-sku { font-size: 22rpx; color: $text-2; margin-top: 6rpx; }
.goods-num { font-size: 24rpx; color: $text-2; }
.line { display: flex; justify-content: space-between; padding: 8rpx 0; font-size: 26rpx; color: $text-2; &.total { color: $text; font-weight: 700; margin-top: 8rpx; padding-top: 16rpx; border-top: 2rpx solid $border; align-items: baseline; } &.sm { font-size: 22rpx; color: $text-3; } }
.neg { color: $success; }
.tot { font-size: 40rpx; }
.tag { margin-left: 8rpx; padding: 2rpx 14rpx; border-radius: 999rpx; font-size: 20rpx; background: #FDE7E7; color: $danger; &.ok { background: #E6F2DE; color: #4B8A3E; } }
.demo { margin: 22rpx 28rpx 0; padding: 24rpx 28rpx; border-radius: 24rpx; border: 3rpx dashed $text-3; display: flex; justify-content: space-between; align-items: center; }
.demo-t { font-size: 24rpx; color: $text-2; flex: 1; margin-right: 16rpx; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 700; display: flex; align-items: center; padding: 16rpx 28rpx calc(16rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
.bar-ico { display: flex; flex-direction: column; align-items: center; width: 100rpx; font-size: 38rpx; }
.bar-l { font-size: 20rpx; color: $text-2; }
.bar-btns { flex: 1; display: flex; justify-content: flex-end; gap: 16rpx; }
.bar-btn { height: 80rpx; padding: 0 44rpx; font-size: 27rpx; }
</style>
