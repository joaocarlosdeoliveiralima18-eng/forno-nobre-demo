
import { useMemo, useState } from "react";
import "./App.css";

const WHATSAPP_NUMBER = "";

const pizzas = [
  {
    id: 1,
    name: "Calabresa Especial",
    description: "Molho artesanal, mussarela, calabresa e cebola.",
    price: 39.9,
    category: "Tradicionais",
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700",
  },
  {
    id: 2,
    name: "Frango com Catupiry",
    description: "Frango desfiado, mussarela e requeijão cremoso.",
    price: 44.9,
    category: "Tradicionais",
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=700",
  },
  {
    id: 3,
    name: "Quatro Queijos",
    description: "Mussarela, parmesão, provolone e gorgonzola.",
    price: 47.9,
    category: "Especiais",
    image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700",
  },
  {
    id: 4,
    name: "Pepperoni",
    description: "Mussarela, pepperoni e molho especial da casa.",
    price: 49.9,
    category: "Especiais",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=700",
  },
  {
    id: 5,
    name: "Portuguesa",
    description: "Presunto, ovos, cebola, azeitona e mussarela.",
    price: 45.9,
    category: "Tradicionais",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700",
  },
  {
    id: 6,
    name: "Chocolate",
    description: "Chocolate cremoso e granulado.",
    price: 42.9,
    category: "Doces",
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700",
  },
];

const drinks = [
  { id: 101, name: "Coca-Cola 2L", price: 12 },
  { id: 102, name: "Guaraná 2L", price: 10 },
  { id: 103, name: "Coca-Cola lata", price: 6 },
  { id: 104, name: "Água mineral", price: 4 },
];

const money = (value) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

