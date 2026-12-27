const notesContainer = document.getElementById("notes-container");
const supabaseClient = window.ourStorySupabase;

let coupleId = null;

// Kullanıcı ve çift bilgilerini bul
async function initializeNotes() {
    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        alert("Oturum bilgisi bulunamadı.");
        return;
    }

    const { data: membership, error: membershipError } =
        await supabaseClient
            .from("couple_members")
            .select("couple_id")
            .eq("user_id", userData.user.id)
            .maybeSingle();

    if (membershipError || !membership) {
        alert("Çift bilgisi bulunamadı.");
        return;
    }

    coupleId = membership.couple_id;
    await loadNotes();
}

// Notları veritabanından yükle
async function loadNotes() {
    const { data: notes, error } = await supabaseClient
        .from("notes")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false });

    if (error) {
        alert("Notlar yüklenemedi: " + error.message);
        return;
    }

    notesContainer.innerHTML = "";

    notes.forEach(note => displayNote(note));
}

// Not kartı oluştur
function displayNote(note) {
    const noteCard = document.createElement("div");
    noteCard.className = "note-card";

    const noteTitle = document.createElement("h3");
    noteTitle.textContent = note.title;

    const noteContent = document.createElement("p");
    noteContent.textContent = note.content;

    const noteDate = document.createElement("span");
    noteDate.className = "note-date";
    noteDate.textContent = new Date(note.created_at).toLocaleString("tr-TR");

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-note";
    deleteButton.textContent = "🗑️ Notu Sil";

    deleteButton.onclick = async function () {
        if (!confirm("Bu notu silmek istiyor musun?")) return;

        const { error } = await supabaseClient
            .from("notes")
            .delete()
            .eq("id", note.id)
            .eq("couple_id", coupleId);

        if (error) {
            alert("Not silinemedi: " + error.message);
            return;
        }

        noteCard.remove();
    };

    noteCard.appendChild(noteTitle);
    noteCard.appendChild(noteContent);
    noteCard.appendChild(noteDate);
    noteCard.appendChild(deleteButton);

    notesContainer.prepend(noteCard);
}

// Yeni not ekle
async function addNote() {
    if (!coupleId) {
        alert("Notlar henüz yüklenmedi. Biraz bekle.");
        return;
    }

    const titleInput = document.getElementById("note-title");
    const contentInput = document.getElementById("note-content");

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        alert("Lütfen başlık ve not içeriğini doldur! ❤️");
        return;
    }

    const { data, error } = await supabaseClient
        .from("notes")
        .insert({
            couple_id: coupleId,
            title: title,
            content: content
        })
        .select()
        .single();

    if (error) {
        alert("Not kaydedilemedi: " + error.message);
        return;
    }

    displayNote(data);

    titleInput.value = "";
    contentInput.value = "";

    alert("Not başarıyla kaydedildi! ❤️");
}

// Sayfa açıldığında çalıştır
initializeNotes();
