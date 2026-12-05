import { createServer, type IncomingMessage } from "node:http";
import type { Db } from "./db.ts";
import { fail, type Reply } from "./http.ts";
import { createRouter } from "./routes.ts";

const MAX_BODY = 64 * 1024;

class TooLarge extends Error {}

async function readBody(req: IncomingMessage): Promise<unknown> {
  if (req.method === "GET" || req.method === "HEAD") return null;
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    // sisa badan tetap dibaca (tanpa disimpan) agar balasan 413 sampai ke pengirim
    if (size <= MAX_BODY) chunks.push(chunk);
  }
  if (size > MAX_BODY) throw new TooLarge();
  return size ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : null;
}

export function createApp(db: Db) {
  const route = createRouter(db);

  return createServer(async (req, res) => {
    let reply: Reply;
    try {
      reply = await route({
        method: req.method ?? "GET",
        url: new URL(req.url ?? "/", "http://localhost"),
        headers: req.headers,
        body: await readBody(req),
      });
    } catch (error) {
      if (error instanceof TooLarge) reply = fail(413, "Kiriman terlalu besar");
      else if (error instanceof SyntaxError) reply = fail(400, "JSON tidak valid");
      else {
        console.error(error);
        reply = fail(500, "Kesalahan server");
      }
    }
    res.writeHead(reply.status, {
      "content-type": "application/json; charset=utf-8",
      "x-content-type-options": "nosniff",
      "cache-control": "no-store",
      ...reply.headers,
    });
    res.end(req.method === "HEAD" ? undefined : JSON.stringify(reply.body));
  });
}
