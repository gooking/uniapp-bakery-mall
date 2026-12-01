<template>
  <view class="page">
    <nav-bar :title="$t('profile.title')" />
    <view class="card cc-card">
      <view class="row avatar-row" @tap="chooseAvatar">
        <text class="k">{{ $t('profile.avatar') }}</text>
        <view class="avatar-r"><image class="avatar" :src="avatarUrl || '/static/brand/logo.png'" mode="aspectFill" /><text class="arrow">›</text></view>
      </view>
      <view class="row">
        <text class="k">{{ $t('profile.nick') }}</text>
        <input class="input" v-model="nick" maxlength="16" :placeholder="$t('profile.nickPh')" placeholder-class="ph" />
      </view>
      <view class="row">
        <text class="k">{{ $t('profile.mobile') }}</text>
        <text class="v">{{ mobile || $t('profile.notBound') }}</text>
      </view>
      <view class="row" @tap="goBirthday">
        <text class="k">{{ $t('mine.birthday') }}</text>
        <text class="v">{{ birthdayCount }} ›</text>
      </view>
      <view class="row" @tap="goLang">
        <text class="k">{{ $t('mine.lang') }}</text>
        <text class="v">{{ langLabel }} ›</text>
      </view>
    </view>
    <text class="tip" @tap="cancelAccount">{{ $t('profile.cancelAccount') }}</text>
    <view class="bar"><view class="cc-btn" :class="{ disabled: saving }" @tap="save">{{ $t('birthday.save') }}</view></view>
  </view>
</template>

<script>
import { LANGS } from '@/utils/i18n.js'
import { uploadImage } from '@/utils/upload.js'
import { refreshUserInfo } from '@/services/user.js'
import { listBirthdays } from '@/services/birthday.js'

export default {
  data() { return { nick: '', avatarUrl: '', saving: false, birthdayCount: 0 } },
  computed: { langLabel() { return (LANGS.find(l => l.key === this.lang) || LANGS[0]).label } },
  async onShow() {
    this.fill(this.apiUserInfoMap)
    // 进入时从服务器拉取最新资料，保证头像、昵称回显
    listBirthdays().then(l => { this.birthdayCount = l.length })
    const info = await refreshUserInfo()
    if (info) this.fill(info)
  },
  methods: {
    fill(info) {
      this.nick = this.nickName || (info && info.base && info.base.nick) || ''
      this.avatarUrl = (info && info.base && info.base.avatarUrl) || ''
    },
    chooseAvatar() {
      uni.chooseImage({
        count: 1, sizeType: ['compressed'],
        success: async res => {
          const path = res.tempFilePaths[0]
          if (!this.token) { this.avatarUrl = path; return }
          uni.showLoading({ title: '', mask: true })
          let url = ''
          try {
            // 上传成功后才替换，避免把本地临时路径保存成头像
            url = await uploadImage(this.token, path)
          } catch (e) {
            console.error('avatar upload failed', e)
          }
          uni.hideLoading()
          if (url) this.avatarUrl = url
          else uni.showToast({ title: this.$t('common.fail'), icon: 'none' })
        },
      })
    },
    async save() {
      if (this.saving) return
      this.saving = true
      this.vuex('nickName', this.nick.trim())
      if (this.token) {
        try {
          const data = { token: this.token, nick: this.nick.trim() }
          if (/^https?:\/\//.test(this.avatarUrl)) data.avatarUrl = this.avatarUrl
          await this.$wxapi.modifyUserInfo(data)
          await refreshUserInfo()
        } catch (e) { /* 本地已保存 */ }
      }
      this.saving = false
      uni.showToast({ title: this.$t('birthday.saved'), icon: 'success' })
      setTimeout(() => uni.navigateBack(), 800)
    },
    goBirthday() { uni.navigateTo({ url: '/pages/member/birthday' }) },
    goLang() { uni.navigateTo({ url: '/pages/settings/lang' }) },
    cancelAccount() {
      // 注销走人工客服（PRD 4.1.3）
      uni.showModal({ content: this.$t('profile.cancelTip'), confirmText: this.$t('pay.contact'), confirmColor: '#E8843C', success: r => { if (r.confirm) this.$callService() } })
    },
  },
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; padding-bottom: 180rpx; }
.card { margin: 16rpx 28rpx 0; padding: 8rpx 32rpx; }
.row { display: flex; justify-content: space-between; align-items: center; padding: 30rpx 0; border-bottom: 2rpx solid $border; &:last-child { border-bottom: none; } }
.k { font-size: 28rpx; color: $text-2; }
.v { font-size: 27rpx; }
.avatar-r { display: flex; align-items: center; }
.avatar { width: 96rpx; height: 96rpx; border-radius: 50%; background: $surface-2; }
.arrow { margin-left: 10rpx; color: $text-3; font-size: 34rpx; }
.input { flex: 1; text-align: right; font-size: 27rpx; margin-left: 24rpx; }
.ph { color: $text-3; }
.tip { display: block; margin: 36rpx 0; text-align: center; font-size: 24rpx; color: $text-3; text-decoration: underline; }
.bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -8rpx 28rpx rgba(61, 43, 31, 0.07); }
</style>
