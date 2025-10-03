import { GoogleGenAI, Modality } from "@google/genai";
import { GeneratedImage, ImagePart, TextPart } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
const model = 'gemini-2.5-flash-image-preview';

const generateSingleImage = async (parts: (ImagePart | TextPart)[], label: string): Promise<GeneratedImage> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: parts },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        // Find the image part in the response
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return {
                    url: `data:${mimeType};base64,${base64ImageBytes}`,
                    label: label
                };
            }
        }
        throw new Error(`API did not return an image for: ${label}`);
    } catch (error) {
        console.error(`Error generating image for "${label}":`, error);
        throw new Error(`Failed to generate image for "${label}"`);
    }
};


export const generateECommerceImages = async (
  productImageBase64: string,
  modelImageBase64: string
): Promise<GeneratedImage[]> => {
  const productImagePart: ImagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: productImageBase64,
    },
  };

  const modelImagePart: ImagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: modelImageBase64,
    },
  };
  
  const modelPromptBase = "Combine these two images. A model is holding the product with both hands in front of her chest, facing the viewer. The final image should be clean and professional, suitable for e-commerce. Do not add any text or descriptions. The product's features must be preserved.";
  
  const modelPrompt1x1: TextPart = { text: `${modelPromptBase} The aspect ratio should be 1:1.` };
  const modelPrompt2x3: TextPart = { text: `${modelPromptBase} The aspect ratio should be 2:3.` };
  const whiteBgPrompt: TextPart = { text: "Extract the product from this image and place it on a clean, pure white background. The image should be a professional product shot for e-commerce. Do not add any text or descriptions. The product's features must be preserved." };
  
  const promise1 = generateSingleImage(
      [productImagePart, modelImagePart, modelPrompt1x1],
      '模特主图 (1:1)'
  );

  const promise2 = generateSingleImage(
      [productImagePart, modelImagePart, modelPrompt2x3],
      '模特主图 (2:3)'
  );

  const promise3 = generateSingleImage(
      [productImagePart, whiteBgPrompt],
      '白底产品图'
  );

  return Promise.all([promise1, promise2, promise3]);
};
