'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = {
  posts: JSON.parse($('#initial-posts').textContent),
  view: 'all', sort: 'popular', search: '', tag: '', alias: '',
  liked: new Set(), saved: new Set(), following: new Set(), commentPost: null,
};
try { state.alias = sessionStorage.getItem('ferro-alias') || ''; } catch (_) { /* Demo also works without storage. */ }
let afterLogin = null;
let toastTimer;
let previewUrl = '';
const categoryLabels = {pc:'PC & setups', laptops:'Laptops', moviles:'Móviles', mineria:'Rigs de minería'};
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const toast = message => {
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 4200);
};

function requireAlias(action) {
  if (state.alias) { action(); return; }
  afterLogin = action;
  $('#login-dialog').showModal();
}

function updateLogin() {
  $('#login-button span').textContent = state.alias || 'Entrar';
  $('#login-button').title = state.alias ? `Conectado como ${state.alias}. Pulsa para salir de la demo.` : 'Entrar a la demo';
  $('#login-button').setAttribute('aria-label', state.alias ? `Salir de la demo (${state.alias})` : 'Entrar a la demo');
}

function render() {
  let posts = state.posts.filter(post => {
    const inView = ['all','popular'].includes(state.view)
      || (state.view === 'questions' && post.type === 'pregunta')
      || (state.view === 'saved' && state.saved.has(post.id))
      || (state.view === 'following' && state.following.has(post.author))
      || post.category === state.view;
    const query = state.search.toLocaleLowerCase('es').trim().replace(/^#/, '');
    const searchable = [post.title, post.body, post.author, ...post.tags].join(' ').toLocaleLowerCase('es');
    return inView && (!query || searchable.includes(query)) && (!state.tag || post.tags.includes(state.tag))
      && (state.sort !== 'unanswered' || (post.type === 'pregunta' && post.comments.length === 0));
  });
  posts.sort(state.sort === 'recent' ? (a,b) => b.created-a.created : (a,b) => (b.likes+Number(state.liked.has(b.id)))-(a.likes+Number(state.liked.has(a.id))) || b.created-a.created);
  const titles = {all:'En el radar',popular:'Lo más popular',following:'Tu frecuencia',questions:'Preguntas & ayuda',saved:'Tus guardados',...categoryLabels};
  $('#feed-title').textContent = titles[state.view] || 'En el radar';
  const arrow = document.createElement('span'); arrow.textContent = '↙'; $('#feed-title').append(arrow);
  $('#post-count').textContent = `${String(posts.length).padStart(2,'0')} ${posts.length === 1 ? 'PUBLICACIÓN' : 'PUBLICACIONES'}`;
  $('#posts').innerHTML = posts.map(post => {
    const own = post.author === state.alias;
    const followText = state.following.has(post.author) ? 'Dejar de seguir' : 'Seguir';
    return `<article class="post-card" data-id="${escapeHTML(post.id)}">
      <div class="card-top"><span class="category-label">${escapeHTML(post.categoryLabel)}</span><button class="bookmark-button ${state.saved.has(post.id)?'saved':''}" data-action="save" aria-label="${state.saved.has(post.id)?'Quitar de guardados':'Guardar publicación'}" aria-pressed="${state.saved.has(post.id)}">${icon('bookmark')}</button></div>
      <div class="post-image ${post.image?'':'post-placeholder'}">${post.image?`<img src="${escapeHTML(post.image.startsWith('data:')?post.image:'/static/images/'+post.image)}" alt="${escapeHTML(post.imageAlt || post.title)}" loading="lazy">`:icon(post.type==='pregunta'?'chat':'chip')}<span class="image-label">${post.type==='pregunta'?'PREGUNTA ABIERTA ↗':'SHOW YOUR HARDWARE ↗'}</span></div>
      <div class="post-details"><button class="post-title" data-action="comments">${escapeHTML(post.title)}</button><p class="post-excerpt">${escapeHTML(post.body)}</p><div class="tags">${post.tags.map(tag=>`<button class="tag" data-tag="${escapeHTML(tag)}">#${escapeHTML(tag)}</button>`).join('')}</div>
      <div class="card-author"><span class="avatar" aria-hidden="true">${escapeHTML(post.initials)}</span><button class="author-name" data-action="follow" ${own?'disabled':''} title="${own?'Tu publicación':`${followText} a ${escapeHTML(post.author)}`}" ${own?'':`aria-pressed="${state.following.has(post.author)}"`}>${escapeHTML(post.author)}${state.following.has(post.author)?' ✓':''}</button><span class="post-time">${escapeHTML(post.time)}</span></div>
      <div class="card-footer"><div class="post-interactions"><button class="interaction ${state.liked.has(post.id)?'liked':''}" data-action="like" aria-label="Me gusta: ${post.likes+Number(state.liked.has(post.id))}" aria-pressed="${state.liked.has(post.id)}">${icon('heart')}<span>${post.likes+Number(state.liked.has(post.id))}</span></button><button class="interaction" data-action="comments" aria-label="Ver ${post.comments.length} comentarios">${icon('chat')}<span>${post.comments.length}</span></button></div><button class="open-post" data-action="comments" aria-label="Abrir publicación">${icon('arrow')}</button></div></div>
    </article>`;
  }).join('');
  $('#empty-state').hidden = posts.length > 0;
  $('#empty-message').textContent = state.view === 'following' ? 'Sigue a alguien pulsando su alias en una publicación. Sus posts aparecerán aquí.' : state.view === 'saved' ? 'Guarda una publicación con el icono de marcador para encontrarla aquí.' : 'Prueba otro canal o una búsqueda diferente.';
  const filters = [state.tag ? `#${state.tag}` : '', state.search ? `Búsqueda: ${state.search}` : ''].filter(Boolean);
  $('#active-filter').hidden = !filters.length;
  $('#active-filter').replaceChildren();
  if(filters.length){ const label = document.createElement('span'); label.textContent=filters.join(' / '); const clear=document.createElement('button');clear.textContent='×';clear.setAttribute('aria-label','Quitar búsqueda y etiqueta');clear.addEventListener('click',()=>{state.tag='';state.search='';$('#search').value='';render();});$('#active-filter').append(label,clear); }
  $$('[data-sort]').forEach(button=>{button.classList.toggle('active',button.dataset.sort===state.sort);button.setAttribute('aria-pressed',String(button.dataset.sort===state.sort));});
  $$('[data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===state.view);button.setAttribute('aria-pressed',String(button.dataset.view===state.view));});
}

function resetFilters(){state.view='all';state.sort='popular';state.search='';state.tag='';$('#search').value='';render();}
function closeMenu(){$('#sidebar').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');}
$$('[data-view]').forEach(button=>button.addEventListener('click',()=>{state.view=button.dataset.view;state.tag='';state.search='';$('#search').value='';if(state.view==='popular')state.sort='popular';render();closeMenu();}));
$$('[data-sort]').forEach(button=>button.addEventListener('click',()=>{state.sort=button.dataset.sort;render();}));
$('#search').addEventListener('input',event=>{state.search=event.target.value;render();});
$('#clear-filters').addEventListener('click',resetFilters);
$('#empty-reset').addEventListener('click',resetFilters);
$('#menu-toggle').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));});
document.addEventListener('keydown',event=>{if(event.key==='/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName) && !document.querySelector('dialog[open]')){event.preventDefault();$('#search').focus();}if(event.key==='Escape')closeMenu();});
document.addEventListener('click',event=>{
  const tag = event.target.closest('[data-tag]');
  if(tag){state.tag=tag.dataset.tag;state.view='all';state.search='';state.sort='popular';$('#search').value='';render();$('#feed').scrollIntoView({behavior:'smooth'});return;}
  const action = event.target.closest('[data-action]');
  if(!action)return;
  const post = state.posts.find(post=>post.id===action.closest('[data-id]').dataset.id);
  if(action.dataset.action==='comments'){openComments(post);return;}
  requireAlias(()=>{
    if(action.dataset.action==='like'){state.liked.has(post.id)?state.liked.delete(post.id):state.liked.add(post.id);}
    if(action.dataset.action==='save'){state.saved.has(post.id)?state.saved.delete(post.id):state.saved.add(post.id);toast(state.saved.has(post.id)?'Guardado en tu colección.':'Eliminado de guardados.');}
    if(action.dataset.action==='follow'){state.following.has(post.author)?state.following.delete(post.author):state.following.add(post.author);toast(state.following.has(post.author)?`Ahora sigues a ${post.author}.`:`Dejaste de seguir a ${post.author}.`);}
    render();
  });
});

$('#login-button').addEventListener('click',()=>{
  if(state.alias){state.alias='';try{sessionStorage.removeItem('ferro-alias');}catch(_){}state.liked.clear();state.saved.clear();state.following.clear();updateLogin();render();toast('Saliste de la demo.');return;}
  afterLogin=null;$('#login-dialog').showModal();
});
$('#login-form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;state.alias=form.elements.alias.value.trim();try{sessionStorage.setItem('ferro-alias',state.alias);}catch(_){}$('#login-dialog').close();updateLogin();toast(`Bienvenido a la frecuencia, ${state.alias}.`);const action=afterLogin;afterLogin=null;if(action)action();});
$('#login-dialog').addEventListener('close',()=>{afterLogin=null;});
$$('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
$$('dialog').forEach(dialog=>{
  dialog.setAttribute('aria-label', $('h2',dialog).textContent || 'Comentarios de la publicación');
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)dialog.close();});
});

function openPost(type='setup'){
  requireAlias(()=>{$('#post-form').reset();$('#post-form').elements.type.value=type;previewUrl='';$('#upload-preview').hidden=true;$('#upload-error').hidden=true;$('#post-dialog').showModal();});
}
$$('.publish-button').forEach(button=>button.addEventListener('click',()=>openPost()));
$('#ask-button').addEventListener('click',()=>openPost('pregunta'));
$('#rules-button').addEventListener('click',()=>$('#rules-dialog').showModal());
const readImage=file=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('No se pudo leer la imagen.'));reader.readAsDataURL(file);});
function validateImage(file){return !file || (['image/jpeg','image/png','image/webp'].includes(file.type) && file.size<=3*1024*1024);}
$('#post-form').elements.image.addEventListener('change',async event=>{
  const file=event.target.files[0];previewUrl='';$('#upload-preview').hidden=true;$('#upload-error').hidden=true;
  if(!validateImage(file)){$('#upload-error').textContent='Elige una imagen JPG, PNG o WebP de hasta 3 MB.';$('#upload-error').hidden=false;event.target.value='';return;}
  if(file){try{const url=await readImage(file);if(event.target.files[0]===file){previewUrl=url;$('#upload-preview').src=url;$('#upload-preview').hidden=false;}}catch(error){toast(error.message);}}
});
$('#post-form').addEventListener('submit',async event=>{
  event.preventDefault();const form=event.currentTarget;const button=$('[type="submit"]',form);const file=form.elements.image.files[0];
  if(!validateImage(file)){toast('Revisa el formato y tamaño de la imagen.');return;}
  const title=form.elements.title.value.trim(),body=form.elements.body.value.trim();
  if(!title || !body){toast('Escribe un título y una descripción.');return;}
  button.disabled=true;
  try{
    const image=file?await readImage(file):'';
    const category=form.elements.category.value,type=form.elements.type.value;
    state.posts.push({id:`local-${Date.now()}`,category,type,categoryLabel:`${categoryLabels[category].toLocaleUpperCase('es')} / ${type==='pregunta'?'PREGUNTAS':'SHOWCASE'}`,title,body,image,imageAlt:title,tags:[...new Set(form.elements.tags.value.split(',').map(tag=>tag.trim().replace(/^#/,'').toLocaleLowerCase('es')).filter(Boolean))].slice(0,5),author:state.alias,initials:state.alias.slice(0,2).toUpperCase(),time:'Ahora',likes:0,created:Math.max(...state.posts.map(post=>post.created))+1,comments:[]});
    state.view='all';state.sort='recent';state.tag='';state.search='';$('#search').value='';render();$('#post-dialog').close();toast('Publicado en la demo. Se borrará al recargar.');$('#feed').scrollIntoView({behavior:'smooth'});
  }catch(error){toast(error.message);}finally{button.disabled=false;}
});

function renderComments(){
  const post=state.commentPost;$('#comments-title').textContent=post.title;$('#comments-body').textContent=post.body;
  $('#comments-list').innerHTML=post.comments.length?post.comments.map(comment=>`<div class="comment"><strong>${escapeHTML(comment.author)}</strong><p>${escapeHTML(comment.text)}</p></div>`).join(''):'<p class="no-comments">La conversación empieza contigo.</p>';
}
function openComments(post){state.commentPost=post;renderComments();$('#comment-form').reset();$('#comments-dialog').showModal();}
$('#comment-form').addEventListener('submit',event=>{
  event.preventDefault();const form=event.currentTarget;const text=form.elements.comment.value.trim();if(!text){toast('Escribe un comentario antes de enviar.');return;}
  if(!state.alias){$('#comments-dialog').close();requireAlias(()=>{$('#comments-dialog').showModal();form.elements.comment.value=text;form.elements.comment.focus();});return;}
  state.commentPost.comments.push({author:state.alias,text});form.reset();renderComments();render();toast('Comentario agregado a la demo.');
});
updateLogin();render();
