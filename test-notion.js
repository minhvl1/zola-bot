import 'dotenv/config';
import { initNotionClient, testConnection } from './src/notion/client.js';
import { createEntry, listEntries, getEntry } from './src/notion/database.js';

async function test() {
    console.log('🧪 Testing Notion Integration\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    try {
        // Test 1: Connection
        console.log('Test 1: Connection');
        initNotionClient();
        const ok = await testConnection();

        if (!ok) {
            console.error('❌ Connection failed!');
            console.error('\nPlease check:');
            console.error('  - NOTION_API_KEY in .env');
            console.error('  - NOTION_DATABASE_ID in .env');
            console.error('  - Database shared with integration');
            process.exit(1);
        }
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        // Test 2: Create Entry
        console.log('Test 2: Create Entry');
        const testData = {
            title: 'Test Entry ' + new Date().toLocaleString('vi-VN'),
            content: 'This is a test entry created from local testing script',
            link: 'https://example.com',
            sender: 'test-script'
        };

        console.log('Creating entry with data:');
        console.log('  Title:', testData.title);
        console.log('  Content:', testData.content);
        console.log('  Link:', testData.link);

        const entry = await createEntry(testData);
        console.log('✅ Entry created successfully!');
        console.log('  ID:', entry.id);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        // Test 3: List Entries
        console.log('Test 3: List Entries');
        const entries = await listEntries(5);
        console.log(`✅ Found ${entries.length} entries:\n`);

        entries.forEach(e => {
            console.log(`  ${e.index}. ${e.title}`);
            console.log(`     Time: ${e.timestamp}`);
            console.log(`     ID: ${e.id.substring(0, 8)}...\n`);
        });
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        // Test 4: Get Entry Detail
        console.log('Test 4: Get Entry Detail');
        console.log('Getting details of first entry...\n');

        const detail = await getEntry(entries[0].id);
        console.log('✅ Entry details:');
        console.log('  Title:', detail.title);
        console.log('  Content:', detail.content);
        console.log('  Link:', detail.link || '(none)');
        console.log('  Sender:', detail.sender);
        console.log('  Timestamp:', detail.timestamp);
        console.log('  URL:', detail.url);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        // Summary
        console.log('✅ ALL TESTS PASSED!\n');
        console.log('Your Notion integration is working correctly.');
        console.log('You can now proceed to test the Zalo bot.\n');
        console.log('Next step: npm start\n');

    } catch (error) {
        console.error('\n❌ TEST FAILED!\n');
        console.error('Error:', error.message);
        console.error('\nPlease check:');
        console.error('  1. .env file exists and has correct values');
        console.error('  2. NOTION_API_KEY is valid');
        console.error('  3. NOTION_DATABASE_ID is correct');
        console.error('  4. Database has correct properties:');
        console.error('     - Title (Title type)');
        console.error('     - Content (Rich Text type)');
        console.error('     - Link (URL type)');
        console.error('     - Sender (Rich Text type)');
        console.error('     - Timestamp (Date type)');
        console.error('  5. Database is shared with integration\n');
        process.exit(1);
    }
}

test();
