# 情感人设 · 十二系 | Relationship Personality Test

**对方突然变得冷淡，你会直接问清楚，还是先给彼此一点时间？**

从 48 个日常情境出发，花约 5 分钟看看你在亲密关系里的反应。测完会得到一张十二维雷达图、三种最突出的关系风格，以及可以保存的分享卡。

[**开始测试 →**](https://shikanon.github.io/relationship-personality-test/) · [下载离线 HTML](https://github.com/shikanon/relationship-personality-test/raw/refs/heads/main/docs/index.html) · [自定义题库](src/data/questions.json)

| 滑动浏览十二系 | 选择最像你的反应 | 查看主导人格 | 探索十二系分布 |
| :---: | :---: | :---: | :---: |
| ![守护系双天鹅卡牌](docs/images/home-mobile.jpg) | ![亲密关系情境选择题](docs/images/question-mobile.jpg) | ![依赖系结果示例](docs/images/report-mobile.jpg) | ![十二系人格雷达图](docs/images/radar-mobile.jpg) |

首页左右滑动或点击箭头即可预览卡牌，浏览顺序不影响计分。修改系名或卡面短句时，请同步替换 [对应插画](src/art)，文字已绘在图中。

**No account. No backend.** A Chinese-language relationship personality quiz built with React and Vite. Explore 12 traits, resume locally, and export a PNG card. The entire quiz runs offline in [one HTML file](docs/index.html). For entertainment only.

喜欢这个测试，可以点 **Star** 收藏。如果有一道题让你觉得四个选项都不像自己，欢迎在 [Issues](https://github.com/shikanon/relationship-personality-test/issues) 提出你想补充的选项。请省略个人隐私。

## 直接使用

双击 [docs/index.html](docs/index.html) 即可打开独立版。这个文件内嵌了样式、题库和程序，无需安装依赖。项目根目录的 `index.html` 是开发入口，需要 Vite。

- 点选答案，或按 A–D、1–4。按左方向键或「上一题」改答。
- 关闭后用同一个浏览器和地址重新打开，可继续未完成的测试。每轮随机排列选项，续答和回退时顺序保持不变。
- 进度自上次作答起可恢复 7 天。完成后 1 小时内刷新可恢复报告。「重新开始」和「重新测试」会清除当前记录。
- 答案只写入当前浏览器的 localStorage。禁用本地存储时仍能完成测试，但关闭页面后无法恢复。独立文件和开发网址的记录相互独立。
- 在电脑上点「截图保存结果文案」会生成预览并请求下载。手机可长按预览图，也可用下载链接。剪贴板权限受限时会显示可手动复制的文本。
- 结果仅供娱乐，不能作为心理评估或诊断。

## 本地开发

使用 Node.js 22.12+ 或 24，项目使用 React 和 Vite。首次安装或重新安装时运行 `npm ci`。

```sh
npm run dev -- --port 5176 --strictPort
```

打开 [本地预览](http://127.0.0.1:5176/)。执行 `npm run build` 会重新生成独立 HTML 和 `dist/client` 静态资源。执行 `npm test` 会先构建，再运行测试。源代码或数据修改后需重新构建，才能更新独立文件。

## 修改位置

| 要改什么 | 对应文件 |
| --- | --- |
| 题干、选项、各系加分 | [questions.json](src/data/questions.json) |
| 系别、配色、校准系数、解读及配对 | [systems.json](src/data/systems.json) |
| 选项洗牌、分数、分享文案 | [quiz.js](src/quiz.js) |
| 存档校验、过期时间 | [session.js](src/session.js) |
| 首页、过渡动画、问答流程 | [App.jsx](src/App.jsx) |
| 报告结构、导出和复制 | [Report.jsx](src/Report.jsx) 和 [ResultActions.jsx](src/ResultActions.jsx) |
| 浓淡谱、雷达图和海报 | [charts.js](src/charts.js) |
| 响应式布局、颜色、动画 | [styles.css](src/styles.css) |
| 参考样本和回归测试 | [quiz.test.mjs](tests/quiz.test.mjs) |

同一选项可以给多个系加分。各系的理论满分为逐题取该系最高可得分后求和。用原始得分除以理论满分，乘 100 和该系的 weight，按这个未取整值排序。展示浓度再乘 1.65，四舍五入后限定于 1 至 100。十二个百分比独立计算，不需要合计为 100%。

修改题序、选项顺序或题目含义时，建议一并更新 session.js 中的存档版本号，避免旧记录对上新题，并更新测试样本。

## 内容来源

本项目参考「情感人设 · 十二系」的题库、解读、页面设计和计分规则，采用 React 组件实现。原内容权利归相应权利人所有。公开仓库不代表授予第三方内容的再分发或商用许可。
