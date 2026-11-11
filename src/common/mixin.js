import BackTop from 'components/content/backTop/BackTop';
import {
  BACKTOP_DISTANCE,
  NEW,
  POP,
  SELL
} from "common/const";
import {
  debounce
} from 'common/utils'

/**
 * 返回顶部
 */
export const backTopMinix = {
  components: {
    BackTop
  },
  data() {
    return {
      isShowBackTop: false
    }
  },
  methods: {
    // 返回顶部
    backClick() {
      this.$refs.scroll.scrollTo(0, 0, 300);
    },
    // 监听 是否显示
    listenShowTop(position) {
      this.isShowBackTop = (-position.y) > BACKTOP_DISTANCE;
    }
  }
}

/**
 * 图片加载完成后刷新 scroll 高度
 *
 * 两个坑在这里一起修掉了：
 * 1. 原来 `debounce(this.$refs.scroll.refresh, 200)` 直接把组件方法当函数传出去，
 *    调用时 this 指向的是页面实例而不是 Scroll 组件，`this.scroll` 取不到 → refresh 静默失效；
 *    改成箭头函数包一层，明确从 $refs 上取。
 * 2. keep-alive 组件 mounted 只执行一次，原来在这里 $on、在页面 deactivated 里 $off，
 *    切走再回来监听就永远丢了。现在把注册/注销抽成方法，并在 activated 里重新注册。
 */
export const itemListenerMixin = {
  data() {
    return {
      itemImageListener: null,
      newRefresh: null
    }
  },
  mounted() {
    this.newRefresh = debounce(() => {
      const scroll = this.$refs.scroll;
      scroll && scroll.refresh();
    }, 200);
    this.itemImageListener = () => {
      this.newRefresh();
    };
    this.registerItemImageListener();
  },
  activated() {
    // 被 keep-alive 重新激活时补注册
    this.registerItemImageListener();
  },
  deactivated() {
    this.unregisterItemImageListener();
  },
  methods: {
    registerItemImageListener() {
      if (!this.itemImageListener) return;
      // 先 off 再 on，保证重复调用不会叠加监听
      this.$bus.$off('itemImageLoad', this.itemImageListener);
      this.$bus.$on('itemImageLoad', this.itemImageListener);
    },
    unregisterItemImageListener() {
      if (!this.itemImageListener) return;
      this.$bus.$off('itemImageLoad', this.itemImageListener);
    }
  }
}

// Tab导航吸顶
export const TabCeiling = {
  data() {
    return {
      // 定义数据存储格式
      goods: {
        pop: {
          page: 0,
          list: []
        },
        new: {
          page: 0,
          list: []
        },
        sell: {
          page: 0,
          list: []
        }
      },
      indexCurrent: POP,
      // 当前选中的 tab 索引，作为唯一数据源，通过 props 下发给两个 TabControl
      tabControlIndex: 0,
      tabOffsetTop: 0,
      isTabFixed: false,
    }
  },
  methods: {
    // 自定义事件 Tab数据切换
    tabNavControl(index) {
      // 原来是直接改子组件 data（this.$refs.tabControl1.tabControlIndex = index），
      // 属于绕过 props 的隐式同步，现在改成父级持有状态、子组件只认 props
      this.tabControlIndex = index;
      switch (index) {
        case 0:
          this.indexCurrent = POP;
          break;
        case 1:
          this.indexCurrent = NEW;
          break;
        case 2:
          this.indexCurrent = SELL;
          break;
      }
    },
    // 返回距离图表 是否 显示
    contentScroll(position) {
      // 1.判断backTop是否显示
      this.listenShowTop(position);
      // 2.决定tabControl是否吸顶
      this.isTabFixed = (-position.y) >= this.tabOffsetTop;
    },
    // 获取轮播图第一个图片的高度
    swiperImageLoad() {
      // 获取 tabControl 的 offsetTop(向上滚动隐藏的距离)，所有的组件都有一个属性 $el:用于获取组件的元素
      this.tabOffsetTop = this.$refs.tabControl2.$el.offsetTop - 50;
    },
  }
}
