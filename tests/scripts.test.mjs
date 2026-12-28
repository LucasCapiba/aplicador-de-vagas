// Roda os scripts em páginas de imitação, sem acessar nenhum site real.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const ler = n => readFileSync(new URL('../skills/aplicador-de-vagas/scripts/' + n + '.js', import.meta.url), 'utf8');
const nav = await chromium.launch();
const fila = [];
const teste = (...a) => { fila.push(rodar(...a)); };
async function rodar(nome, script, html, fn, caminho = '/') {
  const p = await nav.newPage();
  await p.route('**/*', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><meta charset="utf-8"><body>' + html }));
  await p.goto('https://imitacao.test' + caminho);
  // Do mesmo jeito que a skill manda montar: guardado em window.name.
  await p.evaluate(`window.name='('+(()=>{${ler('base')}\n${script ? ler(script) : ''}}).toString()+')()';(0,eval)(window.name)`);
  await fn(p, c => p.evaluate(c));
  await p.close(); console.log('ok  ' + nome);
}
const radio = (nome, texto, ops) => `<div class="q"><p>${texto}</p>${ops.map((o, i) => `<label><input type="radio" name="${nome}" value="${i}"> ${o}</label>`).join('')}</div>`;
const form = `<form>${radio('a', '1. Tem experiência com atendimento?', ['Sim', 'Não'])}
  <div><label for="t">2. Conte sua experiência</label><textarea id="t"></textarea></div>
  <div><label for="s">3. Nível de inglês</label><select id="s"><option value="">Selecione</option><option value="b">Básico</option><option value="i">Intermediário</option></select></div>
  <div><label for="c">4. Informe seu CPF</label><input id="c" type="text" value="000.111"></div>
  <div><label><input type="checkbox" id="ac"> Li e aceito os termos de uso</label></div>
  <div><label for="sa">6. Qual seu salário atual?</label><input id="sa" type="text"></div>
  ${radio('m', '7. Há quanto tempo?', ['1 a 2 anos', '1 a 2 meses', 'Nunca'])}</form>`;

teste('lê todas as perguntas e não inventa nenhuma resposta', null, form, async (p, js) => {
  const q = await js('AV.perguntas()');
  assert.equal(q.length, 7);
  assert.match(q[0].pergunta, /experiência com atendimento/); assert.deepEqual(q[0].opcoes, ['Sim', 'Não']);
  assert.match(q[6].pergunta, /quanto tempo/);
  assert.deepEqual(q.map(x => x.valor), ['', '', '', '(preenchido pela pessoa)', '', '', '']);
  assert.deepEqual(q.map(x => x['sóAPessoa'] || ''), ['', '', '', 'documento', 'aceite', 'salário atual', '']);
  assert.ok(!JSON.stringify(q).includes('000.111'), 'o documento não pode sair da página');
});
teste('preenche o que foi decidido e recusa o que é da pessoa', null, form, async (p, js) => {
  await js('AV.perguntas()');
  const r = await js(`AV.responder({1:'Sim',2:'Dois anos de atendimento.',3:'Interm',4:'123',5:'Li e aceito',6:'5000',7:'1 a 2'},{liberadas:[4]})`);
  assert.equal(r.feitas.length, 3); assert.equal(r.recusadas.length, 4);
  assert.equal(await p.inputValue('#c'), '000.111'); assert.equal(await p.isChecked('#ac'), false); assert.equal(await p.inputValue('#sa'), '');
  assert.equal(await p.inputValue('#s'), 'i');
  assert.equal(await js(`AV.trava('Em termos de experiência, o que você traz?')`), '');
  await js('AV.perguntas()');
  assert.equal((await js(`AV.responder({6:'Prefiro não informar'},{liberadas:[6]})`)).feitas.length, 1);
});
teste('não libera envio com pergunta vazia nem sem conferência', null, radio('a', 'Aceita trabalho presencial?', ['Sim', 'Não']), async (p, js) => {
  assert.equal((await js('AV.antesDeEnviar({conferido:true})')).falta.length, 1);
  await js(`AV.perguntas();AV.responder({1:'Sim'})`);
  assert.equal((await js('AV.antesDeEnviar({})')).conferir.length, 1);
  assert.equal(await js('AV.antesDeEnviar({conferido:true})'), null);
});
teste('Gupy: para nas perguntas, segura o envio e finaliza', 'gupy', `<div id="r"><h2>Perguntas da empresa</h2>${radio('g', '1. Mora na cidade da vaga?', ['Sim', 'Não'])}<button onclick="document.getElementById('r').innerHTML='<button id=f>Finalizar candidatura</button>';f.onclick=()=>r.innerHTML='<h1>Candidatura finalizada!</h1>'">Salvar e continuar</button></div>`, async (p, js) => {
  const a = await js('AV.gupy.avancar()'); assert.equal(a.etapa, 'perguntas');
  assert.equal((await js('AV.gupy.enviar({conferido:true})')).falta.length, 1);
  await js(`AV.responder({1:'Não'})`);
  assert.ok((await js('AV.gupy.enviar()')).conferir); assert.equal((await js('AV.gupy.enviar({conferido:true})')).enviado, true);
}, '/candidates/jobs/1/apply');
teste('LinkedIn: escolhe o currículo pelo nome e só envia conferido', 'linkedin', `<main>Sobre a vaga <button aria-label="Usar a candidatura simplificada para esta vaga" onclick="j.hidden=false">Candidatura simplificada</button></main>
  <div id="j" hidden><h2>Candidate-se à Empresa Fictícia</h2><div id="c"><div><label><input type="radio" name="cv" checked> Antigo.pdf</label></div><div><label><input type="radio" name="cv" id="novo"> Novo.pdf</label></div></div>
  <button onclick="if(this.dataset.p){c.innerHTML='Revise <label><input type=checkbox checked id=sg> Siga a empresa</label>';this.outerHTML='<button id=en>Enviar candidatura</button>';en.onclick=()=>{window.seguia=sg.checked;j.innerHTML='Sua candidatura foi enviada'}}else{this.dataset.p=1;c.innerHTML='<label for=x>Anos de atendimento</label><input id=x>'}">Avançar</button></div>`, async (p, js) => {
  await js('AV.linkedin.abrir()');
  assert.ok((await js(`AV.linkedin.curriculo('Outro.pdf')`)).erro);
  assert.equal((await js(`AV.linkedin.curriculo('Novo.pdf')`)).marcado, true); assert.equal(await p.isChecked('#novo'), true);
  assert.equal((await js('AV.linkedin.proxima()')).perguntas.length, 1);
  await js(`AV.responder({1:'2'})`);
  const r = await js('AV.linkedin.proxima()'); assert.equal(r.etapa, 'revisão'); assert.equal(r.curriculo, 'Novo.pdf');
  assert.equal((await js('AV.linkedin.enviar()')).enviado, false);
  assert.equal((await js('AV.linkedin.enviar({conferido:true})')).enviado, true); assert.equal(await js('window.seguia'), false);
});
teste('Catho: avisa antes do clique que envia e responde o questionário', 'catho', `<h1>Vaga fictícia</h1><button id="b" onclick="d.hidden=false">Quero me candidatar</button><div id="d" role="dialog" hidden><h3>Questionário da vaga</h3><p>Tem disponibilidade?</p><textarea></textarea><button onclick="b.remove();d.innerHTML='CV enviado!'">Enviar meu currículo</button></div>`, async (p, js) => {
  assert.ok((await js('AV.catho.candidatar()')).conferir); assert.equal(await p.isVisible('#d'), false);
  assert.equal((await js('AV.catho.candidatar({conferido:true})')).questionario.length, 1);
  assert.equal((await js('AV.catho.enviarQuestionario({conferido:true})')).falta.length, 1);
  await js(`AV.perguntas(AV.catho.janela());AV.responder({1:'Sim, imediata.'})`);
  assert.equal((await js('AV.catho.enviarQuestionario({conferido:true})')).enviado, true);
});
teste('InfoJobs: responde e conclui', 'infojobs', `<h1>Vaga fictícia</h1><div id="a"><a href="#" onclick="a.innerHTML='<div><p>Qual sua pretensão?</p><textarea></textarea><a href=# id=k>CONCLUIR CANDIDATURA</a></div>';k.onclick=()=>a.innerHTML='Você se candidatou à vaga';return false">CANDIDATAR-ME</a></div>`, async (p, js) => {
  assert.ok((await js('AV.infojobs.candidatar()')).conferir);
  assert.equal((await js('AV.infojobs.candidatar({conferido:true})')).questionario.length, 1);
  await js(`AV.perguntas(AV.infojobs.bloco());AV.responder({1:'R$ 3.200'})`);
  assert.equal((await js('AV.infojobs.enviarQuestionario({conferido:true})')).enviado, true);
});
teste('Sólides: pede o nível de cada habilidade e só envia conferido', 'solides', `<p>Vaga: Analista fictício</p><label for="p">Pretensão salarial</label><input id="p" value="R$ 3.200,00">${radio('h1', 'Excel', ['Nenhum', 'Básico', 'Intermediário', 'Avançado'])}${radio('h2', 'Zendesk', ['Nenhum', 'Básico', 'Intermediário', 'Avançado'])}<div id="z"><button onclick="z.innerHTML='<button id=f>Salvar e Finalizar</button>';f.onclick=()=>z.innerHTML='Candidatura efetuada com sucesso!'">Salvar e revisar</button></div>`, async (p, js) => {
  assert.match((await js('AV.solides.iniciar()')).pretensao, /3\.200/);
  assert.deepEqual((await js('AV.solides.revisar()')).falta, ['Excel', 'Zendesk']);
  const m = await js(`AV.solides.marcar({Excel:'Intermediário',Zendesk:'Avançado',Outra:'Básico'})`);
  assert.equal(m[0], 'Excel: Intermediário'); assert.match(m[2], /não achei/);
  assert.equal((await js('AV.solides.revisar()')).etapa, 'revisão');
  assert.ok((await js('AV.solides.enviar()')).conferir); assert.equal((await js('AV.solides.enviar({conferido:true})')).enviado, true);
});
const r = await Promise.allSettled(fila); await nav.close();
const erros = r.filter(x => x.status === 'rejected'); erros.forEach(x => console.error('FALHOU', x.reason));
console.log(r.length - erros.length + ' de ' + r.length + ' testes passaram'); process.exit(erros.length ? 1 : 0);
