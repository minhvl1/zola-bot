# 🤖 Zalo → Notion Bot

Bot tự động thu thập và quản lý thông tin từ Zalo group vào Notion database.

> [!WARNING]
> **Rủi ro khóa tài khoản**
> - Bot sử dụng API không chính thức (unofficial) vi phạm điều khoản Zalo
> - Tài khoản có thể bị khóa tạm thời hoặc vĩnh viễn
> - **Bắt buộc:** Sử dụng tài khoản Zalo phụ, KHÔNG dùng tài khoản chính

## ✨ Tính Năng

- 📝 **Lưu thông tin** từ Zalo group vào Notion với tên người gửi
- 🔗 **Tự động trích xuất link** từ tin nhắn (hỗ trợ link preview)
- 📋 **Xem danh sách** thông tin đã lưu
- 🔍 **Xem chi tiết** từng mục (hỗ trợ tìm kiếm ID ngắn)
- 🆔 **Tự động điền ID** vào Notion để dễ tra cứu
- ⚡ **Rate limiting** tự động để tránh spam
- 🔄 **Auto-reconnect** khi mất kết nối

## 🎯 Bot Commands

| Command | Mô tả | Ví dụ |
|---------|-------|-------|
| `/bot-collect <nội dung>` | Lưu thông tin vào Notion | `/bot-collect Tài liệu React https://react.dev` |
| `/bot-list [số lượng]` | Hiển thị danh sách (mặc định 10) | `/bot-list 20` |
| `/bot-get <số/ID>` | Xem chi tiết một mục | `/bot-get 1` hoặc `/bot-get 4cb2b737` |
| `/bot-help` | Hiển thị hướng dẫn | `/bot-help` |

## 📋 Yêu Cầu

- **Node.js** >= 18.0.0
- **Tài khoản Zalo phụ** (không dùng tài khoản chính)
- **Notion account** với integration và database
- **Hosting** (Railway Free, VPS, hoặc local)

## 🚀 Hướng Dẫn Setup

### Bước 1: Cài Đặt Project

```bash
# Clone hoặc download project về máy
cd /path/to/zalo-notion-bot

# Cài đặt dependencies
npm install
```

### Bước 2: Setup Notion

1. **Tạo Notion Integration:**
   - Truy cập: https://www.notion.so/my-integrations
   - Click **"New integration"**
   - Đặt tên (ví dụ: "Zalo Bot")
   - Copy **Internal Integration Token** (bắt đầu bằng `secret_`)

2. **Tạo Notion Database:**
   - Tạo database mới trong Notion
   - Thêm các cột (properties) sau:

   | Tên Cột | Loại | Bắt Buộc |
   |---------|------|----------|
   | `Title` | Title | ✅ |
   | `Content` | Text | ✅ |
   | `Link` | URL | ✅ |
   | `Sender` | Text | ✅ |
   | `Timestamp` | Date | ✅ |
   | `ID` | Text | ⚠️ Khuyến nghị |

   > **Lưu ý:** Cột `ID` giúp tra cứu dễ dàng hơn. Nếu không có, bot sẽ log warning nhưng vẫn hoạt động.

3. **Share Database với Integration:**
   - Mở database → Click **"..."** (góc trên phải)
   - Chọn **"Add connections"**
   - Tìm và chọn integration vừa tạo

4. **Lấy Database ID:**
   - Copy URL của database: `https://notion.so/xxxxx?v=yyyyy`
   - Database ID là phần `xxxxx` (32 ký tự)

### Bước 3: Cấu Hình Environment Variables

```bash
# Copy file mẫu
cp .env.example .env
```

Chỉnh sửa file `.env`:

```env
# Notion Configuration
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_DATABASE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Zalo Configuration (Tùy chọn)
TARGET_GROUP_ID=  # Để trống = xử lý tất cả groups
                  # Hoặc điền ID group cụ thể

# Rate Limiting
MAX_MESSAGES_PER_MINUTE=30
```

### Bước 4: Chạy Bot

**Chế độ Development (Khuyến nghị khi test):**
```bash
npm run dev
```
Bot sẽ tự động restart khi bạn sửa code.

**Chế độ Production:**
```bash
npm start
```

### Bước 5: Đăng Nhập Zalo

Lần đầu chạy, bot sẽ hiển thị **QR code** trong terminal:

1. Mở app **Zalo** trên điện thoại
2. Vào **Cài đặt** → **Thiết bị đã kết nối**
3. Chọn **Kết nối thiết bị mới**
4. Quét QR code hiện trên terminal

> Bot sẽ lưu session vào file `appstate.json`. Lần sau không cần quét lại.

### Bước 6: Test Bot

