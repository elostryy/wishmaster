import https from 'https';

export const downloadImageAsBinary = function(url: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode === undefined || response.statusCode < 200 || response.statusCode >= 300) {
        return reject(new Error('Failed to load page, status code: ' + response.statusCode));
      }

      const chunks: Buffer[] = [];
      response.on('data', (chunk) => {
        chunks.push(chunk);
      });

      response.on('end', () => {
        try {
          const buffer = Buffer.concat(chunks);
          console.log('Picture converted to binary.');
          resolve(buffer);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', (err) => {
      console.error('Error during picture download process:', err);
      reject(new Error('Failed to download or convert the image'));
    });
  });
};

