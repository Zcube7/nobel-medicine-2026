# 用光控制神经元

2026 年诺贝尔生理学或医学奖的中文交互展项，介绍卡尔·戴瑟罗斯、彼得·黑格曼和格奥尔格·纳格尔有关光门控离子通道和光遗传学的发现。

- [在线展项](https://zcube7.github.io/nobel-medicine-2026/)
- [卡罗琳斯卡医学院的获奖介绍](https://news.ki.se/the-nobel-prize-to-the-pioneers-of-optogenetics-peter-hegemann-georg-nagel-and-karl-deisseroth)

## 浏览

双击 `index.html` 即可本地浏览。页面使用原生 HTML、CSS、JavaScript 和 Canvas，无需安装依赖或联网。参考文献链接指向外部站点。

1. 保持「表达 ChR2」和默认强度，发出蓝光脉冲，观察膜电位越过阈值及尖峰。
2. 把模拟光刺激强度降至 25%，观察阈下去极化。
3. 设回原来的强度并切换到「无 ChR2」，用同样的光刺激做对照。
4. 用「记忆」「情绪」「行为」标签查看三项小鼠研究中的操控对象、观测指标和结论。

## 模型与素材

- `lab.js` 用被动充电近似模拟亚阈值膜电位，以简化波形呈现动作电位。相对强度、膜电位数值和时间为教学设定。真实神经元的阈值与响应因细胞和状态而异。
- 页面参考资料含诺奖官方介绍及六篇原始论文。案例结果以文字和流程呈现，便于对照原文。
- `assets/neuron.webp` 是使用内置 ImageGen 生成的概念插图，提示词如下。

> A cinematic editorial microscopy-inspired illustration for a Chinese Nobel science explainer about optogenetics. Landscape 3:2 image. One anatomically suggestive mammalian neuron with a clearly recognizable large irregular soma and organic branching dendrites, in right center, large and dominant. A few sparse dim receding neural threads. A narrow directional cobalt-blue beam from the upper right illuminates a small patch of membrane in a soft cyan glow. Rich midnight navy to near-black field, especially near edges, violet shadows, restrained warm amber dots far in background. Subtle scientific film grain, realistic translucent depth and wispy organic structures, finely detailed and elegant, dramatic lighting without neon oversaturation, designed to blend seamlessly into deep navy website background. Artist conceptual illustration, no scale implied. Absolutely no labels, lettering, titles, grids, embedded UI, logos, watermarks, wires, or hands.
