# Local Testing Guide

Hướng dẫn test bot trên máy local trước khi deploy lên Railway.

## 📋 Yêu Cầu

- ✅ Node.js >= 18.0.0 đã cài đặt
- ✅ Tài khoản Zalo phụ (không dùng tài khoản chính)
- ✅ Notion account với integration và database đã setup

## 🚀 Bước 1: Install Dependencies

```bash
cd /Users/minhvu/Documents/zalo-notion-bot
npm install
```

**Verify installation:**
```bash
npm list --depth=0
```

Phải thấy:
- `zalo-api-final`
- `@notionhq/client`
- `dotenv`

## 🔧 Bước 2: Setup Notion

### 2.1. Tạo Notion Integration

1. Truy cập: https://www.notion.so/my-integrations
2. Click **"+ New integration"**
3. Điền:
   - Name: `Zalo Bot Test`
   - Workspace: Chọn workspace của bạn
   - Type: Internal
4. Click **"Submit"**
5. Copy **"Internal Integration Secret"** (bắt đầu bằng `secret_`)

### 2.2. Tạo Notion Database

1. Mở Notion → tạo page mới
2. Gõ `/database` → chọn **"Table - Inline"**
3. Đặt tên: **"Zalo Bot Test Data"**

### 2.3. Thêm Properties

Click **"+"** để thêm properties (chính xác tên và type):

| Property Name | Type | Required |
|---------------|------|----------|
| `Title` | Title | ✅ (có sẵn) |
| `Content` | Rich Text | ✅ |
| `Link` | URL | ✅ |
| `Sender` | Rich Text | ✅ |
| `Timestamp` | Date | ✅ |

### 2.4. Share Database

1. Click **"•••"** (menu) ở góc trên database
2. **"Connections"** → **"Connect to"**
3. Chọn integration **"Zalo Bot Test"**
4. Click **"Confirm"**

### 2.5. Lấy Database ID

**Từ URL:**
```
https://www.notion.so/workspace/abc123def456?v=xyz
                              ↑ Database ID
```

Copy phần `abc123def456` (32 ký tự)

## ⚙️ Bước 3: Configure Environment

### 3.1. Tạo File .env

```bash
cp .env.example .env
```

### 3.2. Điền Thông Tin

Mở file `.env` và điền:

```env
# Notion Configuration (BẮT BUỘC)
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_DATABASE_ID=abc123def456789012345678901234

# Bot Configuration (TÙY CHỌN)
TARGET_GROUP_ID=
MAX_MESSAGES_PER_MINUTE=30
```

**Lưu ý:**
- `NOTION_API_KEY`: Từ bước 2.1
- `NOTION_DATABASE_ID`: Từ bước 2.5
- `TARGET_GROUP_ID`: Để trống để test (sẽ lấy sau)

## 🎯 Bước 4: Test Notion Connection

Trước khi test Zalo, verify Notion hoạt động:

### 4.1. Tạo Test Script

Tạo file `test-notion.js`:

```javascript
import 'dotenv/config';
import { initNotionClient, testConnection } from './src/notion/client.js';
import { createEntry, listEntries } from './src/notion/database.js';

async function test() {
    console.log('🧪 Testing Notion connection...\n');
    
    // Test connection
    initNotionClient();
    const ok = await testConnection();
    
    if (!ok) {
        console.error('❌ Connection failed!');
        process.exit(1);
    }
    
    // Test create entry
    console.log('\n📝 Creating test entry...');
    const entry = await createEntry({
        title: 'Test Entry',
        content: 'This is a test from local machine',
        link: 'https://example.com',
        sender: 'test-user'
    });
    console.log('✅ Created:', entry.id);
    
    // Test list entries
    console.log('\n📋 Listing entries...');
    const entries = await listEntries(5);
    console.log(`✅ Found ${entries.length} entries`);
    entries.forEach(e => {
        console.log(`   ${e.index}. ${e.title}`);
    });
    
    console.log('\n✅ All tests passed!');
}

test().catch(console.error);
```

