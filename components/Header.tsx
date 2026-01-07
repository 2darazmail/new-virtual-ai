
import React from 'react';
import { ShirtIcon } from './icons/ShirtIcon';

export const Header: React.FC = () => {
    return (
        <header className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-center text-center p-6 rounded-3xl bg-slate-100 shadow-[-10px_-10px_20px_#ffffff,10px_10px_20px_#d1d9e6]">
            <ShirtIcon className="w-12 h-12 text-sky-500 mb-4 sm:mb-0 sm:mr-6" />
            <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 tracking-tight">AI Virtual Try-On</h1>
                <p className="text-slate-500 mt-1 text-sm sm:text-base">See your new look before you buy.</p>
            </div>
        </header>
    );
};
