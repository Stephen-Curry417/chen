"use client";

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tool, setTool] = useState('pencil');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  // Check for mobile view on initial load and window resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  // Initialize and resize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        // Redraw anything that was on the canvas if needed
        redrawCanvas();
      }
    };
    
    const redrawCanvas = () => {
      // Any drawing logic to restore the canvas state after resize
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Drawing functions
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    isDrawing.current = true;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = brushSize;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.closePath();
    isDrawing.current = false;
  };

  // Export functions
  const exportCanvas = (format: 'png' | 'jpeg' | 'webp') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement('a');
    link.download = `canvas.${format}`;
    
    // Different formats require different mime types
    let mimeType;
    switch(format) {
      case 'png':
        mimeType = 'image/png';
        break;
      case 'jpeg':
        mimeType = 'image/jpeg';
        break;
      case 'webp':
        mimeType = 'image/webp';
        break;
      default:
        mimeType = 'image/png';
    }
    
    link.href = canvas.toDataURL(mimeType, 0.92);
    link.click();
  };

  // Clear canvas
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="flex h-screen">
      {/* Top Menu (Mobile) */}
      {isMobile && (
        <div className="top-menu">
          <button 
            className="hamburger-menu" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            ☰
          </button>
          <h1>AI Canvas</h1>
        </div>
      )}

      {/* Sidebar (Desktop) / Mobile Menu (Mobile) */}
      <div className={`${isMobile ? 'mobile-sidebar' : 'sidebar'} ${mobileMenuOpen ? 'open' : ''}`}>
        <h2>Tools</h2>
        
        <div className="tool-group">
          <label>Tool:</label>
          <div>
            <button 
              className={`export-btn ${tool === 'pencil' ? 'active-tool' : ''}`}
              onClick={() => setTool('pencil')}
            >
              Pencil
            </button>
            <button 
              className={`export-btn ${tool === 'eraser' ? 'active-tool' : ''}`}
              onClick={() => setTool('eraser')}
            >
              Eraser
            </button>
          </div>
        </div>

        <div className="tool-group mt-4">
          <label>Color:</label>
          <input 
            type="color" 
            value={color} 
            onChange={(e) => setColor(e.target.value)}
            className="w-full mt-2"
          />
        </div>

        <div className="tool-group mt-4">
          <label>Brush Size:</label>
          <input 
            type="range" 
            min="1" 
            max="50" 
            value={brushSize} 
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
            className="w-full mt-2"
          />
          <div className="text-center mt-1">{brushSize}px</div>
        </div>

        <div className="tool-group mt-4">
          <label>Export:</label>
          <div className="flex flex-wrap">
            <button 
              className="export-btn"
              onClick={() => exportCanvas('png')}
            >
              PNG
            </button>
            <button 
              className="export-btn"
              onClick={() => exportCanvas('jpeg')}
            >
              JPEG
            </button>
            <button 
              className="export-btn"
              onClick={() => exportCanvas('webp')}
            >
              WebP
            </button>
          </div>
        </div>

        <div className="tool-group mt-4">
          <button 
            className="export-btn w-full"
            onClick={clearCanvas}
          >
            Clear Canvas
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`main-content ${!isMobile ? 'shifted' : ''}`}>
        <div className="canvas-container">
          <canvas
            ref={canvasRef}
            className="canvas-element"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
          />
        </div>
      </div>
    </div>
  );
}