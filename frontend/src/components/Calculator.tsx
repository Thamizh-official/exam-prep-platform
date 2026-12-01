import React, { useState } from 'react';
import { Delete, X, Minimize2, Maximize2 } from 'lucide-react';

interface CalculatorProps {
  onClose: () => void;
}

export const Calculator: React.FC<CalculatorProps> = ({ onClose }) => {
  const [display, setDisplay] = useState('0');
  const [isMinimized, setIsMinimized] = useState(false);

  const handleBtnClick = (val: string) => {
    if (display === '0' || display === 'Error') {
      setDisplay(val);
    } else {
      setDisplay(display + val);
    }
  };

  const clear = () => {
    setDisplay('0');
  };

  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const calculate = () => {
    try {
      // Safe evaluation using custom replacements
      let expr = display
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/√\(/g, 'Math.sqrt(')
        .replace(/π/g, 'Math.PI')
        .replace(/e/g, 'Math.E');

      // Auto-close missing brackets at the end
      const openBrackets = (expr.match(/\(/g) || []).length;
      const closeBrackets = (expr.match(/\)/g) || []).length;
      if (openBrackets > closeBrackets) {
        expr += ')'.repeat(openBrackets - closeBrackets);
      }

      // Evaluate safely
      const result = new Function(`return ${expr}`)();
      if (isNaN(result) || !isFinite(result)) {
        setDisplay('Error');
      } else {
        // Round to 8 decimal places
        setDisplay(Number(result.toFixed(8)).toString());
      }
    } catch (e) {
      setDisplay('Error');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 w-72 glass-panel rounded-2xl overflow-hidden shadow-2xl z-50 transition-all duration-300 border border-brand-500/30">
      {/* Header bar */}
      <div className="px-4 py-2.5 bg-brand-950/80 border-b border-violet-500/10 flex items-center justify-between cursor-move">
        <span className="text-xs font-bold tracking-wide uppercase text-brand-300">Scientific Calculator</span>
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
          {/* Display */}
          <div className="bg-[#0b0717]/80 border border-violet-500/15 p-3 rounded-xl text-right overflow-x-auto min-h-[52px]">
            <span className="font-mono text-lg text-white font-medium break-all">{display}</span>
          </div>

          {/* Keypad Grid */}
          <div className="grid grid-cols-4 gap-1.5 text-sm font-mono">
            {/* Row 1 Scientifics */}
            <button onClick={() => handleBtnClick('sin(')} className="py-2 rounded-lg bg-violet-950/40 hover:bg-violet-900/40 text-brand-300 text-xs">sin</button>
            <button onClick={() => handleBtnClick('cos(')} className="py-2 rounded-lg bg-violet-950/40 hover:bg-violet-900/40 text-brand-300 text-xs">cos</button>
            <button onClick={() => handleBtnClick('tan(')} className="py-2 rounded-lg bg-violet-950/40 hover:bg-violet-900/40 text-brand-300 text-xs">tan</button>
            <button onClick={clear} className="py-2 rounded-lg bg-red-950/40 hover:bg-red-900/40 text-red-300 text-xs font-bold">C</button>

            {/* Row 2 Scientifics */}
            <button onClick={() => handleBtnClick('ln(')} className="py-2 rounded-lg bg-violet-950/40 hover:bg-violet-900/40 text-brand-300 text-xs">ln</button>
            <button onClick={() => handleBtnClick('log(')} className="py-2 rounded-lg bg-violet-950/40 hover:bg-violet-900/40 text-brand-300 text-xs">log</button>
            <button onClick={() => handleBtnClick('√(')} className="py-2 rounded-lg bg-violet-950/40 hover:bg-violet-900/40 text-brand-300 text-xs">√</button>
            <button onClick={backspace} className="py-2 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-gray-300">
              <Delete className="h-4 w-4" />
            </button>

            {/* Row 3 Special Constants */}
            <button onClick={() => handleBtnClick('π')} className="py-2 rounded-lg bg-violet-950/20 hover:bg-violet-900/20 text-brand-400">π</button>
            <button onClick={() => handleBtnClick('e')} className="py-2 rounded-lg bg-violet-950/20 hover:bg-violet-900/20 text-brand-400">e</button>
            <button onClick={() => handleBtnClick('(')} className="py-2 rounded-lg bg-violet-950/20 hover:bg-violet-900/20 text-brand-400">(</button>
            <button onClick={() => handleBtnClick(')')} className="py-2 rounded-lg bg-violet-950/20 hover:bg-violet-900/20 text-brand-400">)</button>

            {/* Numbers & Basic Ops */}
            <button onClick={() => handleBtnClick('7')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">7</button>
            <button onClick={() => handleBtnClick('8')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">8</button>
            <button onClick={() => handleBtnClick('9')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">9</button>
            <button onClick={() => handleBtnClick('÷')} className="py-2.5 rounded-lg bg-brand-600/45 hover:bg-brand-600/60 text-white font-bold">÷</button>

            <button onClick={() => handleBtnClick('4')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">4</button>
            <button onClick={() => handleBtnClick('5')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">5</button>
            <button onClick={() => handleBtnClick('6')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">6</button>
            <button onClick={() => handleBtnClick('×')} className="py-2.5 rounded-lg bg-brand-600/45 hover:bg-brand-600/60 text-white font-bold">×</button>

            <button onClick={() => handleBtnClick('1')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">1</button>
            <button onClick={() => handleBtnClick('2')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">2</button>
            <button onClick={() => handleBtnClick('3')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">3</button>
            <button onClick={() => handleBtnClick('-')} className="py-2.5 rounded-lg bg-brand-600/45 hover:bg-brand-600/60 text-white font-bold">-</button>

            <button onClick={() => handleBtnClick('0')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">0</button>
            <button onClick={() => handleBtnClick('.')} className="py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 text-white font-bold">.</button>
            <button onClick={calculate} className="py-2.5 rounded-lg bg-emerald-600/70 hover:bg-emerald-500/80 text-white font-bold">=</button>
            <button onClick={() => handleBtnClick('+')} className="py-2.5 rounded-lg bg-brand-600/45 hover:bg-brand-600/60 text-white font-bold">+</button>
          </div>
        </div>
      )}
    </div>
  );
};
