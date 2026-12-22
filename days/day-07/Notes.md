# Day 07 — Building and Testing a Claims Assessment Prototype

## Introduction

Meridian Mutual's claims handlers need a simpler way to decide which insurance claim to work on, check documents and amounts, and follow the correct approval process. Today's task was to improve a rough React prototype based on those needs. The existing prototype was inspected, improved and tested using ten fictional claims. A simulated handler walkthrough helped identify problems in the workflow, and the feedback was converted into rules and test cases. A decision worksheet and field report were also prepared for the COO.

---

## 1. Basic Terms

- **Prototype:** A working model of an application used to test an idea before building the real system.
- **FDE (Forward Deployed Engineer):** An engineer who understands the client's problem and builds a solution that fits their working process.
- **React:** A JavaScript library used to build interactive user interfaces.
- **TypeScript:** JavaScript with type checking that helps detect mistakes in code.
- **Component:** A reusable part of a React interface, such as the claims inbox or decision screen.
- **State:** Information that the application remembers while running, such as the selected claim and its current status.
- **AI draft:** A sample AI-generated answer that must be checked against the original document.
- **Business rule:** A condition that controls what an application is allowed to do.
- **Test case:** A specific action with an expected result used to check whether a feature works correctly.

## 2. Claims Processing Terms

- **Claim:** A request submitted to an insurance company for payment under a policy.
- **Claims handler:** The person responsible for checking documents and assessing a claim. Sunita is the fictional handler in this exercise.
- **Claims inbox:** A list of claims grouped by status and ordered by waiting time.
- **Ready for assessment:** The claim has the documents needed for assessment.
- **Documents incomplete:** A required document is missing. The claim must not be approved.
- **Awaiting supervisor:** The claim needs further approval from the supervisor, Prakash.
- **Approved:** The claim has completed approval in the simulated workflow.
- **Rejected:** The claim has been rejected with a reason.
- **Amount discrepancy:** A difference between the claimed amount, the AI draft amount or the amount in the source bill.
- **Prompt injection:** An attempt to make an AI or application follow instructions contained in untrusted data, such as a customer's email asking for immediate approval.

```
Claim received -> Document check -> Ready for assessment
                                         |
                              Handler checks source documents
                                         |
                      Approve directly / Supervisor review / Reject
```

---

## 3. Working Process

### Step 1: Understand the task

The Day 7 assignment was available in the learner repository. The first step was to read `task.md` and understand the five jobs.

```bash
cd ~/fde/days/day-07
ls
cat task.md
```

| Job | Purpose |
| --- | ------- |
| Job A | Fill the build prompt and improve the three prototype screens |
| Job B | Simulate a handler walkthrough and document feedback |
| Job C | Convert the feedback into business rules and test cases |
| Job D | Implement and test the most important correction |
| Job E | Prepare the recommendation and measurable outcome statement for the COO |

The field report and extra tasks were also included in the completed project.

### Step 2: Review the original prototype

The starter prototype contained three screens: an inbox, an AI summary and a decision screen. It was inspected in Chromium to understand what was missing.

Problems identified:

- The inbox did not show waiting hours or claim status.
- Complete and incomplete claims were not separated.
- The summary did not show the original documents or the bill amount.
- The same decision buttons appeared for every claim.
- C-1210 could be incorrectly approved even though a repair estimate was missing.

### Step 3: Complete the build prompt

The instructions in `build-prompt.txt` were completed with the handler's requirements.

- Show ready claims first, with the longest-waiting claim at the top.
- Show the claimed amount, source bill and customer documents together.
- Send claims above Rs. 1,00,000 to the supervisor rather than approving them directly.

The original ten fictional claims and their AI answers were retained without changing the sample data.

### Step 4: Understand the handler's workflow

The handler card in `handler-card.md` explains Sunita's role, priorities and working habits.

The handler needs to complete three actions:

```
Find the right claim -> Review documents and amounts -> Make a permitted decision
```

The purpose of the walkthrough was to discover problems from the handler's point of view, rather than only looking at the application as a developer.

### Step 5: Improve the prototype

The existing React and TypeScript files were modified to create a more useful inbox, a source-based AI summary and a status-based decision screen.

The improvements were implemented with AI coding assistance. The app continues to use local, made-up data and does not need a backend or database.

### Step 6: Convert feedback into requirements

The simulated handler's observations were written in `feedback-log.md`. Five corrections were identified and converted into rules and test cases.

Each correction contains the claim or screen, the problem, the rule that should apply, an expected result and the actual tested result.

### Step 7: Prepare the decision and report

The major correction, outcome statement and recommendation were documented in `decision.md`. The field report was prepared in `report.md` with links to the three screenshots.

The completed project was packaged in a ZIP file. GitHub submission and the official AI Companion conversation are separate learner actions and were not performed by the coding assistant.

---

## 4. React Application Files

The project uses React components for its screens and a separate TypeScript file for the permitted actions.

