import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bike,
  ChartColumn,
  Check,
  ChevronDown,
  ClipboardList,
  Gift,
  Link2,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  QrCode,
  Send,
  ShoppingBag,
  Smartphone,
  Store,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import campaign from "@/assets/mockup-disparo.png";
import { Link } from "react-router-dom";
import logo from "@/assets/cardapio-facil-logo.png.asset.json";
import menuImage from "@/assets/landing-cardapio.webp";
import financeImage from "@/assets/mockup-financeiro.png";
import dashboardImage from "@/assets/landing-painel.webp";
import { trackLandingEvent } from "@/lib/landing-analytics";
import {
  QUESTIONS_WHATSAPP_URL,
  SPECIALIST_WHATSAPP_URL,
} from "@/lib/signup-cta";
import "./landing.css";
const questions = [
  {
    question: "O que posso fazer durante os 10 dias grátis?",
    answer:
      "Monte seu cardápio, compartilhe o link e faça um pedido de teste. No painel, experimente o fluxo do delivery e o lançamento de uma venda no balcão.",
  },
  {
    question: "O que acontece depois do teste?",
    answer:
      "Para continuar usando o sistema após os 10 dias, escolha o plano mensal de R$ 39,90 ou o anual de R$ 199.",
  },
  {
    question: "Meu cliente precisa baixar um aplicativo?",
    answer:
      "O cliente abre o link no navegador do celular, escolhe os itens e faz o pedido pelo cardápio.",
  },
  {
    question: "O cliente pode pagar por Pix no cardápio?",
    answer:
      "Sim. Com o Pix online configurado, o cliente pode escolher essa forma de pagamento ao finalizar o pedido.",
  },
  {
    question: "O que o robô de WhatsApp faz?",
    answer:
      "Com o WhatsApp da loja conectado, o robô pode enviar o link do cardápio, informar que a loja está fechada e notificar o cliente sobre mudanças no status do pedido, conforme sua configuração.",
  },
  {
    question: "Posso lançar pedidos que chegam pelo WhatsApp ou no balcão?",
    answer:
      "Sim. No Gestor de Pedidos, use Lançar pedido para registrar uma venda de delivery ou de PDV balcão. Na venda de balcão, o nome e o telefone do cliente são opcionais.",
  },
  {
    question: "Posso cobrar taxas diferentes conforme a área de entrega?",
    answer:
      "Sim. A loja pode configurar a cobrança por bairro ou por faixas de distância em quilômetros.",
  },
  {
    question: "Posso escolher quem recebe uma promoção?",
    answer:
      "Sim. Nos disparos de WhatsApp, filtre pela última compra e selecione até 30 contatos autorizados por campanha. O histórico mostra o resultado do envio e quem responde SAIR deixa de receber campanhas.",
  },
];

function Brand() {
  const [fallback, setFallback] = useState(false);
  return (
    <a className="brand" href="#inicio" aria-label="Cardápio Fácil">
      {fallback ? (
        <>
          <img src="/favicon.png" alt="" />
          Cardápio Fácil
        </>
      ) : (
        <img
          className="wordmark"
          src={logo.url}
          alt="Cardápio Fácil"
          onError={() => setFallback(true)}
        />
      )}
    </a>
  );
}

function Signup({
  place,
  text = "Testar grátis por 10 dias",
}: {
  place: string;
  text?: string;
}) {
  return (
    <Link
      reloadDocument
      to="/criar-conta"
      className="lp-primary"
      onClick={() => trackLandingEvent("cta_signup_click", place)}
    >
      {text}
    </Link>
  );
}

function Devices() {
  return (
    <div className="devices">
      <img
        src={dashboardImage}
        fetchPriority="high"
        alt="Painel de vendas do Cardápio Fácil"
      />
      <div className="receipt">
        <Printer size={22} />
        Pedido #142
        <hr />
        1× X-Burger
        <br />
        1× Batata
        <br />
        <b>Pix recebido</b>
        <QrCode size={42} />
      </div>
      <img src={financeImage} alt="Gestão financeira" />
      <img src={menuImage} alt="Cardápio digital no celular" />
    </div>
  );
}

