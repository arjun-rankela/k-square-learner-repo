# Day 6 – Meridian Mutual

## Completed in this package

- Queries 1–8 executed with DuckDB on the original CSV.
- Job 1: `answer.md` completed with actual SQL results.
- Job 2: all TODOs filled in `flow/flow.py` and a rejected-to-paid safety test added. All 15 tests passed.
- Job 3: ChatGPT-assisted reference responses, document checks and improved system prompt provided. A genuine Google AI Studio run, model name, token count and independent retest still require the training account.
- Field report: `report.md` drafted using verified query and test results, with the AI limitation stated.
- AI Companion: preparation notes provided, but the live graded conversation remains a learner activity.
- Original dataset, procedure, claim documents and templates preserved. Morning-only markdown templates are unchanged because the afternoon task says to ignore them.

## Reproduce the results

From the extracted `day-06` directory:

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install duckdb
python3 ask.py queries/1_look.sql
python3 ask.py queries/4_work_vs_wait.sql
python3 ask.py queries/5_exceptions.sql
python3 ask.py queries/6_supervisor.sql
python3 ask.py queries/7_hours.sql
python3 ask.py queries/8_to_be.sql
python3 flow/check_flow.py
```

Expected query 4 result: 156, 77, 116, 193, 60.
Expected query 8 result: 156, 193, 111, 42.
Expected workflow result: 15 of 15 tests pass.

Actual terminal results are saved in `evidence/sql-results.txt` and `evidence/flow-tests.txt`. No screenshots or Gemini token counts have been fabricated.

## Finish the account-dependent steps

1. Sign in at https://aistudio.google.com/prompts/new_chat using the training Google account.
2. Follow the verification instructions in `ai-test/my-test.md` and update the report if your observed results differ.
3. Copy the completed folder into `days/day-06` of your own GitHub fork. Review and commit the changes.
4. Complete the graded AI Companion conversation using the understanding in `ai-companion-prep.md`.

The archive is not a GitHub submission; no repository has been pushed or changed.
