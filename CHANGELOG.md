# Changelog

## 2026-12-28

### Fixed
- Dashboard Upcoming Events: an open rent review counts its days overdue from the review's due date again. It had counted from the first day an increase was lawful, so a long tenancy read "852 days overdue". A review is still held while that lawful day is ahead

## 2026-12-24

### Changed
- MFA setup is a two-step card: scan the authenticator QR, then enter the 6-digit code
- MFA verify uses six digit boxes, and Remember this sign-in for 30 days is a checkbox that starts checked

## 2026-12-13

### Changed
- Training videos: the module video window grows to fill the screen (16:9, title row still visible) instead of stopping at 768px wide
- Welcome intro video: the first-login video window grows to fill the screen instead of stopping at 672px wide
- Tasks: Leasing, Inspections, Maintenance is now the order under Tasks in the sidebar, in More, and in the Tasks filter chips
- Tasks: the redesign Tasks page type filter also reads Leasing, Inspection, Maintenance

## 2026-12-09

### Added
- Trust reconciliation: a Three-way reconciliation result under the Bank statement, Cash book and Trust ledgers cards
- Trust reconciliation: each period in the list says Current period, Awaiting reconciliation or Reconciled on a date
- Trust Transactions: "Import Transactions" button beside Tenant receipt and New transaction, opening the bank lines
- Trust Transactions: Property column
- Trust Invoices: Type column showing the invoice kind

### Changed
- Trust reconciliation: the four top cards show the account today (current cash book balance, trust ledger balance, latest bank statement balance, last reconciled period) and no longer change with the month picked
- Trust reconciliation: the third card is Trust ledgers (ledger trial balance, unallocated opening, total); bank rows read Outstanding deposits, Outstanding payments and Adjusted bank balance
- Trust disbursement: a row says its bills due are paid 1st, and To pay is what is left for the owner after them
- Trust Transactions: the action buttons sit above the search bar
- Trust Transactions: a reversed transaction says "Reversed by #N" in its row and a reversal says "Reversal", each with its own transaction number
- Trust Transactions: a long description, party or property fades out on one line
- Trust reconciliation: the month's figures compare the balance typed with the cash book on the statement date
- Trust reconciliation: the statement date stays inside the month being viewed; Lock month needs the month's last day
- API contract `^0.83.0` for the transaction's properties

### Removed
- Trust Transactions: Status and Method columns
- Trust reconciliation: the Bank lines view (now Import Transactions on the Transactions page)

## 2026-12-08

### Changed
- Trust reconciliation: the bank balance button reads "Save"

### Removed
- Trust reconciliation: the "Recorded bank balances" list at the bottom of the page; the bank balance comes from the Statement date and Bank statement balance boxes only

## 2026-12-02

### Added
- New conversation form: "Draft with Cros" writes the email from a short instruction, using the chosen property and recipient; a typed subject is kept
- API contract `^0.82.0` for the new draft route

## 2026-11-29

### Changed
- The old address `agent.crossub.com.au` sends page requests on to the same path on `agent.crossub.com` (permanent redirect, `/api` left alone so an open tab keeps working)

### Fixed
- Apply and check-in links built on `agent.crossub.com` use the production tenant app; the address check only knew `crossub.com.au` and fell back to the staging tenant app

## 2026-11-25

### Fixed
- Record bank balance: the statement date is no longer filled with today; the date and balance open on the last ones recorded in the month and stay until changed

## 2026-11-24

### Added
- Record bank balance: pick the day the balance is for, today or earlier
- Record bank balance shows the cash book balance on that day, the bank statement balance typed and the difference

### Fixed
- New tenant receipt on a tenant ledger with no rent set up asks for the rent and paid-to date and saves them there, instead of refusing the receipt

### Changed
- New tenant receipt: the Rent amount can be typed; what it no longer takes goes to the Deposit so the total stays the amount
- Deleting a bank line no longer needs a reason

## 2026-11-20

### Added
- Bank lines workspace on Reconciliation: imported QIF lines are kept until matched or deleted, across every import, with Unmatched, Matched and Deleted tabs and counts
- Bank lines: accept a suggested match, match to an unreconciled transaction of the same amount or to a payment batch total, receipt a deposit and match it in one go, delete a line with a reason, unmatch, and accept all suggested
- Reconciliation adjustments panel: add a signed adjustment from a date with a reason, remove it from a date; locked months keep it
- Month-end figures show adjustments, cash not banked and payments not processed, and the transactions not yet matched to the bank
- Bank balances show the bank minus cash book difference as it was when the balance was recorded
- Tenant folio Rent rates panel: dated rent changes with add and remove; rent is charged each day at the rate in force and the current paid-to re-rates
- Tenant folio Move-out panel: set, change or clear the move-out date with a preview; rent paid past it moves from the owner back to the tenant deposit in one step, refused whole when the owner lacks funds
- New receipt warns when rent goes past the move-out and offers Put the rest to Deposit
- Transaction detail: Correct allocation on a posted tenant receipt moves its Rent or Deposit to Rent or Deposit of this or another tenant, with a preview of money moves, available funds, paid-to before and after and the management fee on it
- Corrections list on the tenant folio and on the corrected receipt
- Pending mail shows correction advice (with PDF), rent reminders and the 7-day rent alert
- Trust Settings: Send rent reminders automatically, per trust bank account, off by default

### Fixed
- Bank line Match lists every payment batch of the line's total, not only the suggested one

### Changed
- Transactions read Reconciled or Unreconciled, from a confirmed bank match
- Removing a rent rate asks in the app instead of the browser

### Removed
- The read-only bank statement read that kept nothing; bank files now import into the bank lines workspace

## 2026-11-19

### Added
- Trust opens for principals and accountants of Full Service and Legacy agencies, so they can set up and run their own trust account
- New bill warns when the supplier already has a bill with the same invoice no. and saves only after Save anyway
- Owner folio Bills panel: Pending bills and Paid bills list supplier bills and agency fees together; tick and Pay selected pays them in full together or not at all
- Trust Settings: Fee templates section to add, edit, archive, restore or delete the agency's fee rules (management, letting, statement, inspection, recurring, manual, bill and invoice fees) with scope, tax code and income category
- Owner folio Fees set here panel: add a fee template with its amount or rate from a date, change it or switch it off from a date, see its history, and raise or skip missed recurring periods
- Charge a fee: pick a manual fee template or a one-off; a template already charged this month asks before charging it again
- Fees panel: Edit amount on a pending fee, with a reason
- Bills panel: a pending fee whose rent receipt was reversed shows a warning to check it

### Changed
- Bank statement: Accept all matched payments links matched withdrawals only; deposits are receipted from their row
- Charge a fee: the fee waits as pending until paid from the owner's Bills panel
- Owner summary drops Reserved for bills; Available to pay is the balance less withheld
- Disburse warns when an owner still has bills due or pending fees; it no longer pays them
- Fees panel: Collect all pending collects every pending fee together or none

### Removed
- Recurring fees panel on the owner folio, replaced by fee templates and Fees set here

## 2026-11-16

### Added
- Add Property is one page: address search with map, essential details, occupancy and owners, with Save Draft and Activate Property
- Full Service and Legacy property pages have Add tenancy on the current tenancy card, once CROSSUB has confirmed service for the property
- Owner drawer on Add Property: search the agency's existing owners or create one (individual or company), link several, pick one primary contact, optional ownership percentages totalling 100; Cancel discards, Save Owners commits
- Optional property details on Add Property: furnishing (unfurnished, partly, fully), internal area, land area, floor or level, storage spaces, features and amenities
- Add Property: a count of things to fix beside the buttons, linking to the list
- Success screen after activation with next steps: Add Tenancy, View Property, Properties, Add Another Property
- Property Tenancies section opens Add tenancy when reached from the success screen
- Property page shows the PRP reference, the same one CROSSUB staff see
- Current tenancy card on a Full Service property shows Lease Type (Fixed term or Periodic)

### Fixed
- Add Property: Save Draft and Activate Property sit clear of the Cros chat button, and the owner drawer starts below the test environment banner
- Empty bedrooms, bathrooms and parking on a new property stay unknown instead of being required or saved as 0
- A draft started before its street address is typed takes the address as its name once typed
- Full Service property page reads tenant, lease dates, rent review, bond and previous tenancies from the same source as the admin Property page
- A lease whose end date has passed reads Periodic, not Fixed term
- Property page status badge follows the property's recorded status (Occupied, Vacant, Showing, Maintenance)
- Rent shows in the period it was agreed in (week, fortnight, month, year), not always per week
- Maintenance jobs show the stage the admin console shows, including Pending quotation and Schedule visit
- A maintenance job asks for quote approval only when a quote is waiting, not while quotes are still being requested
- Maintenance Review and Get quote stages no longer sit under Needs My Action
- Inspections follow the latest agency data; an older copy kept in the browser no longer holds a rescheduled time, inspector or report status
- Tasks sort and filter by when a job last changed; a job completed in the last 30 days stays under Completed whatever its creation date
- Tribunal rent chasing page re-reads its progress while open
- Rent reconciliation shows the PRP reference

### Changed
- Tasks label Legacy clients as Full Service: their jobs show under the Full Service filter and an unassigned inspection sits under CROS handling, not Needs My Action
- After activating a tenanted property, the success screen opens Add Tenancy for Full Service and Legacy too; while CROSSUB is still confirming service it says so instead
- Activating a property needs only a valid address, a property type and owners with one primary contact; furnished, bedrooms, bathrooms and parking are optional
- Editing the street, suburb, state or postcode by hand after picking an address clears its map pin until it is picked again
- Activation is checked on the server, and each failed rule is listed and links to its field
- The draft's address appears in the browser address bar after its first save, so a reload returns to it
- `@crossub-thongz/api-contract` ^0.73.0 to ^0.75.1

### Removed
- The five-step Add Property form, on every environment
- Tenant, rent, bond, lease dates, management fees, strata and document steps from Add Property; a tenancy is added after activation and the rest on the property page
- Routine inspection due date from Add Property

## 2026-11-13

### Added
- `pnpm verify` (production build with type check) and `pnpm typecheck`
- `.github/workflows/ci.yml`: runs `pnpm verify` on every pull request
- `.github/pull_request_template.md`: pull request checklist (real data only, no loosened checks, every behaviour change listed, AI tool use)
- `.github/CODEOWNERS`: list of guard files (rules files, contract client, CI, lint and type settings) whose changes need senior developer review
- `AGENTS.md`: rules file for AI coding tools, ten shared rules identical across all CROSSUB repos plus this repo's notes
- `.cursor/rules/shared-rules.mdc`: pointer so Cursor reads `AGENTS.md`

### Fixed
- Type errors 247 to 0
- Trust receipt opened from a bank line is typed by what the dialog reads, not as a full rent row

### Changed
- `lib/crossub-api/client.ts` is the typed contract client again (`createCrossubClient`), replacing the hand-made untyped client of 3 Nov; calls keep the cookie session and 401 refresh through `fetchWithSession`
- `@crossub-thongz/api-contract` ^0.72.0 to ^0.73.0 (adds trust pending mail, tenant invoice PDF and team modules routes)
- Build now fails on a type error: `typescript.ignoreBuildErrors` removed from `next.config.mjs`

## 2026-11-10

### Added
- Preview email button on Cros's Confirm card to read the owner quote email before sending
- When the CROSSUB team ends a chat, Cros says so at once and marks the chat ended
- End chat button on the CROSSUB team chat in Cros, so the agent can close it themselves
- Restored: Privacy Policy and Terms of Use checkbox on login, owner email sender card on Settings, per-login Billing and Accounting access, and starting or opening another Cros chat while the team holds one
- Back button on the Cros panel after Open, taking the chat back to the screen it came from

### Changed
- The open Cros side panel moves the page left instead of covering it

### Fixed
- Cros's Today, Chat, CROSSUB team and past chats tabs show on property and record screens too, so a new or past chat is always reachable
- Tapping the job already open on the page in Cros's Jobs in progress says it is open instead of doing nothing
- The top bar also moves left when the Cros side panel is open, so its right side is no longer hidden
- Cros keeps the job or record it just linked, so "yes, send it" acts on it without asking for a reference
- Pressing Open on a record in a Cros chat carries that chat, with its cards, to the record's screen instead of starting a new one
- A property's "Active lease" row opens the lease instead of "Leasing job not found"
- Cros answers the next message after a break fee assessment instead of "couldn't reach the assistant"

## 2026-11-09

### Fixed
- Saving through the API works again: Cros chats and preferences, trust payout methods, fee settings and bond, and current tenancy edits
- Confirming a Cros repair job card sends its photos, so they reach the job
- Dashboard Upcoming Events shows inspection times in property (Sydney) time, not the browser's time zone

## 2026-11-08

### Changed
- Accounting menu follows Accounting V2 layout: Daily accounting (Overview, Rent Payments, Transactions, Bills & Invoices, Disbursement, Pending mail, Reconciliation) and Records & control (Records & Reports, Trust Settings)
- Accounting Overview shows cashbook, allocated folios, payments pending and month reconciliation tiles, a Needs your attention list, Quick actions, Recent transactions and Trust health
- Rent Payments filters by All, Arrears or Paid in advance chips; Receive Rent button sits on the right
- Bills & Invoices always shows four tiles: ready to pay, insufficient funds, bills due, tenant invoices owing
- Disbursement shows owners due, bills due, awaiting bank file and ended owners tiles, a payment workflow strip, and Bank files as a chip
- Reconciliation shows month status banner and four tiles, with Month-end and Bank statement chips
- Records & Reports holds Folios, Reports and Audit log chips
- Accounting tiles use larger figures

## 2026-11-05

### Fixed
- Notification popup no longer shows on login, register and other public pages when a session is still signed in

## 2026-11-03

### Added
- Cros team chat card has an End chat button: the agent ends the chat with the CROSSUB team themselves and Cros answers again
- Settings shows each Self-Manage agency's owner email sender address with a Copy button

### Fixed
- While the CROSSUB team holds a Cros chat, New chat and past chats talk to Cros again instead of sending every message to the team; the CROSSUB team button brings the team's chat back

## 2026-11-01

### Added
- On a phone, Tasks and Properties list each row as a card (task, property, status, due date or rent, lease end, Review/View) instead of a table that scrolled sideways
- Cros has a "CROSSUB team" button next to its tabs: it asks Cros to hand the chat to a person, or goes back to the chat a person holds (marked with a dot); an empty chat offers "Talk to the CROSSUB team" too
- An empty CROS chat offers "What needs me today?" and two other starting questions instead of opening blank
- The Tasks page lists what is waiting on the agent but is not a task (money owed, unanswered messages, leases ending) under "Also waiting on you", each with Ask CROS

### Fixed
- The Tasks heading no longer shows its own count (17, including completed tasks) beside the menu badge
- The quote offer reads "Get a Quote with CROSSUB" and writes CROSSUB in capitals throughout
- CROSSUB is written in capitals on the service suggestion cards, sign-up, Full Service, fee notice, people and invoice screens
- A completed task shows its due date instead of "Overdue" on Tasks
- Dashboard Portfolio Watchlist no longer runs past the screen edge on a phone
- On a phone, Cros's typing box is two lines with 16px text (iOS no longer zooms in when it is tapped) and the keyboard hint is hidden; Cros's "Needs you now" list is full width on Today

### Changed
- One inbox for an agent whose agencies are all Self-Manage: the header message icon, the phone Message button and its "All conversations", "Property conversations" and "New message" open Conversations and show its unread count (threads with an unread reply); Messages links forward there, and a Cros team chat link opens Cros (contract 0.70.0)
- For that agent, "Communicate with Account Manager" becomes "Talk to the CROSSUB team" and opens Cros asking for a person; Conversations in the menu shows the unread count
- The assistant is written Cros everywhere (panel, chat, notifications, recommendations, guides); all-caps labels that held its name are now in normal case
- Work the CROSSUB team runs reads "CROSSUB handling" / "CROSSUB Is Handling", automatic entries in activity logs are by "CROSSUB", the task filter is "CROSSUB team", and the dashboard says "already arranged by the CROSSUB team"
- The dashboard's "CROS Activity" card is now "Job Activity"
- One count of what needs the agent everywhere: the CROS button, CROS's Today tab, the dashboard's "Needs Your Attention" and the Tasks badge all show the CROS list's total, read live and again when the app comes back to the front
- The dashboard's "Needs Your Attention" is split into Rent, Repairs, Leases and Other, which add up to its total; tapping one opens CROS on the list
- The CROS panel has two tabs, Today and Chat; past chats sit behind a clock icon, and Insights and "Intelligent highlights" are gone (they repeated the list)
- "What can I help with?" is a short list of topics without counts; its questions no longer carry numbers that could disagree with the list
- CROS's list is headed "Needs you now"; New chat opens the chat

## 2026-10-31

### Added
- Notifications CROS raised itself (morning briefing, follow ups) show the CROS face, "From CROS" and an Ask CROS button that opens CROS already asking about that card (contract 0.68.0)
- The word CROS in a notification is highlighted; tapping it opens CROS

### Fixed
- CROS opens at the top of Discover, Insights and History; it no longer jumps past the greeting and briefing as the briefing refreshes
- The microphone button shows in green (red while listening); the v2 look had removed its background, so it looked switched off
- A notification's heading is its own title, with the address underneath; times such as 12:08 are no longer cut in half
- A notification whose message opens with the address and a time ("… at 09:00") shows its message, not "00"
- Tapping the morning briefing opens CROS in place from any page, from the list, the bell or the pop up alert
- A second Ask CROS (from a notification or a highlight) sends its question; only the first one did until the page reloaded

