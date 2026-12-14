# Privacy and legal applicability audit

**Assessment date:** 14 December 2026
**Subject:** sports-waladoctor.com — a single-clinic information and appointment
website for Dr. Amit Aggrawal (Sports Wala Doctor, Sector 26, Noida, India).
**Basis:** the code in this repository and the responses of the running site.
This is a technical assessment, not legal advice. Items marked *legal review*
need a qualified Indian lawyer.

## 1. What the system actually does (evidence)

| Fact | Evidence |
| --- | --- |
| Public pages: `/`, `/blog`, `/blog/<slug>`, `/privacy`, `/terms`, 404 | `app/**` |
| Appointment form composes a WhatsApp message in the browser and opens `wa.me`; nothing is posted to this server | `components/AppointmentModal.tsx` |
| No accounts, no payments, no newsletter, no analytics, no advertising pixels | `grep` over `app/`, `components/`, `lib/`; no tracking host in the served HTML |
| One cookie, staff-only: `noc_admin_session`, `httpOnly`, `SameSite=Lax`, `Secure` in production, 7 days | `lib/admin/actions.ts` |
| Staff sessions store email, IP address and user-agent | `lib/admin/auth.ts` |
| Admin activity trail keeps the last 40 actions | `lib/admin/store.ts` |
| YouTube embeds load only after a click, from `youtube-nocookie.com` | `components/arden/VideoSection.tsx` |
| Content is stored as JSON on disk; uploads under `public/admin-uploads/` | `lib/admin/store.ts` |
| Clinic is in India; site is English only, prices in INR are not published, no EU-facing marketing | `lib/content.ts`, `app/**` |

Consequence: the site itself holds almost no visitor personal data. Almost all
personal data sits in the clinic's WhatsApp account, not in this codebase.

## 2. Law and obligation matrix

Legend: **Implemented** · **Incomplete** · **Missing** · **N/A** · **Legal review**

