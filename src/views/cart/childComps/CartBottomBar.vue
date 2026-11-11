<template>
    <div class="bottom_bar">
        <div class="checkcontent" @click="AllClick">
            <CheckButton class="checkAll" :is-checked="isSelected"></CheckButton>
            <div>全选</div> 
        </div>
        <div class="counter">
            合计：{{totalPrice}}
        </div>  
        <div class="NumberCart">
            去计算({{AllCheckedGoods}})
        </div>
    </div>
</template>

<script>
import CheckButton from 'components/content/checkbutton/CheckButton'
import {mapGetters} from 'vuex';
export default {
    name:'CartBottomBar',
    components:{
        CheckButton
    },
    computed:{
        ...mapGetters(['cartList']),
        totalPrice(){
            return this.cartList.filter(item => {
                return item.checked;
            }).reduce((preValue,item) => {
                return preValue + item.price * item.count;
            },0).toFixed(2);
        },
        AllCheckedGoods(){
            return this.cartList.filter(item => {
                return item.checked
            }).length
        },
        // 全部选中才显示勾上（有一个没选就是 false）
        isSelected(){
            if(this.cartList.length === 0) return false;
            for(let item of this.cartList){
                if(!item.checked){
                    return false;
                }
            }
            return true;
        }
    },
    methods:{
        AllClick(){
            // 交给 store 统一改，避免在组件里遍历修改每一项的 checked
            this.$store.dispatch('checkAll', !this.isSelected);
        }
    }
}
</script>

<style scoped>
.bottom_bar{
    display: flex;
    position: relative;
    height: 45px; 
    line-height: 45px;
    background:#eee;
}
.checkcontent{
    display: flex;
    align-items: center;
    width: 100px;
}
.checkAll{
    width: 20px;
    height: 20px;
    line-height: 20px;
    margin-left: 20px;
    margin-right: 5px;
}
.counter{
    flex: 1;
    margin-left: 10px;
}
.NumberCart {
    width: 100px;
    background: red;
    color: white;
    text-align: center;
}
</style>
