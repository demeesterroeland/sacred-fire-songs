import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { shouldRedirectToLogin } from "@/lib/supabase/routeAccess";
import { RETURN_PATH_HEADER, loginRedirectHref, returnPath } from "@/lib/auth/guestGate";
import {
    ACCOUNT_SUSPENDED_HREF,
    ACCOUNT_SUSPENDED_PATH,
    isAccountSuspendedError,
    isAuthCookieName,
} from "@/lib/auth/suspendedAccount";
import { forcedPasswordDecision, mustChangePassword } from "@/lib/auth/forcedPasswordChange";

export async function updateSession(request: NextRequest) {
    // #600: Server Components get the current path + query, to build a sign-in link with next=.
    // Rebuilt from request.headers each time, so refreshed session cookies are forwarded too.
    const here = returnPath(request.nextUrl.pathname, request.nextUrl.search);
    const forwardedRequest = () => {
        const headers = new Headers(request.headers);
        headers.set(RETURN_PATH_HEADER, here);
        return { headers };
    };
    let supabaseResponse = NextResponse.next({
        request: forwardedRequest(),
    });

    const supabase = createServerClient(
        (process.env.NODE_ENV === "development"
            ? process.env.NEXT_PUBLIC_SUPABASE_URL_DEV!
            : process.env.NEXT_PUBLIC_SUPABASE_URL!),
        (process.env.NODE_ENV === "development"
            ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV!
            : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!),
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value),
                    );
                    supabaseResponse = NextResponse.next({
                        request: forwardedRequest(),
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options),
                    );
                },
            },
            cookieOptions: {
                name: "sb-auth-token",
            },
        },
    );

    // This refreshes the session even if the route is public
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    // Story 3.6.3 (#276): a suspended account is banned in Supabase Auth, so the Auth server refuses its
    // old access token with `user_banned`. Clear the session and say why on the sign-in page; do not
    // leave the person as a guest with a broken session.
    if (isAccountSuspendedError(userError)) {
        const response = request.nextUrl.pathname === ACCOUNT_SUSPENDED_PATH
            ? supabaseResponse
            : NextResponse.redirect(new URL(ACCOUNT_SUSPENDED_HREF, request.url));
        for (const { name } of request.cookies.getAll()) {
            if (isAuthCookieName(name)) response.cookies.set(name, "", { maxAge: 0, path: "/" });
        }
        return response;
    }

    // Story 3.6.10 (#719): after a one-time password the person must choose their own first. `getUser()` asks
    // the auth server, so `app_metadata` is fresh and a token issued before the flag changed does not matter.
    // Page navigations go to the password page, everything else that is not needed for it is refused.
    if (mustChangePassword(user)) {
        const decision = forcedPasswordDecision({
            method: request.method,
            pathname: request.nextUrl.pathname,
            search: request.nextUrl.search,
        });
        if (decision.kind !== "allow") {
            const response = decision.kind === "redirect"
                ? NextResponse.redirect(new URL(decision.href, request.url))
                : NextResponse.json({ error: "password_change_required" }, { status: 403 });
            // Keep session cookies that getUser() refreshed during this request.
            supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
            return response;
        }
    }

    // Only protected prefixes redirect a guest to login; unknown paths fall through to
    // app/not-found.tsx (see lib/supabase/routeAccess.ts).
    if (shouldRedirectToLogin(request.nextUrl.pathname, !!user)) {
        // #600: keep the page (path + query) in next= so the guest returns there after signing in.
        return NextResponse.redirect(new URL(loginRedirectHref(request.nextUrl.pathname, request.nextUrl.search), request.url));
    }

    return supabaseResponse;
}
