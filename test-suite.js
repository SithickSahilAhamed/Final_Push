// Automated Test Suite for Secure Notes Manager
const http = require('http');

class TestRunner {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
        this.cookies = {};
    }

    async makeRequest(method, path, data = null, user = null) {
        return new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3000,
                path: path,
                method: method,
                headers: { 'Content-Type': 'application/json' }
            };
            if (user && this.cookies[user]) {
                options.headers['Cookie'] = this.cookies[user];
            }
            const req = http.request(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    if (user && res.headers['set-cookie']) {
                        this.cookies[user] = res.headers['set-cookie'].join('; ');
                    }
                    try {
                        resolve({ status: res.statusCode, data: JSON.parse(body) });
                    } catch {
                        resolve({ status: res.statusCode, data: body });
                    }
                });
            });
            req.on('error', reject);
            if (data) req.write(JSON.stringify(data));
            req.end();
        });
    }

    test(name, fn) { this.tests.push({ name, fn }); }

    assert(condition, message) {
        if (!condition) throw new Error(message);
    }

    async run() {
        console.log('\n🧪 SECURE NOTES MANAGER - COMPREHENSIVE TEST SUITE\n');
        console.log('='.repeat(60));
        for (const test of this.tests) {
            try {
                await test.fn.call(this);
                this.passed++;
                console.log(`✅ PASS: ${test.name}`);
            } catch (error) {
                this.failed++;
                console.log(`❌ FAIL: ${test.name}`);
                console.log(`   Error: ${error.message}`);
            }
        }
        console.log('\n' + '='.repeat(60));
        console.log(`\n📊 TEST RESULTS: ${this.passed} passed, ${this.failed} failed\n`);
        if (this.failed === 0) console.log('🎉 ALL TESTS PASSED! 🎉\n');
    }
}

const runner = new TestRunner();

runner.test('Should register new user successfully', async function () {
    const res = await this.makeRequest('POST', '/auth/register', { username: 'testuser1', password: 'pass123' });
    this.assert(res.status === 200, `Expected 200, got ${res.status}`);
    this.assert(res.data.username === 'testuser1', 'Username mismatch');
    this.assert(res.data.id !== undefined, 'No user ID returned');
});

runner.test('Should prevent duplicate username registration', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'duplicate', password: 'pass' });
    const res = await this.makeRequest('POST', '/auth/register', { username: 'duplicate', password: 'pass' });
    this.assert(res.status === 400, 'Should return 400 for duplicate');
    this.assert(res.data.error, 'Should return error message');
});

runner.test('Should reject registration without username', async function () {
    const res = await this.makeRequest('POST', '/auth/register', { password: 'pass123' });
    this.assert(res.status === 400, 'Should return 400');
});

runner.test('Should reject registration without password', async function () {
    const res = await this.makeRequest('POST', '/auth/register', { username: 'nopass' });
    this.assert(res.status === 400, 'Should return 400');
});

runner.test('Should login with correct credentials', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'logintest', password: 'mypass' });
    const res = await this.makeRequest('POST', '/auth/login', { username: 'logintest', password: 'mypass' }, 'logintest');
    this.assert(res.status === 200, 'Should return 200');
    this.assert(res.data.username === 'logintest', 'Username mismatch');
});

runner.test('Should reject login with wrong password', async function () {
    const res = await this.makeRequest('POST', '/auth/login', { username: 'logintest', password: 'wrongpass' });
    this.assert(res.status === 401, 'Should return 401');
    this.assert(res.data.error, 'Should return error message');
});

runner.test('Should reject login with non-existent user', async function () {
    const res = await this.makeRequest('POST', '/auth/login', { username: 'nonexistent', password: 'pass' });
    this.assert(res.status === 401, 'Should return 401');
});

runner.test('Should maintain session after login', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'sessionuser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'sessionuser', password: 'pass' }, 'sessionuser');
    const res = await this.makeRequest('GET', '/auth/check', null, 'sessionuser');
    this.assert(res.status === 200, 'Should return 200');
    this.assert(res.data.username === 'sessionuser', 'Session not maintained');
});

runner.test('Should logout successfully', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'logoutuser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'logoutuser', password: 'pass' }, 'logoutuser');
    const res = await this.makeRequest('POST', '/auth/logout', null, 'logoutuser');
    this.assert(res.status === 200, 'Should return 200');
});

runner.test('Should create note when authenticated', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'noteuser1', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'noteuser1', password: 'pass' }, 'noteuser1');
    const res = await this.makeRequest('POST', '/notes/create', { title: 'Test Note', content: 'Test Content' }, 'noteuser1');
    this.assert(res.status === 200, 'Should return 200');
    this.assert(res.data.title === 'Test Note', 'Title mismatch');
    this.assert(res.data.content === 'Test Content', 'Content mismatch');
});

runner.test('Should reject note creation without auth', async function () {
    const res = await this.makeRequest('POST', '/notes/create', { title: 'Test', content: 'Test' });
    this.assert(res.status === 401, 'Should return 401');
});

