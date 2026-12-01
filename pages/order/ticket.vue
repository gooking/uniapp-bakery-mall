<template>
  <view class="page">
    <view class="noprint"><nav-bar :title="$t('ticket.title')" /></view>
    <view class="sheet" v-if="order && order.custom">
      <view class="head">
        <view class="head-l">
          <text class="h-brand serif">{{ $mallName() }}</text>
          <text class="h-title serif">{{ $t('ticket.title') }}</text>
        </view>
        <view class="head-r">
          <text class="h-code">{{ order.qudanhao }}</text>
          <text class="h-sub">{{ $t('order.no') }} {{ order.orderNumber }}</text>
        </view>
      </view>

      <view class="row big">
        <view class="cell"><text class="k">{{ $t('custom.pickupTime') }}</text><text class="v hl">{{ $fmtDate(order.pickup.date) }} {{ $fmtSlot(order.pickup.slot) }}</text></view>
        <view class="cell"><text class="k">{{ order.pickup.type === 'delivery' ? $t('custom.delivery') : $t('custom.self') }}</text><text class="v">{{ order.pickup.type === 'delivery' ? addr : order.pickup.shopName }}</text></view>
      </view>

      <view class="main">
        <view class="pv">
          <image class="pv-img" v-if="c.writing && c.writing.previewImg" :src="c.writing.previewImg" mode="aspectFit" />
          <view class="pv-cake" v-else :style="{ background: c.mainColor || '#FFF8EE' }"><text class="pv-text" :style="{ color: c.writing && c.writing.colorHex }">{{ c.writing && c.writing.enabled ? c.writing.text : '' }}</text></view>
          <text class="pv-note">{{ $t('ticket.previewNote') }}</text>
        </view>
        <view class="spec">
          <view class="s-row" v-for="r in rows" :key="r.k"><text class="s-k">{{ r.k }}</text><text class="s-v">{{ r.v }}</text></view>
        </view>
      </view>

      <view class="writing" v-if="c.writing && c.writing.enabled">
        <text class="w-k">{{ $t('custom.step4') }}</text>
        <text class="w-v serif">{{ c.writing.text }}</text>
        <text class="w-s">{{ writingMeta }}</text>
      </view>
      <view class="note" v-if="c.allergyNote || order.remark"><text class="n-k">⚠ {{ $t('custom.allergyTitle') }}</text><text class="n-v">{{ c.allergyNote }} {{ order.remark }}</text></view>
      <view class="refs" v-if="c.refImages && c.refImages.length"><image class="ref" v-for="(im, i) in c.refImages" :key="i" :src="im" mode="aspectFill" /></view>

      <view class="foot">
        <view class="f-item"><text class="k">{{ $t('custom.total') }}</text><text class="v">¥{{ $money(order.total) }}</text></view>
        <view class="f-item"><text class="k">{{ $t('custom.deposit') }}</text><text class="v">¥{{ $money(order.deposit) }}（{{ order.depositPaid ? $t('order.paid') : $t('order.unpaid') }}）</text></view>
        <view class="f-item"><text class="k">{{ $t('custom.balance') }}</text><text class="v">¥{{ $money(order.balance) }}（{{ order.balancePaid ? $t('order.paid') : $t('order.unpaid') }}）</text></view>
      </view>
    </view>

    <!-- #ifdef H5 -->
    <view class="noprint bar"><view class="cc-btn" @tap="print">🖨 {{ $t('ticket.print') }}</view></view>
    <!-- #endif -->
  </view>
</template>

<script>
import { getOrder } from '@/services/order.js'
import { BASES, FILLINGS, CREAMS, SUGARS, DECOS, FONTS, POSITIONS, CANDLES, CARDS, SURFACES } from '@/data/demo.js'

