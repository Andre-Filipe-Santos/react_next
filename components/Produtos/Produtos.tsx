// =====================================================================
// components/Produtos/Produtos.tsx
// Loja DEISI Shop (Lab 11): lista de produtos, pesquisa, ordenação,
// carrinho guardado no localStorage e compra (POST /buy).
//
// Todo o código usa só a sintaxe dos slides (PDF WEB-13-REACT E NEXT).
// Há apenas três exceções, marcadas com [FORA DO PDF]:
//   .toLowerCase() e .includes() -> o enunciado da "Pesquisa" pede-os
//                                   pelo nome;
//   .sort()                      -> sem ele não é possível ordenar.
// =====================================================================

// O componente usa hooks (useState, useEffect, useSWR): corre no cliente
// (slides: "Hooks são client-side", 'use client').
"use client";

// ---------------------------------------------------------------------
// IMPORTS
// ---------------------------------------------------------------------
import { useState, useEffect } from "react"; // slides: useState e useEffect
import useSWR from "swr"; // slides: Hook useSWR
import { Produto, RespostaCompra } from "@/models/interfaces";
import ProdutoCard from "@/components/ProdutoCard/ProdutoCard";

// ---------------------------------------------------------------------
// FETCHER (slides: "useSWR, para fetch de dados")
// Função que o useSWR usa para fazer o pedido: faz o fetch e converte a
// resposta de JSON para objeto. Se o pedido falhar, o useSWR coloca o
// erro em "error", que é tratado na renderização (passo 5).
// ---------------------------------------------------------------------
const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Produtos() {
  // ===================================================================
  // 1. OBTER DADOS (slides: const { data, error, isLoading } = useSWR(url, fetcher))
  // ===================================================================
  const url = "https://deisishop.pw.deisi.ulusofona.pt/products";
  const { data, error, isLoading } = useSWR<Produto[]>(url, fetcher);

  // ===================================================================
  // 2. ESTADOS (slides: useState, com tipo <...>)
  //    Os hooks ficam todos aqui em cima, antes de qualquer return.
  // ===================================================================

  // Texto da pesquisa (enunciado: estado search)
  const [search, setSearch] = useState<string>("");

  // Opção escolhida no <select> de ordenação ("" = ordem da API)
  const [ordenacao, setOrdenacao] = useState<string>("");

  // Produtos que satisfazem a pesquisa, já ordenados (enunciado: filteredData)
  const [filteredData, setFilteredData] = useState<Produto[]>([]);

  // Carrinho: produtos selecionados (enunciado: estado cart)
  // (slides: useState<string[]>([]), estado com array)
  const [cart, setCart] = useState<Produto[]>([]);

  // Checkbox "estudante DEISI" (slides: useState(false), como isLoggedIn)
  const [estudante, setEstudante] = useState<boolean>(false);

  // Cupão de desconto (slides: "Input de texto com useState")
  const [cupao, setCupao] = useState<string>("");

  // Resposta da API à compra. Começa com os campos vazios: enquanto
  // reference estiver vazia, a resposta não é mostrada.
  const [resposta, setResposta] = useState<RespostaCompra>({
    totalCost: "",
    reference: "",
    message: "",
  });

  // ===================================================================
  // 3. EFEITOS (slides: useEffect( () => {...}, [dependencias] ))
  // ===================================================================

  // 3.1 Pesquisa e ordenação.
  // Corre depois da renderização e sempre que search, ordenacao ou data
  // mudam (data muda quando os produtos chegam da API).
  useEffect(() => {
    // Enquanto os dados não chegam, não há nada para filtrar
    if (!data) return;

    // [FORA DO PDF] .toLowerCase() e .includes(), pedidos pelo enunciado:
    // passa tudo para minúsculas (pesquisa "case insensitive") e mantém
    // os produtos cujo nome contém o texto pesquisado.
    // (slides: produtos.filter(produto => ...))
    const resultado = data.filter((produto) =>
      produto.title.toLowerCase().includes(search.toLowerCase())
    );

    // [FORA DO PDF] .sort() ordena o array "resultado" (um array novo,
    // criado pelo filter). A função de comparação devolve 1 se a deve
    // ficar depois de b, ou -1 se deve ficar antes (slides: operador ternário).
    // O preço vem como texto ("22.50"): Number() converte-o (slides).
    if (ordenacao === "nome-asc") {
      resultado.sort((a, b) => (a.title > b.title ? 1 : -1)); // A → Z
    }
    if (ordenacao === "nome-desc") {
      resultado.sort((a, b) => (a.title < b.title ? 1 : -1)); // Z → A
    }
    if (ordenacao === "preco-asc") {
      resultado.sort((a, b) => (Number(a.price) > Number(b.price) ? 1 : -1)); // mais barato primeiro
    }
    if (ordenacao === "preco-desc") {
      resultado.sort((a, b) => (Number(a.price) < Number(b.price) ? 1 : -1)); // mais caro primeiro
    }

    setFilteredData(resultado);
  }, [search, ordenacao, data]);

  // 3.2 Guardar o carrinho no localStorage sempre que ele muda
  // (slides: "useEffect para guardar estado no localStorage":
  //  localStorage.setItem dentro de useEffect com o estado nas dependências).
  // O localStorage só guarda texto: JSON.stringify converte o array numa
  // string (slides: JSON.stringify; enunciado: "Converta para string").
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // ===================================================================
  // 4. EVENT HANDLERS
  // ===================================================================

  // Adiciona um produto: novo array com os produtos que já lá estavam
  // e o novo no fim (slides: setTarefas([... tarefas, novaTarefa]))
  function adicionarAoCart(produto: Produto) {
    setCart([...cart, produto]);
  }

  // Remove o produto que está na posição "indice": o filter mantém todos
  // os elementos cuja posição NÃO é igual a indice
  // (slides: .filter; ! como em setIsLoggedIn(!isLoggedIn); ===)
  function removerDoCart(indice: number) {
    setCart(cart.filter((produto, i) => !(i === indice)));
  }

  // Compra: pedido POST /buy à API (slides: "No frontend, pedido POST",
  // fetch com method, headers e body, e await res.json()).
  async function comprar() {
    const urlCompra = "https://deisishop.pw.deisi.ulusofona.pt/buy";
    const res = await fetch(urlCompra, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        products: cart.map((produto) => produto.id), // só os ids (slides: map)
        name: "",
        student: estudante, // true se o checkbox estiver marcado
        coupon: cupao, // texto do cupão ("" se não houver)
      }),
    });
    const resultado = await res.json();

    // Guarda a resposta para a mostrar na página
    setResposta(resultado);

    // Se a compra correu bem (há referência de pagamento), esvazia o carrinho
    if (resultado.reference) {
      setCart([]);
    }
  }

  // ===================================================================
  // 5. RENDERIZAÇÃO CONDICIONAL (slides: if (isLoading) return <p>...</p>)
  //    Primeiro o erro, depois o carregamento, depois a falta de dados.
  // ===================================================================
  if (error) return <p>Erro ao obter os dados!</p>;
  if (isLoading) return <p>A carregar os dados...</p>;
  if (!data) return <p>Sem dados</p>;

  // Custo total do carrinho: começa em 0 e o map soma o preço de cada
  // produto (slides: let; map; Number() converte o preço de texto para número)
  let total = 0;
  cart.map((produto) => {
    total = total + Number(produto.price);
  });

  // ===================================================================
  // 6. JSX
  // ===================================================================
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold">Loja</h2>

      {/* ---------- Pesquisa e ordenação ---------- */}
      {/* text-slate-900: texto escuro nos campos (em modo escuro o texto
          herdado do body é claro e não se via no fundo branco) */}
      <div className="flex gap-4">
        {/* Input controlado (slides: "Input de texto com useState"):
            value vem do estado, onChange atualiza-o a cada tecla */}
        <input
          type="text"
          placeholder="Pesquisar pelo nome..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="flex-1 bg-white text-slate-900 px-3 py-2 rounded-lg shadow-sm"
        />

        {/* Select controlado (slides: "Seletor com useState") */}
        <select
          value={ordenacao}
          onChange={(event) => setOrdenacao(event.target.value)}
          className="bg-white text-slate-900 px-3 py-2 rounded-lg shadow-sm"
        >
          <option value="">Ordem da API</option>
          <option value="nome-asc">Nome (A-Z)</option>
          <option value="nome-desc">Nome (Z-A)</option>
          <option value="preco-asc">Preço crescente</option>
          <option value="preco-desc">Preço decrescente</option>
        </select>
      </div>

      {/* ---------- Lista de produtos ---------- */}
      {/* Um ProdutoCard por produto; key = id, único (slides: map e key) */}
      <div className="grid grid-cols-2 gap-4">
        {filteredData.map((produto) => (
          <ProdutoCard
            key={produto.id}
            produto={produto}
            textoBotao="+ Carrinho"
            aoClicar={() => adicionarAoCart(produto)}
          />
        ))}
      </div>

      {/* ---------- Carrinho ---------- */}
      <section className="flex flex-col gap-4 bg-slate-50 text-slate-900 p-6 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold">Carrinho</h2>

        {/* Mesmo componente ProdutoCard, agora com o botão para remover.
            O mesmo produto pode estar várias vezes no carrinho, por isso
            a key é a posição na lista (slides: key={index}). */}
        <div className="grid grid-cols-2 gap-4">
          {cart.map((produto, index) => (
            <ProdutoCard
              key={index}
              produto={produto}
              textoBotao="Remover"
              aoClicar={() => removerDoCart(index)}
            />
          ))}
        </div>

        <p className="text-lg font-bold border-t border-slate-200 pt-4">Custo total: {total} €</p>

        {/* ---------- Compra ---------- */}
        {/* Checkbox: cada clique inverte o estado com !
            (slides: setIsLoggedIn(!isLoggedIn)) */}
        <div className="flex items-center gap-2">
          <input type="checkbox" onChange={() => setEstudante(!estudante)} />
          <p>Estudante DEISI</p>
        </div>

        {/* Input de texto para o cupão (slides: input controlado) */}
        <input
          type="text"
          placeholder="Cupão de desconto"
          value={cupao}
          onChange={(event) => setCupao(event.target.value)}
          className="bg-white text-slate-900 px-3 py-2 rounded-lg border border-slate-300"
        />

        {/* Botão Comprar: no clique chama a função comprar (slides: onClick) */}
        <button
          onClick={comprar}
          className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-lg"
        >
          Comprar
        </button>

        {/* Resposta da compra: só aparece quando há referência
            (slides: && para renderizar só quando a condição é verdadeira) */}
        {resposta.reference && (
          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
            <p>{resposta.message}</p>
            <p>Total a pagar: {resposta.totalCost} €</p>
            <p>Referência de pagamento: {resposta.reference}</p>
          </div>
        )}

        {/* Se a API recusar a compra, devolve o motivo em "error" */}
        {resposta.error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <p>{resposta.error}</p>
          </div>
        )}
      </section>
    </section>
  );
}
