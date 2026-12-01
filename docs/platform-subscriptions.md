# Publicação das assinaturas no Lovable Cloud

1. Aplique a migração `0019_platform_subscriptions`. Ela cria o controle dos 10 dias de teste e desativa a regra de bloqueio por faturamento e o agendamento antigo. As lojas existentes recebem 10 dias a partir da migração, com preservação de eventual prazo anterior mais longo. Como o campo antigo não distingue bloqueio manual de bloqueio por faturamento, revise no Super Admin as lojas já bloqueadas.
2. Publique `platform-subscription` e a nova versão de `validapay-webhook` com a configuração do repositório. A primeira exige JWT no gateway e valida a sessão nas próprias requisições e usa as credenciais já configuradas da ValidaPay. A segunda usa a verificação de assinatura do webhook existente.
3. Publique o painel. Use uma loja de teste para verificar o prazo, a tela de vencimento e a opção de extensão. Valide o Pix no ambiente de testes da ValidaPay antes de disponibilizá-lo às lojas.

O painel conta receita bruta registrada como recebida, separada das vendas dos restaurantes. O Super Admin pode registrar pagamentos externos ou ajustar a validade sem lançar receita novamente. O pagamento inicia ou estende o acesso por 30 dias no mensal e 364 no anual. A próxima renovação exige um novo Pix ou registro manual.
