# Processors, third parties and transfers

Assessed 14 December 2026 from the running site and the code. "Data received"
describes what actually leaves the visitor's browser or this server.

| Provider | Purpose | Data received | Where | Trigger | Contract status | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| **Hosting provider (unnamed)** | Serves the site; stores the CMS files and uploads | IP address, requested URL, user-agent, timestamps in access logs; the CMS JSON and uploaded images | Unknown — must be confirmed | Every request | **No DPA on file** | Needed before launch: provider name, country, log retention, backup policy, DPA |
| **WhatsApp / Meta** | Carries the appointment message the visitor chooses to send | Name, phone number, optional injury note, date and slot | Meta's global infrastructure | Visitor presses send inside WhatsApp | Clinic's WhatsApp Business terms | The message is composed by the browser; this site never posts it |
| **YouTube / Google** | Plays clinic videos | IP address, user-agent, viewed video, and any Google cookies the player sets | Global | Visitor presses play on a video | Google's terms | Privacy-enhanced domain `youtube-nocookie.com`; nothing loads before the click |
| **Google Maps** | Opens the clinic location | Only when the visitor follows the link | Google | Link click | Google's terms | Plain link, not an embedded map — no script runs on the page |
| **Instagram / Facebook / YouTube channel** | Social profiles | Nothing from the site; the visitor leaves it | Meta / Google | Link click | Platform terms | Plain links |
| **Font delivery** | Typeface | Nothing at runtime: Archivo Black is downloaded at build time by `next/font` and served from this domain | — | — | SIL OFL 1.1 (see `THIRD-PARTY-NOTICES.md`) | No Google Fonts request from a visitor's browser |
| **npm packages** | Application code | No data | — | — | Permissive licences, see notices | — |

## Transfers outside India

The site is hosted wherever the host runs (to be confirmed). WhatsApp/Meta and
Google process data globally. The privacy notice says so in plain language.

Under the DPDP Act, cross-border transfer rules sit in sections 16 and 33 and in
Rules 5–16, which start on 13 May 2027. Until the Board issues restrictions,
transfers are not centrally restricted, but the clinic still needs a lawful basis
and a contract with each processor.

## What is required next

1. **Hosting DPA** and written answers on location, logs, backups and deletion.
2. **WhatsApp Business**: confirm the clinic controls the number, that staff
   access is limited, and how messages are deleted.
3. **Rule 6 flow-down**: the DPDP Rules require the same security obligations to
   flow to processors in contract. The DPAs above are how that is done.
4. **No new third party** (analytics, chat widget, map embed, payment) should be
   added without repeating this review.
