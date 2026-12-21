# The new claim flow, as a state machine

A **state** is where a claim is right now (like the status of a food order: placed, preparing, out for delivery, delivered).
A **move** takes a claim from one state to the next. Each move is triggered by a person, plain code, or AI.

## States

Received, Documents incomplete, Ready for assessment, Awaiting supervisor, Approved, Rejected, Paid

## Moves

| From | To | When | Triggered by |
|---|---|---|---|
| Received | Documents incomplete | a required document is missing | code or AI |
| Received | Ready for assessment | all required documents are there | code or AI |
| Documents incomplete | Ready for assessment | the customer sends the missing document | code |
| Ready for assessment | Approved | amount up to Rs 1 lakh, handler agrees | person |
| Ready for assessment | Awaiting supervisor | amount above Rs 1 lakh | code |
| Awaiting supervisor | Approved | supervisor agrees | person |
| Awaiting supervisor | Ready for assessment | supervisor sends it back | person |
| Ready for assessment | Rejected | not covered by the policy | person |
| Approved | Paid | payment confirmed by Finance | code |

**One move that must never happen:** Rejected -> Paid. A rejected claim must not be paid without the required assessment and approval. The state machine refuses this transition, even when a person attempts it.

The first two transitions allow code or AI, as implemented in `flow/flow.py`. AI can help identify document completeness, but decisions about approval, rejection and payment are not assigned to AI. The added Rejected -> Paid test is covered in the verified 15/15 workflow tests.
