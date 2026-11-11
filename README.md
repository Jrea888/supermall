# supermall

## 项目中数据接口已经过期

> 本节基于仓库内实际源码逐文件整理（非课程讲义），说明该项目**用了什么框架/技术/工具**、**实现了什么功能**、**还存在哪些问题**。
>
> 说明：结论来自源码阅读，并用 `vue-cli-service build` 做过编译验证（Node 26 下需要加 `NODE_OPTIONS=--openssl-legacy-provider`，见第八节）。**未启动 devServer / 真机联调**。

## 一、项目概览

`supermall` 是一个 **Vue 2 + Vuex + Vue Router 3** 的移动端电商仿写项目（仿"购物街"），基于 **Vue CLI 4（webpack 4）** 构建。它把移动端 H5 的常见轮子都手写或封装了一遍：better-scroll 滚动容器、手写轮播、Toast 插件、防抖、图片懒加载、Tab 吸顶、返回顶部，是一份"组件化 + 状态管理 + 移动端交互"的完整练习。

## 二、技术栈总览

| 分类 | 技术 / 工具 | 版本 | 说明 |
| --- | --- | --- | --- |
| 视图框架 | Vue | `^2.6.11` | 选项式 API（`data` / `computed` / `watch` / 生命周期），无 Composition API |
| 构建 | Vue CLI（`@vue/cli-service`） | `~4.4.0` | webpack 4，产物 `dist/` |
| 转译 | `@vue/cli-plugin-babel` | `~4.4.0` | 预设 `@vue/cli-plugin-babel/preset` |
| 路由 | vue-router | `^3.3.4` | `history` 模式，5 个路由全部 `() => import()` 懒加载 |
| 状态 | Vuex | `^3.5.1` | 单 store + `mutations-types` 常量化，只存购物车 |
| 请求 | axios | `^0.19.2` | 单函数 `request()` 封装 + 实例拦截器 |
| 滚动 | better-scroll | `^1.15.2` | 封装成 `Scroll.vue`，用 `probeType` / `pullUpLoad` |
| 图片懒加载 | vue-lazyload | `^1.3.3` | `v-lazy` + 占位图 `placeholder.png` |
| 移动端点击 | fastclick | `^1.0.6` | `FastClick.attach(document.body)` 消除 300ms 延迟 |
| 移动端适配 | postcss-px-to-viewport | `^1.1.1` | 已在 `postcss.config.js` 里接上（`viewportWidth: 375`，排除第三方样式） |
| 运行环境 | core-js | `^3.23.3` | 配合 babel 做 polyfill |
| UI 样式 | 手写 CSS + CSS 变量 | — | `:root` 定义 `--color-tint` 等主题变量；**未用 Less/Sass** |
| 第三方框架 | MUI（DCloud） | 已精简 | `src/assets/vendor/mui` 只保留 Profile 页用到的 `mui.css` 与两个字体（3 个文件 / 129 KB），示例与源码已移除 |
| 代码规范 | 无 | — | 没有 ESLint / Prettier 配置，也没有 lint 脚本 |

## 三、工程结构与分层

| 目录 | 职责 | 约定 |
| --- | --- | --- |
| `src/views/` | 5 个页面：`home` / `category` / `detail` / `cart` / `profile` | 页面私有子组件放在各自的 `childComps/` 下 |
| `src/components/common/` | 通用组件：`NavTab`（三栏导航）、`Scroll`（better-scroll 封装）、`Swiper` + `SwiperItem`（手写轮播）、`TabBar` + `TabBarItem`、`Toast`（插件） | 与业务无关，可复用 |
| `src/components/content/` | 业务组件：`BackTop`、`CheckButton`、`GoodsList` + `GoodsListItem`、`MainTabBar`、`TabControl` | 依赖业务数据 |
| `src/network/` | 请求层：`request.js`（axios 封装）+ `home` / `detail` / `category` 三个领域文件 | `detail.js` 里还定义了 `Goods` / `Shop` / `GoodsParam` 三个取数模型类 |
| `src/store/` | Vuex：`index` / `mutations` / `mutations-types` / `actions` / `getters` 五文件拆分 | 只管理购物车 |
| `src/common/` | `const.js`（常量）、`utils.js`（debounce / formatDate）、`mixin.js`（三个复用 mixin） | 通过 webpack 别名 `common` 引入 |
| `src/assets/` | `css/`（normalize + base）、`image/`、`vendor/mui/`（仅 mui.css + 字体） | 别名 `assets`，配合 `~assets/...` 在模板里引图 |
| `src/router/` | 单文件路由，5 个路由全部懒加载 | `mode: "history"` |

