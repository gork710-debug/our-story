const supabaseClient = window.ourStorySupabase;

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Giriş yapılıyor...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        loginMessage.textContent = "Giriş başarısız: " + error.message;
        loginMessage.style.color = "red";
        return;
    }

    loginMessage.textContent = "Giriş başarılı!";

    window.location.href = "index.html";
});