// =====================
// TaskFlow - JS Completo
// =====================

// Sistema de Gamificação Integrado
class GamificationIntegration {
    constructor() {
        this.pointsSystem = {
            taskComplete: 10,
            highPriorityComplete: 25,
            streakBonus: 5,
            pomodoroComplete: 15
        };
    }
    
    awardPoints(points, reason) {
        // Adiciona pontos ao sistema de gamificação
        const currentStats = JSON.parse(localStorage.getItem('gamificationStats') || '{}');
        const newStats = {
            level: currentStats.level || 1,
            totalPoints: (currentStats.totalPoints || 0) + points,
            currentXP: (currentStats.currentXP || 0) + points,
            xpToNextLevel: currentStats.xpToNextLevel || 100,
            streak: currentStats.streak || 0,
            achievements: currentStats.achievements || [],
            weeklyPoints: (currentStats.weeklyPoints || 0) + points
        };
        
        // Verifica se subiu de nível
        if (newStats.currentXP >= newStats.xpToNextLevel) {
            newStats.level++;
            newStats.currentXP -= newStats.xpToNextLevel;
            newStats.xpToNextLevel = Math.floor(newStats.xpToNextLevel * 1.2);
            this.showLevelUpNotification(newStats.level);
        }
        
        localStorage.setItem('gamificationStats', JSON.stringify(newStats));
        this.showPointsNotification(points, reason);
    }
    
    showPointsNotification(points, reason) {
        const notification = document.createElement('div');
        notification.className = 'position-fixed bg-success text-white p-3 rounded shadow';
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; animation: slideInRight 0.3s ease;';
        notification.innerHTML = `<strong>+${points} XP</strong><br><small>${reason}</small>`;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
    
    showLevelUpNotification(level) {
        const notification = document.createElement('div');
        notification.className = 'position-fixed bg-warning text-dark p-4 rounded shadow';
        notification.style.cssText = 'top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 9999; animation: bounce 0.6s ease;';
        notification.innerHTML = `<h4><i class="bi bi-trophy"></i> Nível ${level}!</h4><p>Parabéns pelo progresso!</p>`;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 5000);
    }
}

// Instância global do sistema de gamificação
const gamification = new GamificationIntegration();

// ---------------------
// Utilitários
// ---------------------

// Exibe um toast (mensagem temporária) na tela
function showToast(msg, type = "info") {
    const toast = document.getElementById('toast');
    const toastBody = toast.querySelector('.toast-body');
    toastBody.textContent = msg;
    toast.className = `toast align-items-center text-bg-${type} border-0 position-fixed top-0 end-0 mt-4 me-4 show ${type}`;
    toast.style.display = "block";
    setTimeout(() => { toast.classList.remove('show'); toast.style.display = "none"; }, 2500);
}

// ---------------------
// Dados e Storage
// ---------------------

// Carrega tarefas do localStorage ou inicia vazio
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
// Define a visualização padrão (lista ou kanban)
let currentView = localStorage.getItem('currentView') || 'list';
// Tema agora é gerenciado pelo theme-manager.js

// Aplica o tema salvo no localStorage ao carregar o dashboard
document.addEventListener('DOMContentLoaded', function () {
    const temaSalvo = localStorage.getItem('tema');
    if (temaSalvo) {
        document.body.className = temaSalvo;
    }
});

// ---------------------
// Renderização
// ---------------------

