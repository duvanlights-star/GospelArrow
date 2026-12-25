// Standalone recovery copy for this deployment. Uses only Node's built-ins and
// Windows DPAPI. No service credentials are embedded in scripts or archives.
import { readFile, mkdir, writeFile, readdir, unlink, lstat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseEnv } from 'node:util';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const origin = 'https://pflwgjfflbhaszsfejqv.supabase.co';
export const tables = 'profiles moderator_permissions site_settings site_public_info learn_content news_sources news_stories posts likes comments reactions reports community_messages community_message_reports notifications appeals moderation_audit_log reading_library'.split(' ');
const keys = { moderator_permissions: 'profile_id', reading_library: 'user_id', reactions: 'post_id,user_id,type', likes: 'post_id,user_id' };
const buckets = ['post-images', 'profile-images'];
const limit = 64 * 1024 * 1024;
const hash = data => createHash('sha256').update(data).digest('hex');
const filename = /^gospelarrow-\d{4}-\d{2}-\d{2}\.ga4$/;

function check(condition) {
  if (!condition) throw new Error('Recovery validation failed');
}

function protect(bytes, mode) {
  check(process.platform === 'win32' && ['Protect', 'Unprotect'].includes(mode));
  const command = [
    "$ErrorActionPreference='Stop'",
    'Add-Type -AssemblyName System.Security',
    '$stream = New-Object System.IO.MemoryStream',
    '[Console]::OpenStandardInput().CopyTo($stream)',
    '$result = [Security.Cryptography.ProtectedData]::' + mode + '($stream.ToArray(), $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)',
    '[Console]::OpenStandardOutput().Write($result,0,$result.Length)',
  ].join('; ');
  const result = spawnSync(join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
    ['-NoProfile', '-NonInteractive', '-Command', command],
    { input: bytes, windowsHide: true, timeout: 60000, maxBuffer: 2 * limit });
  check(result.status === 0 && result.stdout?.length > 0);
  return result.stdout;
}

export function validate(data) {
  check(data.version === 1 && data.origin === origin && Number.isFinite(Date.parse(data.createdAt)));
  for (const table of tables) {
    const rows = data.tables[table];
    const fields = (keys[table] || 'id').split(',');
    check(Array.isArray(rows) && rows.length === data.counts[table]);
    const ids = new Set();
    for (const row of rows) {
      check(fields.every(key => row[key] != null));
      ids.add(JSON.stringify(fields.map(key => row[key])));
    }
    check(ids.size === rows.length);
  }
  check(data.tables.site_settings.length === 1 && Number(data.tables.site_settings[0].id) === 1);
  for (const bucket of buckets) {
    const files = data.storage[bucket];
    check(Array.isArray(files) && files.length === data.counts[bucket]);
    check(new Set(files.map(item => item.name)).size === files.length);
    for (const file of files) {
      const bytes = Buffer.from(file.content, 'base64');
      check(bytes.length === file.size && hash(bytes) === file.sha256);
    }
  }
  return data;
}

export function seal(data) {
  const bytes = Buffer.from(JSON.stringify(validate(data)));
  check(bytes.length < limit);
  return protect(gzipSync(bytes), 'Protect');
}

export function recover(encrypted) {
  const bytes = gunzipSync(protect(encrypted, 'Unprotect'), { maxOutputLength: limit });
  return validate(JSON.parse(bytes.toString('utf8')));
}

