import { Check, ChevronDown, ClipboardList, CreditCard, Gift, Link2, MessageCircle, Package, Send, ShoppingBag, Store, TicketPercent, Truck, Users, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";
import menuImage from "@/assets/landing-cardapio.webp";
import financeImage from "@/assets/mockup-financeiro.png";
import dashboardImage from "@/assets/landing-painel.webp";
import { trackLandingEvent } from "@/lib/landing-analytics";
import { QUESTIONS_WHATSAPP_URL, SPECIALIST_WHATSAPP_URL } from "@/lib/signup-cta";
import "./landing.css";

const steps = [
  { icon: Store, title: "Monte seu cardápio", description: "Cadastre seus produtos, fotos, preços e adicionais. Atualize tudo pelo painel." },
  { icon: Link2, title: "Compartilhe seu link", description: "Envie pelo WhatsApp ou coloque na bio do Instagram. O cliente escolhe e faz o pedido pelo navegador." },
  { icon: ClipboardList, title: "Acompanhe cada pedido", description: "Veja o que entrou, o que está em preparo e o que saiu para entrega. Lance pedidos de balcão no mesmo painel." },
];

const retention = [
  { icon: Users, title: "CRM automatizado", description: "Use o histórico de compras para identificar clientes que deixaram de pedir e automatizar ações de recuperação." },
  { icon: Send, title: "Disparos de WhatsApp", description: "Envie comunicados e ofertas com foto para contatos autorizados. Escolha clientes ativos, em risco ou inativos e acompanhe o resultado." },
  { icon: Gift, title: "Programa de fidelidade", description: "Recompense quem compra com frequência e dê um motivo para o cliente escolher sua loja de novo." },
  { icon: TicketPercent, title: "Cupons de desconto", description: "Crie uma oferta para incentivar o primeiro pedido ou convidar quem está há um tempo sem comprar." },
];

const upcoming = [
  { icon: Truck, title: "Cadastro de entregadores" },
  { icon: CreditCard, title: "Integração com Mercado Pago" },
  { icon: Wallet, title: "Controle de caixa" },
];

const questions = [
  { question: "O que posso fazer durante os 10 dias grátis?", answer: "Monte seu cardápio, compartilhe o link e faça um pedido de teste. No painel, experimente o fluxo do delivery e o lançamento de uma venda no balcão." },
  { question: "O que acontece depois do teste?", answer: "Para continuar usando o sistema após os 10 dias, escolha o plano mensal de R$ 39,90 ou o anual de R$ 199." },
  { question: "Meu cliente precisa baixar um aplicativo?", answer: "O cliente abre o link no navegador do celular, escolhe os itens e faz o pedido pelo cardápio." },
  { question: "O cliente pode pagar por Pix no cardápio?", answer: "Sim. Com o Pix online configurado, o cliente pode escolher essa forma de pagamento ao finalizar o pedido." },
  { question: "O que o robô de WhatsApp faz?", answer: "Com o WhatsApp da loja conectado, o robô pode enviar o link do cardápio, informar que a loja está fechada e notificar o cliente sobre mudanças no status do pedido, conforme sua configuração." },
  { question: "Posso lançar pedidos que chegam pelo WhatsApp ou no balcão?", answer: "Sim. No Gestor de Pedidos, use Lançar pedido para registrar uma venda de delivery ou de PDV balcão. Na venda de balcão, o nome e o telefone do cliente são opcionais." },
  { question: "Posso cobrar taxas diferentes conforme a área de entrega?", answer: "Sim. A loja pode configurar a cobrança por bairro ou por faixas de distância em quilômetros." },
  { question: "Posso escolher quem recebe uma promoção?", answer: "Sim. Nos disparos de WhatsApp, filtre pela última compra e selecione até 30 contatos autorizados por campanha. O histórico mostra o resultado do envio e quem responde SAIR deixa de receber campanhas." },
];

function ExampleChat() {
  return (
    <figure className="lp-chat">
      <div className="lp-chat-header"><MessageCircle size={21} aria-hidden="true" /><strong>WhatsApp da loja</strong></div>
      <div className="lp-chat-messages">
        <p className="lp-chat-customer">Oi, vocês têm cardápio?</p>
        <p>Olá, Marina! Aqui está o cardápio para você escolher e fazer seu pedido.</p>
        <p className="lp-chat-customer">Acabei de pedir!</p>
        <p>Seu pedido já está em preparo.</p>
        <p>Seu pedido saiu para entrega.</p>
      </div>
      <figcaption>Exemplo de atendimento e avisos automáticos</figcaption>
    </figure>
  );
}

function SignupLink({ placement }: { placement: string }) {
  return (
    <Link reloadDocument className="lp-button lp-primary" to="/criar-conta" onClick={() => trackLandingEvent("cta_signup_click", placement)}>
      Testar grátis por 10 dias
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
          Cardápio Fácil
        </a>
        <nav aria-label="Navegação principal">
          <a href="#como-funciona">Como funciona</a>
          <a href="#recursos">Recursos</a>
          <a href="#planos">Planos</a>
        </nav>
        <Link reloadDocument className="lp-login" to="/entrar">Entrar</Link>
      </div>
    </header>

    <main>
      <section className="lp-hero" aria-labelledby="landing-title">
        <div className="lp-wrap lp-hero-grid">
          <div className="lp-hero-copy">
            <p className="lp-kicker"><ShoppingBag size={17} aria-hidden="true" /> Sistema para delivery e balcão</p>
            <h1 id="landing-title">Cardápio digital para <em>vender pelo WhatsApp</em></h1>
            <p className="lp-lead">Compartilhe um link. Seu cliente escolhe os itens e adicionais pelo celular, sem baixar app. O pedido chega organizado no painel da loja.</p>
            <div className="lp-actions">
              <SignupLink placement="hero" />
              <a className="lp-hero-demo" href="#como-funciona">Ver como funciona</a>
            </div>
            <p className="lp-offer"><strong>10 dias grátis.</strong> Depois, R$ 39,90/mês ou R$&nbsp;199/ano.</p>
          </div>
          <figure className="lp-hero-product">
            <div className="lp-product-frame">
              <img className="lp-hero-menu" src={menuImage} alt="Cardápio no celular com fotos, preços e categorias dos produtos" width="500" height="1017" fetchPriority="high" />
            </div>
            <figcaption>O cardápio que seus clientes abrem no celular</figcaption>
          </figure>
        </div>
      </section>

      <aside className="lp-proof">
        <div className="lp-wrap"><Store size={23} aria-hidden="true" /><p><strong>Mais de 1.500 lojas cadastradas</strong> no Cardápio Fácil</p></div>
      </aside>

      <section className="lp-section lp-wrap" id="como-funciona">
        <header className="lp-section-heading">
          <h2>Como receber seu primeiro pedido em 3 passos</h2>
          <p>Coloque o link na bio ou mande no WhatsApp. O cliente vê fotos e preços, escolhe os adicionais e pode pagar por Pix online ao finalizar.</p>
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
            <h2>O WhatsApp responde e avisa em que pé está o pedido</h2>
            <p>Conecte o número da loja por QR Code. Quando alguém pedir o cardápio, o robô pode enviar o link. Enquanto a equipe prepara o pedido, o cliente recebe avisos conforme o status muda.</p>
            <ul className="lp-checks">
              <li><Check size={18} aria-hidden="true" /> Mensagem de boas-vindas com o link do cardápio</li>
              <li><Check size={18} aria-hidden="true" /> Aviso quando a loja estiver fechada</li>
              <li><Check size={18} aria-hidden="true" /> Notificações como “em preparo” e “saiu para entrega”</li>
            </ul>
            <SpecialistLink placement="whatsapp_produto" />
          </div>
          <ExampleChat />
        </div>
      </section>

      <section className="lp-section lp-wrap lp-product-grid" id="operacao">
        <div>
          <h2>Delivery e balcão no mesmo painel</h2>
          <p>Em horário de pico, acompanhe os pedidos novos, em preparo e em entrega. Se uma venda chegou por telefone ou no balcão, lance pelo próprio Gestor de Pedidos.</p>
          <ul className="lp-checks">
            <li><Check size={18} aria-hidden="true" /> Veja o andamento dos pedidos em um só lugar</li>
            <li><Check size={18} aria-hidden="true" /> Registre vendas rápidas no PDV balcão</li>
            <li><Check size={18} aria-hidden="true" /> Configure entregas por bairro ou por raio em quilômetros</li>
          </ul>
        </div>
        <figure className="lp-screen">
          <img src={dashboardImage} alt="Painel da loja com indicadores de pedidos, faturamento e produtos vendidos" width="1200" height="689" loading="lazy" decoding="async" />
          <figcaption>Visão geral do painel da loja</figcaption>
        </figure>
      </section>

      <section className="lp-retention" id="clientes">
        <div className="lp-wrap lp-section">
          <header className="lp-section-heading">
            <h2>Dê aos clientes um motivo para voltar</h2>
            <p>Veja quem comprou recentemente e quem deixou de pedir. Escolha a ação certa para cada público, de um cupom de volta a uma recompensa por comprar com frequência.</p>
          </header>
          <div className="lp-retention-grid">
            {retention.map(({ icon: Icon, title, description }) => (
              <article key={title}>
                <span className="lp-step-icon"><Icon size={22} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-section lp-wrap lp-product-grid lp-finance" id="gestao">
        <div>
          <h2>Saiba o que vendeu e o que precisa repor</h2>
          <p>Acompanhe as vendas e os valores no painel financeiro. Use o controle de estoque para conferir o que está disponível e planejar as reposições antes do próximo pico.</p>
        </div>
        <figure className="lp-screen">
          <img src={financeImage} alt="Tela de gestão financeira da loja" width="1920" height="1103" loading="lazy" decoding="async" />
          <figcaption>Painel financeiro</figcaption>
        </figure>
      </section>

      <section className="lp-roadmap" aria-labelledby="landing-roadmap">
        <div className="lp-wrap">
          <h2 id="landing-roadmap">Em breve</h2>
          <ul>{upcoming.map(({ icon: Icon, title }) => (
            <li key={title}><Icon size={20} aria-hidden="true" />{title}</li>
          ))}</ul>
        </div>
      </section>

      <section className="lp-section lp-wrap" id="planos">
        <header className="lp-section-heading">
          <h2>Comece com 10 dias grátis</h2>
          <p>Publique seu cardápio, faça um pedido pelo celular e teste os recursos na rotina da sua loja. Depois, escolha como continuar.</p>
        </header>
        <div className="lp-pricing">
          <article className="lp-plan">
            <h3>Mensal</h3>
            <p className="lp-price">R$ 39,90 <span>/ mês</span></p>
            <p>Pague mês a mês após o teste.</p>
            <SignupLink placement="mensal" />
          </article>
          <article className="lp-plan lp-plan-annual">
            <h3>Anual</h3>
            <p className="lp-price">R$ 199 <span>/ ano</span></p>
            <p>Equivale a R$ 16,58 por mês. Economize R$ 279,80 em relação a 12 mensalidades.</p>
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
          <h2>Crie seu cardápio e faça um pedido de teste</h2>
          <p>Prepare seu cardápio e faça o primeiro pedido de teste.</p>
          <SignupLink placement="final" />
        </div>
      </section>
    </main>

    <footer className="lp-footer">
      <div className="lp-wrap lp-footer-inner">
        <a href="#inicio" className="lp-brand">
          <img src={logo} width="38" height="38" alt="" />
          Cardápio Fácil
        </a>
        <span>Um produto da Clica e Pede</span>
        <a href="mailto:comercial@clicaepede.online">comercial@clicaepede.online</a>
      </div>
    </footer>

    <a href={QUESTIONS_WHATSAPP_URL} aria-label="Dúvidas no WhatsApp" className="lp-whatsapp" target="_blank" rel="noopener noreferrer"
      onClick={() => trackLandingEvent("cta_whatsapp_click", "flutuante")}>
      <MessageCircle size={20} aria-hidden="true" /> <span>Dúvidas no WhatsApp</span>
    </a>
  </div>
);

export default Index;
