// catho.js: usar em https://www.catho.com.br/vagas/x/{id}/
// ATENÇÃO: sem questionário, o botão "Quero me candidatar" envia na hora. Por isso candidatar() pede conferido:true.
// Nunca ler __NEXT_DATA__ nesta página: traz documento, endereço e sessão da pessoa.
AV.catho = {
  janela: () => [...document.querySelectorAll('[role=dialog]')].filter(d => AV.visivel(d) && /question[áa]rio/i.test(d.innerText)).pop(),
  botao: () => AV.botao(/^Quero me candidatar/i),
  enviada: () => /CV enviado!|Seu CV já foi enviado/i.test(document.body.innerText) && !AV.catho.botao(),
  candidatar: async ({ conferido = false } = {}) => {
    const vaga = AV.limpar((document.querySelector('h1') || {}).innerText || document.title);
    if (AV.catho.enviada()) return { jaEnviada: vaga };
    const b = AV.catho.botao(); if (!b) return { erro: 'sem botão de candidatura', vaga };
    if (!conferido) return { enviado: false, conferir: vaga, aviso: 'este clique pode enviar na hora' };
    b.click();
    for (let i = 0; i < 14; i++) {
      await AV.esperar(700); const j = AV.catho.janela();
      if (j && AV.perguntas(j).length) return { enviado: false, questionario: AV.perguntas(j) };
      if (AV.catho.enviada()) return { enviado: true, vaga };
    }
    return { enviado: false, tela: AV.tela(500) };
  },
  enviarQuestionario: async (op = {}) => {
    const j = AV.catho.janela(); if (!j) return { erro: 'questionário fechado' };
    const nao = AV.antesDeEnviar(op, j); if (nao) return nao;
    AV.botao(/^Enviar meu curr/i, j).click();
    for (let i = 0; i < 14; i++) { await AV.esperar(700); if (AV.catho.enviada()) return { enviado: true }; }
    return { enviado: false, tela: AV.tela(500) };
  },
};
