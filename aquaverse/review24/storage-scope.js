/* GitHub Pages serves every repository of one account from a single origin, so browser
   storage is shared between unrelated demos. This keeps ORBIT's records under their own
   names. Application code keeps using its normal keys. Must load before any other script. */
(function(){
  'use strict';
  if(window.OrbitStorageScope)return;
  const PREFIX='orbit-aquaverse-populated-review24:',RESET=PREFIX+'reset-request',plain=new Set(['orbit13:preview-links']);
  const P=Storage.prototype,get=P.getItem,set=P.setItem,remove=P.removeItem;
  const scoped=key=>{key=String(key);return plain.has(key)||key.startsWith(PREFIX)?key:PREFIX+key;};
  P.getItem=function(k){return get.call(this,scoped(k));};
  P.setItem=function(k,v){return set.call(this,scoped(k),v);};
  P.removeItem=function(k){return remove.call(this,scoped(k));};
  const keyOf=Object.getOwnPropertyDescriptor(StorageEvent.prototype,'key');
  Object.defineProperty(StorageEvent.prototype,'key',{configurable:true,get(){const k=keyOf.get.call(this);return typeof k==='string'&&k.startsWith(PREFIX)?k.slice(PREFIX.length):k;}});
  const databases=['orbit-aquaverse-public-demo-12','orbit-hospitality-media-v3'];
  let F=null,openDb,dropDb;
  try{F=window.IDBFactory&&IDBFactory.prototype;}catch{}
  if(F){
    openDb=F.open;dropDb=F.deleteDatabase;
    F.open=function(name,...rest){const request=openDb.call(this,scoped(name),...rest);request.addEventListener('success',()=>{const db=request.result;db.addEventListener('versionchange',()=>db.close());});return request;};
    F.deleteDatabase=function(name){return dropDb.call(this,scoped(name));};
  }
  function clear(){
    for(const store of [localStorage,sessionStorage]){const mine=[];for(let i=0;i<store.length;i++){const k=store.key(i);if(k&&k.startsWith(PREFIX))mine.push(k);}mine.forEach(k=>remove.call(store,k));}
    if(F)for(const name of databases)try{dropDb.call(indexedDB,PREFIX+name);}catch{}
  }
  // A reset is carried out on the next load, before any database is opened again.
  try{if(get.call(sessionStorage,RESET))clear();}catch{}
  window.OrbitStorageScope=Object.freeze({prefix:PREFIX,reset(){set.call(sessionStorage,RESET,'1');location.reload();}});
})();
