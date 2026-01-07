
import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';

interface GenerateButtonProps {
    onClick: () => void;
    isLoading: boolean;
    isDisabled: boolean;
}

export const GenerateButton: React.FC<GenerateButtonProps> = ({ onClick, isLoading, isDisabled }) => {
    const buttonBaseClasses = "relative flex items-center justify-center text-lg font-bold rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-sky-200";
    const neumorphismClasses = "bg-slate-100 shadow-[-8px_-8px_16px_#ffffff,8px_8px_16px_#d1d9e6] hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff]";
    const disabledClasses = "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-[inset_4px_4px_8px_#d1d9e6,inset_-4px_-4px_8px_#ffffff]";
    const sizeClasses = "w-64 h-20";

    return (
        <button
            onClick={onClick}
            disabled={isDisabled || isLoading}
            className={`${buttonBaseClasses} ${neumorphismClasses} ${disabledClasses} ${sizeClasses}`}
        >
            {isLoading ? (
                <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-sky-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-sky-600">Generating...</span>
                </div>
            ) : (
                <>
                    <SparklesIcon className="w-7 h-7 mr-3 text-sky-500" />
                    <span className="text-slate-700">Generate</span>
                </>
            )}
        </button>
    );
};
