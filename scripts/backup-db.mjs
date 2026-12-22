
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

console.log(process.env.SUPABASE_DB_URL)

const databaseUrl = process.env.SUPABASE_DB_URL;

if (!databaseUrl) {
  throw new Error("SUPABASE_DB_URL is missing");
}

const timestamp = new Date()
  .toISOString()
  .replace(/[:.]/g, "-");

const backupDir = path.resolve("backups", timestamp);

mkdirSync(backupDir, { recursive: true });

const backups = [
  {
    name: "roles.sql",
    args: ["--role-only"],
  },
  {
    name: "schema.sql",
    args: [],
  },
  {
    name: "data.sql",
    args: ["--data-only", "--use-copy"],
  },
];

for (const backup of backups) {
  const output = path.join(backupDir, backup.name);

  console.log(`Creating ${backup.name}...`);

  execFileSync(
    "supabase",
    [
      "db",
      "dump",
      `--remote=${databaseUrl}`,
      ...backup.args,
      "-f",
      output,
    ],
    { stdio: "inherit" }
  );

  console.log(`Created: ${output}`);
}

console.log(`Backup completed: ${backupDir}`);
