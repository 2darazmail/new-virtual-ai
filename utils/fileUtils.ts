
export const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // The Gemini API requires just the base64 string, not the data URL prefix.
      const base64String = result.split(',')[1];
      if (base64String) {
          resolve(base64String);
      } else {
          reject(new Error("Failed to convert file to base64 string."));
      }
    };
    reader.onerror = (error) => reject(error);
  });
