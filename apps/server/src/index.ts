import { loadServerEnv } from "./config/env";
import app from "./app";

const env = loadServerEnv();

const server = app.listen(env.port, () => {
  console.log(
    `[petepet-server] Listening on http://localhost:${env.port} (env=${env.nodeEnv})`
  );
});

function shutdown(signal: string) {
  console.log(`[petepet-server] Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
