import { test, expect } from '../web/node_modules/@playwright/test'

test('fall, reset, edit the bridge and win', async ({page}, info) => {
  await page.goto('/')
  async function press(name: RegExp) {
    const button = page.getByRole('button', { name })
    await expect(button).toBeInViewport({ratio:1})
    if (info.project.name === 'phone') await button.tap()
    else await button.press('Enter')
  }
  const status = page.getByRole('status')
  await press(/Run/)
  await expect(status).toContainText('Bolt fell')
  await press(/Reset/)
  await press(/Place bridge/)
  await press(/Remove bridge/)
  await press(/Place bridge/)
  await press(/Run/)
  await expect(status).toHaveText('Bolt made it!')
  await press(/Reset/)
  await expect(status).toContainText('Get Bolt')
})
