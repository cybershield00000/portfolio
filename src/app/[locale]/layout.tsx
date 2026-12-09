import type { Metadata, ResolvingMetadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { jetbrainsMono, playfair, tajawalArabic, tajawalLatin } from '../fonts';
import '../globals.css';

const title = 'Anas Helles | Software Engineer';
const description =
  'Anas Helles is a software engineer focused on full-stack development and cybersecurity.';
const metadataBase = new URL('https://portfolio-anas1012.vercel.app');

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
    alternates: {
      canonical: './',
    },
    openGraph: {
      type: 'website',
      title,
      description,
      images: inherited.openGraph?.images?.map(publicImage),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: inherited.twitter?.images?.map(publicImage),
    },
  };
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Anas Helles',
  jobTitle: 'Software Engineer',
  url: 'https://portfolio-anas1012.vercel.app',
  email: 'mailto:cybershield00000@gmail.com',
  sameAs: [
    'https://github.com/cybershield00000',
    'https://instagram.com/anas.div',
    'https://t.me/Anas_div',
  ],
};

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const [messages, navT] = await Promise.all([
    getMessages(),
    getTranslations({ locale, namespace: 'nav' }),
  ]);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${playfair.variable} ${tajawalArabic.variable} ${tajawalLatin.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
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
        className="min-h-full bg-background text-foreground transition-colors duration-300"
        style={{ fontFamily: 'var(--font-body-ar), var(--font-body-en), sans-serif' }}
      >
        <a href="#main-content" className="skip-link">
          {navT('skipToContent')}
        </a>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      </body>
    </html>
  );
}
