import localFont from 'next/font/local';

export const playfair = localFont({
  src: [
    {
      path: '../fonts/playfair-latin-400_800.woff2',
      weight: '400 800',
      style: 'normal',
    },
  ],
  variable: '--font-heading',
  display: 'swap',
});

export const tajawalArabic = localFont({
  src: [
    { path: '../fonts/tajawal-arabic-300.woff2', weight: '300', style: 'normal' },
    { path: '../fonts/tajawal-arabic-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/tajawal-arabic-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/tajawal-arabic-700.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/tajawal-arabic-800.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-body-ar',
  display: 'swap',
});

export const tajawalLatin = localFont({
  src: [
    { path: '../fonts/tajawal-latin-300.woff2', weight: '300', style: 'normal' },
    { path: '../fonts/tajawal-latin-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/tajawal-latin-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/tajawal-latin-700.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/tajawal-latin-800.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-body-en',
  display: 'swap',
});

export const jetbrainsMono = localFont({
  src: [
    {
      path: '../fonts/jetbrains-mono-latin-400_600.woff2',
      weight: '400 600',
      style: 'normal',
    },
  ],
  variable: '--font-mono-code',
  display: 'swap',
});
