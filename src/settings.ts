import { storage } from './services';
import { envelope } from './privacy';
import { validPublic } from './model';
import { $, on, attempt } from './ui';

const BACKUP_VERSION=1;
const patterns=['paper','gingham','dots','floral'];
type BackupRecords={public:unknown;vault:unknown;appearance?:unknown};
type BackupFile={format:'a-little-somewhere-backup';version:1;exportedAt:string;records:BackupRecords};
let pending:BackupRecords|undefined;

function base64(bytes:Uint8Array):string { let value='';for(const byte of bytes)value+=String.fromCharCode(byte);return btoa(value); }
function bytes(value:string):Uint8Array { const raw=atob(value);const result=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)result[i]=raw.charCodeAt(i);return result; }
function encodeVault(value:unknown):unknown {
  if(value===undefined)return undefined;
  if(!envelope(value))throw new Error('The private vault is unreadable. Nothing was exported.');
  return {version:2,iterations:value.iterations,salt:base64(value.salt),iv:base64(value.iv),ciphertext:base64(new Uint8Array(value.ciphertext))};
}
function decodeVault(value:unknown):unknown {
  if(value===undefined)return undefined;
  if(!value||typeof value!=='object')throw new Error('This backup has an invalid private vault.');
  const v=value as Record<string,unknown>;
  if(v.version!==2||v.iterations!==600000||typeof v.salt!=='string'||typeof v.iv!=='string'||typeof v.ciphertext!=='string')throw new Error('This backup has an invalid private vault.');
  const salt=bytes(v.salt),iv=bytes(v.iv),ciphertext=bytes(v.ciphertext);
  if(salt.length!==16||iv.length!==12||ciphertext.length===0)throw new Error('This backup has an invalid private vault.');
  return {version:2,iterations:600000,salt,iv,ciphertext:ciphertext.buffer};
}
function normalize(value:unknown):BackupRecords {
  if(!value||typeof value!=='object')throw new Error('Choose an A Little Somewhere backup file.');
  const file=value as Partial<BackupFile>;
  if(file.format!=='a-little-somewhere-backup'||file.version!==BACKUP_VERSION||!file.records||typeof file.records!=='object')throw new Error('This file is not a supported A Little Somewhere backup.');
  const records=file.records as Partial<BackupRecords>;
  if(!validPublic(records.public))throw new Error('This backup has invalid unencrypted scrapbook data. Nothing has been replaced.');
  const vault=decodeVault(records.vault);
  const appearance=records.appearance===undefined?undefined:records.appearance;
  if(appearance!==undefined&&(!appearance||typeof appearance!=='object'||!patterns.includes(String((appearance as {pattern?:unknown}).pattern))))throw new Error('This backup has an invalid background setting. Nothing has been replaced.');
  return {public:structuredClone(records.public),vault,appearance:appearance&&structuredClone(appearance)};
}
function countSummary(records:BackupRecords):string {
  const data=records.public as {tasks:unknown[];series:unknown[];gratitude:unknown[];passport:unknown[]};
  return `${data.tasks.length} planner tasks · ${data.series.length} repeating tasks · ${data.gratitude.length} reflections · ${data.passport.length} Passport entries${records.vault?' · encrypted Journal + Memories':''}`;
}
export async function exportBackup():Promise<void> {
  const records=await storage.backup();
  if(!validPublic(records.public))throw new Error('Saved scrapbook data is unreadable. Nothing was exported.');
  if(records.appearance!==undefined&&(!records.appearance||typeof records.appearance!=='object'||!patterns.includes(String((records.appearance as {pattern?:unknown}).pattern))))throw new Error('Saved background setting is unreadable. Nothing was exported.');
  const file:BackupFile={format:'a-little-somewhere-backup',version:1,exportedAt:new Date().toISOString(),records:{public:records.public,vault:encodeVault(records.vault),appearance:records.appearance}};
  const blob=new Blob([JSON.stringify(file)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`a-little-somewhere-backup-${new Date().toISOString().slice(0,10)}.json`;link.click();URL.revokeObjectURL(url);
}
export async function importBackup(file:File):Promise<BackupRecords> { return normalize(JSON.parse(await file.text())); }
export function initSettings(flush:()=>Promise<void>,afterImport:()=>Promise<void>):void {
  const modal=$('settingsModal');
  const review=()=>document.querySelector<HTMLElement>('.backup-confirm')!;
  const confirmButton=document.querySelector<HTMLButtonElement>('.backup-confirm .primary')!;
  const close=()=>{modal.classList.remove('show');pending=undefined;$<HTMLInputElement>('backupFile').value='';};
  on('settingsBtn','click',()=>{document.querySelector<HTMLDetailsElement>('#mainMenu')!.open=false;document.querySelector<HTMLDetailsElement>('#decorateDrawer')!.open=false;modal.classList.add('show');});
  on('settingsClose','click',close);
  on('settingsLock','click',async()=>{await afterImport();$('backupStatus').textContent='Journal locked. Private pages were cleared from the screen.';});
  on('exportBackup','click',async()=>{await flush();await exportBackup();$('backupStatus').textContent='Backup downloaded. Keep it somewhere safe.';});
  $('backupFile').addEventListener('change',()=>void attempt(async()=>{
    const file=$<HTMLInputElement>('backupFile').files?.[0];if(!file)return;
    pending=await importBackup(file);$('backupPreview').textContent=countSummary(pending);review().hidden=false;$('backupStatus').textContent='Review the contents, then confirm replacement.';
  }));
  on('backupCancel','click',()=>{pending=undefined;review().hidden=true;$<HTMLInputElement>('backupFile').value='';$('backupStatus').textContent='Import cancelled.';});
  confirmButton.addEventListener('click',()=>void attempt(async()=>{if(!pending)throw new Error('Choose a backup first.');await flush();await storage.replaceBackup(pending as Record<string,unknown>);pending=undefined;review().hidden=true;$<HTMLInputElement>('backupFile').value='';$('backupStatus').textContent='Backup imported. Your pages are ready after reopening.';await afterImport();}));
}
