<template>
  <div v-if="imageList.length" class="goods-info">
    <div class="info-desc clear-fix">
      <div class="start">
      </div>
      <div class="desc">{{detailInfo.desc}}</div>
      <div class="end"></div>
    </div>
    <div class="info-key">{{detailImage.key}}</div>
    <div class="info-list">
      <img v-for="(item, index) in imageList"
          :key="index"
          :src="item" 
          @load="imageLoad">
    </div>
  </div>
</template>

<script>
	export default {
		name: "DetailGoodsInfo",
    props: {
      detailInfo: {
        type: Object
      }
    },
    data(){
      return {
        counter:0,
        imageLength:0
      }
    },
    computed:{
      // 原来直接取 detailInfo.detailImage[0].key / .list，
      // 只要接口少返回一个字段就会在渲染期抛错；这里统一兜底
      detailImage(){
        const list = this.detailInfo && this.detailInfo.detailImage;
        return (Array.isArray(list) && list[0]) || null;
      },
      imageList(){
        return (this.detailImage && this.detailImage.list) || [];
      }
    },
    methods:{
      imageLoad(){
        // 计数目的是为了 使图片加载完
        if(++this.counter === this.imageLength){
          this.$emit("imageLoad");
        }
      }
    },
    watch:{
      imageList(){
        this.counter = 0;
        this.imageLength = this.imageList.length;
      }
    }
	}
</script>

<style scoped>
  .goods-info {
    padding: 20px 0;
    border-bottom: 5px solid #f2f5f8;
  }

  .info-desc {
    padding: 0 15px;
  }

  .info-desc .start, .info-desc .end {
    width: 90px;
    height: 1px;
    background-color: #a3a3a5;
    position: relative;
  }

  .info-desc .start {
    float: left;
  }

  .info-desc .end {
    float: right;
  }

  .info-desc .start::before, .info-desc .end::after {
    content: '';
    position: absolute;
    width: 5px;
    height: 5px;
    background-color: #333;
    bottom: 0;
  }

  .info-desc .end::after {
    right: 0;
  }

  .info-desc .desc {
    padding: 15px 0;
    font-size: 14px;
  }

  .info-key {
    margin: 10px 0 10px 15px;
    color: #333;
    font-size: 15px;
  }

  .info-list img {
    width: 100%;
  }
</style>
