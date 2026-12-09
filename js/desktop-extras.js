// ============================================================
// KenOS desktop extras
//  1. Live wallpaper: drifting node network + aurora that follows
//     the cursor and is tinted by the visitor's time of day
//  2. Start menu (taskbar "ken@kenos" / app-grid buttons)
//  3. "Now building" widget: latest pushed GitHub repo + commit
// ============================================================
(function () {
  'use strict';

  const desktop = document.getElementById('desktopArea');
  if (!desktop) return;

  const reduceMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopMode = () => document.body.classList.contains('layout-desktop');

  // ---------- time of day ----------
  function dayPhase(date) {
    const h = (date || new Date()).getHours();
    if (h >= 5 && h < 8) return { name: 'dawn', greet: 'Good morning', a: [255, 140, 170], b: [255, 196, 120], node: [255, 200, 190] };
    if (h >= 8 && h < 12) return { name: 'morning', greet: 'Good morning', a: [0, 212, 255], b: [0, 255, 170], node: [120, 230, 255] };
    if (h >= 12 && h < 17) return { name: 'day', greet: 'Good afternoon', a: [0, 212, 255], b: [80, 140, 255], node: [120, 230, 255] };
    if (h >= 17 && h < 21) return { name: 'dusk', greet: 'Good evening', a: [255, 107, 107], b: [167, 139, 250], node: [255, 190, 200] };
    return { name: 'night', greet: 'Good evening', a: [110, 90, 255], b: [0, 160, 255], node: [170, 180, 255] };
  }
  document.body.dataset.dayPhase = dayPhase().name;

  // ============================================================
  // 1. LIVE WALLPAPER
  // ============================================================
  (function wallpaper() {
    const canvas = document.createElement('canvas');
    canvas.className = 'kenos-wallpaper';
    canvas.setAttribute('aria-hidden', 'true');
    desktop.insertBefore(canvas, desktop.firstChild);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let nodes = [];
    let phase = dayPhase();
    const mouse = { x: -9999, y: -9999, tx: 0.5, ty: 0.5, px: 0.5, py: 0.5 };
    let running = false;
    let last = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = desktop.clientWidth;
      h = desktop.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.max(24, Math.min(90, Math.round((w * h) / 17000)));
      while (nodes.length < target) nodes.push(makeNode());
      nodes.length = target;
      if (!running) draw(performance.now(), 0);
    }

    function makeNode() {
      const speed = 0.06 + Math.random() * 0.12;
      const angle = Math.random() * Math.PI * 2;
      return {
        x: Math.random() * (w || 1200),
        y: Math.random() * (h || 800),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 0.8 + Math.random() * 1.6,
        tw: Math.random() * Math.PI * 2
      };
    }

    const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';

    function draw(now, dt) {
      ctx.clearRect(0, 0, w, h);
      // Reduced motion: a slow, calm drift with no cursor effects (never a frozen screen)
      const calm = reduceMotion();
      const speed = calm ? 0.35 : 1;

      // Cursor parallax, eased
      mouse.px += (mouse.tx - mouse.px) * 0.04;
      mouse.py += (mouse.ty - mouse.py) * 0.04;
      const t = now / 1000;

      // Aurora blobs
      const blobs = [
        { x: 0.25 + Math.sin(t * 0.07) * 0.08, y: 0.35 + Math.cos(t * 0.05) * 0.08, r: 0.55, c: phase.a, a: 0.17, p: 30 },
        { x: 0.78 + Math.cos(t * 0.06) * 0.07, y: 0.70 + Math.sin(t * 0.08) * 0.06, r: 0.50, c: phase.b, a: 0.13, p: -24 },
        { x: 0.55 + Math.sin(t * 0.04) * 0.10, y: 0.10 + Math.cos(t * 0.06) * 0.05, r: 0.35, c: phase.a, a: 0.08, p: 16 }
      ];
      blobs.forEach(b => {
        const cx = b.x * w + (mouse.px - 0.5) * b.p;
        const cy = b.y * h + (mouse.py - 0.5) * b.p;
        const rad = b.r * Math.max(w, h);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, rgba(b.c, b.a));
        g.addColorStop(1, rgba(b.c, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // Nodes
      const step = (Math.min(dt, 50) / 16.67) * speed;
      const linkDist = 140;
      const mouseDist = calm ? 0 : 170;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * step;
        n.y += n.vy * step;
        if (n.x < -10) n.x = w + 10; else if (n.x > w + 10) n.x = -10;
        if (n.y < -10) n.y = h + 10; else if (n.y > h + 10) n.y = -10;

        // Gentle push away from the cursor
        const mdx = n.x - mouse.x, mdy = n.y - mouse.y;
        const md = Math.hypot(mdx, mdy);
        if (md < mouseDist && md > 0.1) {
          const f = (1 - md / mouseDist) * 0.6 * step;
          n.x += (mdx / md) * f;
          n.y += (mdy / md) * f;
        }
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDist * linkDist) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.26;
            ctx.strokeStyle = rgba(phase.node, alpha.toFixed(3));
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // Lines to the cursor
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < mouseDist) {
          ctx.strokeStyle = rgba(phase.a, ((1 - md / mouseDist) * 0.35).toFixed(3));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const twinkle = calm ? 0.6 : 0.55 + Math.sin(t * 1.3 + n.tw) * 0.3;
        ctx.fillStyle = rgba(phase.node, twinkle.toFixed(3));
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function active() {
      return !document.hidden && isDesktopMode() && desktop.offsetParent !== null;
    }

    function loop(now) {
      if (!running) return;
      if (!active()) { running = false; return; }
      draw(now, last ? now - last : 16);
      last = now;
      requestAnimationFrame(loop);
    }

    function start() {
      if (running || !active()) return;
      running = true;
      last = 0;
      requestAnimationFrame(loop);
    }

    window.addEventListener('pointermove', e => {
      const rect = desktop.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = e.clientY / window.innerHeight;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });
    document.addEventListener('visibilitychange', start);
    // Mode switches toggle body classes: restart when the desktop comes back
    new MutationObserver(() => { resize(); start(); })
      .observe(document.body, { attributes: true, attributeFilter: ['class'] });
    // Re-tint as the hour changes
    setInterval(() => {
      phase = dayPhase();
      document.body.dataset.dayPhase = phase.name;
    }, 60 * 1000);

    resize();
    start();
  })();

  // ============================================================
  // 2. START MENU
  // ============================================================
  (function startMenu() {
    const pills = Array.from(document.querySelectorAll('#taskbar .finder-pill'));
    if (!pills.length) return;

    const txt = sel => {
      const el = document.querySelector(sel);
      return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
    };
    const hrefOf = word => {
      const icon = Array.from(document.querySelectorAll('.desktop-icon[data-href]'))
        .find(i => i.textContent.includes(word));
      return icon ? icon.dataset.href : null;
    };

    const apps = [
      { id: 'experienceIcon', label: 'Experience', icon: 'fas fa-briefcase', keys: 'work jobs career' },
      { id: 'projectsIcon', label: 'Projects', icon: 'fas fa-folder-open', keys: 'portfolio apps work' },
      { id: 'toolsIcon', label: 'Tools & Skills', icon: 'fas fa-tools', keys: 'stack tech languages' },
      { id: 'whoamiIcon', label: 'About Me', icon: 'fas fa-user-astronaut', keys: 'whoami profile bio' },
      { id: 'certificatesIcon', label: 'Certificates', icon: 'fas fa-certificate', keys: 'certs awards' },
      { id: 'contactIcon', label: 'Contact', icon: 'fas fa-envelope', keys: 'email hire message' },
      { id: 'terminalIcon', label: 'Terminal', icon: 'fas fa-terminal', keys: 'shell console cli kensh' },
      { href: hrefOf('github'), label: 'GitHub', icon: 'fab fa-github', keys: 'code repos', ext: true },
      { href: hrefOf('resume'), label: 'Resume', icon: 'fas fa-file-pdf', keys: 'cv pdf', ext: true }
    ].filter(a => a.id || a.href);

    const menu = document.createElement('div');
    menu.id = 'startMenu';
    menu.className = 'start-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Start menu');
    menu.hidden = true;
    menu.innerHTML =
      '<div class="sm-head">' +
        '<div class="sm-avatar"><i class="fas fa-user-astronaut"></i></div>' +
        '<div class="sm-who">' +
          '<div class="sm-greet"></div>' +
          '<div class="sm-name"></div>' +
          '<div class="sm-role"></div>' +
        '</div>' +
      '</div>' +
      '<label class="sm-search"><i class="fas fa-search"></i>' +
        '<input type="search" placeholder="Search apps…" aria-label="Search apps" autocomplete="off" spellcheck="false">' +
      '</label>' +
      '<div class="sm-section-label">Apps</div>' +
      '<div class="sm-grid" role="list"></div>' +
      '<div class="sm-empty" hidden>No apps match.</div>' +
      '<div class="sm-foot">' +
        '<button type="button" class="sm-act" data-act="web"><i class="fas fa-globe"></i><span>Web mode</span></button>' +
        '<button type="button" class="sm-act" data-act="reset"><i class="fas fa-undo-alt"></i><span>Tidy icons</span></button>' +
        '<button type="button" class="sm-act" data-act="sound"><i class="fas fa-volume-up"></i><span>Sound</span></button>' +
        '<button type="button" class="sm-act sm-power" data-act="restart"><i class="fas fa-power-off"></i><span>Restart</span></button>' +
      '</div>';
    document.body.appendChild(menu);

    menu.querySelector('.sm-name').textContent = txt('.hero-glow-text') || 'ken@kenos';
    menu.querySelector('.sm-role').textContent = txt('.hero-role span');

    const grid = menu.querySelector('.sm-grid');
    const search = menu.querySelector('.sm-search input');
    const empty = menu.querySelector('.sm-empty');

    apps.forEach((app, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sm-app';
      b.setAttribute('role', 'listitem');
      b.style.setProperty('--i', i);
      b.dataset.search = (app.label + ' ' + app.keys).toLowerCase();
      b.innerHTML = '<span class="sm-app-icon"><i class="' + app.icon + '"></i></span>' +
        '<span class="sm-app-label"></span>' + (app.ext ? '<i class="fas fa-external-link-alt sm-ext" aria-hidden="true"></i>' : '');
      b.querySelector('.sm-app-label').textContent = app.label;
      b.addEventListener('click', () => launch(app));
      grid.appendChild(b);
    });

    function launch(app) {
      close(false);
      if (app.href) {
        window.open(app.href, '_blank', 'noopener');
      } else if (window.KenOSWindows) {
        window.KenOSWindows.open(app.id);
      }
    }

    function filter() {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      grid.querySelectorAll('.sm-app').forEach(b => {
        const match = !q || b.dataset.search.includes(q);
        b.hidden = !match;
        if (match) shown++;
      });
      empty.hidden = shown > 0;
    }
    search.addEventListener('input', filter);
    search.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const first = grid.querySelector('.sm-app:not([hidden])');
        if (first) first.click();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const first = grid.querySelector('.sm-app:not([hidden])');
        if (first) first.focus();
      }
    });

    // Arrow keys move between app tiles (3 columns)
    grid.addEventListener('keydown', e => {
      const tiles = Array.from(grid.querySelectorAll('.sm-app:not([hidden])'));
      const i = tiles.indexOf(document.activeElement);
      if (i < 0) return;
      const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 };
      if (!(e.key in moves)) return;
      e.preventDefault();
      const next = i + moves[e.key];
      if (next < 0) search.focus();
      else if (tiles[next]) tiles[next].focus();
    });

    function renderSound() {
      const btn = menu.querySelector('[data-act="sound"]');
      const muted = window.KenOSSound && window.KenOSSound.muted;
      btn.querySelector('i').className = muted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
      btn.querySelector('span').textContent = muted ? 'Sound off' : 'Sound on';
    }
    document.addEventListener('kenos:mute', renderSound);

    menu.querySelector('.sm-foot').addEventListener('click', e => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'sound') {
        if (window.KenOSSound) window.KenOSSound.toggleMute();
        return;
      }
      close(false);
      if (act === 'web' && window.KenOSLayout) window.KenOSLayout.setMode('normal');
      if (act === 'reset') {
        const resetBtn = document.getElementById('resetIconsBtn');
        if (resetBtn) resetBtn.click();
      }
      if (act === 'restart') {
        if (window.KenOSSound) window.KenOSSound.bootExit();
        document.body.classList.add('kenos-restarting');
        setTimeout(() => location.reload(), 650);
      }
    });

    let lastTrigger = null;
    function open(trigger) {
      if (!menu.hidden) return;
      lastTrigger = trigger || pills[0];
      const phase = dayPhase();
      const now = new Date();
      menu.querySelector('.sm-greet').textContent =
        phase.greet + ' · ' + now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      renderSound();
      search.value = '';
      filter();
      menu.hidden = false;
      menu.classList.remove('is-closing');
      void menu.offsetWidth;
      menu.classList.add('is-open');
      pills.forEach(p => p.setAttribute('aria-expanded', 'true'));
      if (window.KenOSSound) window.KenOSSound.windowOpen();
      setTimeout(() => search.focus({ preventScroll: true }), 40);
    }

    function close(restoreFocus) {
      if (menu.hidden) return;
      menu.classList.remove('is-open');
      menu.classList.add('is-closing');
      pills.forEach(p => p.setAttribute('aria-expanded', 'false'));
      if (window.KenOSSound) window.KenOSSound.windowClose();
      setTimeout(() => {
        if (menu.classList.contains('is-closing')) {
          menu.hidden = true;
          menu.classList.remove('is-closing');
        }
      }, 180);
      if (restoreFocus !== false && lastTrigger) lastTrigger.focus({ preventScroll: true });
    }

    const toggle = trigger => (menu.hidden ? open(trigger) : close());

    // The "ken@kenos" pill and the app-grid pill both open the menu
    pills.forEach((pill, i) => {
      pill.classList.add('start-trigger');
      pill.setAttribute('role', 'button');
      pill.setAttribute('tabindex', '0');
      pill.setAttribute('aria-haspopup', 'dialog');
      pill.setAttribute('aria-expanded', 'false');
      pill.setAttribute('aria-controls', 'startMenu');
      pill.title = i === 0 ? 'Start menu' : 'All apps';
      if (i > 0) pill.setAttribute('aria-label', 'All apps');
      pill.addEventListener('click', e => { e.stopPropagation(); toggle(pill); });
      pill.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(pill); }
      });
    });

    // Close on outside click, and on Escape before the window manager sees it
    document.addEventListener('pointerdown', e => {
      if (menu.hidden) return;
      if (menu.contains(e.target) || pills.some(p => p.contains(e.target))) return;
      close(false);
    });
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !menu.hidden) {
        e.stopImmediatePropagation();
        close();
      }
    }, true);

    window.KenOSStartMenu = { open: open, close: close, toggle: toggle };
  })();

  // ============================================================
  // 3. "NOW BUILDING" GITHUB WIDGET
  // ============================================================
  (function githubWidget() {
    const ghLink = document.querySelector('.desktop-icon[data-href*="github.com/"]');
    const user = ghLink ? ghLink.dataset.href.replace(/\/+$/, '').split('/').pop() : null;
    if (!user) return;

    const widget = document.createElement('a');
    widget.className = 'gh-widget is-loading';
    widget.id = 'ghWidget';
    widget.href = ghLink.dataset.href;
    widget.target = '_blank';
    widget.rel = 'noopener noreferrer';
    widget.setAttribute('aria-label', 'Latest GitHub activity (opens GitHub)');
    widget.innerHTML =
      '<div class="gh-head"><i class="fab fa-github"></i><span>now building</span><span class="gh-live"></span></div>' +
      '<div class="gh-repo"><span class="gh-skel"></span></div>' +
      '<div class="gh-msg"><span class="gh-skel short"></span></div>' +
      '<div class="gh-meta"></div>';
    document.body.appendChild(widget);

    const CACHE_KEY = 'kenos_gh_activity_v1';
    const TTL = 15 * 60 * 1000;

    function cacheGet() {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        return Date.now() - data.at < TTL ? data.value : null;
      } catch (e) { return null; }
    }
    function cacheSet(value) {
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), value: value })); } catch (e) { /* private mode */ }
    }

    function ago(iso) {
      const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
      if (s < 60) return 'just now';
      const units = [['y', 31536000], ['mo', 2592000], ['d', 86400], ['h', 3600], ['m', 60]];
      for (const [u, n] of units) if (s >= n) return Math.floor(s / n) + u + ' ago';
      return 'just now';
    }

    function render(info) {
      widget.classList.remove('is-loading');
      const repoEl = widget.querySelector('.gh-repo');
      const msgEl = widget.querySelector('.gh-msg');
      const metaEl = widget.querySelector('.gh-meta');
      if (!info) {
        repoEl.textContent = 'github.com/' + user;
        msgEl.textContent = 'Open GitHub to see what Ken is working on.';
        metaEl.textContent = '';
        return;
      }
      widget.href = info.url;
      repoEl.textContent = info.repo;
      msgEl.textContent = info.message || 'Pushed new commits';
      metaEl.innerHTML = '';
      if (info.language) {
        const lang = document.createElement('span');
        lang.className = 'gh-lang';
        lang.textContent = info.language;
        metaEl.appendChild(lang);
      }
      const when = document.createElement('span');
      when.textContent = 'pushed ' + ago(info.pushedAt);
      metaEl.appendChild(when);
    }

    async function load() {
      const cached = cacheGet();
      if (cached) return render(cached);
      try {
        const res = await fetch('https://api.github.com/users/' + encodeURIComponent(user) + '/repos?sort=pushed&per_page=10');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const repos = (await res.json()).filter(r => !r.fork && !r.private);
        const repo = repos[0];
        if (!repo) throw new Error('no repos');
        let message = '';
        try {
          const cRes = await fetch('https://api.github.com/repos/' + repo.full_name + '/commits?per_page=1');
          if (cRes.ok) {
            const commits = await cRes.json();
            if (commits[0]) message = commits[0].commit.message.split('\n')[0];
          }
        } catch (e) { /* message is optional */ }
        const info = {
          repo: repo.name,
          url: repo.html_url,
          language: repo.language,
          pushedAt: repo.pushed_at,
          message: message
        };
        cacheSet(info);
        render(info);
      } catch (err) {
        render(null);
      }
    }

    // Only fetch once the desktop is actually on screen
    function maybeLoad() {
      if (!isDesktopMode() || widget.dataset.loaded) return;
      widget.dataset.loaded = '1';
      load();
    }
    maybeLoad();
    new MutationObserver(maybeLoad).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  })();
})();
