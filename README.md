# jongreen.dev

Jon Green’s freelance web development site. Jon is based in Sheffield, South Yorkshire. The site uses React, TypeScript, Vite, Tailwind, and shadcn/ui, with a Cloudflare Worker for enquiry submissions.

## Develop

```sh
bun install --frozen-lockfile
bun run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

The homepage links to four interactive design samples under `/samples/`: `gate-end`, `half-eight`, `fallow-form` and `folio-supply`. Gallery cards use WebP snapshots in `public/images/sample-previews`. After the homepage loads, approaching a card prepares its interactive page in the background. Opening the card reveals the same iframe. Sample source and descriptions live in `src/samples`. Demo interactions use browser memory and reset on refresh. Services and prices live in `src/App.tsx`.

## Deploy

Apply the admin D1 enquiry migration and deploy the admin Worker with its `EnquiryIntake` entrypoint first. The public Worker’s `ENQUIRY_INTAKE` Service Binding calls that entrypoint. Enquiries appear in **New enquiries** in admin Work.

Create a Cloudflare Turnstile widget for the site’s hostname. Set `TURNSTILE_SITE_KEY` to the widget’s site key and `TURNSTILE_SECRET_KEY` to its secret in the public Worker’s environment. For local form development, use the corresponding keys for the local hostname in an ignored `.dev.vars` and run the admin Worker against local D1.

Run `bun run deploy` to build and deploy the `jongreen` Worker on `jongreen.dev` once the admin intake and Turnstile are ready.
