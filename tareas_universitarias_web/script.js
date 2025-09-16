// Manejo simple de tareas usando localStorage
const form = document.getElementById('task-form');
const list = document.getElementById('tasks-list');
const clearAllBtn = document.getElementById('clear-all');
const filterCourse = document.getElementById('filter-course');
const filterStatus = document.getElementById('filter-status');

let tasks = JSON.parse(localStorage.getItem('tasks_v1') || '[]');

function saveTasks(){
  localStorage.setItem('tasks_v1', JSON.stringify(tasks));
}

function render(){
  const cursoFilter = filterCourse.value.trim().toLowerCase();
  const statusFilter = filterStatus.value;
  list.innerHTML = '';
  const sorted = tasks.slice().sort((a,b)=> new Date(a.dueDate) - new Date(b.dueDate));
  sorted.forEach((t, idx)=>{
    if(cursoFilter && !t.course.toLowerCase().includes(cursoFilter)) return;
    if(statusFilter==='pending' && t.done) return;
    if(statusFilter==='done' && !t.done) return;

    const li = document.createElement('li');
    li.className = 'task-item';

    const main = document.createElement('div');
    main.className = 'task-main';
    main.innerHTML = `
      <div>
        <span class="tag">${t.course}</span>
        <strong>${t.title}</strong>
      </div>
      <div class="task-meta">Entrega: ${t.dueDate || '—'} • Prioridad: ${t.priority} ${t.done? '• Completada':''}</div>
      <div style="margin-top:8px">${t.description || ''}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'small-actions';

    if(t.attachment){
      const a = document.createElement('a');
      a.href = t.attachment.data;
      a.download = t.attachment.name;
      a.textContent = 'Descargar';
      a.style.marginRight = '8px';
      a.target = '_blank';
      actions.appendChild(a);
    }

    const btnComplete = document.createElement('button');
    btnComplete.textContent = t.done ? 'Desmarcar' : 'Completar';
    btnComplete.className = 'complete';
    btnComplete.onclick = ()=>{
      tasks[idx].done = !tasks[idx].done;
      saveTasks(); render();
    };
    actions.appendChild(btnComplete);

    const btnDelete = document.createElement('button');
    btnDelete.textContent = 'Eliminar';
    btnDelete.onclick = ()=>{
      if(!confirm('Eliminar esta tarea?')) return;
      tasks.splice(idx,1); saveTasks(); render();
    };
    actions.appendChild(btnDelete);

    li.appendChild(main);
    li.appendChild(actions);
    list.appendChild(li);
  });
}

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const newTask = {
    course: document.getElementById('course').value.trim(),
    title: document.getElementById('title').value.trim(),
    dueDate: document.getElementById('dueDate').value,
    priority: document.getElementById('priority').value,
    description: document.getElementById('description').value.trim(),
    done: false,
    attachment: null,
  };

  const fileInput = document.getElementById('attachment');
  if(fileInput.files && fileInput.files[0]){
    const file = fileInput.files[0];
    const data = await readFileAsDataURL(file);
    newTask.attachment = { name: file.name, data };
  }

  tasks.push(newTask);
  saveTasks();
  form.reset();
  render();
});

function readFileAsDataURL(file){
  return new Promise((res, rej)=>{
    const fr = new FileReader();
    fr.onload = ()=>res(fr.result);
    fr.onerror = rej;
    fr.readAsDataURL(file);
  });
}

clearAllBtn.addEventListener('click', ()=>{
  if(confirm('Borrar todas las tareas guardadas en este navegador?')){
    tasks = []; saveTasks(); render();
  }
});

filterCourse.addEventListener('input', render);
filterStatus.addEventListener('change', render);

render();