# 遠程朋友聯機部署

這個專案已經把前端、Express server、Socket.IO 放在同一個 Node 服務裡。正式部署後，朋友只需要打開公開網址，建立房間的人複製邀請連結，其他人用手機或電腦加入即可。

## 推薦：Render 正式部署

1. 把這個 repository 推到 GitHub。
2. 到 Render 建立新的 **Blueprint** 或 **Web Service**。
3. 如果用 Blueprint，Render 會讀取 `render.yaml`：
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Health Check Path: `/health`
4. 部署成功後，打開 Render 提供的 `https://...onrender.com` 網址。
5. 建立房間，按「複製連結」給朋友。

## Docker / VPS 部署

也可以用 Docker 在 VPS 上跑：

```bash
docker build -t realtime-quiz-battle-web .
docker run -p 3001:3001 realtime-quiz-battle-web
```

如果主機商會提供 `PORT` 環境變數，server 會自動使用它；沒有提供時預設是 `3001`。

## 遠程聯機注意事項

- 正式網址必須是 `https://`，手機瀏覽器會比較穩。
- 房間資料目前存在 server 記憶體中，部署服務重啟後舊房間碼會失效，需要重新建立房間。
- 免費主機可能會休眠，第一次打開會慢一些。
- 如果平台有 WebSocket 選項，請保持開啟；Socket.IO 需要它來做即時同步。

## 健康檢查

部署後可以打開：

```text
https://你的網域/health
```

看到 `{"ok":true,...}` 就代表 server 正常啟動。
