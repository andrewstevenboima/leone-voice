// Data layer. Two versions with the same methods:
// preview (saved in this browser) and Supabase (shared with everyone).
(() => {
  const { supabaseUrl = "", publishableKey = "" } = window.LV_CONFIG || {};
  const base = supabaseUrl.replace(/\/+$/, "");
  const EMPTY = { is_live: false, live_since: null, show_title: "", youtube_live: "", facebook_live: "", tiktok_live: "", youtube_channel: "", facebook_page: "", tiktok_handle: "", next_show: "" };

  const mem = {};
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return mem[k] ?? d; } };
  const set = (k, v) => {
    mem[k] = v;
    try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
  };
  const newest = (a, b) => String(b.published_at || "9").localeCompare(String(a.published_at || "9"));
  const starters = () => window.LV_STARTERS.map(s => ({ author: "Leone Voice", photo: "", photo_caption: "", audio: "", video: "", status: "published", published_at: null, ...s, id: s.slug, starter: !s.published_at }));
  // A browser that already saved posts still gets each new published post, once.
  const gotAll = () => set("lv-got", starters().filter(s => !s.starter).map(s => s.id));
  const saved = () => {
    const l = get("lv-posts", null); if (!l) return starters();
    const got = get("lv-got", get("lv-v2", 0) ? ["citizens-parliament-ncra"] : []), fresh = starters().filter(s => !s.starter && !got.includes(s.id));
    if (fresh.length) { l.push(...fresh.filter(s => !l.some(p => p.id === s.id))); set("lv-posts", l); gotAll(); }
    return l;
  };

  // Preview keeps uploaded audio and video in this browser's file database.
  const files = mode => new Promise((ok, no) => {
    const r = indexedDB.open("lv-files", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("f");
    r.onerror = () => no(new Error("This browser can't keep files for the preview.")); r.onsuccess = () => ok(r.result.transaction("f", mode).objectStore("f"));
  });
  const done = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(new Error("The file could not be kept in this browser.")); });

  // ---------- preview ----------
  const preview = {
    preview: true,
    signedIn: () => true,
    async posts(all) { return saved().filter(p => all || p.status === "published").sort((a, b) => !!a.starter - !!b.starter || newest(a, b)); },
    async save(p) {
      const list = saved(); gotAll();
      const i = list.findIndex(x => x.id === p.id);
      const row = { ...(list[i] || { id: "p" + Date.now() }), ...p };
      if (!row.id) row.id = "p" + Date.now();
      i < 0 ? list.push(row) : (list[i] = row);
      if (!set("lv-posts", list)) throw new Error("This browser's storage is full. Try a story without a photo.");
      return row;
    },
    async remove(id) { const l = saved(); gotAll(); set("lv-posts", l.filter(p => p.id !== id)); },
    async settings() { return { ...EMPTY, tiktok_handle: "leonevoice", ...get("lv-settings", {}) }; },
    async saveSettings(s) { set("lv-settings", { ...await this.settings(), ...s }); },
    async sendTip(t) { set("lv-tips", [{ ...t, id: "t" + Date.now(), created_at: new Date().toISOString() }, ...get("lv-tips", [])]); },
    async tips() { return get("lv-tips", []); },
    async removeTip(id) { set("lv-tips", get("lv-tips", []).filter(t => t.id !== id)); },
    async likes(id) { const mine = !!get("lv-likes", {})[id]; return { count: +mine, mine }; },
    async like(id, on) { set("lv-likes", { ...get("lv-likes", {}), [id]: on }); return this.likes(id); },
    async comments(id) { return get("lv-comments", []).filter(c => c.post_id === id && c.status === "approved"); },
    async comment(c) { if (!set("lv-comments", [...get("lv-comments", []), { ...c, id: "c" + Date.now(), status: "pending", created_at: new Date().toISOString() }])) throw new Error("This browser's storage is full."); },
    async allComments() { return get("lv-comments", []).reverse(); },
    async approve(id) { set("lv-comments", get("lv-comments", []).map(c => c.id === id ? { ...c, status: "approved" } : c)); },
    async removeComment(id) { set("lv-comments", get("lv-comments", []).filter(c => c.id !== id)); },
    async uploadMedia(file) { const id = "idb:" + Date.now() + "-" + file.size; await done((await files("readwrite")).put(file, id)); return id; },
    async src(u) { if (!/^idb:/.test(u)) return u; try { const f = await done((await files("readonly")).get(u)); return f ? URL.createObjectURL(f) : ""; } catch { return ""; } },
    upload: blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); }),
  };

  // ---------- Supabase ----------
  let session = get("lv-session", null);
  const keep = s => { session = s && { access: s.access_token, refresh: s.refresh_token, until: Date.now() + (s.expires_in - 60) * 1000 }; set("lv-session", session); };

  async function call(path, { method = "GET", body, headers = {}, auth = true } = {}) {
    if (auth && session && Date.now() > session.until) await refresh();
    const raw = body instanceof Blob;
    const r = await fetch(base + path, {
      method,
      headers: { apikey: publishableKey, ...(auth && session ? { Authorization: "Bearer " + session.access } : {}),
        ...(body ? { "Content-Type": raw ? body.type : "application/json" } : {}), ...headers },
      body: raw || !body ? body : JSON.stringify(body),
    });
    const text = await r.text();
    let data = null; try { data = text && JSON.parse(text); } catch {}
    if (!r.ok) {
      const e = new Error(data?.msg || data?.message || data?.error_description || "The server answered with an error (" + r.status + ").");
      e.status = r.status; throw e;
    }
    return data;
  }
  let refreshing;
  const refresh = () => refreshing ||= call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: session.refresh }, auth: false })
    .then(keep, e => { if (e.status) keep(null); throw e.status ? new Error("You were signed out. Sign in again.") : e; }).finally(() => { refreshing = null; });

  const one = { Prefer: "return=representation" };
  // PostgREST reports a write blocked by the rules as "no rows changed", not as an error.
  const changed = rows => { if (!rows?.length) throw new Error("Not saved. This account is not on the editors list."); return rows[0]; };
  // A random number kept in this browser, so one visitor counts as one like. It says nothing about who they are.
  const visitor = () => { let v = get("lv-visitor", ""); if (!v) set("lv-visitor", v = crypto.randomUUID()); return v; };
  const rpc = (f, body) => call("/rest/v1/rpc/" + f, { method: "POST", body, auth: false });
  const remote = {
    preview: false,
    signedIn: () => !!session,
    async login(email, password) { keep(await call("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password }, auth: false })); },
    async logout() { try { await call("/auth/v1/logout", { method: "POST" }); } catch {} keep(null); },
    isEditor: () => call("/rest/v1/rpc/is_editor", { method: "POST", body: {} }),
    // Readers' requests go out without the session, so an expired sign-in never blocks the news.
    posts: all => call("/rest/v1/posts?select=*&order=published_at.desc.nullsfirst&limit=200" + (all ? "" : "&status=eq.published"), { auth: !!all }),
    async save({ id, ...p }) {
      return changed(id ? await call("/rest/v1/posts?id=eq." + encodeURIComponent(id), { method: "PATCH", body: p, headers: one })
                        : await call("/rest/v1/posts", { method: "POST", body: p, headers: one }));
    },
    async remove(id) { changed(await call("/rest/v1/posts?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: one })); },
    async settings() { return { ...EMPTY, ...(await call("/rest/v1/settings?id=eq.1", { auth: false }))[0] }; },
    async saveSettings(s) { changed(await call("/rest/v1/settings?id=eq.1", { method: "PATCH", body: s, headers: one })); },
    sendTip: t => call("/rest/v1/tips", { method: "POST", body: t, headers: { Prefer: "return=minimal" }, auth: false }),
    tips: () => call("/rest/v1/tips?select=*&order=created_at.desc&limit=200"),
    async removeTip(id) { changed(await call("/rest/v1/tips?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: one })); },
    likes: id => rpc("post_likes", { post: id, visitor: visitor() }),
    like: (id, on) => rpc("set_like", { post: id, visitor: visitor(), liked: on }),
    comments: id => call("/rest/v1/comments?select=id,name,message,created_at&status=eq.approved&order=created_at&limit=300&post_id=eq." + encodeURIComponent(id), { auth: false }),
    comment: c => call("/rest/v1/comments", { method: "POST", body: c, headers: { Prefer: "return=minimal" }, auth: false }),
    allComments: () => call("/rest/v1/comments?select=*&order=created_at.desc&limit=300"),
    async approve(id) { changed(await call("/rest/v1/comments?id=eq." + encodeURIComponent(id), { method: "PATCH", body: { status: "approved" }, headers: one })); },
    async removeComment(id) { changed(await call("/rest/v1/comments?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: one })); },
    src: async u => u,
    uploadMedia(file, ext) { return this.upload(file, ext); },
    async upload(blob, ext = "jpg") {
      const name = crypto.randomUUID() + "." + ext;
      await call("/storage/v1/object/media/" + name, { method: "POST", body: blob });
      return base + "/storage/v1/object/public/media/" + name;
    },
  };

  window.LV = { store: base && publishableKey ? remote : preview, get, set };
})();
