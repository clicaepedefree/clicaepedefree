# Publicação do robô de WhatsApp

1. Aplique a migração `0012_whatsapp_robot` no banco do Lovable Cloud.
2. Configure os segredos da Edge Function no Lovable Cloud.

   | Segredo | Valor |
   |---|---|
   | `EVOLUTION_API_URL` | URL HTTPS da Evolution API v2 na VPS |
   | `EVOLUTION_API_KEY` | Chave de API da instalação |
   | `WHATSAPP_PUBLIC_SITE_URL` | URL HTTPS do site onde está a rota `/cardapio/:slug` |
   | `WHATSAPP_WORKER_TOKEN` | Token aleatório dedicado ao envio da fila |

3. Publique a função `whatsapp-robot` conforme `supabase/config.toml`. Ela valida a sessão e a propriedade da loja nas ações do painel, um token exclusivo da instância nos webhooks e o token do worker no envio da fila.
4. Configure uma tarefa agendada na VPS ou no Lovable Cloud para chamar o endpoint de envio a cada minuto. Mantenha o token em um segredo do agendador.

   ```sh
   curl --fail --silent --show-error --max-time 135 \
     --request POST \
     --header "Authorization: Bearer ${WHATSAPP_WORKER_TOKEN}" \
     "${WHATSAPP_FUNCTION_BASE_URL}/whatsapp-robot/dispatch"
   ```

   Use a base pública de Edge Functions que termina em `/functions/v1` para `WHATSAPP_FUNCTION_BASE_URL`. Uma resposta bem-sucedida traz a quantidade de mensagens enviadas e tentativas com falha. A fila reprograma falhas de envio, com limite de seis tentativas.

5. No painel, vá a **Robô de WhatsApp**, conecte pelo QR Code e salve as preferências. Teste com um WhatsApp externo à loja e com um pedido de teste que avance para **Em preparação**.

A Evolution registra automaticamente os webhooks da instância ao gerar o primeiro QR Code. A VPS precisa conseguir alcançar o endpoint HTTPS do Lovable Cloud e preservar o cabeçalho do webhook. O Lovable Cloud precisa conseguir alcançar a URL HTTPS da Evolution API. Um nome de perfil recebido em conversa tem prioridade nas mensagens. Um aviso de pedido usa o nome registrado no pedido quando o cliente ainda não conversou no WhatsApp.

## Publicação dos disparos

1. Confirme que a migração `0014_whatsapp_dispatch_trigger` está aplicada, pois ela fornece o token usado pelo agendador.
2. Aplique `0017_whatsapp_campaigns` no Lovable Cloud. Ela cria o histórico, os destinatários e a função de acionamento da fila. Em outro ambiente, ajuste o domínio da Edge Function em `whatsapp_campaign_wake` para o projeto correspondente.
3. Publique a versão de `whatsapp-robot` que inclui `campaigns.ts` e depois publique o painel.
4. Em **Marketing → Disparos de WhatsApp**, teste com um contato autorizado. Confirme o envio de texto e foto, a atualização do histórico e a remoção do contato da seleção após responder **SAIR**.

Cada campanha aceita até 30 contatos. A fila envia um destinatário por vez por loja, com espera aleatória de 30 a 60 segundos, e pula números que já receberam uma campanha da mesma loja nas últimas 72 horas. A criação e a reconexão do WhatsApp acionam a fila. Em caso de interrupção, use **Retomar pendentes** no histórico. Se a Evolution aceitar a chamada, o histórico registra **Enviado**. Um timeout após a tentativa aparece como **Envio sem confirmação** para evitar uma segunda mensagem sem saber se a primeira chegou.
