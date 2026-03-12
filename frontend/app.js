async function checkAuth() {
    const response = await fetch("/auth/check")
    const data = await response.json()
    if (data.error) {
        return null
    }
    return data
}

async function login() {
    const username = document.getElementById("username").value
    const password = document.getElementById("password").value

    if (!username || !password) {
        alert("Please enter username and password")
        return
    }

    const response = await fetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    const data = await response.json()
    if (data.error) {
        alert(data.error)
    } else {
        window.location = "dashboard.html"
    }
}

async function logout() {
    await fetch("/auth/logout", { method: "POST" })
    window.location = "index.html"
}

async function register() {
    const username = document.getElementById("username").value
    const password = document.getElementById("password").value

    if (!username || !password) {
        alert("Please enter username and password")
        return
    }

    const response = await fetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    const data = await response.json()
    if (data.error) {
        alert(data.error)
    } else {
        alert("Registered successfully! You can now login.")
        window.location = "login.html"
    }
}

async function createNote() {
    const title = document.getElementById("title").value
    const content = document.getElementById("content").value

    if (!title || !content) {
        alert("Please enter title and content")
        return
    }

    await fetch("/notes/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
    })
    document.getElementById("title").value = ""
    document.getElementById("content").value = ""
    loadNotes()
}

async function loadNotes() {
    const user = await checkAuth()
    if (!user) {
        window.location = "login.html"
        return
    }
    const userInfo = document.getElementById("userInfo")
    if (userInfo) {
        userInfo.textContent = `Logged in as: ${user.username}`
    }
    const response = await fetch("/notes")
    const data = await response.json()
    if (data.error) {
        alert(data.error)
        window.location = "login.html"
        return
    }
    displayNotes(data)
}

function displayNotes(notes) {
    const container = document.getElementById("notes")
    if (!container) return
    
    container.innerHTML = ""
    notes.forEach(note => {
        const div = document.createElement("div")
        div.style.border = "1px solid #ccc"
        div.style.padding = "10px"
        div.style.margin = "10px 0"
        div.innerHTML = `
            <h3>${note.title}</h3>
            <p>${note.content}</p>
            <button onclick="deleteNote(${note.id})">Delete</button>
        `
        container.appendChild(div)
    })
}

async function deleteNote(id) {
    await fetch("/notes/" + id, {
        method: "DELETE"
    })
    loadNotes()
}