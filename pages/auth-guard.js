(async function () {
    const isPagesFolder = window.location.pathname.includes("/pages/");
    const loginPath = isPagesFolder ? "../login.html" : "login.html";

    const { data, error } = await window.ourStorySupabase.auth.getSession();

    if (error || !data.session) {
        window.location.replace(loginPath);
    }
})();