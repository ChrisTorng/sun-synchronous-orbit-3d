// Browser regression check for orbit framing across desktop and mobile.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('playwright-core');

const CHROME = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));
if(!CHROME)throw new Error('System Chromium/Chrome is not installed on runner');
async function run(){
const browser = await chromium.launch({headless:true,executablePath:CHROME,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
let failed = false;
const tests = [
 {name:'desktop 1880x800',width:1880,height:800,mobile:false},
 {name:'portrait 390x844',width:390,height:844,mobile:true},
 {name:'landscape 780x360',width:780,height:360,mobile:true},
 {name:'narrow portrait 320x640',width:320,height:640,mobile:true},
 {name:'Samsung Android portrait DPR 3 360x760',width:360,height:760,mobile:true,dpr:3},
];
function check(d,label){
 assert.equal(d.cameraType,'OrthographicCamera',label+': must use orthographic projection');
 assert(d.viewWidth>120 && d.viewHeight>120,label+': canvas has no usable dimensions '+JSON.stringify(d));
 assert(Math.abs(d.originX)<0.025 && Math.abs(d.originY)<0.025,label+': Earth center must remain centered '+JSON.stringify(d));
 assert(d.maxOrbitX<=0.84 && d.maxOrbitY<=0.84,label+': full orbit must remain on-screen '+JSON.stringify(d));
 assert(d.target.every(v=>Math.abs(v)<0.001),label+': rotation target must remain Earth center '+JSON.stringify(d));
 assert(d.zoom<=1.001,label+': zoom must never crop the orbit '+JSON.stringify(d));
 assert.equal(d.version,'v11.30.2',label+': stale build marker');
 assert(d.canvasRect && d.webglRect,label+': missing canvas layout diagnostics');
 for(const field of ['x','y','width','height']){
  assert(Math.abs(d.canvasRect[field]-d.webglRect[field])<=2,label+': WebGL backing element differs from viewport in '+field+' '+JSON.stringify(d));
 }
}
try{
 for(const t of tests){
   const context=await browser.newContext({viewport:{width:t.width,height:t.height},isMobile:t.mobile,hasTouch:t.mobile,deviceScaleFactor:t.dpr||1});
   const page=await context.newPage();
   page.setDefaultTimeout(20000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof window.__orbitDebug==='function',{timeout:30000});
   await page.waitForTimeout(200);
   async function verify(label){
     const d=await page.evaluate(()=>window.__orbitDebug());
     check(d,t.name+' '+label);
     console.log('PASS',t.name,label,JSON.stringify(d));
   }
   await verify('load');
   await page.locator('#resetView').click();
   await verify('reset');
   await page.locator('#sunView').click();
   await verify('sun-facing');
   await page.locator('#edgeView').click();
   await verify('edge-on');
   await page.locator('#noon').click();
   await verify('noon preset');
   await page.locator('#ideal').click();
   await verify('ideal preset');
   // Even repeated wheel zoom and camera rotation must not crop the orbit.
   const rect=await page.locator('#canvas').boundingBox();
   if(rect){
     await page.mouse.move(rect.x+rect.width*0.45,rect.y+rect.height*.5);
     await page.mouse.wheel(0,-5000);
     await page.waitForTimeout(100);
     await verify('maximum zoom');
     await page.mouse.down();
     await page.mouse.move(rect.x+rect.width*0.7,rect.y+rect.height*0.65,{steps:10});
     await page.mouse.up();
     await verify('rotation');
   }
   const slider=page.locator('#alt');
   await slider.evaluate(el=>{el.value='2000';el.dispatchEvent(new Event('input',{bubbles:true}))});
   await verify('maximum altitude');
   await page.locator('#resetView').click();
   await verify('reset after gestures');
   // The same tab is reused after a device rotation / browser viewport change.
   await page.setViewportSize({width:t.height,height:t.width});
   await page.waitForTimeout(300);
   await verify('resized and rotated viewport');
   await page.setViewportSize({width:t.width,height:t.height});
   await page.waitForTimeout(300);
   await verify('viewport restored');
   assert.equal(errors.length,0,t.name+': uncaught browser errors: '+errors.join(', '));
   await context.close();
 }
} catch(e) {failed=true;console.error(e.stack||e)}
finally {await browser.close()}
if(failed)process.exit(1);

}
run().catch(error=>{console.error(error.stack||error);process.exitCode=1});
