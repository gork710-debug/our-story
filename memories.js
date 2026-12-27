const memoryGallery = document.getElementById("memory-gallery");

const supabaseClient = window.ourStorySupabase;
// Fotoğraf veya video seçildiğinde önizleme göster
const memoryFileInput = document.getElementById("memory-file");
const memoryPreview = document.getElementById("memory-preview");

memoryFileInput.addEventListener("change", function () {
    memoryPreview.innerHTML = "";

    const file = this.files[0];

    if (!file) return;

    const previewURL = URL.createObjectURL(file);

    let previewElement;

    if (file.type.startsWith("image/")) {
        previewElement = document.createElement("img");
    } else if (file.type.startsWith("video/")) {
        previewElement = document.createElement("video");
        previewElement.controls = true;
    } else {
        return;
    }

    previewElement.src = previewURL;
    previewElement.style.maxWidth = "250px";
    previewElement.style.maxHeight = "250px";
    previewElement.style.objectFit = "contain";
    previewElement.style.display = "block";
    previewElement.style.margin = "15px auto";
    previewElement.style.borderRadius = "12px";

    memoryPreview.appendChild(previewElement);
});

let coupleId = null;

// Kullanıcının çift bilgilerini bul
async function initializeMemories() {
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
    console.log("ÇİFT ID BAŞARIYLA ALINDI:", coupleId);

    await loadMemories();
}

// Anıları veritabanından getir
async function loadMemories() {
    const { data: memories, error } = await supabaseClient
        .from("memories")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false });

    if (error) {
        alert("Anılar yüklenemedi: " + error.message);
        return;
    }

    memoryGallery.innerHTML = "";

    for (const memory of memories) {
        await displayMemory(memory);
    }
}

// Anı kartı oluştur
async function displayMemory(memory) {
    const { data: signedData, error } =
        await supabaseClient.storage
            .from("memories")
            .createSignedUrl(memory.image_url, 3600);

    if (error) {
        console.error("Dosya açılamadı:", error);
        return;
    }

    const fileURL = signedData.signedUrl;

    const memoryCard = document.createElement("div");
    memoryCard.className = "memory-card";

    let mediaElement;

    if (memory.image_url.match(/\.(mp4|webm|mov|ogg)$/i)) {
        mediaElement = document.createElement("video");
        mediaElement.src = fileURL;
        mediaElement.controls = true;
    } else {
        mediaElement = document.createElement("img");
        mediaElement.src = fileURL;
        mediaElement.onclick = () => openImage(fileURL);
        mediaElement.style.cursor = "zoom-in";
    }

    const memoryTitle = document.createElement("h3");
    memoryTitle.textContent = memory.title;

    const memoryDescription = document.createElement("p");
    memoryDescription.textContent = memory.content || "";

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "🗑️ Anıyı Sil";
    deleteButton.className = "delete-memory";

    deleteButton.onclick = async () => {
        if (!confirm("Bu anıyı silmek istediğine emin misin?")) {
            return;
        }

        const { error: deleteError } = await supabaseClient
            .from("memories")
            .delete()
            .eq("id", memory.id)
            .eq("couple_id", coupleId);

        if (deleteError) {
            alert("Anı silinemedi: " + deleteError.message);
            return;
        }

        const { error: storageError } = await supabaseClient.storage
            .from("memories")
            .remove([memory.image_url]);

        if (storageError) {
            console.error("Dosya silinemedi:", storageError);
        }

        memoryCard.remove();
    };

    memoryCard.appendChild(mediaElement);
    memoryCard.appendChild(memoryTitle);
    memoryCard.appendChild(memoryDescription);
    memoryCard.appendChild(deleteButton);

    memoryGallery.prepend(memoryCard);
}

// Yeni anı ekle
async function addMemory() {
    if (!coupleId) {
        alert("Anılar henüz yüklenmedi. Biraz bekle.");
        return;
    }

    const title = document.getElementById("memory-title").value.trim();
    const description =
        document.getElementById("memory-description").value.trim();

    const fileInput = document.getElementById("memory-file");
    const file = fileInput.files[0];

    if (!title || !file) {
        alert("Lütfen başlık ve fotoğraf/video ekle! ❤️");
        return;
    }

    if (
        !file.type.startsWith("image/") &&
        !file.type.startsWith("video/")
    ) {
        alert("Geçerli bir fotoğraf veya video seç.");
        return;
    }

    const fileExtension = file.name.split(".").pop();
    const fileName = crypto.randomUUID() + "." + fileExtension;

    const filePath = `${coupleId}/${fileName}`;

    const { error: uploadError } = await supabaseClient.storage
        .from("memories")
        .upload(filePath, file);

    if (uploadError) {
        alert("Dosya yüklenemedi: " + uploadError.message);
        return;
    }

    const { data, error } = await supabaseClient
        .from("memories")
        .insert({
            couple_id: coupleId,
            title: title,
            content: description,
            image_url: filePath
        })
        .select()
        .single();

    if (error) {
        await supabaseClient.storage
            .from("memories")
            .remove([filePath]);

        alert("Anı kaydedilemedi: " + error.message);
        return;
    }

    await displayMemory(data);

    document.getElementById("memory-title").value = "";
    document.getElementById("memory-description").value = "";
    fileInput.value = "";

    alert("Anın başarıyla kaydedildi! ❤️");
}

// Büyük fotoğraf görüntüleme
function openImage(imageURL) {
    const overlay = document.createElement("div");
    overlay.className = "image-overlay";

    const bigImage = document.createElement("img");
    bigImage.src = imageURL;

    const closeButton = document.createElement("button");
    closeButton.textContent = "✕";
    closeButton.className = "close-image";

    closeButton.onclick = () => overlay.remove();

    overlay.onclick = (event) => {
        if (event.target === overlay) {
            overlay.remove();
        }
    };

    overlay.appendChild(closeButton);
    overlay.appendChild(bigImage);

    document.body.appendChild(overlay);
}

// Sayfa açıldığında anıları yükle
initializeMemories();