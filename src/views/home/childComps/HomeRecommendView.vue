<template>
    <div class="recommend">
        <div class="recommend-item" v-for="(item, index) in recommends" :key="index">
            <a :href="item.link">
                <img :src="item.image" alt="">
                <div>{{item.title}}</div>
            </a>
        </div>
    </div>
</template>

<script>

export default {
    name:"HomeRecommendView",
    props:{
        recommends:{
            type:Array,
            default:[]
        }
    }
}
</script>

<style scoped>
.recommend {
    width: 100%;
    display: flex;
    text-align: center;
    padding: 10px 0 15px;
    border-bottom: 8px solid #eee;
}
.recommend-item {
    flex: 1;
}
.recommend-item div { 
    font-size: 14px;
}
.recommend img {
    width: 70px;
    height: 70px;
    margin-bottom: 5px;
}
</style>