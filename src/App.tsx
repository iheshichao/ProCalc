/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Divide, 
  Minus, 
  Plus, 
  RotateCcw, 
  X, 
  Equal, 
  History, 
  Delete,
  Moon,
  Sun,
  Percent,
  Settings,
  ChevronLeft
} from 'lucide-react';

type Operator = '+' | '-' | '*' | '/' | null;

interface HistoryItem {
  expression: string;
  result: string;
  timestamp: number;
}

export default function App() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [isWaitingForNext, setIsWaitingForNext] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Handle number input
  const inputDigit = useCallback((digit: string) => {
    if (isWaitingForNext) {
      setDisplay(digit);
      setIsWaitingForNext(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  }, [display, isWaitingForNext]);

  // Handle decimal input
  const inputDecimal = useCallback(() => {
    if (isWaitingForNext) {
      setDisplay('0.');
      setIsWaitingForNext(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  }, [display, isWaitingForNext]);

  // Handle backspace
  const backspace = useCallback(() => {
    if (isWaitingForNext) return;
    if (display.length === 1) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  }, [display, isWaitingForNext]);

  // Perform calculation
  const performCalculation = (nextOperator: Operator) => {
    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operator) {
      const currentValue = prevValue || 0;
      let result = 0;

      switch (operator) {
        case '+': result = currentValue + inputValue; break;
        case '-': result = currentValue - inputValue; break;
        case '*': result = currentValue * inputValue; break;
        case '/': result = currentValue / inputValue; break;
      }

      // Add to history
      const newHistoryItem: HistoryItem = {
        expression: `${currentValue} ${operator} ${inputValue}`,
        result: result.toLocaleString(undefined, { maximumFractionDigits: 10 }),
        timestamp: Date.now()
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 10));

      setPrevValue(result);
      setDisplay(String(result));
    }

    setIsWaitingForNext(true);
    setOperator(nextOperator);
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (/[0-9]/.test(e.key)) inputDigit(e.key);
      if (e.key === '.') inputDecimal();
      if (e.key === 'Backspace') backspace();
      if (e.key === 'Enter' || e.key === '=') performCalculation(null);
      if (e.key === 'Escape') setDisplay('0');
      if (['+', '-', '*', '/'].includes(e.key)) performCalculation(e.key as Operator);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputDigit, inputDecimal, backspace]);

  const clearAll = () => {
    setDisplay('0');
    setPrevValue(null);
    setOperator(null);
    setIsWaitingForNext(false);
    setEquation('');
  };

  const toggleSign = () => {
    setDisplay(String(parseFloat(display) * -1));
  };

  const calculatePercent = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 font-sans">
      <div className="w-full max-w-[840px] h-[600px] theme-card flex overflow-hidden">
        
        {/* Left Side: Calculator */}
        <div className="flex-1 flex flex-col border-r border-slate-100">
          
          {/* Display Area */}
          <div className="h-48 p-12 flex flex-col justify-end items-end bg-slate-50/50">
            <AnimatePresence mode="wait">
              <motion.div
                key={operator ? `${prevValue}${operator}` : 'none'}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-slate-400 text-lg font-medium tracking-tight mb-2"
              >
                {prevValue !== null && operator ? `${prevValue.toLocaleString()} ${operator}` : ''}
              </motion.div>
            </AnimatePresence>
            <motion.div 
              layout
              className="text-slate-900 text-6xl font-semibold tracking-tighter"
            >
              {parseFloat(display).toLocaleString(undefined, { maximumFractionDigits: 10 })}
            </motion.div>
          </div>

          {/* Keypad Grid */}
          <div className="flex-1 p-8 grid grid-cols-4 gap-4 bg-white">
            <button onClick={clearAll} className="calc-btn-util">AC</button>
            <button onClick={toggleSign} className="calc-btn-util">+/-</button>
            <button onClick={calculatePercent} className="calc-btn-util">%</button>
            <button onClick={() => performCalculation('/')} className={`calc-btn-op ${operator === '/' ? 'bg-indigo-100' : ''}`}>
              <Divide size={24} />
            </button>

            <button onClick={() => inputDigit('7')} className="calc-btn-number">7</button>
            <button onClick={() => inputDigit('8')} className="calc-btn-number">8</button>
            <button onClick={() => inputDigit('9')} className="calc-btn-number">9</button>
            <button onClick={() => performCalculation('*')} className={`calc-btn-op ${operator === '*' ? 'bg-indigo-100' : ''}`}>
              <X size={24} />
            </button>

            <button onClick={() => inputDigit('4')} className="calc-btn-number">4</button>
            <button onClick={() => inputDigit('5')} className="calc-btn-number">5</button>
            <button onClick={() => inputDigit('6')} className="calc-btn-number">6</button>
            <button onClick={() => performCalculation('-')} className={`calc-btn-op ${operator === '-' ? 'bg-indigo-100' : ''}`}>
              <Minus size={24} />
            </button>

            <button onClick={() => inputDigit('1')} className="calc-btn-number">1</button>
            <button onClick={() => inputDigit('2')} className="calc-btn-number">2</button>
            <button onClick={() => inputDigit('3')} className="calc-btn-number">3</button>
            <button onClick={() => performCalculation('+')} className={`calc-btn-op ${operator === '+' ? 'bg-indigo-100' : ''}`}>
              <Plus size={24} />
            </button>

            <button onClick={() => inputDigit('0')} className="col-span-2 calc-btn-number">0</button>
            <button onClick={inputDecimal} className="calc-btn-number">.</button>
            <button onClick={() => performCalculation(null)} className="calc-btn-equal">
              <Equal size={24} />
            </button>
          </div>
        </div>

        {/* Right Side: History Sidebar */}
        <div className="w-80 bg-slate-50/30 flex flex-col p-8">
          <div className="flex items-center justify-between mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">历史记录</span>
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-8 custom-scrollbar pr-1">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 opacity-50">
                <History size={40} strokeWidth={1.5} />
                <p className="text-xs font-bold uppercase tracking-widest">暂无数据</p>
              </div>
            ) : (
              history.map((item, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1 - idx * 0.15, x: 0 }}
                  key={item.timestamp}
                  className="text-right cursor-pointer hover:opacity-100 transition-opacity"
                  onClick={() => setDisplay(item.result.replace(/,/g, ''))}
                >
                  <div className="text-xs text-slate-400 mb-1 font-medium">{item.expression}</div>
                  <div className="text-lg font-semibold text-slate-600">{item.result}</div>
                </motion.div>
              ))
            )}
          </div>

          <div className="pt-8 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-slate-400 group cursor-pointer hover:text-indigo-600 transition-colors">
                <div className="w-4 h-4 border-2 border-slate-300 rounded group-hover:border-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider">科学模式</span>
              </div>
              <button 
                onClick={() => setHistory([])}
                className="text-[10px] font-bold uppercase tracking-widest text-slate-300 hover:text-red-400 transition-colors"
              >
                清除
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
