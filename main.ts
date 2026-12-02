import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const D={e:'#DIV/0!'},V={e:'#VALUE!'},R={e:'#REF!'},N={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const TOK=/\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?|\d+(?:\.\d+)?|"[^"]*"|[A-Za-z]\w*|<>|<=|>=|[-+*/^&=<>%(),]/g;
let RL=[],CL,CC,FC;
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(%?)\s*$/;
const TN=v=>v===+v?v:v===null?0:v?.e?v:typeof v=='boolean'?+v:(m=>m?+m[1]/(m[2]?100:1):V)(NT.exec(v));
const TT=v=>typeof v=='string'?v:v===null?'':v?.e?v:v===+v?''+(+v.toPrecision(15)):(v?'TRUE':'FALSE');
const TB=v=>typeof v=='boolean'?v:v?.e?v:v===null?false:v===+v?v!==0:{'TRUE':true,'FALSE':false}[v.toUpperCase()]??V;
const RK=v=>v===+v?0:typeof v=='string'?1:2;
const DF=(v,w)=>v===null?(w===+w?0:typeof w=='string'?'':false):v;
const OR=(a,b)=>{a??=DF(a,b);b??=DF(b,a);const x=RK(a),y=RK(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return(a>b)-(a<b)};
const LK=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||x?.e||RK(x)!==RK(v))continue;const o=OR(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const FM=v=>v?.e?v.e:typeof v=='string'?JSON.stringify(v):v===+v?''+v:(v?'TRUE':'FALSE');
function parse(s){
RL=[];
const t=s.match(TOK);let i=0;
const b=(n,x)=>()=>{let a=n();while(x.includes(t[i])){const o=t[i++],l=a,r=n();a=()=>BI(o,l(),r())}return a};
const p=()=>{
const k=t[i++];
if(k[0]=='"')return()=>k.slice(1,-1);
if(k==+k)return()=>+k;
if(/\d/.test(k)){
const z=k.replace(/\$/g,'').split(':').map(e=>[e.charCodeAt(0)&31,+e.slice(1)]);
const a=z[0],c=z[1]||a;
const r=[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])];
const f=z[1]?()=>V:()=>get(a[0],a[1]);
f.q=r;RL.push(f);return f
}
if(k[0]==='('){const e=c();i++;return e}
const y=k;
if(t[i]!=='(')return()=>({'TRUE':true,'FALSE':false})[y]??N;
const a=[];
for(i++;t[i]!==')';t[i]===','&&i++)a.push(c());
i++;
return()=>{const f=FN[y];return f?f(a):N};
};
const u=()=>{
let a;
if(t[i]==='-'){i++;const d=u();a=()=>{const x=TN(d());return x?.e?x:-x}}
else if(t[i]==='+'){i++;a=u()}
else a=p();
for(;t[i]==='%';i++){const d=a;a=()=>{const x=TN(d());return x?.e?x:x/100}}
return a
};
const c=b(b(b(b(b(u,'^'),'*/'),'+-'),'&'),'=<> <= >=');
return c()
}
const get=(c,r)=>{const x=CL.get(r*32+c);return!x?null:!x.a?x.v:CC.has(x)?C:x.v??(x.v=x.a()??0)};
const CO=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const NM=a=>{const o=[];for(const n of a)for(const v of n.q?CO(n.q):[TN(n())]){if(v?.e)return v;if(v===+v)o.push(v)}return o};
const AR=(a,l,h)=>a.length<l||a.length>h;
const IN=a=>(v=>v?.e?v:v|0)(TN(a()));
const SD=(a,l)=>{if(AR(a,1,2))return V;const t=TT(a[0]());if(t?.e)return t;const n=a[1]?IN(a[1]):1;if(n?.e)return n;if(n<0)return V;return l?t.slice(0,n):t.slice(t.length-n)};
const PT=(a,k)=>{if(AR(a,1,1))return V;let n=TN(a[0]());if(n?.e)return n;n|=0;if(n<61||n>2958465)return U;const g=new Date((n-25569)*864e5);return[g.getUTCFullYear(),g.getUTCMonth()+1,g.getUTCDate()][k]};
const AG=(a,f)=>{const x=NM(a);return x?.e?x:f(x)};
const SM=x=>x.reduce((s,v)=>s+v,0);
const FN={
SUM(a){return AG(a,SM)},
AVERAGE(a){return AG(a,x=>x.length?SM(x)/x.length:D)},
MIN(a){return AG(a,x=>x.length?Math.min(...x):0)},
MAX(a){return AG(a,x=>x.length?Math.max(...x):0)},
COUNT:a=>a.reduce((n,x)=>{const q=x.q;if(q)return n+CO(q).filter(v=>v===+v).length;const v=x();return n+(v===+v||typeof v=='boolean'||typeof v=='string'&&!TN(v)?.e?1:0)},0),
IF(a){if(AR(a,2,3))return V;const c=TB(a[0]());if(c?.e)return c;return c?a[1]():a.length===3?a[2]():false},
VLOOKUP(a){if(AR(a,3,4))return V;const v=a[0]();if(v?.e)return v;if(v===null)return A;const q=a[1].q;if(!q)return V;const c=IN(a[2]);if(c?.e)return c;const p=a.length===4?TB(a[3]()):true;if(p?.e)return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=LK(v,CO([q[0],q[1],q[0],q[3]]),p?1:0);if(k<0)return A;return get(q[0]+c-1,q[1]+k)},
INDEX(a){if(AR(a,2,3))return V;const q=a[0].q;if(!q)return V;let r=IN(a[1]);if(r?.e)return r;let c=1;if(a.length===3){c=IN(a[2]);if(c?.e)return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return get(q[0]+c-1,q[1]+r-1)},
MATCH(a){if(AR(a,2,3))return V;const v=a[0]();if(v?.e)return v;if(v===null)return A;const q=a[1].q;if(!q)return V;let t=1;if(a.length===3){t=IN(a[2]);if(t?.e)return t}if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=LK(v,CO(q),t);return k<0?A:k+1},
CONCAT(a){let s='';for(const x of a){const q=x.q;for(const v of q?CO(q):[x()]){const t=TT(v);if(t?.e)return t;s+=t}}return s},
LEFT:a=>SD(a,1),RIGHT:a=>SD(a,0),
LEN(a){if(AR(a,1,1))return V;const t=TT(a[0]());return t?.e?t:t.length},
DATE(a){if(AR(a,3,3))return V;const p=a.map(IN);for(const v of p)if(v?.e)return v;const[y,m,d]=p;const s=Date.UTC(y,m-1,d)/864e5+25569;if(s<61||s>2958465)return U;return s},
YEAR:a=>PT(a,0),MONTH:a=>PT(a,1),DAY:a=>PT(a,2),
};
function BI(op,a,b){
if(op==='&'){const s=TT(a),t=TT(b);return s?.e?s:t?.e?t:s+t}
if('=<>'.includes(op[0])){if(a?.e)return a;if(b?.e)return b;const o=OR(a,b);return o===0?op.includes('='):o<0?op[0]==='<':op.includes('>')}
const x=TN(a);if(x?.e)return x;
const y=TN(b);if(y?.e)return y;
if(op==='/')return y===0?D:x/y;
if(op==='^'){if(x===0)return y===0?U:y<0?D:0;return isFinite(x**y)?x**y:U}
return op==='+'?x+y:op==='-'?x-y:x*y
}
function W(text){
CL=new Map();FC=[];
for(const l of text.split('\n').filter(Boolean)){
const[ref,s]=l.split('\t'),x={c:ref.charCodeAt(0)&31,r:+ref.slice(1),f:ref};
if(s[0]==='='){x.a=parse(s.slice(1));x.q=RL;FC.push(x)}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?[\d.]+$/.test(s)?+s:s;
CL.set(x.r*32+x.c,x);
}
const DO=x=>{const o=[];for(const n of x.q){const q=n.q;for(const y of FC)if(y.c>=q[0]&&y.c<=q[2]&&y.r>=q[1]&&y.r<=q[3])o.push(y)}return o};
CC=new Set();
for(const f of FC){
const s=new Set(),q=DO(f);let x;
while(x=q.pop()){if(x===f){CC.add(f);break}if(!s.has(x)){s.add(x);q.push(...DO(x))}}
}
return FC.map(x=>x.f+'\t'+FM(get(x.c,x.r))+'\n').join('')
}
fs.readdirSync(I).forEach(d=>{fs.mkdirSync(O+'/'+d,{recursive:true});fs.writeFileSync(O+'/'+d+'/values.txt',W(fs.readFileSync(I+'/'+d+'/workbook.txt','utf8')));});
