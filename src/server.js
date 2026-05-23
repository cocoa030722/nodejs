const app = require("./app");
const config = require("./config");
const db = require("./config/database");

async function start() {
  await db.connect();

  const server = app.listen(config.port, () => {
    console.log(
      `[Server] Running in ${config.env} mode on port ${config.port}`,
    );
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `[Server] Port ${config.port} is already in use. Please stop the other process or change the port.`,
      );
      process.exit(1);
    } else {
      console.error("[Server] Unexpected server error:", err);
      process.exit(1);
    }
  });

  // SIGINT(Ctrl+C) / SIGTERM(컨테이너 종료) 처리
  const shutdown = async (signal) => {
    console.log(`\n[Server] ${signal} received — shutting down`);

    // 새 커넥션 수락을 중단하고 기존 커넥션이 끊길 때까지 대기
    server.close(async () => {
      await db.disconnect();
      process.exit(0);
    });

    // 열린 커넥션이 남아 있어도 일정 시간 후 강제 종료하여 포트 반환 보장
    setTimeout(() => {
      console.error("[Server] Graceful shutdown timed out — forcing exit");
      process.exit(1);
    }, 10_000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err) => {
  console.error("[Server] Startup failed:", err);
  process.exit(1);
});