// Renderiza as tarefas na tela (lista ou kanban)
function renderTasks() {
    const list = document.getElementById('task-list');
    list.innerHTML = '';
    let filtered = filterTasks(tasks);

    // Se for visualização Kanban, chama função específica
    if (currentView === 'kanban') {
        renderKanban(filtered);
        return;
    }

    // Renderiza cada tarefa como item de lista
    filtered.forEach((task, idx) => {
        const li = document.createElement('li');
        li.className = `list-group-item d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2${task.completed ? ' completed' : ''}`;
        li.setAttribute('data-priority', task.priority);
        li.setAttribute('tabindex', 0);
        li.setAttribute('role', 'listitem');
        li.dataset.idx = idx;

        // Monta o conteúdo principal da tarefa
        const left = document.createElement('div');
        if (task.category)
            left.innerHTML += `<span class="badge-category">${task.category}</span>`;
        left.innerHTML += `<span class="priority">${capitalize(task.priority)}</span>`;
        left.innerHTML += `<span class="fw-semibold ms-2">${escapeHtml(task.title)}</span>`;
        if (task.due)
            left.innerHTML += `<span class="due-date ms-2"><i class="bi bi-calendar-event"></i> ${task.due}</span>`;

        // Renderiza subtarefas, se houver
        if (task.subtasks && task.subtasks.length) {
            const ul = document.createElement('ul');
            ul.className = "subtasks list-unstyled ms-4 mt-2";
            task.subtasks.forEach((st, i) => {
                ul.innerHTML += `<li>
                    <input type="checkbox" ${st.done ? "checked" : ""} data-subidx="${i}" aria-label="Marcar subtarefa">
                    ${escapeHtml(st.text)}
                </li>`;
            });
            left.appendChild(ul);
        }

        // Botões de ação da tarefa
        const actions = document.createElement('div');
        actions.className = "actions d-flex gap-2";
        actions.innerHTML = `
            ${task.status === "doing" ? `
                <button class="btn btn-secondary btn-sm to-todo-btn" title="Mover para A Fazer">
                    <i class="bi bi-arrow-left"></i>
                </button>
            ` : `
                <button class="btn btn-warning btn-sm in-progress-btn" title="Mover para Em andamento">
                    <i class="bi bi-arrow-repeat"></i>
                </button>
            `}
            <button class="btn btn-primary btn-sm edit-btn" title="Editar">
                <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm delete-btn" title="Excluir">
                <i class="bi bi-trash"></i>
            </button>
            <button class="btn btn-success btn-sm complete-btn" title="Concluir">
                <i class="bi bi-check2-circle"></i>
            </button>
        `;

        li.appendChild(left);
        li.appendChild(actions);
        list.appendChild(li);
    });

    // Atualiza painel de resumo e ativa tooltips e drag&drop
    updateDashboard();
    enableTooltips();
    enableDragDrop();
}

// Renderiza as tarefas no formato Kanban
function renderKanban(filtered) {
    const list = document.getElementById('task-list');
    list.innerHTML = `
      <div class="row g-2">
        <div class="col-md-4"><div class="kanban-col card p-2"><h6 class="text-center mb-2">A Fazer</h6><ul class="list-unstyled" id="kanban-todo"></ul></div></div>
        <div class="col-md-4"><div class="kanban-col card p-2"><h6 class="text-center mb-2">Fazendo</h6><ul class="list-unstyled" id="kanban-doing"></ul></div></div>
        <div class="col-md-4"><div class="kanban-col card p-2"><h6 class="text-center mb-2">Feito</h6><ul class="list-unstyled" id="kanban-done"></ul></div></div>
      </div>
    `;
    filtered.forEach((task, idx) => {
        let col = "kanban-todo";
        if (task.completed) col = "kanban-done";
        else if (task.status === "doing") col = "kanban-doing";
        const ul = document.getElementById(col);
        if (!ul) return;
        const li = document.createElement('li');
        li.className = `list-group-item mb-2${task.completed ? ' completed' : ''}`;
        li.setAttribute('data-priority', task.priority);
        li.dataset.idx = idx;
        li.innerHTML = `
            <span class="badge-category">${task.category || ""}</span>
            <span class="priority">${capitalize(task.priority)}</span>
            <span class="fw-semibold ms-2">${escapeHtml(task.title)}</span>
            ${task.due ? `<span class="due-date ms-2"><i class="bi bi-calendar-event"></i> ${task.due}</span>` : ""}
            <div class="actions d-flex gap-2 mt-2">
                ${
                    task.completed
                    ? `
                        <button class="btn btn-warning btn-sm in-progress-btn" title="Mover para Em andamento">
                            <i class="bi bi-arrow-repeat"></i>
                        </button>
                        <button class="btn btn-secondary btn-sm to-todo-btn" title="Mover para A Fazer">
                            <i class="bi bi-arrow-left"></i>
                        </button>
                    `
                    : task.status === "doing"
                    ? `
                        <button class="btn btn-secondary btn-sm to-todo-btn" title="Mover para A Fazer">
                            <i class="bi bi-arrow-left"></i>
                        </button>
                    `
                    : `
                        <button class="btn btn-warning btn-sm in-progress-btn" title="Mover para Em andamento">
                            <i class="bi bi-arrow-repeat"></i>
                        </button>
                    `
                }
                <button class="btn btn-primary btn-sm edit-btn" title="Editar">
                  <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-danger btn-sm delete-btn" title="Excluir">
                  <i class="bi bi-trash"></i>
                </button>
                <button class="btn btn-success btn-sm complete-btn" title="Concluir">
                  <i class="bi bi-check2-circle"></i>
                </button>
            </div>
        `;
        ul.appendChild(li);
    });
    enableTooltips();
    enableDragDropKanban();

    // ATUALIZA O DASHBOARD APÓS RENDERIZAR O KANBAN
    updateDashboard();
}

