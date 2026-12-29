import {initial,observe,apply,entryText} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},history=[];
const external=$("external");
const svg=(tag,attrs,content)=>{
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  if(content)node.textContent=content;return node;
};
function draft(){
  return {owner:$("owner").value,ink:$("ink").value,stock:$("stock").value,
    mark:external.value,disabled:$("disabled").checked,alpha:$("alpha").checked,beta:$("beta").checked};
}
function actual(){
  const a=$("form-a"),b=$("form-b");
  return {owner:external.form?.id??null,aElements:Array.from(a.elements,e=>e.id),
    bElements:Array.from(b.elements,e=>e.id),aEntries:Array.from(new FormData(a).entries()),
    bEntries:Array.from(new FormData(b).entries()),aValid:a.checkValidity(),bValid:b.checkValidity()};
}
function associate(){
  const owner=$("owner").value;
  if(owner==="none")external.removeAttribute("form");else external.setAttribute("form","form-"+owner);
  external.disabled=$("disabled").checked;
}
function paint(id,s){
  const g=$(id);
  g.replaceChildren(svg("rect",{width:300,height:160,fill:"#f2e8d3"}));
  for(const [name,x] of [["A",12],["B",210]]){
    g.append(svg("rect",{x,y:14,width:78,height:48,fill:"#355a59"}));
    g.append(svg("text",{x:x+39,y:44,"font-size":16,fill:"#f2e8d3","text-anchor":"middle"},name));
  }
  g.append(svg("rect",{x:118,y:96,width:64,height:48,fill:"#ba884a"}));
  g.append(svg("text",{x:150,y:123,"font-size":12,fill:"#253b46","text-anchor":"middle"},"FIELD"));
  if(s.owner!=="none"){
    const attrs={d:s.owner==="a"?"M150 96L51 62":"M150 96L249 62",fill:"none",stroke:"#253b46",
      "stroke-width":4,"data-route":s.owner};
    if(s.disabled)attrs["stroke-dasharray"]="5 3";
    g.append(svg("path",attrs));
  }
}
function snapText(s){
  const o=observe(s);
  return (o.owner||"no owner")+" / A "+(o.aValid?"valid":"invalid")+" / B "+(o.bValid?"valid":"invalid");
}
function draw(){
  const s=draft(),o=actual();
  $("owner-receipt").textContent="Actual external.form: "+(o.owner||"none");
  $("a-elements").textContent="A elements: "+o.aElements.join(", ");
  $("b-elements").textContent="B elements: "+o.bElements.join(", ");
  $("a-data").textContent="A FormData: "+entryText(o.aEntries);
  $("b-data").textContent="B FormData: "+entryText(o.bEntries);
  $("validity").textContent="A "+(o.aValid?"valid":"invalid")+" / B "+(o.bValid?"valid":"invalid");
  $("applied-receipt").textContent=snapText(applied);paint("applied-proof",applied);
  $("draft-receipt").textContent=snapText(s);paint("draft-proof",s);
  $("history").textContent=String(history.length);$("undo").disabled=!history.length;
}
function sync(s){
  $("owner").value=s.owner;$("ink").value=s.ink;$("stock").value=s.stock;external.value=s.mark;
  $("disabled").checked=s.disabled;$("alpha").checked=s.alpha;$("beta").checked=s.beta;associate();
}
for(const id of ["owner","disabled"])$(id).addEventListener("change",()=>{associate();draw();});
for(const id of ["ink","stock","external","alpha","beta"])$(id).addEventListener("input",draw);
for(const id of ["form-a","form-b"])$(id).addEventListener("submit",e=>e.preventDefault());
$("apply").addEventListener("click",()=>{
  const r=apply(applied,draft(),actual());
  if(r.changed){history.push({...applied});applied=r.next;}
  draw();$("status").textContent=!r.accepted?"Draft rejected; applied unchanged.":
    r.changed?"Snapshot applied.":"No applied change.";
});
$("undo").addEventListener("click",()=>{
  if(!history.length)return;applied=history.pop();sync(applied);draw();
  $("status").textContent="Previous snapshot restored.";
});
$("reset").addEventListener("click",()=>{
  applied={...initial};history=[];sync(applied);draw();$("status").textContent="Initial routing restored.";
});
sync(initial);draw();
