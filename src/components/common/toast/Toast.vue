<template>
    <div class="toast_title" v-show="isShow">
        <span>{{message}}</span>
    </div>
</template>

<script>
export default {
    name:'Toast', 
    data(){
        return {
            message:"",
            isShow:false,
            timer:null
        }
    },
    methods:{
        // duration 给 2000ms 的兜底（原来这行被注释掉了，不传就立刻消失）
        show(message,duration = 2000){
            this.isShow = true;
            this.message = message;

            // 连续调用时先清掉上一个定时器，避免前一个提前把新的 toast 关掉
            if (this.timer) {
                window.clearTimeout(this.timer);
            }
            this.timer = window.setTimeout(() => {
                this.isShow = false;
                this.message = '';
                this.timer = null;
            },duration);
        }
    }
}
</script>

<style scoped>
.toast_title{
    position: fixed;
    top: 50%;
    left: 50%;
    color: white;
    padding: 8px 10px;
    border-radius: 10px;
    transform: translate(-50%,-50%);
    background: rgba(0,0,0,.6);
    z-index: 999;
}
</style>