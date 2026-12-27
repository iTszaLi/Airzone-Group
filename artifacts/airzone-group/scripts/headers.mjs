// Security headers shared by the Node web server (scripts/serve.mjs) and the Vercel output
// (scripts/vercel-output.mjs), so both hosts send the same policy.

// Fonts are self-hosted; Google Tag Manager is only loaded after analytics consent. The only frame is the
// Google Maps embed on /locations/riyadh, loaded when the visitor selects "Show the map".
const cspDirectives = "default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; frame-src https://www.google.com; object-src 'none'; base-uri 'self'; form-action 'self'";

/** The page policy plus the hosts allowed to frame the site (the Replit preview needs its own domains). */
export const contentSecurityPolicy = frameAncestors => `${cspDirectives}; frame-ancestors ${frameAncestors}`;

/** Enforced unless CSP_ENFORCE=false, which goes back to report-only while a new outside service is being added. */
export const cspHeaderName = (setting = process.env.CSP_ENFORCE) => (setting !== 'false' ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only');

export const baseSecurityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
