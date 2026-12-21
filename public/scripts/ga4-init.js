window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

// Em localhost os eventos vão com debug_mode: aparecem no DebugView do GA4 e
// são descartados dos relatórios pelo filtro "Tráfego de desenvolvedores"
// (Admin > Coleta e modificação de dados > Filtros de dados). Também saem no console.
var GA_DEV = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

// Agrupamento de conteúdo (Relatórios > Engajamento > Páginas e telas > "Grupo de conteúdo").
// Vem de <html data-ga-group>, definido em BaseLayout a partir da rota.
var GA_GROUP = document.documentElement.dataset.gaGroup || 'outros';

gtag('js', new Date());
gtag('config', 'G-WD92JJ901K', Object.assign(
  { content_group: GA_GROUP },
  GA_DEV ? { debug_mode: true } : {}
));

// Ponto único de envio de eventos personalizados (usado pelos outros scripts
// de /scripts). Parâmetros vazios são removidos para não poluir os relatórios.
window.gaEvent = function (nome, params) {
  var limpo = {};
  for (var k in params || {}) {
    if (params[k] !== undefined && params[k] !== null && params[k] !== '') limpo[k] = params[k];
  }
  gtag('event', nome, limpo);
  if (GA_DEV) console.debug('[GA4]', nome, limpo);
  // Espelha no Clarity como evento inteligente, para filtrar gravações e mapas
  // de calor pelos mesmos nomes. Sessões com lead têm a gravação priorizada.
  if (typeof window.clarity === 'function') {
    window.clarity('event', nome);
    if (nome === 'generate_lead') {
      window.clarity('set', 'lead_intent', limpo.lead_intent || 'nao_definida');
      window.clarity('upgrade', 'generate_lead');
    }
  }
};

// 404: registra qual endereço quebrou e de onde a pessoa veio, para corrigir links.
if (GA_GROUP === 'erro_404') {
  window.gaEvent('page_not_found', {
    page_location: location.href,
    page_referrer: document.referrer || '(direto)',
  });
}

// Carrega o gtag.js (~157KB) só depois do "load", pra não competir com o
// carregamento crítico da página (CSS, fontes) nem atrasar o LCP.
function loadGtagScript() {
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-WD92JJ901K';
  document.head.appendChild(script);
}

if (document.readyState === 'complete') {
  loadGtagScript();
} else {
  window.addEventListener('load', loadGtagScript);
}
