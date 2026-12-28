// infojobs.js: usar na página da vaga em www.infojobs.com.br
// ATENÇÃO: sem perguntas, "Candidatar-me" envia na hora. Por isso candidatar() pede conferido:true.
AV.infojobs = {
  enviada: () => AV.limpar((document.body.innerText.match(/Voc[êe] se candidatou[^\n]{0,90}/i) || [''])[0]),
  bloco: () => { let p = AV.botao(/^Concluir candidatura/i); while (p && !p.querySelector('textarea,select,input[type=radio],input[type=checkbox],input[type=text]')) p = p.parentElement; return p; },
  candidatar: async ({ conferido = false } = {}) => {
    if (AV.infojobs.enviada()) return { jaEnviada: AV.infojobs.enviada() };
    const b = AV.botao(/^Candidatar-me$/i); if (!b) return { erro: 'sem botão de candidatura', tela: AV.tela() };
    if (!conferido) return { enviado: false, conferir: AV.limpar((document.querySelector('h1,h2') || {}).innerText), aviso: 'este clique pode enviar na hora' };
    b.click(); await AV.esperar(5000);
    const q = AV.infojobs.bloco();
    return q ? { enviado: false, questionario: AV.perguntas(q) } : { enviado: !!AV.infojobs.enviada(), tela: AV.infojobs.enviada() || AV.tela() };
  },
  enviarQuestionario: async (op = {}) => {
    const q = AV.infojobs.bloco(); if (!q) return { erro: 'sem perguntas abertas' };
    const nao = AV.antesDeEnviar(op, q); if (nao) return nao;
    AV.botao(/^Concluir candidatura/i).click(); await AV.esperar(5000);
    return { enviado: !!AV.infojobs.enviada(), tela: AV.infojobs.enviada() || AV.tela() };
  },
};
