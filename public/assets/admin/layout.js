/* SJIM Admin — layout: sidebar mobile, dropdown user, penanda menu aktif */
(function () {
  'use strict';

  var sidebar = document.getElementById('taSidebar');
  var scrim = document.getElementById('taScrim');
  var menuBtn = document.getElementById('taMenuBtn');

  function setMobile(open) {
    if (sidebar) sidebar.classList.toggle('is-open', open);
    if (scrim) scrim.classList.toggle('is-open', open);
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMobile(!(sidebar && sidebar.classList.contains('is-open')));
    });
  }
  if (scrim) scrim.addEventListener('click', function () { setMobile(false); });

  var userBtn = document.getElementById('taUserBtn');
  var userMenu = document.getElementById('taUserMenu');
  if (userBtn && userMenu) {
    userBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      userMenu.classList.toggle('is-open');
    });
    document.addEventListener('click', function (e) {
      if (!userMenu.contains(e.target)) userMenu.classList.remove('is-open');
    });
  }

  function currentNav() {
    if (window.location.pathname.indexOf('/admin/manage') === 0) {
      return (window.location.hash || '#/dashboard').replace(/^#\/?/, '') || 'dashboard';
    }
    if (window.location.pathname.replace(/\/$/, '') === '/admin') return 'dashboard';
    return '';
  }

  function paintNav() {
    var current = currentNav();
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === current);
    });
  }

  window.addEventListener('hashchange', paintNav);
  document.addEventListener('DOMContentLoaded', paintNav);
  paintNav();
})();
