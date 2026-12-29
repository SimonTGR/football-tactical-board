import { PITCH_THEMES } from '../data/presets';
import type { PitchTheme, PitchView } from '../types';
import { getViewBox } from './geometry';

export async function exportBoardToPng(
  svgElement: SVGSVGElement,
  options: {
    title: string;
    subtitle: string;
    theme: PitchTheme;
    view: PitchView;
    scale?: number;
  }
): Promise<void> {
  const scale = options.scale ?? 2;
  const vb = getViewBox(options.view);
  const palette = PITCH_THEMES[options.theme];

  // Clone SVG and strip editor-only selection handles
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.querySelectorAll('[data-export-ignore="true"]').forEach((el) => el.remove());

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('viewBox', vb.str);
  clone.setAttribute('width', String(vb.width));
  clone.setAttribute('height', String(vb.height));

  // Embed inline font-family style so exported PNG matches screen typography
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    text {
      font-family: "Inter", "PingFang SC", "Microsoft YaHei UI", system-ui, -apple-system, sans-serif;
    }
  `;
  clone.insertBefore(styleEl, clone.firstChild);

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });

    const headerH = 72;
    const padX = 28;
    const padBottom = 28;
    const outW = (vb.width + padX * 2) * scale;
    const outH = (vb.height + headerH + padBottom) * scale;

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.scale(scale, scale);

    // Rich frame background matching chosen turf theme
    ctx.fillStyle = palette.exportBg;
    ctx.fillRect(0, 0, vb.width + padX * 2, vb.height + headerH + padBottom);

    // Title header bar
    const isLight = options.theme === 'whiteboard';
    ctx.fillStyle = isLight ? '#14532D' : '#F8FAFC';
    ctx.font = '700 24px "Inter", "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.title || '足球战术板', padX + 4, headerH / 2 - 4);

    if (options.subtitle) {
      ctx.fillStyle = isLight ? 'rgba(20, 83, 45, 0.72)' : 'rgba(226, 252, 239, 0.72)';
      ctx.font = '500 14px "Inter", "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(options.subtitle, vb.width + padX - 4, headerH / 2 - 4);
      ctx.textAlign = 'left';
    }

    // Draw SVG pitch into rounded frame
    ctx.save();
    const radius = 16;
    const rx = padX;
    const ry = headerH;
    const rw = vb.width;
    const rh = vb.height;
    ctx.beginPath();
    ctx.moveTo(rx + radius, ry);
    ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, radius);
    ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, radius);
    ctx.arcTo(rx, ry + rh, rx, ry, radius);
    ctx.arcTo(rx, ry, rx + rw, ry, radius);
    ctx.closePath();
    ctx.clip();

    ctx.drawImage(img, rx, ry, rw, rh);
    ctx.restore();

    // Subtle crisp frame outline
    ctx.strokeStyle = isLight ? 'rgba(20, 83, 45, 0.2)' : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, radius);
    ctx.stroke();

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    const safeTitle = (options.title || 'tactical-board').replace(/[\\/:*?"<>|]/g, '_');
    a.download = `${safeTitle}.png`;
    a.href = pngUrl;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}
