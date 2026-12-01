<template>
  <view class="page">
    <view class="head" :style="{ paddingTop: nav.statusBarHeight + 'px' }">
      <view class="head-in" :style="{ height: nav.navBarHeight + 'px', paddingRight: (nav.menuButtonRight || 16) + 'px' }">
        <text class="head-title serif">{{ $t('cat.title') }}</text>
      </view>
      <view class="search">
        <text class="search-ico">🔍</text>
        <input class="search-input" v-model="keyword" confirm-type="search" :placeholder="$t('cat.searchPh')" placeholder-class="ph" @confirm="doSearch" @focus="showHistory = true" @blur="hideHistory" />
        <text class="search-clear" v-if="keyword" @tap="clearSearch">✕</text>
      </view>
      <scroll-view scroll-x class="tabs" :show-scrollbar="false">
        <view class="tabs-row">
          <view class="tab" :class="{ on: curCat === 'all' }" @tap="pickCat('all')">{{ $t('cat.all') }}</view>
          <view class="tab" :class="{ on: curCat === c.id }" v-for="c in cats" :key="c.id" @tap="pickCat(c.id)">{{ $pick(c.nameI18n) }}</view>
        </view>
      </scroll-view>
      <view class="sort">
        <view class="sort-item" :class="{ on: sort === s.key }" v-for="s in sorts" :key="s.key" @tap="pickSort(s.key)">{{ $t(s.text) }}<text v-if="s.key === 'price'" class="arrow">{{ priceArrow }}</text></view>
        <view class="sort-filter" :class="{ on: hasFilter || filterOpen }" @tap="filterOpen = !filterOpen">{{ $t('cat.filter') }}<text v-if="hasFilter" class="dotf">●</text> ▾</view>
      </view>
    </view>
    <view :style="{ height: headH + 'px' }"></view>

    <!-- 筛选面板 -->
    <view class="mask" v-if="filterOpen" @tap="filterOpen = false"></view>
    <view class="panel" v-if="filterOpen" :style="{ top: headH + 'px' }">
      <!-- <text class="panel-t">{{ $t('cat.scene') }}</text>
      <view class="panel-chips">
        <view class="chip" :class="{ on: scene === s.key }" v-for="s in scenes" :key="s.key" @tap="toggleScene(s.key)">{{ $pick(s.name) }}</view>
      </view> -->
      <text class="panel-t">{{ $t('cat.price') }}</text>
      <view class="panel-chips">
        <view class="chip" :class="{ on: priceKey === p.key }" v-for="p in priceRanges" :key="p.key" @tap="togglePrice(p.key)">{{ priceLabel(p) }}</view>
      </view>
      <view class="panel-btns">
        <view class="cc-btn ghost sm" @tap="resetFilter">{{ $t('cat.reset') }}</view>
        <view class="cc-btn sm" @tap="applyFilter">{{ $t('cat.apply') }}</view>
      </view>
    </view>

    <!-- 搜索历史 -->
    <view class="history" v-if="showHistory && searchHistory.length">
      <view class="history-head"><text class="history-title">{{ $t('cat.history') }}</text><text class="history-clear" @tap="clearHistory">{{ $t('cat.clear') }}</text></view>
      <view class="history-list"><text class="chip" v-for="h in searchHistory" :key="h" @tap="useHistory(h)">{{ h }}</text></view>
    </view>

    <view class="grid" v-if="loading">
      <view class="skeleton sk" v-for="i in 6" :key="i"></view>
    </view>
    <view class="grid" v-else-if="list.length">
      <goods-card v-for="g in list" :key="g.id" :goods="g" @select="goDetail" @add="quickAdd" />
    </view>
    <cc-empty v-else :title="$t('cat.empty')" :sub="$t('cat.emptySub')" :btn="$t('cat.toCustom')" @action="goCustom" />
    <view style="height: 40rpx"></view>
  </view>
</template>

<script>
import { getCategories, listGoods } from '@/services/goods.js'
import { getNavBarInfo } from '@/common/navbar.js'
import { addToCart, applyTabBar } from '@/services/cart.js'
import { SCENES } from '@/data/demo.js'

