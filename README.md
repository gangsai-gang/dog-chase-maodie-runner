# 大狗追耄耋跑酷

一个 HTML5 Canvas 跑酷小游戏，带 Node.js 后端排行榜。

## 本地运行

先确认电脑装了 Node.js 18 或更新版本。

```bash
npm start
```

打开：

```text
http://127.0.0.1:3000/
```

如果打不开，通常是服务没启动。重新运行 `npm start` 即可。

## 游戏内容

- 6 个圆头橘猫形象
- 4 个大狗形象
- 7 个跑酷场景
- 猫猫血量、护盾、磁铁、双倍小鱼干、火箭、加速带
- 后端排行榜接口

## 发给朋友玩

最简单的方式是把整个文件夹压缩后发给朋友。朋友解压后：

1. 安装 Node.js 18 或更新版本。
2. 双击 `启动游戏.bat`，或者在文件夹里运行 `npm start`。
3. 浏览器打开：

```text
http://127.0.0.1:3000/
```

不要直接双击 `index.html` 给朋友玩。直接打开 HTML 也能看到页面，但后端排行榜不会连接，体验不完整。

如果想让别人不用装 Node，也不用开电脑服务，可以把项目部署到 Render、Railway 或自己的服务器，下面是上线方式。

## API

```text
GET  /api/health
GET  /api/leaderboard
POST /api/score
```

排行榜数据默认保存在：

```text
data/scores.json
```

## 上线方式

### Render

1. 把项目上传到 GitHub。
2. Render 新建 Web Service，选择这个仓库。
3. Runtime 选择 Node。
4. Start Command 填：

```bash
npm start
```

5. 环境变量可选：

```text
NODE_ENV=production
```

Render 会自动提供 `PORT`，服务会监听 `0.0.0.0`。

### Railway

1. 新建项目并连接 GitHub 仓库。
2. Railway 会识别 Node 项目。
3. Start Command 使用：

```bash
npm start
```

4. 可设置：

```text
NODE_ENV=production
```

### 自己的服务器

```bash
npm start
```

生产环境建议：

```bash
NODE_ENV=production npm start
```

Windows PowerShell：

```powershell
$env:NODE_ENV="production"; npm start
```

## 注意

当前排行榜使用本地 JSON 文件保存。部署到无持久磁盘的平台时，服务重启后排行榜可能清空。要长期保存排行榜，可以后续接数据库，例如 SQLite、PostgreSQL 或云数据库。