const examples = [
  [
    "Olá! Posso ver o cardápio?",
    "Claro! Escolha seu lanche e os adicionais pelo link abaixo 👇",
    "Ver cardápio",
    "Pronto, acabei de pedir!",
  ],
  [
    "Meu pedido já saiu?",
    "Seu pedido #142 está em preparo. 🍔",
    "Pedido #142 saiu para entrega! 🛵",
    "Obrigada pelo aviso!",
  ],
];

function Chat({ index }: { index: number }) {
  return (
    <div className="chat">
      <header>
        <Store />
        Burger da Vila<small>online</small>
      </header>
      {examples[index].map((msg, i) => (
        <div key={msg} className={i === 0 || i === 3 ? "sent" : ""}>
          {msg}
          <small>19:0{i}</small>
        </div>
      ))}
    </div>
  );
}

function Demo() {
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [extra, setExtra] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="demo">
      {!open ? (
        <>
          <img
            loading="lazy"
            src={menuImage}
            alt="Exemplo de loja com fotos, categorias e preços"
          />
          <button
            className="soft"
            onClick={() => {
              setOpen(true);
              trackLandingEvent("demo_start", "cardapio");
            }}
          >
            Simular um pedido <ArrowRight />
          </button>
        </>
      ) : (
        <div className="sample">
          <button
            aria-label="Fechar simulação"
            onClick={() => {
              setOpen(false);
              setDone(false);
              setExtra(false);
              setQty(1);
            }}
          >
            <X />
          </button>
          <small>Simulação • Nenhum pedido será enviado</small>
          {done ? (
            <>
              <Check />
              <h3>Pedido em preparo</h3>
              <p>
                {qty} × X-Burger {extra ? "com bacon" : ""}
              </p>
              <Signup place="demo" />
            </>
          ) : (
            <>
              <h3>X-Burger</h3>
              <p>Pão brioche, hambúrguer e queijo • R$ 22,00</p>
              <label>
                <input
                  type="checkbox"
                  checked={extra}
                  onChange={(e) => setExtra(e.target.checked)}
                />{" "}
                Bacon (+ R$ 4,00 por lanche)
              </label>
              <div>
                <button
                  disabled={qty === 1}
                  aria-label="Diminuir"
                  onClick={() => setQty(qty - 1)}
                >
                  <Minus />
                </button>
                {qty}
                <button aria-label="Aumentar" onClick={() => setQty(qty + 1)}>
                  <Plus />
                </button>
              </div>
              <button
                className="lp-primary"
                onClick={() => {
                  setDone(true);
                  trackLandingEvent("demo_complete", "cardapio");
                }}
              >
                Simular pedido • R$ {qty * (extra ? 26 : 22)},00
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const features = [
  [
    "Gestão de qualquer lugar",
    "Veja o movimento da loja",
    "Acompanhe o faturamento, o número de pedidos e os produtos mais vendidos. Use esses dados para planejar as compras da semana.",
    dashboardImage,
  ],
  [
    "Gestor de pedidos",
    "Do balcão à entrega",
    "Registre a venda feita por telefone ou no balcão e acompanhe os pedidos do cardápio no mesmo painel. Veja o que precisa de preparo e o que já saiu para entrega.",
    "",
  ],
  [
    "Relacionamento",
    "Traga seus clientes de volta",
    "Filtre os clientes pela última compra e envie uma oferta com foto pelo WhatsApp. Use cupons e recompensas para incentivar o próximo pedido.",
    campaign,
  ],
  [
    "Financeiro e estoque",
    "Saiba o que entrou e o que repor",
    "Confira os valores das vendas no painel financeiro e consulte o estoque antes do horário de pico.",
    financeImage,
  ],
];

const benefits = [
  "Cardápio com fotos e adicionais",
  "Pedidos pelo navegador",
  "Pix online configurável",
  "Robô de WhatsApp",
  "Delivery e PDV de balcão",
  "Taxas por bairro ou distância",
  "Cupons e fidelidade",
  "Campanhas para contatos autorizados",
  "Relatórios e estoque",
];
const guides = [
  [
    "Como publicar seu cardápio",
    "Cadastre as categorias, inclua fotos e preços e configure os adicionais. Abra o link pelo celular e confira o valor de um pedido antes de divulgar.",
    menuImage,
  ],
  [
    "Como organizar o horário de pico",
    "Conecte o WhatsApp pelo QR Code. Configure os avisos de preparo e saída e atualize cada etapa no gestor para reduzir as perguntas sobre entrega.",
    dashboardImage,
  ],
  [
    "Como recuperar clientes",
    "Filtre os clientes pela data da última compra. Escolha contatos autorizados, ofereça um cupom e acompanhe o resultado do envio.",
    campaign,
  ],
];

function Contact() {
  const [name, setName] = useState("");
  const [shop, setShop] = useState("");
  const url = new URL(SPECIALIST_WHATSAPP_URL);
  url.searchParams.set(
    "text",
    "Olá! Sou " +
      name.trim() +
      " da loja " +
      shop.trim() +
      ". Quero conhecer o Cardápio Fácil.",
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        trackLandingEvent("cta_whatsapp_click", "contato");
        window.location.assign(url.href);
      }}
    >
      <h3>Fale com a gente</h3>
      <p>Revise a mensagem no WhatsApp antes de enviar.</p>
      <label>
        Seu nome
        <input
          required
          pattern=".*\S.*"
          autoComplete="given-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Nome da loja
        <input
          required
          pattern=".*\S.*"
          autoComplete="organization"
          value={shop}
          onChange={(e) => setShop(e.target.value)}
        />
      </label>
      <button className="soft">
        Abrir WhatsApp <Send />
      </button>
    </form>
  );
}

export default function Index() {
  const [segment, setSegment] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setSegment((n) => (n + 1) % 4), 3200);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="lp" id="inicio">
      <header className="top">
        <Brand />
        <nav>
          <a href="#robo">Robô</a>
          <a href="#pedidos">Pedidos</a>
          <a href="#gestao">Gestão</a>
          <a href="#planos">Preços</a>
        </nav>
        <Link reloadDocument to="/entrar">
          Entrar
        </Link>
        <Signup place="header" text="Teste grátis" />
      </header>
      <main>
        <section className="hero">
          <div>
            <span className="tag">
              Seu delivery a partir de R$ 16,58/mês no anual
            </span>
            <h1>
              Sistema de delivery
              <br />e cardápio digital
              <br />
              para{" "}
              <em key={segment}>
                {
                  ["restaurantes", "pizzarias", "lanchonetes", "açaíterias"][
                    segment
                  ]
                }
              </em>
            </h1>
            <p>
              Venda pelo WhatsApp, receba por Pix e organize os pedidos do
              delivery e do balcão em um só painel.
            </p>
            <Signup place="hero" />
            <small>Depois, R$ 39,90/mês ou R$ 199/ano.</small>
          </div>
          <Devices />
        </section>
        <div className="strip">
          <span>
            <Smartphone />
            Sem baixar app
          </span>
          <span>
            <Link2 />
            Link próprio
          </span>
          <span>
            <MessageCircle />
            Robô de WhatsApp
          </span>
          <span>
            <ShoppingBag />
            PDV de balcão
          </span>
          <span>
            <Bike />
            Delivery
          </span>
        </div>
        <section className="proof panel grid2">
          <div>
            <span className="tag">Cardápio Fácil em números</span>
            <h2>Mais de 1.500 lojas cadastradas</h2>
            <p>
              Do primeiro “oi” no WhatsApp à próxima compra, acompanhe cada
              etapa no mesmo lugar.
            </p>
            <div className="chips">
              <span>Atendimento</span>
              <span>Vendas</span>
              <span>Fidelização</span>
            </div>
          </div>
          <div className="notes">
            <div>
              <MessageCircle />
              Cardápio enviado pelo WhatsApp
            </div>
            <div>
              <ShoppingBag />
              Novo pedido recebido <b>#142</b>
            </div>
            <div>
              <Bike />
              Cliente avisado da entrega
            </div>
            <small>Exemplo de uma venda</small>
          </div>
        </section>
        <div className="segments">
          Pizzarias • Hamburguerias • Açaíterias • Marmitarias • Restaurantes
        </div>
        <div className="stats">
          {[
            ["10 dias", "de teste grátis"],
            ["R$ 39,90", "por mês"],
            ["R$ 199", "por ano"],
            ["R$ 279,80", "de economia anual"],
          ].map(([v, k]) => (
            <div className="panel" key={k}>
              <b>{v}</b>
              {k}
            </div>
          ))}
        </div>
        <section id="robo">
          <span className="tag">Robô de atendimento</span>
          <h2>Seu WhatsApp responde enquanto você prepara</h2>
          <p>
            Conecte o número da loja por QR Code. O robô envia o cardápio e
            avisa o cliente quando o pedido muda de etapa.
          </p>
          <div className="chats">
            <Chat index={0} />
            <Chat index={1} />
          </div>
          <small>Exemplos de conversas automáticas</small>
          <div className="grid2">
            <article className="panel">
              <h3>O link certo na hora certa</h3>
              <p>Quem pede o cardápio já pode escolher o que vai comer.</p>
              <div className="bubble">
                <Link2 />
                Abrir o cardápio da loja <ArrowRight />
              </div>
            </article>
            <article className="panel">
              <h3>Loja fechada?</h3>
              <p>Configure o robô para avisar quem chamar fora do horário.</p>
              <div className="bubble">
                <MessageCircle />
                Oi! Já encerramos por hoje.
              </div>
            </article>
          </div>
        </section>
        <section id="pedidos">
          <span className="tag">Cardápio digital</span>
          <h2>Sua vitrine no celular do cliente</h2>
          <p>
            Um link na bio ou no WhatsApp. O cliente escolhe os produtos,
            confere os adicionais e faz o pedido pelo navegador.
          </p>
          <Demo />
          <div className="strip">
            <span>
              <Store />
              Balcão
            </span>
            <span>
              <Bike />
              Delivery
            </span>
            <span>
              <TicketPercent />
              Cupons
            </span>
            <span>
              <Gift />
              Fidelidade
            </span>
            <span>
              <Users />
              Clientes
            </span>
          </div>
          <div className="grid2">
            <article className="panel">
              <div className="chips">
                <span>Pizza</span>
                <span>Açaí</span>
                <span>Lanches</span>
              </div>
              <h3>Seu menu, suas opções</h3>
              <p>
                Organize por categoria e mostre os preços e adicionais de cada
                produto.
              </p>
            </article>
            <article className="panel">
              <div className="bubble">
                <Check />
                Pix confirmado
              </div>
              <h3>Pagamento no pedido</h3>
              <p>
                Com o Pix online configurado, o cliente pode pagar ao finalizar
                a compra.
              </p>
            </article>
          </div>
          <article className="panel">
            <h3>Da primeira compra à próxima</h3>
            <p>
              Consulte o histórico de pedidos e crie ofertas para quem já
              conhece sua loja.
            </p>
          </article>
        </section>
        <section id="gestao">
          <span className="tag">Gestão completa</span>
          <h2>Uma visão da loja inteira</h2>
          <p>Do pedido que acabou de chegar ao resultado do mês.</p>
          <Devices />
          {features.map(([label, title, body, img]) => (
            <article className="feature grid2" key={title}>
              <div>
                <span className="tag">{label}</span>
                <h3>{title}</h3>
                <p>{body}</p>
                <a className="soft" href="#planos">
                  Ver planos <ArrowRight />
                </a>
              </div>
              <div className="panel">
                {img ? (
                  <img loading="lazy" alt={label} src={img} />
                ) : (
                  <div className="notes">
                    <div>
                      <ClipboardList />
                      #143 • Novo pedido
                    </div>
                    <div>
                      <ShoppingBag />
                      #142 • Em preparo
                    </div>
                    <div>
                      <Bike />
                      #141 • Em entrega
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>
        <section className="start">
          <span className="tag">Primeiros passos</span>
          <h2>Experimente na rotina da sua loja</h2>
          <p>
            Cadastre um produto, compartilhe o link e faça um pedido de teste.
          </p>
          <Signup place="gestao" />
          <div className="strip">
            <span>
              <Store />
              1. Crie sua loja
            </span>
            <span>
              <Link2 />
              2. Publique o link
            </span>
            <span>
              <ChartColumn />
              3. Acompanhe as vendas
            </span>
          </div>
        </section>
        <section id="planos">
          <span className="tag">Planos e preços</span>
          <h2>Os mesmos recursos em dois planos</h2>
          <p>Teste por 10 dias e escolha como pagar para continuar.</p>
          <div className="plans grid2">
            {["Mensal", "Anual"].map((name, i) => (
              <article className="panel" key={name}>
                <h3>{name}</h3>
                <div>
                  <b>{i ? "R$ 199" : "R$ 39,90"}</b> / {i ? "ano" : "mês"}
                </div>
                <p>
                  {i
                    ? "R$ 16,58/mês em média. Economize R$ 279,80 em relação a 12 mensalidades."
                    : "Pague mês a mês após o teste gratuito."}
                </p>
                <ul>
                  {benefits.map((t) => (
                    <li key={t}>
                      <Check />
                      {t}
                    </li>
                  ))}
                </ul>
                <Signup place={name.toLowerCase()} />
              </article>
            ))}
          </div>
        </section>
        <section id="duvidas">
          <span className="tag">Dúvidas frequentes</span>
          <h2>Antes de começar</h2>
          {questions.map((q) => (
            <details key={q.question}>
              <summary>
                {q.question}
                <ChevronDown />
              </summary>
              <p>{q.answer}</p>
            </details>
          ))}
          <a
            className="soft"
            href={SPECIALIST_WHATSAPP_URL}
            onClick={() => trackLandingEvent("cta_whatsapp_click", "faq")}
          >
            Falar com especialista <ArrowRight />
          </a>
        </section>
        <section className="guides">
          <span className="tag">Guias rápidos</span>
          <h2>Ideias para vender mais no delivery</h2>
          <div>
            {guides.map(([title, body, img]) => (
              <article key={title}>
                <img src={img} loading="lazy" alt="" />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="grid2">
          <div>
            <Brand />
            <h2>Seu próximo pedido começa com um link.</h2>
            <Signup place="footer" />
          </div>
          <Contact />
        </div>
        <nav>
          <a href="#robo">WhatsApp</a>
          <a href="#pedidos">Cardápio digital</a>
          <a href="#gestao">Gestão</a>
          <a href="#planos">Planos</a>
          <a href="#duvidas">Dúvidas</a>
          <a href="mailto:comercial@clicaepede.online">
            comercial@clicaepede.online
          </a>
        </nav>
        <small>Cardápio Fácil • Um produto da Clica e Pede</small>
      </footer>
      <a
        className="wa"
        href={QUESTIONS_WHATSAPP_URL}
        aria-label="Dúvidas no WhatsApp"
        onClick={() => trackLandingEvent("cta_whatsapp_click", "flutuante")}
      >
        <MessageCircle />
      </a>
    </div>
  );
}
