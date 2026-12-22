import { test, expect, type Page } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('a-little-somewhere.welcome.v1','done'));await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.route('https://fonts.gstatic.com/**',r=>r.abort());await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#space');});
const tab=(page:Page,name:string)=>page.getByRole('navigation').getByRole('button',{name,exact:true}).click();
async function setupPrivate(page:Page){await tab(page,'Journal');await page.locator('#journalPinInput').fill('my secret flower garden');await page.locator('#confirmPassphrase').fill('my secret flower garden');await page.locator('#unlockJournalBtn').click();await expect(page.locator('#journalContent')).toBeVisible();await expect(page.locator('#journalText')).toHaveAttribute('contenteditable','true');}
async function unlock(page:Page){await page.locator('#journalPinInput').fill('my secret flower garden');await page.locator('#unlockJournalBtn').click();await expect(page.locator('#journalText')).toHaveAttribute('contenteditable','true');}
async function writeFailure(page:Page,value:boolean){await page.evaluate(value=>{const w=window as unknown as {failWrites:boolean;originalPut:typeof IDBObjectStore.prototype.put};if(!w.originalPut){w.originalPut=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args:Parameters<IDBObjectStore['put']>){if(w.failWrites)throw new DOMException('Simulated storage full','QuotaExceededError');return w.originalPut.apply(this,args);};}w.failWrites=value;},value);}
async function photo(page:Page,portrait=false){const base64=await page.evaluate(p=>{const c=document.createElement('canvas');c.width=p?40:80;c.height=p?80:40;const ctx=c.getContext('2d')!;ctx.fillStyle='#f2aac3';ctx.fillRect(0,0,c.width,c.height);return c.toDataURL('image/png').split(',')[1];},portrait);return {name:portrait?'portrait.png':'landscape.png',mimeType:'image/png',buffer:Buffer.from(base64,'base64')};}

