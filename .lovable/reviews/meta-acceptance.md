# Aceite da integração Meta — teste pausado

## Configuração necessária

No aplicativo Meta usado pelo config_id 1223324736817761, cadastrar o redirect OAuth oficial:
`https://clicaepedefree.lovable.app/oauth/meta/return`.

As credenciais são lidas somente no servidor. A conta de teste deve ter acesso de anunciante à Página e à conta em BRL. O teste com lojistas externos depende da aprovação de acesso avançado da Meta. A configuração real e o config_id ainda precisam ser conferidos no aplicativo Meta.

## Roteiro em oito passos

1. Entrar na produção como dono da loja e abrir Marketing com IA. Registrar a tela sem conexão.
2. Clicar Conectar conta Meta; conferir o aplicativo e conceder somente os ativos da loja. Registrar o consentimento sem filmar tokens ou códigos de autorização.
3. Voltar ao painel, selecionar a Página e a conta de anúncios concedidas e confirmar. Registrar os nomes e a confirmação.
4. Salvar um rascunho de Tráfego com imagem, orçamento diário em reais, período, cidade, raio e idades. Conferir a prévia e o destino público.
5. Em Resultados, pesquisar a cidade, selecioná-la, declarar a categoria especial e autorizar o envio da imagem/texto. Clicar Criar campanha pausada.
6. Conferir no painel e no Gerenciador de Anúncios campanha, conjunto, criativo e anúncio. Os três objetos com status devem estar PAUSED. Conferir orçamento em centavos, público, end_time e UTM. Registrar os IDs e as leituras do histórico de auditoria.
7. Atualizar a lista/repetir o pedido de criação do mesmo rascunho; confirmar que os IDs são preservados e não há duplicatas. Consultar resultados sem esperar pedidos atribuídos. Não ativar nesse teste. Uma ativação exige um teste separado e autorização de gastos.
8. Com tudo pausado, desconectar/revogar. Verificar remoção da autorização local; testar callbacks de revogação e exclusão assinados pelo aplicativo Meta, e registrar o comprovante de exclusão.

## Evidências

Os eventos de autorização, seleção, criação e alteração de status ficam no histórico de auditoria da loja. Capturas/gravações e comprovação no Gerenciador de Anúncios precisam ser coletadas durante o teste real; ainda não foram produzidas. Não incluir App Secret, access_token ou code nas evidências.

## Limites atuais

A primeira etapa cria anúncios de Tráfego no Facebook Feed. Instagram e otimização por compras/Pixel não estão habilitados. Resultados mostram investimento, impressões e cliques dos últimos 30 dias com cache de 15 minutos; não prometem vendas atribuídas. Pagamentos são feitos na Meta, nunca por cartão no painel. A confirmação da criação não garante aprovação ou entrega de anúncios.

Revogar a autorização afeta todas as lojas ligadas ao mesmo usuário Meta. Os anúncios existentes na Meta não são pausados ou apagados automaticamente; devem ser pausados antes de desconectar quando essa for a intenção.
