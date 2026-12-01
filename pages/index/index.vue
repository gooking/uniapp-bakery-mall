<template>
  <view class="home">
    <!-- 顶部品牌栏 -->
    <view class="top" :style="{ paddingTop: nav.statusBarHeight + 'px' }">
      <view class="top-in" :style="{ height: nav.navBarHeight + 'px', paddingRight: (nav.menuButtonRight || 16) + 'px' }">
        <image class="logo" src="/static/brand/logo.png" mode="aspectFit" />
        <view class="brand">
          <text class="brand-name serif">{{ $mallName() }}</text>
          <text class="brand-sub">{{ $mallSlogan() }}</text>
        </view>
        <view class="lang" @tap="goLang"><text>{{ langShort }}</text></view>
      </view>
    </view>
    <view :style="{ height: nav.totalNavHeight + 'px' }"></view>

    <!-- Banner -->
    <view class="banner-wrap" v-if="banners.length">
      <swiper class="banner" :autoplay="true" :interval="4500" :circular="true" @change="onBannerChange">
        <swiper-item v-for="b in banners" :key="b.id" @tap="onBanner(b)">
          <image class="banner-img" :src="b.pic" mode="aspectFill" />
        </swiper-item>
      </swiper>
      <view class="dots" v-if="banners.length > 1">
        <view class="dot" :class="{ on: i === bannerIdx }" v-for="(b, i) in banners" :key="b.id"></view>
      </view>
    </view>

    <!-- 公告 -->
    <view class="notice" v-if="notices.length">
      <text class="notice-tag">{{ $t('home.notice') }}</text>
      <swiper class="notice-swiper" :vertical="true" :autoplay="notices.length > 1" :interval="3500" :circular="true">
        <swiper-item v-for="n in notices" :key="n.id" @tap="onNotice(n)"><text class="notice-text">{{ n.title }}</text></swiper-item>
      </swiper>
    </view>

    <!-- 金刚区 -->
    <view class="kk">
      <view class="kk-item" v-for="k in kkItems" :key="k.key" @tap="onKk(k)">
        <image class="kk-ico" :src="k.icon || ('/static/images/kk/' + k.key + '.png')" mode="aspectFit" />
        <text class="kk-text">{{ k.name || $t(k.text) }}</text>
      </view>
    </view>

    <!-- 定制流程引导 -->
    <view class="flow" @tap="goCustom">
      <view class="flow-head">
        <text class="flow-title serif">{{ $t('home.flowTitle') }}</text>
        <text class="flow-go">{{ $t('home.startCustom') }} ›</text>
      </view>
      <view class="flow-steps">
        <view class="flow-step" v-for="(s, i) in 4" :key="i">
          <view class="flow-num">{{ s }}</view>
          <text class="flow-label">{{ $t('home.flow' + s) }}</text>
          <view class="flow-line" v-if="i < 3"></view>
        </view>
      </view>
    </view>

    <!-- 本周主推 -->
    <view class="sec">
      <view class="sec-head">
        <text class="sec-title serif">{{ $t('home.featured') }}</text>
        <text class="sec-more" @tap="goCategory">{{ $t('common.more') }} ›</text>
      </view>
      <scroll-view scroll-x class="feat-scroll" :show-scrollbar="false">
        <view class="feat-row">
          <view class="feat" v-for="g in featured" :key="g.id" @tap="goDetail(g)">
            <image class="feat-img" :src="g.pic" mode="aspectFill" />
            <view class="feat-info">
              <text class="feat-name">{{ $gname(g) }}</text>
              <view class="feat-price-row"><text class="price feat-yen">¥</text><text class="price feat-price">{{ $money(g.price) }}</text></view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 人气榜单 -->
    <view class="sec">
      <view class="sec-head">
        <text class="sec-title serif">{{ $t('home.hot') }}</text>
      </view>
      <view class="grid" v-if="loading">
        <view class="skeleton sk-card" v-for="i in 4" :key="i"></view>
      </view>
      <view class="grid" v-else>
        <goods-card v-for="g in hotList" :key="g.id" :goods="g" @select="goDetail" @add="quickAdd" />
      </view>
    </view>

    <!-- 评价 -->
    <view class="sec" v-if="reviews.length">
      <view class="sec-head"><text class="sec-title serif">{{ $t('home.reviews') }}</text></view>
      <scroll-view scroll-x class="feat-scroll" :show-scrollbar="false">
        <view class="feat-row">
          <view class="rv" v-for="r in reviews" :key="r.id">
            <view class="rv-top">
              <view class="rv-avatar">{{ r.name.slice(0, 1) }}</view>
              <view class="rv-who"><text class="rv-name">{{ r.name }}</text><text class="rv-stars">★★★★★</text></view>
            </view>
            <text class="rv-text">{{ $pick(r.text) }}</text>
            <text class="rv-tag">#{{ $pick(r.tag) }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="foot">
      <text class="foot-slogan serif">{{ $mallSlogan() }}</text>
      <text class="foot-brand">{{ $mallName() }}</text>
    </view>
    <view style="height: 40rpx"></view>
  </view>
