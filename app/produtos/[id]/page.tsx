// =====================================================================
// app/produtos/[id]/page.tsx
// Página de um produto: rota dinâmica /produtos/[id]
// (slides: "Rotas Dinâmicas", [ ] na pasta define o parâmetro).
// Exemplo: /produtos/3 mostra o produto com id 3.
// Usa só a sintaxe dos slides (PDF WEB-13-REACT E NEXT).
// =====================================================================

// Usa hooks (useParams, useRouter, useSWR): corre no cliente
"use client";

import useSWR from "swr"; // slides: Hook useSWR
import { useParams, useRouter } from "next/navigation"; // slides: Hooks useParams e useRouter
import { Product } from "@/models/interfaces";
import ProdutoDetalhe from "@/components/ProdutoDetalhe/ProdutoDetalhe";

// fetcher (slides: "useSWR, para fetch de dados"), com tratamento de erros
// como pede o enunciado (Página produtos, ponto 6): se a resposta não for
// ok (por exemplo, um id que não existe dá 404), lança-se um erro, que o
// useSWR coloca em "error".
const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) {
      throw new Error(res.statusText);
    }
    return res.json();
  });

export default function ProdutoPage() {
  // 1. Parâmetro da rota: a pasta [id] dá o nome da propriedade id
  //    (slides: const params = useParams<{id: string}>())
  const params = useParams<{ id: string }>();

  // 2. router para o botão de voltar (slides: const router = useRouter())
  const router = useRouter();

  // 3. Endpoint GET /products/{product_id} da API DEISI Shop
  //    (slides: const url = `/api/amigos/${params.id}`)
  const url = `https://deisishop.pw.deisi.ulusofona.pt/products/${params.id}`;

  // 4. Obter o produto com useSWR, como na lista de produtos
  //    (slides: useSWR<Amigo>(url, fetcher), aqui com <Product>)
  const { data, error, isLoading } = useSWR<Product>(url, fetcher);

  // Event handler do botão de voltar (slides: router.push('/about'))
  const voltar = () => {
    router.push("/produtos");
  };

  // 5. Renderização condicional (slides: if (isLoading) return <p>...</p>)
  if (error) return <p>Erro ao obter o produto!</p>;
  if (isLoading) return <p>A carregar o produto...</p>;
  if (!data) return <p>Product não encontrado.</p>;

  // 6. Com os dados prontos: componente de detalhe + botão para voltar
  return (
    <section className="flex flex-col items-center">
      {/* O produto é passado ao componente por props */}
      <ProdutoDetalhe produto={data} />

      <button
        onClick={voltar}
        className="bg-white hover:bg-slate-100 text-slate-900 px-4 py-2 rounded-lg shadow-sm"
      >
        Voltar à lista de produtos
      </button>
    </section>
  );
}
