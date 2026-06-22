/* Play Date — site behaviors.
   Hand-written, dependency-free replacement for the design-clay preview runtime.
   Covers: style-hover/active/focus, scroll reveals, scroll-progress brush,
   hero paint-trail + parallax doodles, and the mailto contact form. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- helpers --------------------------------------------------------------
  function parseStyle(str) {
    var out = {};
    (str || '').split(';').forEach(function (pair) {
      var i = pair.indexOf(':');
      if (i < 1) return;
      var k = pair.slice(0, i).trim();
      var v = pair.slice(i + 1).trim();
      if (k) out[k] = v;
    });
    return out;
  }

  // ---- style-hover / style-active / style-focus -----------------------------
  // Mirrors the design runtime: merge the declared styles in on the "on" event,
  // restore the element's prior inline values on the "off" event.
  function bindStateStyles() {
    document.querySelectorAll('[style-hover],[style-active],[style-focus]').forEach(function (el) {
      bind(el, 'style-hover', ['mouseenter'], ['mouseleave']);
      bind(el, 'style-active', ['mousedown', 'touchstart'], ['mouseup', 'mouseleave', 'touchend', 'touchcancel']);
      bind(el, 'style-focus', ['focus'], ['blur']);
    });
  }
  function bind(el, attr, onEvents, offEvents) {
    var decl = el.getAttribute(attr);
    if (!decl) return;
    var props = parseStyle(decl);
    var saved = {};
    function on() {
      for (var k in props) {
        saved[k] = el.style.getPropertyValue(k);
        var imp = /!important$/.test(props[k]);
        el.style.setProperty(k, props[k].replace(/\s*!important$/, ''), imp ? 'important' : '');
      }
    }
    function off() {
      for (var k in props) {
        if (saved[k]) el.style.setProperty(k, saved[k]);
        else el.style.removeProperty(k);
      }
    }
    onEvents.forEach(function (e) { el.addEventListener(e, on, { passive: true }); });
    offEvents.forEach(function (e) { el.addEventListener(e, off, { passive: true }); });
  }

  // ---- scroll reveals -------------------------------------------------------
  function setupReveals() {
    var nodes = document.querySelectorAll('[data-reveal]');
    if (reduceMotion || !('IntersectionObserver' in window) || !document.body.animate) {
      nodes.forEach(function (el) { el.style.opacity = '1'; });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseFloat(el.getAttribute('data-reveal-delay') || '0');
        var dir = el.getAttribute('data-reveal') || 'up';
        var baseT = el.style.transform && el.style.transform !== 'none' ? el.style.transform + ' ' : '';
        var fromMap = { up: 'translateY(34px)', left: 'translateX(-44px)', right: 'translateX(44px)', pop: 'scale(.88)' };
        var from = fromMap[dir] || 'translateY(34px)';
        var anim = el.animate(
          [
            { opacity: 0, transform: baseT + from, filter: 'blur(7px)' },
            { opacity: 1, transform: baseT || 'none', filter: 'blur(0px)' }
          ],
          { duration: 950, delay: delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }
        );
        anim.onfinish = function () { el.style.opacity = '1'; anim.cancel(); };
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    var scan = function () { nodes.forEach(function (el) { io.observe(el); }); };
    requestAnimationFrame(scan);
    setTimeout(scan, 600);
  }

  // ---- scroll-progress brush ------------------------------------------------
  function setupProgress() {
    var el = document.getElementById('scroll-progress');
    if (!el) return;
    var onScroll = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      el.style.width = (p * 100).toFixed(2) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---- hero parallax doodles + paint trail ----------------------------------
  function setupHeroMotion() {
    if (reduceMotion) return;
    var hero = document.querySelector('[data-hero]');
    var canvas = document.getElementById('paint-canvas');
    var mouse = { x: 0, y: 0 };
    var targets = null;
    var dabs = [];
    var palette = ['#C95D38', '#DFA32F', '#56897F', '#C97B6E'];
    var lastDab = 0;

    window.addEventListener('mousemove', function (e) {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
      if (!hero || !canvas) return;
      var r = hero.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom && e.clientX >= r.left && e.clientX <= r.right) {
        var now = performance.now();
        if (now - lastDab > 28) {
          lastDab = now;
          dabs.push({
            x: e.clientX - r.left + (Math.random() - 0.5) * 6,
            y: e.clientY - r.top + (Math.random() - 0.5) * 6,
            r: 3 + Math.random() * 6,
            color: palette[Math.floor(Math.random() * 4)],
            life: 1
          });
          if (dabs.length > 90) dabs.shift();
        }
      }
    }, { passive: true });

    function loop() {
      if (!targets) {
        targets = [].slice.call(document.querySelectorAll('[data-depth]')).map(function (el) {
          return { el: el, d: parseFloat(el.dataset.depth), x: 0, y: 0 };
        });
      }
      targets.forEach(function (t) {
        var tx = mouse.x * t.d, ty = mouse.y * t.d;
        t.x += (tx - t.x) * 0.06;
        t.y += (ty - t.y) * 0.06;
        t.el.style.translate = t.x.toFixed(2) + 'px ' + t.y.toFixed(2) + 'px';
      });
      if (canvas && hero) {
        var r = hero.getBoundingClientRect();
        if (canvas.width !== Math.round(r.width) || canvas.height !== Math.round(r.height)) {
          canvas.width = Math.round(r.width);
          canvas.height = Math.round(r.height);
        }
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        dabs.forEach(function (d) {
          d.life -= 0.014;
          if (d.life <= 0) return;
          ctx.globalAlpha = Math.max(0, d.life) * 0.55;
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y, d.r * (1.6 - d.life * 0.6), d.r * (1.3 - d.life * 0.3), d.x % 3, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        dabs = dabs.filter(function (d) { return d.life > 0; });
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // ---- contact form (assembles a mailto, never posts anywhere) --------------
  var EMAIL_USER = 'priyanka';
  var EMAIL_DOMAIN = 'playdateburlington.ca';
  function email() { return EMAIL_USER + '@' + EMAIL_DOMAIN; }

  function setupEmailLinks() {
    document.querySelectorAll('[data-email-link]').forEach(function (a) {
      a.setAttribute('href', 'mailto:' + email());
    });
    document.querySelectorAll('[data-email-text]').forEach(function (s) {
      s.textContent = email();
    });
  }

  function setupForm() {
    var form = document.getElementById('enquiry-form');
    var formPanel = document.querySelector('[data-panel="form"]');
    var sentPanel = document.querySelector('[data-panel="sent"]');
    if (!form || !formPanel || !sentPanel) return;

    function val(id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : '';
    }
    function showForm() { formPanel.style.display = ''; sentPanel.style.display = 'none'; }
    function showSent() { formPanel.style.display = 'none'; sentPanel.style.display = ''; }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = val('f-name'), em = val('f-email'), phone = val('f-phone');
      var age = val('f-age'), interest = val('f-interest') || 'Summer Art Camp', msg = val('f-msg');
      var subject = 'Play Date enquiry — ' + interest + (name ? ' (' + name + ')' : '');
      var body = [
        'Hi Priyanka,', '',
        'I would love to hear more about: ' + interest, '',
        "Parent's name: " + name,
        'Email: ' + em,
        phone ? 'Phone: ' + phone : null,
        age ? "Child's age: " + age : null,
        msg ? 'Message: ' + msg : null,
        '', 'Thank you!'
      ].filter(function (l) { return l !== null; }).join('\n');
      var href = 'mailto:' + email() + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      var sentName = sentPanel.querySelector('[data-sent-name]');
      if (sentName) sentName.textContent = name.split(' ')[0] || 'friend';
      var mailtoLink = sentPanel.querySelector('[data-mailto-link]');
      if (mailtoLink) mailtoLink.setAttribute('href', href);
      showSent();
      sentPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    function setInterest(v) {
      var sel = document.getElementById('f-interest');
      if (sel) sel.value = v;
      if (sentPanel.style.display !== 'none') showForm();
    }

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'pick-summer') setInterest('Summer Art Camp');
      else if (action === 'pick-after-school') setInterest('After School Program');
      else if (action === 'reset-form') showForm();
    });
  }

  // ---- init -----------------------------------------------------------------
  function init() {
    bindStateStyles();
    setupReveals();
    setupProgress();
    setupHeroMotion();
    setupEmailLinks();
    setupForm();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
