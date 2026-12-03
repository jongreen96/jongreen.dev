interface Enquiry {
  id: string;
  name: string;
  business: string;
  email: string;
  website: string;
  message: string;
}

interface EnquiryEnv {
  ENQUIRY_INTAKE?: { submitEnquiry(enquiry: Enquiry): Promise<void> };
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const unavailable = "The form is temporarily unavailable. Please try again or email me directly.";
const challengeError = "The security check expired or could not be completed. Please try again.";
const maxBodyBytes = 48 * 1024;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

class InvalidEnquiry extends Error {}

function json(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

async function readEnquiry(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new InvalidEnquiry("Enter your enquiry details.");

  const decoder = new TextDecoder();
  let size = 0;
  let source = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        throw new InvalidEnquiry("The enquiry is too long. Shorten your message and try again.");
      }
      source += decoder.decode(value, { stream: true });
    }
    source += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  let body: unknown;
  try {
    body = JSON.parse(source);
  } catch {
    throw new InvalidEnquiry("Enter valid enquiry details.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new InvalidEnquiry("Enter valid enquiry details.");
  }

  const fields = body as Record<string, unknown>;
  function field(key: string, label: string, maximum: number, required = true) {
    const value = fields[key];
    if (value === undefined && !required) return "";
    if (typeof value !== "string" || value.length > maximum || (required && !value.trim())) {
      throw new InvalidEnquiry(`Enter a valid ${label}.`);
    }
    return value.trim();
  }

  const id = field("id", "submission ID", 36);
  if (!uuid.test(id)) throw new InvalidEnquiry("The form expired. Reopen it and try again.");

  const email = field("email", "email address", 254);
  if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) {
    throw new InvalidEnquiry("Enter a valid email address.");
  }

  const website = field("website", "website address", 2000, false);
  let websiteUrl = "";
  if (website) {
    try {
      const url = new URL(website);
      if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) {
        websiteUrl = url.href;
      }
    } catch {
      // The same message covers malformed and unsupported URLs.
    }
    if (!websiteUrl || websiteUrl.length > 2000) {
      throw new InvalidEnquiry("Enter a website address starting with http:// or https://.");
    }
  }

  const enquiry: Enquiry = {
    id,
    name: field("name", "name", 120),
    business: field("business", "business name", 200),
    email,
    website: websiteUrl,
    message: field("message", "project description", 4000),
  };

  return { enquiry, token: field("token", "security check", 2048) };
}

async function verified(token: string, hostname: string, secret: string) {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, response: token }),
  });
  if (!response.ok) throw new Error("Security check unavailable");
  const result: { success?: boolean; hostname?: string; action?: string } = await response.json();
  return result.success === true && result.hostname === hostname && result.action === "enquiry";
}

export default {
  async fetch(request: Request, env: EnquiryEnv) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/enquiries" && url.pathname !== "/api/enquiries/config") {
      return new Response(null, { status: 404 });
    }

    const config = url.pathname === "/api/enquiries/config";
    if (request.method !== (config ? "GET" : "POST")) {
      return json({ error: "Method not allowed." }, 405);
    }

    if (!env.ENQUIRY_INTAKE || !env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) {
      return json({ error: unavailable }, 503);
    }
    if (config) return json({ siteKey: env.TURNSTILE_SITE_KEY });

    if (request.headers.get("Origin") !== url.origin ||
        request.headers.get("Content-Type")?.split(";")[0] !== "application/json") {
      return json({ error: "Reopen the form on jongreen.dev and try again." }, 403);
    }

    try {
      const { enquiry, token } = await readEnquiry(request);
      if (!(await verified(token, url.hostname, env.TURNSTILE_SECRET_KEY))) {
        return json({ error: challengeError }, 400);
      }

      await env.ENQUIRY_INTAKE.submitEnquiry(enquiry);
      return json({ sent: true });
    } catch (cause) {
      if (cause instanceof InvalidEnquiry) return json({ error: cause.message }, 400);
      return json({ error: unavailable }, 503);
    }
  },
} satisfies ExportedHandler<EnquiryEnv>;
