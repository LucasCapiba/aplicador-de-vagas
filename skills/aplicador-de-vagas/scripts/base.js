// base.js: funções comuns a todos os sites. Não têm nenhuma resposta pronta: leem as perguntas
// da tela e preenchem só o que foi decidido a partir do perfil da pessoa.
const AV = window.AV = {};
AV.esperar = ms => new Promise(r => setTimeout(r, ms));
AV.visivel = e => !!(e && e.getClientRects().length);
// Tira = ; & e endereços: a ferramenta do Chrome bloqueia textos que parecem dados de sessão.
AV.limpar = t => String(t == null ? '' : t).replace(/https?:\S+/g, '[link]').replace(/[=;&]/g, ' ').replace(/\s+/g, ' ').trim();
AV.igualar = t => AV.limpar(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
AV.tela = (n = 300) => AV.limpar(document.body.innerText).slice(0, n);
AV.botao = (re, raiz = document) => [...raiz.querySelectorAll('button,a,[role=button],input[type=submit],input[type=button]')]
  .find(b => AV.visivel(b) && !b.disabled && [b.innerText || b.value, b.getAttribute('aria-label')].some(t => t && re.test(t.trim())));
AV.escrever = (e, v) => {
  const P = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : e.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(e, v);
  ['input', 'change', 'blur'].forEach(n => e.dispatchEvent(new Event(n, { bubbles: true })));
};

// Perguntas que só a pessoa responde. "documento" nunca é preenchido por aqui.
AV.travas = [
  ['documento', /\bcpf\b|\brg\b|(n[úu]mero|documento|carteira) d[aeo] identidade|passaporte|passport|nome d[ao] (m[ãa]e|pai)|filia[çc][ãa]o|nascimento|date of birth|senha|password|ag[êe]ncia banc|conta (banc|corrente)|\bpis\b|t[íi]tulo de eleitor/i],
  ['aceite', /aceito|concordo|autorizo|consinto|consentimento|declaro|termos? (de (uso|servi[çc]o|ades[ãa]o|privacidade|consentimento)|e condi[çc])|pol[íi]tica de privacidade|aviso de privacidade|privacy|i (agree|accept|consent)/i],
  ['pessoal', /\bra[çc]a\b|\bcor\b|etnia|g[êe]nero|orienta[çc][ãa]o sexual|defici[êe]ncia|\bpcd\b|religi|(problema|condi[çc][ãa]o) de sa[úu]de|gr[áa]vida|gestante|\brace\b|ethnic|gender|disabilit/i],
  ['salário atual', /(sal[áa]rio|remunera[çc][ãa]o)[^?]{0,15}(atual|[úu]ltim)|([úu]ltim[oa]|atual)[^?]{0,15}(sal[áa]rio|remunera)|current (salary|compensation)/i],
];
AV.trava = t => (AV.travas.find(([, re]) => re.test(t)) || [''])[0];

AV.opcao = e => {
  let t = (e.labels && e.labels[0] && e.labels[0].innerText) || e.getAttribute('aria-label') || '';
  for (let p = e.parentElement, i = 0; !t.trim() && p && i < 4 && p.querySelectorAll('input').length < 2; i++, p = p.parentElement) t = p.innerText || '';
  return AV.limpar(t || e.value);
};
AV.enunciado = (campos, opcoes) => {
  const escolha = /radio|checkbox/.test(campos[0].type);
  // Caixinha sozinha ("Li e aceito..."): a pergunta é o texto dela, não o que vem antes.
  if (campos[0].type === 'checkbox' && campos.length === 1 && opcoes[0].length > 3) return opcoes[0].slice(0, 400);
  if (!escolha) {
    const id = campos[0].getAttribute('aria-labelledby');
    const t = AV.limpar((id && id.split(' ').map(i => (document.getElementById(i) || {}).innerText || '').join(' ')) || (campos[0].labels && campos[0].labels[0] && campos[0].labels[0].innerText));
    if (t.length > 3) return t.slice(0, 400);
  }
  const fora = new Set(opcoes.map(AV.igualar));
  const serve = t => t.length > 3 && !fora.has(AV.igualar(t)) && !/^(\d+\s*(\/|de)\s*\d+.*|valor inv[áa]lido|(este )?campo.{0,6}obrigat[óo]rio|obrigat[óo]ri[oa]|required|selecion.{0,20}|select.{0,20})$/i.test(t);
  // Só o texto que está fora dos rótulos das opções e visível na tela.
  const rotulos = escolha ? campos.flatMap(c => [...(c.labels || [])]) : [];
  const textos = p => {
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), saida = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = AV.limpar(n.textContent), pai = n.parentElement;
      if (serve(t) && AV.visivel(pai) && !/SCRIPT|STYLE|OPTION/.test(pai.tagName) && !rotulos.some(l => l.contains(n))) saida.push([n, t]);
    }
    return saida;
  };
  for (let p = campos[0].parentElement, i = 0; p && i < 12; i++, p = p.parentElement) {
    if (!campos.every(c => p.contains(c))) continue;
    const linhas = textos(p); if (!linhas.length) continue;
    const outros = [...p.querySelectorAll('textarea,select,input')].some(c => !campos.includes(c) && c.type !== 'hidden');
    if (!outros) return linhas.map(x => x[1]).join(' ').slice(0, 400);
    const antes = linhas.filter(([n]) => campos[0].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING);
    if (antes.length) return antes.pop()[1].slice(0, 400);
  }
  return '';
};
// Lê tudo o que está na tela. Rode de novo sempre que a página mudar: os números valem só para a última leitura.
AV.perguntas = (raiz = document) => {
  const grupos = new Map();
  for (const e of raiz.querySelectorAll('textarea,select,input')) {
    const escolha = /radio|checkbox/.test(e.type);
    if (/hidden|file|submit|button|search|image|reset/.test(e.type) || e.disabled) continue;
    if (!AV.visivel(e) && !(escolha && AV.visivel((e.labels && e.labels[0]) || e.parentElement))) continue;
    const chave = escolha && e.name ? e.type + ':' + e.name : e;
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(e);
  }
  AV._q = [...grupos.values()].map(campos => {
    const c = campos[0], escolha = /radio|checkbox/.test(c.type);
    const opcoes = escolha ? campos.map(AV.opcao) : c.tagName === 'SELECT' ? [...c.options].map(o => AV.limpar(o.text)) : [];
    const texto = AV.enunciado(campos, opcoes);
    const vazio = /^(selecion|select|escolha|--|$)/i;
    const valor = escolha ? campos.filter(x => x.checked).map(AV.opcao).join(' + ')
      : c.tagName === 'SELECT' ? (c.value && !vazio.test(((c.selectedOptions[0] || {}).text || '').trim()) ? AV.limpar(c.selectedOptions[0].text) : '') : c.type === 'password' ? '' : AV.limpar(c.value);
    return { campos, texto, opcoes, valor, escolha, trava: c.type === 'password' ? 'documento' : AV.trava(texto + (c.type === 'checkbox' && campos.length === 1 ? ' ' + opcoes[0] : '')) };
  });
  // Documento nunca volta com o valor: o que a pessoa digitou não sai da página.
  return AV._q.map((g, i) => ({ n: i + 1, pergunta: g.texto || '(sem enunciado: olhar a tela)', ...(g.opcoes.length ? { opcoes: g.opcoes.slice(0, 40) } : {}),
    valor: g.trava === 'documento' && g.valor ? '(preenchido pela pessoa)' : g.valor, ...(g.trava ? { sóAPessoa: g.trava } : {}) }));
};
// AV.responder({1:'Sim', 2:'texto', 3:['opção A','opção B']}, {liberadas:[4]})
// liberadas = números que a própria pessoa autorizou a responder (nunca vale para documento).
AV.responder = async (valores, { liberadas = [] } = {}) => {
  const feitas = [], recusadas = [];
  for (const [n, v] of Object.entries(valores)) {
    const g = (AV._q || [])[n - 1], nao = m => recusadas.push(n + ': ' + m);
    if (!g) { nao('não existe; rode AV.perguntas()'); continue; }
    if (!g.campos.every(c => c.isConnected)) { nao('a tela mudou; rode AV.perguntas() de novo'); continue; }
    if (g.trava === 'documento' || (g.trava && !liberadas.map(Number).includes(Number(n)))) { nao('só a pessoa responde (' + g.trava + ')'); continue; }
    if (!g.opcoes.length) { AV.escrever(g.campos[0], String(v)); await AV.esperar(200); (g.campos[0].value ? feitas.push(n + ': ' + AV.limpar(g.campos[0].value).slice(0, 120)) : nao('o campo não aceitou o texto')); continue; }
    for (const alvo of [].concat(v)) {
      const k = AV.igualar(alvo), ops = g.opcoes.map(AV.igualar);
      const comeca = ops.map((o, i) => (o.startsWith(k) ? i : -1)).filter(i => i >= 0);
      const ix = ops.indexOf(k) >= 0 ? ops.indexOf(k) : comeca.length === 1 ? comeca[0] : -1;
      if (!k || ix < 0) { nao('"' + alvo + '" não é uma opção única: ' + g.opcoes.join(' / ').slice(0, 200)); continue; }
      if (!g.escolha) { AV.escrever(g.campos[0], g.campos[0].options[ix].value); feitas.push(n + ': ' + g.opcoes[ix]); continue; }
      const c = g.campos[ix];
      if (!c.checked) (AV.visivel(c) ? c : (c.labels && c.labels[0]) || c).click();
      await AV.esperar(250);
      c.checked ? feitas.push(n + ': ' + g.opcoes[ix]) : nao('o clique não marcou "' + g.opcoes[ix] + '"');
    }
  }
  return { feitas, recusadas };
};
// Porteiro de todo envio: sem conferido:true devolve o resumo; com pergunta vazia, não envia.
AV.antesDeEnviar = ({ conferido = false, emBranco = [] } = {}, raiz = document) => {
  const p = AV.perguntas(raiz), falta = p.filter(x => !x.valor && !emBranco.map(Number).includes(x.n));
  if (falta.length) return { enviado: false, falta };
  if (!conferido) return { enviado: false, conferir: p.map(x => x.n + '. ' + x.pergunta + ' > ' + (x.valor || '(em branco)')) };
  return null;
};
