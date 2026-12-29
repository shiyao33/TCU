# 城建漫游 · 天津城建大学

基于 Three.js 的天津城建大学室外三维漫游，单文件离线可玩，已部署至 GitHub Pages：

- 在线网址：https://shiyao33.github.io/TCU/
- 离线玩法：直接双击本仓库的 `index.html`（或 `城建漫游.html`），用新版 Chrome / Edge 打开

## 仓库内容

- `index.html` / `城建漫游.html`：完整打包成品（内嵌 Three.js、场景模型、贴图与环境音，约 1.17 MB）
- `game.html`、`*.js`、`build.py`：可复现源码；修改源码后执行 `python build.py` 重新打包
- `test.cjs`、`inspect.cjs`、`routes.cjs`、`views.cjs`、`controls.cjs`：Node/Playwright 复测脚本
- `说明.md`：操作按键、取景点与开发说明
- `THREE-LICENSE.txt`：Three.js 许可文件

## 主要操作

WASD 移动、Shift 加速、鼠标/方向键转向、M 俯视地图、1–5 切换天气、P 截图、B 环境音、H 隐藏界面、R 回中心湖。

## 我的世界式玩法

- `T` 或右下角「◎」：第三人称方块小人 ↔ 第一人称切换（默认第三人称）
- `空格`：跳跃（带重力，可越过矮台阶/栏杆）
- `N` 或右下角「▣」：建造模式，底部出现 9 种方块与 4 种工具
  - `1–9` 选方块（草/石砖/木板/红砖/玻璃/混凝土/沙子/树叶/萤石），`Q` 换工具
  - 左键放置、右键拆除自己放的方块；方块带碰撞与踩踏，自动保存到浏览器 localStorage
- `E` 或右下角「▤」：开关门。用「快速前往 → 建造体验屋」可到达带门洞、室内工作台和储物箱的小屋
- 手机端自动显示虚拟摇杆与跳跃 / 人称 / 建造 / 放置 / 拆除 / 开门按钮
- `F8`：显示当前坐标（调试用）

## 发布方式

本仓库 `shiyao33/TCU` 已启用 GitHub Pages（main 分支根目录），推送后自动发布；修改后 `git push` 即同步更新 `https://shiyao33.github.io/TCU/`。