// Read only from the fixed project. Never follow a redirect with credentials.
export async function collect(env, request = fetch) {
  const secret = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  check(env.NEXT_PUBLIC_SUPABASE_URL === origin && secret && secret.length > 20);
  let remaining = limit;
  async function get(path, options = {}) {
    const target = new URL(path, origin);
    check(target.origin === origin);
    const res = await request(target, { ...options, redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { apikey: secret, ...(secret.startsWith('eyJ') && { Authorization: 'Bearer ' + secret }), ...options.headers } });
    check(res.ok && Number(res.headers.get('content-length')) <= remaining);
    const bytes = Buffer.from(await res.arrayBuffer());
    remaining -= bytes.length;
    check(remaining >= 0);
    return { bytes, headers: res.headers };
  }
  const data = { version: 1, origin, createdAt: new Date().toISOString(), tables: {}, storage: {}, counts: {} };
  for (const name of tables) {
    const rows = data.tables[name] = [];
    let expected;
    do {
      const path = '/rest/v1/' + name + '?select=*&order=' + (keys[name] || 'id') + '&limit=250&offset=' + rows.length;
      const { bytes, headers } = await get(path, { headers: { Prefer: 'count=exact' } });
      const range = headers.get('content-range')?.match(/\/(\d+)$/);
      check(range);
      expected ??= Number(range[1]);
      const page = JSON.parse(bytes.toString('utf8'), (_, value) => {
        if (typeof value === 'number' && Number.isInteger(value)) check(Number.isSafeInteger(value));
        return value;
      });
      check(expected === Number(range[1]) && Array.isArray(page) && (page.length || expected === 0));
      rows.push(...page);
    } while (rows.length < expected);
    data.counts[name] = expected;
  }
  for (const bucket of buckets) {
    const files = data.storage[bucket] = [];
    const queue = [''];
    while (queue.length) {
      const prefix = queue.shift();
      for (let offset = 0; ; ) {
        const { bytes } = await get('/storage/v1/object/list/' + bucket, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefix, offset, limit: 100, sortBy: { column: 'name', order: 'asc' } }),
        });
        const list = JSON.parse(bytes.toString('utf8'));
        check(Array.isArray(list));
        for (const item of list) {
          check(item.name && !/[\\\/]/.test(item.name) && !['.', '..'].includes(item.name));
          const name = prefix + item.name;
          if (!item.id) { queue.push(name + '/'); continue; }
          const path = '/storage/v1/object/authenticated/' + bucket + '/' + name.split('/').map(encodeURIComponent).join('/');
          const file = (await get(path)).bytes;
          check(file.length === Number(item.metadata?.size));
          files.push({ name, type: item.metadata.mimetype, size: file.length, sha256: hash(file), content: file.toString('base64') });
        }
        if (list.length < 100) break;
        offset += list.length;
      }
    }
    data.counts[bucket] = files.length;
  }
  return validate(data);
}

export async function main([mode, envPath]) {
  const destination = join(process.env.LOCALAPPDATA, 'GospelArrow', 'Recovery');
  check(['backup', 'verify'].includes(mode));
  await mkdir(destination, { recursive: true });
  check(!(await lstat(destination)).isSymbolicLink());
  const list = async () => (await readdir(destination, { withFileTypes: true }))
    .filter(f => f.isFile() && filename.test(f.name)).map(f => f.name).sort().reverse();
  const day = new Date().toISOString().slice(0, 10);
  const target = 'gospelarrow-' + day + '.ga4';
  const previous = await list();
  if (mode === 'backup' && !previous.includes(target)) {
    const data = await collect(parseEnv(await readFile(envPath, 'utf8')));
    const encrypted = seal(data);
    check(JSON.stringify(recover(encrypted)) === JSON.stringify(data));
    await writeFile(join(destination, target), encrypted, { flag: 'wx' });
  }
  const saved = await list();
  check(saved.length && (mode !== 'backup' || saved[0] === target));
  const restored = recover(await readFile(join(destination, saved[0])));
  check(saved[0].includes(restored.createdAt.slice(0, 10)));
  if (mode === 'backup') {
    // Only prune this tool's own previously verified copies, never user files.
    for (const old of saved.slice(7)) {
      const path = join(destination, old);
      const older = recover(await readFile(path));
      if (old.includes(older.createdAt.slice(0, 10))) await unlink(path);
    }
  }
  console.log(JSON.stringify({ verified: true, captured: restored.createdAt, tables: tables.length,
    uploads: buckets.reduce((n, bucket) => n + restored.storage[bucket].length, 0) }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(() => {
    console.error('Recovery copy failed. Check project access, file capacity and Windows user identity. No credentials or record contents logged.');
    process.exitCode = 1;
  });
}
