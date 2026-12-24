# JARVIS Web Assistant

GitHub Pages frontend + Cloudflare Worker backend + Groq-hosted GPT-OSS 20B.

## Architecture
- Frontend: this repository, hosted on GitHub Pages.
- Backend: `worker.js`, deployed to Cloudflare Workers.
- Model: Groq model ID `openai/gpt-oss-20b`.
- Secret: `GROQ_API_KEY`, stored only in Cloudflare Worker secrets.
- The browser never receives the Groq API key.

## Deploy the backend
1. Create/sign in to a Cloudflare account. If the service requires an adult account holder, ask a parent/guardian to handle the account and billing settings.
2. In Cloudflare, open **Workers & Pages** and create a Worker from the GitHub repository `aarrjjuunnn/jarvis-public`.
3. Set the Worker entry point to `worker.js` and use the included `wrangler.jsonc` configuration. Deploy it.
4. In the Worker settings, open **Variables and Secrets** and add a secret named `GROQ_API_KEY`. Paste the key generated in GroqCloud. Never add it to GitHub or this website.
5. Confirm the Worker URL, normally `https://jarvis-api.<your-account-subdomain>.workers.dev`.
6. Open the JARVIS website, select Settings, and enter the full URL ending in `/api/chat`.

## Test
Open the JARVIS site and ask: `Say hello and identify the model you are running.`
If the Worker returns an error, inspect the Worker logs and confirm the secret is named exactly `GROQ_API_KEY`.

## Limits and caveats
- Cloudflare Workers Free currently includes up to 100,000 requests/day, subject to its CPU and other account limits. This is the backend request allowance, not free Groq inference. See Cloudflare's current limits: https://developers.cloudflare.com/workers/platform/limits/
- Groq model availability and free-tier token/request quotas are separate and can change. Groq retired its Llama 3.2 3B preview model on April 14, 2025. The Worker therefore uses `openai/gpt-oss-20b`, which is listed in Groq's current supported models. This is not the same model family or size as your original local Llama 3.2 3B choice.
- The Worker applies a basic per-IP limit of 10 requests/minute. It is a public endpoint, so do not publish the Worker URL as a general API.
- Browser voice recognition is not supported consistently on iPhone. The site must remain open and active for wake-word listening; iOS will not allow a normal webpage to keep listening when Safari is closed or the phone is locked.
- Chat history remains in each browser's local storage and does not sync between devices.

## Existing GitHub Pages site
https://aarrjjuunnn.github.io/jarvis-public/
