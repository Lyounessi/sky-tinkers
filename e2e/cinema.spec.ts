import { test, expect } from '../web/node_modules/@playwright/test'

test('AURA keeps the WebGL scene offline across rotation and retries',async({page},info)=>{
  test.setTimeout(180000)
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.hostname==='127.0.0.1' && url.pathname!=='/invent')return route.continue()
    errors.push(url.pathname)
    return route.abort()
  })
  await page.goto('/?renderer=3d&quality=low')
  const canvas=page.locator('canvas')
  await expect(canvas).toHaveAttribute('data-renderer','3d',{timeout:45000})
  await expect(canvas).toHaveAttribute('data-resources',/\d+:\d+/,{timeout:30000})
  const {width,height}=page.viewportSize()!
  const control=(name:string)=>page.getByRole('button',{name})
  const check=async()=>{
    for(const button of await page.locator('#aura button:visible').all()){
      const box=(await button.boundingBox())!
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44)
      await expect(button).toBeInViewport({ratio:1})
    }
  }
  await check()
  const stats=await page.evaluate(async()=>{
    const canvas=document.querySelector('canvas')!
    const gl=canvas.getContext('webgl2')!
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    const renderer=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown'
    const start=performance.now()
    for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)
    return {renderer,fps:12000/(performance.now()-start),pixels:[canvas.width,canvas.height]}
  })
  console.log(info.project.name,JSON.stringify(stats))
  await expect(page.getByText('Offline samples',{exact:true})).toBeVisible()
  await control('AURA invention palette').click()
  await check()
  await control('Cloud ferry').click()
  await page.setViewportSize({width:height,height:width})
  await expect(page.getByRole('status')).toHaveText('Offline sample | Cloud ferry')
  await check()
  if(width===360){
    const render=()=>page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await render()
    const baseline=await canvas.getAttribute('data-resources')
    for(let i=0;i<3;i++){
      await control('Launch').click()
      await control('Retry').click()
      await render()
      expect(await canvas.getAttribute('data-resources')).toBe(baseline)
    }
  }
  await control('Remove').click()
  await expect(page.getByRole('textbox')).toBeVisible()
  expect(errors).toEqual([])
})

test('Canvas fallback without WebGL',async({page})=>{
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]){
      return type==='webgl2'?null:Reflect.apply(original,this,[type,...args])
    } as typeof original
  })
  await page.goto('/?renderer=3d')
  await expect(page.locator('canvas')).toHaveAttribute('data-renderer','2d')
  await expect(page.locator('#run')).toBeEnabled()
})
