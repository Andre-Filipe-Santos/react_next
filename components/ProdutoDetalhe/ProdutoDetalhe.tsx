// =====================================================================
// components/ProdutoDetalhe/ProdutoDetalhe.tsx
// Mostra todos os detalhes de um produto num elemento <article>.
// Recebe o produto por props (enunciado do Lab 11: "Página produto").
// Não usa hooks: só recebe dados e devolve JSX.
// =====================================================================

import { Produto } from "@/models/interfaces";

// Interface das props (slides: props com interface)
interface ProdutoDetalheProps {
  produto: Produto;
}

export default function ProdutoDetalhe({ produto }: ProdutoDetalheProps) {
  // Link absoluto da imagem: domínio da API + caminho relativo (enunciado do Lab 11)
  const imgUrl = `https://deisishop.pw.deisi.ulusofona.pt${produto.image}`;

  return (
    // Estilo pedido no enunciado: margin (m-4), padding (p-6),
    // background (bg-white) e radius (rounded-2xl), com Tailwind
    <article className="flex flex-col items-center gap-3 m-4 p-6 bg-white text-slate-900 rounded-2xl shadow-md">
      <h2 className="text-2xl font-bold text-center">{produto.title}</h2>

      <img src={imgUrl} alt={produto.title} className="h-48 rounded-lg" />

      <p>Categoria: {produto.category}</p>

      <p className="text-center">{produto.description}</p>

      <p className="font-bold">Preço: {produto.price} €</p>

      {/* rating é um objeto: acede-se às suas propriedades com o ponto */}
      <p>
        Rating: {produto.rating.rate} ({produto.rating.count} avaliações)
      </p>
    </article>
  );
}
