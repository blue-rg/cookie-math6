async function studentApp(){
 const cfg=window.FIREBASE_CONFIG
 if(!cfg?.apiKey||/입력/.test(cfg.apiKey+cfg.appId))throw Error('config')
 const app=firebase.apps[0]||firebase.initializeApp(cfg)
 const auth=app.auth()
 if(!auth.currentUser){
  await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION)
  await auth.signInAnonymously()
 }
 return app
}
async function prepare(r){
 const app=await studentApp(),auth=app.auth()
 const ref=app.database().ref('blitzRooms/'+r.code)
 if(!r.host){
  const entry=(await ref.once('value')).val()
  if(!entry)throw Error('missing')
  r.address=entry.peer
 }else{
  r.address='cb5-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  const write=()=>ref.set({uid:auth.currentUser.uid,peer:r.address,at:firebase.database.ServerValue.TIMESTAMP})
  if(room!==r)return
  await write()
  r.remove=()=>{clearInterval(r.timer);ref.remove().catch(()=>{})}
  if(room!==r)return r.remove()
  await ref.onDisconnect().remove()
  if(room!==r)return r.remove()
  r.timer=setInterval(()=>{if(room===r&&!game)write().catch(()=>{if(room===r)endRoom('방 등록이 만료됐어요.')})},45000)
 }
}
