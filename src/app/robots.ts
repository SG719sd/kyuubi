import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/prezzi', '/supporto', '/privacy-policy', '/termini-servizio'],
        disallow: ['/dashboard/', '/auth/', '/reset-password'],
      },
    ],
    sitemap: 'https://kyuubi.eazyhubs.com/sitemap.xml',
  };
}
