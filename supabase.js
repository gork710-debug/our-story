(() => {
    const SUPABASE_URL = "https://jhkgyikxetiewqmibtjg.supabase.co/rest/v1/";

    const SUPABASE_KEY = "sb_publishable_EPXc9QR_pUbwYjR4sTpBww_q80LDXb3";

    window.ourStorySupabase = supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );
})();
