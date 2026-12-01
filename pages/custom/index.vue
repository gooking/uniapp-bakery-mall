<template>
  <view class="page">
    <!-- 离屏画布：生成写字预览图（保存到相册 / 随订单上传） -->
    <canvas canvas-id="pvCanvas" id="pvCanvas" class="pv-canvas" style="width: 600px; height: 600px"></canvas>
    <!-- 顶部：标题 + 步骤进度 -->
    <view class="head" :style="{ paddingTop: nav.statusBarHeight + 'px' }">
      <view class="head-in" :style="{ height: nav.navBarHeight + 'px', paddingRight: (nav.menuButtonRight || 16) + 'px' }">
        <text class="head-title serif">{{ $t('custom.title') }}</text>
        <text class="head-reset" @tap="reset">{{ $t('custom.reset') }}</text>
      </view>
      <view class="prog">
        <view class="prog-text">
          <text class="prog-step">{{ $t('custom.stepOf', { n: step + 1, total: 6 }) }}</text>
          <text class="prog-name serif">{{ $t('custom.step' + (step + 1)) }}</text>
        </view>
        <view class="prog-bar">
          <view class="prog-dot" v-for="i in 6" :key="i" :class="{ done: i - 1 < step, cur: i - 1 === step }" @tap="jump(i - 1)">
            <text v-if="i - 1 < step">✓</text><text v-else>{{ i }}</text>
          </view>
          <view class="prog-line"><view class="prog-fill" :style="{ width: (step / 5) * 100 + '%' }"></view></view>
        </view>
      </view>
    </view>
    <view :style="{ height: headH + 'px' }"></view>

    <view class="body">
      <!-- ============ Step 1 款式 ============ -->
      <view v-if="step === 0">
        <view class="preset" v-if="preset">
          <image class="preset-img" :src="preset.pic" mode="aspectFill" />
          <view class="preset-info"><text class="preset-tip">{{ $t('custom.basedOn') }}</text><text class="preset-name">{{ $pick(preset.nameI18n) }}</text></view>
          <text class="preset-x" @tap="clearPreset">✕</text>
        </view>
        <text class="tip">{{ $t('custom.styleTip') }}</text>
        <view class="style-grid">
          <view class="style" :class="{ on: cfg.styleKey === s.id }" v-for="s in styles" :key="s.id" @tap="pickStyle(s)">
            <image class="style-img" :src="s.pic" mode="aspectFill" />
            <view class="style-check" v-if="cfg.styleKey === s.id">✓</view>
            <view class="style-info"><text class="style-name">{{ s.name }}</text></view>
          </view>
        </view>
        <view class="ref cc-card">
          <view class="ref-head"><text class="block-title">{{ $t('custom.refTitle') }}</text><text class="ref-count">{{ cfg.refImages.length }}/3</text></view>
          <text class="ref-sub">{{ $t('custom.refSub') }}</text>
          <view class="ref-list">
            <view class="ref-item" v-for="(img, i) in cfg.refImages" :key="i">
              <image class="ref-img" :src="img" mode="aspectFill" /><view class="ref-del" @tap="delRef(i)">✕</view>
            </view>
            <view class="ref-add" v-if="cfg.refImages.length < 3" @tap="addRef"><text class="ref-plus">＋</text><text class="ref-add-t">{{ $t('custom.upload') }}</text></view>
          </view>
          <view class="quote-tip" v-if="pureCustom">⏳ {{ $t('custom.quoteTip') }}</view>
        </view>
      </view>

      <!-- ============ Step 2 规格 ============ -->
      <view v-if="step === 1">
        <view class="block cc-card">
          <text class="block-title">{{ $t('custom.size') }}</text>
          <view class="size-row">
            <view class="size" :class="{ on: cfg.size === s.key }" v-for="s in SIZES" :key="s.key" @tap="set('size', s.key)">
              <view class="size-circle" :style="{ width: 36 + s.inch * 4 + 'rpx', height: 36 + s.inch * 4 + 'rpx' }"></view>
              <text class="size-inch">{{ $t('size.inch', { n: s.inch }) }}</text>
              <text class="size-serve">{{ $t('size.serve', { n: s.serve }) }}</text>
            </view>
          </view>
        </view>
        <view class="block cc-card" v-for="o in specGroups" :key="o.field">
          <text class="block-title">{{ $t('custom.' + o.field) }}</text>
          <view class="chips">
            <view class="chip" :class="{ on: cfg[o.field] === it.key }" v-for="it in o.list" :key="it.key" @tap="set(o.field, it.key)">
              {{ $pick(it.name) }}<text class="delta" v-if="it.delta">{{ it.delta > 0 ? '+' : '' }}¥{{ it.delta }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- ============ Step 3 造型装饰 + 配件 ============ -->
      <view v-if="step === 2">
        <view class="block cc-card">
          <text class="block-title">{{ $t('custom.surface') }}</text>
          <view class="chips"><view class="chip" :class="{ on: cfg.surface === it.key }" v-for="it in SURFACES" :key="it.key" @tap="set('surface', it.key)">{{ $pick(it.name) }}</view></view>
          <text class="block-title sub">{{ $t('custom.mainColor') }}</text>
          <view class="swatches"><view class="swatch" :class="{ on: cfg.color === c.key }" v-for="c in CREAM_COLORS" :key="c.key" :style="{ background: c.hex }" @tap="set('color', c.key)"><text v-if="cfg.color === c.key" class="swatch-check">✓</text></view></view>
        </view>
        <view class="block cc-card">
          <text class="block-title">{{ $t('custom.decos') }}</text>
          <view class="chips">
            <view class="chip" :class="{ on: cfg.decos.indexOf(d.key) >= 0 }" v-for="d in DECOS" :key="d.key" @tap="toggleDeco(d.key)">{{ $pick(d.name) }}<text class="delta">+¥{{ d.delta }}</text></view>
          </view>
        </view>
        <view class="block cc-card">
          <text class="block-title">{{ $t('custom.candle') }}</text>
          <view class="chips"><view class="chip" :class="{ on: cfg.candle === it.key }" v-for="it in CANDLES" :key="it.key" @tap="set('candle', it.key)">{{ $pick(it.name) }}<text class="delta" v-if="it.delta">+¥{{ it.delta }}</text></view></view>
          <view v-if="cfg.candle === 'digit'" class="digit-row">
            <text class="digit-label">{{ $t('custom.digit') }}</text>
            <input class="digit-input" type="number" maxlength="2" v-model="cfg.candleDigit" />
          </view>
          <text class="block-title sub">{{ $t('custom.cutlery') }}</text>
          <view class="stepper">
            <view class="step-btn" @tap="changeCutlery(-1)">－</view>
            <text class="step-num">{{ cfg.cutlery }}</text>
            <view class="step-btn" @tap="changeCutlery(1)">＋</view>
            <text class="step-hint">{{ $t('custom.cutleryHint', { n: sizeObj.serve.split('-')[1] }) }}</text>
          </view>
          <text class="block-title sub">{{ $t('custom.card') }}</text>
          <view class="chips">
            <view class="chip" :class="{ on: cfg.card === '' }" @tap="pickCard('')">{{ $t('custom.noCard') }}</view>
            <view class="chip" :class="{ on: cfg.card === c.key }" v-for="c in CARDS" :key="c.key" @tap="pickCard(c.key)">{{ $pick(c.name) }}</view>
          </view>
          <input v-if="cfg.card" class="input" v-model="cfg.cardText" maxlength="30" :placeholder="$t('custom.cardPh')" placeholder-class="ph" />
        </view>
      </view>

      <!-- ============ Step 4 写字 ============ -->
      <view v-if="step === 3">
        <view class="preview-card cc-card">
          <view class="preview-switch">
            <text class="sw-label">{{ $t('custom.noWriting') }}</text>
            <switch :checked="!cfg.writing.enabled" color="#E8843C" style="transform: scale(0.8)" @change="onNoWriting" />
          </view>
          <view class="stage" v-if="cfg.writing.pos !== 'side'">
            <view class="cake-top" :style="{ background: topBg }">
              <view class="pip" v-for="i in 24" :key="i" :style="pipStyle(i)"></view>
              <view class="cake-inner" :style="{ borderColor: ringColor }"></view>
              <text v-if="cfg.writing.enabled" class="wtext" :style="writeStyle">{{ cfg.writing.text || $t('custom.writePh') }}</text>
            </view>
          </view>
          <view class="stage side-stage" v-else>
            <view class="cake-side" :style="{ background: sideBg }">
              <view class="side-top" :style="{ background: topBg }"></view>
              <text v-if="cfg.writing.enabled" class="wtext side-text" :style="writeStyle">{{ cfg.writing.text || $t('custom.writePh') }}</text>
            </view>
          </view>
          <text class="preview-note">{{ $t('custom.previewNote') }}</text>
          <view class="save-btn" v-if="cfg.writing.enabled" @tap="savePreview">⬇ {{ $t('custom.savePreview') }}</view>
        </view>

        <view v-if="cfg.writing.enabled">
          <view class="block cc-card">
            <view class="block-head"><text class="block-title">{{ $t('custom.writeContent') }}</text><text class="count" :class="{ warn: wlen >= limit }">{{ wlen }}/{{ limit }}</text></view>
            <input class="input" v-model="cfg.writing.text" @input="onWriteInput" :placeholder="$t('custom.writePh')" placeholder-class="ph" maxlength="40" />
            <text class="hint">{{ $t('custom.writeHint', { n: sizeObj.inch, max: limit }) }}</text>
            <view class="chips presets"><view class="chip sm" v-for="(p, i) in WRITING_PRESETS" :key="i" @tap="usePreset(p)">{{ $pick(p) }}</view></view>
          </view>
          <view class="block cc-card">
            <text class="block-title">{{ $t('custom.font') }}</text>
            <scroll-view scroll-x class="font-scroll" :show-scrollbar="false">
              <view class="font-row">
                <view class="font" :class="{ on: cfg.writing.font === f.key }" v-for="f in fontList" :key="f.key" @tap="set('writing.font', f.key)">
                  <text class="font-sample" :style="{ fontFamily: f.css, fontStyle: f.style, fontWeight: f.weight }">{{ fontSample }}</text>
                  <text class="font-name">{{ $pick(f.name) }}</text>
                </view>
              </view>
            </scroll-view>
          </view>
          <view class="block cc-card">
            <text class="block-title">{{ $t('custom.textColor') }}</text>
            <view class="swatches"><view class="swatch" :class="{ on: cfg.writing.color === c.key }" v-for="c in TEXT_COLORS" :key="c.key" :style="{ background: c.hex }" @tap="set('writing.color', c.key)"><text v-if="cfg.writing.color === c.key" class="swatch-check" :style="{ color: c.key === 'white' ? '#3D2B1F' : '#fff' }">✓</text></view></view>
            <text class="block-title sub">{{ $t('custom.position') }}</text>
            <view class="chips"><view class="chip" :class="{ on: cfg.writing.pos === p.key }" v-for="p in POSITIONS" :key="p.key" @tap="set('writing.pos', p.key)">{{ $pick(p.name) }}</view></view>
          </view>
        </view>
      </view>

      <!-- ============ Step 5 预约 ============ -->
      <view v-if="step === 4">
        <view class="block cc-card">
          <text class="block-title">{{ $t('custom.pickupType') }}</text>
          <view class="seg">
            <view class="seg-item" :class="{ on: cfg.pickup.type === 'self' }" @tap="set('pickup.type', 'self')">🏪 {{ $t('custom.self') }}</view>
            <view class="seg-item" :class="{ on: cfg.pickup.type === 'delivery' }" @tap="set('pickup.type', 'delivery')">🚚 {{ $t('custom.delivery') }}</view>
          </view>
          <view v-if="cfg.pickup.type === 'self'" class="shops">
            <text class="hint" v-if="!shops.length">{{ $t('shop.empty') }}</text>
            <view class="shop" :class="{ on: cfg.pickup.shopId === s.id }" v-for="s in shops" :key="s.id" @tap="set('pickup.shopId', s.id)">
              <view class="radio"><view class="radio-in" v-if="cfg.pickup.shopId === s.id"></view></view>
              <view class="shop-info"><text class="shop-name">{{ $pick(s.nameI18n) }}</text><text class="shop-addr">{{ $pick(s.addressI18n) }}</text></view>
            </view>
          </view>
          <view v-else class="addr">
            <address-picker ref="addrPicker" v-model="cfg.pickup.address" />
            <text class="hint">{{ $t('custom.deliveryHint') }}</text>
          </view>
        </view>

        <view class="block cc-card">
          <view class="block-head"><text class="block-title">{{ $t('custom.date') }}</text><text class="lead">{{ $t('custom.lead', { h: leadHours }) }}</text></view>
          <scroll-view scroll-x class="date-scroll" :show-scrollbar="false">
            <view class="date-row">
              <view class="date" :class="{ on: cfg.pickup.date === d.date, dis: d.disabled }" v-for="d in days" :key="d.date" @tap="pickDate(d)">
                <text class="date-week">{{ $t('week.' + d.week) }}</text>
                <text class="date-day">{{ d.day }}</text>
                <view class="date-dot" :class="d.status"></view>
              </view>
            </view>
          </scroll-view>
        </view>

        <view class="block cc-card" v-if="curDay && curDay.slots.length">
          <text class="block-title">{{ $t('custom.slot') }}</text>
          <view class="slots">
            <view class="slot" :class="{ on: cfg.pickup.slot === s.slot, dis: s.disabled }" v-for="s in curDay.slots" :key="s.slot" @tap="pickSlot(s)">
              <text class="slot-time">{{ $fmtSlot(s.slot) }}</text>
              <text class="slot-left" :class="s.status">{{ s.status === 'closed' ? $t('custom.closed') : $t('custom.avail') }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- ============ Step 6 确认单 ============ -->
      <view v-if="step === 5">
        <view class="confirm-banner">📋 {{ $t('custom.confirmBanner') }}</view>
        <view class="block cc-card">
          <view class="sum-top">
            <view class="mini-cake" :style="{ background: topBg }"><text class="mini-text" :style="{ color: textHex, fontFamily: curFont.css, fontStyle: curFont.style, fontWeight: curFont.weight }" v-if="cfg.writing.enabled">{{ cfg.writing.text }}</text></view>
            <view class="sum-main">
              <text class="sum-title serif">{{ $t('size.label', { n: sizeObj.inch, cm: sizeObj.cm }) }} · {{ styleName }}</text>
              <text class="sum-sub">{{ $t('size.serve', { n: sizeObj.serve }) }}</text>
            </view>
          </view>
          <view class="sum-row" v-for="r in summaryRows" :key="r.k"><text class="sum-k">{{ r.k }}</text><text class="sum-v">{{ r.v }}</text></view>
        </view>

        <view class="block cc-card">
          <text class="block-title">{{ $t('custom.allergyTitle') }}</text>
          <input class="input" v-model="cfg.allergy" :placeholder="$t('custom.allergyPh')" placeholder-class="ph" />
          <input class="input" v-model="cfg.remark" :placeholder="$t('custom.remarkPh')" placeholder-class="ph" />
        </view>

        <view class="block cc-card">
          <view class="row-between" @tap="pickCoupon">
            <text class="block-title no-mb">{{ $t('custom.coupon') }}</text>
            <text class="coupon-val" :class="{ none: !coupon }">{{ coupon ? '-¥' + coupon.money : (couponAvail.length ? $t('custom.couponAvail', { n: couponAvail.length }) : $t('custom.couponNone')) }} ›</text>
          </view>
        </view>

        <view class="block cc-card">
          <view class="price-line" v-for="l in priceLines" :key="l.k"><text class="pl-k">{{ l.k }}</text><text class="pl-v" :class="{ neg: l.amount < 0 }">{{ l.amount < 0 ? '-' : '' }}¥{{ $money(l.abs) }}</text></view>
          <view class="deposit-box">
            <view class="dep-line"><text>{{ $t('custom.deposit') }}</text><text class="price">¥{{ $money(depositAmount) }}</text></view>
            <text class="dep-note">{{ $t('custom.depositNote') }}</text>
          </view>
        </view>

        <view class="block cc-card">
          <!-- <view class="agree" @tap="set('remember', !cfg.remember)">
            <view class="cbox" :class="{ on: cfg.remember }"><text v-if="cfg.remember">✓</text></view>
            <text class="agree-t">{{ $t('custom.rememberBirthday') }}</text>
          </view> -->
          <view class="agree strong" @tap="set('agreed', !cfg.agreed)">
            <view class="cbox" :class="{ on: cfg.agreed }"><text v-if="cfg.agreed">✓</text></view>
            <text class="agree-t">{{ $t('custom.agree') }}<text class="link" @tap.stop="openRule">{{ $t('custom.rule') }}</text></text>
          </view>
        </view>
      </view>
      <view style="height: 200rpx"></view>
    </view>

    <!-- 底部价格栏 -->
    <view class="bar">
      <view class="bar-price">
        <text class="bar-label">{{ $t('custom.estimateShort') }}</text>
        <view class="bar-price-row"><text class="price bar-yen">¥</text><text class="price bar-num">{{ $money(depositAmount) }}</text></view>
      </view>
      <view class="bar-btns">
        <view class="cc-btn ghost bar-btn" v-if="step > 0" @tap="prev">{{ $t('custom.prev') }}</view>
        <view class="cc-btn bar-btn" v-if="step < 5" @tap="next">{{ $t('custom.next') }}</view>
        <view class="cc-btn bar-btn" :class="{ disabled: !cfg.agreed || submitting }" v-else @tap="submit">{{ $t('custom.submit') }}</view>
      </view>
    </view>
  </view>
</template>

<script>
import {
  SIZES, BASES, FILLINGS, CREAMS, SUGARS, SURFACES, CREAM_COLORS, DECOS, CANDLES, CARDS,
  FONTS, TEXT_COLORS, POSITIONS, WRITING_PRESETS,
} from '@/data/demo.js'
import { getNavBarInfo } from '@/common/navbar.js'
import { applyTabBar } from '@/services/cart.js'
import { getShops, getGallery } from '@/services/goods.js'
import { buildDays } from '@/services/capacity.js'
import { createOrder } from '@/services/order.js'
import { customGoodsId, sysNum } from '@/utils/sys.js'
import { getGoodsDetail } from '@/services/goods.js'
import { DEMO_DEPOSIT, DEMO_BASE_PRICE } from '@/data/demo.js'
import { uploadImage } from '@/utils/upload.js'
import { findSensitive } from '@/utils/sensitive.js'
import { saveBirthday } from '@/services/birthday.js'
import { listCoupons } from '@/services/coupon.js'

const freshCfg = () => ({
  styleKey: '', refImages: [],
  size: '6', base: 'chiffon', filling: 'strawberry', cream: 'animal', sugar: 'normal',
  surface: 'smooth', color: 'white', decos: [], candle: 'digit', candleDigit: '18', cutlery: 4, card: '', cardText: '',
  writing: { enabled: true, text: '', font: 'hand', color: 'cocoa', pos: 'top-center' },
  pickup: { type: 'self', shopId: 0, date: '', slot: '', address: { linkMan: '', mobile: '', address: '' } },
  allergy: '', remark: '', agreed: false, remember: false,
})

export default {
  data() {
    const nav = getNavBarInfo()
    return {
      nav,
      headH: nav.totalNavHeight + uni.upx2px(150),
      step: 0,
      cfg: freshCfg(),
      preset: null,
      shops: [],
      days: [],
      coupons: [],
      couponId: '',
      depositBase: 0,
      goodsPrice: 0, // 后台定制商品标价（基础价），未配置时为演示价
      submitting: false,
      styles: [], styleExtra: null,
      SIZES, SURFACES, CREAM_COLORS, DECOS, CANDLES, CARDS, TEXT_COLORS, POSITIONS, WRITING_PRESETS,
    }
  },
  computed: {
    sizeObj() { return SIZES.find(s => s.key === this.cfg.size) },
    styleObj() {
      const k = this.cfg.styleKey
      if (!k) return null
      return this.styles.find(s => s.id === k) || (this.styleExtra && this.styleExtra.id === k ? this.styleExtra : null)
    },
    pureCustom() { return !this.cfg.styleKey && !this.preset && this.cfg.refImages.length > 0 },
    // 提前预订小时数：读取系统参数 leadTimeHours
    leadHours() { return sysNum('leadTimeHours', 0) },
    specGroups() {
      return [
        { field: 'base', list: BASES }, { field: 'filling', list: FILLINGS },
        { field: 'cream', list: CREAMS }, { field: 'sugar', list: SUGARS },
      ]
    },
    styleName() {
      if (this.preset) return this.$pick(this.preset.nameI18n)
      if (this.styleObj) return this.styleObj.name
      return this.$t('custom.refStyle')
    },
    basePrice() {
      const b = this.preset ? this.preset.price : this.goodsPrice
      return Math.round(b * this.sizeObj.factor)
    },
    // 价格明细行
    priceLines() {
      const c = this.cfg
      const lines = [{ k: `${this.styleName} · ${this.$t('size.inch', { n: this.sizeObj.inch })}`, amount: this.basePrice, abs: this.basePrice }]
      const add = (label, list, key) => {
        const it = list.find(x => x.key === key)
        if (it && it.delta) lines.push({ k: label + ' · ' + this.$pick(it.name), amount: it.delta, abs: Math.abs(it.delta) })
      }
      add(this.$t('custom.base'), BASES, c.base)
      add(this.$t('custom.filling'), FILLINGS, c.filling)
      add(this.$t('custom.cream'), CREAMS, c.cream)
      add(this.$t('custom.sugar'), SUGARS, c.sugar)
      c.decos.forEach(k => { const d = DECOS.find(x => x.key === k); if (d) lines.push({ k: this.$pick(d.name), amount: d.delta, abs: d.delta }) })
      add(this.$t('custom.candle'), CANDLES, c.candle)
      if (c.cutlery > 0) lines.push({ k: this.$t('custom.cutlery') + ' × ' + c.cutlery, amount: c.cutlery * 2, abs: c.cutlery * 2 })
      if (this.deliveryFee > 0) lines.push({ k: this.$t('custom.deliveryFee'), amount: this.deliveryFee, abs: this.deliveryFee })
      if (this.coupon) lines.push({ k: this.coupon.name, amount: -this.coupon.money, abs: this.coupon.money })
      return lines
    },
    deliveryFee() {
      // 第一版全场包邮（配送费规则见 config.js 中已注释的 deliveryFee / freeDeliveryOver）
      return 0
    },
    goodsTotalRaw() {
      const c = this.cfg
      let t = this.basePrice
      const sum = (list, key) => { const it = list.find(x => x.key === key); return it ? it.delta : 0 }
      t += sum(BASES, c.base) + sum(FILLINGS, c.filling) + sum(CREAMS, c.cream) + sum(SUGARS, c.sugar) + sum(CANDLES, c.candle)
      c.decos.forEach(k => { t += sum(DECOS, k) })
      t += c.cutlery * 2
      return t
    },
    couponAvail() {
      return this.coupons.filter(c => c.status === 0 && this.goodsTotalRaw >= c.threshold)
    },
    coupon() {
      return this.couponAvail.find(c => c.id === this.couponId) || null
    },
    finalTotal() {
      return Math.max(0, this.goodsTotalRaw + this.deliveryFee - (this.coupon ? this.coupon.money : 0))
    },
    // 定金 = max(定制商品标价, 预估价)：任何选择组合下都不低于商品标价
    depositAmount() { return Math.round(Math.max(this.depositBase, this.finalTotal) * 100) / 100 },
    // 定金高于商品标价的部分（含优惠券抵扣的补偿），作为 trips 传给下单接口，
    // 使 订单金额 = 商品标价 + trips - 优惠券 = 定金
    tripsAmount() {
      const coupon = this.coupon ? this.coupon.money : 0
      return Math.max(0, Math.round((this.depositAmount - this.depositBase + coupon) * 100) / 100)
    },
    balanceAmount() { return Math.max(0, Math.round((this.finalTotal - this.depositAmount) * 100) / 100) },
    curDay() { return this.days.find(d => d.date === this.cfg.pickup.date) },
    // —— 写字 ——
    limit() {
      const base = this.sizeObj.maxLen
      return this.lang === 'en' ? base * 2 : base
    },
    wlen() { return this.weightLen(this.cfg.writing.text) },
    fontList() { return FONTS.filter(f => f.lang === 'all' || this.lang !== 'en') },
    curFont() { return FONTS.find(f => f.key === this.cfg.writing.font) || FONTS[0] },
    textHex() { return (TEXT_COLORS.find(c => c.key === this.cfg.writing.color) || TEXT_COLORS[0]).hex },
    creamHex() { return (CREAM_COLORS.find(c => c.key === this.cfg.color) || CREAM_COLORS[0]).hex },
    topBg() { return `radial-gradient(circle at 35% 30%, #ffffff55, transparent 55%), ${this.creamHex}` },
    sideBg() { return `linear-gradient(180deg, ${this.creamHex}, ${this.creamHex}dd)` },
    ringColor() { return 'rgba(255,255,255,0.7)' },
    fontSample() { return this.lang === 'en' ? 'Happy Birthday' : '生日快乐' },
    writeStyle() {
      // 按实际显示的文字（为空时是占位提示）计算字号，避免占位文字超出蛋糕
      const len = Math.max(2, this.weightLen(this.cfg.writing.text || this.$t('custom.writePh')))
      const pos = this.cfg.writing.pos
      const maxW = pos === 'side' ? 460 : 340
      const fs = Math.max(26, Math.min(76, Math.floor(maxW / len)))
      const f = this.curFont
      const st = { color: this.textHex, fontSize: fs + 'rpx', fontFamily: f.css, fontStyle: f.style, fontWeight: f.weight }
      if (this.textHex === '#FFFFFF') st.textShadow = '0 2rpx 6rpx rgba(0,0,0,0.25)'
      if (pos === 'top-up') st.top = '30%'
      return st
    },
    summaryRows() {
      const c = this.cfg
      const names = (list, key) => { const it = list.find(x => x.key === key); return it ? this.$pick(it.name) : '' }
      const rows = [
        { k: this.$t('custom.base'), v: names(BASES, c.base) },
        { k: this.$t('custom.filling'), v: names(FILLINGS, c.filling) },
        { k: this.$t('custom.cream'), v: names(CREAMS, c.cream) + ' / ' + names(SUGARS, c.sugar) },
        { k: this.$t('custom.surface'), v: names(SURFACES, c.surface) + ' / ' + names(CREAM_COLORS, c.color) },
      ]
      if (c.decos.length) rows.push({ k: this.$t('custom.decos'), v: c.decos.map(k => names(DECOS, k)).join('、') })
      if (c.candle !== 'none') rows.push({ k: this.$t('custom.candle'), v: names(CANDLES, c.candle) + (c.candle === 'digit' ? ' ' + c.candleDigit : '') })
      if (c.cutlery) rows.push({ k: this.$t('custom.cutlery'), v: String(c.cutlery) })
      if (c.card) rows.push({ k: this.$t('custom.card'), v: names(CARDS, c.card) + (c.cardText ? '：' + c.cardText : '') })
      rows.push({
        k: this.$t('custom.step4'),
        v: c.writing.enabled ? `"${c.writing.text}" · ${names(FONTS, c.writing.font)} · ${names(TEXT_COLORS, c.writing.color)} · ${names(POSITIONS, c.writing.pos)}` : this.$t('custom.noWriting'),
      })
      const p = c.pickup
      rows.push({ k: this.$t('custom.pickupTime'), v: `${this.$fmtDate(p.date)} ${this.$fmtSlot(p.slot)}` })
      if (p.type === 'self') {
        const s = this.shops.find(x => x.id === p.shopId)
        rows.push({ k: this.$t('custom.self'), v: s ? this.$pick(s.nameI18n) : '' })
      } else {
        rows.push({ k: this.$t('custom.delivery'), v: `${p.address.linkMan} ${p.address.mobile} ${p.address.full || p.address.address}` })
      }
      if (c.refImages.length) rows.push({ k: this.$t('custom.refTitle'), v: c.refImages.length + ' ' + this.$t('custom.pics') })
      return rows
    },
  },
  async onLoad() {
    this.shops = await getShops()
    this.loadStyles()
    if (this.shops.length) this.cfg.pickup.shopId = this.shops[0].id
    this.initSys()
    uni.$on('sysconfigOK', this.initSys)
  },
  onUnload() { uni.$off('sysconfigOK', this.initSys) },
  async onShow() {
    applyTabBar()
    if (this.$refs.addrPicker) this.$refs.addrPicker.refresh()
    const replay = uni.getStorageSync('customReplay')
    if (replay) {
      uni.removeStorageSync('customReplay')
      this.applyReplay(replay)
    }
    // 相册「同款」：款式已确定，直接进入第 2 步选规格
    const sameStyle = uni.getStorageSync('customStyle')
    if (sameStyle && sameStyle.id !== undefined) {
      uni.removeStorageSync('customStyle')
      this.styleExtra = { ...sameStyle, id: String(sameStyle.id) }
      this.cfg.styleKey = this.styleExtra.id
      this.preset = null
      this.step = 1
      this.scrollTop()
    }
    // 商品详情「开始定制」：以该商品为基础，同样直接进入第 2 步
    const p = uni.getStorageSync('customPreset')
    if (p) {
      uni.removeStorageSync('customPreset')
      this.preset = { ...p }
      this.cfg.styleKey = ''
      this.step = 1
      this.scrollTop()
      this.refreshDays()
    }
    this.coupons = await listCoupons()
    this.initSys()
  },
  methods: {
    // 系统参数（提前预订时间、时段、截单、定制商品定金）读取后刷新
    async initSys() {
      this.refreshDays()
      const id = customGoodsId()
      if (!id) { this.depositBase = DEMO_DEPOSIT; this.goodsPrice = DEMO_BASE_PRICE; return }
      const g = await getGoodsDetail(id, this.token)
      this.depositBase = g ? Number(g.price) || 0 : 0
      this.goodsPrice = this.depositBase
    },
    // 绘制写字预览图（600×600），返回临时文件路径
    drawPreview() {
      return new Promise((resolve, reject) => {
        const ctx = uni.createCanvasContext('pvCanvas', this)
        const w = this.cfg.writing
        const S = 600
        ctx.setFillStyle('#FFF3E4')
        ctx.fillRect(0, 0, S, S)
        let ty = 300
        if (w.pos !== 'side') {
          ctx.setFillStyle('#FFFFFF')
          ctx.beginPath(); ctx.arc(300, 300, 276, 0, Math.PI * 2); ctx.fill()
          ctx.setFillStyle(this.creamHex)
          ctx.beginPath(); ctx.arc(300, 300, 262, 0, Math.PI * 2); ctx.fill()
          ctx.setFillStyle('#FFFFFF')
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2
            ctx.beginPath(); ctx.arc(300 + 236 * Math.cos(a), 300 + 236 * Math.sin(a), 11, 0, Math.PI * 2); ctx.fill()
          }
          if (w.pos === 'top-up') ty = 200
        } else {
          ctx.setFillStyle(this.creamHex)
          ctx.fillRect(40, 190, 520, 230)
          ctx.setFillStyle('#FFFFFF')
          ctx.beginPath(); ctx.arc(300, 190, 1, 0, Math.PI * 2); ctx.fill()
          ctx.setFillStyle(this.creamHex)
          ctx.fillRect(40, 160, 520, 40)
          ty = 305
        }
        if (w.enabled && w.text) {
          const len = Math.max(2, this.wlen || 4)
          const fs = Math.max(34, Math.min(110, Math.floor((w.pos === 'side' ? 480 : 400) / len)))
          ctx.setFillStyle(this.textHex)
          ctx.setFontSize(fs)
          ctx.setTextAlign('center')
          ctx.setTextBaseline('middle')
          ctx.fillText(w.text, 300, ty)
        }
        ctx.draw(false, () => {
          setTimeout(() => {
            uni.canvasToTempFilePath({
              canvasId: 'pvCanvas', width: S, height: S, destWidth: S, destHeight: S, fileType: 'jpg', quality: 0.8,
              success: r => resolve(r.tempFilePath), fail: e => reject(e),
            }, this)
          }, 150)
        })
      })
    },
    async savePreview() {
      try {
        uni.showLoading({ title: '', mask: true })
        const path = await this.drawPreview()
        uni.hideLoading()
        // #ifdef H5
        const a = document.createElement('a')
        a.href = path
        a.download = 'cake-preview.png'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        uni.showToast({ title: this.$t('custom.saved'), icon: 'success' })
        // #endif
        // #ifndef H5
        uni.saveImageToPhotosAlbum({
          filePath: path,
          success: () => uni.showToast({ title: this.$t('custom.saved'), icon: 'success' }),
          fail: () => uni.showModal({ content: this.$t('custom.albumDenied'), confirmText: this.$t('custom.goSetting'), confirmColor: '#E8843C', success: r => { if (r.confirm) uni.openSetting() } }),
        })
        // #endif
      } catch (e) {
        uni.hideLoading()
        this.toast('common.fail')
      }
    },
    // 再来一单：把历史定制配置还原到定制器（可继续修改），直接进入「预约时间」
    applyReplay(c) {
      const hexKey = (list, hex, def) => { const it = list.find(x => x.hex === hex); return it ? it.key : def }
      const cfg = freshCfg()
      cfg.styleKey = c.style ? String(c.style.id) : ''
      this.styleExtra = c.style ? { id: String(c.style.id), name: c.style.originalName, pic: c.style.urlFull } : null
      cfg.size = (c.size && c.size.key) || '6'
      cfg.base = c.base || cfg.base
      cfg.filling = (c.filling && c.filling[0]) || cfg.filling
      cfg.cream = c.cream || cfg.cream
      cfg.sugar = c.sugar || cfg.sugar
      cfg.surface = c.surfaceStyle || cfg.surface
      cfg.color = hexKey(CREAM_COLORS, c.mainColor, cfg.color)
      cfg.decos = (c.decorations || []).map(d => d.key)
      const candle = (c.addons || []).find(a => a.name === 'candle')
      cfg.candle = candle ? candle.key : 'none'
      if (candle && candle.props) cfg.candleDigit = candle.props.digit || cfg.candleDigit
      const cut = (c.addons || []).find(a => a.name === 'cutlery')
      cfg.cutlery = cut ? cut.qty : 0
      if (c.card) { cfg.card = c.card.templateKey; cfg.cardText = c.card.text || '' }
      if (c.writing) {
        cfg.writing = { enabled: c.writing.enabled, text: c.writing.text || '', font: c.writing.fontKey || 'hand', color: hexKey(TEXT_COLORS, c.writing.colorHex, 'cocoa'), pos: c.writing.position || 'top-center' }
      }
      if (c.pickup) cfg.pickup = { ...cfg.pickup, type: c.pickup.type || 'self', shopId: c.pickup.shopId || cfg.pickup.shopId, address: cfg.pickup.address, date: '', slot: '' }
      cfg.allergy = c.allergyNote || ''
      cfg.refImages = c.refImages || []
      this.cfg = cfg
      this.preset = null
      this.step = 4
      this.refreshDays()
      this.scrollTop()
    },
    scrollTop() { uni.pageScrollTo({ scrollTop: 0, duration: 0 }) },
    // 按路径写 cfg，如 set('writing.font', 'hand')
    set(path, val) {
      const keys = path.split('.')
      let o = this.cfg
      for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]]
      o[keys[keys.length - 1]] = val
      if (path === 'pickup.type' || path === 'size') this.onSizeOrType()
    },
    onSizeOrType() {
      // 尺寸变化后重新校验写字长度
      this.onWriteInput()
    },
    changeCutlery(d) { this.cfg.cutlery = Math.max(0, this.cfg.cutlery + d) },
    weightLen(s) {
      let n = 0
      for (const ch of String(s || '')) n += ch.charCodeAt(0) > 255 ? 1 : 0.5
      return Math.ceil(n)
    },
    pipStyle(i) {
      return { transform: `rotate(${i * 15}deg) translateY(-222rpx)`, background: '#ffffffcc' }
    },
    refreshDays() {
      this.days = buildDays(this.leadHours, 14)
      const first = this.days.find(d => !d.disabled)
      if (first && !this.days.find(d => d.date === this.cfg.pickup.date && !d.disabled)) {
        this.cfg.pickup.date = first.date
        this.cfg.pickup.slot = ''
      }
    },
    clearPreset() { this.preset = null; this.refreshDays() },
    async loadStyles() { this.styles = await getGallery() },
    pickStyle(s) { this.cfg.styleKey = s.id; this.preset = null },
    addRef() {
      uni.chooseImage({
        count: 3 - this.cfg.refImages.length,
        sizeType: ['compressed'],
        success: res => { this.cfg.refImages = this.cfg.refImages.concat(res.tempFilePaths).slice(0, 3) },
      })
    },
    delRef(i) { this.cfg.refImages.splice(i, 1) },
    toggleDeco(k) {
      const i = this.cfg.decos.indexOf(k)
      if (i >= 0) this.cfg.decos.splice(i, 1)
      else this.cfg.decos.push(k)
    },
    pickCard(k) {
      this.cfg.card = k
      const c = CARDS.find(x => x.key === k)
      this.cfg.cardText = c ? this.$pick(c.text) : ''
    },
    onNoWriting(e) { this.cfg.writing.enabled = !e.detail.value },
    onWriteInput() {
      // 超出字数上限：从末尾截断
      let s = this.cfg.writing.text
      while (this.weightLen(s) > this.limit) s = s.slice(0, -1)
      if (s !== this.cfg.writing.text) {
        this.cfg.writing.text = s
        uni.showToast({ title: this.$t('custom.writeMax', { max: this.limit }), icon: 'none' })
      }
    },
    usePreset(p) { this.cfg.writing.text = this.$pick(p); this.onWriteInput() },
    pickDate(d) {
      if (d.disabled) return uni.showToast({ title: d.status === 'full' ? this.$t('custom.full') : this.$t('custom.closed'), icon: 'none' })
      this.cfg.pickup.date = d.date
      this.cfg.pickup.slot = ''
    },
    pickSlot(s) {
      if (s.disabled) return
      this.cfg.pickup.slot = s.slot
    },
    pickCoupon() {
      if (!this.couponAvail.length) return
      const list = [this.$t('custom.noCoupon'), ...this.couponAvail.map(c => `${c.name}  -¥${c.money}`)]
      uni.showActionSheet({
        itemList: list,
        success: r => { this.couponId = r.tapIndex === 0 ? '' : this.couponAvail[r.tapIndex - 1].id },
      })
    },
    openRule() { uni.navigateTo({ url: '/pages/cms/page?key=rule_deposit' }) },
    jump(i) { if (i < this.step) this.step = i },
    prev() { if (this.step > 0) { this.step--; uni.pageScrollTo({ scrollTop: 0, duration: 0 }) } },
    toast(k) { uni.showToast({ title: this.$t(k), icon: 'none' }) },
    next() {
      const c = this.cfg
      if (this.step === 0 && !c.styleKey && !this.preset && !c.refImages.length) return this.toast('custom.errStyle')
      if (this.step === 3 && c.writing.enabled && !c.writing.text.trim()) return this.toast('custom.errWriting')
      if (this.step === 3 && (findSensitive(c.writing.text) || findSensitive(c.cardText))) return this.toast('custom.errSensitive')
      if (this.step === 4) {
        const p = c.pickup
        if (p.type === 'self' && !p.shopId) return this.toast('custom.errShop')
        if (p.type === 'delivery' && !(p.address && p.address.id)) return this.toast('addr.pick')
        if (!p.date || (this.curDay && this.curDay.slots.length && !p.slot)) return this.toast('custom.errTime')
      }
      this.step++
      uni.pageScrollTo({ scrollTop: 0, duration: 0 })
    },
    reset() {
      uni.showModal({
        title: this.$t('custom.reset'), content: this.$t('custom.resetConfirm'), confirmColor: '#E8843C',
        success: r => {
          if (!r.confirm) return
          this.cfg = freshCfg()
          this.cfg.pickup.shopId = this.shops.length ? this.shops[0].id : 0
          this.preset = null; this.step = 0; this.couponId = ''
          this.refreshDays()
        },
      })
    },
    buildConfig() {
      const c = this.cfg
      return {
        version: 1,
        baseGoodsId: this.preset ? this.preset.goodsId : 0,
        styleKey: c.styleKey, refImages: c.refImages,
        style: this.styleObj ? { id: this.styleObj.id, originalName: this.styleObj.name, urlFull: this.styleObj.pic } : null,
        quoteStatus: this.pureCustom ? 'pending' : 'confirmed',
        size: { key: c.size, diameterCm: this.sizeObj.cm, serve: this.sizeObj.serve },
        base: c.base, filling: [c.filling], cream: c.cream, sugar: c.sugar,
        surfaceStyle: c.surface, mainColor: (CREAM_COLORS.find(x => x.key === c.color) || {}).hex,
        decorations: c.decos.map(k => ({ key: k, qty: 1, priceDelta: (DECOS.find(d => d.key === k) || {}).delta })),
        addons: [
          ...(c.candle !== 'none' ? [{ name: 'candle', key: c.candle, props: { digit: c.candleDigit }, qty: 1 }] : []),
          ...(c.cutlery ? [{ name: 'cutlery', qty: c.cutlery }] : []),
        ],
        writing: {
          enabled: c.writing.enabled, text: c.writing.text, fontKey: c.writing.font,
          colorHex: this.textHex, position: c.writing.pos,
        },
        card: c.card ? { templateKey: c.card, text: c.cardText } : null,
        pickup: c.pickup,
        depositAmount: this.depositAmount,
        confirmedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        allergyNote: c.allergy,
        lang: this.lang,
      }
    },
    async submit() {
      if (!this.cfg.agreed) return this.toast('custom.errAgree')
      if (this.submitting) return
      const real = !!customGoodsId()
      if (real && this.depositBase <= 0) return this.toast('custom.errDeposit')
      if (real && !this.token) {
        return uni.navigateTo({ url: '/pages/login/index' })
      }
      this.submitting = true
      uni.showLoading({ title: '', mask: true })
      try {
        if (findSensitive(this.cfg.writing.text) || findSensitive(this.cfg.cardText) || findSensitive(this.cfg.remark)) {
          uni.hideLoading()
          this.submitting = false
          return this.toast('custom.errSensitive')
        }
        const cfg = this.buildConfig()
        // 生成写字预览图，随订单保存（商家工单直接带这张图）
        if (cfg.writing.enabled && cfg.writing.text) {
          try { cfg.writing.previewImg = await this.drawPreview() } catch (e) { /* 预览图失败不阻塞下单 */ }
        }
        if (real) {
          // 真实订单：预览图、参考图上传到后台存储，订单里保存可访问的 URL
          // 先压缩再上传；任一张失败则中止下单，避免把本地路径 / base64 提交到订单里
          const up = path => uploadImage(this.token, path)
          try {
            if (cfg.writing.previewImg) cfg.writing.previewImg = await up(cfg.writing.previewImg)
            cfg.refImages = await Promise.all(cfg.refImages.map(up))
          } catch (e) {
            console.error('upload images failed', e)
            uni.hideLoading()
            this.submitting = false
            const detail = e && (e.message || e.errMsg)
            return uni.showToast({ title: this.$t('custom.errUpload') + (detail ? '：' + detail : ''), icon: 'none' })
          }
        }
        const p = this.cfg.pickup
        const shop = this.shops.find(s => s.id === p.shopId)
        cfg.pickup = { ...p, shopName: shop ? this.$pick(shop.nameI18n) : '' }
        const goodsName = { 'zh-CN': '定制蛋糕 · ' + this.styleName, 'zh-TW': '客製蛋糕 · ' + this.styleName, en: 'Custom Cake · ' + this.styleName }
        const res = await createOrder({
          kind: 'custom',
          items: [{ goodsId: customGoodsId() || 'custom', demo: !real, nameI18n: goodsName, pic: this.styleObj ? this.styleObj.pic : (this.preset ? this.preset.pic : '/static/images/cake/wedding.svg'), price: this.finalTotal, number: 1, skuName: this.$t('size.label', { n: this.sizeObj.inch, cm: this.sizeObj.cm }) }],
          custom: cfg,
          pickup: cfg.pickup,
          remark: [this.cfg.allergy ? this.$t('custom.allergyTitle') + ': ' + this.cfg.allergy : '', this.cfg.remark].filter(Boolean).join(' | '),
          goodsAmount: this.goodsTotalRaw,
          deliveryFee: this.deliveryFee,
          couponId: this.coupon ? this.coupon.id : '',
          couponMoney: this.coupon ? this.coupon.money : 0,
          total: this.finalTotal,
          deposit: this.depositAmount,
          trips: this.tripsAmount,
        })
        uni.hideLoading()
        this.submitting = false
        if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        if (this.cfg.remember && this.token) {
          saveBirthday({ name: this.cfg.writing.text || '', relation: 'friend', date: p.date })
        }
        this.cfg = freshCfg()
        this.cfg.pickup.shopId = this.shops.length ? this.shops[0].id : 0
        this.preset = null; this.step = 0; this.couponId = ''
        this.refreshDays()
        if (res.order.quoteStatus === 'pending') {
          // 纯参考图定制：先由商家确认报价，用户确认后再支付定金
          uni.showToast({ title: this.$t('custom.quoteSubmitted'), icon: 'none' })
          return uni.navigateTo({ url: `/pages/order/detail?id=${res.order.id}&mock=${res.order.mock ? 1 : 0}` })
        }
        uni.navigateTo({ url: `/pages/order/pay?id=${res.order.id}&mock=${res.order.mock ? 1 : 0}&kind=deposit` })
      } catch (e) {
        uni.hideLoading()
        this.submitting = false
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.head { position: fixed; top: 0; left: 0; right: 0; z-index: 800; background: $bg; padding-bottom: 12rpx; box-shadow: 0 6rpx 20rpx rgba(61, 43, 31, 0.04); }
.head-in { display: flex; align-items: center; justify-content: space-between; padding-left: 32rpx; box-sizing: border-box; }
.head-title { font-size: 38rpx; font-weight: 800; letter-spacing: 4rpx; }
.head-reset { font-size: 24rpx; color: $text-2; padding: 8rpx 20rpx; border-radius: 999rpx; background: $surface-2; margin-left: 20rpx; }
.prog { padding: 0 32rpx; }
.prog-text { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 14rpx; }
.prog-step { font-size: 22rpx; color: $text-3; }
.prog-name { font-size: 30rpx; font-weight: 800; color: $primary-dark; }
.prog-bar { position: relative; display: flex; justify-content: space-between; height: 44rpx; }
.prog-line { position: absolute; left: 22rpx; right: 22rpx; top: 21rpx; height: 4rpx; background: $border; z-index: 0; }
.prog-fill { height: 100%; background: $primary; transition: width 0.3s; }
.prog-dot { position: relative; z-index: 1; width: 44rpx; height: 44rpx; border-radius: 50%; background: #fff; border: 2rpx solid $border; color: $text-3; font-size: 22rpx; display: flex; align-items: center; justify-content: center; transition: all 0.25s;
  &.done { background: $primary; border-color: $primary; color: #fff; }
  &.cur { border-color: $primary; color: $primary-dark; transform: scale(1.18); box-shadow: 0 0 0 8rpx rgba(232, 132, 60, 0.15); font-weight: 700; } }

.body { padding: 24rpx 28rpx 0; }
.tip { font-size: 24rpx; color: $text-2; display: block; margin-bottom: 18rpx; }
.block { padding: 28rpx 30rpx; margin-bottom: 22rpx; }
.block-title { font-size: 29rpx; font-weight: 700; display: block; margin-bottom: 20rpx; &.sub { margin-top: 30rpx; } &.no-mb { margin-bottom: 0; } }
.block-head { display: flex; justify-content: space-between; align-items: baseline; }
.chips { display: flex; flex-wrap: wrap; gap: 16rpx; }
.delta { margin-left: 8rpx; font-size: 20rpx; color: $price; }
.chip.sm { padding: 8rpx 22rpx; font-size: 24rpx; }

/* 预设基础 */
.preset { display: flex; align-items: center; padding: 18rpx 24rpx; background: $primary-light; border-radius: 24rpx; margin-bottom: 22rpx; }
.preset-img { width: 88rpx; height: 88rpx; border-radius: 18rpx; }
.preset-info { flex: 1; margin-left: 20rpx; display: flex; flex-direction: column; }
.preset-tip { font-size: 21rpx; color: $primary-dark; }
.preset-name { font-size: 28rpx; font-weight: 700; }
.preset-x { padding: 12rpx; color: $text-2; }

/* 款式 */
.style-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22rpx; }
.style { position: relative; border-radius: 28rpx; overflow: hidden; background: #fff; border: 4rpx solid transparent; box-shadow: $shadow; &.on { border-color: $primary; box-shadow: 0 10rpx 30rpx rgba(232, 132, 60, 0.3); } }
.style-img { width: 100%; height: 300rpx; display: block; }
.style-check { position: absolute; top: 14rpx; right: 14rpx; width: 44rpx; height: 44rpx; border-radius: 50%; background: $primary; color: #fff; text-align: center; line-height: 44rpx; font-size: 26rpx; }
.style-info { padding: 16rpx 20rpx 20rpx; display: flex; flex-direction: column; }
.style-name { font-size: 27rpx; font-weight: 700; }
.style-price { font-size: 22rpx; margin-top: 4rpx; }
.ref { margin-top: 24rpx; padding: 28rpx 30rpx; }
.ref-head { display: flex; justify-content: space-between; }
.ref-count { font-size: 22rpx; color: $text-3; }
.ref-sub { font-size: 23rpx; color: $text-2; display: block; margin: -8rpx 0 20rpx; }
.ref-list { display: flex; gap: 18rpx; }
.ref-item { position: relative; width: 150rpx; height: 150rpx; }
.ref-img { width: 150rpx; height: 150rpx; border-radius: 20rpx; }
.ref-del { position: absolute; top: -10rpx; right: -10rpx; width: 40rpx; height: 40rpx; border-radius: 50%; background: $text; color: #fff; font-size: 20rpx; text-align: center; line-height: 40rpx; }
.ref-add { width: 150rpx; height: 150rpx; border-radius: 20rpx; border: 3rpx dashed $text-3; display: flex; flex-direction: column; align-items: center; justify-content: center; color: $text-2; }
.ref-plus { font-size: 44rpx; line-height: 1; }
.ref-add-t { font-size: 21rpx; margin-top: 4rpx; }
.quote-tip { margin-top: 20rpx; padding: 16rpx 20rpx; border-radius: 16rpx; background: #FFF4DB; color: #A66A00; font-size: 23rpx; }

/* 规格 */
.size-row { display: flex; flex-wrap: wrap; gap: 20rpx; }
.size { width: calc((100% - 40rpx) / 3); box-sizing: border-box; padding: 20rpx 10rpx; border-radius: 22rpx; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; background: $surface-2; border: 3rpx solid transparent; &.on { background: $primary-light; border-color: $primary; } }
.size-circle { border-radius: 50%; background: linear-gradient(135deg, #fff, #F8C8D4); border: 3rpx solid #fff; box-shadow: 0 6rpx 14rpx rgba(61, 43, 31, 0.15); margin-bottom: 14rpx; }
.size-inch { font-size: 26rpx; font-weight: 700; }
.size-serve { font-size: 22rpx; color: $text-2; margin-top: 4rpx; text-align: center; line-height: 1.4; }

/* 装饰 */
.swatches { display: flex; flex-wrap: wrap; gap: 20rpx; }
.swatch { width: 68rpx; height: 68rpx; border-radius: 50%; border: 4rpx solid #fff; box-shadow: 0 4rpx 12rpx rgba(61, 43, 31, 0.18); display: flex; align-items: center; justify-content: center; &.on { box-shadow: 0 0 0 4rpx $primary; } }
.swatch-check { color: #fff; font-size: 28rpx; font-weight: 700; }
.digit-row { margin-top: 20rpx; display: flex; align-items: center; }
.digit-label { font-size: 25rpx; color: $text-2; }
.digit-input { margin-left: 16rpx; width: 120rpx; height: 64rpx; border-radius: 16rpx; background: $surface-2; text-align: center; font-size: 28rpx; }
.stepper { display: flex; align-items: center; }
.step-btn { width: 60rpx; height: 60rpx; border-radius: 50%; background: $surface-2; display: flex; align-items: center; justify-content: center; color: $primary-dark; font-size: 30rpx; }
.step-num { min-width: 80rpx; text-align: center; font-size: 30rpx; font-weight: 700; }
.step-hint { margin-left: 16rpx; font-size: 22rpx; color: $text-3; }
.input { height: 84rpx; border-radius: 20rpx; background: $surface-2; padding: 0 26rpx; font-size: 27rpx; margin-top: 18rpx; width: 100%; box-sizing: border-box; }
.ph { color: $text-3; }
.hint { display: block; margin-top: 14rpx; font-size: 22rpx; color: $text-2; line-height: 1.6; }
.presets { margin-top: 18rpx; }

/* 写字预览 */
.preview-card { padding: 26rpx 24rpx 22rpx; margin-bottom: 22rpx; background: linear-gradient(180deg, #FFF3E4, #fff); }
.preview-switch { display: flex; justify-content: flex-end; align-items: center; }
.sw-label { font-size: 23rpx; color: $text-2; }
.stage { display: flex; align-items: center; justify-content: center; height: 540rpx; }
.cake-top { position: relative; width: 500rpx; height: 500rpx; border-radius: 50%; box-shadow: 0 22rpx 50rpx rgba(61, 43, 31, 0.22), inset 0 -10rpx 24rpx rgba(0, 0, 0, 0.06); display: flex; align-items: center; justify-content: center; border: 14rpx solid #fff; box-sizing: border-box; }
.cake-inner { position: absolute; width: 380rpx; height: 380rpx; border-radius: 50%; border: 3rpx dashed; }
.pip { position: absolute; left: 50%; top: 50%; width: 22rpx; height: 22rpx; margin: -11rpx 0 0 -11rpx; border-radius: 50%; box-shadow: 0 2rpx 6rpx rgba(61, 43, 31, 0.18); }
.wtext { position: absolute; left: 0; right: 0; text-align: center; padding: 0 60rpx; white-space: nowrap; line-height: 1.2; }
.side-stage { padding-top: 10rpx; }
.cake-side { position: relative; width: 600rpx; height: 260rpx; border-radius: 0 0 40rpx 40rpx; box-shadow: 0 22rpx 50rpx rgba(61, 43, 31, 0.2); display: flex; align-items: center; justify-content: center; }
.side-top { position: absolute; top: -34rpx; left: 0; right: 0; height: 70rpx; border-radius: 50%; box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.06); }
.side-text { position: static; padding: 0 30rpx; }
.pv-canvas { position: fixed; left: -2000px; top: 0; width: 600px; height: 600px; }
.save-btn { align-self: center; margin: 14rpx auto 0; padding: 10rpx 32rpx; border-radius: 999rpx; background: $primary-light; color: $primary-dark; font-size: 24rpx; font-weight: 700; text-align: center; }
.preview-note { display: block; text-align: center; font-size: 21rpx; color: $text-3; margin-top: 8rpx; }
.count { font-size: 23rpx; color: $text-3; &.warn { color: $danger; } }
.font-scroll { white-space: nowrap; margin: 0 -10rpx; }
.font-row { display: inline-flex; padding: 4rpx 10rpx; }
.font { width: 190rpx; height: 140rpx; margin-right: 16rpx; border-radius: 22rpx; background: $surface-2; border: 3rpx solid transparent; display: flex; flex-direction: column; align-items: center; justify-content: center; &.on { background: $primary-light; border-color: $primary; } }
.font-sample { font-size: 32rpx; color: $text; max-width: 170rpx; overflow: hidden; }
.font-name { margin-top: 10rpx; font-size: 21rpx; color: $text-2; }

/* 预约 */
.seg { display: flex; background: $surface-2; border-radius: 999rpx; padding: 6rpx; }
.seg-item { flex: 1; text-align: center; padding: 18rpx 0; border-radius: 999rpx; font-size: 26rpx; color: $text-2; &.on { background: #fff; color: $primary-dark; font-weight: 700; box-shadow: 0 4rpx 14rpx rgba(61, 43, 31, 0.1); } }
.shops { margin-top: 20rpx; }
.shop { display: flex; align-items: center; padding: 22rpx 20rpx; border-radius: 22rpx; margin-bottom: 12rpx; background: $surface-2; border: 3rpx solid transparent; &.on { background: $primary-light; border-color: $primary; } }
.radio { width: 38rpx; height: 38rpx; border-radius: 50%; border: 3rpx solid $text-3; display: flex; align-items: center; justify-content: center; }
.shop.on .radio { border-color: $primary; }
.radio-in { width: 20rpx; height: 20rpx; border-radius: 50%; background: $primary; }
.shop-info { margin-left: 20rpx; display: flex; flex-direction: column; }
.shop-name { font-size: 27rpx; font-weight: 700; }
.shop-addr { font-size: 22rpx; color: $text-2; margin-top: 4rpx; }
.lead { font-size: 22rpx; color: $primary-dark; }
.date-scroll { white-space: nowrap; margin: 0 -10rpx; }
.date-row { display: inline-flex; padding: 6rpx 10rpx; }
.date { width: 108rpx; height: 150rpx; margin-right: 14rpx; border-radius: 26rpx; background: $surface-2; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 3rpx solid transparent;
  &.on { background: $grad-primary; color: #fff; .date-week { color: #FFE9D2; } }
  &.dis { opacity: 0.45; } }
.date-week { font-size: 22rpx; color: $text-2; }
.date-day { font-size: 40rpx; font-weight: 800; margin: 4rpx 0 8rpx; font-family: $serif; }
.date-dot { width: 12rpx; height: 12rpx; border-radius: 50%; background: transparent; &.ok { background: $success; } &.tight { background: $warning; } &.full { background: $text-3; } }
.date.on .date-dot { box-shadow: 0 0 0 3rpx rgba(255, 255, 255, 0.7); }
.legend { margin-top: 16rpx; display: flex; gap: 28rpx; }
.lg { font-size: 21rpx; &.ok { color: $success; } &.tight { color: $warning; } &.full { color: $text-3; } }
.slots { display: flex; flex-direction: column; gap: 14rpx; }
.slot { display: flex; justify-content: space-between; align-items: center; padding: 24rpx 28rpx; border-radius: 22rpx; background: $surface-2; border: 3rpx solid transparent; &.on { background: $primary-light; border-color: $primary; } &.dis { opacity: 0.5; } }
.slot-time { font-size: 28rpx; font-weight: 700; }
.slot-left { font-size: 23rpx; &.ok { color: $success; } &.tight { color: $warning; font-weight: 700; } &.full, &.closed { color: $text-3; } }

/* 确认单 */
.confirm-banner { padding: 20rpx 26rpx; border-radius: 22rpx; background: $grad-dark; color: #FFE9D2; font-size: 25rpx; margin-bottom: 22rpx; }
.sum-top { display: flex; align-items: center; padding-bottom: 22rpx; margin-bottom: 14rpx; border-bottom: 2rpx dashed $border; }
.mini-cake { width: 140rpx; height: 140rpx; border-radius: 50%; border: 8rpx solid #fff; box-shadow: $shadow; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.mini-text { font-size: 24rpx; max-width: 120rpx; white-space: nowrap; overflow: hidden; }
.sum-main { margin-left: 24rpx; display: flex; flex-direction: column; }
.sum-title { font-size: 31rpx; font-weight: 800; }
.sum-sub { font-size: 23rpx; color: $text-2; margin-top: 6rpx; }
.sum-row { display: flex; justify-content: space-between; padding: 10rpx 0; font-size: 25rpx; }
.sum-k { color: $text-2; flex-shrink: 0; margin-right: 24rpx; }
.sum-v { color: $text; text-align: right; flex: 1; }
.row-between { display: flex; justify-content: space-between; align-items: center; }
.coupon-val { font-size: 26rpx; color: $price; &.none { color: $text-3; } }
.price-line { display: flex; justify-content: space-between; padding: 8rpx 0; font-size: 25rpx; color: $text-2; &.total { margin-top: 12rpx; padding-top: 18rpx; border-top: 2rpx solid $border; color: $text; font-weight: 700; align-items: baseline; } }
.pl-v.neg { color: $success; }
.pl-total { font-size: 44rpx; }
.deposit-box { margin-top: 20rpx; padding: 22rpx 24rpx; border-radius: 22rpx; background: $primary-light; }
.dep-line { display: flex; justify-content: space-between; font-size: 26rpx; padding: 4rpx 0; }
.dep-note { display: block; margin-top: 10rpx; font-size: 21rpx; color: $primary-dark; line-height: 1.6; }
.est { display: block; margin-top: 14rpx; font-size: 21rpx; color: $text-3; }
.agree { display: flex; align-items: flex-start; padding: 8rpx 0; &.strong { margin-top: 12rpx; } }
.cbox { flex-shrink: 0; width: 40rpx; height: 40rpx; border-radius: 12rpx; border: 3rpx solid $text-3; margin-right: 18rpx; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 26rpx; &.on { background: $primary; border-color: $primary; } }
.agree-t { font-size: 24rpx; color: $text-2; line-height: 1.6; flex: 1; }
.link { color: $primary-dark; text-decoration: underline; }

/* 底部栏 */
.bar { position: fixed; left: 0; right: 0; bottom: var(--window-bottom); z-index: 700; display: flex; align-items: center; justify-content: space-between; padding: 18rpx 28rpx; background: rgba(255, 255, 255, 0.97); box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
.bar-price { display: flex; flex-direction: column; }
.bar-label { font-size: 20rpx; color: $text-3; }
.bar-price-row { display: flex; align-items: baseline; }
.bar-yen { font-size: 26rpx; }
.bar-num { font-size: 46rpx; line-height: 1.1; margin-left: 4rpx; }
.bar-btns { display: flex; gap: 16rpx; }
.bar-btn { height: 82rpx; padding: 0 44rpx; font-size: 28rpx; }
</style>
