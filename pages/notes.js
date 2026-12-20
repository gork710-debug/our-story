const notesContainer = document.getElementById("notes-container");

function addNote() {
    const titleInput = document.getElementById("note-title");
    const contentInput = document.getElementById("note-content");

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        alert("Lütfen başlık ve not içeriğini doldur! ❤️");
        return;
    }

    const noteCard = document.createElement("div");
    noteCard.className = "note-card";

    const noteTitle = document.createElement("h3");
    noteTitle.textContent = title;

    const noteContent = document.createElement("p");
    noteContent.textContent = content;

    const noteDate = document.createElement("span");
    noteDate.className = "note-date";
    noteDate.textContent = new Date().toLocaleString("tr-TR");

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-note";
    deleteButton.textContent = "🗑️ Notu Sil";

    deleteButton.onclick = function () {
        if (confirm("Bu notu silmek istiyor musun?")) {
            noteCard.remove();
        }
    };

    noteCard.appendChild(noteTitle);
    noteCard.appendChild(noteContent);
    noteCard.appendChild(noteDate);
    noteCard.appendChild(deleteButton);

    notesContainer.prepend(noteCard);

    titleInput.value = "";
    contentInput.value = "";
}