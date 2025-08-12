const apiUrl = 'https://api-mural.onrender.com/recados';
const listaDeRecadosElement = document.getElementById('mural-lista');
const ordenarBtn = document.getElementById('ordenar-btn');
const btnAdicionar = document.getElementById('btn-adicionar');
const modal = document.getElementById('modal-recado');
const fecharModal = document.querySelector('.fechar-modal');
const formNovoRecado = document.getElementById('novo-recado-form');


let recadosApi = [];
let recadosLocais = [];


function carregarRecadosLocais() {
  const dados = localStorage.getItem('recadosLocais');
  recadosLocais = dados ? JSON.parse(dados) : [];
}

function salvarRecadosLocais() {
  localStorage.setItem('recadosLocais', JSON.stringify(recadosLocais));
}


async function carregarRecados() {
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`Erro: ${response.status}`);
    recadosApi = await response.json();
    exibirRecados(recadosApi);
  } catch (error) {
    console.error("Erro na API:", error);
    carregarRecadosLocais();
    exibirRecados(recadosLocais);
  }
}


function exibirRecados(lista) {
  listaDeRecadosElement.innerHTML = lista.map(recado => `
    <li class="card-recado">
      <div class="recado-cabecalho">
        <span class="recado-autor">${recado.autor}</span>
        <span class="recado-data">${new Date(recado.data_criacao).toLocaleString('pt-BR')}</span>
      </div>
      <p class="recado-mensagem">${recado.mensagem}</p>
    </li>
  `).join('');
}


function fecharModalRecado() {
  modal.classList.remove('mostrar');
  formNovoRecado.reset();
}


ordenarBtn.addEventListener('click', () => {
  const todosRecados = [...recadosApi, ...recadosLocais];
  exibirRecados(todosRecados.sort((a, b) => a.autor.localeCompare(b.autor, 'pt-BR')));
});


btnAdicionar.addEventListener('click', () => {
  modal.classList.add('mostrar');
});


fecharModal.addEventListener('click', fecharModalRecado);
modal.addEventListener('click', (e) => {
  if (e.target === modal) fecharModalRecado();
});


formNovoRecado.addEventListener('submit', async (e) => {
  e.preventDefault();

  const autor = document.getElementById('autor').value.trim();
  const mensagem = document.getElementById('mensagem').value.trim();

  if (!autor || !mensagem) {
    alert('Preencha todos os campos!');
    return;
  }

  const novoRecado = {
    autor,
    mensagem,
    data_criacao: new Date().toISOString()
  };

  
  fecharModalRecado();

  try {
   
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novoRecado)
    });

    if (!response.ok) throw new Error('Falha ao enviar para API');
    
  
    await carregarRecados();
    
  } catch (error) {
    console.error("Erro:", error);
    
    recadosLocais.push(novoRecado);
    salvarRecadosLocais();
    exibirRecados([...recadosApi, ...recadosLocais]);
  }
});


document.addEventListener('DOMContentLoaded', carregarRecados);