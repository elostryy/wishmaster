import sharp from 'sharp';
import { PassThrough, Readable, Transform } from 'stream';

export const resizeImageStream = function (
  width: number,
  height: number,
  imgSteam: Readable
): Transform {
  const passThrough = new PassThrough();
  const resizeImagePipeline = sharp().resize(width, height).jpeg({ quality: 80 });

  return imgSteam.pipe(resizeImagePipeline).pipe(passThrough);
};
