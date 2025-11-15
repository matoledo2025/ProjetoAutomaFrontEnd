const cardContainer = document.getElementById('cardContainer');
const actionBtn = document.getElementById('actionBtn');

let vehicles = [];

// -> Carrega todos os veículos <-
async function loadCards() {
    try {
        const response = await fetch('http://localhost:8080/api/veiculos/listar');
        if (!response.ok) throw new Error('Erro ao buscar veículos');
        vehicles = await response.json();
        renderCards();
    } catch (error) {
        console.error(' Erro ao carregar veículos:', error);
    }
}

// -> Renderiza os cards <-
function renderCards() {
    cardContainer.innerHTML = '';
    vehicles.forEach(v => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${v.foto || 'https://via.placeholder.com/150'}" alt="${v.modelo}">
            <h3>${v.modelo}</h3>
            <p>${v.marca} | ${v.ano} | ${v.cor}</p>
            <p><strong>R$ ${v.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></p>
            <p>${v.quilometragem} km</p>
            <p><strong>Status:</strong> ${v.status}</p>
            <button onclick='editVehicle(${JSON.stringify(v).replace(/"/g, '&quot;')})'>Editar</button>
            <button onclick='deleteVehicle(${v.id})'>Excluir</button>
        `;
        cardContainer.appendChild(card);
    });
}

// -> Adiciona veículo <-
async function addVehicle() {
    const modelo = document.getElementById('nameInput').value;
    const marca = document.getElementById('brandInput').value;
    const ano = document.getElementById('yearInput').value;
    const cor = document.getElementById('colorInput').value;
    const preco = document.getElementById('priceInput').value;
    const quilometragem = document.getElementById('kmInput').value;
    const foto = document.getElementById('imageInput').value;
    const status = document.getElementById('statusInput').value;

    const novo = { modelo, marca, ano, cor, preco, quilometragem, foto, status };

    try {
        const response = await fetch('http://localhost:8080/api/veiculos/cadastrar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novo),
        });
        if (response.ok) {
            await loadCards();
            clearForm();
        } else {
            console.error(' Erro ao cadastrar veículo:', await response.text());
        }
    } catch (error) {
        console.error('Erro ao cadastrar veículo:', error);
    }
}

// -> Editar veículo <-
function editVehicle(vehicle) {
    document.getElementById('nameInput').value = vehicle.modelo;
    document.getElementById('brandInput').value = vehicle.marca;
    document.getElementById('yearInput').value = vehicle.ano;
    document.getElementById('colorInput').value = vehicle.cor;
    document.getElementById('priceInput').value = vehicle.preco;
    document.getElementById('kmInput').value = vehicle.quilometragem;
    document.getElementById('imageInput').value = vehicle.foto;
    document.getElementById('statusInput').value = vehicle.status;

    actionBtn.textContent = 'Salvar Alterações';
    actionBtn.onclick = () => saveEdit(vehicle.id);
}

// -> Salvar edição <-
async function saveEdit(id) {
    const modelo = document.getElementById('nameInput').value;
    const marca = document.getElementById('brandInput').value;
    const ano = document.getElementById('yearInput').value;
    const cor = document.getElementById('colorInput').value;
    const preco = document.getElementById('priceInput').value;
    const quilometragem = document.getElementById('kmInput').value;
    const foto = document.getElementById('imageInput').value;
    const status = document.getElementById('statusInput').value;

    const atualizado = { modelo, marca, ano, cor, preco, quilometragem, foto, status };

    try {
        const response = await fetch(`http://localhost:8080/api/veiculos/atualizar/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(atualizado),
        });
        if (response.ok) {
            await loadCards();
            clearForm();
            actionBtn.textContent = 'Adicionar Veículo';
            actionBtn.onclick = addVehicle;
        } else {
            console.error(' Erro ao atualizar veículo:', await response.text());
        }
    } catch (error) {
        console.error(' Erro ao atualizar veículo:', error);
    }
}

// -> Excluir veículo <-
async function deleteVehicle(id) {
    if (!confirm('Tem certeza que deseja excluir este veículo?')) return;
    try {
        const response = await fetch(`http://localhost:8080/api/veiculos/deletar/${id}`, { method: 'DELETE' });
        if (response.ok) {
            await loadCards();
        } else {
            console.error(' Erro ao excluir veículo:', await response.text());
        }
    } catch (error) {
        console.error(' Erro ao deletar veículo:', error);
    }
}

// -> Limpa o formulário <-
function clearForm() {
    document.querySelectorAll('.form-container input').forEach(i => i.value = '');
    document.getElementById('statusInput').value = 'Disponível';
}

// -> Filtros (marca, modelo, ano) <-
async function filtrarVeiculos() {
    const marca = document.getElementById('searchBrand').value.trim();
    const modelo = document.getElementById('searchModel').value.trim();
    const ano = document.getElementById('searchYear').value.trim();

    let url = '';
    if (marca) url = `http://localhost:8080/api/veiculos/marca/${marca}`;
    else if (modelo) url = `http://localhost:8080/api/veiculos/modelo/${modelo}`;
    else if (ano) url = `http://localhost:8080/api/veiculos/ano/${ano}`;
    else return loadCards();

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Erro ao filtrar veículos');
        vehicles = await response.json();
        renderCards();
    } catch (error) {
        console.error(' Erro ao filtrar veículos:', error);
    }
}

// -> Inicialização da página <-
document.addEventListener("DOMContentLoaded", () => {
    const toggleThemeBtn = document.getElementById('toggleThemeBtn');
    const filterBtn = document.getElementById('filterBtn');
    const clearFilterBtn = document.getElementById('clearFilterBtn');

    // -> Alternância de tema <-
    toggleThemeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        toggleThemeBtn.textContent =
            document.body.classList.contains('dark-theme')
                ? '☀️ Modo Claro'
                : '🌙 Modo Escuro';
    });

    // -> Pesquisa por Filtros <-
    filterBtn.addEventListener('click', filtrarVeiculos);
    clearFilterBtn.addEventListener('click', () => {
        document.getElementById('searchBrand').value = '';
        document.getElementById('searchModel').value = '';
        document.getElementById('searchYear').value = '';
        loadCards();
    });

    // -> Carregar todos os veículos ao iniciar <-
    loadCards();
});



