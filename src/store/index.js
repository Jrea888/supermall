import Vue from 'vue'
import Vuex from 'vuex'

import mutations from './mutations'
import actions from './actions'
import getters from './getters';

// 1.安装vue
Vue.use(Vuex);

const CART_STORAGE_KEY = 'cartGoods'

// 从 localStorage 恢复购物车。
// 之前项目里只有「读」没有「写」，刷新页面购物车就清空了，这个 key 其实从没被写入过。
function loadCartList() {
    try {
        const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]')
        return Array.isArray(saved) ? saved : []
    } catch (e) {
        return []
    }
}

// 2.创建Store对象
const state = {
    cartList: loadCartList()
}
const store = new Vuex.Store({
    state,
    mutations,
    actions,
    getters
})

// 任意一次 mutation 之后把购物车写回 localStorage，实现持久化
store.subscribe((mutation, state) => {
    try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cartList))
    } catch (e) {
        // 隐私模式 / 超出配额时忽略，不影响主流程
    }
})

// 3.导出store 挂载到Vue实例上
export default store;
