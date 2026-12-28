# Sólides Vagas

Conferido em dezembro de 2026. A pessoa entra na conta, preenche os documentos e faz o Profiler (teste comportamental) uma vez.

## Buscar

Pública: `https://vagas.solides.com.br/vagas/<termo>?page=N` ou `/vagas/<termo>/<cidade>-<uf>`. Veja
também `pcdOnly` e se a vaga é afirmativa para um grupo do qual a pessoa não faz parte.

## Candidatar

Abra `https://perfil.vagas.solides.com.br/curriculo?aba=outras-informacoes&vacancyId={id}&applicationSource=default`
e monte `base.js` + `solides.js`. Esta tela mostra documentos da pessoa: não leia nem copie.

1. `await AV.solides.iniciar()` deixa o campo de pretensão selecionado. Digite pelo teclado em centavos (`500000` = R$ 5.000,00) e confira.
2. `await AV.solides.revisar()`. Se voltar `falta`, a vaga pede habilidades com nível: veja
   `AV.solides.habilidades()` e use `await AV.solides.marcar({'Excel':'Intermediário'})` com o nível real do perfil. Elas podem eliminar.
3. `await AV.solides.enviar({conferido:true})`. Deu certo com "Candidatura efetuada com sucesso".

## Cuidados

- O perfil aceita no máximo 100 habilidades e cada vaga acrescenta as dela. Quando enche, a candidatura
  trava em "campos obrigatórios não preenchidos". Apagar não tem volta: mostre os nomes e espere o ok.
- Algumas vagas pedem a categoria da CNH. Use a do perfil.
- Se a conexão cair no meio, veja "Candidaturas em andamento" antes de repetir.
