"""Local browser regression test. Requires Playwright and the app from start.sh."""
from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlsplit
from check_runner import solution

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page()
    failures = []
    page.on("pageerror",lambda e: failures.append(str(e)))
    def local_only(route):
        if urlsplit(route.request.url).hostname in ('localhost','127.0.0.1'):
            route.continue_()
        else:
            failures.append('Non-local asset')
            route.abort()
    page.route("**/*", local_only)
    page.goto('http://127.0.0.1:3000/',timeout=70000)
    expect(page.locator('a[href^="/problems/"]')).to_have_count(15)
    page.locator('a[href="/problems/two-sum"]').click()
    editor = page.locator('.monaco-editor').first
    expect(editor).to_be_visible(timeout=40000)
    print('Found 15 lessons and loaded local Monaco', flush=True)
    page.get_by_role('button',name='Hints (').click()
    page.get_by_role('button',name='Reveal Hint 1').click()
    page.get_by_role('textbox',name='Your notes…').fill('test note')
    page.locator('.monaco-editor .view-lines').first.click()
    page.keyboard.press('ControlOrMeta+a')
    submitted = ' '.join(solution('two-sum').split()) + ' // end'
    page.keyboard.insert_text(submitted)
    with page.expect_response("**/api/execute", timeout=71000) as sent:
        page.get_by_role('button',name='Run',exact=True).click()
    print('Execution', sent.value.status, str(sent.value.json())[:390],flush=True)
    assert sent.value.request.post_data_json["sourceCode"].strip()==submitted, sent.value.request.post_data_json
    expect(page.get_by_text('✓ All passed')).to_be_visible(timeout=65000)
    expect(page.get_by_text('Hidden tests: 2/2 passed')).to_be_visible()
    page.reload()
    expect(page.get_by_role('textbox',name='Your notes…')).to_have_value('test note', timeout=20000)
    expect(page.get_by_role('button',name='Hints (1/3')).to_be_visible()
    expect(page.get_by_role('button',name='Editorial',exact=True)).to_be_enabled()
    page.get_by_role('link',name='IV Prep').click()
    expect(page.get_by_text('1 / 15 solved')).to_be_visible()
    print('Solved Two Sum. Progress, notes, hints and editorial persisted.', flush=True)
    page.locator('a[href="/problems/gc-roots-and-reachability"]').click()
    review=page.get_by_role('button',name='Review my answers')
    expect(review).to_be_disabled(timeout=20000)
    page.get_by_role('textbox',name='Your notes…').fill('Reason about reachability')
    review.click()
    expect(page.get_by_role('button',name='Editorial',exact=True)).to_be_enabled()
    page.get_by_role('link',name='IV Prep').click()
    expect(page.get_by_text('2 / 15 solved')).to_be_visible()
    browser.close()
    assert not failures,failures
    print('Concept review passed, no page errors or external requests.')