路径别名在 `vue.config.js` 里用 `configureWebpack.resolve.alias` 配了 5 个：`assets` / `common` / `components` / `network` / `views`（`@` 是 CLI 自带）。

## 四、核心技术实现

### 4.1 请求层：axios 单函数封装

`network/request.js` 导出 `request(config)`，内部每次调用都 `axios.create({ baseURL, timeout: 10000 })`：

* 请求拦截器：目前是空实现（注释里写了三个待办：改 config、显示 loading、带 token）；
* 响应拦截器：直接 `return res.data`，所以业务层拿到的是后端数据体；
* 所以 `getHomeBannerInfo()` 里写 `res.data.banner.list` —— 第一层 `data` 是后端返回的 `{data: {...}}`，不是 axios 的壳。

> 早期版本在这里依次演示过「Promise 包装 / success-failure 回调 / 参数回调」三种写法，相关注释代码已清理，只保留当前这一种；错误分支改成了 `return Promise.reject(error)`，调用方可以正常 `catch` 到。

### 4.2 Vuex 购物车：四文件拆分

```
mutations-types.js  →  ADD_COUNTER / ADD_TO_CART / SUB_COUNTER
mutations.js        →  纯同步：数量 +1、数量 -1、加入购物车（置 checked = true）
actions.js          →  addCart（判重后决定 +1 还是新增，返回 Promise）/ increment / decrement
getters.js          →  cartLength / cartList
```

`addCart` 是这个项目里唯一有"业务判断"的 action：先在 `cartList` 里按 `iid` 找同款，找到就 `ADD_COUNTER`，否则 `count = 1` 后 `ADD_TO_CART`，并把提示文案通过 `resolve` 返回给页面，页面再 `this.$toast.show(res, 2000)`。

### 4.3 better-scroll 封装（Scroll.vue）

对外只暴露四个方法，把 better-scroll 的初始化细节和事件透传收进组件：

| 能力 | 实现 |
| --- | --- |
| 滚动位置监听 | `probeType === 2 或 3` 时 `scroll.on('scroll')` 并 `$emit('scroll', position)` |
| 上拉加载 | `pullUpLoad` 为 true 时监听 `pullingUp` 并 `$emit`；页面处理完需手动调 `finishPullUp()` 才能继续下一次 |
| 回到指定位置 | `scrollTo(x, y, time = 300)` |
| 重新计算高度 | `refresh()`（图片加载完 / 切 tab 后必须调用） |

页面通过 `:probeType="3"` + `@scroll` 驱动"是否显示返回顶部""Tab 是否吸顶"。

### 4.4 手写轮播（Swiper + SwiperItem）

不依赖任何轮播库，核心是 **DOM 首尾克隆 + transform + transitionend 校正**：

1. `mounted` 里延时 3s 后 `handleDom()`：把第一个 slide 克隆到最后、最后一个克隆到最前，实现无缝循环；
2. `startTimer()` 每 3s `currentIndex++` 并 `translate3d` 滚动；
3. 滚到克隆位（`currentIndex >= slideCount + 1` 或 `<= 0`）后，关闭 transition 瞬间跳回真实位置，避免"倒着飞回去"；
4. 触摸三板斧 `touchStart / touchMove / touchEnd`：拖动时暂停定时器、按位移实时 `translate3d`，松手后按 `moveRatio`（默认 0.25）判断是否翻页；
5. 额外暴露 `previous()` / `next()` 给外部按钮用。

