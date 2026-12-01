# Hope Ysabelle — Birthday Invitation (Vercel)

A dependency-free static, single-screen invitation with a Vercel Node.js RSVP function. The original 1086 × 1448 artwork is displayed without cropping or stretching; a blurred extension of the artwork fills the remaining screen space. The RSVP and calendar dialogs sit over the invitation. The main page never scrolls; dialogs may scroll internally on short screens to keep every field accessible. The original artwork is unchanged.

## 1. Create the private Google Sheet

1. Create a blank sheet at https://sheets.new (keep sharing restricted to the family).
2. Open Extensions → Apps Script. Replace the editor contents with `google-apps-script/Code.gs` and save.
3. In Project Settings → Script properties, add `RSVP_SHARED_SECRET` with a long random value (e.g. use `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Keep it private.
4. Select the `setup` function, click Run, and authorize the script. This creates the RSVP Responses tab, configures the timezone and stores the spreadsheet ID. If you already have an RSVP Responses tab from the previous version, the setup preserves existing entries if the headers match.
5. Deploy → New deployment → Web app. Execute as Me; Who has access: Anyone (not just anyone with a Google account). Deploy and copy the `/exec` URL. If updating an existing deployment, deploy a new version in Manage deployments. Some Google Workspace accounts disable anonymous web apps; use an account that permits this.

## 2. Deploy to Vercel

1. Extract the ZIP. Push its contents (including `api`, `public`, `package.json`, `vercel.json`) to a GitHub repository, ideally private. Do not upload real secrets to Git.
2. In Vercel, Add New → Project → import the repository. Set Framework Preset to Other, root directory to the extracted project root. The output directory `public` and serverless function are configured in `vercel.json`. No build or third-party packages are needed.
3. Add these environment variables for Production (and Preview if you want to test previews against the same sheet):
   - `GOOGLE_APPS_SCRIPT_URL` = your Apps Script web app `/exec` URL.
   - `RSVP_SHARED_SECRET` = the identical secret from Script properties.
4. Deploy. If environment variables are changed later, redeploy. Open the generated `https://...vercel.app` URL. Submit a test RSVP and check that a row appears in the private sheet before sharing the link. Remove the test row afterward.

Alternatively install Vercel CLI and run `npx vercel` from this folder, set the environment variables in the dashboard, then `npx vercel --prod`. For local frontend-only preview, run `python -m http.server 8000 --directory public`; use `npx vercel dev` with the environment variables for the backend. A normal static preview does not save RSVP data.

## Behavior

- Clicking January 16, 2027 or 2:00 PM opens calendar choices. The .ics file uses 06:00 UTC (2 PM Manila), with a tentative 4 PM Manila end time because the real end time was not supplied. Edit both `public/hope-birthday.ics` and the Google Calendar URL in `public/index.html` if needed. Calendar import requires guest confirmation and support from the phone/browser; it does not silently add an event.
- The printed venue and QR region both use the exact provided Google Maps URL.
- Music uses a synthesized instrumental arrangement of the public-domain Happy Birthday melody and starts on the first interaction when the browser allows it. Guests may pause it.
- The RSVP modal collects name, optional phone, attendance, adult/child counts, optional birthday wish and a timestamp. The API sends only validated data to Apps Script and confirms success only after it receives confirmation. A retry with the same request ID is deduplicated by Apps Script.
- Main page is no-scroll. On small screens, dialogs can scroll internally when needed.
- Search engine indexing is discouraged using noindex; this is not an access control. Anyone with the public URL can see the artwork and submit RSVPs. Share only with intended guests. For broader sharing, consider Vercel firewall/rate limits or a CAPTCHA; the simple honeypot and request validation are not strong bot protection. Keep the response spreadsheet private.
- `google-apps-script/Code.gs` is outside the public output. The secret and sheet ID are never shipped to the browser.

Official docs: https://vercel.com/docs/functions/runtimes/node-js and https://developers.google.com/apps-script/guides/web
