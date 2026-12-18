// Shared Supabase client + auth helpers for the clinician console.
// Loaded after the supabase-js UMD bundle, which exposes `window.supabase`.

const SUPABASE_URL = "https://obxibvkhozpulnwnjhoh.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_YPNhlhA1Wii-4U6oFyjeog_t2twadVz";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function getSession() {
    const { data } = await sb.auth.getSession();
    return data.session;
}

// The console is for clinicians only. Clients have accounts too (for the
// desktop app) and can complete the email OTP flow, so a valid session alone
// doesn't mean they belong here.
//
// This is a UX gate, not the security boundary: RLS already limits a client to
// their own rows, and both Netlify functions check the role themselves. It
// exists so a client who signs in is turned away cleanly instead of landing on
// an empty dashboard. Fails closed — if the role can't be read, it's a no.
async function isClinician(session) {
    if (!session) return false;
    const { data, error } = await sb
        .from("profiles").select("role").eq("id", session.user.id).maybeSingle();
    return !error && data?.role === "clinician";
}

// Sign out without navigating, for callers that want to show a message.
async function denyAccess() {
    await sb.auth.signOut();
}

// Redirect to login unless there is a clinician session. Use on gated pages.
// A signed-in non-clinician is signed out and shown why on the login page.
async function requireSession(loginUrl = "/login/") {
    const session = await getSession();
    if (!session) {
        window.location.replace(loginUrl);
        return null;
    }
    if (!(await isClinician(session))) {
        await denyAccess();
        window.location.replace(loginUrl + "?denied=1");
        return null;
    }
    return session;
}

// Redirect away if a clinician session already exists. Use on the login page.
// Any other session is cleared, so the login form starts from a clean state.
async function redirectIfSignedIn(targetUrl = "/dashboard/") {
    const session = await getSession();
    if (!session) return;
    if (await isClinician(session)) window.location.replace(targetUrl);
    else await denyAccess();
}

async function sendOtp(email) {
    return sb.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false },
    });
}

async function verifyOtp(email, token) {
    return sb.auth.verifyOtp({ email, token, type: "email" });
}

async function signOut() {
    await sb.auth.signOut();
    window.location.replace("/login/");
}

window.consoleAuth = { sb, getSession, isClinician, denyAccess, requireSession, redirectIfSignedIn, sendOtp, verifyOtp, signOut };
