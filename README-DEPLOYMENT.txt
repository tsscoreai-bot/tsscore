TSSCORE.AI — deployment notes

Proposed free hosting hostname: https://tsscoreai.pages.dev
GA4 Measurement ID: G-QCNZ7W3S4N

IMPORTANT: Cloudflare Pages project names must be available. When creating the Pages project,
try the project name "tsscoreai". If Cloudflare assigns a different *.pages.dev hostname,
replace https://tsscoreai.pages.dev in:
- all HTML canonical and Open Graph URLs
- sitemap.xml
- robots.txt
Then redeploy.

Google Analytics:
- GA4 is configured through the site's existing consent-gated analytics code.
- Visitors must accept analytics cookies before GA4 loads.
- Test after deployment in GA4 > Reports > Realtime.

Contact form:
- The form includes client-side validation and email/WhatsApp fallback.
- Automatic server-side email delivery is NOT configured in this static package.
- Do not claim online form submissions are delivered until a form backend/provider and its credentials are configured.

Deployment:
- Upload the contents of the TSSCORE.AI-website folder to a GitHub repository.
- Connect the repository to Cloudflare Pages.
- For a plain static HTML site, use the project root as the output directory and no build command.
