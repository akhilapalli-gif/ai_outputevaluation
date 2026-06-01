import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Code2 } from 'lucide-react';
import { cn } from '../Phase2_State_Management/utils';
import { useLensStore } from '../Phase2_State_Management/useLensStore';

export function StakesPill({ level = 'medium', onClick, isOpen, onStakesChange }) {
  const { setStakesLevel } = useLensStore();
  const normalizedLevel = level.toLowerCase();
  
  const config = {
    high: {
      text: 'High stakes',
      color: 'bg-red-500 text-white',
      bg: 'bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400',
    },
    medium: {
      text: 'Medium stakes',
      color: 'bg-blue-500 text-white',
      bg: 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400',
    },
    low: {
      text: 'Low stakes',
      color: 'bg-gray-400 text-white',
      bg: 'bg-gray-500/10 hover:bg-gray-500/20 text-gray-600 dark:text-gray-400',
    },
  };

  const current = config[normalizedLevel] || config.medium;

  const handleSelect = (newLevel) => {
    const formatted = newLevel.charAt(0).toUpperCase() + newLevel.slice(1);
    setStakesLevel(formatted);
    if (onStakesChange) onStakesChange(newLevel);
    onClick();
  };

  return (
    <div className="relative inline-flex items-center gap-2">
      {/* Primary Pill */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={cn(
          "flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-medium transition-colors",
          current.bg
        )}
      >
        <span className={cn("w-1.5 h-1.5 rounded-full", current.color.split(' ')[0])}></span>
        {current.text}
      </motion.button>
      
      {/* Domain Pill */}
      <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 dark:bg-surface text-gray-600 dark:text-gray-300 rounded-full text-[12px] font-medium border border-border/50">
        <Code2 className="w-3.5 h-3.5 text-gray-400" /> Code · Production
      </div>

      <button className="text-[12px] text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 ml-1 font-medium transition-colors">
        Change
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-2 w-48 bg-surface rounded-xl p-1.5 z-50 shadow-xl border border-border"
          >
            {Object.entries(config).map(([key, data]) => {
              const isSelected = normalizedLevel === key;
              return (
                <div 
                  key={key}
                  onClick={() => handleSelect(key)}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors text-[13px]",
                    isSelected ? "bg-gray-100 dark:bg-white/10" : "hover:bg-gray-50 dark:hover:bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div className={cn("w-1.5 h-1.5 rounded-full", data.color.split(' ')[0])} />
                    <span className={isSelected ? "text-gray-900 dark:text-white font-medium" : "text-gray-600 dark:text-gray-300"}>
                      {data.text}
                    </span>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
