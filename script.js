(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Year in footer */
  $('#year').textContent = new Date().getFullYear();

  /* Light and dark theme */
  $('#themeToggle').addEventListener('click', () => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const current = root.dataset.theme || (systemDark ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
  });

  /* Mobile menu */
  const nav = $('#nav');
  const menu = $('#menuToggle');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });

  /* IVR style shortcuts: press a number to jump to a section */
  const keys = { 1: 'experience', 2: 'projects', 3: 'skills', 4: 'certifications', 0: 'contact' };
  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest('input, textarea, select, [contenteditable]')) return;
    const id = keys[event.key];
    if (id) document.getElementById(id).scrollIntoView();
  });

  /* Highlight the current section in the menu */
  const links = $$('a[href^="#"]', nav);
  const sections = links.map((link) => $(link.getAttribute('href')));
  const markCurrent = () => {
    const line = window.innerHeight * 0.35;
    const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 4;
    let current = null;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section;
    });
    if (atBottom) current = sections[sections.length - 1];
    links.forEach((link, i) => link.setAttribute('aria-current', String(sections[i] === current)));
  };
  window.addEventListener('scroll', markCurrent, { passive: true });
  markCurrent();

  /* Reveal content as it scrolls into view */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* Copy email */
  const copy = $('#copyEmail');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      copy.textContent = 'Copied ✓';
    } catch (e) {
      copy.textContent = 'Copy it from below';
    }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2200);
  });

  /* Animated example call flow */
  const scenarios = [
    {
      say: 'I’d like to book an appointment.',
      steps: [
        ['entry', 'Contact flow answers the call'],
        ['lex', 'Intent: book an appointment'],
        ['lambda', 'Available time slots retrieved'],
        ['self', 'Booked without waiting for an agent'],
      ],
    },
    {
      say: 'There’s a problem with my bill.',
      steps: [
        ['entry', 'Contact flow answers the call'],
        ['lex', 'Intent: billing issue'],
        ['lambda', 'Account details retrieved'],
        ['agent', 'Sent to the billing queue with context'],
      ],
    },
  ];

  const nodes = $$('.node', $('#console'));
  const toggle = $('#flowToggle');
  let scenario = 0;
  let step = 0;
  let seconds = 0;
  let timers = [];

  const draw = () => {
    const { say, steps } = scenarios[scenario];
    const done = steps.slice(0, step + 1).map(([name]) => name);
    const [activeName, message] = steps[step];
    $('#utterance').textContent = say;
    $('#flowStatus').textContent = `→ ${message}`;
    nodes.forEach((node) => {
      node.classList.toggle('is-done', done.includes(node.dataset.node));
      node.classList.toggle('is-active', node.dataset.node === activeName);
    });
  };

  const advance = () => {
    step += 1;
    if (step >= scenarios[scenario].steps.length) {
      step = 0;
      seconds = 0;
      scenario = (scenario + 1) % scenarios.length;
    }
    draw();
  };

  const tick = () => {
    seconds += 1;
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    $('#callTimer').textContent = `${mm}:${ss}`;
  };

  const play = () => {
    timers = [setInterval(advance, 1900), setInterval(tick, 1000)];
    toggle.textContent = 'Pause';
  };
  const pause = () => {
    timers.forEach(clearInterval);
    timers = [];
    toggle.textContent = 'Play';
  };
  toggle.addEventListener('click', () => (timers.length ? pause() : play()));

  if (reducedMotion) {
    step = scenarios[0].steps.length - 1;
    draw();
    pause();
  } else {
    draw();
    play();
  }
})();
