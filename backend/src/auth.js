import {
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
import { query, databaseEnabled } from "./db/index.js";

const derive = promisify(scrypt);
const ttl = 7 * 24 * 60 * 60 * 1000;
const production = process.env.NODE_ENV === "production";
const cookie = {
  httpOnly: true,
  sameSite: production ? "none" : "lax",
  secure: production,
  path: "/api",
};
const digest = (token) => createHash("sha256").update(token).digest("hex");
const attempts = new Map();
const asyncRoute = (fn) => (req, res, next) => fn(req, res, next).catch(next);

function limit(req, res, next) {
  const now = Date.now();
  for (const [key, item] of attempts)
    if (item.until <= now) attempts.delete(key);
  const item = attempts.get(req.ip) || { count: 0, until: now + 600000 };
  attempts.set(req.ip, item);
  if (++item.count > 25)
    return res
      .status(429)
      .json({ error: "Too many attempts. Please try again in ten minutes." });
  next();
}

async function signIn(req, res) {
  const register = req.path.endsWith("/register");
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password = req.body?.password;
  if (
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
    email.length > 254 ||
    email.includes("\0")
  )
    return res.status(400).json({ error: "Enter a valid email address." });
  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 256
  )
    return res
      .status(400)
      .json({ error: "Use a password between 12 and 256 characters." });

  let user;
  if (!register)
    user = (
      await query("SELECT id,password_hash FROM accounts WHERE email=$1", [
        email,
      ])
    ).rows[0];
  const [salt, expected] = user?.password_hash.split(":") || [
    randomBytes(16).toString("hex"),
  ];
  const hash = await derive(password, salt, 64, {
    N: 65536,
    r: 8,
    p: 2,
    maxmem: 96 * 1024 * 1024,
  });
  if (register) {
    user = (
      await query(
        "INSERT INTO accounts(id,email,password_hash) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id",
        [randomUUID(), email, salt + ":" + hash.toString("hex")],
      )
    ).rows[0];
    if (!user)
      return res
        .status(409)
        .json({
          error: "Unable to create this account. Try signing in instead.",
        });
  } else if (!user || !timingSafeEqual(hash, Buffer.from(expected, "hex"))) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  const token = randomBytes(32).toString("hex");
  await query(
    "DELETE FROM account_logins WHERE expires_at<=now() OR token_hash=$1",
    [req.loginHash],
  );
  await query("INSERT INTO account_logins VALUES($1,$2,$3)", [
    digest(token),
    user.id,
    new Date(Date.now() + ttl),
  ]);
  res.cookie("care_login", token, { ...cookie, maxAge: ttl });
  res.status(register ? 201 : 200).json({ user: { id: user.id, email } });
}

export function installAuth(app, origins) {
  app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    if (!databaseEnabled)
      return res
        .status(503)
        .json({
          error: "Accounts require PostgreSQL. Configure DATABASE_URL.",
        });
    if (
      req.method !== "GET" &&
      ((!req.is("application/json") &&
        req.headers["content-type"] !== "application/json") ||
        (req.headers.origin && !origins.includes(req.headers.origin)))
    ) {
      return res
        .status(403)
        .json({ error: "Request origin or content type not allowed." });
    }
    const token = req.headers.cookie?.match(
      /(?:^|;\s*)care_login=([a-f0-9]{64})(?:;|$)/,
    )?.[1];
    req.loginHash = token ? digest(token) : null;
    next();
  });
  app.post(
    ["/api/auth/register", "/api/auth/login"],
    limit,
    asyncRoute(signIn),
  );
  app.post(
    "/api/auth/logout",
    asyncRoute(async (req, res) => {
      await query("DELETE FROM account_logins WHERE token_hash=$1", [
        req.loginHash,
      ]);
      res.clearCookie("care_login", cookie).json({ user: null });
    }),
  );
  app.use(
    "/api",
    asyncRoute(async (req, res, next) => {
      if (req.loginHash)
        req.user = (
          await query(
            "SELECT a.id,a.email FROM accounts a JOIN account_logins l ON l.account_id=a.id WHERE l.token_hash=$1 AND l.expires_at>now()",
            [req.loginHash],
          )
        ).rows[0];
      if (req.method === "GET" && req.path === "/auth/me")
        return res.json({ user: req.user || null });
      if (
        !req.user ||
        (req.headers["x-account"] && req.headers["x-account"] !== req.user.id)
      )
        return res.status(401).json({ error: "Please sign in again." });
      next();
    }),
  );
}