// ---------------------
// Dashboard
// ---------------------

// Atualiza os números do painel de resumo (total, concluídas, pendentes)
function updateDashboard() {
    document.getElementById('total-tasks').textContent = tasks.length;
    document.getElementById('completed-tasks').textContent = tasks.filter(t => t.completed).length;
    document.getElementById('pending-tasks').textContent = tasks.filter(t => !t.completed).length;
}

// ---------------------
// Filtros
// ---------------------

// Filtra as tarefas conforme busca, categoria, prioridade e filtros rápidos
function filterTasks(list) {
    let filtered = [...list];
    const search = document.getElementById('search-input')?.value?.toLowerCase() || "";
    const cat = document.getElementById('filter-category')?.value || "";
    const prio = document.getElementById('filter-priority')?.value || "";

    if (search) filtered = filtered.filter(t => t.title.toLowerCase().includes(search));
    if (cat) filtered = filtered.filter(t => t.category === cat);
    if (prio) filtered = filtered.filter(t => t.priority === prio);

    // Filtros rápidos: hoje, semana, atrasadas
    if (window.quickFilter === "today") {
        const today = new Date().toISOString().slice(0,10);
        filtered = filtered.filter(t => t.due === today);
    }
    if (window.quickFilter === "week") {
        const now = new Date();
        const week = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7).toISOString().slice(0,10);
        filtered = filtered.filter(t => t.due && t.due <= week && t.due >= now.toISOString().slice(0,10));
    }
    if (window.quickFilter === "late") {
        const today = new Date().toISOString().slice(0,10);
        filtered = filtered.filter(t => t.due && t.due < today && !t.completed);
    }
    return filtered;
}

// ---------------------
// Eventos de Formulários
// ---------------------

// Adiciona nova tarefa ao enviar o formulário
document.getElementById('task-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('task-input').value.trim();
    const category = document.getElementById('category-input').value.trim();
    const priority = document.getElementById('priority-input').value;
    const due = document.getElementById('date-input').value;
    if (!title) return showToast("Por favor, digite o nome da tarefa.", "error");

    tasks.push({
        title, category, priority, due,
        completed: false,
        status: "todo",
        subtasks: []
    });
    saveTasks();
    renderTasks();
    e.target.reset();
    showToast("Tarefa adicionada com sucesso!", "success");
});

// Atualiza lista ao usar filtros
document.getElementById('filters-form')?.addEventListener('input', () => renderTasks());

// Filtros rápidos: hoje, semana, atrasadas
document.getElementById('filter-today')?.addEventListener('click', () => { window.quickFilter = "today"; renderTasks(); });
document.getElementById('filter-week')?.addEventListener('click', () => { window.quickFilter = "week"; renderTasks(); });
document.getElementById('filter-late')?.addEventListener('click', () => { window.quickFilter = "late"; renderTasks(); });

// ---------------------
// Ações nas tarefas
// ---------------------

