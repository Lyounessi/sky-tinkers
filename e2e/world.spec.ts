import {test,expect} from '../web/node_modules/@playwright/test'

test('Sky Steps renders offline and reaches its lower portal',async({page})=>{
  const errors:string[]=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/invent',route=>{errors.push('unexpected generation'); return route.abort()})
  await page.goto('/?world=sky-steps')
  await expect(page.locator('form')).toBeHidden()
  // Check the green turf at three distinct elevations in the rendered canvas.
  await expect.poll(()=>page.locator('canvas').evaluate(canvas=>{
    const ctx=canvas.getContext('2d')!
    const scale=Math.min(canvas.width/1000,canvas.height/660)
    return [[-290,-40],[-40,0],[255,40]].every(([x,y])=>{
      const [r,g,b]=ctx.getImageData(canvas.width/2+x*scale,canvas.height/2+(y+40)*scale,1,1).data
      return g>r && g>b
    })
  })).toBe(true)
  await page.locator('#run').click()
  await expect(page.locator('h1')).toHaveText('Archie made it!',{timeout:15000})
  await page.locator('#reset').click()
  await expect(page.locator('#run')).toBeEnabled()
  expect(errors).toEqual([])
})
