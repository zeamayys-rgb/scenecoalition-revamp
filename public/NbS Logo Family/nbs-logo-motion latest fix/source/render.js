// node render.js anim.json outdir step [startFrame endFrame]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,file,outdir,stepS,fromS,toS]=process.argv;
const data=JSON.parse(fs.readFileSync(file));const step=+stepS||1;
fs.mkdirSync(outdir,{recursive:true});
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:data.w,height:data.h},deviceScaleFactor:1});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.setContent(`<html><body style="margin:0;background:transparent"><div id="a" style="width:${data.w}px;height:${data.h}px"></div></body></html>`);
 await p.addScriptTag({path:path.join(__dirname,'lottie.min.js')});
 await p.evaluate(d=>{window.anim=lottie.loadAnimation({container:document.getElementById('a'),renderer:'svg',loop:false,autoplay:false,animationData:d});},data);
 await p.waitForTimeout(300);
 const from=fromS?+fromS:0,to=toS?+toS:data.op;let n=0;
 for(let f=from;f<to;f+=step){await p.evaluate(f=>anim.goToAndStop(f,true),f);
  await p.locator('#a').screenshot({path:`${outdir}/f${String(n).padStart(4,'0')}.png`,omitBackground:true});n++;}
 if(errs.length)console.log('ERRORS',errs.slice(0,5));console.log('frames',n);await b.close();})();
