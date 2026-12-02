(() => {
  const root = document.documentElement;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const navLinks = [...nav.querySelectorAll('.nav-link')];
  root.dataset.theme = 'dark';
  const clock = document.querySelector('#local-clock');
  const hoursMinutes = document.querySelector('#clock-hours-minutes');
  const seconds = document.querySelector('#clock-seconds');
  const greeting = document.querySelector('#clock-greeting');
  const timezoneLabel = document.querySelector('#clock-timezone');
  let visitorTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  let timeSource = 'Browser time zone';
  function updateClock() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: visitorTimeZone, hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23', timeZoneName: 'short'
    }).formatToParts(now);
    const value = type => parts.find(part => part.type === type)?.value || '';
    const currentHoursMinutes = `${value('hour')}:${value('minute')}`;
    hoursMinutes.textContent = currentHoursMinutes;
    seconds.textContent = value('second');
    const zoneName = value('timeZoneName') || visitorTimeZone;
    timezoneLabel.textContent = `(${zoneName})`;
    timezoneLabel.title = `${visitorTimeZone} · ${timeSource}`;
    clock.dateTime = now.toISOString();
    clock.setAttribute('aria-label', `Local time ${currentHoursMinutes}:${value('second')} ${zoneName}`);
    const hour = Number(value('hour'));
    greeting.textContent = hour < 12 ? 'Good morning,' : hour < 18 ? 'Good afternoon,' : 'Good evening,';
  }
  async function resolveVisitorTimeZone() {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch('https://ipwho.is/', { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) return;
      const data = await response.json();
      const zone = data.success !== false && data.timezone?.id;
      if (typeof zone !== 'string') return;
      new Intl.DateTimeFormat('en-GB', { timeZone: zone }).format();
      visitorTimeZone = zone;
      timeSource = 'IP-based time zone';
      updateClock();
    } catch { /* Keep browser-local time if the lookup is unavailable. */ }
    finally { window.clearTimeout(timeout); }
  }
  resolveVisitorTimeZone();
  updateClock();
  window.setInterval(updateClock, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateClock(); });

  function setupNews() {
    const section = document.querySelector('#news');
    const list = document.querySelector('#news-list');
    const toggle = document.querySelector('.news-toggle');
    if (!section || !list || !toggle) return;
    const dateOf = item => Date.parse(item.querySelector('time')?.getAttribute('datetime') || '') || 0;
    [...list.children].sort((a, b) => dateOf(b) - dateOf(a)).forEach(item => list.appendChild(item));
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const expanded = section.classList.toggle('is-expanded');
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.querySelector('.news-toggle-label').textContent = expanded ? 'Show less' : 'Show all';
      toggle.querySelector('.news-toggle-icon').textContent = expanded ? '−' : '+';
    });
  }
  setupNews();

  function closeMenu() {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation menu');
  }
  menuButton.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', `${open ? 'Close' : 'Open'} navigation menu`);
  });
  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      menuButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  const wide = window.matchMedia('(min-width: 861px)');
  wide.addEventListener('change', event => { if (event.matches) closeMenu(); });

  function updateActiveLink() {
    const threshold = window.innerHeight * 0.35;
    let activeId = 'home';
    for (const link of navLinks) {
      const section = document.querySelector(link.getAttribute('href'));
      if (section.getBoundingClientRect().top <= threshold) activeId = section.id;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 10) activeId = 'contact';
    for (const link of navLinks) {
      const active = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  let pending = false;
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(() => { updateActiveLink(); pending = false; });
  }, { passive: true });
  updateActiveLink();
})();
