
import React, { useState, useRef } from 'react';
import { User, ProcessingState } from '../types';
import { GoogleGenAI } from '@google/genai';

interface ImageProcessorProps {
  user: User;
  onLogout: () => void;
}

const ImageProcessor: React.FC<ImageProcessorProps> = ({ user, onLogout }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<ProcessingState>('idle');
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
    if (!canvas) return;
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(img, 0, 0);
  };

  const performAiAnalysis = async (base64: string) => {
    try {
      setStatus('processing');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const base64Data = base64.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{
          parts: [
            { text: "Briefly describe this image and suggest one specific filter or edit (e.g. contrast, brightness, or specific crop) in 15 words or less." },
            { inlineData: { data: base64Data, mimeType: 'image/jpeg' } }
          ]
        }]
      });
      
      setAiAnalysis(response.text);
      setStatus('success');
    } catch (error) {
      console.error("Analysis Error:", error);
      setStatus('error');
    }
  };

  const applyResize = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newWidth = canvas.width * 0.5;
    const newHeight = canvas.height * 0.5;
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = newWidth;
    tempCanvas.height = newHeight;
    tempCanvas.getContext('2d')?.drawImage(canvas, 0, 0, newWidth, newHeight);

    canvas.width = newWidth;
    canvas.height = newHeight;
    ctx.drawImage(tempCanvas, 0, 0);
  };

  const applyCrop = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.font = `${canvas.width * 0.05}px Arial`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.textAlign = 'center';
    ctx.fillText('PROCESSED BY SERVERLESS', canvas.width / 2, canvas.height / 2);
  };

  const resetImage = () => {
    if (originalImage) drawToCanvas(originalImage);
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `processed_${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="flex flex-col items-center py-8 px-4 w-full">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-5xl">
        <div className="flex flex-col md:flex-row justify-between w-full mb-8 border-b pb-4 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Serverless Processing Workspace</h2>
            <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold mt-1">Active User: {user.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${status === 'processing' ? 'bg-yellow-100 text-yellow-700 animate-pulse' : 'bg-green-100 text-green-700'}`}>
              STATUS: {status.toUpperCase()}
            </div>
            <button onClick={onLogout} className="text-gray-400 hover:text-red-500 transition-colors text-sm font-bold">LOGOUT</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col items-center">
            <div className="relative bg-slate-100 border-2 border-dashed border-slate-200 rounded-2xl overflow-hidden min-h-[400px] w-full flex items-center justify-center group">
              <canvas ref={canvasRef} className={`max-w-full h-auto shadow-lg rounded-sm ${!selectedImage ? 'hidden' : 'block'}`} />
              {!selectedImage && (
                <div className="text-center p-8">
                   <div className="mx-auto w-16 h-16 mb-4 text-slate-300">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                  </div>
                  <p className="text-slate-400 font-medium">Drop image here or click to browse</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>

            {aiAnalysis && (
              <div className="w-full mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
                <h3 className="text-blue-800 text-xs font-black uppercase mb-1">AI Recommendation Engine</h3>
                <p className="text-blue-900 text-sm italic">"{aiAnalysis}"</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <h3 className="text-gray-700 font-bold mb-4 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                Transformations
              </h3>
              <div className="flex flex-col gap-2">
                <button onClick={applyResize} disabled={!selectedImage} className="w-full py-2.5 px-4 bg-[#ff7e5f] hover:bg-[#ff6b4a] text-white rounded-lg text-sm font-bold transition-all shadow-sm active:scale-95 disabled:opacity-30">Resize (50%)</button>
                <button onClick={applyCrop} disabled={!selectedImage} className="w-full py-2.5 px-4 bg-[#ff7e5f] hover:bg-[#ff6b4a] text-white rounded-lg text-sm font-bold transition-all shadow-sm active:scale-95 disabled:opacity-30">Center Crop (50%)</button>
                <button onClick={addWatermark} disabled={!selectedImage} className="w-full py-2.5 px-4 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-sm font-bold transition-all shadow-sm active:scale-95 disabled:opacity-30">Add Watermark</button>
                <button onClick={resetImage} disabled={!selectedImage} className="w-full py-2.5 px-4 border border-slate-300 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-bold transition-all active:scale-95 disabled:opacity-30">Reset Changes</button>
              </div>
            </div>

            <button onClick={downloadImage} disabled={!selectedImage} className="w-full py-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-black text-lg transition-all shadow-xl active:scale-95 disabled:opacity-30 mt-auto">DOWNLOAD FINAL IMAGE</button>

            <div className="mt-4 p-4 bg-slate-800 rounded-xl text-white">
              <h4 className="text-[10px] font-black uppercase text-slate-400 mb-2">Cloud Infrastructure Icons</h4>
              <div className="flex justify-between">
                {[
                  {icon: 'S3', color: 'text-blue-400'},
                  {icon: 'λ', color: 'text-orange-400'},
                  {icon: 'API', color: 'text-purple-400'},
                  {icon: 'LOG', color: 'text-green-400'}
                ].map((infra) => (
                  <div key={infra.icon} className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center font-bold ${infra.color}`}>{infra.icon}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageProcessor;
