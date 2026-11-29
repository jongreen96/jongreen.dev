# jongreen.dev

Jon Green’s freelance web development site. Jon is based in Sheffield, South Yorkshire. The site uses React, TypeScript, Vite, Tailwind, and shadcn/ui, with a Cloudflare Worker for enquiry submissions.

## Develop

```sh
bun install --frozen-lockfile
bun run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

The homepage and sample dialogs use client-side navigation. Services and prices live in `src/App.tsx`. The sample slots live in `src/components/samples.tsx`. Add each demo’s URL and technical details there once it is ready. Use a demo URL that permits framing by jongreen.dev, including when the demo is hosted on another origin.

## Deploy

Apply the admin D1 enquiry migration and deploy the admin Worker with its `EnquiryIntake` entrypoint first. The public Worker’s `ENQUIRY_INTAKE` Service Binding calls that entrypoint. Enquiries appear in **New enquiries** in admin Work.

Create a Cloudflare Turnstile widget for the site’s hostname. Set `TURNSTILE_SITE_KEY` to the widget’s site key and `TURNSTILE_SECRET_KEY` to its secret in the public Worker’s environment. For local form development, use the corresponding keys for the local hostname in an ignored `.dev.vars` and run the admin Worker against local D1.

Run `bun run deploy` to build and deploy the public Worker once the admin intake and Turnstile are ready.
