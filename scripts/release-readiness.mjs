import { readFile } from "node:fs/promises";

async function readEnvFile(path) {
  try {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    return Object.fromEntries(source.split(/\r?\n/).flatMap((line) => {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (!match) return [];
      const value = match[2].trim().replace(/^(['"])(.*)\1$/, "$2");
      return [[match[1].trim(), value]];
    }));
  } catch {
    return {};
  }
}

const local = await readEnvFile("../.env.local");
const productionLocal = await readEnvFile("../.env.production.local");
const value = (key) => process.env[key]?.trim() || productionLocal[key]?.trim() || local[key]?.trim() || "";
const blockers = [];
const warnings = [];

function requireValue(key, description) {
  if (!value(key)) blockers.push(`${key}: ${description}`);
}

requireValue("NEXT_PUBLIC_SUPABASE_URL", "add the public Supabase project URL to the hosting environment");
requireValue("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "add the Supabase publishable key to the hosting environment");
if (!value("SUPABASE_SECRET_KEY") && !value("SUPABASE_SERVICE_ROLE_KEY")) blockers.push("SUPABASE_SECRET_KEY: add a server-only Supabase secret for error monitoring (never prefix it with NEXT_PUBLIC_)");

const siteUrl = value("NEXT_PUBLIC_SITE_URL");
try {
  const parsed = new URL(siteUrl);
  if (parsed.protocol !== "https:") blockers.push("NEXT_PUBLIC_SITE_URL: the published site must use https://");
  if (["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)) blockers.push("NEXT_PUBLIC_SITE_URL: replace the local address with the final public domain");
  if (parsed.pathname !== "/" || parsed.search || parsed.hash) blockers.push("NEXT_PUBLIC_SITE_URL: use only the site origin, without a path, query, or hash");
} catch {
  blockers.push("NEXT_PUBLIC_SITE_URL: set the complete production origin, for example https://gospelarrow.example");
}

try {
  const supabaseUrl = new URL(value("NEXT_PUBLIC_SUPABASE_URL"));
  if (supabaseUrl.protocol !== "https:" || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(value("NEXT_PUBLIC_SUPABASE_URL"))) {
    blockers.push("NEXT_PUBLIC_SUPABASE_URL must match the Supabase project origin used in the connection policy.");
  }
} catch {
  if (value("NEXT_PUBLIC_SUPABASE_URL")) blockers.push("NEXT_PUBLIC_SUPABASE_URL: enter a valid absolute URL");
}

const credentials = [value("SUPABASE_SECRET_KEY"), value("SUPABASE_SERVICE_ROLE_KEY")].filter(Boolean);
const publicKey = value("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
if (publicKey.startsWith("sb_secret_") || credentials.includes(publicKey)) {
  blockers.push("Configure only the publishable key for browser clients.");
}
for (const name of Object.keys({ ...local, ...productionLocal, ...process.env })) {
  if (name.startsWith("NEXT_PUBLIC_") && credentials.includes(value(name))) {
    blockers.push("A server credential has been assigned to a public environment variable. Remove it before building.");
    break;
  }
}

if (!value("NEXT_PUBLIC_DISCORD_SERVER_INVITE_URL")) warnings.push("Discord invite URL is not configured; Discord invitations will be hidden.");
if (!/^\d{17,20}$/.test(value("NEXT_PUBLIC_DISCORD_SERVER_ID"))) warnings.push("Discord server ID is not configured; Discord rooms and events will be hidden.");

console.log("GospelArrow release preflight");
console.log(`Blockers: ${blockers.length}`);
for (const item of blockers) console.log(`  - ${item}`);
console.log(`Warnings: ${warnings.length}`);
for (const item of warnings) console.log(`  - ${item}`);

if (blockers.length) {
  console.log("Result: NOT READY — resolve the blockers after selecting a host and domain.");
  process.exitCode = 1;
} else {
  console.log("Result: READY — environment values are suitable for a production verification deployment.");
}