Gửi tin nhắn trong Zalo group:

```
/bot-help
```

Nếu bot trả lời → Setup thành công! 🎉

## 🎮 Hướng Dẫn Sử Dụng

### 1. Lưu Thông Tin

```
/bot-collect Tài liệu React https://react.dev
```

Bot sẽ:
- Trích xuất link từ tin nhắn
- Lưu tên người gửi (thay vì ID)
- Tự động điền ID vào Notion
- Reply xác nhận đã lưu

### 2. Xem Danh Sách

```
/bot-list
/bot-list 20
```

Hiển thị danh sách với:
- Số thứ tự
- Tiêu đề
- Thời gian
- ID ngắn (8 ký tự cuối)

### 3. Xem Chi Tiết

```
/bot-get 1           # Theo số thứ tự
/bot-get 4cb2b737    # Theo ID ngắn
```

Bot hỗ trợ tìm kiếm ID một phần, không cần nhập đầy đủ UUID.

## 🔧 Quản Lý Bot

### Start Bot
```bash
npm start          # Chạy production
npm run dev        # Chạy development (auto-restart)
```

### Stop Bot
Nhấn **`Ctrl + C`** trong terminal

### Restart Bot
- **Nếu dùng `npm run dev`**: Tự động restart khi save file
- **Thủ công**: `Ctrl + C` → chạy lại lệnh start

### Xem Logs
Bot tự động log mọi hoạt động ra terminal. Theo dõi để debug.

## 📁 Cấu Trúc Project

```
zalo-notion-bot/
├── src/
│   ├── index.js              # Main entry point
│   ├── zalo/
│   │   ├── auth.js           # Zalo authentication
│   │   ├── listener.js       # Message listener (hỗ trợ link preview)
│   │   └── sender.js         # Message sender
│   ├── notion/
│   │   ├── client.js         # Notion client
│   │   └── database.js       # Database operations (auto-fill ID)
│   └── commands/
│       ├── collect.js        # /bot-collect (lấy tên user)
│       ├── list.js           # /bot-list (hiển thị ID ngắn)
│       ├── get.js            # /bot-get (tìm kiếm thông minh)
│       └── help.js           # /bot-help
├── appstate.json             # Zalo session (tự tạo sau login)
├── package.json
├── .env                      # Environment variables
└── README.md
```

## 🐛 Troubleshooting

### Bot không nhận tin nhắn
- ✅ Kiểm tra `TARGET_GROUP_ID` trong `.env`
- ✅ Verify bot đã join group
- ✅ Check logs để xem lỗi

### Lỗi "ID is expected to be number"
- ⚠️ Cột `ID` trong Notion phải là **Text**, không phải Number
- ✅ Xóa cột cũ và tạo lại với type **Text**

### Bot không lấy được tên người gửi
- ⚠️ Zalo API giới hạn lấy thông tin người lạ
- ✅ Bot sẽ tự động fallback về ID nếu không lấy được tên

### Lỗi Notion API
- ✅ Verify `NOTION_API_KEY` và `NOTION_DATABASE_ID`
- ✅ Kiểm tra database đã share với integration
- ✅ Verify schema properties đúng tên (case-sensitive)

### Zalo bị checkpoint
- ✅ Đăng nhập lại bằng QR code
- ✅ Giảm `MAX_MESSAGES_PER_MINUTE`
- ✅ Sử dụng tài khoản khác

## 📦 Deploy lên Railway (Tùy Chọn)

1. **Push code lên GitHub**
2. **Đăng ký Railway:** https://railway.app
3. **New Project** → Deploy from GitHub
4. **Add Environment Variables** (copy từ `.env`)
5. **Deploy!**

> [!IMPORTANT]
> Railway Free tier chỉ có $5 credit/tháng ≈ 17 ngày chạy 24/7

## ⚠️ Lưu Ý Quan Trọng

1. **Bảo mật:**
   - ❌ KHÔNG commit file `.env` vào Git
   - ❌ KHÔNG share `NOTION_API_KEY` với ai
   - ✅ Lưu `appstate.json` an toàn

2. **Rate Limiting:**
   - Bot tự động giới hạn 30 tin/phút
   - Tránh gửi tin nhắn quá nhanh

3. **Rủi ro:**
   - Tài khoản Zalo có thể bị khóa
   - API không chính thức có thể ngừng hoạt động bất cứ lúc nào

## 📄 License

MIT

## 🙏 Credits

- [zalo-api-final](https://github.com/hiennguyen270995/zalo-api-final) - Unofficial Zalo API
- [Notion SDK](https://github.com/makenotion/notion-sdk-js) - Official Notion JavaScript SDK
