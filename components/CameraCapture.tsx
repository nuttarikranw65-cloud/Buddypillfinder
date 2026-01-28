
import React, { useRef, useState, useCallback } from 'react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  onCancel: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (err) {
      setError('Could not access camera. Please check permissions.');
    }
  };

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
        stopCamera();
      }
    }
  }, [onCapture]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center">
      <div className="relative w-full max-w-md aspect-[3/4] overflow-hidden bg-slate-900 rounded-lg shadow-2xl">
        {error ? (
          <div className="flex flex-col items-center justify-center h-full text-white p-6 text-center">
            <i className="fa-solid fa-circle-exclamation text-4xl text-red-500 mb-4"></i>
            <p>{error}</p>
            <button 
              onClick={onCancel}
              className="mt-6 px-6 py-2 bg-white text-slate-900 rounded-full font-bold"
            >
              Go Back
            </button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            {/* Guide overlay */}
            <div className="absolute inset-0 border-2 border-white/30 pointer-events-none flex items-center justify-center">
              <div className="w-32 h-32 border-2 border-white rounded-full"></div>
            </div>
            
            <div className="absolute bottom-10 inset-x-0 flex justify-between items-center px-10">
              <button 
                onClick={onCancel}
                className="w-14 h-14 bg-white/20 hover:bg-white/30 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all"
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
              
              <button 
                onClick={capturePhoto}
                className="w-20 h-20 bg-white border-4 border-blue-500 rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
              >
                <div className="w-16 h-16 bg-white border-2 border-slate-200 rounded-full"></div>
              </button>

              <div className="w-14"></div> {/* Placeholder for alignment */}
            </div>
          </>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <p className="mt-6 text-white text-sm font-medium opacity-80">Center the pill inside the circle</p>
    </div>
  );
};

export default CameraCapture;
