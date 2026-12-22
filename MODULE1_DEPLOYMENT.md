# Module 1: Deployment and Account Recovery

Module 1 is implemented locally. It has not been deployed to the live Convex backend or Vercel website.

## Deploy the backend and website together

1. Test the release on a separate Convex deployment and Vercel preview before updating the live site. Use a preview key for previews, not the production key.
2. For the live release, confirm the Vercel production project uses the Convex deployment containing your existing data and Super Admin account.
3. Set `CONVEX_DEPLOY_KEY` in Vercel's Production environment to that deployment's key with `deployment:deploy` permission. Keep it private.
4. Set Vercel's Build Command to:

   ```sh
   npx convex deploy --cmd "npm run build" --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL
   ```

5. Push this release to the Vercel-connected branch and deploy during a quiet period. The release changes the login API and protected function arguments, so an old frontend is incompatible with the new backend. Existing open tabs should refresh after release.
6. Sign in again at `/admin/login`. Old signed-cookie sessions will no longer work. Your existing Super Admin password is preserved and automatically upgraded to salted scrypt storage on successful sign-in.
7. Check Accounts, Password & security, and an ordinary guest booking before ending the release window.

Deploying only the frontend leaves it calling functions that do not exist yet. Deploying only the backend causes old clients to fail authorization. The combined build command publishes both parts of the release; it is not a zero-downtime guarantee.

`ADMIN_SESSION_SECRET` is no longer used. Sessions are random, expire after 12 hours, and are validated against Convex. Only session-token hashes are stored in the database.

## Roles and existing data

- The existing Super Admin account is retained; login and demo seeding do not create another owner.
- Super Admin creates Driver and Hotel accounts at `/admin/accounts`. A Hotel account must be linked to an existing hotel.
- Driver and Hotel accounts land at `/admin/workspace`. This module provides restricted, read-only assignment access. Detailed dashboards, availability editing, trip progress, and assignment-management features remain in their later roadmap modules.
- The schema temporarily accepts the old `editor` value to avoid rejecting legacy records during deployment. It cannot sign in or use a session. If old Editor records exist, run the internal `adminRecovery:migrateLegacyRoles` mutation as a deployment operator. It converts them to inactive Driver accounts; review each account before activating it. The compatibility schema value can be removed after migration.
- Old guest bookings do not have access tokens. Super Admin can use **Bookings → Guest access link** to create a private link for a traveler. Replacing a link revokes the previous guest token.
- New guest bookings retain their access token in that browser tab's session storage. A private guest link can restore access in another browser. Booking IDs alone no longer grant access.

## Password recovery

Driver and Hotel accounts:

1. Select **Forgot your password?** on the sign-in screen and submit the username.
2. Super Admin reviews the request in **Accounts → Password recovery requests**.
3. Generate a reset link and share it privately with the verified account holder. Links expire after 30 minutes, work once, and are replaced when a new link is generated.
4. Completing the reset revokes the account's existing sessions. Changes to roles, hotel assignments, or active status also revoke sessions.

Recovery is Super Admin assisted. This release does not send recovery email; automated notifications remain in Module 9.

For a locked-out Super Admin, use the local operator tool after deploying this release:

```sh
npm run recover-owner
```

It loads the target URL from `.env` / `.env.local`, shows the target deployment, and privately prompts for a deployment key and a new password. The key needs `deployment:functions:runInternalMutations`. It resets the existing `admin` owner, verifies login, and revokes the verification session. To recover a differently named owner, run `npm run recover-owner -- username`. Requires Node.js 22 or later.

Do not store the password or key in this document or commit them to Git.

## Verification

```sh
npm test
npm run lint
npm run build
```

The authorization suite exercises legacy-password migration, session expiry/revocation, account management, role restrictions, reset-token expiry and replay, guest access, partner assignment isolation, upload validation, and internal-only demo tooling. These tests use `convex-test`; they do not modify the live database or replace testing a staged deployment.
