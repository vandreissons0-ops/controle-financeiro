let transacoes = [];
let contasRecorrentes = [];

const exemplos = [
  { nome: 'Salário', valor: 5000, tipo: 'renda', data: new Date(2026, 4, 15, 9, 30) },
  { nome: 'Freelance', valor: 800, tipo: 'renda', data: new Date(2026, 4, 16, 14, 15) },
  { nome: 'Aluguel', valor: 1500, tipo: 'despesa', data: new Date(2026, 4, 1, 8, 0) },
  { nome: 'Supermercado', valor: 400, tipo: 'despesa', data: new Date(2026, 4, 17, 10, 45) },
  { nome: 'Conta de água', valor: 150, tipo: 'apagar', data: new Date(2026, 4, 20, 0, 0) },
  { nome: 'Internet', valor: 80, tipo: 'apagar', data: new Date(2026, 4, 25, 0, 0) },
  { nome: 'Energia', valor: 320, tipo: 'paga', data: new Date(2026, 4, 10, 11, 0) },
  { nome: 'Telefone', valor: 60, tipo: 'paga', data: new Date(2026, 4, 5, 15, 30) }
];

const exemplosRecorrentes = [
  { nome: 'Gazin', valor: 250, mesVencimento: 20, ultimoMesCriado: '2026-04' },
  { nome: 'Aluguel', valor: 1500, mesVencimento: 1, ultimoMesCriado: '2026-04' }
];

if (localStorage.getItem('transacoes') === null) {
  transacoes = exemplos.slice();
  localStorage.setItem('transacoes', JSON.stringify(transacoes.map(t => ({ ...t, data: t.data.toISOString() }))));
} else {
  transacoes = JSON.parse(localStorage.getItem('transacoes')).map(t => ({ ...t, data: new Date(t.data) }));
}

if (localStorage.getItem('contasRecorrentes') === null) {
  contasRecorrentes = exemplosRecorrentes.slice();
  localStorage.setItem('contasRecorrentes', JSON.stringify(contasRecorrentes));
} else {
  contasRecorrentes = JSON.parse(localStorage.getItem('contasRecorrentes'));
}

// Verifica e cria contas recorrentes do mês atual
function verificarContasRecorrentes() {
  const agora = new Date();
  const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;

  contasRecorrentes.forEach(conta => {
    if (conta.ultimoMesCriado !== mesAtual) {
      const data = new Date(agora.getFullYear(), agora.getMonth(), conta.mesVencimento, 9, 0);
      transacoes.push({
        nome: conta.nome,
        valor: conta.valor,
        tipo: 'apagar',
        data: data,
        recorrente: true
      });
      conta.ultimoMesCriado = mesAtual;
    }
  });

  localStorage.setItem('transacoes', JSON.stringify(transacoes.map(t => ({ ...t, data: t.data.toISOString() }))));
  localStorage.setItem('contasRecorrentes', JSON.stringify(contasRecorrentes));
}

function adicionarTransacao() {
  try {
    const nome = document.getElementById('nome').value.trim();
    const valor = parseFloat(document.getElementById('valor').value);
    const tipo = document.getElementById('tipo').value;

    if (!nome || !valor || !tipo) {
      alert('Preencha todos os campos!');
      return;
    }

    transacoes.push({ nome, valor, tipo, data: new Date() });
    localStorage.setItem('transacoes', JSON.stringify(transacoes.map(t => ({ ...t, data: t.data.toISOString() }))));

    document.getElementById('nome').value = '';
    document.getElementById('valor').value = '';
    document.getElementById('tipo').value = '';

    render();
  } catch (e) {
    console.error('Erro ao adicionar transação:', e);
    alert('Erro ao adicionar transação!');
  }
}

function removerTransacao(index) {
  try {
    transacoes.splice(index, 1);
    localStorage.setItem('transacoes', JSON.stringify(transacoes.map(t => ({ ...t, data: t.data.toISOString() }))));
    render();
  } catch (e) {
    console.error('Erro ao remover transação:', e);
  }
}

function render() {
  try {
    // Verifica contas recorrentes antes de renderizar
    verificarContasRecorrentes();

    // Organiza transações por tipo
    const porTipo = {
      renda: [],
      despesa: [],
      apagar: [],
      paga: []
    };

    transacoes.forEach((t, idx) => {
      if (porTipo[t.tipo]) {
        porTipo[t.tipo].push({ ...t, idx });
      }
    });

    // Renderiza cada coluna
    renderColuna('listaRenda', porTipo.renda, 'renda');
    renderColuna('listaDespesa', porTipo.despesa, 'despesa');
    renderColuna('listaAPagar', porTipo.apagar, 'apagar');
    renderColuna('listaPaga', porTipo.paga, 'paga');

    // Atualiza totais
    atualizarTotais(porTipo);

    // Atualiza lista de recorrentes
    atualizarListaRecorrentes();
  } catch (e) {
    console.error('Erro ao renderizar:', e);
  }
}

function renderColuna(elementId, items, tipo) {
  try {
    const elemento = document.getElementById(elementId);
    
    if (!elemento) {
      return;
    }
    
    if (items.length === 0) {
      elemento.innerHTML = '<div class="vazio">Nenhuma transação</div>';
      return;
    }

    elemento.innerHTML = items.map(item => `
      <div class="item-transacao">
        <div class="item-info">
          <div class="item-nome">${item.nome}</div>
          <div class="item-desc">${formatarMoeda(item.valor)}</div>
          <div class="item-data">${formatarData(item.data)}</div>
        </div>
        <button class="item-btn" onclick="removerTransacao(${item.idx})">Remover</button>
      </div>
    `).join('');
  } catch (e) {
    console.error('Erro ao renderizar coluna:', e);
  }
}