### 4.5 Toast 插件（Vue.use 的完整示范）

`components/common/toast/index.js` 是一个标准插件：

```
Vue.extend(Toast) → new 构造器() → $mount(document.createElement('div'))
→ document.body.appendChild(toast.$el) → Vue.prototype.$toast = toast
```

页面里 `this.$toast.show('添加到购物车', 2000)` 即可，Toast 组件内部用一个 `setTimeout` 控制 `isShow`。

### 4.6 全局事件总线 + mixin 复用

* `main.js` 里 `Vue.prototype.$bus = new Vue()`，作为跨层级通信的中转；
* 典型用法：商品图片 `@load` → `$bus.$emit('itemImageLoad')` → 页面里（mixin 注册的）监听器调 `scroll.refresh()`，解决"图片加载后高度变化导致滚不动/滚过头"；
* `common/mixin.js` 抽了三个 mixin：
  * `backTopMinix`：返回顶部按钮的显示判断 + `backClick`；
  * `itemListenerMixin`：`$bus` 监听 + 200ms 防抖后的 `refresh`；
  * `TabCeiling`：`goods.pop/new/sell` 三份分页数据的结构、`tabNavControl` 切 tab、`contentScroll` 算吸顶、`swiperImageLoad` 测 `offsetTop`。

### 4.7 移动端体验三件套

| 能力 | 实现 | 现状 |
| --- | --- | --- |
| 点击延迟 | `FastClick.attach(document.body)` | 生效（但现代浏览器已默认没有 300ms 延迟，属于历史包袱） |
| 图片懒加载 | `Vue.use(VueLazyLoad, { loading: placeholder })` + `v-lazy` | 生效 |
| vw 适配 | `postcss-px-to-viewport` | 已生效：`postcss.config.js` 里按 375 设计稿换算，`assets/vendor` 与 `node_modules` 排除在外 |

## 五、功能清单

| 页面 / 模块 | 路由 | 已实现功能 |
| --- | --- | --- |
| 首页 | `/home` | 顶部导航「购物街」；手写轮播（自动播放 + 手动拖拽 + 圆点指示器）；四个推荐入口；「本周流行」；Tab 切换（流行 / 新款 / 精选）；商品两列瀑布列表；上拉加载更多；Tab 吸顶；返回顶部；`keep-alive` 保留滚动位置（`saveY`） |
| 分类 | `/category` | 左右分栏；左侧分类菜单（独立 better-scroll）；点左侧切换右侧商品；右侧商品列表 + Tab 吸顶 + 返回顶部 |
| 商品详情 | `/detail/:iid` | 顶部导航「商品 / 参数 / 评论 / 推荐」，点击滚动到对应区块并随滚动高亮；商品轮播；基础信息、店铺信息、图文详情、参数表、评论、热门推荐；底部栏「加入购物车」+ Toast 提示；返回顶部 |
| 购物车 | `/cart` | 商品列表；单选 / 全选；数量加减；合计金额（只统计勾选项）；「去计算(n)」显示已选数量 |
| 我的 | `/profile` | 静态页面：头像、登录入口、余额/优惠/积分三栏、MUI 样式的一列设置项（**无交互**） |
| 通用 | — | Toast 插件、返回顶部、图片懒加载、防抖、全局事件总线、底部 TabBar（`$router.replace` 切换） |

## 六、工具链与工程配置

| 工具 / 配置 | 作用 |
| --- | --- |
| `npm run serve` / `npm run build` | 只有这两个脚本，没有 lint / test |
| `vue.config.js` | 仅配置 5 个路径别名，无 proxy、无 publicPath、无打包优化 |
| `babel.config.js` | 只有 `@vue/cli-plugin-babel/preset`，无额外插件 |
| `.browserslistrc` | `> 1%` / `last 2 versions` / `not dead` |
| `.editorconfig` | utf-8 / 4 空格 / LF / 去行尾空格 |
| `.gitignore` | 忽略 `node_modules`、`/dist`、各类日志与编辑器目录 |
| ESLint / Prettier | **完全没有**：无配置文件、无依赖、无脚本 |
| 测试 | 无任何测试文件 |
| Git 历史 | 中文简短提交（`优化`、`修改两个文件`），未用 conventional commits |

