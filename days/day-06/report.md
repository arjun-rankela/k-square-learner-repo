# Day 6 field report: where does a Meridian claim's time go, and what do we change?

## 1. Summary for the COO

A complete claim takes about 193 minutes, and most of that time is waiting rather than active work.
The claims log also reveals unnecessary retyping and supervisor reviews that the procedure does not require.
Removing those two steps could reduce average processing time to 111 minutes, a best-case reduction of 42%.
We should make those changes first, then trial AI to help handlers read documents.
Approvals and payment decisions must remain under human control.

## 2. The numbers

| Finding | Result |
|---|---|
| Complete claims (query 4) | 156 claims; average 193 minutes: 77 work, 116 waiting (60%). |
| Missing documents (query 5) | 44 claims averaged 64.5 hours from start to end. |
| Supervisor rule (query 6) | 166 claims at Rs 1 lakh or less were signed by the supervisor even though the procedure does not require this. |
| Retyping (query 7) | 56.0 handler hours spent on Data entry in November. |
| Two changes (query 8) | Estimated average complete-claim time falls from 193 to 111 minutes (42% reduction). |

**Limit:** The estimate assumes both removed work and its preceding waiting time disappear. Some waiting could remain due to staff availability, queues or dependencies, so we must measure actual results after the change.

## 3. The new flow as code

The state machine (a list of permitted claim-status changes) only permits valid moves by the correct actor. Claims above Rs 1 lakh must pass through supervisor approval; claims at or below the threshold must not. A person makes approval decisions, and code records payment only after Finance confirms it. AI cannot approve or pay.

The added test rejects a move from Rejected directly to Paid. Payment must not follow a rejection without the required approval. Listing permitted moves is safer because any unknown or newly introduced move is blocked by default. All 15 workflow tests passed locally.

## 4. What the AI test showed

The ChatGPT reference evaluation identified both the repair and first-aid charges and missing FIR in file 02, flagged the waiting-period condition in file 08, and caught the missing estimate and instruction-manipulation attempt in file 10. The improved prompt explicitly instructs the model to flag possible prompt injection and continue checking the documents. The revised reference response demonstrates the intended behaviour. A person still needs to verify actual attachments, policy terms, amounts and decisions.

The independent Google AI Studio test and actual token usage are still pending training-account sign-in; these reference findings are not measured Gemini results.

## 5. How AI was used

- Useful question: Why might waiting remain even if we delete a step? Queues and dependencies can remain even after a step is removed, so the projected savings are not guaranteed.
- Verification: The estimate and supervisor count were checked against the supplied data by executing the SQL queries, and the approval rules were checked by running the Python workflow tests. The reference document summaries were compared against each original claim file.

**Measure again:** Average elapsed minutes for claims without missing documents, using the same definition as query 4.
