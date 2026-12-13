/* Store ideas from Boda-Store.html. Does not change the original hero pictures. */
(function () {
    'use strict';
    function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function ideas() {
        return Object.assign({ minOrder: 0, codFee: 0, pickupOn: false, pickupAddr: '', giftMin: 0, giftId: '', firstCode: '', pointsRate: 0, pointValue: 0, maxPointPct: 30, guides: {} }, rd('boda_store_ideas', {}));
    }
    function metas() { return rd('boda_product_meta', {}); }
    function meta(id) {
        var m = metas()[id] || {};
        var p = products().filter(function (x) { return x.id === id; })[0] || {};
        return { gallery: (m.gallery && m.gallery.length ? m.gallery : p.gallery) || [], variants: m.variants || p.variants || '', with: m.with || p.with || '', ends: m.ends || p.ends || '', restock: m.restock || p.restock || '' };
    }
    function products() { try { return typeof allProducts === 'function' ? allProducts() : (window.BODA_PRODUCTS || []); } catch (e) { return window.BODA_PRODUCTS || []; } }
    function toast(m) { if (typeof window.toast === 'function') window.toast(m); }
    function css() {
        if (document.getElementById('idea-css')) return;
        var s = document.createElement('style'); s.id = 'idea-css';
        s.textContent = '.idea-row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.idea-row button,.idea-chip{border:1px solid var(--line,#dde3ec);background:var(--surface,#fff);border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit}.idea-chip.on{background:var(--brand,#d7263d);color:#fff;border-color:transparent}.idea-box{margin:18px 0;padding:16px;border:1px solid var(--line,#dde3ec);border-radius:12px;background:var(--surface,#fff)}.idea-zoom{position:fixed;inset:0;background:rgba(10,18,32,.72);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px}.idea-zoom img{max-width:92vw;max-height:88vh;background:#fff;border-radius:8px}.idea-bar{position:fixed;bottom:12px;inset-inline:12px;z-index:40;background:#0f1b2d;color:#fff;border-radius:12px;padding:10px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between}.idea-admin{max-width:880px}.idea-admin label{display:block;margin:8px 0;font-weight:600}.idea-admin input,.idea-admin textarea,.idea-admin select{width:100%;font:inherit;padding:8px;margin-top:4px}';
        document.head.appendChild(s);
    }
    function variantsOf(m) {
        var raw = m.variants;
        if (Array.isArray(raw)) return raw;
        return String(raw || '').split(/\n/).map(function (line) {
            var p = line.split('|'); if (p.length < 3) return null;
            return { color: p[0].trim(), size: p[1].trim(), qty: +p[2] || 0 };
        }).filter(Boolean);
    }
    function enhanceProduct() {
        var art = document.querySelector('#product-box article.pd'); if (!art || art.dataset.idea) return;
        art.dataset.idea = '1';
        var id = art.dataset.id, list = products(), p = list.filter(function (x) { return x.id === id; })[0] || {}, m = meta(id);
        var seen = rd('boda_seen', []); seen = [id].concat(seen.filter(function (x) { return x !== id; })).slice(0, 8); wr('boda_seen', seen);
        var media = art.querySelector('.pd-media img');
        var imgs = [p.img].concat(p.gallery || [], m.gallery || []).filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; });
        if (media && imgs.length > 1) {
            var row = document.createElement('div'); row.className = 'idea-row';
            imgs.forEach(function (src) {
                var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<img src="' + esc(src) + '" alt="" width="54" height="40" style="object-fit:cover;border-radius:6px">';
                b.onclick = function () { media.src = src; }; row.appendChild(b);
            });
            media.after(row);
        }
        if (media) media.style.cursor = 'zoom-in', media.onclick = function () {
            var z = document.createElement('div'); z.className = 'idea-zoom'; z.innerHTML = '<img src="' + esc(media.src) + '" alt="">';
            z.onclick = function () { z.remove(); }; document.body.appendChild(z);
        };
        var colors = p.colors || [], sizes = p.sizes || [], vars = variantsOf(m);
        var pick = { id: id, color: '', size: '', need: !!(colors.length || sizes.length), ok: !(colors.length || sizes.length), left: null, msg: 'اختار اللون والمقاس الأول' };
        function left() {
            if (!vars.length) return null;
            return vars.filter(function (v) { return (!pick.color || v.color === pick.color) && (!pick.size || v.size === pick.size); }).reduce(function (n, v) { return n + v.qty; }, 0);
        }
        function chips(title, values, key) {
            if (!values.length) return;
            var box = document.createElement('div'); box.className = 'idea-row'; box.innerHTML = '<b>' + title + '</b>';
            values.forEach(function (v) {
                var b = document.createElement('button'); b.type = 'button'; b.className = 'idea-chip'; b.textContent = v;
                b.onclick = function () {
                    pick[key] = pick[key] === v ? '' : v;
                    box.querySelectorAll('.idea-chip').forEach(function (n) { n.classList.toggle('on', n.textContent === pick[key]); });
                    sync();
                };
                box.appendChild(b);
            });
            art.querySelector('.pd-body').insertBefore(box, art.querySelector('.card-actions'));
        }
        function sync() {
            pick.ok = (!colors.length || pick.color) && (!sizes.length || pick.size);
            pick.left = left();
            window.BODA_PICK = pick;
            var st = art.querySelector('.pd-status');
            if (st && pick.left === 0) st.textContent = '● التركيبة دي غير متوفرة';
        }
        chips('اللون', colors, 'color'); chips('المقاس', sizes, 'size'); sync();
        if (m.ends) {
            var end = new Date(m.ends).getTime(), hold = document.createElement('p');
            hold.className = 'pd-status'; art.querySelector('.pd-body').prepend(hold);
            (function tick() {
                var leftMs = end - Date.now();
                if (leftMs <= 0) { hold.textContent = 'العرض خلّص'; return; }
                var h = Math.floor(leftMs / 36e5), m2 = Math.floor(leftMs / 6e4) % 60;
                hold.textContent = 'العرض ينتهي خلال ' + h + ' س ' + m2 + ' د';
                setTimeout(tick, 30000);
            })();
        }
        if (m.restock && p.stock === false) {
            var r = document.createElement('p'); r.textContent = 'متوقع يرجع: ' + m.restock; art.querySelector('.pd-desc').after(r);
        }
        var tools = document.createElement('div'); tools.className = 'idea-row';
        function btn(label, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'idea-chip'; b.textContent = label; b.onclick = fn; tools.appendChild(b); }
        btn('مشاركة الرابط', function () { var u = location.href; if (navigator.clipboard) navigator.clipboard.writeText(u); toast('تم نسخ الرابط'); });
        btn('قارن', function () {
            var c = rd('boda_compare', []).filter(function (x) { return x !== id; });
            var rows = list.filter(function (x) { return c.indexOf(x.id) > -1; });
            if (rows.some(function (x) { return x.cat !== p.cat; })) { toast('المقارنة تكون من نفس القسم'); return; }
            c.push(id); wr('boda_compare', c.slice(-3)); drawCompare();
        });
        var guide = (ideas().guides || {})[p.cat];
        if (guide) btn('دليل المقاسات', function () { alert(guide); });
        var docs = rd('boda_docs', []).filter(function (d) { return d && d.active !== false && String(d.product) === id && d.link; });
        if (docs[0]) btn('تحميل الضمان', function () { window.open(docs[0].link, '_blank'); });
        art.querySelector('.card-actions').before(tools);
        var withIds = String(m.with || '').split(/[,\s]+/).filter(Boolean);
        var bought = list.filter(function (x) { return withIds.indexOf(x.id) > -1; });
        var recent = list.filter(function (x) { return seen.indexOf(x.id) > -1 && x.id !== id; }).slice(0, 4);
        var extra = document.createElement('div');
        function cards(title, rows) {
            if (!rows.length) return '';
            return '<div class="idea-box"><h3>' + title + '</h3><div class="idea-row">' + rows.map(function (x) {
                return '<a href="index.html?page=product&id=' + encodeURIComponent(x.id) + '">' + esc(x.name) + ' — $' + x.price + '</a>';
            }).join('') + '</div></div>';
        }
        var qa = rd('boda_qa', []).filter(function (q) { return q.product === id; });
        extra.innerHTML = cards('يُشترى معه', bought) + cards('شوهد مؤخرًا', recent) +
            '<div class="idea-box"><h3>سؤال وجواب</h3>' + (qa.length ? qa.map(function (q) { return '<p><b>' + esc(q.q) + '</b>' + (q.a ? '<br>المتجر: ' + esc(q.a) : '<br><small>بانتظار الرد</small>') + '</p>'; }).join('') : '<p>مفيش أسئلة لسه.</p>') +
            '<form id="idea-qa"><input name="q" required placeholder="اكتب سؤالك" style="width:100%;padding:8px"><button type="submit">إرسال</button></form></div>';
        art.after(extra);
        var qf = document.getElementById('idea-qa');
        if (qf) qf.onsubmit = function (e) {
            e.preventDefault();
            var all = rd('boda_qa', []); all.unshift({ id: 'q' + Date.now(), product: id, q: qf.q.value.trim(), a: '', time: Date.now() });
            wr('boda_qa', all); qf.reset(); toast('السؤال اتبعت');
        };
        if (!window.__ideaCart && typeof addToCart === 'function') {
            window.__ideaCart = true;
            var add0 = addToCart, buy0 = buyNow;
            function dress(it) {
                var pk = window.BODA_PICK; if (!pk || pk.id !== it.id) return it;
                if (pk.need && !pk.ok) { toast(pk.msg); return null; }
                if (pk.left === 0) { toast('التركيبة دي خلصت'); return null; }
                return Object.assign({}, it, { color: pk.color, size: pk.size, extras: [pk.color, pk.size].filter(Boolean), maxQty: pk.left || 0 });
            }
            addToCart = function (it) { var n = dress(it); if (n) add0(n); };
            buyNow = function (it) { var n = dress(it); if (n) buy0(n); };
        }
    }
    function drawCompare() {
        var old = document.getElementById('idea-compare'); if (old) old.remove();
        var ids = rd('boda_compare', []), rows = products().filter(function (p) { return ids.indexOf(p.id) > -1; });
        if (rows.length < 2) return;
        var bar = document.createElement('div'); bar.id = 'idea-compare'; bar.className = 'idea-bar';
        bar.innerHTML = '<table style="width:100%;border-collapse:collapse"><tr><th>المنتج</th>' + rows.map(function (p) { return '<td>' + esc(p.name) + '</td>'; }).join('') + '</tr><tr><th>السعر</th>' + rows.map(function (p) { return '<td>$' + p.price + '</td>'; }).join('') + '</tr><tr><th>الضمان</th>' + rows.map(function (p) { return '<td>' + esc(p.warranty || '—') + '</td>'; }).join('') + '</tr><tr><th>المواصفات</th>' + rows.map(function (p) { return '<td>' + esc((p.features || []).slice(0, 3).join('، ') || '—') + '</td>'; }).join('') + '</tr></table>';
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'مسح'; b.onclick = function () { wr('boda_compare', []); bar.remove(); };
        bar.appendChild(b); document.body.appendChild(bar);
    }
    document.addEventListener('DOMContentLoaded', function () {
        css();
        if (window.BODA_ADMIN) return;
        drawCompare();
        reorderHome();
        var n = 0, t = setInterval(function () {
            if (document.querySelector('#product-box article.pd')) { enhanceProduct(); clearInterval(t); }
            if (document.getElementById('auth-form')) armOtp();
            if (++n > 40) clearInterval(t);
        }, 200);
    });
    function reorderHome() {
        if (!document.body.classList.contains('home')) return;
        var order = String(ideas().blocks || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        if (!order.length) return;
        var main = document.querySelector('main'); if (!main) return;
        var map = {};
        [].forEach.call(main.children, function (sec) {
            if (sec.id === 'new-arrivals') map.new = sec;
            else if (/Special Offers|عروض/.test((sec.textContent || '').slice(0, 120))) map.offers = sec;
            else if (!map.featured && sec.querySelector && sec.querySelector('.product-grid')) map.featured = sec;
        });
        var nodes = order.map(function (k) { return map[k]; }).filter(Boolean);
        if (!nodes.length) return;
        var kids = [].slice.call(main.children);
        var idx = Math.min.apply(null, nodes.map(function (n) { return kids.indexOf(n); }));
        var spot = document.createElement('div');
        main.insertBefore(spot, main.children[idx] || null);
        nodes.forEach(function (n) { main.insertBefore(n, spot); });
        spot.remove();
    }
    function armOtp() {
        var si = document.getElementById('auth-form'); if (!si || si.dataset.otp) return;
        si.dataset.otp = '1';
        var box = document.createElement('div'); box.className = 'idea-box';
        box.innerHTML = '<h3>دخول بكود</h3><p>اكتب الإيميل أو الموبايل، ثم اطلب كود. مفيش خط رسائل متصل، فالكود يظهر هنا.</p><button type="button" id="otp-send">اطلب كود</button><input id="otp-code" placeholder="الكود" style="margin:8px"><button type="button" id="otp-go">دخول</button><p id="otp-msg"></p>';
        si.after(box);
        document.getElementById('otp-send').onclick = function () {
            var id = (si.login.value || '').trim().toLowerCase();
            var acc = {}; try { acc = JSON.parse(localStorage.getItem('boda_accounts') || '{}'); } catch (e) { }
            if (!acc[id]) { document.getElementById('otp-msg').textContent = 'مفيش حساب بالبيان ده.'; return; }
            var code = String(Math.floor(100000 + Math.random() * 900000));
            sessionStorage.setItem('boda_otp', JSON.stringify({ id: id, code: code, exp: Date.now() + 300000 }));
            document.getElementById('otp-msg').textContent = 'الكود: ' + code;
        };
        document.getElementById('otp-go').onclick = function () {
            var pack = {}; try { pack = JSON.parse(sessionStorage.getItem('boda_otp') || '{}'); } catch (e) { }
            var id = (si.login.value || '').trim().toLowerCase();
            var code = document.getElementById('otp-code').value.trim();
            if (!pack.code || pack.exp < Date.now() || pack.id !== id || pack.code !== code) { document.getElementById('otp-msg').textContent = 'الكود غلط أو خلّص.'; return; }
            var acc = {}; try { acc = JSON.parse(localStorage.getItem('boda_accounts') || '{}'); } catch (e2) { }
            if (acc[id] && acc[id].blocked) { document.getElementById('otp-msg').textContent = 'الحساب مقفول.'; return; }
            var st = {}; try { st = JSON.parse(localStorage.getItem('boda_cust_status') || '{}'); } catch (e3) { }
            if (st[id] && st[id].blocked) { document.getElementById('otp-msg').textContent = 'الحساب مقفول.'; return; }
            localStorage.setItem('boda_user', JSON.stringify({ name: acc[id].name, email: id }));
            sessionStorage.removeItem('boda_otp');
            location.href = 'index.html?page=home';
        };
    }
})();
