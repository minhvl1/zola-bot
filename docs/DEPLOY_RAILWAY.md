# Deploy lên Railway

Hướng dẫn deploy bot lên Railway Free tier để chạy 24/7.

> [!IMPORTANT]
> **Railway Free Tier Limits**
> - $5 credit/tháng
> - ≈ 500 giờ execution
> - Bot chạy 24/7 ≈ 720 giờ/tháng
> - **Thực tế:** Chỉ đủ chạy ~17 ngày liên tục

## Yêu Cầu

- ✅ Code đã push lên GitHub
- ✅ Đã setup Zalo và Notion (có API keys)
- ✅ GitHub account
- ✅ Railway account (đăng ký miễn phí)

## Bước 1: Chuẩn Bị Code

### 1.1. Push Code Lên GitHub

```bash
cd /Users/minhvu/Documents/zalo-notion-bot

# Init git (nếu chưa có)
git init

# Add files
git add .

# Commit
git commit -m "Initial commit: Zalo Notion Bot"

# Tạo repo trên GitHub rồi push
git remote add origin https://github.com/YOUR_USERNAME/zalo-notion-bot.git
git branch -M main
git push -u origin main
```

### 1.2. Verify .gitignore

Đảm bảo các file sau KHÔNG được commit:

```
.env
appstate.json
node_modules/
```

Check bằng:

```bash
git status
```

Nếu thấy `.env` hoặc `appstate.json` → xóa khỏi Git:

```bash
git rm --cached .env appstate.json
git commit -m "Remove sensitive files"
git push
```

## Bước 2: Đăng Ký Railway

### 2.1. Tạo Account

1. Truy cập: https://railway.app/
2. Click **"Login"** → **"Login with GitHub"**
3. Authorize Railway truy cập GitHub

### 2.2. Verify Account

Railway Free tier yêu cầu verify:
- Email verification (check inbox)
- Có thể cần thêm payment method (nhưng không charge)

## Bước 3: Deploy Project

### 3.1. Tạo Project Mới

1. Click **"New Project"**
2. Chọn **"Deploy from GitHub repo"**
3. Authorize Railway truy cập repos (nếu chưa)
4. Chọn repo `zalo-notion-bot`

### 3.2. Configure Service

Railway sẽ tự động detect Node.js project và deploy.

**Chờ build hoàn tất** (khoảng 1-2 phút)

## Bước 4: Setup Environment Variables

> [!CAUTION]
> **Bước quan trọng**
> Bot sẽ không chạy nếu thiếu environment variables!

### 4.1. Mở Settings

1. Click vào service vừa deploy
2. Chọn tab **"Variables"**

### 4.2. Add Variables

Click **"New Variable"** và thêm từng biến:

| Variable Name | Value | Ghi chú |
|---------------|-------|---------|
| `NOTION_API_KEY` | `secret_xxx...` | Từ Notion integration |
| `NOTION_DATABASE_ID` | `abc123...` | ID của database |
| `TARGET_GROUP_ID` | `123456...` | (Optional) ID của group |
| `MAX_MESSAGES_PER_MINUTE` | `30` | Rate limit |

### 4.3. Add AppState (Nếu Có)

Nếu bạn đã có `appstate.json`:

1. Copy nội dung file
2. Add variable:
   - Name: `ZALO_APP_STATE`
   - Value: Paste JSON (1 dòng)

**Lưu ý:** Nếu không có appState, bot sẽ yêu cầu QR login (xem bước 5)

## Bước 5: Đăng Nhập Zalo (Lần Đầu)

### Nếu Chưa Có AppState

Railway không hiển thị QR code trực tiếp. Có 2 cách:

**Cách 1: Login Local Rồi Upload AppState**

1. Chạy bot local:
   ```bash
   npm start
   ```
2. Quét QR code
3. Copy file `appstate.json`
4. Add vào Railway Variables:
   - Name: `ZALO_APP_STATE`
   - Value: Paste JSON content

**Cách 2: Dùng Railway Logs (Khó Hơn)**

1. Deploy bot
2. Xem logs → tìm QR code ASCII art
3. Quét bằng Zalo
4. Bot sẽ tự lưu appState vào Railway volume

> [!TIP]
> Khuyên dùng Cách 1 vì đơn giản hơn

