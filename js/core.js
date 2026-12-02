/* VENTURA core — توابع مشترک فروشگاه و پنل مدیریت */
(function (root) {
  const V = {};

  /* ---------- Icons (stroke icons, currentColor) ---------- */
  const I = {
    flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/>',
    light: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
    battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M7 10v4M10.5 10v4"/>',
    fan: '<circle cx="12" cy="12" r="1.5"/><path d="M12 10.5C11 7 12 3 15 3s2 4-3 7.5zM13.5 12c3.5-1 7.5 0 7.5 3s-4 2-7.5-3zM10.5 12c-3.5 1-7.5 0-7.5-3s4-2 7.5 3zM12 13.5c1 3.5 0 7.5-3 7.5s-2-4 3-7.5z"/>',
    plug: '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S11 3 8 3.5 7 8 12 8zM12 8s1-5 4-4.5S17 8 12 8z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
    home: '<path d="M3 11 12 4l9 7M5 10v10h14V10"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    truck: '<path d="M2 6h12v10H2zM14 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    store: '<path d="M4 4h16l1 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 12v8h14v-8M10 20v-5h4v5"/>',
    tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    cart: '<path d="M3 4h2l2.4 11h11L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4"/><circle cx="16.5" cy="13.5" r="1.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    sms: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>'
  };
  V.ICON_NAMES = ['flame', 'light', 'bolt', 'wifi', 'battery', 'fan', 'plug', 'snow', 'sun', 'box', 'gift', 'star', 'tools', 'camera', 'home', 'store', 'tag'];
  V.icon = (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || I.box) + '</svg>';

  /* ---------- Text helpers ---------- */
  V.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FA = '۰۱۲۳۴۵۶۷۸۹';
  V.faDigits = s => String(s).replace(/[0-9]/g, d => FA[d]);
  V.enDigits = s => String(s == null ? '' : s).replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  V.num = n => V.faDigits(Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
  V.price = n => V.num(n) + ' تومان';
  V.phoneFa = p => V.faDigits(p || '');
  V.slug = s => String(s || '').trim().toLowerCase().replace(/[^\w؀-ۿ]+/g, '-').replace(/^-+|-+$/g, '') || ('c' + Date.now().toString(36));
  V.uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------- Pricing & discounts ---------- */
  V.today = () => new Date().toISOString().slice(0, 10);
  V.discountOf = (p, data) => {
    let d = 0;
    if (p.discount > 0 && (!p.discountEnd || p.discountEnd >= V.today())) d = Number(p.discount);
    const c = (data.categories || []).find(c => c.id === p.category);
    if (c && c.discount > d) d = Number(c.discount);
    return Math.max(0, Math.min(90, d));
  };
  V.finalPrice = (p, data) => {
    const d = V.discountOf(p, data);
    if (!d) return Number(p.price) || 0;
    return Math.round(((Number(p.price) || 0) * (100 - d) / 100) / 1000) * 1000;
  };
  V.STOCK = { in: 'موجود', order: 'سفارشی (تماس بگیرید)', out: 'ناموجود' };

  /* ---------- Product card markup (used by store & static SEO render) ---------- */
  V.cardHTML = (p, data, i) => {
    const d = V.discountOf(p, data);
    const fp = V.finalPrice(p, data);
    const cat = (data.categories || []).find(c => c.id === p.category);
    const e = V.esc;
    return '<article class="product-card reveal" style="--delay:' + ((i || 0) % 4) * 0.07 + 's" data-id="' + e(p.id) + '" itemscope itemtype="https://schema.org/Product">' +
      '<a class="card-link" href="#p-' + e(p.id) + '" aria-label="' + e(p.name) + '"></a>' +
      '<div class="product-image"><div class="float-wrap"><img src="' + e(p.image || 'images/logo-mark.png') + '" alt="' + e(p.name) + '" loading="lazy" itemprop="image"></div>' +
      (d ? '<span class="badge badge-off">٪' + V.faDigits(d) + ' تخفیف</span>' : '') +
      (p.badge ? '<span class="badge badge-tag">' + e(p.badge) + '</span>' : '') +
      (p.stock === 'out' ? '<span class="soldout">ناموجود</span>' : '') +
      '</div>' +
      '<div class="card-body">' +
      (cat ? '<span class="card-cat">' + V.icon(cat.icon) + e(cat.name) + '</span>' : '') +
      '<h3 itemprop="name">' + e(p.name) + '</h3>' +
      '<p class="card-short" itemprop="description">' + e(p.short || '') + '</p>' +
      '<div class="card-foot" itemprop="offers" itemscope itemtype="https://schema.org/Offer">' +
      '<meta itemprop="priceCurrency" content="IRR"><meta itemprop="price" content="' + fp * 10 + '">' +
      '<link itemprop="availability" href="https://schema.org/' + (p.stock === 'out' ? 'OutOfStock' : p.stock === 'order' ? 'PreOrder' : 'InStock') + '">' +
      '<div class="price">' + (d ? '<del>' + V.num(p.price) + '</del>' : '') + '<strong>' + V.num(fp) + '</strong><small>تومان</small></div>' +
      '<button class="add-btn" type="button" data-add="' + e(p.id) + '" aria-label="افزودن ' + e(p.name) + ' به لیست سفارش"' + (p.stock === 'out' ? ' disabled' : '') + '>' + V.icon('plus') + '</button>' +
      '</div></div></article>';
  };

  V.jsonLd = data => {
    const s = data.settings || {};
    const url = (s.siteUrl || '').replace(/\/$/, '');
    const list = {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'محصولات ' + (s.siteName || ''),
      itemListElement: (data.products || []).map((p, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: {
          '@type': 'Product', name: p.name, sku: p.code || p.id, description: p.short || '',
          image: url ? url + '/' + String(p.image || '').replace(/^\//, '') : p.image,
          category: ((data.categories || []).find(c => c.id === p.category) || {}).name || '',
          brand: { '@type': 'Brand', name: s.siteName || '' },
          offers: {
            '@type': 'Offer', priceCurrency: 'IRR', price: V.finalPrice(p, data) * 10,
            availability: 'https://schema.org/' + (p.stock === 'out' ? 'OutOfStock' : p.stock === 'order' ? 'PreOrder' : 'InStock'),
            url: url ? url + '/#p-' + p.id : undefined
          }
        }
      }))
    };
    return JSON.stringify(list).replace(/</g, '\\u003c');
  };

  /* Replace content between <!--NAME:START--> and <!--NAME:END--> */
  V.replaceBlock = (html, name, content) => {
    const re = new RegExp('(<!--' + name + ':START-->)[\\s\\S]*?(<!--' + name + ':END-->)');
    return re.test(html) ? html.replace(re, (m, a, b) => a + '\n' + content + '\n' + b) : html;
  };
  V.prerender = (html, data) => {
    const active = (data.products || []);
    html = V.replaceBlock(html, 'SEO-PRODUCTS', active.map((p, i) => V.cardHTML(p, data, i)).join('\n'));
    html = V.replaceBlock(html, 'SEO-JSONLD', '<script type="application/ld+json">' + V.jsonLd(data) + '</script>');
    const cats = (data.categories || []).map(c => V.esc(c.name)).join('، ');
    html = V.replaceBlock(html, 'SEO-CATS', '<p class="seo-cats">دسته‌بندی‌ها: ' + cats + '</p>');
    return html;
  };
  V.sitemap = data => {
    const u = ((data.settings || {}).siteUrl || '').replace(/\/$/, '');
    if (!u) return '';
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>' + u + '/</loc><lastmod>' + V.today() + '</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>\n';
  };

  /* ---------- Theme ---------- */
  V.applyTheme = (t, el) => {
    if (!t) return;
    const r = (el || document.documentElement).style;
    const map = { green: '--green', lilac: '--lilac', purpleSoft: '--purple-soft', ice: '--ice', pastel: '--pastel', deep: '--ventura-purple', accent: '--ventura-green' };
    Object.keys(map).forEach(k => { if (t[k]) r.setProperty(map[k], t[k]); });
    if (t.radius != null) r.setProperty('--radius', t.radius + 'px');
    document.documentElement.classList.toggle('no-motion', t.animations === false);
  };
  V.THEMES = {
    'ونتورا (پیش‌فرض)': { green: '#B8E69A', lilac: '#C9A6D8', purpleSoft: '#A66AB8', ice: '#FCFAFD', pastel: '#E5F2DD', deep: '#623172', accent: '#88CA72' },
    'زمستانی یخی': { green: '#A9DDF0', lilac: '#C6CCF2', purpleSoft: '#6F86D6', ice: '#F8FBFE', pastel: '#E3F1F8', deep: '#283C7A', accent: '#5BB8D9' },
    'گرم و آتشین': { green: '#FFD39A', lilac: '#F4B8A8', purpleSoft: '#D9735B', ice: '#FFFAF6', pastel: '#FDEBDD', deep: '#7A2E2A', accent: '#F29B4B' },
    'شب یاسی': { green: '#C3E8A8', lilac: '#D7B8E8', purpleSoft: '#8E5AA8', ice: '#F7F2FA', pastel: '#ECE3F3', deep: '#3D1F4D', accent: '#9BD47F' },
    'نعنایی': { green: '#A8E6CF', lilac: '#B8D8E8', purpleSoft: '#4FA389', ice: '#F7FCFA', pastel: '#E0F4EC', deep: '#1F5C4C', accent: '#5CC79E' }
  };

  root.V = V;
  if (typeof module !== 'undefined') module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