### Changed
- CROS's first suggestion is "What needs me today?", and CROS goes through the same rows the briefing card shows, in order, instead of guessing from a count
- The briefing card says its summary once (in CROS's greeting), and its task rows no longer show reference numbers; CROS still gets the reference when asked about a row
- The hands free button in the CROS header reads "Talk" ("Stop" while on) instead of a bare headphones icon
- The bell says "Nothing new" when nothing is unread, instead of "You're all caught up"

### Removed
- The "LIVE · CROSSUB_WEB" tag on the Notifications page and its cards

## 2026-10-30

### Added
- CROS reads aloud its answer to a question you asked by voice: a short answer in full, a long one as its opening then "the rest is on your screen"; a speaker button in the CROS header mutes it on this device (contract 0.67.0)
- Hands free in CROS: tap the headphones in the CROS header and CROS answers aloud, then listens again by itself; say "stop" or "that's all", tap again, or go quiet to finish
- CROS reads a Confirm card back before anything is made; after it, say "yes" to confirm or "no" to cancel. Cards that move money or are a legal step still need a tap on Confirm
- A property's arrears activity lists payments the tenant promised, recorded by CROS, with the amount and day.
- Self-Manage inspection page offers "Use a CROSSUB inspector?" on an unbooked routine, ingoing or outgoing job the agency runs: pay by card at Inspection Only rates and CROSSUB sets the time and sends an inspector; later routine visits stay with the agency (contract 0.65.0)
- Settings has a CROS section: email tone (friendly, formal, brief), your own sign off, quiet hours with no phone alerts from CROS (Sydney time), and a link to your agency's preferred contractors in People; the same preferences CROS changes when asked in chat (contract 0.64.0).

### Fixed
- A link straight to a property's Financials (such as a CROS arrears button) opens Financials instead of bouncing to Overview while the agency list loads
- Dashboard lease expiry items show the current weekly rent again (they read a field the property never has)
- Booking an open inspection from a letting finds its viewing session (the wizard looked for it in the wrong place, so the open was never picked up)
- Type check clean again: removed two registration banners and an open inspection check that could never show, and fixed route and event types
- While the CROSSUB team holds a CROS chat out of hours, "The team is back" gives their Sydney time (it showed the phone's own clock, so 9am Sydney read as 6am in Malaysia)

### Changed
- Cros recommendation card: Book inspection and Arrange via Crossub open the job at its "Use a CROSSUB inspector?" step (Arrange via Crossub opens the soonest waiting job)

## 2026-10-29

### Added
- Self-Manage maintenance: a "Let CROSSUB arrange this?" card asks CROSSUB's partner Brightness AU to quote; their quote is marked CROSSUB and approved by paying CROSSUB by card (quote plus CROSSUB fee, none for now); contract 0.63.0, and CROSSUB pays the tradie.
- Self-Manage: booking an ingoing, outgoing or in-person routine inspection asks who conducts it; Your inspector stays free, CROSSUB inspector is paid by card when you book, at Inspection Only rates.
- Conversations replies and new conversations can go as an app message to the tenant, as well as by email; each message shows whether it went by email or app. Owners are written to by email only.
- Alerts on this phone, under Settings > Notifications: the morning briefing and CROSSUB team replies in Cros arrive as phone notifications, even with the app closed; on iPhone once the app is added to the Home Screen.
- Tapping a CROSSUB team reply alert opens Cros.
- The morning briefing shows applications to approve, ends of lease waiting on you, and repairs to move on, from the server.

### Fixed
- New conversation's app message hint says the tenant must have signed in to the CROSSUB app
- Invoice page payment note covers every CROSSUB service a Self-Manage agency chooses, not only inspections
- Rent Review is greyed out on a vacant property with the reason, instead of failing after the form is filled.
- A maintenance job's Scheduled date and Time window show the booked visit, including one recorded as arranged directly.
- A job closed without photos or an invoice reads "Job closed", and steps that did not happen show "Not recorded" instead of a faint tick.
- A booked inspection whose visit is still ahead shows Upcoming, not In Progress.
- Cros: the chat with a CROSSUB person sits under the handoff reply, not at the bottom below later answers.
- Cros: a chat handed back says who pressed Done, or "The CROSSUB team" when the system closed it.

### Changed
- Self-Manage: a CROSSUB open inspection is paid by card when you book it.
- Self-Manage: the Invoice page lists the CROSSUB inspections you booked, with payments and refunds.
- Self-Manage plan and pricing text says you pay only for the CROSSUB inspections you choose.
- Agent API contract 0.58.0.
- Agent API contract 0.57.0.

## 2026-10-28

### Added
- Cros can hand a chat to a CROSSUB person: after a Confirm card, the team's replies show in the same chat with the person's name, how long you have waited, and when the team is back outside working hours; while they hold the chat your messages go to them, and Cros takes over again once they hand it back (contract 0.56.0).
- Cros opens with the server's morning briefing: urgent repairs, arrears, quotes waiting, rent reviews, inspections, unanswered messages and leases ending, most urgent first, each with Ask Cros and Open, plus what changed since the last briefing (contract 0.55.0).
- The briefing says which sources could not be checked instead of reporting nothing waiting.
- Cros's briefing also lists the Tasks page's "Needs My Action" tasks the server does not cover (leasing approvals, vacate notices, a job's next step), each with Ask Cros and Open, and counts them in the greeting.

### Changed
- Agent API contract 0.56.0.
- The Tasks page and Cros read one shared task list hook.
- Opening Cros marks the day's briefing seen; the phone-built briefing is kept as the fallback when the server briefing cannot load.

## 2026-10-27

### Added
- Self-Manage property Overview shows the admin Property, Tenancy and Owner cards and an Agency card, with edit property, building contacts, edit tenancy (dates can be cleared), owner details, payment reference, tenant details, tenant portal invite, bond lodgement, management rate and agreement, repair limit and assigned agent.
- Self-Manage properties have a Tenancies section: current, upcoming and past tenancies with tenant search, Add tenancy, Archive tenancy, Remove tenancy, Set as current tenancy, Use lease dates instead, Restore tenant and Archive incoming tenancy.
- On a record screen Cros is sent the record's kind and id, so its tools can act on the job on screen.
- Accounting: "Opening balance (not allocated to a folio)" under the Overview ledger total and in the reconciliation result when the opening balance is not on a ledger (contract 0.53.0).

### Changed
- Agent API contract 0.54.0.
- Self-Manage "Trust" is now "Accounting" in the menu, page title, More page, Cros page name, plan descriptions and every "in Trust" hint; the trust bank account keeps its name.
- The opening balance hint says it is the starting balance and that money is recorded against folios from then on.
- The older Accounting menu item (rent and invoice arrears) reads "Arrears" for agents who also see the Self-Manage Accounting module.

### Removed
- Accounting: the Opening balances (take-on) panel in Settings and the "Opening balances are not posted yet" banner on the Overview.

## 2026-10-26

### Added
- Cros Open buttons for leasing, End Leasing cases, conversations, notifications, arrears and properties, as well as jobs, rent reviews and inspections.
- A property's Activities lists the changes Cros made there, with what changed and who confirmed it.
- A Conversations link can open one thread (`/conversations?thread=`).
- Cros knows which screen the agent is on (module, record screen and property) with every message.
- Cros is told when the agent moved to a different property mid-conversation.
- On a maintenance job, inspection, leasing, tenant selection, rent review, vacate, tribunal or message screen, Cros knows the record and its property without being told the address.
- jarvis.md tracker for the Cros v2 plan.
- Before Cros changes anything it shows a Confirm card with the exact details; Confirm makes that change, Cancel leaves everything as it was.
- Agents can lodge a termination request for an NSW property from the property workflow, New Task or the property menu. It records the request and notifies the account manager; it does not open a vacating case (Wayne, PR #1).
- Cros chats can be deleted from History.
- Long Cros chats keep their start: older turns are summarised for Cros instead of dropped after 20 messages.
- Self-Manage: the full maintenance job page shows the job actions (edit details and issues, invite tradies, approve quotes and issue the work order), not only the Maintenance list side pane.
- Self-Manage People: Add supplier saves the agency's own tradie or supplier, ready to invite to quote.
- Self-Manage maintenance: Who pays shows the decided party and Cros's recommendation, and the agent confirms or changes it at any open stage; each fault has its own Who pays.
- Self-Manage maintenance: Job details edits the tenant contact.
- Self-Manage maintenance: Send to owner emails one quote to the owner for approval; Owner approved approves it and issues the work order, Owner declined declines it with the owner's words.
- Self-Manage maintenance: Work order step shows the issued work order.
- Self-Manage leasing: several open inspections per letting until the property is leased, each with Start, Finish, Cancel, its own links and its own report.
- Self-Manage leasing: + Create tenancy under Results records the tenants and the lease, syncs them to the property and closes the letting; each tenant can then be invited to the tenant app, and the Trust rent is set when Trust is used.
- Self-Manage Leasing page: Lettings and Tenancy reviews; Run this review covers choosing rent review or lease renewal, market research, notice and lease extension uploads, negotiation, postpone and close, with nothing sent to CROSSUB.
- Self-Manage inspection: Send to owner emails the owner a copy of the report, separately from sign-off.
- Self-Manage vacating: Complete vacating closes the case after Compare.
- Self-Manage Trust: New transaction on Transactions posts a folio receipt, a withdrawal (bank transfer, BPAY or cheque) or a journal; Bank files lists bank payments.
- Self-Manage Trust: Bills & Invoices covers tenant invoices (raise, view, cancel, attachment) with summary tiles; a tenant receipt can pay an open invoice and previews fees.
- Self-Manage Trust: tenant folios show invoices, payment history and Transfer deposit; owner and other folios show this month's money in and out.
- Self-Manage Trust: Settings adds a further trust bank account and shows the audit log; a folio can check its balance against its entries.
- Self-Manage Trust: the agency sets up its own trust account (workspace, account codes, first bank account with ABA details) instead of asking CROSSUB.
- Self-Manage Trust: opening balances, open ledgers, payout details and schedule, recurring fees, held-back amounts, bond and paid-to reset, bill edit and cancel, past disbursement runs, revoke a locked month and recorded bank balances.

### Fixed
- Cros on a job screen is told the job's reference (MR-00196), so it answers about that job instead of asking which one.
- Cros History times are shown in Sydney time, like the rest of the app.
- A Cros Open button of a kind the app does not know is skipped instead of crashing the app.
- Self-Manage Trust: a receipt, withdrawal, journal or deposit transfer retried after a server or network error reuses its key, so it cannot post twice.
- A termination notice in the bell opens the property it is about, and shows the reason title only (Wayne, PR #1).
- Self-Manage vacating: the agent confirming the comparison completes the Compare step, even with no linked ingoing or outgoing report and no damage items.
- Self-Manage leasing: an open inspection no longer books itself, runs itself or jumps the letting to the end; it stays in Scheduling until the agent runs it.
- Self-Manage inspection: a submitted report counts as complete, so the task no longer stays open waiting for sign-off.
- Self-Manage vacating: Complete vacating waits while a confirmed bond settlement is with the tenant, so the bond refund is not skipped.

### Changed
- Cros History is saved to the officer's account after every reply and reopens on any device, instead of only in the browser tab.
- Self-Manage leasing: one step rail with Application, Results and Onboarding after the open report, instead of a separate Letting phases box.
- Self-Manage maintenance: automation only recommends; take control and resume are replaced by a note that nothing is decided or sent automatically.
- Self-Manage vacating: steps are Vacate, Outgoing inspection, Compare and Complete; bond settlement is an optional card.
- Self-Manage leasing: steps are Order Created, Scheduling, Scheduled, Report Available, Results and Tenancy.
- Self-Manage Trust: built-in account codes take only a GST change.

### Removed
- Creating a Vacating task no longer creates a new leasing order or offers End management; the form shows only the vacating details (all plans).
- Self-Manage leasing Results: the reference check notice.
- Self-Manage leasing: applications (Application step, Applicants tab, apply links and QR codes); + Create tenancy replaces them.
- Self-Manage vacating: Quote, Confirm and Bond steps and the Bond processing card.

## 2026-10-22

### Fixed
- Self-Manage inspection report: View report and Download PDF open as links, so a report of hundreds of photos comes straight from storage instead of failing.

## 2026-10-21

### Added
- Self-Manage Conversations reply: several To addresses, Cc and Bcc, each added as a chip.
- Self-Manage Conversations reply: attach up to 10 files to the email.
- Self-Manage Conversations reply: bold, italic, underline, bulleted and numbered lists, links, and clearing pasted font and size.
- Self-Manage Conversations reply: the signature line, Save draft (kept in this browser, restored when the thread is opened again), and Send and resolve.
- Self-Manage maintenance job: Ask the tenant picks which suggested questions to email and adds the agent's own questions.
- Self-Manage maintenance job: a fault's urgency can be set when adding or editing it, and shows on the fault.
- Self-Manage trust: Set rent and Edit rent on the Rent tab set a tenant's rent, how often it is due, the paid-to date, a part payment and a rent change.
- Self-Manage trust: Add supplier on the Ledgers tab and in New bill opens a supplier ledger.
- Self-Manage maintenance job: Take control stops the system's chasers and automatic steps on the job, and Resume automation hands it back.
- Self-Manage maintenance job: Edit job corrects the issue type, description and urgency.
- Self-Manage maintenance job: edit a reported fault, add one the AI missed, and have the AI read the report again.
- Self-Manage maintenance job: Asked to quote lists the invited tradies, with Copy quote link and Withdraw.
- Self-Manage maintenance job: Withdraw dispute on a disputed tradie invoice.
- Self-Manage maintenance job: the Email tab can email the owner when an owner email is on file.

## 2026-10-20

### Added
- Property profile: edit the address, suburb, state, postcode, property type, bedrooms, bathrooms, parking and furnished after the property is added; bedrooms, bathrooms and parking now show on the profile.
- Property profile: Rent settings for the rent cycle, rent payment reference and the property's repair limit.
- Tenancy card: Archive tenant, Restore tenancy on a past tenancy, and Set as current when more than one live agreement could be current.
- Edit tenancy: Send app login to a tenant, and Remove a co-tenant.
- Arrears: Send reminder emails the tenant about open arrears.
- Agency details: Assigned agent shows and can be changed to one of the agency's own agents.
- Self-Manage maintenance job: Needs your decision lists the job's open escalations, with Carry on, Not an issue, or I decided myself (reason and note).
- Self-Manage maintenance job: the Email tab sends a real email to the tenant, tradie or strata, and the sent email shows in the trail.

### Fixed
- Editing a tenant or landlord contact in the tenancy dialog saves instead of failing (contract 0.41.0).
- Close job on a job with an unpaid tradie invoice offers Close anyway instead of failing.
- The job message box no longer shows a message as sent when nothing was sent; on other plans the trail is read-only.

### Changed
- Close job reads the server's conflict code instead of matching the message text.

## 2026-10-19

### Added
- `@crossub-thongz/api-contract` bumped to ^0.40.0.
- Self-Manage People page: search the agency's tenants, owners, suppliers, applicants and staff by name, email, phone or CP reference, filter by role, and load more.
- Self-Manage person profile: CP reference, roles, contact details, tenancies with folio, tenant contacts, owned properties, supplier jobs and folios, and applications.
- Self-Manage lease agreement: Edit terms has a Bond field.
- Self-Manage settlement: Edit deductions has a Quoted repairs row, so the agency can lower the repair quotation amount after the tenant declines.
- Self-Manage end of lease: Send quotation to tenant without waiting for a CROSSUB bond deduction proposal or landlord quotation; the Quote step shows only the tenant quotation.
- Agent client calls for the Self-Manage reference check, skip screening, and deposit and bond routes.
- Self-Manage applicant orders: Screening panel with the Cros score, referees with phone numbers, notes, recommendation and Cros summary.
- Self-Manage application step: Skip screening when the agent already has a tenant.
- Self-Manage onboarding: Mark deposit received and Mark bond received, and approve or reject deposit and bond proofs with a reason.
- Leasing page: the selected letting's workspace in a wider split pane beside the cycles table.
- Self-Manage lease agreement panel lists the special conditions already added.
- Trust page Transactions tab: filter by money in, money out or journals, open a transaction's entries and reverse it with a reason.
- Trust page Bank files tab: payments waiting for a bank file, create an ABA or BPAY file, and download each file and its payment report.
- Trust page Bank statement tab: import a QIF statement, accept suggested matches, match a line to a posted transaction, and unmatch a reconciled line.
- Trust page Reports tab: receipts, withdrawals, ledger balances and unpresented payments, each with a CSV download.
- Trust page Settings tab and Accounting settings for Self-Manage principals and accountants: read-only trust bank accounts and account codes.
- Owner ledger Fees panel: charge a one-off fee, post pending fees and waive a pending fee.
- Ledger detail downloads the ledger as CSV or PDF.
- Self-Manage report comparison: add, edit, remove and move tenant and landlord responsibility items, and key in quotes and contractors, saved through the agent facade.
- Self-Manage bond settlement: choose deduct from bond or tenant pays separately, with the refund and amount owed following the method.

### Fixed
- Self-Manage end of lease: Send quotation to landlord works with a keyed-in quote and contractor per item, without a CROSSUB maintenance job.
- Trust Disburse: a Suppliers tab pays out paid bills held for tradies, so they reach the bank file.
- Self-Manage end of lease: Send quotation to tenant unlocks once each tenant item has a quote and a contractor, without a CROSSUB maintenance job per item.
- Self-Manage end of lease: Email to Tenant reopens after the tenant disagrees with the responsibility list, so the revised list can be sent.
- Agency inspection jobs: progress and report steps speak to the agency instead of CROSSUB, and the separate agent acknowledgement step is hidden after the agency's sign-off
- Self-Manage applicant orders: Request info and Propose terms no longer show once the applicant is approved; the agreed terms stay.
- Self-Manage bond settlement shows the refund from the bond minus the existing deductions before the first edit.
- Conversations job context shows the property's tenant instead of "—".
- Conversations assignee picker shows the assignee's name, or Someone outside your team, instead of a raw id.
- Conversations thread list refreshes after Resolve, Reopen or an assignee change.
- Starting a letting closes the Create dialog instead of leaving an empty one open.
- Leasing workflow timestamps show in Sydney time whatever the browser's time zone.

### Changed
- Self-Manage bond settlement: editable again when the tenant declines the confirmed settlement, with a note to revise and confirm again.
- Self-Manage onboarding: only the agency principal or accountant sees Mark received and Approve for the deposit and bond; field agents can still reject a proof.
- Self-Manage task detail badges and status cards read In progress, CROS assisting instead of CROS handling, with agent-voiced recommendations and strata notes.
- Self-Manage end-of-lease report comparison and repair-quote step speak to the agent instead of waiting on CROSSUB.
- Self-Manage workflow demo tours and training copy speak to the agent, with CROS assisting instead of an Account Manager.
- Self-Manage property overview and preview show Jobs In Progress instead of CROS Is Handling.
- Self-Manage mobile property hub card reads Ask CROS, your assistant.

## 2026-10-18

### Added
- `@crossub-thongz/api-contract` bumped to ^0.36.0.
- Maintenance pane shows the visit times sent and that the job is waiting on the tenant, or the tenant's reason when they turned the times down, with Send new times.
- `@crossub-thongz/api-contract` bumped to ^0.30.0.
- Self-Manage Inspections pane: agency inspector, report review with sign-off or send back, and tenant and owner copy status.
- Self-Manage Inspections page: Book inspection button.
- Self-Manage create-inspection form books ingoing, outgoing and in-person routine with an agency inspector and a set time, with no payment step.
- Team page: Inspector badge, and Make inspector / Remove inspector for principals of a Self-Manage agency.
- Ingoing and outgoing detail pages show Waiting for your sign-off and the sign-off panel on agency-conducted jobs.
- `@crossub-thongz/api-contract` bumped to ^0.31.0.
- `@crossub-thongz/api-contract` bumped to ^0.32.0.
- `@crossub-thongz/api-contract` bumped to ^0.34.0.
- Agent client calls for the Self-Manage leasing routes and the tenant-selection decision route.
- Self-Manage applicant orders: Request info, Propose terms, and Accept, Decline or Counter on the round on the table.
- Self-Manage lease agreement panel: edit term, start date and weekly rent, add a condition, confirm, send to tenant, regenerate and resend, upload own agreement and upload signed copy.
- Self-Manage bond: paste the bond lodgement link and email it to the tenant.
- Self-Manage end-of-lease bond settlement panel: set the bond held and the tenant's deductions, then confirm the settlement; replaces the key-in-when-asked window.
- `@crossub-thongz/api-contract` bumped to ^0.35.0.
- Agent client calls for the Self-Manage agency inbox routes.
- Conversations thread list filters by Open, Resolved or All, Assigned to me, property and search, with unread dot, assignee and Load more.
- Conversations thread pane: email reply from the agency address, Cros draft, template picker, Resolve and Reopen, and assignee picker.
- Conversations job context: File under property, link and unlink a job on the property.
- Conversations New conversation dialog emails a tenant, owner or contractor on a Self-Manage property.
- Accountant team tier: label on the Team page, and an Agent or Accountant role picker on a Self-Manage agency's invite form.
- Agent client calls for the Self-Manage trust accounting routes.
- Trust page: agency and trust account pickers with Overview, Ledgers, Rent, Bills, Disburse and Reconciliation tabs.
- Trust Ledgers: search and kind filter, ledger entries, and owner statements with PDF download and Email owner.
- Trust Rent: rent list with arrears figures and a Receipt dialog.
- Trust Bills: bills by Due, Future and Paid, New bill dialog and Pay.
- Trust Disburse: select owners and disburse, with each owner statement email status and Resend.
- Trust Reconciliation: month chain, month figures, record bank balance and Lock month.
- Trust page shows Trust isn't set up for this agency yet until CROSSUB creates the trust account.

### Changed
- Agency team calls use the typed contract client.
- Inspections pane labels the inspector Conducted by on agency-conducted jobs.
- Inspections pane drops Record a decision on agency-conducted jobs; sign-off is the decision.
- Self-Manage applicant approve and reject, open report generation and ingoing inspection order go through the agent facade.
- Self-Manage rent review tenant response recorded on the tenant's behalf goes through the agent facade.
- Conversations page reads the Self-Manage agency inbox instead of the app message threads, and opens threads in place on mobile.
- Trust nav and page open to the principal or accountant of a Self-Manage agency.

### Fixed
- Conversations reply has a To field, prefilled with the address the thread last used, so a reply still sends when the property has no contact email on file.
- Self-Manage settlement confirmed note no longer claims the owner was emailed; it points to Owner decisions for the send status.
- Trust New bill offers the trust account's expense categories instead of only categories from earlier bills.
- Maintenance jobs with sent visit times move to Awaiting tenant.
- An approved quote no longer keeps the job in Needs action while the visit is booked.
- Agency-conducted inspections move to Published once the agency signs the report off.
- Self-Manage inspection booking reads the date and time as Sydney time, whatever zone the browser is in.
- Team page and agency profile treat only a principal as able to manage the team, not an accountant.
- Signed-off agency inspections say when no tenant email is on file, or the tenant copy failed, instead of "not emailed yet".
- Tenant selection Approve and Decline record the decision on the server instead of only on the device.

## 2026-10-17

### Added
- Self-Manage Maintenance page detail pane runs the job: urgent decision with spending limit, reported issues with dismiss and tenant answers, email questions, compare and decide submitted quotes, enter a quote for an invited tradie, split, combine, book the visit, accept or dispute the invoice, record the agency's own payment and sign the work off.
- Maintenance pane notes when the owner gets an emailed copy (quote decisions above the repair limit, and the sign-off).
- Agent client calls for the Self-Manage maintenance routes (contract 0.27.0).
- Maintenance pane asks the agency's preferred tradies to quote, with an inline add-a-tradie for an agency that has none.
- Maintenance pane Finish the job checklist: upload completion photos and the invoice for the tradie, record the tenant's sign-off, and sign the work off.
- `@crossub-thongz/api-contract` bumped to ^0.29.0.
- `@crossub-thongz/api-contract` bumped to ^0.26.0 (was ^0.24.0).
- Settings → Plan card compares Self-Manage, Inspection Only and Full Service; a principal switches plan with a confirmation dialog, agents and Legacy agencies see it read-only.
- Self-Manage copy variants for page tours, module tutorials, Tasks buckets, CROS's role line and the property approval banner (`constants/agent-copy-variant.ts`).
- Self-Manage section on the Platform pricing page.
- Self-Manage desktop module pages for Maintenance, Inspections and Leasing: lane chips, search, sortable table and a detail pane with owner decisions.
- Self-Manage Conversations page (`/conversations`) with threads, conversation and job context panes.
- Self-Manage Trust page shell (`/trust`) for principals.
- Sidebar and More entries for Maintenance, Inspections, Leasing, Conversations and Trust, shown only to Self-Manage agents (Trust to principals).
- `DecisionWithOwnerEmail` component with an owner email preview, and `OwnerDecisionTimeline` with email status labels.
- `SELF_MANAGED` tier in `lib/portal-service-level.ts` with `isSelfManagedLevel`, `hasSelfManagedAgency` and `isPropertySelfManaged`.
- Agent client calls `updateAgencyServiceLevel`, `fetchOwnerDecisions` and `createOwnerDecision` (contract 0.26.0).

### Changed
- Merged the `redesign` branch into `main`; Tasks bucket labels, page tour targets and agreement sizing follow the redesign.
- Self-Manage module pages and Conversations list only Self-Manage properties; Settings → Plan shows only Self-Manage agencies.
- Registration lists Self-Manage first, preselected and free; Inspection Only and Full Service are optional paid services.
- Self-Manage signup and invite registration skip the CROSSUB Service Agreement and only require the Terms and Conditions.
- On Self-Manage, work that would be CROS handling lands in Need my action and the CROS handling bucket is hidden.
- Invoice page, payment reminder banner and invoice-ready banner never show billing for Self-Manage.
- `/maintenance`, `/inspections` and `/leasing` still redirect to Tasks for every tier except Self-Manage.

### Fixed
- Maintenance pane only offers answer boxes for questions already emailed to the tenant.
- Add Property postcode is always editable; it no longer locks while Google Maps address search is available.
- Add Property swaps the dead map and search box for the manual-entry hint when Google rejects the Maps key.
- Self-Manage plan description says CROS AI, matching the assistant name elsewhere.
- Redesign task list keeps Self-Manage inspection rows in Needs My Action instead of the hidden In Progress bucket.
- Redesign task list labels Self-Manage properties as Self-Manage, not Full Service.
- Type errors in `register-confirm-panel.tsx` and `add-payment-method-gate.tsx`.
- A portfolio refresh requested while another is in flight now runs once more instead of being dropped, so a plan switch shows straight away.
- Message threads in the new `SALES` department map to Others.

### Removed
- Unused `createMaintenanceQuotation` legacy staff-route client call.

## 2026-09-29

### Changed
- ⭐ **The quote decision on a landlord-responsibility job is now three choices: Approve, Reject, Owner to Handle** (Daniel Zhou, 29 Sep 2026: "Change the approval progress to 3 choices"). `MaintenanceQuotationReviewActions` used to offer Owner to Handle | Negotiate | Reject | Approve. Approve opened a two-button "Proceed with / without sending email to landlord" dialog, and approval then led to a separate "Send quotation to landlord" step. Negotiate is gone from this panel (the counter-offer history still shows on a quote that has one). Approve is now a single confirm that states the amount and the next step: the contractor is asked to arrange a visit time with the tenant. The follow-up send step is gone; an approved quote reads "Quote approved" with the decision time. The email choice did nothing: `approveMaintenanceQuotation` posts to `…/quotes/{quotationId}/approve` with no body, so both buttons made the same call. It could never have done what it said either, because CROSSUB never emails a landlord. The backend now skips the approval-request email on an agent's approval (crossub_web, same day), so there is nothing left to choose. `onSendToLandlord` and `onCounterOffer` are dropped from the component; `maintenance-get-quote-panel.tsx` no longer passes them. The `…Case` helpers and API clients behind them stay, and so do the other approve surfaces (`ApprovalPanel`, `MaintenanceInlineActions`, which use the request-level approve). Dates on this panel now render in Australia/Sydney. Approve, Reject and Negotiate had all been failing with "Validation failed (uuid is expected)". That was a backend bug (a `ParseUUIDPipe` on a `Q-<timestamp>` id), fixed in crossub_web; no client change was needed for it. `tsc --noEmit` on `apps/portal`: 17 errors, none in the two touched files.

## 2026-09-18

### Changed
- **`@crossub-thongz/api-contract` bumped to ^0.24.0 (was ^0.23.0).** Picks up rent review v2's negotiation loop: the agent's `landlord-offer`, `accept-offer`, `keep-landlord-offer`, `withdraw`, `review-later` and `follow-ups/{followUpId}/complete`, plus the tenant's `questions`. Registry install, so it needed 0.24.0 published first. No app code changed; `tsc` reports the same 16 errors as before, line for line, and zero `not assignable to type 'never'`. The app still types these routes by hand where it calls them, so the bump makes the switch possible rather than doing it.

## 2026-09-15

### Added
- ⭐ **The agent can answer the re-let confirmation gate: Proceed, Do not re-let, or Decide later.** The backend now opens every leasing cycle at `mainStatus = awaiting_confirmation` unless it was confirmed at create. Until the agent answers **Proceed**, nothing is advertised and every open-inspection request on that cycle is refused with a 409 (`LEASING_RELET_NOT_CONFIRMED`). Before this change the app had no way to give that answer, so a waiting cycle could only sit there. A new `LeasingReletDecisionCard` sits at the top of both leasing detail surfaces: above the tabs on the V2 task page (so it shows on every tab), and above `LeasingLifecycleTabs` in the V1 workflow timeline. It renders **only** while the cycle is awaiting confirmation. It explains that nothing is advertised and open inspections cannot be requested yet. When the timeline carries rows from the server's reminder actor `system:leasing-relet-confirm`, it also shows "Reminder sent N of 3". It offers three actions. **Proceed** opens a dialog that asks "Who runs the open inspections?" (CROSSUB or Agency). Choosing Agency adds a required **Default inspector** select, filled from the agency team (`fetchAgencyTeam`, using the view's `agencyId` and falling back to the property's). Confirm stays disabled until the choice is valid, because the server returns 400 for Proceed without `openProvider`, or for Agency without an active team member. **Do not re-let** opens a dialog with a required reason (capped at 500, like the DTO) and cancels the cycle. **Decide later** posts straight away, keeping the cycle waiting and restarting the server's reminder ladder. All three post to `POST /agent/properties/:propertyId/workflows/leasing-cycle/:cycleId/relet-decision`, typed from the contract's `AgentSetReletDecisionDto` rather than by hand. On success the card drops the in-flight read, refetches the view into the workflow store, refreshes the portfolio and shows a toast. On failure the server's own message appears inline in the dialog and as a toast, and the dialog stays open. The card does not add a fetch or poll of its own: it reads the store that `useLeasingCycleLiveSync` already keeps fresh, and `patchDetailFromCycleView` now carries `mainStatus` and `agencyId` onto the detail. The staff cycle-view types gain the new server fields (`mainStatus`, `reletDecision`, `reletDeferredAt`, `pausedAt`, `pauseReason`, `agencyId`, `relet`, `lettingTerms`, and the ingoing `dueDate`/`dueTier`). They are optional because older payloads lack them. Decision values, the open-provider options, the awaiting status, the reminder actor and all copy live in `constants/leasing-relet-decision.ts`. The predicates and payload builder live in `utils/leasing-relet-decision.ts`, so no component compares a raw status string.
- **While the re-let is unconfirmed, the open-inspection step does not offer requests the server will refuse.** `LeasingStepOpenInspection` shows a hint pointing at the card. It hides the weekly-batch request panel and the start-now button, and disables "Create open inspection", because each of these would 409 until Proceed. The same request panel and start-now button inside `inspection-detail-view.tsx` are **not** gated in this pass. They are reached from an inspection job, not from the leasing workflow, and gating them would mean threading the cycle status into a screen that does not load it.
- **Choosing to run the opens yourself now asks for a default inspector.** The New Leasing / Re-Letting form and the End Leasing "relist" path both show a required **Default inspector** select from the agency team when the agent answers "No" to "CROSSUB conducts open inspection?". Submitting without one is blocked with the required message. On the relist path that check runs **before** the termination case is created, so a missing inspector no longer leaves a vacating case behind with no new letting. The server requires this: `reletDecision: 'proceed'` together with `agentConductsOpenInspection: true` is refused without `defaultInspectorId`.
- **Letting rows show the letting's status from the server, so an agent can see which lettings are waiting for them without opening each one.** The portfolio list now sends a `mainStatus` (and the `reletDecision`) on every letting. Until now the Letting table, the property Leasing and Tasks tabs, the property list, the V2 task list and CROS's job list labelled a letting only by its lifecycle step. A cycle waiting on the agent's re-let confirmation reads "Open inspection" there, which is the step it cannot start until the agent answers Proceed. So the one letting that needed the agent looked like one CROSSUB was already working, and the only way to find it was to open every letting. `LeasingCyclesTable` now shows a status pill in the existing Lifecycle stage cell on both the desktop row and the mobile card: Awaiting your confirmation, Preparation, Leasing, Offer pending, Onboarding, Key handover, Completed, Paused or Cancelled. The labels and tones live in `constants/leasing-relet-decision.ts` and use the existing `StatusBadge` variants, not inline colours. An awaiting letting gets the warning-tone pill as the first thing on the card, and the pill replaces the misleading step text; other statuses keep the step text beneath the pill. Sorting the Lifecycle stage column sorts by the text the row shows. The workflow case rows behind every other surface carry the status label, and an awaiting letting's current step reads "Awaiting your confirmation". The task list's existing approval detection therefore puts it under action required rather than no action. Completed history rows still say completed even if a cycle's status disagrees, so a finished letting cannot re-enter the Active tab. `mainStatus` and `reletDecision` are optional all the way from the hand-typed `AgentLeasingCycle` through `mapAgentLeasingCycles` to `LeasingCycle`. An older API, a cached payload or an unknown status value renders exactly what it rendered before, with the lifecycle step and no pill. The contract dependency is not bumped here; that follows the backend publish.

### Fixed
- ⭐⭐ **Agents who picked CROSSUB to run the open inspection were creating letting cycles that 409'd on the very next open-inspection request.** Both create sites in `property-workflow-panel.tsx` (New Leasing and the End Leasing relist) sent only `skipOpenInspection`, plus `agentConductsOpenInspection: true` when the agent conducts. The server treats agent-conducts without a decision as already confirmed, so that path worked. The CROSSUB path sent nothing that confirmed the cycle, so it was created at `awaiting_confirmation`, and the "request open inspection" the agent was steered to next was refused with `LEASING_RELET_NOT_CONFIRMED`. Creating the letting from the agent's own form **is** the decision, so both sites now send `reletDecision: 'proceed'`, and the agency path also sends `agentConductsOpenInspection: true` and the chosen `defaultInspectorId` (`buildCreateLeasingOpenInspectionFields`). `skipOpenInspection` behaves exactly as before. The standalone CROSSUB open in `create-inspection-wizard.tsx` had the same failure in a worse place: it creates a cycle and then calls `requestAgentOpenInspection` **inside the platform-payment callback**. It now creates the cycle with `reletDecision: 'proceed'` too. The wizard's self-open path already sent `agentConductsOpenInspection: true` without a decision, which the server accepts as confirmed with no inspector needed, so it is unchanged. `CreateAgentLeasingCycleInput` is now the contract's `AgentCreateLeasingCycleDto` instead of a hand-written copy, so a create body the server would reject fails the type-check here. `tsc --noEmit` on `apps/portal`: 16 → 16, the same error set; the only differing lines are two pre-existing errors in `create-inspection-wizard.tsx` whose line numbers moved down by the inserted import and field.

## 2026-09-14

### Added
- **Handyman is on the maintenance trade list (Daniel Zhou, 9 Sep 2026).** CROSSUB added a single, global Handyman trade for small general repairs — a loose door handle, a hinge, a curtain rail — that no specialist trade fits and that previously fell to "Others" with free text. The API appended it to its canonical list so every existing trade keeps its id; this list mirrors that, placing Handyman just before Others. It is deliberately not an urgent-eligible type. `tsc --noEmit` on `apps/portal`: 16 → 16, identical error set.

### Changed
- **`@crossub-thongz/api-contract` ^0.19.0 → ^0.21.0.** 0.21.0 is the release carrying the maintenance AI redesign on the agent facade: every quote now carries the AI quote review's `reviewFlags` and `reviewSummary` and a `purpose` that tells a diagnostic call-out apart from a repair quote. The agent's maintenance screens read their own view models, so nothing renders these yet — the bump makes them typed and available. `tsc --noEmit` on `apps/portal`: 16 → 16, the same error set (three errors reprint their union members in a different order).

## 2026-09-08

### Added
- **"Owner to Handle" joins the quote decision as a fourth verb — the agent can hand a repair to the owner to arrange directly, and the job closes marked as such.** Daniel's mock puts four actions on a submitted quote — Approve | Negotiate | Reject | Owner to Handle — but the first three all act on the *quote*, while there was no way to say "the owner is dealing with this themselves" short of quoting it out or reaching for the header's manual Close job. The new button sits beside the other three in `maintenance-quotation-review-actions.tsx` and opens a confirm dialog worded exactly as the mock — title **Owner to Handle Maintenance**, body *"The owner will arrange and manage this maintenance directly. This task will be closed and marked as Handled by Owner."*, buttons **Cancel / Confirm**. Confirm runs the agent facade's existing manual close, `POST /agent/maintenance/:requestId/close` with `reason: HANDLED_BY_OWNER`, through a new `handleMaintenanceByOwnerCase` that reuses `closeMaintenanceCaseWithReason` and then refetches via `onCaseUpdated` — no new endpoint, no new client. The reason is the **contract enum value**, not a hand-typed literal: `CloseAgentMaintenanceDto.reason` gained `HANDLED_BY_OWNER` in the contract, and the app reads it through the shared runtime constant `MAINTENANCE_CLOSE_REASON` (kept as a runtime mirror so the picker can iterate, but type-checked against the DTO at the call site), so a stale contract fails the build here rather than shipping a string the API rejects. `constants/maintenance-close.ts` gains the label **"Handled by owner"** and a `MAINTENANCE_CLOSE_REASON_TONE` map (the sky tone the V2 payment lane uses for an external settlement for this reason, neutral muted for the rest, no inlined hue, both themes); `HANDLED_BY_OWNER` is deliberately left **out of** `MAINTENANCE_CLOSE_REASON_ORDER` so the manual Close job dialog's own reason list is untouched and this reason is only ever set by the dedicated action. The tone map is staged: the app does not yet render a per-reason chip anywhere — a closed job's header badge still reads "Completed" — so nothing surfaces the tone today; it is added so the reason is nameable and tonable the moment a close-reason surface exists, rather than a hue being invented at that point.
- **The maintenance workspace shows the read-only V2 spine the agent facade now returns on a job — the authorised work order, the Account-Manager spending limit and make-safe flag, and the invoice's payment lane.** These are facts the agent reads but never sets (the spending limit, make-safe and payment status are the staff/AM lane's to move), so they render as display, not controls. The job read (`GET /agent/maintenance/:requestId`) is fetched alongside the workflow board inside `fetchMaintenanceCase` — kicked off in parallel and awaited so it never delays the core case, and swallowed on failure so a job still renders without it — and carried through the live-sync hook as `agentDetail` to the workspace. An **Authorisation** card in the case sidebar shows the work order (number · status · authorised amount inc GST from `MAINTENANCE_WORK_ORDER_STATUS_LABEL`), the governing urgent authorisation's spending limit, and a **Make-safe only** pill when only the safety measure was authorised; the card renders nothing until the job actually carries one of these. The existing Invoice line in the in-progress details gains a **payment status pill** (`Payment pending` / `Paid` / `Settled externally` / `Payment blocked` …) whenever an invoice match exists. Labels and tones live in `constants/maintenance-v2.ts`, keyed off the contract enums (`AgentMaintenanceInvoiceMatchDto` / `AgentMaintenanceWorkOrderDto`) so a new server value fails the type-check here rather than falling through to a blank, and no hue is inlined. These slots are wired on the production **v1** workspace; the `v2` detail view (off in production) is deliberately left for a later pass.
- **"Close job" on the maintenance detail view — the agent can now end a job that should not proceed, not only push it forward.** Daniel's V2 §10 gives agents four verbs (Approve / Reject / Price review / Close); the first three already lived on the quote row, but a duplicate, a request raised in error, or one the tenant sorted out themselves had no exit — the only ways off the board were to keep quoting or to archive, and archiving loses the case where a completed one is kept. The button sits beside the header's More menu and posts to `POST /maintenance/requests/:id/close` through the same BFF lane as the other maintenance calls (cookie session, `actorRole` derived server-side), then refetches via `onCaseUpdated`. It is hidden once `workspaceCase.status` is one of `MAINTENANCE_CLOSE_HIDDEN_STATUSES` (completed / closed / deleted), because there is nothing left to close. Reasons mirror the API's fixed set (`constants/maintenance-close.ts` ← `apps/api/src/constants/maintenance-close.constants.ts`): a cancelled job and a finished one both rest at `closed`, so the reason is what keeps them tellable apart in reporting, `OTHER` must carry a note, and the note is capped at 500 like the DTO. The commitment warning is the server's judgement, never re-derived here — a 409 whose message reads "…commitments that need acknowledging first…" (an assigned contractor, an approved quote, a booked visit) is surfaced in a callout and the button becomes **Close anyway**, which re-sends with `acknowledgeCommitments: true`; a second copy of that rule in the browser would be a second copy to drift.

### Changed
- **The quote decision verbs read Approve / Negotiate / Reject / Owner to Handle, and `@crossub-thongz/api-contract` ^0.18.0 → ^0.19.0.** Daniel renamed two of the three existing verbs on his mock: **"Decline" → "Reject"** and **"Price review" → "Negotiate"**. These are label-and-copy changes only — the routes and flows are untouched. Reject still records the decision through `…/quotes/:quotationId/reject { reason }` (the internal `decision: 'declined'` and the `declined` quote status stay, since those are the contract enum, not display strings), and Negotiate still opens the counter-offer panel and calls `…/quotes/:quotationId/price-review`. Every user-facing string that carried the old words moved with them: in `maintenance-quotation-review-actions.tsx` the reason field heading ("Rejection reason"), its required/optional placeholders, the two toasts ("Enter a rejection reason", "Quote rejected — send feedback…"), and the counter-offer panel heading ("Negotiate (counter offer)"); in `maintenance-get-quote-panel.tsx` the collapsible status line ("Rejected — send feedback"), the status badge ("Rejected"), and the panel's helper sentence ("approve, negotiate, reject, or send…"); and in `maintenance-completed-case-archive.tsx` the archived quote status label ("Rejected") and the "including rejected submissions" caption. The contract bump carries the new `HANDLED_BY_OWNER` close reason that the "Owner to Handle" action needs (see Added); `apps/portal/package.json` and the lockfile importer specifier move to `^0.19.0`, the resolved lock version reconciling to the published 0.19.0 after the registry publish. **Deliberately not touched:** the legacy `ApprovalPanel` (`components/agent/approval-panel.tsx`) with its own Approve / Decline / Requote — a fallback surface shown only when the landlord quote-review panel is not, superseded by this one in the live path — is left as-is rather than renamed in this pass; and the manual **Close job** dialog keeps its existing reason set unchanged.
- **`@crossub-thongz/api-contract` ^0.17.0 → ^0.18.0, and the agent's four maintenance verbs plus the job read moved off the borrowed staff lane onto the proper `/api/v1/agent/maintenance/*` facade.** Approve / Decline / Price review / Close were all posting to the staff `/maintenance/*` endpoints with `actorRole: 'agent'` — the agent borrowing the console's own lane, which the whole point of the facade was to stop. They now go to the agent's own routes, each keyed by `{requestId}` **and** `{quotationId}` rather than the quotation alone: approve → `POST …/quotes/:quotationId/approve`, decline → `…/quotes/:quotationId/reject { reason }`, price review → `…/quotes/:quotationId/price-review { counterPrice, message? }`, close → `…/:requestId/close { reason, acknowledgeCommitments? }`, and the per-job read that hydrates the case → `GET /agent/maintenance/:requestId` (`AgentMaintenanceDetailDto`). The request id was already in hand at both call sites — the provider's `approveMaintenanceQuote(requestId,…)` and the get-quote panel's `submitted.maintenanceRequestId` — so nothing new had to be resolved to thread it. Every shape is taken from the contract (`components['schemas'][…]` / the generated `paths`), never hand-typed; that is why the app is bumped to 0.18.0, the version the orchestrator publishes with these routes. The facade re-hydrates the job server-side (`prepareStateSnapshot` + a Postgres re-read), so the in-memory `quotationSnapshot` the old review-decision call carried "when the board was reset" is no longer needed and is gone, and the approve dialog's *skip landlord email* option — which CROSSUB never sends anyway — is kept only for its toast copy, not forwarded. openapi-fetch resolves rather than throws, so the five calls re-raise a `throw new ApiError(response.status, error)`; this is load-bearing for the close dialog, whose 409 flow reads the server's `"…commitments that need acknowledging first…"` message off the thrown error and re-sends with `acknowledgeCommitments: true`. **What deliberately stays on the staff `/maintenance/*` lane, because the facade does not expose it:** the whole-board state list and KPIs; contractor recommendations / invite-for-RFQ / assign; responsibility, request-more-evidence, the completion gates and their toggles; attachment upload/delete; schedule responses; the SLA tick; and send-to-landlord / send-contractor-feedback — so a decline still fires the contractor-feedback email through its own endpoint exactly as before. The `resolveLiveSubmittedQuote` reader that finds the submitted quote id also stays there, since resolving it needs the full staff bundle the facade card does not carry.
- **The quote row now reads Approve / Decline / Price review, and the version chain is labelled V1 / V2… by thread order.** The negotiation trigger was called "Requote", which named the mechanic (a counter offer) rather than the decision the agent is making; renamed to **Price review** to line the four verbs up with the backend's decision vocabulary (behaviour is unchanged — it still opens the counter-offer panel and calls `sendMaintenanceQuotationCounterOffer`). The contractor's re-submitted history was headed "Previous quotation" / "Previous quote N", which reads as "old" rather than as a position in a sequence; the previous-quotation panel and the Requoted badge dropdown now stamp each entry with its version (`V{n}`, oldest = V1) and mark the live quote as the current, latest version, so an agent negotiating across three rounds can see which figure is which.

## 2026-09-04

### Changed
- **"Call your Account Manager" reads a six-digit CROSSUB call code the way it read a one-digit menu key, and the caption says what the new line can do.** Daniel Zhou asked (4 Sep) for the agent to be told when their Account Manager is on another call and to hold or get a call back; Calilio has no queue, so the API is moving that line to Twilio behind `TELEPHONY_ENABLED`. Nothing about the dial changes here — `buildDialString` already sends `number,,digits`, and the API simply returns the Twilio number plus a code that identifies this agent and the manager they mean, so the phone system routes by who is calling instead of a hand-kept key table. The only app change is the promise under the button: a code of `ACCOUNT_MANAGER_QUEUE_CODE_MIN_DIGITS` or more digits (`isAccountManagerQueueCode`) now reads *"Connects you to X. If they are on another call you can hold, or ask for a call back."*, while a single Calilio key keeps *"Connects you straight to X."* and no key keeps the menu wording, because with the flag off the API still sends exactly what it sent yesterday. Length is the discriminator on purpose: a menu key is never longer than one digit, and adding a DTO field for this would have forced a contract publish for a caption. The two comma pauses stay — Twilio answers within a second and listens for eight, so the digits land either way.

## 2026-08-28

### Added
- **Agent UI v2 behind `CROSSUB_AGENT_UI`.** The live look stays **v1** unless the process environment names `v2` (`2` / `new` / `redesign` also count). The flag is read per request in the root layout — the same live-env path as the staging banner, not a `NEXT_PUBLIC_*` bake — and stamped on `<html data-ui>`. v2 switches the whole app's tokens (cooler canvas, Deep Mint, tighter radius, no decorative shadows or hero gradients) and the chrome that every screen sits in: sidebar active row is a hairline mint bar instead of a mint wash, mobile tabs sit in a floating dock, login is flatter. Staging's `render.yaml` turns it on; production stays silent if the variable is missing. The **dashboard** is the first screen rebuilt to the new home: greeting, portfolio overview/health, financial summary (Level 2), needs-your-attention, CROS-is-handling, recent activity, and a mobile Ask CROS bar — all from live portfolio data, not the old chart hub.

## 2026-08-27

### Fixed
- ⭐ **CRS-0150: the rent review form seeded its "current rent" from the lease, not from the property record.** `resolveWeeklyRent` read `LeasingRecord.rentWeekly` first and reached `Property.rentWeekly` only fifth — and the lease figure is the rent **as at signing**, deliberately never rewritten. On any property whose rent has moved since the tenancy was let, the form opened on the superseded number. That matters more here than anywhere else it has been fixed: `RentReview.currentRent` is stored verbatim from this form and nothing downstream ever re-reads the record, so it becomes the base of the increase, the *"current rent"* line on the statutory notice the tenant receives, and the denominator of every percentage in the landlord pack. The resolver is now split in two — `resolveCurrentWeeklyRent` (registry first) for the rent review, `resolveSigningWeeklyRent` (lease first, unchanged) for the bond estimate, because a bond is four weeks of the rent that was *agreed*, not of the rent in force today. The staff web app was moved onto this ordering the same day; this is the same change in the app agents actually raise reviews from.
- ⭐⭐ **A wheel over a focused `type="number"` field was silently stepping its value.** No keystroke, no visual event, nothing in the DOM to say it happened — scroll a dialog to reach its submit button with the cursor still over a money field and the amount already read and accepted is now different. On production, two rent reviews raised sixteen minutes apart on 27 Aug captured base rents of **$529** and **$930** against records holding **$530.00** and **$900.00**; neither figure exists on any record anywhere, one step down and thirty steps up. `components/ui/input.tsx` now registers a **native, non-passive** `wheel` listener that calls `preventDefault()` while the field holds focus. All three parts are load-bearing and each fails silently alone: React attaches its own wheel handlers passively at the root, so `preventDefault()` from an `onWheel` prop is ignored; without `{ passive: false }` it is ignored again; and without the focus check, scrolling *past* an input would eat the page's scroll. This covers every numeric field in the portal, not just the rent one.
- ⚠️ **Two `tsc --noEmit` errors in `register-confirm-panel.tsx` are pre-existing on `main`** (`LEVEL_3_LEGACY` missing from `Record<RegisterablePortalServiceLevel, string>`) and are untouched by this change.

## 2026-08-26

### Fixed
- ⭐ **`assignedAgentId` was typed `'agent-1' | 'agent-2'` — demo scaffolding in a live type, and the scoping built on it separated nothing.** `resolveAgentPortfolioId` decided which of the two you were by testing whether your login email contained "agent2", so in production **every** real agent resolved to `agent-1`. On the API path that made the guard a tautology: `mapAgentProperty` stamped each row with the caller's own portfolio id and `AgentDataProvider` then filtered by that same constant — real scoping there is the server's (`AccountManagerAssignment`), never this field. On the device-local path it was worse than useless: two real agents signing in on one shared device both wrote `agent-1`, so the second saw the first's offline-queued properties and locally-composed threads. The key is now the signed-in user's id, which is unique per agent and is what the field claimed to be all along. **The three comparisons go through `isOwnedByAgent` rather than `===`**, because a bare comparison would have silently hidden two classes of row: anything already persisted under `crossub-agent-store` carries a legacy `agent-1`/`agent-2` stamp (the store has no `version` or `migrate`, and its `merge` cannot see the session, so there is nowhere to rewrite them — they stay recognised and the set decays as those rows sync), and every row during the render before the session resolves, when there is no user to attribute one to. Nothing writes the legacy values any more. The duplicate `type AgentPortfolioId` in `agent-mappers.ts` now imports the real one instead of redeclaring the union.
- **`apps/portal` type-checks clean — 70 errors to 0 — and `next build` is green.** `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, so none of these 70 ever blocked a deploy; they accumulated behind a build that could not see them. The last tranche was mostly type-level, but four of them were not.
- ⭐ **`PATCH /agent/properties/{id}` was typed as if it were the create.** `UpdateAgentPropertyInput` was a straight alias of `CreateAgentPropertyInput`, so every update nominally required `address` and the registry's own `PropertyRegistryPatch` could not be passed to it. It is `Partial<CreateAgentPropertyInput>`, which is what a PATCH body actually is.
- **`resolveRentIncreaseAnchor` dropped `newLeaseStart` from its signature while forwarding it at runtime.** The function passes `input` whole to `resolveCurrentTenancyLeaseEnd`, which anchors on `newLeaseStart` (tenancy end = the day before the new lease starts). The value was always arriving; only the declaration omitted it, so callers could not pass it without an error.
- **`isImportantMaintenanceEmail` could not be given a `JobCaseEmailRecord`.** It demanded a required `kind` while that record's is optional — the `Set.has(undefined)` it was avoiding is simply `false`. The parameter is now the three fields it actually reads, with the guard stated.
- **`Array.isArray` does not narrow a `ReadonlyArray` out of a union**, so `buildOutgoingAreaPhotoPairs` still held the areas array in its false branch and `.areas` was not on it. An explicit type predicate splits the two shapes.
- `PropertyRegistryDraftPayload` is a `type` rather than an `interface`, which gives it the implicit index signature that makes it assignable to `registryDraft?: Record<string, unknown>` — the call site's cast to that type was one TypeScript flagged as unsound, and it is now unnecessary. `PropertyWorkflowPanel`'s `onCreated` handler in the inspection tab declared only the inspection half of the union it is handed, which is why it could not stand in for the prop. `rent-review-api` narrows the two research fields the wire types as bare strings, carrying an unrecognised value through rather than dropping the row. Remaining fixes were `null`/`undefined` boundaries, a `charge is AgentBillingCharge` predicate replacing a `boolean`, and a `Pick` that omitted the `id` its own function read.
- ⭐ **A fourth crash: `auditEntriesForStep` threw on the Schedule step.** `MAINTENANCE_AGENT_STEP` has six steps and its `Record<MaintenanceAgentStep, RegExp[]>` of match patterns had five — `schedule` was missing, so `patterns[step]` was `undefined` and `regs.some(...)` threw a TypeError whenever a job's Schedule audit entries were read. The added patterns are taken from the API's own scheduling audit wording, not invented.
- **Three dialog titles were blank and a fourth was wrong.** `titles[actionId]` supplies the DialogTitle in `property-workflow-panel.tsx`, and its `Record<PropertyWorkflowActionId, string>` was missing all three accounting actions, so Create rent reconciliation, Invoice management and Rent chasing opened a dialog with no title. `open_tribunal` meanwhile read `'Rent Chasing'` — the label belonging to the action that was missing. Labels now match `propertyWorkflowActions()`, which is where the same actions are named for the menu that opens the dialog.
- **A property at the Results step reported 0% leasing readiness.** `READINESS_BY_STEP` is read as `READINESS_BY_STEP[step] ?? 0`, and `results` — which sits between application approval (72) and onboarding (88) — was never in the map, so the bar collapsed to zero exactly when a letting was nearly done. It is now 80.
- **The active rent-review table never showed its schedule column.** The element spread `rentReviewTableProps` **twice**, the second time after its own `showRentReviewSchedule`, so the shared object's `false` won on the last write and the explicit flag was dead. The duplicate spread is gone and the flag lives on the table that wants it.
- **The leasing-cycle live sync polled three times faster than it declares.** `useLivePoll`'s third parameter is `LivePollOptions`, and the interval was passed bare, so `LEASING_CYCLE_POLL_MS` (15s) was dropped and the hook fell back to `LIVE_POLL_MS` (5s) — three times the API traffic on every open leasing screen.
- `inspection-detail-view.tsx` read `tenantName` off `LeasingPropertyDetail`, which has never had it (a leasing cycle tracks applicants, not a sitting tenant), so that branch was always `undefined` and the property row supplied the value; three neighbouring `Boolean(leasingDetail) &&` guards became `leasingDetail != null &&`, which is the form that actually narrows. `property-mobile-hub.tsx` passed a result argument to `onWorkflowCreated`, declared `() => void`. `DOCUMENT_CATEGORY_LABELS` grew the `management_agreement` and `application` categories. `undef()` in `lib/termination-case-api.ts` accepts `undefined`, which its `?? undefined` body already handled.
- ⭐ **Three `ReferenceError`s that shipped, because `next build` does not type-check.** `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, so a "Cannot find name" error is not a build failure here — it is a crash waiting for the code path to run. `customizable-dashboard.tsx` called `isDashboardKpiWidgetAllowedForAgent` without importing it, inside the `useMemo` that filters the widget list, so the customisable dashboard threw on render; its sibling `dashboard-widget-content.tsx` imports the same helper from `@/lib/portal-service-level` correctly. `property-chat-dialog.tsx` rendered `<MessageBody />` without importing the component, so opening an email in the property chat threw. And in `agent-data-provider.tsx`, `uploadDocument` declared `prop` **inside** `if (apiConnected)` while the offline branch below still read `prop?.id` — optional chaining guards the property access, not the binding, so queuing a document while offline threw `ReferenceError: prop is not defined` instead of queuing it. The property lookup is now resolved once, before the branch, and both paths share it.
- **Every open inspection this app created reached the API with no agent contact on it.** `addOpenInspection` sent `agentName: input.property.agentName` and `agentPhone: input.property.agentPhone`, and `Property` has neither field — it never has. Both were `undefined` on the wire. They now carry the **acting agent** (`user.firstName`/`lastName`/`phone` from the session), which is who is actually opening the session and whose contact the attendee is meant to get.
- **`lib/end-leasing/end-leasing-case-email.ts` read `taskNumber` off the wrong type, and had a second reference format because of it.** `taskNumber` lives on the *server* shape; the component-facing `TerminationCaseDetail` exposes it as `caseId`, which the mapper already fills with the server value and a `TRM-<id>` fallback. The attachment filename now uses `caseId`, so a notice is named with the same reference the rest of the app shows, and the unreachable `TC-` fallback is gone. `reportAttachments` is `?? []` because the helper returns an optional field that `.length` was read from directly.

### Changed
- **`lib/termination-case-types.ts` grew the seven `reportComparison` fields the server has always sent.** This file is a hand-written mirror of the API's `TerminationCaseView`, not generated — `lib/termination-case-api.ts` talks to the unversioned staff surface (`/end-leasing/cases/...`), not the `/v1` mobile contract, so nothing regenerates it. The mapper read `tenantResponsibilityAgentAcknowledged`, its `…At`, the landlord pair, and `tenantResponsibilityReviewStatus` / `…ReviewAt` / `…DeclineReason` while the compiler said none of them existed; all seven are emitted by `termination-case.mapping.ts`, verified against the API source rather than added to silence the error.
- **`FilterChips` is generic over its id union.** It asked for a mutable `{ id: string; label: string }[]`, and every caller declares its filters `as const` — a readonly tuple of literal ids — so callers failed twice: the tuple was not assignable, and `setFilter` from `useState<'active' | 'done' | 'all'>` was not assignable to `(id: string) => void`. Widening the props to `string` would have compiled by discarding the union at the boundary and forcing a cast to narrow it back. `T` keeps it in both directions. 21 call sites; the other 19 infer `T = string` unchanged.
- **`MaintenanceItem` was never a type.** Five files imported it from `@/lib/types`, which has never exported it — the concept is `MaintenanceRequest`, which is what the panel feeding them (`property-leasing-job-panel.tsx`) has always typed the same value as.
- The rent-review lease-agreement contract panel no longer renders for a review with no property, and narrows `propertyId` to a local const. Every action in it posts to `/agent/properties/{propertyId}/...`, so without one it could only have built a URL containing `null`.

## 2026-08-26

### Changed
- **`@crossub-thongz/api-contract` ^0.16.0 → ^0.17.0.** The published 0.16.0 this app was installing was cut on **15 Aug and is 32 contract regenerations behind** the API — far staler than the version string suggested, because the API's CI regenerates the contract and commits it back to `main` on every push while publishing is a manual `workflow_dispatch` carrying its own version. Content moves; the version does not, so "0.16.0" named several different documents. 0.17.0 was published for exactly this reason.
- ⭐ **This app's 70 type errors are unchanged by the sync, so the stale contract was never their cause.** The error distribution is identical before and after, which rules out the explanation that looked obvious: nine errors in `lib/termination-case-api.ts` read fields the compiler said did not exist, and the natural guess was that the contract simply predated them. It did not. `tenantResponsibilityReviewStatus` and `tenantResponsibilityDeclineReason` **are** in the mobile contract — just not on the schema this file indexes them off; `tenantResponsibilityAgentAcknowledged` exists only in the full staff spec, never in `openapi.mobile.json`; and `taskNumber` appears in neither. These are app-side mismatches against the wrong response type, and they need fixing here rather than waiting on a release. Left untouched by this commit so the sync stays a sync.

## 2026-08-24

### Added
- **The Account Manager tab asks which property before it offers to call anyone.** Daniel Zhou, 24 Aug 2026, after confirming both managers now answer: *"就剩下选择property的问题了"*. An agency's portfolio can be split across two Account Managers, so the card the dashboard used to show was answering a question nobody had asked — it resolved the *first* property carrying a manager and put a Call button under that name, which for half a split portfolio is the wrong person, dialled in one tap.

  The tab now leads with a searchable list of the agency's own properties (filtered on the formatted address, sorted by it, each row showing the manager it belongs to), and the contact card appears only once an address is chosen. Opening the panel from a property skips the step entirely — the question is already answered — and a `useEffect` moves the selection when the panel is re-opened on a different property, because the dock keeps this component mounted and a stale selection is the same wrong-manager bug wearing a different hat.

  The message-thread button and Gii now follow the chosen property too, not the one the panel was opened from: picking an address here and then messaging would otherwise file the message against a different home.

### Changed
- **The dialer waits four seconds for the key instead of six.** The six covered a twelve-second recording that no longer needs covering. The tone is sent on a timer rather than on an answer event, so this cannot go much lower on reasoning alone: too early and it lands before the line picks up and is lost, leaving the caller in the menu the tap was meant to skip. One test call to the agency line settles whether it can go lower still.

- **The card no longer promises a direct connection it cannot make.** Managers are now reached two ways — Miara on her own mobile, Angel and QiaoLin through the agency line's menu key — and "no key" does not mean "no menu": Miara's agencies get no key because her line has no menu, while an unmapped officer's agencies get none because nobody assigned one, and they will hear the menu. The caption claims a straight connection only when a key is present and says "you may hear a short menu first" otherwise.

- **One tap now connects: the app presses the AGENT line's menu key for the agent.** Reading the line's Calilio configuration showed why dialling it was not enough on its own — `+61 468 037 966` answers with a twelve-second recording and a keypad menu, and a caller who presses nothing is connected to nobody. Nothing in the phone system routes by *who* is calling, so 「属于哪个AGENT就联系到谁」 has to come from this side: the app knows whose portfolio it is showing, and now sends the digit itself (`tel:+61468037966,,,3`, three ~2-second pauses; `;` is avoided because it means *wait* and makes the phone ask the caller to confirm — the tap being removed).

  `buildDialString` is split out of `placePhoneCall` so the whole feature — one string — can be read at a glance, and the digit travels with the *manager*, not the line: `resolveAccountManagerContact` takes it from the same record the name came from, and the phonebook's dedupe key grew the extension, because two managers who share a line are no longer the same row. A wrong key is worse than none — it connects an agency to somebody else's Account Manager — so an unmapped manager simply gets the line, and the card says so ("You will hear a short menu…") rather than promising a direct connection it cannot make. Type errors: 70 before, 70 after, none in touched files.

- **The Call button no longer prints a number, and it dials the agency line rather than a person.** Daniel Zhou retested the 20 Aug fix on his phone and still reached the tenant switchboard, and Geng settled the shape of the answer on 24 Aug: *"所有的ACCOUNT MANAGER的电话，全部都是AGENT联系我们的电话"* — every Account Manager is reached on one agency-facing line, and the phone system routes the caller to whoever holds their portfolio (*"属于哪个AGENT就联系到谁"*). The API now sends that single line on every property and agency record instead of the officer's own phone, so the button is back for every agency, including the portfolios with no officer assigned.

  The button reads **"Call your Account Manager"** and the CROSSUB rows in Contacts print only their subtitle, because Geng's second sentence was *"不显示电话号码"* — showing a shared line beside a named person invites an agency to save it as *that person's* number, when the routing decides who it reaches. Tenants, landlords and agency contacts are per-person numbers and still show theirs.

  One consequence worth naming: a phone number no longer tells this app that an Account Manager was resolved, since every record now carries the same one. `resolveAccountManagerContact` and the phonebook builder therefore read *identity* from name-or-email and take the line separately — otherwise a property with no assigned officer would have filled the card with the "Your Account Manager" placeholder in preference to a real name sitting on the agency beside it. Type errors: 70 before, 70 after, none in touched files.

## 2026-08-20

### Changed
- **The Account Manager card says why there is no Call button, and names the number that is not the answer.** Daniel Zhou found the button dialling CROSSUB's published line — the tenant switchboard — because that is what one officer has saved as their phone. The API now withholds a company line (and any placeholder too short to be a real number) rather than handing it to an agency to dial, so the button is absent until a real direct line is on file. The card kept its old fallback copy, "No direct line on file", which reads like the feature is broken; it now says the Account Manager will call back from email or a message, and that the number on our website is the tenant line — which is the thing an agency reaching for the phone actually needs to know.

### Added
- **A callable CROSSUB Account Manager — the "Account Manager" tab finally contains a human.** Geng's report: agencies still cannot phone their Account Manager directly from the app. The tab existed, but everything in it deflected — a message-thread button and Gii, with the AI literally styled "your Account Manager". No name, no number, because the API never sent one; the fields it did send (`propertyManager`) resolve to the agency's own portal login, not CROSSUB staff.

  The API now ships `accountManagerName` / `accountManagerEmail` / `accountManagerPhone` on both the property and agency DTOs (the assigned CROSSUB officer, agency-dominant fallback), and the app consumes them in three places. The **Account Manager tab** leads with a contact card — initials, name, a prominent Call button through the existing `placePhoneCall` path, an Email button — with the message-thread and Gii buttons unchanged below it, so calling is added rather than swapped for messaging. The **Contacts tab and the property-scoped phonebook** grow a `CROSSUB Account Manager` group, ordered first, because the person an agency most needs to reach should not sort below their own tenants. Resolution: the scoped property's own officer wins, then the first agency carrying the fields, then the first property; a phone-less officer still gets a card with email plus "No direct line on file — message the team below." rather than nothing, and when no manager resolves at all the tab renders exactly as before.

  Two shapes worth noting: the phonebook builder dedups by phone+name, and one officer covers many properties — so a property's own `am-property-*` row usually collapses into another's. The scoped list therefore falls back to any CROSSUB contact rather than showing the AM on only whichever property happened to build first. And the three fields are typed as a local intersection on the contract DTOs (the established `AgentInspection` idiom), so this ships ahead of the next `@crossub-thongz/api-contract` publish and compiles against the current one — an older API simply omits the fields and the card does not render. Type errors: 73 before, 73 after, none in touched files.

## 2026-08-18

### Added
- **A property you register here now waits for CROSSUB to confirm they service the address, and the app says so instead of letting you find out from a 403.** Geng, 18 Aug: a customer adding a property needs CROSSUB's management staff to confirm it, otherwise CROSSUB ends up committed to remote areas its field team cannot reach.

  The gate itself is the API's — `assertAccessibleProperty` refuses every workflow on a property whose `approvalStatus` is not `APPROVED`, which is ~25 entry points covering leasing, inspections, maintenance, rent reviews and their cancels. Registry edit stays open, because correcting the address is exactly how a declined property gets reconsidered. This app's job is the part the API cannot do: tell the agent *why* the button they were about to press is going to fail.

  `PropertyApprovalBanner` on the property detail states the block, and for a decline carries CROSSUB's reason verbatim rather than a generic refusal — "outside our service area" is the answer that lets an agency act. The property list carries the same status as a chip. A draft (`registryIntakeComplete === false`) already reads "Incomplete" and has not been submitted for approval at all, so it deliberately gets no second chip.

  **The mapper defaults a missing `approvalStatus` to `APPROVED`, never `PENDING`.** This app ships separately from the API and can run ahead of it; an API that predates the gate simply omits the field, and reading that absence as "pending" would put a banner on every property in the portfolio and imply a block the server is not applying. Guessing the permissive direction is right here precisely because the server, not this app, is the thing enforcing it.

  **Deliberately not built:** individual workflow buttons are not disabled one by one. They are spread across nine tab panels, a per-button sweep would drift out of step with the API's opt-out list the first time either side changed, and the banner is what actually prevents the agent guessing which button to try. The API returns a readable message on refusal, so a button pressed anyway explains itself. `approvalStatus` is read through the local `ExtendedAgentProperty` / `AgentPropertyListFields` shims the mapper already uses for fields ahead of the vendored contract, so this needs no `@crossub-thongz/api-contract` republish to compile.

## 2026-08-15

### Changed
- **The API contract moved 0.15.0 → 0.16.0 — the first release to fix what the contract says about *responses* rather than requests.** Every agent rent-review write (`submit-accounting`, `send-lease-agreement`, `lease-agreement-signed`, `complete`, `recommended-rent`, `proposed-rent`, `notice-payable-from`, `lease-agreement-terms`, `approve-ai`, `emails`, `request-research`) published a `200` with **no body schema at all** — not an empty one, none — because they all return `{ review }` around `RentReviewView`, and that was an interface rather than a class. A generated client could not type a result for any of the eleven. They now return `AgentRentReviewResultDto` wrapping a 40-property `RentReviewView`: enums carrying their values (`status`, `leaseType`, `createdBy`), nullable `$ref`s for `agentRecipient` and `ai.research`, `$ref` array items for `pricingMilestones` and `auditLog`, and `format: date-time` on the dates. Mobile routes publishing no response body went 19 → 6.

  **This app is the consumer that block belongs to, and its type-error count did not move — 73 before, 73 after — for a reason worth writing down rather than glossing.** `lib/rent-review-api.ts` types those responses **by hand**: `api.patch<{ review: ServerRentReviewWorkflowView }>(…)`, its own local interface, not the contract's. So the release does not fix anything here on its own; what it does is make the switch possible, and make any drift between that hand-written view and the real response visible for the first time. Zero of the 73 are contract-shaped (`not assignable to type 'never'`), same as at 0.15.0 — they are app-internal work.

  A `package.json` bump plus an install; the installed symlink was verified at `@crossub-thongz+api-contract@0.16.0` afterwards rather than assumed. Installing needs a token the registry accepts: `GITHUB_TOKEN=$(gh auth token) pnpm install`.

- **The API contract moved 0.14.0 → 0.15.0 — the first release ever generated by the compiler — and the field it recovers for this app is one the app was already sending.** Every version before it was produced by `ts-node` against `src/`, which applies no TypeScript transformers, so the `@nestjs/swagger` plugin never contributed to a published document. It runs on every `nest build`, so production's spec was always complete; only the published artifact was poor. 0.15.0 is generated from `dist/`: 624 schemas and 3,530 properties, up from 609 and 2,598.

  **`platformChargeId` is the interesting one.** `AgentCreateIngoingInspectionDto` and `AgentCreateOutgoingInspectionDto` both omitted it, and the API *requires* it when agent prepaid billing is enabled — a required field missing from a published contract is the kind of gap that reads as an app bug when the 400 comes back. It was invisible to the empty-schema guard that caught 26 other schemas this morning, because those two inherit their fields through `OmitType` and were therefore never empty. This app is unaffected in practice: it already threads `platformChargeId` through `routine-inspection-api.ts`, `agent-workflow-client.ts` and the tribunal-creation dialog, using its own hand-written request types at those call sites rather than the contract's. The contract has caught up with what the app was doing, not the other way round.

  **No regression: type errors are 73 before and 73 after, with none of them contract-shaped** — zero `not assignable to type 'never'`, which is the signature this release exists to remove. They are app-internal and concentrated in `termination-case-api.ts` (9), the agent data provider (5) and the inspections hub and detail view (4 each). Unchanged by the bump, and unchanged by the previous one; they are their own piece of work.

  A `package.json` bump plus an install, and the installed symlink was checked afterwards rather than assumed — it resolves to `@crossub-thongz+api-contract@0.15.0`. Installing needs a token the registry will accept: `GITHUB_TOKEN=$(gh auth token) pnpm install`.

- **The API contract moved 0.13.0 → 0.14.0, and two pieces of drift it had been hiding are fixed with it.** This repo consumes `@crossub-thongz/api-contract` from GitHub Packages rather than vendoring a copy, so the bump is a `package.json` change and an install — but a published release does not arrive on its own, and 0.13.0 had been sitting here since 29 July.

  **`CommDepartment` grew `RENT_REVIEW` and `COMPLAINT` on the API and nothing here knew.** `MESSAGE_CATEGORY_BY_DEPARTMENT` is a `Record` keyed on every department, so a thread routed to either arrived with **no category at all** — not a wrong label, an `undefined` one, which the message filters then fail to match on. Both now fold into the nearest existing `MessageCategory` (`Leasing` and `Others`) rather than widening a six-value union the whole message UI filters against; `messageCategoryToDepartment` stays a separate switch precisely because that mapping is lossy on the way back.

  **`GiiChatAttachmentDto.mediaType` is an enum of five types, and this app typed it as `string`.** `normalizeGiiAttachmentMime` ended in `return mime || 'application/octet-stream'` — a browser-supplied type, or a placeholder, for a file the API would refuse. It now returns the contract's own union or **null**, and `pendingToApiAttachments` drops a null instead of sending it. Null is unreachable in practice, since `isGiiAttachmentAllowed` already refuses those files at the picker; the point is that the type now says so, and the accepted list is taken from `components['schemas']` rather than restated, so it cannot drift from the enum the server validates against a second time.

  Type errors are 73 before and 73 after — the bump surfaced exactly these two and both are closed. `next build` passes.

  **Known and not fixed here: 26 of the 311 schemas in this contract are empty** — `{"type":"object","properties":{}}` — because those DTOs carry `class-validator` decorators but no `@ApiProperty()`, so Swagger sees no fields. `LoginDto` is one of them. Any typed client sending those bodies gets `Type 'string' is not assignable to type 'never'`. API-side fix and a re-publish.

## 2026-08-15

### Added
- **A non-production deployment now says so, because landing on the wrong host is indistinguishable from a wrong password.** Two hosts serve this app and they differ by one `-prod` suffix: `crossub-mobile-agent.onrender.com` (staging API, staging database) and `crossub-mobile-agent-prod.onrender.com` (production). Both track `main`, both auto-deploy the same commits, and both serve a working-looking login form — on 15 Aug they went live on the same commit one minute apart. The accounts, however, exist in production only, so the staging portal answers a real agent's real credentials with `Invalid email or password`. That is the exact string an agent reports as "my password doesn't work", and it cost a round of investigation once already (Winny Wu, 10 Aug) *because a genuine credentials bug had just been fixed*, which made the wrong-host visit look like the fix had failed.

  **The banner is decided on the server, per request.** The root layout is already `force-dynamic`, so `API_INTERNAL_URL` is read from the live process environment rather than through `NEXT_PUBLIC_*`. That distinction is the point: a `NEXT_PUBLIC_` variable is inlined at build time, so a service configured *after* its last build would keep serving a bundle that says nothing — missing precisely where it had just been switched on. It also renders with no client JavaScript, so it is present in the first paint of the login page rather than after hydration, and the login page is the one screen that must carry it: it sits outside every gate and provider in `layout.tsx`, none of which mount for a signed-out visitor.

  **Silence is the default and the URL is the signal.** An explicit `CROSSUB_ENVIRONMENT_LABEL` wins and naming it `production`/`prod`/`live` forces the banner off; otherwise the backend host is inspected for `staging`/`uat`/`localhost`. Deriving it from the API URL rather than requiring a variable means **staging shows the banner today with no dashboard change** — the signal is already in its configuration — and a new or restored service inherits the behaviour instead of waiting for someone to remember. Markers are matched against the **host only**, never the whole URL, so a query string like `?redirect=/staging` cannot light the banner on production. With no label and no marker the resolver returns null, because a banner that could appear on production would be worse than no banner at all.

  **Nothing moves on production.** The height is published as `--env-banner-height` and every fixed element that pins to the viewport top — the mobile shell header, the add-to-home-screen prompt, the notification live alert — offsets by `var(--env-banner-height, 0px)`. Production never renders the component, so the variable is never defined, every offset resolves to `0px`, and the computed layout is identical to before. Verified both directions against a real build: with a staging `API_INTERNAL_URL` the strip and the variable are in the served HTML; with a production one the page contains zero occurrences of either.

  One trap worth recording: `new URL('crossub-api-staging:10000')` does **not** throw — it parses as protocol `crossub-api-staging:` with path `10000` and an *empty* hostname. Render's internal addresses take exactly that form, so trusting the no-throw path would have silently dropped the most common staging configuration; an empty hostname falls through to a manual split instead.

## 2026-08-14

### Added
- **The agent can confirm the time CROSSUB scheduled for their open inspection.** Geng Xu, 14 Aug: *"INSPECTOR确认时间后才给中介CONFIRM … 加上中介CONFIRMED的时间。如果中介没有CONFIRM就显示PENDING。"* Until now the agent was told the time and had no way to answer; CROSSUB's Task Pool has a column for their confirmation and nothing on this side could fill it.

  **The button only appears when pressing it would succeed**, and that is the substance of the change rather than its polish. The server refuses to record a confirmation until a time is set **and** an inspector has taken the job — so this card, which already shows both, says which half is outstanding instead of offering a button that would 400. Confirming earlier would have the agent vouch for a viewing nobody has agreed to attend: they tell their landlord and their applicants that Saturday 10am is happening, and what stands behind it is an unstaffed row in a task pool. Four states, kept apart deliberately: no time yet, time but no inspector, ready to confirm, confirmed.

  **The timestamp is the server's, not the handset's.** It comes back on the response and is rendered from there. The two clocks disagree, and the one CROSSUB staff read off the Task Pool is the server's — stamping it locally would put two different times on one event. Confirmation is one-way, so once it lands the button is replaced by the stamp rather than left enabled; and the server's refusal is surfaced verbatim, because "no inspector yet" and "already confirmed" need different things from the agent.

  The viewing session now carries the linked OPEN pool job (`openInspection`) — inspectors, schedule, completion, report, confirmation — which is also what tells this app whether anybody is attending. A session has never had an inspector of its own; the assignment lives on the inspection row, and nothing on this side was reading it. Typed locally in `agent-workflow-client.ts` alongside `AgentWorkflowCreateResult` rather than from `components['schemas']`: the published contract is **0.13.0** and this route lands in the next publish.
- **The agent can now put their own figure on the recommended rent, and blanking it gives the research back.** Daniel Zhou, 14 Aug (CRS-0067, *"some issues not fixed"*): *"Agent unable to adjust the rent increase recomandation … Should be able to edit and save. Edit -> 1) Leave blank, set as default recommendation. 2) Input value and save input value"*, and *"Email template to landlord will also adjust follow the change of the rate."* The Research result card showed **Recommended rent value $1,700** — a blend of platform medians, on his review from a single source — beside one button, **Email landlord**. The agent, who is the only party in this workflow who has spoken to the owner, could send that number or not send it, and nothing else.

  A pencil beside the value opens an inline input with Save and Cancel. **The input starts empty rather than pre-filled**, because blank-and-save is a real action here and not an empty form: it restores the researched figure, which the API recomputes from the stored platform data rather than from a remembered copy. Pre-filling would make "clear it" read as a way to submit nothing, and would put the agent one keystroke from wiping their own figure when they only meant to retype it. The rate flows through `ai.suggestedWeekly`, which is what the landlord email draft, the research report and the notice-of-rent-increase draft all quote — so Daniel's second sentence needed no separate change, and the response is the whole review, so every one of those refreshes at once.

  **The pencil is hidden, not disabled, once the review is past agent review.** By then the tenant holds a statutory notice quoting the rate and the API answers with a 409; hiding the control is what stops that refusal from being how an agent finds out. A dead button reads as a broken feature.

### Fixed
- **Removed the effect that emailed the landlord by itself the moment the case loaded.** Nothing was pressed, nobody read the draft, and nobody confirmed the address — it resolved an owner from the property record and sent. It has never once succeeded: the API stopped accepting `landlord_research_email` on 15 Jul and the rejection landed in a bare `.catch`, so for a month opening a case produced a silent 400 while the card told the agent *"Research results emailed to the landlord automatically."* That is the only reason no owner has received an unreviewed draft. Restoring the kind on the API side — which is what makes Daniel's *"after click email landlord and send email, error pop up"* go away — would have brought it to life on the next deploy. The owner relationship belongs to the agent, which is the entire reason CROSSUB is permitted to carry this message; so the agent presses Send, in a dialog that shows the recipient, the body and the attachments first. The copy now says that instead of claiming an automatic send.
- **The landlord could be left holding a pack quoting a rate the agent has since changed.** The research pack sends itself when results land and the send button was then disabled for good — correct while the rate could never change afterwards, and a dead end the moment it can. It now re-opens as **Email updated pack** when the recommendation was adjusted after the last send, with the helper line saying why. That staleness check is kept deliberately separate from the flag guarding the **automatic** send: folding the two together would email the owner on every adjustment, which is the shape of the RFQ reselect loop that sent one real contractor thirty emails in two hours.
- **A rent decrease rendered as `(+-2.9%)`.** Visible in Daniel's own screenshot — the template hard-coded the plus sign, so any negative change printed both.
- **The Email to landlord dialog offered the tenant as a one-tap recipient.** Daniel Zhou, 14 Aug (CRS-0067 item 3): *"Email to landlord do not need to add tenant contact details."* The **Property contacts** row came from `buildPropertyWorkflowEmailContacts`, which collects every party on the property — landlord, tenant, strata, agent — because reply and forward genuinely reach any of them. An owner-addressed send does not. The pack states the rent the agent is about to put to the tenant and the reasoning behind it, so the tenant is the one address on that property this dialog must never make easy to pick: the chip sat beside the auto-filled owner address, replaced **To** on a single tap, and left nothing on screen afterwards to say the recipient had changed. It now reads **Landlord contacts** and lists owner-side parties only, filtered by `landlordWorkflowEmailContacts` **inside the dialog** rather than at its one call site, so a second caller cannot reintroduce the tenant by passing a wider list. The row hides altogether on a single-owner property, where its only chip repeated the address already in **To**; it earns its place when there are co-owners to choose between. **To** stays free text — an owner reachable at another address is ordinary — so this narrows what the screen invites, not what the agent may do.

- **The rent-increase date picker let an agent choose a date that gives the tenant no notice.** Daniel Zhou, 14 Aug (CRS-0067 item 4): *"the rent increase notice request 60days start from the next day of the rent increase notice serve date"* — he set 31 August on a notice served on the 14th, and nothing on the screen said otherwise. Every picker that sets an increase date now carries `min` and states the rule beneath it: sixty days counted from the day **after** the notice is served. The API refuses anything earlier, so without the `min` the rule would arrive as a rejected save on a form that looked willing to accept it. Where the notice has already gone out the floor is measured from that dispatch rather than from today, so correcting the field a week later does not demand a date a week later. The **Re-send** copy says plainly that a re-send is a new notice and starts the count again.
- **`resolveNoticePayableFromDate` and the two "no anchor" fallbacks were a day short**, for the same reason as the API: they added 60 to the service date, which counts the day of service as one of the sixty. Now derived from `earliestCompliantRentIncreaseDate`, mirroring the API constant. If the two ever drift the picker offers a date the API rejects, which reads to an agent as a broken form rather than as a rule.

### Changed
- **Contact-chip role labels moved to `constants/workflow-email-recipients.ts`.** The builder stamps a role onto each contact and the new filter reads it back; with the label written as a bare string on both sides a rename would have emptied the picker silently rather than failing to compile, and this app has no test suite to notice. `workflowEmailRoleMatches` compares the leading word, because a property with co-owners numbers the extra rows `Landlord 2`.

## 2026-08-13

### Changed
- **Requesting an open inspection no longer means choosing when it happens.** Follows Miara Li's 13 Aug spec, matching the weekly batch now live in the API. The panel was "Schedule Open Inspection" with a **required** Saturday date, a required duration, and a success toast reading *"Open inspection scheduled — CROSSUB will assign an inspector"* — so an agent came away believing they had booked a slot, and were then told to advertise it. They had not booked anything: nothing had assigned an inspector, and the time they picked was chosen with no knowledge of the other opens someone would have to drive that morning, so two properties forty minutes apart could be advertised for the same quarter hour. It is now **"Request Open Inspection"** → **"Add to open list"**, the date and duration are **optional**, and the copy says plainly that requests close 12:00pm Wednesday, that inspectors choose their properties that afternoon, and that the final time comes from the route they can actually drive. A preferred time still sends — the route planner weighs it, and the confirmation email tells the agent if it could not be matched — but it is labelled a preference, not a booking.
- **The duration field appears only once a preferred time is entered.** It means nothing without one, and a required field that governs nothing is a field people fill with a guess.

### Fixed
- **The case screen no longer presents a placeholder as a confirmed viewing time.** This is the one that would have cost a real letting. A property waiting in the weekly pool still carries a stored `scheduledTime` — the underlying viewing record cannot hold an empty one — so the "Confirmed viewing" section, keyed off that value being truthy, rendered a 9:00am Saturday slot for every open nobody had picked up yet, under a heading asserting it was confirmed. An agent reading that would advertise it. The section now renders only for a time an inspector has actually confirmed; until then a plain **Open time — Awaiting inspector** block takes its place, echoing back what the agent asked for where they gave a time, and saying they will be emailed once it is set. `isOpenTimePending` is the single guard, and `LeasingOpenInspection.scheduledTime` now carries a comment saying never to read it alone.
- **"Start open inspection now" no longer appears on properties still sitting in the pool.** It was gated on `scheduledTime` being present, which the placeholder satisfies — so the button offered to start a viewing with no assigned inspector and no agreed time, on any property awaiting pickup.
- `resolveEffectiveOpenInspectionStart` skips a provisional time rather than preferring it, falling through to the agent's own requested time — more truthful, and more useful to them while they wait.

## 2026-08-10

### Fixed
- **The agent app showed APA 20 of their 38 properties, and the missing 18 were invisible everywhere at once — `fetchProperties()` sent no `pageSize`, so it read page 1 and treated it as the whole book.** Every `/agent/*` list binds `PaginationQueryDto`, whose `pageSize` **defaults to 20**; the client called a bare `/agent/properties`, got a well-formed 200 carrying `items: [20]` alongside `total: 38` and `hasMore: true`, and returned `data.items` while discarding both fields that said otherwise. That array becomes `apiProperties` in `agent-data-provider`, which is the single source of truth for the whole app — so this was never a dashboard bug. The list showed 20, the donut showed 20 because `buildDashboardKpis` computes `total: properties.length` off the same truncated array (17 occupied + 3 vacant = exactly the page size, which is the tell), and every downstream lookup that resolves a property from the store simply could not find the other 18. **This reads as a permissions problem and is not one.** `buildAccessiblePropertyFilter` was doing its job; nothing was scoped away, nothing 403'd, nothing was logged, and the number was plausible enough that the natural next step is auditing `AccountManagerAssignment` tiers — the wrong tree entirely. A truncation that returns a *valid prefix* of the right answer is worse than an error, because there is no edge to notice. **The fix is a `fetchAllPages` helper that walks until the API says `hasMore` is false**, rather than a bigger literal: `pageSize` is capped at `@Max(100)` by the DTO, so hardcoding a number only moves the cliff from 20 to 100 and hides the next occurrence behind a threshold no one will remember — and 100 is not comfortably above a real agency's portfolio. It falls back to a short page when `hasMore` is absent so a contract change can't spin it to the 50-page backstop. **`fetchArchivedProperties` and `fetchInvoices` are fixed in the same pass**: the archived list sat two lines below with `pageSize=100` already pinned to it, which is exactly how the live list got missed — someone hit this once, patched the call in front of them, and left the identical defect adjacent. Invoices was still bare and would have silently capped an agency at 20 tax invoices. **The other four portals are deliberately untouched here** — they consume different facades with their own clients, and this repo's own history (the login `.min` above, fixed in the API a day before this app) is the argument for not assuming a shared fix; they need their own audit, not a copied patch. Note the number APA sees after this may still not be 38 if Fiona's `AccountManagerAssignment.tier` is `AGENT` rather than `PRINCIPAL`, since agents are scoped to `assignedAgentUserId` — that is a separate, real gate, and it was simply unobservable while everything was capped at 20.
- **The sign-in form refused 23 of the 43 migrated agents' passwords in the browser, so the request never reached the API.** The login schema carried `.min(PASSWORD_MIN)` with `PASSWORD_MIN = 10`, and the agent logins carried across from the legacy system on 6 August keep the agents' own legacy passwords — **6 to 9 characters, 23 of the 43**. Typing a perfectly correct `Winny123!` produced *"Min 10 characters"* under a blocked form. **This is the same defect as crossub_web's `LoginDto`, one layer up, and it outlived the fix**: `c4c3e077` removed the minimum from the API on 10 August and was verified live — all three reported accounts then signed in over HTTP with their real 6- and 9-character passwords — while this copy kept the same agents out of the app for another day. Fixing the server and leaving the client is the worst of both, because the browser check fails *silently* server-side: no 400, no request, nothing in any log, so the platform's own records show an agent who simply never tried. **The failure mode is worse than a rejection, because it is misleading.** A 401 says "wrong password" and an agent retries; *"Min 10 characters"* says "your password is too short", which reads as a rule they must now satisfy. Two agencies did exactly that — KE Investment and Ray Wealth changed their passwords to 10 characters and still could not get in, because the new password was never written anywhere (Ray Wealth's reset token is still `NOT USED`, and all three accounts still Argon2-verify against their original sheet password). They were then typing a password the platform had never seen, against a form that had been the only thing wrong from the start. **The minimum is removed from the login schema alone**, and deliberately not from `PASSWORD_MIN`, which `/register`, `/reset-password/[token]` and `/change-password` all still enforce — lowering the constant would weaken every *new* password in the app forever, and 8 would not have helped anyway since the shortest legacy password is 6. A length rule on the verify path cannot admit an account Argon2 would reject; it can only lock out one it would have accepted. `.max(PASSWORD_MAX)` stays, because bounding what reaches Argon2 is a cost guard rather than a policy statement, and `.min(1, 'Enter your password')` replaces it so an empty field still says something useful. **The other four portals — tenant, landlord, inspector, maintenance — carry the identical line and are deliberately left alone:** their logins were all minted at or above the minimum (`generateTenantPassword` defaults to `PASSWORD_MIN`), so the rule has no victims there, and changing five repos to fix one agency's outage widens the blast radius on go-live week. It is latent, not harmless — the next cohort migrated on legacy credentials will hit it.

## 2026-08-07

### Fixed
- **Render build no longer dies on `Cannot find module '@tailwindcss/postcss'`.** `NODE_ENV=production` is set on the service, and pnpm skips `devDependencies` when it sees that, so the PostCSS/Tailwind toolchain was never installed before `next build` ran. The blueprint's install step now passes `--prod=false`.

## 2026-08-04

### Changed
- **The silence window that ends a dictation is 2 seconds, down from 5.** Nothing is uploaded until it elapses, so it was pure dead time on every dictation and the bulk of the wait between finishing a sentence and seeing the transcript. Two seconds still survives the pause someone takes mid-thought; tapping the mic sends immediately and skips it entirely.

### Fixed
- **The mic button's waveform never once reflected the mic — a running CSS animation silently beat the inline style driving it.** `@keyframes voice-wave` animates `transform`, and an animation wins over an inline `transform` on the same element, so the measured level was computed, passed down, and discarded every frame while the bars waved to a fixed 0.85s rhythm. Whichever source is driving now, the other stands down: with a meter the bars scale from the real level (with a 150ms transition to match the sample rate, and a per-bar weight so four bars don't move as one block); without one they fall back to the animation.
- **The button stops being red the moment the mic closes.** Red now means "the mic is open" and nothing else — holding it through transcription read as still recording, which made a one-second wait look like the app ignoring you. Transcribing shows a settled grey state and its own aria-label.

### Fixed
- **Capture runs with Chrome's audio processing off.** `echoCancellation`, `noiseSuppression` and `autoGainControl` are on by default, and on some setups — virtual devices, conferencing drivers, certain headsets — echo cancellation alone is enough to hand back a stream of pure silence. Speech recognition also does better on the raw signal than a gated, gain-ridden one, so this is the fix and the better input at once.
- **The level meter reads a cloned track instead of the recorder's own.** One track feeding both a `MediaRecorder` and a Web Audio graph is a combination Chrome has historically handed silence to; a meter that steals from the recording would be worse than no meter.
- **The silence threshold dropped to an RMS of 1.5.** It decides both when to stop and whether to call someone's mic dead, and being too high is costly both ways — it cuts off a softly-spoken agent and it calls a quiet-but-working input broken. A silent room still reads under 1.

### Changed
- **"No sound is reaching the microphone" now names the device**: *your browser is listening to "Aggregate Device"*. When a mic does nothing the cause is usually that the browser picked a different input than the one being spoken into, and that is invisible until the name is put in front of you.
- `/voice-check` lists every input Chrome can see and marks the one in use, so the wrong-device case is one glance rather than a hunt through system settings.

### Fixed
- **A tab open while the server gains a speech key no longer holds "not set up on this server" until it is reloaded.** The capability answer was cached for the life of the page either way, so an app opened before the key landed kept refusing every tap afterwards — and the person least likely to know a deploy had just happened is the one using the app. `true` still sticks; a negative re-probes on the next tap, which costs one small GET on a path that is already failing. The press-time refusal was removed for the same reason: it decided from the stale answer before the fresh one could arrive.

### Fixed
- **The recogniser owns the mic alone again, and runs single-utterance — the two things that changed since it last worked.** Voice worked in this app until late July, which rules out the environment as the whole story. The configuration in `3dbefb0^` that worked never called `getUserMedia` at all and left `continuous` unset; today's had acquired both a concurrent capture stream (for the level meter) and `continuous = true`. Holding a second capture alongside `SpeechRecognition` is a known way to provoke its `network` error, and continuous mode is the less-travelled path in Chrome — so the diagnosis and the mode were each capable of manufacturing the failure they were meant to explain. Both reverted to the known-good shape; the restart loop already carried sessions across pauses, so nothing is lost.
- **Exactly one capture path runs per session, never both.** With the server's status unknown the recorder now goes first — the transcribe endpoint predates the status probe and may well work — and a 503 settles it so every tap after that uses the recogniser on its own.
- **A 404 from the status probe means *unknown*, not "no".** `POST /transcribe` shipped before `GET /voice-status`, so an API answering 404 to the probe can still transcribe perfectly well. Reading that as a refusal sent every session to the browser recogniser without once trying the endpoint that works — which is exactly the state staging is in. Only the server's own `false` is a real no. **This is what lets `DEEPGRAM_API_KEY` alone fix staging, with no API redeploy.**
- The message for a server with no ASR says so plainly instead of suggesting Chrome. Where the browser recogniser is blocked, that key is the only thing that makes voice work, and "try Chrome" sends an agent round that loop forever.

### Changed
- `/voice-check` releases the mic before testing the recogniser, so the check cannot create the failure it is attributing. A `network` verdict now means the browser genuinely cannot reach its speech service.

### Fixed
- **The silence watch could end a session while the agent was still talking.** An `AudioContext` created inside an async continuation can land `suspended` even though the tap that started it was a real user gesture, and a suspended analyser reports pure silence forever — so the 5-second rule fired on someone mid-sentence and then reported not hearing them, which was true only of the detector. The context is resumed explicitly, and **silence now only accrues while the meter is provably running**: a detector that cannot hear must never be the thing that cuts someone off. Where the meter cannot run at all, the session simply is not stopped by silence.
- **A mic capturing nothing no longer reads as "could not hear you clearly".** Whether any sound reached the browser is the one fact separating a dead or muted input from words that could not be made out, and both were the same sentence. A stream is now opened on both paths — the browser-recogniser path opens one purely to meter, since without it that path is blind — and the message says which: no sound reaching the mic (check the input device, or whether another app has it) versus the mic working but nothing transcribable.

### Changed
- **The waveform on the mic button rides the real input level instead of animating on its own.** A decorative animation looks identical whether the browser is capturing a voice or capturing silence — which is exactly the question someone has when the mic "isn't working". The bars now move with what the mic hears, so a dead input is visible in the first second rather than inferred from a failure five seconds later.

### Added
- **`/voice-check` — a public mic self-check.** Voice can fail at five separate places and every one of them reached the agent as the same sentence. The page runs each stage in order and shows which one stopped: browser support, mic permission, whether any sound is arriving (with a live level meter), whether this environment has server transcription, and whether the browser's own recogniser can reach its speech service. Public on purpose — it reads no account data, and the people who need it are the ones a broken mic is blocking.

### Changed
- **Gii's mic is tap-to-start, tap-again-to-send.** Holding was the earlier design and it failed the way a hold always does on a desktop composer: a tap is what people actually do, and the ~200 ms it lasts gives a recogniser nothing to work with — so every attempt came back "could not hear you clearly", which is exactly what the recogniser had been told. The button is now a toggle, and the session ends itself after **5 seconds of silence** so a forgotten mic closes rather than listening to an empty room. Silence is measured from the audio itself on the server path (a Web Audio analyser on the recording stream — the words only arrive after the upload, so there is no transcript to time against) and from transcript activity on the browser path. A 2-minute cap bounds a session in a room too noisy for the silence watch to trip.
- `onPointerLeave` no longer ends the session — under a toggle, moving the pointer off the button is not a decision to stop. The mic is disabled only while a transcript is settling, so a second tap can never race the first.
- The browser recogniser runs in `continuous` mode now that a session spans pauses. It is still restarted when Chrome ends it on its own, and text finalised by a pass is committed before the next one starts, so a restart never drops a word.

### Added
- **"Voice recognition could not be reached" — a distinct message for a recogniser that cannot reach its speech service.** Chrome's recogniser is Google's, over the network; it reporting `network` is a different fact from it hearing nothing, and telling an agent to "try again" when the service is unreachable just sends them round the same loop.

### Fixed
- **Holding Gii's mic recorded audio nothing could transcribe, then told the agent to type instead.** The hold-to-talk path uploads the clip to the API for server ASR, and the API only has an ASR on environments carrying a Deepgram/OpenAI key — so on a deploy without one, every press ran the full record → upload → 503 round trip and ended in "Voice transcription is not available on this server yet". The mic was doing exactly what it was built to do and still failed every time. The browser's own recogniser now stands behind the server, and the choice is made **before** recording, because the two capture differently and there is no second chance once someone has finished speaking: server available → record and upload; server unavailable → recognise locally, with no pointless upload; probe unreachable → run both and prefer the server's answer. The only remaining failure is neither being available, and it is now reported on the press rather than after the sentence.
- **A mis-tap, a silent hold and a failed call no longer share one message.** Too short to be speech, heard nothing, could not reach the server, and nothing on this environment can transcribe are four different things for an agent to do something about; they were one line. All of the mic's wording now lives in `VOICE_ERROR` in `constants/voice-input.ts`.
- **A blocked recorder no longer kills a press the local recogniser could have finished.** `getUserMedia` failing while the browser recogniser is already listening drops the upload half and keeps listening, instead of ending the hold on a permission error that only applied to one of the two paths.

### Added
- `lib/gii-browser-speech.ts` — the fallback recogniser, restarted per utterance because Chrome ends a session on its own after a pause. Deliberately silent: every failure inside it surfaces as an empty transcript so the caller decides what the agent is told. It also restores the live text in the composer while speaking, which the server path cannot show until the clip is uploaded.
- The Gii panel asks `GET /agent/gii/voice-status` once when it opens (`primeGiiVoiceStatus`) and remembers the answer, so the first mic press already knows which way to record. A 503 or 404 mid-session updates it in place — an API that predates the endpoint reads as "no server ASR", which is correct.

## 2026-07-30

### Fixed
- **Workflow email printed its HTML in message threads and notifications.** The API composes conversation and notification bodies as *email* bodies — plain text plus an inline portal CTA button appended at send time — so a maintenance letter mirrored into a thread ended, under "Kind regards, CROSSUB Maintenance", with a raw `<p style="margin:16px 0;"><a href="…" class="crossub-email-cta" style="display:inline-block;padding:12px 20px;background:#10b981;…">Open Tenant (Mobile)</a></p>`. This app renders text, not HTML. Bodies now pass through `toPlainTextBody` in `agent-mappers.ts` before they reach a screen — thread messages, the inbox preview, and notification bodies — which covers the thread bubbles, the property chat dialog's email pane and the live notification alert, since all of those read the mapped view-model. The staff console showed the same defect on the same case (MR-00112).
- The portal CTA is dropped rather than converted: it is always a button to a role app's *root*, carrying no per-recipient token and nothing an agent reading the thread can act on. Every other link keeps its address as `label (url)` — a one-job upload link or a document link is the whole point of the message it sits in.

### Added
- `lib/message-body.ts` + `constants/email-body.ts`, ported from the tenant app (which has had this conversion all along) so the two apps behave identically. Verified against the exact MR-00112 body.

### Changed
- **A rejected case now reports "Tenant rejected" as its status, not "In progress".** The API stopped closing these — a refusal parks the case, because the fault is still unrepaired and only who pays is contested — so the row keeps an active Prisma status (`SCHEDULED`) and the label mapped straight to "In progress". That said no work was progressing and flatly contradicted the Tenant rejected badge sitting on the same row. Assigned once in `mapAgentMaintenance` (`isOpenTenantRejectedCase`), so every table, filter, property job list and KPI that reads `status` agrees without repeating the check.
- Consequently a parked refusal moves out of **Completed** and into the open work it actually is: it appears under the In progress filter and in the property's active jobs, and the dashboard pie counts it as in-progress rather than completed. Counting a disputed, unrepaired job as done was the previous behaviour.
- Scoped to cases the API is holding open. Refusals answered before that change genuinely closed (`COMPLETED`), so they keep their real status and carry only the badge — the same forward-only split the staff console draws, and it keeps settled history out of the active lists.
- The Tenant rejected filter chip still matches on the tenant's recorded answer rather than status, which is now what makes it work across both eras.

## 2026-07-29

### Added
- **A tenant-responsibility case the tenant rejected now reads as "Tenant rejected" instead of one more closed job** (officer ask, demo feedback). Both answers close the case, so on status alone a tenant who accepted the charge and one who disputed it looked identical — and only one of the two can come back as a complaint or a tribunal matter. The label replaces the workflow step in the list table and the mobile cards, the row takes an amber left border and tint (ranked below needs-approval, which is live work), the case dialog leads with it instead of "Closed", and the tenant's own reason is the badge's hover title. A **Tenant rejected** filter chip was added alongside All / Needs approval / In progress / Completed; it matches on the recorded answer, since filtering on status would return every finished case.
- `lib/maintenance/tenant-rejected.ts` holds the predicate, label and tone. Deliberately not folded into the workflow step model: the stepper describes the work a case went through, and a rejection is an outcome, not a sixth step.
- `tenantResponsibilityResponse` comes straight from the contract: `@crossub-thongz/api-contract` bumped `^0.12.1` → `^0.13.0`, where the generated `AgentMaintenanceDto` carries the field. It was briefly declared as a local augmentation on `AgentMaintenance` while the API shipped ahead of the publish; that augmentation is gone, so the generated type is the single source again.
- Catching the contract up also cleared **28 pre-existing type errors** unrelated to this work (90 → 62). The app had been pinned to a contract that predated the invoice, agency-billing and tribunal-arrears DTOs, so `AgentInvoiceListItemDto`, `AgentUpdateAgencyBillingDto`, `agency.abn`/bank fields and `AgentTribunal.rentArrearsAmount` had all been resolving to `never`/missing.

### Changed
- **Maintenance now shows the real order number (`MR-00057`) instead of the synthetic `M-38019438` reference.** `trackingNumber` was built by `workflowCaseReferenceLabel`, which just strips the digits out of the row's UUID and prefixes `M-` — a number that appears nowhere else in the business. The API has carried the genuine `orderNumber` all along (`toMaintenanceRequest` emits it, and `AgentMaintenanceDto.orderNumber` is in contract 0.12.1); both mappers simply dropped it. New `maintenanceReferenceLabel(orderNumber, id)` prefers the order number and keeps the synthetic ref only for rows that predate order numbering, and both `agent-mappers` and `data/map-maintenance` now use it. The list, the mobile cards, the case dialog subtitle and every job-row helper read `trackingNumber`, so all of them follow. The ID column went 8% → 10% (address 22% → 21%) because 8% clipped the value to "MR-000…".

### Fixed
- **Clicking the blocked approve-completion checkbox now explains itself.** It sat disabled with no way to find out why — a disabled input swallows its own click events, so even the reason text below it was easy to miss. The label carries the handler and the input is `pointer-events-none` while blocked, so a tap anywhere on the row raises a toast: "Completion evidence required — the contractor has not uploaded completion photos for this job yet. This gate unlocks as soon as they arrive."
- **The "I have reviewed and approve the completion evidence" checkbox looked clickable while it was disabled.** It is disabled until the contractor uploads completion evidence — the API rejects the approval otherwise (`setAgentApprovalReceived` throws "Upload completion evidence before recording agent approval") — but the row kept `cursor-pointer` and its hover highlight, and the whole gate stayed in the highlighted call-to-action treatment (`border-primary/50 bg-primary/10`) that marks it as the agent's next action. So the one card drawing the eye was the one that could not be actioned, and clicking it did nothing with no feedback. The row now takes `cursor-not-allowed`, a muted fill and reduced opacity while blocked, the section drops to a neutral surface, and the heading text says what is missing ("The contractor has not uploaded completion evidence yet. You can approve once it arrives") instead of instructing an action that cannot be taken.
- **Nothing said the gates save themselves, so the panel read as if a save button was missing.** Ticking the checkbox writes immediately via `setMaintenanceAgentApproval` and toasts — there has never been a save step — but the only hint of that was the toast, which a blocked checkbox never reaches. The checkbox now shows an inline spinner while the write is in flight, and carries "Ticking this saves straight away — there is no separate save step" when it is actionable. The footer note was also styled like a disabled primary button (`border-primary/30 bg-primary/5`, centred text) sitting directly under the gates, which is what it was being mistaken for; it is now plainly a dashed note and states that each gate saves as it is completed.

## 2026-07-24

### Removed
- The Open / Message / Call result cards under Gii's answers. They came from `searchAgentSystem`, a local sweep that ran on every turn and matched the raw query text against every address, tracking number and status the provider held — so one mention of a property pinned that property's repairs, inspections, rent reviews, end-leasing case and message threads underneath the reply, up to twelve cards. Worse, they were rendered after the entire transcript rather than under the turn that produced them, and `latestResults` walked backwards to the most recent line that had any: once matched they stayed at the bottom of the panel and re-attached themselves to whatever Gii said next, so a one-line "email sent to the tenant" arrived under a wall of cards for an address mentioned several turns earlier. They existed to stop the panel feeling dead while the old template-string `buildGiiReply` caught up; Gii answers for itself now, and the header search is where a search belongs. `ChatLine.results`, `latestResults`, `openSearchResult`, `openMessage` and `callContact` go with them. The chain behind them goes too: `lib/agent-system-search.ts` is deleted outright (`searchAgentSystem`, `SystemSearchResult`, `SearchData`), and with the type gone so is `searchResultToJobRow` in `portfolio-case-dialog.ts`, its only consumer. Nothing else referenced any of it. 352 lines removed against 14 added; every job-row helper the mapper used is still called from elsewhere in that file, so no import was orphaned.

### Fixed
- **Properties page crashed with "AlertCircle is not defined."** The red incomplete-property pill added earlier today used `AlertCircle` in `components/agent/property-list-table.tsx` without importing it, so every render of the Property list threw and the error boundary swallowed the whole page. Icon is now imported. Three more missing imports of the same shape were found by type-checking and fixed before they could bite: `workflowCaseReferenceLabel` in `app/vacating/page.tsx` (would have crashed End leasing for any user with an active case), `inspectionReferenceLabel` in `components/inspections/create-inspection-wizard.tsx` (crash on the outgoing-inspection fallback path), and `fileToBase64WithProgress` in `components/providers/agent-data-provider.tsx` (crash on message attachment upload). `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, so none of these failed the build — run `npx tsc --noEmit | grep TS2304` in `apps/portal` to catch this class before deploying.
- Gii's mic no longer cuts off the last word. Releasing the button called `SpeechRecognition.stop()` immediately, which closes the utterance on the spot; the recogniser now stays open for a 500 ms buffer (`VOICE_STOP_BUFFER_MS`, `constants/voice-input.ts`) while the waveform settles, and pressing again inside that window cancels the pending stop and continues the same utterance instead of discarding it. Leaving the panel mid-utterance now aborts the recogniser and clears the pending timer.

### Changed
- The mic button flips to a **red animated waveform** while listening, replacing the green button with a `MicOff` glyph. Three phases — idle (green mic), listening (red gradient, four staggered bars, expanding pulse ring, "Listening… release when done"), wrapping up (bars settle over the release buffer, "Got that — finishing up…"). New `@keyframes voice-wave` / `voice-wave-settle` / `voice-pulse-ring` in `app/globals.css`, with `prefers-reduced-motion` honoured. Requested by the boss — the listening state was previously hard to see.
- An incomplete property now reads as a **red alert** in the Property list, not an amber "Draft — resume" chip: red pill, `AlertCircle` icon, "Incomplete — finish setup". Requested by the boss ("这个房源挂着一个红色感叹号"). The underlying state is unchanged — still `registryIntakeComplete === false`, still routing the row to the resume flow — so properties Gii creates from an address alone surface here automatically.
- App icon no longer fills its tile. The source mark ran edge-to-edge (~84% of its canvas), which is what made the installed icon read as oversized; it is now trimmed to its true bounding box and re-placed centred at 66% on transparent 192/512 tiles, with a white-plated `apple-touch-icon` (iOS flattens transparency to black) and a 52% `icon-maskable-512` inside Android's circular safe zone. Also fixes the manifest, which declared one 754px file as both `192x192` and `512x512` and marked it `maskable`, so Android was cropping an already-edge-to-edge mark. `layout.tsx` now declares the real per-size icons. Requested by the boss ("图标太大了，缩小一些").
- Gii presents itself as an **Account Manager**, not a Property Manager — panel subtitle, mobile FAB label, property-scoped greeting, and the "Ask Gii, your …" prompt headers. Requested by the boss ("GII 不是 property manager 是 account manager"). Copy-only; the leasing workflow's own "Property Manager" actor label is a different concept and is unchanged.

## 2026-07-22

### Changed
- On a property, Gii's panel now opens with that property's **jobs in progress** (count + list), not the smaller need-action subset. It shows the same "Jobs in progress" set the property Overview tab renders — maintenance, inspections, rent reviews, leasing, tribunal, vacating and accounting cases — and tapping any row opens that case in the portfolio dialog. Greeting reads "… N jobs in progress here — tap any to open." New shared pure selector `lib/gii-property-jobs.ts` (`selectPropertyInProgressJobs`) assembles the rows from the provider's portfolio-wide arrays exactly as `app/properties/[id]/page.tsx` slices them, so the panel and the Overview tab can never disagree on what jobs a property has; new `components/agent/gii-property-jobs-card.tsx` renders them and `constants/property-jobs.ts` holds the per-kind icon/label. Portfolio scope (no property) is unchanged — still the need-action briefing. Requested by Justin. Client-only; no backend or contract change.

## 2026-07-19

### Changed
- Gii's proactive briefing now greets the agent **by name** with a warmer tone. `buildGiiBriefing` (`lib/gii-briefing.ts`) takes an optional `agentName` and leads with "Good morning, {name} 👋 …", falling back to the plain salutation when no name is on file; `GiiAssistant` passes the signed-in agent's first name from `useAuth()`. The empty state reads "You're all caught up — nothing needs you right now. Enjoy the calm." (`constants/gii-briefing.ts`), instead of the flat "nothing needs action right now." Requested by the boss ("add a greeting with a bit of emotional value"). Counts and rows still come from the provider's data, never the model.

## 2026-07-18

### Added
- Gii briefing rows are conversational (Phase 2). Each row gains an "Ask Gii" action alongside "Open" — `components/agent/gii-briefing-card.tsx` takes an `onAsk` callback and renders per-row Ask Gii / Open buttons; `gii-assistant.tsx` wires `onAsk` through `runQuery`, seeding a natural question about that case ("Give me an update on {address} — {label}."). The backend resolves the property and answers from the new `list_actionable_cases` tool, so tapping Ask Gii on the rent-review / maintenance / inspection rows starts a real conversation rather than only deep-linking.
- Gii opens with a proactive briefing. When the Gii panel opens onto an empty thread it now greets the agent and lists today's actionable cases instead of a blank "Ask Gii anything" — new `components/agent/gii-briefing-card.tsx` renders the list (greeting + count, priority-sorted rows with a category icon, address and an Open deep-link, a one-line group summary that leads by priority, and a "View all" footer to `/tasks`). The list and every count come from the data the provider already holds (`needActionItems` / `needActionGroups`), never the model — the same discipline as the vacate card. New pure selector `lib/gii-briefing.ts` (`buildGiiBriefing(items, groups, now)`, with `now` injected so it stays testable) and `constants/gii-briefing.ts` (greeting bands, priority rank, shared category-icon map, group nouns). Wired in `gii-assistant.tsx` via a `briefing` field on `ChatLine` and an on-open effect guarded on `lines.length === 0` (never clobbers a live conversation) and `!data.loading` (waits for the first load rather than flashing "all caught up"); fires for both the always-open desktop panel and the mobile modal. Rows are Open-only for now — conversational "Ask Gii" on each row is the next phase. No backend or contract change.

### Changed
- `components/agent/dashboard-need-action-preview.tsx` imports the shared `CATEGORY_ICON` from `constants/gii-briefing.ts` instead of its own copy, so the dashboard preview and the Gii briefing render category icons from one source.

## 2026-07-17

### Added
- Gii answers from the real assistant. `components/agent/gii-assistant.tsx` now posts the conversation to `POST /api/v1/agent/gii/chat` via the new `lib/crossub-api/gii-client.ts` (typed off `components['schemas']['GiiChatResponseDto']` from `@crossub-thongz/api-contract@0.12.0` — no hand-rolled types), and renders the vacate breakdown in the new `components/agent/gii-assessment-card.tsx`: it classifies a tenant move-out as a break lease / end-of-fixed-term / periodic notice and shows days occupied + remaining + percent of term, the NSW break fee with its band, the daily rate, and rent owed — each money line with its working (`2 wks × $1,000.00`, `$1,000.00 ÷ 7`) because every figure comes from the server's deterministic engine, never from the model. A turn now runs both paths at once: `searchAgentSystem()` renders its Open/Message/Call result cards instantly from data the provider already holds, while the assistant's reply replaces a `Thinking…` placeholder when it lands. `ChatLine` gains `assessment` / `lodgedRef` / `pending`; the transcript (capped at 20 turns) is resent each turn with a `context` echoing the last assessment's `propertyId`, since Gii is stateless server-side and would otherwise re-ask for an address it was already given. Line ids are now a monotonic counter — `Date.now()` collided when two lines were pushed in the same tick. The message list scrolls to the newest entry, which it did not before.

### Changed
- `apps/portal/package.json` pins `@crossub-thongz/api-contract` to `^0.12.0` (from `^0.8.0` — a caret on a `0.x` pins the minor, so the old pin could never resolve the Gii paths). Requires 0.12.0 to be published from `crossub_web` (Actions → `api-contract` → run with `publish` checked) before `pnpm install` will resolve.

### Removed
- `buildGiiReply()` from `lib/agent-system-search.ts` — the template string that impersonated a reply ("Found 3 results in property, maintenance…"). Gii's answers are the model's now. `searchAgentSystem()` stays: it still powers the instant, offline result cards.

## 2026-07-04

### Changed
- Leasing workflow hydrates key-collection state from `GET /agent/properties/{propertyId}/key-collection` on open (live properties), so the onboarding step card shows server time/location/status after refresh — not just the offline seed.
- `KeyCollectionForm` pushes API responses back into the leasing store via `applyKeyCollectionFromApi` after save/report submit; location is shown on the step card.
- Tenant accounts page refetches `GET /agent/tenants` on window focus so newly provisioned tenants appear when returning from the create flow.

## 2026-07-03

### Added
- `fetchAgentTenants` / `submitKeyCollectionReport` / `uploadKeyCollectionPhoto` raw fetchers in `lib/crossub-api/agent-client.ts` (backend routes live; api-contract publish still pending) + `AgentTenantAccount`, `AgentKeyCollectionReport(Input)` types; `AgentKeyCollection` extended with `photos` / `report`.
- Handover report section on `KeyCollectionForm` (live properties only): checklist counts (keys / entry door / window-sliding / fobs / remotes / mailbox / others), tag number, proof-photo upload (base64 → R2 via `POST /agent/properties/{propertyId}/key-collection/photos/upload`, thumbnails shown), and submit via `POST …/key-collection/report`; a submitted report shows its date and can be resubmitted.
- `recordFromServerTenant` + `mergeProvisionedTenantRecords` in `lib/provisioned-tenant-records.ts` — server rows are the source of truth for existence/status; device-local records contribute the password (never returned by the API) and rows the server can't attribute yet.

### Changed
- The Tenant accounts page (`app/tenants`) now hydrates from `GET /api/v1/agent/tenants` (agency-scoped, newest first) and merges with the device-local provisioned store, so the list survives a new device or cleared browser data. Falls back silently to local-only when the API is unreachable.

### Added
- Agencies / clients screen — the final slice of the agent zero-mock plan (Phase D), taking the agent app fully off mock. New `app/agencies/page.tsx` (list — search + status `FilterChips` over the live agencies) and `app/agencies/[id]/page.tsx` (detail — client contact + its properties grouped from the live `properties` by `agencyId`, with occupied/vacant tallies), plus `components/agent/agency-list-card.tsx` (mirrors `property-list-card`; status badge by `AgencyStatus`). New `mapAgentAgencies` in `agent-mappers.ts`, `Agency` view-model + optional `agencyId` on `Property` in `lib/types.ts`, `AGENCY_STATUS` in `constants/api-enums.ts`, `AGENCIES` route + `agencyDetail()` in `constants/routes.ts`, and an Agencies entry in `MORE_NAV`. A small `AGENCIES` demo seed (and `agencyId` tags on the demo properties) keep offline mode coherent.
- `lib/crossub-api/agent-client.ts` — `fetchMessageThreads` / `replyToThread` / `createThread` typed fetchers for the new `/api/v1/agent/messages` facade; `fetchNotifications` / `markNotificationRead` / `markAllNotificationsRead` for `/api/v1/agent/notifications`; `fetchDocuments` / `uploadDocument` for `/api/v1/agent/documents`.
- `lib/crossub-api/agent-mappers.ts` — `mapAgentMessages(dtos, properties, agentId)` (fills the thread parties from the live `properties`; `taskType`/`messageCategory` from `department`, `relatedCaseId` from `caseId`; mentions stay client-side) + `messageCategoryToDepartment`; `mapAgentNotifications(dtos)` (type lower-cased to the view union, `source: 'api'`, view-only fields defaulted); `mapAgentDocuments(dtos)` (category passthrough; `href`/`downloadUrl` = the file URL; null property → 'Portfolio'). New `COMM_DEPARTMENT` / `COMM_CHANNEL` / `AGENT_NOTIFICATION_TYPE` / `DOCUMENT_CATEGORY` enum mirrors in `constants/api-enums.ts`.

### Changed
- Bumped `@crossub-thongz/api-contract` to `^0.8.0` and reinstalled, so the app now resolves the **published** contract from GitHub Packages (was a locally-linked 0.2.0 store copy). 0.8.0 ships the full agent facade surface (messages, notifications, documents, agencies) and types the `AgentAgencyResponseDto` contact fields `string | null` (were `string | {}`); the defensive `asString` guard in `mapAgentAgencies` still holds either way. tsc unchanged (6 pre-existing baseline errors, zero new).
- `AgentDataProvider` now exposes `agencies` from the live `GET /api/v1/agent/agencies` (loaded via the same `Promise.allSettled` batch as messages/notifications/documents, so each degrades independently); `propertyCount` is derived from the live `properties` grouped by `agencyId` (no extra fetch), and offline falls back to the demo `AGENCIES` seed filtered to the visible properties. `mapAgentProperty` now carries `agencyId`. With this, **every agent screen renders live data — the agent app is fully off mock** (5th of 5 mobile apps migrated, after landlord/tenant/contractor/inspector).
- Messages now render from the live agent facade instead of the `MESSAGE_THREADS` demo seed: `AgentDataProvider.refresh()` loads message threads (independently of the portfolio, so a messaging hiccup never blanks it) and the `messages` memo reconciles optimistic store threads against the server. `sendMessage` is repointed to the API — replies to a persisted thread hit `POST .../reply`; a first message on an optimistic thread persists it via `POST /agent/messages` and is promoted onto its server content (keeping the local id so an open detail route stays valid). Offline falls back to the device-local optimistic store. New optional `MessageThread.serverThreadId` carries the persisted thread id.
- Notifications now render from the live agent facade instead of the `NOTIFICATIONS` demo seed: `refresh()` loads them (via `Promise.allSettled` alongside messages, so either degrades to its demo seed independently), and `markNotificationRead` / `markAllNotificationsRead` are repointed to the API (optimistic `readIds` overlay + `refresh()` reconciles). The notifications screen is unchanged.
- Documents now render from the live agent facade instead of the `DOCUMENTS` demo seed (loaded via `Promise.allSettled` alongside messages/notifications). `uploadDocument` is repointed to the API: it reads the File as base64, resolves the chosen address back to a managed property id (omitted → a portfolio-level doc), `POST`s it (→ R2 + `PortalDocument`), and `refresh()` surfaces it. Offline still falls back to the device-local metadata-only mock. The Reports screen is unchanged.

### Added
- `lib/crossub-api/agent-mappers.ts` — 9 pure DTO→view-model adapters for the agent facade (properties + inspections, maintenance, rent reviews, vacating, tenant selections, leasing, accounting, tribunal); `constants/api-enums.ts` mirroring the API's Prisma enums; `fetchPortfolio` / `approveMaintenance` / `declineMaintenance` typed fetchers in `agent-client.ts`.

### Changed
- The agent portal renders live data from the enriched `/api/v1/agent/properties` + `/api/v1/agent/portfolio` facades through `AgentDataProvider` — properties plus all 8 operational domains, with a per-fetch fallback to demo seeds and zero screen-component changes. The keystone `properties` (and every property-scoped domain) is now keyed by real ids.
- Maintenance quote approve/decline now drive the real `/api/v1/agent/maintenance/{id}/approve|decline` state machine (`QUOTING → SCHEDULED|OPEN`) instead of the staff in-memory `/maintenance/*` store; `maintenance/[id]` renders the workspace from the facade view-model.
- Bumped `@crossub-thongz/api-contract` to `^0.3.0` (new agent facade types).
- Tenant provisioning now calls the CROSSUB API (`POST /api/v1/agent/tenants`) through this app's own same-origin proxy, carrying the signed-in Account Manager's session cookie — instead of posting cross-origin to the tenant app's account store. `lib/tenant-provisioning.ts` rewritten onto the typed `@crossub-thongz/api-contract` client (bumped to `^0.2.0`; `crossub.POST('/agent/tenants')`); `NEXT_PUBLIC_TENANT_APP_URL` is no longer used.
