import { test, expect } from '../web/node_modules/@playwright/test'

test('cross in both orientations and keep state through rotation', async ({page}, info) => {
  const {width,height} = page.viewportSize()!
  const original = {width,height}
  const rotated = {width:height,height:width}
  await page.goto('/')
  const status = page.getByRole('status')
  async function press(name: RegExp) {
    const button = page.getByRole('button', { name })
    await expect(button).toBeInViewport({ratio:1})
    const box = await button.boundingBox()
    expect(Math.min(box!.width,box!.height)).toBeGreaterThanOrEqual(44)
    if (info.project.use.hasTouch) await button.tap()
    else if (width === 1366) await button.click()
    else await button.press('Enter')
  }

  for (const size of [original,rotated]) {
    await page.setViewportSize(size)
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
  }
  await press(/Place bridge/)
  await page.setViewportSize(original)
  await expect(page.getByRole('button',{name:/Remove bridge/})).toBeVisible()
  await press(/Run/)
  await expect(status).toHaveText('Go, Bolt!')
  await page.setViewportSize(rotated)
  await expect(status).toHaveText('Bolt made it!')
})
