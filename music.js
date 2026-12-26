const SUPABASE_URL = "https://jhkgyikxetiewqmibtjg.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_EPXc9QR_pUbwYjR4sTpBww_q80LDXb3";
// SUPABASE AYARLARI

const musicContainer = document.getElementById("music-container");
const savedMusicContainer = document.getElementById("saved-music-container");

let currentSong = null;

// ŞARKI ARA
async function searchSongs() {
    const query = document.getElementById("song-search").value.trim();

    if (query.length < 2) {
        alert("En az 2 karakter yaz.");
        return;
    }

    musicContainer.innerHTML = "<p>Şarkılar aranıyor...</p>";

    try {
        const response = await fetch(
            `${SUPABASE_URL}/functions/v1/youtube-search`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": SUPABASE_KEY,
                    "Authorization": `Bearer ${SUPABASE_KEY}`
                },
                body: JSON.stringify({ query })
            }
        );

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        displaySongs(data.songs);

    } catch (error) {
        console.error(error);
        musicContainer.textContent = "Şarkılar yüklenemedi.";
    }
}

// ŞARKILARI GÖSTER
function displaySongs(songs) {
    musicContainer.innerHTML = "";

    songs.forEach(song => {
        const row = document.createElement("div");
        row.className = "music-card";

        const image = document.createElement("img");
        image.src = song.thumbnail;

        const info = document.createElement("div");
        info.className = "music-info";

        const title = document.createElement("h3");
        title.textContent = song.title;

        const artist = document.createElement("p");
        artist.textContent = song.channel;

        const buttons = document.createElement("div");
        buttons.className = "music-buttons";

        const play = document.createElement("button");
        play.textContent = "▶ Dinle";
        play.className = "play-btn";
        play.onclick = () => playSong(song);

        const note = document.createElement("button");
        note.textContent = "＋ Not bırak";
        note.className = "note-btn";
        note.onclick = () => addMusicNote(song);

        info.append(title, artist);
        buttons.append(play, note);
        row.append(image, info, buttons);

        musicContainer.appendChild(row);
    });
}

// GİZLİ MÜZİK OYNATICI
function playSong(song) {
    currentSong = song;

    let player = document.getElementById("music-player");

    if (!player) {
        player = document.createElement("iframe");
        player.id = "music-player";
        player.allow = "autoplay; encrypted-media";
        player.style.display = "none";
        document.body.appendChild(player);
    }

    player.src =
        `https://www.youtube.com/embed/${encodeURIComponent(song.id)}?autoplay=1&playsinline=1`;

    // OYNATICI BİLGİLERİNİ GÜNCELLE
    const image = document.getElementById("now-playing-image");
    const title = document.getElementById("now-playing-title");
    const artist = document.getElementById("now-playing-artist");

    image.src = song.thumbnail;
    image.style.display = "block";

    title.textContent = song.title;
    artist.textContent = song.channel;
}



// NOT EKLE
function addMusicNote(song) {
    const message = prompt("Bu şarkıya bir mesaj bırak 💚");

    if (message === null) return;

    const notes = JSON.parse(localStorage.getItem("musicNotes")) || [];

    notes.unshift({
        id: song.id,
        title: song.title,
        channel: song.channel,
        thumbnail: song.thumbnail,
        message: message,
        date: new Date().toLocaleDateString("tr-TR")
    });

    localStorage.setItem("musicNotes", JSON.stringify(notes));

    displaySavedMusic();
}

// NOTLARI GÖSTER
function displaySavedMusic() {
    savedMusicContainer.innerHTML = "";

    const notes = JSON.parse(localStorage.getItem("musicNotes")) || [];

    if (notes.length === 0) {
        savedMusicContainer.textContent = "Henüz müzik notu yok.";
        return;
    }

    notes.forEach(note => {
        const row = document.createElement("div");
        row.className = "music-card";

        const image = document.createElement("img");
        image.src = note.thumbnail;

        const info = document.createElement("div");
        info.className = "music-info";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const artist = document.createElement("p");
        artist.textContent = note.channel;

        const message = document.createElement("p");
        message.textContent = "💬 " + note.message;

        const play = document.createElement("button");
        play.textContent = "▶";
        play.className = "play-btn";
        play.onclick = () => playSong(note);

        const remove = document.createElement("button");
        remove.textContent = "✕";
        remove.className = "delete-btn";

        remove.onclick = () => {
            const updated = notes.filter(item => item.id !== note.id);
            localStorage.setItem("musicNotes", JSON.stringify(updated));
            displaySavedMusic();
        };

        info.append(title, artist, message);
        row.append(image, info, play, remove);

        savedMusicContainer.appendChild(row);
    });
}

displaySavedMusic();