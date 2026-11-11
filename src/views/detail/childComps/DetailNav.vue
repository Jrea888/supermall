<template>
  <div class="title">
    <nav-tab>
      <div slot="left" @click="imageReturn">
        <img src="~assets/image/common/back.svg" alt />
      </div>
      <div slot="center" class="title_list">
        <div
          class="title_content"
          v-for="(item,index) in titles"
          :key="item"
          :class="{active: index === navCurrentIndex}"
          @click="changeActive(index)"
        >{{item}}</div>
      </div>
    </nav-tab>
  </div>
</template>

<script>
import NavTab from "components/common/navbar/NavTab";
export default {
  name: "DetailNav",
  data() {
    return {
      titles: ["商品", "参数", "评论", "推荐"],
      navCurrentIndex: 0
    };
  },
  components: {
    NavTab
  },
  methods: {
    changeActive(index) {
      this.navCurrentIndex = index;
      this.$emit("itemClick", index);
    },
    imageReturn() {
      this.$router.go(-1);
    }
  }
};
</script>

<style scoped>
.title {
  box-shadow: 0px 5px 10px rgba(150, 150, 150, 0.08);
}
.title img {
  margin-top: 12px;
  width: 40px;
  height: 25px;
}
.title {
  box-shadow: 0px 5px 10px rgba(150, 150, 150, 0.08);
}
.title_list {
  display: flex;
}
.title_content {
  flex: 1;
}
.active {
  color: red;
}
</style>