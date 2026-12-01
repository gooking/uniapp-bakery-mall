<template>
  <view class="page">
    <nav-bar :title="$t('birthday.title')" />
    <view class="intro">
      <text class="intro-t serif">🎂 {{ $t('birthday.intro') }}</text>
      <text class="intro-s">{{ $t('birthday.introSub') }}</text>
    </view>

    <view class="list">
      <cc-empty v-if="!token" :title="$t('birthday.loginTip')" :btn="$t('mine.login')" @action="goLogin" />
      <cc-empty v-else-if="!loading && !birthdays.length" :title="$t('birthday.empty')" :sub="$t('birthday.emptySub')" />
      <view class="item cc-card" :class="{ editing: editId === b.id }" v-for="b in sorted" :key="b.id" @tap="edit(b)">
        <view class="item-ico">{{ relIcon(b.relation) }}</view>
        <view class="item-info">
          <text class="item-name">{{ b.name || $t('birthday.rel.' + b.relation) }}</text>
          <text class="item-date">{{ b.date.slice(-5) }} · {{ $t('birthday.rel.' + b.relation) }}</text>
        </view>
        <view class="item-right">
          <text class="item-days" :class="{ soon: b.days <= 7 }">{{ b.days === 0 ? $t('birthday.today') : $t('birthday.inDays', { n: b.days }) }}</text>
          <text class="item-del" @tap.stop="remove(b)">✕</text>
        </view>
      </view>
    </view>

    <view class="form cc-card" v-if="token && (birthdays.length < 10 || editId)">
      <view class="form-head">
        <text class="form-t">{{ editId ? $t('birthday.edit') : $t('birthday.add') }}</text>
        <text class="form-cancel" v-if="editId" @tap="resetForm">{{ $t('birthday.cancelEdit') }}</text>
      </view>
      <input class="input" v-model="name" :placeholder="$t('birthday.name')" placeholder-class="ph" maxlength="12" />
      <view class="chips"><view class="chip" :class="{ on: relation === r }" v-for="r in rels" :key="r" @tap="setRel(r)">{{ $t('birthday.rel.' + r) }}</view></view>
      <picker mode="date" :value="date" @change="onDate">
        <view class="input picker">{{ date ? date : $t('birthday.pickDate') }}</view>
      </picker>
      <view class="cc-btn" :class="{ disabled: saving }" @tap="save">{{ $t('birthday.save') }}</view>
    </view>
    <view style="height: 60rpx"></view>
  </view>
</template>

<script>
import { daysToBirthday } from '@/services/user.js'
import { listBirthdays, saveBirthday, removeBirthday } from '@/services/birthday.js'

export default {
  data() {
    return {
      birthdays: [], loading: true, saving: false,
      editId: '', name: '', relation: 'self', rels: ['self', 'spouse', 'parent', 'child', 'friend'], date: '',
    }
  },
  computed: {
    sorted() {
      return this.birthdays.map(b => ({ ...b, days: daysToBirthday(b.date) })).sort((a, b) => a.days - b.days)
    },
  },
  onShow() { this.load() },
  methods: {
    async load() {
      this.birthdays = await listBirthdays()
      this.loading = false
    },
    goLogin() { uni.navigateTo({ url: '/pages/login/index' }) },
    relIcon(r) { return { self: '😊', spouse: '💑', parent: '👨‍👩‍👧', child: '🧒', friend: '🎈' }[r] || '🎈' },
    setRel(r) { this.relation = r },
    onDate(e) { this.date = e.detail.value },
    resetForm() { this.editId = ''; this.name = ''; this.relation = 'self'; this.date = '' },
    // 点击已有记录：回填到表单进行修改
    edit(b) {
      this.editId = b.id
      this.name = b.name
      this.relation = b.relation
      this.date = b.date
    },
    async save() {
      if (this.saving) return
      if (!this.date) return uni.showToast({ title: this.$t('birthday.pickDate'), icon: 'none' })
      this.saving = true
      try {
        const res = await saveBirthday({ id: this.editId, name: this.name.trim(), relation: this.relation, date: this.date })
        if (res.code !== 0) {
          uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
        } else {
          this.resetForm()
          uni.showToast({ title: this.$t('birthday.saved'), icon: 'success' })
          await this.load()
        }
      } catch (e) {
        uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
      }
      this.saving = false
    },
    remove(b) {
      uni.showModal({
        content: this.$t('birthday.delConfirm'), confirmColor: '#E8843C',
        success: async r => {
          if (!r.confirm) return
          try {
            const res = await removeBirthday(b.id)
            if (res.code !== 0) return uni.showToast({ title: res.msg || this.$t('common.fail'), icon: 'none' })
            if (this.editId === b.id) this.resetForm()
            this.load()
          } catch (e) {
            uni.showToast({ title: this.$t('common.netError'), icon: 'none' })
          }
        },
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg; }
.intro { margin: 12rpx 28rpx 0; padding: 34rpx 34rpx; border-radius: 32rpx; background: $grad-dark; display: flex; flex-direction: column; }
.intro-t { font-size: 32rpx; font-weight: 800; color: #FFE9D2; }
.intro-s { margin-top: 10rpx; font-size: 23rpx; color: #D9C3AE; line-height: 1.6; }
.list { padding: 22rpx 28rpx 0; }
.item { display: flex; align-items: center; padding: 26rpx 28rpx; margin-bottom: 18rpx; }
.item.editing { border: 3rpx solid $primary; }
.item-ico { width: 84rpx; height: 84rpx; border-radius: 28rpx; background: $primary-light; display: flex; align-items: center; justify-content: center; font-size: 42rpx; }
.item-info { flex: 1; margin-left: 22rpx; display: flex; flex-direction: column; }
.item-name { font-size: 29rpx; font-weight: 700; }
.item-date { margin-top: 4rpx; font-size: 23rpx; color: $text-2; }
.item-right { display: flex; flex-direction: column; align-items: flex-end; }
.item-days { font-size: 25rpx; color: $text-2; &.soon { color: $price; font-weight: 700; } }
.item-del { margin-top: 8rpx; padding: 4rpx 8rpx; font-size: 22rpx; color: $text-3; }
.form { margin: 8rpx 28rpx 0; padding: 30rpx; }
.form-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8rpx; }
.form-t { font-size: 30rpx; font-weight: 800; display: block; }
.form-cancel { font-size: 24rpx; color: $text-2; padding: 4rpx 8rpx; }
.input { height: 84rpx; line-height: 84rpx; border-radius: 20rpx; background: $surface-2; padding: 0 26rpx; font-size: 27rpx; margin: 18rpx 0; width: 100%; box-sizing: border-box; }
.picker { color: $text; }
.ph { color: $text-3; }
.chips { display: flex; flex-wrap: wrap; gap: 14rpx; }
.form .cc-btn { margin-top: 10rpx; }
</style>
