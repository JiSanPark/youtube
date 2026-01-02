
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className = '', onClick, hoverable }) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${hoverable ? 'hover:shadow-md hover:border-red-200 transition-all cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
