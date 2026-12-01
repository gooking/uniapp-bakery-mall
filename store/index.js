import { createStore } from 'vuex'

let lifeData = {};

try{
	// 尝试获取本地是否存在lifeData变量，第一次启动APP时是不存在的
	lifeData = uni.getStorageSync('lifeData') || {};
}catch(e){
	
}

// 需要永久存储，且下次APP启动需要取出的，在state中的变量名
let saveStateKeys = ['sysconfigMap', 'referrer', 'token', 'uid', 'mobile', 'lang', 'cart', 'localOrders', 'localWallet', 'localCoupons', 'birthdays', 'addressInfo', 'searchHistory', 'selectedShop', 'nickName'];

// 保存变量到本地存储中
const saveLifeData = function(key, value){
	if(saveStateKeys.indexOf(key) != -1) {
		let tmp = uni.getStorageSync('lifeData');
		tmp = tmp ? tmp : {};
		tmp[key] = value;
		uni.setStorageSync('lifeData', tmp);
	}
}

const store = createStore({
	state: {
		sysconfigMap: lifeData.sysconfigMap ? lifeData.sysconfigMap : { mallName: '' },
		referrer: lifeData.referrer ? lifeData.referrer : '',
		token: lifeData.token ? lifeData.token : '',
		uid: lifeData.uid ? lifeData.uid : '',
		mobile: lifeData.mobile ? lifeData.mobile : '',
		nickName: lifeData.nickName ? lifeData.nickName : '',
		// 语言：zh-CN / zh-TW / en
		lang: lifeData.lang ? lifeData.lang : 'zh-CN',
		// 购物车（标品/配件）：[{key, goodsId, name, pic, price, number, sku, skuName}]
		cart: lifeData.cart ? lifeData.cart : [],
		// 演示模式本地订单 / 钱包 / 券
		localOrders: lifeData.localOrders ? lifeData.localOrders : [],
		localWallet: lifeData.localWallet ? lifeData.localWallet : { balance: 0, score: 0 },
		localCoupons: lifeData.localCoupons ? lifeData.localCoupons : null,
		// 生日档案 [{name, relation, date}]
		birthdays: lifeData.birthdays ? lifeData.birthdays : [],
		addressInfo: lifeData.addressInfo ? lifeData.addressInfo : { linkMan: '', mobile: '', address: '' },
		searchHistory: lifeData.searchHistory ? lifeData.searchHistory : [],
		selectedShop: lifeData.selectedShop ? lifeData.selectedShop : 0,
		versionNum: undefined,
		apiUserInfoMap: undefined,
	},
	mutations: {
		$uStore(state, payload) {
			let nameArr = payload.name.split('.');
			let saveKey = '';
			let len = nameArr.length;
			if(len >= 2) {
				let obj = state[nameArr[0]];
				for(let i = 1; i < len - 1; i ++) {
					obj = obj[nameArr[i]];
				}
				obj[nameArr[len - 1]] = payload.value;
				saveKey = nameArr[0];
			} else {
				state[payload.name] = payload.value;
				saveKey = payload.name;
			}
			saveLifeData(saveKey, state[saveKey])
		}
	}
})

export default store
