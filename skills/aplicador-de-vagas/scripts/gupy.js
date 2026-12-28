// gupy.js: usar em https://{empresa}.gupy.io/candidates/jobs/{id}/apply
// AV.gupy.avancar() anda até algo que precise de decisão. Depois: AV.responder(...), AV.gupy.salvar() e AV.gupy.enviar({conferido:true}).
AV.gupy = {
  avancar: async () => {
    for (let i = 0; i < 9; i++) {
      await AV.esperar(2500);
      const t = document.body.innerText, b = re => AV.botao(re);
      if (/candidatura finalizada/i.test(t)) return { etapa: 'já enviada', tela: AV.tela() };
      if (/\/reproved/.test(location.pathname)) return { etapa: 'eliminada pelas respostas' };
      if (/not-found/.test(location.pathname)) return { etapa: 'vaga encerrada' };
      if (b(/^Rejeitar todos$/i)) { b(/^Rejeitar todos$/i).click(); continue; }
      if (/signin/.test(location.pathname)) return { etapa: 'login', aviso: 'a pessoa entra na conta dela' };
      if (/continuar sua candidatura/i.test(t) && b(/^Continuar$/i)) { b(/^Continuar$/i).click(); continue; }
      if (b(/^Responder agora$/i)) { b(/^Responder agora$/i).click(); continue; }
      if (b(/^Finalizar candidatura$/i)) return { etapa: 'pronta para finalizar' };
      const p = AV.perguntas();
      if (p.length) return { etapa: /dados adicionais/i.test(t) ? 'dados adicionais' : 'perguntas', perguntas: p };
      if (i > 3 && b(/^Salvar e continuar$/i)) return { etapa: 'sem perguntas' };
    }
    return { etapa: 'não reconheci', tela: AV.tela(500) };
  },
  // Só salva os dados adicionais e segue. As respostas da vaga não podem ser editadas depois de salvas.
  salvar: async (op = {}) => {
    const nao = AV.antesDeEnviar(op); if (nao) return nao;
    const b = AV.botao(/^Salvar e continuar$/i); if (!b) return { erro: 'sem o botão Salvar e continuar', tela: AV.tela() };
    b.click(); return AV.gupy.avancar();
  },
  enviar: async (op = {}) => {
    const nao = AV.antesDeEnviar(op); if (nao) return nao;
    for (const re of [/^Salvar e continuar$/i, /^Enviar assim mesmo$/i, /^Finalizar candidatura$/i]) {
      const b = AV.botao(re); if (b) { b.click(); await AV.esperar(4500); }
    }
    return { enviado: /candidatura finalizada/i.test(document.body.innerText), eliminada: /\/reproved/.test(location.pathname), tela: AV.tela() };
  },
};
