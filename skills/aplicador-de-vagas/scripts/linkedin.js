// linkedin.js: candidatura simplificada, em https://www.linkedin.com/jobs/view/{id}/
// abrir() -> curriculo('nome.pdf') -> perguntas()/AV.responder() -> proxima() ... até 'revisão' -> enviar({conferido:true})
AV.linkedin = {
  janela: () => {
    const h = [...document.querySelectorAll('h1,h2,h3,div,span')].find(e => !e.children.length && AV.visivel(e) && /^(Candidate-se (à|ao|a)|Apply to)\s/i.test((e.innerText || '').trim()));
    for (let p = h, i = 0; p && i < 12; i++, p = p.parentElement) if (AV.botao(/^(Avançar|Revisar|Avaliar|Enviar candidatura|Next|Review|Submit application)/i, p)) return p;
    return null;
  },
  abrir: async () => {
    for (let i = 0; i < 12 && !/Sobre a vaga|About the job/i.test(document.body.innerText); i++) await AV.esperar(500);
    const ja = document.body.innerText.match(/(Candidatura enviada|Candidatou-se|Applied)[^\n]*/i);
    const b = AV.botao(/candidatura simplificada|easy apply/i);
    if (!b) return ja ? { jaEnviada: AV.limpar(ja[0]) } : { externa: 'a candidatura é no site da empresa' };
    b.click(); await AV.esperar(2300);
    return AV.linkedin.perguntas();
  },
  perguntas: () => { const m = AV.linkedin.janela(); return m ? AV.perguntas(m) : { erro: 'a janela de candidatura não está aberta' }; },
  // Escolhe pelo NOME: a ordem da lista muda a cada uso.
  curriculo: async nome => {
    const m = AV.linkedin.janela(); if (!m) return { erro: 'janela fechada' };
    const cartao = r => { for (let p = r.parentElement, i = 0; p && i < 5; i++, p = p.parentElement) if (/\.(pdf|docx?)/i.test(p.innerText) && p.innerText.length < 250) return p.innerText; return ''; };
    const rs = [...m.querySelectorAll('input[type=radio]')].filter(cartao);
    if (!rs.length) return { aviso: 'esta tela não tem currículo' };
    const r = rs.find(x => cartao(x).includes(nome));
    if (!r) return { erro: 'não achei ' + nome, tem: rs.map(x => AV.limpar(cartao(x)).slice(0, 80)) };
    if (!r.checked) ((r.labels && r.labels[0]) || r).click();
    await AV.esperar(500); AV.linkedin._cv = r.checked ? nome : ''; return { curriculo: nome, marcado: r.checked };
  },
  proxima: async () => {
    const m = AV.linkedin.janela(); if (!m) return { erro: 'janela fechada' };
    const fim = () => AV.botao(/^(Enviar candidatura|Submit application)/i, AV.linkedin.janela() || document);
    if (fim()) return { etapa: 'revisão', resumo: AV.limpar(m.innerText).slice(0, 900) };
    const antes = m.innerText, b = AV.botao(/^(Avançar|Revisar|Avaliar|Next|Review)/i, m); if (!b) return { erro: 'sem botão de avançar' };
    b.click(); await AV.esperar(1600);
    const d = AV.linkedin.janela(); if (!d) return { erro: 'a janela fechou' };
    if (fim()) return { etapa: 'revisão', curriculo: AV.linkedin._cv || 'NÃO ESCOLHIDO', resumo: AV.limpar(d.innerText).slice(0, 900) };
    return { etapa: d.innerText === antes || /obrigat[óo]rio|inv[áa]lido|required/i.test(d.innerText) ? 'falta resposta' : 'próxima tela', perguntas: AV.perguntas(d) };
  },
  enviar: async ({ conferido = false } = {}) => {
    const m = AV.linkedin.janela(), b = m && AV.botao(/^(Enviar candidatura|Submit application)/i, m);
    if (!b) return { enviado: false, erro: 'ainda não chegou na revisão' };
    if (!conferido) return { enviado: false, conferir: AV.limpar(m.innerText).slice(0, 1200) };
    const seguir = [...m.querySelectorAll('input[type=checkbox]')].find(c => c.checked && /\b(siga|seguir|follow)\b/i.test(AV.opcao(c)));
    if (seguir) ((seguir.labels && seguir.labels[0]) || seguir).click();
    await AV.esperar(300); b.click(); await AV.esperar(3500);
    return { enviado: /candidatura foi enviada|candidatura enviada|application (was )?(sent|submitted)/i.test(document.body.innerText), tela: AV.tela() };
  },
};
