# Plano de eventos do GA4

Propriedade: `G-WD92JJ901K`. Implementação: `public/scripts/ga4-init.js` (configuração e função `gaEvent`), `public/scripts/analytics.js` (cliques e seções vistas) e `public/scripts/clarity-init.js` (Microsoft Clarity).

## Como funciona

- **Um ouvinte de clique para o site todo.** Ele classifica cada link pelo destino. Botões e links novos já entram medidos, sem marcação extra.
- **A posição do clique (`cta_location`)** vem do `data-ga-area` mais próximo. Sem ele, vale o cabeçalho, o menu, o rodapé ou o `id` da `<section>`.
- **Nomes:** eventos em inglês e `snake_case`, seguindo os eventos recomendados do GA4 quando existe um (`generate_lead`, `select_content`). Valores em português e `snake_case`.
- **Agrupamento de conteúdo:** cada página envia `content_group` (`inicio`, `sobre`, `palestras`, `erro_404`). Ele vem de `BaseLayout`, a partir da rota.
- **Ambiente local:** em `localhost` tudo vai com `debug_mode`. Os eventos aparecem no DebugView e no console (`[GA4] …`).

## Eventos

| Evento | Quando dispara | Parâmetros | Evento-chave? |
|---|---|---|---|
| `page_view` | Automático, em cada página | `content_group` | — |
| `generate_lead` | Clique em qualquer link de WhatsApp | `lead_intent` (`consultoria`, `palestra`, `projeto`), `contact_channel` (`whatsapp`), `cta_location`, `link_text`, `link_url` | **Sim** |
| `social_click` | Clique nos perfis da Aline (LinkedIn, Instagram, X) | `social_network`, `cta_location`, `link_text`, `link_url` | Opcional (LinkedIn) |
| `material_download` | Clique para baixar slides, fotos de divulgação ou o resumo `.md` | `material_type` (`slides`, `foto_divulgacao`, `resumo_ia`), `file_name`, `file_extension`, `content_id` (palestra), `cta_location`, `link_text` | Opcional |
| `copy_text` | Botão "Copiar bio" do kit de divulgação | `copy_target` (`bio_uma_linha`, `bio_curta`, `bio_media`), `copy_success` (`sim`, `nao`), `cta_location` | Opcional |
| `select_content` | Card de palestra na home | `content_type` (`palestra`), `content_id` (id da palestra), `cta_location`, `link_text` | — |
| `cta_click` | Botões e links internos no conteúdo (ex.: "Ver palestras e aulas") | `cta_location`, `link_text`, `link_url` | — |
| `navigation_click` | Links do cabeçalho, do menu mobile e do rodapé | `cta_location` (`cabecalho`, `menu_mobile`, `rodape`), `link_text`, `link_url` | — |
| `reference_click` | Links para outros sites (empresas, e-MEC, Educa, SEOcamp, coautoras, posts) | `link_domain`, `content_id`, `cta_location`, `link_text`, `link_url` | — |
| `section_view` | Uma vez por página, quando o topo da seção passa de 60% da altura da tela | `section_name` | — |
| `menu_open` | Abertura do menu no celular | `cta_location` | — |
| `whatsapp_prompt_close` | Fechar o balão do botão flutuante | `cta_location` | — |
| `page_not_found` | Página 404 | `page_location`, `page_referrer` | — |

### Valores de `cta_location` e `section_name`

| Página | Áreas |
|---|---|
| Todas | `topo`, `cabecalho`, `menu_mobile`, `rodape`, `botao_flutuante`, `cta_final` |
| Início | `atuacao`, `palestras_recentes` |
| Sobre | `trajetoria`, `kit_palestrante` |
| Palestras | `para_organizadores`, `historico` |
| 404 | `erro_404` |

## Configuração no GA4

Estado em 21/12/2026:

