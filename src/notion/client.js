import { Client } from '@notionhq/client';

let notionClient = null;

/**
 * Khởi tạo Notion client
 * @returns {Client} Notion client instance
 */
export function initNotionClient() {
    if (notionClient) {
        return notionClient;
    }

    const apiKey = process.env.NOTION_API_KEY;

    if (!apiKey) {
        throw new Error('❌ Thiếu NOTION_API_KEY trong environment variables');
    }

    notionClient = new Client({
        auth: apiKey
    });

    console.log('✅ Đã khởi tạo Notion client');
    return notionClient;
}

/**
 * Lấy Notion client instance
 * @returns {Client}
 */
export function getNotionClient() {
    if (!notionClient) {
        return initNotionClient();
    }
    return notionClient;
}

/**
 * Test kết nối Notion
 * @returns {Promise<boolean>}
 */
export async function testConnection() {
    try {
        const client = getNotionClient();
        const databaseId = process.env.NOTION_DATABASE_ID;

        if (!databaseId) {
            throw new Error('❌ Thiếu NOTION_DATABASE_ID trong environment variables');
        }

        // Thử query database
        await client.databases.retrieve({ database_id: databaseId });
        console.log('✅ Kết nối Notion thành công');
        return true;
    } catch (error) {
        console.error('❌ Lỗi kết nối Notion:', error.message);
        return false;
    }
}
