(function () {
  try {
    var theme = localStorage.getItem('kiracerdas_theme');
    if (!theme) {
      var raw = localStorage.getItem('kiracerdas_state_v1');
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && (parsed.theme === 'dark' || parsed.theme === 'light')) {
          theme = parsed.theme;
        }
      }
    }
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }

  function activateFonts() {
    var link = document.getElementById('kc-google-fonts');
    if (!link) return;
    if (link.sheet) {
      link.media = 'all';
      return;
    }
    link.addEventListener(
      'load',
      function () {
        link.media = 'all';
      },
      { once: true }
    );
  }

  if (document.getElementById('kc-google-fonts')) {
    activateFonts();
  } else {
    document.addEventListener('DOMContentLoaded', activateFonts, { once: true });
  }
})();
