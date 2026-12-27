(async function () {
    // Supabase bağlantısını kontrol et
    const supabaseClient = window.ourStorySupabase;

    if (!supabaseClient) {
        console.error("Supabase bağlantısı bulunamadı!");
        return;
    }

    // Kullanıcının oturumunu kontrol et
    try {
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) {
            console.error("Oturum kontrol hatası:", error.message);
            return;
        }

        // Oturum yoksa giriş sayfasına yönlendir
        if (!data.session) {
            const isPagesFolder = window.location.pathname.includes("/pages/");
            const loginPath = isPagesFolder
                ? "../login.html"
                : "login.html";

            window.location.replace(loginPath);
        }

    } catch (error) {
        console.error("Auth Guard hatası:", error);
    }
})();