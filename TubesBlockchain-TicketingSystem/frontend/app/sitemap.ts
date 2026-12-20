import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // Static routes
  const routes = [
    '',
    '/events',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // In production, fetch actual events from API
  // For now, using mock event IDs
  const eventIds = [1, 2, 3, 4, 5, 6];
  const eventRoutes = eventIds.map((id) => ({
    url: `${baseUrl}/events/${id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // Private routes (lower priority, still indexed for logged-in users)
  const privateRoutes = [
    '/profile',
    '/profile/edit',
    '/tickets',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  return [...routes, ...eventRoutes, ...privateRoutes];
}
