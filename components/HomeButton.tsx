import React from 'react';
import { HomeIcon } from './icons/HomeIcon';

interface HomeButtonProps {
    onClick: () => void;
}

export const HomeButton: React.FC<HomeButtonProps> = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            className="absolute top-6 right-6 sm:top-8 sm:right-8 bg-slate-100 text-slate-600 p-3 rounded-full shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:text-sky-500 hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] transition-all duration-300 z-50"
            aria-label="Reset session and go home"
        >
            <HomeIcon className="w-7 h-7" />
        </button>
    );
};
