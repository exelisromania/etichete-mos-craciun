// Randează icon.svg al fiecărei aplicații în PNG-uri pentru resursele exe-ului.
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();
for(const a of ['nicolae','craciun1','craciun2'])for(const s of [16,32,48,64,128,256]){
 const p=await b.newPage({viewport:{width:s,height:s}});
 const src='data:image/svg+xml;base64,'+fs.readFileSync(`apps/${a}/icon.svg`).toString('base64');
 await p.setContent(`<body style="margin:0;background:transparent"><img src="${src}" style="display:block;width:${s}px;height:${s}px">`);
 await p.waitForFunction(()=>document.images[0].naturalWidth>0);
 await p.screenshot({path:`apps/${a}/icon${s}.png`,omitBackground:true});await p.close()}
await b.close()})()
