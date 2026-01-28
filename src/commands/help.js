import { sendLongMessage } from '../zalo/sender.js';

/**
 * Xử lý lệnh /bot-help
 * @param {Object} api - Zalo API instance
 * @param {Object} message - Tin nhắn gốc
 */
export async function handleHelp(api, message) {
    const helpMsg = `
🤖 HƯỚNG DẪN SỬ DỤNG BOT

━━━━━━━━━━━━━━━━━━━━

📝 LƯU THÔNG TIN
/bot-collect <nội dung>

Lưu thông tin vào Notion. Bot sẽ tự động trích xuất link nếu có.

Ví dụ:
/bot-collect Tài liệu React https://react.dev

━━━━━━━━━━━━━━━━━━━━

📋 XEM DANH SÁCH
/bot-list [số lượng]

Hiển thị danh sách thông tin đã lưu (mặc định 10 mục, tối đa 50).

Ví dụ:
/bot-list
/bot-list 20

━━━━━━━━━━━━━━━━━━━━

🔍 XEM CHI TIẾT
/bot-get <số thứ tự hoặc ID>

Xem chi tiết một thông tin cụ thể.

Ví dụ:
/bot-get 1
/bot-get abc12345

━━━━━━━━━━━━━━━━━━━━

❓ TRỢ GIÚP
/bot-help

Hiển thị hướng dẫn này.

━━━━━━━━━━━━━━━━━━━━

💡 Mẹo: Tất cả dữ liệu được lưu trong Notion database và có thể truy cập qua web!
    `.trim();

    await sendLongMessage(api, message.threadId, helpMsg);
    console.log('✅ Đã xử lý lệnh /bot-help');
}
