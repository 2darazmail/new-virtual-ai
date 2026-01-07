
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateTryOnImage = async (
    personImageBase64: string,
    personMimeType: string,
    clothingImageBase64: string,
    clothingMimeType: string
): Promise<string | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: personImageBase64,
                            mimeType: personMimeType,
                        },
                    },
                    {
                        inlineData: {
                            data: clothingImageBase64,
                            mimeType: clothingMimeType,
                        },
                    },
                    {
                        text: 'Analyze the first image (a person) and the second image (a clothing item). Your task is to generate a photorealistic image where the clothing item is placed on the person. CRITICAL: You must preserve the person\'s original facial features, expression, and identity without any alteration. Only the clothing and the corresponding body regions should be modified. The person\'s original pose and the background must also be maintained.',
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        // The model can return multiple parts (text and image). We need to find the image part.
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }

        return null;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate image with AI. Please check the console for details.");
    }
};