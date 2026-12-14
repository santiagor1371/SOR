(() => {
  const SUPABASE_URL = "https://nfbzcquvfiscnkpojjhv.supabase.co";
  const SUPABASE_KEY = "sb_publishable_uiyW8_8hDtOto1kvCLDuOg_2I2TkOWG";
  const REST_URL = `${SUPABASE_URL}/rest/v1/posts`;
  const entries = document.querySelector("#entries");
  const reader = document.querySelector("#reader");
  const composer = document.querySelector("#composer");
  const posts = [];
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const headers = extra => ({ apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, ...extra });

  const seedPosts = [
    { created_at:"2026-12-14T12:00:00Z", tag:"A MÍ", title:"Volver a mí.", autor:"SOR", body:"Querido yo:\n\nNo tengo todas las respuestas. Hay días en los que todavía me cuesta entender lo que siento, pero estoy aprendiendo a no abandonarme cada vez que algo duele.\n\nNo tienes que convertirte en alguien distinto para merecer tranquilidad. Solo sigue aquí. Sigue intentando.\n\n— SOR." },
    { created_at:"2026-12-08T12:00:00Z", tag:"A TI", title:"Lo que no envié.", autor:"SOR", body:"No sé si algún día leas esto. Tal vez no haga falta.\n\nQuería decirte que hubo momentos que guardé con mucho cariño. Que no todo fue tristeza y que, aunque hoy las cosas sean distintas, no necesito borrar lo que significaron.\n\nEsta carta no busca una respuesta. Solo necesitaba encontrar dónde quedarse.\n\n— SOR." },
    { created_at:"2026-12-01T12:00:00Z", tag:"LO QUE SIENTO", title:"A las 3:17 a. m.", autor:"SOR", body:"La ciudad duerme y mi cabeza parece haber elegido esta hora para hablar.\n\nPienso en lo que fui, en lo que estoy intentando ser y en todas las cosas que todavía no sé nombrar.\n\nQuizás mañana todo se vea diferente. Por ahora, dejo estas palabras aquí.\n\n— SOR." }
  ];

  function formatDate(value) {
    return new Intl.DateTimeFormat("es-CO", { day:"2-digit", month:"short", year:"numeric", timeZone:"UTC" })
      .format(new Date(value)).replaceAll(".", "").toUpperCase();
  }

  function renderPosts() {
    entries.innerHTML = posts.map((post, index) => {
      const body = String(post.body || "");
      const excerpt = body.replace(/\s+/g, " ").trim().slice(0, 145) + (body.length > 145 ? "…" : "");
      return `<article class="entry" tabindex="0" role="button" aria-label="Leer ${escapeHTML(post.title)}" data-index="${index}">
        <div class="entry-meta">${escapeHTML(formatDate(post.created_at))} <span> / </span> ${escapeHTML(post.tag || "ESCRITO")}</div>
        <h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(excerpt)}</p>
        <span class="entry-open">LEER ESCRITO <span>↗</span></span>
      </article>`;
    }).join("");
    document.querySelector("#entry-count").textContent = `01 — ${String(posts.length).padStart(2, "0")}`;
  }

  function openPost(index) {
    const post = posts[index];
    if (!post) return;
    document.querySelector("#reader-meta").textContent = `${formatDate(post.created_at)} / ${post.tag || "ESCRITO"}`;
    document.querySelector("#reader-title").textContent = post.title;
    document.querySelector("#reader-body").textContent = post.body;
    reader.showModal();
  }

  async function requestPosts() {
    const response = await fetch(`${REST_URL}?select=id,created_at,title,body,autor,tag&order=created_at.desc`, { headers: headers() });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  }

  async function loadPosts() {
    try {
      let data = await requestPosts();
      // Conserva los tres textos originales y los migra una sola vez al crear la tabla vacía.
      if (data.length === 0) {
        const seedResponse = await fetch(REST_URL, {
          method: "POST",
          headers: headers({ "Content-Type":"application/json", Prefer:"return=representation" }),
          body: JSON.stringify(seedPosts)
        });
        if (!seedResponse.ok) throw new Error(await seedResponse.text());
        data = await seedResponse.json();
      }
      posts.splice(0, posts.length, ...data);
      renderPosts();
    } catch (error) {
      console.error("No fue posible cargar los escritos desde Supabase:", error);
      entries.innerHTML = '<p class="private-note">No pudimos conectar con el archivo en este momento. Intenta recargar la página.</p>';
      document.querySelector("#entry-count").textContent = "—";
    }
  }

  entries.addEventListener("click", event => {
    const card = event.target.closest(".entry");
    if (card) openPost(Number(card.dataset.index));
  });
  entries.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target.classList.contains("entry")) {
      event.preventDefault();
      openPost(Number(event.target.dataset.index));
    }
  });
  document.querySelector(".close-reader").addEventListener("click", () => reader.close());
  reader.addEventListener("click", event => { if (event.target === reader) reader.close(); });
  document.querySelector("#write-link").addEventListener("click", () => composer.showModal());
  document.querySelector(".close-composer").addEventListener("click", () => composer.close());
  composer.addEventListener("click", event => { if (event.target === composer) composer.close(); });
  document.querySelector("#write-link-bottom").addEventListener("click", () => composer.showModal());

  document.querySelector("#save-draft").addEventListener("click", async () => {
    const title = document.querySelector("#draft-title").value.trim();
    const body = document.querySelector("#draft-body").value.trim();
    const autor = document.querySelector("#draft-author").value.trim() || "ANÓNIMO";
    const tag = document.querySelector("#draft-tag").value.trim() || "ESCRITO";
    const status = document.querySelector("#draft-status");
    const button = document.querySelector("#save-draft");
    if (!title || !body) {
      status.textContent = "Escribe un título y algunas palabras antes de publicar.";
      return;
    }
    button.disabled = true;
    button.textContent = "PUBLICANDO…";
    status.textContent = "";
    try {
      const response = await fetch(REST_URL, {
        method: "POST",
        headers: headers({ "Content-Type":"application/json", Prefer:"return=minimal" }),
        body: JSON.stringify({ title, body, autor, tag })
      });
      if (!response.ok) throw new Error(await response.text());
      document.querySelector("#draft-title").value = "";
      document.querySelector("#draft-body").value = "";
      document.querySelector("#draft-author").value = "";
      document.querySelector("#draft-tag").value = "";
      status.textContent = "Tu escrito ya forma parte del archivo. Gracias por compartirlo.";
      await loadPosts();
      setTimeout(() => composer.close(), 1100);
    } catch (error) {
      console.error("No fue posible publicar el escrito:", error);
      status.textContent = "No se pudo publicar. Revisa la conexión o inténtalo de nuevo.";
    } finally {
      button.disabled = false;
      button.innerHTML = 'PUBLICAR ESCRITO <span>↗</span>';
    }
  });

  loadPosts();
})();