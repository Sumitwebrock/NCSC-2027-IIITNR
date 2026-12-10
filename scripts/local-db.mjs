// Local PostgreSQL for development, no Docker or system install needed.
// Data lives in ./.local-pg (git-ignored). Stop with Ctrl+C.
import EmbeddedPostgres from 'embedded-postgres';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('.local-pg');
const port = Number(process.env.LOCAL_PG_PORT || 54329);
const firstRun = !fs.existsSync(path.join(dir, 'PG_VERSION'));

const pg = new EmbeddedPostgres({
  databaseDir: dir,
  user: 'ncsc',
  password: 'ncsc',
  port,
  persistent: true,
  onLog: () => {}
});

if (firstRun) await pg.initialise();
await pg.start();
if (firstRun) await pg.createDatabase('ncsc');
console.log(`🐘 Local Postgres ready: postgresql://ncsc:ncsc@localhost:${port}/ncsc`);

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
setInterval(() => {}, 1 << 30);
