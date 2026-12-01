import { t, pick, money, fmtDate, fmtSlot } from '@/utils/i18n.js'

// 全局混入：i18n / 金额 / 日期工具（读取 store.lang，切换语言后模板自动刷新）
export default {
	methods: {
		$t(key, params) {
			// 访问 this.lang 以建立响应式依赖
			void this.$store.state.lang
			return t(key, params)
		},
		$pick(obj) {
			void this.$store.state.lang
			return pick(obj)
		},
		$gname(g) {
			void this.$store.state.lang
			return g ? pick(g.nameI18n) || g.name || '' : ''
		},
		$gdesc(g) {
			void this.$store.state.lang
			return g ? pick(g.descI18n) || '' : ''
		},
		// 后台系统参数：mallName / slogan / servicePhone / serviceLink
		$sys(key) {
			const m = this.$store.state.sysconfigMap || {}
			return m[key] || ''
		},
		$mallName() { return this.$sys('mallName') },
		$mallSlogan() { return this.$sys('slogan') },
		// 拨打客服电话（读取 servicePhone）
		$callService(phone) {
			const p = phone || this.$sys('servicePhone')
			if (!p) return uni.showToast({ title: this.$t('common.noService'), icon: 'none' })
			uni.makePhoneCall({ phoneNumber: p, fail() {} })
		},
		$money(v) {
			return money(v)
		},
		$fmtDate(d) {
			void this.$store.state.lang
			return fmtDate(d)
		},
		$fmtSlot(s) {
			void this.$store.state.lang
			return fmtSlot(s)
		},
	},
}
