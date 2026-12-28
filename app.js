(() => {
  const { store } = LV, $ = s => document.querySelector(s), main = $("#main");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const CATS = {
    news: ["News", "What is happening across Salone, and what it means."],
    announcements: ["Announcements", "Notices about our shows and the community."],
    culture: ["Culture", "Music, food, language, cloth and ceremony."],
    voices: ["Voices", "People who are talked about often and heard rarely."],
  };

  // ---------- links and video ----------
  const link = u => { try { const x = new URL(String(u).trim()); return x.protocol === "https:" ? x : null; } catch { return null; } };
  const on = (x, d) => x.hostname === d || x.hostname.endsWith("." + d);
  function video(u) {
    if (/^idb:/.test(u)) return { file: true };
    const x = link(u); if (!x) return null;
    let m;
    if (/\.(mp4|webm|mov)$/i.test(x.pathname)) return { file: true };
    if (on(x, "youtube.com") || on(x, "youtu.be")) {
      const id = on(x, "youtu.be") ? x.pathname.slice(1) : x.searchParams.get("v") || x.pathname.match(/^\/(?:live|shorts|embed)\/([^/]+)/)?.[1];
      return /^[\w-]{6,20}$/.test(id || "") ? { on: "YouTube", href: x.href, embed: "https://www.youtube-nocookie.com/embed/" + id } : null;
    }
    if (on(x, "tiktok.com")) return { on: "TikTok", href: x.href, tall: true, embed: (m = x.pathname.match(/\/video\/(\d+)/)) && "https://www.tiktok.com/player/v1/" + m[1] };
    if (on(x, "facebook.com")) return { on: "Facebook", href: x.href, embed: "https://www.facebook.com/plugins/video.php?show_text=false&href=" + encodeURIComponent(x.href) };
    if (on(x, "fb.watch")) return { on: "Facebook", href: x.href };
    return null;
  }
  // Nothing loads from Facebook, TikTok or YouTube until the reader taps: saves their data.
  const player = (v, label) => `<div class="screen${v.tall ? " tall" : ""}">${v.embed ? `<button class="play" data-embed="${esc(v.embed)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><span>${esc(label)}</span><small>Uses mobile data</small></button>` : ""}</div>
    <p class="out"><a href="${esc(v.href)}" target="_blank" rel="noopener">Open on ${v.on}</a></p>`;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-embed]"); if (!b) return;
    const f = document.createElement("iframe");
    f.src = b.dataset.embed; f.title = b.innerText; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    if (store.preview) { b.outerHTML = `<div class="sim">${LV_BRAND.set(true)}<p>${/live/i.test(b.innerText) ? "The live show plays here on the real site" : "The video plays here on the real site"}</p></div>`; return; }
    b.replaceWith(f);
  });

  // ---------- pictures for stories without a photo ----------
  const gara = Array.from({ length: 40 }, (_, i) => { const x = (i % 8) * 110 + (i / 8 & 1) * 55, y = (i / 8 | 0) * 110; return [44, 31, 18].map((r, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e4f1fb" stroke-opacity="${.9 - k * .2}" stroke-width="${9 - k * 2}" stroke-dasharray="${11 - k * 2} ${5 + k}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`; }).join("");
  const hills = `<path fill="#3d8f8a" d="M0 330Q120 200 250 270T480 210T800 300V460H0z"/><path fill="#1f6d5c" d="M0 370Q160 280 300 340T620 300T800 350V460H0z"/>`;
  const ART = {
    gara: `<path fill="#0b3f86" d="M0 0h800v500H0z"/><path fill="#0a5cae" d="M0 0h400v500H0z"/>${gara}`,
    tree: `<path fill="#8fd0f2" d="M0 0h800v500H0z"/><circle cx="650" cy="110" r="56" fill="#fff6cf"/>${hills}<path fill="#c9e6c4" d="M0 415h800v85H0z"/>
      ${[[20, 90, "#fff"], [120, 70, "#f6c9a8"], [600, 80, "#fff"], [690, 100, "#f2b8a0"]].map(([x, w, c]) => `<path fill="${c}" d="M${x} 370h${w}v55H${x}z"/><path fill="#b5432f" d="M${x - 8} 370l${w / 2 + 8}-30 ${w / 2 + 8} 30z"/><path fill="#244a63" d="M${x + 14} 385h14v18h-14zM${x + w - 28} 385h14v18h-14z"/>`).join("")}
      <ellipse cx="420" cy="446" rx="190" ry="16" fill="#8fbf8c"/><path fill="#8a6f5c" d="M372 200c6 90 2 170-52 246h50l18-26 14 28h40l16-30 24 28h46c-54-70-60-160-50-246z"/><path fill="#6a5244" d="M372 200c6 90 2 170-52 246h50l18-26c14-70 8-150 2-220z"/>
      <path stroke="#6a5244" stroke-width="18" stroke-linecap="round" d="M400 260L280 170M440 250l130-90M420 230V110"/>
      <g fill="#146b34"><circle cx="270" cy="170" r="74"/><circle cx="350" cy="120" r="88"/><circle cx="470" cy="105" r="92"/><circle cx="575" cy="165" r="76"/><circle cx="420" cy="185" r="70"/></g><g fill="#2b9a48"><circle cx="290" cy="145" r="52"/><circle cx="375" cy="88" r="60"/><circle cx="492" cy="76" r="62"/><circle cx="592" cy="140" r="50"/></g>`,
    sea: `<path fill="#f7b98b" d="M0 0h800v500H0z"/><path fill="#fbd9a8" d="M0 150h800v200H0z"/><circle cx="560" cy="250" r="70" fill="#fff3c9"/>${hills}<path fill="#0072c6" d="M0 350h800v150H0z"/><path fill="none" stroke="#7cc3f0" stroke-width="6" stroke-linecap="round" d="M60 390h110M330 380h70M600 395h130M120 450h80M520 460h140"/><path fill="#7a2f22" d="M200 400h300q-24 52-70 52H270q-46 0-70-52z"/><path fill="#fff" d="M212 412h276l-8 14H220z"/><path fill="#1eb53a" d="M345 395V210q90 90 100 170z"/><path fill="#f3f7fa" d="M332 395V240q-70 70-82 140z"/><path stroke="#3d1a12" stroke-width="8" d="M338 402V200"/>`,
    talk: `<path fill="#1eb53a" d="M0 0h800v500H0z"/><path fill="#17942f" d="M0 300q400-120 800 0v200H0z"/>${[[170, "#5b3424", "#fff"], [400, "#442518", "#0072c6"], [630, "#6d412d", "#f4d35e"]].map(([x, s, c], i) => `<path fill="${c}" d="M${x - 105} 500q0-130 105-130t105 130z"/><path fill="${s}" d="M${x - 24} 320h48v70q-24 24-48 0z"/><ellipse cx="${x}" cy="290" rx="58" ry="68" fill="${s}"/><path fill="${["#17110f", "#d3202a", "#17110f"][i]}" d="M${x - 62} 280q-6-86 62-86t62 86q-62-50-124 0z"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M${x - 16} 325q16 14 32 0"/>`).join("")}<path fill="#fff" d="M250 50h130a20 20 0 0 1 20 20v50a20 20 0 0 1-20 20h-80l-34 28v-28h-16a20 20 0 0 1-20-20V70a20 20 0 0 1 20-20zM470 90h110a20 20 0 0 1 20 20v40a20 20 0 0 1-20 20h-10v26l-32-26h-68a20 20 0 0 1-20-20v-40a20 20 0 0 1 20-20z"/><path stroke="#0072c6" stroke-width="9" stroke-linecap="round" d="M275 85v20M300 75v40M325 85v20M350 78v34M495 122v18M522 112v38M550 122v18"/>`,
  };
  const safePhoto = u => /^data:image\/(jpeg|png|webp);base64,/.test(u) || /^events\/[\w.-]+$/.test(u) || link(u) ? u : "";
  const pic = (p, eager) => safePhoto(p.photo) ? `<img src="${esc(p.photo)}" alt="${esc(p.photo_caption)}"${eager ? "" : ' loading="lazy"'}>`
    : `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[p.art] || ART[{ culture: "gara", voices: "talk" }[p.category] || "sea"]}</svg>`;

  // ---------- pieces ----------
  const day = d => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const meta = p => `<p class="meta"><b>${esc(CATS[p.category]?.[0])}</b> ${p.published_at ? esc(day(p.published_at)) : "Starter story"}</p>`;
  const intro = (p, n = 150) => { const t = String(p.body).split(/\n+/).find(l => l && !/^(##|>)/.test(l)) || ""; return esc(t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t); };
  const card = p => `<a class="card" href="#story-${esc(p.slug)}"><div class="pic">${pic(p)}${video(p.video) || p.audio ? `<span class="tag">${video(p.video) ? "Video" : "Audio"}</span>` : ""}</div>${meta(p)}<h3>${esc(p.title)}</h3><p>${intro(p, 110)}</p></a>`;
  const grid = l => `<div class="grid">${l.map(card).join("")}</div>`;
  const body = t => esc(String(t).replace(/\r/g, "")).split(/\n{2,}|\n(?=## |&#62; )|(?<=^## .*)\n/m).filter(s => s.trim()).map(s => {
    const h = s.replace(/https:\/\/[^\s<]+[^\s<.,;:!?)&#]/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`).replace(/\n/g, "<br>");
    if (s.split("\n").every(x => x.startsWith("- "))) return `<ul>${h.split("<br>").map(x => `<li>${x.slice(2)}</li>`).join("")}</ul>`;
    return s.startsWith("## ") ? `<h2>${h.slice(3)}</h2>` : s.startsWith("&#62; ") ? `<blockquote>${h.slice(6)}</blockquote>` : `<p>${h}</p>`;
  }).join("");
  // A forgotten switch must not say "live" for days: it lapses after 8 hours.
  const isLive = s => s.is_live && Date.now() - new Date(s.live_since) < 8 * 36e5;
  const tiktok = s => /^[\w.]{2,24}$/.test(s.tiktok_handle) ? "https://www.tiktok.com/@" + s.tiktok_handle : "";
  const fbPage = s => { const x = link(s.facebook_page); return x && on(x, "facebook.com") ? x.href : ""; };
  const ytPage = s => { const x = link(s.youtube_channel); return x && on(x, "youtube.com") ? x.href : ""; };
  const ext = (h, t, c = "btn") => h ? `<a class="${c}" href="${esc(h)}" target="_blank" rel="noopener">${t}</a>` : "";
  // Phones: open the TikTok app. Android is asked for the app by name and falls back to the browser.
  // iPhones open it from a plain tiktok.com link, as long as the link stays in the same tab.
  const android = /Android/i.test(navigator.userAgent), phone = android || /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  const framed = window.self !== window.top; // the preview's frame allows ordinary web links only
  const appLink = u => {
    if (framed) return `href="${esc(u)}" target="_blank" rel="noopener"`;
    return `href="${esc(android ? "intent://" + u.replace("https://", "").split("#")[0] + "#Intent;scheme=https;package=com.zhiliaoapp.musically;S.browser_fallback_url=" + encodeURIComponent(u) + ";end" : u)}"`;
  };
  const tikTok = (u, live, c1 = "btn light", c2 = "btn ghost") => !u ? "" : phone ? `<a class="${c1}" ${appLink(u)}>${live ? "Watch in the TikTok app" : "Follow in the TikTok app"}</a>${live ? ext(u, "Watch in browser", c2) : ""}` : ext(u, live ? "Watch on TikTok" : "Follow on TikTok", c1);
  const sendBand = `<section class="band tint"><div class="ask"><div><h2>Have a story or news to share?</h2><p>Tell us what is happening in your community, in English or Krio.</p></div><a class="btn" href="#send">Share a story or news</a></div></section>`;

  // ---------- the next show ----------
  const EV = window.LV_EVENT, evStart = EV && Date.parse(EV.start), evEnd = EV && evStart + EV.hours * 36e5;
  const evState = () => !EV || Date.now() >= evEnd ? "over" : Date.now() >= evStart ? "on" : "soon";
  const clock = () => {
    const t = Math.max(0, Math.ceil((evStart - Date.now()) / 1000));
    return [[Math.floor(t / 86400), "day"], [Math.floor(t / 3600) % 24, "hour"], [Math.floor(t / 60) % 60, "minute"], [t % 60, "second"]];
  };
  const countdown = () => clock().map(([x, w]) => `<span><b>${String(x).padStart(2, "0")}</b><small>${w}${x === 1 ? "" : "s"}</small></span>`).join("");
  const times = () => `<table class="times"><tbody>${EV.times.map(([p, z, t]) => `<tr><th scope="row">${esc(p)}<small>${esc(z)}</small></th><td>${esc(t)}</td></tr>`).join("")}</tbody></table>`;
  const evShare = () => location.href.split("#")[0].replace(/[^/]*$/, "") + EV.share;
  const invite = () => `Join Leone Voice live: ${EV.show}\n${EV.title}\n${EV.when}\nOn TikTok @leonevoice\n${evShare()}`;
  // "full" is the show's own page. The front page and TV page get the short version.
  const eventBand = (H, handle, full) => {
    const st = evState(), tt = "https://www.tiktok.com/@" + (handle || "leonevoice");
    return `<section class="band"><div class="event"><a href="${full ? esc(EV.poster) : "#" + EV.id}"><img src="${esc(EV.poster)}" width="1088" height="1126" alt="${esc(EV.posterAlt)}"></a>
      <div><p class="meta">${st === "on" ? '<b class="on">On TikTok now</b>' : `<b>${st === "soon" ? "Next live show" : "This show has ended"}</b>`}</p><${H} class="h1">${esc(EV.show)}</${H}><p class="topic">${esc(EV.title)}</p>
      <p class="when"><b>${esc(EV.date)}</b><br>${esc(EV.time)}</p>${st === "soon" ? `<div class="clock" id="evcount" role="timer" aria-label="Time until the show">${countdown()}</div>` : ""}
      ${full && st !== "over" ? `<p>${esc(EV.about)}</p>` : ""}<p class="share">${tikTok(st === "on" ? tt + "/live" : tt, st === "on", "btn", "btn line")}${full ? `${st === "soon" ? `<a class="btn line" href="${esc(EV.calendar)}">Add to my calendar</a>` : ""}${st !== "over" ? `<a class="btn line" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(invite())}">Invite on WhatsApp</a>` : EV.result ? `<a class="btn line" href="#story-${esc(EV.result)}">Read what we learned</a>` : ""}` : `<a class="btn line" href="#${EV.id}">Show details</a>`}</p>
      ${full || st !== "soon" ? "" : `<details><summary>Time in other countries</summary>${times()}</details>`}</div></div></section>`;
  };
  // Keeps the countdown right on a page left open, and switches the buttons when the show starts or ends.
  let evSeen = evState();
  setInterval(() => { if (evState() !== evSeen) { evSeen = evState(); if (["", "home", "tv", EV?.id].includes(location.hash.slice(1))) show(); } else if (evSeen === "soon" && $("#evcount")) $("#evcount").innerHTML = countdown(); }, 1000);

  // ---------- likes, comments and sharing on a post ----------
  async function talk(p, url) {
    const like = $("#like"), form = $("#cform"), list = $("#clist"), out = form.querySelector(".status");
    let mine = false;
    const paint = r => { mine = r.mine; like.setAttribute("aria-pressed", mine); like.querySelector("span").textContent = mine ? "Liked" : "Like"; like.querySelector("b").textContent = r.count || ""; };
    like.onclick = async () => { like.disabled = true; try { paint(await store.like(p.id, !mine)); } catch { like.querySelector("span").textContent = "Try again"; } like.disabled = false; };
    $("#tocomment").onclick = () => { form.scrollIntoView({ block: "center" }); $("#c-name").focus({ preventScroll: true }); };
    $("#share").onclick = e => { const b = $("#sharebox"); b.hidden = !b.hidden; e.currentTarget.setAttribute("aria-expanded", !b.hidden); };
    if ($("#more")) $("#more").onclick = () => navigator.share({ title: p.title, url }).catch(() => {});
    form.onsubmit = async e => {
      e.preventDefault(); if ($("#c-web").value) return;
      const b = form.querySelector(".btn"), name = $("#c-name").value.trim(), message = $("#c-msg").value.trim();
      if (!name || message.length < 2) { out.textContent = "Add your name and a comment."; return; }
      b.disabled = true; out.textContent = "Sending…";
      try { await store.comment({ post_id: p.id, name, message }); $("#c-msg").value = ""; out.textContent = store.preview ? "Saved on this device. Approve it in Studio, under Comments, to see it here." : "Thank you. Your comment will appear after an editor checks it."; }
      catch (err) { out.textContent = "Not sent. " + (err.status ? err.message : "Check your connection and try again. Your words are still here."); }
      b.disabled = false;
    };
    store.likes(p.id).then(paint).catch(() => {});
    try {
      const l = await store.comments(p.id);
      $("#ccount").textContent = l.length || "";
      list.innerHTML = l.length ? `<ul class="rows">${l.map(c => `<li><b>${esc(c.name)}</b><small>${esc(day(c.created_at))}</small><p class="pre">${esc(c.message)}</p></li>`).join("")}</ul>` : "<p>No comments yet. Be the first.</p>";
    } catch { list.innerHTML = "<p>Comments could not be loaded.</p>"; }
  }

  // ---------- pages ----------
  const pages = {
    async home() {
      const [posts, s] = await Promise.all([store.posts(), store.settings()]);
      const [lead, ...rest] = posts.filter(p => evState() === "over" || p.slug !== EV.post); // the show has its own block above
      return ["", `<a class="stage" href="#tv">${LV_BRAND.stage(isLive(s))}</a>${isLive(s) ? `<a class="livebar" href="#tv"><b>Live now</b> ${esc(s.show_title || "Leone Voice TV")}<span>Watch</span></a>` : ""}${evState() !== "over" ? eventBand("h2", s.tiktok_handle) : ""}
        ${lead ? `<section class="band ruled"><a class="lead" href="#story-${esc(lead.slug)}"><div class="pic">${pic(lead, 1)}</div><div class="words">${meta(lead)}<h2 class="h1">${esc(lead.title)}</h2><p>${intro(lead, 200)}</p><span class="more">Read the story</span></div></a></section>`
          : `<section class="band blue"><h1>The first story is on its way</h1><p>Leone Voice has just opened. Come back soon, or send us yours.</p></section>`}
        ${rest.length ? `<section class="band ruled"><h2>Latest</h2>${grid(rest.slice(0, 9))}</section>` : ""}${sendBand}`];
    },
    // News holds every post. The filters show one kind.
    async news(c) {
      const l = (await store.posts()).filter(p => !c || p.category === c);
      const chip = (h, t, k) => `<a href="#${h}"${k === c ? ' aria-current="true"' : ""}>${t}</a>`;
      return [c && c !== "news" ? CATS[c][0] : "News", `<section class="band head"><div class="ask"><div><h1>News</h1><p>${c ? CATS[c][1] : "News, announcements and stories from the Leone Voice blog."}</p></div><a class="btn" href="#send">Share a story or news</a></div>
        <nav class="chips" aria-label="Show">${chip("news", "All")}${Object.entries(CATS).map(([k, [t]]) => chip(k === "news" ? "updates" : k, t, k)).join("")}</nav></section>
        <section class="band body">${l.length ? grid(l) : `<p>Nothing here yet. <a href="#news">See all news</a></p>`}</section>`];
    },
    async about() {
      return ["About", `<section class="band head"><div class="col"><h1>About Leone Voice</h1><p>Leone Voice is a news, culture and online TV platform for the Sierra Leone community.</p></div></section>
        <section class="band body"><div class="col text"><img class="seal" src="brand/logo-560.webp" alt="The Leone Voice logo: a golden lion behind a microphone" width="280" height="280"><p>We are the voice of the silent majority: the people who are talked about often and heard rarely.</p>
        <h2>Why we are here</h2><p>For three reasons: to give news, to promote our culture, and to be a voice for people who are not being heard.</p>
        <h2>What guides us</h2><p>Inform, educate, empower. Everyone can take part, in English or Krio, by commenting on a post, joining a live show or sharing a story.</p>
        <p class="share"><a class="btn" href="#what-we-do">See what we do</a><a class="btn line" href="https://www.tiktok.com/@leonevoice" target="_blank" rel="noopener">Contact us on TikTok</a></p></div></section>`];
    },
    async work() {
      const rows = [
        ["News and announcements", "Updates from across Salone, and notices about our shows and the community.", "news", "Read the news"],
        ["Culture", "Music, food, language, cloth and ceremony, told by the people who keep them going.", "culture", "See culture stories"],
        ["Community voices", "Stories sent in by the people living them. You can leave your name out.", "send", "Share a story or news"],
        ["Live TV", "Live shows where viewers put questions to guests, such as Citizens Parliament.", "tv", "Go to Live TV"],
      ];
      return ["What We Do", `<section class="band head"><h1>What We Do</h1><p>We inform, educate and empower through four kinds of work.</p></section>
        <section class="band body"><div class="work">${rows.map(([t, d, h, l]) => `<div><h2>${t}</h2><p>${d}</p><a href="#${h}">${l}</a></div>`).join("")}</div></section>`];
    },
    async story(slug) {
      const all = await store.posts(), p = all.find(x => x.slug === slug);
      if (!p) return ["Story not found", `<section class="band"><h1>We can't find that story</h1><p>It may have been moved or taken down. <a href="#home">See the latest stories</a></p></section>`];
      const site = location.href.split("#")[0], url = /^[\w-]+\.html$/.test(p.share || "") ? site.replace(/[^/]*$/, "") + p.share : site + "#story-" + p.slug, v = video(p.video), [au, vf] = await Promise.all([store.src(p.audio || ""), v?.file ? store.src(p.video) : ""]), more = all.filter(x => x !== p).slice(0, 3);
      return [p.title, `<article><header class="band head"><div class="col">${meta(p)}<h1>${esc(p.title)}</h1><p>By ${esc(p.author || "Leone Voice")}</p></div></header>
        <div class="hero">${pic(p, 1)}</div><div class="band"><div class="col text">${safePhoto(p.photo) && p.photo_caption ? `<p class="cap">${esc(p.photo_caption)}</p>` : ""}${v?.file ? vf ? `<video class="file" controls playsinline preload="none" src="${esc(vf)}"></video>` : "" : v ? player(v, "Play the video") : ""}${/^(https|blob):/.test(au) ? `<p class="listen"><b>Listen</b><audio controls preload="none" src="${esc(au)}"></audio></p>` : ""}${body(p.body)}
        <div class="actions"><button id="like" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.5 2.8c0 6.2-8.5 11.3-8.5 11.3z"/></svg><span>Like</span> <b id="likes"></b></button><button id="tocomment"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-4.5 4v-4H4z"/></svg><span>Comment</span> <b id="ccount"></b></button><button id="share" aria-expanded="false" aria-controls="sharebox"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v8h14v-8"/></svg><span>Share</span></button></div>
        <p class="share" id="sharebox" hidden><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(p.title + " " + url)}">WhatsApp</a><a class="btn line" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}">Facebook</a><button class="btn line" data-copy="${esc(url)}">Copy link</button>${navigator.share ? '<button class="btn line" id="more">More apps</button>' : ""}</p>
        <section class="comments" aria-labelledby="ch"><h2 id="ch">Comments</h2><div id="clist"><p>Loading comments…</p></div>
        <form id="cform"><h3>Leave a comment</h3>${store.preview ? `<p class="soon"><b>Not open to the public yet.</b> Likes and comments you add here stay on this device. To reach us now, message <a href="https://www.tiktok.com/@leonevoice" target="_blank" rel="noopener">@leonevoice on TikTok</a>.</p>` : ""}
        <label for="c-name">Your name</label><input id="c-name" required maxlength="60" autocomplete="nickname"><label for="c-msg">Comment</label><textarea id="c-msg" rows="4" required minlength="2" maxlength="1000"></textarea>
        <p class="trap" aria-hidden="true"><label for="c-web">Leave this empty</label><input id="c-web" tabindex="-1" autocomplete="off"></p>
        <p class="note">An editor checks each comment before it appears. Do not include your ID number, phone number or address.</p><button class="btn">Send comment</button><p class="status" role="status"></p></form></section></div></div></article>
        ${more.length ? `<section class="band tint"><h2>Read next</h2>${grid(more)}</section>` : ""}`, () => talk(p, url)];
    },
    async event() {
      const s = await store.settings();
      return [EV.show, `${eventBand("h1", s.tiktok_handle, true)}<section class="band ruled"><div class="cols">${evState() === "over" ? "" : `<div><h2>Show times</h2>${times()}</div>`}<div><h2>Speakers</h2><ul class="rows">${EV.people.map(([r, n, d]) => `<li><small>${esc(r)}</small><b>${esc(n)}</b>${d ? `<small>${esc(d)}</small>` : ""}</li>`).join("")}</ul></div>
        ${evState() === "over" ? "" : `<div><h2>How to join</h2><ol class="steps"><li>Follow @leonevoice on TikTok, so you get a notice when the show starts.</li><li>Open the live at 3:00 PM Salone time on Monday.</li><li>Ask your question in the comments. Say your district, so the guest can answer for your area.</li></ol><p class="note">Do not post your NIN, ID number, phone number or birth date in the comments. Everyone can see them.</p></div>`}</div></section>`];
    },
    async tv() {
      const posts = await store.posts();
      let s = await store.settings();
      const real = isLive(s), demo = store.preview && demoLive && !real;
      if (demo) s = { ...s, is_live: true, live_since: new Date().toISOString(), show_title: "Culture night (sample show)", youtube_live: "https://www.youtube.com/watch?v=sample-show", facebook_live: "https://www.facebook.com/leonevoice/videos/1", tiktok_live: "", tiktok_handle: "leonevoice" };
      const live = real || demo, tt = tiktok(s), ttLive = live && (video(s.tiktok_live)?.on === "TikTok" ? link(s.tiktok_live).href : tt && tt + "/live"), shows = posts.filter(p => video(p.video));
      const on = live ? [video(s.youtube_live), video(s.facebook_live)].filter(v => v?.embed) : [];
      const tabs = on.length > 1 ? `<div class="pick" role="group" aria-label="Watch through">${on.map((v, i) => `<button data-pick="${i}" aria-pressed="${!i}">${v.on}</button>`).join("")}</div>` : "";
      return ["Live TV", `${!live && evState() !== "over" && location.hash !== "#tv-demo" ? eventBand("h1", s.tiktok_handle) : `<section class="band night tv"><div class="set">${on.length ? `<div id="player">${player(on[0], "Watch live")}</div>${tabs}` : ttLive ? `<a class="screen off tap" ${phone ? appLink(ttLive) : `href="${esc(ttLive)}" target="_blank" rel="noopener"`}>${LV_BRAND.set(true)}<span class="btn light">Watch live on TikTok</span></a>` : `<div class="screen off">${LV_BRAND.set(live)}</div>`}</div>
        <div><p class="meta">${live ? '<b class="on">Live now</b>' : "<b>Leone Voice TV</b>"}</p><h1>${live ? esc(s.show_title || "Leone Voice TV") : "The next show starts here"}</h1>
        <p>${live ? on.length ? "Tap the screen to watch here. No account needed." : "Open the show to watch and comment." : s.next_show ? "Next show: " + esc(s.next_show) : "When we go live, you can watch on this page. The date of the next show will appear here."}</p>
        <p class="share">${tikTok(live ? ttLive : tt, live)}${ext(ytPage(s), "YouTube channel", "btn light")}${ext(fbPage(s), "Facebook page", "btn light")}</p>
        ${store.preview && !real && location.hash === "#tv-demo" ? `<p><button class="btn ghost" id="demo">${demo ? "End the sample show" : "Preview: see a live show"}</button></p>` : ""}</div></section>`}
        <section class="band ruled"><h2>Watch again</h2>${shows.length ? grid(shows) : "<p>Recordings appear here after each show.</p>"}</section>`, () => {
        if ($("#demo")) $("#demo").onclick = () => { demoLive = !demoLive; show(); };
        document.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => {
          $("#player").innerHTML = player(on[b.dataset.pick], "Watch live");
          document.querySelectorAll("[data-pick]").forEach(x => x.setAttribute("aria-pressed", x === b));
        });
      }];
    },
    async send() {
      return ["Share a story or news", `<section class="band head"><div class="col"><h1>Share a story or news</h1><p>News, culture, or something that needs to be heard. English or Krio, both are welcome.</p></div></section>
        <section class="band body"><form id="tip" class="col">${store.preview ? `<p class="soon"><b>This form is not open yet.</b> Nothing you type here reaches us. For now, message <a href="https://www.tiktok.com/@leonevoice" target="_blank" rel="noopener">@leonevoice on TikTok</a>.</p>` : ""}<label for="tip-msg">What happened, or what do you want to say?</label><textarea id="tip-msg" name="message" rows="8" required minlength="10" maxlength="5000"></textarea>
        <label for="tip-place">Where? (optional)</label><input id="tip-place" name="place" maxlength="120" placeholder="Town, district or street">
        <label for="tip-name">Your name (optional)</label><input id="tip-name" name="name" maxlength="120" autocomplete="name"><label for="tip-contact">Phone, WhatsApp or email (optional)</label><input id="tip-contact" name="contact" maxlength="200">
        <p class="trap" aria-hidden="true"><label for="tip-web">Leave this empty</label><input id="tip-web" name="web" tabindex="-1" autocomplete="off"></p>
        <p class="note">Only Leone Voice editors can read this. If being identified could harm you, leave out your name, your contact and any detail that points to you. No website can promise complete anonymity.</p>
        <button class="btn"${store.preview ? " disabled" : ""}>Send to Leone Voice</button><p class="status" role="status"></p></form></section>`, () => {
        const f = $("#tip"), out = f.querySelector(".status");
        f.onsubmit = async e => {
          e.preventDefault(); if (f.web.value) return;
          const b = f.querySelector("button"); b.disabled = true; out.textContent = "Sending…";
          try {
            await store.sendTip({ message: f.message.value.trim(), place: f.place.value.trim(), name: f.elements.name.value.trim(), contact: f.contact.value.trim() });
            f.reset(); out.textContent = store.preview ? "Preview only: this was saved in your browser and not sent to anyone." : "Thank you. Your story is with our editors.";
          } catch (err) { out.textContent = "Not sent. " + (err.status ? err.message : "Check your connection and try again. Your words are still here."); }
          b.disabled = false;
        };
      }];
    },
    async studio() {
      if (!window.LV_STUDIO) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "studio.js?v=10"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("offline")); }; document.head.append(s); });
      return ["Studio", `${store.preview ? `<div class="band note-top"><p class="soon"><b>Preview.</b> Anything you add here stays in this browser. Visitors will not see it.</p></div>` : ""}<div id="studio"></div>`, () => LV_STUDIO($("#studio"))];
    },
  };

  let demoLive = false;
  let turn = 0, first = true;
  async function show() {
    const h = location.hash.slice(1);
    if (h === "main") return main.focus();
    const mine = ++turn, name = h || "home";
    let page;
    try {
      page = name === "news" ? await pages.news() : name === "updates" ? await pages.news("news") : name in CATS ? await pages.news(name) : name === "about" ? await pages.about() : name === "what-we-do" ? await pages.work() : name.startsWith("story-") ? await pages.story(name.slice(6)) : ["tv", "send", "studio"].includes(name) ? await pages[name]() : name === "tv-demo" ? await pages.tv() : EV && name === EV.id ? await pages.event() : await pages.home();
    } catch (e) {
      console.error(e);
      page = ["Not loaded", `<section class="band"><h1>We couldn't load this page</h1><p>Check your connection, then try again.</p><button class="btn" id="again">Try again</button></section>`, () => { $("#again").onclick = show; }];
    }
    if (mine !== turn) return;
    const tab = name in CATS || name === "updates" || name === "send" || name.startsWith("story-") ? "news" : name === "tv-demo" || name === EV?.id ? "tv" : name;
    main.innerHTML = page[1]; document.title = page[0] ? page[0] + " | Leone Voice" : "Leone Voice"; page[2]?.();
    document.querySelectorAll("#nav a").forEach(a => a.hash === "#" + tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (!first) { scrollTo(0, 0); main.focus({ preventScroll: true }); } first = false;
  }
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Link copied"; } catch { b.textContent = b.dataset.copy; }
  });
  Object.assign(LV, { esc, CATS, video, link, on, isLive, day });
  $("#preview").hidden = !store.preview;
  addEventListener("hashchange", show); show();
  store.settings().then(s => { $("#social").innerHTML = ext(ytPage(s), "YouTube", "") + ext(fbPage(s), "Facebook", "") + ext(tiktok(s), "TikTok", ""); }).catch(() => {});
})();
