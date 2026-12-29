# Customer CRM
## Preços de produtos
- [x] Adicionar valores opcionais de “A partir de” e preço anterior, preservando cobrança e dados.
- [x] Exibir no cadastro, na lista, nos destaques e nos detalhes do cardápio; testes de regras e telas com requisições simuladas aprovados.

## Migração para Supabase externo
- [ ] Confirmar o projeto de destino e acesso autorizado; aguardando identificação da conexão externa pelo proprietário.
- [ ] Restaurar a exportação completa com contas e transferir os arquivos; aguardando exportação em More → Database → Manage → Settings → Export data e download dos arquivos em More → Storage.
- [ ] Implantar as funções, reconfigurar segredos, integrações e chamadas internas, validar os fluxos e só então trocar a conexão do aplicativo; aguardando destino acessível e dados restaurados. Preservar o serviço atual até a validação.

- [x] Central customer registry, tenant protection, order linking and historical backfill.
- [x] Customer list, filters, profile, editing and purchase history.
- [x] Manual order entry with customer search and inline registration.
- [x] Remember checkout details on the device; do not expose customer data by phone on another device (user declined verification service).
- [x] Rule tests and authenticated end-to-end verification.

# Entrega por KM
- [x] Completar endereço da Pizza do zé com Praia Grande/SP, informado pelo usuário.
- [x] Finalizar consultas protegidas de CEP, rua e cotação, e publicar o cálculo.
- [x] Checkout por etapas com dados lembrados apenas no mesmo aparelho.
- [x] Validar faixas, endereço completo da loja, expiração e testes.
- [x] Verificação do Google Maps na origem publicada (confirmada pelo usuário no checkout real).
## Robô WhatsApp
- [x] Boas-vindas com link do cardápio, nome do contato e nome do robô
- [x] Aviso de loja fechada fora do horário
- [x] Envio automático da fila (notificações de status) disparado na hora
- [x] Teste real com WhatsApp conectado (link e notificação confirmados pelo usuário)

## Ordem das categorias — PR #37
- [x] Aplicar a migração 0022 no Lovable Cloud e verificar a função de ordenação e suas permissões.
- [x] Solicitar a publicação da atualização.

## Tráfego pago — Meta individual por loja
- [x] Implementar autorização individual, tokens protegidos e confirmação de ativos.
- [x] Implementar criação pausada idempotente, controles manuais e resultados com cache; primeira etapa Facebook Feed / Tráfego. Instagram e Pixel ficam fora desta etapa.
- [x] Implementar revogação/exclusão e roteiro de aceite; regras e tela validadas com testes simulados.
- [ ] Validar OAuth e campanha pausada na Meta real; credenciais salvas; aguarda publicação da tela, cadastro do redirect oficial e teste com a conta administradora.
- [ ] Liberar para lojistas externos; aguarda verificação e App Review da Meta.

## Pedido manual eficiente
- [x] Cliente compacto e protegido, endereços salvos com cidade/UF e novo endereço.
- [x] Retirada/balcão, observação geral, troco, origem e ajustes do total com validação no servidor.
- [x] Exibir detalhes no pedido e cupom; validar regras e tela.
- [x] Permitir escolher % ou R$ separadamente no desconto e acréscimo.

- Tela, endereços, lançamento e cupom verificados com respostas simuladas; nenhum pedido real foi criado.
