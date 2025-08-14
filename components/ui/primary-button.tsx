'use client';

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  icon?: LucideIcon;
  variant?: 'primary' | 'accent' | 'white';
  size?: 'sm' | 'md' | 'lg';
}

export const PrimaryButton = ({ 
  children, 
  icon: Icon, 
  variant = 'primary',
  size = 'md',
  className = '',
  ...props 
}: PrimaryButtonProps) => {
  const variantStyles = {
    primary: 'bg-primary text-white hover:bg-blue-700',
    accent: 'bg-accent text-text-dark hover:bg-yellow-400',
    white: 'bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 hover:bg-white/20'
  };

  const sizeStyles = {
    sm: 'px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm',
    md: 'px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base',
    lg: 'px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg'
  };

  return (
    <button
      className={`
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        rounded-xl font-semibold transition-all duration-300 
        shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 
        focus:ring-accent focus:ring-offset-2 inline-flex items-center 
        justify-center whitespace-nowrap
        ${className}
      `}
      {...props}
    >
      {Icon && <Icon className="w-5 h-5 mr-2" />}
      {children}
    </button>
  );
};