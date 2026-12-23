# Message to Farhan Ali, IT Manager

Hi Farhan,

Thanks for sharing the IT guide. I used it to test a read-only claim summary and found three differences that may reflect changes since the guide was written.

- FinPay's guide says rupees, but `grep MM-POL-23310 finance-drop/premiums_paid_2026-12-22.csv` shows 1845000, which appears to be paise (Rs 18,450). Can you confirm the CSV amount unit?
- The guide says the policy dates match. `python3 pull_claim.py C-1208` shows 2021-10-01 in CustomerHub and 01/10/2026 in PolicyMaster. Can we agree to use PolicyMaster's start date?
- The guide says 60 calls per minute. `python3 check_limit.py` returned 10 answers and five HTTP 429 refusals in each of two tests. What shared call limit should we plan around?

Could we have read-only access to a test copy of the systems and the nightly file until 6 January 2027 while we build and verify the connection? No write access is needed.

Thanks for your help,  
Arjun
