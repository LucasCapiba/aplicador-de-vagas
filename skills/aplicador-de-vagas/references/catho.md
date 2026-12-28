# Catho

Conferido em dezembro de 2026.

## Buscar

`https://www.catho.com.br/vagas/<termo-com-hifens>/<cidade-uf>/?order=dataAtualizacao&page=N`

Sem `order=dataAtualizacao` vêm vagas velhas primeiro. A busca mistura cidades vizinhas e outras
áreas: filtre pelo título. O nome da empresa às vezes só aparece depois do envio, então compare a
descrição com as vagas já registradas.

## Candidatar

Abra `https://www.catho.com.br/vagas/x/{id}/` e monte `base.js` + `catho.js`.

- `await AV.catho.candidatar()` diz qual é a vaga; com `{conferido:true}` clica no botão. **Sem questionário, esse clique já envia.**
- Se voltar `questionario`, responda e use `await AV.catho.enviarQuestionario({conferido:true})`.

## Cuidados

- O selo "CV enviado" na lista de resultados erra. Quem decide é a página da vaga.
- "Envio Turbo", "Destaque" e planos são pagos: nunca clique.
- Não leia `__NEXT_DATA__` aqui: traz documento, endereço e sessão da pessoa.
- Depois do envio pode chegar um questionário por e-mail (Pandapé). Veja `infojobs.md`.
- O autoenvio do plano pago aparece como ativado ao salvar a busca, mas pode ficar desligado: confira em `/vagas/buscas-salvas/listagem/`.
