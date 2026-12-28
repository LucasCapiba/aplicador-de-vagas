# LinkedIn

Conferido em dezembro de 2026. Os termos de uso do LinkedIn proíbem automação: avise a pessoa na
primeira vez, trabalhe devagar e pare no primeiro aviso.

## Buscar

- Lista logada: `https://www.linkedin.com/jobs/search-results/?keywords=<termo>&geoId=<local>&f_TPR=r604800&f_AL=true`.
  `f_TPR=r86400` é um dia, `r604800` uma semana. `f_AL=true` mostra só candidatura simplificada e
  esconde as de site próprio, que costumam ser boas: busque também sem ele. Brasil é `geoId=106057199`.
- Um termo por busca: "OR" não funciona bem. O filtro de remoto costuma cair: confira na descrição.
- Se aparecer erro 429 (muitas requisições), pare de buscar por hoje.

## Candidatar

Abra `https://www.linkedin.com/jobs/view/{id}/` e monte `base.js` + `linkedin.js`.

1. `await AV.linkedin.abrir()`: devolve as perguntas da primeira tela, `jaEnviada` ou `externa`.
2. `await AV.linkedin.curriculo('nome-do-arquivo.pdf')` na tela do currículo. Escolha pelo nome: a
   ordem da lista muda a cada uso e o marcado pode ser um antigo.
3. `AV.responder({...})` e `await AV.linkedin.proxima()`, até `etapa: 'revisão'`.
4. `await AV.linkedin.enviar()` mostra o resumo; com `{conferido:true}` envia. O script desmarca "Siga a empresa".

## Cuidados

- Campo numérico só aceita dígitos.
- Respostas antigas voltam preenchidas, às vezes erradas. Confira todas na revisão.
- Algumas vagas pedem aceite de privacidade dentro da janela: é da pessoa.
- Há limite diário de candidaturas simplificadas. Quando aparecer, mude de site.
- Currículos salvos: `https://www.linkedin.com/jobs/application-settings/`. Vale apagar os velhos, com
  o ok da pessoa e a lista de nomes, porque não tem volta.
