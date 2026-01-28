# Setup Zalo Credentials

Hướng dẫn lấy credentials để bot có thể đăng nhập Zalo.

> [!WARNING]
> **Sử dụng tài khoản phụ**
> - KHÔNG dùng tài khoản Zalo chính
> - Tài khoản có thể bị khóa do vi phạm điều khoản
> - Tạo tài khoản Zalo mới chỉ để chạy bot

## Phương Pháp 1: Đăng Nhập QR Code (Khuyên Dùng)

Đây là cách đơn giản và an toàn nhất.

### Bước 1: Chạy Bot Lần Đầu

```bash
npm start
```

### Bước 2: Quét QR Code

Bot sẽ hiển thị QR code trong terminal:

```
🔐 Đang đăng nhập Zalo bằng QR code...
📱 Vui lòng mở Zalo trên điện thoại và quét mã QR

[QR CODE hiển thị ở đây]
```

### Bước 3: Mở Zalo Trên Điện Thoại

1. Mở app Zalo
2. Vào **Cá nhân** (tab cuối cùng)
3. Chọn **QR Code** (icon ở góc trên)
4. Quét mã QR trên terminal

### Bước 4: Xác Nhận

Sau khi quét thành công:
- Bot sẽ tự động lưu session vào file `appstate.json`
- Lần sau không cần quét lại
- Xóa file `appstate.json` nếu muốn đăng nhập lại

## Phương Pháp 2: Sử Dụng AppState (Nâng Cao)

Nếu bạn đã có `appstate.json` từ trước hoặc muốn deploy lên server.

### Lấy AppState Từ Browser

1. **Đăng nhập Zalo Web:**
   - Truy cập: https://chat.zalo.me/
   - Đăng nhập bằng tài khoản phụ

2. **Mở DevTools:**
   - Nhấn `F12` hoặc `Cmd+Option+I` (Mac)
   - Chọn tab **Console**

3. **Chạy Script:**
   ```javascript
   copy(JSON.stringify(
     document.cookie.split('; ').reduce((acc, cookie) => {
       const [key, value] = cookie.split('=');
       acc[key] = value;
       return acc;
     }, {})
   ))
   ```

4. **Lưu Vào File:**
   - Paste vào file `appstate.json` trong project root
   - Format lại cho đẹp (optional)

### Sử Dụng AppState

Bot sẽ tự động detect và dùng `appstate.json` nếu file tồn tại.

## Environment Variables

Không cần set `ZALO_APP_STATE` trong `.env` nếu dùng QR code hoặc file `appstate.json`.

Chỉ cần set nếu muốn lưu appState trong environment variable (Railway, Heroku):

```env
ZALO_APP_STATE={"cookie1":"value1","cookie2":"value2",...}
```

## Target Group ID (Optional)

Nếu muốn bot chỉ hoạt động trong 1 group cụ thể:

### Cách 1: Lấy Từ Zalo Web

1. Mở group trên Zalo Web
2. URL sẽ có dạng: `https://chat.zalo.me/g/xxxxx`
3. Copy phần `xxxxx` → đó là Group ID

### Cách 2: Để Bot Log

1. Để trống `TARGET_GROUP_ID` trong `.env`
2. Chạy bot
3. Gửi tin nhắn trong group
4. Xem logs, bot sẽ in ra `threadId`
5. Copy `threadId` vào `TARGET_GROUP_ID`

```env
TARGET_GROUP_ID=1234567890123456789
```

## Troubleshooting

### QR Code Không Hiển Thị

**Nguyên nhân:** Terminal không hỗ trợ hiển thị QR

**Giải pháp:**
- Dùng terminal khác (iTerm2, Hyper, Windows Terminal)
- Hoặc dùng phương pháp AppState

### Lỗi "Invalid AppState"

**Nguyên nhân:** AppState hết hạn hoặc không hợp lệ

**Giải pháp:**
1. Xóa file `appstate.json`
2. Đăng nhập lại bằng QR code

### Tài Khoản Bị Checkpoint

**Triệu chứng:** Zalo yêu cầu xác minh danh tính

**Giải pháp:**
1. Xác minh trên app Zalo (điện thoại)
2. Đăng nhập lại bot bằng QR code
3. Nếu vẫn bị, dùng tài khoản khác

### Bot Bị Ngắt Kết Nối

**Nguyên nhân:** Mở Zalo Web trên browser trong khi bot đang chạy

**Giải pháp:**
- Chỉ dùng 1 session tại 1 thời điểm
- Đóng Zalo Web khi bot đang chạy
- Hoặc ngược lại

## Bảo Mật

> [!CAUTION]
> **Bảo vệ AppState**
> - File `appstate.json` chứa thông tin đăng nhập
> - KHÔNG commit vào Git (đã có trong `.gitignore`)
> - KHÔNG share với người khác
> - Xóa khi không dùng nữa

## Next Steps

Sau khi setup Zalo xong:
1. [Setup Notion](SETUP_NOTION.md)
2. [Deploy lên Railway](DEPLOY_RAILWAY.md)
