
import React, { useState, useEffect } from 'react';
import CalculatorButton from './components/CalculatorButton';
import type { Operator } from './types';

const App: React.FC = () => {
  const [displayValue, setDisplayValue] = useState<string>('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState<boolean>(false);
  const [history, setHistory] = useState<string[]>(() => {
    try {
      const savedHistory = localStorage.getItem('calculatorHistory');
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (error) {
      console.error("Could not parse history from localStorage", error);
      return [];
    }
  });
  const [isHistoryVisible, setIsHistoryVisible] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('calculatorHistory', JSON.stringify(history));
  }, [history]);

  const handleNumberInput = (digit: string) => {
    if (waitingForSecondOperand) {
      setDisplayValue(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplayValue(displayValue === '0' ? digit : displayValue + digit);
    }
  };

  const handleDecimalInput = () => {
    if (waitingForSecondOperand) {
      setDisplayValue('0.');
      setWaitingForSecondOperand(false);
      return;
    }
    if (!displayValue.includes('.')) {
      setDisplayValue(displayValue + '.');
    }
  };

  const performCalculation = (operand1: number, operand2: number, op: Operator): number => {
    switch (op) {
      case '+':
        return operand1 + operand2;
      case '-':
        return operand1 - operand2;
      case '*':
        return operand1 * operand2;
      case '/':
        if (operand2 === 0) return NaN; // Handle division by zero
        return operand1 / operand2;
      default:
        return operand2;
    }
  };
  
  const displayOperator = (op: Operator): string => {
    if (op === '*') return '×';
    if (op === '/') return '÷';
    return op;
  }

  const handleOperatorInput = (nextOperator: Operator) => {
    const inputValue = parseFloat(displayValue);

    if (operator && firstOperand !== null && !waitingForSecondOperand) {
      const result = performCalculation(firstOperand, inputValue, operator);
      const resultString = String(result);
      setDisplayValue(resultString);
      setFirstOperand(result);
    } else {
      setFirstOperand(inputValue);
    }

    setWaitingForSecondOperand(true);
    setOperator(nextOperator);
  };
  
  const handleEquals = () => {
    const inputValue = parseFloat(displayValue);
    if (operator && firstOperand !== null) {
      let result;
      let newHistoryEntry = '';

      if (waitingForSecondOperand) {
        // Handle repeated equals: 5 * = should calculate 5*5
        result = performCalculation(firstOperand, firstOperand, operator);
        newHistoryEntry = `${firstOperand} ${displayOperator(operator)} ${firstOperand} = ${result}`;
      } else {
        result = performCalculation(firstOperand, inputValue, operator);
        newHistoryEntry = `${firstOperand} ${displayOperator(operator)} ${inputValue} = ${result}`;
        setWaitingForSecondOperand(true);
      }
      
      if (!isNaN(result)) {
        setHistory(prevHistory => [newHistoryEntry, ...prevHistory].slice(0, 100)); // Keep last 100 entries
        setDisplayValue(String(result));
        setFirstOperand(result); 
      } else {
        setDisplayValue("Error");
        setFirstOperand(null);
        setOperator(null);
        setWaitingForSecondOperand(false);
      }
    }
  };

  const handleClear = () => {
    setDisplayValue('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(false);
  };
  
  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleToggleSign = () => {
    setDisplayValue(String(parseFloat(displayValue) * -1));
  };

  const handlePercentage = () => {
    setDisplayValue(String(parseFloat(displayValue) / 100));
  };
  
  const getDisplayText = (): string => {
    if (displayValue === "Error" || displayValue === "NaN") return "Error";
    try {
      const num = parseFloat(displayValue);
      return num.toLocaleString('en-US', { maximumFractionDigits: 9, useGrouping: true });
    } catch {
      return "Error";
    }
  }

  return (
    <div className="bg-gray-900 min-h-screen flex items-center justify-center font-sans">
      <div className="w-full max-w-sm mx-auto bg-black rounded-3xl shadow-lg p-4 space-y-2 relative overflow-hidden">
        
        {isHistoryVisible && (
          <div className="absolute inset-0 bg-black rounded-3xl p-4 flex flex-col z-10">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-white text-2xl font-semibold">History</h2>
              <button onClick={() => setIsHistoryVisible(false)} className="text-gray-400 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-grow overflow-y-auto pr-2">
              {history.length > 0 ? (
                <ul className="text-white text-right space-y-4">
                  {history.map((entry, index) => (
                    <li key={index} className="text-xl">
                      <div className="text-gray-400 break-words">{entry.split('=')[0]}=</div>
                      <div className="text-2xl font-semibold break-words">{entry.split('=')[1]}</div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-400 text-center mt-10 text-lg">No calculations yet.</p>
              )}
            </div>
            {history.length > 0 && (
              <button onClick={handleClearHistory} className="bg-gray-700 text-white p-3 rounded-lg mt-4 w-full text-lg hover:bg-gray-600 transition-colors">
                Clear History
              </button>
            )}
          </div>
        )}

        {/* Header with History Button */}
         <div className="h-8 flex justify-end items-center px-2">
            <button 
                onClick={() => setIsHistoryVisible(true)} 
                className="text-gray-400 hover:text-orange-500 transition-colors"
                aria-label="View calculation history"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </button>
         </div>

        {/* Display */}
        <div className="bg-black text-white text-right px-4">
            <div className="text-6xl font-light break-all" style={{ minHeight: '3.5rem' }}>
              {getDisplayText()}
            </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-4 gap-3 pt-2">
          <CalculatorButton onClick={handleClear} className="bg-gray-400 text-black">AC</CalculatorButton>
          <CalculatorButton onClick={handleToggleSign} className="bg-gray-400 text-black">+/-</CalculatorButton>
          <CalculatorButton onClick={handlePercentage} className="bg-gray-400 text-black">%</CalculatorButton>
          <CalculatorButton onClick={() => handleOperatorInput('/')} className="bg-orange-500 text-white">÷</CalculatorButton>
          
          <CalculatorButton onClick={() => handleNumberInput('7')} className="bg-gray-700 text-white">7</CalculatorButton>
          <CalculatorButton onClick={() => handleNumberInput('8')} className="bg-gray-700 text-white">8</CalculatorButton>
          <CalculatorButton onClick={() => handleNumberInput('9')} className="bg-gray-700 text-white">9</CalculatorButton>
          <CalculatorButton onClick={() => handleOperatorInput('*')} className="bg-orange-500 text-white">×</CalculatorButton>

          <CalculatorButton onClick={() => handleNumberInput('4')} className="bg-gray-700 text-white">4</CalculatorButton>
          <CalculatorButton onClick={() => handleNumberInput('5')} className="bg-gray-700 text-white">5</CalculatorButton>
          <CalculatorButton onClick={() => handleNumberInput('6')} className="bg-gray-700 text-white">6</CalculatorButton>
          <CalculatorButton onClick={() => handleOperatorInput('-')} className="bg-orange-500 text-white">−</CalculatorButton>
          
          <CalculatorButton onClick={() => handleNumberInput('1')} className="bg-gray-700 text-white">1</CalculatorButton>
          <CalculatorButton onClick={() => handleNumberInput('2')} className="bg-gray-700 text-white">2</CalculatorButton>
          <CalculatorButton onClick={() => handleNumberInput('3')} className="bg-gray-700 text-white">3</CalculatorButton>
          <CalculatorButton onClick={() => handleOperatorInput('+')} className="bg-orange-500 text-white">+</CalculatorButton>

          <CalculatorButton onClick={() => handleNumberInput('0')} className="bg-gray-700 text-white col-span-2">0</CalculatorButton>
          <CalculatorButton onClick={handleDecimalInput} className="bg-gray-700 text-white">.</CalculatorButton>
          <CalculatorButton onClick={handleEquals} className="bg-orange-500 text-white">=</CalculatorButton>
        </div>
      </div>
    </div>
  );
};

export default App;
