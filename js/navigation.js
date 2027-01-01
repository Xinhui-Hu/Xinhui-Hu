(() => {
  const toggle = document.querySelector('.menu');
  const links = document.querySelector('#links');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    links.classList.toggle('visible', open);
  }
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('visible')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('visible')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('header')) setMenu(false);
  });
  window.addEventListener('pageshow', () => setMenu(false));

  // Keep the chosen homepage view when following a relative page link.
  function syncViewLinks(classic) {
    document.querySelectorAll('header a, .home-link').forEach(link => {
      const page = link.getAttribute('href').split('?')[0];
      link.setAttribute('href', page + (classic ? '?view=classic' : ''));
    });
  }
  syncViewLinks(new URLSearchParams(location.search).get('view') === 'classic');
  document.querySelector('#classic')?.addEventListener('click', () => syncViewLinks(true));
  document.querySelector('#explore')?.addEventListener('click', () => syncViewLinks(false));
})();


/* ── CV Print ─────────────────────────────────── */

document.getElementById('cv-print')?.addEventListener('click', () => {
  window.print();
});


/* Open links in new tabs */
document.querySelectorAll('a[href]:not([target]):not([download])')
  .forEach(link => {
    const href = link.getAttribute('href').trim();

    if (!href || href.startsWith('#')) return;
    if (!['http:', 'https:', 'file:'].includes(link.protocol)) return;

    link.target = '_blank';
    link.relList.add('noopener');
  });

// Internal and external link behavior
document.querySelectorAll('a[href]').forEach(link => {

  if (!link.getAttribute('href') || link.hasAttribute('download')) {
    return;
  }

  if (!['http:', 'https:', 'file:'].includes(link.protocol)) {
    return;
  }

  if (link.origin === window.location.origin) {
    link.target = '_self';
  } else {
    link.target = '_blank';
    link.relList.add('noopener');
  }

});