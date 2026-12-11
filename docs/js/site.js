/* Phyto Sense: nav, hero entrance, reveals, scroll-scrubbed statement, count-ups,
   image parallax, draggable reel, crop explorer, compare toggle. */
(function () {
  var doc = document.documentElement;
  var motion = doc.classList.contains('motion');
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var vh = window.innerHeight;

  /* ---------- Nav: solid after scroll, hides on scroll down ---------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('navMenu');
  var bar = document.querySelector('.progress');
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setOpen(false); });
  }

  /* ---------- Hero entrance ---------- */
  var hero = document.getElementById('hero');
  var title = document.querySelector('[data-split]');
  if (motion && title) {
    var text = title.textContent.trim();
    title.setAttribute('aria-label', text);
    title.innerHTML = text.split(/\s+/).map(function (w, k) {
      return '<span class="w" aria-hidden="true"><span style="transition-delay:' + (120 + k * 65) + 'ms">' + w + '</span></span>';
    }).join(' ');
    $('.reel__item', hero).forEach(function (el, k) { el.style.transitionDelay = (1100 + k * 120) + 'ms'; });
  }
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-ready'); }); });

  /* ---------- Count-up for "30+", "8–10x", "₹15–20L", "4 yrs" ---------- */
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var orig = el.textContent;
    var parts = orig.split(/(\d+(?:\.\d+)?)/);
    if (!motion || parts.length < 2) return;
    var t0 = null, dur = 1500;
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = parts.map(function (s, k) {
        if (k % 2 === 0) return s;
        var dec = (s.split('.')[1] || '').length;
        return (parseFloat(s) * e).toFixed(dec);
      }).join('');
      if (p < 1) requestAnimationFrame(frame); else el.textContent = orig;
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Reveal on scroll ---------- */
  var targets = $('[data-reveal], [data-clip], .figures');
  if ('IntersectionObserver' in window && motion) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $('[data-count]', en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    targets.forEach(function (el, k) {
      var sib = el.parentNode ? $('[data-reveal]', el.parentNode).indexOf(el) : 0;
      if (el.matches('.steps li, .figures--dark > div, .acc')) el.style.transitionDelay = (Math.max(0, sib) % 4) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Statement: words darken as you scroll ---------- */
  var st = document.querySelector('[data-scrub]');
  var words = [];
  if (st && motion) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map(function (w) { return '<span class="sw">' + w + '</span>'; }).join(' ');
    words = $('.sw', st);
  }

  /* ---------- Scroll-linked updates ---------- */
  var pImgs = $('.case__media img');
  var lastY = window.scrollY, ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY;
    var max = doc.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (nav) {
      nav.classList.toggle('is-solid', y > 20);
      if (!nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', y > lastY && y > vh * 0.6);
    }
    lastY = y;
    if (!motion) return;
    if (words.length) {
      var r = st.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var n = Math.round(p * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n);
    }
    for (var k = 0; k < pImgs.length; k++) {
      var b = pImgs[k].parentNode.getBoundingClientRect();
      if (b.bottom < -50 || b.top > vh + 50) continue;
      var c = (b.top + b.height / 2 - vh / 2) / (vh / 2 + b.height / 2);
      pImgs[k].style.setProperty('--py', (c * -5).toFixed(2) + '%');
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); });
  update();

  /* ---------- Draggable media reel ---------- */
  $('[data-drag]').forEach(function (reel) {
    var down = false, x0 = 0, s0 = 0, moved = 0;
    reel.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0; x0 = e.clientX; s0 = reel.scrollLeft; reel.classList.add('is-drag');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      moved = Math.abs(e.clientX - x0);
      reel.scrollLeft = s0 - (e.clientX - x0);
    });
    window.addEventListener('pointerup', function () { down = false; reel.classList.remove('is-drag'); });
  });

  /* ---------- Crop explorer: tabs + photos ---------- */
  var tabs = $('.crops__list [role=tab]');
  function showCrop(i) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (on && panel.hidden) {
        panel.hidden = false;
        panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
      } else if (!on) panel.hidden = true;
    });
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { showCrop(k); });
    t.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) showCrop(k); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = (k + d + tabs.length) % tabs.length;
      showCrop(n); tabs[n].focus();
    });
  });
  $('.crop').forEach(function (panel) {
    var photos = $('.crop__photo', panel), thumbs = $('.crop__thumbs button', panel), cur = 0;
    function show(i) {
      cur = i;
      photos.forEach(function (p, k) { p.classList.toggle('is-on', k === i); });
      thumbs.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    thumbs.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
    if (photos.length > 1 && motion) {
      setInterval(function () { if (!panel.hidden && !document.hidden) show((cur + 1) % photos.length); }, 3600);
    }
  });

  /* ---------- Polyhouse vs open field toggle ---------- */
  $('.compare').forEach(function (box) {
    var btns = $('.compare__tabs button', box);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.dataset.side === 'open';
        box.classList.toggle('is-open', open);
        btns.forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      });
    });
  });
})();