// Lida com cliques nos botões das tarefas (modo lista e kanban)
document.getElementById('task-list')?.addEventListener('click', function(e) {
    const li = e.target.closest('li[data-idx]');
    if (!li) return;
    const idx = +li.dataset.idx;

    // Concluir tarefa
    if (e.target.closest('.complete-btn')) {
        const wasCompleted = tasks[idx].completed;
        tasks[idx].completed = !tasks[idx].completed;
        tasks[idx].status = tasks[idx].completed ? "done" : "todo";
        
        // Sistema de gamificação
        if (tasks[idx].completed && !wasCompleted) {
            const points = tasks[idx].priority === 'alta' ? gamification.pointsSystem.highPriorityComplete : gamification.pointsSystem.taskComplete;
            gamification.awardPoints(points, `Tarefa concluída: ${tasks[idx].title}`);
            
            // Marca data de conclusão para estatísticas
            tasks[idx].completedDate = new Date().toISOString();
        }
        
        saveTasks();
        renderTasks();
        showToast(tasks[idx].completed ? "Incrível! Você concluiu uma tarefa." : "Tarefa marcada como pendente. Continue avançando!", "success");
    }

    // Excluir tarefa
    if (e.target.closest('.delete-btn')) {
        closeAllModals();
        window.taskToDeleteIdx = idx;
        const modal = new bootstrap.Modal(document.getElementById('modal-confirm-delete'));
        modal.show();
    }

    // Editar tarefa
    if (e.target.closest('.edit-btn')) {
        editTask(idx);
    }

    // Mover para Em andamento
    if (e.target.closest('.in-progress-btn')) {
        tasks[idx].status = "doing";
        tasks[idx].completed = false;
        saveTasks();
        renderTasks();
        showToast("Tarefa movida para 'Fazendo'!", "info");
    }

    // Mover para A Fazer
    if (e.target.closest('.to-todo-btn')) {
        tasks[idx].status = "todo";
        tasks[idx].completed = false;
        saveTasks();
        renderTasks();
        showToast("Tarefa movida para 'A Fazer'!", "info");
    }

    // Subtarefas
    if (e.target.type === "checkbox" && e.target.closest('.subtasks')) {
        const subidx = +e.target.getAttribute('data-subidx');
        tasks[idx].subtasks[subidx].done = e.target.checked;
        saveTasks();
        renderTasks();
    }
});

// ---------------------
// Editar tarefa (modal simples)
// ---------------------

// Abre modal para editar tarefa e salva alterações
function editTask(idx) {
    const task = tasks[idx];
    const modal = new bootstrap.Modal(document.getElementById('modal-edit-task'));
    // Inputs do modal
    const inputTitle = document.getElementById('edit-task-input');
    const inputCategory = document.getElementById('edit-category-input');
    const inputPriority = document.getElementById('edit-priority-input');
    const inputDate = document.getElementById('edit-date-input');

    // Preenche campos do modal
    inputTitle.value = task.title;
    inputCategory.value = task.category || "";
    inputPriority.value = task.priority || "baixa";
    inputDate.value = task.due || "";

    modal.show();

    // Remove listener antigo e adiciona novo para salvar edição
    const form = document.getElementById('edit-task-form');
    form.onsubmit = function(e) {
        e.preventDefault();
        const newTitle = inputTitle.value.trim();
        if (newTitle) {
            task.title = newTitle;
            task.category = inputCategory.value.trim();
            task.priority = inputPriority.value;
            task.due = inputDate.value;
            saveTasks();
            renderTasks();
            showToast("✏️ Tarefa editada com sucesso!", "success");
            modal.hide();
        }
    };
}

// ---------------------
// Drag & Drop (SortableJS)
// ---------------------

