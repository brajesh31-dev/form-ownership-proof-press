const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/form-ownership-proof-press/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[],requests=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r));
  assert.equal((await p.goto(url)).status(),200);
  await p.getByRole("link",{name:"Enter the routing bench ↗"}).click();
  const read=id=>p.locator("#"+id).textContent(),l=id=>p.locator("#"+id);
  const click=async id=>{
    if(width<=390)await l(id).tap();else await l(id).click();
  };
  const waitOwner=owner=>p.waitForFunction(value=>
    document.querySelector("#owner-receipt").textContent==="Actual external.form: "+value,owner);
  const native=()=>p.evaluate(()=>{
    const a=document.querySelector("#form-a"),b=document.querySelector("#form-b");
    const e=document.querySelector("#external");
    return {owner:e.form?.id??null,attr:e.getAttribute("form"),disabled:e.disabled,
      aElements:Array.from(a.elements,x=>x.id),bElements:Array.from(b.elements,x=>x.id),
      aEntries:Array.from(new FormData(a)),bEntries:Array.from(new FormData(b)),
      aValid:a.checkValidity(),bValid:b.checkValidity()};
  });
  await waitOwner("form-a");
  assert.ok(await p.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content")
    .then(x=>x.includes("form-action 'none'")&&x.includes("connect-src 'none'")));
  assert.ok(await p.evaluate(()=>{
    const a=document.querySelector("#form-a"),b=document.querySelector("#form-b");
    const e=document.querySelector("#external");
    return !a.contains(e)&&!b.contains(e)&&
      Boolean(a.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)&&
      Boolean(e.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
  }));
  assert.deepEqual(await native(),{owner:"form-a",attr:"form-a",disabled:false,
    aElements:["ink","alpha","external"],bElements:["stock","beta"],
    aEntries:[["ink","navy"],["mark","alpha"],["mark","ring"]],
    bEntries:[["stock","paper"]],aValid:true,bValid:true});
  assert.equal(await l("applied-proof").locator("[data-route]").getAttribute("d"),"M150 96L51 62");
  await l("owner").focus();await p.keyboard.press("ArrowDown");await waitOwner("form-b");
  await l("beta").focus();await p.keyboard.press("Space");
  assert.deepEqual(await native(),{owner:"form-b",attr:"form-b",disabled:false,
    aElements:["ink","alpha"],bElements:["external","stock","beta"],
    aEntries:[["ink","navy"],["mark","alpha"]],
    bEntries:[["mark","ring"],["stock","paper"],["mark","beta"]],aValid:true,bValid:true});
  assert.equal(await read("b-data"),"B FormData: mark=ring · stock=paper · mark=beta");
  assert.equal(await l("draft-proof").locator("[data-route]").getAttribute("d"),"M150 96L249 62");
  assert.equal(await l("applied-proof").locator("[data-route]").getAttribute("d"),"M150 96L51 62");
  await l("external").selectOption("");
  assert.equal(await read("validity"),"A valid / B invalid");
  assert.deepEqual((await native()).bEntries,[["mark",""],["stock","paper"],["mark","beta"]]);
  assert.equal(await read("b-data"),"B FormData: mark=(blank) · stock=paper · mark=beta");
  await click("apply");assert.equal(await read("history"),"0");
  assert.equal(await read("status"),"Draft rejected; applied unchanged.");
  await click("disabled");assert.equal((await native()).bValid,true);
  assert.deepEqual((await native()).bElements,["external","stock","beta"]);
  assert.deepEqual((await native()).bEntries,[["stock","paper"],["mark","beta"]]);
  assert.ok(await l("external").isDisabled());
  await click("apply");assert.equal(await read("history"),"1");
  assert.equal(await l("applied-proof").locator("[data-route]").getAttribute("stroke-dasharray"),"5 3");
  await click("disabled");assert.equal((await native()).bValid,false);
  await l("owner").selectOption("none");await waitOwner("none");
  assert.deepEqual(await native(),{owner:null,attr:null,disabled:false,
    aElements:["ink","alpha"],bElements:["stock","beta"],
    aEntries:[["ink","navy"],["mark","alpha"]],bEntries:[["stock","paper"],["mark","beta"]],
    aValid:true,bValid:true});
  assert.equal(await l("external").evaluate(el=>el.checkValidity()),false);
  assert.equal(await l("draft-proof").locator("[data-route]").count(),0);
  await click("apply");assert.equal(await read("history"),"2");
  assert.equal(await l("applied-proof").locator("[data-route]").count(),0);
  await click("undo");await waitOwner("form-b");assert.ok(await l("external").isDisabled());
  assert.equal(await read("history"),"1");
  assert.equal(await l("applied-proof").locator("[data-route]").getAttribute("stroke-dasharray"),"5 3");
  await click("reset");await waitOwner("form-a");
  assert.equal(await read("history"),"0");assert.equal(await l("external").inputValue(),"ring");
  await l("ink").selectOption("");assert.equal((await native()).aValid,false);
  await click("apply");assert.equal(await read("history"),"0");
  await l("ink").selectOption("ochre");await l("stock").selectOption("cloth");
  await l("external").selectOption("cross");await click("apply");
  assert.equal(await read("history"),"1");
  assert.equal(await read("a-data"),"A FormData: ink=ochre · mark=alpha · mark=cross");
  await click("apply");assert.equal(await read("history"),"1");
  await click("reset");assert.equal(await read("history"),"0");
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  for(const route of ["","work.html","notes.html"]){
    assert.equal((await p.goto(url+route)).status(),200);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(r=>r.method()==="GET"&&r.url().startsWith(url)));
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
