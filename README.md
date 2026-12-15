# HIO Operations and Administration · work sample

Work sample by Narissara Khomkhai for the Harvard International Office **Associate Director of Operations & Administration** application (Requisition 004436SR).

- `index.html` interactive work sample organized by the posting’s twelve responsibilities, in its headings and order, with SMARTER inside each plan popup and seven sample reports
- Navigation follows the twelve responsibilities (Overview first, First 90 days last); SMARTER is the checklist inside each plan, not a top-level section. “The role at a glance” on the Overview shows the same twelve, each with one headline figure that matches the tracker
- Geography atlas: published OIRA country-by-School data for 2016–2025 plus the limited historical HIO China/India series for 2004–2010; filters for series, year and School, an actual country map and country ranking
- `atlas-data.js` and `atlas.js` contain the atlas data, map geometry and interaction logic
- `career-profile.html` HIO career profile built on the original full career-profile layout: portrait, interactive timeline, role-mix chart, conversion flows, DataHub/Advancement graphics, career artifacts, HIO fit, credentials and the 120-hour automation roadmap
- Section-by-section paging: scroll-snap stops at each section, with a fixed previous/next pager and section count
- The tailored résumé and cover letter are kept outside this repository and submitted through Careers@Harvard
- Each responsibility opens its plan; Process improvement holds the improvement backlog
- First 90 days includes a detailed 13-week calendar, a gate register and daily/weekly/monthly/gate reporting cadence
- Common issues redesigned as an issue register: summary counts, category index, status, problem, repeatable response, decision owner and closure evidence
- Scope section includes a proposed decision-rights table: what the Associate Director owns, what is recommended to the Director, and what stays with HUIT, Finance, OGC or ITCRB
- Program and project management section: 12-month three-tranche portfolio, benefits register, program board, capacity/dependency rules, then the 90-day project charter, WBS, critical path, RAID log, change control, stakeholder cadence and closure
- Newcomer services queue: nine sample records with intake owner, assigned advisor, stage, progress and next action; filters for unassigned, assigned, needs correction and past due
- Each work-area popup now has a command center with simulated progress tracking, an automation flow with a human checkpoint, RACI and a delivery gate, plus a section-level portfolio progress summary
- Sample reports now print one per page: `?print=reports` builds seven scaled Letter pages with the synthetic-data label in each header; `HIO_Sample_Reports.pdf` is the regenerated seven-page version
- Automation roadmap chart in Delivery: five builds over 12 weeks with cumulative hours saved to 120 a month
- Modernization popup aligned to HUIT Enterprise Architecture/HEART, ITCRB/MYTP, security, accessibility, AI governance and vendor review
- AI triage concept with RAG citations, public-content-only scope, human handoff and evaluation; no live case advice
- Work-sample-only content: no years of experience, citizenship, prior-employer metrics or resume-style evidence; those belong in a separate career profile
- Scope & assumptions section explains role assumptions, access, team size and evidence standard, and keeps the working organization chart
- Country data section: OIRA 2019-20 to 2025-26 unique nonresident totals, three planning scenarios, and an explanation of the OIRA country × School denominator problem
- Workflow management board (one queue, six stages, WIP limits) and a stress-test plan with sample peak scenarios
- Registration report includes a student ID / advisor follow-up queue, presented as a filtered view of ISSM/ISD rather than a second tracker
- `tracker.html` operations tracker in four views (Executive, This role, Team, Client profile). The Early warning page under This role reads nine warning signs live from the tracker data, lists the cases to look at first using transparent points (no personal traits), shows an individuals control chart of weekly turnaround and a School grouping, and holds 96 scenarios (12 common issues × 4 seasons × one case or a batch), each with the early sign, prevention, steps, standard procedure, RACI and a draft email
- **Ask HIO** (internal help assistant): a floating *Ask HIO* button on every tracker page and in Team views (press `/` to open). Type a name (misspellings and sound-alikes work), a person or case ID, or a question such as “late travel”, “Lena due this week”, “advisor 2 review”, “due in the recess”, “how do I process OPT” or “deadlines”. For a person it shows every open case with its **stage and progress**, the **best next actions** (who and by when), and **email drafts** from the tracker’s templates with five tones, six situations, why now and what happens if no one acts. Groups of cases open straight into the case queue. It runs in the browser on the synthetic data; no AI service is called. In production the same questions would go to a University-approved AI model, with a person reviewing every email
- **Front door** on `index.html`: three cards at the top (Ask HIO, Operations tracker, Team views) so a reader starts with the working tools; the full operating model follows
- `team-views.html` **Team views**: one simple page for each team, the **HIO Director**, the **Associate Director** (the hub), **advisors (DSO/ARO)**, the **operations team** and **School contacts**, built from the same records as the tracker. Each team sees *This week* (what needs them, with dates), *In the loop* (what they hear and when, the Friday update to the Director, the monthly School report), a **shared calendar** and **23 procedures**
  - **Shared calendar**: Harvard holidays and the winter recess (most offices closed Dec 21, 2026 to Jan 1, 2027) are shaded. **Federal dates are locked** and cannot be moved; HIO's own work dates move to the working day before a holiday, and every change needs a reason that flows into the Friday update. Calendar files for Outlook, and an Excel export and import
  - **Email drafts in each team's own role**: the Director, Associate Director, advisors, operations and School contacts each draft the emails they send, tied to their step in a procedure. Five tones and six situations (first ask, reminder, past the date, before the recess, pushback, new to this), a suggested pair, why it is needed now, and what happens if no one acts. In any procedure, the *How* column under *Who is told, and when* opens a draft
  - All names and figures are synthetic and every email address is a placeholder
- Billing reflects HIO's published fees as of Dec 10, 2026 (post-completion OPT $150, STEM OPT $350, post-completion Academic Training $150, paid by card) and three collection channels: student card fees, internal journals to Harvard departments, and monthly hospital statements confirmed before a Central AR invoice. The tracker's Billing page opens every statement and invoice line: service date, HIO case, service, scholar, payer route, fee, who helped and the trail from service to payment. SEVIS IDs, passport or visa numbers, date of birth and citizenship never appear on an invoice. Government filing fees, including the status of the $100,000 H-1B payment, are noted as paid by the department, not billed by HIO. Department and hospital rates are sample rates
- Overview opens with spring 2027 readiness: classes start January 25, 2027 and SEVIS registration is due February 24, 2027 (30 days later), with the rules checked as of December 10, 2026. Business system ownership maps the systems and tools HIO uses today, from the posting and HIO’s own pages
- `HIO_Work_Sample.pdf` full print of the current site (Full detail mode, all sections), regenerated Dec 10, 2026
- `HIO_Sample_Reports.pdf` the seven reports

All figures except HIO's published counts are synthetic. This is not a Harvard document.

The web version is the current one. Federal-policy statuses were verified on **November 24, 2026**; recheck before relying on them.
