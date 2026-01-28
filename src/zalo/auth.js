import { Zalo } from 'zalo-api-final';
import fs from 'fs/promises';
import path from 'path';

const APP_STATE_FILE = 'appstate.json';
const zalo = new Zalo({
    // logging: true
});

/**
 * Đăng nhập Zalo bằng QR code
 * @returns {Promise<Object>} Zalo API instance
 */
export async function loginWithQR() {
    console.log('🔐 Đang đăng nhập Zalo bằng QR code...');
    console.log('📱 Vui lòng mở Zalo trên điện thoại và quét mã QR');

    try {
        const api = await zalo.loginQR();

        // Lưu appState để không phải đăng nhập lại
        const ctx = api.getContext();
        const appState = {
            cookie: ctx.cookie,
            imei: ctx.imei,
            userAgent: ctx.userAgent
        };
        await saveAppState(appState);

        console.log('✅ Đăng nhập thành công!');
        return api;
    } catch (error) {
        console.error('❌ Lỗi đăng nhập:', error.message);
        throw error;
    }
}

/**
 * Đăng nhập Zalo bằng appState đã lưu
 * @returns {Promise<Object>} Zalo API instance
 */
export async function loginWithAppState() {
    try {
        const appState = await loadAppState();

        if (!appState) {
            console.log('⚠️  Không tìm thấy appState, cần đăng nhập bằng QR');
            return null;
        }

        console.log('🔐 Đang đăng nhập bằng appState đã lưu...');
        const api = await zalo.login(appState);

        console.log('✅ Đăng nhập thành công!');
        return api;
    } catch (error) {
        console.error('❌ Lỗi đăng nhập bằng appState:', error.message);
        console.log('🔄 Sẽ thử đăng nhập lại bằng QR code...');
        return null;
    }
}

/**
 * Đăng nhập Zalo (tự động chọn phương thức)
 * @returns {Promise<Object>} Zalo API instance
 */
export async function login() {
    // Thử đăng nhập bằng appState trước
    let api = await loginWithAppState();

    // Nếu không được, đăng nhập bằng QR
    if (!api) {
        api = await loginWithQR();
    }

    return api;
}

/**
 * Lưu appState vào file
 * @param {Object} appState 
 */
async function saveAppState(appState) {
    try {
        await fs.writeFile(
            APP_STATE_FILE,
            JSON.stringify(appState, null, 2),
            'utf-8'
        );
        console.log('💾 Đã lưu appState');
    } catch (error) {
        console.error('❌ Lỗi lưu appState:', error.message);
    }
}

/**
 * Load appState từ file
 * @returns {Promise<Object|null>}
 */
async function loadAppState() {
    try {
        const data = await fs.readFile(APP_STATE_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return null;
    }
}
