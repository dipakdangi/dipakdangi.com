import config from './config.js';
const base='https://www.gstatic.com/firebasejs/11.10.0/firebase-';
export async function connect(admin=false){
 if(!config.projectId)throw Error('Firebase setup बाँकी छ।');
 const [{initializeApp},f]=await Promise.all([import(base+'app.js'),import(base+'firestore.js')]);
 const app=initializeApp(config),db=f.getFirestore(app),col=f.collection(db,'posts');
 const list=async()=>{let snap=await f.getDocs(admin?col:f.query(col,f.where('published','==',true)));return snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated)};
 if(!admin)return {list};
 const a=await import(base+'auth.js'),auth=a.getAuth(app);
 await a.setPersistence(auth,a.browserSessionPersistence);
 return {list,watch:fn=>a.onAuthStateChanged(auth,fn),login:(e,p)=>a.signInWithEmailAndPassword(auth,e,p),logout:()=>a.signOut(auth),save:(id,data)=>f.setDoc(id?f.doc(col,id):f.doc(col),data),remove:id=>f.deleteDoc(f.doc(col,id))};
}