export default {
  data() {
    const nav = getNavBarInfo()
    return {
      nav,
      headH: nav.totalNavHeight + uni.upx2px(6 + 76 + 12 + 62 + 10 + 48 + 16),
      cats: [],
      curCat: 'all',
      keyword: '',
      sort: 'default',
      priceDesc: false,
      list: [],
      loading: true,
      showHistory: false,
      filterOpen: false,
      scene: '',
      priceKey: '',
      scenes: SCENES,
      priceRanges: [
        { key: 'p1', min: 0, max: 100 }, { key: 'p2', min: 100, max: 200 },
        { key: 'p3', min: 200, max: 300 }, { key: 'p4', min: 300, max: '' },
      ],
      sorts: [
        { key: 'default', text: 'cat.sortDefault' },
        { key: 'sales', text: 'cat.sortSales' },
        { key: 'price', text: 'cat.sortPrice' },
      ],
    }
  },
  computed: {
    hasFilter() { return !!(this.scene || this.priceKey) },
    priceArrow() { return this.sort === 'price' ? (this.priceDesc ? '↓' : '↑') : '' },
  },
  async onLoad(opt) {
    if (opt && opt.kw) this.keyword = decodeURIComponent(opt.kw)
    this.cats = await getCategories()
    this.fetch()
  },
  onShow() {
    applyTabBar()
    const preset = uni.getStorageSync('categoryPreset')
    if (preset) {
      uni.removeStorageSync('categoryPreset')
      this.curCat = preset
      this.fetch()
    }
  },
  methods: {
    pickCat(id) { this.curCat = id; this.fetch() },
    pickSort(k) {
      if (k === 'price') this.priceDesc = this.sort === 'price' ? !this.priceDesc : false
      this.sort = k
      this.fetch()
    },
    async fetch() {
      this.loading = true
      const orderBy = this.sort === 'price' ? (this.priceDesc ? 'priceDown' : 'priceUp') : this.sort
      const pr = this.priceRanges.find(p => p.key === this.priceKey)
      const res = await listGoods({ categoryId: this.curCat === 'all' ? '' : this.curCat, keyword: this.keyword.trim(), orderBy, pageSize: 50, scene: this.scene, priceMin: pr ? pr.min : '', priceMax: pr ? pr.max : '' })
      this.list = res.list
      this.loading = false
    },
    doSearch() {
      const k = this.keyword.trim()
      if (k) {
        const h = [k, ...this.searchHistory.filter(x => x !== k)].slice(0, 10)
        this.vuex('searchHistory', h)
      }
      this.showHistory = false
      this.fetch()
    },
    toggleScene(k) { this.scene = this.scene === k ? '' : k },
    togglePrice(k) { this.priceKey = this.priceKey === k ? '' : k },
    priceLabel(p) {
      if (p.max === '') return this.$t('cat.priceAbove', { n: p.min })
      if (p.min === 0) return this.$t('cat.priceUnder', { n: p.max })
      return `¥${p.min}-${p.max}`
    },
    resetFilter() { this.scene = ''; this.priceKey = ''; this.filterOpen = false; this.fetch() },
    applyFilter() { this.filterOpen = false; this.fetch() },
    hideHistory() { setTimeout(() => { this.showHistory = false }, 200) },
    clearSearch() { this.keyword = ''; this.fetch() },
    useHistory(h) { this.keyword = h; this.doSearch() },
    clearHistory() { this.vuex('searchHistory', []) },
    goDetail(g) { uni.navigateTo({ url: '/pages/goods/detail?id=' + g.id }) },
    goCustom() { uni.switchTab({ url: '/pages/custom/index' }) },
    quickAdd(g) {
      if (g.cakeType !== 'addon') return this.goDetail(g)
      addToCart(g)
      uni.showToast({ title: this.$t('goods.added'), icon: 'none' })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.head { position: fixed; top: 0; left: 0; right: 0; z-index: 800; background: $bg; padding-bottom: 8rpx; box-shadow: 0 6rpx 20rpx rgba(61, 43, 31, 0.04); }
.head-in { display: flex; align-items: center; padding-left: 32rpx; box-sizing: border-box; }
.head-title { font-size: 40rpx; font-weight: 800; letter-spacing: 4rpx; color: $text; }
.search { margin: 6rpx 32rpx 0; height: 76rpx; border-radius: 999rpx; background: #fff; display: flex; align-items: center; padding: 0 28rpx; border: 2rpx solid $border; box-sizing: border-box; }
.search-ico { font-size: 28rpx; margin-right: 14rpx; }
.search-input { flex: 1; font-size: 26rpx; height: 76rpx; }
.search-clear { color: $text-3; padding: 10rpx; font-size: 24rpx; }
.ph { color: $text-3; }
.tabs { margin-top: 12rpx; white-space: nowrap; }
.tabs-row { display: inline-flex; padding: 0 32rpx; }
.tab { padding: 10rpx 30rpx; margin-right: 16rpx; border-radius: 999rpx; font-size: 26rpx; color: $text-2; background: $surface-2; &.on { background: $grad-dark; color: #FFE9D2; font-weight: 700; } }
.sort { display: flex; padding: 10rpx 32rpx 0; }
.sort-item { margin-right: 44rpx; font-size: 25rpx; color: $text-3; height: 48rpx; line-height: 48rpx; &.on { color: $primary-dark; font-weight: 700; } }
.arrow { margin-left: 4rpx; }
.sort-filter { margin-left: auto; margin-right: 32rpx; font-size: 25rpx; color: $text-2; height: 48rpx; line-height: 48rpx; &.on { color: $primary-dark; font-weight: 700; } }
.dotf { font-size: 14rpx; color: $primary; margin-left: 4rpx; }
.mask { position: fixed; left: 0; right: 0; top: 0; bottom: 0; z-index: 750; background: rgba(61, 43, 31, 0.35); }
.panel { position: fixed; left: 0; right: 0; z-index: 760; background: #fff; padding: 24rpx 32rpx 28rpx; border-radius: 0 0 36rpx 36rpx; box-shadow: $shadow-lg; }
.panel-t { display: block; font-size: 26rpx; font-weight: 700; margin: 12rpx 0 16rpx; }
.panel-chips { display: flex; flex-wrap: wrap; gap: 14rpx; }
.panel-btns { display: flex; gap: 20rpx; margin-top: 28rpx; .cc-btn { flex: 1; } }
.history { margin: 24rpx 32rpx 0; }
.history-head { display: flex; justify-content: space-between; margin-bottom: 14rpx; }
.history-title { font-weight: 700; }
.history-clear { color: $text-3; font-size: 24rpx; }
.history-list { display: flex; flex-wrap: wrap; gap: 14rpx; }
.grid { margin: 24rpx 32rpx 0; display: grid; grid-template-columns: 1fr 1fr; gap: 22rpx; }
.sk { height: 480rpx; }
</style>
