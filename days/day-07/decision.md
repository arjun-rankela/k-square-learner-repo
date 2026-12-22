# Decision: commit, change or stop

**Recommendation: CHANGE.** Continue with a small, controlled trial only after the source amount checks and approval protections are verified by two real handlers; do not deploy to live claims yet.

## 1. What the handler showed us

- The corrected queue puts the oldest complete claim, C-1204, first and keeps the three incomplete claims separate.
- The corrected decision screen routes claims above Rs 1 lakh to Prakash and stops approval while a document is missing.
- Change first: reconcile the amount with the original bill before a real approval; C-1204's AI draft is Rs 14,650 too high relative to the source bill. The demo highlights the discrepancy, but does not collect a corrected amount or enforce genuine reconciliation.

The handler was an AI simulation. These observations are not evidence that real staff will adopt the system.

## 2. Three checks before we spend money

| Check | Answer / next step |
|---|---|
| Is faster claims handling one of the top five priorities? | Not confirmed. Ask the COO to confirm that turnaround time is a top-five business priority. |
| Can the COO approve the supervisor rule? | Ask the COO and the claims governance/risk owner to confirm decision authority and the Rs 1 lakh threshold before rollout. |
| Are we fixing the real bottleneck? | Day 6 Query 4 showed 156 claims without missing documents averaged 77 minutes working and 116 minutes waiting: 193 minutes in total, about 60% waiting. Target retyping and avoidable supervisor waits; do not just make the form faster. |

## 3. Outcome statement

**Reduce the average total processing time (work plus wait, measured using the same Day 6 method) from 193 minutes to 140 minutes or less for claims without missing documents by 31 January 2027, without any approval that bypasses required document checks, bill verification or supervisor sign-off.**

Estimate from the Day 7 worksheet: 193 − 17 minutes saved by avoiding retyping − about 41 minutes saved from unnecessary supervisor approvals = about 135 minutes. A target of 140 leaves a small margin; it is proposed, not measured or promised by the client. The proposed date must be agreed with the COO. Monitor mean processing time and audit all pilot approvals for exceptions or missed checks. Compare like-for-like complete claims using the Day 6 calculation.

## 4. What the first real version must do

1. Show ready claims first, oldest first, and identify missing documents separately.
2. Display claimed, AI draft and independently verified source amounts with the original document; require a human to reconcile a mismatch before approval.
3. Block approval while documents are missing; above Rs 1 lakh route handler approval to the supervisor, require his sign-off, and require reasons for rejection or return. Exactly Rs 1 lakh remains within handler authority.

## 5. What is not built yet

No real AI, customer messages, document upload or extraction from images, policy/coverage engine, persistent data or audit log, authenticated roles, integrations or Finance payments. Data is made up; the source-total parser only recognizes clear totals in the sample attachment text. A status action is only simulated. Reasons are required by the interface but not stored. The supervisor screen is a demonstration, not an authenticated release of money.

**Next step:** run the same cases with two real handlers, agree the escalation policy and target date, test authenticated actions and reconciled source values, then measure the pilot using the Day 6 calculation.

**Sources:** Day 7 task and decision worksheet (193, 17 and 41 minutes; 131 of 156 complete claims at or below the limit); Day 6 notes, Query 4 work vs waiting table (77 minutes work, 116 waiting). Raw Day 6 logs were not included in the Day 7 ZIP; this is a worksheet-based estimate, not a rerun of Day 6 SQL.
