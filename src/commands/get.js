import { getEntry, listEntries } from '../notion/database.js';
import { sendLongMessage } from '../zalo/sender.js';

/**
 * Xử lý lệnh /bot-get
 * @param {Object} api - Zalo API instance
 * @param {Object} message - Tin nhắn gốc
 * @param {string} args - Arguments của lệnh (index hoặc ID)
 */
export async function handleGet(api, message, args) {
    try {
        if (!args || args.trim() === '') {
            await sendLongMessage(
                api,
                message.threadId,
                '❌ Vui lòng cung cấp số thứ tự hoặc ID.\n\nVí dụ:\n- /bot-get 1\n- /bot-get abc123'
            );
            return;
        }

        let pageId;
        const input = args.trim();

        // Kiểm tra xem input là số (index) hay ID
        if (/^\d+$/.test(input)) {
            // Input là số thứ tự
            const index = parseInt(input);
            console.log(`🔍 Lấy entry theo index: ${index}`);

            // Lấy danh sách để map index -> pageId
            const entries = await listEntries(50);
            const entry = entries.find(e => e.index === index);

            if (!entry) {
                await sendLongMessage(
                    api,
                    message.threadId,
                    `❌ Không tìm thấy mục số ${index}.\n\nDùng /bot-list để xem danh sách.`
                );
                return;
            }

            pageId = entry.id;
        } else {
            // Input là ID (hoặc partial ID)
            const isFullId = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(input);

            if (isFullId) {
                pageId = input;
                console.log(`🔍 Lấy entry theo Full ID: ${pageId}`);
            } else {
                console.log(`🔍 Tìm kiếm entry theo Partial ID: ${input}`);
                // Nếu là partial ID, cần tìm trong list recent entries
                const entries = await listEntries(50);

                // Tìm kiếm ưu tiên suffix (vì hiển thị mới dùng suffix) sau đó đến prefix
                const matches = entries.filter(e =>
                    e.id.toLowerCase().endsWith(input.toLowerCase()) ||
                    e.id.toLowerCase().startsWith(input.toLowerCase()) ||
                    e.id.replace(/-/g, '').toLowerCase().includes(input.toLowerCase())
                );

                if (matches.length === 0) {
                    await sendLongMessage(
                        api,
                        message.threadId,
                        `❌ Không tìm thấy thông tin nào chứa ID "${input}".\n\nDùng /bot-list để xem danh sách.`
                    );
                    return;
                } else if (matches.length > 1) {
                    await sendLongMessage(
                        api,
                        message.threadId,
                        `⚠️ Có ${matches.length} mục khớp với ID "${input}".\n\nVui lòng nhập dài hơn hoặc dùng số thứ tự (/bot-get 1).`
                    );
                    return;
                }

                pageId = matches[0].id;
                console.log(`✅ Đã map Partial ID "${input}" -> ${pageId}`);
            }
        }

        // Lấy chi tiết entry
        const entry = await getEntry(pageId);

        // Format chi tiết
        let detailMsg = '📄 CHI TIẾT THÔNG TIN\n';
        detailMsg += '━━━━━━━━━━━━━━━━━━━━\n\n';
        detailMsg += `📝 ${entry.title}\n\n`;
        detailMsg += `💬 Nội dung:\n${entry.content}\n\n`;

        if (entry.link) {
            detailMsg += `🔗 Link: ${entry.link}\n\n`;
        }

        detailMsg += `👤 Người lưu: ${entry.sender}\n`;
        detailMsg += `🕐 Thời gian: ${entry.timestamp}\n\n`;

        await sendLongMessage(api, message.threadId, detailMsg);

        console.log('✅ Đã xử lý lệnh /bot-get');
    } catch (error) {
        console.error('❌ Lỗi xử lý /bot-get:', error);

        if (error.message.includes('Could not find page')) {
            await sendLongMessage(
                api,
                message.threadId,
                '❌ Không tìm thấy thông tin với ID này.\n\nDùng /bot-list để xem danh sách.'
            );
        } else {
            await sendLongMessage(
                api,
                message.threadId,
                '❌ Có lỗi xảy ra khi lấy thông tin. Vui lòng thử lại sau.'
            );
        }
    }
}
