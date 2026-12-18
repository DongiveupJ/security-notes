(() => {
  'use strict';

  const cfg = window.__BLOG_CONFIG__ || {};
  const searchUrl = cfg.searchUrl || '/security-notes/search.json';
  const homeUrl = cfg.homeUrl || '/security-notes/';
  const categories = Array.isArray(cfg.categories) ? cfg.categories : [];

  let indexPromise = null;
  function getSearchIndex() {
    if (!indexPromise) {
      indexPromise = fetch(searchUrl, { headers: { Accept: 'application/json' } })
        .then(res => (res.ok ? res.json() : []))
        .catch(() => []);
    }
    return indexPromise;
  }

  function isSafeInternalUrl(url) {
    if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//') || url.startsWith('/\\')) {
      return false;
    }
    try {
      return new URL(url, location.origin).origin === location.origin;
    } catch {
      return false;
    }
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function appendHighlightedText(parent, text, query) {
    if (!query) {
      parent.textContent = text;
      return;
    }
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    let pos = 0;
    while (pos < text.length) {
      const idx = lowerText.indexOf(lowerQuery, pos);
      if (idx === -1) {
        parent.append(document.createTextNode(text.slice(pos)));
        break;
      }
      if (idx > pos) {
        parent.append(document.createTextNode(text.slice(pos, idx)));
      }
      const mark = document.createElement('mark');
      mark.textContent = text.slice(idx, idx + query.length);
      parent.append(mark);
      pos = idx + query.length;
    }
  }

  /* --------------------------------------------------------------------------
   * 0. Home Intro Effects (title decode, terminal boot, photo tilt)
   *    - Plays once per session; skipped entirely with prefers-reduced-motion.
   *    - DOM is built with textContent / createTextNode only.
   * ----------------------------------------------------------------------- */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const BOOT_KEY = 'jsn-intro-played';
  const introAlreadyPlayed = (() => {
    try { return sessionStorage.getItem(BOOT_KEY) === '1'; } catch (_) { return false; }
  })();
  function markIntroPlayed() {
    try { sessionStorage.setItem(BOOT_KEY, '1'); } catch (_) { /* storage blocked */ }
  }
  const shouldPlayIntro = !reduceMotion && !introAlreadyPlayed;

  function initTitleDecode() {
    const h1 = document.querySelector('.hero-title h1');
    if (!h1 || reduceMotion) return;
    const finalText = h1.textContent.trim();
    const glyphs = '#$%&@*!?/<>[]{}=+01';
    h1.setAttribute('aria-label', finalText);
    h1.textContent = '';
    const chars = [];
    finalText.split(' ').forEach((word, wi) => {
      if (wi > 0) h1.append(document.createTextNode(' '));
      const w = createEl('span', 'dw');
      w.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(ch => {
        const c = createEl('span', 'dc', ch);
        c.dataset.ch = ch;
        w.append(c);
        chars.push(c);
      });
      h1.append(w);
    });

    // Lock each glyph slot to its final width (in em) so scrambling never shifts layout.
    function lockWidths() {
      const fs = parseFloat(getComputedStyle(h1).fontSize) || 1;
      chars.forEach(c => {
        c.style.width = '';
        c.style.width = `${c.getBoundingClientRect().width / fs}em`;
      });
    }

    let running = false;
    function play() {
      if (running) return;
      running = true;
      const start = performance.now();
      const timer = setInterval(() => {
        const t = performance.now() - start;
        let done = true;
        chars.forEach((c, i) => {
          if (t >= 220 + i * 48) {
            if (c.classList.contains('scr')) {
              c.textContent = c.dataset.ch;
              c.classList.remove('scr');
            }
          } else {
            done = false;
            c.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
            c.classList.add('scr');
          }
        });
        if (done) {
          clearInterval(timer);
          running = false;
        }
      }, 45);
    }

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]).then(() => {
      lockWidths();
      if (shouldPlayIntro) play();
      if (finePointer) h1.addEventListener('mouseenter', play);
    });
  }

  function bootTerminal({ term, body, historyBox, inputRow, scrollBottom }) {
    if (!shouldPlayIntro) return;
    const nodes = Array.from(body.childNodes).filter(n => n !== historyBox && n !== inputRow);
    if (!nodes.length) return;
    // Reserve the final height so the hero layout does not jump while typing.
    term.style.minHeight = `${term.offsetHeight}px`;
    nodes.forEach(n => n.remove());
    inputRow.hidden = true;

    // Any pointer press on the terminal finishes the intro at once, so the
    // input row is visible before the existing click handler focuses it.
    let skip = false;
    let wake = null;
    const skipNow = () => {
      skip = true;
      if (wake) wake();
    };
    term.addEventListener('pointerdown', skipNow, { once: true });
    const sleep = ms => (skip ? Promise.resolve() : new Promise(r => {
      const t = setTimeout(r, ms);
      wake = () => { clearTimeout(t); r(); };
    }));
    const cursor = createEl('span', 'cursor');
    const put = node => body.insertBefore(node, historyBox);

    (async () => {
      await sleep(500);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const prev = nodes[i - 1];
        const isCommand = n.nodeType === Node.TEXT_NODE && prev?.nodeType === Node.ELEMENT_NODE && prev.classList.contains('p');
        if (isCommand && !skip) {
          const full = n.textContent;
          const typed = document.createTextNode('');
          put(typed);
          put(cursor);
          for (const ch of full.replace(/\n$/, '')) {
            if (skip) break;
            typed.textContent += ch;
            await sleep(45 + Math.random() * 45);
          }
          typed.textContent = full;
          cursor.remove();
          scrollBottom();
          await sleep(160);
          continue;
        }
        put(n);
        scrollBottom();
        if (n.nodeType === Node.ELEMENT_NODE && n.classList.contains('p')) {
          put(cursor);
          await sleep(240);
          cursor.remove();
        } else if (n.nodeType === Node.ELEMENT_NODE) {
          await sleep(70);
        }
      }
      cursor.remove();
      inputRow.hidden = false;
      term.style.minHeight = '';
      term.removeEventListener('pointerdown', skipNow);
      scrollBottom();
      markIntroPlayed();
    })();
  }

  function initPhotoTilt() {
    const stage = document.querySelector('.hero-photos');
    if (!stage || reduceMotion || !finePointer) return;
    const figs = Array.from(stage.querySelectorAll('.ph'));
    const depth = [1, 1.35, 1.7];
    let frame = 0;
    stage.addEventListener('pointermove', event => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = stage.getBoundingClientRect();
        const nx = ((event.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((event.clientY - r.top) / r.height - 0.5) * 2;
        stage.classList.add('is-tilting');
        figs.forEach((f, i) => {
          const d = depth[i] || 1;
          f.style.setProperty('--ry', `${(nx * 7 * d).toFixed(2)}deg`);
          f.style.setProperty('--rx', `${(-ny * 7 * d).toFixed(2)}deg`);
          f.style.setProperty('--tx', `${(nx * 5 * d).toFixed(1)}px`);
          f.style.setProperty('--ty', `${(ny * 5 * d).toFixed(1)}px`);
        });
      });
    });
    stage.addEventListener('pointerleave', () => {
      stage.classList.remove('is-tilting');
      figs.forEach(f => ['--rx', '--ry', '--tx', '--ty'].forEach(k => f.style.removeProperty(k)));
    });
  }

  /* --------------------------------------------------------------------------
   * 1. Interactive Hero Terminal
   * ----------------------------------------------------------------------- */
  function initTerminal() {
    const term = document.querySelector('.hero-term');
    const body = term?.querySelector('.term-body');
    if (!term || !body) return;

    term.removeAttribute('role');
    term.setAttribute('aria-label', '인터랙티브 블로그 터미널');
    body.removeAttribute('aria-hidden');

    // Remove static trailing cursor if present
    const staticCursor = body.querySelector('.cursor');
    if (staticCursor) {
      let prev = staticCursor.previousSibling;
      if (prev && prev.nodeType === Node.TEXT_NODE && !prev.textContent.trim()) {
        const gap = prev;
        prev = prev.previousSibling;
        gap.remove();
      }
      if (prev && prev.nodeType === Node.ELEMENT_NODE && prev.classList.contains('p')) {
        prev.remove();
      }
      staticCursor.remove();
      while (body.lastChild && body.lastChild.nodeType === Node.TEXT_NODE && !body.lastChild.textContent.trim()) {
        body.lastChild.remove();
      }
    }

    const historyBox = createEl('div', 'term-history');
    const inputRow = createEl('div', 'term-input-row');
    const promptSpan = createEl('span', 'p', '$');
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'term-input';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-label', '터미널 명령어 입력 (help 입력)');
    input.placeholder = 'help 입력 (ls, grep, cd, cat latest...)';

    inputRow.append(promptSpan, input);
    body.append(historyBox, inputRow);

    const cmdHistory = [];
    let historyIdx = -1;

    function scrollBottom() {
      body.scrollTop = body.scrollHeight;
    }

    function printLine(text, cls = 'o') {
      const line = createEl('span', `term-line ${cls}`, text);
      historyBox.append(line);
      scrollBottom();
    }

    function printEcho(cmd) {
      const row = createEl('span', 'term-line');
      row.append(createEl('span', 'p', '$ '), document.createTextNode(cmd));
      historyBox.append(row);
    }

    function printPostLink(post, idx) {
      if (!isSafeInternalUrl(post.url)) return;
      const row = createEl('span', 'term-line');
      const a = createEl('a', 'o');
      a.href = post.url;
      const prefix = idx !== undefined ? `[${idx + 1}] ` : '';
      const d = createEl('span', 'd', `${prefix}${post.date} `);
      a.append(d, document.createTextNode(`${post.title} (${post.categoryName})`));
      row.append(a);
      historyBox.append(row);
      scrollBottom();
    }

    function isSecurityProbe(raw) {
      const lower = raw.toLowerCase();
      return (
        /(^|\s)sudo(\s|$)/.test(lower) ||
        /rm\s+-rf/.test(lower) ||
        /\/etc\/passwd/.test(lower) ||
        /<script/i.test(raw) ||
        /onerror\s*=/i.test(raw) ||
        /;\s*(cat|ls|id|whoami|curl|wget)\b/.test(lower)
      );
    }

    async function runCommand(raw) {
      const trimmed = raw.trim();
      if (!trimmed) return;

      cmdHistory.unshift(trimmed);
      historyIdx = -1;
      printEcho(trimmed);

      if (isSecurityProbe(trimmed)) {
        printLine('Nice try. GitHub Pages is static — rendered safely via textContent.', 'term-ok');
        return;
      }

      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const arg = parts.slice(1).join(' ');

      switch (cmd) {
        case 'help':
          printLine('사용 가능한 명령어:', 'term-ok');
          printLine('  ls [category]    기록 목록 출력 (예: ls bug-bounty)', 'o');
          printLine('  cd <category>    카테고리 필터 이동 (all 가능)', 'o');
          printLine('  grep <keyword>   제목·본문 검색 (search 동일)', 'o');
          printLine('  cat latest       가장 최근 글로 이동', 'o');
          printLine('  open <slug>      슬러그 일부로 글 바로 열기', 'o');
          printLine('  whoami           작성자 정보', 'o');
          printLine('  clear            터미널 출력 비우기', 'o');
          break;

        case 'clear':
          historyBox.textContent = '';
          break;

        case 'whoami':
          printLine('김준서 · 인하대학교 컴퓨터공학과', 'o');
          printLine('HSPACE Knights Frontier 3기', 'o');
          break;

        case 'interests':
          printLine('Security for AI · AI Security · 클라우드 보안 · 관리보안', 'o');
          break;

        case 'contact':
          printLine('kkkjs13@naver.com · github.com/DongiveupJ', 'o');
          break;

        case 'cd': {
          const target = arg.toLowerCase();
          if (!target || target === '~' || target === 'all') {
            location.hash = '';
            printLine('전체 기록으로 이동했습니다.', 'term-ok');
            break;
          }
          const matched = categories.find(
            c => c.slug.toLowerCase() === target || c.name.toLowerCase().includes(target)
          );
          if (!matched) {
            printLine(`카테고리를 찾을 수 없습니다: ${arg}`, 'term-err');
            printLine(`가능한 값: all, ${categories.map(c => c.slug).join(', ')}`, 'term-muted');
            break;
          }
          location.hash = `#category=${matched.slug}`;
          printLine(`카테고리 필터 적용: ${matched.name}`, 'term-ok');
          break;
        }

        case 'ls': {
          const posts = await getSearchIndex();
          const filter = arg.toLowerCase();
          const filtered = filter
            ? posts.filter(
                p =>
                  (p.category || '').toLowerCase().includes(filter) ||
                  (p.categoryName || '').toLowerCase().includes(filter)
              )
            : posts;
          if (!filtered.length) {
            printLine('일치하는 기록이 없습니다.', 'term-muted');
            break;
          }
          filtered.slice(0, 8).forEach((p, i) => printPostLink(p, i));
          if (filtered.length > 8) {
            printLine(`... 외 ${filtered.length - 8}개 (전체 검색은 Cmd/Ctrl + K)`, 'term-muted');
          }
          break;
        }

        case 'grep':
        case 'search': {
          if (!arg) {
            printLine('검색어를 입력해 주세요. 예: grep CVE', 'term-err');
            break;
          }
          const posts = await getSearchIndex();
          const q = arg.toLowerCase();
          const hits = posts.filter(p =>
            `${p.title} ${p.categoryName} ${p.excerpt} ${p.content}`.toLowerCase().includes(q)
          );
          if (!hits.length) {
            printLine(`'${arg}'에 대한 검색 결과가 없습니다.`, 'term-muted');
            break;
          }
          printLine(`${hits.length}개의 기록을 찾았습니다:`, 'term-ok');
          hits.slice(0, 6).forEach((p, i) => printPostLink(p, i));
          break;
        }

        case 'cat':
        case 'open': {
          const posts = await getSearchIndex();
          if (!posts.length) break;
          if (arg === 'latest' || (!arg && cmd === 'cat')) {
            if (isSafeInternalUrl(posts[0].url)) location.href = posts[0].url;
            break;
          }
          if (!arg) {
            printLine('예: open rrsi 또는 cat latest', 'term-err');
            break;
          }
          const q = arg.toLowerCase();
          const found = posts.find(
            p => (p.slug || '').toLowerCase().includes(q) || (p.title || '').toLowerCase().includes(q)
          );
          if (found && isSafeInternalUrl(found.url)) {
            printLine(`이동 중: ${found.title}`, 'term-ok');
            location.href = found.url;
          } else {
            printLine(`글을 찾을 수 없습니다: ${arg}`, 'term-err');
          }
          break;
        }

        default:
          printLine(`command not found: ${cmd} (help 를 입력해 보세요)`, 'term-err');
      }
    }

    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const val = input.value;
        input.value = '';
        runCommand(val);
      } else if (event.key === 'ArrowUp') {
        if (!cmdHistory.length) return;
        event.preventDefault();
        historyIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
        input.value = cmdHistory[historyIdx];
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (historyIdx <= 0) {
          historyIdx = -1;
          input.value = '';
        } else {
          historyIdx -= 1;
          input.value = cmdHistory[historyIdx];
        }
      } else if (event.key === 'Tab') {
        event.preventDefault();
        const val = input.value.trim().toLowerCase();
        const cmds = ['help', 'ls', 'cd', 'grep', 'search', 'cat latest', 'open', 'whoami', 'clear'];
        const hit = cmds.find(c => c.startsWith(val));
        if (hit) input.value = hit + (hit.includes(' ') ? '' : ' ');
      }
    });

    term.addEventListener('click', event => {
      if (event.target.closest('a')) return;
      if (window.getSelection()?.toString()) return;
      input.focus();
    });

    bootTerminal({ term, body, historyBox, inputRow, scrollBottom });
  }

  /* --------------------------------------------------------------------------
   * 2. Command Palette (Cmd/Ctrl + K)
   * ----------------------------------------------------------------------- */
  function initCmdK() {
    const trigger = document.getElementById('search-trigger');
    const backdrop = document.getElementById('cmdk-backdrop');
    if (!backdrop) return;

    const input = document.getElementById('cmdk-input');
    const chipsWrap = document.getElementById('cmdk-chips');
    const resultsList = document.getElementById('cmdk-results');
    const closeBtn = document.getElementById('cmdk-close');

    let selectedCategory = 'all';
    let activeIndex = 0;
    let lastFocused = null;

    function buildChips() {
      chipsWrap.textContent = '';
      const allBtn = createEl('button', 'cmdk-chip', '전체');
      allBtn.type = 'button';
      allBtn.dataset.cat = 'all';
      allBtn.setAttribute('aria-pressed', 'true');
      chipsWrap.append(allBtn);

      categories.forEach(c => {
        const btn = createEl('button', 'cmdk-chip', c.name);
        btn.type = 'button';
        btn.dataset.cat = c.slug;
        btn.setAttribute('aria-pressed', 'false');
        chipsWrap.append(btn);
      });
    }

    async function renderResults() {
      const posts = await getSearchIndex();
      const query = input.value.trim();
      const qLower = query.toLowerCase();

      const filtered = posts.filter(p => {
        if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
        if (!qLower) return true;
        return `${p.title} ${p.categoryName} ${p.excerpt} ${p.content}`.toLowerCase().includes(qLower);
      });

      resultsList.textContent = '';
      activeIndex = 0;

      if (!filtered.length) {
        const empty = createEl('li', 'cmdk-empty', '일치하는 기록이 없습니다.');
        resultsList.append(empty);
        return;
      }

      filtered.slice(0, 12).forEach((p, idx) => {
        if (!isSafeInternalUrl(p.url)) return;
        const li = createEl('li', 'cmdk-item');
        const a = document.createElement('a');
        a.href = p.url;
        if (idx === 0) a.setAttribute('aria-selected', 'true');

        const titleDiv = createEl('div', 'cmdk-item-title');
        appendHighlightedText(titleDiv, p.title, query);

        const metaDiv = createEl('div', 'cmdk-item-meta');
        metaDiv.append(createEl('span', '', p.categoryName), createEl('span', '', p.date));

        const excerptDiv = createEl('div', 'cmdk-item-excerpt');
        appendHighlightedText(excerptDiv, p.excerpt || '', query);

        a.append(titleDiv, metaDiv, excerptDiv);
        li.append(a);
        resultsList.append(li);
      });
    }

    function updateSelection(nextIdx) {
      const links = Array.from(resultsList.querySelectorAll('.cmdk-item a'));
      if (!links.length) return;
      links[activeIndex]?.removeAttribute('aria-selected');
      activeIndex = (nextIdx + links.length) % links.length;
      links[activeIndex].setAttribute('aria-selected', 'true');
      links[activeIndex].scrollIntoView({ block: 'nearest' });
    }

    function openModal() {
      lastFocused = document.activeElement;
      backdrop.hidden = false;
      document.body.style.overflow = 'hidden';
      renderResults();
      requestAnimationFrame(() => input.focus());
    }

    function closeModal() {
      backdrop.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    buildChips();
    trigger?.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    backdrop.addEventListener('click', event => {
      if (event.target === backdrop) closeModal();
    });

    chipsWrap.addEventListener('click', event => {
      const btn = event.target.closest('.cmdk-chip');
      if (!btn) return;
      selectedCategory = btn.dataset.cat;
      chipsWrap.querySelectorAll('.cmdk-chip').forEach(c => {
        c.setAttribute('aria-pressed', c === btn ? 'true' : 'false');
      });
      renderResults();
    });

    input.addEventListener('input', renderResults);

    input.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        updateSelection(activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        updateSelection(activeIndex - 1);
      } else if (event.key === 'Enter') {
        const activeLink = resultsList.querySelector('.cmdk-item a[aria-selected="true"]');
        if (activeLink) {
          event.preventDefault();
          location.href = activeLink.href;
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      }
    });

    document.addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (backdrop.hidden) openModal();
        else closeModal();
      } else if (
        event.key === '/' &&
        backdrop.hidden &&
        !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)
      ) {
        event.preventDefault();
        openModal();
      } else if (event.key === 'Escape' && !backdrop.hidden) {
        closeModal();
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 3. Activity Heatmap (Home)
   * ----------------------------------------------------------------------- */
  async function initHeatmap() {
    const container = document.getElementById('activity-heatmap');
    if (!container) return;

    const posts = await getSearchIndex();
    if (!posts.length) return;

    const byDate = new Map();
    posts.forEach(p => {
      if (!p.isoDate) return;
      if (!byDate.has(p.isoDate)) byDate.set(p.isoDate, []);
      byDate.get(p.isoDate).push(p);
    });

    // Anchor at the latest post date (or today if later) so 26-week grid stays relevant
    const latestIso = posts.map(p => p.isoDate).filter(Boolean).sort().pop();
    const endDate = latestIso ? new Date(latestIso + 'T00:00:00') : new Date();
    const weeks = 26;
    const totalDays = weeks * 7;
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - totalDays + 1);
    // Align to Sunday
    startDate.setDate(startDate.getDate() - startDate.getDay());

    const head = createEl('div', 'activity-head');
    head.append(
      createEl('span', 'activity-title', '최근 26주 기록 밀도'),
      createEl('span', 'activity-summary', `총 ${posts.length}개의 기록`)
    );

    const scrollWrap = createEl('div', 'heatmap-scroll');
    const grid = createEl('div', 'heatmap-grid');

    const cursor = new Date(startDate);
    while (cursor <= endDate) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      const iso = `${y}-${m}-${d}`;
      const dayPosts = byDate.get(iso) || [];
      const count = dayPosts.length;
      const level = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : 3;

      const cell = createEl('button', 'heatmap-cell');
      cell.type = 'button';
      cell.dataset.level = String(level);
      const label = count
        ? `${y}.${m}.${d} · ${count}개의 기록 (${dayPosts[0].title})`
        : `${y}.${m}.${d} · 기록 없음`;
      cell.title = label;
      cell.setAttribute('aria-label', label);

      if (count > 0 && isSafeInternalUrl(dayPosts[0].url)) {
        cell.addEventListener('click', () => {
          location.href = dayPosts[0].url;
        });
      }
      grid.append(cell);
      cursor.setDate(cursor.getDate() + 1);
    }

    scrollWrap.append(grid);

    const legend = createEl('div', 'heatmap-legend');
    legend.append(createEl('span', '', '색상이 진할수록 해당 날짜에 남긴 기록이 많습니다. (클릭 시 이동)'));
    const scale = createEl('div', 'heatmap-scale');
    scale.append(createEl('span', '', '적음'));
    ['var(--ash)', 'var(--tint-line)', '#8aaaf4', 'var(--blue)'].forEach(bg => {
      const box = document.createElement('span');
      box.style.background = bg;
      scale.append(box);
    });
    scale.append(createEl('span', '', '많음'));
    legend.append(scale);

    container.textContent = '';
    container.append(head, scrollWrap, legend);
    container.hidden = false;
  }

  /* --------------------------------------------------------------------------
   * 4. Post Reading Progress, Code Copy/Collapse & Mermaid
   * ----------------------------------------------------------------------- */
  function initPostFeatures() {
    if (!document.body.classList.contains('is-post')) return;

    // Reading progress bar
    const article = document.querySelector('.page-content article');
    if (article) {
      const wrap = createEl('div', 'read-progress');
      const bar = createEl('div', 'read-progress-bar');
      wrap.append(bar);
      document.body.append(wrap);

      let ticking = false;
      function updateProgress() {
        ticking = false;
        const rect = article.getBoundingClientRect();
        const total = article.offsetHeight - window.innerHeight;
        const passed = -rect.top;
        const pct = total <= 0 ? 100 : Math.min(100, Math.max(0, (passed / total) * 100));
        bar.style.width = `${pct.toFixed(1)}%`;
      }
      window.addEventListener(
        'scroll',
        () => {
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateProgress);
          }
        },
        { passive: true }
      );
      updateProgress();
    }

    // Mermaid blocks (lazy-load only if present)
    const mermaidCodes = Array.from(document.querySelectorAll('.page-content pre code.language-mermaid'));
    if (mermaidCodes.length) {
      mermaidCodes.forEach(code => {
        const pre = code.closest('pre');
        const holder = createEl('div', 'mermaid');
        holder.textContent = code.textContent;
        const box = createEl('div', 'mermaid-block');
        box.append(holder);
        pre?.replaceWith(box);
      });
      import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs')
        .then(mod => {
          mod.default.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' });
          mod.default.run({ querySelector: '.mermaid' });
        })
        .catch(() => {});
    }

    // Code copy & collapse
    document.querySelectorAll('.page-content pre').forEach(pre => {
      if (pre.closest('.code-wrap')) return;
      const code = pre.querySelector('code');
      const text = (code || pre).textContent || '';
      const lines = text.split('\n').length;

      const wrap = createEl('div', 'code-wrap');
      pre.parentNode.insertBefore(wrap, pre);
      wrap.append(pre);

      const copyBtn = createEl('button', 'code-copy-btn', '복사');
      copyBtn.type = 'button';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = '복사됨 ✓';
          copyBtn.classList.add('is-copied');
          setTimeout(() => {
            copyBtn.textContent = '복사';
            copyBtn.classList.remove('is-copied');
          }, 1600);
        } catch {
          copyBtn.textContent = '실패';
        }
      });
      wrap.append(copyBtn);

      if (lines > 20 || pre.scrollHeight > 380) {
        wrap.classList.add('is-collapsed');
        const expandBtn = createEl('button', 'code-expand-btn', `코드 전체 보기 (${lines}줄)`);
        expandBtn.type = 'button';
        expandBtn.addEventListener('click', () => {
          const collapsed = wrap.classList.toggle('is-collapsed');
          expandBtn.textContent = collapsed ? `코드 전체 보기 (${lines}줄)` : '코드 접기';
        });
        wrap.append(expandBtn);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 5. Polaroid Lightbox
   * ----------------------------------------------------------------------- */
  function initLightbox() {
    const photos = Array.from(document.querySelectorAll('.hero-photos .ph img'));
    if (!photos.length) return;

    const backdrop = createEl('div', 'lightbox-backdrop');
    backdrop.hidden = true;
    const card = createEl('div', 'lightbox-card');
    const closeBtn = createEl('button', 'lightbox-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '사진 닫기');
    const img = document.createElement('img');
    const caption = createEl('p', 'lightbox-caption');

    card.append(closeBtn, img, caption);
    backdrop.append(card);
    document.body.append(backdrop);

    function open(sourceImg) {
      img.src = sourceImg.currentSrc || sourceImg.src;
      img.alt = sourceImg.alt || '';
      caption.textContent = sourceImg.alt || '';
      backdrop.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      backdrop.hidden = true;
      document.body.style.overflow = '';
    }

    photos.forEach(pImg => {
      const fig = pImg.closest('.ph');
      if (!fig) return;
      fig.tabIndex = 0;
      fig.setAttribute('role', 'button');
      fig.addEventListener('click', () => open(pImg));
      fig.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(pImg);
        }
      });
    });

    closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !backdrop.hidden) close();
    });
  }

  /* --------------------------------------------------------------------------
   * 6. Self-Check Quiz
   * ----------------------------------------------------------------------- */
  function initSelfCheck() {
    document.querySelectorAll('.self-check').forEach(box => {
      const answer = Number(box.dataset.answer);
      const options = Array.from(box.querySelectorAll('.self-check-opt'));
      const feedback = box.querySelector('.self-check-feedback');
      const verdict = box.querySelector('.self-check-verdict');
      if (!options.length || !feedback || !verdict) return;

      options.forEach(btn => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.dataset.index);
          const isCorrect = chosen === answer;

          options.forEach(b => {
            b.classList.remove('is-correct', 'is-wrong');
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });

          btn.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
          feedback.classList.remove('is-ok', 'is-warn');
          feedback.classList.add(isCorrect ? 'is-ok' : 'is-warn');
          verdict.textContent = isCorrect ? '정답입니다! 핵심을 정확히 짚으셨어요.' : '아쉽네요! 다른 보기도 다시 확인해 보세요.';
          feedback.hidden = false;
        });
      });
    });
  }

  initTitleDecode();
  initTerminal();
  initPhotoTilt();
  if (!shouldPlayIntro) markIntroPlayed();
  initCmdK();
  initHeatmap();
  initPostFeatures();
  initLightbox();
  initSelfCheck();
})();
