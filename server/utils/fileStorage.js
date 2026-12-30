/**
 * Upload storage abstraction.
 *
 * Default (development / no S3 config):
 *   Files are written to server/uploads by multer.diskStorage and served by
 *   express.static at /uploads/<filename>.
 *
 * Remote S3-compatible storage (Cloudflare R2, Backblaze B2, AWS S3, MinIO):
 *   Enabled when S3_BUCKET, S3_ENDPOINT, S3_ACCESS_KEY_ID and
 *   S3_SECRET_ACCESS_KEY are set. Multer uses memoryStorage, files are uploaded
 *   with the same /uploads/<filename> URL shape and streamed back through the
 *   API, so the database and frontend do not need to change.
 */

const fs = require('fs');
const path = require('path');
const {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} = require('@aws-sdk/client-s3');

const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

function storageConfig() {
  return {
    bucket: String(process.env.S3_BUCKET || '').trim(),
    endpoint: String(process.env.S3_ENDPOINT || '').trim(),
    accessKeyId: String(process.env.S3_ACCESS_KEY_ID || '').trim(),
    secretAccessKey: String(process.env.S3_SECRET_ACCESS_KEY || '').trim(),
    region: String(process.env.S3_REGION || 'auto').trim() || 'auto',
    forcePathStyle: String(process.env.S3_FORCE_PATH_STYLE || '').toLowerCase() === 'true',
  };
}

function isRemoteStorageEnabled() {
  const cfg = storageConfig();
  return Boolean(cfg.bucket && cfg.endpoint && cfg.accessKeyId && cfg.secretAccessKey);
}

let cachedClient = null;
let cachedClientKey = '';

function getClient() {
  const cfg = storageConfig();
  const key = [cfg.endpoint, cfg.region, cfg.forcePathStyle, cfg.accessKeyId].join('|');
  if (cachedClient && cachedClientKey === key) return cachedClient;
  cachedClient = new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    forcePathStyle: cfg.forcePathStyle,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
  cachedClientKey = key;
  return cachedClient;
}

function makeFilename(originalName) {
  const base = path.basename(String(originalName || 'file'));
  const safe = base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120) || 'file';
  return Date.now() + '-' + safe;
}

function extractFilename(value) {
  if (!value) return null;
  const raw = String(value).split('?')[0];
  if (raw.startsWith('/uploads/')) {
    try {
      return decodeURIComponent(raw.slice('/uploads/'.length));
    } catch {
      return raw.slice('/uploads/'.length);
    }
  }
  return null;
}

/**
 * Persist a multer file. Disk storage has already written the file and set
 * file.filename; memory storage (remote mode) uploads file.buffer here.
 * Returns { filename, url } or null.
 */
async function persistUpload(file) {
  if (!file) return null;

  if (!isRemoteStorageEnabled()) {
    const filename = path.basename(String(file.filename || ''));
    if (!filename) throw new Error('Uploaded file was not stored');
    return { filename, url: '/uploads/' + filename };
  }

  const filename = makeFilename(file.originalname);
  const cfg = storageConfig();
  await getClient().send(new PutObjectCommand({
    Bucket: cfg.bucket,
    Key: filename,
    Body: file.buffer,
    ContentType: file.mimetype || 'application/octet-stream',
  }));
  return { filename, url: '/uploads/' + filename };
}

/**
 * Best-effort cleanup of a multer temp file that has not been persisted yet
 * (validation failed before persistUpload was called).
 */
async function removeUploadedFile(file) {
  if (!file || !file.filename) return;
  if (isRemoteStorageEnabled()) return;
  const filename = path.basename(String(file.filename));
  if (!filename) return;
  try {
    const target = path.join(uploadsDir, filename);
    if (path.dirname(target) === uploadsDir && fs.existsSync(target)) fs.unlinkSync(target);
  } catch {
    // best-effort cleanup only
  }
}

/**
 * Best-effort deletion of a stored file referenced by its /uploads/... URL.
 */
async function deleteStoredFile(storedUrl) {
  const filename = extractFilename(storedUrl);
  if (!filename) return;
  const safeName = path.basename(filename);
  if (!safeName || safeName === '.' || safeName === '..') return;

  if (isRemoteStorageEnabled()) {
    try {
      const cfg = storageConfig();
      await getClient().send(new DeleteObjectCommand({
        Bucket: cfg.bucket,
        Key: safeName,
      }));
    } catch {
      // best-effort cleanup only
    }
    return;
  }

  try {
    const target = path.join(uploadsDir, safeName);
    if (path.dirname(target) === uploadsDir && fs.existsSync(target)) fs.unlinkSync(target);
  } catch {
    // best-effort cleanup only
  }
}

/**
 * Stream a stored file from remote storage (GET /uploads/:filename).
 * Returns { stream, contentType, contentLength } or null when not found.
 */
async function getStoredFileStream(filename) {
  if (!isRemoteStorageEnabled()) return null;
  const requested = String(filename || '');
  const safeName = path.basename(requested);
  if (!safeName || safeName !== requested || !/^[A-Za-z0-9._-]+$/.test(safeName)) return null;

  const cfg = storageConfig();
  try {
    const out = await getClient().send(new GetObjectCommand({
      Bucket: cfg.bucket,
      Key: safeName,
    }));
    return {
      stream: out.Body,
      contentType: out.ContentType || 'application/octet-stream',
      contentLength: out.ContentLength,
    };
  } catch (err) {
    if (err?.name === 'NoSuchKey' || err?.$metadata?.httpStatusCode === 404) return null;
    throw err;
  }
}

module.exports = {
  uploadsDir,
  isRemoteStorageEnabled,
  makeFilename,
  persistUpload,
  removeUploadedFile,
  deleteStoredFile,
  getStoredFileStream,
};
