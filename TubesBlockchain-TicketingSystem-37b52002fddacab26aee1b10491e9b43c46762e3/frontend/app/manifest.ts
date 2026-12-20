import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TixChain - Blockchain Ticketing Platform',
    short_name: 'TixChain',
    description:
      'Secure blockchain-based event ticketing platform. Buy, sell, and manage event tickets with NFT technology.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#3D37F1',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
    categories: ['entertainment', 'lifestyle', 'productivity'],
    screenshots: [],
  };
}
