
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUpload } from './components/ImageUpload';
import { GenerateButton } from './components/GenerateButton';
import { ResultPreview } from './components/ResultPreview';
import { HistoryPreview } from './components/HistoryPreview';
import { HomeButton } from './components/HomeButton';
import { fileToBase64 } from './utils/fileUtils';
import { resizeImage } from './utils/imageUtils';
import { generateTryOnImage } from './services/geminiService';
import { TrashIcon } from './components/icons/TrashIcon';

const HISTORY_KEY = 'virtual-try-on-history';
const MAX_HISTORY_ITEMS = 12;

interface HistoryItem {
    id: string;
    thumb: string;
    full: string;
}

const App: React.FC = () => {
    const [personFile, setPersonFile] = useState<File | null>(null);
    const [clothingFile, setClothingFile] = useState<File | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [resetKey, setResetKey] = useState(0);
    const resultRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem(HISTORY_KEY);
            if (storedHistory) {
                const parsedHistory: { id: string, thumb: string }[] = JSON.parse(storedHistory);
                // On load from storage, full-res image is not available, so we use thumb as a fallback.
                setHistory(parsedHistory.map(item => ({ ...item, full: item.thumb })));
            }
        } catch (e) {
            console.error("Failed to load history from localStorage", e);
        }
    }, []);

    useEffect(() => {
        if (isLoading) {
            resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [isLoading]);

    const handleReset = useCallback(() => {
        setPersonFile(null);
        setClothingFile(null);
        setGeneratedImage(null);
        setIsLoading(false);
        setError(null);
        setResetKey(prevKey => prevKey + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleGeneration = useCallback(async () => {
        if (!personFile || !clothingFile) {
            setError("Please upload both a person and a clothing item image.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const [personBase64, clothingBase64] = await Promise.all([
                fileToBase64(personFile),
                fileToBase64(clothingFile),
            ]);

            const newImageBase64 = await generateTryOnImage(
                personBase64,
                personFile.type,
                clothingBase64,
                clothingFile.type
            );

            if (newImageBase64) {
                const imageUrl = `data:image/png;base64,${newImageBase64}`;
                setGeneratedImage(imageUrl);
                
                const thumbnailUrl = await resizeImage(imageUrl, 256, 256);

                const newHistoryItem: HistoryItem = {
                    id: `${Date.now()}`,
                    full: imageUrl,
                    thumb: thumbnailUrl,
                };

                const newHistory = [newHistoryItem, ...history].slice(0, MAX_HISTORY_ITEMS);
                setHistory(newHistory);
                
                // Save only id and thumbnail to localStorage to avoid quota issues
                const historyToStore = newHistory.map(({ id, thumb }) => ({ id, thumb }));
                localStorage.setItem(HISTORY_KEY, JSON.stringify(historyToStore));

            } else {
                setError("The AI model did not return an image. Please try again.");
            }

        } catch (e: any) {
            console.error("Generation failed:", e);
             if (e.name === 'QuotaExceededError') {
                setError("Browser storage is full. The new image was generated but could not be saved to history. Please clear history to save new items.");
            } else {
                setError(e.message || "An unexpected error occurred during image generation.");
            }
        } finally {
            setIsLoading(false);
        }
    }, [personFile, clothingFile, history]);

    const handleSelectHistoryImage = (id: string) => {
        const selectedItem = history.find(item => item.id === id);
        if (selectedItem) {
            setGeneratedImage(selectedItem.full);
            resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };
    
    const clearHistory = useCallback(() => {
        setHistory([]);
        localStorage.removeItem(HISTORY_KEY);
        if (error && error.includes("storage is full")) {
            setError(null);
        }
    }, [error]);


    return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans text-slate-800">
            <HomeButton onClick={handleReset} />
            <main className="w-full max-w-5xl flex flex-col items-center gap-10 sm:gap-12">
                <Header />

                <div className="w-full flex flex-col md:flex-row gap-8 md:gap-12 justify-center items-start">
                    <ImageUpload
                        key={`person-${resetKey}`}
                        title="Upload Person"
                        onFileSelect={setPersonFile}
                    />
                    <ImageUpload
                        key={`clothing-${resetKey}`}
                        title="Upload Clothing"
                        onFileSelect={setClothingFile}
                    />
                </div>

                <div className="my-2">
                    <GenerateButton
                        onClick={handleGeneration}
                        isLoading={isLoading}
                        isDisabled={!personFile || !clothingFile}
                    />
                </div>

                {error && (
                    <div className="w-full max-w-2xl bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-2xl text-center shadow-md" role="alert">
                        <p className="font-medium">Oops! Something went wrong.</p>
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {(generatedImage || isLoading) && (
                    <ResultPreview
                        ref={resultRef}
                        generatedImage={generatedImage}
                        isLoading={isLoading}
                    />
                )}
                
                {history.length > 0 && !isLoading && (
                    <section className="w-full flex flex-col items-center gap-6 mt-8">
                        <div className="flex items-center justify-between w-full max-w-5xl px-2">
                            <h2 className="text-2xl font-bold text-slate-700">History</h2>
                            <button
                                onClick={clearHistory}
                                className="flex items-center px-3 py-1.5 text-sm font-semibold rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-red-200 bg-slate-100 text-slate-500 shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] hover:text-red-500"
                                aria-label="Clear history"
                            >
                                <TrashIcon className="w-4 h-4 mr-2" />
                                Clear
                            </button>
                        </div>
                        <HistoryPreview history={history} onSelectImage={handleSelectHistoryImage} />
                    </section>
                )}
            </main>
            <footer className="text-center py-8 mt-8 text-slate-400 text-sm">
                <p>Powered by Gemini. Built for modern browsers.</p>
            </footer>
        </div>
    );
};

export default App;
