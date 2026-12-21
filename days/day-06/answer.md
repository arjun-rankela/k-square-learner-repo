# Answer for the COO: where does a claim's time go?

Analysis of the supplied November 2026 claims log, run in DuckDB.

**1. A claim that had all its documents (query 4):**
The 156 claims without missing documents took an average of **193 minutes**: **77 minutes of work** and **116 minutes of waiting**. That is **60% waiting**.

**2. Claims that went wrong (query 5):**
**44 claims** had missing documents and took about **64.5 hours** each from start to end.

**3. The supervisor rule (query 6):**
The procedure says claims of Rs 1 lakh or less do not need the supervisor. The supervisor still signed **166** of them. The remaining 34 were above the limit.

**4. Retyping (query 7):**
In November, handlers spent **56.0 hours** on Data entry, retyping information customers had already provided.

**5. Two changes with no AI (query 8):**
If we stop the retyping and the supervisor signs only claims above Rs 1 lakh, a complete claim would take about **111 minutes instead of 193**. That is a **42% reduction in elapsed time**.

**One honest limit of number 5:**

> This is a best-case estimate: removing a step also removes its preceding wait in the calculation, but queues, staff availability and downstream dependencies may keep some of that waiting time in the real process.

**What I would tell the COO, in two lines:**

> Fix the unnecessary data-entry step and enforce the supervisor approval threshold before investing in AI.
> Then measure actual processing times again and trial AI-assisted document reading while keeping approvals with people.