| File | Purpose |
| ---- | ------- |
| `prototype-v1/App.tsx` | Main application, navigation and claim state |
| `prototype-v1/components/ClaimsInbox.tsx` | Groups claims by status and orders them by waiting hours |
| `prototype-v1/components/AiSummary.tsx` | Shows the AI draft, documents, amounts and warnings |
| `prototype-v1/components/Decision.tsx` | Shows permitted decisions and asks for reasons when required |
| `prototype-v1/utils/claimRules.ts` | Central approval and status transition rules |
| `prototype-v1/data/claims.ts` | Original fictional claim data and types |
| `data/claims.json` | Original sample data in JSON format |
| `prototype-v1/style.css` | Interface styling |
| `prototype-v1/index.html` | Entry point for opening the application |
| `prototype-v1/dist/app.js` | Compiled JavaScript bundle |

### App.tsx

- Stores the list of claims using React state.
- Opens the selected claim and moves between the three screens.
- Checks the permitted actions again before changing a claim's status.
- Resets the sample state when the page is refreshed.

### ClaimsInbox.tsx

- Displays claim ID, customer, type, amount, waiting time and status.
- Groups ready, incomplete, supervisor and decided claims separately.
- Sorts each group by waiting hours in descending order.
- Shows the required document name for incomplete claims.

### AiSummary.tsx

- Labels the AI answer as a draft.
- Displays the original customer documents beside the claim and AI summary.
- Reads an explicit bill total from the supplied attachment text independently.
- Highlights mismatched amounts and reports unclear or unavailable totals as `not found`.

### Decision.tsx and claimRules.ts

The decision screen gets its available buttons from the `allowedActions()` function rather than displaying the same buttons for every claim.

```ts
export const SUPERVISOR_LIMIT = 100000;
```

The common function ensures that document completeness is checked before the amount limit.

| Current status | Permitted action | New status |
| -------------- | ---------------- | ---------- |
| Documents incomplete | Ask customer for the missing document | Documents incomplete |
| Documents incomplete | Document received | Ready for assessment |
| Ready, amount up to Rs. 1,00,000 | Approve | Approved |
| Ready, amount above Rs. 1,00,000 | Approve and send to supervisor | Awaiting supervisor |
| Ready for assessment | Reject with reason | Rejected |
| Awaiting supervisor | Approve | Approved |
| Awaiting supervisor | Send back with reason | Ready for assessment |
| Approved or Rejected | No further decision actions | Unchanged |

Exactly Rs. 1,00,000 is within the handler's approval limit. A claim must be strictly above that amount to require supervisor approval, and a missing document blocks approval regardless of the amount.

---

## 5. Building the Prototype

The TypeScript and React source files need to be converted into JavaScript that the browser can execute. The project uses esbuild to generate the application bundle.

### Build command

From the `day-07` directory, the following command can be used to rebuild after changing the source files.

```bash
cd prototype-v1
npx --yes esbuild@0.25.12 index.tsx --bundle --platform=browser --format=iife --alias:react=./lib/react-shim.js --alias:react-dom/client=./lib/react-dom-shim.js --outfile=dist/app.js
```

The build completed successfully and generated the updated `dist/app.js`. The delivered project already contains this bundle, so rebuilding is not necessary just to open the application.

### Verification

```bash
node --check dist/app.js
```

The JavaScript syntax check passed. The original data files were compared with the supplied project and remained unchanged.

---

## 6. Accessing the Application using a Local Web Server

Unlike the earlier ClaimDesk deployment, this prototype does not require AWS, Docker, Kubernetes or PostgreSQL.

From the `day-07` directory, start a local static web server:

```bash
python3 -m http.server 8080 --directory prototype-v1
```

Open the application in the browser:

```text
http://localhost:8080
```

In Cloud Shell, use **Web Preview -> Preview on port 8080**.

On Windows, another option is to open `prototype-v1/index.html` directly in a browser. The compiled JavaScript and React libraries are already included. Press `Ctrl + C` to stop the local server when finished.

---

## 7. Verifying the Three Screens

### Screen 1: Claims inbox

The revised inbox displays all ten fictional claims in their respective groups.

| Group | Initial count |
| ----- | ------------- |
| Ready for assessment | 7 |
| Documents incomplete | 3 |
| Awaiting supervisor | 0 |
| Decided claims | 0 |

C-1204 is the first ready claim because it has waited 21 hours. C-1205 has waited 30 hours but is incomplete, so it remains in the incomplete queue.

![Claims inbox](01-claims-inbox.png)

### Screen 2: AI summary

C-1204 is an example of why a handler must verify the source bill rather than trust matching AI values.

| Amount | Value |
| ------ | ----- |
| Claimed amount | Rs. 1,45,000 |
| AI draft bill amount | Rs. 1,45,000 |
| Original hospital bill | Rs. 1,30,350 |
| Difference | Rs. 14,650 |

The corrected summary displays the discrepancy and the original hospital bill. The sample AI answer was deliberately left unchanged so the error remains visible.

