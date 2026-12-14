# Personal data incident runbook

**Status:** written 14 December 2026. It converts the DPDP Rules, 2025 into steps
the clinic can follow. It is not a guarantee of compliance, and it is not legal
advice. Rule 7 (breach intimation) starts to bind on **13 May 2027**; the clinic
should be ready before that date.

## 1. What counts

A personal data breach is any unauthorised use, disclosure, alteration,
destruction or loss of personal data — including:

- access to `/admin` or `data/cms/account.json` by someone unauthorised;
- a leaked WhatsApp thread, a lost staff phone, or a message sent to the wrong
  patient;
- the hosting server or a backup being exposed;
- a lost patient record held by the clinic.

An incident that touches no personal data (for example, a defaced image with no
patient details) is still an availability incident; record it, but the DPDP
intimation duty is not automatic.

## 2. Roles

| Role | Who | Duty |
| --- | --- | --- |
| Incident owner | Clinic principal (Dr. Amit Aggrawal) | Declares an incident, approves notifications, signs the record |
| Technical handler | Whoever runs the site (developer or host) | Contains, fixes, preserves evidence |
| Contact for affected people | Clinic front desk | Answers calls, does not speculate |

A single person can hold more than one role; write down who holds them before an
incident, not during one.

## 3. Steps

1. **Recognise and record.** Write the time you became aware, what you saw, who
   reported it. Awareness starts the legal clock — "we noticed but did not
   investigate" is still awareness.
2. **Contain.** Rotate the admin password (`node scripts/reset-admin-password.mjs`)
   and clear sessions. Remove exposed files. Take the panel offline if needed.
   Do not delete logs.
3. **Preserve evidence.** Copy the relevant logs, `data/cms/activity.json`, and
   the affected files to a separate folder before cleaning up.
4. **Assess.** Which people, which data, how many, what harm is likely (identity
   fraud, health information exposure, distress), and is it still ongoing?
5. **Notify the Board** if personal data is affected. Under Rule 7:
   - **Without delay:** a description of the breach — nature, extent, timing,
     location, likely impact.
   - **Within 72 hours** (or longer if the Board allows in writing): detailed
     information, facts and causes, mitigation taken, findings about the person
     responsible, steps to prevent recurrence, and a report of what was told to
     the affected people.
6. **Notify affected people without delay.** Tell them what happened, what data
   was involved, what harm is possible, what they can do, and what the clinic has
   done. Use plain language, and never include other patients' details.
7. **Fix the cause.** Patch the code or the process, then check the fix on the
   running site.
8. **Record.** Keep a written incident record for at least the period the Board
   may ask about: dates, decisions, notifications, evidence. Do not destroy it.
9. **Review.** Update this runbook and the technical controls that failed.

## 4. What this system can and cannot tell you

- The panel logs the last 40 actions with actor, time and IP. That is enough to
  see who changed content; it is not a full audit trail.
- Session records hold IP and user-agent for seven days. After that, a past
  sign-in cannot be traced from this application.
- Server access logs live with the hosting provider. Ask the host for the retention
  period now, so it is known during an incident.
- There is no automatic alerting. Detection depends on a person noticing.

## 5. Contacts to fill in before launch

| Item | Value |
| --- | --- |
| Hosting provider support | _to be filled by the clinic_ |
| Clinic incident owner | _to be filled_ |
| Clinic phone for affected people | +91 965 408 5326 |
| Clinic email | dramitaggrawal@gmail.com |
| Data Protection Board of India | Verify the current complaint route at launch; do not publish a link that has not been checked |

## 6. Legal review points

- Whether a given incident crosses the "affected Data Principal" threshold.
- Whether other laws apply (for example, a hospital or clinical-establishment
  notification duty, or a contractual duty to the host).
- Whether to notify the police in a suspected crime.
