export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const POST_IMAGE_FALLBACK = '/images/post-fallback.webp';

/** 지연 로드 이미지는 CSS가 도착한 뒤에야 요청되어 느린 망에서 첫 화면의 사진이 늦게 뜹니다. 첫 화면에 보이는 앞쪽 4장만 바로 받습니다. */
export const EAGER_THUMBNAIL_COUNT = 4;

export type ImageMime =
  'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp' | 'image/heic';

export const SUPPORTED_MIMES = new Set<ImageMime>([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/heic',
]);

export function detectMimeType(buffer: ArrayBuffer): ImageMime | null {
  const bytes = new Uint8Array(buffer);

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'image/png';
  }
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return 'image/gif';
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  // HEIC/HEIF: ftyp box
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return 'image/heic';
  }
  return null;
}

export async function convertHeicToJpeg(file: File): Promise<File> {
  const heic2any = (await import('heic2any')).default;
  const blobOrBlobs = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.9,
  });
  const blob = Array.isArray(blobOrBlobs) ? blobOrBlobs[0]! : blobOrBlobs;
  return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
    type: 'image/jpeg',
  });
}
