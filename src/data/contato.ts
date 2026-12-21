// Destinos de contato centralizados. Sem formulário por enquanto: cada intenção
// abre o WhatsApp com uma mensagem pré-preenchida diferente, e o LinkedIn é a
// ação secundária. Trocar por um formulário no futuro é mudar só este arquivo.
import { LINKS } from './site';

export const WHATSAPP_NUMERO = '5511936188888';

export const MENSAGENS = {
  consultoria: 'Olá, Aline! Vim pelo seu site e quero conversar sobre consultoria de CRO.',
  palestra: 'Olá, Aline! Vim pelo seu site e quero convidar você para uma palestra ou aula.',
} as const;

export const whatsappUrl = (mensagem: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;

export interface Acao {
  label: string;
  href: string;
  external: boolean;
  /** Para onde o botão leva: define o ícone e o aviso para leitores de tela */
  canal: 'whatsapp' | 'linkedin';
  /** Intenção do contato, enviada ao GA4 como lead_intent no evento generate_lead */
  intencao?: 'consultoria' | 'palestra';
}

export const CTA: Record<'consultoria' | 'palestra' | 'linkedin', Acao> = {
  consultoria: { label: 'Falar sobre consultoria no WhatsApp', href: whatsappUrl(MENSAGENS.consultoria), external: true, canal: 'whatsapp', intencao: 'consultoria' },
  palestra: { label: 'Convidar pelo WhatsApp', href: whatsappUrl(MENSAGENS.palestra), external: true, canal: 'whatsapp', intencao: 'palestra' },
  linkedin: { label: 'Acompanhar no LinkedIn', href: LINKS.linkedin, external: true, canal: 'linkedin' },
};

/** Botão flutuante: mensagem própria, para quem ainda não escolheu um assunto */
export const MENSAGEM_FLUTUANTE = 'Olá, Aline! Vim pelo seu site e quero conversar sobre o meu projeto.';
export const WHATSAPP_FLUTUANTE = whatsappUrl(MENSAGEM_FLUTUANTE);
export const CHAMADA_FLUTUANTE = {
  titulo: 'Vamos conversar sobre o seu projeto?',
  acao: 'Me chame no WhatsApp',
};
