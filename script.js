// Firebase App and Realtime Database imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { 
    getDatabase,
    ref,
    push,
    set,
    onValue,
    update,
    remove,
    query,
    orderByChild,
    off
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBSW4RR1W1f9PNDMOoD8BmWRRabKQwrtdc",
    authDomain: "todo-backend-dfbac.firebaseapp.com",
    projectId: "todo-backend-dfbac",
    storageBucket: "todo-backend-dfbac.firebasestorage.app",
    messagingSenderId: "789811305534",
    appId: "1:789811305534:web:b8f44711a9a5cd48bec56f",
    databaseURL: "https://todo-backend-dfbac-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// DOM 요소들
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyMessage = document.getElementById('emptyMessage');
const editModal = document.getElementById('editModal');
const editInput = document.getElementById('editInput');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const closeBtn = document.querySelector('.close');
const filterBtns = document.querySelectorAll('.filter-btn');

// 통계 요소들
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const remainingCount = document.getElementById('remainingCount');

// 상태 관리
let todos = [];
let currentFilter = 'all';
let editingTodoId = null;
let todosRef;

// Realtime Database에서 할일 목록 불러오기
function loadTodos() {
    try {
        todosRef = ref(db, 'todos');
        const todosQuery = query(todosRef, orderByChild('createdAt'));
        
        // 실시간 리스너 설정
        onValue(todosQuery, (snapshot) => {
            todos = [];
            const data = snapshot.val();
            
            if (data) {
                // 객체를 배열로 변환 (id를 키로 사용)
                Object.keys(data).forEach((key) => {
                    todos.push({
                        id: key,
                        ...data[key]
                    });
                });
                
                // 생성일 기준으로 내림차순 정렬
                todos.sort((a, b) => {
                    const dateA = new Date(a.createdAt || 0);
                    const dateB = new Date(b.createdAt || 0);
                    return dateB - dateA;
                });
            }
            
            renderTodos();
        }, (error) => {
            console.error('할일 목록 불러오기 실패:', error);
            alert('할일 목록을 불러오는 중 오류가 발생했습니다.');
        });
    } catch (error) {
        console.error('할일 목록 불러오기 실패:', error);
        alert('할일 목록을 불러오는 중 오류가 발생했습니다.');
    }
}

// Realtime Database에 할일 추가
async function saveTodo(todo) {
    try {
        const todosRef = ref(db, 'todos');
        const newTodoRef = push(todosRef);
        
        await set(newTodoRef, {
            text: todo.text,
            completed: todo.completed,
            createdAt: todo.createdAt || new Date().toISOString()
        });
        
        // onValue가 자동으로 업데이트하므로 renderTodos()는 호출하지 않음
    } catch (error) {
        console.error('할일 추가 실패:', error);
        alert('할일 추가 중 오류가 발생했습니다.');
    }
}

// Realtime Database에서 할일 업데이트
async function updateTodo(id, updates) {
    try {
        const todoRef = ref(db, `todos/${id}`);
        await update(todoRef, updates);
        // onValue가 자동으로 업데이트하므로 renderTodos()는 호출하지 않음
    } catch (error) {
        console.error('할일 업데이트 실패:', error);
        alert('할일 업데이트 중 오류가 발생했습니다.');
    }
}

// Realtime Database에서 할일 삭제
async function deleteTodoFromDB(id) {
    try {
        const todoRef = ref(db, `todos/${id}`);
        await remove(todoRef);
        // onValue가 자동으로 업데이트하므로 renderTodos()는 호출하지 않음
    } catch (error) {
        console.error('할일 삭제 실패:', error);
        alert('할일 삭제 중 오류가 발생했습니다.');
    }
}

// 통계 업데이트
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const remaining = total - completed;

    totalCount.textContent = total;
    completedCount.textContent = completed;
    remainingCount.textContent = remaining;
}

// 할일 추가
async function addTodo() {
    const text = todoInput.value.trim();
    
    if (text === '') {
        alert('할일을 입력해주세요!');
        todoInput.focus();
        return;
    }

    const newTodo = {
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todoInput.value = '';
    todoInput.focus();
    
    await saveTodo(newTodo);
    // onSnapshot이 자동으로 업데이트하므로 renderTodos()는 호출하지 않음
}

// 할일 삭제
async function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        await deleteTodoFromDB(id);
        // onSnapshot이 자동으로 업데이트하므로 renderTodos()는 호출하지 않음
    }
}

// 할일 완료 상태 토글
async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        await updateTodo(id, { completed: !todo.completed });
        // onSnapshot이 자동으로 업데이트하므로 renderTodos()는 호출하지 않음
    }
}

// 수정 모달 열기
function openEditModal(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        editingTodoId = id;
        editInput.value = todo.text;
        editModal.style.display = 'block';
        editInput.focus();
    }
}

// 수정 모달 닫기
function closeEditModal() {
    editModal.style.display = 'none';
    editingTodoId = null;
    editInput.value = '';
}

// 할일 수정 저장
async function saveEdit() {
    const text = editInput.value.trim();
    
    if (text === '') {
        alert('할일을 입력해주세요!');
        editInput.focus();
        return;
    }

    await updateTodo(editingTodoId, { text: text });
    closeEditModal();
    // onSnapshot이 자동으로 업데이트하므로 renderTodos()는 호출하지 않음
}

// 필터링된 할일 목록 가져오기
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 할일 목록 렌더링
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        emptyMessage.classList.add('show');
        todoList.style.display = 'none';
    } else {
        emptyMessage.classList.remove('show');
        todoList.style.display = 'block';
    }

    todoList.innerHTML = filteredTodos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}">
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="window.toggleTodo('${todo.id}')"
            >
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <div class="todo-buttons">
                <button class="edit-btn" onclick="window.openEditModal('${todo.id}')">수정</button>
                <button class="delete-btn" onclick="window.deleteTodo('${todo.id}')">삭제</button>
            </div>
        </li>
    `).join('');

    updateStats();
}

// XSS 방지를 위한 HTML 이스케이프
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 필터 변경
function setFilter(filter) {
    currentFilter = filter;
    
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    renderTodos();
}

// 모듈에서 HTML onclick 이벤트 핸들러 사용을 위해 전역에 노출
window.toggleTodo = toggleTodo;
window.openEditModal = openEditModal;
window.deleteTodo = deleteTodo;

// 이벤트 리스너
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

saveEditBtn.addEventListener('click', saveEdit);

cancelEditBtn.addEventListener('click', closeEditModal);

closeBtn.addEventListener('click', closeEditModal);

editInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        saveEdit();
    } else if (e.key === 'Escape') {
        closeEditModal();
    }
});

// 모달 외부 클릭시 닫기
window.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// 필터 버튼 이벤트
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// 앱 초기화
loadTodos();
