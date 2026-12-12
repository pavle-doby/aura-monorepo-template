import express from "express";
import cors from "cors";

import { env } from "./env";
import { green } from "./utils/consoleColors";
import { handleError, handleErrorNotFound } from "./middleware/error";
import { handleAuth } from "./middleware/auth";
import { logger, handleLogs } from "./logger";
import { posthogAdapter } from "./adapters";

import apiRoutes from "./routes/apiRoutes";
import apiPublicRoutes from "./routes/apiPublicRoutes";

const app: express.Express = express();

// One proxy (Railway's edge) sits in front of the API, so req.ip is the address it saw connect:
// the visitor's real IP. The left of X-Forwarded-For is whatever the client sent, so it can't be trusted.
app.set("trust proxy", 1);

app.use(
  cors({
    origin: (env.CORS_ENABLED_URL || "").split(","),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      // posthog-js `tracing_headers` (apps/web/adapters/posthog.ts) adds these to API calls
      "X-POSTHOG-DISTINCT-ID",
      "X-POSTHOG-SESSION-ID",
      "X-POSTHOG-WINDOW-ID",
      "traceparent",
    ],
  })
);

app.use(express.json());
app.use(handleLogs);
posthogAdapter.setupRequestContext(app);

app.use("/api", apiPublicRoutes);
app.use("/api", handleAuth, apiRoutes);

// Error handling middlewares (should be last!!!)
app.use(handleErrorNotFound);
app.use(handleError);

const PORT = Number(env.PORT ?? env.SERVER_PORT);

app.listen(
  //
  PORT,
  () => console.log(`[${green("Server")}] Running on: http://localhost:${PORT}`)
);

process.on("uncaughtException", (error) => {
  logger.fatal(error, "uncaught exception detected");
});

// Flush queued PostHog events before the process exits (deploys, bun --watch restarts)
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    await posthogAdapter.shutdown();
    process.exit(0);
  });
}

export default app;