function App() {
  const [category, setCategory] = useState("Todas");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const [needsChange, setNeedsChange] = useState("nao");
  const [changeFor, setChangeFor] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    payment: "Pix",
    observation: "",
  });

  const categories = ["Todas", "Tradicionais", "Especiais", "Doces"];

  const filteredPizzas =
    category === "Todas"
      ? pizzas
      : pizzas.filter((pizza) => pizza.category === category);

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  const changeAmount = Number(changeFor) - total;

  function showNotice(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  }

  function addToCart(product) {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);

      if (found) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });

    showNotice(`${product.name} adicionado ao carrinho!`);
  }

  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function updateCustomer(field, value) {
    setCustomer((current) => ({ ...current, [field]: value }));
  }

  function createOrderMessage() {
    const products = cart
      .map(
        (item) =>
          `- ${item.name} x${item.quantity}: ${money(
            item.price * item.quantity
          )}`
      )
      .join("\n");

    const changeInfo =
      customer.payment === "Dinheiro"
        ? needsChange === "sim"
          ? `Precisa de troco: Sim\nTroco para: ${money(
              Number(changeFor)
            )}\nTroco estimado: ${money(changeAmount)}`
          : "Precisa de troco: Não"
        : "";

    return `Olá! Gostaria de fazer um pedido na Forno Nobre Pizzaria.

CLIENTE
Nome: ${customer.name}
Telefone: ${customer.phone}
Endereço: ${customer.address}

PEDIDO
${products}

Total: ${money(total)}
Forma de pagamento: ${customer.payment}
${changeInfo}

Observações: ${customer.observation || "Nenhuma"}

Pedido demonstrativo.`;
  }

  function finishOrder(event) {
    event.preventDefault();

    if (!cart.length) {
      showNotice("Adicione produtos ao carrinho.");
      return;
    }

    if (
      customer.payment === "Dinheiro" &&
      needsChange === "sim" &&
      (!changeFor || Number(changeFor) < total)
    ) {
      showNotice("Informe um valor de troco igual ou superior ao pedido.");
      return;
    }

    const message = createOrderMessage();

    if (!WHATSAPP_NUMBER) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(message).then(
          () => showNotice("Resumo do pedido copiado! Demonstração."),
          () => showNotice("Não foi possível copiar o resumo.")
        );
      } else {
        showNotice("Demonstração: configure o WhatsApp para testar o envio.");
      }
      return;
    }

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="app">
      <div className="demo-banner">
        PROJETO DEMONSTRATIVO • DESENVOLVIDO PELA 7PIXEL STUDIO
      </div>

      <header className="header">
        <a className="brand" href="#inicio">
          <span className="brand-icon">FN</span>
          <span>
            <strong>FORNO NOBRE</strong>
            <small>PIZZARIA ARTESANAL</small>
          </span>
        </a>

        <nav>
          <a href="#inicio">Início</a>
          <a href="#cardapio">Cardápio</a>
          <a href="#sobre">Sobre</a>
        </nav>

        <button className="cart-button" onClick={() => setCartOpen(true)}>
          Sacola <span>{quantity}</span>
        </button>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-content">
            <span className="eyebrow">SABOR QUE REÚNE</span>
            <h1>
              Uma boa pizza
              <br />
              muda a <em>noite.</em>
            </h1>
            <p>
              Ingredientes selecionados, massa especial e muito sabor em
              cada pedaço.
            </p>
            <a className="primary-button" href="#cardapio">
              Ver nosso cardápio <span>→</span>
            </a>
            <div className="hero-note">
              CARDÁPIO ILUSTRATIVO • DEMONSTRAÇÃO
            </div>
          </div>
          <div className="hero-image" />
        </section>

        <section className="menu-section" id="cardapio">
          <div className="section-heading">
            <span className="eyebrow">ESCOLHA SEU FAVORITO</span>
            <h2>Nosso cardápio</h2>
            <p>
              Receitas especiais preparadas para deixar seu momento melhor.
            </p>
          </div>

          <div className="categories">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "category active" : "category"}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="product-grid">
            {filteredPizzas.map((pizza) => (
              <article className="product-card" key={pizza.id}>
                <div className="product-image">
                  <img src={pizza.image} alt={pizza.name} />
                  <span>{pizza.category}</span>
                </div>

                <div className="product-info">
                  <h3>{pizza.name}</h3>
                  <p>{pizza.description}</p>
                  <div className="product-bottom">
                    <strong>{money(pizza.price)}</strong>
                    <button onClick={() => addToCart(pizza)}>
                      + Adicionar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="drinks-section">
          <div>
            <span className="eyebrow">PARA ACOMPANHAR</span>
            <h2>Uma bebida gelada?</h2>
          </div>

          <div className="drink-list">
            {drinks.map((drink) => (
              <div className="drink-item" key={drink.id}>
                <div>
                  <strong>{drink.name}</strong>
                  <span>{money(drink.price)}</span>
                </div>
                <button onClick={() => addToCart(drink)}>Adicionar</button>
              </div>
            ))}
          </div>
        </section>

        <section className="about-section" id="sobre">
          <span className="eyebrow">NOSSA ESSÊNCIA</span>
          <h2>Feita para compartilhar.</h2>
          <p>
            A Forno Nobre é uma marca fictícia criada para demonstrar uma
            experiência moderna de cardápio digital e pedidos online.
          </p>
        </section>
      </main>

      <footer>
        <div className="brand footer-brand">
          <span className="brand-icon">FN</span>
          <span>
            <strong>FORNO NOBRE</strong>
            <small>PIZZARIA ARTESANAL</small>
          </span>
        </div>
        <p>Projeto demonstrativo desenvolvido pela 7Pixel Studio.</p>
      </footer>

      {notice && <div className="toast">{notice}</div>}

      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <div className="drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-heading">
              <div>
                <span className="eyebrow">SEU PEDIDO</span>
                <h2>Sua sacola</h2>
              </div>
              <button
                className="close-button"
                onClick={() => setCartOpen(false)}
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="empty-cart">Sua sacola está vazia.</p>
            ) : (
              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{money(item.price)}</span>
                    </div>
                    <div className="quantity-control">
                      <button onClick={() => changeQuantity(item.id, -1)}>
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => changeQuantity(item.id, 1)}>
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="cart-total">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>

            <button
              className="primary-button full-button"
              disabled={cart.length === 0}
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
            >
              Continuar pedido →
            </button>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="overlay" onClick={() => setCheckoutOpen(false)}>
          <div
            className="checkout-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-heading">
              <div>
                <span className="eyebrow">ÚLTIMA ETAPA</span>
                <h2>Finalizar pedido</h2>
              </div>
              <button
                className="close-button"
                onClick={() => setCheckoutOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={finishOrder}>
              <label>
                Seu nome
                <input
                  required
                  value={customer.name}
                  onChange={(e) => updateCustomer("name", e.target.value)}
                  placeholder="Digite seu nome"
                />
              </label>

              <label>
                Telefone
                <input
                  required
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => updateCustomer("phone", e.target.value)}
                  placeholder="(86) 99999-9999"
                />
              </label>

              <label>
                Endereço de entrega
                <input
                  required
                  value={customer.address}
                  onChange={(e) => updateCustomer("address", e.target.value)}
                  placeholder="Rua, número e bairro"
                />
              </label>

              <label>
                Forma de pagamento
                <select
                  value={customer.payment}
                  onChange={(e) => {
                    updateCustomer("payment", e.target.value);
                    setNeedsChange("nao");
                    setChangeFor("");
                  }}
                >
                  <option>Pix</option>
                  <option>Dinheiro</option>
                  <option>Cartão de crédito</option>
                  <option>Cartão de débito</option>
                </select>
              </label>

              {customer.payment === "Dinheiro" && (
                <>
                  <label>
                    Precisa de troco?
                    <select
                      value={needsChange}
                      onChange={(e) => {
                        setNeedsChange(e.target.value);
                        setChangeFor("");
                      }}
                    >
                      <option value="nao">Não preciso de troco</option>
                      <option value="sim">Sim, preciso de troco</option>
                    </select>
                  </label>

                  {needsChange === "sim" && (
                    <label>
                      Troco para quanto?
                      <input
                        type="number"
                        min={total}
                        step="0.01"
                        required
                        value={changeFor}
                        onChange={(e) => setChangeFor(e.target.value)}
                        placeholder="Ex.: 60,00"
                      />
                      {changeFor && Number(changeFor) >= total && (
                        <small style={{ color: "#287a42" }}>
                          Troco estimado: {money(changeAmount)}
                        </small>
                      )}
                      {changeFor && Number(changeFor) < total && (
                        <small style={{ color: "red" }}>
                          O valor precisa ser igual ou superior ao pedido.
                        </small>
                      )}
                    </label>
                  )}
                </>
              )}

              <label>
                Observações
                <textarea
                  value={customer.observation}
                  onChange={(e) =>
                    updateCustomer("observation", e.target.value)
                  }
                  placeholder="Alguma informação adicional?"
                />
              </label>

              <div className="checkout-total">
                <span>Total do pedido</span>
                <strong>{money(total)}</strong>
              </div>

              <button className="primary-button full-button" type="submit">
                Enviar pedido pelo WhatsApp →
              </button>

              <p className="demo-note">
                Demonstração: nenhum pedido real será enviado.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
