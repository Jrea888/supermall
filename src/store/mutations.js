import {
  ADD_COUNTER,
  ADD_TO_CART,
  SUB_COUNTER,
  CHANGE_CHECKED,
  CHECK_ALL
} from './mutations-types'

export default {
  [ADD_COUNTER](state, payload) {
    payload.count++;
  },
  // 购物车里的数量最少为 1，减到 1 就不再往下减（否则会出现 0 甚至负数）
  [SUB_COUNTER](state, payload) {
    if (payload.count > 1) {
      payload.count--;
    }
  },
  [ADD_TO_CART](state, payload) {
    payload.checked = true;
    state.cartList.push(payload);
  },
  // 单项勾选：由 store 修改，避免在子组件里直接改父级传入的 prop 对象
  [CHANGE_CHECKED](state, payload) {
    payload.checked = !payload.checked;
  },
  // 全选 / 全不选
  [CHECK_ALL](state, checked) {
    state.cartList.forEach(item => {
      item.checked = checked;
    });
  }
}
