# InfoJobs e Pandapé

Conferido em dezembro de 2026.

## Buscar

`https://www.infojobs.com.br/empregos.aspx?palabra=<termo+com+mais>&campo=griddate&orden=desc&page=N`.
Funciona sem login. Cada cartão começa em `<div id="vacancy` e o endereço está em `data-href`.

## Candidatar

Abra a vaga e monte `base.js` + `infojobs.js`.

- `await AV.infojobs.candidatar({conferido:true})`: **sem perguntas, envia na hora.**
- Com perguntas: responda e use `await AV.infojobs.enviarQuestionario({conferido:true})`.
- Deu certo quando aparece "Você se candidatou à vaga". A janela do Plano Premium depois disso é propaganda: feche.

## Perfil e currículo

- Dados: `/candidate/cv/insert2.aspx`. Cada bloco tem o próprio botão de salvar, e no fim ainda é
  preciso clicar em "Salvar CV". O endereço pode voltar com `err=1` mesmo tendo salvado: reabra e confira.
- O site exige o mês de início e fim em formação e experiência. Se a pessoa não disse, pergunte; não invente.
- PDF: em `/Candidate/CV/`, apague o antigo pela lixeira e use "Anexar documento".

## Questionários da Pandapé

Chegam por e-mail minutos depois ("Responda o questionário para avançar no processo"). O link abre sem
login, uma pergunta por página, sem mostrar as próximas; recarregar recomeça do zero. Se cair em
documento, nascimento, termos ou teste, pare e deixe a aba aberta para a pessoa.
