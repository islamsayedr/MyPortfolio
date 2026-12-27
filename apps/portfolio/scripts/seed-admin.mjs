// Create (or reset the password of) the single dashboard admin in D1.
//
// Usage:
//   ADMIN_PASSWORD='...' npm run seed:admin            # local D1
//   ADMIN_PASSWORD='...' npm run seed:admin -- --remote  # production D1
//
// Optional: ADMIN_EMAIL (default islamsayedr@gmail.com),
//           ADMIN_NAME  (default "Islam Sayed").
//
// The password is only read from the environment, hashed with Better
// Auth's own hasher, and never written to disk or printed. Requires
// wrangler to be authenticated for --remote (wrangler login).
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'

const remote = process.argv.includes('--remote')
const email = (process.env.ADMIN_EMAIL || 'islamsayedr@gmail.com').trim().toLowerCase()
const name = (process.env.ADMIN_NAME || 'Islam Sayed').trim()
const password = process.env.ADMIN_PASSWORD

if (!password || password.length < 8) {
  console.error('Set ADMIN_PASSWORD (at least 8 characters) in the environment first.')
  process.exit(1)
}

const q = value => `'${String(value).replaceAll("'", "''")}'`
const now = Date.now()
const userId = randomUUID()
const accountId = randomUUID()
const hash = await hashPassword(password)

// Upsert by email: re-running resets the admin password instead of
// creating a duplicate account. The credential account row is replaced
// so the new hash always wins.
const sql = `
INSERT INTO user (id, name, email, email_verified, image, created_at, updated_at)
VALUES (${q(userId)}, ${q(name)}, ${q(email)}, 1, NULL, ${now}, ${now})
ON CONFLICT(email) DO UPDATE SET name = excluded.name, updated_at = excluded.updated_at;
DELETE FROM account WHERE provider_id = 'credential'
  AND user_id = (SELECT id FROM user WHERE email = ${q(email)});
INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
VALUES (${q(accountId)}, (SELECT id FROM user WHERE email = ${q(email)}), 'credential',
        (SELECT id FROM user WHERE email = ${q(email)}), ${q(hash)}, ${now}, ${now});
DELETE FROM session WHERE user_id = (SELECT id FROM user WHERE email = ${q(email)});
`

execFileSync(
  'npx',
  ['wrangler', 'd1', 'execute', 'xlancer-db', remote ? '--remote' : '--local', '--command', sql],
  { stdio: 'inherit' },
)
console.log(`Admin ${email} seeded in ${remote ? 'remote' : 'local'} D1. Sign in at /login.`)
