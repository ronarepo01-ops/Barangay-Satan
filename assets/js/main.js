/* Shared layout + rendering */
const PAGES = [
  ["index.html","Home"],["about.html","About"],["announcements.html","Announcements"],
  ["programs.html","Programs"],["gallery.html","Gallery"],["hotlines.html","Hotlines"],["contact.html","Contact"]
];
const here = (location.pathname.split("/").pop() || "index.html");
const allPosts = () => [...POSTS].sort((a,b)=> String(b.date).localeCompare(String(a.date)));
const fmt = d => new Date(d+"T00:00:00").toLocaleDateString("en-PH",{month:"long",day:"numeric",year:"numeric"});
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const tel = n => "tel:" + String(n||"").replace(/[^\d+]/g,"");
const typeLabel = t => ({announcement:"Announcement",activity:"Activity",advisory:"Advisory"}[t]||t);
const initials = n => { const w=String(n||"").replace(/^(Hon\.|Ms\.|Mr\.|Mrs\.)\s*/,"").split(/\s+/).filter(Boolean); return ((w[0]||"")[0]||"")+((w[w.length-1]||"")[0]||""); };

/* page photos come from the Gallery (managed in the admin panel) */
const BG_WORDS={assembly1:"Assembly",assembly2:"Assembly",kape1:"Kapehan",edu1:"Educational",parade1:"parade",drrm1:"DRRM",flag1:"Flag"};
function pickImg(key){
  const w=(BG_WORDS[key]||"").toLowerCase();
  const hits=GALLERY.filter(g=>w && String(g.cap).toLowerCase().includes(w));
  const n=key.endsWith("2")?1:0;
  return (hits[n]||hits[0]||GALLERY[0]||{}).src || IMG[key];
}
/* mobile menu (slide-in drawer) */
function drawerHTML(){
  return `<div class="drawer-bg" id="drawerBg" onclick="closeMenu()"></div>
  <aside class="mdrawer" id="mdrawer" aria-hidden="true" aria-label="Menu">
    <div class="md-top"><a class="brand" href="index.html"><img src="assets/img/seal.png" alt=""><span><b>Barangay Satan</b><small>Shariff Aguak</small></span></a>
      <button class="md-x" onclick="closeMenu()" aria-label="Close menu">×</button></div>
    <div class="md-label">Menu</div>
    <nav class="md-nav">${PAGES.map(([h,t])=>`<a href="${h}" class="${h===here?'on':''}">${t}<span>›</span></a>`).join("")}</nav>
    <div class="md-foot">
      <a class="md-call" href="${tel(CONTACT.tel)}">📞 Tawagan ang Barangay<small>${esc(CONTACT.tel)}</small></a>
      <a class="md-hot" href="hotlines.html">Emergency Hotlines</a>
      <p>Serbisyong tapat para sa bawat isa</p>
    </div>
  </aside>`;
}
function openMenu(){ document.body.classList.add("menu-open"); document.getElementById("mdrawer").setAttribute("aria-hidden","false"); }
function closeMenu(){ document.body.classList.remove("menu-open"); const d=document.getElementById("mdrawer"); if(d) d.setAttribute("aria-hidden","true"); }
document.addEventListener("keydown", e => { if(e.key==="Escape") closeMenu(); });

