// =====================================================================
// components/Produtos/Produtos.tsx
// Loja DEISI Shop (Lab 11): lista de produtos, pesquisa, ordenação,
// carrinho guardado no localStorage e compra (POST /buy).
//
// Notas sobre a sintaxe:
//   - Tudo o que não tem marca vem dos slides da cadeira.
//   - [ENUNCIADO] marca sintaxe que o próprio enunciado do Lab 11 pede
//     ou mostra (.includes(), .toLowerCase(), JSON.stringify, checkbox,
//     if (!res.ok) throw new Error, .then/.catch da função de compra).
//   - [JS] marca JavaScript básico que não aparece nos slides mas é
//     necessário para cumprir o enunciado (.sort, .reduce, JSON.parse,
//     .length, .toFixed).
// =====================================================================

// O componente usa hooks (useState, useEffect, useSWR), por isso tem de
// correr no cliente (slides: hooks são client-side, 'use client').
"use client";

// ---------------------------------------------------------------------
// IMPORTS
// ---------------------------------------------------------------------
import { useState, useEffect } from "react"; // slides: useState e useEffect
import useSWR from "swr"; // slides: Hook useSWR
import { Produto, RespostaCompra } from "@/models/interfaces";
import ProdutoCard from "@/components/ProdutoCard/ProdutoCard";

// ---------------------------------------------------------------------
// FETCHER
// Função que o useSWR usa para fazer o pedido (slides: useSWR recebe
// uma chave e uma função fetcher).
// O fetch não falha sozinho com 404 ou 500: se a resposta não for ok,
// lança-se um erro, que o useSWR coloca em "error".
// [ENUNCIADO] "Defina um fetcher que faça o tratamento adequado dos erros";
// o if/throw é o mesmo da função de compra do enunciado.
// ---------------------------------------------------------------------
const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) {
      throw new Error(res.statusText);
    }
    return res.json();
  });

// Endereços da API DEISI Shop
const urlProdutos = "https://deisishop.pw.deisi.ulusofona.pt/products";
const urlComprar = "https://deisishop.pw.deisi.ulusofona.pt/buy"; // URL corrigido (enunciado: "corrigindo o URL")

