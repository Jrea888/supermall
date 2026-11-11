// 移动端 vw 适配：把 CSS 里写死的 px 按设计稿宽度换算成 vw
// 之前只装了 postcss-px-to-viewport 却没有这个配置文件，插件根本没跑起来，
// 所有尺寸都是死 px，换屏幕宽度不会等比缩放。
// 设计稿按 375px 宽（iPhone 6/7/8）书写，所以 viewportWidth 取 375。
module.exports = {
    plugins: {
        'postcss-px-to-viewport': {
            unitToConvert: 'px',
            viewportWidth: 375,
            unitPrecision: 5,
            propList: ['*'],
            viewportUnit: 'vw',
            fontViewportUnit: 'vw',
            // 1px 及以下不换算，避免细边框在某些宽度下消失
            minPixelValue: 1,
            mediaQuery: false,
            replace: true,
            // 第三方样式（MUI）已按自身设计稿写好，不参与换算
            exclude: [/node_modules/, /assets[\\/]vendor/],
            landscape: false
        }
    }
}
