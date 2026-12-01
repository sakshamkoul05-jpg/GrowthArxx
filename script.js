// Loader counter
(function () {
  var loader = document.getElementById('loader');
  var count = document.getElementById('loaderCount');
  var n = 0;
  var tick = setInterval(function () {
    n += Math.floor(Math.random() * 14) + 6;
    if (n >= 100) { n = 100; clearInterval(tick); setTimeout(finish, 120); }
    if (count) count.textContent = n;
  }, 70);
  function finish() {
    if (loader) {
      loader.classList.add('done');
      setTimeout(function () { loader.remove(); }, 900);
    }
  }
  // Safety: never trap the user behind the loader
  setTimeout(finish, 2500);
})();

// Header state
var header = document.getElementById('siteHeader');
window.addEventListener('scroll', function () {
  header.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

// Overlay menu
var menuBtn = document.getElementById('menuBtn');
var overlay = document.getElementById('overlayMenu');
menuBtn.addEventListener('click', function () {
  var open = overlay.classList.toggle('open');
  menuBtn.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  overlay.setAttribute('aria-hidden', !open);
  document.body.style.overflow = open ? 'hidden' : '';
});
overlay.querySelectorAll('a').forEach(function (a) {
  a.addEventListener('click', function () {
    overlay.classList.remove('open');
    menuBtn.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Scroll reveals
var io = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

// Animated counters
function animateCount(el) {
  var target = parseFloat(el.getAttribute('data-count'));
  var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
  var suffix = el.getAttribute('data-suffix') || '';
  var start = null, dur = 1400;
  function step(ts) {
    if (!start) start = ts;
    var p = Math.min((ts - start) / dur, 1);
    var eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(decimals) + (p === 1 ? suffix : '');
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
var cio = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
  });
}, { threshold: 0.4 });
document.querySelectorAll('.stat-num').forEach(function (el) { cio.observe(el); });
