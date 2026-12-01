import React, { useState } from 'react';
import { Palmtree, Home, Pizza, Mountain, Users, Receipt, User } from 'lucide-react';

interface RelatableImageProps {
  src?: string;
  alt: string;
  className?: string;
  type?: 'beach' | 'roommates' | 'dinner' | 'trip' | 'avatar' | 'receipt' | 'generic';
}

export const RelatableImage: React.FC<RelatableImageProps> = ({
  src,
  alt,
  className = '',
  type = 'generic',
}) => {
  const [hasError, setHasError] = useState(false);

  // If there's an image error or no src provided, render our rich graphical illustration
  if (hasError || !src) {
    switch (type) {
      case 'beach':
        return (
          <div className={`bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-800 flex flex-col items-center justify-center text-white relative overflow-hidden ${className}`}>
            <Palmtree className="w-12 h-12 text-cyan-200 mb-1 drop-shadow-md" />
            <span className="text-xs font-black tracking-wide text-cyan-100 uppercase">Goa Beach Villa</span>
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-sm" />
          </div>
        );
      case 'roommates':
        return (
          <div className={`bg-gradient-to-tr from-emerald-600 via-teal-700 to-slate-900 flex flex-col items-center justify-center text-white relative overflow-hidden ${className}`}>
            <Home className="w-12 h-12 text-emerald-200 mb-1 drop-shadow-md" />
            <span className="text-xs font-black tracking-wide text-emerald-100 uppercase">Apt 402 Flatmates</span>
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-sm" />
          </div>
        );
      case 'dinner':
        return (
          <div className={`bg-gradient-to-tr from-amber-500 via-orange-600 to-rose-700 flex flex-col items-center justify-center text-white relative overflow-hidden ${className}`}>
            <Pizza className="w-12 h-12 text-amber-200 mb-1 drop-shadow-md" />
            <span className="text-xs font-black tracking-wide text-amber-100 uppercase">Rooftop Dinner</span>
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-sm" />
          </div>
        );
      case 'trip':
        return (
          <div className={`bg-gradient-to-tr from-purple-600 via-indigo-700 to-blue-900 flex flex-col items-center justify-center text-white relative overflow-hidden ${className}`}>
            <Mountain className="w-12 h-12 text-purple-200 mb-1 drop-shadow-md" />
            <span className="text-xs font-black tracking-wide text-purple-100 uppercase">Mountain Trek</span>
          </div>
        );
      case 'avatar':
        return (
          <div className={`bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-sm uppercase ${className}`}>
            {alt ? alt[0] : <User className="w-4 h-4" />}
          </div>
        );
      case 'receipt':
        return (
          <div className={`bg-slate-800 text-indigo-400 flex items-center justify-center ${className}`}>
            <Receipt className="w-6 h-6" />
          </div>
        );
      default:
        return (
          <div className={`bg-gradient-to-tr from-blue-600 to-indigo-800 flex items-center justify-center text-white font-black ${className}`}>
            <Users className="w-8 h-8 opacity-80" />
          </div>
        );
    }
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      loading="lazy"
      className={className}
    />
  );
};
