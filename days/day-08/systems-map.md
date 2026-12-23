# Meridian's systems map

## ClaimDesk

- **What it holds:** Claims with claim ID, customer ID, policy number, claim type, claimed amount, incident date, received date and current status.
- **Trusted source for:** Claim details and status.
- **Owner (who says yes to access):** Claims Operations; technical contact is the IT team.
- **How we connect (ladder step and how):** Step 1, official read-only web API. `GET /claims` lists claim IDs; `GET /claims/{claim_id}` returns JSON (structured data).
- **How fresh is the data:** Current recorded claim status at the time of the request. Handlers update status manually, so freshness depends on their updates; no update delay was specified.
- **Does the IT guide match what you saw?** Yes for the tested fields. `python3 pull_claim.py C-1202` returned the dates, type, amount and Documents incomplete status. No mismatch found in the tested ClaimDesk fields.
- **Exit plan:** Contact Claims Operations and IT for an updated API. If it is unavailable, request a supported read-only database copy or scheduled export. Pause automated status checks until fresh data is available.

## CustomerHub

- **What it holds:** Customer IDs, names, cities, phone numbers, customer-since dates and linked policies with a copied start date.
- **Trusted source for:** Customer contact details, not the official policy dates.
- **Owner (who says yes to access):** Sales and Service.
- **How we connect (ladder step and how):** Step 1, official read-only web API: `GET /customers/{customer_id}` returns JSON.
- **How fresh is the data:** The record as returned at the time of the request; no refresh schedule is specified. Copied policy fields may be out of date or incorrect.
- **Does the IT guide match what you saw?** Partly. `python3 pull_claim.py C-1208` returned a start date of 2021-10-01, but PolicyMaster returned 01/10/2026. The guide's claim that both dates always agree is not true for that record.
- **Exit plan:** Ask Sales and Service for a supported API or approved customer export if the API changes. Use PolicyMaster for policy facts; do not replace missing authoritative information with the CRM copy.

## PolicyMaster

- **What it holds:** Policy number, holder, product, status, start date, sum insured, covered members and waiting periods.
- **Trusted source for:** Policy status, dates, members and coverage rules.
- **Owner (who says yes to access):** Underwriting. Technical contact: Raghav Iyer.
- **How we connect (ladder step and how):** Step 1, read-only web service: `GET /policy?no={policy_no}` returns XML (tagged structured data), with dates in DD/MM/YYYY format. Never write to it from the new program.
- **How fresh is the data:** The policy record at the time it is read; no refresh guarantee is stated. Each successful call took about one second in the test.
- **Does the IT guide match what you saw?** Partly. It correctly describes the XML format, policy fields and date format. However, two runs of `python3 check_limit.py`, separated by a 60-second wait, returned 10 answers and 5 HTTP 429 refusals each, not the stated limit of 60 per minute.
- **Exit plan:** Agree a safe shared call limit with IT and Underwriting. Queue requests, reuse recent results only for an agreed time, and wait before retrying a 429 refusal. If a service change prevents safe access, request an approved read-only replica or export. Send uncertain cases for manual review.

## Finance file (from FinPay)

- **What it holds:** Premium payments by policy number and policy year, with amount, payment date and receipt number.
- **Trusted source for:** Money received and premium payment records, as of the file's date.
- **Owner (who says yes to access):** Finance.
- **How we connect (ladder step and how):** Step 3, scheduled file drop. Read the latest `finance-drop/premiums_paid_YYYY-MM-DD.csv`; the guide says there is no API.
- **How fresh is the data:** The guide says the file is delivered at 2 am and is complete for the previous day. Today's payments appear tomorrow. The observed file is dated 22 December 2026.
- **Does the IT guide match what you saw?** Partly. The file and expected columns exist, but `grep MM-POL-23310 finance-drop/premiums_paid_2026-12-22.csv` returned 1845000, meaning Rs 18,450 after conversion from paise.
- **Exit plan:** Check the file date, columns, money units and receipt numbers. If the file is missing, late or malformed, alert Finance and stop or refer the premium check instead of guessing. Request an agreed replacement export or supported API if one becomes available.

## The decision: one trusted source for each piece of data

| Piece of data | Trusted source | Why |
|---|---|---|
| Claim status | ClaimDesk | Claims Operations records and updates claim status here. |
| Customer's phone | CustomerHub | Sales and Service maintains the customer's contact information here. |
| Policy start date | PolicyMaster | Underwriting's official policy record; CustomerHub's copy differed for C-1208. |
| Premium paid | FinPay finance file | Finance records the actual receipts. Read the correct units and account for the overnight delay. |

Source: `it-guide.md` for ownership, access methods and the described update schedules; claim pulls, the CSV and the call-limit test for observed behaviour.
