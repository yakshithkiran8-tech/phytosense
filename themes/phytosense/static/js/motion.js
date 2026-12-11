/* Scroll animations: hero entrance + parallax, scroll progress, reveal-on-scroll,
   image parallax, and number count-ups. Off entirely for prefers-reduced-motion. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;

  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var vh = window.innerHeight;

  /* ---------- Progress bar ---------- */
  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  /* ---------- Count-up for figures like "30+", "8–10x", "₹15–20L" ---------- */
  function countUp(el, dur) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    var text = el.textContent;
    var parts = text.split(/(\d+(?:\.\d+)?)/);
    if (parts.length < 2) return;
    var t0 = null;
    el.style.minWidth = el.offsetWidth + 'px';
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = parts.map(function (s, k) {
        if (k % 2 === 0) return s;
        var n = parseFloat(s), dec = (s.split('.')[1] || '').length;
        return (n * e).toFixed(dec);
      }).join('');
      if (p < 1) requestAnimationFrame(frame); else el.textContent = text;
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Hero entrance ---------- */
  var hero = document.querySelector('.hero');
  var h1 = hero && hero.querySelector('h1');
  if (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute('aria-label', h1.textContent.trim());
    h1.innerHTML = words.map(function (w, k) {
      return '<span class="w" aria-hidden="true"><span style="transition-delay:' + (260 + k * 70) + 'ms">' + w + '</span></span>';
    }).join(' ');
  }
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('is-in'); });
    });
    setTimeout(function () { $('.stats dt', hero).forEach(function (d) { countUp(d, 1600); }); }, 1100);
  }

  /* ---------- Mark elements to reveal ---------- */
  function mark(sel, kind, stagger) {
    $(sel).forEach(function (el) {
      el.setAttribute('data-reveal', kind || 'up');
      if (stagger) {
        Array.prototype.forEach.call(el.children, function (c, k) {
          c.style.transitionDelay = (k * stagger) + 'ms';
        });
      }
    });
  }
  mark('.section__head');
  mark('.split__text', 'up');
  mark('.split__media', 'clip');
  mark('.vertical__media', 'clip');
  mark('.vertical__body', 'side');
  mark('.tech ol', 'list', 110);
  mark('.tiles', 'list', 90);
  mark('.compare tbody', 'list', 80);
  mark('.why__label', 'up');
  mark('.why__note', 'up');
  mark('.slider', 'up');
  mark('.milestones', 'list', 120);
  mark('.principles__col', 'up');
  mark('.footer .wrap > *', 'up');

  var counters = $('.tiles strong, .milestones dt');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-in');
        $('.tiles strong, .milestones dt', el).forEach(function (c) { countUp(c, 1400); });
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    $('[data-reveal]').forEach(function (el) { io.observe(el); });
  } else {
    $('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
    counters.forEach(function (c) { c.dataset.counted = '1'; });
  }

  /* ---------- Scroll-linked: hero parallax, image parallax, progress ---------- */
  var video = hero && (hero.querySelector('.hero__video') || hero);
  var heroBody = hero && hero.querySelector('.hero__body');
  var pImgs = $('.vertical__media img, .split__media img');
  pImgs.forEach(function (im) { im.classList.add('px'); });
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY;
    var docH = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (docH > 0 ? Math.min(1, y / docH) : 0) + ')';

    if (hero && y < vh * 1.2) {
      var h = hero.offsetHeight || vh;
      var p = Math.min(1, y / h);
      if (video && video !== hero) video.style.transform = 'translate3d(0,' + (y * 0.35) + 'px,0) scale(' + (1.04 + p * 0.08) + ')';
      if (heroBody) {
        heroBody.style.transform = 'translate3d(0,' + (y * -0.12) + 'px,0)';
        heroBody.style.opacity = String(Math.max(0, 1 - p * 1.4));
      }
    }

    for (var k = 0; k < pImgs.length; k++) {
      var r = pImgs[k].parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      var c = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); /* -1..1 */
      pImgs[k].style.setProperty('--py', (c * -6).toFixed(2) + '%');
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); });
  update();
})();
