import { getNotionClient } from './client.js';

const DATABASE_ID = process.env.NOTION_DATABASE_ID;

/**
 * Tạo entry mới trong Notion database
 * @param {Object} data - { title, content, link, sender }
 * @returns {Promise<Object>} Created page
 */
export async function createEntry(data) {
    const client = getNotionClient();

    try {
        const response = await client.pages.create({
            parent: {
                database_id: DATABASE_ID
            },
            properties: {
                // Title property
                'Title': {
                    title: [
                        {
                            text: {
                                content: data.title || 'Untitled'
                            }
                        }
                    ]
                },
                // Content property (rich_text)
                'Content': {
                    rich_text: [
                        {
                            text: {
                                content: data.content || ''
                            }
                        }
                    ]
                },
                // Link property (url)
                'Link': {
                    url: data.link || null
                },
                // Sender property (rich_text)
                'Sender': {
                    rich_text: [
                        {
                            text: {
                                content: data.sender || 'Unknown'
                            }
                        }
                    ]
                },
                // Timestamp property (date) - tự động lấy thời gian hiện tại
                'Timestamp': {
                    date: {
                        start: new Date().toISOString()
                    }
                }
            }
        });

        // Cập nhật cột ID (Yêu cầu DB có cột text tên "ID")
        try {
            await client.pages.update({
                page_id: response.id,
                properties: {
                    'ID': {
                        rich_text: [
                            {
                                text: {
                                    content: response.id
                                }
                            }
                        ]
                    }
                }
            });
            console.log('✅ Đã cập nhật cột ID trong Notion');
        } catch (updateError) {
            console.warn('⚠️ Không thể cập nhật cột ID (Hãy tạo cột text tên "ID" trong Notion Database):', updateError.message);
        }

        console.log('✅ Đã tạo entry trong Notion:', response.id);
        return response;
    } catch (error) {
        console.error('❌ Lỗi tạo entry:', error.message);
        throw error;
    }
}

/**
 * Lấy danh sách entries (outline)
 * @param {number} limit - Số lượng entries tối đa
 * @returns {Promise<Array>} Danh sách entries
 */
export async function listEntries(limit = 10) {
    const client = getNotionClient();

    try {
        const response = await client.databases.query({
            database_id: DATABASE_ID,
            page_size: limit,
            sorts: [
                {
                    property: 'Timestamp',
                    direction: 'descending'
                }
            ]
        });

        // Format kết quả
        const entries = response.results.map((page, index) => {
            const title = page.properties.Title?.title?.[0]?.text?.content || 'Untitled';
            const timestamp = page.properties.Timestamp?.date?.start || '';
            const date = timestamp ? new Date(timestamp).toLocaleString('vi-VN') : '';

            return {
                id: page.id,
                index: index + 1,
                title,
                timestamp: date,
                url: page.url
            };
        });

        return entries;
    } catch (error) {
        console.error('❌ Lỗi lấy danh sách:', error.message);
        throw error;
    }
}

/**
 * Lấy chi tiết một entry
 * @param {string} pageId - ID của page
 * @returns {Promise<Object>} Chi tiết entry
 */
export async function getEntry(pageId) {
    const client = getNotionClient();

    try {
        const page = await client.pages.retrieve({ page_id: pageId });

        const title = page.properties.Title?.title?.[0]?.text?.content || 'Untitled';
        const content = page.properties.Content?.rich_text?.[0]?.text?.content || '';
        const link = page.properties.Link?.url || '';
        const sender = page.properties.Sender?.rich_text?.[0]?.text?.content || 'Unknown';
        const timestamp = page.properties.Timestamp?.date?.start || '';
        const date = timestamp ? new Date(timestamp).toLocaleString('vi-VN') : '';

        return {
            id: page.id,
            title,
            content,
            link,
            sender,
            timestamp: date,
            url: page.url
        };
    } catch (error) {
        console.error('❌ Lỗi lấy chi tiết:', error.message);
        throw error;
    }
}

/**
 * Tìm kiếm entries theo keyword
 * @param {string} keyword - Từ khóa tìm kiếm
 * @returns {Promise<Array>} Kết quả tìm kiếm
 */
export async function searchEntries(keyword) {
    const client = getNotionClient();

    try {
        const response = await client.databases.query({
            database_id: DATABASE_ID,
            filter: {
                or: [
                    {
                        property: 'Title',
                        title: {
                            contains: keyword
                        }
                    },
                    {
                        property: 'Content',
                        rich_text: {
                            contains: keyword
                        }
                    }
                ]
            }
        });

        return response.results.map(page => ({
            id: page.id,
            title: page.properties.Title?.title?.[0]?.text?.content || 'Untitled',
            url: page.url
        }));
    } catch (error) {
        console.error('❌ Lỗi tìm kiếm:', error.message);
        throw error;
    }
}
