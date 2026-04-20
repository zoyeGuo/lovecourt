# 恋爱法庭

一个移动端优先的轻互动 Web 产品。  
它不是真的要替情侣“断案”，而是用一位嘴贫但可爱的小狗法官，把情侣之间那些说大不大、说小又很气的小摩擦，翻译成一场更有趣、更有台阶的互动。

## 项目定位

- 产品名：`恋爱法庭`
- 关键词：`极简`、`干净`、`轻卡通`、`法庭仪式感`
- 核心目标：
  - 用户一眼认出这是“恋爱法庭”
  - 用户一眼看到小狗法官
  - 用娱乐化方式缓和情侣矛盾，而不是严肃评判谁对谁错

## 当前功能

### 1. 首页

- 小狗法官主视觉首屏
- 主按钮：`申请开庭`
- 次入口：`查看案卷`

### 2. 立案流程

- 原告先说
- 被告再说
- 文案整体使用小狗法官口吻，减少表单感

### 3. 开庭审理

- 开庭页带自然眨眼、轻微呼吸浮动
- 法官会先“审阅”而不是立刻出结论
- 每轮切换支持用户点击推进，不会一闪而过
- 三轮内为正常审理
- 超过三轮自动进入狂暴终局

### 4. 法官追问

- 追问以双向一轮形式进行
- 每轮不是无限连问，而是：
  - 审阅
  - 双方各补一句
  - 再进入下一轮
- 追问尽量短、轻、有梗
- 追问主线是“把话讲开”，不是“认真判责”

### 5. 判决与终局

- 正常轮次会给出本轮拍板
- 第四轮及以后进入狂暴终局
- 狂暴页会触发拍桌结案
- 点击 `结束本案` 后进入温柔收尾页

### 6. 案卷系统

- 固定案件类型归档
- 每次结案后自动写入案卷
- 支持案卷总览、单条详情、总体占比分析
- 自带样例案卷，首次打开不会是空白页

## 固定案件类型

项目内置的固定类型如下：

- `回复延迟症`
- `语气先跑`
- `沉默拉扯`
- `记性掉线`
- `嘴硬误伤`
- `别扭拉满`
- `狂暴终局`

### 归类逻辑

当前案卷归类不是纯前端硬编码展示，而是走两层：

1. `hearing` 阶段优先把双方陈述交给 MiniMax
2. MiniMax 除了返回追问内容，还会返回一个固定枚举 `dossierType`
3. 后续 `verdict` 和案卷归档直接沿用这个固定类型
4. 如果模型不可用，则退回本地规则兜底分类

也就是说：

- 有模型时：优先使用模型判断类型
- 无模型时：使用本地关键词规则兜底

## 页面流程

当前完整链路：

1. `/`
   首页
2. `/filing`
   原告 / 被告依次提交陈述
3. `/hearing`
   法官审阅、审理、过场动画
4. `/question`
   法官追问，双方补一句
5. `/verdict`
   本轮拍板或狂暴终局
6. `/closing`
   结束本案后的收尾页
7. `/dossier`
   案卷总览页
8. `/dossier/[id]`
   单条案卷详情页

## 技术栈

- `Next.js 15`
- `React 19`
- `TypeScript`
- `Tailwind CSS 4`

说明：

- 项目主视觉目前使用原生 `<img>` 渲染
- 案卷数据当前保存在浏览器 `localStorage`
- 没有接数据库

## 许可证

### 代码

本项目代码使用 `GNU GPL-3.0 License`，见 [LICENSE](./LICENSE)。

### 图片与素材

仓库中的图片素材不跟随 GPL-3.0 开放，单独保留权利，见 [LICENSE-ASSETS.md](./LICENSE-ASSETS.md)。

当前受单独素材声明保护的目录包括：

- `public/9-16/`
- `9-16/`

## 项目结构

```text
app/
  api/judge/route.ts        # 法官追问接口
  closing/page.tsx          # 收尾页
  dossier/page.tsx          # 案卷总览
  dossier/[id]/page.tsx     # 单条案卷详情
  filing/page.tsx           # 立案页
  hearing/page.tsx          # 开庭页
  question/page.tsx         # 追问页
  verdict/page.tsx          # 判决页
  page.tsx                  # 首页

components/
  home-hero.tsx             # 首页首屏
  filing-flow.tsx           # 立案流程
  hearing-room.tsx          # 开庭审理
  question-flow.tsx         # 双向追问
  verdict-sheet.tsx         # 判决 / 狂暴终局
  closing-note.tsx          # 收尾页组件
  dossier-board.tsx         # 案卷总览
  dossier-detail.tsx        # 单条案卷详情
  dossier-list-item.tsx     # 案卷列表项
  case-recorder.tsx         # 结案后归档写入

lib/
  minimax-judge.ts          # MiniMax 追问生成与兜底
  judge-protocol.ts         # judge API 返回结构
  judgement.ts              # 判决生成与本地兜底逻辑
  dossier.ts                # 案卷记录、样例案卷、解析
  dossier-taxonomy.ts       # 固定案件类型定义
  case-state.ts             # query state 读写
  closing-copy.ts           # 收尾页文案

public/9-16/
  轻松.JPG
  闭眼.JPG
  无奈.JPG
  无奈闭眼.JPG
  狂躁.JPG
  敲击1.JPG
  敲击2.JPG
  敲击3.JPG
  查阅卷宗.JPG
```

