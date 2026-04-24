# CSSD-PPE-WebXR-Training

消毒供应中心个人防护用品穿脱训练 WebXR 教学程序。项目使用 HTML、CSS、JavaScript 和 A-Frame 构建，可直接通过 GitHub Pages 发布，Meta Quest 3S 用户可在 Quest Browser 中进入沉浸式 VR 训练，普通电脑浏览器也可以鼠标预览。

## 教学主题

消毒供应中心个人防护用品穿脱训练，围绕 6 类 PPE：

1. 圆帽
2. 医用外科口罩
3. 防护面屏
4. 防护手套
5. 隔离衣
6. 专用鞋

核心表达：规范穿脱、阻断暴露、守护安全。

## 功能

- 首页提供学习模式、穿戴训练、脱卸训练。
- 学习模式中点击 PPE 物品，显示名称、防护部位、主要作用、穿戴注意事项。
- 穿戴训练按正确顺序选择 PPE，正确后虚拟人物对应部位显示。
- 脱卸训练按正确顺序选择 PPE，正确后对应部位隐藏，并强调污染面控制。
- 错误步骤会提示风险，并记录错误次数。
- 训练完成后生成评分反馈，包含正确率、错误步骤、总用时、总分和改进建议。
- Quest 3S 支持控制器射线点击，电脑浏览器支持鼠标点击。

## 目录结构

```text
CSSD-PPE-WebXR-Training/
├── index.html
├── README.md
├── LICENSE
├── CHANGELOG.md
├── .gitignore
├── src/
│   ├── main.js
│   ├── training-flow.js
│   ├── ppe-data.js
│   ├── score-manager.js
│   └── ui-manager.js
├── data/
│   └── ppe-config.json
├── assets/
│   ├── models/
│   ├── images/
│   └── audio/
└── styles/
    └── style.css
```

## 本地预览

由于浏览器读取本地 JSON 文件需要 HTTP 服务，不建议直接双击打开 `index.html`。

在项目根目录运行：

```bash
python3 -m http.server 4173
```

打开：

```text
http://localhost:4173/
```

桌面预览中可以用鼠标点击场景中的 PPE 物品。

## GitHub Pages 部署

1. 在 GitHub 新建仓库，仓库名建议使用 `CSSD-PPE-WebXR-Training`。
2. 将本项目全部文件上传到仓库根目录。
3. 进入仓库 `Settings`。
4. 打开 `Pages`。
5. `Build and deployment` 选择 `Deploy from a branch`。
6. `Branch` 选择 `main`，目录选择 `/root`。
7. 保存后等待 GitHub Pages 部署完成。
8. 打开 GitHub Pages 生成的 HTTPS 链接。

GitHub Pages 地址通常形如：

```text
https://你的用户名.github.io/CSSD-PPE-WebXR-Training/
```

## Meta Quest 3S 测试

1. 在 Meta Quest 3S 中打开 Quest Browser。
2. 输入 GitHub Pages 的 HTTPS 链接。
3. 页面加载后点击 `进入VR训练`。
4. 进入 VR 后，用控制器射线指向 PPE 物品标签或几何体。
5. 按扳机完成选择。
6. 可分别测试学习模式、穿戴训练、脱卸训练。

Quest Browser 进入沉浸式 WebXR 需要安全来源，GitHub Pages 的 HTTPS 链接满足要求。局域网 HTTP 地址可能能打开页面，但通常不能进入 VR。

## 修改训练顺序

PPE 穿戴和脱卸顺序配置在：

```text
data/ppe-config.json
```

修改示例：

```json
"wearSequence": ["shoes", "cap", "mask", "gown", "shield", "gloves"],
"removeSequence": ["gloves", "shield", "gown", "mask", "cap", "shoes"]
```

可调整顺序，但 ID 必须存在于 `items` 列表中。

## 后期扩展

- 将 `assets/models/` 中的占位几何体替换为真实 GLB/GLTF 模型。
- 在 `assets/audio/` 中加入语音讲解。
- 增加 CSSD 去污区、检查包装区、灭菌区等分区场景。
- 增加训练报告导出、班级展示和考核记录。

## 医学内容提示

本项目用于教学演示，实际 PPE 选择、穿脱顺序和防护等级应由所在机构依据院感制度、岗位风险和最新规范审定。
