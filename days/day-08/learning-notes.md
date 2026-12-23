# Day 8 – learning and checks

## Job A – Policy check

The program reads all four systems using a claim ID, then checks readiness, active policy status and the presence of a premium payment row. It collects failures in a list so a handler can see every reason at once rather than fixing one problem and rerunning the check.

| Claim | Expected and observed result |
|---|---|
| C-1201 | OK |
| C-1202 | STOP – Documents incomplete |
| C-1203 | OK |
| C-1204 | OK; received on 2026-11-06, premium Rs 18,450 |
| C-1206 | OK |

A rupee contains 100 paise. Storing money in its smallest unit makes integer calculations possible without floating-point rounding. The supplied exercise converts whole-rupee amounts by dividing the raw integer by 100.

On C-1203, the `Members covered` line includes Suresh Joshi (father), so he appears on the policy. A real claim check should compare the actual patient's identity with that list. The current three-rule check does not have the patient's identity as an input and does not perform that comparison.

## Job B – Source of truth

A system of record is the official place responsible for a particular fact. A copied field can disagree if synchronization is delayed, a transfer fails, or a manual update changes the copy. These are possible causes, not confirmed causes of Sneha's mismatch.

C-1208 passes the three basic checks, but the script does not check the treatment against the waiting period or compare the treatment date with the date when eligibility begins. The returned dates and 24-month waiting period demonstrate why OK must mean ready for assessment, not approved for payment.

## Job C – Rate limits

HTTP 4xx codes mean the server cannot fulfill a request under the current conditions. A 404 means the requested item was not found; 429 means too many requests. A 429 is not an indication that a policy is invalid.

Rate limits protect an older shared service from too much traffic. Excessive calls from our program could prevent branch offices and other handlers from accessing it. The observed refusal is recorded in the test evidence.

## Job D – System types and connections

- A CRM (customer relationship management system) stores details used by sales and service teams; CustomerHub is an example.
- An ERP (enterprise resource planning system) supports internal business operations, such as finance and accounting. A finance module tracking premium payments would be an example.
- A legacy system is an older system still supporting essential work; PolicyMaster is an example.

A nightly finance file can be delayed, missing or malformed, and it cannot show today's payments until the next drop. Check its date and structure, confirm the units, alert Finance when there is a problem, and request a supported replacement export or API rather than reading the live finance database.

## Job E – Communication

The message to Farhan gives reproducible observations, asks him to confirm the three differences, and requests time-limited read-only test access. It treats an outdated guide as a normal maintenance issue.

