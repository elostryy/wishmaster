import axios from 'axios';

export const downloadImageAsBinary = async function(url: string): Promise<string> {
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'arraybuffer'
    });
  
    const imageBuffer = Buffer.from(response.data, 'binary');
  
    console.log('Picture converted to bimary.');

    return imageBuffer.toString('base64');
  } catch (error) {
    console.error('Error during picture convertation process:', error);

    throw new Error('Failed to download or convert the image');
  }
};