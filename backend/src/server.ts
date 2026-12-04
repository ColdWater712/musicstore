import { createServer } from "node:http";
import { route, type Reply } from "./routes.ts";

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "127.0.0.1";

const server = createServer((req, res) => {
  let reply: Reply;
  try {
    reply = route(req.method ?? "GET", new URL(req.url ?? "/", "http://localhost"));
  } catch (error) {
    console.error(error);
    reply = { status: 500, body: { error: "Kesalahan server" } };
  }
  res.writeHead(reply.status, {
    "content-type": "application/json; charset=utf-8",
    "x-content-type-options": "nosniff",
  });
  res.end(req.method === "HEAD" ? undefined : JSON.stringify(reply.body));
});

server.listen(port, host, () => {
  console.log(`API Nadaloka berjalan di http://${host}:${port}`);
});
