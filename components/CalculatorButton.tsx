
import React from 'react';

interface CalculatorButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

const CalculatorButton: React.FC<CalculatorButtonProps> = ({ onClick, children, className }) => {
  const baseClasses = "rounded-full h-20 w-full text-3xl font-medium flex items-center justify-center focus:outline-none transition-colors duration-150";
  
  // Apply a slightly different active state based on the background color
  const activeClass = className?.includes('bg-gray-400') 
    ? 'active:bg-gray-500' 
    : className?.includes('bg-orange-500')
    ? 'active:bg-orange-600'
    : 'active:bg-gray-800';

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${className} ${activeClass}`}
    >
      {children}
    </button>
  );
};

export default CalculatorButton;
