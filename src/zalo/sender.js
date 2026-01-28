/**
 * Rate limiter để tránh spam
 */
class RateLimiter {
    constructor(maxPerMinute = 30) {
        this.maxPerMinute = maxPerMinute;
        this.messages = [];
    }

    canSend() {
        const now = Date.now();
        const oneMinuteAgo = now - 60000;

        // Xóa tin nhắn cũ hơn 1 phút
        this.messages = this.messages.filter(time => time > oneMinuteAgo);

        // Kiểm tra có vượt giới hạn không
        return this.messages.length < this.maxPerMinute;
    }

    recordSend() {
        this.messages.push(Date.now());
    }
}

const rateLimiter = new RateLimiter(
    parseInt(process.env.MAX_MESSAGES_PER_MINUTE) || 30
);

/**
 * Gửi tin nhắn vào group
 * @param {Object} api - Zalo API instance
 * @param {string} threadId - ID của group
 * @param {string} message - Nội dung tin nhắn
 * @param {Object} options - Tùy chọn (quote, mention, etc.)
 */
export async function sendMessage(api, threadId, message, options = {}) {
    // Kiểm tra rate limit
    if (!rateLimiter.canSend()) {
        console.warn('⚠️  Rate limit: Đang gửi tin nhắn quá nhanh, chờ 1 phút...');
        await sleep(60000);
    }

    try {
        const payload = {
            msg: message,
            ...options
        };

        await api.sendMessage(payload, threadId, 1); // 1 = ThreadType.Group
        rateLimiter.recordSend();

        console.log('✅ Đã gửi tin nhắn');
    } catch (error) {
        console.error('❌ Lỗi gửi tin nhắn:', error.message);
        throw error;
    }
}

/**
 * Reply tin nhắn cụ thể
 * @param {Object} api - Zalo API instance
 * @param {Object} originalMessage - Tin nhắn gốc
 * @param {string} replyText - Nội dung reply
 */
export async function replyMessage(api, originalMessage, replyText) {
    await sendMessage(
        api,
        originalMessage.threadId,
        replyText,
        { quote: originalMessage.data }
    );
}

/**
 * Gửi tin nhắn dài (tự động chia nhỏ nếu quá dài)
 * @param {Object} api - Zalo API instance
 * @param {string} threadId - ID của group
 * @param {string} longMessage - Tin nhắn dài
 * @param {number} maxLength - Độ dài tối đa mỗi tin
 */
export async function sendLongMessage(api, threadId, longMessage, maxLength = 2000) {
    if (longMessage.length <= maxLength) {
        await sendMessage(api, threadId, longMessage);
        return;
    }

    // Chia tin nhắn thành nhiều phần
    const chunks = [];
    let currentChunk = '';
    const lines = longMessage.split('\n');

    for (const line of lines) {
        if ((currentChunk + line + '\n').length > maxLength) {
            if (currentChunk) {
                chunks.push(currentChunk.trim());
            }
            currentChunk = line + '\n';
        } else {
            currentChunk += line + '\n';
        }
    }

    if (currentChunk) {
        chunks.push(currentChunk.trim());
    }

    // Gửi từng phần
    for (let i = 0; i < chunks.length; i++) {
        const prefix = chunks.length > 1 ? `[${i + 1}/${chunks.length}]\n` : '';
        await sendMessage(api, threadId, prefix + chunks[i]);

        // Delay giữa các tin nhắn
        if (i < chunks.length - 1) {
            await sleep(1000);
        }
    }
}

/**
 * Sleep helper
 * @param {number} ms - Milliseconds
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
