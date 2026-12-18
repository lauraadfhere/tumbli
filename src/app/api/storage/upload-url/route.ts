import {NextRequest, NextResponse} from 'next/server';
import {randomUUID} from 'crypto';

const B2_BASE = 'https://api.backblazeb2.com';
const B2_V2 = '/b2api/v2';
const AUTH_TTL_MS = 20 * 60 * 60 * 1000; // B2 tokens last ~24h; re-auth early

interface B2Auth {
  token: string;
  apiUrl: string;
  accountId: string;
}

let cachedAuth: {auth: B2Auth; at: number} | null = null;
let cachedBucketId: string | null = null;

const BUCKET_CORS = [
  {
    corsRuleName: 'web-uploads',
    allowedOrigins: ['*'], // TODO: tighten to production origins before launch
    allowedOperations: ['b2_upload_file', 'b2_download_file_by_name'],
    maxAgeSeconds: 3600,
  },
];

async function b2Authorize(): Promise<B2Auth> {
  if (cachedAuth && Date.now() - cachedAuth.at < AUTH_TTL_MS) {
    return cachedAuth.auth;
  }
  const basic = Buffer.from(
    `${process.env.B2_KEY_ID}:${process.env.B2_APPLICATION_KEY}`,
  ).toString('base64');
  const res = await fetch(`${B2_BASE}${B2_V2}/b2_authorize_account`, {
    headers: {Authorization: `Basic ${basic}`},
  });
  if (!res.ok) throw new Error(`b2_authorize_account failed: ${res.status}`);
  const data = await res.json();
  const auth: B2Auth = {
    token: data.authorizationToken,
    apiUrl: data.apiUrl,
    accountId: data.accountId,
  };
  cachedAuth = {auth, at: Date.now()};
  return auth;
}

async function b2Call(auth: B2Auth, action: string, body: object) {
  const res = await fetch(`${auth.apiUrl}${B2_V2}/${action}`, {
    method: 'POST',
    headers: {Authorization: auth.token, 'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${action} failed: ${res.status} ${text}`);
  }
  return res.json();
}

async function ensureBucket(auth: B2Auth): Promise<string> {
  if (cachedBucketId) return cachedBucketId;
  const name = process.env.B2_BUCKET_NAME ?? 'itool-cv-files';
  const list = await b2Call(auth, 'b2_list_buckets', {
    accountId: auth.accountId,
    bucketName: name,
  });
  let bucket = list.buckets?.[0];
  if (!bucket) {
    bucket = await b2Call(auth, 'b2_create_bucket', {
      accountId: auth.accountId,
      bucketName: name,
      bucketType: 'allPrivate',
      corsRules: BUCKET_CORS,
    });
  } else if (!bucket.corsRules?.length) {
    await b2Call(auth, 'b2_update_bucket', {
      accountId: auth.accountId,
      bucketId: bucket.bucketId,
      bucketType: 'allPrivate',
      corsRules: BUCKET_CORS,
    });
  }
  cachedBucketId = bucket.bucketId;
  return bucket.bucketId;
}

async function verifyParseSession(sessionToken: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PARSE_SERVER_URL}/users/me`,
    {
      headers: {
        'X-Parse-Application-Id': process.env.NEXT_PUBLIC_PARSE_APP_ID!,
        'X-Parse-REST-API-Key': process.env.PARSE_REST_API_KEY!,
        'X-Parse-Session-Token': sessionToken,
      },
    },
  );
  if (!res.ok) return null;
  return res.json();
}

export async function POST(req: NextRequest) {
  try {
    const {sessionToken, fileName, contentType} = await req.json();
    if (!sessionToken || !fileName) {
      return NextResponse.json({error: 'Missing fields'}, {status: 400});
    }

    const user = await verifyParseSession(sessionToken);
    if (!user?.objectId) {
      return NextResponse.json({error: 'Invalid session'}, {status: 401});
    }

    const auth = await b2Authorize();
    const bucketId = await ensureBucket(auth);
    const {uploadUrl, authorizationToken} = await b2Call(
      auth,
      'b2_get_upload_url',
      {bucketId},
    );

    const safeName = String(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const b2FileName = `${user.objectId}/${randomUUID()}-${safeName}`;

    return NextResponse.json({
      uploadUrl,
      authorizationToken,
      fileName: b2FileName,
      bucketName: process.env.B2_BUCKET_NAME,
      contentType: contentType ?? 'b2/x-auto',
    });
  } catch (err) {
    console.error('upload-url error', err);
    return NextResponse.json({error: 'Upload URL failed'}, {status: 500});
  }
}
