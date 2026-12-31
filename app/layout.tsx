import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

import { getSiteTitle } from "@/lib/env";
import { ACTIVE_STYLE, THEME_COLOR } from "@/lib/design/tokens";

export const metadata: Metadata = {
  title: getSiteTitle(),
  description: "A digital songbook for medicine music ceremonies.",
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icons/icon-180.png',
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'apple-mobile-web-app-title': 'Sacred Fire',
  },
};

import { createClient } from "@/lib/supabase/server";
import { type AuthUser, type UserRole } from "@/hooks/useAuth";
import { Suspense } from "react";
import Header from "@/components/common/Header";
import Sidebar from "@/components/common/Sidebar";
import MobileBottomNav from "@/components/common/MobileBottomNav";
import QueryProvider from "@/components/providers/QueryProvider";
import { SidebarProvider } from "@/context/SidebarContext";
import { UserPreferencesProvider } from "@/context/UserPreferencesContext";
import { LocaleProvider } from "@/context/LocaleContext";
import { OfflineModeProvider } from "@/context/OfflineModeContext";
import OfflineBanner from "@/components/offline/OfflineBanner";
import { getServerLocale } from "@/lib/i18n/server";
import { AudioProvider } from "@/components/song/AudioProvider";
import EnvironmentBanner from "@/components/common/EnvironmentBanner";
import AnalyticsScript from "@/components/common/AnalyticsScript";
import OfflineLibrarySync from "@/components/providers/OfflineLibrarySync";
import ServiceWorkerRegistrar from "@/components/providers/ServiceWorkerRegistrar";
import SidebarOverlay from "@/components/common/SidebarOverlay";
import GlobalSearchModal from "@/components/common/GlobalSearchModal";
import ThemedToaster from "@/components/providers/ThemedToaster";
import { SuggestionsSlot } from "@/components/search/SuggestionsSlot";
import { SongCountProvider } from "@/context/SongCountContext";
import { getPublicSongCount } from "@/lib/songs/serverQueries";
import { headers } from "next/headers";
import { RETURN_PATH_HEADER } from "@/lib/auth/guestGate";
import { isOfflineShell } from "@/lib/offline/shellPath";
import { readBuildId } from "@/lib/offline/buildId";
import { OfflineLibraryProvider } from "@/components/offline/OfflineLibraryProvider";

// Inline script to prevent flash of wrong theme on load.
// Reads the user's preference from localStorage and applies the dark class
// before the first paint, so there's no visible flash.
const themeScript = `
(function(){
  try {
    var p = JSON.parse(localStorage.getItem('sacred-fire-songs-preferences') || '{}');
    var t = p.theme || 'dark';
    var d = t === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : t === 'dark';
    if (d) document.documentElement.classList.add('dark');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', d ? '${THEME_COLOR.dark}' : '${THEME_COLOR.light}');
  } catch(e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode; }>) {
  const supabaseKey = (process.env.NODE_ENV === "development"
    ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV
    : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) || "";
  const envInjection = `window.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "${supabaseKey}";`;

  const locale = await getServerLocale();
  // The offline shell is stored once and shown to whoever uses the device (#361): never look at the session for it.
  const offlineShell = isOfflineShell((await headers()).get(RETURN_PATH_HEADER));
  const supabase = offlineShell ? null : await createClient();
  const [sessionUser, publicSongCount, buildId] = await Promise.all([
    supabase ? supabase.auth.getUser().then(({ data }) => data.user) : null,
    offlineShell ? null : getPublicSongCount(),
    readBuildId(),
  ]);

  let initialUser: AuthUser | null = null;
  if (supabase && sessionUser) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, full_name, avatar_url')
      .eq('id', sessionUser.id)
      .maybeSingle();

    initialUser = {
      id: sessionUser.id,
      email: sessionUser.email,
      role: (profile?.role || sessionUser.user_metadata?.role || 'member') as UserRole,
      full_name: profile?.full_name || sessionUser.user_metadata?.full_name || sessionUser.email?.split('@')[0],
      avatar_url: profile?.avatar_url || sessionUser.user_metadata?.avatar_url,
    };
  }

  // The shell reads the library on this device, in the browser only (#362).
  const DataProvider = offlineShell ? OfflineLibraryProvider : QueryProvider;

  return (
    <html lang={locale} data-style={ACTIVE_STYLE} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={THEME_COLOR.dark} />
        <script dangerouslySetInnerHTML={{ __html: envInjection }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Optional, cookieless analytics (#967): nothing unless configured, guests only. */}
        <AnalyticsScript signedIn={sessionUser !== null} />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
        suppressHydrationWarning
      >
        <ServiceWorkerRegistrar buildId={buildId} />
        <EnvironmentBanner />
        <LocaleProvider serverLocale={locale} followServer={!offlineShell}>
        <OfflineModeProvider shell={offlineShell}>
        <SongCountProvider count={publicSongCount}>
        <UserPreferencesProvider>
          <SidebarProvider>
            <DataProvider>
              {/* Inside QueryProvider: a take that is no longer playable leaves the cached lists (#849). */}
              <AudioProvider>
                {/* The shell only reads the saved library; normal pages keep it up to date (#360). */}
                {!offlineShell && <OfflineLibrarySync initialUser={initialUser} />}
                <div className="min-h-screen bg-bg text-fg font-sans selection:bg-accent-soft overflow-x-clip">
                  {/* Top navigation bar (full width, like Immich) */}
                  <Suspense>
                    <Header initialUser={initialUser} />
                  </Suspense>

                  {/* Grid: sidebar + main content */}
                  <div className="relative grid grid-cols-[0_1fr] lg:grid-cols-[16rem_1fr] lg:h-[calc(100dvh-var(--navbar-height))]">
                    <Sidebar />

                    {/* Mobile overlay when sidebar is open */}
                    <SidebarOverlay />

                    <main className="relative min-w-0 overflow-y-visible lg:overflow-y-auto lg:[overflow-anchor:none] pb-16 lg:pb-0 col-start-2">
                      <OfflineBanner />
                      <SuggestionsSlot />
                      {children}
                    </main>
                  </div>

                  {/* Global search modal (non-/songs pages) */}
                  <Suspense>
                    <GlobalSearchModal />
                  </Suspense>

                  {/* Mobile bottom navigation */}
                  <MobileBottomNav />
                </div>
              </AudioProvider>
            </DataProvider>
          </SidebarProvider>
          <ThemedToaster />
        </UserPreferencesProvider>
        </SongCountProvider>
        </OfflineModeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
