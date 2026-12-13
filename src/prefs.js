"use strict";
// Display settings kept in this browser (never stored in projects). One place for the key names and for the
// try/catch that localStorage needs (private mode, storage disabled, quota).
const Prefs=(()=>{const P="federationGraph.";
const get=k=>{try{return localStorage.getItem(P+k)}catch(e){return null}},
set=(k,v)=>{try{localStorage.setItem(P+k,String(v))}catch(e){}};
return{get,set,flag:(k,on)=>set(k,on?"1":"0")}})();
