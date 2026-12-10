// =====================================================================
// app/produtos/[id]/page.tsx
// Página de um produto: rota dinâmica /produtos/[id]
// (slides: "Rotas Dinâmicas", [ ] na pasta define o parâmetro).
// Exemplo: /produtos/3 mostra o produto com id 3.
// =====================================================================

// Usa hooks (useParams, useRouter, useSWR): corre no cliente
"use client";

import useSWR from "swr"; // slides: Hook useSWR
import { useParams, useRouter } from "next/navigation"; // slides: Hooks useParams e useRouter
import { Produto } from "@/models/interfaces";
import ProdutoDetalhe from "@/components/ProdutoDetalhe/ProdutoDetalhe";

// fetcher: função que o useSWR usa para fazer o pedido (slides: useSWR).
// Trata os erros (enunciado: "fetcher que faça o tratamento adequado dos erros"):
// o fetch não falha sozinho com 404 ou 500, por isso, se a resposta não for ok,
// lança-se um erro, que o useSWR coloca em "error".
// (Sintaxe do if/throw igual à da função de compra do enunciado do Lab 11)
const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) {
      throw new Error(res.statusText);
    }
    return res.json();
  });

export default function ProdutoPage() {
  // 1. Parâmetro da rota: o nome da pasta [id] dá o nome da propriedade id
  //    (slides: useParams<{id: string}>(), o valor vem sempre como texto)
  const params = useParams<{ id: string }>();

  // 2. router para o botão de voltar (slides: router.push)
  const router = useRouter();

  // 3. Endpoint GET /products/{product_id} da API DEISI Shop
  const url = `https://deisishop.pw.deisi.ulusofona.pt/products/${params.id}`;

  // 4. Obter o produto com useSWR, da mesma forma que a lista de produtos.
  //    data é renomeado para produto (desestruturação com novo nome)
  const { data: produto, error, isLoading } = useSWR<Produto>(url, fetcher);

  // Event handler do botão de voltar
  const voltar = () => {
    router.push("/produtos");
  };

  // 5. Renderização condicional: primeiro o erro, depois o carregamento
  //    e, por fim, a falta de dados (slides: renderização condicional)
  if (error) {
    return <p>Erro ao obter o produto!</p>;
  }

  if (isLoading) {
    return <p>A carregar o produto...</p>;
  }

  if (!produto) {
    return <p>Produto não encontrado.</p>;
  }

  // 6. Com os dados prontos: componente de detalhe + botão para voltar
  return (
    <section className="flex flex-col items-center">
      {/* O produto é passado ao componente por props */}
      <ProdutoDetalhe produto={produto} />

      <button onClick={voltar} className="bg-white px-4 py-2 rounded-lg">
        Voltar à lista de produtos
      </button>
    </section>
  );
}
