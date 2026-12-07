import { Produto } from "@/models/interfaces"

export default function ProdutoCard(produto: Produto) {
    let imgUrl : string = "https://deisishop.pw.deisi.ulusofona.pt" + produto.image;
  return (
    <>
        <p>{produto.title}</p>
        <img src={imgUrl} alt="" />
        <p>{produto.price} €</p>
    </>
  )
}
