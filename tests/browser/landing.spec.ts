import { test, expect } from '@playwright/test';
test('First visit welcomes visitors and offers a clear way to explore independently',async({page})=>{
await page.goto('/');
const dialog=page.locator('.onboarding-dialog');
await expect(dialog).toBeHidden();
await page.locator('#openDiary').click();await page.locator('#enterSpace').click();
await expect(dialog).toBeVisible();await expect(page.locator('#onboardingTitle')).toHaveText('Welcome to your little space');
await expect(page.locator('#onboardingDescription')).toContainText('Start anywhere, at your own pace.');
await expect(page.locator('#exploreOnMyOwn')).toBeFocused();
await page.locator('#exploreOnMyOwn').click();await expect(dialog).toBeHidden();await expect(page.locator('#appShell')).toBeVisible();
expect(await page.evaluate(()=>localStorage.getItem('a-little-somewhere.welcome.v1'))).toBe('done');
await page.reload();await expect(page.locator('#appShell')).toBeVisible();await expect(dialog).toBeHidden();
});
test('Direct first visit can dismiss onboarding with Escape and remembers the choice',async({page})=>{
await page.goto('/#space');
const dialog=page.locator('.onboarding-dialog');
await expect(dialog).toBeVisible();await page.keyboard.press('Escape');await expect(dialog).toBeHidden();
expect(await page.evaluate(()=>localStorage.getItem('a-little-somewhere.welcome.v1'))).toBe('done');
await page.reload();await expect(page.locator('#appShell')).toBeVisible();await expect(dialog).toBeHidden();
});
test('Landing does not render the left floral stationery illustration',async({page})=>{
await page.goto('/');
await expect(page.locator('.scene-left-stationery')).toHaveCount(0);
});
test('Desktop diary button fits in a short default-zoom viewport',async({page})=>{
await page.setViewportSize({width:1440,height:650});await page.goto('/');
const button=page.locator('#openDiary'),bounds=await button.boundingBox(),heading=await page.locator('.welcome-intro h1').boundingBox();
expect(bounds).not.toBeNull();expect(heading).not.toBeNull();expect(bounds!.y).toBeGreaterThanOrEqual(heading!.y+heading!.height);expect(bounds!.y-(heading!.y+heading!.height)).toBeLessThanOrEqual(50);expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(650);
const composition=await page.evaluate(()=>{const stage=document.querySelector('.welcome-stage')!.getBoundingClientRect(),title=document.querySelector('.welcome-intro h1')!,range=document.createRange();range.selectNodeContents(title);const titleRight=Math.max(...[...range.getClientRects()].map(rect=>rect.right)),action=document.querySelector('#openDiary')!.getBoundingClientRect(),book=document.querySelector('#diaryBook')!.getBoundingClientRect();return {center:stage.left+stage.width/2,gap:book.left-Math.max(titleRight,action.right)};});
expect(Math.abs(composition.center-720)).toBeLessThan(1);expect(composition.gap).toBeGreaterThanOrEqual(0);expect(composition.gap).toBeLessThanOrEqual(140);
expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1)).toBe(true);
await page.screenshot({path:'test-results/landing-short-desktop.png'});
await expect(page.locator('#enterSpace')).toBeHidden();
await button.click();await expect(page.locator('#enterSpace')).toBeFocused();
await page.locator('#enterSpace').evaluate(el=>Promise.all(el.getAnimations().map(animation=>animation.finished)));
const next=await page.locator('#enterSpace').boundingBox();
expect(next).not.toBeNull();expect(Math.abs(next!.y-bounds!.y)).toBeLessThanOrEqual(1);expect(Math.abs(next!.x-bounds!.x)).toBeLessThanOrEqual(1);
});
test('Wide landing fills the viewport and centers the complete diary composition',async({page})=>{
await page.setViewportSize({width:1632,height:768});await page.goto('/');
const layout=await page.evaluate(()=>{const rect=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect(),title=document.querySelector('.welcome-intro h1')!,range=document.createRange();range.selectNodeContents(title);const titleRight=Math.max(...[...range.getClientRects()].map(line=>line.right)),landing=rect('#landing'),stage=rect('.welcome-stage'),parts=['.welcome-intro h1','#openDiary','.desk-note','.desk-flower','.diary-book','.desk-pencil','.hot-chocolate'].map(rect),left=Math.min(...parts.map(part=>part.left)),right=Math.max(...parts.map(part=>part.right));return {viewport:{width:innerWidth,height:innerHeight},landing:{left:landing.left,top:landing.top,width:landing.width,height:landing.height},stage:{left:stage.left,top:stage.top,width:stage.width,height:stage.height,bottom:stage.bottom},landingPaddingBottom:parseFloat(getComputedStyle(document.querySelector('#landing')!).paddingBottom),compositionCenter:(left+right)/2,viewportCenter:innerWidth/2,gap:rect('#diaryBook').left-Math.max(titleRight,rect('#openDiary').right),noteGap:rect('.desk-note').left-titleRight,scroll:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight}}});
expect(layout.landing).toEqual({left:0,top:0,width:layout.viewport.width,height:layout.viewport.height});
expect(Math.abs(layout.stage.left+layout.stage.width/2-layout.viewportCenter)).toBeLessThan(1);
expect(Math.abs(layout.stage.bottom+layout.landingPaddingBottom-layout.viewport.height)).toBeLessThanOrEqual(1);
expect(Math.abs(layout.compositionCenter-layout.viewportCenter)).toBeLessThanOrEqual(40);
expect(layout.gap).toBeGreaterThanOrEqual(0);expect(layout.gap).toBeLessThanOrEqual(140);
expect(layout.noteGap).toBeGreaterThanOrEqual(0);
expect(layout.scroll.width).toBeLessThanOrEqual(layout.viewport.width+1);expect(layout.scroll.height).toBeLessThanOrEqual(layout.viewport.height+1);
await page.screenshot({path:'test-results/landing-wide-centered.png'});
});
for(const width of [390,768,1440,1680])test(`Diary entrance and saved app navigation at ${width}px`,async({page})=>{
await page.setViewportSize({width,height:900});await page.goto('/');
await expect(page.locator('#landing')).toBeVisible();await expect(page.locator('#appShell')).toBeHidden();
await expect(page.locator('.diary-inside')).toHaveAttribute('inert','');
await expect(page.getByText('Skip to my space',{exact:true})).toHaveCount(0);
await expect(page.locator('.scene-left-stationery')).toHaveCount(0);
await page.getByRole('button',{name:'Flutter the paper butterfly'}).click();await expect(page.locator('.scene-butterfly')).toHaveAttribute('aria-pressed','true');
await page.getByRole('button',{name:'Tug the ribbon'}).click();await expect(page.locator('.scene-ribbon')).toHaveAttribute('aria-pressed','true');
await page.mouse.move(200,250);
await page.getByRole('button',{name:'Turn over the paper note'}).click();await expect(page.locator('#paperNote')).toHaveAttribute('aria-pressed','true');
await page.getByRole('button',{name:'Turn the pressed flower'}).click();await expect(page.locator('#pressedFlower')).toHaveAttribute('aria-pressed','true');
expect(await page.locator('.welcome-mast').evaluate(el=>el.getBoundingClientRect().left)).toBeGreaterThanOrEqual(0);
await page.screenshot({path:`test-results/landing-${width}.png`});
await page.locator('#openDiary').click();await expect(page.locator('#enterSpace')).toBeFocused();await expect(page.locator('#openDiary')).toBeHidden();
expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
const centres=await page.evaluate(()=>{const book=document.getElementById('diaryBook')!.getBoundingClientRect(),desk=document.querySelector('.diary-desk')!.getBoundingClientRect();return {book:book.left+book.width/2,desk:desk.left+desk.width/2};});
expect(Math.abs(centres.book-centres.desk)).toBeLessThan(1);
if(width>=1300){const composition=await page.evaluate(()=>{const stage=document.querySelector('.welcome-stage')!.getBoundingClientRect(),title=document.querySelector('.welcome-intro h1')!,range=document.createRange();range.selectNodeContents(title);const titleRight=Math.max(...[...range.getClientRects()].map(rect=>rect.right)),action=document.querySelector('#openDiary')!.getBoundingClientRect(),book=document.querySelector('#diaryBook')!.getBoundingClientRect(),note=document.querySelector('.desk-note')!.getBoundingClientRect();return {center:stage.left+stage.width/2,gap:book.left-Math.max(titleRight,action.right),noteGap:note.left-titleRight};});expect(Math.abs(composition.center-width/2)).toBeLessThan(1);expect(composition.gap).toBeGreaterThanOrEqual(0);expect(composition.gap).toBeLessThanOrEqual(140);expect(composition.noteGap).toBeGreaterThanOrEqual(0);}
await page.screenshot({path:`test-results/diary-open-${width}.png`});
await page.locator('#enterSpace').click();await expect(page.locator('#appShell')).toBeVisible();await expect(page.locator('#landing')).toBeHidden();await page.locator('#exploreOnMyOwn').click();
await page.locator('#newTaskText').fill('From my diary');await page.locator('#addTaskBtn').click();await expect(page.locator('.task-text')).toHaveText('From my diary');
await page.locator('#returnCover').click();await expect(page.locator('#landing')).toBeVisible();await page.goBack();await expect(page.locator('#appShell')).toBeVisible();await page.reload();await expect(page.locator('.task-text')).toHaveText('From my diary');
});
test('Reduced motion, keyboard entry, and offline cover entrance',async({page,context})=>{
await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
await page.locator('#openDiary').focus();await page.keyboard.press('Enter');await expect(page.locator('#enterSpace')).toBeFocused();
expect(await page.locator('#diaryCover').evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
await page.locator('#enterSpace').focus();await page.keyboard.press('Enter');await expect(page.locator('#appShell')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.onboarding-dialog')).toBeHidden();
await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();
await context.setOffline(true);await page.goto('/');await expect(page.locator('#landing')).toBeVisible();await page.locator('#openDiary').click();await page.locator('#enterSpace').click();await expect(page.locator('#newTaskText')).toBeVisible();await context.setOffline(false);
});
