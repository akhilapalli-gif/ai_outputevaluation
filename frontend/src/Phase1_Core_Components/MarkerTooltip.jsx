import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../Phase2_State_Management/utils';

export function MarkerTooltip({ type, children, claimText, reason, confidence }) {
  const [isHovered, setIsHovered] = useState(false);

  const dotColors = {
    verify: 'bg-marker-verify',
    assumption: 'bg-marker-assumption',
    missing: 'bg-marker-missing'
  };

  const textColors = {
    verify: 'border-marker-verify',
    assumption: 'border-marker-assumption',
    missing: 'border-marker-missing'
  };

  const labels = {
    verify: 'Verify Claim',
    assumption: 'Unstated Assumption',
    missing: 'Missing Info',
  };

  // Telemetry: Debounced hover event
  const handleMouseEnter = () => {
    setIsHovered(true);
    
    // Smooth scroll to Lens Panel
    const lensPanel = document.getElementById('lens-panel-container');
    if (lensPanel) {
      lensPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const hasChildren = React.Children.count(children) > 0 && !(children.type === 'span' && children.props.className === 'sr-only');

  return (
    <span className="relative inline">
      {/* Subtle dashed underline for the text itself, only if it has real children */}
      {hasChildren ? (
        <span className={cn("border-b border-dashed transition-colors pb-0.5", textColors[type])}>
          {children}
        </span>
      ) : children}
      
      {/* The inline dot flag */}
      <span 
        className={cn("relative inline-block align-middle", hasChildren ? "ml-1" : "")}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <span className={cn(
          "inline-block w-2.5 h-2.5 rounded-full cursor-help shadow-sm transition-transform hover:scale-125 hover:ring-4 ring-white/50 dark:ring-black/50",
          dotColors[type]
        )} />

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: -5, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-white dark:bg-surface border border-border shadow-xl rounded-xl p-3 z-50 pointer-events-none"
          >
            <div className={cn("text-[11px] font-bold uppercase tracking-wider mb-2 flex justify-between items-center", `text-${type === 'verify' ? 'orange' : type === 'assumption' ? 'blue' : 'gray'}-500`)}>
              <span>{labels[type]}</span>
              {confidence && confidence !== "0" && type === 'verify' && (
                <span className="bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-[10px] text-gray-500">Score: -{confidence}%</span>
              )}
            </div>
            {claimText && <div className="text-sm text-gray-800 dark:text-gray-200 mb-2 font-medium">"{claimText}"</div>}
            {reason && <div className="text-[12px] text-gray-500 border-t border-border pt-2 leading-relaxed">{reason}</div>}
          </motion.div>
        )}
      </AnimatePresence>
      </span>
    </span>
  );
}