</template>

<script>
import { getBanners, getNotices, listGoods, getCategories } from '@/services/goods.js'
import { REVIEWS } from '@/data/demo.js'
import { getNavBarInfo } from '@/common/navbar.js'
import { addToCart, applyTabBar } from '@/services/cart.js'

export default {
  data() {
    return {
      nav: getNavBarInfo(),
      banners: [],
      bannerIdx: 0,
      featured: [],
      hotList: [],
      reviews: REVIEWS,
      loading: true,
      notices: [],
      cats: [], // 商品分类（后台维护），显示在金刚区「定制」之后
      kingkong: [
        { key: 'custom', text: 'home.kk.custom' },
        { key: 'coupon', text: 'home.kk.coupon' },
        { key: 'recharge', text: 'home.kk.recharge' },
        { key: 'shop', text: 'home.kk.shop' },
        { key: 'gallery', text: 'home.kk.gallery' },
        { key: 'service', text: 'home.kk.service' },
      ],
    }
  },
  computed: {
    // 金刚区：定制 + 商品分类（接口返回几个就显示几个）+ 其余固定入口
    kkItems() {
      const catItems = this.cats.map(c => ({ key: 'cat-' + c.id, catId: c.id, name: this.$pick(c.nameI18n), icon: c.icon || '/static/images/kk/birthday.png' }))
      const [first, ...rest] = this.kingkong
      return [first, ...catItems, ...rest]
    },
    langShort() {
      return { 'zh-CN': '简', 'zh-TW': '繁', en: 'EN' }[this.lang] || '简'
    },
  },
  onLoad() {
    this.load()
  },
  onShow() {
    applyTabBar()
  },
  onPullDownRefresh() {
    this.load().then(() => uni.stopPullDownRefresh())
  },
  methods: {
    async load() {
      this.loading = true
      const [banners, notices, hot, all, cats] = await Promise.all([
        getBanners(),
        getNotices(),
        listGoods({ orderBy: 'sales', pageSize: 8 }),
        listGoods({ pageSize: 6 }),
        getCategories(),
      ])
      // 首页金刚区只显示自定义类型为 index 的分类
      this.cats = cats.filter(c => c.type === 'index')
      this.banners = banners
      this.notices = notices
      this.hotList = hot.list.filter(g => g.cakeType !== 'addon').slice(0, 6)
      this.featured = all.list.filter(g => g.cakeType !== 'addon').slice(0, 6)
      this.loading = false
    },
    onNotice(n) {
      uni.navigateTo({ url: '/pages/notice/detail?id=' + n.id })
    },
    onBannerChange(e) { this.bannerIdx = e.detail.current },
    onBanner(b) {
      if (b.goodsId) return this.goDetail({ id: b.goodsId })
      if (b.link === 'custom') return this.goCustom()
      if (b.link === 'recharge') return uni.navigateTo({ url: '/pages/member/recharge' })
    },
    onKk(k) {
      // 商品分类：跳到分类页并选中该分类
      if (k.catId !== undefined) return this.goCategoryKey(k.catId)
      const map = {
        custom: () => this.goCustom(),
        coupon: () => uni.navigateTo({ url: '/pages/member/coupons' }),
        recharge: () => uni.navigateTo({ url: '/pages/member/recharge' }),
        shop: () => uni.navigateTo({ url: '/pages/shop/list' }),
        gallery: () => uni.navigateTo({ url: '/pages/gallery/index' }),
        service: () => this.contact(),
      }
      map[k.key] && map[k.key]()
    },
    contact() {
      this.$callService()
    },
    goCustom() { uni.switchTab({ url: '/pages/custom/index' }) },
    goCategory() { uni.switchTab({ url: '/pages/category/index' }) },
    goCategoryKey(key) {
      uni.setStorageSync('categoryPreset', key)
      uni.switchTab({ url: '/pages/category/index' })
    },
    goLang() { uni.navigateTo({ url: '/pages/settings/lang' }) },
    goDetail(g) { uni.navigateTo({ url: '/pages/goods/detail?id=' + g.id }) },
    quickAdd(g) {
      // 有规格或可定制的商品先进详情选择
      if (g.cakeType !== 'addon') return this.goDetail(g)
      addToCart(g)
      uni.showToast({ title: this.$t('goods.added'), icon: 'none' })
    },
  },
}
</script>

