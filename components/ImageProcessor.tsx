
import React, { useState, useRef, useEffect } from 'react';
import { User, ProcessingState } from '../types';
import { GoogleGenAI } from '@google/genai';

interface ImageProcessorProps {
  user: User;
  onLogout: () => void;
}

const ImageProcessor: React.FC<ImageProcessorProps> = ({ user, onLogout }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [processingStatus, setProcessingStatus] = useState<ProcessingState>('idle');
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setOriginalImage(img);
          setSelectedImage(event.target?.result as string);
          drawToCanvas(img);
          performAiAnalysis(event.target?.result as string);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const drawToCanvas = (img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
    }
  };

  const performAiAnalysis = async (base64: string) => {
    try {
      setProcessingStatus('processing');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = base64.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { text: "Analyze this image and provide a very brief summary (10-15 words) of its content and suggested image processing enhancements." },
              { inlineData: { data: base64Data, mimeType: 'image/jpeg' } }
            ]
          }
        ]
      });
      
      setAiAnalysis(response.text || "No analysis available.");
      setProcessingStatus('success');
    } catch (error) {
      console.error("AI Analysis Error:", error);
      setProcessingStatus('error');
    }
  };

  const applyResize = () => {
    if (!originalImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize to 50% as per project report
    const newWidth = canvas.width * 0.5;
    const newHeight = canvas.height * 0.5;
    
    // Create a temporary canvas for the resizing step
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = newWidth;
    tempCanvas.height = newHeight;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx?.drawImage(canvas, 0, 0, newWidth, newHeight);

    canvas.width = newWidth;
    canvas.height = newHeight;
    ctx.drawImage(tempCanvas, 0, 0);
  };

  const applyCrop = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Center 50% crop as per project report
    const newWidth = canvas.width / 2;
    const newHeight = canvas.height / 2;
    const startX = (canvas.width - newWidth) / 2;
    const startY = (canvas.height - newHeight) / 2;

    const imageData = ctx.getImageData(startX, startY, newWidth, newHeight);
    canvas.width = newWidth;
    canvas.height = newHeight;
    ctx.putImageData(imageData, 0, 0);
  };

  const addWatermark = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.font = '40px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillText('WATERMARK', 20, 60);
  };

  const resetImage = () => {
    if (originalImage) {
      drawToCanvas(originalImage);
    }
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'processed-image.png';
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <div className="flex flex-col items-center py-10 px-4 min-h-screen">
      <h1 className="text-white text-3xl font-bold mb-8 drop-shadow-md">Image Processing Tool</h1>
      
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-4xl flex flex-col items-center">
        <div className="flex justify-between w-full mb-6 items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Serverless Workspace</h2>
            <p className="text-sm text-gray-500">Welcome, {user.name}</p>
          </div>
          <button 
            onClick={onLogout}
            className="text-gray-400 hover:text-red-500 transition-colors text-sm font-medium"
          >
            Logout
          </button>
        </div>

        <div className="w-full flex flex-col items-center mb-6">
          <p className="text-gray-600 font-medium mb-2">Image Processing</p>
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:bg-gray-200 transition-all mb-4"
          >
            {selectedImage ? 'Change Image' : 'Choose Files... No file chosen'}
          </button>

          <div className="relative bg-gray-50 border border-gray-100 rounded-xl overflow-hidden shadow-inner min-h-[300px] w-full flex items-center justify-center">
             <canvas 
              ref={canvasRef} 
              className={`max-w-full h-auto ${!selectedImage ? 'hidden' : 'block'}`}
            />
            {!selectedImage && (
              <div className="text-gray-300 text-lg italic">Upload an image to start processing</div>
            )}
          </div>
        </div>

        {aiAnalysis && (
          <div className="w-full bg-orange-50 p-4 rounded-lg mb-6 border border-orange-100 animate-fade-in">
            <h3 className="text-orange-800 text-xs font-bold uppercase tracking-wider mb-1">AI Recommendation</h3>
            <p className="text-orange-700 italic text-sm">{aiAnalysis}</p>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 w-full">
          <button 
            onClick={applyResize}
            disabled={!selectedImage}
            className="px-4 py-2 bg-[#ff7e5f] hover:bg-[#ff6b4a] text-white rounded-md text-sm font-medium transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Resize (50%)
          </button>
          <button 
            onClick={applyCrop}
            disabled={!selectedImage}
            className="px-4 py-2 bg-[#ff7e5f] hover:bg-[#ff6b4a] text-white rounded-md text-sm font-medium transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Crop (Center)
          </button>
          <button 
            onClick={addWatermark}
            disabled={!selectedImage}
            className="px-4 py-2 bg-[#ff7e5f] hover:bg-[#ff6b4a] text-white rounded-md text-sm font-medium transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Watermark
          </button>
          <button 
            onClick={resetImage}
            disabled={!selectedImage}
            className="px-4 py-2 bg-[#ff7e5f] hover:bg-[#ff6b4a] text-white rounded-md text-sm font-medium transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Remove Watermark / Reset
          </button>
          <button 
            onClick={downloadImage}
            disabled={!selectedImage}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md text-sm font-medium transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Download Result
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mb-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
            </div>
            <p className="text-[10px] text-gray-500 font-bold uppercase">S3 Storage</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center mb-2">
              <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <p className="text-[10px] text-gray-500 font-bold uppercase">AWS Lambda</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mb-2">
              <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
            <p className="text-[10px] text-gray-500 font-bold uppercase">API Gateway</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mb-2">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
            </div>
            <p className="text-[10px] text-gray-500 font-bold uppercase">CloudWatch</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageProcessor;
