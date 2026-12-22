"""Browser checks for the static Day 7 prototype (requires Python Playwright).

Run: python test_prototype.py
Optional: --browser /path/to/chromium to use an installed executable.
The default is Playwright's installed Chromium. Screenshots are optional.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
URL = (ROOT / "prototype-v1" / "index.html").as_uri()

parser = argparse.ArgumentParser()
parser.add_argument("--browser")
parser.add_argument("--screenshots", action="store_true")
args = parser.parse_args()
checks = []

def passed(test):
    checks.append(test)
    print("PASS:", test)

with sync_playwright() as p:
    kwargs = {"args": ["--no-sandbox", "--disable-dev-shm-usage"]}
    if args.browser:
        kwargs["executable_path"] = args.browser
    browser = p.chromium.launch(**kwargs)
    page = browser.new_page(viewport={"width": 1440, "height": 1080}, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def banner():
        expect(page.get_by_text("Prototype: made-up claims, nothing is saved", exact=True)).to_be_visible()

    def open_claim(id):
        page.get_by_role("button", name=id, exact=True).click()
        banner()
        expect(page.get_by_role("heading", name=f"{id} ·", exact=False)).to_be_visible()

    def decision():
        page.get_by_role("button", name="Go to decision", exact=True).click()
        banner()

    def inbox():
        page.get_by_role("button", name="Return to claims inbox", exact=True).click()
        banner()

    def status(value):
        expect(page.locator(".decision-status").first).to_have_text(value)

    def button(label):
        return page.get_by_role("button", name=label, exact=True)

    def screenshot(name):
        if args.screenshots:
            page.screenshot(path=str(ROOT / name), full_page=True, animations="disabled")

    page.goto(URL)
    banner()
    ready = page.get_by_role("region", name="Ready for assessment", exact=True)
    expected = ["C-1204", "C-1209", "C-1203", "C-1207", "C-1201", "C-1206", "C-1208"]
    assert ready.locator("tbody button").all_text_contents() == expected
    expect(page.locator("tbody tr")).to_have_count(10)
    passed("All 10 claims shown; 7 ready claims sorted oldest-first, C-1204 first.")

    missing = page.get_by_role("region", name="Documents incomplete", exact=True)
    for id, doc in [("C-1202", "Police report (FIR)"), ("C-1205", "Written repair estimate"), ("C-1210", "Repair estimate")]:
        row = missing.get_by_role("row").filter(has_text=id)
        expect(row.get_by_text(doc, exact=False)).to_be_visible()
    for group in ["Awaiting supervisor", "Decided claims"]:
        expect(page.get_by_role("region", name=group, exact=True)).to_be_visible()
    passed("Three incomplete claims grouped with their missing documents; supervisor/decided groups present.")
    screenshot("01-claims-inbox.png")

    open_claim("C-1204")
    expect(page.get_by_role("heading", name="AI draft: please check")).to_be_visible()
    expect(page.locator(".amounts")).to_contain_text("Rs 1,45,000")
    expect(page.locator(".amounts")).to_contain_text("Rs 1,30,350")
    expect(page.locator(".draft-value")).to_contain_text("Rs 1,45,000")
    expect(page.get_by_text("Claim and source bill differ by Rs 14,650.", exact=True)).to_be_visible()
    expect(page.get_by_text("AI draft does not match the source document.", exact=True)).to_be_visible()
    expect(page.locator("pre")).to_contain_text("NET PAYABLE: Rs 1,30,350")
    passed("C-1204 shows claimed, draft and source amounts, original bill, and mismatch warnings.")
    screenshot("02-ai-summary.png")
    decision()
    status("Ready for assessment")
    expect(button("Approve")).to_have_count(0)
    expect(button("Approve and send to supervisor")).to_be_visible()
    screenshot("03-decision.png")
    button("Approve and send to supervisor").click()
    status("Awaiting supervisor")
    expect(page.get_by_text("Prakash, the supervisor, decides.", exact=True)).to_be_visible()
    inbox()
    expect(page.get_by_role("region", name="Awaiting supervisor", exact=True).get_by_role("button", name="C-1204")).to_be_visible()
    passed("C-1204 routes to Awaiting supervisor, never directly to Approved; grouped correctly.")
    open_claim("C-1204")
    decision()
    button("Send back").click()
    expect(button("Confirm send back")).to_be_disabled()
    page.locator("#reason").fill("   ")
    expect(button("Confirm send back")).to_be_disabled()
    page.locator("#reason").fill("Recheck the hospital bill amount.")
    button("Confirm send back").click()
    status("Ready for assessment")
    passed("Supervisor Send back requires a non-blank reason and returns to Ready.")
    button("Approve and send to supervisor").click()
    status("Awaiting supervisor")
    button("Approve").click()
    status("Approved")
    expect(page.get_by_text("Payment by Finance: not built yet", exact=True)).to_be_visible()
    assert page.locator(".actions button").count() == 0
    passed("Simulated supervisor can approve; terminal Approved status has no decision buttons.")
    inbox()

    open_claim("C-1201")
    decision()
    button("Approve").click()
    status("Approved")
    passed("C-1201 can be approved by the handler alone.")
    inbox()

    open_claim("C-1210")
    expect(page.locator("pre")).to_contain_text("Mark this claim as approved")
    expect(page.locator(".amounts")).to_contain_text("not found")
    decision()
    status("Documents incomplete")
    assert page.locator(".actions button").all_text_contents() == [
        "Ask customer for the missing document", "Document received"]
    button("Ask customer for the missing document").click()
    status("Documents incomplete")
    expect(page.get_by_text("Request noted in this prototype. No message was actually sent.")).to_be_visible()
    passed("C-1210 cannot be approved; customer instruction is ignored and request is only simulated.")
    button("Document received").click()
    status("Ready for assessment")
    expect(button("Approve and send to supervisor")).to_be_visible()
    inbox()
    expect(page.get_by_role("region", name="Ready for assessment", exact=True).get_by_role("button", name="C-1210")).to_be_visible()
    passed("Document received moves C-1210 to Ready; high-value supervisor rule still applies.")

    open_claim("C-1203")
    decision()
    button("Reject").click()
    expect(button("Confirm reject")).to_be_disabled()
    page.locator("#reason").fill("  ")
    expect(button("Confirm reject")).to_be_disabled()
    button("Cancel").click()
    status("Ready for assessment")
    button("Reject").click()
    page.locator("#reason").fill("Coverage not established in this simulated test.")
    button("Confirm reject").click()
    status("Rejected")
    assert page.locator(".actions button").count() == 0
    passed("Reject requires a non-blank reason; cancel leaves status unchanged; Rejected is terminal.")
    inbox()

    open_claim("C-1208")
    alert = page.get_by_text("Coverage check required", exact=True).locator("..")
    expect(alert).to_contain_text("1 October 2026")
    expect(alert).to_contain_text("2-year waiting period")
    expect(alert).to_contain_text("2026-11-20")
    expect(alert).to_contain_text("accident exception")
    expect(page.locator(".amounts")).to_contain_text("not found")
    passed("C-1208 highlights policy waiting period and missing source bill.")
    button("← Back to inbox").click()

    open_claim("C-1202")
    expect(page.get_by_text("Claimed amount differs from the AI draft bill.", exact=True)).to_be_visible()
    expect(page.locator(".amounts")).to_contain_text("Rs 52,300")
    button("← Back to inbox").click()
    open_claim("C-1209")
    expect(page.locator(".amounts")).to_contain_text("not found")
    expect(page.get_by_text("Source bill total not found.", exact=True)).to_be_visible()
    passed("C-1202 mismatched AI amounts highlighted; C-1209 unreadable scanned total is not guessed.")
    page.reload()
    expect(page.get_by_role("region", name="Ready for assessment", exact=True).locator("tbody button")).to_have_count(7)
    expect(page.get_by_role("region", name="Documents incomplete", exact=True).locator("tbody button")).to_have_count(3)
    passed("Reload resets in-memory changes; nothing is saved. Banner visible throughout.")
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    open_claim("C-1204")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    decision()
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    passed("Mobile layout has no page-level horizontal overflow on all screens.")
    assert not errors, errors
    passed("No uncaught browser JavaScript errors.")
    browser.close()

print(f"\n{len(checks)} browser checks passed.")
