# Where the IT guide and the systems do not match

## Mismatch 1: the finance amount (found in class)

- **The guide says:** The `amount` column in the FinPay CSV is in rupees.
- **What I saw (and the command):**

  ```bash
  grep MM-POL-23310 finance-drop/premiums_paid_2026-12-22.csv
  ```

  ```text
  MM-POL-23310,2026-27,1845000,10/06/2026,FP-88103
  ```

  The raw value is 1,845,000 paise. There are 100 paise in one rupee, so the premium is Rs 18,450, not Rs 18,45,000. Running `python3 pull_claim.py C-1204` after the conversion showed:

  ```text
  Sum insured:       Rs 5,00,000
  Premium paid:      Rs 18,450 on 10/06/2026 (receipt FP-88103)
  ```

- **What would go wrong if we trusted the guide:** We would report premiums at 100 times their actual value. In this case the unconverted premium would even exceed the sum insured, causing a misleading warning and unreliable financial reporting.

## Mismatch 2: the copied policy start date

- **System:** CustomerHub and PolicyMaster.
- **The guide says:** CustomerHub's `policy_start` is kept in sync with PolicyMaster, so either system can be used for the start date.
- **What I saw (and the command):**

  ```bash
  python3 pull_claim.py C-1208
  ```

  | System | Observed start date | Meaning |
  |---|---|---|
  | CustomerHub | 2021-10-01 | 1 October 2021 |
  | PolicyMaster | 01/10/2026 | 1 October 2026 |

  The incident date shown was 20 November 2026. PolicyMaster also returned a 24-month waiting period for joint replacement. The difference is five years, not just a difference in date format. The guide itself names PolicyMaster as the trusted source for policies and their coverage, so I trust its start date.
- **What would go wrong if we trusted the guide:** Using CustomerHub, Sneha's knee replacement appears to be past the two-year waiting period. With PolicyMaster, only about 50 days have passed since the start date; the waiting period ends on 1 October 2028. Approving solely on the copied date could result in an ineligible payment of up to Rs 3,40,000, the amount claimed. The basic policy check says OK because it does not yet evaluate waiting periods.

## Mismatch 3: PolicyMaster's call limit

- **System:** PolicyMaster.
- **The guide says:** It allows 60 calls per minute for all users combined.
- **What I saw (and the command):**

  ```bash
  python3 check_limit.py
  # Wait one minute before repeating.
  sleep 60
  python3 check_limit.py
  ```

  | Test | Answered | Refused | First refusal |
  |---|---:|---:|---|
  | Run 1 (after a quiet minute) | 10 | 5 | Call 11 |
  | Run 2 (after another quiet minute) | 10 | 5 | Call 11 |

  The first refusal was call 11: HTTP 429, `TOO MANY CALLS. TRY LATER.` This demonstrates an observed limit of 10 successful calls in this test window, not the guide's stated 60.
- **What would go wrong if we trusted the guide:** With about 25 handlers and the branch offices sharing the service (as described in the task), concurrent requests could quickly exhaust the limit. Even 25 one-call requests in one minute could mean 15 refusals if no capacity was reserved for other users. Handlers could be delayed or unable to complete policy checks. We need a shared request budget, controlled timing and an agreed way to wait before retrying.

