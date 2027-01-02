// Os desenhos de linha da interface, no traço do Lucide (licença em assets/lucide-LICENSE.txt), e os arquivos originais da marca.
const DESENHOS = {
  certo: '<path d="m5 12.5 4.5 4.5L19.5 7"/>',
  errado: '<path d="M6 6l12 12M18 6 6 18"/>',
  mais: '<path d="M5 12h14M12 5v14"/>',
  menos: '<path d="M5 12h14"/>',
  sai: '<path d="M8 16 16.5 7.5M9.5 7.5h7v7"/>',
  toca: '<path d="M8 5.5v13l10.5-6.5Z"/>',
  pausa: '<path d="M8.5 6v12M15.5 6v12"/>',
  segue: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  anda: '<path d="m9.5 6 6 6-6 6"/>',
  estrela: '<path d="M12 2.5c.7 5.4 3.4 8.2 9.5 9.5-6.1 1.3-8.8 4.1-9.5 9.5-.7-5.4-3.4-8.2-9.5-9.5C8.6 10.7 11.3 7.9 12 2.5Z"/>',
  calendario: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  caneta: '<path d="M4.5 19.5l1-4.5L16 4.5a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L9 18.5ZM14 6.5l3.5 3.5"/>',
  livro: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5ZM12 6.5v13"/>',
  volta: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4L4.5 9M4.5 4v5h5"/>',
  conversa: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5c-1.3 0-2.5-.3-3.6-.9L4 19.5l1.4-4.4A7.5 7.5 0 1 1 20 11.5Z"/>',
  chave: '<circle cx="8" cy="15.5" r="4"/><path d="M11 12.5 19.5 4M16 7.5l2.5 2.5"/>',
  preco: '<path d="M12.5 4H19a1 1 0 0 1 1 1v6.5l-8.3 8.3a1 1 0 0 1-1.4 0l-6.1-6.1a1 1 0 0 1 0-1.4Z"/><path d="M15.8 8.2h.01"/>',
  selo: '<circle cx="12" cy="9.5" r="5.5"/><path d="m8.5 14-1.5 6.5 5-2.5 5 2.5-1.5-6.5"/>',
  pincel: '<path d="M19.5 4.5c-4 1-8 4.5-9.5 8l1.5 1.5c3.5-1.5 7-5.5 8-9.5ZM9.5 13.5c-2.5 0-3.5 2-3.5 3.5 0 1-.7 2-2 2.5 3.5 1 7-.5 7-4.5"/>',
  letra: '<path d="M3.5 18.5 8.5 6l5 12.5M5.3 14.5h6.4M18 4v4M16 6h4M18.5 12v5M16 14.5h5"/>',
  sino: '<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 6.5 2 6.5h-15s2-1.5 2-6.5ZM10 19.5c.5.7 1.2 1 2 1s1.5-.3 2-1"/>',
  app: '<rect x="4.5" y="4.5" width="15" height="15" rx="4.5"/><path d="M9.5 15.5v-7h2.8a2.2 2.2 0 0 1 0 4.4H9.5"/>',
  olho: '<path d="M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.5"/>',
};
export const icone = (nome, classe = '') =>
  `<svg class="ic ${classe}" viewBox="0 0 24 24" aria-hidden="true">${DESENHOS[nome]}</svg>`;

// Os SVGs originais do Stitch ficam no mesmo endereço na raiz e em /stitch/.
export const arte = (id, classe = '') =>
  `<img class="arte ${classe}" src="../stitch/arte-${id}.svg" alt="" width="96" height="96">`;
export const marca = () => `<span class="marca">${arte('01')}Prepara</span>`;
