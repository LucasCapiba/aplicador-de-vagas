# Remotar (vagas remotas)

Conferido em dezembro de 2026. É uma vitrine: a candidatura acontece no site de origem.

```
https://api.remotar.com.br/jobs?search=<termo>&page=<n>    lista, 50 por página
https://api.remotar.com.br/jobs/<id>                        uma vaga
```

Use `search=`; o parâmetro `q=` é ignorado. Campos úteis: `title, company.name, city, state, active,
expired, createdAt, externalLink, jobSalary, jobTags[].tag.name, description`. Há vagas híbridas no
meio: filtre pela tag "100% Remoto".

O `externalLink` diz qual guia seguir: `gupy.io` → `gupy.md`, `solides.com.br` → `solides.md`, outros → `outros-sites.md`.
Em vaga de fora do Brasil, leia se aceita gente morando aqui; "remoto" muitas vezes é só dentro do país da empresa.