## 图片素材使用

说明：

- 仓库默认**不提交**私有素材图片文件
- 仅保留 `9-16/` 和 `public/9-16/` 的目录结构
- 如需本地运行完整视觉效果，请自行把私有素材放回对应目录
- 这些素材不会出现在公开 GitHub 仓库中

### 首页

- 主视觉：`public/9-16/轻松.JPG`

### 审理页

- 正常状态：`轻松.JPG`
- 眨眼帧：`闭眼.JPG`
- 三轮后狂暴：`狂躁.JPG`

### 拍桌动画

- `敲击1.JPG`
- `敲击2.JPG`
- `敲击3.JPG`

顺序为：

`1 -> 2 -> 3 -> 2 -> 1`

### 案卷系统

- 背景图：`查阅卷宗.JPG`

## 环境变量

项目支持 MiniMax 的 OpenAI-compatible 接口。

在项目根目录创建 `.env.local`：

```bash
MINIMAX_API_KEY=your_api_key
MINIMAX_BASE_URL=https://api.minimaxi.com/v1
MINIMAX_MODEL=MiniMax-M2.7
```

支持读取的环境变量名：

- `MINIMAX_API_KEY`
- `MINIMAX_BASE_URL`
- `MINIMAX_MODEL`

兼容回退：

- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`
- `OPENAI_MODEL`

## 本地运行

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

默认访问：

- [http://localhost:3000](http://localhost:3000)

生产构建：

```bash
npm run build
npm run start
```

## 案卷数据说明

### 存储方式

案卷目前存储在浏览器本地：

- `localStorage`
- key: `love-court-dossiers-v1`

这意味着：

- 不同浏览器不会共享案卷
- 清空浏览器存储后，真实案卷会丢失
- 首次打开案卷页时，会自动写入一批样例案卷，保证页面不空

### 自动归档时机

每次进入 `/verdict` 页面时，当前案件会自动写入案卷系统。

### 案卷详情包含内容

- 案名
- 类型
- 原告侧观察
- 被告侧观察
- 本轮重点
- 判词
- 吐槽
- 收尾建议
- 若有则显示上头值比例

## MiniMax 接入说明

### `/api/judge`

接口位置：

- `app/api/judge/route.ts`

职责：

- 接收双方历轮陈述
- 调用 `lib/minimax-judge.ts`
- 返回结构化 JSON

返回内容包括：

- 当前阶段 `phase`
- 当前案名 `caseTitle`
- 当前矛盾核心 `conflictCore`
- 本轮视角 `currentView`
- 固定归档类型 `dossierType`
- 双向追问 `questions`

### 追问风格限制

项目已经对模型输出做了约束：

- 问题必须短
- 问题必须有小狗法官口吻
- 禁止诛心式问题
- 禁止“你是不是根本不在乎”“还爱不爱”“是不是有别人”这类会把关系问炸的问题

如果模型返回内容不合规：

- 会自动走本地兜底问题

## 设计原则

- 不做营销官网
- 信息尽量少
- 视觉重心始终是小狗法官
- 用图片安全区承载文字，不压角色脸
- 有轻微动效，但不花哨
- 重点是“有趣地化解”，不是“认真地裁决”

## 已知说明

### 1. `.next` 缓存问题

如果你本地出现以下情况：

- 首页 404
- chunk 丢失
- `Cannot find module './xxx.js'`
- CSS / JS 静态资源 404

通常是 `.next` 缓存脏了。可以这样清理：

```bash
rm -rf .next
npm run dev
```

### 2. 案卷是本地数据

案卷分析和详情依赖本地存储，不是服务端数据库，所以刷新浏览器环境或换端后数据不会同步。

## 后续可继续扩展

- 接入真正的数据库保存案卷
- 增加案卷筛选 / 搜索
- 增加更多固定案件类型
- 为案卷分析增加更多图表
- 把最终判词也完全交给模型生成
- 增加分享卡片 / 结果分享页

## 开发建议

如果继续沿当前方向扩展，建议优先做：

1. 案卷筛选与搜索
2. 多轮追问文案继续精修
3. MiniMax 最终判词输出结构化
4. 案卷详情页增加“回看本轮重点”模块
