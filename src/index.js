import 'dotenv/config';
import { login } from './zalo/auth.js';
import { setupListener, parseCommand } from './zalo/listener.js';
import { initNotionClient, testConnection } from './notion/client.js';
import { handleCollect } from './commands/collect.js';
import { handleList } from './commands/list.js';
import { handleGet } from './commands/get.js';
import { handleHelp } from './commands/help.js';
import { replyMessage } from './zalo/sender.js';

/**
 * Main function
 */
async function main() {
    console.log('🚀 Zalo → Notion Bot đang khởi động...\n');

    // 1. Kiểm tra environment variables
    if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
        console.error('❌ Thiếu NOTION_API_KEY hoặc NOTION_DATABASE_ID');
        console.error('📝 Vui lòng tạo file .env từ .env.example và điền thông tin');
        process.exit(1);
    }

    // 2. Khởi tạo Notion client
    console.log('📊 Đang kết nối Notion...');
    initNotionClient();
    const notionOk = await testConnection();

    if (!notionOk) {
        console.error('❌ Không thể kết nối Notion. Kiểm tra lại API key và Database ID');
        process.exit(1);
    }

    console.log('');

    // 3. Đăng nhập Zalo
    console.log('🔐 Đang đăng nhập Zalo...');
    const api = await login();

    console.log('');

    // 4. Setup message listener
    setupListener(api, async (message) => {
        const { command, args } = parseCommand(message.data.content);

        // Nếu không phải command, bỏ qua
        if (!command) {
            return;
        }

        // Route commands
        switch (command) {
            case '/bot-collect':
                await handleCollect(api, message, args);
                break;

            case '/bot-list':
                await handleList(api, message, args);
                break;

            case '/bot-get':
                await handleGet(api, message, args);
                break;

            case '/bot-help':
                await handleHelp(api, message);
                break;

            default:
                // Command không hợp lệ
                await replyMessage(
                    api,
                    message,
                    '❓ Lệnh không hợp lệ. Dùng /bot-help để xem hướng dẫn.'
                );
        }
    });

    console.log('\n✅ Bot đã sẵn sàng! Gửi /bot-help trong group để xem hướng dẫn.\n');

    // Keep process alive
    process.on('SIGINT', () => {
        console.log('\n👋 Đang tắt bot...');
        process.exit(0);
    });
}

// Run main
main().catch(error => {
    console.error('💥 Lỗi nghiêm trọng:', error);
    process.exit(1);
});
