# Prospect Intelligence Hub · work sample by Narissara Khomkhai

For the **Executive Director of Prospect Development**, Harvard Alumni Affairs and Development (UDAS), requisition **004544SR**.

- `index.html` · **the visual brief**, the page to open first: one decision, three steps, four named measures (assignment, coverage, speed, School service) and one picture for each of the six areas of the role
- `details.html` · the full details: 38 sections, every exhibit, record, report and source
- `career-profile.html` · the experience behind it
- `AAD_ProspectDev_Walkthrough.mp4` · the 3-minute walkthrough, shown on the visual brief and the career profile. Keep it in the same folder. A new video with the same file name replaces it, with no other change.
- `AAD_ProspectDev_Brief.pdf` · the two-page brief, for print and email. The visual brief links to it, so keep them together.
- `AAD_ProspectDev_Records.xlsx` · sample records for import and export, with a dashboard, a score check, an import check and a demo sign-in. Keep it beside the two pages; both link to it.

## The visual brief (`index.html`)
Built for a reader with two minutes, and for one who wants to click. Both pages hold the same 6,001 synthetic records, so every count agrees.
- **Headline:** the decision first (wait to announce the $1.6B initiative), then the three steps that lift the odds from 52% to 66% by June 30, and the largest goal that passes the 70% line ($1.55B with the steps, $1.45B today). A chart shows every goal from $1.2B to $2.0B.
- **Timeline:** every date is illustrative. Day 1 is January 4, 2027.
- **Every number, block, person and place opens its cases.** A case list shows who is current (has a gift officer), future (no gift officer yet) or on hold. It can be searched, sorted, downloaded and acted on: assign, record the lead School, or ask for a brief.
- **Scores show their arithmetic.** A chance of a gift is ten signals times their weights, with a curve, a range and a try-it. A review priority is six parts out of 100: each part shows what the record holds, the points earned and the rule behind them. The weights are a starting proposal, and the page says so. The campaign odds show their four steps and all 2,000 simulated totals.
- **Map:** world, continents, countries and U.S. states, with current and future counts, today or after the plan. Places outside the United States show what to check first.
- **Six pictures, one for each area of the posting,** each with a next step, who, when and a measure. Tasks can be ticked, options chosen, and an AI draft edited and released only after a person checks it.
- **Signals to decide on:** seven synthetic facts from news, events and colleagues. Each shows its evidence, the question to ask first and what a yes would change (rating, chance, goal odds). Confirm, look further, hold or set a reminder. One post about a family matter is kept out on purpose.
- **Who should lead a shared prospect:** a suggested route, the points behind it for both Schools, and a short message to edit and copy. The points open the conversation, and two directors agree the lead.
- **The prospect brief:** every record shows where its brief stands, who writes it, who checks it, who receives it and when. The brief itself opens in one popup: what the record shows (with sources), what is not known yet, what to take care with and how to open the first contact. It is released only after each line is checked.
- **What could stop the plan:** six risks, each measured in goal odds by the same simulation. The reader sets how likely each one is, and the order moves.
- **Gates before a public goal:** six measures with what closes each one, and three that only campaign leadership can answer.
- **My steps:** opens on the three steps, each with what it adds, who does it, by when and one button. Everything else done in the visit reads the same way: done, what happens next, who, by when, undo. It can be copied as a numbered message or downloaded. Nothing is sent or stored.
- **Links shared before December 25, 2026** (for example `#lead:l2`) open the same section in `details.html`. `details.html#prof:p1:P-26806` opens one record.
- To rebuild: `node src/map/build_shapes.mjs <folder with the map packages>` (only if the shapes change), `python3 src/build.py`, `python3 src/brief/data.py`, then `python3 src/brief/build_brief.py`.

# Full details (`details.html`)

## The first screen
- **One decision:** the $1.6B campaign decision, with today's odds and the 90-day plan. Three bars show the simulated odds today, the modeled odds with the proposed projects, and the 70% review threshold, next to the recommendation and one button, "Explore the campaign decision".
- **Four numbers:** cleared $5M+ prospects with no gift officer, the coverage gap at 3:1, research on time and School agreements at risk, with a note that the first two count different groups.
- **Three exhibits:** (1) Campaign readiness, with a work-package simulation, simulation noise, assumption range and sensitivity, (2) One Harvard prospect development, with shared prospects by School, a double-counting check, governance and donor trust, (3) Portfolio and resource allocation, an operating map of four programs and every project with Benefits, Capacity, Risk and Milestones lenses and the trade-offs.
- **More from this sample:** one button opens the six areas, research, peers, RACI, the year wheel, the automation and AI plan, the 96 scenarios and the dated decisions. Menus and the Full index reach everything too.
- **Popups hold the details.** Every tile, number, source and in-page step opens in place. A popup opened from a popup has a Back button. Sources open as popups with what they say, the kind of evidence and the date, never as outside links.

