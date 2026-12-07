// Creates one login for every approved BPO that does not have one yet, using the
// email in bpo_contacts. Run it yourself:  npm run logins
//
// It needs the Supabase SECRET key (Dashboard → Project Settings → API Keys).
// The key is typed at the prompt and never saved. New passwords are written to a
// CSV one folder ABOVE this project, so they cannot be committed.
import { randomInt } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = resolve(root, "..", "bpo-games-logins.csv");

function envFromFile(name) {
  const line = readFileSync(resolve(root, ".env.local"), "utf8").split(/\r?\n/).find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1).trim();
}

function askHidden(question) {
  let muted = false;
  const output = new Writable({
    write(chunk, _enc, done) {
      if (!muted) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((ok) => {
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      ok(answer.trim());
    });
    muted = true;
  });
}

// no look-alike characters (0/O, 1/l/I), since people may type these by hand
const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const password = () => Array.from({ length: 16 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

function check({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

const url = envFromFile("NEXT_PUBLIC_SUPABASE_URL");
if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing from .env.local");
const key = process.env.SUPABASE_SECRET_KEY || (await askHidden("Paste the Supabase secret key (it stays hidden), then press Enter: "));
if (!key || key.startsWith("sb_publishable_")) throw new Error("That is not the secret key.");

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const bpos = check(await sb.from("bpos").select("id, name, bpo_contacts(email)").eq("status", "approved").order("name"));
const linked = new Set(check(await sb.from("profiles").select("bpo_id").eq("role", "bpo")).map((p) => p.bpo_id));

let created = 0;
for (const bpo of bpos) {
  if (linked.has(bpo.id)) {
    console.log(`skip     ${bpo.name}: already has a login`);
    continue;
  }
  const email = bpo.bpo_contacts?.email;
  if (!email) {
    console.log(`skip     ${bpo.name}: no email on file`);
    continue;
  }
  const secret = password();
  // an email that already exists is refused here, so existing accounts are never changed
  const { data, error } = await sb.auth.admin.createUser({ email, password: secret, email_confirm: true });
  if (error) {
    console.log(`FAILED   ${bpo.name} (${email}): ${error.message}`);
    continue;
  }
  const link = await sb.from("profiles").insert({ user_id: data.user.id, role: "bpo", bpo_id: bpo.id });
  if (link.error) {
    await sb.auth.admin.deleteUser(data.user.id); // do not leave a login that opens nothing
    console.log(`FAILED   ${bpo.name}: ${link.error.message}`);
    continue;
  }
  // saved one by one, so a later failure cannot lose a password already set
  if (!existsSync(outFile)) appendFileSync(outFile, "bpo,email,password\n");
  appendFileSync(outFile, `"${bpo.name.replaceAll('"', '""')}",${email},${secret}\n`);
  created++;
  console.log(`created  ${bpo.name}: ${email}`);
}

console.log(`\n${created} login(s) created.${created ? ` Passwords are in ${outFile}` : ""}`);
