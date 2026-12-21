// Bloco próprio: scripts clássicos compartilham o escopo global da página.
{
  const cta = document.getElementById('whatsapp-cta');
  const footer = document.querySelector('footer');
  const fechar = cta && cta.querySelector('[data-wa-fechar]');
  const CHAVE = 'wa-chamada-fechada';

  if (cta) {
    // Balão fechado nesta visita: só o círculo verde continua.
    try {
      if (sessionStorage.getItem(CHAVE)) cta.classList.add('is-closed');
    } catch {}

    if (fechar) {
      fechar.addEventListener('click', () => {
        cta.classList.add('is-closed');
        try { sessionStorage.setItem(CHAVE, '1'); } catch {}
        if (window.gaEvent) window.gaEvent('whatsapp_prompt_close', { cta_location: 'botao_flutuante' });
        // O foco vai para o botão verde, que continua na tela.
        const link = cta.querySelector('a');
        if (link) link.focus();
      });
    }
  }

  // Esconde a chamada quando o rodapé entra na tela, para que ela nunca cubra
  // o copyright nem os links do rodapé.
  if (cta && footer && 'IntersectionObserver' in window) {
    const focaveis = cta.querySelectorAll('a, button');
    const observer = new IntersectionObserver(
      ([entry]) => {
        const hide = entry.isIntersecting;
        // Estilo direto (e não classes do Tailwind, que não lê a pasta public/)
        cta.style.visibility = hide ? 'hidden' : '';
        cta.style.opacity = hide ? '0' : '';
        cta.toggleAttribute('aria-hidden', hide);
        focaveis.forEach((el) => {
          if (hide) el.setAttribute('tabindex', '-1');
          else el.removeAttribute('tabindex');
        });
      },
      { threshold: 0 }
    );
    observer.observe(footer);
  }
}
