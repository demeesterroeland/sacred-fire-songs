import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest } from "next/server";
import { safeNextPath } from "@/lib/auth/safeNext";
import { authErrorPath, knownAuthCode, INVITE_FLOW, SIGNUP_FLOW } from "@/lib/auth/notice";
import { defaultNextForOtpType } from "@/lib/auth/confirmNext";
import { configuredOrigin, siteRedirect } from "@/lib/auth/siteRedirect";
import { afterRegistrationPath, emailSignInPath, finishRegistrationHref } from "@/lib/auth/registration";

/** The link kinds the app sends. Only these are printed in a log; any other value is shown as `unknown`. */
const LOGGABLE_TYPES = ['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email'] as const;
const loggableType = (type: string | null) => (type === null ? 'none' : (LOGGABLE_TYPES as readonly string[]).includes(type) ? type : 'unknown');

// #715: without this Next.js answers HEAD by running GET, so a request that only asks for the headers (mail
// scanner, link preview) would use up the one-time token of an invitation link.
export function HEAD() {
    return new Response(null, { status: 200 });
}

export async function GET(request: NextRequest) {
    const { searchParams, origin, pathname } = new URL(request.url);

    // Never log the URL: it carries a working `token_hash` or `code`, which would stay in the log if verification is
    // refused without using it (a rate limit, for example). Path and a known `type` are enough to debug.
    console.debug(`[Auth Confirm] Request received: ${pathname} type=${loggableType(searchParams.get("type"))}`);

    const token_hash = searchParams.get("token_hash") || searchParams.get("token");
    const type = searchParams.get("type") as EmailOtpType | null;
    const code = searchParams.get("code");
    let next = searchParams.get("next");

    if (!next) {
        next = defaultNextForOtpType(type);
    }

    const supabase = await createClient();

    // `next` is untrusted: only same-site paths survive (absolute same-origin URLs are reduced to their path).
    const targetPath = () => {
        let target = next!;
        if (/^https?:\/\//i.test(target)) {
            try {
                const abs = new URL(target);
                if (abs.origin !== origin && abs.origin !== configuredOrigin(process.env.SITE_URL)) return "/";
                target = abs.pathname + abs.search + abs.hash;
            } catch {
                return "/";
            }
        }
        // Ensure 'next' starts with /
        return safeNextPath(target.startsWith("/") ? target : `/${target}`);
    };

    // #845: a new member is asked for a name first, whatever page the link says to return to. Links that only
    // sign in pass the name check; a password reset, an invitation and an e-mail change go where they always did.
    const successPath = () => {
        if (type === "signup") return finishRegistrationHref(targetPath());
        if (type === "recovery" || type === "invite" || type === "email_change") return targetPath();
        return emailSignInPath(targetPath());
    };

    // A sign-up link that cannot sign this browser in (opened elsewhere, or twice) leads to sign-in and keeps the
    // return page. An invitation link that expired gets its own wording (Story 3.6.9, #714).
    const failure = (reason: string | null) =>
        siteRedirect(
            type === "signup"
                ? authErrorPath(reason, SIGNUP_FLOW, afterRegistrationPath(targetPath()))
                : authErrorPath(reason, type === "invite" ? INVITE_FLOW : null),
        );

    // 1. Handle PKCE Code Exchange (Standard Next.js Flow)
    if (code) {
        console.debug(`[Auth Confirm] Exchanging code for session...`);
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
            return siteRedirect(successPath());
        }
        console.error(`[Auth Confirm] Code exchange error: ${error.message}`);
        return failure(knownAuthCode(error));
    }

    // 2. Handle OTP/Token Hash Verification
    if (token_hash && type) {
        console.debug(`[Auth Confirm] Verifying OTP... type=${loggableType(type)}`);
        const { error } = await supabase.auth.verifyOtp({
            type,
            token_hash,
        });

        if (!error) {
            return siteRedirect(successPath());
        }
        console.error(`[Auth Confirm] OTP verification error: ${error.message}`);
        return failure(knownAuthCode(error));
    }

    // 3. The auth server refused the link and says why in `error_code`: only a code this app knows is passed on.
    if (searchParams.has("error_code") || searchParams.has("error")) {
        const reason = knownAuthCode({ code: searchParams.get("error_code") });
        console.error(`[Auth Confirm] Link refused by the auth server: ${reason ?? "unknown reason"}`);
        return failure(reason);
    }

    // 4. Fallback: No valid params found
    const availableParams = Array.from(searchParams.keys()).join(", ");
    console.error(`[Auth Confirm] Missing params. Available: ${availableParams}`);

    return siteRedirect(authErrorPath("missing_params"));
}
