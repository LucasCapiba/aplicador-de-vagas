// solides.js: usar em https://perfil.vagas.solides.com.br/curriculo?aba=outras-informacoes&vacancyId={id}&applicationSource=default
// iniciar() -> digitar a pretensão pelo teclado -> habilidades()/marcar({...}) se pedir -> revisar() -> enviar({conferido:true})
// Não há função para apagar habilidades: apagar não tem volta e é a pessoa quem decide.
AV.solides = {
  niveis: ['Nenhum', 'Básico', 'Intermediário', 'Avançado'],
  salario: () => [...document.querySelectorAll('input')].find(e => /^R\$/.test(e.value) || /pretens/i.test((e.labels && e.labels[0] && e.labels[0].innerText) || '')),
  iniciar: async () => {
    for (let i = 0; i < 16 && !AV.botao(/^Salvar e revisar$/i); i++) await AV.esperar(500);
    const t = document.body.innerText, s = AV.solides.salario(); if (s) { s.focus(); s.select(); }
    return { vaga: AV.limpar((t.match(/Vaga:\s*([^\n]*)/) || [])[1]), pretensao: s ? AV.limpar(s.value) : 'sem campo', falta: AV.limpar((t.match(/Campos? obrigat[^\n]*faltando[\s\S]{0,200}/i) || [''])[0]), aviso: 'digite a pretensão pelo teclado, em centavos, e confira' };
  },
  // Cada habilidade tem quatro níveis e pode eliminar: o nível vem do perfil da pessoa.
  grupos: () => {
    const g = {}; document.querySelectorAll('input[type=radio]').forEach(r => (g[r.name] = g[r.name] || []).push(r));
    return Object.values(g).filter(a => a.length === 4).map(a => ({ a, nome: AV.enunciado(a, AV.solides.niveis), nivel: AV.solides.niveis[a.findIndex(x => x.checked)] || '' }));
  },
  habilidades: () => AV.solides.grupos().map(({ nome, nivel }) => ({ nome, nivel })),
  marcar: async niveis => {
    const saida = [];
    for (const [nome, nivel] of Object.entries(niveis)) {
      const ix = AV.solides.niveis.indexOf(nivel), achar = () => AV.solides.grupos().filter(g => AV.igualar(g.nome) === AV.igualar(nome));
      if (ix < 0 || achar().length !== 1) { saida.push(nome + ': não achei o nome exato ou o nível'); continue; }
      const r = achar()[0].a[ix]; ((r.labels && r.labels[0]) || r).click(); await AV.esperar(500);
      saida.push(nome + ': ' + ((achar()[0] || {}).nivel || 'não marcou'));
    }
    return saida;
  },
  revisar: async () => {
    const vazias = AV.solides.habilidades().filter(h => !h.nivel); if (vazias.length) return { falta: vazias.map(h => h.nome) };
    for (let i = 0; i < 6; i++) { const b = AV.botao(/^Salvar e revisar$/i) || AV.botao(/^Avançar$/i); if (!b) break; const era = /revisar/i.test(b.innerText); b.click(); await AV.esperar(2500); if (era) break; }
    for (let i = 0; i < 16 && !AV.botao(/^Salvar e finalizar$/i); i++) await AV.esperar(500);
    return AV.botao(/^Salvar e finalizar$/i) ? { etapa: 'revisão', resumo: AV.tela(900) } : { falta: AV.solides.habilidades().filter(h => !h.nivel).map(h => h.nome), tela: AV.tela(500) };
  },
  enviar: async ({ conferido = false } = {}) => {
    const b = AV.botao(/^Salvar e finalizar$/i); if (!b) return { enviado: false, erro: 'ainda não chegou na revisão' };
    if (!conferido) return { enviado: false, conferir: AV.tela(1200) };
    b.click(); const ok = () => /Candidatura efetuada com sucesso/i.test(document.body.innerText);
    for (let i = 0; i < 40 && !ok(); i++) await AV.esperar(500);
    return { enviado: ok(), tela: AV.tela() };
  },
};
