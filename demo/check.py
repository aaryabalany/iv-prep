"""Run against the preview or a public demo URL using a fresh, signed-out browser."""
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
counts = [4, 4, 6, 4, 5, 4, 4, 5, 4, 4, 3, 2, 2]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={'width': 1350, 'height': 850})
    failures = []
    page.on('pageerror', lambda err: failures.append(str(err)))
    def ensure_static(request):
        path = urlsplit(request.url)
        origin = urlsplit(base)
        if (path.scheme, path.netloc) != (origin.scheme, origin.netloc):
            failures.append(('unexpected origin', path.netloc))
            return
        # The public host injects its own same-origin browser challenge.
        # No application request may POST a submission or a note.
        if (request.method == 'POST' and origin.hostname == 'iv-prep.square-brace-7160.chatgpt.site'
                and path.path.startswith('/cdn-cgi/challenge-platform/')
                and '/jsd/oneshot/' in path.path):
            data = request.post_data_buffer or b''
            if any(marker in data for marker in (b'class Solution', b'Recheck the duplicate case', b'twoSum(')):
                failures.append('User content in challenge request')
        elif request.method != 'GET':
            failures.append((request.method, path.path))
    page.on('request', ensure_static)
    page.goto(base)
    page.set_default_timeout(12000)
    verdict = page.locator('#verdict')
    run = page.locator('#run')

    def check(expected):
        run.click()
        expect(verdict).to_have_text(expected, timeout=65000)

    def replace_code(source):
        page.locator('.cm-content').click()
        page.keyboard.press('ControlOrMeta+a')
        page.keyboard.insert_text(source)
        expect(page.locator('.cm-content')).to_contain_text(source[:15])

    page.locator('.choices button').nth(3).click()
    expect(page.locator('.equation')).to_contain_text('Try another pair')
    page.locator('#library').click()
    expect(page.locator('#list button')).to_have_count(15)
    page.locator('#close').click()
    for i, n in enumerate(counts):
        check(f'{n} / {n} passed')
        print(page.title(), verdict.text_content(), flush=True)
        page.locator('#cases button').last.click()
        expect(page.locator('#details div')).to_have_count(3)
        page.locator('#next').click()
        expect(page.locator('#category')).to_contain_text(f'Lesson {i+2:02}')
    expect(page.locator('#progress')).to_have_text('0 / 15')
    for name in ['Print in Order', 'GC Roots and Reachability']:
        expect(page.locator('h1')).to_have_text(name)
        expect(run).to_be_hidden()
        expect(page.locator('#compare')).to_be_disabled()
        page.locator('#answer').fill('A review note.')
        page.locator('#compare').click()
        expect(page.locator('#reference')).to_be_visible()
        page.locator('#next').click()
    expect(page.locator('h1')).to_have_text('Two Sum')
    page.locator('[data-tab=hints]').click()
    page.locator('#hints summary').first.click()
    expect(page.locator('#hints p').first).to_be_visible()
    page.locator('[data-tab=notes]').click()
    page.locator('#note').fill('Recheck the duplicate case.')
    page.locator('[data-mode=template]').click()
    def solution(body):
        return 'class Solution { public int[] twoSum(int[] nums, int target) { ' + body + ' } }'
    replace_code(solution('return new int[]{0,1};'))
    check('2 / 4 passed')
    expect(page.locator('#details .fail')).to_have_text('[0, 1]')
    replace_code(solution('return ;'))
    check('Run failed')
    expect(page.locator('#error')).to_be_visible()
    print('Compiler diagnostic', page.locator('#error').inner_text()[:160], flush=True)
    replace_code(solution('throw new RuntimeException();'))
    check('Run failed')
    replace_code(solution('while(true){}'))
    run.click()
    expect(run).to_have_text('Stop')
    run.click()
    expect(verdict).to_have_text('Stopped')
    replace_code(solution('for(int i=0;i<nums.length;i++) for(int j=i+1;j<nums.length;j++) '
                          'if(nums[i]+nums[j]==target) return new int[]{j,i}; return new int[0];'))
    check('4 / 4 passed')
    page.reload()
    expect(page.locator('#note')).to_have_value('Recheck the duplicate case.')
    expect(page.locator('#progress')).to_have_text('3 / 15')
    page.locator('[data-mode=template]').click()
    expect(page.locator('.cm-content')).to_contain_text('return new int[]{j,i};')
    page.set_viewport_size({'width':390, 'height':844})
    page.locator('[data-mode=example]').click()
    check('4 / 4 passed')
    for i in range(15):
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.title()
        page.locator('#next').click()
        expect(page.locator('#category')).to_contain_text(f'Lesson {(i+1)%15+1:02}')
    assert not failures, failures
    print(sum(counts), 'cases passed. Reviews, edits, errors, cancellation, persistence and mobile layout passed.')
    browser.close()
