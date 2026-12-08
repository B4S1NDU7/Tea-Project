import 'dotenv/config';
import { createInterface } from 'node:readline/promises';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { configureDns } from '../config/dns.js';

async function askLine(question) {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await prompt.question(question)).trim();
  } finally {
    prompt.close();
  }
}

function askHidden(question) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    return Promise.reject(new Error('Run this command in an interactive terminal so the password stays hidden.'));
  }

  const input = process.stdin;
  input.setEncoding('utf8');
  input.setRawMode(true);
  input.resume();
  process.stdout.write(question);

  return new Promise((resolve, reject) => {
    let value = '';
    const finish = (callback, result) => {
      input.setRawMode(false);
      input.removeListener('data', onData);
      process.stdout.write('\n');
      callback(result);
    };
    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === '\u0003' || character === '\u0004') {
          finish(reject, new Error('Admin setup cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          finish(resolve, value);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          if (value.length) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        if (character >= ' ') {
          value += character;
          process.stdout.write('*');
        }
      }
    };
    input.on('data', onData);
  });
}

async function createAdmin() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in backend/.env before creating the admin account.');
  configureDns();

  const name = await askLine('Admin name: ');
  const email = (await askLine('Admin login email (username): ')).toLowerCase();
  if (name.length < 2) throw new Error('Admin name must be at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid admin email address.');

  await mongoose.connect(process.env.MONGODB_URI);
  if (await User.exists({ role: 'admin' })) {
    throw new Error('An admin account already exists. Admin creation is limited to one account.');
  }
  if (await User.exists({ email })) {
    throw new Error('That email is already registered. Use a different admin login email.');
  }

  const password = await askHidden('Admin password (hidden): ');
  if (password.length < 8) throw new Error('Admin password must be at least 8 characters.');
  const confirmation = await askHidden('Confirm admin password: ');
  if (password !== confirmation) throw new Error('The passwords do not match.');

  await User.create({ name, email, password, role: 'admin' });
  console.log('Admin account created in MongoDB. Sign in with the email you entered.');
}

try {
  await createAdmin();
} catch (error) {
  console.error(`Admin setup failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
