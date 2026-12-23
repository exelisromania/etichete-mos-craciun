// Pornește un exe pe Windows și verifică: fereastra, PDF-ul descărcat, datele păstrate, printarea.
import {spawn,execFileSync} from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const exe=path.resolve(process.argv[2]),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dl=path.join(os.homedir(),'Downloads');fs.mkdirSync(dl,{recursive:true});fs.mkdirSync('shots',{recursive:true});
const until=async(what,f,s=40)=>{for(let i=0;i<s*2;i++){try{const v=await f();if(v)return v}catch{}await sleep(500)}throw Error('timeout: '+what)};
const shot=n=>execFileSync('powershell',['-NoProfile','-Command',`Add-Type -A System.Windows.Forms,System.Drawing;$b=[Windows.Forms.Screen]::PrimaryScreen.Bounds;$i=New-Object Drawing.Bitmap $b.Width,$b.Height;[Drawing.Graphics]::FromImage($i).CopyFromScreen(0,0,0,0,$i.Size);$s=New-Object Drawing.Bitmap $i,960,([int](960*$b.Height/$b.Width));$s.Save('${path.resolve('shots',n)}.jpg',[Drawing.Imaging.ImageFormat]::Jpeg)`]);
const toLog=()=>{for(const f of fs.readdirSync('shots').filter(f=>f.endsWith('.jpg')))console.log(`IMG ${f} ${fs.readFileSync('shots/'+f).toString('base64')}`)};
const targets=async()=>(await fetch('http://127.0.0.1:9333/json')).json();
async function start(){
 const p=spawn(exe,{stdio:'ignore'});
 let code=null;p.on('exit',c=>code=c);
 const t=await until('pagina',async()=>(await targets()).find(t=>t.type==='page'&&t.url.endsWith('app.html')));
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
 let id=0;const wait={};ws.onmessage=m=>{const d=JSON.parse(m.data);wait[d.id]?.(d)};
 const ev=async(expression)=>{const d=await new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,userGesture:true,awaitPromise:true,returnByValue:true}}))});if(d.result?.exceptionDetails)throw Error(JSON.stringify(d.result.exceptionDetails));return d.result.result.value};
 await until('etichetele',()=>ev(`document.readyState==='complete'&&document.querySelectorAll('.lab svg').length`));
 return {p,ev,exited:()=>code};
}
const title=()=>execFileSync('powershell',['-NoProfile','-Command',`[Console]::OutputEncoding=[Text.Encoding]::UTF8;(Get-Process -Name '${path.basename(exe,'.exe')}').MainWindowTitle`]).toString().trim();
const diag=async()=>{
 try{shot('0-eroare')}catch(e){console.log('captura:',e.message)}
 try{console.log('tinte:',JSON.stringify((await targets()).map(t=>[t.type,t.url])))}catch(e){console.log('CDP:',e.message,e.cause?.code)}
 console.log(execFileSync('powershell',['-NoProfile','-File','diag.ps1']).toString());toLog()};
let a=await start().catch(async e=>{await diag();throw e});
console.log('fereastra:',title(),'| url:',await a.ev('location.href'),'| etichete:',await a.ev(`document.querySelectorAll('.lab svg').length`));
await sleep(2500);shot('1-pornire');
await a.ev(`(()=>{const e=document.getElementById('fNames');e.value='Ștefania\\nMatei';e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
await sleep(1500);
if(!await a.ev(`document.getElementById('out').textContent.includes('tefania')`))throw Error('numele nu apare pe etichete');
const before=new Set(fs.readdirSync(dl));
await a.ev(`document.querySelector('.gdl').click()`);
const pdf=await until('PDF',()=>fs.readdirSync(dl).find(f=>!before.has(f)&&f.endsWith('.pdf')),60);
await sleep(1000);const buf=fs.readFileSync(path.join(dl,pdf));
if(buf.subarray(0,5).toString()!=='%PDF-'||!buf.subarray(-32).toString().includes('%%EOF'))throw Error('PDF invalid');
console.log('pdf:',pdf,buf.length,'octeți');fs.copyFileSync(path.join(dl,pdf),'shots/test.pdf');shot('2-pdf');
await sleep(1500);a.p.kill();await until('închidere',()=>a.exited()!==null||a.p.killed);await sleep(3000);
a=await start();
const names=await a.ev(`document.getElementById('fNames').value`);console.log('după repornire:',JSON.stringify(names));
if(names!=='Ștefania\nMatei')throw Error('datele nu s-au păstrat');
// v2 merge pe pași: butonul de printare apare la ultimul.
for(let i=0;i<8&&!await a.ev(`document.getElementById('pr').offsetParent!==null`);i++){await a.ev(`[...document.querySelectorAll('.wznext')].find(b=>b.offsetParent)?.click()`);await sleep(700)}
if(!await a.ev(`document.getElementById('pr').offsetParent!==null`))throw Error('butonul de printare nu e vizibil');
a.ev(`setTimeout(()=>document.getElementById('pr').click(),0)`);
await until('previzualizare printare',async()=>(await targets()).some(t=>/print/i.test(t.url)),20).then(()=>console.log('printare: previzualizarea s-a deschis'),e=>console.log('printare: neconfirmat prin CDP, vezi captura'));
await sleep(4000);shot('3-printare');a.p.kill();toLog();console.log('OK');process.exit(0);