### 4.2. Chạy Test

```bash
node test-notion.js
```

**Kết quả mong đợi:**
```
🧪 Testing Notion connection...
✅ Đã khởi tạo Notion client
✅ Kết nối Notion thành công

📝 Creating test entry...
✅ Created: abc123...

📋 Listing entries...
✅ Found 1 entries
   1. Test Entry

✅ All tests passed!
```

**Nếu lỗi:**
- Check `NOTION_API_KEY` và `NOTION_DATABASE_ID` trong `.env`
- Verify database đã share với integration
- Verify properties đúng tên và type

## 📱 Bước 5: Đăng Nhập Zalo

### 5.1. Chuẩn Bị

- ✅ Tài khoản Zalo phụ đã đăng nhập trên điện thoại
- ✅ Điện thoại có camera để quét QR
- ✅ Terminal đủ lớn để hiển thị QR code

### 5.2. Chạy Bot Lần Đầu

```bash
npm start
```

### 5.3. Quét QR Code

Bot sẽ hiển thị:
```
🚀 Zalo → Notion Bot đang khởi động...

📊 Đang kết nối Notion...
✅ Kết nối Notion thành công

🔐 Đang đăng nhập Zalo...
🔐 Đang đăng nhập Zalo bằng QR code...
📱 Vui lòng mở Zalo trên điện thoại và quét mã QR

[QR CODE hiển thị ở đây]
```

**Trên điện thoại:**
1. Mở Zalo
2. Vào **Cá nhân** (tab cuối)
3. Chọn **QR Code** (icon góc trên)
4. Quét mã QR trên terminal

### 5.4. Xác Nhận Đăng Nhập

Sau khi quét thành công:
```
✅ Đăng nhập thành công!
💾 Đã lưu appState

👂 Bot đang lắng nghe tin nhắn...
✅ Bot đã sẵn sàng! Gửi /bot-help trong group để xem hướng dẫn.
```

Bot sẽ tạo file `appstate.json` → lần sau không cần quét lại.

## 🧪 Bước 6: Test Bot Commands

### 6.1. Tạo/Join Test Group

1. Tạo group Zalo mới (hoặc dùng group có sẵn)
2. Thêm tài khoản bot vào group
3. Verify bot đã join

### 6.2. Lấy Group ID (Optional)

Gửi bất kỳ tin nhắn nào trong group, xem logs:

```
📨 Nhận tin nhắn từ group 1234567890123456789:
   Người gửi: 9876543210
   Nội dung: test
```

Copy `threadId` → thêm vào `.env`:
```env
TARGET_GROUP_ID=1234567890123456789
```

Restart bot: `Ctrl+C` → `npm start`

### 6.3. Test Commands

**Test 1: Help Command**
```
Gửi: /bot-help
Mong đợi: Bot reply với hướng dẫn sử dụng
```

**Test 2: Collect Command**
```
Gửi: /bot-collect Tài liệu React https://react.dev
Mong đợi: 
  ✅ Đã lưu thông tin vào Notion!
  📝 Title: Tài liệu React https://react.dev
  🔗 Link: https://react.dev
  🔍 ID: abc12345...
```

**Verify trong Notion:**
- Mở database
- Thấy entry mới với đúng thông tin

**Test 3: List Command**
```
Gửi: /bot-list
Mong đợi: Danh sách các entries đã lưu
```

**Test 4: Get Command**
```
Gửi: /bot-get 1
Mong đợi: Chi tiết entry đầu tiên
```

**Test 5: Invalid Command**
```
Gửi: /bot-invalid
Mong đợi: ❓ Lệnh không hợp lệ. Dùng /bot-help để xem hướng dẫn.
```

### 6.4. Test Edge Cases

**Empty collect:**
```
Gửi: /bot-collect
Mong đợi: ❌ Vui lòng cung cấp nội dung cần lưu.
```

