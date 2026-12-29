// node --test supabase/functions/uber-direct/index.test.mjs (Node 24)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const source = readFileSync(new URL("./index.ts", import.meta.url),"utf8")
  .replace(/^import .*;/,"");
const install = new Function("Deno","createClient","fetch",stripTypeScriptTypes(source));

function fixture() {
  const order = { id:"o", restaurant_id:"r", payment_method:"pix_online", payment_status:"pago",
    status:"preparing", address:"Rua A, 10", customer_phone:"11999999999", customer_name:"Ana", subtotal:30 };
  const store = { id:"r", user_id:"u", is_blocked:false, whatsapp:"11988888888" };
  const config = { live:true, customer_id:"c", client_id:"i", client_secret:"s", pickup_address:"Rua B, 20" };
  const calls = [];
  let handler, row, status = "pending";
  const db = {
    auth:{ getUser:async () => ({data:{user:{id:"u"}}}) },
    from(name) {
      let value = name === "orders" ? order : name === "restaurants" ? store : row;
      let patch;
      return {
        select(){return this},
        eq(k,v){if(value?.[k] !== v) value = null; return this},
        maybeSingle(){return {data:value}},
        insert(v){row = value = v;return this},
        update(v){patch=v;return this},
        single(){
          if (!value) return {error:true};
          if (patch) Object.assign(value,patch);
          return {data:value};
        },
      };
    },
    rpc(){
      if (row.phase !== "quoted") return {data:false};
      row.phase = "sending";
      return {data:true};
    },
  };
  install({ env:{get:()=>JSON.stringify({r:config})}, serve:h=>handler=h },()=>db,async url=>{
    calls.push(url);
    if(url.endsWith("/token")) return Response.json({access_token:"t"});
    if(url.endsWith("/delivery_quotes")) return Response.json({id:"q",fee:890,currency:"brl",
      expires:new Date(Date.now()+60000).toISOString()});
    if(url.endsWith("/cancel")) status="canceled";
    return Response.json({id:"d",status});
  });
  async function run(action,quote="q") {
    const res = await handler(new Request("https://example.org", {method:"POST",
      headers:{Authorization:"Bearer x"},body:JSON.stringify({action,order:"o",quote})}));
    return {code:res.status,...await res.json()};
  }
  return {run,order,store,config,calls};
}

test("loja de outro usuário não acessa entrega",async()=>{
  const f=fixture(); f.store.user_id="other";
  assert.equal((await f.run("quote")).code,403);
  assert.equal(f.calls.length,0);
});
test("pedido pendente não consulta Uber",async()=>{
  const f=fixture(); f.order.payment_status="pendente";
  assert.ok((await f.run("quote")).error);
  assert.equal(f.calls.length,0);
});
test("modo de cotação bloqueia envio",async()=>{
  const f=fixture(); f.config.live=false;
  assert.equal((await f.run("quote")).fee,890);
  assert.ok((await f.run("send")).error);
});
test("destino alterado invalida cotação",async()=>{
  const f=fixture(); await f.run("quote"); f.order.address="Rua C";
  assert.ok((await f.run("send")).error);
});
test("uma solicitação, consulta e cancelamento",async()=>{
  const f=fixture(); await f.run("quote");
  assert.ok((await f.run("send","wrong")).error);
  assert.equal((await f.run("send")).status,"pending");
  await f.run("send");
  assert.equal(f.calls.filter(x=>x.endsWith("/deliveries")).length,1);
  assert.equal((await f.run("read")).status,"pending");
  assert.equal((await f.run("cancel")).status,"canceled");
});
