// Manage who can use the "Admin log-in" page.
//
//   npm run admin -- add        Register an admin (asks for name, email and password)
//   npm run admin -- list       Show the registered names
//   npm run admin -- remove     Remove an admin by name
//
// Only a salted hash of "email + password" is saved in src/data/admins.json, so the
// public repository never contains anyone's email address or password.
// Commit and push the changed file for the live site to pick it up.

import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const FILE = new URL('../src/data/admins.json', import.meta.url);
const data = JSON.parse(readFileSync(FILE, 'utf8'));

function save() {
  writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
}

// Must match the check in src/pages/admin.astro.
function hashLogin(email, password, saltHex) {
  const secret = `${email.trim().toLowerCase()}\n${password}`;
  return pbkdf2Sync(secret, Buffer.from(saltHex, 'hex'), data.iterations, 32, 'sha256').toString('hex');
}

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let hidden = false;
// While a password is typed nothing is echoed (like `sudo`), only the final line break.
rl._writeToOutput = (s) => {
  if (!hidden || /^\r?\n$/.test(s)) rl.output.write(s);
};
const lines = rl[Symbol.asyncIterator]();
async function ask(q, hide = false) {
  rl.setPrompt(q);
  rl.prompt();
  hidden = hide;
  const { value = '' } = await lines.next();
  hidden = false;
  return value;
}
const askHidden = (q) => ask(q, true);

const command = process.argv[2];

try {
  if (command === 'add') {
    const name = (await ask('Name (shown only in this list, e.g. "Souvik"): ')).trim();
    const email = (await ask('Email: ')).trim();
    if (!name || !email.includes('@')) throw new Error('A name and a valid email are needed.');
    if (data.admins.some((a) => a.name.toLowerCase() === name.toLowerCase())) {
      throw new Error(`"${name}" is already registered. Remove it first to change the password.`);
    }
    const password = await askHidden('Password: ');
    const again = await askHidden('Password again: ');
    if (password !== again) throw new Error('The two passwords do not match. Nothing was saved.');
    if (password.length < 10) throw new Error('Use at least 10 characters. Nothing was saved.');
    const salt = randomBytes(16).toString('hex');
    data.admins.push({ name, salt, hash: hashLogin(email, password, salt) });
    save();
    console.log(`\nAdded "${name}". Commit and push src/data/admins.json to make it live.`);
  } else if (command === 'list') {
    if (!data.admins.length) console.log('No admins registered yet.');
    data.admins.forEach((a) => console.log(`- ${a.name}`));
  } else if (command === 'remove') {
    const name = (await ask('Name to remove: ')).trim().toLowerCase();
    const before = data.admins.length;
    data.admins = data.admins.filter((a) => a.name.toLowerCase() !== name);
    if (data.admins.length === before) throw new Error('No admin with that name.');
    save();
    console.log('Removed. Commit and push src/data/admins.json to make it live.');
  } else {
    console.log('Usage: npm run admin -- add | list | remove');
  }
} catch (err) {
  console.error(`\n${err.message}`);
  process.exitCode = 1;
} finally {
  rl.close();
}
