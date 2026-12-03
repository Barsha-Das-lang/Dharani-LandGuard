# LandGuard: Supabase officer authentication

This patch is intended for `Barsha-Das-lang/Dharani-LandGuard`, main as inspected at commit `1def2cf6a0fc78e6f8116c0cc3b98ab8181743dd`. It updates the actual `bhuurakshaa/landguard-frontend` app, not the unused Vite starter. It keeps Spring Boot and TiDB. The Supabase URL and publishable key supplied for the separate project are configured in the application; no service-role key is required. No land data is copied to Supabase.

## 1. Apply to a clean checkout

Open PowerShell in your clone of Dharani-LandGuard. Extract the integration ZIP somewhere outside the clone. Replace `C:\path\to\landguard_auth_integration` below with the extracted folder containing `apply_landguard_auth.py`.

```powershell
git status
git switch -c feature/supabase-auth
python "C:\path\to\landguard_auth_integration\apply_landguard_auth.py" . --check
python "C:\path\to\landguard_auth_integration\apply_landguard_auth.py" .
git diff --stat
git status
```

If the check rejects the checkout because the expected source has changed, do not force it. The script checks the edited anchors and existence of new files before writing. It is not a complete repository or a GitHub push. It is intentionally not re-entrant; applying it twice is rejected.

## 2. Create officer accounts

In https://supabase.com/dashboard/project/ibeiqooqytlhfhoylzgw, enable the Email provider, keep email confirmation enabled, and disable public signups if this project is exclusively for officers. Add a user under Authentication → Users and confirm the account only after verifying ownership of the email address. Copy its User UID. Repeat for each authorized officer. A Supabase user without an explicitly approved UID cannot access the dashboard or any protected API. User-editable metadata is ignored. This patch does not add a public signup, password-reset UI, or landowner portal.

## 3. Start Spring Boot

The previously committed TiDB credentials are exposed. Rotate them first. The patch replaces the hardcoded connection settings with environment variables. Set the actual *new* values locally; never paste a password into a Git-tracked file. The URL is the JDBC URL for your TiDB database, not your Supabase project URL.

From the repository root, in a PowerShell terminal:

```powershell
$env:LANDGUARD_DB_URL = 'jdbc:mysql://YOUR_TIDB_HOST:4000/dharani?sslMode=VERIFY_IDENTITY'
$env:LANDGUARD_DB_USERNAME = 'YOUR_TIDB_USERNAME'
$env:LANDGUARD_DB_PASSWORD = 'YOUR_ROTATED_TIDB_PASSWORD'
$env:LANDGUARD_OFFICER_UIDS = 'YOUR_SUPABASE_USER_UID'
# For multiple officers: 'first-uid,second-uid'
cd Bhulekh
.\mvnw.cmd spring-boot:run
```

The original POM requires Java 24. The backend must be running on port 8080. To use a different Supabase project later, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the backend environment and `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the frontend environment to the matching project values. Restart both processes after changes.

## 4. Start the frontend

Open a second terminal at the repository root:

```powershell
cd bhuurakshaa\landguard-frontend
npm ci
npm run dev
```

Open `http://localhost:5173` and sign in with the approved officer account. Vite forwards `/api` to the Java backend. For a deployed frontend, configure an HTTPS reverse proxy for `/api` to the backend; the local Vite proxy is not a production proxy. Review the existing controllers' localhost-only CORS configuration for any deployment requiring a different origin.

## 5. Verification checklist

- In a private window, open the dashboard: the login form should appear, without loading the land-record pages.
- With the backend running, `curl.exe -i http://localhost:8080/api/auth/me` and `curl.exe -i http://localhost:8080/api/owners` must return HTTP 401 without a token.
- Try the wrong password. The dashboard must remain locked.
- Create a confirmed Supabase test account not listed in `LANDGUARD_OFFICER_UIDS`; it must be denied with HTTP 403 by the Java backend.
- Sign in with an allowlisted, confirmed user; `/api/auth/me` should return the officer identity and existing pages should load.
- Reload and sign out; the dashboard should relock. After the access token expires, login is required again.
- Test a read and a permitted change using test records only. Never use real sensitive land records for testing.
- Remove an officer UID and restart the backend; that account must no longer access any protected API.

The browser keeps the access token in tab session storage, discards it on logout/expiry, and does not retain the refresh token. Supabase checks the token server-side on each protected request. Local logout discards the browser session; an already stolen valid access token can remain usable until expiry, so HTTPS and XSS prevention are essential. This is an officer-wide authorization model, not a landowner-specific access-control system. Existing audit and other business logic are unchanged. Full Java/React builds and live sign-in have not been run in the preparation environment.

## 6. Review and push

Review the changes locally and run the checks above. Then, from the clone root:

```powershell
git add Bhulekh/src/main/java/com/cure/Bhulekh/Security/OfficerAuthFilter.java Bhulekh/src/main/java/com/cure/Bhulekh/Controller/AuthController.java Bhulekh/src/main/resources/application.properties bhuurakshaa/landguard-frontend/src bhuurakshaa/landguard-frontend/vite.config.js LANDGUARD_AUTH_SETUP.md
git diff --cached --stat
git commit -m "Add Supabase officer authentication"
git push -u origin feature/supabase-auth
```

Open a pull request for review. Do not commit passwords, `.env` secrets or real land records. Removing the credentials in this commit does not remove them from earlier public Git history: rotate immediately, and coordinate any history cleanup with the repository owner.
