# Decision: what we will solve for Meridian Mutual

1. **The business problem, in one sentence:** Claims take too long because of excessive waiting, missing documents, duplicate data entry and unnecessary supervisor approvals.

2. **Today (the baseline, from the log):**
   - A claim without missing documents (query 4) takes **193 minutes** in total, of which **77 minutes** are work and **116 minutes** are waiting.
   - The longest wait in query 3, excluding Document check, is before **Sent back by supervisor (about 45 minutes)**. Regular Supervisor approval follows at about 44 minutes. Query 3 reports averages over the full log.
   - **44 of 200 claims** went round the missing-documents loop and took about **64.5 hours** each (query 5).
   - The supervisor signed **166 claims** of Rs 1 lakh or less, which the procedure says do not need a supervisor (query 6).

3. **The new process (to-be), in 3 to 5 lines:**
   - Remove duplicate data entry and unnecessary supervisor approvals.
   - Use plain code for document checklists, missing-document requests and the existing Rs 1 lakh approval threshold.
   - Use AI to summarize documents, extract information and flag issues for review.
   - Keep coverage, assessment and approval decisions with authorized people; record payment only after Finance confirms it.

4. **How we will know it worked:** Measure the average total elapsed time of claims without missing documents again, using query 4's baseline of **193 minutes**. Query 8 estimates **111 minutes** after the changes (42% reduction), but actual improvement must be measured after rollout.
