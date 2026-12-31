/* KASB storefront - vanilla JS, no build step, no dependencies.
   All copy, products, categories and policies come from window.KASB_DATA
   (generated from /data/*.json by scripts/build-data.mjs). */
(function () {
  "use strict";

  var D = window.KASB_DATA;
  var site = D.site, categories = D.categories, products = D.products,
      shipping = D.shipping, pages = D.pages, ui = D.ui;

  var LS = { cart: "kasb.cart", lang: "kasb.lang", orders: "kasb.orders" };
  var lang = localStorage.getItem(LS.lang);
  if (!site.locales.some(function (l) { return l.code === lang; })) lang = site.defaultLocale;

  var view = { sort: "recommended", brand: "all", gov: "cairo" };

  /* ---------- helpers ---------- */
  function t(key, vars) {
    var e = ui[key];
    var s = e ? (e[lang] || e.ar || key) : key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function L(o) { return o ? (o[lang] || o.ar || "") : ""; }
  var nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  function money(n) { return nf.format(n); }
  function cur() { return site.currency.symbol[lang]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function dir() { return lang === "ar" ? "rtl" : "ltr"; }
  function catById(id) { return categories.filter(function (c) { return c.id === id; })[0]; }
  function bySlug(slug) { return products.filter(function (p) { return p.slug === slug; })[0]; }
  function imgFor(p, small) { return small ? p.image.replace(/\.jpg$/, "@760.jpg") : p.image; }

  var ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 6h2l2.2 9.4a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.6L21 9H7"/><circle cx="10" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>'
  };

  /* ---------- cart ---------- */
  function getCart() { try { return JSON.parse(localStorage.getItem(LS.cart) || "{}") || {}; } catch (e) { return {}; } }
  function setCart(c) { localStorage.setItem(LS.cart, JSON.stringify(c)); paintCount(); }
  function cartCount() { return Object.keys(getCart()).reduce(function (a, k) { return a + getCart()[k]; }, 0); }
  function cartLines() {
    var c = getCart();
    return Object.keys(c).map(function (slug) {
      var p = bySlug(slug);
      return p ? { p: p, qty: c[slug] } : null;
    }).filter(Boolean);
  }
  function subtotal(lines) { return lines.reduce(function (a, l) { return a + l.p.price * l.qty; }, 0); }
  function shipFee(sub, govId) {
    if (sub >= shipping.policy.freeOver) return 0;
    var g = shipping.governorates.filter(function (x) { return x.id === govId; })[0];
    return g ? g.fee : shipping.policy.flat;
  }
  function paintCount() {
    var n = cartCount();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = n; el.classList.toggle("is-zero", n === 0);
    });
  }
  function addToCart(slug, qty) {
    var c = getCart();
    var p = bySlug(slug);
    if (!p || p.stock < 1) return;
    c[slug] = Math.min((c[slug] || 0) + (qty || 1), p.stock);
    setCart(c);
    toast(t("product.added") + " · " + L(p.name));
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-on"); }, 2600);
  }

  /* ---------- shared chrome ---------- */
  function header() {
    var nav = categories.slice(0, 5).map(function (c) {
      return '<a href="#/c/' + c.slug + '">' + esc(L(c.name)) + "</a>";
    }).join("");
    return '' +
      '<div class="topbar"><div class="wrap topbar-in">' +
        '<div class="ticker">' + site.announcements.map(function (a) { return "<span>" + esc(L(a)) + "</span>"; }).join('<i class="sep"></i>') + "</div>" +
        '<a class="topbar-phone" href="tel:' + esc(site.contact.phone.replace(/\s/g, "")) + '">' + esc(site.contact.phone) + "</a>" +
      "</div></div>" +
      '<header class="site-header"><div class="wrap header-in">' +
        '<button class="icon-btn only-mobile" data-action="menu" aria-label="' + esc(t("nav.menu")) + '">' + ICON.menu + "</button>" +
        '<a class="brand" href="#/" aria-label="' + esc(L(site.brand.name)) + '"><img src="assets/brand/lockup-light.svg" alt="' + esc(L(site.brand.name) + " " + site.brand.name.en) + '"></a>' +
        '<nav class="mainnav" aria-label="' + esc(t("nav.categories")) + '">' + nav +
          '<a href="#/c/all" class="nav-all">' + esc(t("nav.all")) + "</a></nav>" +
        '<div class="header-actions">' +
          '<form class="search" role="search" data-action="search-form">' +
            '<input type="search" name="q" placeholder="' + esc(t("search.placeholder")) + '" aria-label="' + esc(t("search.label")) + '">' +
            "<button type=\"submit\" aria-label=\"" + esc(t("search.label")) + '">' + ICON.search + "</button></form>" +
          '<button class="lang-btn" data-action="lang" aria-label="' + esc(t("header.lang")) + '">' + esc(lang === "ar" ? "EN" : "ع") + "</button>" +
          '<a class="cart-btn" href="#/cart" aria-label="' + esc(t("a11y.openCart")) + '">' + ICON.cart +
            '<span class="cart-count" data-cart-count>0</span></a>' +
        "</div>" +
      "</div></header>" +
      '<div class="drawer" id="drawer" hidden><div class="drawer-head"><span>' + esc(t("nav.categories")) + "</span>" +
        '<button class="icon-btn" data-action="menu-close" aria-label="' + esc(t("nav.close")) + '">' + ICON.close + "</button></div>" +
        '<form class="search drawer-search" role="search" data-action="search-form"><input type="search" name="q" placeholder="' + esc(t("search.placeholder")) + '" aria-label="' + esc(t("search.label")) + '"><button type="submit" aria-label="' + esc(t("search.label")) + '">' + ICON.search + '</button></form>' +
        '<nav class="drawer-nav">' + categories.map(function (c) {
          return '<a href="#/c/' + c.slug + '">' + esc(L(c.name)) + "<em>" + esc(L(c.blurb)) + "</em></a>";
        }).join("") + '<a href="#/c/all">' + esc(t("nav.all")) + "</a></nav></div>";
  }

  function footer() {
    var cols = site.footer.columns.map(function (col) {
      return '<div class="fcol"><h4>' + esc(L(col.title)) + "</h4>" + col.links.map(function (l) {
        return '<a href="' + esc(l.href) + '">' + esc(L(l)) + "</a>";
      }).join("") + "</div>";
    }).join("");
    return '<footer class="site-footer"><div class="wrap">' +
      '<div class="footer-grid">' +
        '<div class="fbrand"><img src="assets/brand/lockup-dark.svg" alt="' + esc(L(site.brand.name)) + '">' +
          "<p>" + esc(L(site.footer.about)) + "</p></div>" +
        cols +
        '<div class="fcol"><h4>' + esc(t("footer.contact")) + "</h4>" +
          '<a href="tel:' + esc(site.contact.phone.replace(/\s/g, "")) + '">' + esc(site.contact.phone) + "</a>" +
          '<a href="mailto:' + esc(site.contact.email) + '">' + esc(site.contact.email) + "</a>" +
          '<p class="muted">' + esc(t("footer.hours")) + ": " + esc(L(site.contact.hours)) + "</p></div>" +
      "</div>" +
      '<div class="footer-base"><span>© ' + new Date().getFullYear() + " " + esc(L(site.brand.legal)) + " — " + esc(t("footer.rights")) + "</span>" +
        '<span class="paytags">' + shipping.payments.filter(function (p) { return p.enabled; }).map(function (p) {
          return "<em>" + esc(L(p.name)) + "</em>";
        }).join("") + "</span></div>" +
      "</div></footer>";
  }

  function shell(main) {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir();
    document.getElementById("app").innerHTML = header() + main + footer();
    paintCount();
  }

  /* ---------- pieces ---------- */
  function card(p) {
    var out = p.stock < 1;
    return '<article class="card' + (out ? " is-out" : "") + '">' +
      '<a class="card-media" href="#/p/' + p.slug + '" tabindex="-1">' +
        '<img src="' + imgFor(p, true) + '" alt="' + esc(L(p.name)) + '" loading="lazy">' +
        (p.badge ? '<span class="badge">' + esc(L(p.badge)) + "</span>" : "") +
        (out ? '<span class="badge badge-out">' + esc(t("product.out")) + "</span>" : "") +
      "</a>" +
      '<div class="card-body">' +
        '<span class="card-brand">' + esc(p.brand) + "</span>" +
        '<h3><a href="#/p/' + p.slug + '">' + esc(L(p.name)) + "</a></h3>" +
        '<span class="card-tag">' + esc(L(p.tagline)) + "</span>" +
        '<div class="card-foot">' +
          '<div class="card-price">' + money(p.price) + ' <span class="cur">' + cur() + "</span>" +
            (p.compareAt ? "<s>" + money(p.compareAt) + "</s>" : "") + "</div>" +
          (out ? '<span class="stock-out">' + esc(t("product.out")) + "</span>"
               : '<button class="add-mini" data-action="add" data-slug="' + p.slug + '">' + esc(t("product.add")) + "</button>") +
        "</div>" +
      "</div></article>";
  }

  function grid(list) { return '<div class="grid">' + list.map(card).join("") + "</div>"; }

  function sectionHead(title, sub, link) {
    return '<div class="sec-head"><div><h2>' + esc(title) + "</h2>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>" +
      (link ? '<a class="sec-link" href="' + link.href + '">' + esc(link.label) + "</a>" : "") + "</div>";
  }

  /* ---------- views ---------- */
  function viewHome() {
    var featured = products.filter(function (p) { return p.featured; }).slice(0, 8);
    var hero = bySlug("sona-studio-anc");
    var facts = [
      { i: ICON.truck, txt: t("home.fact1") },
      { i: ICON.shield, txt: t("home.fact2") },
      { i: ICON.swap, txt: t("home.fact3") }
    ];
    var main = '' +
      '<section class="hero"><div class="wrap hero-grid">' +
        '<div class="hero-copy">' +
          '<span class="eyebrow">' + esc(t("home.eyebrow")) + "</span>" +
          "<h1>" + esc(t("home.title")) + '<i class="dot"></i></h1>' +
          "<p class=\"lede\">" + esc(t("home.sub")) + "</p>" +
          '<div class="hero-actions"><a class="btn btn-gold" href="#/c/all">' + esc(t("home.cta")) + "</a>" +
            '<a class="btn btn-ghost" data-action="scroll" data-target="#cats">' + esc(t("home.cta2")) + "</a></div>" +
          '<ul class="facts">' + facts.map(function (f) {
            return "<li>" + f.i + "<span>" + esc(f.txt) + "</span></li>";
          }).join("") + "</ul>" +
        "</div>" +
        '<div class="hero-media">' +
          '<figure class="frame"><img src="' + imgFor(hero) + '" alt="' + esc(L(hero.name)) + '">' +
            '<figcaption>' + esc(t("home.card")) + "</figcaption></figure>" +
          '<a class="hero-chip" href="#/p/' + hero.slug + '">' +
            '<img src="' + imgFor(hero, true) + '" alt="">' +
            "<span><em>" + esc(hero.brand) + "</em>" + esc(L(hero.name)) +
            "<b>" + money(hero.price) + " " + cur() + "</b></span>" + ICON.chev +
          "</a>" +
        "</div>" +
      "</div></section>" +

      '<section class="wrap block" id="cats">' +
        sectionHead(t("home.cats.title"), t("home.cats.sub")) +
        '<div class="catrail">' + categories.map(function (c) {
          return '<a class="cat" href="#/c/' + c.slug + '"><span class="cat-img"><img src="' + c.image + '" alt="" loading="lazy"></span>' +
            "<b>" + esc(L(c.name)) + "</b><em>" + esc(L(c.blurb)) + "</em></a>";
        }).join("") + "</div></section>" +

      '<section class="wrap block">' +
        sectionHead(t("home.featured.title"), t("home.featured.sub"), { href: "#/c/all", label: t("home.all") }) +
        grid(featured) + "</section>" +

      '<section class="band"><div class="wrap band-grid">' +
        "<div><h2>" + esc(t("home.band.title")) + '<i class="dot dot-light"></i></h2>' +
          "<p>" + esc(t("home.band.body")) + "</p>" +
          '<a class="btn btn-line" href="#/info/shipping">' + esc(t("home.band.cta")) + "</a></div>" +
        '<figure class="band-media"><img src="assets/img/products/vac-robot.jpg" alt=""></figure>' +
      "</div></section>" +

      '<section class="wrap block promises">' +
        sectionHead(t("home.promise.title")) +
        '<div class="promise-grid">' + site.promises.map(function (p) {
          return '<div class="promise"><span class="num">' + esc(p.n) + "</span><h3>" + esc(L(p.title)) + "</h3><p>" + esc(L(p.body)) + "</p></div>";
        }).join("") + "</div></section>";

    document.title = L(site.brand.name) + " — " + L(site.brand.tagline);
    shell(main);
  }

  function viewCategory(slug) {
    var cat = slug === "all" ? null : categories.filter(function (c) { return c.slug === slug; })[0];
    if (slug !== "all" && !cat) return viewMissing();
    var list = products.filter(function (p) { return !cat || p.categoryId === cat.id; });

    var brands = [];
    list.forEach(function (p) { if (brands.indexOf(p.brand) < 0) brands.push(p.brand); });
    if (view.brand !== "all" && brands.indexOf(view.brand) < 0) view.brand = "all";
    var shown = list.filter(function (p) { return view.brand === "all" || p.brand === view.brand; });
    shown = shown.slice().sort(function (a, b) {
      if (view.sort === "priceAsc") return a.price - b.price;
      if (view.sort === "priceDesc") return b.price - a.price;
      if (view.sort === "name") return L(a.name).localeCompare(L(b.name), lang);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.price - b.price;
    });

    var title = cat ? L(cat.name) : t("nav.all");
    var sub = cat ? L(cat.blurb) : t("cat.allSub");

    var main = '<section class="wrap page-head">' +
      '<nav class="crumbs"><a href="#/">' + esc(t("common.home")) + "</a><span>/</span>" +
        (cat ? '<a href="#/c/all">' + esc(t("nav.all")) + "</a><span>/</span>" : "") +
        "<b>" + esc(title) + "</b></nav>" +
      "<h1>" + esc(title) + "</h1><p>" + esc(sub) + "</p></section>" +
      '<section class="wrap listing">' +
        '<div class="toolbar"><div class="chips"><span class="chips-label">' + esc(t("filter.brand")) + "</span>" +
          '<button class="chip' + (view.brand === "all" ? " is-on" : "") + '" data-action="brand" data-brand="all">' + esc(t("filter.all")) + "</button>" +
          brands.map(function (b) {
            return '<button class="chip' + (view.brand === b ? " is-on" : "") + '" data-action="brand" data-brand="' + esc(b) + '">' + esc(b) + "</button>";
          }).join("") + "</div>" +
          '<div class="toolbar-right"><span class="count">' + esc(t("cat.count", { n: shown.length })) + "</span>" +
          '<label class="sort"><span>' + esc(t("cat.sort")) + "</span><select data-action=\"sort\">" +
            ['recommended', 'priceAsc', 'priceDesc', 'name'].map(function (s) {
              return '<option value="' + s + '"' + (view.sort === s ? " selected" : "") + ">" + esc(t("sort." + s)) + "</option>";
            }).join("") + "</select></label></div></div>" +
        (shown.length ? grid(shown)
          : '<div class="empty"><h3>' + esc(t("cat.empty.title")) + "</h3><p>" + esc(t("cat.empty.body")) + "</p>" +
            '<button class="btn btn-ghost" data-action="brand" data-brand="all">' + esc(t("filter.clear")) + "</button></div>") +
      "</section>";

    document.title = title + " — " + L(site.brand.name);
    shell(main);
  }

  function viewProduct(slug) {
    var p = bySlug(slug);
    if (!p) return viewMissing();
    var cat = catById(p.categoryId);
    var out = p.stock < 1;
    var related = products.filter(function (x) { return x.categoryId === p.categoryId && x.id !== p.id; }).slice(0, 3);
    if (related.length < 3) {
      products.forEach(function (x) { if (related.length < 3 && x.id !== p.id && related.indexOf(x) < 0) related.push(x); });
    }
    var stockLine = out ? '<span class="stock stock-out">' + esc(t("product.out")) + "</span>"
      : p.stock <= 5 ? '<span class="stock stock-low">' + esc(t("product.low", { n: p.stock })) + "</span>"
      : '<span class="stock stock-in">' + esc(t("product.in")) + "</span>";

    var main = '<section class="wrap page-head compact">' +
      '<nav class="crumbs"><a href="#/">' + esc(t("common.home")) + "</a><span>/</span>" +
        '<a href="#/c/' + cat.slug + '">' + esc(L(cat.name)) + "</a><span>/</span><b>" + esc(L(p.name)) + "</b></nav></section>" +
      '<section class="wrap pdp">' +
        '<div class="pdp-media"><figure><img src="' + imgFor(p) + '" alt="' + esc(L(p.name)) + '">' +
          (p.badge ? '<span class="badge">' + esc(L(p.badge)) + "</span>" : "") + "</figure>" +
          '<div class="pdp-notes">' + [t("product.deliveryBody", { free: money(shipping.policy.freeOver) + " " + cur() }), t("product.warrantyBody"), t("product.returnsBody")]
            .map(function (x) { return "<span>" + ICON.check + esc(x) + "</span>"; }).join("") + "</div></div>" +
        '<div class="pdp-info">' +
          '<span class="card-brand">' + esc(p.brand) + "</span>" +
          "<h1>" + esc(L(p.name)) + "</h1>" +
          '<p class="tagline">' + esc(L(p.tagline)) + "</p>" +
          '<div class="price-row">' + money(p.price) + ' <span class="cur">' + cur() + "</span>" +
            (p.compareAt ? '<s>' + money(p.compareAt) + " " + cur() + "</s><em class=\"save\">" + esc(t("product.save", { n: money(p.compareAt - p.price) + " " + cur() })) + "</em>" : "") +
          "</div>" +
          stockLine +
          '<div class="buy">' +
            '<div class="stepper"><button data-action="qty" data-delta="-1" aria-label="-">−</button>' +
              '<span id="qty">1</span><button data-action="qty" data-delta="1" aria-label="+">+</button></div>' +
            '<button class="btn btn-gold btn-wide" data-action="add" data-slug="' + p.slug + '"' + (out ? " disabled" : "") + ">" +
              esc(out ? t("product.out") : t("product.add")) + "</button>" +
          "</div>" +
          '<dl class="specs">' + p.specs.map(function (s) {
            return "<div><dt>" + esc(L(s.k)) + "</dt><dd>" + esc(L(s.v)) + "</dd></div>";
          }).join("") +
            "<div><dt>" + esc(t("product.sku")) + "</dt><dd>" + esc(p.sku) + "</dd></div></dl>" +
          '<div class="about"><h2>' + esc(t("product.desc")) + "</h2><p>" + esc(L(p.description)) + "</p></div>" +
        "</div></section>" +
      (related.length ? '<section class="wrap block">' + sectionHead(t("product.related"), "") + '<div class="grid g3">' + related.map(card).join("") + "</div>" + "</section>" : "");

    document.title = L(p.name) + " — " + L(site.brand.name);
    shell(main);
  }

  function viewCart() {
    var lines = cartLines();
    var sub = subtotal(lines);
    var fee = shipFee(sub, view.gov);
    var free = sub >= shipping.policy.freeOver;
    var remain = shipping.policy.freeOver - sub;

    var main = '<section class="wrap page-head"><h1>' + esc(t("cart.title")) + "</h1>" +
      (lines.length ? '<p class="muted">' + esc(t("cart.items", { n: lines.reduce(function (a, l) { return a + l.qty; }, 0) })) + "</p>" : "") + "</section>" +
      '<section class="wrap cart-wrap">' +
      (lines.length ?
        '<div class="cart-lines">' + lines.map(function (l) {
          return '<div class="line"><a class="line-img" href="#/p/' + l.p.slug + '"><img src="' + imgFor(l.p, true) + '" alt=""></a>' +
            '<div class="line-body"><a class="line-name" href="#/p/' + l.p.slug + '">' + esc(L(l.p.name)) + "</a>" +
              "<span>" + esc(l.p.brand) + " · " + esc(L(l.p.tagline)) + "</span>" +
              '<div class="line-ctrl"><div class="stepper sm"><button data-action="line-qty" data-slug="' + l.p.slug + '" data-delta="-1">−</button>' +
                "<span>" + l.qty + '</span><button data-action="line-qty" data-slug="' + l.p.slug + '" data-delta="1">+</button></div>' +
                '<button class="linkish" data-action="remove" data-slug="' + l.p.slug + '">' + esc(t("cart.remove")) + "</button></div></div>" +
            '<div class="line-price">' + money(l.p.price * l.qty) + " " + cur() + "</div></div>";
        }).join("") + "</div>" +
        '<aside class="summary"><h3>' + esc(t("checkout.summary")) + "</h3>" +
          '<div class="sum-row"><span>' + esc(t("cart.subtotal")) + "</span><b>" + money(sub) + " " + cur() + "</b></div>" +
          '<div class="sum-row"><span>' + esc(t("cart.shipping")) + "</span><b>" + (fee === 0 ? esc(t("cart.free")) : money(fee) + " " + cur()) + "</b></div>" +
          '<div class="sum-row total"><span>' + esc(t("cart.total")) + "</span><b>" + money(sub + fee) + " " + cur() + "</b></div>" +
          '<p class="hint' + (free ? " ok" : "") + '">' + esc(free ? t("cart.freeDone") : t("cart.freeHint", { n: money(remain) + " " + cur() })) + "</p>" +
          '<a class="btn btn-gold btn-wide" href="#/checkout">' + esc(t("cart.checkout")) + "</a>" +
          '<a class="btn btn-ghost btn-wide" href="#/c/all">' + esc(t("cart.continue")) + "</a></aside>"
      : '<div class="empty big"><h3>' + esc(t("cart.empty.title")) + "</h3><p>" + esc(t("cart.empty.body")) + "</p>" +
        '<a class="btn btn-gold" href="#/c/all">' + esc(t("cart.empty.cta")) + "</a></div>") +
      "</section>";
    document.title = t("cart.title") + " — " + L(site.brand.name);
    shell(main);
  }

  function viewCheckout() {
    var lines = cartLines();
    if (!lines.length) { location.hash = "#/cart"; return; }
    var sub = subtotal(lines);
    var fee = shipFee(sub, view.gov);

    var main = '<section class="wrap page-head"><h1>' + esc(t("checkout.title")) + "</h1>" +
      '<a class="back" href="#/cart">' + ICON.chev + esc(t("checkout.back")) + "</a></section>" +
      '<section class="wrap checkout">' +
      '<form class="co-form" id="co-form" novalidate>' +
        '<fieldset><legend>' + esc(t("checkout.contact")) + "</legend>" +
          '<div class="field"><label for="f-name">' + esc(t("checkout.name")) + "</label><input id=\"f-name\" name=\"name\" autocomplete=\"name\" required></div>" +
          '<div class="field"><label for="f-phone">' + esc(t("checkout.phone")) + "</label><input id=\"f-phone\" name=\"phone\" inputmode=\"tel\" autocomplete=\"tel\" placeholder=\"01xxxxxxxxx\" required></div>" +
          '<div class="field"><label for="f-email">' + esc(t("checkout.email")) + ' <em>(' + esc(t("checkout.optional")) + ")</em></label><input id=\"f-email\" name=\"email\" type=\"email\" autocomplete=\"email\"></div>" +
        "</fieldset>" +
        '<fieldset><legend>' + esc(t("checkout.addressTitle")) + "</legend>" +
          '<div class="field"><label for="f-gov">' + esc(t("checkout.governorate")) + "</label><select id=\"f-gov\" name=\"gov\" required>" +
            '<option value="">' + esc(t("checkout.choose")) + "</option>" +
            shipping.governorates.map(function (g) {
              return '<option value="' + g.id + '"' + (view.gov === g.id ? " selected" : "") + ">" + esc(L(g.name)) + " — " + money(g.fee) + " " + cur() + "</option>";
            }).join("") + "</select></div>" +
          '<div class="field"><label for="f-addr">' + esc(t("checkout.address")) + "</label><textarea id=\"f-addr\" name=\"address\" rows=\"2\" required></textarea></div>" +
          '<div class="field"><label for="f-notes">' + esc(t("checkout.notes")) + ' <em>(' + esc(t("checkout.optional")) + ")</em></label><textarea id=\"f-notes\" name=\"notes\" rows=\"2\"></textarea></div>" +
        "</fieldset>" +
        '<fieldset><legend>' + esc(t("checkout.payment")) + "</legend>" +
          shipping.payments.map(function (pm) {
            return '<label class="pay' + (pm.enabled ? "" : " is-off") + '"><input type="radio" name="pay" value="' + pm.id + '"' +
              (pm.enabled ? (pm.id === "cod" ? " checked" : "") : " disabled") + ">" +
              "<span><b>" + esc(L(pm.name)) + "</b><em>" + esc(L(pm.note)) + "</em></span></label>";
          }).join("") +
        "</fieldset>" +
        '<p class="demo-note">' + esc(t("checkout.demo")) + "</p>" +
        '<button class="btn btn-gold btn-wide" type="submit">' + esc(t("checkout.place")) + "</button>" +
      "</form>" +
      '<aside class="summary sticky"><h3>' + esc(t("checkout.summary")) + "</h3>" +
        '<div class="sum-items">' + lines.map(function (l) {
          return '<div class="sum-item"><img src="' + imgFor(l.p, true) + '" alt=""><span>' + esc(L(l.p.name)) + "<em>×" + l.qty + "</em></span><b>" + money(l.p.price * l.qty) + "</b></div>";
        }).join("") + "</div>" +
        '<div class="sum-row"><span>' + esc(t("cart.subtotal")) + "</span><b>" + money(sub) + " " + cur() + "</b></div>" +
        '<div class="sum-row"><span>' + esc(t("cart.shipping")) + "</span><b id=\"sum-ship\">" + (fee === 0 ? esc(t("cart.free")) : money(fee) + " " + cur()) + "</b></div>" +
        '<div class="sum-row total"><span>' + esc(t("cart.total")) + "</span><b id=\"sum-total\">" + money(sub + fee) + " " + cur() + "</b></div>" +
      "</aside></section>";

    document.title = t("checkout.title") + " — " + L(site.brand.name);
    shell(main);
  }

  function viewOrder(id) {
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem(LS.orders) || "[]"); } catch (e) { orders = []; }
    var o = orders.filter(function (x) { return x.id === id; })[0];
    if (!o) return viewMissing();
    var gov = shipping.governorates.filter(function (g) { return g.id === o.gov; })[0];
    var pay = shipping.payments.filter(function (p) { return p.id === o.pay; })[0];

    var main = '<section class="wrap order"><div class="order-card">' +
      '<span class="tick">' + ICON.check + "</span>" +
      "<h1>" + esc(t("order.title")) + "</h1>" +
      '<p class="ord-no">' + esc(t("order.number")) + ": <b>" + esc(o.id) + "</b></p>" +
      "<p>" + esc(t("order.thanks", { name: o.name.split(" ")[0], phone: o.phone })) + "</p>" +
      '<div class="ord-grid">' +
        '<div><h4>' + esc(t("order.summary")) + "</h4>" +
          '<div class="sum-items">' + o.items.map(function (it) {
            return '<div class="sum-item"><img src="' + esc(it.img) + '" alt=""><span>' + esc(it.name) + "<em>×" + it.qty + "</em></span><b>" + money(it.price * it.qty) + "</b></div>";
          }).join("") + "</div>" +
          '<div class="sum-row"><span>' + esc(t("cart.shipping")) + "</span><b>" + (o.ship === 0 ? esc(t("cart.free")) : money(o.ship) + " " + cur()) + "</b></div>" +
          '<div class="sum-row total"><span>' + esc(t("cart.total")) + "</span><b>" + money(o.total) + " " + cur() + "</b></div>" +
        "</div>" +
        '<div class="ord-side"><h4>' + esc(t("order.deliverTo")) + "</h4><p>" + esc(o.name) + "<br>" + esc(o.address) + "<br>" + esc(gov ? L(gov.name) : "") + "</p>" +
          "<h4>" + esc(t("order.payment")) + "</h4><p>" + esc(pay ? L(pay.name) : "") + "</p>" +
          "<h4>" + esc(t("order.eta")) + "</h4><p>" + esc(t("order.etaValue")) + "</p></div>" +
      "</div>" +
      '<p class="demo-note">' + esc(t("order.demo")) + "</p>" +
      '<a class="btn btn-ghost" href="#/c/all">' + esc(t("order.continue")) + "</a>" +
      "</div></section>";
    document.title = t("order.title") + " — " + L(site.brand.name);
    shell(main);
  }

  function viewSearch(q) {
    var needle = (q || "").trim().toLowerCase();
    var list = !needle ? [] : products.filter(function (p) {
      var hay = [L(p.name), p.name.en, p.name.ar, p.brand, p.sku, L(p.tagline), L(p.description), L(catById(p.categoryId).name)].join(" ").toLowerCase();
      return hay.indexOf(needle) >= 0;
    });
    var main = '<section class="wrap page-head"><h1>' + esc(t("search.title")) + "</h1>" +
      '<p class="muted">' + esc(needle ? "«" + q + "» — " + list.length + " " + t("search.count") : t("search.placeholder")) + "</p></section>" +
      '<section class="wrap listing">' + (list.length ? grid(list)
        : '<div class="empty"><h3>' + esc(t("search.empty.title")) + "</h3><p>" + esc(t("search.empty.body")) + "</p></div>") + "</section>";
    document.title = t("search.title") + " — " + L(site.brand.name);
    shell(main);
  }

  function viewInfo(slug) {
    var pg = pages.filter(function (p) { return p.slug === slug; })[0];
    if (!pg) return viewMissing();
    var main = '<section class="wrap page-head"><h1>' + esc(L(pg.title)) + "</h1></section>" +
      '<section class="wrap info">' + pg.blocks.map(function (b) {
        return "<article><h2>" + esc(L(b.h)) + "</h2><p>" + esc(L(b.p)) + "</p></article>";
      }).join("") + '<a class="btn btn-ghost" href="#/">' + esc(t("page.back")) + "</a></section>";
    document.title = L(pg.title) + " — " + L(site.brand.name);
    shell(main);
  }

  function viewMissing() {
    var main = '<section class="wrap empty big"><h1>' + esc(t("common.notFound.title")) + "</h1><p>" + esc(t("common.notFound.body")) + "</p>" +
      '<a class="btn btn-gold" href="#/">' + esc(t("common.home")) + "</a></section>";
    document.title = t("common.notFound.title");
    shell(main);
  }

  /* ---------- router ---------- */
  function route() {
    var raw = location.hash.replace(/^#/, "") || "/";
    var qi = raw.indexOf("?");
    var path = qi >= 0 ? raw.slice(0, qi) : raw;
    var qs = qi >= 0 ? raw.slice(qi + 1) : "";
    var parts = path.split("/").filter(Boolean);
    var q = "";
    qs.split("&").forEach(function (kv) {
      var pair = kv.split("=");
      if (pair[0] === "q") q = decodeURIComponent((pair[1] || "").replace(/\+/g, " "));
    });

    if (!parts.length) viewHome();
    else if (parts[0] === "c") viewCategory(parts[1] || "all");
    else if (parts[0] === "p") viewProduct(parts[1]);
    else if (parts[0] === "cart") viewCart();
    else if (parts[0] === "checkout") viewCheckout();
    else if (parts[0] === "order") viewOrder(parts[1]);
    else if (parts[0] === "search") viewSearch(q);
    else if (parts[0] === "info") viewInfo(parts[1]);
    else viewMissing();

    window.scrollTo({ top: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
  }

  /* ---------- checkout submit ---------- */
  function readCheckout() {
    var f = document.getElementById("co-form");
    if (!f) return null;
    var data = {
      name: f.name.value.trim(),
      phone: f.phone.value.replace(/\s|-/g, ""),
      email: f.email.value.trim(),
      gov: f.gov.value,
      address: f.address.value.trim(),
      notes: f.notes.value.trim(),
      pay: (f.querySelector('input[name="pay"]:checked') || {}).value || "cod"
    };
    var errs = {};
    if (data.name.length < 3) errs.name = t("checkout.errName");
    if (!/^01[0125]\d{8}$/.test(data.phone)) errs.phone = t("checkout.errPhone");
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errs.email = t("checkout.errEmail");
    if (!data.gov) errs.gov = t("checkout.errGov");
    if (data.address.length < 10) errs.address = t("checkout.errAddr");
    return { data: data, errs: errs, form: f };
  }

  function markErrors(form, errs) {
    form.querySelectorAll(".field").forEach(function (fl) {
      fl.classList.remove("is-err");
      var em = fl.querySelector(".err");
      if (em) em.remove();
    });
    Object.keys(errs).forEach(function (k) {
      var input = form.querySelector('[name="' + k + '"]');
      if (!input) return;
      var field = input.closest(".field");
      field.classList.add("is-err");
      var em = document.createElement("em");
      em.className = "err";
      em.textContent = errs[k];
      field.appendChild(em);
    });
    var first = form.querySelector(".is-err input, .is-err select, .is-err textarea");
    if (first) first.focus();
  }

  function placeOrder() {
    var r = readCheckout();
    if (!r) return;
    if (Object.keys(r.errs).length) { markErrors(r.form, r.errs); return; }
    var lines = cartLines();
    var sub = subtotal(lines);
    var fee = shipFee(sub, r.data.gov);
    var id = "KASB-" + Date.now().toString(36).slice(-6).toUpperCase();
    var order = {
      id: id, at: new Date().toISOString(),
      name: r.data.name, phone: r.data.phone, email: r.data.email,
      gov: r.data.gov, address: r.data.address, notes: r.data.notes, pay: r.data.pay,
      ship: fee, total: sub + fee,
      items: lines.map(function (l) {
        return { slug: l.p.slug, name: L(l.p.name), price: l.p.price, qty: l.qty, img: imgFor(l.p, true) };
      })
    };
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem(LS.orders) || "[]"); } catch (e) { orders = []; }
    orders.unshift(order);
    localStorage.setItem(LS.orders, JSON.stringify(orders.slice(0, 20)));
    setCart({});
    location.hash = "#/order/" + id;
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var a = el.getAttribute("data-action");

    if (a === "add") {
      e.preventDefault();
      var slug = el.getAttribute("data-slug");
      var qtyEl = document.getElementById("qty");
      addToCart(slug, qtyEl ? parseInt(qtyEl.textContent, 10) : 1);
    } else if (a === "qty") {
      e.preventDefault();
      var box = document.getElementById("qty");
      var p = bySlug(location.hash.split("/p/")[1]);
      var max = p ? p.stock : 9;
      var next = Math.min(Math.max(1, parseInt(box.textContent, 10) + parseInt(el.getAttribute("data-delta"), 10)), max);
      box.textContent = next;
    } else if (a === "line-qty") {
      e.preventDefault();
      var s = el.getAttribute("data-slug");
      var c = getCart();
      var prod = bySlug(s);
      c[s] = Math.min(Math.max(1, (c[s] || 1) + parseInt(el.getAttribute("data-delta"), 10)), prod.stock);
      setCart(c);
      viewCart();
    } else if (a === "remove") {
      e.preventDefault();
      var cc = getCart();
      delete cc[el.getAttribute("data-slug")];
      setCart(cc);
      viewCart();
    } else if (a === "brand") {
      e.preventDefault();
      view.brand = el.getAttribute("data-brand");
      route();
    } else if (a === "lang") {
      e.preventDefault();
      lang = lang === "ar" ? "en" : "ar";
      localStorage.setItem(LS.lang, lang);
      route();
    } else if (a === "menu") {
      document.getElementById("drawer").hidden = false;
      document.body.classList.add("drawer-open");
    } else if (a === "menu-close") {
      document.getElementById("drawer").hidden = true;
      document.body.classList.remove("drawer-open");
    } else if (a === "scroll") {
      e.preventDefault();
      var target = document.querySelector(el.getAttribute("data-target"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      else { location.hash = "#/"; setTimeout(function () { var t2 = document.querySelector(el.getAttribute("data-target")); if (t2) t2.scrollIntoView({ behavior: "smooth" }); }, 80); }
    }
  });

  document.addEventListener("change", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    if (el.getAttribute("data-action") === "sort") { view.sort = el.value; route(); }
    if (el.getAttribute("name") === "gov") {
      view.gov = el.value;
      var lines = cartLines();
      var sub = subtotal(lines);
      var fee = shipFee(sub, view.gov);
      var shipEl = document.getElementById("sum-ship");
      var totEl = document.getElementById("sum-total");
      if (shipEl) shipEl.textContent = fee === 0 ? t("cart.free") : money(fee) + " " + cur();
      if (totEl) totEl.textContent = money(sub + fee) + " " + cur();
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id === "co-form") { e.preventDefault(); placeOrder(); }
    if (e.target.matches('[data-action="search-form"]')) {
      e.preventDefault();
      var q = e.target.querySelector('input[name="q"]').value.trim();
      location.hash = "#/search?q=" + encodeURIComponent(q);
    }
  });

  window.addEventListener("hashchange", route);

  if (!location.hash) location.hash = "#/";
  route();
})();
