<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OUR STORY - Anı Duvarı</title>
    <link rel="stylesheet" href="../style.css">
</head>

<body>

<header>
    <h1>OUR STORY</h1>
    <p>Anılarımız ❤️</p>
</header>

<main>

    <a href="../index.html" class="back-button">
        ← Ana Sayfaya Dön
    </a>

    <section class="memories-section">

        <h2>Anı Duvarımız 📸</h2>

        <p>Birlikte biriktirdiğimiz güzel anılar...</p>

        <div class="memory-upload">

            <input type="text" id="memory-title" placeholder="Anının başlığı">

            <textarea id="memory-description" placeholder="Bu anıyı anlat..."></textarea>

            <input type="file" id="memory-file" accept="image/*,video/*">

            <button onclick="addMemory()">Anı Ekle ❤️</button>

        </div>

        <div id="memory-gallery" class="memory-gallery">

        </div>

    </section>

</main>

<script src="../memories.js"></script>

</body>
</html>
