// =====================================================================
// app/produtos/page.tsx
// Página da rota /produtos (slides: Página = page.tsx dentro de app/,
// a rota vem da localização da pasta).
// Mostra o componente Produtos, que faz todo o trabalho no browser.
// =====================================================================

// Enunciado (Página produtos, ponto 4): "os hooks devem ser executados do
// lado do cliente, pelo que deve incluir 'use client' na página".
"use client";

import Produtos from "@/components/Produtos/Produtos";

// Nome da função segundo a rota (slides: ProdutosPage, SobrePage, ...)
export default function ProdutosPage() {
  return <Produtos />;
}
