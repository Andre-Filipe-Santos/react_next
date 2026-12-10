// =====================================================================
// app/produtos/page.tsx
// Página da rota /produtos (slides: Página = page.tsx dentro de app/,
// a rota vem da localização da pasta).
// A página não usa hooks: limita-se a mostrar o componente Produtos,
// que tem 'use client' e faz todo o trabalho no browser.
// =====================================================================

import Produtos from "@/components/Produtos/Produtos";

// Nome da função segundo a rota (slides: ProdutosPage, SobrePage, ...)
export default function ProdutosPage() {
  return <Produtos />;
}
