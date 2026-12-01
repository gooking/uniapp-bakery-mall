<template>
  <view class="page">
    <nav-bar :title="title" />
    <view class="wrap cc-card" v-if="loading"><view class="skeleton sk"></view></view>
    <view class="wrap cc-card" v-else-if="content">
      <text class="h serif">{{ title }}</text>
      <text class="date" v-if="date">{{ $t('cms.updated') }} {{ date }}</text>
      <rich-text class="body" :nodes="content"></rich-text>
    </view>
    <cc-empty v-else :title="$t('cms.empty')" />
    <view style="height: 60rpx"></view>
  </view>
</template>

<script>
// 协议 / 规则页：读取后台「单页面」数据，key 为 agreement_user、agreement_privacy、rule_deposit、rule_recharge
export default {
  data() { return { key: '', title: '', content: '', date: '', loading: true } },
  async onLoad(opt) {
    this.key = (opt && opt.key) || ''
    try {
      const res = await this.$wxapi.cmsPage(this.key)
      if (res.code === 0 && res.data && res.data.info) {
        const info = res.data.info
        this.title = info.title || ''
        this.date = (info.dateUpdate || info.dateAdd || '').slice(0, 10)
        // 图片自适应宽度
        this.content = (info.content || '').replace(/<img/g, '<img style="max-width:100%;height:auto;display:block"')
      }
    } catch (e) { /* 空态 */ }
    this.loading = false
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.wrap { margin: 12rpx 28rpx 0; padding: 40rpx 36rpx; display: flex; flex-direction: column; }
.h { font-size: 38rpx; font-weight: 800; }
.date { margin: 10rpx 0 24rpx; font-size: 22rpx; color: $text-3; }
.body { font-size: 26rpx; line-height: 1.85; color: $text; }
.sk { height: 400rpx; }
</style>
