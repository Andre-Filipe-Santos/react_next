// =====================================================================
// models/interfaces.ts
// Interfaces que descrevem os dados recebidos da API DEISI Shop.
// (Slides: "Interfaces" em TypeScript; "Propriedades opcionais" com ?)
// =====================================================================

// Avaliação de um produto, tal como vem da API dentro de cada produto:
// "rating": { "rate": 4.5, "count": 120 }
export interface Rating {
  rate: number; // média das avaliações
  count: number; // número de avaliações
}

// Produto devolvido por GET /products e por GET /products/{id}
export interface Produto {
  id: number; // identificador único: usado na key das listas e na rota /produtos/[id]
  title: string; // nome do produto (string em minúsculas: é o tipo primitivo)
  price: string; // a API envia o preço como texto, por exemplo "22.50"
  description: string; // descrição (só aparece na página de detalhe)
  category: string; // nome da categoria
  image: string; // caminho relativo, por exemplo "/media/produto_imagens/tshirt-1-1.png"
  rating: Rating; // objeto com a avaliação (interface acima)
}

// Resposta da API ao pedido POST /buy (compra dos produtos do carrinho)
export interface RespostaCompra {
  totalCost: string; // total a pagar, já com eventuais descontos
  reference: string; // referência de pagamento
  message: string; // mensagem de confirmação
  error?: string; // opcional (?): só existe quando a compra falha
}
