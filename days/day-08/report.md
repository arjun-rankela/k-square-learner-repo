# Day 8 field report: Meridian's systems

## 1. Summary for the COO

- One read-only program now brings claim, customer, policy and payment details together.
- It checks claim readiness, active policy status and whether a premium payment is recorded.
- The tests found three differences between the 2022 IT guide and the systems.
- We must agree which data to trust and protect the older policy system before building further.
- An OK means ready for assessment, not approval to pay.

## 2. The four systems, in one line each

| System | What it provides |
|---|---|
| ClaimDesk | Official claim details and status (Claims Operations). |
| CustomerHub | Customer contact details (Sales and Service). |
| PolicyMaster | Official policy dates, status, coverage and waiting periods (Underwriting). |
| FinPay | Nightly premium payment records, complete through the previous day (Finance). |

Source: `it-guide.md`; fields checked using `python3 pull_claim.py C-1204`.

## 3. The three mismatches, and why they matter for claims

- **Money:** The guide says rupees, but the raw amount 1845000 is in paise. It represents Rs 18,450, not Rs 18,45,000. Using the wrong unit inflates premiums 100 times. Evidence: `grep MM-POL-23310 finance-drop/premiums_paid_2026-12-22.csv` and `python3 pull_claim.py C-1204`.
- **Policy dates:** The guide says the copies agree. C-1208 shows 1 October 2021 in CustomerHub and 1 October 2026 in PolicyMaster. The wrong date could allow an ineligible payment. Evidence: `python3 pull_claim.py C-1208`.
- **Call limit:** The guide says 60 calls per minute; both test runs returned only 10 answers and 5 refusals, starting at call 11. This could delay both handlers and branch offices. Evidence: `python3 check_limit.py`.

## 4. Trusted sources

Trust ClaimDesk for claim status, CustomerHub for phone numbers, PolicyMaster for policy coverage and dates, and FinPay for premiums.

For C-1208, the incident was on 20 November 2026. PolicyMaster shows a 24-month waiting period for joint replacement beginning on 1 October 2026. It ends on 1 October 2028, so the claim fails that rule. Using the earlier CRM date could lead to an incorrect payment of up to Rs 3,40,000. The program's three-rule check does not assess waiting periods or patient identity.

Source: `it-guide.md`, C-1208 briefing in `task.md` and `python3 pull_claim.py C-1208`.

## 5. What we still need from IT

Ask Farhan to confirm the finance units, the official policy date source and the shared call limit. Request read-only test access through 6 January 2027 and agree how to handle late or unavailable data.