runner.test('Should reject note creation without title', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'notitleuser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'notitleuser', password: 'pass' }, 'notitleuser');
    const res = await this.makeRequest('POST', '/notes/create', { content: 'Test' }, 'notitleuser');
    this.assert(res.status === 400, 'Should return 400');
});

runner.test('Should retrieve only user own notes', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'getuser1', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'getuser1', password: 'pass' }, 'getuser1');
    await this.makeRequest('POST', '/notes/create', { title: 'User1 Note', content: 'Private' }, 'getuser1');
    const res = await this.makeRequest('GET', '/notes', null, 'getuser1');
    this.assert(res.status === 200, 'Should return 200');
    this.assert(Array.isArray(res.data), 'Should return array');
    this.assert(res.data.some(n => n.title === 'User1 Note'), 'Should contain own note');
});

runner.test('Should reject note retrieval without auth', async function () {
    const res = await this.makeRequest('GET', '/notes');
    this.assert(res.status === 401, 'Should return 401');
});

runner.test('Should delete own note successfully', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'deluser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'deluser', password: 'pass' }, 'deluser');
    const created = await this.makeRequest('POST', '/notes/create', { title: 'To Delete', content: 'Content' }, 'deluser');
    const res = await this.makeRequest('DELETE', `/notes/${created.data.id}`, null, 'deluser');
    this.assert(res.status === 200, 'Should return 200');
});

runner.test('Should isolate notes between users', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'privacy1', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'privacy1', password: 'pass' }, 'privacy1');
    await this.makeRequest('POST', '/notes/create', { title: 'Private to User1', content: 'Secret' }, 'privacy1');
    await this.makeRequest('POST', '/auth/register', { username: 'privacy2', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'privacy2', password: 'pass' }, 'privacy2');
    const res = await this.makeRequest('GET', '/notes', null, 'privacy2');
    this.assert(!res.data.some(n => n.title === 'Private to User1'), 'User2 should not see User1 notes');
});

runner.test('Should prevent unauthorized note deletion', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'secure1', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'secure1', password: 'pass' }, 'secure1');
    const note = await this.makeRequest('POST', '/notes/create', { title: 'Secure Note', content: 'Protected' }, 'secure1');
    await this.makeRequest('POST', '/auth/register', { username: 'secure2', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'secure2', password: 'pass' }, 'secure2');
    const res = await this.makeRequest('DELETE', `/notes/${note.data.id}`, null, 'secure2');
    this.assert(res.status === 404, 'Should return 404');
});

runner.test('Should encrypt note content in storage', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'encryptuser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'encryptuser', password: 'pass' }, 'encryptuser');
    await this.makeRequest('POST', '/notes/create', { title: 'Encrypted', content: 'SensitiveData123' }, 'encryptuser');
    const fs = require('fs');
    const notes = JSON.parse(fs.readFileSync('data/notes.json', 'utf8'));
    const hasPlaintext = notes.some(n => n.content === 'SensitiveData123');
    this.assert(!hasPlaintext, 'Content should be encrypted in storage');
});

runner.test('Should hash passwords in storage', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'hashuser', password: 'plainpassword' });
    const fs = require('fs');
    const users = JSON.parse(fs.readFileSync('data/users.json', 'utf8'));
    const user = users.find(u => u.username === 'hashuser');
    this.assert(user.password !== 'plainpassword', 'Password should be hashed');
    this.assert(user.password.length > 20, 'Hash should be longer than plain');
});

runner.test('Should handle special characters in note content', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'specialuser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'specialuser', password: 'pass' }, 'specialuser');
    const res = await this.makeRequest('POST', '/notes/create', { title: 'Special', content: '!@#$%^&*()_+-={}[]' }, 'specialuser');
    this.assert(res.status === 200, 'Should handle special characters');
});

runner.test('Should handle long note content', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'longuser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'longuser', password: 'pass' }, 'longuser');
    const res = await this.makeRequest('POST', '/notes/create', { title: 'Long Note', content: 'A'.repeat(10000) }, 'longuser');
    this.assert(res.status === 200, 'Should handle long content');
});

runner.test('Should handle invalid note ID for deletion', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'invaliduser', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'invaliduser', password: 'pass' }, 'invaliduser');
    const res = await this.makeRequest('DELETE', '/notes/99999', null, 'invaliduser');
    this.assert(res.status === 404 || res.data.error, 'Should handle invalid ID');
});

runner.test('Should handle concurrent user sessions', async function () {
    await this.makeRequest('POST', '/auth/register', { username: 'concurrent1', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'concurrent1', password: 'pass' }, 'concurrent1');
    await this.makeRequest('POST', '/auth/register', { username: 'concurrent2', password: 'pass' });
    await this.makeRequest('POST', '/auth/login', { username: 'concurrent2', password: 'pass' }, 'concurrent2');
    const res1 = await this.makeRequest('GET', '/auth/check', null, 'concurrent1');
    const res2 = await this.makeRequest('GET', '/auth/check', null, 'concurrent2');
    this.assert(res1.data.username === 'concurrent1', 'User1 session invalid');
    this.assert(res2.data.username === 'concurrent2', 'User2 session invalid');
});

runner.run().catch(console.error);