**Invalid list count:**
```
Gửi: /bot-list 100
Mong đợi: ❌ Số lượng phải từ 1 đến 50.
```

**Invalid get index:**
```
Gửi: /bot-get 999
Mong đợi: ❌ Không tìm thấy mục số 999.
```

## 📊 Bước 7: Monitor Logs

Trong khi test, xem logs trong terminal:

**Logs bình thường:**
```
📨 Nhận tin nhắn từ group 123...:
   Người gửi: 987...
   Nội dung: /bot-collect Test
✅ Đã tạo entry trong Notion: abc123...
✅ Đã gửi tin nhắn
✅ Đã xử lý lệnh /bot-collect
```

**Logs lỗi:**
```
❌ Lỗi xử lý /bot-collect: ...
❌ Lỗi tạo entry: ...
```

## 🐛 Troubleshooting

### Bot Không Nhận Tin Nhắn

**Checklist:**
- [ ] Bot đã đăng nhập thành công?
- [ ] Bot đã join group?
- [ ] `TARGET_GROUP_ID` đúng (hoặc để trống)?
- [ ] Tin nhắn có bắt đầu bằng `/`?

**Debug:**
```bash
# Xem logs chi tiết
npm start
# Gửi tin nhắn → xem có log "📨 Nhận tin nhắn" không
```

### Lỗi Notion API

**Lỗi: "Could not find database"**
- Database chưa share với integration
- Vào database → Connections → Connect to integration

**Lỗi: "Unauthorized"**
- API key sai
- Regenerate API key → update `.env`

**Lỗi: "Invalid property"**
- Property name hoặc type sai
- Verify chính xác: `Title`, `Content`, `Link`, `Sender`, `Timestamp`

### Zalo Bị Checkpoint

**Triệu chứng:**
- Không đăng nhập được
- Zalo yêu cầu xác minh

**Giải pháp:**
1. Xác minh trên app Zalo (điện thoại)
2. Xóa `appstate.json`
3. Đăng nhập lại: `npm start`

### Rate Limiting

**Triệu chứng:**
```
⚠️  Rate limit: Đang gửi tin nhắn quá nhanh, chờ 1 phút...
```

**Bình thường** - bot tự động chờ. Nếu muốn tăng limit:
```env
MAX_MESSAGES_PER_MINUTE=50
```

## ✅ Checklist Hoàn Thành

Trước khi deploy, verify tất cả:

- [ ] ✅ Notion connection thành công
- [ ] ✅ Zalo login thành công (có `appstate.json`)
- [ ] ✅ `/bot-help` hoạt động
- [ ] ✅ `/bot-collect` lưu vào Notion
- [ ] ✅ `/bot-list` hiển thị danh sách
- [ ] ✅ `/bot-get` lấy chi tiết
- [ ] ✅ Invalid commands show error
- [ ] ✅ Logs không có lỗi nghiêm trọng

## 🚀 Next Steps

Sau khi test local thành công:

1. **Cleanup test data** (optional):
   - Xóa test entries trong Notion
   - Hoặc tạo database mới cho production

2. **Prepare for deployment:**
   ```bash
   # Init git
   git init
   git add .
   git commit -m "Initial commit"
   
   # Push to GitHub
   git remote add origin https://github.com/YOUR_USERNAME/zalo-notion-bot.git
   git push -u origin main
   ```

3. **Deploy to Railway:**
   - Follow [docs/DEPLOY_RAILWAY.md](DEPLOY_RAILWAY.md)
   - Upload `appstate.json` content as environment variable

## 📝 Notes

**Lưu file `appstate.json` an toàn:**
- Backup ở nơi an toàn (password manager)
- Cần khi deploy lên Railway
- Xóa khi không dùng nữa

**Stop bot:**
```bash
Ctrl+C
```

**Restart bot:**
```bash
npm start
```

**Clear session (đăng nhập lại):**
```bash
rm appstate.json
npm start
```
