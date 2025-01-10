import Sharp from 'sharp';

export const resizeImage = function(width: number, height: number, img: Buffer): Promise<Buffer> {
  const resizedImageToBuffer = Sharp(img)
    .resize(width, height)
    .jpeg({ quality: 80 })
    .toBuffer();

  return resizedImageToBuffer;
};
