/* Loads live content from Supabase. Falls back to the built-in content (data.js) if offline. */
var sb = null;
var DATA_READY = (async function () {
  if (!window.supabase || !SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.startsWith("PASTE")) return false;
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  try {
    const q = (t, o, asc = true) => sb.from(t).select("*").order(o, { ascending: asc });
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 6000));
    const [s, p, g, pr, of, h, si] = await Promise.race([timeout, Promise.all([
      sb.from("settings").select("*"), q("posts", "post_date", false), q("gallery", "sort"),
      q("programs", "sort"), q("officials", "sort"), q("hotlines", "sort"), q("sitios", "sort")
    ])]);
    if ([s, p, g, pr, of, h, si].some(r => r.error)) throw new Error("load failed");
    if (!p.data.length && !s.data.length) return false; // not yet imported — keep built-in content
    s.data.forEach(r => { SETTINGS[r.key] = r.value; });
    POSTS = p.data.map(r => ({ id: r.id, title: r.title, type: r.type, date: r.post_date, when: r.when_text, where: r.where_text, body: r.body, img: r.image_url }));
    GALLERY = g.data.map(r => ({ id: r.id, src: r.image_url, cap: r.caption || "", tag: r.tag || "Community", date: r.date_label || "" }));
    PROGRAMS = pr.data.map(r => ({ id: r.id, category: r.category, title: r.title, desc: r.description, img: r.image_url, featured: r.featured }));
    OFFICIALS = of.data.map(r => ({ id: r.id, name: r.name, position: r.position, photo: r.photo_url }));
    HOTLINES = h.data.map(r => ({ id: r.id, name: r.name, mobile: r.mobile, tel: r.tel, email: r.email, group: r.grp }));
    SITIOS = si.data.map(r => ({ id: r.id, name: r.name, note: r.note }));
    return true;
  } catch (e) { console.warn("Using built-in content:", e); return false; }
})().then(live => {
  // keep CONTACT / FB in sync with settings
  Object.assign(CONTACT, { tel: SETTINGS.tel, mobile: SETTINGS.mobile, mobile2: SETTINGS.mobile2, email: SETTINGS.email, address: SETTINGS.address, hours: SETTINGS.hours });
  FB = SETTINGS.facebook || FB;
  return live;
});
function onData(fn) { DATA_READY.then(() => fn()); }
