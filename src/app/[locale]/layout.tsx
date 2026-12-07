import type { Metadata, ResolvingMetadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { Playfair_Display, Tajawal } from 'next/font/google';
import '../globals.css';

const playfair = Playfair_Display({
  variable: '--font-heading',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const tajawal = Tajawal({
  variable: '--font-body',
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '700', '800'],
  display: 'swap',
});

const title = 'Anas Helles | Software Engineer';
const description = 'Anas Helles is a software engineer focused on full-stack development and cybersecurity.';

const metadataBase = new URL('https://portfolio-anas1012.vercel.app');

// The root image conventions supply the file paths, dimensions and cache keys.
// Their URLs are resolved before this locale layout supplies the public origin.
function publicImage(image: string | { url: string }) {
  const descriptor = typeof image === 'string' ? { url: image } : image;
  const { pathname, search } = new URL(descriptor.url, metadataBase);
  return { ...descriptor, url: new URL(pathname + search, metadataBase) };
}

export async function generateMetadata(
  _props: LocaleLayoutProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const inherited = await parent;
  return {
    metadataBase,
    title,
    description,
    openGraph: {
      type: 'website', title, description,
      images: inherited.openGraph?.images?.map(publicImage),
    },
    twitter: {
      card: 'summary_large_image', title, description,
      images: inherited.twitter?.images?.map(publicImage),
    },
  };
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${playfair.variable} ${tajawal.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('theme');
                if (theme === 'light') {
                  document.documentElement.classList.remove('dark');
                } else {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        className="min-h-full bg-background text-foreground transition-colors duration-500"
        style={{ fontFamily: 'var(--font-body), sans-serif' }}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
