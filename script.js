(() => {
  const entries=document.querySelector("#entries"),reader=document.querySelector("#reader"),composer=document.querySelector("#composer"),draftsKey="sor-private-drafts-v1",posts=Array.isArray(window.SOR_POSTS)?window.SOR_POSTS:[];
  const escapeHTML=value=>String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  function renderPosts(){
    entries.innerHTML=posts.map((post,index)=>`<article class="entry" tabindex="0" role="button" aria-label="Leer ${escapeHTML(post.title)}" data-index="${index}"><div class="entry-meta">${escapeHTML(post.date)} <span> / </span> ${escapeHTML(post.tag)}</div><h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(post.excerpt)}</p><span class="entry-open">LEER ESCRITO <span>↗</span></span></article>`).join("");
    document.querySelector("#entry-count").textContent=`01 — ${String(posts.length).padStart(2,"0")}`;
  }
  function openPost(index){const post=posts[index];if(!post)return;document.querySelector("#reader-meta").textContent=`${post.date} / ${post.tag}`;document.querySelector("#reader-title").textContent=post.title;document.querySelector("#reader-body").textContent=post.body;reader.showModal();}
  entries.addEventListener("click",event=>{const card=event.target.closest(".entry");if(card)openPost(Number(card.dataset.index));});
  entries.addEventListener("keydown",event=>{if((event.key==="Enter"||event.key===" ")&&event.target.classList.contains("entry")){event.preventDefault();openPost(Number(event.target.dataset.index));}});
  document.querySelector(".close-reader").addEventListener("click",()=>reader.close());reader.addEventListener("click",event=>{if(event.target===reader)reader.close();});
  document.querySelector("#write-link").addEventListener("click",()=>composer.showModal());document.querySelector(".close-composer").addEventListener("click",()=>composer.close());composer.addEventListener("click",event=>{if(event.target===composer)composer.close();});
  document.querySelector("#save-draft").addEventListener("click",()=>{const title=document.querySelector("#draft-title").value.trim(),body=document.querySelector("#draft-body").value.trim(),status=document.querySelector("#draft-status");if(!title||!body){status.textContent="Escribe un título y algunas palabras antes de guardar.";return;}let drafts=[];try{drafts=JSON.parse(localStorage.getItem(draftsKey)||"[]");}catch(_){}drafts.unshift({title,body,savedAt:new Date().toISOString()});localStorage.setItem(draftsKey,JSON.stringify(drafts));status.textContent="Tu borrador quedó guardado en este navegador. No se publicó.";document.querySelector("#draft-title").value="";document.querySelector("#draft-body").value="";});
  renderPosts();
})();