## 七、问题修复记录

> 按优先级处理：先修 4 个高危（vw 适配、vendor 体积、购物车持久化、事件总线生命周期），再修中等项，最后清理低优先级。每轮都用构建验证。

```bash
NODE_OPTIONS=--openssl-legacy-provider npx vue-cli-service build
# → DONE  Build complete.  退出码 0
```

**两个可量化的验收点**

* **vw 换算生效**：产物里各 chunk 的 CSS 出现了 `vw`（如 `chunk-f95cd3b8` 有 112 处），而 Profile 页 chunk 内 MUI 的样式仍是 **564 处 `px`** —— 说明"自家样式换算、第三方样式排除"都符合预期；
* **vendor 瘦身**：`src/assets/vendor/mui` 从 **295 个文件 / 5.0 MB** 降到 **3 个文件 / 129 KB**。

| 级别 | 原问题 | 处理方式 | 涉及文件 |
| --- | --- | --- | --- |
| 高 | vw 适配没生效 | 新增 `postcss.config.js`：`viewportWidth: 375`、`minPixelValue: 1`（1px 边框不换算）、`exclude` 掉 `node_modules` 与 `assets/vendor`；产物已验证出现 `vw` | `postcss.config.js`（新增） |
| 高 | 整个 MUI 进了 `src` | 只保留 `dist/css/mui.css` 与它的 `url()` 引用的 `dist/fonts/{mui,iconfont}.ttf`，保持 `../fonts/` 相对路径不变，因此 `Profile.vue` 的 `@import` 一行都不用改 | `src/assets/vendor/mui/` |
| 高 | 购物车不持久化 | store 初始化时从 `cartGoods` 读回，`store.subscribe` 里写回（容错处理了隐私模式/超配额）；`Cart.vue` 里只读不写的死代码删除 | `store/index.js`、`views/cart/Cart.vue` |
| 高 | 事件总线只解绑不重绑 | mixin 抽出 `registerItemImageListener` / `unregisterItemImageListener`，`activated` 补注册、`deactivated` 解绑。**顺带修掉一个更隐蔽的 bug**：原来 `debounce(this.$refs.scroll.refresh, 200)` 把组件方法直接当函数传出去，调用时 `this` 指向页面实例、`this.scroll` 取不到，`refresh` 一直是空操作；改成箭头函数从 `$refs` 取 | `common/mixin.js`、`Home.vue`、`Detail.vue` |
| 中 | 轮播三处硬伤 | 删掉重复的 `indicator` 插槽；`document.querySelector('.swiper')` → `this.$refs.swiper`；修正 `-webkit-transform` 的括号。另加 `beforeDestroy` 清定时器、`startTimer` 先 `stopTimer` 防止 interval 叠加 | `components/common/swiper/Swiper.vue` |
| 中 | 路由判断写反 | 去掉三个 `indexOf` 分支，统一发 `itemImageLoad` 事件 | `components/content/goods/GoodsListItem.vue` |
| 中 | `v-for` 缺 `:key` | 9 处全部补齐 | `GoodsList`、`TabControl`、`DetailNav`、`HomeSwiper`、`DetailSwipper`、`HomeRecommendView`、`DetailGoodsInfo`、`DetailCommentInfo`、`DetailParamInfo` |
| 中 | 直接修改 prop 对象 | 新增 `CHANGE_CHECKED` mutation 与 `toggleChecked` action，子组件改为 dispatch，数据流回到单向 | `store/mutations-types.js`、`store/mutations.js`、`store/actions.js`、`CartListItem.vue` |
| 中 | mixin 直接改子组件 data | `TabControl` 改成受控组件（`currentIndex` prop + `tabClick` 事件），`TabCeiling` 持 `tabControlIndex` 作为唯一数据源，两个 TabControl 靠 props 同步 | `TabControl.vue`、`common/mixin.js`、`Home.vue`、`Category.vue` |
| 中 | 数量可以减到负数 | `SUB_COUNTER` 加下界（`count > 1` 才减）；「-」按钮的 disabled 由 `count <= 1` 推导，删掉和真实数量不同步的 `isShowDisabled` | `store/mutations.js`、`CartListItem.vue` |
| 中 | 详情页取数据没兜底 | 改成 `detailImage` / `imageList` 两个 computed 统一兜底，字段缺失时整块不渲染而不是抛 `Cannot read property '0' of undefined` | `DetailGoodsInfo.vue` |
| 中 | 死组件 | 删除 `components/content/goodtwo/`；**另外又发现** `views/home/childComps/GoodsListItem.vue` 也是没有任何引用的重复文件，一并删除 | `goodtwo/`、`home/childComps/GoodsListItem.vue` |
| 低 | Toast 默认时长 | `duration = 2000`；并记录 timer，连续调用时先清上一个，避免前一个提前关掉新 toast | `Toast.vue` |
| 低 | `iid` 野属性 | 删掉 `created` 里那次无意义赋值；顺带把 `NavBar` / `<nav-bar>` 统一成 `NavTab` / `<nav-tab>` | `DetailNav.vue` |
| 低 | 注释代码残留 | `request.js` 里三种旧封装整段删除；并把 `catch` 改成 `return Promise.reject(error)`（原来只 `console.error`，错误被吞、调用方拿不到 reject） | `network/request.js` |
| 低 | 未使用的导入 | 删掉 `getHomeBannerInfo` | `Category.vue` |
| 低 | `console.*` 残留 | 11 处清到 2 处，只保留 `request.js` 两个拦截器里的 `console.error`（错误上报用途） | 多处 |
| 低 | 模板里写 `this.` | `!this.isTabFixed` → `!isTabFixed` | `Home.vue`、`Category.vue` |
| 低 | 冗余 `refresh` | 删掉 `Home.mounted` 里那次调用（`Scroll` 组件自身 mounted 已刷过） | `Home.vue` |

