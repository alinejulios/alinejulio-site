// Microsoft Clarity (mapas de calor e gravações de sessão), projeto zwmxph6ewz.
// Arquivo próprio (mesma origem) em vez de inline, para a Content Security
// Policy (ver vercel.json) não precisar de 'unsafe-inline'. Como o gtag.js, o
// script do Clarity só é baixado depois do "load", fora do caminho crítico.
// A fila window.clarity já existe antes disso, então os eventos que
// window.gaEvent espelha aqui (ver ga4-init.js) não se perdem.
(function (c, l, a, r, i) {
  c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };

  // Fora do site publicado (localhost, previews) não grava sessões.
  if (!/(^|\.)alinejulio\.com$/.test(location.hostname)) return;

  function carregar() {
    var t = l.createElement(r);
    t.async = 1;
    t.src = 'https://www.clarity.ms/tag/' + i;
    var y = l.getElementsByTagName(r)[0];
    y.parentNode.insertBefore(t, y);
  }

  if (l.readyState === 'complete') carregar();
  else c.addEventListener('load', carregar);
})(window, document, 'clarity', 'script', 'zwmxph6ewz');
