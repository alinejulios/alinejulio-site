// Mapeamento de eventos do GA4 (plano completo em docs/ga4-plano-de-eventos.md).
//
// Um único ouvinte de clique classifica cada link pelo destino, então botões e
// links novos já entram medidos sem marcação extra:
//   wa.me                      → generate_lead       (evento-chave)
//   perfis da Aline            → social_click
//   arquivo do site            → material_download
//   outro site                 → reference_click
//   card de palestra (#id)     → select_content
//   cabeçalho, menu e rodapé   → navigation_click
//   demais links internos      → cta_click
// A posição na página (cta_location) vem do [data-ga-area] mais próximo, do
// cabeçalho/menu/rodapé ou do id da <section>.
// Bloco próprio: scripts clássicos compartilham o escopo global da página.
{
  const enviar = (nome, params) => window.gaEvent && window.gaEvent(nome, params);

  const SOCIAIS = [
    [/linkedin\.com\/in\/alinejulio\/?$/i, 'linkedin'],
    [/instagram\.com\/_alinejulios\/?$/i, 'instagram'],
    [/(^|\.)(x|twitter)\.com\/_alinejulios\/?$/i, 'x'],
  ];
  const ARQUIVO = /\.(pdf|jpe?g|png|webp|zip|md|txt)$/i;

  const snake = (s) => s.replace(/-/g, '_');

  const areaDe = (el) => {
    const marcada = el.closest('[data-ga-area]');
    if (marcada) return marcada.dataset.gaArea;
    if (el.closest('#mobile-menu')) return 'menu_mobile';
    if (el.closest('header')) return 'cabecalho';
    if (el.closest('footer')) return 'rodape';
    const secao = el.closest('section[id]');
    return secao ? snake(secao.id) : 'conteudo';
  };

  // Texto visível do link, sem ícones, avisos para leitor de tela e "(abre em nova aba)".
  const textoDe = (el) => {
    let t = el.dataset.gaText || el.getAttribute('aria-label') || '';
    if (!t) {
      const copia = el.cloneNode(true);
      copia.querySelectorAll('.sr-only, svg, [aria-hidden="true"]').forEach((n) => n.remove());
      t = copia.textContent;
    }
    return t.replace(/\s*\((abre|linkedin)[^)]*\)/gi, '').replace(/\s+/g, ' ').trim().slice(0, 100);
  };

  const tipoMaterial = (caminho) => {
    if (caminho.startsWith('/materiais/')) return 'slides';
    if (caminho.startsWith('/images/divulgacao/')) return 'foto_divulgacao';
    if (/\.md$/i.test(caminho)) return 'resumo_ia';
    return 'arquivo';
  };

  const aoClicar = (evento) => {
    // Clique do meio (abre em nova aba) chega como auxclick; os outros botões não contam.
    if (evento.type === 'auxclick' && evento.button !== 1) return;
    const link = evento.target.closest && evento.target.closest('a[href]');
    if (!link) return;

    let url;
    try { url = new URL(link.href, location.href); } catch { return; }

    const base = {
      cta_location: areaDe(link),
      link_text: textoDe(link),
      // Sem query string (a do WhatsApp é a mensagem inteira) e no limite de
      // 100 caracteres por valor de parâmetro do GA4.
      link_url: (url.origin + url.pathname + url.hash).slice(0, 100),
    };
    const interno = url.origin === location.origin;

    if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') {
      enviar('generate_lead', {
        ...base,
        contact_channel: 'whatsapp',
        lead_intent: link.dataset.gaIntent || 'nao_definida',
      });
      return;
    }

    const social = SOCIAIS.find(([re]) => re.test(url.hostname + url.pathname));
    if (social) {
      enviar('social_click', { ...base, social_network: social[1] });
      return;
    }

    if (interno && (link.hasAttribute('download') || ARQUIVO.test(url.pathname))) {
      const nome = url.pathname.split('/').pop();
      const artigo = link.closest('article[id]');
      enviar('material_download', {
        ...base,
        file_name: nome,
        file_extension: (nome.split('.').pop() || '').toLowerCase(),
        material_type: tipoMaterial(url.pathname),
        content_id: artigo ? artigo.id : undefined,
      });
      return;
    }

    if (!interno) {
      const artigo = link.closest('article[id]');
      enviar('reference_click', {
        ...base,
        link_domain: url.hostname.replace(/^www\./, ''),
        content_id: artigo ? artigo.id : undefined,
      });
      return;
    }

    // Card de palestra na home: aponta para a âncora da palestra em /palestras/.
    if (url.pathname === '/palestras/' && url.hash && link.classList.contains('card')) {
      const titulo = link.querySelector('h3');
      enviar('select_content', {
        ...base,
        link_text: titulo ? titulo.textContent.trim().slice(0, 100) : base.link_text,
        content_type: 'palestra',
        content_id: url.hash.slice(1),
      });
      return;
    }

    if (['cabecalho', 'menu_mobile', 'rodape'].includes(base.cta_location)) {
      enviar('navigation_click', base);
      return;
    }

    enviar('cta_click', base);
  };

  // Captura: registra o clique antes de a navegação começar.
  document.addEventListener('click', aoClicar, true);
  document.addEventListener('auxclick', aoClicar, true);

  // Seções vistas: uma vez por página, quando o topo da seção passa de 60% da
  // altura da tela. Mostra até onde as pessoas chegam e quantas veem o bloco
  // de chamada final antes de clicar (funil "viu → clicou").
  const secoes = document.querySelectorAll('[data-ga-view]');
  if (secoes.length && 'IntersectionObserver' in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          observador.unobserve(entrada.target);
          enviar('section_view', { section_name: entrada.target.dataset.gaView });
        });
      },
      { rootMargin: '0px 0px -40% 0px', threshold: 0 }
    );
    secoes.forEach((s) => observador.observe(s));
  }
}