test('Planner recurrence, completion, exceptions and future deletion survive reload',async({page})=>{
  await page.locator('#newTaskText').fill('A daily walk');await page.locator('#newTaskNotes').fill('A gentle start');await page.locator('#repeatSelect').selectOption('daily');await page.locator('#importantToggle').click();await page.locator('#addTaskBtn').click();await expect(page.locator('.task-text')).toHaveText('A daily walk');
  await page.locator('.task-check').check();await expect(page.locator('#progressText')).toContainText('1 of 1');await page.reload();await expect(page.locator('.task-check')).toBeChecked();
  await page.locator('#nextDayBtn').click();await expect(page.locator('.task-check')).not.toBeChecked();await page.locator('.task-del').click();await page.locator('#choiceJustThis').click();await expect(page.locator('.task-text')).toHaveCount(0);
  await page.locator('#nextDayBtn').click();await expect(page.locator('.task-text')).toHaveText('A daily walk');await page.locator('.task-del').click();await page.locator('#choiceAllFuture').click();await page.locator('#nextDayBtn').click();await expect(page.locator('.task-text')).toHaveCount(0);
  await page.locator('#todayBtn').click();await expect(page.locator('.task-check')).toBeChecked();
});
test('Main menu is aligned with header actions and opens accessibly on desktop and mobile',async({page})=>{
  for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:700}]){
    await page.setViewportSize(viewport);
    const menu=page.locator('#mainMenu'),summary=menu.locator('summary'),panel=menu.locator('.main-menu-panel');
    await expect(summary).toHaveAttribute('aria-expanded','false');
    const headerBefore=await page.locator('header.top').boundingBox(),tabsBefore=await page.getByRole('navigation',{name:'Your scrapbook sections'}).boundingBox(),mainBefore=await page.locator('main').boundingBox();
    await summary.click();await expect(menu).toHaveAttribute('open','');await expect(summary).toHaveAttribute('aria-expanded','true');
    await expect(panel).toBeVisible();await expect(panel).toContainText('Settings');await expect(panel).toContainText('Motivational Jar');
    await expect(panel.getByRole('button',{name:/Settings/})).toBeDisabled();await expect(panel.getByRole('button',{name:/Motivational Jar/})).toBeDisabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    const panelBox=await panel.boundingBox();expect(panelBox).not.toBeNull();expect(panelBox!.x).toBeGreaterThanOrEqual(0);expect(panelBox!.x+panelBox!.width).toBeLessThanOrEqual(viewport.width+1);
    const tabsBox=await page.getByRole('navigation',{name:'Your scrapbook sections'}).boundingBox();expect(tabsBox).not.toBeNull();
    const headerAfter=await page.locator('header.top').boundingBox(),mainAfter=await page.locator('main').boundingBox();
    expect(headerAfter).toEqual(headerBefore);expect(tabsBox).toEqual(tabsBefore);expect(mainAfter).toEqual(mainBefore);
    const tabsDoNotOverlapPanel=panelBox!.x+panelBox!.width<=tabsBox!.x+1||tabsBox!.x+tabsBox!.width<=panelBox!.x+1||panelBox!.y+panelBox!.height<=tabsBox!.y+1||tabsBox!.y+tabsBox!.height<=panelBox!.y+1;
    expect(tabsDoNotOverlapPanel).toBe(true);
    const itemSpacing=await panel.evaluate(element=>Array.from(element.querySelectorAll('li button')).every(button=>{const [label,badge]=Array.from(button.children) as HTMLElement[];return label.getBoundingClientRect().right+8<=badge.getBoundingClientRect().left;}));expect(itemSpacing).toBe(true);
    await page.keyboard.press('Escape');await expect(menu).not.toHaveAttribute('open','');await expect(summary).toHaveAttribute('aria-expanded','false');await expect(summary).toBeFocused();
    await summary.click();await page.getByRole('navigation',{name:'Your scrapbook sections'}).getByRole('button',{name:'Reflect'}).click();await expect(menu).not.toHaveAttribute('open','');
    await expect(page.getByRole('navigation',{name:'Your scrapbook sections'})).toBeVisible();
  }
});
test('A little later keeps tasks undated, moves task occurrences, and plans them onto the selected day',async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  const laterBtn=page.locator('#laterTaskForm button[type="submit"]');
  const addBtn=page.locator('#addTaskBtn');
  const beforeLaterBox=(await laterBtn.boundingBox())!;
  const addBtnBox=(await addBtn.boundingBox())!;
  expect(Math.abs(beforeLaterBox.height-addBtnBox.height)).toBeLessThanOrEqual(2);
  await page.locator('#laterTaskNotes').evaluate(el=>{(el as HTMLTextAreaElement).style.height='260px';});
  const afterLaterBox=(await laterBtn.boundingBox())!;
  expect(Math.abs(afterLaterBox.height-beforeLaterBox.height)).toBeLessThanOrEqual(1);
  expect(Math.abs(afterLaterBox.y-beforeLaterBox.y)).toBeLessThanOrEqual(1);
  await page.locator('#laterTaskNotes').evaluate(el=>{(el as HTMLTextAreaElement).style.height='';});
  await page.setViewportSize({width:390,height:844});
  await page.locator('#laterTaskText').fill('Visit the flower shop');await page.locator('#laterTaskNotes').fill('Maybe this weekend');await page.locator('#laterTaskForm button[type="submit"]').click();
  await expect(page.locator('#laterTaskList .later-task-item')).toHaveCount(1);await expect(page.locator('#laterTaskList')).toContainText('Maybe this weekend');
  await page.locator('#newTaskText').fill('Pick up a parcel');await page.locator('#newTaskNotes').fill('At the post office');await page.locator('#addTaskBtn').click();
  let parcel=page.locator('#dayTaskList .task-item-single').filter({hasText:'Pick up a parcel'});await parcel.locator('summary.reason-link').click();await parcel.locator('[data-reason]').fill('Remember my parcel card');await parcel.locator('.reason-save').click();parcel=page.locator('#dayTaskList .task-item-single').filter({hasText:'Pick up a parcel'});await parcel.locator('.move-to-later').click();
  await expect(page.locator('#dayTaskList')).not.toContainText('Pick up a parcel');await expect(page.locator('#laterTaskList .later-task-item')).toHaveCount(2);await expect(page.locator('#laterTaskList')).toContainText('Remember my parcel card');
  const shop=page.locator('#laterTaskList .later-task-item').filter({hasText:'Visit the flower shop'});await shop.locator('.plan-later-task').click();
  await expect(page.locator('#dayTaskList')).toContainText('Visit the flower shop');await expect(page.locator('#dayTaskList')).toContainText('Maybe this weekend');await expect(page.locator('#laterTaskList .later-task-item')).toHaveCount(1);
  const parcelLater=page.locator('#laterTaskList .later-task-item').filter({hasText:'Pick up a parcel'});await parcelLater.locator('.plan-later-task').click();await expect(page.locator('#dayTaskList')).toContainText('Remember my parcel card');
  await page.locator('#repeatSelect').selectOption('daily');await page.locator('#newTaskText').fill('Water the plants');await page.locator('#addTaskBtn').click();
  const recurring=page.locator('#dayTaskList .task-item-single').filter({hasText:'Water the plants'});await recurring.locator('.move-to-later').click();
  await expect(page.locator('#dayTaskList')).not.toContainText('Water the plants');await expect(page.locator('#laterTaskList')).toContainText('Water the plants');
  await page.locator('#nextDayBtn').click();await expect(page.locator('#dayTaskList')).toContainText('Water the plants');
  await page.reload();await expect(page.locator('#laterTaskList')).toContainText('Water the plants');
  await page.locator('#laterTaskList .later-task-item').filter({hasText:'Water the plants'}).locator('.delete-later-task').click();await expect(page.locator('#laterTaskList')).not.toContainText('Water the plants');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('Planner retains failed form input, retries once, and preserves drafts across navigation',async({page})=>{
  await page.locator('#newTaskText').fill('Keep my task');await page.locator('#newTaskNotes').fill('Keep my details');await writeFailure(page,true);await page.locator('#addTaskBtn').click();await expect(page.locator('#appError')).toBeVisible();await expect(page.locator('#newTaskText')).toHaveValue('Keep my task');
  await writeFailure(page,false);await page.locator('#appRetry').click();await expect(page.locator('.task-text')).toHaveCount(1);await page.locator('#newTaskText').fill('Tomorrow draft');await page.locator('#nextDayBtn').click();await page.locator('#prevDayBtn').click();await expect(page.locator('#newTaskText')).toHaveValue('Tomorrow draft');
});
test('Reflect answers remain on their original dates through rapid navigation and gratitude actions',async({page})=>{
  await tab(page,'Reflect');await expect(page.locator('#promptAnswer')).toBeEnabled();await page.locator('#promptAnswer').fill('Original day answer');await page.locator('#nextRDayBtn').click();await expect(page.locator('#promptAnswer')).toHaveValue('');await page.locator('#promptAnswer').fill('Next day answer');await page.locator('#gratitudeInput').fill('A warm drink');await page.locator('#gratitudeAddBtn').click();await expect(page.locator('#promptAnswer')).toHaveValue('Next day answer');
  await page.locator('#prevRDayBtn').click();await expect(page.locator('#promptAnswer')).toHaveValue('Original day answer');await expect(page.locator('#saveState')).toHaveText('Saved');await page.reload();await tab(page,'Reflect');await expect(page.locator('#promptAnswer')).toHaveValue('Original day answer');
});
test('Journal preserves writing through mood, font, date, locking and reload',async({page})=>{
  await setupPrivate(page);await page.locator('#journalText').fill('A private little story');await expect(page.locator('#journalText')).toHaveCSS('outline-style','none');await page.getByRole('button',{name:'Mood happy',exact:true}).click();await page.locator('#fontPicker').selectOption("'Patrick Hand', cursive");await expect(page.locator('#journalText')).toHaveText('A private little story');await page.locator('#nextJDayBtn').click();await expect(page.locator('#journalText')).toBeEmpty();await page.locator('#prevJDayBtn').click();await expect(page.locator('#journalText')).toHaveText('A private little story');
  await page.screenshot({path:'test-results/journal-desktop.png',fullPage:true});await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalContent')).toBeHidden();await expect(page.locator('#journalText')).toBeEmpty();await page.reload();await tab(page,'Journal');await unlock(page);await expect(page.locator('#journalText')).toHaveText('A private little story');await expect(page.getByRole('button',{name:'Mood happy',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.locator('#fontPicker')).toHaveValue("'Patrick Hand', cursive");
});
test('Journal search matches private entry text, filters by date, opens a result and clears on lock',async({page})=>{
  await setupPrivate(page);
  const firstKey=await page.evaluate(()=>{const d=new Date(document.querySelector('#jDayNumBig')!.textContent!);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
  const secondKey=await page.evaluate(key=>{const d=new Date(`${key}T12:00:00`);d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;},firstKey);
  await page.locator('#journalText').fill('I saw a tiny moonflower beside the quiet path.');
  await page.locator('#nextJDayBtn').click();await expect(page.locator('#journalText')).toHaveAttribute('contenteditable','true');await page.locator('#journalText').fill('We shared warm tea after the rain.');
  await page.locator('#journalSearchToggle').click();
  await page.locator('#journalSearchText').fill('moonflower');await page.locator('#journalSearchForm button[type="submit"]').click();
  await expect(page.locator('#journalSearchResults .journal-search-result')).toHaveCount(1);
  await expect(page.locator('#journalSearchResults .journal-search-result')).toContainText('moonflower');
  await expect(page.locator('#journalSearchStatus')).toContainText('Found 1 entry');
  await page.locator('#journalSearchText').fill('tea');await page.locator('#journalSearchDate').fill(firstKey);
  await page.locator('#journalSearchForm button[type="submit"]').click();await expect(page.locator('#journalSearchResults .journal-search-result')).toHaveCount(0);await expect(page.locator('#journalSearchStatus')).toHaveText('No matching entries.');
  await page.locator('#journalSearchDate').fill(secondKey);
  await page.locator('#journalSearchForm button[type="submit"]').click();await expect(page.locator('#journalSearchResults .journal-search-result')).toHaveCount(1);
  await page.locator('#journalSearchText').fill('');await page.locator('#journalSearchForm button[type="submit"]').click();await expect(page.locator('#journalSearchResults .journal-search-result')).toHaveCount(1);
  await page.locator('#journalSearchResults .journal-search-result').click();await expect(page.locator('#journalText')).toHaveText('We shared warm tea after the rain.');
  await expect(page.locator('#journalSearch')).toBeHidden();
  await page.locator('#journalSearchToggle').click();await page.locator('#journalSearchText').fill('tea');await page.locator('#journalSearchForm button[type="submit"]').click();
  await expect(page.locator('#journalSearchResults .journal-search-result')).toHaveCount(1);
  await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalSearch')).toBeHidden();
  await expect(page.locator('#journalSearchResults')).toBeEmpty();await expect(page.locator('#journalSearchText')).toHaveValue('');await expect(page.locator('#journalSearchDate')).toHaveValue('');
});
test('Prompt Pocket is optional, inserts at the end of Journal writing, and saves privately',async({page})=>{
  await setupPrivate(page);await page.locator('#journalText').fill('My original journal entry');
  await expect(page.locator('#promptPocketToggle')).toHaveAttribute('aria-expanded','false');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('#promptPocketToggle').click();await expect(page.locator('#promptPocketSlip')).toBeVisible();
  await expect(page.locator('#promptPocketSlip')).toHaveCSS('animation-name','prompt-unfold');
  const firstPrompt=await page.locator('#promptPocketText').innerText();expect(firstPrompt.length).toBeGreaterThan(10);
  await expect(page.locator('#promptPocketUse')).toHaveCSS('background-color','rgb(150, 59, 93)');
  await page.locator('#promptPocketAnother').click();const prompt=await page.locator('#promptPocketText').innerText();expect(prompt).not.toBe(firstPrompt);
  await page.locator('#promptPocketUse').click();await expect(page.locator('#journalText')).toContainText('My original journal entry');await expect(page.locator('#journalText')).toContainText(prompt);
  await expect(page.locator('#journalText')).toHaveCSS('outline-style','none');
  await expect(page.locator('#promptPocketStatus')).toContainText('Prompt added');await expect(page.locator('#promptPocketToggle')).toHaveAttribute('aria-expanded','false');
  await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('#promptPocketSlip')).toHaveCSS('animation-duration','0s');
  await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalContent')).toBeHidden();await tab(page,'Journal');await unlock(page);
  await expect(page.locator('#journalText')).toContainText('My original journal entry');await expect(page.locator('#journalText')).toContainText(prompt);
});
test('Memories keep individual photo captions with their photos and frames',async({page})=>{
  await setupPrivate(page);await page.locator('#memoryImageInput').setInputFiles([await photo(page),await photo(page,true)]);
  await expect(page.locator('#memoryCounter')).toHaveText('1 / 2');await page.locator('#memoryPhotoCaption').fill('A bright little detail');
  await page.locator('#memoryNextPhoto').click();await expect(page.locator('#memoryPhotoCaption')).toHaveValue('');
  await page.locator('#memoryPhotoCaption').fill('The view on the way home');await page.locator('#memoryFrame').selectOption('tape');
  await page.locator('#nextJDayBtn').click();await page.locator('#prevJDayBtn').click();
  await expect(page.locator('#memoryPhotoCaption')).toHaveValue('A bright little detail');await page.locator('#memoryNextPhoto').click();
  await expect(page.locator('#memoryPhotoCaption')).toHaveValue('The view on the way home');await expect(page.locator('.memory-photo')).toHaveClass(/frame-tape/);
  await page.locator('#lockJournalBtn').click();await tab(page,'Journal');await unlock(page);
  await expect(page.locator('#memoryPhotoCaption')).toHaveValue('A bright little detail');await page.locator('#memoryNextPhoto').click();
  await expect(page.locator('#memoryPhotoCaption')).toHaveValue('The view on the way home');await expect(page.locator('.memory-photo')).toHaveClass(/frame-tape/);
  await page.locator('#memoryPrevPhoto').click();page.once('dialog',dialog=>dialog.accept());await page.locator('#memoryRemovePhoto').click();
  await expect(page.locator('#memoryCounter')).toHaveText('1 / 1');await expect(page.locator('#memoryPhotoCaption')).toHaveValue('The view on the way home');await expect(page.locator('.memory-photo')).toHaveClass(/frame-tape/);
});
test('Decorate stays beside the active section heading across tabs',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  const checkAligned=async(title:ReturnType<typeof page.locator>,toolbar:ReturnType<typeof page.locator>)=>{
    await expect(toolbar).toHaveCount(1);const titleBox=await title.boundingBox(),toolbarBox=await toolbar.boundingBox();
    expect(titleBox).not.toBeNull();expect(toolbarBox).not.toBeNull();expect(Math.abs((titleBox!.y+titleBox!.height/2)-(toolbarBox!.y+toolbarBox!.height/2))).toBeLessThan(24);
  };
  const checkJournalToolbarOutsideCard=async(card:ReturnType<typeof page.locator>)=>{
    const toolbar=page.locator('#tab-journal>.desk-toolbar'),host=page.locator('#tab-journal');
    await expect(toolbar).toHaveCount(1);const toolbarBox=await toolbar.boundingBox(),hostBox=await host.boundingBox(),cardBox=await card.boundingBox();
    expect(toolbarBox).not.toBeNull();expect(hostBox).not.toBeNull();expect(cardBox).not.toBeNull();
    expect(Math.abs((toolbarBox!.x+toolbarBox!.width)-(hostBox!.x+hostBox!.width))).toBeLessThan(1);expect(toolbarBox!.y+toolbarBox!.height).toBeLessThanOrEqual(cardBox!.y);
  };
  await checkAligned(page.locator('#tab-planner > .tab-heading-card h2'),page.locator('#tab-planner > .tab-heading-card .desk-toolbar'));
  await tab(page,'Reflect');await checkAligned(page.locator('#tab-reflect > .tab-heading-card h2'),page.locator('#tab-reflect > .tab-heading-card .desk-toolbar'));
  await tab(page,'Journal');await checkJournalToolbarOutsideCard(page.locator('#journalLockScreen>.card'));
  await setupPrivate(page);await checkJournalToolbarOutsideCard(page.locator('#journalContent>.card:first-child'));
  await tab(page,'Spin');await checkAligned(page.locator('#wheelCard .wheel-heading-copy h2'),page.locator('#wheelCard .wheel-heading-row .desk-toolbar'));
  await page.locator('#spinActivity').click();await expect(page.locator('#keepActivity')).toBeVisible();await checkAligned(page.locator('#wheelCard .wheel-heading-copy h2'),page.locator('#wheelCard .wheel-heading-row .desk-toolbar'));
  await page.locator('#keepActivity').click();await expect(page.locator('#spinActivity')).toBeVisible();await checkAligned(page.locator('#wheelCard .wheel-heading-copy h2'),page.locator('#wheelCard .wheel-heading-row .desk-toolbar'));
  await page.locator('#spinActivity').click();await expect(page.locator('#keepActivity')).toBeVisible();await checkAligned(page.locator('#wheelCard .wheel-heading-copy h2'),page.locator('#wheelCard .wheel-heading-row .desk-toolbar'));
  await page.locator('#keepActivity').click();await expect(page.locator('#startDateBtn')).toBeVisible();await checkAligned(page.locator('#wheelCard .wheel-heading-copy h2'),page.locator('#wheelCard .wheel-heading-row .desk-toolbar'));
  await tab(page,'Passport');await checkAligned(page.locator('#tab-passport > .tab-heading-card h2'),page.locator('#tab-passport > .tab-heading-card .desk-toolbar'));
  await page.setViewportSize({width:390,height:844});await tab(page,'Spin');await page.locator('#startOverBtn').click();await expect(page.locator('.hub svg')).toBeVisible();await expect(page.locator('.hub svg')).toHaveAttribute('viewBox','0 0 24 24');await tab(page,'Journal');await checkJournalToolbarOutsideCard(page.locator('#journalContent>.card:first-child'));
  await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalLockScreen')).toBeVisible();await checkJournalToolbarOutsideCard(page.locator('#journalLockScreen>.card'));
});
test('Failed private saves prevent locking and retain drafts until retry',async({page})=>{
  await setupPrivate(page);await writeFailure(page,true);await page.locator('#journalText').fill('Please keep this draft');await page.locator('#lockJournalBtn').click();await expect(page.locator('#appError')).toBeVisible();await expect(page.locator('#journalContent')).toBeVisible();await expect(page.locator('#journalText')).toHaveText('Please keep this draft');await writeFailure(page,false);await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalContent')).toBeHidden();await unlock(page);await expect(page.locator('#journalText')).toHaveText('Please keep this draft');
});
test('Journal sanitizes pasted HTML while preserving supported formatting and highlight notes',async({page})=>{
  await setupPrivate(page);await page.locator('#journalText').focus();await page.evaluate(()=>{const clipboard=new DataTransfer();clipboard.setData('text/html','<b>Keep bold</b><img src=x onerror="window.bad=true"><script>window.bad=true</script><a href="javascript:alert(1)">text</a>');document.getElementById('journalText')!.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,clipboardData:clipboard}));});
  await expect(page.locator('#journalText b')).toHaveText('Keep bold');expect(await page.locator('#journalText').innerHTML()).not.toMatch(/script|onerror|javascript:|<img/);
  await page.evaluate(()=>{const range=document.createRange();range.selectNodeContents(document.querySelector('#journalText b')!);window.getSelection()!.removeAllRanges();window.getSelection()!.addRange(range);});await page.locator('#highlightNoteBtn').click();await page.locator('#noteBubbleText').fill('A note to myself');await page.locator('#noteBubbleSave').click();await page.locator('#journalText mark').click();await expect(page.locator('#noteBubbleText')).toHaveValue('A note to myself');await page.keyboard.press('Escape');await expect(page.locator('#noteBubbleModal')).toBeHidden();
});
test('Memories keep multiple portrait/landscape photos and captions through navigation and locking',async({page})=>{
  await setupPrivate(page);await page.locator('#memoryNote').fill('A tiny lovely moment');await page.locator('#memoryImageInput').setInputFiles([await photo(page),await photo(page,true)]);await page.locator('#nextJDayBtn').click();await expect(page.locator('#memoryNote')).toHaveValue('');await page.locator('#prevJDayBtn').click();await expect(page.locator('#memoryCounter')).toHaveText('1 / 2');await expect(page.locator('#memoryNote')).toHaveValue('A tiny lovely moment');
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/memories-mobile.png',fullPage:true});await page.locator('#memoryNextPhoto').click();await expect(page.locator('#memoryCounter')).toHaveText('2 / 2');await page.locator('.memory-photo-open').click();await expect(page.locator('#photoLightbox')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#photoLightbox')).toBeHidden();await page.locator('#lockJournalBtn').click();await expect(page.locator('#lightboxImg')).not.toHaveAttribute('src',/data:/);await expect(page.locator('#memoryGallery')).toBeEmpty();await unlock(page);await expect(page.locator('#memoryCounter')).toHaveText('1 / 2');
  page.once('dialog',d=>d.accept());await page.locator('#memoryRemovePhoto').click();await expect(page.locator('#memoryCounter')).toHaveText('1 / 1');await expect(page.locator('#memoryNote')).toHaveValue('A tiny lovely moment');
});
test('Spin creates one Passport page and preserves notes during ratings, todos and uploads',async({page})=>{
  await tab(page,'Spin');await expect(page.locator('.wheel-key-item')).toHaveCount(20);await page.locator('#spinActivity').click();await expect(page.locator('#keepActivity')).toBeVisible();await expect(page.locator('.wheel-key-item.is-selected')).toHaveCount(1);await page.reload();await tab(page,'Spin');await expect(page.locator('#keepActivity')).toBeVisible();await expect(page.locator('.wheel-key-item.is-selected')).toHaveCount(1);await page.locator('#spinActivity').click();await expect(page.locator('#keepActivity')).toBeVisible();await expect(page.locator('#spinActivity')).toHaveCount(0);await page.locator('#keepActivity').click();await expect(page.locator('.wheel-key-item')).toHaveCount(21);await page.locator('#spinActivity').click();await expect(page.locator('#keepActivity')).toBeVisible();await page.locator('#keepActivity').click();await writeFailure(page,true);await page.locator('#startDateBtn').click();await expect(page.locator('#appError')).toBeVisible();await expect(page.locator('#startDateBtn')).toBeVisible();await writeFailure(page,false);await page.locator('#startDateBtn').dblclick();await expect(page.locator('.view-card')).toHaveCount(1);
  await page.locator('[data-mode="edit"]').click();await page.locator('.notes-field').fill('Remember this day');await page.getByRole('button',{name:'4 stars',exact:true}).click();await expect(page.locator('.notes-field')).toHaveValue('Remember this day');await page.locator('.new-todo-input').fill('Try something new');await page.locator('.add-todo').click();await expect(page.locator('.todo-text')).toHaveText('Try something new');await page.locator('.img-input').setInputFiles(await photo(page));await expect(page.locator('.passport-photo')).toHaveCount(1);await page.locator('[data-frame]').selectOption('tape');await expect(page.locator('.passport-photo .frame-tape')).toHaveCount(1);await page.reload();await tab(page,'Passport');await expect(page.locator('.view-notes')).toHaveText('Remember this day');await expect(page.locator('.view-stars')).toHaveAttribute('aria-label','4 out of 5 stars');await expect(page.locator('.view-gallery img')).toHaveCount(1);await expect(page.locator('.view-gallery .frame-tape')).toHaveCount(1);
});
test('Unreadable saved collections remain intact and never become empty successful reads',async({page})=>{
  await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('a-little-somewhere-v2',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});await new Promise<void>((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put({damaged:'keep me'},'public');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});db.close();});await page.reload();await expect(page.locator('#appErrorText')).toContainText('unreadable');await page.locator('#newTaskText').fill('Do not replace');await page.locator('#addTaskBtn').click();await expect(page.locator('#newTaskText')).toHaveValue('Do not replace');
  expect(await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('a-little-somewhere-v2',1);r.onsuccess=()=>resolve(r.result);});return new Promise(resolve=>{const r=db.transaction('records').objectStore('records').get('public');r.onsuccess=()=>{resolve(r.result);db.close();};});})).toEqual({damaged:'keep me'});
});
test('Production app reloads offline with intended shell and working local saves',async({page,context})=>{
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;await caches.open('unrelated-application-cache');});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  const manifest=await page.locator('link[rel="manifest"]').getAttribute('href');const response=await page.request.get(manifest!);expect(response.ok()).toBeTruthy();const json=await response.json();for(const icon of json.icons)expect((await page.request.get(icon.src)).ok()).toBeTruthy();
  await context.setOffline(true);await page.reload();await page.locator('#newTaskText').fill('An offline afternoon');await page.locator('#addTaskBtn').click();await expect(page.locator('.task-text')).toHaveText('An offline afternoon');await page.reload();await expect(page.locator('.task-text')).toHaveText('An offline afternoon');expect(await page.evaluate(()=>caches.has('unrelated-application-cache'))).toBe(true);await context.setOffline(false);
});
test('Overlapping saves in two tabs retain both tasks and independent private fields',async({page,context})=>{
  const other=await context.newPage();await other.goto('/#space');await expect(other.locator('#progressText')).toHaveText('No tasks');
  await page.locator('#newTaskText').fill('First tab task');await other.locator('#newTaskText').fill('Second tab task');await Promise.all([page.locator('#addTaskBtn').click(),other.locator('#addTaskBtn').click()]);await expect(page.locator('#newTaskText')).toHaveValue('');await expect(other.locator('#newTaskText')).toHaveValue('');await tab(page,'Planner');await expect(page.locator('.task-text')).toHaveCount(2);
  await setupPrivate(page);await tab(other,'Journal');await unlock(other);await page.locator('#journalText').fill('Writing in the first tab');await other.getByRole('button',{name:'Mood calm',exact:true}).click();await page.locator('#lockJournalBtn').click();await other.locator('#lockJournalBtn').click();await unlock(page);await expect(page.locator('#journalText')).toHaveText('Writing in the first tab');await expect(page.getByRole('button',{name:'Mood calm',exact:true})).toHaveAttribute('aria-pressed','true');await other.close();
});
test('Failed Memory uploads keep photos and captions, retry, and lock safely during preparation',async({page})=>{
  await setupPrivate(page);await page.locator('#memoryNote').fill('Keep this caption');await expect(page.locator('#saveState')).toHaveText('Saved');await writeFailure(page,true);await page.locator('#memoryImageInput').setInputFiles(await photo(page));await expect(page.locator('#memoryError')).toBeVisible();await expect(page.locator('#memoryNote')).toHaveValue('Keep this caption');await writeFailure(page,false);await page.locator('#memoryRetryBtn').click();await expect(page.locator('#memoryCounter')).toHaveText('1 / 1');await page.locator('#memoryImageInput').setInputFiles(await photo(page,true));await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalContent')).toBeHidden();await unlock(page);await expect(page.locator('#memoryCounter')).toHaveText('1 / 2');await expect(page.locator('#memoryNote')).toHaveValue('Keep this caption');
});
test('Repeated failures keep Retry usable and task reasons and ordering persist',async({page})=>{
  await page.locator('#newTaskText').fill('First');await writeFailure(page,true);await page.locator('#addTaskBtn').click();await expect(page.locator('#appError')).toBeVisible();await page.locator('#appRetry').click();await expect(page.locator('#appError')).toBeVisible();await writeFailure(page,false);await page.locator('#appRetry').click();await expect(page.locator('.task-text')).toHaveText('First');
  await page.locator('#newTaskText').fill('Second');await page.locator('#addTaskBtn').click();await expect(page.locator('.task-text')).toHaveCount(2);await page.locator('.move-up').nth(1).click();await expect(page.locator('.task-text').first()).toHaveText('Second');await page.locator('#dayTaskList summary').first().click();await page.locator('[data-reason]').first().fill('Give myself time');await page.locator('.reason-save').first().click();await expect(page.locator('#dayTaskList summary').first()).toContainText('Give myself time');await page.reload();await expect(page.locator('.task-text').first()).toHaveText('Second');await expect(page.locator('#dayTaskList summary').first()).toContainText('Give myself time');
});
test('Touch viewport, long text, and enlarged text retain accessible controls',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await context.newPage();await page.addInitScript(()=>localStorage.setItem('a-little-somewhere.welcome.v1','done'));await page.goto('/#space');await page.locator('#newTaskText').fill('A long thought '.repeat(30));await page.locator('#addTaskBtn').tap();await expect(page.locator('.task-text')).toHaveCount(1);await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.locator('.task-check').tap();await expect(page.locator('.task-check')).toBeChecked();await context.close();
});
test('A waiting production update activates through its button and retains unrelated caches and saved data',async({page})=>{
  await page.locator('#newTaskText').fill('Keep me through an update');await page.locator('#addTaskBtn').click();await expect(page.locator('.task-text')).toHaveCount(1);await page.evaluate(async()=>{await navigator.serviceWorker.ready;await caches.open('another-app-update-test');});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  const original=await readFile('dist/sw.js','utf8');
  try{
    await writeFile('dist/sw.js',original.replace(/const CACHE="[^"]+"/,`const CACHE="a-little-somewhere-v2-update-test-${Date.now()}"`));
    await page.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration?.update();});
    await expect(page.locator('#updateNotice')).toBeVisible();await page.locator('#updateApp').click();await expect(page.locator('#updateNotice')).toBeHidden();await expect(page.locator('.task-text')).toHaveText('Keep me through an update');expect(await page.evaluate(()=>caches.has('another-app-update-test'))).toBe(true);
  }finally{await writeFile('dist/sw.js',original);}
});
test('Stationery backgrounds persist, keep opaque paper, and replace the footer copy',async({page})=>{
  await expect(page.locator('.app-footer')).toHaveCount(0);await expect(page.locator('#saveState')).toBeEmpty();await page.locator('#decorateDrawer summary').click();
  for(const pattern of ['gingham','dots','floral','paper']){await page.locator(`button[data-paper="${pattern}"]`).click();await expect(page.locator('body')).toHaveAttribute('data-paper',pattern);await expect(page.locator(`button[data-paper="${pattern}"]`)).toHaveAttribute('aria-pressed','true');expect(await page.locator('#tab-planner>.card').nth(1).evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(255, 250, 244)');}
  await page.locator('button[data-paper="gingham"]').click();await expect(page.locator('body')).toHaveAttribute('data-paper','gingham');await page.reload();await expect(page.locator('body')).toHaveAttribute('data-paper','gingham');
});
test('Journal stickers drag, resize, rotate, persist by date, and clear when locked',async({page})=>{
  await setupPrivate(page);await page.locator('#journalText').fill('A page with stationery');await page.locator('#decorateDrawer summary').click();await page.getByRole('button',{name:'Add bow sticker',exact:true}).click();await expect(page.locator('.page-sticker')).toHaveCount(1);
  const sticker=page.locator('.page-sticker');await sticker.press('ArrowLeft');const before=await sticker.evaluate(el=>el.style.left);const box=(await sticker.boundingBox())!;await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2-65,box.y+box.height/2+55,{steps:5});await page.mouse.up();expect(await sticker.evaluate(el=>el.style.left)).not.toBe(before);
  await page.locator('#stickerSize').evaluate(el=>{(el as HTMLInputElement).value='112';el.dispatchEvent(new Event('input',{bubbles:true}));});await page.locator('#stickerRotation').evaluate(el=>{(el as HTMLInputElement).value='22';el.dispatchEvent(new Event('input',{bubbles:true}));});await expect(sticker).toHaveCSS('width','112px');await expect(sticker).toHaveAttribute('style',/rotate\(22deg\)/);
  await page.locator('#decorateDrawer summary').click();await expect(page.locator('#journalText')).toHaveAttribute('contenteditable','true');await page.locator('#nextJDayBtn').click();await expect(sticker).toHaveCount(0);await page.locator('#prevJDayBtn').click();await expect(sticker).toHaveCount(1);await expect(sticker).toHaveCSS('width','112px');await expect(page.locator('#journalText')).toHaveText('A page with stationery');
  await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalContent')).toBeHidden();await expect(sticker).toHaveCount(0);await expect(page.locator('#journalDecorationTools')).toBeHidden();await page.reload();await tab(page,'Journal');await unlock(page);await expect(sticker).toHaveCount(1);await expect(sticker).toHaveCSS('width','112px');
});
test('Failed sticker saves preserve decorations and writing through a lock retry',async({page})=>{
  await setupPrivate(page);await page.locator('#journalText').fill('Keep my words');await writeFailure(page,true);await page.locator('#decorateDrawer summary').click();await page.getByRole('button',{name:'Add flower sticker',exact:true}).click();await page.locator('#decorateDrawer summary').click();await page.locator('#lockJournalBtn').click();await expect(page.locator('#appError')).toBeVisible();await expect(page.locator('.page-sticker')).toHaveCount(1);await expect(page.locator('#journalText')).toHaveText('Keep my words');await writeFailure(page,false);await page.locator('#lockJournalBtn').click();await expect(page.locator('#journalContent')).toBeHidden();await unlock(page);await expect(page.locator('.page-sticker')).toHaveCount(1);await expect(page.locator('#journalText')).toHaveText('Keep my words');
});
test('Memory frames remain attached to individual photos after removal and reload',async({page})=>{
  await setupPrivate(page);await page.locator('#memoryImageInput').setInputFiles([await photo(page),await photo(page,true)]);await expect(page.locator('#memoryCounter')).toHaveText('1 / 2');await page.locator('#memoryFrame').selectOption('tape');await expect(page.locator('.memory-photo')).toHaveClass(/frame-tape/);await page.locator('#memoryNextPhoto').click();await page.locator('#memoryFrame').selectOption('scallop');await page.locator('#memoryPrevPhoto').click();await expect(page.locator('#memoryFrame')).toHaveValue('tape');page.once('dialog',d=>d.accept());await page.locator('#memoryRemovePhoto').click();await expect(page.locator('#memoryCounter')).toHaveText('1 / 1');await expect(page.locator('#memoryFrame')).toHaveValue('scallop');await page.locator('#lockJournalBtn').click();await unlock(page);await expect(page.locator('.memory-photo')).toHaveClass(/frame-scallop/);
});
test('Notebook navigation respects reduced motion and keeps date-specific writing',async({page})=>{
  await setupPrivate(page);await page.locator('#journalText').fill('Yesterday on paper');await page.locator('#nextJDayBtn').click();await expect(page.locator('#journalText')).toBeEmpty();expect(await page.locator('#journalPaper').evaluate(el=>el.getAnimations().length)).toBe(0);await page.locator('#prevJDayBtn').click();await expect(page.locator('#journalText')).toHaveText('Yesterday on paper');
});
test('A sticker can be dragged directly from the tray and removed with the keyboard',async({page})=>{
  await setupPrivate(page);await page.locator('#decorateDrawer summary').click();const source=page.getByRole('button',{name:'Add stamp sticker',exact:true});await source.hover();await page.mouse.down();const box=(await page.locator('#journalPaper').boundingBox())!;await page.mouse.move(box.x+140,Math.min(650,box.y+180),{steps:12});await page.mouse.move(box.x+141,Math.min(651,box.y+181));await page.mouse.up();await expect(page.locator('.page-sticker')).toHaveCount(1);await expect(page.locator('.page-sticker')).toHaveAttribute('aria-label','stamp sticker');await page.locator('.page-sticker').press('Delete');await expect(page.locator('.page-sticker')).toHaveCount(0);
});
test('Touch users can place and move a sticker without changing their writing',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const page=await context.newPage();await page.addInitScript(()=>localStorage.setItem('a-little-somewhere.welcome.v1','done'));await page.goto('/#space');await setupPrivate(page);await page.locator('#journalText').fill('A note on my phone');await page.locator('#decorateDrawer summary').tap();await page.getByRole('button',{name:'Add leaf sticker',exact:true}).tap();const sticker=page.locator('.page-sticker');await sticker.scrollIntoViewIfNeeded();const before=await sticker.evaluate(el=>el.style.left);const box=(await sticker.boundingBox())!;const client=await context.newCDPSession(page);const x=box.x+box.width/2,y=box.y+box.height/2;await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-45,y:y-35}]});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});expect(await sticker.evaluate(el=>el.style.left)).not.toBe(before);await page.locator('#closeDecorate').tap();await expect(page.locator('#decorateDrawer')).not.toHaveAttribute('open','');await expect(page.locator('#journalText')).toHaveText('A note on my phone');await page.locator('#lockJournalBtn').tap();await expect(page.locator('#journalContent')).toBeHidden();await context.close();
});
for(const viewport of [{width:390,height:844},{width:1440,height:1000},{width:320,height:700}])test(`Layout fits ${viewport.width}px and has no duplicate IDs or script failures`,async({page})=>{
  await page.setViewportSize(viewport);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const name of ['Planner','Reflect','Journal','Spin','Passport']){await tab(page,name);await expect(page.locator(`#tab-${name==='Spin'?'wheel':name.toLowerCase()}`)).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
  const ids=await page.locator('[id]').evaluateAll(elements=>elements.map(e=>e.id));expect(new Set(ids).size).toBe(ids.length);expect(errors).toEqual([]);await page.screenshot({path:`test-results/layout-${viewport.width}.png`,fullPage:true});
});
