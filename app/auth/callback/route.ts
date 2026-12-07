import { createClient } from '@/lib/supabase/server'
import { safeNextPath } from '@/lib/auth/safeNext';
import { authErrorPath, knownAuthCode } from '@/lib/auth/notice';
import { siteRedirect } from '@/lib/auth/siteRedirect';
import { emailSignInPath } from '@/lib/auth/registration';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    let errorCode: string | null = null
    // if "next" is in param, use it as the redirect URL
    const next = safeNextPath(searchParams.get('next'))

    if (code) {
        const supabase = await createClient()
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        // #845: a magic link is a sign-in too, so it passes the name check.
        if (!error) return siteRedirect(emailSignInPath(next))
        errorCode = knownAuthCode(error)
    } else {
        // The auth server refused the link and says why: only a code this app knows is passed on.
        errorCode = knownAuthCode({ code: searchParams.get('error_code') })
    }

    // return the user to an error page with instructions
    return siteRedirect(authErrorPath(errorCode))
}
