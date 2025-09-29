/*
  --------------------------------------------------------------------------------------
  Configuração da API
  --------------------------------------------------------------------------------------
*/
const API_BASE_URL = 'http://127.0.0.1:5003';

/*
  --------------------------------------------------------------------------------------
  Variáveis globais
  --------------------------------------------------------------------------------------
*/
let cardsParaEstudo = [];
let cardAtualIndex = 0;
let cardAtual = null;

/*
  --------------------------------------------------------------------------------------
  Função para obter a lista existente de cards do servidor via requisição GET
  --------------------------------------------------------------------------------------
*/
const getList = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/cards`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

    const data = await response.json();

    // Limpar tabela
    const table = document.getElementById('myTable');
    while(table.rows.length > 1) {
      table.deleteRow(1);
    }

    // Inserir cards na tabela
    data.cards.forEach(card => insertCardInList(card));

  } catch (error) {
    console.error('Erro ao carregar cards:', error);
    alert('Erro ao carregar a lista de cards');
  }
};

/*
  --------------------------------------------------------------------------------------
  Função para carregar cards para estudo
  --------------------------------------------------------------------------------------
*/
const getCardsEstudo = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/cards/estudo`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

    const data = await response.json();
    cardsParaEstudo = data.cards;

    const statusElement = document.getElementById('estudoStatus');
    const cardElement = document.getElementById('cardEstudo');

    if (cardsParaEstudo.length === 0) {
      statusElement.innerHTML = 'Parabéns! Não há cards para revisar hoje.';
      cardElement.style.display = 'none';
    } else {
      statusElement.innerHTML = `${cardsParaEstudo.length} card(s) para estudar hoje`;
      cardAtualIndex = 0;
      mostrarProximoCard();
    }

  } catch (error) {
    console.error('Erro ao carregar cards para estudo:', error);
    document.getElementById('estudoStatus').innerHTML = 'Erro ao carregar cards para estudo';
  }
};

