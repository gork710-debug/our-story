// SUPABASE AYARLARI
const SUPABASE_URL = "https://jhkgyikxetiewqmibtjg.supabase.co";
const SUPABASE_KEY = "sb_publishable_EPXc9QR_pUbwYjR4sTpBww_q80LDXb3";

const supabaseClient = window.ourStorySupabase;

const musicContainer = document.getElementById("music-container");
const savedMusicContainer = document.getElementById("saved-music-container");

let currentSong = null;
let coupleId = null;


// KULLANICI VE ÇİFT BİLGİSİNİ AL
async function initializeMusic() {

    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        console.error("Kullanıcı bulunamadı:", userError);
        savedMusicContainer.textContent = "Oturum bulunamadı.";
        return;
    }

    const { data: membership, error: membershipError } =
        await supabaseClient
            .from("couple_members")
            .select("couple_id")
            .eq("user_id", userData.user.id)
            .maybeSingle();

    if (membershipError || !membership) {
        console.error("Çift bilgisi bulunamadı:", membershipError);
        savedMusicContainer.textContent = "Çift bilgisi bulunamadı.";
        return;
    }

    coupleId = membership.couple_id;

    console.log("MÜZİK ÇİFT ID:", coupleId);

    await displaySavedMusic();
}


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

        if (!response.ok) {
            throw new Error(data.error || "Arama başarısız.");
        }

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


// ŞARKI ÇAL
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

    const image = document.getElementById("now-playing-image");
    const title = document.getElementById("now-playing-title");
    const artist = document.getElementById("now-playing-artist");

    image.src = song.thumbnail;
    image.style.display = "block";

    title.textContent = song.title;
    artist.textContent = song.channel;
}


// ŞARKIYA NOT EKLE
async function addMusicNote(song) {

    if (!coupleId) {
        alert("Müzik sistemi henüz yüklenmedi.");
        return;
    }

    const message = prompt("Bu şarkıya bir mesaj bırak 💚");

    if (message === null) return;

    if (!message.trim()) {
        alert("Lütfen bir not yaz.");
        return;
    }

    const { error } = await supabaseClient
        .from("music_notes")
        .insert({
            couple_id: coupleId,
            title: song.title,
            artist: song.channel,
            song_url: `https://www.youtube.com/watch?v=${song.id}`,
            note: message.trim()
        });

    if (error) {

        console.error("Müzik kaydetme hatası:", error);
        alert("Şarkı kaydedilemedi: " + error.message);
        return;
    }

    alert("Şarkı ve not başarıyla kaydedildi! ❤️");

    await displaySavedMusic();
}


// KAYITLI ŞARKILARI GÖSTER
async function displaySavedMusic() {

    if (!coupleId) return;

    savedMusicContainer.innerHTML = "<p>Şarkılar yükleniyor...</p>";

    const { data: notes, error } = await supabaseClient
        .from("music_notes")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false });

    if (error) {

        console.error("Müzikler yüklenemedi:", error);
        savedMusicContainer.textContent =
            "Müzikler yüklenemedi: " + error.message;

        return;
    }

    savedMusicContainer.innerHTML = "";

    if (!notes || notes.length === 0) {

        savedMusicContainer.textContent = "Henüz kayıtlı müzik yok.";
        return;
    }

    notes.forEach(note => {

        const row = document.createElement("div");
        row.className = "music-card";

        const videoId = note.song_url.split("v=")[1]?.split("&")[0];

        const image = document.createElement("img");
        image.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

        const info = document.createElement("div");
        info.className = "music-info";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const artist = document.createElement("p");
        artist.textContent = note.artist;

        const message = document.createElement("p");
        message.textContent = "💬 " + note.note;

        const play = document.createElement("button");
        play.textContent = "▶";
        play.className = "play-btn";

        play.onclick = () => {

            playSong({
                id: videoId,
                title: note.title,
                channel: note.artist,
                thumbnail: image.src
            });
        };

        const remove = document.createElement("button");
        remove.textContent = "✕";
        remove.className = "delete-btn";

        remove.onclick = async () => {

            if (!confirm("Bu müzik notunu silmek istiyor musun?")) {
                return;
            }

            const { error: deleteError } = await supabaseClient
                .from("music_notes")
                .delete()
                .eq("id", note.id)
                .eq("couple_id", coupleId);

            if (deleteError) {

                alert("Silinemedi: " + deleteError.message);
                return;
            }

            await displaySavedMusic();
        };

        info.append(title, artist, message);
        row.append(image, info, play, remove);

        savedMusicContainer.appendChild(row);
    });
}


// SAYFA AÇILINCA ÇALIŞTIR
initializeMusic();
