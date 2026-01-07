
import React from 'react';

interface HistoryItem {
    id: string;
    thumb: string;
    full: string;
}

interface HistoryPreviewProps {
    history: HistoryItem[];
    onSelectImage: (id: string) => void;
}

export const HistoryPreview: React.FC<HistoryPreviewProps> = ({ history, onSelectImage }) => {
    return (
        <div className="flex gap-4 overflow-x-auto p-4 bg-slate-100 rounded-3xl shadow-[inset_8px_8px_16px_#d1d9e6,inset_-8px_-8px_16px_#ffffff] min-h-[8rem]">
            {history.map((item, index) => (
                <div 
                    key={item.id} 
                    className="flex-shrink-0 w-28 h-28 rounded-2xl cursor-pointer p-1 bg-slate-100 shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:scale-105 transition-transform duration-300 active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
                    onClick={() => onSelectImage(item.id)}
                    role="button"
                    aria-label={`View generated image ${index + 1}`}
                >
                    <img
                        src={item.thumb}
                        alt={`Generated image thumbnail ${index + 1}`}
                        className="w-full h-full object-cover rounded-xl"
                        loading="lazy"
                    />
                </div>
            ))}
        </div>
    );
};
