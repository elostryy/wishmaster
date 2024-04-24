import https from 'https';
import { PassThrough, Transform } from 'stream';

export const downloadImageAsBinaryStream = function (url: string): Transform {
  const imageStream = new PassThrough();

  https.get(url, (response) => {
    if (
      response.statusCode === undefined ||
      response.statusCode < 200 ||
      response.statusCode >= 300
    ) {
      throw new Error('Failed to load page, status code: ' + response.statusCode);
    }

    response.pipe(imageStream);
  });

  return imageStream;
};
