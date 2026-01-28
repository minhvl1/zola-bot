import { createEntry } from '../notion/database.js';
import { extractLinks } from '../zalo/listener.js';
import { replyMessage } from '../zalo/sender.js';

/**
 * Xử lý lệnh /bot-collect
 * @param {Object} api - Zalo API instance
 * @param {Object} message - Tin nhắn gốc
 * @param {string} args - Arguments của lệnh
 */
export async function handleCollect(api, message, args) {
    try {
        if (!args || args.trim() === '') {
            await replyMessage(
                api,
                message,
                '❌ Vui lòng cung cấp nội dung cần lưu.\n\nVí dụ: /bot-collect Tài liệu quan trọng https://example.com'
            );
            return;
        }

        // Trích xuất links từ nội dung
        const links = extractLinks(args);
        const link = links.length > 0 ? links[0] : null;

        // Tạo title từ 50 ký tự đầu
        const title = args.length > 50
            ? args.substring(0, 50) + '...'
            : args;

        // Lấy thông tin người gửi
        const senderId = message.data.uidFrom || message.fromId || 'Unknown';
        let senderName = senderId;

        try {
            // Thử lấy tên người gửi từ API
            const userInfo = await api.getUserInfo(senderId);
            // API có thể trả về object { [id]: { name: ... } } hoặc trực tiếp { name: ... }
            const name = userInfo[senderId]?.name || userInfo?.name || userInfo?.displayName;
            if (name) {
                senderName = name;
            }
        } catch (err) {
            console.warn('⚠️ Không lấy được tên người gửi (fallback ID):', err.message);
        }

        // Lưu vào Notion
        const entry = await createEntry({
            title: title,
            content: args,
            link: link,
            sender: senderName
        });

        // Gửi confirmation
        let confirmMsg = '✅ Đã lưu thông tin vào Notion!\n\n';
        confirmMsg += `📝 Title: ${title}\n`;
        if (link) {
            confirmMsg += `🔗 Link: ${link}\n`;
        }
        confirmMsg += `\n🔍 ID: ${entry.id.substring(0, 8)}...`;

        await replyMessage(api, message, confirmMsg);

        console.log('✅ Đã xử lý lệnh /bot-collect');
    } catch (error) {
        console.error('❌ Lỗi xử lý /bot-collect:', error);
        await replyMessage(
            api,
            message,
            '❌ Có lỗi xảy ra khi lưu thông tin. Vui lòng thử lại sau.'
        );
    }
}
