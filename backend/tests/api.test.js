const test = require('node:test'), assert = require('node:assert');
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), db = path.join(require('os').tmpdir(), `notes-test-${Date.now()}.db`);
const start = () => new Promise((ok, fail) => {
  const p = spawn('node', ['server.js'], { cwd: root, env: { ...process.env, PORT: '5099', DB_FILE: db, JWT_SECRET: 'test-only' } });
  p.stdout.once('data', () => ok(p)); p.once('exit', fail);
});
const stop = p => new Promise(ok => { p.removeAllListeners('exit'); p.once('exit', ok); p.kill(); });
const call = async (method, url, body, token) => {
  const r = await fetch('http://localhost:5099/api' + url, { method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};

test('auth, CRUD, search, ownership and persistence', async () => {
  let server = await start();
  try {
    const user = e => ({ fullName: 'Test', email: e, password: 'password1', confirmPassword: 'password1' });
    const a = await call('POST', '/auth/register', user('a@x.com'));
    const b = await call('POST', '/auth/register', user('b@x.com'));
    assert.equal(a.status, 201);
    assert.equal((await call('POST', '/auth/register', user('A@x.com'))).status, 409);
    assert.equal((await call('POST', '/auth/register', { ...user('bad'), confirmPassword: 'no' })).status, 400);
    assert.equal((await call('POST', '/auth/login', { email: 'a@x.com', password: 'wrong' })).status, 401);
    assert.equal((await call('POST', '/auth/login', { email: 'a@x.com', password: 'password1' })).status, 200);
    assert.equal((await call('GET', '/auth/profile', null, a.token)).status, 200);
    assert.equal((await call('GET', '/notes')).status, 401);
    assert.equal((await call('POST', '/notes', {}, a.token)).status, 400);
    const note = t => ({ title: t, subject: 'DBMS', description: 'd', content: 'c', category: 'Database' });
    const z = (await call('POST', '/notes', note('Zeta'), a.token)).note;
    await call('POST', '/notes', note('alpha'), a.token);
    const titles = async q => (await call('GET', '/notes' + q, null, a.token)).notes.map(n => n.title);
    assert.deepEqual(await titles('?sort=alpha'), ['alpha', 'Zeta']);
    assert.deepEqual(await titles('?sort=oldest'), ['Zeta', 'alpha']);
    assert.deepEqual(await titles('?sort=recent'), ['alpha', 'Zeta']);
    assert.deepEqual(await titles('?q=zet&category=Database'), ['Zeta']);
    assert.deepEqual(await titles('?q=%25'), []);
    assert.deepEqual(await titles('?category=Mathematics'), []);
    for (const m of ['GET', 'PUT', 'DELETE'])
      assert.equal((await call(m, '/notes/' + z.id, m === 'PUT' ? note('x') : null, b.token)).status, 404);
    assert.equal((await call('PUT', '/notes/' + z.id, note('New'), a.token)).note.title, 'New');
    await stop(server); server = await start();
    assert.equal((await call('GET', '/notes/' + z.id, null, a.token)).note.title, 'New');
    assert.equal((await call('DELETE', '/notes/' + z.id, null, a.token)).status, 200);
    assert.equal((await call('GET', '/notes/' + z.id, null, a.token)).status, 404);
  } finally { await stop(server); fs.rmSync(db, { force: true }); }
});
