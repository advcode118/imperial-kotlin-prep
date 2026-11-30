import { expect, test } from '@playwright/test'
import { mockCompiler, stream } from './helpers'

test.describe('playground', () => {
  test('nav link from home and sidebar opens the Playground', async ({ page }) => {
    await page.goto('#/')
    await page.locator('#sidebar').getByRole('link', { name: 'Playground' }).click()
    await expect(page).toHaveURL(/#\/playground$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Playground' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Playground')
    await expect(page.locator('.cm-content')).toBeVisible()

    // Home page card also links to the Playground.
    await page.goto('#/')
    await page.getByRole('region', { name: 'Playground' }).getByRole('link', { name: 'Playground' }).click()
    await expect(page).toHaveURL(/#\/playground$/)
  })

  test('running the starter shows stdout and status, and Clear output resets it', async ({ page }) => {
    const calls = await mockCompiler(page, { text: stream(['Hello, Kotlin!']) })
    await page.goto('#/playground')
    await expect(page.locator('[aria-live="polite"]')).toBeVisible()

    await page.getByRole('button', { name: /^Run/ }).click()
    await expect(page.getByTestId('pg-status')).toContainText(/Finished in \d+ ms/)
    await expect(page.getByTestId('pg-stdout')).toHaveText('Hello, Kotlin!\n')
    expect(calls()).toBe(1)

    await page.getByRole('button', { name: 'Clear output' }).click()
    await expect(page.getByTestId('pg-stdout')).toHaveCount(0)
  })

  test('compile error shows line:col, marks the gutter, and warnings do not count as failure', async ({ page }) => {
    await mockCompiler(page, {
      errors: {
        'Main.kt': [
          {
            message: "Initializer type mismatch: expected 'Int', actual 'String'.",
            severity: 'ERROR',
            interval: { start: { line: 3, ch: 14 }, end: { line: 3, ch: 22 } },
          },
        ],
      },
    })
    await page.goto('#/playground')
    await page.getByRole('button', { name: /^Run/ }).click()

    await expect(page.getByTestId('pg-status')).toHaveText('Compilation failed')
    await expect(page.getByText('Compiler errors')).toBeVisible()
    await expect(page.locator('.cm-lint-marker-error')).toHaveCount(1)
    await page.getByRole('button', { name: 'line 4:15' }).click()
    await expect(page.locator('.cm-content')).toBeFocused()

    // Warnings alone succeed and show stdout.
    await page.unroute('https://api.kotlinlang.org/**')
    await mockCompiler(page, {
      errors: {
        'Main.kt': [
          {
            message: 'Variable is unused.',
            severity: 'WARNING',
            interval: { start: { line: 3, ch: 8 }, end: { line: 3, ch: 16 } },
          },
        ],
      },
      text: stream(['Hello, Kotlin!']),
    })
    await page.getByRole('button', { name: /^Run/ }).click()
    await expect(page.getByTestId('pg-status')).toContainText(/Finished in \d+ ms · 1 warning/)
    await expect(page.getByText('Compiler warnings')).toBeVisible()
    await expect(page.getByTestId('pg-stdout')).toHaveText('Hello, Kotlin!\n')
  })

  test('runtime exception displays class, message and stack trace', async ({ page }) => {
    await mockCompiler(page, {
      text: stream(['before crash']),
      exception: {
        fullName: 'java.lang.IllegalStateException',
        message: 'bad state',
        stackTrace: [
          { className: 'MainKt', methodName: 'main', fileName: 'Main.kt', lineNumber: 4 },
        ],
      },
    })
    await page.goto('#/playground')
    await page.getByRole('button', { name: /^Run/ }).click()

    await expect(page.getByTestId('pg-status')).toHaveText('Exception')
    await expect(page.getByTestId('pg-stdout')).toHaveText('before crash\n')
    const ex = page.getByTestId('pg-exception')
    await expect(ex).toContainText('java.lang.IllegalStateException')
    await expect(ex).toContainText('bad state')
    await expect(ex).toContainText('at MainKt.main(Main.kt:4)')
  })

  test('preset loads (confirming when edited), persists across reload, and runs', async ({ page }) => {
    await mockCompiler(page, { text: stream(['place (1, 1) X -> true']) })
    await page.goto('#/playground')

    // Edit starter first so preset selection asks for confirmation.
    await page.locator('.cm-content').click()
    await page.keyboard.type('// custom edit\n')

    // Dismissing keeps the edited code.
    page.once('dialog', (d) => d.dismiss())
    await page.getByLabel('Preset').selectOption('noughts-and-crosses')
    await expect(page.locator('.cm-content')).toContainText('// custom edit')

    // Accepting loads the preset.
    page.once('dialog', (d) => d.accept())
    await page.getByLabel('Preset').selectOption('noughts-and-crosses')
    await expect(page.locator('.cm-content')).toContainText('class Grid')

    // Persists across reload.
    await page.reload()
    await expect(page.locator('.cm-content')).toContainText('class Grid')

    await page.getByRole('button', { name: /^Run/ }).click()
    await expect(page.getByTestId('pg-stdout')).toContainText('place (1, 1) X -> true')

    // Reset restores starter.
    page.once('dialog', (d) => d.accept())
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(page.locator('.cm-content')).toContainText('Hello, $language!')
  })

  test('stdin feeds readln and program arguments feed main(args)', async ({ page }) => {
    let seenArgs = ''
    let seenCode = ''
    await page.route('https://api.kotlinlang.org/**', async (route) => {
      const req = JSON.parse(route.request().postData() ?? '{}')
      seenArgs = req.args ?? ''
      seenCode = req.files?.[0]?.text ?? ''
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({
          errors: { 'Main.kt': [] },
          exception: null,
          text: stream(['Args (2): --verbose, demo', 'Hello, Ada Lovelace! Reading up to 3 more lines:', '  1: first line', '  2: second line']),
        }),
      })
    })

    await page.goto('#/playground')
    await page.getByLabel('Preset').selectOption('input')
    await expect(page.getByLabel('Input (stdin)')).toHaveValue('Ada Lovelace\n3\nfirst line\nsecond line')
    await expect(page.getByLabel('Program arguments')).toHaveValue('--verbose demo')

    // Modify stdin & args to verify custom values persist and are submitted.
    await page.getByLabel('Input (stdin)').fill('Ada Lovelace\n3\nfirst line\nsecond line')
    await page.getByLabel('Program arguments').fill('--verbose demo')

    await page.getByRole('button', { name: /^Run/ }).click()
    await expect(page.getByTestId('pg-stdout')).toContainText('Args (2): --verbose, demo')
    await expect(page.getByTestId('pg-stdout')).toContainText('Hello, Ada Lovelace!')

    expect(seenArgs).toBe('--verbose demo')
    // Stdin shim is appended after user code (preserving user line numbers) with base64-encoded stdin.
    const expectedB64 = Buffer.from('Ada Lovelace\n3\nfirst line\nsecond line', 'utf8').toString('base64')
    expect(seenCode).toContain(`decode("${expectedB64}")`)
    expect(seenCode.startsWith('fun main(args: Array<String>)')).toBe(true)
  })
})