export default function Produtos() {
  // ===================================================================
  // 1. OBTER DADOS (slides: useSWR, para fetch de dados)
  //    data é renomeado para produtos (enunciado: "pode renomear")
  // ===================================================================
  const { data: produtos, error, isLoading } = useSWR<Produto[]>(urlProdutos, fetcher);

  // ===================================================================
  // 2. ESTADOS (slides: useState; com tipos <...> e com arrays)
  //    Todos os hooks ficam aqui em cima, antes de qualquer return,
  //    porque os hooks têm de ser chamados sempre pela mesma ordem.
  // ===================================================================

  // Texto da pesquisa, atualizado a cada tecla (enunciado: estado search)
  const [search, setSearch] = useState<string>("");

  // Opção de ordenação escolhida no <select> ("" = ordem da API)
  const [ordenacao, setOrdenacao] = useState<string>("");

  // Produtos que satisfazem a pesquisa, já ordenados (enunciado: filteredData)
  const [filteredData, setFilteredData] = useState<Produto[]>([]);

  // Carrinho: produtos selecionados para comprar.
  // O estado inicial é uma função (slides: "O estado inicial pode ser uma
  // função" + "useEffect para guardar estado no localStorage"):
  //   - no servidor não existe window nem localStorage, devolve-se [];
  //   - no browser, lê-se o carrinho guardado ou começa vazio.
  const [cart, setCart] = useState<Produto[]>(() => {
    if (typeof window === "undefined") return [];
    const cartGuardado = localStorage.getItem("cart");
    // [JS] JSON.parse converte o texto guardado de volta num array
    return cartGuardado ? JSON.parse(cartGuardado) : [];
  });

  // Checkbox "estudante DEISI" (enunciado: guardar num estado)
  const [estudante, setEstudante] = useState<boolean>(false);

  // Cupão de desconto (enunciado: guardar num estado)
  const [cupao, setCupao] = useState<string>("");

  // Resposta da API depois da compra (começa sem valor: undefined)
  const [resposta, setResposta] = useState<RespostaCompra>();

  // Mensagem de erro da compra (texto vazio = sem erro)
  const [erroCompra, setErroCompra] = useState<string>("");

  // ===================================================================
  // 3. EFEITOS (slides: useEffect( () => {...}, [dependencias] ))
  // ===================================================================

  // 3.1 Pesquisa + ordenação.
  // Executa depois da renderização e sempre que search, ordenacao ou
  // produtos mudam (produtos muda quando os dados chegam da API).
  useEffect(() => {
    // Enquanto os dados não chegam, não há nada para filtrar
    if (!produtos) return;

    // [ENUNCIADO] .toLowerCase() em ambos os lados: a pesquisa não
    // distingue maiúsculas de minúsculas.
    const textoPesquisa = search.toLowerCase();

    // filter cria um array novo só com os produtos cujo nome contém o texto
    // (slides: produtos.filter(...); [ENUNCIADO] .includes())
    const resultado = produtos.filter((produto) =>
      produto.title.toLowerCase().includes(textoPesquisa)
    );

    // [JS] .sort ordena o array; a função de comparação devolve um número
    // negativo quando a deve vir antes de b. Ordena-se "resultado", que é
    // um array novo, por isso a lista original de produtos não muda.
    // O preço vem como texto ("22.50"), por isso usa-se Number() (slides).
    if (ordenacao === "nome-asc") {
      resultado.sort((a, b) => (a.title > b.title ? 1 : -1)); // A → Z
    }
    if (ordenacao === "nome-desc") {
      resultado.sort((a, b) => (a.title < b.title ? 1 : -1)); // Z → A
    }
    if (ordenacao === "preco-asc") {
      resultado.sort((a, b) => Number(a.price) - Number(b.price)); // mais barato primeiro
    }
    if (ordenacao === "preco-desc") {
      resultado.sort((a, b) => Number(b.price) - Number(a.price)); // mais caro primeiro
    }

    setFilteredData(resultado);
  }, [search, ordenacao, produtos]);

  // 3.2 Guardar o carrinho no localStorage sempre que ele muda
  // (slides: "useEffect para guardar estado no localStorage").
  // [ENUNCIADO] o localStorage só guarda texto: JSON.stringify converte
  // o array de produtos numa string.
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // ===================================================================
  // 4. EVENT HANDLERS
  // ===================================================================

  // Adiciona um produto ao carrinho: novo array com os produtos antigos
  // (...cart) e o novo no fim (slides: setTarefas([... tarefas, novaTarefa]))
  function adicionarAoCart(produto: Produto) {
    setCart([...cart, produto]);
  }

  // Remove do carrinho o produto que está na posição "indice".
  // filter mantém todos os elementos cuja posição é diferente de indice.
  function removerDoCart(indice: number) {
    setCart(cart.filter((produto, i) => i !== indice));
  }

  // Compra os produtos do carrinho: pedido POST /buy à API DEISI Shop.
  // [ENUNCIADO] função "buy" do enunciado, com o URL corrigido e os
  // valores do checkbox e do cupão guardados nos estados.
  function comprar() {
    fetch(urlComprar, {
      method: "POST", // slides: fetch com method, headers e body
      body: JSON.stringify({
        products: cart.map((produto) => produto.id), // só os ids dos produtos
        name: "",
        student: estudante, // true se o checkbox estiver marcado
        coupon: cupao, // texto do cupão ("" se não houver)
      }),
      headers: {
        "Content-Type": "application/json", // o body vai em JSON
      },
    })
      .then((response) => {
        // Um 400 ou 500 não vai sozinho para o catch: lança-se o erro
        if (!response.ok) {
          throw new Error(response.statusText);
        }
        return response.json(); // converte o corpo da resposta em objeto
      })
      .then((dados) => {
        setResposta(dados); // guarda a resposta para a mostrar na página
        setErroCompra(""); // limpa um erro anterior
        setCart([]); // compra feita: esvazia o carrinho
      })
      .catch(() => {
        setErroCompra("Erro ao comprar. Verifique o carrinho e o cupão.");
      });
  }

  // ===================================================================
  // 5. RENDERIZAÇÃO CONDICIONAL (slides: tratar erro e carregamento)
  //    Primeiro o erro, depois o carregamento, depois a falta de dados.
  // ===================================================================
  if (error) {
    return <p>Erro ao obter os dados!</p>;
  }

  if (isLoading) {
    return <p>A carregar os dados...</p>;
  }

  if (!produtos) {
    return <p>Sem dados</p>;
  }

  // [JS] .reduce soma os preços do carrinho, começando em 0.
  // Number() converte cada preço de texto para número.
  const total = cart.reduce((soma, produto) => soma + Number(produto.price), 0);

  // ===================================================================
  // 6. JSX
  // ===================================================================
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold">Loja</h2>

      {/* ---------- Pesquisa e ordenação ---------- */}
      <div className="flex flex-wrap gap-4">
        {/* Input controlado: value vem do estado e onChange atualiza-o
            a cada tecla (slides: "Input de texto com useState") */}
        <input
          type="text"
          placeholder="Pesquisar pelo nome..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="bg-white px-3 py-1 rounded-lg"
        />

        {/* Select controlado (slides: "Seletor com useState") */}
        <select
          value={ordenacao}
          onChange={(event) => setOrdenacao(event.target.value)}
          className="bg-white px-3 py-1 rounded-lg"
        >
          <option value="">Ordem da API</option>
          <option value="nome-asc">Nome (A-Z)</option>
          <option value="nome-desc">Nome (Z-A)</option>
          <option value="preco-asc">Preço crescente</option>
          <option value="preco-desc">Preço decrescente</option>
        </select>
      </div>

      {/* ---------- Lista de produtos ---------- */}
      {/* map cria um ProdutoCard por produto; a key é o id, único e estável
          (slides: listas com map e key) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredData.map((produto) => (
          <ProdutoCard
            key={produto.id}
            produto={produto}
            textoBotao="+ Carrinho"
            aoClicar={() => adicionarAoCart(produto)}
          />
        ))}
      </div>

      {/* && mostra a mensagem só se as duas condições forem verdadeiras
          (slides: renderização condicional com &&) */}
      {search !== "" && filteredData.length === 0 && <p>Nenhum produto encontrado.</p>}

      {/* ---------- Carrinho ---------- */}
      <section className="flex flex-col gap-4 bg-white p-4 rounded-xl">
        <h2 className="text-2xl font-bold">Carrinho</h2>

        {/* Mesmo componente ProdutoCard, agora com o botão de remover.
            O mesmo produto pode estar várias vezes no carrinho, por isso
            a key é a posição (index) na lista. */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cart.map((produto, index) => (
            <ProdutoCard
              key={index}
              produto={produto}
              textoBotao="Remover"
              aoClicar={() => removerDoCart(index)}
            />
          ))}
        </div>

        {/* [JS] .toFixed(2) mostra sempre duas casas decimais */}
        <p className="font-bold">Custo total: {total.toFixed(2)} €</p>

        {/* ---------- Compra ---------- */}
        {/* [ENUNCIADO] checkbox "estudante DEISI": num checkbox o valor
            está em event.target.checked (true ou false) */}
        <label className="flex gap-2">
          <input
            type="checkbox"
            checked={estudante}
            onChange={(event) => setEstudante(event.target.checked)}
          />
          <span>Estudante DEISI</span>
        </label>

        {/* Input de texto para o cupão de desconto */}
        <input
          type="text"
          placeholder="Cupão de desconto"
          value={cupao}
          onChange={(event) => setCupao(event.target.value)}
          className="bg-slate-100 px-3 py-1 rounded-lg"
        />

        {/* Botão Comprar: no clique chama a função comprar */}
        <button onClick={comprar} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Comprar
        </button>

        {/* Resposta da compra: só aparece depois de a API responder */}
        {resposta && (
          <div>
            <p>{resposta.message}</p>
            <p>Total a pagar: {resposta.totalCost} €</p>
            <p>Referência de pagamento: {resposta.reference}</p>
          </div>
        )}

        {/* Mensagem de erro: só aparece se o texto não estiver vazio */}
        {erroCompra && <p>{erroCompra}</p>}
      </section>
    </section>
  );
}
