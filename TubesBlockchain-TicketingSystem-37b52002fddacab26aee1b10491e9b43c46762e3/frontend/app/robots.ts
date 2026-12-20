import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/events',
          '/events/*',
        ],
        disallow: [
          '/api/*',
          '/organizer/*',
          '/venue/*',
          '/profile/*',
          '/tickets/*',
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: [
          '/',
          '/events',
          '/events/*',
        ],
        disallow: [
          '/api/*',
          '/organizer/*',
          '/venue/*',
          '/profile/*',
          '/tickets/*',
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
        ],
        crawlDelay: 2,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