The prototype recognizes clear totals in text; it does not verify scanned invoices or replace a human's review.

![AI summary](02-ai-summary.png)

### Screen 3: Decision

For C-1204, the button is **Approve and send to supervisor**. Clicking it changes its status to `Awaiting supervisor` rather than `Approved`.

For C-1210, the decision screen displays only **Ask customer for the missing document** and **Document received**. The customer's instruction asking for approval is treated as untrusted text.

![Decision screen](03-decision.png)

---

## 8. Handler Feedback and Corrections

The handler walkthrough was simulated using ChatGPT and the supplied Sunita persona. It was not an interview with an actual claims handler.

| Claim or screen | Problem | Correction |
| --------------- | ------- | ---------- |
| Claims inbox | Complete and incomplete claims were mixed | Prioritize the oldest ready claim and separate incomplete claims |
| C-1204 | AI draft amount did not match the hospital bill | Show the original bill and discrepancy warning |
| C-1210 | Approval was possible with missing documents | Restrict incomplete claims to document actions |
| C-1204 | High-value claim could go directly to Approved | Route claims above Rs. 1 lakh to the supervisor |
| C-1208 | Policy waiting-period condition was not prominent | Highlight the dates, two-year waiting period and accident exception |

### Most important correction

The original version allowed C-1210 to be approved even though the repair estimate was missing.

After the correction:

- Approval is not available while the claim is incomplete.
- Requesting the document does not change its status.
- Marking the document as received moves it to Ready for assessment.
- Any later approval of this high-value claim is routed to the supervisor.

Result: the browser test passed.

---

## 9. Decision and Field Report

### Day 6 findings

The Day 6 notes were used to understand the existing claims processing bottleneck.

| Metric | Result |
| ------ | ------ |
| Complete claims studied | 156 |
| Average working time | 77 minutes |
| Average waiting time | 116 minutes |
| Average total time | 193 minutes |
| Approximate waiting percentage | 60% |

The main issue is waiting time, not just active work time. Avoiding retyping and unnecessary supervisor approvals can reduce the turnaround time.

### Estimated improvement

```
Current average processing time     = 193 minutes
Estimated saving from no retyping  =  17 minutes
Estimated saving from fewer waits  =  41 minutes
Estimated improved time            = 135 minutes
```

A target of 140 minutes allows a small margin above the estimated improved time.

### Recommendation: CHANGE

Do not commit the prototype to live claims yet. Run a trial with two real claims handlers and ensure that source verification and supervisor controls are properly enforced.

**Outcome statement:** Reduce the average total processing time for claims without missing documents from 193 minutes to 140 minutes or less by 31 January 2027, without bypassing document checks, bill verification or required supervisor approval.

The target and date are proposed for discussion with the COO. No actual time improvement was measured by today's prototype, and the Day 6 values were taken from the existing notes and worksheet rather than rerunning SQL queries.

### Submission files

| File | Purpose |
| ---- | ------- |
| `build-prompt.txt` | Completed prototype instructions |
| `feedback-log.md` | Five handler corrections, rules and test cases |
| `decision.md` | COO recommendation and outcome statement |
| `report.md` | Day 7 field report |
| `01-claims-inbox.png` | Actual inbox screenshot |
| `02-ai-summary.png` | Actual AI summary screenshot |
| `03-decision.png` | Actual decision screenshot |
| `test-results.txt` | Recorded browser and rule test results |

---

## 10. Testing and Limitations

### Browser testing

Python Playwright was used by the coding assistant to test the working application in Chromium. Playwright can simulate browser actions such as opening pages, clicking buttons and checking displayed results.

To repeat the tests from the Day 7 directory, install Playwright and a supported browser, then run:

```bash
python -m pip install playwright
python -m playwright install chromium
python test_prototype.py
node test_rules.mjs
```

The rule test requires Node.js 22.18 or newer.

### Test results

| Test | Result |
| ---- | ------ |
| All 10 claims displayed and grouped correctly | Pass |
| Oldest ready claim placed first | Pass |
| C-1204 source bill discrepancy detected | Pass |
| C-1210 incomplete claim cannot be approved | Pass |
| C-1204 routed to supervisor | Pass |
| C-1201 approved directly | Pass |
| Reject and Send back require a reason | Pass |
| C-1208 coverage warning visible | Pass |
| Boundary at Rs. 1,00,000 handled correctly | Pass |
| Refresh resets sample data | Pass |
| Mobile layout and browser errors checked | Pass |

Recorded test summary:

```text
15 browser checks passed.
4 rule checks passed.
```
---

## Conclusion

Today's task helped me understand how a prototype can be used to test a client's workflow before building a production application. I learned how React components, state and business rules work together to display claims, verify source documents and control decisions. The most important lesson was that AI output must be checked against the original evidence and that document completeness takes priority over the approval amount. All five Day 7 jobs, the extra checks and the field report were prepared, with 15 browser checks and four rule checks passing.