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
  const clockFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  function updateClock() {
    const now = new Date();
    const currentSeconds = String(now.getSeconds()).padStart(2, '0');
    const currentHoursMinutes = clockFormatter.format(now);
    hoursMinutes.textContent = currentHoursMinutes;
    seconds.textContent = currentSeconds;
    clock.dateTime = now.toISOString();
    clock.setAttribute('aria-label', `Local time ${currentHoursMinutes}:${currentSeconds}`);
    const hour = now.getHours();
    greeting.textContent = hour < 12 ? 'Good morning,' : hour < 18 ? 'Good afternoon,' : 'Good evening,';
  }
  updateClock();
  window.setInterval(updateClock, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateClock(); });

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
