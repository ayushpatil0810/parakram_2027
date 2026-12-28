import { loadEnvConfig } from "@next/env";
import { readFileSync } from "node:fs";
import { getMigrations } from "better-auth/db/migration";
import { auth, pool } from "../lib/server";
import { defaults, event } from "../lib/model";
loadEnvConfig(process.cwd());
async function setup() {
  if (process.env.DATABASE_URL_DIRECT) process.env.DATABASE_URL = process.env.DATABASE_URL_DIRECT;
  const migrations = await getMigrations(auth().options);
  await migrations.runMigrations();
  const db = pool();
  await db.query(readFileSync("lib/schema.sql", "utf8"));
  await db.query("INSERT INTO festival(season,settings) VALUES($1,$2) ON CONFLICT DO NOTHING", [
    event,
    defaults,
  ]);
  console.log("Festival database ready");
}
setup()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => (process.env.DATABASE_URL ? pool().end() : undefined));
