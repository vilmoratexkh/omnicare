/* =====================================================
   Omni Care — main.js
   Language switch (instant, no reload) + RTL/LTR +
   nav scroll state + mobile menu + reveal animations +
   animated counters + contact form + product rendering
   ===================================================== */
(function(){
  "use strict";

  const STORAGE_KEY = "omnicare_lang";
  let currentLang = localStorage.getItem(STORAGE_KEY) || "en";

  /* ---------- Helpers ---------- */
  function t(){ return OMNICARE_I18N[currentLang]; }

  function applyStaticText(){
    document.documentElement.setAttribute("lang", currentLang);
    document.documentElement.setAttribute("dir", t().dir);
    document.body.classList.toggle("lang-ar", currentLang === "ar");
    document.title = t().meta_title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if(metaDesc) metaDesc.setAttribute("content", t().meta_desc);

    document.querySelectorAll("[data-i18n]").forEach(el=>{
      const key = el.getAttribute("data-i18n");
      const val = resolveKey(key);
      if(val !== undefined) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el=>{
      const key = el.getAttribute("data-i18n-html");
      const val = resolveKey(key);
      if(val !== undefined) el.innerHTML = val;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el=>{
      const key = el.getAttribute("data-i18n-ph");
      const val = resolveKey(key);
      if(val !== undefined) el.setAttribute("placeholder", val);
    });

    const langBtnLabel = document.querySelectorAll(".lang-switch-label");
    langBtnLabel.forEach(el=> el.textContent = t().lang_switch);
  }

  function resolveKey(key){
    return key.split(".").reduce((obj,k)=> (obj && obj[k] !== undefined) ? obj[k] : undefined, t());
  }

  function switchLang(lang){
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyStaticText();
    renderDynamicSections();
    // Re-run reveal so newly rendered nodes animate in
    initReveal();
  }

  /* ---------- Nav scroll state ---------- */
  function initNavScroll(){
    const nav = document.querySelector(".navbar");
    if(!nav) return;
    const onScroll = ()=> nav.classList.toggle("scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, {passive:true});
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu(){
    const toggle = document.querySelector(".mobile-toggle");
    const menu = document.querySelector(".mobile-menu");
    if(!toggle || !menu) return;
    toggle.addEventListener("click", ()=>{
      menu.classList.toggle("open");
      toggle.classList.toggle("active");
    });
    menu.querySelectorAll("a").forEach(a=>{
      a.addEventListener("click", ()=> menu.classList.remove("open"));
    });
  }

  /* ---------- Reveal-on-scroll ---------- */
  let revealObserver;
  function initReveal(){
    document.querySelectorAll(".reveal:not(.in)").forEach(el=>{
      if(!revealObserver){
        revealObserver = new IntersectionObserver((entries)=>{
          entries.forEach(entry=>{
            if(entry.isIntersecting){
              entry.target.classList.add("in");
              revealObserver.unobserve(entry.target);
            }
          });
        }, {threshold:0.12, rootMargin:"0px 0px -60px 0px"});
      }
      revealObserver.observe(el);
    });
  }

  /* ---------- Animated counters ---------- */
  function animateCounter(el, target, suffix){
    const duration = 1600;
    const start = performance.now();
    function tick(now){
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(target * eased);
      el.textContent = val + (suffix || "");
      if(progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initCounters(){
    const statEls = document.querySelectorAll(".js-stat-num");
    if(!statEls.length) return;
    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-target"), 10) || 0;
          const suffix = el.getAttribute("data-suffix") || "";
          animateCounter(el, target, suffix);
          observer.unobserve(el);
        }
      });
    }, {threshold:0.4});
    statEls.forEach(el=> observer.observe(el));
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothScroll(){
    document.addEventListener("click", (e)=>{
      const a = e.target.closest('a[href^="#"]');
      if(!a) return;
      const id = a.getAttribute("href");
      if(id.length < 2) return;
      const target = document.querySelector(id);
      if(target){
        e.preventDefault();
        const navH = document.querySelector(".navbar")?.offsetHeight || 0;
        const y = target.getBoundingClientRect().top + window.scrollY - navH - 10;
        window.scrollTo({top:y, behavior:"smooth"});
      }
    });
  }

  /* ---------- Contact form (mailto fallback, no backend) ---------- */
  function initContactForm(){
    const form = document.querySelector(".js-contact-form");
    if(!form) return;
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      const data = new FormData(form);
      const lines = [];
      for(const [key,val] of data.entries()) lines.push(`${key}: ${val}`);
      const subject = encodeURIComponent("New Inquiry — Omni Care Website");
      const body = encodeURIComponent(lines.join("\n"));
      window.location.href = `mailto:${OMNICARE_CONTACT.email}?subject=${subject}&body=${body}`;
    });
  }

  /* ---------- Render dynamic (data-driven) sections ---------- */
  function renderDynamicSections(){
    renderHeroTrust();
    renderHeroBadges();
    renderValues();
    renderActivities();
    renderWhyCards();
    renderIndustries();
    renderStats();
    renderCerts();
    renderContactPhones();
    renderFooterProducts();
    renderProductsPage();
    renderCatNav();
  }

  function el(tag, cls, html){
    const e = document.createElement(tag);
    if(cls) e.className = cls;
    if(html !== undefined) e.innerHTML = html;
    return e;
  }

  function renderHeroTrust(){
    const wrap = document.querySelector(".js-hero-trust");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().hero_trust.forEach(item=>{
      const d = el("div","hero-trust-item",
        `<span class="num">${item.num}</span><span class="label">${item.label}</span>`);
      wrap.appendChild(d);
    });
  }

  function renderHeroBadges(){
    const wrap = document.querySelector(".js-hero-badges");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().hero_badges.forEach(b=>{
      wrap.appendChild(el("span","hero-badge",`<i class="fa-solid fa-circle-check"></i> ${b}`));
    });
  }

  function renderValues(){
    const wrap = document.querySelector(".js-values");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().values.forEach(v=>{
      wrap.appendChild(el("div","value-chip",
        `<div class="vc-ic"><i class="${v.icon}"></i></div><div><b>${v.title}</b><span>${v.desc}</span></div>`));
    });
  }

  function renderActivities(){
    const wrap = document.querySelector(".js-activities");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().activities.forEach((a,i)=>{
      const card = el("div","activity-card reveal",
        `<div class="activity-ic"><i class="${a.icon}"></i></div><h3>${a.title}</h3><p>${a.desc}</p>`);
      card.style.transitionDelay = (i*80)+"ms";
      wrap.appendChild(card);
    });
  }

  function renderWhyCards(){
    const wrap = document.querySelector(".js-why-cards");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().why_cards.forEach((c,i)=>{
      const card = el("div","why-card reveal",
        `<div class="wc-ic"><i class="${c.icon}"></i></div><h4>${c.title}</h4><p>${c.desc}</p>`);
      card.style.transitionDelay = (i*80)+"ms";
      wrap.appendChild(card);
    });
  }

  function renderIndustries(){
    const wrap = document.querySelector(".js-industries");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().industries.forEach((ind,i)=>{
      const card = el("div","industry-card reveal",
        `<div class="ind-ic"><i class="${ind.icon}"></i></div><h4>${ind.title}</h4>`);
      card.style.transitionDelay = (i*60)+"ms";
      wrap.appendChild(card);
    });
  }

  function renderStats(){
    const wrap = document.querySelector(".js-stats");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().stats.forEach(s=>{
      const box = el("div","",
        `<div class="stat-num"><span class="js-stat-num" data-target="${s.num}" data-suffix="${s.suffix}">0</span></div><div class="stat-label">${s.label}</div>`);
      wrap.appendChild(box);
    });
    initCounters();
  }

  function renderCerts(){
    const wrap = document.querySelector(".js-certs");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().certs.forEach(c=>{
      wrap.appendChild(el("div","cert-badge",
        `<div class="cb-ic">${c.code}</div><div><b>${c.name}</b><span>${c.desc}</span></div>`));
    });
  }

  function renderContactPhones(){
    const wrap = document.querySelector(".js-contact-phones");
    if(!wrap) return;
    wrap.innerHTML = "";
    OMNICARE_CONTACT.phones.forEach(p=>{
      const countryName = currentLang === "ar" ? p.country_ar : p.country_en;
      wrap.appendChild(el("div","",
        `<b style="display:block;font-size:12px;color:rgba(255,255,255,.55);text-transform:uppercase;letter-spacing:1px;margin:${wrap.children.length?'14px':'0'} 0 4px;">${countryName}</b>
         <div style="font-size:14.5px;color:#fff;line-height:1.8;direction:ltr;text-align:${currentLang==='ar'?'right':'left'}">${p.numbers.join(" &nbsp;·&nbsp; ")}</div>`));
    });
    const emailEl = document.querySelector(".js-contact-email");
    if(emailEl) emailEl.textContent = OMNICARE_CONTACT.email;
    const waLink = document.querySelector(".js-whatsapp-link");
    if(waLink) waLink.href = `https://wa.me/${OMNICARE_CONTACT.whatsapp}`;
  }

  function renderFooterProducts(){
    const wrap = document.querySelector(".js-footer-products");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().footer_products.forEach(p=>{
      wrap.appendChild(el("li","",`<a href="products.html">${p}</a>`));
    });
  }

  /* ---------- Products page: category nav + grids ---------- */
  function renderCatNav(){
    const wrap = document.querySelector(".js-cat-nav");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().categories.forEach((cat,i)=>{
      const a = el("a","cat-pill"+(i===0?" active":""), cat.title);
      a.href = "#cat-"+cat.id;
      wrap.appendChild(a);
    });
  }

  function renderProductsPage(){
    const wrap = document.querySelector(".js-products-sections");
    if(!wrap) return;
    wrap.innerHTML = "";
    t().categories.forEach(cat=>{
      const section = el("section","products-section");
      section.id = "cat-"+cat.id;
      const inner = el("div","container");
      inner.appendChild(el("div","cat-header reveal",
        `<div class="cat-ic"><i class="${cat.icon}"></i></div><div><h2>${cat.title}</h2><span>${cat.desc}</span></div>`));
      const grid = el("div","products-grid");
      cat.products.forEach((p,i)=>{
        const card = el("div","product-card reveal",`
          <div class="product-media">
            <img src="${p.img}" alt="${p.name}" loading="lazy">
            <span class="product-tag">${cat.title}</span>
          </div>
          <div class="product-body">
            <h3>${p.name}</h3>
            <p>${p.desc}</p>
            <a href="#quote" class="product-more">${t().btn_learn_more} <i class="fa-solid fa-arrow-right"></i></a>
          </div>`);
        card.style.transitionDelay = (i%3*90)+"ms";
        grid.appendChild(card);
      });
      inner.appendChild(grid);
      section.appendChild(inner);
      wrap.appendChild(section);
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", ()=>{
    applyStaticText();
    renderDynamicSections();
    initNavScroll();
    initMobileMenu();
    initSmoothScroll();
    initContactForm();
    initReveal();

    document.querySelectorAll(".js-lang-toggle").forEach(btn=>{
      btn.addEventListener("click", ()=> switchLang(currentLang === "en" ? "ar" : "en"));
    });
  });
})();