## 八、未处理项与原因

| 项 | 现状 | 原因 |
| --- | --- | --- |
| 接口不可用 | 未改 | `http://123.207.32.32:7888` 是课程服务器、接口已过期，客户端修不了；要跑通得自己起 mock 或换可用数据源 |
| axios 0.19 升级 | 未升级 | axios 1.x 对错误对象、取消方式、默认 `withCredentials` 都有变化，必须连真实接口回归；当前接口不可用，改了也无法验证 |
| Tab 切换用 `$router.replace` | **保留** | tabbar 用 `replace` 是常见做法（避免切 tab 污染历史栈），当初把它列成问题偏严；若确实想要"返回上一个 tab"，把 `replace` 换成 `push` 即可 |
| `history` 模式部署 | 未改 | 需要服务端 rewrite 到 `index.html`，属部署配置而非代码问题 |
| ESLint / Prettier | 未加 | 要新增依赖，且会一次性暴露大量历史风格问题（项目里 2 空格与 4 空格混用），建议单独一轮处理 |
| 测试 | 未加 | 0 个测试文件；本轮改动点集中在 store 与 Swiper，建议优先给这两块补用例 |
| Profile 头像 `me.jpg` | 未压缩 | 构建告警显示 `img/me.2dd94b15.jpg` 有 **2.33 MiB**，是打包后最大的单文件，建议压到 100 KB 内 |
| 构建的 3 条警告 | 未处理 | 2 条 `mini-css-extract-plugin` 的 "Conflicting order" + 1 条资源体积告警；**用 `git stash` 对比 HEAD 验证过：基线同样有这 3 条**，不是本次改动引入 |
| 轮播 3 秒延迟初始化 | 保留 | `Swiper.mounted` 里 `setTimeout(3000)` 等父组件异步数据渲染完，属于"能用但糙"的写法；换成 `updated` / `MutationObserver` 更稳，但会影响所有使用方，本轮不动 |
