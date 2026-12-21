// Bloco próprio: scripts clássicos compartilham o escopo global da página.
{
  const button = document.getElementById('mobile-menu-button');
  const menu = document.getElementById('mobile-menu');

  if (button && menu) {
    const iconOpen = button.querySelector('[data-icon="open"]');
    const iconClose = button.querySelector('[data-icon="close"]');

    const setOpen = (open) => {
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.classList.toggle('hidden', !open);
      iconOpen?.classList.toggle('hidden', open);
      iconClose?.classList.toggle('hidden', !open);
    };

    button.addEventListener('click', () => {
      const abrir = button.getAttribute('aria-expanded') !== 'true';
      setOpen(abrir);
      if (abrir && window.gaEvent) window.gaEvent('menu_open', { cta_location: 'cabecalho' });
    });

    // Esc fecha o menu e devolve o foco ao botão
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        button.focus();
      }
    });
  }
}

// Cabeçalho flutuante: ao sair do topo, o fundo vira um cartão (ver .is-stuck no CSS)
{
  const header = document.getElementById('site-header');

  if (header) {
    let ticking = false;
    const update = () => {
      header.classList.toggle('is-stuck', window.scrollY > 8);
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }
}
