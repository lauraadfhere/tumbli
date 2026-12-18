import {NextRequest, NextResponse} from 'next/server';

/**
 * Avatar upload proxy.
 * Back4App has "file upload by public" disabled, so client-side Parse.File
 * saves fail. This route verifies the user's session, then uploads to the
 * Parse Files API with the master key (server-only) and returns the URL.
 * Parse file URLs are publicly readable — right for avatars.
 */
export async function POST(req: NextRequest) {
  try {
    const sessionToken = req.headers.get('x-session-token');
    const fileName = (req.headers.get('x-file-name') ?? 'avatar').replace(/[^\w.-]/g, '_');
    const contentType = req.headers.get('content-type') ?? 'application/octet-stream';
    if (!sessionToken) return NextResponse.json({error: 'Missing session'}, {status: 400});

    const server = process.env.NEXT_PUBLIC_PARSE_SERVER_URL;
    const me = await fetch(`${server}/users/me`, {
      headers: {
        'X-Parse-Application-Id': process.env.NEXT_PUBLIC_PARSE_APP_ID!,
        'X-Parse-REST-API-Key': process.env.PARSE_REST_API_KEY!,
        'X-Parse-Session-Token': sessionToken,
      },
    });
    if (!me.ok) return NextResponse.json({error: 'Invalid session'}, {status: 401});

    const bytes = await req.arrayBuffer();
    if (!bytes.byteLength) return NextResponse.json({error: 'Empty file'}, {status: 400});
    if (bytes.byteLength > 5 * 1024 * 1024) {
      return NextResponse.json({error: 'File too large'}, {status: 413});
    }

    const up = await fetch(`${server}/files/${encodeURIComponent(fileName)}`, {
      method: 'POST',
      headers: {
        'X-Parse-Application-Id': process.env.NEXT_PUBLIC_PARSE_APP_ID!,
        'X-Parse-Master-Key': process.env.PARSE_MASTER_KEY!,
        'Content-Type': contentType,
      },
      body: bytes,
    });
    if (!up.ok) {
      return NextResponse.json({error: 'Upload failed'}, {status: 502});
    }
    const data = await up.json();
    return NextResponse.json({name: data.name, url: data.url});
  } catch (err) {
    console.error('upload-avatar error', err);
    return NextResponse.json({error: 'Avatar upload failed'}, {status: 500});
  }
}
