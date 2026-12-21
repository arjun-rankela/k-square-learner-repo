# The sort: Meridian's claims process, step by step

For every step of the REAL process (what the log shows, not the procedure document), decide what it becomes.
Sort in this order, and stop at the first answer that fits:

1. **Delete:** do we need this step at all?
2. **Plain code:** can a simple rule or a form do it, the same way every time?
3. **AI:** does it need reading or judgement on messy text, where a small mistake can be caught?
4. **Person:** does it need a human decision, or does someone need to be accountable?

Queries 2 and 3 do not split Assessment or Supervisor approval in two: use the same numbers for both of their rows.

| Step (from the log) | Work today (min) | Wait before it today (min) | Becomes: delete / code / AI / person | Why, in one line |
|---|---:|---:|---|---|
| Data entry | 17 | 20 | delete | Reuse information already entered by the customer instead of typing it again. |
| Policy check | 14 | 4 | code | Check policy dates and fixed coverage rules automatically; send unclear cases to a handler. |
| Document check | 8 | 664 | code | Compare a verified attachment list against required documents for the claim type; flag unclear content for review. |
| Request missing documents | 6 | 2 | code | Send a standard request listing the missing documents. |
| Assessment: reading the documents | 18 | 25 | AI | Extract amounts, summarize messy text and flag issues for the handler. |
| Assessment: deciding the amount | 18 | 25 | person | A handler must verify the evidence and be accountable for the payment decision. |
| Supervisor approval, claims up to Rs 1 lakh | 4 | 44 | delete | The procedure already allows the handler to approve these claims. |
| Supervisor approval, claims above Rs 1 lakh | 4 | 44 | person | A supervisor must make and own the approval decision. |
| Payment instruction | 5 | 8 | code | Generate and send the payment instruction only after the required approval. |
| Customer letter | 9 | 6 | code | Generate a standard letter from the recorded decision. |

**Note:** The timings are the rounded averages from queries 2 and 3. Document check's 664-minute average includes claims delayed by missing documents. Assessment and supervisor rows intentionally repeat their respective averages, as the log does not split them.
