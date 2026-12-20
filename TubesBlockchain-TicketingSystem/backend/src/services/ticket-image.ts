/**
 * Generate simple SVG ticket images for NFT metadata
 */

export interface TicketImageData {
  eventName: string;
  tierName: string;
  seat?: string;
  tokenId: number;
}

export function generateTicketSVG(data: TicketImageData): string {
  const { eventName, tierName, seat, tokenId } = data;

  // Simple gradient ticket design
  const svg = `
<svg width="600" height="300" xmlns="http://www.w3.org/2000/svg">
  <!-- Background gradient -->
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6366f1;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
    </linearGradient>
  </defs>

  <!-- Card background -->
  <rect width="600" height="300" fill="url(#grad1)" rx="15"/>

  <!-- Top decorative line -->
  <line x1="0" y1="60" x2="600" y2="60" stroke="white" stroke-width="2" opacity="0.3"/>

  <!-- Event Name -->
  <text x="30" y="40" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="white">
    ${escapeXml(truncate(eventName, 35))}
  </text>

  <!-- Tier Name -->
  <text x="30" y="100" font-family="Arial, sans-serif" font-size="20" fill="white" opacity="0.9">
    Tier: ${escapeXml(tierName)}
  </text>

  <!-- Seat (if available) -->
  ${seat ? `
    <text x="30" y="140" font-family="Arial, sans-serif" font-size="32" font-weight="bold" fill="white">
      Seat: ${escapeXml(seat)}
    </text>
  ` : ''}

  <!-- Token ID (bottom right) -->
  <text x="550" y="280" font-family="monospace" font-size="14" fill="white" opacity="0.6" text-anchor="end">
    #${tokenId}
  </text>

  <!-- NFT Badge -->
  <circle cx="550" cy="50" r="35" fill="white" opacity="0.2"/>
  <text x="550" y="58" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="white" text-anchor="middle">
    NFT
  </text>
</svg>
  `.trim();

  return svg;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
}

export async function generateTicketImageBuffer(data: TicketImageData): Promise<Buffer> {
  const svg = generateTicketSVG(data);
  return Buffer.from(svg, 'utf-8');
}
