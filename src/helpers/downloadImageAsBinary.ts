export const downloadImageAsBinary = async function(url: string): Promise<Buffer> {
  try {
    const response = await fetch(url);

    const buffer = await response.arrayBuffer();
  
    const imageBuffer = Buffer.from(buffer);
  
    console.log('Picture converted to bimary.');

    return imageBuffer;
  } catch (error) {
    console.error('Error during picture convertation process:', error);

    throw new Error('Failed to download or convert the image');
  }
};