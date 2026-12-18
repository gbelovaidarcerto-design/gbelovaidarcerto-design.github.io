/* Pergunta de saída (17/12/2026, pedido de GB): quem sai da página de venda sem comprar diz o que aconteceu
   e recebe, na hora, a proposta para aquela situação. Uma vez por navegador a cada 3 dias.
   Uso: <script data-cupom-ate="2026-12-24" (opcional) ... <script src="../saida/saida.js" data-produto="TJSP dia a dia" data-checkout="https://pay.kiwify.com.br/..."
        data-parcela="12x de R$ 15,20" data-avista="R$ 147" data-cupom="" data-cupom-texto="" data-chave="tjsp"></script>
   Sem data-cupom, a opção de preço mostra só parcelamento, garantia e o Dia 1 grátis.
   Página com mais de um cargo: data-ofertas='[{"nome":"Analista","checkout":"https://pay...","preco":"R$ 157,60 ou 12x de R$ 16,30"}]'
     (preco = valor já com o cupom; um botão por cargo, com o cupom no link).
   data-amostra-url: link da amostra quando a página não tem a[data-amostra] (vazio e sem link "amostra/" = sem botão de amostra).
   data-tipo="reta": textos de reta final / semana da prova (sem "começando agora" e sem cronograma).
   data-cronograma="0": tira a menção ao cronograma dos primeiros compradores.
   PADRÃO (17/12/2026): toda página de venda nova leva este script, cupom de 20% com data e o agente recuperador da Kiwify treinado.
   Registro: evento "MotivoSaida" no pixel da Meta (motivo e página), sem dado pessoal.
   Para testar: acrescente #saida ao endereço. */
