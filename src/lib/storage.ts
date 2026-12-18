'use client';

import Parse, {initParse} from './parse';

export interface UploadedFile {
  fileId: string;
  fileName: string;
  bucketName: string;
  contentType: string;
}

/**
 * Uploads a file directly from the browser to Backblaze B2.
 * The server only vends a one-shot upload URL — bytes never proxy through it.
 */
export async function uploadCvFile(file: File): Promise<UploadedFile> {
  initParse();
  const user = Parse.User.current();
  if (!user) throw new Error('Not signed in');

  const res = await fetch('/api/storage/upload-url', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      sessionToken: user.getSessionToken(),
      fileName: file.name,
      contentType: file.type || 'application/octet-stream',
    }),
  });
  if (!res.ok) {
    throw new Error((await res.json().catch(() => ({}))).error ?? 'Upload URL failed');
  }
  const {uploadUrl, authorizationToken, fileName, bucketName} = await res.json();

  const up = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: authorizationToken,
      'X-Bz-File-Name': encodeURIComponent(fileName),
      'Content-Type': file.type || 'b2/x-auto',
      'X-Bz-Content-Sha1': 'do_not_verify',
    },
    body: file,
  });
  if (!up.ok) throw new Error('Upload failed');
  const data = await up.json();

  return {
    fileId: data.fileId,
    fileName: data.fileName,
    bucketName,
    contentType: data.contentType,
  };
}
