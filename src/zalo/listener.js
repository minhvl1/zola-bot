import { ThreadType } from 'zalo-api-final';

/**
 * Setup message listener cho Zalo group
 * @param {Object} api - Zalo API instance
 * @param {Function} onMessage - Callback khi nhận tin nhắn
 */
export function setupListener(api, onMessage) {
    const targetGroupId = process.env.TARGET_GROUP_ID;

    api.listener.on('message', async (message) => {
        try {
            console.log('DEBUG: Raw message:', {
                type: message.type,
                threadId: message.threadId,
                isSelf: message.isSelf,
                content: message.data?.content,
                msgType: message.data?.msgType
            });

            // Chỉ xử lý tin nhắn từ group
            if (message.type !== ThreadType.Group) {
                console.log(`DEBUG: Bỏ qua do không phải group message (type=${message.type})`);
                return;
            }

            // Nếu có TARGET_GROUP_ID, chỉ xử lý group đó
            if (targetGroupId && message.threadId !== targetGroupId) {
                console.log(`DEBUG: Bỏ qua do sai group ID`);
                return;
            }

            // Bỏ qua tin nhắn của chính bot
            if (message.isSelf) {
                console.log(`DEBUG: Bỏ qua do message.isSelf=true`);
                return;
            }

            // Xử lý nội dung tin nhắn
            let content = message.data.content;
            console.log('DEBUG: Original content type:', typeof content);

            // Nếu content là object (ví dụ link preview), cố gắng trích xuất text
            if (typeof content !== 'string') {
                console.log('DEBUG: Content is object, trying to extract command/text:', JSON.stringify(content));

                let extractedText = null;
                // Các trường có thể chứa link
                const extractedLink = content?.href || content?.url || content?.link || content?.thumb;

                // 1. Tìm chuỗi lệnh trong object content (ưu tiên description, caption, params)
                const keysToCheck = ['description', 'params', 'caption', 'body', 'text', 'title'];

                for (const key of keysToCheck) {
                    if (content[key] && typeof content[key] === 'string' && content[key].trim().startsWith('/')) {
                        extractedText = content[key];
                        break;
                    }
                }

                // Nếu chưa tìm thấy command, thử tìm value string bất kỳ bắt đầu bằng /
                if (!extractedText) {
                    for (const key in content) {
                        const val = content[key];
                        if (typeof val === 'string' && val.trim().startsWith('/')) {
                            extractedText = val;
                            break;
                        }
                    }
                }

                if (extractedText) {
                    // Nếu tìm thấy text lệnh
                    content = extractedText;
                    // Nếu có link trong object mà chưa có trong text lệnh, nối thêm vào
                    if (extractedLink && typeof extractedLink === 'string' && !content.includes(extractedLink)) {
                        content += ' ' + extractedLink;
                    }
                } else if (content && content.title) {
                    // Trường hợp tin nhắn là link preview thuần túy (không tìm thấy lệnh)
                    content = `${content.title} ${extractedLink || ''}`;
                } else if (content && typeof content === 'object') {
                    // Fallback
                    content = JSON.stringify(content);
                }
            }

            console.log('DEBUG: Processed content:', content);
            console.log('DEBUG: Processed content type:', typeof content);

            if (!content || typeof content !== 'string') {
                console.log(`DEBUG: Bỏ qua do content không hợp lệ`);
                return;
            }

            // Log tin nhắn nhận được
            console.log(`📨 Nhận tin nhắn từ group ${message.threadId}:`);
            console.log(`   Người gửi: ${message.data.uidFrom || message.fromId}`);
            console.log(`   Nội dung: ${content}`);
            console.log(`   Loại: ${message.data.msgType}`);

            // Parse command từ content đã xử lý
            const { command, args } = parseCommand(content);

            if (!command) return;

            // Route commands (giữ nguyên logic route, truyền content mới vào handler nếu cần nhưng ở đây ta parse lại args từ content)

            // Gọi callback với message đã được enrich content (hoặc đơn giản là parse ở đây)
            // Tuy nhiên setupListener nhận callback, ta nên chỉnh lại cách gọi callback hoặc sửa parseCommand trong callback

            // Vì callback bên `index.js` gọi `parseCommand(message.data.content)`, ta cần gán lại content cho message.data để downstream logic hoạt động đúng
            message.data.content = content;

            // Gọi callback
            await onMessage(message);

        } catch (error) {
            console.error('❌ Lỗi xử lý tin nhắn:', error);
        }
    });

    // Bắt đầu lắng nghe
    api.listener.start();
    console.log('👂 Bot đang lắng nghe tin nhắn...');

    if (targetGroupId) {
        console.log(`🎯 Chỉ xử lý group: ${targetGroupId}`);
    } else {
        console.log('🌐 Xử lý tất cả groups');
    }
}

/**
 * Parse tin nhắn để lấy command và arguments
 * @param {string} content - Nội dung tin nhắn
 * @returns {Object} { command, args }
 */
export function parseCommand(content) {
    const trimmed = content.trim();

    // Kiểm tra có phải command không (bắt đầu bằng /)
    if (!trimmed.startsWith('/')) {
        return { command: null, args: '' };
    }

    // Tách command và args
    const parts = trimmed.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1).join(' ');

    return { command, args };
}

/**
 * Trích xuất links từ tin nhắn
 * @param {string} content - Nội dung tin nhắn
 * @returns {Array<string>} Danh sách links
 */
export function extractLinks(content) {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const matches = content.match(urlRegex);
    return matches || [];
}