/*
  --------------------------------------------------------------------------------------
  Função para mostrar o próximo card
  --------------------------------------------------------------------------------------
*/
const mostrarProximoCard = async () => {
  if (cardAtualIndex >= cardsParaEstudo.length) {
    document.getElementById('estudoStatus').innerHTML = 'Parabéns! Você terminou o estudo de hoje!';
    document.getElementById('cardEstudo').style.display = 'none';
    return;
  }

  const cardId = cardsParaEstudo[cardAtualIndex].card_id;

  try {
    const response = await fetch(`${API_BASE_URL}/card/estudo?card_id=${cardId}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

    cardAtual = await response.json();

    // Mostrar apenas a pergunta
    document.getElementById('cardFrontText').textContent = cardAtual.card_front;
    document.getElementById('cardBackText').textContent = cardAtual.card_back;

    // Resetar visualização
    document.getElementById('cardBackSection').style.display = 'none';
    document.getElementById('btnMostrarResposta').style.display = 'block';
    document.getElementById('cardEstudo').style.display = 'block';

    // Atualizar status
    document.getElementById('estudoStatus').innerHTML =
      `Card ${cardAtualIndex + 1} de ${cardsParaEstudo.length}`;

  } catch (error) {
    console.error('Erro ao carregar card:', error);
    alert('Erro ao carregar card para estudo');
  }
};

/*
  --------------------------------------------------------------------------------------
  Função para mostrar a resposta do card
  --------------------------------------------------------------------------------------
*/
const mostrarResposta = () => {
  document.getElementById('cardBackSection').style.display = 'block';
  document.getElementById('btnMostrarResposta').style.display = 'none';
};

/*
  --------------------------------------------------------------------------------------
  Função para processar resposta do usuário
  --------------------------------------------------------------------------------------
*/
const responderCard = async (acertou) => {
  if (!cardAtual) return;

  console.log(`FRONTEND - Respondendo Card ID: ${cardAtual.card_id}, Acertou: ${acertou}`);
  console.log(`FRONTEND - Card Atual:`, cardAtual);

  try {
    const formData = new FormData();
    formData.append('card_id', cardAtual.card_id);
    formData.append('acertou', acertou);

    const response = await fetch(`${API_BASE_URL}/card/resposta`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

    // Próximo card
    cardAtualIndex++;
    mostrarProximoCard();

  } catch (error) {
    console.error('Erro ao processar resposta:', error);
    alert('Erro ao processar resposta');
  }
};

/*
  --------------------------------------------------------------------------------------
  Função para colocar um card na lista do servidor via requisição POST
  --------------------------------------------------------------------------------------
*/
const postCard = async (cardFront, cardBack) => {
  try {
    const formData = new FormData();
    formData.append('card_front', cardFront);
    formData.append('card_back', cardBack);

    const response = await fetch(`${API_BASE_URL}/card`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('Erro ao adicionar card:', error);
    throw error;
  }
};

/*
  --------------------------------------------------------------------------------------
  Função para criar um botão close para cada item da lista
  --------------------------------------------------------------------------------------
*/
const insertButton = (parent, cardId) => {
  const span = document.createElement('span');
  const txt = document.createTextNode('\u00D7');
  span.className = 'close';
  span.appendChild(txt);
  parent.appendChild(span);

  span.onclick = function () {
    const row = this.parentElement.parentElement;
    if (confirm('Você tem certeza que deseja remover este card?')) {
      row.remove();
      deleteCard(cardId);
      alert('Card removido!');
    }
  };
};

/*
  --------------------------------------------------------------------------------------
  Função para deletar um card do servidor via requisição DELETE
  --------------------------------------------------------------------------------------
*/
const deleteCard = async (cardId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/card?card_id=${cardId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

  } catch (error) {
    console.error('Erro ao deletar card:', error);
  }
};

/*
  --------------------------------------------------------------------------------------
  Função para adicionar um novo card
  --------------------------------------------------------------------------------------
*/
const newCard = async () => {
  const cardFront = document.getElementById('newFront').value.trim();
  const cardBack = document.getElementById('newBack').value.trim();

  if (!cardFront) {
    alert('Por favor, escreva a frente do card (pergunta)!');
    return;
  }

  if (!cardBack) {
    alert('Por favor, escreva o verso do card (resposta)!');
    return;
  }

  try {
    const novoCard = await postCard(cardFront, cardBack);
    insertCardInList(novoCard);

    // Limpo os campos
    document.getElementById('newFront').value = '';
    document.getElementById('newBack').value = '';

    alert('Card adicionado com sucesso!');

  } catch (error) {
    alert('Erro ao adicionar card. Tente novamente.');
  }
};

/*
  --------------------------------------------------------------------------------------
  Função para inserir card na tabela
  --------------------------------------------------------------------------------------
*/
const insertCardInList = (card) => {
  const table = document.getElementById('myTable');
  const row = table.insertRow();

  // Frente do card
  const frontCell = row.insertCell(0);
  frontCell.textContent = card.card_front;

  // Verso do card
  const backCell = row.insertCell(1);
  backCell.textContent = card.card_back;

  // Data de revisão
  const dateCell = row.insertCell(2);
  if (card.date_revision) {
    const date = new Date(card.date_revision);
    dateCell.textContent = date.toLocaleDateString('pt-BR');
  } else {
    dateCell.textContent = 'N/A';
  }

  // Quantidade de respostas
  const responseCell = row.insertCell(3);
  responseCell.textContent = card.qtd_response || 0;

  // Botão de deletar
  const deleteCell = row.insertCell(4);
  insertButton(deleteCell, card.card_id);
};

/*
  --------------------------------------------------------------------------------------
  Funções de navegação
  --------------------------------------------------------------------------------------
*/
const showListaCards = () => {
  // Mostrar seções da lista
  document.getElementById('sectionLista').style.display = 'flex';
  document.getElementById('sectionListaCards').style.display = 'flex';

  // Esconder seção de estudo
  document.getElementById('sectionEstudo').style.display = 'none';

  // Atualizar botões
  document.getElementById('btnLista').classList.add('active');
  document.getElementById('btnEstudo').classList.remove('active');

  // Recarregar lista
  getList();
};

const showEstudo = () => {
  // Esconder seções da lista
  document.getElementById('sectionLista').style.display = 'none';
  document.getElementById('sectionListaCards').style.display = 'none';

  // Mostrar seção de estudo
  document.getElementById('sectionEstudo').style.display = 'flex';

  // Atualizar botões
  document.getElementById('btnLista').classList.remove('active');
  document.getElementById('btnEstudo').classList.add('active');

  // Carregar cards para estudo
  getCardsEstudo();
};

/*
  --------------------------------------------------------------------------------------
  Chamada da função para carregamento iniial dos dados
  --------------------------------------------------------------------------------------
*/
document.addEventListener('DOMContentLoaded', () => {
  getList();
});