import React from 'react';

export const GothicBackground: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen w-full gothic-transfer-bg overflow-x-hidden text-slate-100 flex flex-col justify-between selection:bg-rose-900 selection:text-white">
      {/* Dynamic ambient radial lighting */}
      <div className="pointer-events-none fixed inset-0 gothic-radial-overlay z-0" />

      {/* Floating gothic sparks / dust ambient light elements */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-30">
        <div className="absolute top-1/4 left-1/6 w-80 h-80 rounded-full bg-rose-600/20 blur-3xl animate-dark-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl animate-dark-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-2/3 left-1/3 w-72 h-72 rounded-full bg-red-950/30 blur-2xl animate-dark-pulse" style={{ animationDelay: '3.5s' }} />
      </div>

      {/* Subtle Gothic grid / runic frame watermark */}
      <div 
        className="pointer-events-none fixed inset-0 z-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(rgba(244, 63, 94, 0.25) 1px, transparent 1px)`,
          backgroundSize: '36px 36px'
        }}
      />

      {/* Main Content Layer */}
      <div className="relative z-10 flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
};
