import {test} from "node:test";
import assert from "node:assert/strict";
import {initial,owners,inks,stocks,marks,valid,observe,apply,same,entryText} from "../site/model.mjs";
function oracle(s){
  // Independent document-position table; disabled and unchecked affect entry inclusion only.
  const rows=[
    {id:"ink",owner:"a",name:"ink",value:s.ink,eligible:true,required:true},
    {id:"alpha",owner:"a",name:"mark",value:"alpha",eligible:s.alpha,required:false},
    {id:"external",owner:s.owner,name:"mark",value:s.mark,eligible:!s.disabled,required:true},
    {id:"stock",owner:"b",name:"stock",value:s.stock,eligible:true,required:true},
    {id:"beta",owner:"b",name:"mark",value:"beta",eligible:s.beta,required:false}
  ];
  const a=rows.filter(r=>r.owner==="a"),b=rows.filter(r=>r.owner==="b");
  const included=arr=>arr.filter(r=>r.eligible).map(r=>[r.name,r.value]);
  const ok=arr=>arr.every(r=>!r.eligible||!r.required||r.value!=="");
  return {owner:s.owner==="none"?null:"form-"+s.owner,aElements:a.map(r=>r.id),
    bElements:b.map(r=>r.id),aEntries:included(a),bEntries:included(b),aValid:ok(a),bValid:ok(b)};
}
function allStates(){
  const out=[];
  for(const owner of ["a","b","none"])for(const ink of ["","navy","ochre"]){
    for(const stock of ["","paper","cloth"])for(const mark of ["","ring","cross"]){
      for(const disabled of [false,true])for(const alpha of [false,true])for(const beta of [false,true]){
        out.push({owner,ink,stock,mark,disabled,alpha,beta});
      }
    }
  }
  return out;
}
test("all 648 native owner/ordering/validation state expectations",()=>{
  const states=allStates();assert.equal(states.length,648);
  let good=0;
  for(const s of states){
    assert.ok(valid(s));const expected=oracle(s);assert.deepEqual(observe(s),expected);
    if(expected.aValid&&expected.bValid)good++;
  }
  assert.equal(good,256);
});
test("all 256 valid prior states against all draft states",()=>{
  const states=allStates(),priors=states.filter(s=>oracle(s).aValid&&oracle(s).bValid);
  let n=0,changed=0;
  for(const draft of states){
    const expected=oracle(draft),accepted=expected.aValid&&expected.bValid;
    for(const prior of priors){
      const r=apply(prior,draft,expected);
      const diff=accepted&&JSON.stringify(prior)!==JSON.stringify(draft);
      assert.equal(r.accepted,accepted);assert.equal(r.changed,diff);assert.deepEqual(r.next,diff?draft:prior);
      if(diff)changed++;n++;
    }
  }
  assert.equal(n,165888);assert.equal(changed,65280);
});
test("ordered duplicate entries and malformed receipt rejection",()=>{
  assert.deepEqual(owners,["a","b","none"]);assert.deepEqual(inks,["","navy","ochre"]);
  assert.deepEqual(stocks,["","paper","cloth"]);assert.deepEqual(marks,["","ring","cross"]);
  const a=observe(initial);
  assert.deepEqual(a.aEntries,[["ink","navy"],["mark","alpha"],["mark","ring"]]);
  const b=observe({...initial,owner:"b",beta:true});
  assert.deepEqual(b.bEntries,[["mark","ring"],["stock","paper"],["mark","beta"]]);
  assert.equal(observe({...initial,owner:"a",mark:""}).aValid,false);
  assert.equal(observe({...initial,owner:"b",mark:""}).bValid,false);
  assert.equal(observe({...initial,owner:"none",mark:""}).aValid,true);
  assert.equal(observe({...initial,disabled:true,mark:""}).aValid,true);
  assert.ok(same(initial,{...initial}));
  assert.equal(entryText([["mark",""]]),"mark=(blank)");
  assert.equal(apply(initial,initial,{...a,aEntries:[...a.aEntries].reverse()}).accepted,false);
  assert.equal(apply(initial,initial,{...a,owner:"form-b"}).accepted,false);
  for(const s of [null,{}, {...initial,owner:"other"},{...initial,disabled:0},{...initial,mark:"x"}]){
    assert.equal(valid(s),false);assert.throws(()=>observe(s),RangeError);
  }
});