<style lang="scss" scoped>
.home { min-height: 100vh; background: linear-gradient(180deg, #FFEFE0 0, #FFF9F3 520rpx); }
.top { position: fixed; top: 0; left: 0; right: 0; z-index: 800; background: rgba(255, 244, 232, 0.94); }
.top-in { display: flex; align-items: center; padding-left: 28rpx; box-sizing: border-box; }
.logo { width: 60rpx; height: 60rpx; border-radius: 50%; flex-shrink: 0; }
.brand { margin-left: 16rpx; display: flex; flex-direction: column; flex: 1; min-width: 0; }
.brand-name { font-size: 32rpx; font-weight: 800; color: #3D2B1F; letter-spacing: 3rpx; line-height: 1.2; }
.brand-sub { font-size: 18rpx; color: #C96A28; letter-spacing: 1rpx; }
.lang { min-width: 56rpx; height: 48rpx; padding: 0 14rpx; margin-right: 12rpx; border-radius: 999rpx; background: #fff; border: 2rpx solid #F0E2D2; font-size: 22rpx; color: #8A7563; display: flex; align-items: center; justify-content: center; }

.banner-wrap { position: relative; margin: 20rpx 28rpx 0; }
.banner { height: 380rpx; border-radius: 36rpx; overflow: hidden; box-shadow: 0 16rpx 40rpx rgba(201, 106, 40, 0.22); }
.banner-img { width: 100%; height: 100%; }
.dots { position: absolute; left: 0; right: 0; bottom: 16rpx; display: flex; justify-content: center; }
.dot { width: 12rpx; height: 12rpx; border-radius: 6rpx; margin: 0 6rpx; background: rgba(255, 255, 255, 0.7); transition: all 0.3s; &.on { width: 36rpx; background: #fff; } }

.notice { margin: 20rpx 28rpx 0; height: 64rpx; border-radius: 999rpx; background: #fff; display: flex; align-items: center; padding: 0 8rpx; box-shadow: 0 6rpx 20rpx rgba(61, 43, 31, 0.05); }
.notice-tag { padding: 6rpx 20rpx; border-radius: 999rpx; background: #3D2B1F; color: #FFE9D2; font-size: 20rpx; margin-right: 18rpx; }
.notice-swiper { flex: 1; height: 64rpx; }
.notice-text { font-size: 24rpx; color: #8A7563; line-height: 64rpx; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }

.kk { margin: 24rpx 28rpx 0; padding: 28rpx 8rpx 8rpx; background: #fff; border-radius: 32rpx; box-shadow: 0 8rpx 28rpx rgba(61, 43, 31, 0.06); display: flex; flex-wrap: wrap; }
.kk-item { width: 25%; display: flex; flex-direction: column; align-items: center; margin-bottom: 24rpx; }
.kk-ico { width: 104rpx; height: 104rpx; }
.kk-text { margin-top: 12rpx; max-width: 150rpx; font-size: 23rpx; color: #3D2B1F; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.flow { margin: 24rpx 28rpx 0; padding: 30rpx 32rpx; border-radius: 32rpx; background: linear-gradient(135deg, #4A3224, #3D2B1F); position: relative; overflow: hidden; }
.flow::after { content: ''; position: absolute; right: -60rpx; top: -60rpx; width: 220rpx; height: 220rpx; border-radius: 50%; background: radial-gradient(circle, rgba(240, 151, 90, 0.35), transparent 70%); }
.flow-head { display: flex; justify-content: space-between; align-items: center; }
.flow-title { font-size: 32rpx; color: #FFE9D2; font-weight: 800; letter-spacing: 2rpx; }
.flow-go { font-size: 22rpx; color: #F0975A; }
.flow-steps { margin-top: 28rpx; display: flex; }
.flow-step { flex: 1; display: flex; flex-direction: column; align-items: center; position: relative; }
.flow-num { width: 52rpx; height: 52rpx; border-radius: 50%; background: linear-gradient(135deg, #F0975A, #E8843C); color: #fff; font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 26rpx; z-index: 1; }
.flow-label { margin-top: 12rpx; font-size: 22rpx; color: #E8D5C2; }
.flow-line { position: absolute; top: 26rpx; left: 60%; width: 80%; height: 2rpx; background: rgba(240, 151, 90, 0.45); }

.sec { margin: 36rpx 28rpx 0; }
.sec-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 22rpx; }
.sec-title { font-size: 36rpx; font-weight: 800; color: #3D2B1F; letter-spacing: 3rpx; position: relative; padding-left: 20rpx; }
.sec-title::before { content: ''; position: absolute; left: 0; top: 8rpx; bottom: 8rpx; width: 8rpx; border-radius: 4rpx; background: linear-gradient(180deg, #F0975A, #E8843C); }
.sec-more { font-size: 24rpx; color: #8A7563; }

.feat-scroll { white-space: nowrap; margin: 0 -28rpx; }
.feat-row { display: inline-flex; padding: 4rpx 28rpx 20rpx; }
.feat { width: 300rpx; margin-right: 22rpx; background: #fff; border-radius: 28rpx; overflow: hidden; box-shadow: 0 8rpx 28rpx rgba(61, 43, 31, 0.07); white-space: normal; }
.feat-img { width: 300rpx; height: 300rpx; display: block; }
.feat-info { padding: 16rpx 20rpx 20rpx; }
.feat-name { font-size: 27rpx; font-weight: 700; color: #3D2B1F; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.feat-price-row { margin-top: 8rpx; display: flex; align-items: baseline; }
.feat-yen { font-size: 22rpx; }
.feat-price { font-size: 36rpx; margin-left: 4rpx; }

.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22rpx; }
.sk-card { height: 480rpx; }

.rv { width: 440rpx; margin-right: 22rpx; padding: 26rpx; background: #fff; border-radius: 28rpx; box-shadow: 0 8rpx 28rpx rgba(61, 43, 31, 0.06); white-space: normal; display: flex; flex-direction: column; }
.rv-top { display: flex; align-items: center; }
.rv-avatar { width: 64rpx; height: 64rpx; border-radius: 50%; background: linear-gradient(135deg, #F4A7B9, #E8843C); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; }
.rv-who { margin-left: 16rpx; display: flex; flex-direction: column; }
.rv-name { font-size: 26rpx; font-weight: 700; }
.rv-stars { font-size: 20rpx; color: #F5A623; letter-spacing: 2rpx; }
.rv-text { margin-top: 16rpx; font-size: 25rpx; color: #3D2B1F; line-height: 1.6; }
.rv-tag { margin-top: 12rpx; font-size: 22rpx; color: #E8843C; }

.foot { margin-top: 56rpx; display: flex; flex-direction: column; align-items: center; }
.foot-slogan { font-size: 28rpx; color: #8A7563; letter-spacing: 6rpx; }
.foot-brand { margin-top: 8rpx; font-size: 20rpx; color: #BBA894; letter-spacing: 4rpx; }
</style>
