// Local operator tool. Secrets are entered privately, never supplied as CLI arguments.
const { createInterface } = require("node:readline/promises");
const { Writable } = require("node:stream");
const { randomBytes, scryptSync } = require("node:crypto");
const { ConvexHttpClient } = require("convex/browser");

async function main() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url || new URL(url).protocol !== "https:")
    throw new Error(
      "Configure NEXT_PUBLIC_CONVEX_URL for the intended deployment first.",
    );
  if (!process.stdin.isTTY)
    throw new Error(
      "Run this command in an interactive terminal to enter secrets privately.",
    );
  const muted = new Writable({
    write(_chunk, _encoding, callback) {
      callback();
    },
  });
  const prompt = createInterface({
    input: process.stdin,
    output: muted,
    terminal: true,
  });
  async function secret(label) {
    process.stdout.write(label);
    const value = await prompt.question("");
    process.stdout.write("\n");
    return value;
  }
  console.log("Recovering the existing owner on " + new URL(url).hostname);
  let key, password, confirmation;
  try {
    key =
      process.env.CONVEX_DEPLOY_KEY ||
      (await secret("Deployment key (hidden): ")).trim();
    password = await secret("New password, 12–128 characters (hidden): ");
    confirmation = await secret("Confirm password (hidden): ");
  } finally {
    prompt.close();
  }
  if (
    !key ||
    password !== confirmation ||
    password.length < 12 ||
    password.length > 128
  )
    throw new Error(
      "A deployment key and matching passwords of 12–128 characters are required.",
    );
  const client = new ConvexHttpClient(url);
  client.setAdminAuth(key);
  const salt = randomBytes(16).toString("hex");
  const passwordHash =
    "scrypt$" + salt + "$" + scryptSync(password, salt, 64).toString("hex");
  await client.mutation("adminRecovery:resetPassword", {
    username: process.argv[2] || "admin",
    passwordHash,
  });
  const publicClient = new ConvexHttpClient(url);
  const login = await publicClient.action("authActions:login", {
    username: process.argv[2] || "admin",
    password,
  });
  if (!login)
    throw new Error(
      "Reset was applied, but login verification failed. Retry signing in.",
    );
  await publicClient.mutation("adminAuth:logout", {
    sessionToken: login.sessionToken,
  });
  console.log(
    "Owner password reset and verified. Previous sessions are revoked. Sign in with the password you entered.",
  );
}

main().catch(() => {
  console.error(
    "Owner recovery could not be completed. Check the target deployment, key permissions, and password entries. No new account was created.",
  );
  process.exitCode = 1;
});
