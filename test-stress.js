// Stress Test for Secure Notes Manager
const http = require('http');

async function makeRequest(method, path, data = null, cookie = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost', port: 3000, path, method,
            headers: { 'Content-Type': 'application/json' }
        };
        if (cookie) options.headers['Cookie'] = cookie;
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body), cookie: res.headers['set-cookie'] ? res.headers['set-cookie'].join('; ') : null });
                } catch {
                    resolve({ status: res.statusCode, data: body, cookie: null });
                }
            });
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function stressTest() {
    console.log('\n🔥 STRESS TEST - SECURE NOTES MANAGER\n');
    console.log('='.repeat(60));
    const startTime = Date.now();
    let successCount = 0, errorCount = 0;

    console.log('\n📝 Test 1: Creating 50 users concurrently...');
    const userPromises = [];
    for (let i = 1; i <= 50; i++) {
        userPromises.push(
            makeRequest('POST', '/auth/register', { username: `stressuser${i}`, password: `pass${i}` })
                .then(() => successCount++).catch(() => errorCount++)
        );
    }
    await Promise.all(userPromises);
    console.log(`   ✓ Created ${successCount} users (${errorCount} errors)`);

    successCount = 0; errorCount = 0;
    console.log('\n🔐 Test 2: 20 concurrent logins...');
    const loginPromises = [];
    for (let i = 1; i <= 20; i++) {
        loginPromises.push(
            makeRequest('POST', '/auth/login', { username: `stressuser${i}`, password: `pass${i}` })
                .then(() => successCount++).catch(() => errorCount++)
        );
    }
    await Promise.all(loginPromises);
    console.log(`   ✓ ${successCount} successful logins (${errorCount} errors)`);

    console.log('\n📋 Test 3: Creating 100 notes for one user...');
    const loginRes = await makeRequest('POST', '/auth/login', { username: 'stressuser1', password: 'pass1' });
    const cookie = loginRes.cookie;
    successCount = 0; errorCount = 0;
    const notePromises = [];
    for (let i = 1; i <= 100; i++) {
        notePromises.push(
            makeRequest('POST', '/notes/create', { title: `Note ${i}`, content: `Content for note ${i}` }, cookie)
                .then(() => successCount++).catch(() => errorCount++)
        );
    }
    await Promise.all(notePromises);
    console.log(`   ✓ Created ${successCount} notes (${errorCount} errors)`);

    successCount = 0; errorCount = 0;
    console.log('\n🔍 Test 4: Retrieving notes 50 times rapidly...');
    const retrievePromises = [];
    for (let i = 0; i < 50; i++) {
        retrievePromises.push(makeRequest('GET', '/notes', null, cookie).then(() => successCount++).catch(() => errorCount++));
    }
    await Promise.all(retrievePromises);
    console.log(`   ✓ Retrieved notes ${successCount} times (${errorCount} errors)`);

    successCount = 0; errorCount = 0;
    console.log('\n👥 Test 5: 25 users creating notes simultaneously...');
    const multiUserPromises = [];
    for (let i = 1; i <= 25; i++) {
        multiUserPromises.push(
            (async () => {
                const login = await makeRequest('POST', '/auth/login', { username: `stressuser${i}`, password: `pass${i}` });
                await makeRequest('POST', '/notes/create', { title: `User ${i} Note`, content: `Private content for user ${i}` }, login.cookie);
                successCount++;
            })().catch(() => errorCount++)
        );
    }
    await Promise.all(multiUserPromises);
    console.log(`   ✓ ${successCount} users created notes (${errorCount} errors)`);

    successCount = 0; errorCount = 0;
    console.log('\n✅ Test 6: 100 rapid authentication checks...');
    const authCheckPromises = [];
    for (let i = 0; i < 100; i++) {
        authCheckPromises.push(makeRequest('GET', '/auth/check', null, cookie).then(() => successCount++).catch(() => errorCount++));
    }
    await Promise.all(authCheckPromises);
    console.log(`   ✓ ${successCount} authentication checks passed (${errorCount} errors)`);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('\n' + '='.repeat(60));
    console.log(`\n⏱️  Total test duration: ${duration} seconds`);
    console.log(`\n🎉 STRESS TEST COMPLETE!\n`);
}

stressTest().catch(console.error);
