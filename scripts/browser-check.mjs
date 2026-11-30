import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {branches} from '../src/data.js';
const base=process.env.SITE_URL||'http://localhost:5173/';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
const go=async hash=>page.goto(base+hash);
const dialog=page.getByRole('dialog',{name:'SS Menu Finder'});
const next=()=>dialog.getByRole('button',{name:'Continue',exact:true}).click();
const checkLimit=async max=>{assert.ok((await page.locator('.dish-card .price').allTextContents()).every(s=>Number(s.replace('AED ',''))<=max));};
try{
 console.log('Homepage and unobstructed invitation removal');
 await go('');await page.locator('.portrait-frame img').evaluate(i=>i.decode());
 await page.screenshot({path:'/tmp/revision-desktop.png',fullPage:true,animations:'disabled'});
 assert.equal(await page.locator('.invitation').count(),0);
 assert.equal(await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(17, 17, 17)');
 assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(17, 17, 17)');
 console.log('All restaurants and branch directions');await go('#restaurants');
 await expect(page.locator('.portfolio-project')).toHaveCount(6);
 for(const name of ['KAIZU','KYOKO','Nashmeyyeh','FruitMania','Jaj Makeena','SAKAI']){
  await expect(page.locator('.portfolio-project').getByRole('heading',{name,exact:true})).toBeVisible();
  const control=page.locator('.brand-accordion').getByRole('button',{name,exact:true});
  if(await control.getAttribute('aria-expanded')!=='true')await control.click();
  const region=page.getByRole('region',{name,exact:true});await expect(region).toBeVisible();await expect(region.locator('.accordion-previews button')).toHaveCount(3);
  await region.locator('.accordion-previews button').nth(1).click();await expect(region.locator('.accordion-previews button').nth(1)).toHaveAttribute('aria-pressed','true');
  if(name==='Jaj Makeena'){await expect(page.locator('.accordion-feature .intentional-placeholder')).toBeVisible();}
 }
 await page.locator('.brand-accordion').getByRole('button',{name:'KAIZU',exact:true}).focus();await page.keyboard.press('ArrowDown');await expect(page.locator('.brand-accordion').getByRole('button',{name:'KYOKO',exact:true})).toBeFocused();
 await page.getByLabel('Gallery FruitMania directions branch').selectOption('fruitmania-al-ain');await expect(page.locator('.project-fruitmania .brand-directions a')).toHaveAttribute('href',branches.find(b=>b.id==='fruitmania-al-ain').directions);
 console.log('Focused finder: meal flow, groups, state, original budget and curation');await go('');
 await page.locator('.craving-feature [data-craving="Sushi"]').click();
 await expect(dialog).toBeVisible();await expect(dialog.locator('.cravings').getByRole('button',{name:'Sushi',exact:true})).toHaveAttribute('aria-pressed','true');
 assert.equal(await dialog.locator('.finder-live-summary').count(),0);
 await next();await expect(dialog.getByRole('group',{name:'Protein',exact:true})).toBeVisible();await expect(dialog.getByRole('group',{name:'Preparation',exact:true})).toBeVisible();await expect(dialog.getByRole('group',{name:'Spice preference',exact:true})).toBeVisible();
 await dialog.getByRole('group',{name:'Preparation',exact:true}).getByRole('button',{name:'Cooked',exact:true}).click();
 await dialog.getByRole('button',{name:'Back',exact:true}).click();await expect(dialog.locator('.cravings').getByRole('button',{name:'Sushi',exact:true})).toHaveAttribute('aria-pressed','true');await next();await expect(dialog.getByRole('button',{name:'Cooked',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.screenshot({path:'/tmp/revision-preferences.png',animations:'disabled'});
 await next();assert.ok(await dialog.locator('input').evaluateAll(items=>items.length>0&&items.every(el=>parseFloat(getComputedStyle(el).fontSize)>=16)));await dialog.getByRole('button',{name:'Up to AED 50',exact:true}).click();await next();
 await expect(dialog.getByRole('button',{name:'All locations',exact:false})).toBeVisible();assert.equal(await dialog.locator('.branch-choices').count(),0);
 await dialog.getByRole('button',{name:'Show my matches',exact:true}).click();await expect(page.getByRole('heading',{name:'Your matches.',exact:true})).toBeVisible();
 await expect(page.locator('.dish-card')).toHaveCount(6);await checkLimit(50);assert.ok((await page.locator('.dish-card').evaluateAll(items=>items.map(e=>e.dataset.role))).every(r=>r==='meal'));
 await page.screenshot({path:'/tmp/revision-matches.png',fullPage:true,animations:'disabled'});
 await page.getByRole('button',{name:'See more matches',exact:true}).click();await expect(page.locator('.dish-card')).toHaveCount(12);await checkLimit(50);
 await page.getByRole('button',{name:'Change answers',exact:true}).click();await dialog.locator('.compact-summary>summary').click();await dialog.getByRole('button',{name:'Edit budget',exact:true}).click();await expect(dialog.getByRole('button',{name:'Up to AED 50',exact:true})).toHaveAttribute('aria-pressed','true');await dialog.getByRole('textbox').count();
 await dialog.getByLabel('Custom maximum price per dish').fill('1');await next();await dialog.getByRole('button',{name:'Show my matches',exact:true}).click();await expect(page.getByText('No matches this time.')).toBeVisible();await expect(page.getByRole('button',{name:'Adjust budget',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Change craving',exact:true}).click();await expect(dialog.locator('.cravings').getByRole('button',{name:'Sushi',exact:true})).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');
 console.log('Dessert and drink flows skip irrelevant preferences');
 for(const [craving,role] of [['Desserts','dessert'],['Juices','drink']]){
  await go('');await page.locator(`.craving-feature [data-craving="${craving}"]`).click();await next();await expect(dialog.getByRole('heading',{name:'What’s your budget?',exact:true})).toBeVisible();await expect(dialog.locator('.progress')).toHaveAttribute('aria-label','Step 2 of 3');
  await dialog.getByRole('button',{name:'Up to AED 50',exact:true}).click();await next();
  if(craving==='Juices'){await dialog.getByRole('button',{name:'Choose a branch',exact:false}).click();await expect(dialog.locator('.branch-choices')).toBeVisible();await dialog.locator('.branch-choices').getByRole('button',{name:'FruitMania Abu Dhabi',exact:true}).click();}
  await dialog.getByRole('button',{name:'Show my matches',exact:true}).click();await expect(page.locator('.dish-card')).toHaveCount(6);await checkLimit(50);assert.ok((await page.locator('.dish-card').evaluateAll(items=>items.map(e=>e.dataset.role))).every(r=>r===role));
 }
 console.log('Surprise meals and location denial');
 await go('');await page.locator('nav').getByRole('button',{name:'SS Menu Finder',exact:true}).click();await dialog.locator('.compact-summary>summary').click();await dialog.getByRole('button',{name:'Start again',exact:true}).click();await expect(dialog.locator('.surprise-choice')).toHaveAttribute('aria-pressed','true');await next();await next();await dialog.getByRole('button',{name:'Up to AED 75',exact:true}).click();await next();
 await page.evaluate(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(_,fail)=>fail({code:1})},configurable:true}));await dialog.getByRole('button',{name:'Near me',exact:false}).click();await expect(dialog.getByRole('status').filter({hasText:'Location could not be shared'})).toBeVisible();await dialog.getByRole('button',{name:'Show matches in all locations',exact:true}).click();await expect(page.locator('.dish-card')).toHaveCount(6);await checkLimit(75);assert.ok((await page.locator('.dish-card').evaluateAll(items=>items.map(e=>e.dataset.role))).every(r=>r==='meal'));assert.ok(new Set(await page.locator('.dish-restaurant>span').allTextContents()).size>=4);
 console.log('Browse stays complete, searchable, and separately filtered');
 await page.getByRole('button',{name:'Browse all dishes',exact:true}).first().click();await expect(page.getByRole('heading',{name:'Browse all dishes.',exact:true})).toBeVisible();
 for(const name of ['KAIZU','KYOKO','Nashmeyyeh','FruitMania','Jaj Makeena','SAKAI']){await page.getByRole('textbox',{name:'Search dishes',exact:true}).fill(name);await expect(page.locator('.dish-card').first()).toBeVisible();}
 await page.getByRole('textbox',{name:'Search dishes',exact:true}).fill('Garlic Sauce');await expect(page.locator('.dish-card').first()).toBeVisible();await page.getByRole('button',{name:'Clear filters',exact:true}).click();
 console.log('Map, seven exact directions, and location state');await go('#locations');await expect(page.locator('.branch-pin-shell')).toHaveCount(7);await expect(page.locator('.branch')).toHaveCount(7);
 assert.equal(await page.locator('.map-pan').count(),0);
 for(const branch of branches){const card=page.locator(`[data-branch="${branch.id}"]`);await expect(card.getByRole('link',{name:'Get directions',exact:true})).toHaveAttribute('href',branch.directions);await card.locator('.branch-select').click();await expect(card).toHaveClass(/selected/);await expect(page.locator('.leaflet-popup-content')).toHaveCount(1);}
 await page.getByRole('button',{name:'Show all locations',exact:true}).click();await page.getByRole('button',{name:'FruitMania · Al Ain map pin',exact:true}).click();await expect(page.locator('[data-branch="fruitmania-al-ain"]')).toHaveClass(/selected/);await expect(page.locator('[data-branch="fruitmania-al-ain"]')).toBeInViewport();
 await page.getByRole('button',{name:'Show all locations',exact:true}).click();await page.getByRole('button',{name:'KYOKO · Abu Dhabi map pin',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.locator('[data-branch="kyoko-abu-dhabi"] .branch-select')).toBeFocused();
 await page.locator('.map-filter-chips').getByRole('button',{name:'FruitMania',exact:true}).click();await expect(page.locator('.branch-pin-shell')).toHaveCount(2);await expect(page.locator('.branch')).toHaveCount(2);
 await page.getByRole('button',{name:'Show all locations',exact:true}).click();
 await page.evaluate(()=>Object.defineProperty(navigator,'geolocation',{value:undefined,configurable:true}));await page.getByRole('button',{name:'Find restaurants near me',exact:true}).click();await expect(page.locator('main').getByRole('status').filter({hasText:'Location is unavailable'})).toBeVisible();
 await page.evaluate(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:ok=>ok({coords:{latitude:24.127,longitude:55.7005}})},configurable:true}));await page.getByRole('button',{name:'Find restaurants near me',exact:true}).click();await expect(page.locator('.branch').first()).toHaveAttribute('data-branch','fruitmania-al-ain');await expect(page.locator('.branch').first()).toHaveClass(/nearest/);
 console.log('Keyboard, typography, mobile, tablet and reduced motion');
 await page.locator('nav').getByRole('button',{name:'SS Menu Finder',exact:true}).click();await expect(dialog).toBeVisible();await dialog.getByRole('button',{name:'Close finder'}).focus();await page.keyboard.press('Shift+Tab');assert.ok(await dialog.evaluate(d=>d.contains(document.activeElement)));await page.keyboard.press('Escape');await expect(page.locator('nav').getByRole('button',{name:'SS Menu Finder',exact:true})).toBeFocused();
 for(const width of [768,390,320]){await page.setViewportSize({width,height:900});for(const hash of ['','#restaurants','#locations','#menu','#restaurant/jaj-makeena']){await go(hash);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow: ${width} ${hash}`);}await go('');await page.screenshot({path:`/tmp/revision-${width}.png`,fullPage:true,animations:'disabled'});}
 await page.setViewportSize({width:390,height:844});await go('');await page.locator('.craving-feature [data-craving="Ramen"]').click();await page.screenshot({path:'/tmp/revision-finder-mobile.png',fullPage:false,animations:'disabled'});assert.ok(await dialog.locator('.cravings button').evaluateAll(items=>items.length>0&&items.every(el=>parseFloat(getComputedStyle(el).fontSize)>=16)));await next();await expect(dialog.getByRole('group',{name:'Protein',exact:true})).toBeVisible();await page.keyboard.press('Escape');
 await go('#locations');await page.getByRole('button',{name:'Explore map',exact:true}).click();await expect(page.locator('.map')).toBeVisible();await page.getByRole('button',{name:'FruitMania · Al Ain map pin',exact:true}).click();await expect(page.locator('.branch-list')).toBeVisible();await expect(page.locator('[data-branch="fruitmania-al-ain"]')).toHaveClass(/selected/);await expect(page.locator('[data-branch="fruitmania-al-ain"]')).toBeInViewport();
 await page.emulateMedia({reducedMotion:'reduce'});await go('#restaurants');assert.equal(await page.locator('.personal-hero-art').evaluate(e=>getComputedStyle(e).animationName),'none');assert.deepEqual(errors,[]);
 const touchContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const touch=await touchContext.newPage();await touch.route('https://basemaps.cartocdn.com/**',route=>route.abort());await touch.route('https://tile.openstreetmap.org/**',route=>route.abort());
 await touch.goto(base+'#locations');await touch.getByRole('button',{name:'Explore map',exact:true}).tap();await expect(touch.locator('.regional-land[data-country="United Arab Emirates"]')).toBeVisible();await touch.getByRole('button',{name:'Street detail',exact:true}).tap();await expect(touch.getByText('Street tiles could not load.',{exact:false})).toBeVisible();await expect(touch.locator('.branch-pin-shell')).toHaveCount(7);assert.equal(await touch.locator('.map').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(22, 38, 48)');
 await touch.getByRole('button',{name:'Branch list',exact:true}).tap();await expect(touch.locator('.branch-list')).toBeVisible();await touch.goto(base);await touch.getByRole('button',{name:'Toggle navigation'}).tap();await touch.locator('nav').getByRole('button',{name:'SS Menu Finder',exact:true}).tap();await expect(touch.getByRole('dialog')).toBeVisible();
 const actionBox=await touch.getByRole('dialog').getByRole('button',{name:'Continue',exact:true}).boundingBox();assert.ok(actionBox&&actionBox.y+actionBox.height<=844);await touch.getByRole('button',{name:'Close finder',exact:true}).tap();await expect(touch.getByRole('button',{name:'Toggle navigation'})).toBeFocused();await touchContext.close();

 console.log('PASS: responsive revisions, curation, full finder, all branches, keyboard, and location flows.');
}finally{await browser.close();}