// Ativa drag&drop na lista de tarefas
function enableDragDrop() {
  if (window.Sortable && document.getElementById('task-list')) {
    new Sortable(document.getElementById('task-list'), {
      animation: 150,
      handle: '.list-group-item',
      onEnd: function (evt) {
        // Atualiza a ordem no array tasks
        const moved = tasks.splice(evt.oldIndex, 1)[0];
        tasks.splice(evt.newIndex, 0, moved);
        saveTasks();
        renderTasks();
      }
    });
  }
}
function enableDragDropKanban() {
  if (window.Sortable) {
    ['kanban-todo', 'kanban-doing', 'kanban-done'].forEach(colId => {
      const element = document.getElementById(colId);
      if (element) {
        new Sortable(element, {
        group: 'kanban',
        animation: 150,
        onEnd: function (evt) {
          const idx = +evt.item.dataset.idx;
          const movedTask = tasks.splice(idx, 1)[0];

          // Define novo status e completed
          let newStatus = 'todo';
          let completed = false;
          if (evt.to.id === 'kanban-doing') {
            newStatus = 'doing';
          } else if (evt.to.id === 'kanban-done') {
            newStatus = 'done';
            completed = true;
          }

          movedTask.status = newStatus;
          movedTask.completed = completed;

          // Otimizado: se a coluna está vazia, insere no final
          let colTasks = tasks.filter(t =>
            (newStatus === 'todo' && t.status === 'todo' && !t.completed) ||
            (newStatus === 'doing' && t.status === 'doing' && !t.completed) ||
            (newStatus === 'done' && t.status === 'done' && t.completed)
          );

          let newIdx;
          if (colTasks.length === 0) {
            newIdx = tasks.length;
          } else {
            // Calcula o novo índice no array tasks
            let count = 0;
            newIdx = tasks.length;
            for (let i = 0; i < tasks.length; i++) {
              if (
                (newStatus === 'todo' && tasks[i].status === 'todo' && !tasks[i].completed) ||
                (newStatus === 'doing' && tasks[i].status === 'doing' && !tasks[i].completed) ||
                (newStatus === 'done' && tasks[i].status === 'done' && tasks[i].completed)
              ) {
                if (count === evt.newIndex) {
                  newIdx = i;
                  break;
                }
                count++;
              }
            }
          }

          tasks.splice(newIdx, 0, movedTask);

          saveTasks();
          renderTasks();
        }
      });
      }
    });
  }
}

// ---------------------
// Exportação e Importação
// ---------------------

// Exporta tarefas para arquivo JSON
document.getElementById('export-btn')?.addEventListener('click', () => {
    const data = JSON.stringify(tasks, null, 2);
    const blob = new Blob([data], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "tarefas.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exportação realizada! Suas tarefas estão seguras.", "success");
});

// Importa tarefas de arquivo JSON
document.getElementById('import-btn')?.addEventListener('click', () => {
    document.getElementById('import-input').click();
});
document.getElementById('import-input')?.addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (Array.isArray(imported)) {
                tasks = imported;
                saveTasks();
                renderTasks();
                showToast("Tarefas importadas com sucesso!", "success");
            } else {
                showToast("Arquivo inválido!", "error");
            }
        } catch {
            showToast("Erro ao importar!", "error");
        }
    };
    reader.readAsText(file);
});

// ---------------------
// Tema e Paleta
// ---------------------

// Funções de tema removidas - agora usa theme-manager.js

// ---------------------
// Kanban Toggle
// ---------------------

// Alterna entre visualização lista e kanban
document.getElementById('toggle-kanban')?.addEventListener('click', () => {
    currentView = currentView === 'list' ? 'kanban' : 'list';
    localStorage.setItem('currentView', currentView); // Salva no localStorage
    renderTasks();
});

// ---------------------
// Notificações Desktop
// ---------------------

// Solicita permissão para notificações
if (Notification && Notification.permission !== "granted") {
    Notification.requestPermission();
}
// Exibe notificação de tarefa pendente
function notifyTask(task) {
    if (Notification && Notification.permission === "granted") {
        new Notification("Tarefa pendente!", { body: task.title });
    }
}

// ---------------------
// Painel de Configurações (exemplo)
// ---------------------

// Tema agora é gerenciado pelo theme-manager.js
// Solicita permissão para notificações pelo painel
document.getElementById('config-notify')?.addEventListener('change', function() {
    if (this.checked && Notification.permission !== "granted") {
        Notification.requestPermission();
    }
});

// ---------------------
// Atalhos de Teclado
// ---------------------

