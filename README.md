# Aplicador de vagas

Uma skill para o [Claude Code](https://claude.com/claude-code) que procura vagas de emprego, lê os
requisitos, preenche os formulários com o **seu** perfil e guarda um registro de tudo que foi enviado.
Feita para os sites mais usados no Brasil: Gupy, LinkedIn, Catho, InfoJobs, Indeed, Sólides e Remotar.

Você conversa normalmente:

> procura vaga de analista de atendimento em Curitiba ou remoto
>
> continua a busca de ontem
>
> quantas candidaturas já foram e o que está parado em mim?

## O que ela faz e o que ela não faz

| Faz | Não faz |
|---|---|
| Busca, filtra e lê as descrições | Inventar experiência, tempo ou ferramenta |
| Calcula o encaixe com o seu currículo | Digitar CPF, RG, senha ou dados bancários |
| Responde perguntas com o que está no seu perfil | Aceitar termos sem o seu ok |
| Para e pergunta quando não sabe | Resolver CAPTCHA |
| Registra enviadas, pendentes e puladas | Fazer testes ou entrevistas no seu lugar |

Ela começa no modo **revisar**: mostra as respostas e espera o seu ok antes de cada envio. Você pode
passar para **lista** (aprova várias de uma vez) ou **automático** (com limite por dia).

## Do que você precisa

- Claude Code instalado.
- A extensão Claude in Chrome conectada, com você já logado nos sites de vaga.
- Seu currículo em PDF.

## Instalar

No Claude Code, uma linha de cada vez:

```
/plugin marketplace add LucasCapiba/aplicador-de-vagas
/plugin install aplicador-de-vagas@aplicador-de-vagas
```

Ou, sem plugin: copie a pasta `skills/aplicador-de-vagas` para `~/.claude/skills/`.

Depois, abra uma conversa nova e diga: **"monta meu perfil de busca de emprego"**. Ela pede o seu
currículo, faz algumas perguntas e mostra o perfil para você conferir.

## Seus dados

O perfil e o registro ficam no seu computador, em `~/.aplicador-de-vagas/`, fora desta pasta. Assim,
você pode copiar ou alterar a skill sem levar seus dados junto. O que você envia aos sites de vaga e à
conversa com o Claude segue as regras de cada serviço.

## Antes de usar, saiba

- **Os sites podem restringir contas que usam automação.** Os termos do LinkedIn, por exemplo, proíbem.
  Use com moderação e por sua conta e risco.
- **Os sites mudam.** Os caminhos foram conferidos em dezembro de 2026. Os scripts foram reescritos para esta
  versão pública e testados em páginas de imitação, ainda não nos sites reais. Comece no modo revisar.
- **Você responde pelo que é enviado em seu nome.** Confira o perfil com calma: ele alimenta todas as respostas.

## O que tem aqui

```
skills/aplicador-de-vagas/
  SKILL.md       como o Claude trabalha
  references/    um guia por site, a montagem do perfil e o método de busca
  scripts/       leitura e preenchimento dos formulários
  assets/        modelo de perfil, exemplo fictício e modelo de registro
tests/           teste dos scripts em páginas de imitação
```

## Contribuir

Um site mudou ou falta um? Abra uma issue ou um pull request com o que mudou e a data em que você
conferiu. Não inclua dados pessoais, nomes de empresas onde você se candidatou nem respostas de testes.

Para rodar o teste: `npm install playwright`, `npx playwright install chromium` e `node tests/scripts.test.mjs`.

## Licença

MIT. Projeto independente, sem vínculo com a Anthropic nem com os sites citados.