(function(){
  var s=document.currentScript;if(!s)return;
  var C={produto:s.dataset.produto||"o material",checkout:s.dataset.checkout||"",parcela:s.dataset.parcela||"",
    avista:s.dataset.avista||"",cupom:s.dataset.cupom||"",cupomTexto:s.dataset.cupomTexto||"",cupomAte:s.dataset.cupomAte||"",tipo:s.dataset.tipo||"diario",crono:s.dataset.cronograma!=="0",amostraUrl:s.dataset.amostraUrl,ofertas:[],chave:"saida-"+(s.dataset.chave||location.pathname)};
  // cupom some sozinho depois de data-cupom-ate (AAAA-MM-DD, vale até 23:59 desse dia)
  if(C.cupom&&C.cupomAte){var f=C.cupomAte.split("-");if(new Date()>new Date(+f[0],+f[1]-1,+f[2],23,59,59))C.cupom=""}
  try{C.ofertas=JSON.parse(s.dataset.ofertas||"[]")}catch(e){C.ofertas=[]}
  var DIAS=3;
  function jaViu(){try{var t=+localStorage.getItem(C.chave);return t&&(Date.now()-t)<DIAS*864e5}catch(e){return false}}
  function marcar(){try{localStorage.setItem(C.chave,String(Date.now()))}catch(e){}}
  function comprou(){try{return localStorage.getItem(C.chave+"-comprou")==="1"}catch(e){return false}}

  var css=".sd-fundo{position:fixed;inset:0;background:rgba(22,24,29,.55);display:flex;align-items:flex-end;justify-content:center;z-index:9999}"+
  "@media(min-width:640px){.sd-fundo{align-items:center}}"+
  ".sd{background:#FCFBF7;color:#23262D;font-family:'Public Sans',system-ui,sans-serif;width:100%;max-width:460px;max-height:92vh;overflow:auto;border-radius:16px 16px 0 0;padding:24px 22px 22px;box-shadow:0 -4px 30px rgba(0,0,0,.2)}"+
  "@media(min-width:640px){.sd{border-radius:14px}}"+
  ".sd h3{font-family:'EB Garamond',Georgia,serif;font-size:26px;line-height:1.15;margin:0 0 6px;font-weight:600}"+
  ".sd p{font-size:16px;line-height:1.5;margin:0 0 12px}.sd .sd-x{float:right;background:none;border:0;font-size:26px;line-height:1;color:#666;cursor:pointer;margin:-8px -6px 0 0}"+
  ".sd-op{display:block;width:100%;text-align:left;background:#fff;border:1.5px solid #D6DFEA;border-radius:10px;padding:12px 14px;margin:0 0 8px;font:inherit;font-size:16px;color:#23262D;cursor:pointer}"+
  ".sd-op:hover,.sd-op:focus{border-color:#1F3F99;outline:none}"+
  ".sd mark{background:#FFE14D;padding:0 2px}.sd ul{margin:0 0 14px;padding-left:20px;font-size:16px;line-height:1.5}.sd li{margin-bottom:6px}"+
  ".sd-btn{display:block;text-align:center;background:#1F3F99;color:#fff!important;text-decoration:none;border-radius:10px;padding:13px;font-weight:700;margin:6px 0 8px;font-size:16px}"+
  ".sd-btn small{display:block;font-weight:400;font-size:13px;opacity:.9}.sd-btn.v{background:transparent;color:#1F3F99!important;border:1.5px solid #1F3F99}"+
  ".sd-cupom{border:2px dashed #1F3F99;border-radius:10px;padding:10px;text-align:center;margin:0 0 10px;font-size:15px}.sd-cupom b{font-size:22px;letter-spacing:1px;display:block}"+
  ".sd-volta{background:none;border:0;color:#666;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;padding:4px 0}";

  var _am=document.querySelector("a[data-amostra]")||document.querySelector('a[href*="amostra/"]');
  var DIA1=C.amostraUrl!==undefined?C.amostraUrl:(_am?_am.href:"");
  var DM="https://ig.me/m/mentoriagb";
  function comCupom(u){return C.cupom?u+(u.indexOf("?")<0?"?":"&")+"coupon="+encodeURIComponent(C.cupom):u}
  function btnsOfertas(cup){return C.ofertas.map(function(o){return '<a class="sd-btn" data-sd-comprar href="'+(cup?comCupom(o.checkout):o.checkout)+'">'+(cup&&C.cupom?o.nome+" com desconto":"Comprar o de "+o.nome)+(cup&&C.cupom&&o.preco?'<small>'+o.preco+'</small>':"")+'</a>'}).join("")}
  function btnCompra(t,cup){if(!C.checkout&&C.ofertas.length)return btnsOfertas(cup);var u=C.checkout;if(cup&&C.cupom)u+=(u.indexOf("?")<0?"?":"&")+"coupon="+encodeURIComponent(C.cupom);return u?'<a class="sd-btn" data-sd-comprar href="'+u+'">'+(t||"Voltar para a compra")+'</a>':""}
  function btnDM(t){return '<a class="sd-btn v" href="'+DM+'" target="_blank" rel="noopener">'+(t||"Falar comigo no Direct")+'</a>'}
  function btnDia1(t){if(!DIA1)return "";return '<a class="sd-btn v" data-sd-dia1 href="'+DIA1+'">'+(t||"Ler o Dia 1 grátis")+'</a>'}
  var preco=C.parcela?C.parcela+(C.avista?" no cartão, ou "+C.avista+" à vista":""):C.avista;

  var OPS=[
    ["preco","O preço pesou agora",function(){
      var cup=C.cupom?'<div class="sd-cupom">'+(C.cupomTexto||"Cupom para você")+'<b>'+C.cupom+'</b>O botão abaixo já leva com o desconto aplicado.</div>':"";
      return "<h3>Entendo. Veja se assim cabe</h3>"+cup+"<ul>"+(preco&&!C.cupom?"<li>Dá para parcelar: <mark>"+preco+"</mark>.</li>":"")+
      "<li>Você tem <b>7 dias de garantia</b>: se não servir, devolvo o valor.</li>"+(DIA1?"<li>Antes de decidir, leia o Dia 1 inteiro, de graça.</li>":"")+"</ul>"+
      btnCompra(C.cupom?"Comprar com o desconto":"",true)+btnDia1()+btnDM("Prefiro conversar antes")}],
    ["tempo","Não sei se dou conta com o meu tempo",function(){
      return "<h3>Foi pensado para quem trabalha</h3><ul><li>Cada dia já vem dividido em <b>blocos com o tempo de cada um</b>. Você sabe exatamente o que fazer e por quanto tempo.</li>"+
      (C.tipo==="reta"?"<li>Só o que mais cai, na ordem certa até a prova.</li>":"<li>De segunda a sábado, com o domingo livre.</li><li>Atrasou? O material diz como retomar, sem acumular.</li>")+
      (C.crono&&C.tipo!=="reta"?"<li>Os primeiros compradores recebem um <b>cronograma feito para a sua rotina</b>, a partir de uma anamnese curta (veja se ainda há vagas na página).</li>":"")+"</ul>"+
      btnCompra()+btnDM("Me conta sua rotina no Direct")}],
    C.tipo==="reta"?["iniciante","Não sei se é para o meu momento",function(){
      return "<h3>É para fechar a preparação</h3><ul><li>Serve para quem já estudou e quer revisar <b>o que mais cai</b>, sem se perder no volume.</li>"+
      "<li>Cada dia diz o que fazer e por quanto tempo.</li><li>Ficou na dúvida? Me conta no Direct onde você está que eu te digo com sinceridade se faz sentido.</li></ul>"+
      btnDM("Perguntar no Direct")+btnCompra()}]:["iniciante","Estou começando agora",function(){
      return "<h3>Então é por aqui mesmo</h3><ul><li>O material diz <b>o que estudar, em que ordem e por quanto tempo</b>. Você não precisa montar nada.</li>"+
      "<li>A lei vem grifada na palavra que decide a questão, com questões comentadas no mesmo dia.</li><li>Leia o Dia 1 e veja se o ritmo serve para você.</li></ul>"+
      btnDia1()+btnCompra()}],
    ["duvida","Tenho uma dúvida sobre o material",function(){
      return "<h3>Me pergunta direto</h3><p>Eu mesmo respondo no Direct do Instagram."+(DIA1?" Se preferir, leia antes o Dia 1 inteiro: ele mostra exatamente como é cada dia.":"")+"</p>"+
      btnDM("Mandar minha dúvida")+btnDia1()}],
    ["pagamento","Tive problema no pagamento",function(){
      return "<h3>Vamos resolver</h3><ul><li>A página aceita <b>cartão, Pix e boleto</b>. Se o cartão recusou, o Pix costuma passar na hora.</li>"+
      "<li>Cartão recusado muitas vezes é limite ou bloqueio de compra on-line: vale tentar de novo ou usar outro cartão.</li>"+
      "<li>Se não der, me chama que eu te ajudo a concluir.</li></ul>"+btnCompra("Tentar de novo")+btnDM("Me ajuda no Direct")}],
    ["depois","Vou decidir depois",function(){
      return "<h3>Combinado</h3><p>"+(DIA1?"Para não perder o fio, leia o Dia 1 agora: é grátis e mostra como o material funciona. ":"")+"Quando quiser, a compra é por esta mesma página."+(C.cupom&&C.cupomAte?" O cupom <b>"+C.cupom+"</b> vale até "+C.cupomAte.split("-").reverse().slice(0,2).join("/")+".":"")+"</p>"+
      btnDia1("Receber o Dia 1 grátis")+btnDM("Se quiser, me chama")}],
    ["outro","Outro motivo",function(){
      return "<h3>Me conta o que foi</h3><p>Cada resposta me ajuda a melhorar o material e a página. Me escreve no Direct que eu respondo pessoalmente.</p>"+btnDM("Escrever no Direct")}]
  ];

  var fundo,caixa;
  function ev(n,p){try{if(window.fbq)fbq("trackCustom",n,p)}catch(e){}}
  function fechar(){if(fundo){fundo.remove();fundo=null;document.removeEventListener("keydown",esc)}}
  function esc(e){if(e.key==="Escape")fechar()}
  function inicio(){
    caixa.innerHTML='<button class="sd-x" aria-label="Fechar">&times;</button><h3>Antes de sair: o que te impediu agora?</h3>'+
      "<p>Toque na opção mais perto do que aconteceu. Eu te mostro o que dá para fazer.</p>"+
      OPS.map(function(o){return '<button class="sd-op" data-m="'+o[0]+'">'+o[1]+"</button>"}).join("");
  }
  function responder(id){
    var o=OPS.filter(function(x){return x[0]===id})[0];if(!o)return;
    ev("MotivoSaida",{motivo:id,pagina:location.pathname,produto:C.produto});
    caixa.innerHTML='<button class="sd-x" aria-label="Fechar">&times;</button>'+o[2]()+'<button class="sd-volta" data-sd-volta>Escolher outro motivo</button>';
  }
  function abrir(origem){
    if(fundo)return;marcar();
    if(!document.getElementById("sd-css")){var st=document.createElement("style");st.id="sd-css";st.textContent=css;document.head.appendChild(st)}
    fundo=document.createElement("div");fundo.className="sd-fundo";caixa=document.createElement("div");caixa.className="sd";
    caixa.setAttribute("role","dialog");caixa.setAttribute("aria-modal","true");fundo.appendChild(caixa);document.body.appendChild(fundo);
    inicio();ev("AbriuPerguntaSaida",{origem:origem,pagina:location.pathname});
    document.addEventListener("keydown",esc);
    fundo.addEventListener("click",function(e){
      var t=e.target;
      if(t===fundo||t.classList.contains("sd-x")){ev("FechouPerguntaSaida",{pagina:location.pathname});return fechar()}
      if(t.hasAttribute("data-m"))return responder(t.getAttribute("data-m"));
      if(t.hasAttribute("data-sd-volta"))return inicio();
      if(t.hasAttribute("data-sd-comprar"))ev("SaidaVoltouCompra",{pagina:location.pathname});
      if(t.hasAttribute("data-sd-dia1")){var a=document.querySelector("a[data-amostra]");if(a){e.preventDefault();fechar();a.click()}}
    });
  }
  window.perguntaSaida=abrir;

  // quem clicou em comprar não recebe a pergunta ao sair para o checkout
  var indoComprar=false;
  document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-comprar]");if(a){indoComprar=true;try{localStorage.setItem(C.chave+"-checkout",String(Date.now()))}catch(x){}}},true);

  if(location.hash==="#saida")return setTimeout(function(){abrir("teste")},400);
  if(jaViu()||comprou())return;
  var desde=Date.now(),ok=function(){return !indoComprar&&!fundo&&Date.now()-desde>12000};
  // computador: o mouse sai pelo topo da janela
  document.addEventListener("mouseout",function(e){if(!e.relatedTarget&&e.clientY<=0&&ok())abrir("mouse")});
  // celular: rolou bastante e voltou rápido para o topo, ou apertou voltar
  var maxY=0,ultY=0,ultT=0;
  window.addEventListener("scroll",function(){
    var y=window.scrollY,t=Date.now();maxY=Math.max(maxY,y);
    if(maxY>1200&&ultY-y>600&&t-ultT<400&&ok())abrir("subida");
    if(t-ultT>200){ultY=y;ultT=t}
  },{passive:true});
  if(window.matchMedia&&matchMedia("(pointer:coarse)").matches){
    try{history.pushState({sd:1},"",location.href);
      window.addEventListener("popstate",function(){if(ok()){abrir("voltar")}else{history.back()}});}catch(e){}
  }
  // voltou do checkout sem comprar (mesma aba): pergunta logo
  window.addEventListener("pageshow",function(){
    try{var t=+localStorage.getItem(C.chave+"-checkout");if(t&&Date.now()-t<36e5&&!jaViu()){indoComprar=false;setTimeout(function(){abrir("voltou-checkout")},800)}}catch(e){}
  });
})();
