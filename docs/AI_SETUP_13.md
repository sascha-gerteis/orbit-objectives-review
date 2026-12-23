# Ask ORBIT — release 13

## What works immediately

The four dashboards accept typed questions about their fictional demonstration records. The owner view answers about leave, cover, staffing, tasks, incidents, employee FOC and service charge. Employee answers use the selected role’s scope. Each answer can link to its supporting page. These local calculations do not require a subscription, API key or server function. They are a record assistant, not a general language model.

## Optional live AI

This release also includes a real server-side OpenAI Responses API adapter. It is disabled by default because the release contains no provider credential. Enabling it lets the assistant explain a question using the limited demo context supplied by the current view. It does not connect a live hotel/park database or authorize business actions.

1. Deploy the extracted package through a Git-connected Netlify project or the Netlify CLI so `netlify/functions/orbit-ai.mjs` is built. Static drag-and-drop only deploys the frontend; it does not install this server function.
2. In the host’s **function environment variables**, set `ORBIT_AI_ENABLED=true`, `OPENAI_API_KEY` to your project API key, `OPENAI_MODEL` to a Responses-compatible text model your project can access, and `ORBIT_AI_ACCESS_CODE` to a private demo access code of at least 16 characters. Set the provider’s project spending limits for the intended demo audience. Never put the API key or access code in a JavaScript file or the ZIP.
3. In the public `orbit-ai-config.js`, change only `enabled: false` to `enabled: true`. Keep the endpoint `/.netlify/functions/orbit-ai` on the same origin. Redeploy the frontend and function together.
4. Open Ask ORBIT → **Live AI connection** and enter the demo access code, not the API key. It is kept in page memory only. Reload or Disconnect clears it.
5. Ask an open question such as “Draft a short shift handover using the information in this view.” The interface identifies a successful model answer as live AI. Unavailable provider, missing key, wrong access code, incomplete response, rate limit and network errors have explicit messages; the local record answers remain available.

The website package contains all four demos, so one deployed website function can serve those four same-origin pages. Separately hosted dashboard sites each need their own server function and environment variables if live AI is wanted there. Linking sites does not share secrets or browser-local records.

## Deployment and data limits

The included adapter accepts fictional demo context, validates request size and origin, requires the demo access code, limits output, and never receives the API key from the browser. It makes no calls until enabled and accessed. It uses `store:false` for Responses API requests; provider data handling and retention remain governed by the provider and account settings. It is not an employee identity system or a production permission boundary.

For real operations, the server must authenticate the employee, retrieve authorized records itself, keep an audit trail, and use the organization’s approved data connection. Client-supplied role/context must not become the authority for real employee/payroll access. A live model alone also does not synchronize the four dashboards’ data.

No API key was available during this release. Request validation, missing-configuration behavior, refusal/error handling, response parsing and timeout behavior were tested with controlled provider responses. A paid live-provider call and Netlify cloud function deployment were not performed.

## Official references

- OpenAI quickstart and server environment keys: https://developers.openai.com/api/docs/quickstart
- Responses request and output schema: https://developers.openai.com/api/reference/python/resources/responses/methods/create
- Netlify functions setup and deployment: https://docs.netlify.com/build/functions/get-started/
- Netlify request handlers and rate limits: https://docs.netlify.com/build/functions/api/

Implementation reference check: 21 December 2026, Asia/Bangkok.