## Bước 6: Verify Deployment

### 6.1. Check Logs

1. Vào tab **"Deployments"**
2. Click vào deployment mới nhất
3. Xem **"Logs"**

Logs thành công:

```
🚀 Zalo → Notion Bot đang khởi động...
📊 Đang kết nối Notion...
✅ Kết nối Notion thành công
🔐 Đang đăng nhập Zalo...
✅ Đăng nhập thành công!
👂 Bot đang lắng nghe tin nhắn...
✅ Bot đã sẵn sàng!
```

### 6.2. Test Bot

1. Vào Zalo group
2. Gửi lệnh: `/bot-help`
3. Bot sẽ reply với hướng dẫn

Nếu bot không reply → check logs để debug

## Bước 7: Monitor Usage

### 7.1. Check Credit

1. Vào Railway dashboard
2. Xem **"Usage"** tab
3. Monitor credit còn lại

### 7.2. Estimate Runtime

```
$5 credit ÷ $0.01/giờ ≈ 500 giờ
500 giờ ÷ 24 giờ/ngày ≈ 20 ngày
```

Thực tế: ~17 ngày do overhead

### 7.3. Alerts

Railway sẽ email khi:
- Credit còn $1
- Credit hết

## Troubleshooting

### Build Failed

**Nguyên nhân:** Lỗi trong `package.json` hoặc dependencies

**Giải pháp:**
1. Check logs để xem lỗi cụ thể
2. Verify `package.json` hợp lệ
3. Test build local: `npm install`

### Bot Không Start

**Nguyên nhân:** Thiếu environment variables

**Giải pháp:**
1. Verify tất cả variables đã add
2. Check logs: `❌ Thiếu NOTION_API_KEY...`
3. Add missing variables → redeploy

### Lỗi Notion Connection

**Nguyên nhân:** API key hoặc Database ID sai

**Giải pháp:**
1. Verify `NOTION_API_KEY` và `NOTION_DATABASE_ID`
2. Check database đã share với integration
3. Update variables → redeploy

### Bot Không Nhận Tin Nhắn

**Nguyên nhân:** Chưa đăng nhập Zalo hoặc session hết hạn

**Giải pháp:**
1. Check logs: `❌ Lỗi đăng nhập...`
2. Update `ZALO_APP_STATE` với appState mới
3. Hoặc login lại local → upload appState

### Railway Hết Credit

**Giải pháp:**

1. **Upgrade lên paid plan:**
   - $5/tháng unlimited execution
   - Vào Settings → Billing → Add payment method

2. **Chuyển sang VPS:**
   - Vultr: $5/tháng
   - DigitalOcean: $6/tháng
   - Oracle Cloud: Free tier

3. **Pause bot:**
   - Settings → Service → Pause
   - Resume khi cần

## Best Practices

### 1. Monitor Logs Thường Xuyên

Check logs mỗi ngày để:
- Phát hiện lỗi sớm
- Verify bot hoạt động bình thường
- Monitor rate limiting

### 2. Backup AppState

Lưu `appstate.json` ở nơi an toàn:
- Local machine
- Password manager
- Encrypted cloud storage

### 3. Setup Alerts

Tạo alert khi:
- Bot crash
- Credit gần hết
- Lỗi Notion API

### 4. Update Code

Khi update code:

```bash
git add .
git commit -m "Update: ..."
git push
```

Railway sẽ tự động redeploy.

## Alternative: Deploy Local

Nếu không muốn dùng Railway, chạy local:

### Dùng PM2 (Khuyên Dùng)

```bash
# Install PM2
npm install -g pm2

# Start bot
pm2 start src/index.js --name zalo-bot

# Auto-restart on reboot
pm2 startup
pm2 save

# Monitor
pm2 logs zalo-bot
pm2 monit
```

### Dùng Screen (Linux/Mac)

```bash
# Tạo screen session
screen -S zalo-bot

# Chạy bot
npm start

# Detach: Ctrl+A, D
# Reattach: screen -r zalo-bot
```

## Next Steps

Sau khi deploy xong:
1. Test tất cả commands trong group
2. Monitor logs và usage
3. Setup backup cho appState
4. Cân nhắc upgrade nếu cần chạy lâu dài
