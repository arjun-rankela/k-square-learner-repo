# Feedback log: what the handler taught us

**Handler played by:** ChatGPT role-playing Sunita from the supplied handler card; not a real claims handler or an independent user study.  
**Version tested:** the supplied version 1 first, followed by the corrected prototype in the same folder. The original and corrected screens were opened and clicked in Chromium on 22 December 2026. The quotes below are simulated handler reactions to the observed screens.

| # | Claim and screen | What she did or said (simulated handler's words) | The rule for the real version | Test case: open, do, must happen | Result in corrected version |
|---|---|---|---|---|---|
| 1 | Inbox | "I see C-1201 first, but where are the waiting hours and the status? I cannot choose the oldest complete claim." | List ready claims before incomplete, supervisor and decided claims; within each group sort by waiting hours highest first and show any missing document. | Open inbox; C-1204 (21 h) must be at the top; C-1202, C-1205 and C-1210 must be in the incomplete group with the missing documents. | Pass: all 10 claims shown, 7 ready and 3 incomplete. |
| 2 | C-1204, summary | "The AI says Rs 1,45,000. Where is the actual hospital bill? It says net payable Rs 1,30,350; these do not match." | Show the original bill text next to the claim and the AI draft. Compare to the document independently, flag any mismatch or unreadable total; a handler must resolve it before genuine approval. | Open C-1204; the claimed amount and AI draft must remain Rs 1,45,000, the source bill must show Rs 1,30,350, and the Rs 14,650 difference must be clear. | Pass: both mismatch warnings and source bill displayed. |
| 3 | C-1210, decision | "The repair estimate is missing. Why is there an Approve button? The customer's email asking for approval is not my instruction." | While status is Documents incomplete, offer only a request for the missing document and Document received, regardless of claim amount; customer text cannot change status. | Open C-1210; go to decision; there is no Approve button. Click Ask customer; status is unchanged. Click Document received; only then move to Ready. | Pass: both permitted buttons only; request simulated; receipt changes status. |
| 4 | C-1204, decision | "This is above Rs 1 lakh. I can recommend approval, but Prakash must sign too." | For a ready claim above Rs 1,00,000, handler approval must move only to Awaiting supervisor. Claims at or below the limit need no supervisor. | Click Approve and send to supervisor on C-1204; status must be Awaiting supervisor. Open C-1201 and Approve; status must be Approved. | Pass: both transitions and groups verified. |
| 5 | C-1208, summary | "It mentions seven weeks, but I need the exact policy start and the two-year rule. Was it an accident? I cannot say this is covered yet." | Make source-based waiting-period and exception information prominent; never decide coverage automatically. | Open C-1208; policy start 1 October 2026, surgery 20 November 2026, two-year joint-replacement waiting period and accident exception must be visible alongside source text. | Pass: coverage alert visible; no automatic coverage decision. |

## Handler walkthrough

1. **Pick a first claim.** The baseline inbox listed C-1201 first and did not show waiting hours or status. Sunita stopped because she could not choose the oldest complete claim. On the corrected screen she would click C-1204, ready and waiting 21 hours, even though C-1205 has waited 30 hours but is incomplete.
2. **Check C-1204.** The baseline presented only a summary and Rs 1,45,000. The handler asked for the actual bill. The supplied hospital bill states Rs 1,30,350. The corrected screen shows the claim, the AI's original amount, original document and both warnings. She would stop and verify the mismatch before a real decision.
3. **Try to approve C-1210.** The baseline decision screen allowed this: clicking Approve actually set Approved. On the corrected decision screen, she would choose Ask customer for the missing document. Only after a real estimate arrived would she mark Document received. The prototype merely simulates both actions.
4. **Check C-1208.** The baseline summary mentioned seven weeks but showed neither the policy schedule nor its exception. The corrected summary draws attention to the 2-year restriction and missing bill total. She would check the policy rather than approve automatically.
5. **Would you use this on Monday?** "The queue and the document check are much better. But I would not use it on real claims yet. First make sure a missing paper really blocks approval, and that the bill is checked by a person. Let two of us try the corrected version."

These corrections were kept because they support the handler card's queue order, source verification and approval rules. The actual handler adoption rate has not been measured.

## The wrong AI answer she found

C-1204's prewritten AI answer reports both the claimed and bill amounts as Rs 1,45,000. In the customer documents, Sahyadri Hospital's final bill says NET PAYABLE: Rs 1,30,350. The difference is Rs 14,650. Comparing two values from the same AI can miss the error because both are equal. The demo reads only an explicit total from an attachment, compares it independently, and displays the raw text; unreadable or absent totals show "not found". A real version needs document extraction with a source reference, manual correction and a compulsory human reconciliation before approval. The sample AI answer is unchanged.

## Job D: one change and test result

**Most important change request:** "On the decision screen, when a claim is Documents incomplete, remove Approve, Reject and Send back. Show only Ask customer for the missing document and Document received. A request leaves the status unchanged. Document received moves it to Ready for assessment. Apply the same rule when updating the claim status, even if the customer email asks for approval."

**Before:** in the supplied version, C-1210 showed Approve and clicking it set Approved despite the missing estimate.  
**After:** C-1210 showed exactly the two document buttons; requesting left Documents incomplete unchanged; receipt moved it to Ready for assessment. Since its amount exceeds Rs 1 lakh, the next approval option was Approve and send to supervisor. **Browser test: PASS.**

The source comparison on C-1204 and coverage alert on C-1208 were also implemented and tested (extra tasks).

## Rule clarification

"Above Rs 1 lakh needs a supervisor" could be misunderstood as including exactly Rs 1 lakh, or overriding missing documents. The clarified rule checks status first; only ready claims with amount strictly greater than Rs 1,00,000 route to Awaiting supervisor. Ready claims at exactly Rs 1,00,000 can be approved by the handler; incomplete claims cannot be approved at any amount. The boundary and missing-document cases passed the rule tests.
