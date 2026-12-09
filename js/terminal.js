// ============================================================
// KenOS Terminal: a tiny interactive shell ("kensh") window.
// Every fact it prints is read from the page itself (hero, stats,
// contact cards), so it never drifts from the portfolio content.
// ============================================================
(function () {
  'use strict';

  const sfx = () => window.KenOSSound;
  const txt = (sel) => {
    const el = document.querySelector(sel);
    return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  };

  // Directories map to the desktop apps
  const DIRS = {
    experience: 'experienceIcon',
    projects: 'projectsIcon',
    tools: 'toolsIcon',
    skills: 'toolsIcon',
    whoami: 'whoamiIcon',
    about: 'whoamiIcon',
    certificates: 'certificatesIcon',
    certs: 'certificatesIcon',
    contact: 'contactIcon'
  };

  function iconHref(label) {
    const icon = Array.from(document.querySelectorAll('.desktop-icon[data-href]'))
      .find(i => i.textContent.includes(label));
    return icon ? icon.dataset.href : null;
  }

  function quickStats() {
    return Array.from(document.querySelectorAll('.quick-stats .stat-item')).map(item => ({
      label: ((item.querySelector('.stat-label') || {}).textContent || '').trim(),
      value: ((item.querySelector('.stat-value') || {}).textContent || '').trim()
    })).filter(s => s.label);
  }

  function contactLinks() {
    return Array.from(document.querySelectorAll('#normal-contact a.contact-method-card')).map(a => ({
      label: (a.querySelector('.contact-label') || {}).textContent || '',
      sub: (a.querySelector('.contact-subtext') || {}).textContent || '',
      href: a.href
    }));
  }

  function create() {
    const win = document.createElement('div');
    win.className = 'kenos-window terminal-window';
    win.style.cssText = 'display:flex;width:660px;max-width:92vw;height:430px;';
    win.innerHTML =
      '<div class="window-header" id="windowHeader">' +
        '<div class="window-title"><i class="fas fa-terminal"></i> ~/terminal — kensh</div>' +
        '<div class="window-controls">' +
          '<span class="win-close" id="closeWindowBtn"></span>' +
          '<span class="win-minimize" id="minimizeWindowBtn"></span>' +
          '<span class="win-zoom" id="zoomWindowBtn"></span>' +
        '</div>' +
      '</div>' +
      '<div class="window-body terminal-body">' +
        '<div class="term-output" role="log" aria-live="polite"></div>' +
        '<label class="term-line">' +
          '<span class="term-prompt">ken@kenos:~$</span>' +
          '<input class="term-input" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" ' +
            'aria-label="Terminal command" data-autofocus>' +
        '</label>' +
        '<canvas class="term-matrix" aria-hidden="true"></canvas>' +
      '</div>' +
      '<div class="resize-handle"></div>';

    const body = win.querySelector('.terminal-body');
    const out = win.querySelector('.term-output');
    const input = win.querySelector('.term-input');
    const matrixCanvas = win.querySelector('.term-matrix');
    const history = [];
    let histIndex = 0;

    // ---------- output helpers ----------
    function print(html, cls) {
      const line = document.createElement('div');
      line.className = 'term-row' + (cls ? ' ' + cls : '');
      line.innerHTML = html;
      out.appendChild(line);
      body.scrollTop = body.scrollHeight;
      return line;
    }
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const c = (cls, s) => '<span class="t-' + cls + '">' + s + '</span>';
    const link = (href, label) =>
      '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';

    function openApp(iconId, name) {
      print(c('dim', 'opening ~/' + name + ' …'));
      if (window.KenOSWindows) setTimeout(() => window.KenOSWindows.open(iconId), 180);
    }

    // ---------- commands ----------
    const commands = {
      help() {
        const rows = [
          ['whoami', 'who is Ken?'],
          ['neofetch', 'system + profile summary'],
          ['ls', 'list everything on this desktop'],
          ['open &lt;app&gt;', 'open an app, e.g. open projects'],
          ['experience · projects · skills', 'jump straight to a section'],
          ['certificates · contact', ''],
          ['resume · github · social', 'links'],
          ['web', 'switch to the website view'],
          ['sound', 'toggle sound effects'],
          ['matrix', 'you know what this does'],
          ['clear · history · date · echo', 'the usual'],
          ['exit', 'close the terminal']
        ];
        print(c('accent', 'kensh — available commands'));
        rows.forEach(([cmd, desc]) =>
          print('  ' + c('cmd', cmd) + (desc ? c('dim', '  — ' + desc) : '')));
        print(c('dim', 'tip: ↑/↓ for history, Tab to autocomplete'));
      },
      whoami() {
        const name = txt('.hero-glow-text');
        const role = txt('.hero-role span');
        const desc = txt('.hero-description');
        if (name) print(c('accent', esc(name)));
        if (role) print(c('ok', esc(role)));
        if (desc) print(c('text', esc(desc)));
        print(c('dim', "type 'open whoami' for the full profile"));
      },
      neofetch() {
        const stats = quickStats();
        const art = [
          '   ┌──┬──┬──┐   ',
          ' ──┤  ┌──┐  ├── ',
          ' ──┤  │▓▓│  ├── ',
          ' ──┤  └──┘  ├── ',
          '   └──┴──┴──┘   '
        ];
        const info = [
          c('accent', 'ken') + c('dim', '@') + c('accent', 'kenos'),
          c('dim', '─────────────'),
          c('key', 'OS') + '      KenOS v2.0 · portfolio edition',
          c('key', 'Kernel') + '  ' + esc(txt('.system-info .highlight:nth-of-type(2)').replace(/^Kernel\s*/, '') || '5.15.0'),
          c('key', 'Uptime') + '  ' + esc(txt('#uptimeDisplay') || '—'),
          c('key', 'Shell') + '   kensh'
        ].concat(stats.map(s => c('key', esc(s.label)) + '  ' + esc(s.value)));
        const rows = Math.max(art.length, info.length);
        for (let i = 0; i < rows; i++) {
          print('<span class="t-art">' + esc(art[i] || ' '.repeat(16)) + '</span>  ' + (info[i] || ''));
        }
        print('<span class="t-art">' + ' '.repeat(16) + '</span>  ' +
          ['#00d4ff', '#00ff88', '#ff6b6b', '#ffd166', '#a78bfa', '#66e0ff']
            .map(col => '<span class="t-swatch" style="background:' + col + '"></span>').join(''));
      },
      ls() {
        print(
          [
            c('dir', 'experience/'), c('dir', 'projects/'), c('dir', 'tools/'),
            c('dir', 'certificates/'), c('dir', 'contact/'), c('exe', 'whoami*'),
            c('file', 'resume.pdf'), c('link', 'github@')
          ].join('   ')
        );
      },
      open(args) {
        const target = (args[0] || '').replace(/^~?\/?/, '').replace(/\/$/, '').toLowerCase();
        if (!target) return print(c('err', 'usage: open &lt;app&gt;   (try: ls)'));
        if (target === 'resume' || target === 'resume.pdf') return commands.resume();
        if (target === 'github') return commands.github();
        if (target === 'terminal') return print(c('dim', "you're already here 🙂"));
        if (DIRS[target]) return openApp(DIRS[target], target);
        print(c('err', 'open: no such app: ' + esc(target)));
      },
      resume() {
        const href = iconHref('resume');
        if (href) { window.open(href, '_blank', 'noopener'); print(c('dim', 'opening resume in a new tab …')); }
      },
      github() {
        const href = iconHref('github');
        if (href) { window.open(href, '_blank', 'noopener'); print(c('dim', 'opening ' + esc(href) + ' …')); }
      },
      social() {
        contactLinks().forEach(l => print('  ' + c('key', esc(l.label.padEnd(14))) + ' ' + link(l.href, l.sub || l.href)));
      },
      contact() {
        commands.social();
        openApp('contactIcon', 'contact');
      },
      hire() {
        print(c('ok', '✔ excellent choice.') + ' ' + c('dim', 'routing you to ~/contact …'));
        openApp('contactIcon', 'contact');
      },
      sudo(args) {
        const rest = args.join(' ').toLowerCase();
        if (/^hire\b/.test(rest)) return commands.hire();
        print(c('err', 'ken is not in the sudoers file. This incident will be reported.'));
        print(c('dim', "(psst — try 'sudo hire ken')"));
      },
      web() {
        print(c('dim', 'switching to the website view …'));
        if (window.KenOSLayout) setTimeout(() => window.KenOSLayout.setMode('normal'), 300);
      },
      sound() {
        if (!window.KenOSSound) return;
        window.KenOSSound.toggleMute();
        print(c('dim', 'sound effects ' + (window.KenOSSound.muted ? 'off' : 'on')));
      },
      date() { print(esc(new Date().toString())); },
      echo(args) { print(esc(args.join(' '))); },
      history() { history.forEach((h, i) => print(c('dim', String(i + 1).padStart(3) + '  ') + esc(h))); },
      clear() { out.innerHTML = ''; },
      matrix() { runMatrix(); },
      exit() {
        const closeBtn = win.querySelector('#closeWindowBtn');
        if (closeBtn) closeBtn.click();
      },
      cd(args) { commands.open(args); },
      cat(args) { commands.open(args); },
      pwd() { print('/home/ken'); }
    };
    // Section shortcuts: `projects`, `experience`, ... (`whoami`/`contact` keep their printed versions)
    Object.keys(DIRS).forEach(name => {
      if (!commands[name]) commands[name] = () => openApp(DIRS[name], name);
    });

    const aliases = { '?': 'help', man: 'help', dir: 'ls', cls: 'clear', quit: 'exit', fetch: 'neofetch' };

    function run(raw) {
      const line = raw.trim();
      print('<span class="term-prompt">ken@kenos:~$</span> ' + esc(line), 'term-echo');
      if (!line) return;
      history.push(line);
      histIndex = history.length;
      const parts = line.split(/\s+/);
      const name = (aliases[parts[0].toLowerCase()] || parts[0].toLowerCase());
      const fn = commands[name];
      if (fn) {
        fn(parts.slice(1), line.toLowerCase());
        if (window.KenOSSound) window.KenOSSound.blip(1046, 'sine');
      } else {
        print(c('err', 'kensh: command not found: ' + esc(parts[0])) + c('dim', "  — type 'help'"));
        if (window.KenOSSound) window.KenOSSound.blip(220, 'square');
      }
    }

    // ---------- matrix rain ----------
    let matrixStop = null;
    function runMatrix() {
      if (matrixStop) return;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return print(c('ok', 'wake up, neo…') + c('dim', ' (animation skipped: reduced motion is on)'));
      const ctx = matrixCanvas.getContext('2d');
      const w = matrixCanvas.width = body.clientWidth;
      const h = matrixCanvas.height = body.clientHeight;
      const size = 14;
      const drops = Array(Math.ceil(w / size)).fill(0).map(() => Math.random() * -40);
      const glyphs = 'アイウエオカキクケコサシスセソ0123456789KENOS<>/{}$#';
      matrixCanvas.classList.add('on');
      let raf;
      const frame = () => {
        ctx.fillStyle = 'rgba(4, 10, 16, 0.18)';
        ctx.fillRect(0, 0, w, h);
        ctx.font = size + 'px "Courier New", monospace';
        drops.forEach((y, i) => {
          ctx.fillStyle = Math.random() > 0.96 ? '#e6fff4' : '#00ff88';
          ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * size, y * size);
          drops[i] = y * size > h && Math.random() > 0.975 ? 0 : y + 1;
        });
        raf = requestAnimationFrame(frame);
      };
      frame();
      const timer = setTimeout(() => matrixStop && matrixStop(), 6000);
      matrixStop = () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
        matrixCanvas.classList.remove('on');
        setTimeout(() => ctx.clearRect(0, 0, w, h), 400);
        matrixStop = null;
        print(c('ok', 'wake up, neo… ') + c('dim', 'the portfolio has you.'));
      };
    }

    // ---------- input handling ----------
    input.addEventListener('keydown', e => {
      if (matrixStop) { matrixStop(); e.preventDefault(); return; }
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = input.value;
        input.value = '';
        run(v);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (histIndex > 0) input.value = history[--histIndex];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        histIndex = Math.min(history.length, histIndex + 1);
        input.value = history[histIndex] || '';
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const v = input.value.trim().toLowerCase();
        if (!v) return;
        const names = Object.keys(commands).filter(n => n.startsWith(v));
        if (names.length === 1) input.value = names[0] + ' ';
        else if (names.length > 1) print(c('dim', names.join('  ')));
      } else if (e.key === 'Escape') {
        // let the window manager close the terminal
      } else if (e.key.length === 1 && sfx()) {
        sfx().type();
      }
    });
    body.addEventListener('mouseup', () => {
      if (!window.getSelection || !String(window.getSelection())) input.focus({ preventScroll: true });
    });

    // ---------- greeting ----------
    const name = txt('.hero-glow-text') || 'Ken';
    print(c('accent', 'KenOS kensh 2.0') + c('dim', ' — tty1'));
    print(c('dim', 'Last login: ' + new Date().toLocaleString()));
    print('Welcome to ' + esc(name) + "'s terminal. Type " + c('cmd', 'help') + ' to get started.');
    print('');

    return win;
  }

  window.KenOSTerminal = { create: create };
})();
