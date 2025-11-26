import { toPng } from 'html-to-image';

const downloadDataUrl = (dataUrl: string, filename: string) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportCardAsPng = async (element: HTMLElement, filename: string) => {
  if (!element) {
    throw new Error('无法找到要导出的卡片元素');
  }

  if ('fonts' in document) {
    await (document as Document & { fonts: FontFaceSet }).fonts.ready;
  }

  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#0f172a'
  });

  downloadDataUrl(dataUrl, filename);
};
