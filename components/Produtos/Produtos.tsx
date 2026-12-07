"use client";

import useSWR from "swr";
import { Produto } from "@/models/interfaces";
import ProdutoCard from "../ProdutoCard/ProdutoCard";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Produtos() {
  //obter dados

  const url = "https://deisishop.pw.deisi.ulusofona.pt/products";
  const { data: produtos, error, isLoading } = useSWR<Produto[]>(url, fetcher);

  //renderizacao
  if (error) {
    return <p>Erro ao obter os dados!</p>;
  }

  if (isLoading) {
    return <p>A carregar os Dados!</p>;
  }

  if (!produtos) {
    return <p>Sem dados</p>;
  }

  return (
    <div>
      <h2>Loja</h2>
      {produtos.map((produto) => (
        ProdutoCard(produto)
      ))}
    </div>
  );
}