- [x] **Dimensões personalizadas** (escopo Evento): Posição do CTA (`cta_location`), Intenção do lead (`lead_intent`), Canal de contato (`contact_channel`), Rede social (`social_network`), Tipo de material (`material_type`), Seção vista (`section_name`), Bio copiada (`copy_target`), Cópia funcionou (`copy_success`) e ID do conteúdo (`content_id`). `link_text`, `link_url`, `link_domain`, `file_name`, `file_extension` e `content_type` já existem como dimensões padrão.
- [x] **Filtro "Tráfego de desenvolvedores"** ativo: os eventos enviados com `debug_mode` (testes em `localhost`) ficam fora dos relatórios. O filtro "Internal Traffic" continua em Teste, sem mudança.
- [x] **Retenção de dados** do evento em 14 meses (antes eram 2 meses). Vale só para os dados coletados daqui em diante.
- [ ] **Evento-chave `generate_lead`:** a interface só permite marcar um evento que já foi recebido. Depois do deploy e do primeiro clique em um botão de WhatsApp, vá em Admin > Exibição de dados > Eventos > Eventos recentes e clique na estrela de `generate_lead`. Se quiser, marque também `material_download` e `copy_text`.
- [ ] **Opcional:** em Fluxos de dados > Aline Julio > Medição otimizada, desligue "Downloads de arquivos". O `material_download` já cobre PDF, JPG e `.md`, com mais contexto. Os nomes são diferentes, então manter os dois não duplica a contagem.

## Microsoft Clarity

Projeto `zwmxph6ewz`, carregado por `public/scripts/clarity-init.js`.

- Só grava em `alinejulio.com` (e `www`). Em `localhost` e nas previews só cria a fila, sem gravar.
- O script é baixado depois do `load`, como o gtag.js, para não pesar no carregamento.
- Todo evento enviado por `gaEvent` também vai ao Clarity, com o mesmo nome (`clarity('event', …)`). No Clarity, use em Filtros > Eventos inteligentes, por exemplo `generate_lead` ou `material_download`, para ver as gravações das sessões que converteram.
- Em `generate_lead`, a sessão recebe a tag `lead_intent` e tem a gravação priorizada (`clarity('upgrade')`).
- A CSP em `vercel.json` libera `clarity.ms` e `c.bing.com`.
- **Integração recomendada:** no painel do Clarity, em Configurações > Configuração > Google Analytics, conecte a propriedade `G-WD92JJ901K`. Assim cada sessão no GA4 ganha o link da gravação.
- **LGPD:** o Clarity grava a navegação. Cite Clarity e Google Analytics na política de privacidade do site.

## Leituras sugeridas

- **Leads por intenção e origem:** `generate_lead` com as dimensões Intenção do lead × Posição do CTA. Mostra qual bloco gera mais contatos de consultoria e de palestra.
- **Funil do CTA final:** `section_view` com `section_name = cta_final`, seguido de `generate_lead` com `cta_location = cta_final`, por página (Exploração de funil).
- **Profundidade de leitura:** `section_view` por `section_name` e grupo de conteúdo.
- **Interesse de organizadores:** `material_download`, `copy_text` e `section_view` com `kit_palestrante`.
- **Links quebrados:** `page_not_found` por `page_location` e `page_referrer`.

## Ao mudar o site

- **Botão novo de WhatsApp:** use `CTAButton` com uma `Acao` que tenha `intencao`. Ele já envia `generate_lead`. Para uma intenção nova, acrescente o valor em `src/data/contato.ts` e nesta tabela.
- **Seção nova:** dê a ela um `id`, ou `data-ga-area="nome"`, para ter `cta_location`. Acrescente `data-ga-view="nome"` se ela também deve entrar em `section_view`.
- **Limites do GA4:** até 40 caracteres no nome do evento e 100 caracteres no valor de cada parâmetro. O script já corta `link_text` e `link_url` em 100 e tira a query string das URLs.
- **Dados pessoais:** não envie nome, e-mail ou telefone de visitantes em nenhum parâmetro.