// 制作工单（PRD 4.4.8）：A4 排版，H5 下可直接浏览器打印
export default {
  data() { return { order: null } },
  computed: {
    c() { return (this.order && this.order.custom) || {} },
    addr() { const a = this.order.pickup.address || {}; return `${a.linkMan || ''} ${a.mobile || ''} ${a.full || a.address || ''}` },
    writingMeta() {
      const w = this.c.writing
      const nm = (list, key) => { const it = list.find(x => x.key === key); return it ? this.$pick(it.name) : key }
      return `${nm(FONTS, w.fontKey)} · ${w.colorHex} · ${nm(POSITIONS, w.position)}`
    },
    rows() {
      const c = this.c
      const nm = (list, key) => { const it = list.find(x => x.key === key); return it ? this.$pick(it.name) : key }
      const rows = [
        { k: this.$t('custom.size'), v: this.$t('size.label', { n: c.size.key, cm: c.size.diameterCm }) + ' · ' + this.$t('size.serve', { n: c.size.serve }) },
        { k: this.$t('custom.base'), v: nm(BASES, c.base) },
        { k: this.$t('custom.filling'), v: (c.filling || []).map(k => nm(FILLINGS, k)).join('、') },
        { k: this.$t('custom.cream'), v: nm(CREAMS, c.cream) + ' / ' + nm(SUGARS, c.sugar) },
        { k: this.$t('custom.surface'), v: nm(SURFACES, c.surfaceStyle) },
      ]
      if (c.decorations && c.decorations.length) rows.push({ k: this.$t('custom.decos'), v: c.decorations.map(d => nm(DECOS, d.key)).join('、') })
      const candle = (c.addons || []).find(a => a.name === 'candle')
      if (candle) rows.push({ k: this.$t('custom.candle'), v: nm(CANDLES, candle.key) + (candle.props && candle.props.digit ? ' ' + candle.props.digit : '') })
      const cut = (c.addons || []).find(a => a.name === 'cutlery')
      if (cut) rows.push({ k: this.$t('custom.cutlery'), v: String(cut.qty) })
      if (c.card) rows.push({ k: this.$t('custom.card'), v: nm(CARDS, c.card.templateKey) + (c.card.text ? '：' + c.card.text : '') })
      return rows
    },
  },
  async onLoad(opt) { this.order = await getOrder(opt.id, opt.mock === '1') },
  methods: {
    print() {
      // #ifdef H5
      window.print()
      // #endif
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: #F3EDE6; padding-bottom: 160rpx; }
.sheet { margin: 12rpx 24rpx 0; padding: 40rpx 36rpx; background: #fff; border-radius: 12rpx; box-shadow: $shadow; }
.head { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 24rpx; border-bottom: 6rpx solid $text; }
.head-l { display: flex; flex-direction: column; }
.h-brand { font-size: 24rpx; color: $text-2; letter-spacing: 4rpx; }
.h-title { font-size: 46rpx; font-weight: 900; letter-spacing: 6rpx; }
.head-r { display: flex; flex-direction: column; align-items: flex-end; }
.h-code { font-size: 64rpx; font-weight: 900; letter-spacing: 8rpx; color: $primary-dark; line-height: 1; }
.h-sub { margin-top: 6rpx; font-size: 20rpx; color: $text-3; }
.row.big { display: flex; margin: 22rpx 0; border: 2rpx solid $text; }
.cell { flex: 1; padding: 16rpx 20rpx; display: flex; flex-direction: column; & + .cell { border-left: 2rpx solid $text; } }
.k { font-size: 20rpx; color: $text-2; }
.v { font-size: 26rpx; font-weight: 700; margin-top: 4rpx; &.hl { font-size: 32rpx; color: $price; } }
.main { display: flex; gap: 24rpx; }
.pv { width: 260rpx; display: flex; flex-direction: column; align-items: center; }
.pv-img { width: 260rpx; height: 260rpx; border: 2rpx solid $border; }
.pv-cake { width: 240rpx; height: 240rpx; border-radius: 50%; border: 10rpx solid #F0E2D2; display: flex; align-items: center; justify-content: center; }
.pv-text { font-size: 30rpx; font-weight: 700; }
.pv-note { margin-top: 8rpx; font-size: 18rpx; color: $text-3; text-align: center; }
.spec { flex: 1; }
.s-row { display: flex; padding: 8rpx 0; border-bottom: 2rpx dashed $border; font-size: 24rpx; }
.s-k { width: 120rpx; color: $text-2; flex-shrink: 0; }
.s-v { flex: 1; font-weight: 600; }
.writing { margin-top: 22rpx; padding: 20rpx 24rpx; background: #FFF4E6; border-left: 8rpx solid $primary; display: flex; flex-direction: column; }
.w-k { font-size: 20rpx; color: $text-2; }
.w-v { font-size: 48rpx; font-weight: 900; margin: 6rpx 0; }
.w-s { font-size: 21rpx; color: $text-2; }
.note { margin-top: 18rpx; padding: 16rpx 20rpx; border: 2rpx solid $danger; display: flex; flex-direction: column; }
.n-k { font-size: 22rpx; font-weight: 700; color: $danger; }
.n-v { font-size: 24rpx; margin-top: 4rpx; }
.refs { margin-top: 18rpx; display: flex; gap: 12rpx; }
.ref { width: 140rpx; height: 140rpx; }
.foot { margin-top: 24rpx; padding-top: 18rpx; border-top: 2rpx solid $text; display: flex; }
.f-item { flex: 1; display: flex; flex-direction: column; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
</style>
<style>
/* H5 打印：A4，隐藏导航与按钮 */
@media print {
  @page { size: A4; margin: 10mm; }
  .noprint, uni-tabbar { display: none !important; }
  body, uni-page-body, .page { background: #fff !important; }
}
</style>