function layout(){
  const top = document.getElementById("top");
  if(top) top.innerHTML = `
  <div class="topbar"><div class="wrap">
    <span><a href="${tel(CONTACT.tel)}">☎ ${esc(CONTACT.tel)}</a><a href="${tel(CONTACT.mobile)}">${esc(CONTACT.mobile)}</a></span>
    <span><a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a><a href="${esc(FB)}" target="_blank" rel="noopener">Facebook Page ↗</a></span>
  </div></div>
  <header class="site"><div class="wrap">
    <a class="brand" href="index.html"><img src="assets/img/seal.png" alt="Barangay Satan Official Seal">
      <span><b>Barangay Satan</b><small>Shariff Aguak · Maguindanao del Sur</small></span></a>
    <button class="menu-btn" onclick="openMenu()" aria-label="Open menu"><span class="bars"><i></i><i></i><i></i></span>Menu</button>
    <nav class="main">${PAGES.map(([h,t])=>`<a href="${h}" class="${h===here?'active':''}">${t}</a>`).join("")}</nav>
  </div></header>${drawerHTML()}`;
  const foot = document.getElementById("foot");
  const hot = HOTLINES.filter(h=>h.mobile).slice(0,4);
  if(foot) foot.innerHTML = `
  <footer class="site"><div class="wrap">
    <div class="cols">
      <div><a class="brand" href="index.html"><img src="assets/img/seal.png" alt=""><span><b>Barangay Satan</b><small>Office of the Punong Barangay</small></span></a>
        <p style="margin-top:16px">Participatory · Progressive · People-centered.<br>Serbisyong tapat para sa bawat isa.</p></div>
      <div><h4>Explore</h4>${PAGES.map(([h,t])=>`<a href="${h}">${t}</a>`).join("")}</div>
      <div><h4>Emergency</h4>${hot.map(h=>`<a href="${tel(h.mobile)}">${esc(h.name)} · ${esc(h.mobile)}</a>`).join("")}<a href="hotlines.html">All hotlines →</a></div>
      <div><h4>Visit Us</h4><p>${esc(CONTACT.address)}</p><p style="margin-top:10px">Tel. ${esc(CONTACT.tel)}<br>${esc(CONTACT.email)}</p></div>
    </div>
    <div class="copy"><span>© ${new Date().getFullYear()} Barangay Satan, Shariff Aguak, Maguindanao del Sur. All rights reserved.</span><span><a href="admin.html" style="display:inline">Admin</a></span></div>
  </div></footer>
  <div class="modal" id="modal" onclick="if(event.target===this)closeModal()"><div class="box" id="modalBox"></div></div>`;
  document.querySelectorAll("[data-bg]").forEach(el=>{ const u=pickImg(el.dataset.bg); if(u) el.style.backgroundImage=`url('${u}')`; });
}

function postCard(p){
  const ph = p.img ? `<div class="ph" style="background-image:url('${p.img}')"></div>` : `<div class="ph noimg"><img src="assets/img/seal.png" alt=""></div>`;
  const info = (p.when||p.where) ? `<div class="info-row">${p.when?`<span>🗓 ${esc(p.when)}</span>`:""}${p.where?`<span>📍 ${esc(p.where)}</span>`:""}</div>` : "";
  return `<article class="card" style="cursor:pointer" onclick="openPost('${p.id}')">${ph}<div class="bd">
    <div class="meta"><span class="tag ${p.type}">${typeLabel(p.type)}</span><span>${fmt(p.date)}</span></div>
    <h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>${info}<span class="more">Read more →</span></div></article>`;
}
function openPost(id){
  const p = allPosts().find(x=>String(x.id)===String(id)); if(!p) return;
  document.getElementById("modalBox").innerHTML = `${p.img?`<img src="${p.img}" alt="">`:""}<div class="in">
    <button class="close" onclick="closeModal()">×</button>
    <div class="meta"><span class="tag ${p.type}">${typeLabel(p.type)}</span><span>${fmt(p.date)}</span></div>
    <h3>${esc(p.title)}</h3><div class="txt">${esc(p.body)}</div>
    ${p.when||p.where?`<div class="info-row" style="margin-top:16px">${p.when?`<span>🗓 ${esc(p.when)}</span>`:""}${p.where?`<span>📍 ${esc(p.where)}</span>`:""}</div>`:""}
    <p style="margin-top:18px"><a class="link" href="${esc(FB)}" target="_blank" rel="noopener">View on Facebook ↗</a></p></div>`;
  document.getElementById("modal").classList.add("on");
}
function closeModal(){ const m=document.getElementById("modal"); if(m) m.classList.remove("on"); }
document.addEventListener("keydown", e => { if(e.key==="Escape"){ closeModal(); closeLB(); }});
function renderPosts(el, list){ el.innerHTML = list.length ? list.map(postCard).join("") : `<p class="note">No posts found.</p>`; }

/* gallery lightbox */
let LB = [], LBi = 0;
function openLB(i){ LBi=i; const g=LB[i]; const lb=document.getElementById("lb"); lb.querySelector("img").src=g.src; lb.querySelector("p").textContent=[g.cap,g.date].filter(Boolean).join(" · "); lb.classList.add("on"); }
function closeLB(){ const lb=document.getElementById("lb"); if(lb) lb.classList.remove("on"); }
function stepLB(d){ openLB((LBi+d+LB.length)%LB.length); }

onData(layout);
