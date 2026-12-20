const memoryGallery = document.getElementById("memory-gallery");

function addMemory() {
    const title = document.getElementById("memory-title").value.trim();
    const description = document.getElementById("memory-description").value.trim();
    const fileInput = document.getElementById("memory-file");
    const file = fileInput.files[0];

    if (!title || !file) {
        alert("Lütfen başlık ve fotoğraf/video ekle! ❤️");
        return;
    }

    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
        alert("Geçerli bir fotoğraf veya video seç.");
        return;
    }

    const fileURL = URL.createObjectURL(file);

    const memoryCard = document.createElement("div");
    memoryCard.className = "memory-card";

    let mediaElement;

    if (file.type.startsWith("image/")) {
        mediaElement = document.createElement("img");
        mediaElement.src = fileURL;
        mediaElement.onclick = () => openImage(fileURL);
        mediaElement.style.cursor = "zoom-in";
    } else {
        mediaElement = document.createElement("video");
        mediaElement.src = fileURL;
        mediaElement.controls = true;
    }

    const memoryTitle = document.createElement("h3");
    memoryTitle.textContent = title;

    const memoryDescription = document.createElement("p");
    memoryDescription.textContent = description;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "🗑️ Anıyı Sil";
    deleteButton.className = "delete-memory";

    deleteButton.onclick = () => {
        if (confirm("Bu anıyı silmek istediğine emin misin?")) {
            URL.revokeObjectURL(fileURL);
            memoryCard.remove();
        }
    };

    memoryCard.appendChild(mediaElement);
    memoryCard.appendChild(memoryTitle);
    memoryCard.appendChild(memoryDescription);
    memoryCard.appendChild(deleteButton);

    memoryGallery.prepend(memoryCard);

    document.getElementById("memory-title").value = "";
    document.getElementById("memory-description").value = "";
    fileInput.value = "";
}

// BÜYÜK FOTOĞRAF GÖRÜNTÜLEME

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