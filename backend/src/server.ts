import { fileURLToPath } from "node:url";
import { createApp } from "./app.ts";
import { openDb } from "./db.ts";

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "127.0.0.1";
const dbPath = process.env.DB_PATH ?? fileURLToPath(new URL("../data/nadaloka.db", import.meta.url));

createApp(openDb(dbPath)).listen(port, host, () => {
  console.log(`API Nadaloka berjalan di http://${host}:${port}`);
});
