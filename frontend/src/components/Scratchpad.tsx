import React, { useRef, useState, useEffect } from 'react';
import { X, Minimize2, Maximize2, RotateCcw, PenTool, Eraser } from 'lucide-react';

interface ScratchpadProps {
  onClose: () => void;
}

export const Scratchpad: React.FC<ScratchpadProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#a855f7'); // default brand purple
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    if (!isMinimized) {
      // Small timeout to let DOM render before accessing ref
      const timer = setTimeout(() => {
        initCanvas();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isMinimized]);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = 400;
    canvas.height = 250;

    // Fill with black transparent background
    ctx.fillStyle = 'rgba(15, 10, 30, 0.95)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getEventCoords(e, canvas);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getEventCoords(e, canvas);
    ctx.lineTo(coords.x, coords.y);
    ctx.strokeStyle = isEraser ? 'rgba(15, 10, 30, 0.95)' : color;
    ctx.lineWidth = isEraser ? 20 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const getEventCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = 'rgba(15, 10, 30, 0.95)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="fixed bottom-6 left-6 w-[432px] glass-panel rounded-2xl overflow-hidden shadow-2xl z-50 transition-all duration-300 border border-brand-500/30">
      {/* Header bar */}
      <div className="px-4 py-2.5 bg-brand-950/80 border-b border-violet-500/10 flex items-center justify-between cursor-move">
        <span className="text-xs font-bold tracking-wide uppercase text-brand-300">Virtual Scratchpad</span>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsMinimized(!isMinimized)} 
            className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white"
          >
            {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
          </button>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-red-500/20 rounded text-gray-400 hover:text-red-400"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div className="p-4 space-y-3 bg-[#110b25]/90">
          {/* Canvas */}
          <div className="border border-violet-500/15 rounded-xl overflow-hidden cursor-crosshair">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="block w-full touch-none"
            />
          </div>

          {/* Controls toolbar */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2.5">
              {/* Pen / Eraser toggles */}
              <button
                onClick={() => setIsEraser(false)}
                className={`p-1.5 rounded-lg border transition-all ${
                  !isEraser
                    ? 'bg-brand-500/20 border-brand-500/40 text-brand-300'
                    : 'bg-slate-800/40 border-slate-700 text-gray-400 hover:text-white'
                }`}
                title="Pen"
              >
                <PenTool className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsEraser(true)}
                className={`p-1.5 rounded-lg border transition-all ${
                  isEraser
                    ? 'bg-brand-500/20 border-brand-500/40 text-brand-300'
                    : 'bg-slate-800/40 border-slate-700 text-gray-400 hover:text-white'
                }`}
                title="Eraser"
              >
                <Eraser className="h-4 w-4" />
              </button>

              {/* Color options */}
              {!isEraser && (
                <div className="flex items-center gap-1.5 ml-1">
                  {['#a855f7', '#10b981', '#ef4444', '#ffffff'].map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`h-5 w-5 rounded-full border border-black/40 transition-transform ${
                        color === c ? 'scale-110 ring-2 ring-violet-400' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Size Slider */}
              {!isEraser && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400">Size</span>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-16 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                  />
                </div>
              )}
              {/* Clear button */}
              <button
                onClick={clearCanvas}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white transition-all text-xs font-semibold"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
