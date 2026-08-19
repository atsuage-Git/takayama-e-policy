import { PageItem } from '../types';
import { extractLeadingNumber } from './sorting';

/**
 * Creates high-fidelity vector editorial pages encoded as SVG Data URLs.
 * High DPI, crisp text and vector artwork, zero external dependencies.
 */
function createEditorialPageSvg(
  pageNumber: number,
  title: string,
  subtitle: string,
  category: string,
  palette: { bg: string; text: string; accent: string; subtext: string; cardBg: string },
  artType: 'cover' | 'gallery' | 'geometry' | 'editorial' | 'botanical' | 'typography' | 'comic' | 'epilogue'
): string {
  const w = 800;
  const h = 1130; // ~A4 / Japanese Tankobon aspect ratio

  let artSvg = '';

  if (artType === 'cover') {
    artSvg = `
      <g>
        <rect x="80" y="160" width="640" height="520" fill="${palette.cardBg}" rx="16" />
        <circle cx="400" cy="380" r="140" fill="${palette.accent}" opacity="0.15" />
        <circle cx="400" cy="380" r="100" fill="${palette.accent}" opacity="0.3" />
        <circle cx="400" cy="380" r="60" fill="${palette.accent}" />
        <path d="M 320 540 Q 400 480 480 540 T 640 540" fill="none" stroke="${palette.accent}" stroke-width="3" opacity="0.6"/>
        <text x="400" y="388" font-family="'Plus Jakarta Sans', -apple-system, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle" letter-spacing="4">VOL. 01</text>
        <text x="400" y="740" font-family="serif" font-size="44" font-weight="900" fill="${palette.text}" text-anchor="middle" letter-spacing="2">${title}</text>
        <text x="400" y="785" font-family="sans-serif" font-size="20" font-weight="500" fill="${palette.subtext}" text-anchor="middle" letter-spacing="6">${subtitle.toUpperCase()}</text>
        <line x1="320" y1="830" x2="480" y2="830" stroke="${palette.accent}" stroke-width="2" />
        <text x="400" y="980" font-family="sans-serif" font-size="14" fill="${palette.subtext}" text-anchor="middle" letter-spacing="4">DIGITAL FLIPBOOK EDITION</text>
      </g>
    `;
  } else if (artType === 'gallery') {
    artSvg = `
      <g>
        <rect x="80" y="160" width="300" height="380" fill="${palette.cardBg}" rx="8" />
        <rect x="420" y="160" width="300" height="380" fill="${palette.cardBg}" rx="8" />
        <rect x="80" y="580" width="640" height="320" fill="${palette.cardBg}" rx="8" />
        
        <!-- Graphic elements -->
        <circle cx="230" cy="350" r="80" fill="${palette.accent}" opacity="0.4" />
        <rect x="470" y="240" width="200" height="200" fill="${palette.accent}" opacity="0.25" rx="100" />
        <path d="M 120 780 L 280 660 L 420 750 L 600 640 L 680 720" fill="none" stroke="${palette.accent}" stroke-width="4" />
        
        <text x="100" y="510" font-family="sans-serif" font-size="16" font-weight="bold" fill="${palette.text}">FIG. 01</text>
        <text x="440" y="510" font-family="sans-serif" font-size="16" font-weight="bold" fill="${palette.text}">FIG. 02</text>
        <text x="100" y="870" font-family="sans-serif" font-size="16" font-weight="bold" fill="${palette.text}">HARMONIC COMPOSITION MATRIX</text>
      </g>
    `;
  } else if (artType === 'geometry') {
    artSvg = `
      <g>
        <rect x="80" y="180" width="640" height="480" fill="${palette.cardBg}" rx="12" />
        <g transform="translate(400, 420)">
          <polygon points="0,-160 138,-80 138,80 0,160 -138,80 -138,-80" fill="none" stroke="${palette.accent}" stroke-width="3" />
          <polygon points="0,-110 95,-55 95,55 0,110 -95,55 -95,-55" fill="${palette.accent}" opacity="0.15" />
          <circle cx="0" cy="0" r="60" fill="${palette.accent}" opacity="0.7" />
          <line x1="-160" y1="0" x2="160" y2="0" stroke="${palette.accent}" stroke-width="1.5" stroke-dasharray="6,6" />
          <line x1="0" y1="-180" x2="0" y2="180" stroke="${palette.accent}" stroke-width="1.5" stroke-dasharray="6,6" />
        </g>
        <text x="100" y="730" font-family="serif" font-size="28" font-weight="bold" fill="${palette.text}">幾何学と空間の調和</text>
        <text x="100" y="770" font-family="sans-serif" font-size="15" fill="${palette.subtext}" width="600">
          The mathematical beauty of symmetry, golden proportions, and spatial balance in digital layouts.
        </text>
        <text x="100" y="805" font-family="sans-serif" font-size="14" fill="${palette.subtext}">
          非同期処理により滑らかなページ遷移と快適な読書体験を実現します。
        </text>
      </g>
    `;
  } else if (artType === 'comic') {
    artSvg = `
      <g>
        <!-- Manga panel layout -->
        <rect x="80" y="160" width="640" height="300" fill="${palette.cardBg}" stroke="${palette.text}" stroke-width="3" rx="4" />
        <rect x="80" y="480" width="310" height="260" fill="${palette.cardBg}" stroke="${palette.text}" stroke-width="3" rx="4" />
        <rect x="410" y="480" width="310" height="260" fill="${palette.cardBg}" stroke="${palette.text}" stroke-width="3" rx="4" />
        <rect x="80" y="760" width="640" height="240" fill="${palette.cardBg}" stroke="${palette.text}" stroke-width="3" rx="4" />
        
        <!-- Speech bubbles -->
        <ellipse cx="520" cy="240" rx="90" ry="45" fill="#ffffff" stroke="${palette.text}" stroke-width="2" />
        <text x="520" y="246" font-family="sans-serif" font-size="16" font-weight="bold" fill="#111827" text-anchor="middle">「ページをめくる！」</text>
        
        <ellipse cx="230" cy="580" rx="90" ry="40" fill="#ffffff" stroke="${palette.text}" stroke-width="2" />
        <text x="230" y="586" font-family="sans-serif" font-size="14" font-weight="bold" fill="#111827" text-anchor="middle">スワイプで次へ ➔</text>
        
        <!-- Speed lines / Manga effect -->
        <line x1="100" y1="880" x2="300" y2="880" stroke="${palette.accent}" stroke-width="3" stroke-linecap="round" />
        <line x1="120" y1="910" x2="480" y2="910" stroke="${palette.accent}" stroke-width="4" stroke-linecap="round" />
        <text x="540" y="900" font-family="serif" font-size="36" font-weight="900" fill="${palette.accent}">ペラッ！</text>
      </g>
    `;
  } else {
    // Standard editorial layout
    artSvg = `
      <g>
        <rect x="80" y="160" width="640" height="400" fill="${palette.cardBg}" rx="12" />
        <path d="M 120 480 C 240 280, 480 500, 680 320" fill="none" stroke="${palette.accent}" stroke-width="6" stroke-linecap="round" />
        <circle cx="280" cy="340" r="30" fill="${palette.accent}" opacity="0.8" />
        <circle cx="540" cy="420" r="45" fill="${palette.accent}" opacity="0.4" />
        
        <text x="80" y="620" font-family="serif" font-size="32" font-weight="bold" fill="${palette.text}">${title}</text>
        <text x="80" y="660" font-family="sans-serif" font-size="18" font-weight="600" fill="${palette.accent}">${subtitle}</text>
        
        <rect x="80" y="690" width="640" height="1" fill="${palette.accent}" opacity="0.3" />
        
        <text x="80" y="740" font-family="sans-serif" font-size="15" fill="${palette.subtext}" line-height="1.6">
          電子書籍ビューアーは、直感的なタッチ操作とマウスドラッグに対応。
        </text>
        <text x="80" y="775" font-family="sans-serif" font-size="15" fill="${palette.subtext}">
          先頭の数字順に自動ソートされ、スムーズなアニメーションで表示されます。
        </text>
        <text x="80" y="810" font-family="sans-serif" font-size="15" fill="${palette.subtext}">
          PCのキーボード（左右矢印キー）や自動めくり機能でも快適に閲覧できます。
        </text>
        
        <!-- Decorative quote box -->
        <rect x="80" y="860" width="640" height="110" fill="${palette.cardBg}" rx="8" />
        <text x="110" y="910" font-family="serif" font-size="18" font-style="italic" fill="${palette.text}">
          “Design is not just what it looks like and feels like. Design is how it works.”
        </text>
        <text x="110" y="940" font-family="sans-serif" font-size="13" fill="${palette.accent}" font-weight="600">
          — Steve Jobs
        </text>
      </g>
    `;
  }

  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <!-- Paper Texture / Spine Gradient -->
    <linearGradient id="pageShading" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.06"/>
      <stop offset="3%" stop-color="#000000" stop-opacity="0.02"/>
      <stop offset="97%" stop-color="#000000" stop-opacity="0.02"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.08"/>
    </linearGradient>
  </defs>
  
  <!-- Background -->
  <rect width="${w}" height="${h}" fill="${palette.bg}"/>
  <rect width="${w}" height="${h}" fill="url(#pageShading)"/>
  
  <!-- Header Bar -->
  <g>
    <text x="80" y="100" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700" fill="${palette.accent}" letter-spacing="3">${category.toUpperCase()}</text>
    <text x="720" y="100" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="600" fill="${palette.subtext}" text-anchor="end">FLIPBOOK DEMO</text>
    <line x1="80" y1="118" x2="720" y2="118" stroke="${palette.subtext}" stroke-width="0.5" opacity="0.4" />
  </g>
  
  <!-- Main Content Art -->
  ${artSvg}
  
  <!-- Footer Page Number -->
  <g>
    <line x1="80" y1="1040" x2="720" y2="1040" stroke="${palette.subtext}" stroke-width="0.5" opacity="0.4" />
    <text x="400" y="1080" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="600" fill="${palette.subtext}" text-anchor="middle">- ${pageNumber} -</text>
  </g>
</svg>`;

  const base64Svg = btoa(
    encodeURIComponent(svgContent.trim()).replace(/%([0-9A-F]{2})/g, (_, p1) =>
      String.fromCharCode(parseInt(p1, 16))
    )
  );

  return `data:image/svg+xml;base64,${base64Svg}`;
}

export const SAMPLE_PAGES: PageItem[] = [
  {
    id: 'sample-1',
    name: '01_Cover_ArtBook.jpg',
    url: createEditorialPageSvg(
      1,
      'AURA & PERSPECTIVE',
      'Contemporary Design & Visual Journal',
      'Art Portfolio',
      { bg: '#F8FAFC', text: '#0F172A', accent: '#3B82F6', subtext: '#64748B', cardBg: '#EDF2F7' },
      'cover'
    ),
    extractedNumber: 1,
    loaded: true,
    sourceType: 'sample'
  },
  {
    id: 'sample-2',
    name: '02_Intro_Philosophy.jpg',
    url: createEditorialPageSvg(
      2,
      '造形と思考の軌跡',
      'Chapter 01 : Visual Harmony',
      'Introduction',
      { bg: '#FAF9F6', text: '#1C1917', accent: '#D97706', subtext: '#78716C', cardBg: '#F5F2EB' },
      'editorial'
    ),
    extractedNumber: 2,
    loaded: true,
    sourceType: 'sample'
  },
  {
    id: 'sample-3',
    name: '03_Gallery_Tokyo.jpg',
    url: createEditorialPageSvg(
      3,
      '都市と色彩の対話',
      'Chapter 02 : Urban Palette',
      'Visual Gallery',
      { bg: '#F9FAFB', text: '#111827', accent: '#8B5CF6', subtext: '#6B7280', cardBg: '#F3F4F6' },
      'gallery'
    ),
    extractedNumber: 3,
    loaded: true,
    sourceType: 'sample'
  },
  {
    id: 'sample-4',
    name: '04_Geometry_Space.jpg',
    url: createEditorialPageSvg(
      4,
      '空間幾何学の美学',
      'Chapter 03 : Geometric Order',
      'Architecture',
      { bg: '#F8FAFC', text: '#0F172A', accent: '#0EA5E9', subtext: '#64748B', cardBg: '#E2E8F0' },
      'geometry'
    ),
    extractedNumber: 4,
    loaded: true,
    sourceType: 'sample'
  },
  {
    id: 'sample-5',
    name: '05_Manga_Action.jpg',
    url: createEditorialPageSvg(
      5,
      '電子書籍の躍動感',
      'Chapter 04 : Comic & Manga Mode',
      'Manga Preview',
      { bg: '#FFFFFF', text: '#000000', accent: '#EF4444', subtext: '#4B5563', cardBg: '#F9FAFB' },
      'comic'
    ),
    extractedNumber: 5,
    loaded: true,
    sourceType: 'sample'
  },
  {
    id: 'sample-6',
    name: '06_Typography_Craft.jpg',
    url: createEditorialPageSvg(
      6,
      'タイポグラフィの探求',
      'Chapter 05 : Type & Structure',
      'Typography',
      { bg: '#FAF5FF', text: '#3B0764', accent: '#9333EA', subtext: '#7E22CE', cardBg: '#F3E8FF' },
      'editorial'
    ),
    extractedNumber: 6,
    loaded: true,
    sourceType: 'sample'
  },
  {
    id: 'sample-7',
    name: '07_Nature_Organic.jpg',
    url: createEditorialPageSvg(
      7,
      '有機的フォルムの記録',
      'Chapter 06 : Botanical Forms',
      'Nature Study',
      { bg: '#F0FDF4', text: '#14532D', accent: '#16A34A', subtext: '#15803D', cardBg: '#DCFCE7' },
      'gallery'
    ),
    extractedNumber: 7,
    loaded: true,
    sourceType: 'sample'
  },
  {
    id: 'sample-8',
    name: '08_Epilogue_Colophon.jpg',
    url: createEditorialPageSvg(
      8,
      'あとがき & 奥付',
      'Epilogue : Digital Reading Experience',
      'Colophon',
      { bg: '#FAFAF9', text: '#1C1917', accent: '#475569', subtext: '#78716C', cardBg: '#F5F5F4' },
      'cover'
    ),
    extractedNumber: 8,
    loaded: true,
    sourceType: 'sample'
  }
];

export function createPageItemFromFile(file: File, index: number): Promise<PageItem> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const extractedNumber = extractLeadingNumber(file.name, index);

    // Asynchronously probe dimensions
    const img = new Image();
    img.onload = () => {
      resolve({
        id: `uploaded-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        name: file.name,
        url,
        extractedNumber,
        width: img.naturalWidth,
        height: img.naturalHeight,
        loaded: true,
        sourceType: 'uploaded'
      });
    };
    img.onerror = () => {
      resolve({
        id: `uploaded-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        name: file.name,
        url,
        extractedNumber,
        loaded: false,
        error: true,
        sourceType: 'uploaded'
      });
    };
    img.src = url;
  });
}
