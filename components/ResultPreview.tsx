
import React from 'react';
import { ImageIcon } from './icons/ImageIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface ResultPreviewProps {
    generatedImage: string | null;
    isLoading: boolean;
}

const loadingMessages = [
    "Warming up the AI stylist...",
    "Mixing pixels and fashion...",
    "Tailoring the virtual outfit...",
    "Almost ready for the runway...",
    "Finalizing your new look..."
];

export const ResultPreview = React.forwardRef<HTMLDivElement, ResultPreviewProps>(({ generatedImage, isLoading }, ref) => {
    const [currentMessage, setCurrentMessage] = React.useState(loadingMessages[0]);

    React.useEffect(() => {
        if (isLoading) {
            const interval = setInterval(() => {
                setCurrentMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 2500);
            return () => clearInterval(interval);
        }
    }, [isLoading]);

    const handleDownload = () => {
        if (!generatedImage) return;
        const link = document.createElement('a');
        link.href = generatedImage;
        link.download = 'virtual-try-on.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    return (
        <div ref={ref} className="w-full max-w-2xl flex flex-col items-center scroll-mt-8">
             <h2 className="text-2xl font-bold text-slate-700 mb-4">Your Virtual Try-On</h2>
            <div className="relative w-full aspect-square bg-slate-100 rounded-3xl p-2 shadow-[inset_8px_8px_16px_#d1d9e6,inset_-8px_-8px_16px_#ffffff]">
                <div className="w-full h-full bg-slate-200 rounded-2xl flex items-center justify-center">
                    {isLoading && (
                         <div className="flex flex-col items-center justify-center text-center p-4">
                             <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-sky-500 mb-4"></div>
                             <p className="text-slate-600 font-semibold transition-opacity duration-500">{currentMessage}</p>
                         </div>
                    )}
                    {!isLoading && generatedImage && (
                        <img src={generatedImage} alt="Generated try-on" className="w-full h-full object-contain rounded-2xl" />
                    )}
                     {!isLoading && !generatedImage && (
                        <div className="flex flex-col items-center justify-center text-center p-4">
                            <ImageIcon className="w-20 h-20 text-slate-400 mb-4" />
                            <p className="text-slate-500">The generated image will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
            {!isLoading && generatedImage && (
                <div className="mt-6">
                    <button
                        onClick={handleDownload}
                        className="flex items-center justify-center px-6 py-3 text-lg font-bold rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-sky-200 bg-slate-100 text-slate-700 shadow-[-8px_-8px_16px_#ffffff,8px_8px_16px_#d1d9e6] hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff]"
                        aria-label="Download generated image"
                    >
                        <DownloadIcon className="w-6 h-6 mr-3" />
                        Download
                    </button>
                </div>
            )}
        </div>
    );
});

ResultPreview.displayName = 'ResultPreview';
