# Sites próprios das empresas

Conferido em dezembro de 2026. Use `AV.perguntas()` e `AV.responder()` de `base.js`, e envie pela tela.

| Sistema | O que esperar |
|---|---|
| Greenhouse | Sem conta. As perguntas da vaga saem em `boards-api.greenhouse.io/v1/boards/<empresa>/jobs/<id>?questions=true` |
| Teamtailor | Sem conta, em `/applications/new`. Enviar equivale a aceitar a privacidade: peça o ok antes |
| Workable, SmartRecruiters | Sem conta, mas quase sempre com consentimento obrigatório |
| Workday, Oracle, SuccessFactors | Exigem conta com senha: a pessoa cria |
| InHire, Factorial, Recrutei | Pedem o PDF do currículo |
| Vagas.com | Login com senha. Uma página por vez: buscas em paralelo são bloqueadas |

- **Anexar o PDF:** a extensão Claude in Chrome envia arquivo; o navegador embutido do aplicativo pode não enviar.
- **Tela travada depois do envio:** recarregue e procure a confirmação antes de tentar de novo, para não mandar duas vezes.
- **Endereço, documento ou nascimento obrigatório:** deixe a aba nesse ponto e passe para a pessoa.
