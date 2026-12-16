// Run against a local Next production server built with NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST396000.
const { strict: assert } = process.getBuiltinModule('node:assert')
const origin = 'https://sitepilot.co'
const paths = ['/ai-implementation-cost-calculator-enterprise-2026','/hosting-platform-fit-scorecard-2026','/ai-procurement-decision-matrix-tool-2026']
async function run(browser) {
  const ctx = await browser.newContext({serviceWorkers:'block'})
  await ctx.routeWebSocket('**/*', ws => ws.close())
  const scripts = []
  await ctx.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.hostname === 'www.googletagmanager.com') {
      scripts.push(url.searchParams.get('id'))
      return route.fulfill({contentType:'application/javascript',body:'/* offline stub */'})
    }
    if (url.origin !== origin) return route.abort()
    const res = await route.fetch({url:'http://127.0.0.1:41396'+url.pathname+url.search,maxRedirects:0})
    return route.fulfill({response:res})
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(12000)
  const click = name => page.getByRole('button',{name,exact:true}).click()
  const events = async () => {
    const frame = page.frames().find(f => f.parentFrame() && f.url()===origin+'/')
    if (!frame) return []
    return frame.evaluate(()=>window.dataLayer.filter(a=>a[0]==='event').map(a=>[a[1],a[2]]))
  }
  await page.goto(origin+'/?private=hidden')
  await click('Decline')
  await page.getByText('· Off',{exact:false}).first().waitFor()
  assert.equal(scripts.length,0)
  for (const path of paths) {
    await page.goto(origin+path+'?private=hidden#secret')
    await page.getByText('· Off',{exact:false}).first().waitFor()
    await click('Mark complete')
    assert.equal(await page.locator('iframe[src="/measurement.html"]').count(),0)
    await click('Analytics preferences'); await click('Allow analytics')
    await page.waitForFunction(()=>document.querySelector('iframe[src="/measurement.html"]')?.dataset.ready==='1')
    await click('Mark complete')
    await page.waitForFunction(()=>document.querySelector('iframe[src="/measurement.html"]').contentWindow.dataLayer.some(a=>a[1]==='tool_complete'))
    const data=await events()
    console.log(path,scripts.at(-1),data.map(a=>a[0]),await page.title())
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),origin+path)
    assert(!JSON.stringify(data).includes('hidden')&&!JSON.stringify(data).includes('secret'))
    assert(data.every(a=>a[1].page_path===path&&a[1].tool_id))
    assert.deepEqual(data.map(a=>a[0]),['page_view','tool_start','tool_complete'])
    assert.equal(scripts.at(-1),'G-TEST396000')
    await click('Analytics preferences');await click('Decline')
    await page.locator('iframe[src="/measurement.html"]').waitFor({state:'detached'})
  }
  assert.equal(scripts.length,paths.length)
  await page.close() // A same-origin tab would receive the synthetic consent storage event.
  for (const flag of ['doNotTrack','globalPrivacyControl']) {
    const tab = await ctx.newPage()
    await tab.addInitScript(key => {
      localStorage.setItem('sitepilot-analytics-consent','accepted')
      Object.defineProperty(navigator,key,{value:key==='doNotTrack'?'1':true})
    },flag)
    await tab.goto(origin+paths[0])
    await tab.getByText('· Off',{exact:false}).first().waitFor()
    await tab.getByRole('button',{name:'Mark complete'}).click()
    assert.equal(await tab.locator('iframe[src="/measurement.html"]').count(),0)
    await tab.close()
  }
  assert.equal(scripts.length,paths.length)
  console.log('Consent withdrawal, DNT and GPC passed')
  await ctx.close()
}
;(async()=>{const {chromium}=await import('playwright');const browser=await chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});try{await run(browser)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
