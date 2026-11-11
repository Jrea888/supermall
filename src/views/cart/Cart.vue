<template>
  <div id="cart">
    <nav-tab class="cart_bar">
      <div slot="center">购物车({{length}})</div>
    </nav-tab>
    <cart-list></cart-list>
    <buttom-bar></buttom-bar>
  </div>
</template>

<script>
import CartList from "./childComps/CartList";
import ButtomBar from "./childComps/CartBottomBar";
import NavTab from "components/common/navbar/NavTab";

import { mapGetters } from "vuex";

export default {
  name: "Cart",
  components: {
    CartList,
    ButtomBar,
    NavTab
  },
  computed: {
    ...mapGetters({
      length: "cartLength",
      list: "cartList"
    })
  }
  // 购物车持久化已在 store/index.js 里统一处理（subscribe 写回 localStorage），
  // 原来这里的 activated 只是读了一下 localStorage 又没用，属于死代码
};
</script>

<style>
.cart_bar {
  color: white;
  background-color: var(--color-tint);
}
#cart {
  height: 100vh;
}
</style>
