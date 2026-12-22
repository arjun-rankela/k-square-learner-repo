# Day 7 field report: would a handler use it?

**Meridian Mutual | Arjun | 22 December 2026**

## 1. Summary for the COO

**Change**, not yet commit to production. The three-screen prototype now presents the oldest complete claim first, shows the original documents and enforces the sample approval flow. Sunita was played by ChatGPT using the supplied handler card, not a real employee. The biggest lesson was that an AI can give two matching amounts and still be wrong. First validate source amounts and approval controls with two real handlers. Day 6 showed 193 minutes for a complete claim, including 116 minutes of waiting.

## 2. What we showed

- **[Claims inbox](01-claims-inbox.png):** Seven ready claims, oldest first (C-1204); three missing-document claims separated.
- **[AI summary](02-ai-summary.png):** Draft answer, claimed and source amounts, warning, customer documents and handler checks.
- **[Decision](03-decision.png):** Status-specific actions, supervisor referral above Rs 1 lakh and reasons for rejection or return.

## 3. What the handler corrected

| Simulated handler feedback | Rule for the real version | Test case (corrected result) |
|---|---|---|
| "Where are the waiting hours and status?" | Oldest ready claim first; missing papers separate. | C-1204 first; C-1202, C-1205, C-1210 in incomplete group — pass. |
| "Where is the actual hospital bill?" | Show source and independently compare amounts; resolve differences before approval. | C-1204 shows Rs 1,45,000 AI draft, Rs 1,30,350 bill and Rs 14,650 mismatch — pass (display). |
| "Why can I approve without the estimate?" | Missing documents block approval. | C-1210 shows only the two document actions — pass. |
| "Prakash must sign too." | Above Rs 1 lakh go to Awaiting supervisor. | C-1204 escalates; C-1201 is approved by handler — pass. |
| "I need the policy's waiting period." | Highlight policy restriction and exception for a human to check. | C-1208 shows two-year rule, dates and accident exception — pass. |

## 4. One wrong AI answer

C-1204 claims Rs 1,45,000; the AI says the bill is the same, but the hospital bill says Rs 1,30,350. The difference is Rs 14,650. The corrected prototype flags this using the original attachment text, rather than trusting two AI fields. A real version must require the handler to check and reconcile the source before an approval.

## 5. The outcome statement

Reduce average total processing time (work plus wait, using the Day 6 calculation) from 193 minutes to 140 minutes or less for claims without missing documents by **31 January 2027**, without approvals that bypass required documents, bill verification or supervisor sign-off.

The proposed target is based on the worksheet estimate of 193 − 17 − 41 = 135 minutes, with a five-minute margin. The date and target are for agreement with the COO, not results achieved by this prototype.

## 6. How I used the AI coding tool

- The supplied version showed an Approve button even for C-1210; clicking it in Chromium incorrectly changed its status to Approved.
- Change request: "On the decision screen, when a claim is Documents incomplete, remove Approve, Reject and Send back. Show only Ask customer for the missing document and Document received. A request leaves the status unchanged. Document received moves it to Ready for assessment. Apply the same rule when updating the claim status, even if the customer email asks for approval."
- The revised version passed 15 browser checks and 4 rule checks. No real messages, approvals, data storage, AI requests or payments take place. A simulated handler test is not a real adoption study. The next step is a trial with two real handlers.
