"""Live, owner-authorized AI acceptance; generates one billable analysis.

Run only after `lovable auth-session --json --self` and explicit authorization.
No business records, identities, DNS or publication settings are changed.
"""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def main():
    evidence = Path('/tmp/browser/ai-homologacao')
    evidence.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        await page.goto('http://localhost:8080/super', wait_until='networkidle')
        assert '/super' in page.url, 'Expected authorized platform dashboard'
        button = page.get_by_role('button', name='Atualizar análise inteligente')
        await button.wait_for()
        async with page.expect_request(
            lambda request: request.method == 'POST' and '/_serverFn/' in request.url
        ) as request_info:
            await button.click()
        request = await request_info.value
        await page.wait_for_function(
            "() => !Array.from(document.querySelectorAll('button')).find(b => "
            "b.textContent.includes('Atualizar análise inteligente'))?.disabled",
            timeout=240000,
        )
        card = page.get_by_text('Insights da IA', exact=True).locator('xpath=../../..').locator('..')
        await card.get_by_text('Gerado em', exact=False).wait_for()
        recommendations = card.locator('div.border-l-4')
        assert 3 <= await recommendations.count() <= 6
        for recommendation in await recommendations.all():
            assert await recommendation.locator('p').count() == 2
            assert (await recommendation.locator('p').first.inner_text()).strip()
            label = await recommendation.locator('div').first.inner_text()
            assert label in {'Risco de churn', 'Oportunidade de upgrade', 'Ação operacional'}
        assert not errors, 'Unexpected browser runtime errors'
        await card.screenshot(path=str(evidence / 'verified.png'))
        # Replay the exact app call without session headers. This must stop
        # before inference, so no second billable generation is requested.
        anonymous = await browser.new_context()
        denied = await anonymous.request.post(
            request.url,
            data=request.post_data,
            headers={'Content-Type': request.headers.get('content-type', 'application/json'),
                     'Origin': 'http://localhost:8080'},
        )
        body = await denied.text()
        assert 'geradoEm' not in body and 'insights' not in body
        assert denied.status >= 400 or 'UNAUTHORIZED' in body or 'Unauthorized' in body
        print(f'PASS: real platform analysis, 3–6 typed recommendations, no runtime errors; anonymous denied ({denied.status}).')
        await anonymous.close()
        await browser.close()


if __name__ == '__main__':
    asyncio.run(main())