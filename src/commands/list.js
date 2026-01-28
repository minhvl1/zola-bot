import { listEntries } from '../notion/database.js';
import { sendLongMessage } from '../zalo/sender.js';

/**
 * Xử lý lệnh /bot-list
 * @param {Object} api - Zalo API instance
 * @param {Object} message - Tin nhắn gốc
 * @param {string} args - Arguments của lệnh (số lượng entries)
 */
export async function handleList(api, message, args) {
    try {
        // Parse số lượng entries cần lấy (mặc định 10)
        const limit = parseInt(args) || 10;

        if (limit < 1 || limit > 50) {
            await sendLongMessage(
                api,
                message.threadId,
                '❌ Số lượng phải từ 1 đến 50.\n\nVí dụ: /bot-list 20'
            );
            return;
        }

        console.log(`📋 Lấy danh sách ${limit} entries...`);
        const entries = await listEntries(limit);

        if (entries.length === 0) {
            await sendLongMessage(
                api,
                message.threadId,
                '📭 Chưa có thông tin nào được lưu.'
            );
            return;
        }

        // Format danh sách
        let listMsg = `📋 DANH SÁCH THÔNG TIN (${entries.length} mục)\n`;
        listMsg += '━━━━━━━━━━━━━━━━━━━━\n\n';

        entries.forEach(entry => {
            listMsg += `${entry.index}. ${entry.title}\n`;
            listMsg += `   🕐 ${entry.timestamp}\n`;
            listMsg += `   🆔 ...${entry.id.slice(-8)}\n\n`;
        });

        listMsg += '━━━━━━━━━━━━━━━━━━━━\n';
        listMsg += '💡 Dùng /bot-get <số thứ tự> để xem chi tiết';

        await sendLongMessage(api, message.threadId, listMsg);

        console.log('✅ Đã xử lý lệnh /bot-list');
    } catch (error) {
        console.error('❌ Lỗi xử lý /bot-list:', error);
        await sendLongMessage(
            api,
            message.threadId,
            '❌ Có lỗi xảy ra khi lấy danh sách. Vui lòng thử lại sau.'
        );
    }
}
