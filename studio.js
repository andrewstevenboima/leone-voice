// The editor's desk. Loaded only when someone opens #studio.
window.LV_STUDIO = async root => {
  const { store, esc, CATS, video, link, on, isLive, day, get, set } = LV;
  const $ = s => root.querySelector(s);
  const own = u => !!video(u)?.file;
  let tab = "stories", editing = null, note = "";
  const say = (t, el = $(".status")) => { if (el) el.textContent = t; };
  const fail = e => e.status || !(e instanceof TypeError) ? e.message : "No connection. Nothing was lost; try again.";
  const field = (id, label, val = "", more = "", hint = "") => `<label for="${id}">${label}</label>${hint ? `<p class="hint">${hint}</p>` : ""}<input id="${id}" value="${esc(val)}" ${more}>`;

  const slug = t => (t.toLowerCase().replace(/ɛ/g, "e").replace(/ɔ/g, "o").replace(/ŋ/g, "ng").normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-$/, "") || "story") + "-" + Date.now().toString(36).slice(-5);

  // Shrinks the photo for slow connections. Redrawing it also drops hidden data such as GPS location.
  async function shrink(file) {
    let img; try { img = await createImageBitmap(file); } catch { throw new Error("That photo can't be opened. Use a JPG or PNG."); }
    const k = Math.min(1, (store.preview ? 900 : 1400) / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return new Promise(ok => c.toBlob(ok, "image/jpeg", .78));
  }

  const TYPES = { audio: { mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", opus: "audio/ogg", wav: "audio/wav" }, video: { mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" } };
  // Uploads audio or a short clip. Big files go to YouTube: every view here uses the site's monthly data.
  function media(file, kind) {
    const e = file.name.split(".").pop().toLowerCase(), type = TYPES[kind][e];
    if (!type) throw new Error(kind === "audio" ? "Use an MP3, M4A, OGG or WAV audio file." : "Use an MP4, MOV or WebM video.");
    if (file.size > 25 * 1048576) throw new Error(`That ${kind} is ${Math.round(file.size / 1048576)} MB. The limit is 25 MB. ` + (kind === "video" ? "Put it on YouTube or Facebook and paste the link." : "Save it as MP3 to make it smaller."));
    return store.uploadMedia(new Blob([file], { type }), e);
  }

  function login() {
    root.innerHTML = `<section class="band blue"><h1>Studio</h1><p>For Leone Voice editors.</p></section><section class="band"><form class="col">${field("st-email", "Email", "", 'type="email" required autocomplete="username"')}${field("st-password", "Password", "", 'type="password" required autocomplete="current-password"')}<button class="btn">Sign in</button><p class="status" role="status">${esc(note)}</p></form></section>`;
    note = "";
    $("form").onsubmit = async e => { e.preventDefault(); say("Signing in…"); try { await store.login($("#st-email").value, $("#st-password").value); draw(); } catch (err) { say(fail(err)); } };
  }

  async function draw() {
    if (!store.signedIn()) return login();
    if (!store.preview) try {
      if (!await store.isEditor()) { await store.logout(); note = "This account is not on the editors list yet. See step 4 in the README."; return login(); }
    } catch (e) { if (!store.signedIn()) { note = fail(e); return login(); } root.innerHTML = `<section class="band"><h1>Studio</h1><p>${esc(fail(e))}</p></section>`; return; }
    root.innerHTML = `<section class="band blue"><h1>Studio</h1><nav class="tabs" aria-label="Studio">${[["stories", "Stories"], ["live", "Go live"], ["comments", "Comments"], ["tips", "Sent in"]].map(([k, t]) => `<button data-tab="${k}"${k === tab ? ' aria-current="page"' : ""}>${t}</button>`).join("")}${store.preview ? "" : '<button id="out">Sign out</button>'}</nav></section><section class="band" id="desk"><p>Loading…</p></section>`;
    root.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
    if ($("#out")) $("#out").onclick = async () => { await store.logout(); draw(); };
    try { await { stories, live, comments, tips }[tab](); } catch (e) { if ($("#desk")) $("#desk").innerHTML = `<p>${esc(fail(e))}</p>`; }
  }

  // Delete needs a second tap.
  const twice = (b, go) => b.onclick = async () => {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete"; setTimeout(() => { delete b.dataset.sure; b.textContent = "Delete"; }, 4000); return; }
    b.disabled = true; try { await go(); draw(); } catch (e) { b.disabled = false; b.textContent = fail(e); }
  };

  async function stories() {
    const list = await store.posts(true), draft = get("lv-draft", null);
    const p = editing || draft || {}, keepDraft = !editing;
    $("#desk").innerHTML = `<div class="desk"><form id="story"><h2>${editing ? "Edit story" : "Write a story"}</h2>
      ${field("st-title", "Headline", p.title, 'required maxlength="160"')}
      <label for="st-cat">Section</label><select id="st-cat">${Object.entries(CATS).map(([k, [t]]) => `<option value="${k}"${k === p.category ? " selected" : ""}>${t}</option>`).join("")}</select>
      <label for="st-body">Story</label><p class="hint">Leave an empty line between paragraphs. Start a line with ## for a subheading, &gt; for a quote, or - for a list.</p><textarea id="st-body" rows="12" required maxlength="40000">${esc(p.body)}</textarea>
      <label for="st-photo">Photo (optional)</label><p class="hint">${p.photo ? "This story has a photo. Choose another to replace it." : "It is made smaller, and its hidden location data is removed."}</p><input id="st-photo" type="file" accept="image/*">
      ${p.photo ? '<label class="tick"><input type="checkbox" id="st-nophoto"> Remove the photo</label>' : ""}
      ${field("st-caption", "What the photo shows", p.photo_caption, 'maxlength="240"')}
      <label for="st-audio">Audio (optional)</label><p class="hint">${p.audio ? "This story has audio. Choose another to replace it." : "A voice note, interview or song, up to 25 MB. MP3 or M4A plays on every phone."}</p><input id="st-audio" type="file" accept="audio/*,.mp3,.m4a,.ogg,.opus,.wav">
      ${p.audio ? '<label class="tick"><input type="checkbox" id="st-noaudio"> Remove the audio</label>' : ""}
      ${field("st-video", "Video link (optional)", own(p.video) ? "" : p.video, 'type="url" inputmode="url"', "Best for most videos. Paste a YouTube, Facebook or TikTok link.")}
      <label for="st-clip">Or upload a short clip</label><p class="hint">${own(p.video) ? "This story has a clip. Choose another to replace it." : "Up to 25 MB. Stories with a video also appear on the TV page."}</p><input id="st-clip" type="file" accept="video/*">
      ${own(p.video) ? '<label class="tick"><input type="checkbox" id="st-noclip"> Remove the clip</label>' : ""}
      ${field("st-author", "Written by", p.author || get("lv-author", ""), 'maxlength="120"')}
      <p class="share"><button class="btn" value="published">${p.status === "published" ? "Update story" : "Publish"}</button><button class="btn line" value="draft">${p.status === "published" ? "Take down to drafts" : "Save as draft"}</button>${editing ? '<button type="button" class="btn line" id="stop">Cancel</button>' : ""}</p><p class="status" role="status">${note}</p></form>
      <div><h2>Your stories</h2>${list.length ? `<ul class="rows">${list.map((x, i) => `<li><b>${esc(x.title)}</b><small>${x.status === "draft" ? "Draft" : x.published_at ? "Published " + esc(day(x.published_at)) : "Starter story"}, ${esc(CATS[x.category]?.[0])}</small><p><button data-edit="${i}">Edit</button>${x.status === "published" ? `<a href="#story-${esc(x.slug)}">View</a>` : ""}<button data-del="${i}">Delete</button></p></li>`).join("")}</ul>` : '<p>Nothing yet.</p><button class="btn line" id="seed">Add the starter stories as drafts</button>'}</div></div>`;
    note = "";
    const f = $("#story"), read = () => ({ title: $("#st-title").value.trim(), category: $("#st-cat").value, body: $("#st-body").value.trim(), photo_caption: $("#st-caption").value.trim(), video: $("#st-video").value.trim(), author: $("#st-author").value.trim() || "Leone Voice" });
    if (keepDraft) f.oninput = () => set("lv-draft", read());
    f.onsubmit = async e => {
      e.preventDefault(); const status = e.submitter?.value || "draft", row = read(), file = $("#st-photo").files[0], audio = $("#st-audio").files[0], clip = $("#st-clip").files[0];
      if (!row.video && !clip && editing && own(editing.video) && !$("#st-noclip")?.checked) row.video = editing.video;
      if (row.video && !video(row.video)) return say("That video link isn't one we can show. Paste the full https link from Facebook, TikTok or YouTube.");
      const bs = f.querySelectorAll("button"); bs.forEach(b => b.disabled = true); say(file || audio || clip ? "Uploading… keep this page open." : "Saving…");
      try {
        if (file) row.photo = await store.upload(await shrink(file)); else if ($("#st-nophoto")?.checked) row.photo = "";
        if (audio) row.audio = await media(audio, "audio"); else if ($("#st-noaudio")?.checked) row.audio = "";
        if (clip) row.video = await media(clip, "video");
        if (editing) row.id = editing.id; else row.slug = slug(row.title);
        row.status = status;
        if (status === "published" && !editing?.published_at && !editing?.starter) row.published_at = new Date().toISOString();
        const saved = await store.save(row);
        set("lv-author", row.author); if (keepDraft) set("lv-draft", null); editing = null;
        note = status === "published" ? `Published. <a href="#story-${esc(saved.slug)}">See it on the site</a>` : "Saved as a draft. Readers can't see it."; draw();
      } catch (err) { bs.forEach(b => b.disabled = false); say(fail(err)); }
    };
    if ($("#stop")) $("#stop").onclick = () => { editing = null; draw(); };
    if ($("#seed")) $("#seed").onclick = async e => { e.target.disabled = true; try { for (const { art, share, ...s } of LV_STARTERS) await store.save({ ...s, author: "Leone Voice", status: "draft" }); draw(); } catch (err) { say(fail(err)); } };
    root.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => { editing = list[b.dataset.edit]; draw().then(() => scrollTo(0, 0)); });
    root.querySelectorAll("[data-del]").forEach(b => twice(b, () => { const x = list[b.dataset.del]; if (editing?.id === x.id) editing = null; return store.remove(x.id); }));
  }

  async function live() {
    const s = await store.settings(), now = isLive(s);
    $("#desk").innerHTML = `<div class="desk"><form id="lf"><h2>${now ? "You are live" : "Go live"}</h2>
      ${field("lv-title", "Name of the show", s.show_title, 'maxlength="160"')}
      <p class="hint">Start the live first, then copy the link of the video itself. It must be public. One link is enough. With more, visitors can choose.</p>${field("lv-yt", "YouTube live link", s.youtube_live, 'type="url"')}${field("lv-fb", "Facebook live link", s.facebook_live, 'type="url"')}${field("lv-ttl", "TikTok live link", s.tiktok_live, 'type="url"', "You can leave this empty. The button opens the live of the TikTok username below.")}
      <p class="share"><button class="btn${now ? " line" : ""}" value="on">${now ? "Update the live show" : "Show it on the site"}</button>${now ? '<button class="btn red" value="off">End the live show</button>' : ""}</p>
      <h2>Always on the site</h2>${field("lv-next", "Next show", s.next_show, 'maxlength="160" placeholder="Friday 8pm: Culture night"')}
      ${field("lv-chan", "YouTube channel link", s.youtube_channel, 'type="url" placeholder="https://www.youtube.com/@leonevoice"')}${field("lv-page", "Facebook page link", s.facebook_page, 'type="url"')}${field("lv-tt", "TikTok username", s.tiktok_handle && "@" + s.tiktok_handle, 'maxlength="25" placeholder="@leonevoice"')}
      <button class="btn line" value="save">Save details</button><p class="status" role="status">${note}</p></form>
      <div class="help"><h2>One show, every app</h2><ol><li>Open a streaming tool that sends one camera to several places, such as Restream or StreamYard, or OBS Studio with a multi-stream plugin.</li><li>Connect your YouTube channel and Facebook page.</li><li>Connect TikTok. You need a server address and stream key, which TikTok only gives to accounts it allows.</li><li>Start the show in the tool. It goes to every app together.</li><li>Paste the YouTube or Facebook link here and tap Show it on the site.</li></ol><p>TikTok does not let other websites play its live shows, so the TV page plays YouTube or Facebook and gives visitors a button that opens your TikTok live.</p><p>The live sign turns itself off after 8 hours.</p></div></div>`;
    note = "";
    $("#lf").onsubmit = async e => {
      e.preventDefault(); const act = e.submitter?.value || "save", yt = $("#lv-yt").value.trim(), ttl = $("#lv-ttl").value.trim(), chan = $("#lv-chan").value.trim(), fb = $("#lv-fb").value.trim(), page = $("#lv-page").value.trim(), tt = $("#lv-tt").value.trim().replace(/^@/, "");
      if (page && !(link(page) && on(link(page), "facebook.com"))) return say("The Facebook page link should start with https://www.facebook.com/");
      if (tt && !/^[\w.]{2,24}$/.test(tt)) return say("Type the TikTok username only, for example @leonevoice");
      if (chan && !(link(chan) && on(link(chan), "youtube.com"))) return say("The YouTube channel link should start with https://www.youtube.com/");
      if (yt && video(yt)?.on !== "YouTube") return say("The YouTube live link should be the link of the video, not the channel.");
      if (fb && !(video(fb)?.on === "Facebook" && video(fb).embed)) return say("Open the live on Facebook in a browser and copy its full https://www.facebook.com/ link.");
      if (ttl && video(ttl)?.on !== "TikTok") return say("The TikTok live link should start with https://vt.tiktok.com/ or https://www.tiktok.com/");
      if (act === "on" && !yt && !fb && !ttl && !tt) return say("Add a YouTube, Facebook or TikTok live link, or your TikTok username first.");
      const row = { show_title: $("#lv-title").value.trim(), youtube_live: yt, facebook_live: fb, tiktok_live: ttl, youtube_channel: chan, next_show: $("#lv-next").value.trim(), facebook_page: page, tiktok_handle: tt };
      if (act === "on") Object.assign(row, { is_live: true, live_since: now ? s.live_since : new Date().toISOString() });
      if (act === "off") Object.assign(row, { is_live: false, live_since: null, youtube_live: "", facebook_live: "", tiktok_live: "" });
      say("Saving…");
      try { await store.saveSettings(row); note = { on: 'The show is on the site. <a href="#tv">See the TV page</a>', off: "The live show has ended.", save: "Saved." }[act]; draw(); } catch (err) { say(fail(err)); }
    };
  }

  async function comments() {
    const [all, posts] = await Promise.all([store.allComments(), store.posts(true)]), l = [...all.filter(c => c.status === "pending"), ...all.filter(c => c.status !== "pending")];
    $("#desk").innerHTML = `<h2>Comments</h2><p>Readers see a comment only after you approve it.</p>${l.length ? `<ul class="rows col">${l.map((c, i) => `<li><b>${esc(c.name)}</b><small>${c.status === "pending" ? "Waiting for you" : "On the site"}, ${esc(day(c.created_at))}, on: ${esc(posts.find(p => p.id === c.post_id)?.title || "a deleted post")}</small><p class="pre">${esc(c.message)}</p><p>${c.status === "pending" ? `<button data-ok="${i}">Approve</button>` : ""}<button data-del="${i}">Delete</button></p></li>`).join("")}</ul>` : "<p>No comments yet.</p>"}`;
    root.querySelectorAll("[data-ok]").forEach(b => b.onclick = async () => { b.disabled = true; try { await store.approve(l[b.dataset.ok].id); draw(); } catch (e) { b.disabled = false; b.textContent = fail(e); } });
    root.querySelectorAll("[data-del]").forEach(b => twice(b, () => store.removeComment(l[b.dataset.del].id)));
  }

  async function tips() {
    const l = await store.tips();
    $("#desk").innerHTML = `<h2>Stories people sent in</h2><p>Check a story with a second source before you publish it. Delete it when you no longer need it, to protect the sender.</p>${l.length ? `<ul class="rows col">${l.map((t, i) => `<li><p class="pre">${esc(t.message)}</p><small>${esc(day(t.created_at))}${t.place ? ", " + esc(t.place) : ""}</small><small>${t.name || t.contact ? esc([t.name, t.contact].filter(Boolean).join(", ")) : "No name given"}</small><p><button data-del="${i}">Delete</button></p></li>`).join("")}</ul>` : "<p>Nothing has been sent in yet.</p>"}`;
    root.querySelectorAll("[data-del]").forEach(b => twice(b, () => store.removeTip(l[b.dataset.del].id)));
  }
  await draw();
};
