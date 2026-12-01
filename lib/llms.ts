import { SITE_URL } from "@/lib/site";

const u = (path = "/") => `${SITE_URL}${path}`;

export const llmsTxt = `# Dr. Amit Aggrawal — Noida Orthopaedic Clinic

> Orthopaedic surgeon in Sector 26, Noida, specialising in joint replacement,
> spine surgery and sports injuries. 18+ years of experience. MBBS and MS
> (Orthopaedics) from JLN Medical College, Ajmer, both completed with gold medals.

## Clinic

- Name: Noida Orthopaedic Clinic
- Doctor: Dr. Amit Aggrawal, M.B.B.S, M.S (Orthopaedic Surgeon)
- Address: Ground Floor, B2, Sector 26, Noida, Uttar Pradesh 201301, India
- Phone: +91 965 408 5326
- Email: dramitaggrawal@gmail.com
- Hours: Monday to Saturday, 9:00 am to 10:00 pm
- Website: ${u()}

## About

- [About Dr. Amit Aggrawal](${u("/#about")}): Joint replacement, complex trauma
  and arthroscopy experience; two gold medals in MBBS and a gold medal in MS
  Orthopaedics from JLN Medical College, Ajmer.
- [Experience and training](${u("/#about")}): Fortis Noida, DHAS (Delhi
  Government Hospital); fellowships in arthroplasty and arthroscopy.
- [Affiliations](${u("/#about")}): JLN Medical College Ajmer, Fortis Noida,
  Delhi Government Hospital (DHAS).

## Specialities

- [Joint Replacement](${u("/#specialties")}): hip, knee and shoulder replacement.
- [Spine Surgery](${u("/#specialties")}): slipped disc, sciatica, minimally
  invasive decompression and spinal fusion.
- [Sports Injury](${u("/#specialties")}): ACL tears, meniscal tears, rotator
  cuff injuries and shoulder instability.
- [Arthroscopy](${u("/#specialties")}): knee and shoulder keyhole surgery.
- [Complex Trauma](${u("/#specialties")}): fracture fixation and reconstruction.
- [Regenerative and PRP Care](${u("/#specialties")}): non-surgical treatment for
  early joint wear and tendon pain.

## Procedures

- [Total Knee Replacement](${u("/#procedures")})
- [Arthroscopic ACL Reconstruction](${u("/#procedures")})
- [Minimally Invasive Spine Surgery](${u("/#procedures")})

## Patient information

- [Patient stories](${u("/#stories")}): patient-written testimonials from the
  clinic.
- [Appointment](${u("/#appointment")}): call the clinic or send a request; the
  form opens WhatsApp with the details prefilled.
- [Journal](${u("/#journal")}): orthopaedic articles are being prepared; the
  blog launches with search and categories.
- [FAQs](${u("/#faq")}): when to see an orthopaedic surgeon, knee replacement
  recovery, ACL tears, slipped discs and appointments.

## Machine-readable

- Sitemap: ${u("/sitemap.xml")}
- Robots: ${u("/robots.txt")}

## Notes

- All clinical copy is informational and is not a substitute for medical advice.
- The site is a single React/Next.js page; content is server-rendered and
  organised with landmarks, one h1, and sequential section headings.
`;