## How it is organized
- **Start here row:** Leadership view (the AVP, and the landing page), This role, Gift officer view, Team view, Prospect profile, Reports.
- **Section bar:** six areas that follow the posting's thirteen responsibilities in its own order. Each menu lists the responsibilities first, then the related sections in other views.
- **This role:** one section per responsibility, opening with the posting's exact words.
- **Governance and standards** under every section: one closed panel that opens in place, with tabs for SMARTER, AA&D values (from the posting), SWOT and One Harvard (what the Schools keep, what is shared, how it is coordinated, how we know it works). Related procedures are linked separately below it (owner, trigger, steps, standard time, check, escalation).
- **Viewing as:** switch roles to see access change. One access matrix (Who sees what) governs every view, section, popup, report and admin action. This is a demonstration in a static page, not security; in practice Harvard's identity system and the CRM's roles would enforce it.
- **Prospect numbers:** every number opens its own synthetic record: brief, research requests, scores and reasons, relationships, owner and moves, communication history, sensitive notes (by role) and audit trail. Eight records are written in full, one for each point in the relationship.
- **Full index:** organized by the posting's six areas (job responsibilities, then working sections). Search, or filter by type and by audience. Governance text is searchable but shown inside its parent section, not as separate entries.
- **Section menus:** each lists the posting's job responsibilities, then the working sections whose home is that area. Every section appears in exactly one menu, with no numbers. Each section carries a short breadcrumb (view › area).

## What is real and what is not
Every prospect, School, gift officer and figure is **synthetic**, generated from a fixed seed, so every reader sees the same numbers. Schools are lettered, not named. Published facts open their sources in popups (136 sources: Harvard's own postings, Gazette, Crimson, Harvard Magazine and financial reports, Apra, CASE, PMI, peer universities and labeled vendor surveys) and were checked December 21 and 22, 2026. Items no public source confirms (who holds the UDAS AVP role, team size, Harvard's clearance policy) are left out on purpose. It is a proposal, not an approved plan, and holds no real donor data.

## Methods
- **Predictive model:** logistic regression on ten giving and engagement signals, trained on 4,201 of 6,001 synthetic records and tested on the other 1,800 (6,000 generated records plus the featured record, P-20614). Reported as AUC (ranking strength, not accuracy), decile lift, Brier score and calibration by decile. No age, gender, race or zip code.
- **Capacity:** one definition for every count, chart and list ($5M and up, $1M and up, $250K and up, $100K and up).
- **Campaign feasibility:** the goal is an adjustable input (default $1.6B, illustrative). The gift range chart, prospects needed, readiness checklist and the odds recalculate together. 2,000 simulated five-year campaigns (the estimate settles by 1,000 runs; simulation noise about ±2 pp), with common random numbers so a change to one group of prospects shows its own effect, and held prospects excluded; the three-year model score is scaled for the horizon and by pipeline stage, and the page says it would need calibration on past campaigns before real use.
- **Service:** six research request types with standards in business days (weekends and an illustrative University holiday calendar skipped); completed on-time and open overdue reported separately; six-check release gate.
- **School agreements:** hours logged against each fee-based agreement, contract value at an illustrative hourly rate, pace to June 30, exhaustion date, unfunded service and the decision due.
- **Portfolio, programs and projects:** four programs, fifteen change projects and one ongoing workstream (PJ7, quarterly portfolio reviews). Under Schools and resources, with a shortcut from Direction and team.
  - **Prioritize and decide:** five weighted criteria re-rank the projects. Each project can be approved, accelerated, continued to its next gate, deferred or stopped (privacy and compliance work is protected). Every decision recalculates project hours, peak team load, FY27 spend, dependent milestones, benefits and the simulated campaign odds.
  - **Program contribution maps:** how each project's target adds up to its program's benefit. PJ4 is split into two work packages (principal gift opportunities, and campaign coverage gaps at the levels short of 3:1), and both feed the PJ8 readiness simulation.
  - **Project records:** every project number opens its own record with scope, schedule, money, dependencies, change control, acceptance, benefits, and a 90-day stabilization for system changes.
  - **Capacity:** monthly load by team, options to test (delay PJ15, move PJ16, borrow improvement time, protect service in peak months) and a recommended leveling, calendar 2027 hours reconciled with the FY27 and FY28 budgets, and the FY27 variance split into recurring savings, timing, deferred spending and uncommitted contingency.
  - **Stage gates:** a tailored model informed by PMI's standards (PMI does not prescribe these five gates). Status reads as readiness to start, since nothing has started as of December 21, 2026.