// Atalhos: Ctrl+Enter para adicionar tarefa, Delete para deletar selecionada
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        document.getElementById('task-form')?.requestSubmit();
    }
    if (e.key === 'Delete') {
        // Exemplo: deletar tarefa selecionada (implemente seleção via JS)
    }
});

// ---------------------
// Utilidades
// ---------------------

// Salva tarefas no localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}
// Capitaliza a primeira letra de uma string
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
// Escapa caracteres HTML para evitar XSS
function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function(m) {
        return ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[m];
    });
}
// Ativa tooltips do Bootstrap
function enableTooltips() {
    if (window.bootstrap) {
        document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
            new bootstrap.Tooltip(el, {
                container: 'body',
                boundary: 'window',
                placement: window.innerWidth < 700 ? 'bottom' : 'top'
            });
        });
    }
}

// ---------------------
// Inicialização
// ---------------------

// Ao carregar a página, preenche filtros e renderiza tarefas
document.addEventListener('DOMContentLoaded', () => {
    // Preenche categorias no filtro
    const catSet = new Set(tasks.map(t => t.category).filter(Boolean));
    const catSel = document.getElementById('filter-category');
    if (catSel) {
        catSel.innerHTML = `<option value="">Todas categorias</option>`;
        catSet.forEach(cat => {
            catSel.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
    }
    renderTasks();
    enableTooltips();
});

// Fecha todos os modais abertos
function closeAllModals() {
    document.querySelectorAll('.modal.show').forEach(modalEl => {
        bootstrap.Modal.getInstance(modalEl)?.hide();
    });
}

// Confirma exclusão de tarefa (usado no modal)
function confirmDeleteTask() {
    const idx = window.taskToDeleteIdx;
    if (typeof idx === "number") {
        tasks.splice(idx, 1);
        saveTasks();
        renderTasks();
        showToast("Tarefa removida. Menos uma para se preocupar!", "success");
        // Fecha o modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('modal-confirm-delete'));
        if (modal) modal.hide();
    }
}
window.confirmDeleteTask = confirmDeleteTask;

// Exemplo ao clicar no botão de excluir de uma tarefa (caso precise fora do evento principal)
document.querySelectorAll('.delete-btn').forEach((btn, idx) => {
    btn.onclick = function() {
        window.taskToDeleteIdx = idx;
        const modal = new bootstrap.Modal(document.getElementById('modal-confirm-delete'));
        modal.show();
    };
});

// Refresh automático removido para evitar problemas
// setInterval(() => {
//     location.reload();
// }, 100000);

// =====================
// Chat - JS Adicional
// =====================

// ---------------------
// Envio de Mensagens
// ---------------------

// document.getElementById('chat-form').addEventListener('submit', async function(e) {
//     e.preventDefault();
//     const input = document.getElementById('chat-input');
//     const msg = input.value.trim();
//     if (!msg) return;
//     input.value = '';
//     const chat = document.getElementById('chat-mensagens');
//     chat.innerHTML += `<div class="mb-1"><b>Você:</b> ${msg}</div>`;
//     chat.scrollTop = chat.scrollHeight;

//     chat.innerHTML += `<div id="typing" class="mb-1 text-primary"><b>Bervion:</b> <span class="typing">Digitando...</span></div>`;
//     chat.scrollTop = chat.scrollHeight;

//     try {
//         const resposta = await fetch("/chat", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//                 messages: [
//                     { role: "system", content: "Você é Bervion, um assistente virtual simpático e motivador." },
//                     { role: "user", content: msg }
//                 ]
//             })
//         });
//         const data = await resposta.json();
//         let respostaTexto = data.choices?.[0]?.message?.content || "Desculpe, não consegui responder agora.";
//         document.getElementById('typing').remove();
//         chat.innerHTML += `<div class="mb-1"><b>Bervion:</b> ${respostaTexto}</div>`;
//         chat.scrollTop = chat.scrollHeight;
//     } catch {
//         document.getElementById('typing').remove();
//         chat.innerHTML += `<div class="mb-1 text-danger"><b>Bervion:</b> Erro ao conectar ao servidor.</div>`;
//         chat.scrollTop = chat.scrollHeight;
//     }
// });