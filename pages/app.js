const startDate = new Date("2026-11-14T00:00:00");

function updateCounter() {

    const now = new Date();
    const difference = now - startDate;

    if (difference < 0) {
        document.getElementById("days").textContent = "--";
        document.getElementById("hours").textContent = "--";
        document.getElementById("minutes").textContent = "--";
        document.getElementById("seconds").textContent = "--";
        return;
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference / 3600000) % 24);
    const minutes = Math.floor((difference / 60000) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    document.getElementById("days").textContent = days;
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

updateCounter();
setInterval(updateCounter, 1000);