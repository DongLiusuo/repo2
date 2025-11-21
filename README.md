# React H5 Trajectory Tracking Game Engine

## 项目概述

这是一个基于 React 和 Pixi.js 的 H5 轨迹跟踪游戏核心引擎。

## 技术栈

- React 18
- TypeScript 5
- Pixi.js 8
- Vite 5

## 项目结构

```
src/
├── components/
│   └── GameEngine.tsx          # 主游戏引擎组件
├── hooks/
│   └── useGameLoop.ts          # 游戏循环Hook (60FPS)
├── utils/
│   └── coordinateSystem.ts     # 坐标系统和转换工具
├── types/
│   └── game.ts                 # TypeScript类型定义
├── data/
│   └── trajectories.ts         # 轨迹数据集 (4个主题, 300秒)
├── context/
│   └── GameContext.tsx         # 游戏状态管理Context
├── App.tsx                     # 根组件
├── main.tsx                    # 应用入口
└── index.css                   # 全局样式
```

## 核心功能

### 1. Canvas渲染管道
- 使用 Pixi.js 进行高性能渲染
- 黑色背景全屏游戏容器
- 自适应分辨率和设备像素比

### 2. 游戏循环系统
- 基于 requestAnimationFrame 的游戏循环
- 稳定的 60 FPS 运行
- Delta time 处理确保流畅动画

### 3. 坐标系统
- 游戏坐标空间: 1920x1080
- 屏幕坐标自动缩放和居中
- 支持坐标转换和归一化

### 4. 轨迹数据管理
4个预设主题的指导线，每个持续300秒：
- **wave**: 正弦波轨迹
- **spiral**: 螺旋轨迹
- **zigzag**: 锯齿波轨迹
- **complex**: 复合波轨迹

### 5. 用户轨迹录制
- 实时记录用户位置
- X 坐标自动推进 (基于时间)
- Y 坐标固定在中心 (后续可扩展为用户控制)
- 记录格式: `{ time, x, y, distance }`

## 安装和运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 验收标准

✅ 游戏容器正常渲染（黑色背景）  
✅ Canvas 初始化完成  
✅ 60 FPS 稳定运行  
✅ 能读取和展示指导线路点  
✅ 能记录用户实时位置（X自动推进，Y待后续控制）  
✅ 控制台无错误警告  

## 数据结构

### TrajectoryPoint
```typescript
interface TrajectoryPoint {
  time: number;    // 时间戳（秒）
  x: number;       // X坐标（游戏空间）
  y: number;       // Y坐标（游戏空间）
  distance?: number; // 累计距离
}
```

### GameState
```typescript
interface GameState {
  currentTime: number;           // 当前游戏时间
  userTrajectory: TrajectoryPoint[];  // 用户轨迹
  guidelines: TrajectoryDataset; // 指导线数据
  viewport: Viewport;            // 视口配置
}
```

## 后续扩展方向

- 用户输入控制 (触摸/鼠标 Y轴)
- 轨迹比对和评分系统
- 多主题切换
- 游戏UI和HUD
- 音效和视觉反馈
