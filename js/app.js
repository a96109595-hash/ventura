/* VENTURA storefront */
{
  const V = window.V;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Data: preview draft (from admin) or published ---------- */
  let DATA = window.VENTURA_DATA || { settings: {}, categories: [], products: [] };
  if (/[?&#]preview/.test(location.search + location.hash)) {
    try { const d = JSON.parse(localStorage.getItem('ventura_draft')); if (d) DATA = d; } catch (e) { }
  }
  const S = DATA.settings || {};
  const CATS = DATA.categories || [];
  const PRODUCTS = (DATA.products || []).filter(p => !p.hidden);
  const PHONE = V.enDigits(S.phone || '09913557031').replace(/\D/g, '');
  const CAT_COLORS = ['var(--pastel)', 'var(--lilac)', 'var(--green)', '#f3eaf7', 'color-mix(in srgb,var(--green) 60%,#fff)', 'color-mix(in srgb,var(--lilac) 60%,#fff)'];

  /* ---------- Scroll reveal ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' }) : null;
  function observeReveal(root) { $$('.reveal:not(.visible)', root || document).forEach(el => io ? io.observe(el) : el.classList.add('visible')); }

  /* ---------- Settings → page ---------- */
  V.applyTheme(S.theme);
  $$('[data-icon]').forEach(el => { el.innerHTML = V.icon(el.dataset.icon); });
  $$('.ic-wrap').forEach(el => { el.innerHTML = V.icon('phone'); });
  $$('[data-phone]').forEach(el => { el.textContent = V.phoneFa(PHONE); });
  $$('[data-tel]').forEach(el => { el.href = 'tel:' + PHONE; });
  if (S.address) $$('[data-address]').forEach(el => { el.textContent = S.address; });
  const setText = (id, v) => { if (v && $('#' + id)) $('#' + id).textContent = v; };
  setText('heroBadge', S.heroBadge); setText('heroTitle', S.heroTitle); setText('heroHighlight', S.heroHighlight);
  setText('heroSubtitle', S.heroSubtitle); setText('aboutText', S.aboutText);
  if (S.hours) { $('#hoursRow').hidden = false; $('#hoursText').textContent = S.hours; }
  const soc = [];
  if (S.instagram) soc.push('<a href="https://instagram.com/' + V.esc(S.instagram.replace(/^@/, '')) + '" rel="noopener" target="_blank">اینستاگرام</a>');
  if (S.telegram) soc.push('<a href="https://t.me/' + V.esc(S.telegram.replace(/^@/, '')) + '" rel="noopener" target="_blank">تلگرام</a>');
  $('#socials').innerHTML = soc.join('');
  try { $('#year').textContent = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date()).replace(/[^۰-۹]/g, ''); } catch (e) { }
  const ann = S.announcement || $('#announceText').textContent;
  $('#announceTrack').innerHTML = ('<span>' + V.esc(ann) + '</span>').repeat(4);
  const sec = S.sections || {};
  ['offers', 'howto', 'about', 'partner', 'request', 'faq'].forEach(k => {
    if (sec[k] === false) { const el = $('#' + k); if (el) el.remove(); $$('[data-sec="' + k + '"]').forEach(a => a.remove()); }
  });

  /* ---------- Categories ---------- */
  const countIn = id => PRODUCTS.filter(p => p.category === id).length;
  $('#catGrid').innerHTML = CATS.map((c, i) =>
    '<button type="button" class="cat-card reveal" style="--delay:' + (i % 6) * 0.06 + 's;--c:' + CAT_COLORS[i % CAT_COLORS.length] + '" data-cat="' + V.esc(c.id) + '">' +
    (c.discount > 0 ? '<span class="cat-off">٪' + V.faDigits(c.discount) + ' تخفیف</span>' : '') +
    '<span class="cat-ic">' + V.icon(c.icon) + '</span><b>' + V.esc(c.name) + '</b><small>' + V.num(countIn(c.id)) + ' محصول</small></button>'
  ).join('');

  /* ---------- Filters & product grid ---------- */
  const state = { cat: 'all', q: '', sort: 'featured', onlyIn: false };
  const renderChips = () => {
    $('#chips').innerHTML = '<button type="button" role="tab" class="chip' + (state.cat === 'all' ? ' active' : '') + '" data-chip="all">همه <i>' + V.num(PRODUCTS.length) + '</i></button>' +
      CATS.map(c => '<button type="button" role="tab" class="chip' + (state.cat === c.id ? ' active' : '') + '" data-chip="' + V.esc(c.id) + '">' + V.icon(c.icon) + V.esc(c.name) + ' <i>' + V.num(countIn(c.id)) + '</i></button>').join('');
  };
  const norm = s => V.enDigits(String(s || '')).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ');
  const filtered = () => {
    const q = norm(state.q).trim();
    let list = PRODUCTS.filter(p =>
      (state.cat === 'all' || p.category === state.cat) &&
      (!state.onlyIn || p.stock !== 'out') &&
      (!q || norm(p.name + ' ' + (p.short || '') + ' ' + (p.code || '') + ' ' + ((CATS.find(c => c.id === p.category) || {}).name || '')).includes(q)));
    const fp = p => V.finalPrice(p, DATA);
    const stockRank = p => (p.stock === 'out' ? 1 : 0);
    if (state.sort === 'cheap') list.sort((a, b) => fp(a) - fp(b));
    else if (state.sort === 'exp') list.sort((a, b) => fp(b) - fp(a));
    else if (state.sort === 'off') list.sort((a, b) => V.discountOf(b, DATA) - V.discountOf(a, DATA));
    else list.sort((a, b) => stockRank(a) - stockRank(b) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return list;
  };
  const renderGrid = () => {
    const list = filtered();
    $('#productGrid').innerHTML = list.map((p, i) => V.cardHTML(p, DATA, i)).join('');
    $('#empty').hidden = list.length > 0;
    observeReveal($('#productGrid'));
    bindTilt($('#productGrid'));
  };
  renderChips();
  renderGrid();

  $('#chips').addEventListener('click', e => { const b = e.target.closest('[data-chip]'); if (!b) return; state.cat = b.dataset.chip; renderChips(); renderGrid(); });
  $('#catGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.cat = b.dataset.cat; renderChips(); renderGrid();
    $('#products').scrollIntoView({ behavior: 'smooth' });
  });
  let qt; $('#q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { state.q = e.target.value; renderGrid(); }, 150); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; renderGrid(); });
  $('#onlyIn').addEventListener('change', e => { state.onlyIn = e.target.checked; renderGrid(); });

  /* ---------- Offers slider ---------- */
  const offers = PRODUCTS.filter(p => V.discountOf(p, DATA) > 0 && p.stock !== 'out').sort((a, b) => V.discountOf(b, DATA) - V.discountOf(a, DATA));
  if ($('#offers')) {
    if (!offers.length) { $('#offers').remove(); $$('[data-sec="offers"]').forEach(a => a.remove()); }
    else {
      $('#offerTrack').innerHTML = offers.map((p, i) => V.cardHTML(p, DATA, i)).join('');
      bindTilt($('#offerTrack'));
      const tr = $('#offerTrack');
      const step = dir => { const card = tr.firstElementChild; const w = card ? card.getBoundingClientRect().width + 16 : 280; tr.scrollBy({ left: dir * w, behavior: 'smooth' }); };
      $('#offNext').addEventListener('click', () => step(-1));
      $('#offPrev').addEventListener('click', () => step(1));
      tr.tabIndex = 0;
      tr.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    }
  }

  /* ---------- 3D tilt on product images ---------- */
  function bindTilt(root) {
    if (matchMedia('(hover: none)').matches || document.documentElement.classList.contains('no-motion')) return;
    $$('.product-card', root).forEach(card => {
      const img = $('.product-image img', card);
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        img.style.setProperty('--ry', (x * 18).toFixed(1) + 'deg');
        img.style.setProperty('--rx', (-y * 14).toFixed(1) + 'deg');
      });
      card.addEventListener('pointerleave', () => { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); });
    });
  }
  // Hero logo tilt
  const hv = $('.hero-visual'), hc = $('.hero-logo-card');
  if (hv && !matchMedia('(hover: none)').matches) {
    hv.addEventListener('pointermove', e => { const r = hv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; hc.style.transform = 'rotateY(' + x * 16 + 'deg) rotateX(' + -y * 12 + 'deg)'; });
    hv.addEventListener('pointerleave', () => { hc.style.transform = ''; });
  }

  observeReveal();

  /* ---------- Header ---------- */
  const header = $('.site-header');
  addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 10), { passive: true });
  const nav = $('#mainNav'), mb = $('#menuBtn');
  const dim = $('#navDim');
  const setMenu = o => { nav.classList.toggle('open', o); dim && dim.classList.toggle('show', o); mb.setAttribute('aria-expanded', o); mb.innerHTML = V.icon(o ? 'close' : 'menu'); };
  mb.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  dim && dim.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) setMenu(false); });

  /* ---------- Toast ---------- */
  let tt; const toast = msg => { const t = $('#toast'); t.innerHTML = V.icon('check') + V.esc(msg); t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200); };

  /* ---------- Order list (no payment — call or SMS) ---------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('ventura_cart')) || {}; } catch (e) { }
  const saveCart = () => { try { localStorage.setItem('ventura_cart', JSON.stringify(cart)); } catch (e) { } };
  const byId = id => PRODUCTS.find(p => p.id === id);
  const cartCount = () => Object.keys(cart).reduce((s, k) => s + (byId(k) ? cart[k] : 0), 0);
  const updateCount = () => { const c = $('#cartCount'); const n = cartCount(); c.textContent = V.num(n); c.classList.toggle('zero', !n); c.classList.remove('bump'); if (n) { void c.offsetWidth; c.classList.add('bump'); } };
  const smsLink = body => 'sms:' + PHONE + '?&body=' + encodeURIComponent(body);
  const orderText = () => 'سلام، سفارش از سایت ' + (S.siteName || 'ونتورا') + ':\n' + Object.keys(cart).filter(byId).map(k => { const p = byId(k); return '- ' + p.name + ' (' + (p.code || '') + ') × ' + cart[k]; }).join('\n');
  const flyTo = from => {
    if (document.documentElement.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches || !from) return;
    const a = from.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'fly'; d.style.left = a.left + a.width / 2 + 'px'; d.style.top = a.top + a.height / 2 + 'px'; document.body.appendChild(d);
    d.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + (b.left - a.left) / 2 + 'px,' + ((b.top - a.top) / 2 - 80) + 'px) scale(1.3)' }, { transform: 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(.4)' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => d.remove();
  };
  const addToCart = (id, el) => { const p = byId(id); if (!p || p.stock === 'out') return; cart[id] = (cart[id] || 0) + 1; saveCart(); flyTo(el); setTimeout(updateCount, 600); toast('«' + p.name + '» به لیست سفارش اضافه شد'); renderDrawer(); };
  const DELIVERY = [['isf', 'ارسال رایگان در اصفهان'], ['tipax', 'تیپاکس پس‌کرایه (سایر شهرها)'], ['pickup', 'خرید حضوری در اصفهان']];
  let ofv = {};
  try { ofv = JSON.parse(localStorage.getItem('ventura_buyer')) || {}; } catch (e) { }
  let orderDone = null;
  const renderDrawer = () => {
    const keys = Object.keys(cart).filter(byId);
    if (orderDone) {
      $('#drawerItems').innerHTML = '<div class="order-done"><span class="od-ic">' + V.icon('check') + '</span><h3>سفارش شما ثبت شد 💜💚</h3><p>' + V.esc(orderDone.name) + ' عزیز، سفارش شما به مبلغ تقریبی <b>' + V.price(orderDone.total) + '</b> ثبت شد. به‌زودی برای تأیید موجودی، قیمت نهایی، پرداخت و ارسال با شماره <b>' + V.esc(V.faDigits(orderDone.phone)) + '</b> تماس می‌گیریم.</p><pre class="od-items">' + V.esc(orderDone.itemsFa) + '</pre></div>';
      $('#drawerFoot').innerHTML = '<a class="ghost-button" href="tel:' + PHONE + '">' + V.icon('phone') + 'پیگیری سفارش: ' + V.phoneFa(PHONE) + '</a><button type="button" class="link-btn" id="orderAgain">بستن</button>';
      return;
    }
    if (!keys.length) {
      $('#drawerItems').innerHTML = '<div class="d-empty">' + V.icon('cart') + 'لیست سفارش خالی است.<br>محصولات را با دکمه + اضافه کنید.</div>';
      $('#drawerFoot').innerHTML = '<a class="ventura-button" href="#products" data-dclose>مشاهده محصولات</a>';
      return;
    }
    let total = 0;
    const items = keys.map(k => {
      const p = byId(k), fp = V.finalPrice(p, DATA); total += fp * cart[k];
      return '<div class="d-item"><img src="' + V.esc(p.image) + '" alt=""><div><b>' + V.esc(p.name) + '</b><small>' + V.price(fp) + '</small></div>' +
        '<div class="qty"><button type="button" data-inc="' + V.esc(k) + '" aria-label="بیشتر">' + V.icon('plus') + '</button><span>' + V.num(cart[k]) + '</span><button type="button" data-dec="' + V.esc(k) + '" aria-label="کمتر">' + V.icon(cart[k] > 1 ? 'minus' : 'trash') + '</button></div></div>';
    }).join('');
    const v = k => V.esc(ofv[k] || '');
    const form = '<form class="order-form" id="orderForm" novalidate><h3>' + V.icon('check') + ' مشخصات برای ثبت سفارش</h3>' +
      '<label><span>نام و نام خانوادگی <b class="req">*</b></span><input name="name" autocomplete="name" maxlength="80" value="' + v('name') + '"></label>' +
      '<label><span>شماره تماس <b class="req">*</b></span><input name="phone" inputmode="tel" autocomplete="tel" maxlength="20" dir="ltr" placeholder="۰۹۱۲…" value="' + v('phone') + '"></label>' +
      '<label><span>روش تحویل <b class="req">*</b></span><select name="delivery">' + DELIVERY.map(d => '<option value="' + d[0] + '"' + (ofv.delivery === d[0] ? ' selected' : '') + '>' + d[1] + '</option>').join('') + '</select></label>' +
      '<label class="o-city"><span>شهر <b class="req">*</b></span><input name="city" autocomplete="address-level2" maxlength="60" value="' + v('city') + '"></label>' +
      '<label class="o-addr"><span>آدرس <b class="req">*</b></span><textarea name="address" rows="2" autocomplete="street-address" maxlength="300">' + v('address') + '</textarea></label>' +
      '<label><span>توضیحات <small>(اختیاری)</small></span><input name="note" maxlength="300" value="' + v('note') + '" placeholder="مثلاً ساعت مناسب تماس"></label>' +
      '<label class="hp" aria-hidden="true">website<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<div class="pf-msg" id="orderMsg" role="status" aria-live="polite"></div></form>';
    $('#drawerItems').innerHTML = items + form;
    $('#drawerFoot').innerHTML = '<div class="d-total"><span>جمع تقریبی</span><span>' + V.price(total) + '</span></div>' +
      '<button class="ventura-button" type="submit" form="orderForm" id="orderBtn">' + V.icon('check') + 'ثبت سفارش</button>' +
      '<p class="pm-note">پرداخت در سایت انجام نمی‌شود؛ پس از ثبت، برای تأیید و هماهنگی پرداخت و ارسال با شما تماس می‌گیریم. یا مستقیم تماس بگیرید: <a href="tel:' + PHONE + '">' + V.phoneFa(PHONE) + '</a></p>' +
      '<button type="button" class="link-btn" id="clearCart">خالی کردن لیست</button>';
    syncDelivery();
  };
  const syncDelivery = () => {
    const f = $('#orderForm'); if (!f) return;
    const d = f.delivery.value;
    if (d === 'isf' || d === 'pickup') { if (!f.city.value) f.city.value = 'اصفهان'; }
    $('.o-addr', f).hidden = d === 'pickup';
  };
  $('#drawer').addEventListener('input', e => {
    const f = e.target.form; if (!f || f.id !== 'orderForm' || e.target.name === 'website') return;
    ofv[e.target.name] = e.target.value;
    try { localStorage.setItem('ventura_buyer', JSON.stringify({ name: ofv.name, phone: ofv.phone, city: ofv.city, address: ofv.address, delivery: ofv.delivery })); } catch (x) { }
    if (e.target.name === 'delivery') syncDelivery();
  });
  $('#drawer').addEventListener('change', e => { if (e.target.name === 'delivery') { ofv.delivery = e.target.value; syncDelivery(); } });
  $('#drawer').addEventListener('submit', async e => {
    if (e.target.id !== 'orderForm') return;
    e.preventDefault();
    const f = e.target, msg = $('#orderMsg');
    const show = (cls, html) => { msg.className = 'pf-msg ' + cls; msg.innerHTML = html; msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    const val = {}; ['name', 'phone', 'city', 'address', 'note', 'delivery'].forEach(k => { val[k] = (f.elements[k].value || '').trim(); });
    const needAddr = val.delivery !== 'pickup';
    const bad = [];
    if (!val.name) bad.push(f.name);
    const ph = V.enDigits(val.phone).replace(/[^\d+]/g, '');
    if (ph.replace(/\D/g, '').length < 8) bad.push(f.phone);
    if (!val.city) bad.push(f.city);
    if (needAddr && !val.address) bad.push(f.address);
    $$('input,textarea', f).forEach(i => i.classList.remove('bad')); bad.forEach(i => i.classList.add('bad'));
    if (bad.length) { show('err', 'لطفاً فیلدهای ستاره‌دار را کامل و درست پر کنید.'); bad[0].focus(); return; }
    if (f.elements.website.value) return;
    val.phone = ph;
    const keys = Object.keys(cart).filter(byId);
    let total = 0;
    const lines = keys.map(k => { const p = byId(k), fp = V.finalPrice(p, DATA); total += fp * cart[k]; return p.name + ' — ' + cart[k] + ' عدد — هر عدد ' + Math.round(fp).toLocaleString('en') + ' تومان — کد ' + (p.code || p.id); });
    const deliveryFa = (DELIVERY.find(d => d[0] === val.delivery) || DELIVERY[0])[1];
    const itemsText = lines.join('\n');
    const smsText = 'سفارش از سایت ' + (S.siteName || 'ونتورا') + ':\n' + itemsText + '\nجمع: ' + Math.round(total).toLocaleString('en') + ' تومان\nنام: ' + val.name + '\nتماس: ' + val.phone + '\nتحویل: ' + deliveryFa + '\nشهر: ' + val.city + (needAddr && val.address ? '\nآدرس: ' + val.address : '') + (val.note ? '\nتوضیحات: ' + val.note : '');
    const fallback = why => show('warn', V.esc(why) + '<br>لطفاً سفارش را با پیامک بفرستید یا تماس بگیرید:<br><a class="ventura-button" href="' + smsLink(smsText) + '">' + V.icon('sms') + 'ارسال سفارش با پیامک</a><a class="ghost-button" href="tel:' + PHONE + '">' + V.icon('phone') + V.phoneFa(PHONE) + '</a>');
    const EP = (S.partnerEndpoint || '').trim();
    if (!EP) { fallback('ثبت آنلاین سفارش هنوز فعال نشده است.'); return; }
    const btn = $('#orderBtn'); btn.disabled = true; btn.innerHTML = 'در حال ثبت سفارش…';
    let ok = false;
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 15000);
      await fetch(EP, { method: 'POST', mode: 'no-cors', signal: ctrl.signal, body: new URLSearchParams({ type: 'order', name: val.name, phone: val.phone, city: val.city, delivery: deliveryFa, address: needAddr ? val.address : '', items: itemsText, total: String(Math.round(total)), note: val.note, page: location.href }) });
      clearTimeout(t); ok = true;
    } catch (x) { ok = false; }
    btn.disabled = false; btn.innerHTML = V.icon('check') + 'ثبت سفارش';
    if (!ok) { fallback('ارتباط با سرور ثبت سفارش برقرار نشد (ممکن است اینترنت یا فیلترینگ باعث آن باشد).'); return; }
    orderDone = { name: val.name, phone: val.phone, total, itemsFa: lines.map(l => V.faDigits(l)).join('\n') };
    cart = {}; saveCart(); updateCount(); ofv.note = ''; renderDrawer();
  });
  const openDrawer = () => { renderDrawer(); $('#drawer').hidden = false; document.body.style.overflow = 'hidden'; };
  const closeDrawer = () => { $('#drawer').hidden = true; document.body.style.overflow = ''; };
  $('#cartBtn').addEventListener('click', openDrawer);
  $('#drawer').addEventListener('click', e => {
    if (e.target.closest('#orderAgain')) { orderDone = null; closeDrawer(); return; }
    const t = e.target.closest('[data-inc],[data-dec],[data-dclose],#clearCart'); if (!t) return;
    if (t.dataset.inc) { cart[t.dataset.inc]++; }
    else if (t.dataset.dec) { cart[t.dataset.dec]--; if (cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; }
    else if (t.id === 'clearCart') { cart = {}; }
    else { closeDrawer(); return; }
    saveCart(); updateCount(); renderDrawer();
  });
  updateCount();

  /* ---------- Product modal (deep link #p-ID) ---------- */
  const modal = $('#pModal');
  const openProduct = id => {
    const p = byId(id); if (!p) return;
    const d = V.discountOf(p, DATA), fp = V.finalPrice(p, DATA), cat = CATS.find(c => c.id === p.category);
    const stockCls = { in: 'stock-in', out: 'stock-out', order: 'stock-order' }[p.stock] || 'stock-in';
    let end = '';
    if (d && p.discountEnd && p.discount >= d) { try { end = ' تا ' + new Date(p.discountEnd).toLocaleDateString('fa-IR'); } catch (e) { } }
    $('#pmBody').innerHTML =
      '<button class="icon-btn modal-x" type="button" data-close aria-label="بستن">' + V.icon('close') + '</button>' +
      '<div class="pm-img"><img src="' + V.esc(p.image) + '" alt="' + V.esc(p.name) + '">' + (d ? '<span class="badge badge-off">٪' + V.faDigits(d) + ' تخفیف</span>' : '') + '</div>' +
      '<div class="pm-info"><div class="pm-meta">' + (cat ? '<span>' + V.esc(cat.name) + '</span>' : '') + (p.code ? '<span>کد: ' + V.esc(p.code) + '</span>' : '') + '<span class="' + stockCls + '">' + (V.STOCK[p.stock] || 'موجود') + '</span></div>' +
      '<h2 id="pmTitle">' + V.esc(p.name) + '</h2>' + (p.short ? '<p class="pm-note" style="font-size:15px">' + V.esc(p.short) + '</p>' : '') +
      (p.specs && p.specs.length ? '<ul class="pm-specs">' + p.specs.map(s => '<li>' + V.icon('check') + V.esc(s) + '</li>').join('') + '</ul>' : '') +
      '<div class="pm-price">' + (d ? '<del>' + V.price(p.price) + '</del>' : '') + '<strong>' + V.num(fp) + '</strong> تومان' + (d ? '<span class="save">' + V.price(p.price - fp) + ' سود شما' + V.esc(end) + '</span>' : '') + '</div>' +
      '<div class="pm-actions"><button type="button" class="ventura-button" data-order="' + V.esc(p.id) + '"' + (p.stock === 'out' ? ' disabled' : '') + '>' + V.icon('check') + 'ثبت سفارش آنلاین</button>' +
      '<a class="ghost-button" href="tel:' + PHONE + '">' + V.icon('phone') + 'تماس: ' + V.phoneFa(PHONE) + '</a>' +
      '<button type="button" class="ghost-button" data-add="' + V.esc(p.id) + '"' + (p.stock === 'out' ? ' disabled' : '') + '>' + V.icon('cart') + 'افزودن به لیست</button></div>' +
      '<p class="pm-note">پرداخت آنلاین نداریم؛ پس از تماس هماهنگ می‌شود. ارسال رایگان اصفهان • تیپاکس پس‌کرایه سراسر ایران • خرید حضوری</p></div>';
    modal.hidden = false; document.body.style.overflow = 'hidden';
    $('.modal-x', modal).focus();
  };
  const closeModal = () => { if (modal.hidden) return; modal.hidden = true; document.body.style.overflow = ''; if (/^#p-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); };
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeDrawer(); } });
  const routeHash = () => { const m = location.hash.match(/^#p-(.+)$/); if (m) openProduct(decodeURIComponent(m[1])); };
  addEventListener('hashchange', routeHash);
  routeHash();

  /* Clicks: add buttons anywhere, card links */
  document.addEventListener('click', e => {
    const ord = e.target.closest('[data-order]');
    if (ord) { e.preventDefault(); const id = ord.dataset.order; if (!cart[id]) { cart[id] = 1; saveCart(); updateCount(); } closeModal(); orderDone = null; openDrawer(); setTimeout(() => { const f = $('#orderForm'); if (f) (f.name.value ? f.phone.value ? f.city : f.phone : f.name).focus(); }, 350); return; }
    const add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); addToCart(add.dataset.add, add); return; }
    const link = e.target.closest('.card-link');
    if (link) { e.preventDefault(); const id = link.closest('[data-id]').dataset.id; history.pushState(null, '', '#p-' + id); openProduct(id); }
  });

  /* ---------- Partnership request form ---------- */
  const pform = $('#partnerForm');
  if (pform) {
    const ENDPOINT = (S.partnerEndpoint || '').trim();
    const pmsg = $('#pfMsg');
    const showMsg = (cls, html) => { pmsg.className = 'pf-msg ' + cls; pmsg.innerHTML = html; pmsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    const LABELS = { name: 'نام', phone: 'تماس', city: 'شهر', store: 'فروشگاه/اینستاگرام', field: 'زمینه فعالیت', qty: 'تعداد سفارش' };
    const smsBody = v => 'درخواست همکاری از سایت ' + (S.siteName || 'ونتورا') + ':\n' + Object.keys(LABELS).filter(k => v[k]).map(k => LABELS[k] + ': ' + v[k]).join('\n');
    const fallback = (v, why) => showMsg('warn', V.esc(why) + '<br>لطفاً درخواست را با پیامک بفرستید یا تماس بگیرید:<br>' +
      '<a class="ventura-button" href="' + smsLink(smsBody(v)) + '">' + V.icon('sms') + 'ارسال درخواست با پیامک</a>' +
      '<a class="ghost-button" href="tel:' + PHONE + '">' + V.icon('phone') + V.phoneFa(PHONE) + '</a>');
    pform.addEventListener('submit', async e => {
      e.preventDefault();
      const f = pform, v = {};
      let firstBad = null;
      ['name', 'phone', 'city', 'store', 'field', 'qty'].forEach(k => {
        const el = f.elements[k]; v[k] = el.value.trim(); el.classList.remove('bad');
        if (el.required && !v[k] && !firstBad) firstBad = el;
        if (el.required && !v[k]) el.classList.add('bad');
      });
      const ph = V.enDigits(v.phone).replace(/[^\d+]/g, '');
      if (!firstBad && ph.replace(/\D/g, '').length < 8) { f.phone.classList.add('bad'); firstBad = f.phone; }
      if (firstBad) { showMsg('err', 'لطفاً فیلدهای ستاره‌دار را کامل و درست پر کنید.'); firstBad.focus(); return; }
      v.phone = ph;
      if (f.elements.website.value) return; // spam bot
      if (!ENDPOINT) { fallback(v, 'فرم آنلاین هنوز فعال نشده است.'); return; }
      const btn = $('#pfBtn'); btn.disabled = true; btn.innerHTML = 'در حال ثبت…';
      const body = new URLSearchParams(Object.assign({ action: 'add', page: location.href }, v));
      let ok = false;
      try {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 15000);
        await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body, signal: ctrl.signal });
        clearTimeout(t); ok = true;
      } catch (x) { ok = false; }
      btn.disabled = false; btn.innerHTML = V.icon('check') + ' ثبت درخواست همکاری';
      if (ok) {
        showMsg('ok', '<b>درخواست شما با موفقیت ثبت شد 💜💚</b><br>' + V.esc(v.name) + ' عزیز، پس از بررسی اطلاعات، شرایط و قیمت همکاری با شماره ' + V.esc(V.faDigits(v.phone)) + ' به شما اعلام خواهد شد. برای پیگیری سریع‌تر می‌توانید با <a href="tel:' + PHONE + '">' + V.phoneFa(PHONE) + '</a> تماس بگیرید.');
        f.reset();
      } else fallback(v, 'ارتباط با سرور ثبت درخواست برقرار نشد (ممکن است اینترنت یا فیلترینگ باعث آن باشد).');
    });
  }

  /* ---------- Product request form → SMS ---------- */
  $('#reqForm') && $('#reqForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, item = f.item.value.trim(), msg = $('#reqMsg');
    if (!item) { msg.textContent = 'لطفاً بنویسید چه محصولی لازم دارید.'; f.item.focus(); return; }
    const body = 'درخواست محصول از سایت ' + (S.siteName || 'ونتورا') + ':\n' + item + (f.name.value ? '\nنام: ' + f.name.value : '') + (f.phone.value ? '\nتماس: ' + f.phone.value : '') + (f.city.value ? '\nشهر: ' + f.city.value : '');
    const link = smsLink(body);
    msg.innerHTML = 'برنامه پیامک باز می‌شود؛ پیام را ارسال کنید. اگر باز نشد، با <a href="tel:' + PHONE + '">' + V.phoneFa(PHONE) + '</a> تماس بگیرید یا متن را پیامک کنید.';
    location.href = link;
  });
}
