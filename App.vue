<script>
	import CONFIG from '@/config.js'
	import AUTH from '@/common/auth.js'
	export default {
		onLaunch() {
			this.vuex('versionNum', uni.getAppBaseInfo().appVersion)
			this.checkForUpdate()
			this.initLang()
			this.queryConfigBatch()
			// #ifdef H5
			try {
				const tg = window.Telegram && window.Telegram.WebApp
				if (tg && tg.initData) { tg.ready(); tg.expand() }
			} catch (e) {}
			// #endif
		},
		onShow(e) {
			if (e && e.query && e.query.inviter_id) {
				this.vuex('referrer', e.query.inviter_id)
			}
			// 游客可浏览；仅在已有 token 时刷新用户信息（登录在加购/下单时触发）
			if (this.token) {
				AUTH.checkHasLogined().then(ok => {
					if (ok) this.getUserApiInfo()
				})
			}
		},
		onHide() {},
		onPageNotFound(e) {
			console.error(e)
			uni.switchTab({ url: '/pages/index/index' })
		},
		methods: {
			// 默认语言（PRD 6.1）：用户手动选择 > TG language_code > 浏览器语言；小程序默认简体
			initLang() {
				const saved = (uni.getStorageSync('lifeData') || {}).lang
				if (saved) return
				let lang = 'zh-CN'
				// #ifdef H5
				try {
					const tg = window.Telegram && window.Telegram.WebApp
					const raw = (tg && tg.initData && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code) || navigator.language || 'zh-CN'
					const l = String(raw).toLowerCase()
					if (l.indexOf('zh') === 0) lang = /tw|hk|mo|hant/.test(l) ? 'zh-TW' : 'zh-CN'
					else lang = 'en'
				} catch (e) {}
				// #endif
				if (lang !== this.lang) this.vuex('lang', lang)
			},
			async queryConfigBatch() {
				try {
					const res = await this.$wxapi.queryConfigBatch(CONFIG.sysconfigkeys)
					if (res.code == 0) {
						const sysconfigMap = {}
						res.data.forEach(config => { sysconfigMap[config.key] = config.value })
						this.vuex('sysconfigMap', sysconfigMap)
						uni.$emit('sysconfigOK', sysconfigMap)
					}
				} catch (e) {}
			},
			checkForUpdate() {
				// #ifdef MP
				const updateManager = uni.getUpdateManager()
				updateManager.onCheckForUpdate(function(res) {})
				updateManager.onUpdateReady(function(res) {
					uni.showModal({
						title: '更新提示',
						content: '新版本已就绪，是否立即重启？',
						success(res) {
							if (res.confirm) updateManager.applyUpdate()
						}
					})
				})
				updateManager.onUpdateFailed(function(res) {})
				// #endif
			},
			async getUserApiInfo() {
				const _this = this.$vm ? this.$vm : this
				try {
					const res = await _this.$wxapi.userDetail(_this.token)
					if (res.code == 0) {
						_this.vuex('apiUserInfoMap', res.data)
						return res.data
					}
				} catch (e) {}
				return null
			},
		}
	}
</script>

<style lang="scss">
	@import './uni.scss';

	page {
		background-color: $bg;
		color: $text;
		font-size: 28rpx;
		line-height: 1.5;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
			'Microsoft YaHei', sans-serif;
	}

	::-webkit-scrollbar { display: none; }

	/* 通用：价格（¥ 小号 + 整数大号） */
	.price { color: $price; font-weight: 700; font-variant-numeric: tabular-nums; }
	.serif { font-family: $serif; }

	/* 通用按钮 */
	.cc-btn {
		display: flex; align-items: center; justify-content: center;
		height: 88rpx; padding: 0 48rpx; border-radius: 999rpx;
		background: $grad-primary; color: #fff; font-size: 30rpx; font-weight: 600; letter-spacing: 2rpx;
		box-shadow: 0 10rpx 28rpx rgba(232, 132, 60, 0.35);
		&:active { opacity: 0.88; transform: scale(0.98); }
		&.ghost { background: $primary-light; color: $primary-dark; box-shadow: none; }
		&.dark { background: $grad-dark; box-shadow: 0 10rpx 28rpx rgba(61, 43, 31, 0.3); }
		&.disabled { background: #E7DACB; color: #fff; box-shadow: none; }
		&.sm { height: 64rpx; padding: 0 32rpx; font-size: 26rpx; }
	}
	.cc-card { background: $surface; border-radius: $radius-card; box-shadow: $shadow; }

	/* 选项芯片 */
	.chip {
		display: inline-flex; align-items: center; padding: 14rpx 28rpx; border-radius: 999rpx;
		background: $surface-2; color: $text-2; font-size: 26rpx; border: 2rpx solid transparent;
		transition: all 0.18s;
		&.on { background: $primary-light; color: $primary-dark; border-color: $primary; font-weight: 600; }
		&.off { opacity: 0.4; text-decoration: line-through; }
	}

	.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
	.fade-enter-from, .fade-leave-to { opacity: 0; }

	/* 骨架屏 */
	.skeleton {
		background: linear-gradient(90deg, #F6E9DA 25%, #FBF1E6 50%, #F6E9DA 75%);
		background-size: 200% 100%; animation: sk 1.4s infinite; border-radius: 20rpx;
	}
	@keyframes sk { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
</style>
