import express, { type ErrorRequestHandler, type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import helmet from "helmet";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import router from "./routes";
import { safeError } from "./lib/errors";
import { signInConfigured } from "./middlewares/adminAuth";
import { logger } from "./lib/logger";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";

const app: Express = express();

// The API always runs behind one platform proxy (Vercel or the Replit router),
// which sets X-Forwarded-For. Trusting that single hop gives req.ip the real
// visitor address, so the enquiry rate limit counts each visitor separately
// instead of treating every request as coming from the proxy.
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          // A tracking number opens that shipment, so it is not written to the log.
          url: req.url?.split("?")[0].replace(/(\/shipments\/)[^/]+/, "$1[number]"),
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

// The website calls the API on the same origin, which needs no CORS headers.
// Cross-origin browser access (with credentials) is only granted to origins
// listed explicitly in ALLOWED_ORIGINS (comma-separated, exact match).
const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  }),
);
app.use(helmet());
// JSON only: an HTML form on another website cannot submit here without a CORS check.
app.use(express.json({ limit: "64kb" }));

// Answers can hold shipment, customer or staff data, so no browser or proxy keeps a copy.
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

// Without Clerk keys the middleware rejects every request, so it is only mounted when sign-in is set up.
// Admin and portal routes then answer 503; the public forms and tracking are unaffected.
if (signInConfigured) {
  app.use(
    clerkMiddleware((req) => ({
      publishableKey: publishableKeyFromHost(
        getClerkProxyHost(req) ?? "",
        process.env.CLERK_PUBLISHABLE_KEY,
      ),
    })),
  );
}

app.use("/api", router);

// Last resort: a JSON answer without internal details, and a log line without submitted values.
const onError: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = Number((error as { status?: unknown })?.status);
  const clientError = status >= 400 && status < 500;
  if (!clientError) req.log.error({ error: safeError(error) }, "Unhandled API error");
  res.status(clientError ? status : 500).json({ error: clientError ? "Invalid request" : "Something went wrong. Please try again later." });
};
app.use(onError);

export default app;
