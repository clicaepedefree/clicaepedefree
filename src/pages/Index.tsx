import { Check, ChevronDown, ClipboardList, Link2, MessageCircle, ShoppingBag, Store } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/clic-logo.png";
import menuImage from "@/assets/landing-cardapio.webp";
import dashboardImage from "@/assets/landing-painel.webp";
import { trackLandingEvent } from "@/lib/landing-analytics";
import { QUESTIONS_WHATSAPP_URL, SPECIALIST_WHATSAPP_URL } from "@/lib/signup-cta";
import "./landing.css";

const steps = [
  { icon: Store, title: "Monte seu cardápio", description: "Cadastre seus produtos, fotos, preços e adicionais. Atualize tudo pelo painel." },
  { icon: Link2, title: "Compartilhe seu link", description: "Envie pelo WhatsApp ou coloque na bio do Instagram. O cliente escolhe e faz o pedido pelo navegador." },
  { icon: ClipboardList, title: "Acompanhe cada pedido", description: "Veja o que entrou, o que está em preparo e o que saiu para entrega. Lance pedidos de balcão no mesmo painel." },
];

const features = [
  "Cardápio digital com a identidade da loja",
  "Gestor de pedidos de delivery e balcão",
  "Cadastro e histórico de clientes",
  "Entrega configurável por bairro ou raio",
];

const questions = [
  { question: "O que posso fazer durante os 10 dias grátis?", answer: "Você pode montar seu cardápio, compartilhar o link e experimentar o gestor de pedidos. Aproveite para cadastrar alguns produtos e testar a experiência pelo celular." },
  { question: "O que acontece depois do teste?", answer: "Para continuar usando o sistema após os 10 dias, escolha o plano mensal de R$ 39,90 ou o anual de R$ 199." },
  { question: "Meu cliente precisa baixar um aplicativo?", answer: "O cliente abre o link do cardápio no navegador do celular, escolhe os itens e faz o pedido ali mesmo." },
  { question: "Posso lançar pedidos que chegam pelo WhatsApp ou no balcão?", answer: "Sim. No Gestor de Pedidos, use Lançar pedido e escolha delivery ou PDV balcão." },
];

function SignupLink({ placement }: { placement: string }) {
  return (
    <Link className="lp-button lp-primary" to="/criar-conta" onClick={() => trackLandingEvent("cta_signup_click", placement)}>
      Começar teste grátis
    </Link>
  );
}

function SpecialistLink({ placement }: { placement: string }) {
  return (
    <a className="lp-button lp-secondary" href={SPECIALIST_WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
      onClick={() => trackLandingEvent("cta_whatsapp_click", placement)}>
      <MessageCircle size={18} aria-hidden="true" /> Falar com especialista
    </a>
  );
}

const Index = () => (
  <div className="lp" id="inicio">
    <header className="lp-header">
      <div className="lp-wrap lp-header-inner">
        <a className="lp-brand" href="#inicio">
          <img src={logo} width="38" height="38" alt="" />
          Clica e Pede
        </a>
        <nav aria-label="Navegação principal">
          <a href="#como-funciona">Como funciona</a>
          <a href="#planos">Planos</a>
        </nav>
        <Link className="lp-login" to="/entrar">Entrar</Link>
      </div>
    </header>

    <main>
      <section className="lp-hero" aria-labelledby="landing-title">
        <div className="lp-wrap lp-hero-grid">
          <div className="lp-hero-copy">
            <p className="lp-kicker"><ShoppingBag size={17} aria-hidden="true" /> Cardápio digital e gestão de pedidos</p>
            <h1 id="landing-title">Receba pedidos pelo seu <em>próprio cardápio digital.</em></h1>
            <p className="lp-lead">Compartilhe o link no WhatsApp e acompanhe os pedidos de delivery e balcão em um só painel.</p>
            <div className="lp-actions">
              <SignupLink placement="hero" />
              <a className="lp-hero-demo" href="#como-funciona">Ver como funciona</a>
            </div>
            <p className="lp-offer"><strong>10 dias grátis.</strong> Depois, R$ 39,90/mês ou R$ 199/ano.</p>
          </div>
          <figure className="lp-hero-product">
            <div className="lp-product-frame">
              <img className="lp-hero-menu" src={menuImage} alt="Cardápio no celular com fotos, preços e categorias dos produtos" width="500" height="1017" fetchPriority="high" />
            </div>
            <figcaption>O cardápio que seus clientes abrem no celular</figcaption>
          </figure>
        </div>
      </section>

      <section className="lp-section lp-wrap" id="como-funciona">
        <header className="lp-section-heading">
          <h2>Do cardápio ao pedido</h2>
          <p>Veja como funciona na rotina da sua loja.</p>
        </header>
        <div className="lp-steps">
          {steps.map(({ icon: Icon, title, description }) => (
            <article key={title}>
              <span className="lp-step-icon"><Icon size={23} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-product" id="recursos">
        <div className="lp-wrap lp-product-grid">
          <div>
            <h2>Seu delivery e seu balcão no mesmo painel</h2>
            <p>Organize os pedidos, consulte o histórico de clientes e acompanhe as vendas da sua loja.</p>
            <ul className="lp-checks">
              {features.map(feature => <li key={feature}><Check size={18} aria-hidden="true" /> {feature}</li>)}
            </ul>
            <SpecialistLink placement="produto" />
          </div>
          <figure>
            <img src={dashboardImage} alt="Visão geral do painel com indicadores de pedidos, faturamento e produtos vendidos" width="1200" height="689" loading="lazy" decoding="async" />
            <figcaption>Visão geral do painel da loja</figcaption>
          </figure>
        </div>
      </section>

      <section className="lp-section lp-wrap" id="planos">
        <header className="lp-section-heading">
          <h2>Comece com 10 dias grátis</h2>
          <p>Depois do teste, escolha como continuar.</p>
        </header>
        <div className="lp-pricing">
          <article className="lp-plan">
            <h3>Mensal</h3>
            <p className="lp-price">R$ 39,90 <span>/ mês</span></p>
            <p>Pagamento mensal.</p>
            <SignupLink placement="mensal" />
          </article>
          <article className="lp-plan lp-plan-annual">
            <h3>Anual</h3>
            <p className="lp-price">R$ 199 <span>/ ano</span></p>
            <p>Economize R$ 279,80 em 12 meses.</p>
            <SignupLink placement="anual" />
          </article>
        </div>
      </section>

      <section className="lp-section lp-faq" id="duvidas">
        <div className="lp-wrap lp-faq-grid">
          <div>
            <h2>Perguntas frequentes</h2>
            <p>Quer saber como funciona para sua loja?</p>
            <SpecialistLink placement="faq" />
          </div>
          <div className="lp-questions">
            {questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-final">
        <div className="lp-wrap">
          <h2>Coloque seu cardápio no ar</h2>
          <SignupLink placement="final" />
        </div>
      </section>
    </main>

    <footer className="lp-footer">
      <div className="lp-wrap lp-footer-inner">
        <a href="#inicio" className="lp-brand">
          <img src={logo} width="38" height="38" alt="" />
          Clica e Pede
        </a>
        <a href="mailto:comercial@clicaepede.online">comercial@clicaepede.online</a>
      </div>
    </footer>

    <a href={QUESTIONS_WHATSAPP_URL} className="lp-whatsapp" target="_blank" rel="noopener noreferrer"
      onClick={() => trackLandingEvent("cta_whatsapp_click", "flutuante")}>
      <MessageCircle size={20} aria-hidden="true" /> Dúvidas no WhatsApp
    </a>
  </div>
);

export default Index;
