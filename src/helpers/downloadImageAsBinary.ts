import https from 'https';
import { PassThrough } from 'stream';
import { pipeline } from 'stream/promises';

// Явное указание, что функция возвращает Promise<Buffer>
export const downloadImageAsBinary = async function(url: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      if (res.statusCode === undefined ||res.statusCode < 200 || res.statusCode >= 300) {
        return reject(new Error('statusCode=' + res.statusCode));
      }

      const data: Buffer[] = [];
      const passThrough = new PassThrough();

      passThrough.on('data', (chunk) => data.push(chunk as Buffer));
      passThrough.on('end', () => {
        resolve(Buffer.concat(data));
        console.log('Picture converted to binary.');
      });

      pipeline(res, passThrough)
        .then(() => console.log('Pipeline succeeded'))
        .catch((error) => {
          console.error('Error during picture conversion process:', error);
          reject(new Error('Failed to download or convert the image'));
        });
    });

    req.on('error', (error) => {
      console.error('Request Error:', error);
      reject(error);
    });

    req.end();
  });
};
