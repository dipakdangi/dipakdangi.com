import {connect} from '../db.js';
const $=id=>document.getElementById(id),note=t=>$('note').textContent=t;
let api,current,photo='',busy=false;
function close(){current=null;$('post').hidden=true;$('post').reset();photo='';$('thumb').removeAttribute('src')}
function openPost(x){
 close();current=x;$('post').hidden=false;
 for(let k of ['title','body','url','cat','date'])$(k).value=x?.[k]??({date:new Date(Date.now()+32400000).toISOString().slice(0,10),cat:'नेपाल'}[k]||'');
 photo=x?.img||'';$('thumb').hidden=!photo;if(photo)$('thumb').src=photo;$('title').focus()
}
async function refresh(){
 const posts=await api.list();$('list').replaceChildren();$('count').textContent='जम्मा '+posts.length+' · प्रकाशित '+posts.filter(x=>x.published).length;
 for(let x of posts){
 let a=document.createElement('article');$('list').append(a);
 function put(tag,t){let e=document.createElement(tag);e.textContent=t;a.append(e);return e}
 put('small',(x.published?'Published':'Draft')+' · '+x.cat+' · '+x.date);put('h3',x.title);
 put('button','सम्पादन').onclick=()=>openPost(x);
 let del=put('button','हटाउनुहोस्');del.className='red';del.onclick=async()=>{if(confirm('स्थायी रूपमा हटाउने? '+x.title)){try{await api.remove(x.id);if(current?.id===x.id)close();await refresh();note('हटाइयो।')}catch{note('हटाउन सकिएन।')}}}
 }
}
$('pic').onchange=async()=>{
 let file=$('pic').files[0];if(!file)return;
 busy=true;try{
 const img=new Image(),url=URL.createObjectURL(file);img.src=url;await img.decode();URL.revokeObjectURL(url);
 let c=document.createElement('canvas'),r=Math.min(1,1300/Math.max(img.width,img.height));c.width=Math.max(1,img.width*r);c.height=Math.max(1,img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 let jpeg;for(let q of [.82,.65,.48,.32]){jpeg=c.toDataURL('image/jpeg',q);if(jpeg.length<=540000)break}
 if(jpeg.length>540000)throw Error();photo=jpeg;$('thumb').src=photo;$('thumb').hidden=false;$('clear').checked=false;note('')
 }catch{$('pic').value='';note('फोटो राख्न सकिएन। सानो JPG छान्नुहोस्।')}finally{busy=false}
}
$('post').onsubmit=async e=>{
 e.preventDefault();if(busy)return note('कृपया पर्खनुहोस्।');
 const published=e.submitter?.value==='publish';
 if(current?.published&&!published&&!confirm('यसलाई सार्वजनिक सूचीबाट हटाएर Draft राख्ने?'))return;
 let data={published,img:$('clear').checked?'':photo,updated:Date.now()};
 for(let k of ['title','body','url','cat','date'])data[k]=$(k).value.trim();
 if(!data.title||!data.body)return note('शीर्षक र समाचार लेख्नुहोस्।');
 busy=true;try{await api.save(current?.id,data);close();note(published?'प्रकाशित भयो।':'Draft सुरक्षित भयो।');await refresh()}catch{note('सूची फेरि जाँच्नुहोस्। नेटवर्क र अनुमति जाँच्नुहोस्।')}finally{busy=false}
}
$('new').onclick=()=>openPost();$('cancel').onclick=close;$('exit').onclick=()=>api.logout();
$('login').onsubmit=async e=>{e.preventDefault();try{await api.login($('email').value.trim(),$('pw').value)}catch{note('लगइन भएन। इमेल र पासवर्ड जाँच्नुहोस्।')}finally{$('pw').value=''}}
try{
 api=await connect(true);api.watch(async u=>{
 close();$('list').replaceChildren();$('panel').hidden=true;$('login').hidden=!!u;
 if(!u)return note('');
 try{await refresh();$('panel').hidden=false;note('')}catch{await api.logout();note('Admin अनुमति वा नेटवर्क जाँच्नुहोस्।')}
 })
}catch(e){note(e.message.includes('setup')?e.message:'Firebase जडान भएन।')}
