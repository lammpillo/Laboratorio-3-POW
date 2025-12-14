// script.js
// Archivo base para el laboratorio.
// NO deben modificar el HTML ni el CSS, solo trabajar aquí.

// API pública: JSONPlaceholder
// Documentación: https://jsonplaceholder.typicode.com/ (solo lectura)
// Ejemplo de endpoint que usaremos:
//   https://jsonplaceholder.typicode.com/posts?userId=1

// Paso 1: Referencias a elementos del DOM (ya tienes los IDs definidos en index.html).
const postForm = document.getElementById("postForm");
const userIdInput = document.getElementById("userIdInput");
const rememberUserCheckbox = document.getElementById("rememberUser");
const statusArea = document.getElementById("statusArea");
const postsList = document.getElementById("postsList");
const clearResultsBtn = document.getElementById("clearResultsBtn");

// Claves para localStorage
const LAST_USER_ID_KEY = "lab_fetch_last_user_id";
const POSTS_DATA_KEY = "lab_fetch_posts_data";

const API_BASE_URL = "https://jsonplaceholder.typicode.com/posts?userId=3";


// Función auxiliar para actualizar el área de estado
function updateStatusArea(message, type = 'default') {
    let className = 'status-message';
    if (type === 'error') {
        className += ' error';
    } else if (type === 'loading') {
        className += ' status-message--loading';
    } else if (type === 'success') {
        className += ' success';
    }
    statusArea.innerHTML = `<p class="${className}">${message}</p>`;
}

// TODO 1: 
window.addEventListener("DOMContentLoaded", function () {
    const lastUserId = localStorage.getItem(LAST_USER_ID_KEY);

    if (lastUserId) {
        userIdInput.value = lastUserId;
        rememberUserCheckbox.checked = true;
    }

    const storedPostsJSON = localStorage.getItem(POSTS_DATA_KEY);

    if (storedPostsJSON) {
        try {
            const storedPosts = JSON.parse(storedPostsJSON);

            if (storedPosts && storedPosts.length > 0) {
                renderPosts(storedPosts);
                updateStatusArea("Publicaciones cargadas desde caché de LocalStorage.");
            } else {
                localStorage.removeItem(POSTS_DATA_KEY);
            }

        } catch (error) {
            console.error("Error al parsear datos de posts desde LocalStorage:", error);
            localStorage.removeItem(POSTS_DATA_KEY);
            updateStatusArea("Error: El caché de publicaciones estaba corrupto y fue eliminado.", 'error');
        }
    }
});


// TODO 2: Manejar el evento "submit" del formulario.
postForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const userId = parseInt(userIdInput.value.trim(), 10);
    
    if (isNaN(userId) || userId < 1 || userId > 10) {
        updateStatusArea("Error: El ID de usuario debe ser un número entre 1 y 10.", 'error');
        return; 
    }

    updateStatusArea("Cargando publicaciones...", 'loading');
    fetchPostsByUser(userId);
});

// TODO 3: 
async function fetchPostsByUser(userId) {
    postsList.innerHTML = ""; 

    try {
        const url = `${API_BASE_URL}`;
        
        console.log(`Haciendo petición a: ${url}`);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Error de red o API: Estado ${response.status}`);
        }

        const data = await response.json();
        
        if (data.length === 0) {
            updateStatusArea(`No se encontraron publicaciones para el ID de usuario ${userId}.`, 'default');
            return; 
        }

        updateStatusArea(`Se cargaron ${data.length} publicaciones del usuario ${userId} exitosamente.`, 'success');

        displayPosts(data, userId);

    } catch (error) {
        console.error("Error al obtener publicaciones:", error);
        
        const errorMessage = error.message.includes("API") 
            ? error.message 
            : "Ocurrió un error inesperado al intentar cargar las publicaciones.";

        updateStatusArea(`Error en la carga: ${errorMessage}`, 'error');
    }
}

// TODO 4:

function renderPosts(posts) {
    postsList.innerHTML = ""; 

    if (!posts || posts.length === 0) {
        return;
    }

    posts.forEach(post => {
        const li = document.createElement("li");
        li.className = "post-item";

        li.innerHTML = `
            <h3 class="post-title">${post.title}</h3>
            <p class="post-body">${post.body}</p>
            <small class="post-meta">ID de Usuario: ${post.userId} | ID de Post: ${post.id}</small>
        `;
        
        postsList.appendChild(li);
    });
}

// TODO 5:

function displayPosts(posts, userId) {
    renderPosts(posts);

    try {
        const postsJSON = JSON.stringify(posts);
        localStorage.setItem(POSTS_DATA_KEY, postsJSON);
        console.log(`Guardados ${posts.length} posts en LocalStorage.`);

        if (rememberUserCheckbox.checked) {
            localStorage.setItem(LAST_USER_ID_KEY, userId.toString());
            console.log(`Guardado el último ID de usuario: ${userId}.`);
        } else {
            localStorage.removeItem(LAST_USER_ID_KEY);
        }

    } catch (error) {
        console.error("Error al guardar posts o user ID en LocalStorage:", error);
        updateStatusArea("Advertencia: No se pudo guardar el caché de resultados.", 'error');
    }
}

// TODO 6:

clearResultsBtn.addEventListener("click", function () {
    postsList.innerHTML = "";

    localStorage.removeItem(POSTS_DATA_KEY);
    console.log(`Caché de publicaciones (${POSTS_DATA_KEY}) eliminado de LocalStorage.`);

    updateStatusArea("Aún no se ha hecho ninguna petición.", 'default');
});