function atualizarTotais(porTipo) {
  try {
    const totRenda = porTipo.renda.reduce((acc, t) => acc + t.valor, 0);
    const totDespesa = porTipo.despesa.reduce((acc, t) => acc + t.valor, 0);
    const totAPagar = porTipo.apagar.reduce((acc, t) => acc + t.valor, 0);
    const totPaga = porTipo.paga.reduce((acc, t) => acc + t.valor, 0);

    const elRenda = document.getElementById('totalRenda');
    const elDespesa = document.getElementById('totalDespesa');
    const elAPagar = document.getElementById('totalAPagar');
    const elPaga = document.getElementById('totalPaga');

    if (elRenda) elRenda.innerText = formatarMoeda(totRenda);
    if (elDespesa) elDespesa.innerText = formatarMoeda(totDespesa);
    if (elAPagar) elAPagar.innerText = formatarMoeda(totAPagar);
    if (elPaga) elPaga.innerText = formatarMoeda(totPaga);

    atualizarGrafico(totRenda, totDespesa, totAPagar, totPaga);
  } catch (e) {
    console.error('Erro ao atualizar totais:', e);
  }
}

let grafico = null;

function atualizarGrafico(renda, despesa, apagar, paga) {
  const ctx = document.getElementById('graficoPizza');
  
  if (!ctx || typeof Chart === 'undefined') {
    return;
  }
  
  if (grafico) {
    grafico.destroy();
  }

  const cores = ['#10b981', '#ef4444', '#f59e0b', '#6366f1'];
  const dados = [renda, despesa, apagar, paga];
  const labels = ['Renda', 'Despesas', 'A Pagar', 'Pagas'];

  try {
    grafico = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: dados,
          backgroundColor: cores,
          borderColor: '#0f172a',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#94a3b8',
              padding: 12,
              font: { size: 12 }
            }
          }
        }
      }
    });
  } catch (e) {
    console.error('Erro ao criar gráfico:', e);
  }
}

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(data) {
  const d = new Date(data);
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const ano = d.getFullYear();
  const horas = String(d.getHours()).padStart(2, '0');
  const minutos = String(d.getMinutes()).padStart(2, '0');
  return `${dia}/${mes}/${ano} ${horas}:${minutos}`;
}

function atualizarDataHora() {
  try {
    const agora = new Date();
    const dia = String(agora.getDate()).padStart(2, '0');
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const ano = agora.getFullYear();
    const horas = String(agora.getHours()).padStart(2, '0');
    const minutos = String(agora.getMinutes()).padStart(2, '0');
    const segundos = String(agora.getSeconds()).padStart(2, '0');

    const diaSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][agora.getDay()];
    const el = document.getElementById('dataHora');
    if (el) {
      el.innerHTML = `
        <div class="dh-chip">
          <div class="dh-day">${diaSemana}</div>
          <div class="dh-datetime">${dia}/${mes}/${ano} · ${horas}:${minutos}:${segundos}</div>
        </div>
      `;
    }
  } catch (e) {
    console.error('Erro ao atualizar data/hora:', e);
  }
}

// Inicializa
try {
  render();
  atualizarDataHora();
  setInterval(atualizarDataHora, 1000);
} catch (e) {
  console.error('Erro na inicialização:', e);
}

function adicionarContaRecorrente() {
  try {
    const nome = document.getElementById('nomeRecorrente').value.trim();
    const valor = parseFloat(document.getElementById('valorRecorrente').value);
    const mesVencimento = parseInt(document.getElementById('mesVencimento').value);

    if (!nome || !valor || !mesVencimento || mesVencimento < 1 || mesVencimento > 31) {
      alert('Preencha todos os campos corretamente! (Dia: 1-31)');
      return;
    }

    contasRecorrentes.push({
      nome,
      valor,
      mesVencimento,
      ultimoMesCriado: ''
    });

    localStorage.setItem('contasRecorrentes', JSON.stringify(contasRecorrentes));

    document.getElementById('nomeRecorrente').value = '';
    document.getElementById('valorRecorrente').value = '';
    document.getElementById('mesVencimento').value = '';

    render();
  } catch (e) {
    console.error('Erro ao adicionar conta recorrente:', e);
    alert('Erro ao adicionar conta recorrente!');
  }
}

function removerContaRecorrente(index) {
  try {
    contasRecorrentes.splice(index, 1);
    localStorage.setItem('contasRecorrentes', JSON.stringify(contasRecorrentes));
    render();
  } catch (e) {
    console.error('Erro ao remover conta recorrente:', e);
  }
}

function atualizarListaRecorrentes() {
  try {
    const container = document.getElementById('listaRecorrentes');
    if (!container) return;

    if (contasRecorrentes.length === 0) {
      container.innerHTML = '<div class="vazio">Nenhuma conta recorrente</div>';
      return;
    }

    container.innerHTML = contasRecorrentes.map((conta, idx) => `
      <div class="item-recorrente">
        <div class="item-info">
          <div class="item-nome">${conta.nome}</div>
          <div class="item-desc">${formatarMoeda(conta.valor)} • Dia ${conta.mesVencimento}</div>
        </div>
        <button class="item-btn" onclick="removerContaRecorrente(${idx})">Remover</button>
      </div>
    `).join('');
  } catch (e) {
    console.error('Erro ao atualizar lista de recorrentes:', e);
  }
}