| Requirement / area | Why it may apply | Jurisdiction | Evidence in the codebase | Status | Technical change made or needed | Unresolved question | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DPDP Act 2023 — notice of data collection | Clinic is a Data Fiduciary processing digital personal data (name, phone, health notes sent by WhatsApp) | India | `app/privacy/page.tsx`; appointment form | **Implemented** (practice-based notice) | Notice rewritten: itemised data table, purposes, consent withdrawal, rights, children, grievance route | Full Rule 3 notice format binds from 13 May 2027 — counsel to confirm wording then | Read `/privacy`; compare with `components/AppointmentModal.tsx` |
| DPDP — consent and withdrawal | Appointment message needs consent; withdrawal must be as easy as giving it | India | WhatsApp hand-off; no marketing list | **Implemented** | Withdrawal routes listed (WhatsApp, phone, email); request buttons added | Clinic must actually honour withdrawal in its WhatsApp workflow | Send a withdrawal by each channel in a test |
| DPDP — itemised data and purpose (Rule 3) | Rule 3 requires an itemised description of data and purpose, standing alone | India | Privacy page table | **Implemented** | Data/purpose table added | Rule 3 binds from 13 May 2027 | Read the table against the form fields |
| DPDP — rights (access, correction, erasure) | Data Principals may request access, correction, erasure | India | Privacy request buttons (`mailto:`) | **Incomplete** | Email request route added; no self-service because the site stores no visitor records | Whether the clinic keeps a written record of requests and replies | Make one request of each type and check the reply |
| DPDP — grievance redressal and Board complaint | The Act gives a right to complain to the Data Protection Board | India | Privacy page text | **Implemented** | Board complaint path stated; contact block on both policy pages | Board's operational complaint channel and form are still new — verify before publishing a link | Check dpb.gov.in for a public complaint route at launch |
| DPDP — breach intimation (Rule 7) | If a breach affects Data Principals, the Fiduciary must inform the Board and affected people | India | None | **Missing** (process) | Runbook written: `docs/privacy/incident-response.md` | Who is the incident owner, and the clinic's 24×7 contact | Tabletop exercise before 13 May 2027 |
| DPDP — security safeguards (Rule 6) | Minimum measures: encryption, access control, logging, backups, log retention, processor flow-down | India | scrypt hashes, signed sessions, HTTPS/HSTS, CSP, `noindex` admin | **Incomplete** | Technical controls exist; written policy, backups and one-year log retention are the host's job | Hosting provider unnamed; no DPA on file | Ask host for DPA, backup schedule, log retention |
| DPDP — children's data | Under-18s are children; verifiable guardian consent needed | India | Privacy "Children" section | **Implemented** (notice) | Section rewritten for the 18-year threshold | Clinic must verify guardian status for a child's booking | Booking a minor — manual check |
| DPDP — Significant Data Fiduciary duties | Only for notified SDFs | India | Small single clinic | **N/A** | — | MeitY has not notified this clinic | — |
| IT Act 2000 s.43A / SPDI Rules 2011 | Reasonable security for sensitive personal data; repealed when s.43A is omitted from 13 May 2027 | India | No server-side patient data | **N/A** (site) / **Incomplete** (clinic's WhatsApp records) | — | Clinic's WhatsApp handling is outside this codebase | Clinic procedure |
| Consumer Protection Act 2019 / E-Commerce Rules 2020 | Apply to e-commerce entities selling online | India | No online sale, no payment, no checkout | **N/A** | — | — | No cart, no price, no order flow |
| Medical advertising and professional conduct (NMC / MCI regulations, Drugs & Magic Remedies Act) | Clinic sites and doctor claims are regulated; cure claims are prohibited | India | Home hero, service copy, article titles | **Legal review** | No guarantee or cure language found in a read-through; claims such as "18+ years" must be provable | Are the credentials, experience and outcome statements documented? | Owner provides evidence for each claim |
| Telemedicine Practice Guidelines 2020 | Apply to online consultation | India | Site offers no consultation, prescription or payment | **N/A** | — | — | No consultation flow |
| GDPR Art 3(1) — EU establishment | No EU establishment | EU | Single Indian clinic | **N/A** | — | — | — |
| GDPR Art 3(2) — targeting EU users | No EU language, currency, shipping or advertising; site is India-focused | EU | English only, Indian address and phone | **N/A** (assessed) | — | If EU marketing starts, this changes and a lawful basis plus DPA review is needed | Re-assess if EU ads or EU languages are added |
| ePrivacy / cookie consent | Consent is needed for non-essential storage on a device | EU/UK (if in scope), India practice | No analytics, no marketing cookies; one staff cookie; YouTube iframe only on click | **Implemented** (nothing to consent to) | No banner added, because no optional tracking exists | YouTube's privacy-enhanced player may still set storage after a click — user-initiated, so treated as requested | DevTools: no cookies or storage before pressing play |
| Marketing email / SMS (TRAI, DND) | Promotional messages need consent | India | No list, no sender | **N/A** | — | — | No marketing code |
| Payments, renewals, refunds | Consumer rules on pricing, cancellation, refunds | India | No payment integration | **N/A** | — | — | No payment code or processor |
| Cookies policy | Cookie notice where cookies are used | India practice / EU | One staff cookie, no visitor cookie | **Implemented** | Described in `/privacy` | — | Cookie list in the policy matches the code |
| Third-party processors — WhatsApp/Meta | Carries the appointment message | India / global | `wa.me` hand-off | **Incomplete** | Listed in `/privacy` and `docs/privacy/processors.md` | Business account terms and data-processing terms accepted by the clinic? | Clinic's WhatsApp Business settings |
| Third-party processors — hosting | Host stores logs and the CMS files | Unknown | `next start` behind nginx | **Missing** | Processor entry written with a blank provider | Who hosts the site? Where? What logs, for how long? | Ask the host; get a DPA |
| Third-party — YouTube/Google | Receives IP and viewing data after a click | Global | `youtube-nocookie.com` iframe | **Implemented** (notice) | Disclosed on the privacy page | — | Press play and check the network tab |
| International transfers | Data may leave India (Meta, Google, host) | India | Privacy notice | **Incomplete** | Named in the notice as outside India where relevant | DPDP transfer restrictions are not yet in force; Board may restrict later | Re-check when Rules 5–16 start on 13 May 2027 |
| Retention and erasure | Erase data when the purpose ends | India | WhatsApp records outside code; sessions 7 days; 40 activity entries | **Incomplete** | Retention table written below; code deletes sessions on logout/expiry | Clinic's WhatsApp deletion practice and medical-record retention period | Ask clinic; spot-check a deleted enquiry |
| Data minimisation | Collect only what is needed | India | Form: name, phone, optional date/slot/notes | **Implemented** | No change needed | Notes field can carry health detail — keep optional | Read the form |
| Logging and monitoring | Rule 6 asks for logs kept a year | India | Access logs are the host's | **Incomplete** | — | Host log retention and access | Host answer |
| Open-source licences | Distribution obligations for dependencies | Global | `package.json`, `THIRD-PARTY-NOTICES.md` | **Implemented** (notice) | Notices file added; LGPL and CC-BY components listed | LGPL relinking position for the prebuilt sharp binary | Counsel reads the notices file |
| Content and image licensing | Stock photos, YouTube thumbnails, logo | Global | `public/images/stock`, `public/images/videos` | **Missing** | Inventory written in `THIRD-PARTY-NOTICES.md` | Licences for 15 stock photos and 4 thumbnails are not recorded | Owner supplies receipts |
| Trademark and brand | Name and logo use | India | `public/images/logo.png` | **Legal review** | — | Is "Sports Wala Doctor" registered or claimed? Any third-party marks in copy? | Search the trade mark registry |
| Medical disclaimer | Health information needs a clear limit | India | `/terms`, article CTA | **Implemented** | — | — | Read `/terms` |
| Accessibility (RPwD Act, WCAG 2.2 AA) | Public-facing service | India | Heading/alt/focus checks | **Implemented** (baseline) | Launch check runs heading, alt and link-name checks | Full WCAG audit not performed | Run `npm run check:quality` |

## 3. Data map and retention

| Data | Where it lives | Purpose | Retention | Who can see it |
| --- | --- | --- | --- | --- |
| Appointment name, phone, optional health note | Browser, then the clinic's WhatsApp thread | Arrange and answer the appointment | While the enquiry or care is active; deleted when no longer needed (clinic practice) | Clinic staff with the WhatsApp account |
| Patient medical records | Clinic's own records, not this site | Care and legal record-keeping | The period Indian medical-record rules require | Treating clinician |
| Staff name and email | `data/cms/account.json` (scrypt hash) | Panel access | While the staff account exists | Clinic admin |
| Staff session: email, IP, user-agent | `data/cms/account.json` sessions | Keep the session and investigate misuse | 7 days, or on sign-out | Clinic admin |
| Admin activity trail | `data/cms/activity.json` | Accountability for content changes | Last 40 entries | Clinic admin |
| Uploaded images | `public/admin-uploads/` | Article and page images | Until deleted in the panel | Public if referenced |
| Server access logs | Hosting server | Availability and abuse investigation | Set by the host (not in this code) | Host and clinic |
| YouTube viewing | Google, after a click | Play the video | Google's own terms | Google |

No analytics, advertising identifiers, profiles or cross-site tracking exist in
this codebase.

## 4. Consent and tracking controls

- **Optional tracking: none.** There is nothing to accept or reject, so no banner
  is shown. Adding analytics, a pixel, an embedded map or a chat widget would
  create a consent requirement, and that feature must bring its own control.
- **Necessary storage:** one staff cookie. It is not used for visitors.
- **User-initiated third party:** the YouTube frame loads only after a click, so
  Google receives nothing until the visitor asks for the video.
- **Marketing consent is never assumed.** A form submission is an appointment
  request, not permission to market. The site has no marketing channel.

## 5. Unresolved legal and business decisions

1. **Legal entity and grievance contact** for the privacy notice (currently the
   clinic's own email and phone).
2. **Hosting provider, location, log retention and DPA.** The privacy notice says
   these are being confirmed.
3. **Medical-record retention period** the clinic will honour, and its written
   WhatsApp deletion practice.
4. **Image and thumbnail licences** for the stock photographs and YouTube stills.
5. **Trade mark position** for the clinic name and logo.
6. **Evidence for published claims** (experience, outcomes, review quotes).
7. **Whether to appoint a named grievance officer** once Rule 9 binds in May 2027.
8. **Whether any EU/UK marketing is planned.** If yes, the GDPR assessment must
   be repeated, a lawful basis recorded and processor terms put in place.

## 6. What this audit does not prove

It does not prove that the clinic's WhatsApp handling is lawful or secure, that
the host keeps logs for a year, that any regulator would accept these notices, or
that the site is "compliant". Those are facts about people and contracts, not
about this repository.
