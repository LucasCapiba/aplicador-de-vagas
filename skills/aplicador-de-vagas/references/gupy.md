# Gupy

Conferido em dezembro de 2026. A pessoa entra uma vez com a conta dela; a sessão dura.

## Buscar

Busca pública, com a aba em `portal.gupy.io`, até 100 por chamada:

```
https://portal.gupy.io/api/job-search/jobs?jobName=<termo>&limit=100&offset=0
   &state=Rio%20de%20Janeiro      (por estado)
   &workplaceType=remote          (só remotas)
```

Campos úteis: `id, name, careerPageName, city, state, publishedDate, workplaceType, jobUrl`. Pagine
com `offset`: sem isso, parte das vagas do dia fica de fora. O subdomínio da empresa sai do `jobUrl`; não adivinhe.

A descrição fica em `https://{empresa}.gupy.io/jobs/{id}`. Pelo navegador, abra a página; pelo
terminal, `curl` nela e leia `__NEXT_DATA__` → `props.pageProps.job`.

## Candidatar

Abra `https://{empresa}.gupy.io/candidates/jobs/{id}/apply`, monte `base.js` + `gupy.js` e rode `await AV.gupy.avancar()`. Ele para em:

- **dados adicionais:** indicação, se já trabalha na empresa e, às vezes, pretensão salarial. O campo
  de pretensão tem máscara: clique e digite pelo teclado em reais (`5000` vira R$ 5.000,00). Confira
  antes de `await AV.gupy.salvar()`, porque um zero a mais muda tudo.
- **perguntas:** responda pelo número com `AV.responder`.
- **pronta para finalizar** ou **sem perguntas:** só falta enviar.

`await AV.gupy.enviar()` mostra o resumo; `await AV.gupy.enviar({conferido:true})` envia. Deu certo quando aparece "Candidatura finalizada!".

## Cuidados

- Depois de salvas, as respostas da vaga não podem ser editadas. Leia todas antes.
- Na janela "Apresente-se!", a tecla Esc também finaliza a candidatura.
- Endereço terminado em `/reproved`: eliminada na hora pelas respostas. `/not-found`: vaga encerrada.
- Seção de perguntas vazia: espere uns seis segundos antes de concluir que não há perguntas.
- "Presencial" com opções em km ou tempo de trajeto não é uma pergunta de sim ou não.
- Etapas pendentes ficam em `https://portal.gupy.io/my/applications`. Item em 0 é rascunho, nunca foi
  enviado. Testes e entrevistas têm prazo curto: avise a pessoa no mesmo dia.
- Nunca clique em "Desistir".
