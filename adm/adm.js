
// Chave única utilizada no Local Storage
const CHAVE_STORAGE = "aureaUsuarios";

// Elementos da página
const formUsuario = document.getElementById("formUsuario");
const campoNome = document.getElementById("nome");
const campoEmail = document.getElementById("email");
const listaUsuarios = document.getElementById("listaUsuarios");
const limparCampos = document.getElementById("limparCampos");
const excluirTodos = document.getElementById("excluirTodos");
const campoPesquisa = document.getElementById("campoPesquisa");
const pesquisa = document.getElementById("pesquisa");
const contador = document.getElementById("contador");
const listaVazia = document.getElementById("listaVazia");
const mensagem = document.getElementById("mensagem");

// Recupera os usuários armazenados no navegador
let dados = carregarDados();


// ---------- Local Storage ----------

function carregarDados() {
    const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

    if (dadosSalvos) {
        try {
            const objeto = JSON.parse(dadosSalvos);

            if (objeto && Array.isArray(objeto.usuarios)) {
                return objeto;
            }
        } catch (erro) {
            console.error("Erro ao carregar os usuários:", erro);
        }
    }

    return {
        usuarios: []
    };
}

function salvarDados() {
    localStorage.setItem(
        CHAVE_STORAGE,
        JSON.stringify(dados)
    );
}


// ---------- Mensagens ----------

function mostrarMensagem(texto, erro = false) {
    mensagem.textContent = texto;
    mensagem.classList.toggle("erro", erro);
}


// ---------- Cadastro de usuários ----------

function cadastrarUsuario(evento) {
    evento.preventDefault();

    const nome = campoNome.value.trim();
    const email = campoEmail.value.trim();

    if (nome === "" || email === "") {
        mostrarMensagem("Preencha todos os campos.", true);
        return;
    }

    const novoUsuario = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        nome: nome,
        email: email,
        data: new Date().toISOString()
    };

    dados.usuarios.push(novoUsuario);

    salvarDados();

    formUsuario.reset();
    pesquisa.value = "";

    renderizarLista();

    mostrarMensagem("Usuário cadastrado com sucesso!");
    campoNome.focus();
}


// ---------- Formatação da data ----------

function formatarData(data) {
    return new Date(data).toLocaleString("pt-BR");
}


// ---------- Pesquisa ----------

function normalizarTexto(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function pesquisarUsuarios() {
    const campo = campoPesquisa.value;
    const termo = normalizarTexto(pesquisa.value.trim());

    return dados.usuarios.filter(function (usuario) {
        const valor = normalizarTexto(usuario[campo]);

        return valor.includes(termo);
    });
}


// ---------- Exibição da lista ----------

function renderizarLista() {
    listaUsuarios.replaceChildren();

    const usuariosFiltrados = pesquisarUsuarios();

    usuariosFiltrados.forEach(function (usuario) {
        const item = document.createElement("li");
        item.className = "user-item";

        const informacoes = document.createElement("div");
        informacoes.className = "user-info";

        const nome = document.createElement("strong");
        nome.textContent = usuario.nome;

        const email = document.createElement("span");
        email.textContent = "E-mail: " + usuario.email;

        const data = document.createElement("span");
        data.className = "user-date";
        data.textContent = "Data de envio: " + formatarData(usuario.data);

        const botaoExcluir = document.createElement("button");
        botaoExcluir.type = "button";
        botaoExcluir.className = "button-danger";
        botaoExcluir.textContent = "Excluir";

        botaoExcluir.addEventListener("click", function () {
            excluirUsuario(usuario.id);
        });

        informacoes.appendChild(nome);
        informacoes.appendChild(email);
        informacoes.appendChild(data);

        item.appendChild(informacoes);
        item.appendChild(botaoExcluir);

        listaUsuarios.appendChild(item);
    });

    contador.textContent =
        usuariosFiltrados.length + " de " +
        dados.usuarios.length + " usuários";

    listaVazia.hidden = usuariosFiltrados.length > 0;

    if (dados.usuarios.length === 0) {
        listaVazia.textContent = "Nenhum usuário cadastrado.";
    } else {
        listaVazia.textContent = "Nenhum usuário encontrado.";
    }

    excluirTodos.disabled = dados.usuarios.length === 0;
}


// ---------- Exclusão individual ----------

function excluirUsuario(id) {
    const usuario = dados.usuarios.find(function (usuario) {
        return usuario.id === id;
    });

    if (!usuario) {
        return;
    }

    const confirmar = window.confirm(
        "Deseja realmente excluir o usuário " +
        usuario.nome + "?"
    );

    if (!confirmar) {
        return;
    }

    dados.usuarios = dados.usuarios.filter(function (usuario) {
        return usuario.id !== id;
    });

    salvarDados();
    renderizarLista();

    mostrarMensagem("Usuário excluído com sucesso!");
}


// ---------- Exclusão de todos ----------

function excluirTodosUsuarios() {
    if (dados.usuarios.length === 0) {
        return;
    }

    const confirmar = window.confirm(
        "Deseja realmente excluir todos os usuários cadastrados?"
    );

    if (!confirmar) {
        return;
    }

    dados.usuarios = [];

    localStorage.removeItem(CHAVE_STORAGE);

    pesquisa.value = "";

    renderizarLista();

    mostrarMensagem("Todos os usuários foram excluídos.");
}


// ---------- Limpeza do formulário ----------

function limparFormulario() {
    formUsuario.reset();

    mostrarMensagem("Campos do formulário limpos.");

    campoNome.focus();
}


// ---------- Eventos ----------

formUsuario.addEventListener("submit", cadastrarUsuario);

limparCampos.addEventListener("click", limparFormulario);

excluirTodos.addEventListener("click", excluirTodosUsuarios);

pesquisa.addEventListener("input", renderizarLista);

campoPesquisa.addEventListener("change", renderizarLista);


// Exibe os dados salvos ao abrir a página
renderizarLista();
