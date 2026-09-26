const data=JSON.parse(document.getElementById('searchdata').textContent);
const box=document.getElementById('searchbox');
const results=document.getElementById('results');
box.addEventListener('input',()=>{const q=box.value.trim().toLocaleLowerCase();results.replaceChildren();if(q.length<2)return;for(const item of data.filter(x=>(x.title+' '+x.text).toLocaleLowerCase().includes(q)).slice(0,7)){const a=document.createElement('a');a.href=item.url;a.textContent=item.title;results.appendChild(a)}if(!results.children.length)results.textContent='검색 결과가 없습니다.'});
