import { getPublishedPosts } from "@/lib/public/blogs";
import { SITE_URL } from "@/lib/site";

/**
 * /llms.txt — the site explained to an AI agent in Markdown.
 *
 * Every link below is an anchor or a route that exists in this app today
 * (`#about`, `#specialties`, `#pathway`, `#stories`, `#journal`, `#gallery`,
 * `#faq`, `/blog`, `/blog/<slug>`). The three procedure entries used to point at
 * a `#procedures` anchor that no component renders; they are described in text
 * instead. Nothing here claims more than the clinic's own copy states.
 */
const u = (path = "/") => `${SITE_URL}${path}`;

export function getLlmsTxt(): string {
  const posts = getPublishedPosts().slice(0, 10);

  const journal = posts.length
    ? posts
        .map(
          (post) =>
            `- [${post.title}](${u(`/blog/${post.slug}`)}): ${
              post.category
            }, ${post.date}.${post.excerpt ? ` ${post.excerpt}` : ""}`,
        )
        .join("\n")
    : "- No articles are published yet.";

  return `# Dr. Amit Aggrawal — Noida Orthopaedic Clinic

> Orthopaedic surgeon in Sector 26, Noida, practising joint replacement, spine
> surgery and sports injury care. Eighteen years of clinical experience. MBBS
> and MS (Orthopaedics) from JLN Medical College, Ajmer. The site is the clinic's
> own, written and maintained by the practice.

## Clinic

- Name: Noida Orthopaedic Clinic
- Doctor: Dr. Amit Aggrawal, MBBS, MS (Orthopaedics)
- Address: Ground Floor, B2, Sector 26, Noida, Uttar Pradesh 201301, India
- Phone: +91 965 408 5326
- Email: dramitaggrawal@gmail.com
- Hours: Monday to Saturday, 9:00 am to 10:00 pm (closed Sunday)
- Website: ${u()}

## About

- [About Dr. Amit Aggrawal](${u("/#about")}): training at JLN Medical College,
  Ajmer, and current practice at Fortis Hospital, Noida and this clinic; joint
  replacement, complex trauma and arthroscopy.
- [Experience and approach](${u("/#about")}): listen first, explain the
  diagnosis plainly, then treat only what needs treating.
- [Care pathway](${u("/#pathway")}): what a consultation, imaging review and
  follow-up look like, in order.

## Specialities

Each of these is described on the clinic page under Specialities.

- [Joint Replacement](${u("/#specialties")}): hip and knee replacement,
  including minimally invasive techniques.
- [Spine Surgery](${u("/#specialties")}): disc disease, nerve compression,
  decompression and spinal fusion.
- [Sports Injury](${u("/#specialties")}): ACL and meniscal tears, rotator cuff
  injuries, shoulder instability.
- [Arthroscopy](${u("/#specialties")}): keyhole knee and shoulder surgery,
  including ACL reconstruction.
- [Complex Trauma](${u("/#specialties")}): fracture fixation and reconstruction.

## Patient information

- [Patient stories](${u("/#stories")}): reviews written by patients on Google,
  each linking back to the review it quotes.
- [Appointment](${u("/#top")}): "Book Appointment" in the hero opens a form that
  sends the request to the clinic's WhatsApp; the clinic can also be telephoned
  during opening hours.
- [Gallery](${u("/#gallery")}): clinic and consultation photographs.
- [FAQs](${u("/#faq")}): when to see an orthopaedic surgeon, knee replacement
  recovery, ACL injuries, slipped discs and appointments.

## Journal

- [All articles](${u("/blog")}): the clinic's orthopaedic journal, with
  categories and search.

${journal}

## Optional

- [Sitemap](${u("/sitemap.xml")}): every indexable URL on the site.
- [Robots](${u("/robots.txt")}): crawler policy — everything public is
  crawlable, AI crawlers included.

## Notes

- All clinical copy is informational and is not a substitute for medical advice.
- Pages are server-rendered HTML with a single h1 each and semantic section
  headings; the interactive hero is decorative and duplicated by the heading.
- Contact details above are the clinic's published details, not an invented
  channel.
`;
}
