# Setup Notion Integration

Hướng dẫn tạo Notion integration và database để bot có thể lưu dữ liệu.

## Bước 1: Tạo Notion Integration

### 1.1. Truy Cập Notion Developers

Mở: https://www.notion.so/my-integrations

### 1.2. Tạo Integration Mới

1. Click **"+ New integration"**
2. Điền thông tin:
   - **Name:** `Zalo Bot` (hoặc tên bất kỳ)
   - **Associated workspace:** Chọn workspace của bạn
   - **Type:** Internal integration
3. Click **"Submit"**

### 1.3. Lấy API Key

1. Sau khi tạo, bạn sẽ thấy **"Internal Integration Secret"**
2. Click **"Show"** → **"Copy"**
3. Lưu vào file `.env`:

```env
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> [!CAUTION]
> **Bảo mật API Key**
> - KHÔNG share API key với ai
> - KHÔNG commit vào Git
> - Nếu bị lộ, regenerate ngay

## Bước 2: Tạo Notion Database

### 2.1. Tạo Database Mới

1. Mở Notion workspace
2. Tạo page mới (hoặc dùng page có sẵn)
3. Gõ `/database` → chọn **"Table - Inline"**
4. Đặt tên database: **"Zalo Bot Data"** (hoặc tên bất kỳ)

### 2.2. Tạo Properties

Database cần có **chính xác** các properties sau:

| Property Name | Type | Mô tả |
|---------------|------|-------|
| `Title` | Title | Tiêu đề (mặc định có sẵn) |
| `Content` | Rich Text | Nội dung đầy đủ |
| `Link` | URL | Link được trích xuất |
| `Sender` | Rich Text | ID người gửi |
| `Timestamp` | Date | Thời gian lưu |

**Cách thêm property:**
1. Click **"+"** ở header table
2. Chọn type (Rich Text, URL, Date)
3. Đặt tên chính xác như bảng trên

### 2.3. Lấy Database ID

**Cách 1: Từ URL**

1. Mở database trong Notion
2. URL có dạng:
   ```
   https://www.notion.so/workspace/abc123def456?v=xyz
   ```
3. Database ID là phần `abc123def456` (32 ký tự)
4. Lưu vào `.env`:

```env
NOTION_DATABASE_ID=abc123def456789012345678901234
```

**Cách 2: Share Link**

1. Click **"Share"** ở góc trên database
2. Copy link
3. Database ID nằm giữa `notion.so/` và `?v=`

### 2.4. Share Database Với Integration

> [!IMPORTANT]
> **Bước quan trọng nhất**
> Nếu không share, bot sẽ không thể truy cập database!

1. Mở database
2. Click **"•••"** (menu) ở góc trên
3. Chọn **"Connections"** → **"Connect to"**
4. Tìm và chọn integration bạn vừa tạo (ví dụ: "Zalo Bot")
5. Click **"Confirm"**

Bạn sẽ thấy integration xuất hiện trong danh sách connections.

## Bước 3: Verify Setup

### 3.1. Kiểm Tra File .env

File `.env` phải có:

```env
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_DATABASE_ID=abc123def456789012345678901234
```

### 3.2. Test Kết Nối

Chạy bot để test:

```bash
npm start
```

Nếu thành công, bạn sẽ thấy:

```
📊 Đang kết nối Notion...
✅ Kết nối Notion thành công
```

Nếu lỗi:

```
❌ Lỗi kết nối Notion: ...
```

→ Kiểm tra lại API key, Database ID, và connections

## Database Schema Template

Nếu muốn tạo nhanh, copy template này:

### Properties

```
Title          | Title
Content        | Rich Text
Link           | URL
Sender         | Rich Text
Timestamp      | Date
```

### Views (Optional)

Bạn có thể tạo các views để xem dữ liệu dễ hơn:

**1. Timeline View**
- Group by: Timestamp
- Sort: Timestamp (descending)

**2. By Sender View**
- Group by: Sender
- Sort: Timestamp (descending)

**3. Links Only View**
- Filter: Link is not empty
- Show: Title, Link, Timestamp

## Troubleshooting

### Lỗi "Could not find database"

**Nguyên nhân:** Database chưa được share với integration

**Giải pháp:**
1. Mở database
2. Connections → Connect to → Chọn integration
3. Confirm

### Lỗi "Unauthorized"

**Nguyên nhân:** API key không hợp lệ

**Giải pháp:**
1. Verify API key trong `.env`
2. Regenerate API key nếu cần
3. Update lại `.env`

### Lỗi "Invalid property"

**Nguyên nhân:** Tên property không khớp hoặc type sai

**Giải pháp:**
1. Kiểm tra tên properties chính xác: `Title`, `Content`, `Link`, `Sender`, `Timestamp`
2. Verify type của từng property
3. Rename nếu sai

### Database Không Nhận Dữ Liệu

**Checklist:**
- ✅ API key đúng
- ✅ Database ID đúng
- ✅ Database đã share với integration
- ✅ Properties có đúng tên và type
- ✅ Bot đã restart sau khi update `.env`

## Advanced: Multiple Databases

Nếu muốn dùng nhiều databases (ví dụ: 1 database cho mỗi group):

1. Tạo nhiều databases với cùng schema
2. Lấy ID của từng database
3. Modify code để route theo `threadId`

## Next Steps

Sau khi setup Notion xong:
1. [Deploy lên Railway](DEPLOY_RAILWAY.md)
2. Test bot trong Zalo group
