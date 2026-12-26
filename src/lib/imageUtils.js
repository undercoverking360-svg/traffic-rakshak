/**
 * Resizes and compresses a user-picked image into a lightweight ~6-12 KB
 * 192x192 JPEG Blob + dataUrl for efficient Supabase Storage & cloud sync.
 */
export function compressAvatarFile(file, size = 192, quality = 0.68) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Compression failed'));
              return;
            }
            resolve({
              blob,
              dataUrl,
              sizeKb: Number((blob.size / 1024).toFixed(1)),
            });
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export async function resizeAvatarFile(file, size = 192) {
  const { dataUrl } = await compressAvatarFile(file, size, 0.68);
  return dataUrl;
}
