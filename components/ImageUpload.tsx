import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { TrashIcon } from './icons/TrashIcon';
import { CameraIcon } from './icons/CameraIcon';

interface ImageUploadProps {
    title: string;
    onFileSelect: (file: File | null) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ title, onFileSelect }) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (isCameraOpen && stream && videoRef.current) {
            videoRef.current.srcObject = stream;
        }

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [isCameraOpen, stream]);

    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            onFileSelect(file);
        }
    }, [onFileSelect]);
    
    const handleRemoveImage = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        onFileSelect(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }, [onFileSelect, previewUrl]);

    const handleClickUpload = () => {
        fileInputRef.current?.click();
    };

    const handleOpenCamera = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setError(null);
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
                setStream(mediaStream);
                setIsCameraOpen(true);
            } catch (err) {
                console.error("Error accessing camera: ", err);
                setError("Could not access camera. Please check permissions.");
            }
        } else {
            setError("Camera access is not supported by your browser.");
        }
    };

    const handleCloseCamera = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setIsCameraOpen(false);
        setStream(null);
    };

    const handleTakePhoto = (e: React.MouseEvent) => {
        e.stopPropagation();
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            const context = canvas.getContext('2d');
            if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                
                const dataUrl = canvas.toDataURL('image/png');
                setPreviewUrl(dataUrl);

                canvas.toBlob(blob => {
                    if (blob) {
                        const file = new File([blob], 'camera-photo.png', { type: 'image/png' });
                        onFileSelect(file);
                    }
                }, 'image/png');
            }
        }
        handleCloseCamera();
    };

    return (
        <div className="flex flex-col items-center w-full">
            <h2 className="text-xl font-semibold text-slate-600 mb-4">{title}</h2>
            <div 
                className="relative w-full aspect-square max-w-sm bg-slate-100 rounded-3xl group transition-all duration-300 shadow-[inset_8px_8px_16px_#d1d9e6,inset_-8px_-8px_16px_#ffffff] p-2"
            >
                <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    aria-hidden="true"
                />
                <canvas ref={canvasRef} className="hidden" aria-hidden="true"></canvas>

                {previewUrl ? (
                    <>
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded-2xl" />
                         <button 
                            onClick={handleRemoveImage}
                            className="absolute top-4 right-4 bg-slate-100/70 backdrop-blur-sm text-red-500 p-2 rounded-full shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] transition-all duration-300"
                            aria-label="Remove image"
                        >
                            <TrashIcon className="w-6 h-6" />
                        </button>
                    </>
                ) : isCameraOpen ? (
                     <div className="w-full h-full flex flex-col items-center justify-center relative bg-black rounded-2xl">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain rounded-2xl"></video>
                        <div className="absolute bottom-4 flex gap-4">
                            <button 
                                onClick={handleTakePhoto} 
                                className="flex items-center justify-center px-5 py-2.5 font-semibold rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-sky-200 bg-slate-100 text-slate-700 shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
                                aria-label="Take photo"
                            >
                                Take Photo
                            </button>
                            <button 
                                onClick={handleCloseCamera}
                                className="flex items-center justify-center px-5 py-2.5 font-semibold rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-gray-200 bg-slate-100 text-slate-500 shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff]"
                                aria-label="Cancel camera"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center w-full h-full border-2 border-dashed border-slate-300 rounded-2xl group-hover:border-sky-400 transition-colors p-4">
                        <div onClick={handleClickUpload} className="flex flex-col items-center justify-center cursor-pointer flex-grow transition-transform duration-300 group-hover:scale-105 w-full">
                            <UploadIcon className="w-16 h-16 text-slate-400 group-hover:text-sky-500 transition-colors" />
                            <p className="mt-4 text-slate-500">Click to upload</p>
                        </div>
                        <p className="my-2 text-slate-400 text-sm font-medium">OR</p>
                        <button
                            onClick={handleOpenCamera}
                            className="flex items-center justify-center px-4 py-2 text-md font-semibold rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-sky-200 bg-slate-100 text-slate-700 shadow-[-5px_-5px_10px_#ffffff,5px_5px_10px_#d1d9e6] hover:shadow-[-2px_-2px_5px_#ffffff,2px_2px_5px_#d1d9e6] active:shadow-[inset_2px_2px_4px_#d1d9e6,inset_-2px_-2px_4px_#ffffff] z-10"
                            aria-label="Use camera to take a photo"
                        >
                            <CameraIcon className="w-5 h-5 mr-2" />
                            Use Camera
                        </button>
                         {error && <p className="text-red-500 text-xs mt-3 text-center px-2">{error}</p>}
                    </div>
                )}
            </div>
        </div>
    );
};