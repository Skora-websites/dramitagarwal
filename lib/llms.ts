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

  return `# Dr. Amit Aggrawal — Sports Wala Doctor

> Sports injury orthopaedic surgeon in Sector 26, Noida, treating ACL and knee
> ligament injuries, shoulder and rotator cuff injuries, and return-to-play
> rehabilitation. Eighteen years of clinical experience. MBBS and MS
> (Orthopaedics) from JLN Medical College, Ajmer. The site is the clinic's own,
> written and maintained by the practice.

## Clinic

- Name: Sports Wala Doctor
- Doctor: Dr. Amit Aggrawal, MBBS, MS (Orthopaedics)
- Address: Ground Floor, B2, Sector 26, Noida, Uttar Pradesh 201301, India
- Phone: +91 965 408 5326
- Email: dramitaggrawal@gmail.com
- Hours: Monday to Saturday, 9:00 am to 10:00 pm (closed Sunday)
- Website: ${u()}

## About

- [About Dr. Amit Aggrawal](${u("/#about")}): training at JLN Medical College,
  Ajmer, and current practice at Fortis Hospital, Noida and this clinic; sports
  injury, arthroscopy and complex trauma.
- [Experience and approach](${u("/#about")}): listen first, explain the
  diagnosis plainly, then treat only what needs treating.
- [Care pathway](${u("/#pathway")}): what a consultation, imaging review,
  rehabilitation and return-to-play testing look like, in order.

## Specialities

Each of these is described on the clinic page under Specialities.

- [ACL & Knee Ligament Care](${u("/#specialties")}): ACL reconstruction,
  multi-ligament injury, meniscal repair and cartilage injury.
- [Shoulder & Rotator Cuff Care](${u("/#specialties")}): cuff repair, shoulder
  dislocation, labral repair and throwing-shoulder assessment.
- [Sports Arthroscopy](${u("/#specialties")}): keyhole knee, shoulder and ankle
  surgery, including ACL reconstruction.
- [Return-to-Play Rehabilitation](${u("/#specialties")}): strength, running and
  landing milestones, and sport-specific testing before clearance.
- [Sports Trauma & Fracture Care](${u("/#specialties")}): fracture fixation,
  stress fractures, ankle and wrist injuries.

## Patient information

- [Patient stories](${u("/#stories")}): reviews written by patients on Google,
  each linking back to the review it quotes.
- [Appointment](${u("/#top")}): "Book Appointment" in the hero opens a form that
  sends the request to the clinic's WhatsApp; the clinic can also be telephoned
  during opening hours.
- [Gallery](${u("/#gallery")}): clinic and consultation photographs.
- [FAQs](${u("/#faq")}): when to see a sports injury specialist, ACL tears,
  return-to-play timelines and appointments.

## Journal

- [All articles](${u("/blog")}): the clinic's sports injury journal, with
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
