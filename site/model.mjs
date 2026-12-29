export const owners=Object.freeze(["a","b","none"]);
export const inks=Object.freeze(["","navy","ochre"]);
export const stocks=Object.freeze(["","paper","cloth"]);
export const marks=Object.freeze(["","ring","cross"]);
export const initial=Object.freeze({owner:"a",ink:"navy",stock:"paper",mark:"ring",
  disabled:false,alpha:true,beta:false});
export function valid(s){
  return Boolean(s&&owners.includes(s.owner)&&inks.includes(s.ink)&&stocks.includes(s.stock)
    &&marks.includes(s.mark)&&typeof s.disabled==="boolean"
    &&typeof s.alpha==="boolean"&&typeof s.beta==="boolean");
}
export function observe(s){
  if(!valid(s))throw new RangeError("Invalid routing state");
  const aElements=["ink","alpha"],bElements=["stock","beta"];
  const aEntries=[["ink",s.ink]],bEntries=[["stock",s.stock]];
  if(s.alpha)aEntries.push(["mark","alpha"]);
  if(s.beta)bEntries.push(["mark","beta"]);
  if(s.owner==="a"){
    aElements.push("external");if(!s.disabled)aEntries.push(["mark",s.mark]);
  }
  if(s.owner==="b"){
    bElements.unshift("external");if(!s.disabled)bEntries.unshift(["mark",s.mark]);
  }
  const missing=!s.disabled&&s.mark==="";
  return {owner:s.owner==="none"?null:"form-"+s.owner,aElements,bElements,aEntries,bEntries,
    aValid:s.ink!==""&&!(s.owner==="a"&&missing),bValid:s.stock!==""&&!(s.owner==="b"&&missing)};
}
export function same(a,b){
  return ["owner","ink","stock","mark","disabled","alpha","beta"].every(k=>a[k]===b[k]);
}
export function apply(prior,draft,native){
  if(!valid(prior)||!valid(draft))throw new RangeError("Invalid snapshot");
  const expected=observe(draft);
  const match=native&&Object.keys(expected).every(k=>JSON.stringify(native[k])===JSON.stringify(expected[k]));
  const accepted=Boolean(match&&expected.aValid&&expected.bValid);
  const changed=accepted&&!same(prior,draft);
  return {accepted,changed,next:changed?{...draft}:prior};
}
export const entryText=entries=>entries.map(([k,v])=>k+"="+(v||"(blank)")).join(" · ")||"empty";
