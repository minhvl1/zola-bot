
import 'dotenv/config';
import { listEntries } from './src/notion/database.js';

async function testList() {
    try {
        const entries = await listEntries(10);
        console.log('Entries found:', entries.length);
        entries.forEach(e => {
            console.log(`Index: ${e.index}, ID: ${e.id}, Title: ${e.title}`);
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

testList();
