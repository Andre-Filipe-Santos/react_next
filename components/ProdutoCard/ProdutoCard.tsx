// =====================================================================
// components/ProdutoCard/ProdutoCard.tsx
// Cartão de um produto. É usado em dois sítios (Produtos.tsx):
//   1. na lista da loja, com o botão "Adicionar ao carrinho";
//   2. no carrinho, com o botão "Remover do carrinho".
// O texto do botão e a função que ele executa chegam por props,
// por isso o mesmo componente serve para os dois casos.
// =====================================================================

// O componente usa um hook (useRouter), por isso corre no cliente
// (slides: "Hooks são client-side", 'use client').
"use client";

import { useRouter } from "next/navigation"; // slides: Hook useRouter
import { Produto } from "@/models/interfaces";

// Interface das props (slides: "props" com interface, como CardProps)
interface ProdutoCardProps {
  produto: Produto; // o produto a mostrar
  textoBotao: string; // texto do botão de ação ("Adicionar", "Remover"...)
  aoClicar: () => void; // função do pai, chamada no clique (slides: passar uma função ao filho)
}

// Desestruturação das props nos parâmetros (slides: props e desestruturação)
export default function ProdutoCard({ produto, textoBotao, aoClicar }: ProdutoCardProps) {
  // router permite navegar para outra rota com router.push (slides: useRouter)
  const router = useRouter();

  // A API devolve um link relativo para a imagem. Para obter o link absoluto,
  // junta-se o domínio da API como prefixo (enunciado do Lab 11), com uma
  // template string (slides: `/tecnologias/${index}`).
  const imgUrl = `https://deisishop.pw.deisi.ulusofona.pt${produto.image}`;

  // Event handler do botão "+info": abre a página do produto, /produtos/[id]
  const abrirDetalhe = () => {
    router.push(`/produtos/${produto.id}`);
  };

  return (
    // <article> estilizado com classes Tailwind (slides: Tailwind CSS)
    // shadow-md dá profundidade; hover:shadow-lg realça o cartão sob o rato
    <article className="flex flex-col items-center gap-2 bg-white p-4 rounded-xl shadow-md hover:shadow-lg">
      <p className="font-bold text-center">{produto.title}</p>

      {/* alt descreve a imagem para quem não a vê */}
      <img src={imgUrl} alt={produto.title} className="h-32 rounded-lg" />

      {/* Só o preço: descrição e rating ficam para a página de detalhe */}
      <p className="font-bold">{produto.price} €</p>

      <div className="flex gap-2">
        {/* Botão +info: navega para a página do produto */}
        <button
          onClick={abrirDetalhe}
          className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1 rounded-lg border border-slate-300"
        >
          +info
        </button>

        {/* Botão de ação: executa a função recebida do pai */}
        <button
          onClick={aoClicar}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
        >
          {textoBotao}
        </button>
      </div>
    </article>
  );
}
