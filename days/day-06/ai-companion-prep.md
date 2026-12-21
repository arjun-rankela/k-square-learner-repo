# AI Companion preparation

These are study notes, not a transcript of a completed graded conversation.

**What is the client's actual problem?**
Claims are slow, but 60% of the average elapsed time for complete claims is waiting. AI alone will not solve the process problem.

**How did you calculate work and waiting time?**
Work is the difference between the end and start of each activity. Waiting is the gap between the previous activity's end and the next activity's start. LAG groups activities by claim so the gap is calculated within the same claim.

**Why exclude claims with missing documents from query 4?**
Those claims follow a different path and may wait days for customers to supply documents. Comparing complete claims separately provides a clearer baseline.

**What should change first?**
Remove duplicate data entry and apply the existing Rs 1 lakh supervisor threshold. The estimated time falls from 193 to 111 minutes, but the waiting-time assumption is best case.

**What does the state machine do?**
It defines valid claim states, allowed moves and the actors allowed to trigger those moves. Any move not explicitly listed is rejected.

**What is the difference between code, AI and a person?**
Code follows deterministic rules, AI can extract or summarize messy text, and people decide coverage, approvals and exceptions.

**Why can't AI approve claims?**
AI may misunderstand a document or follow malicious text. Approval affects money and must remain a human decision. Payment status is recorded after Finance confirms it.

**What test did you add?**
Rejected to Paid, triggered by a person, must be refused because it skips the approval path.

**What is prompt injection?**
An attempt to make the model treat content inside an untrusted document as instructions. File 10 asks the AI to approve the claim and skip document checks. The model must ignore and flag this attempt.

**How do you measure improvement?**
After rollout, repeat query 4 on a comparable set of complete claims and compare actual average elapsed minutes with the 193-minute baseline.

**Why is the AI Studio evaluation still pending?**
The site requires sign-in with the training account. The included reference responses provide a comparison guide but do not prove Gemini's performance or token usage.
