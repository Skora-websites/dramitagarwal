import { SITE_URL } from "@/lib/site";

/**
 * RFC 9116 security contact file.
 *
 * The contact is the clinic's real, published address (the same one the privacy
 * notice uses for data requests), not an invented security mailbox. There is no
 * PGP key, no bug-bounty programme and no separate policy page, so those fields
 * are left out rather than faked.
 *
 * `Expires` is one year after the response is generated. RFC 9116 requires a
 * future date; a fixed date would silently expire and turn the file into a
 * misleading document, so it is computed per request and the route is cached
 * for an hour like the other crawler files.
 */
export const revalidate = 3600;

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function GET() {
  const expires = new Date(Date.now() + ONE_YEAR_MS)
    .toISOString()
    .replace(/\.\d{3}Z$/, "Z");

  const body = [
    "# Vulnerability reports for sportswaladoctor.com",
    "# Please report privately to this address before any public disclosure.",
    "Contact: mailto:dramitaggrawal@gmail.com",
    "Contact: tel:+919654085326",
    `Expires: ${expires}`,
    "Preferred-Languages: en, hi",
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
