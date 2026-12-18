# NOËL · 把愿望，交给星光

原创 Three.js 纯前端圣诞树，午夜森林与香槟金视觉风格。无后端、无账号、无外部图片依赖。

## 启动

需要 Node.js 20.19+ 或 22.12+。

```sh
npm install
npm run dev
```

打开终端显示的本地地址（默认 http://127.0.0.1:5173）。不要双击 HTML 文件，ES 模块需要 HTTP 服务。

## 功能

- 万余颗闪烁粒子、七圈螺旋灯带、立体五角星、星光底座。
- 香槟金 / 冰晶蓝 / 玫瑰红三种配色。
- 鼠标或触摸拖动旋转、滚轮或双指缩放、自动旋转开关。
- 冬日飘雪开关；响应减少动态效果的系统偏好。
- 心愿对话框、当前设备 localStorage 保存、许愿粒子绽放。
- Web Audio 本地合成轻音乐，用户主动开启，不自动播放。
- 保存当前三维场景为带祝福文字的 PNG（不包含页面操作面板）。
- 桌面与移动端响应式布局，全屏按钮（需浏览器支持）。

## 构建与部署

```sh
npm run build
npm run preview
```

将 dist 目录完整上传到任意静态托管平台即可。使用相对资源路径，支持子目录部署。Three.js 独立分包，生产依赖无需运行时 CDN。Google Fonts 用于英文标题与界面字体，网络不可用时自动使用系统字体；不影响功能。

## 浏览器测试

```sh
npx playwright install chromium
npm test
```

测试自动启动临时 Vite 服务并在结束时关闭，检查 WebGL、配色、开关、心愿持久化、PNG 下载、音乐开关、移动端布局。截图输出到 artifacts。若已有 Chromium，可通过 CHROMIUM_PATH 环境变量指定可执行文件。

## 源码

- `src/scene.js`：Three.js 场景、粒子着色器、相机、导出。
- `src/main.js`：页面结构、交互、心愿与音乐。
- `src/style.css`：响应式布局和视觉样式。
- `scripts/smoke.mjs`：浏览器烟雾测试。

## 调研参考

以下为官方技术与视觉参考，页面和树形生成逻辑原创实现，未复制第三方项目源码。实际使用自定义粒子 Shader 与加法混合获得柔光，没有引入较重的后处理 Bloom 链。

- [Three.js 自定义属性粒子](https://threejs.org/examples/webgl_buffergeometry_custom_attributes_particles.html)
- [Three.js 雪花精灵](https://threejs.org/examples/webgl_points_sprites.html)
- [Three.js Unreal Bloom](https://threejs.org/examples/webgl_postprocessing_unreal_bloom.html)

## 兼容性

需要支持 WebGL 2 的现代浏览器。无 WebGL 时显示提示。心愿仅在当前浏览器内保存，清除网站数据后会丢失；未上传网络。字体服务可能因网络情况不可达。
