/**
 * Boots an embedded PostgreSQL 17 cluster for local development.
 * Usage: node scripts/local-db.mjs start|stop
 */

import fs from "node:fs";
import EmbeddedPostgres from "embedded-postgres";

const dataDir = new URL("../.localpg", import.meta.url).pathname;
const port = 54329;

const command = process.argv[2] || "start";

if (command === "stop") {
  try {
    const pg = new EmbeddedPostgres({
      databaseDir: dataDir,
      user: "portfolio",
      password: "portfolio",
      port,
      persistent: false,
    });
    await pg.stop();
    console.log("postgres stopped");
  } catch (err) {
    console.log("already stopped or stop failed:", err.message);
  }
  process.exit(0);
}

if (command === "start") {
  const firstRun = !fs.existsSync(`${dataDir}/PG_VERSION`);
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "portfolio",
    password: "portfolio",
    port,
    persistent: true,
  });
  if (firstRun) {
    await pg.initialise();
  }
  await pg.start();
  if (firstRun) {
    await pg.createDatabase("portfolio");
    console.log("database 'portfolio' created");
  }
  console.log(`postgres ready on port ${port}`);
  // keep process alive
  setInterval(() => {}, 1 << 30);
}
