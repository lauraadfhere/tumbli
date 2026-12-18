// End-to-end upload test: Parse login → /api/storage/upload-url → B2 upload.
// Run: node scripts/test-upload.mjs
import {readFileSync} from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
);

const PARSE = env.NEXT_PUBLIC_PARSE_SERVER_URL;
const APP = env.NEXT_PUBLIC_PARSE_APP_ID;
const API = 'http://localhost:3000';
const EMAIL = 'demo@itool.dev';
const PASS = 'ItoolDemo2024!';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
  cond ? pass++ : fail++;
};

// 1 — login to Parse to obtain a real session token
const login = await fetch(`${PARSE}/login`, {
  method: 'POST',
  headers: {
    'X-Parse-Application-Id': APP,
    'X-Parse-REST-API-Key': env.PARSE_REST_API_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({username: EMAIL, password: PASS}),
});
const me = await login.json();
ok('parse login', login.ok && !!me.sessionToken, me.sessionToken ? `objectId=${me.objectId}` : JSON.stringify(me));
const token = me.sessionToken;

// 2 — upload-url rejects missing fields
const bad = await fetch(`${API}/api/storage/upload-url`, {
  method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{}',
});
ok('rejects missing fields (400)', bad.status === 400);

// 3 — upload-url rejects bad session
const badSession = await fetch(`${API}/api/storage/upload-url`, {
  method: 'POST', headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({sessionToken: 'r:notreal', fileName: 'x.txt'}),
});
ok('rejects bad session (401)', badSession.status === 401);

// 4 — upload-url vends a URL for a valid session
const res = await fetch(`${API}/api/storage/upload-url`, {
  method: 'POST', headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({sessionToken: token, fileName: 'upload-test.txt', contentType: 'text/plain'}),
});
ok('vends upload url (200)', res.status === 200, `status=${res.status}`);
const {uploadUrl, authorizationToken, fileName, bucketName} = res.status === 200 ? await res.json() : {};
ok('payload has url+token+name', !!(uploadUrl && authorizationToken && fileName), fileName);
ok('fileName namespaced to user', fileName?.startsWith(me.objectId + '/'));

// 5 — actually upload bytes to B2
const body = `itool upload test ${new Date().toISOString()}\n`;
const up = await fetch(uploadUrl, {
  method: 'POST',
  headers: {
    Authorization: authorizationToken,
    'X-Bz-File-Name': encodeURIComponent(fileName),
    'Content-Type': 'text/plain',
    'X-Bz-Content-Sha1': 'do_not_verify',
  },
  body,
});
const upData = await up.json().catch(() => ({}));
ok('B2 upload (200)', up.ok && !!upData.fileId, `fileId=${upData.fileId} bucket=${bucketName ?? upData.bucketName}`);

// 6 — verify the file exists on B2 (list_file_names on the bucket)
try {
  const basic = Buffer.from(`${env.B2_KEY_ID}:${env.B2_APPLICATION_KEY}`).toString('base64');
  const auth = await (await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {headers: {Authorization: `Basic ${basic}`}})).json();
  const b2 = (action, b) => fetch(`${auth.apiUrl}/b2api/v2/${action}`, {
    method: 'POST',
    headers: {Authorization: auth.authorizationToken, 'Content-Type': 'application/json'},
    body: JSON.stringify(b),
  }).then((r) => r.json());
  const list = await b2('b2_list_buckets', {accountId: auth.accountId, bucketName: bucketName});
  const names = await b2('b2_list_file_names', {bucketId: list.buckets[0].bucketId, prefix: fileName, maxFileCount: 1});
  ok('file listed on B2', names.files?.[0]?.fileName === fileName, `${names.files?.[0]?.contentLength} bytes`);
} catch (e) {
  ok('file listed on B2', false, String(e));
}

// 7 — avatar upload route: session-gated proxy to Parse Files
const tinyPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);
const avNoAuth = await fetch(`${API}/api/storage/upload-avatar`, {method: 'POST', body: tinyPng});
ok('avatar rejects no session (400)', avNoAuth.status === 400);

const avRes = await fetch(`${API}/api/storage/upload-avatar`, {
  method: 'POST',
  headers: {'x-session-token': token, 'x-file-name': 'avatar.png', 'content-type': 'image/png'},
  body: tinyPng,
});
const av = await avRes.json().catch(() => ({}));
ok('avatar upload (200)', avRes.status === 200 && !!av.url, av.url ?? `status=${avRes.status}`);
if (av.url) {
  const read = await fetch(av.url);
  ok('avatar url publicly readable', read.ok, `status=${read.status}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