- **The situation, from published sources:** where the role sits in AA&D and UDAS, FY2024 to FY2026 giving and federal research revenue, the 2025 to 2026 changes, and what they mean for prospect development (marked as my reading).
- **Evidence in each responsibility:** benchmarks against the plan (portfolio size, research ratio, conversion, Ohio State's rating-band ratios), Harvard's last campaign and five peer campaigns, AI adoption and Harvard's approved-tool and data-level rules, and the privacy rules that apply to donor information.
- **End page on every section:** the takeaway, the decision or ask, the projects that deliver it, the evidence, and a button to the next section.
- **Team help:** nine common situations, each with its procedure and a ready message.

## Version 7.0 · December 26, 2026
- **The 3-minute video is on the first screen of `index.html`.** One button under the headline opens it in a popup and plays it, with eight parts to jump to. Closing the popup stops it.
- **"See the work" is now the first thing on `career-profile.html`,** above the name and photo: the video on the left, the two-page brief on the right.
- `index.html` is the one page to share: video, brief, tools and links to everything else.

## Version 6.9 · December 25, 2026
- **The $1.6B is now one initiative inside a larger campaign.** It was never a goal for all of Harvard, and the pages now say so in the first line, the headline, the footer, the PDF, the career profile and the walkthrough.
- **"Why $1.6B?" popup.** It sets the sample next to published figures: the last campaign ($9.62B), one School inside it (nearly $1.4B) and one year of gifts (more than $1.5B in fiscal 2026). It says why the size fits the 6,001 invented records, what carries over to a larger goal, and that the sample does not suggest what Harvard should raise.
- The full version's opening no longer has two buttons for the same popup.
- **New walkthrough video.** Three minutes, soft paper style, with a narrator and captions. The narration and the three-steps picture come from Gemini Notebook. The other scenes are drawn here, and every bar, dot and dial uses its real number. `video/ex_audio.py`, `video/ex_scenes.py` and `video/ex_film.py` build it. The title line is a computer-made voice (Kokoro, Apache 2.0). Font: Google Sans Flex (SIL Open Font License).
- "Campaign odds" are now "goal odds", and "simulated campaigns" are now "simulated runs". No number changed.

## Version 6.8 · December 25, 2026
- **Career profile, new design.** Same look as the profile at `AAD/career-profile.html`, tailored to this role: five proof points, a 45-second walkthrough, the career timeline, three platform conversions, an operating model in six parts, and every duty in the posting with proof from the career record.
- **`AAD_ProspectDev_Walkthrough.mp4`** · silent, with captions. Replaced in version 6.9 by the narrated video.
- `cp/build_cp2.py` builds the page. Work-sample figures come from `src/brief/data.json`.

## Version 6.7 · December 25, 2026
- **The posting's 13 duties, and where to see each.** One list on the visual brief, in the posting's order. Each duty opens the work behind it.
- **Budget and vendors:** the plan and forecast by line, what is a lasting saving and what is only timing, a decision on research database B, and a date for every contract.
- **Training:** six short lessons, who they are for, when, and how we would know they work.
- **A two-page PDF** (`AAD_ProspectDev_Brief.pdf`) to print, email or attach. `src/brief/pdf.py` builds it from the numbers on `index.html`, so rebuild it after any change.
- **The goal is marked as invented** in the opening of both pages, the note under the chart, the footer and the PDF. The budget is marked as synthetic and not approved.
- Harvard's rule for public AI tools now sits beside the example check, with its source. The score popup and the full version say the test records come from the same years the model learned from, and that real use needs a test on later years.

## Version 6.6 · December 25, 2026
- **Why wait, when the gap is only $50M?** Every option side by side, with the odds today and after the three steps. $1.55B passes only after the steps. Today its odds are 59%.
- **What if the review line were not 70%?** The advice at every line from 50% to 80%. It holds above 65%. At 65% or lower, $1.6B passes once the steps are done. At 51% or lower, it passes today.
- **What "a person checks first" means:** who checks each kind of AI work, against what, what happens if it fails, and one draft checked line by line.
- **How the 1,970 hours add up:** task by task, with checking time taken off and a control to test a smaller saving.
- One line tells the hiring team what the sample shows. The page buttons now read "Opening" and "Area 1 of 6" to match the numbered bar. The briefs comparison says what it means, "still open" says "not asked yet", and the timeline is marked as of December 21, 2026.
- The shared code is in `src/zj_why.js`.

## Version 6.5 · December 25, 2026
- **The prospect brief is now a real page, not a label.** "Ask for a brief" leads to the brief, its writer, its second reader, the gift officer who receives it, the due date and where it is kept. A record that already has a brief shows it instead of asking again.
- **The prospect intelligence cycle** in the full version opens in place. Each of the six steps has its list, who is responsible, what comes out and when. Step 1 lists all 264 top prospects with no gift officer (261 ready to assign, 3 on hold), with search, sort, download and assign.
- Correction: step 4 of the cycle showed 3 prospects on hold beside the 977 shared ones. Those 3 belong to another group. It now shows how many shared prospects have an agreed lead (267).
- The shared code is in `src/zh_brief.js` and the six steps are in `src/zi_cycle.js`.

## Version 6.4 · December 25, 2026
- Correction: bars in the review priority were drawn against the largest part (28 points), so 10 of 10 filled about a third. Every bar now fills against its own maximum: 10 of 10 is a full bar.
- The review priority shows, for each part, what the record holds and how the points are earned, plus where the scale comes from and how steady it is. A low number on a strong prospect says so: it is about the record, not the person.
- The same check was made on every bar on both pages. Bars that only compare groups no longer sit in a grey track, and charts that can pass 100% mark the 100% line.

## Version 6.3 · December 25, 2026
- **My steps** rewritten in plain words on both pages: it starts with three steps to take, and each step says what was done, what happens next, who does it and by when.
- **Opening** leads with the decision, names the three steps, and puts the largest goal that passes ($1.55B) at headline level. Both pages use the same words and numbers.
- **Four measures** are numbered and named. **People** explains why April runs at 133% and how each of two changes brings it to 95%. **Signals** has a four-station picture and small before-and-after bars.
- **Timeline** marked as illustrative in the banner, the 90-day plan, the footer and the full version.
- Correction: the full version tested goals in $100M steps and gave $1.40B as the largest goal that passes today. Both pages now test every $50M, and the answer is $1.45B.
- Accessibility: the keyboard now moves into a popup when it opens on the brief. Leads carry a star, months carry their number and case dots differ in shape, so color is never the only signal. Page buttons are larger on phones.
- The shared code is in `src/zf_steps.js`.

## Version 6.2 · December 25, 2026
- Four additions, on both pages and with no new sections or menus: signals to decide on, the suggested lead for shared prospects with a ready message, risks measured in campaign odds, and gates before a public goal.
- Correction: the brief said 42% of shared prospects had one lead. That counted every shared prospect with a gift officer. The count now separates lead agreed (267 of 977, 27%), lead still to agree (141), no gift officer yet (562) and on hold (7).
- Fix: in the full version, "Undo last" now works while a popup is open.
- The shared code is in `src/ze_desk.js`.

## Version 6.1 · December 25, 2026
- New headline on both pages.
- Charts are live: blocks, bars, dots, flows and trip counts open their cases, on small and enlarged charts, by mouse or keyboard.
- Score arithmetic for every record, for each signal, for the trip score and for the campaign odds.
- Map of current and future prospects, on the front page, under New prospects and pipeline growth, and beside Plan a trip. Places are synthetic. Shapes: Natural Earth and U.S. Census Bureau, public domain.
- Assigning a prospect the plan named keeps that prospect in the plan, so following the plan never lowers its modeled odds.
- Workbook: a Places sheet with current and future counts by continent, country and state.

## Version 6.0 · December 25, 2026
- New front page: a visual brief in pictures, about 830 words against about 5,500 on the earlier leadership page.
- The full work sample moved, unchanged in content, to `details.html`, with a button back to the brief.
- Career-profile links point to the full details.

## Version 5.1 · December 24, 2026
Integration, consistency and use by a busy reader. No new sections or menus.
- **One selected record.** Changing the record in the conversation, the sample list, the gallery or the number box now moves the heading, decision, tabs, brief and conversation together. The Team view shares the same record.
- **Recommendations follow the record.** After an import or a change on the page, the next action, VERITAS brief, open questions and action plan are rebuilt from the updated record. A clearance or proposal step closes when the record settles it, and the next step moves up. The earlier wording stays in the audit trail and under "Earlier note, kept as history". The import result shows each recommendation before and after. Undo restores everything.
- **An AI draft never posts itself.** The steps are generate, review and edit, confirm and post, audit. A chosen draft goes to the editor, below anything already typed. The posted message says whether it was edited.
- **Two clocks, kept apart.** Scenario history ends at the page date, December 21, 2026. Messages and changes made in a visit carry the reader's own date, time and time zone, and never count toward turnaround.
- **Decision first on the profile.** Record, owner, stage and clearance, then the next action and date, then capacity, propensity, evidence and review priority, all on the first screen. Tabs, timeline, relationship map and the brief follow. The eight samples are in an expandable gallery and in a list beside the question.
- **Plain section lines.** The collapsed "Approach" lines now state each section's management decision. Shared prospects are shown as shared, assigned, unassigned and coverage (977, 411, 566, 42.1%).
- **Assigning an owner no longer settles clearance** on a prospect shared by two Schools. Clearance is a separate, recorded decision.
- **Review grade C is now "Evidence review"**, so it is not mistaken for the Qualification stage.
- **Six new live checks (31 in all):** one record across the profile, wording that matches the record, narratives after a change (nine kinds of change tried and put back), session messages outside turnaround, drafts that wait for a person, and section lines in words.
- **Printing** keeps cards whole, puts charts side by side and leaves out controls.

## Version 5.0 · December 24, 2026
- **Eight written sample records**, one for each point in the relationship: new identification, qualification, cross-School cultivation, international cultivation, solicitation, foundation stewardship, re-engagement and on hold. Each has its own evidence, moves, contacts, relationships, team conversation and audit trail. The other records use the same structure, generated and marked unconfirmed.
- **Excel in and out.** Export what a role may see, change it in Excel, and import it back. Every change is checked first (rights, rules, versions) and shown as ready, no right, breaks a rule, changed since export or ignored. An import updates every total that depends on it, shows before and after, is written to the audit trail, and can be undone in one step. A sample edited file shows how it works. The file is read in the browser and is not sent anywhere.
- **Sample workbook** with 202 prospects and about 800 related rows, live formulas, drop-down lists, a dashboard with charts, a score check with weights you can change, 20 import rules, a data dictionary and a demo sign-in.
- **Demo sign-in.** Six demo users, each with different rights by section. It asks for no password and says plainly that it is a demonstration. In real use the University's single sign-on and the CRM's roles would do this.
- **Changes connect.** Recording a clearance, logging a contact, completing a move or importing a file updates the header, review grade, portfolio and pipeline totals, simulation and audit trail together.
- **New visuals, each tied to a decision:** decision map, where qualified prospects end up, how sure each score is (90% range from the model's own covariance), whether a grade survives different weights, how many research briefs are worth writing (with a slider), a timeline and relationship map on each record, and a map of system connections that says what works in the demo and what would need Harvard IT.
- **Live integrity checks.** 25 checks on records, written samples, the model, rights and the Excel round trip, run on demand and after an import.
- **Restricted notes** open only for a stated purpose, and the view is logged. They are never exported.
- **Corrections.** Every research request now belongs to the prospect's own School and gift officer. A generated record now has one contact history instead of two that could disagree. A prospect shared by two Schools with no owner always shows clearance as pending. Evidence confidence on written records comes from the evidence register. Small shifts in review grades follow from this.
- **Faster and safer.** The model and simulation load in about half the time with the same results. A page security policy blocks network requests from the page.

## Version 4.6 · December 24, 2026
- **One connected record for P-20614.** The December request in the team conversation is now request R-5203 everywhere: requested Dec 18 by Gift officer 03, researched by Researcher 3 with a second review by Researcher 5, due Dec 29, released Dec 21. Research, the team update, moves, communication, the audit trail and the brief all show the same facts. Weekend dates moved to business days. The recognition preference ("not requested") now agrees across tabs.
- **Evidence behind every claim.** The Research tab has its biography and philanthropy narrative back, plus an evidence register: each claim with its source, date, researcher, reviewer and status (reconciled, verified, recorded, estimate, to confirm, unavailable). Open questions have refresh dates. Nothing missing is filled with an assumption.
- **Scores kept apart.** The Scores tab separates capacity, three-year propensity (model version, scoring date, horizon), philanthropic alignment, evidence confidence, readiness and review priority. A clearance gate sits on its own: no score overrides a hold, a contact preference, due diligence or pending clearance. The header shows the permission to proceed.
- **Review grade corrected for every record.** Owner credit is halved while cross-School clearance is pending. Evidence confidence no longer rises with the wealth rating. Alignment uses faculty ties, volunteering, reunions and events, not the model score. A pipeline stage no longer counts as a written plan. Data quality checks the actual fields. New grade spread on rated prospects: A 6, B 376, C 1,289, D 4,191, H 31.
- **Working tabs.** Moves show status (completed, decision due, planned, conditional), purpose, owner, dependency and next decision. Communication shows time, purpose, outcome and follow-up, filtered by donor-facing or internal coordination. Relationships mark each connection as confirmed or inferred, with evidence and the date verified. The Sensitive tab shows donor preferences and information governance to everyone allowed on the record. The audit trail is generated from events, including correction, denied access and undo.
- **Team update tied to its request.** It shows the linked request, status, first response time (2 h 28 min from the messages), time to release and the escalation rule. A School role that cannot open the record no longer sees its conversation in either place it appears.
- **The VERITAS brief summarizes the tabs.** Engagement, Truth and Trust, and Action are built from the communication history, evidence register and action plan, so the brief changes when they change.

## Version 4.5 · December 24, 2026
- **Decision first on every prospect profile.** A header above every tab shows the record, the relationship type and owner, the review grade, and four facts: estimated gift capacity, indicative gift conversation, propensity model ranking and readiness. Below them are the recommended next action with its owner and due date, a "Coordination required" flag for prospects shared by two Schools, and the relationship journey (Identify, Qualify, Cultivate, Solicit, Steward). Hold notices stay at the top.
- **Proposed VERITAS Prospect Intelligence Framework**, labeled as my own approach, not an official Harvard method, and made donor-centered: Values and Vision, Engagement and Relationships, Readiness and Results, Investment Potential, Truth and Trust, Action and Accountability, Stewardship and Sustainability. Capacity, indicative range and confirmed commitment are kept apart. Truth and Trust runs through every part: each carries its source, verified date and confidence.
- **Depth follows the stage.** Identification, Qualification, Cultivation, Solicitation, Stewardship and Re-engagement each lead with three parts; the other four stay one click away. This keeps research and personal information to what the next decision needs, in line with Apra's ethics principles.
- **Four frameworks, four jobs:** One Harvard for coordination across Schools, VERITAS for understanding the prospect and recommending the action, SMARTER for execution and measures, and Impact Circle for impact and lasting engagement.

## Version 4.4 · December 23, 2026
- From a final review of the page, kept on top of version 4.3, so the 38 sample reports and the distinct source labels stay.
- **Dates agree.** The analytics structure is decided by Day 75 (March 19), after the options paper, not "in January". Service standards go live by Day 60 (March 4). The first-90-days plan shows an illustrative start (January 4, 2027) with each Day number dated. Fixed School and fiscal deadlines stay on their own dates.
- **Popups are easier to use with a keyboard or screen reader.** The page behind a popup can't be reached until the popup closes. Tab stays inside the popup, focus returns to where the reader was, and wide tables can be scrolled with the keyboard. A popup that can't open shows a message instead of a blank box. Copying a ready message falls back to a clear note when the browser blocks the clipboard.
- **Lifecycle analysis is more rigorous.** Cohorts can be compared at the same age (90, 180 or 365 days). Time to solicitation uses a competing-risk estimate, because a prospect can leave before being asked, and shows "Not reached" when no median is observed. Recommendation follow-through counts only recommendations old enough to judge. A dated sample audit trail and a CSV download of the synthetic recommendations are included.
- **Capacity and budget wording is clearer.** The portfolio gate shows the original plan, the recommended leveling and the options currently chosen. The opening refreshes when capacity choices change. FY27 figures are labeled an illustrative planning allocation, not an approved budget. A project blocked upstream now blocks the projects that depend on it.
- **Smaller fixes.** The campaign exhibit separates the what-if from the baseline evidence. Benefits attribution wording no longer implies a causal claim without a controlled pilot. The opening is more compact, small screens and printing work better, and a note shows if JavaScript is off.

## Version 4.3 · December 23, 2026
- **Reports by audience and cadence, redesigned.** A sample report for every one of the 38 sections, replacing the twelve earlier reports. The catalog is a grid of eight audiences by five cadences (daily to yearly). Each section's end page names its own report. Reports follow the access rules for each role.
- **One master format for every report:** header (audience, cadence and delivery day, period, owner, status, data), a one-sentence headline, key figures with target and status (On track, Watch, Act), four kinds of analysis (what happened, why, what is likely next, what to do), decisions with dates, next steps with owners, and data quality, the KPI served, what the audience expects and the three questions.
- **Quality check and smoke test.** Source labels are now distinct where a publisher appears twice (for example "Harvard Careers · Executive Director of Prospect Development" and "Harvard Careers · AVP"). The Full index lists each destination once. A new site-wide check looks for repeated source labels, cards, headings, sentences and buttons, duplicate IDs and broken values across all 38 sections and 350 popups: none remain. The smoke test opens every section for all six roles and every report.

## Version 4.2 · December 22, 2026
- Consistency fixes from a second review. Changing the planning case on the opening now updates every section, not only the opening. Unchecking a work package redraws the bars and the recommendation, not only the number. The opening and charts describe a five-year campaign, with June 30, 2027 as the checkpoint for project results. The feasibility chart now says 2,000 runs. Goal odds show one decimal only where rounding would reach the 70% threshold (69.5% stays 69.5%). A project counts as delivered only when approved or accelerated, not when continued to its next gate.
- Capacity acceptance gate. The leveling option brings the peak from 133% to 107%, which is better but not resolved, so the recommendation is conditional until the remaining overload is cleared. Capacity choices made inside the portfolio exhibit now update it.
- Model validation beyond AUC, on the same synthetic hold-out. Brier score 0.073 against a 0.080 baseline (8.0% better), a calibration chart by score decile, and rules for when a model is suspended, recalibrated, rolled back or replaced. It is linked from Predictive models and from the campaign exhibit.
- Prospect lifecycle conversion. Six stages from identification to gift. Conversion by year identified, including records that closed without a gift. Time from qualification to solicitation by capacity band, using Kaplan-Meier survival analysis. Prospects stalled in each stage. Whether research recommendations become gift officer actions. It is linked from Pipeline health and the campaign exhibit.
- Benefits attribution in the portfolio exhibit, using PJ4 as the example: output, then operational outcome, then fundraising outcome, credited against a matched group, never in full.

## Version 4.1 · December 22, 2026
- From an executive review edition of this sample: the readiness section, the campaign exhibit and the opening now give the same recommendation in the same words. "With planned project results" follows the decisions made in the portfolio simulator, and the opening updates when they change. A planning-case menu sits on the opening.
- 261 now reads "cleared for review, not yet approved outreach". The remaining "announce at 70%" wording is gone.
- The campaign exhibit adds what must be true before the model is used for real: calibration and a Brier score, a time hold-out, a pilot for the assumed stage moves, and recalibration on Harvard's last campaign. The convergence check is labeled as a stability check, not validation.
- The One Harvard exhibit adds the worked clearance case for one prospect shared by two Schools.
- A guard so a prospect listed in two work packages is moved once and restored to its true stage after each simulation.
- Small drawings on the three exhibit tiles. "What is real" is now "Data and sources".

## Version 4.0 · December 22, 2026
- Rebuilt the first screen around one decision, with readiness bars, the recommendation, four numbers and three exhibits. Everything else moved one click away into "More from this sample", the menus and the Full index. Dropped the fiscal-year countdown.
- Corrected terms. AUC is ranking strength, not accuracy. The 52% to 66% change is modeled, a scenario estimate and not realized impact. The 70% line is an illustrative review threshold, not Harvard policy and not enough on its own. 261 and 567 are named as different groups. Automation hours are shown as estimated gross and net after checking, with verified net only from the Phase 0 baseline.
- 2,000 simulated campaigns instead of 400, with a convergence check, simulation noise kept apart from assumption range, and a sensitivity chart. At 2,000 runs the strong-market case is 69.5%, just under the threshold, so it no longer reads as ready.
- Added peer evidence: Caltech's Prospect Parking Lots (CASE 2025 Gold), the University of Cincinnati's PAM and DWIGHT (CASE 2021 Grand Gold), Ohio State's campaign planning pyramid (CASE 2019 Platinum), and the 2023 randomized trial of about 500,000 new donors that found thank-you calls did not raise retention.

## Version 3.4 · December 21, 2026
- 96 scenarios: twelve common prospect development issues across four seasons of Harvard's fiscal year, each for one prospect and for a whole portfolio or School, scored likelihood times impact. Each opens its early sign and threshold, prevention, steps if it happens, standard procedure, who does what, a ready message and the same issue across the year. On the first screen and as a Team view section.

## Version 3.3 · December 21, 2026
- Automation and AI plan: twelve uses in four phases (baseline and guardrails, rules and scripts first, AI pilots with a person checking, scale what passed its gate), each with owner, data level, hours returned, measure and project; guardrails, what a person always decides, and the role's part in AI planning. On the first screen and in Responsibility 7.

## Version 3.2 · December 21, 2026
- RACI: seventeen pieces of work in the posting's six areas against ten roles, one accountable owner per line, filter by role; each line and role opens its own popup. On the first screen and in Coordination across AA&D.
- The year on three rings: one fiscal-year wheel for the central University and AA&D calendar (published dates such as Commencement May 27, College Reunions June 4–6, Section 117 deadlines), the Schools' calendars and the prospect development calendar; each month opens all three; the months where all three meet are flagged.

## Version 3.1 · December 21, 2026
- New research tile, Peers and how they restructured: where twelve peers place prospect development and analytics, five restructurings and what they showed, the governance that makes a federated model work, and the recommendation for Harvard. The structure options section and three end pages now cite it.

## Version 3.0 · December 21, 2026
- One-screen brief replaces the long overview; area, campaign and research details moved into popups.
- New research, cited: eleven documented results (what has worked, with the step at Harvard), eleven methods ranked by evidence, and international prospects (where they are, how peers organize, rules by region, Section 117 and sanctions, and where it sits in the plan).
- Sources and in-page jumps now open as popups; end pages no longer jump to the next section.

## Version 2.2 · December 21, 2026
- The portfolio works as one decision tool: weighted prioritization with five decisions, dependencies that cascade, monthly capacity options, fiscal-year reconciliation and an honest budget variance.
- PJ7 reclassified as ongoing operations. PJ4 split into two work packages that feed the campaign simulation. Benefits register with owners, actuals, realization and review dates.
- Campaign simulation uses common random numbers, so one project's effect is visible. Held prospects are excluded and shown as conditional pipeline. One 70% readiness threshold throughout.
- Fixes: the Full index opens the section (no duplicate popup), cards that open nothing are no longer styled as buttons, project links open project records, evidence folded into expanders.

## Version 2.1 · December 21, 2026
- Cited research layer (44 sources), a new section on the University's position, benchmarks, campaign peers, AI and privacy evidence.
- Portfolio, program and project management: four programs, sixteen projects, roadmap, stage gates, RAID, benefits, capacity and budget.
- An end page closing every one of the 37 sections.

## Version 1.1 · December 21, 2026
One capacity definition (the unassigned top-band count is now 264 prospects rated $5M and up); adjustable campaign goal reconciled with the gift range chart and simulation; every prospect number opens its own record; one access matrix across views, reports and admin actions; business-day service measures; School agreement decisions; projects tied to budget and staff time; Team help; Leadership view as the landing page; mobile, print and accessibility checks (axe, WCAG 2 AA: no serious issues).

## Version 1.2 · December 21, 2026
Two-minute summary at the top of This role; a What is real and what is synthetic panel; lift shown against its base rate; service table marks today's gaps against the 90% goal; fairness check on the model by School and constituent type, with who reviews it and how often; the database-overlap saving and a contract decision calendar in the budget section; a step-by-step cross-School clearance case; Try-a-role buttons on every view; the campaign goal labeled synthetic and adjustable.

## Version 1.3 · December 21, 2026
How every measure is reviewed (four design rules, five questions, causes ruled out in order, no re-litigation) in responsibility 6; six alerts that reach the AVP, with thresholds, recipients, agreed responses and today's status, in Pipeline health; and a three-question test (who decides, what benefit, how we would know) for all twelve reports.

## Version 1.4 · December 21, 2026
Three planning cases for the campaign (base, downturn, strong market) that re-run the simulation; trip planning in the Gift officer view, ranking regions by readiness and urgency rather than gift size alone, with a who-to-see list and a one-click trip-list request; field signals in the Team view, where colleagues' observations and news are checked by a researcher before reaching a record (nothing about health, family or personal life is recorded); and one University ID across Schools in responsibility 11, linking records without merging them.

## Version 1.5 · December 21, 2026
A review grade (A Review now, B Plan, C Qualify, D Monitor, H Hold) for every rated prospect, from six weighted parts of the record, shown in the portfolio and on each profile, with three human checkpoints; separate workflows by relationship type (principal, major, leadership annual, foundations and corporations), whose modeled opportunity adds up to the campaign simulation's average; foundations and corporations routed on their own list by program fit; and guardrails for using benchmarks.

## Version 1.6 · December 21, 2026
One Harvard added as the fourth key on every section: federated for a decentralized University, with what the Schools keep, what is shared across Harvard, how it is coordinated and how we know it works, plus the three One Harvard principles.

## Version 1.7 · December 21, 2026
The goal notice now shows the new odds as soon as the goal changes.
One planning state: choosing a planning case or moving the goal re-renders the view, so the Leadership headline, charts, readiness, reports and segment totals always agree; each case states its assumptions for both the chance a gift closes and gift size. Hold is now a control: the 264 identified prospects show 261 cleared for review and 3 on hold, and held prospects are left out of suggestions, trip lists and the portfolio review list, with a notice on their profile. School agreements now separate contract revenue, staff cost, the approved rate subsidy, unfunded overages, other service costs and the cost-recovery rate.

## Version 1.8 · December 21, 2026
Navigation simplified, substance unchanged: one home area for every section and each section in exactly one menu; menus show job responsibilities, then working sections, with no competing numbers or descriptions; a breadcrumb on every section; the four frameworks in one Governance and standards panel that opens in place, with related procedures kept separate; Campaign readiness opens with goal, odds, shortfall and recommended action; the Full index is organized by area, with type and audience filters and no unexplained counts.

## Version 1.9 · December 21, 2026
A one-page decision brief opens the Leadership view (three decisions with dates, four numbers, and a recommendation on the goal). Campaign readiness now recommends what to do: with a 70% rule for announcing a goal and the highest goal the pipeline carries today. Operational tables (School agreement detail, project detail) sit behind expanders. Two sections became artifacts: a draft one-page School service agreement, two worked cross-School cases (a shared prospect, and a School that resists the shared definitions), and a dated 90-day deliverables table. Option C gets the conditions under which it would be right. Alerts read “would send (simulated)” and are counted by type. The one published figure is cited in full (Jonathan Shaw, Harvard Magazine, October 15, 2026). UDAS is spelled out at first use, and the fiscal-year countdown is explained.

## Version 2.0 · December 21, 2026
Visual first. The Leadership view opens on an executive overview: four KPI cards (goal odds with the 70% gate, prospects to assign, research on time with a 13-week sparkline, School agreements at risk), the campaign decision with an odds ring and the three planning cases side by side, a dated decision timeline, the prospect intelligence cycle with live counts, and thirteen responsibility tiles with one live measure each. This role opens on the same cycle and tiles. Gift officer, Team and Reports views open with a numbers strip. Every section now opens with an action strip (priority, next action, measure, working exhibit); each responsibility shows its process path as clickable steps; the reasoning is folded into a one-line summary of its key phrases, one click away.

## Version 8 (December 30, 2026)
- index.html is the new home page; brief.html is the earlier visual brief. index.html#brief shows the job in thirteen lines.
- The Ask button first lists what needs attention, then answers from approved passages. No language model.
- Model lab: a demonstration trained on generated records, not the sample's prospect scores.

## Copyright and license
© 2026 Narissara Khomkhai. All rights reserved. See LICENSE.txt.
