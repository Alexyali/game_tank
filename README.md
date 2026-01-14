# 🎮 Tank Battle Game (坦克大战)

基于 React + TypeScript + HTML5 Canvas 开发的经典坦克大战游戏复刻版。

🔗 **在线体验**:
- [GitHub Pages (推荐)](https://Alexyali.github.io/game_tank/)
- [Vercel](https://traegametankm71t.vercel.app)

## ✨ 核心特性

- **经典玩法**：操作坦克，保护基地，消灭敌军。
- **程序化地图**：每次开始游戏都会生成随机的墙壁布局，保证游戏的新鲜感。
- **智能 AI**：
  - **进攻者 (Attacker)**：主动搜寻并攻击玩家基地或玩家坦克。
  - **巡逻者 (Patroller)**：在敌方基地附近巡逻防守，保护老家。
- **特殊机制**：
  - **基地保护**：己方子弹无法误伤己方基地墙壁，敌方子弹无法误伤敌方基地墙壁。
  - **重生机制**：玩家坦克受到非致命伤害时，会立即传送回初始出生点。
  - **精准碰撞**：基于 AABB 的物理碰撞检测。
- **现代技术栈**：使用 React 管理 UI 状态，Canvas 处理高性能游戏渲染。

## 🛠️ 技术栈

- **前端框架**: [React 18](https://react.dev/)
- **开发语言**: [TypeScript](https://www.typescriptlang.org/)
- **构建工具**: [Vite](https://vitejs.dev/)
- **样式方案**: [Tailwind CSS](https://tailwindcss.com/)
- **渲染引擎**: HTML5 Canvas API (原生实现)

## 🚀 快速开始

### 前置要求

确保你的本地环境已安装 [Node.js](https://nodejs.org/) (推荐 v16+)。

### 1. 克隆/下载项目

```bash
git clone <repository-url>
cd game_tank
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```
启动后访问 `http://localhost:5173` 即可开始游戏。

### 4. 构建生产版本

```bash
npm run build
```
构建产物将输出到 `dist` 目录。

## 🎮 操作指南

- **移动**: `W` `A` `S` `D` 或 `↑` `↓` `←` `→` 方向键
- **射击**: `Space` (空格键)
- **游戏目标**:
  1. 保护蓝色星星基地不被摧毁。
  2. 消灭所有红色骷髅坦克。
  3. 摧毁敌方红色骷髅基地可获得高分。

## 📂 项目结构

```
src/
├── components/     # React UI 组件 (HUD, 游戏画布, 菜单等)
├── engine/         # 游戏核心引擎
│   ├── GameEngine.ts      # 游戏主循环、状态管理、AI逻辑
│   ├── PhysicsEngine.ts   # 碰撞检测与物理计算
│   ├── CanvasRenderer.ts  # Canvas 渲染器
│   └── InputHandler.ts    # 键盘输入处理
├── types/          # TypeScript 类型定义
└── utils/          # 常量与工具函数
```

## 📝 规则详情

- **生命值**: 玩家坦克有 3 点生命值。受到伤害但未死亡时，会传送回出生点。
- **墙壁**: 普通墙壁可被任意子弹摧毁。基地周围的墙壁有特殊保护规则（防友军误伤）。
- **敌人生成**: 敌人会源源不断从敌方基地附近生成，最多同时存在 4 个敌人。
