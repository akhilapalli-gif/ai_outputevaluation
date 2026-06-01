import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, AlertCircle, HelpCircle, FileQuestion, MessageSquarePlus, ChevronDown, CheckCircle2, Search } from 'lucide-react';
import { useLensStore } from '../Phase2_State_Management/useLensStore';
import { cn } from '../Phase2_State_Management/utils';

export function LensPanel({ markers = {}, autoExpand = false, onAddressClaim, onAddressAllClaims, onVerifyClaim }) {
  const [isExpanded, setIsExpanded] = useState(autoExpand);
  const { stakesLevel } = useLensStore();

  const getFilteredMarkers = () => {
    const level = stakesLevel?.toLowerCase() || 'medium';
    if (level === 'low') return { verify_worthy: [], assumptions: [], missing_info: [] };
    const maxVerify = level === 'high' ? 3 : 2;
    return {
      verify_worthy: (markers.verify_worthy || []).slice(0, maxVerify),
      assumptions: markers.assumptions || [],
      missing_info: markers.missing_info || []
    };
  };

  const filteredMarkers = getFilteredMarkers();
  const verifyCount = filteredMarkers.verify_worthy.length;
  const assumeCount = filteredMarkers.assumptions.length;
  const missingCount = filteredMarkers.missing_info.length;
  const totalFlags = verifyCount + assumeCount + missingCount;

  if (totalFlags === 0) return null;

  return (
    <div className="w-full mt-4 font-sans">
      {/* Collapsed View (Summary Bar) */}
      <motion.div 
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => setIsExpanded(!isExpanded)}
        className="bg-white dark:bg-surface border border-border p-3.5 rounded-xl cursor-pointer flex items-center justify-between group transition-colors shadow-sm hover:shadow-md"
      >
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {verifyCount > 0 && (
              <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-marker-verify/20 border border-orange-200 dark:border-marker-verify/50 flex items-center justify-center text-orange-600 dark:text-marker-verify z-30 shadow-sm backdrop-blur-md">
                <AlertCircle className="w-4 h-4" />
              </div>
            )}
            {assumeCount > 0 && (
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-marker-assumption/20 border border-blue-200 dark:border-marker-assumption/50 flex items-center justify-center text-blue-600 dark:text-marker-assumption z-20 shadow-sm backdrop-blur-md">
                <HelpCircle className="w-4 h-4" />
              </div>
            )}
            {missingCount > 0 && (
              <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-marker-missing/20 border border-gray-200 dark:border-marker-missing/50 flex items-center justify-center text-gray-500 dark:text-marker-missing z-10 shadow-sm backdrop-blur-md">
                <FileQuestion className="w-4 h-4" />
              </div>
            )}
          </div>
          <div className="text-[13px] font-medium text-gray-700 dark:text-gray-300">
            Confidence Lens flagged <span className="text-gray-900 dark:text-white font-bold">{totalFlags}</span> items to review.
          </div>
        </div>
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronUp className="w-5 h-5 text-gray-400 group-hover:text-gray-700 dark:group-hover:text-white transition-colors" />
        </motion.div>
      </motion.div>

      {/* Expanded View (Details) */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 10, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white dark:bg-surface border border-border rounded-xl shadow-lg mt-3 p-5 space-y-6">
              
              {verifyCount > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-[12px] font-bold text-orange-600 dark:text-marker-verify mb-3 uppercase tracking-widest">
                    <AlertCircle className="w-4 h-4" /> High Impact Claims
                  </h4>
                  <ul className="space-y-3">
                    {filteredMarkers.verify_worthy.map((item, i) => (
                      <li key={i} className="bg-orange-50/50 dark:bg-white/5 border border-orange-100 dark:border-white/10 rounded-xl p-4 flex justify-between items-start gap-4">
                        <div>
                          <p className="text-gray-800 dark:text-gray-200 text-sm font-medium leading-relaxed">"{item.claim_text}"</p>
                          <p className="text-gray-500 dark:text-gray-400 text-[13px] mt-2 leading-relaxed">{item.reason}</p>
                          {item.confidence_delta > 0 && (
                            <p className="text-orange-600 dark:text-orange-400/80 text-[11px] mt-2 font-mono bg-orange-100 dark:bg-orange-400/10 inline-block px-2 py-1 rounded-md font-semibold">
                              Confidence Penalty: -{item.confidence_delta}%
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <button 
                            onClick={() => onVerifyClaim && onVerifyClaim(item.claim_text)}
                            className="text-xs font-semibold bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-500/20 px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors justify-center"
                          >
                            <Search className="w-3.5 h-3.5" /> Verify
                          </button>
                          <button 
                            onClick={() => onAddressClaim && onAddressClaim(item.claim_text)}
                            className="text-xs font-semibold bg-orange-100 dark:bg-marker-verify/10 text-orange-600 dark:text-marker-verify hover:bg-orange-200 dark:hover:bg-marker-verify/20 px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors justify-center"
                          >
                            <MessageSquarePlus className="w-3.5 h-3.5" /> Address
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {filteredMarkers.verify_worthy.length > 0 && (
                    <div className="mt-4 flex justify-end border-t border-border pt-4">
                      <button
                        onClick={() => onAddressAllClaims && onAddressAllClaims(filteredMarkers.verify_worthy)}
                        className="px-4 py-2 bg-orange-50 dark:bg-marker-verify/20 hover:bg-orange-100 dark:hover:bg-marker-verify/30 text-orange-700 dark:text-marker-verify text-sm font-semibold rounded-xl flex items-center gap-2 transition-colors border border-orange-200 dark:border-transparent"
                      >
                        <MessageSquarePlus className="w-4 h-4" /> Address verify-worthy items
                      </button>
                    </div>
                  )}
                </div>
              )}

              {assumeCount > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-[12px] font-bold text-blue-600 dark:text-marker-assumption mb-3 uppercase tracking-widest">
                    <HelpCircle className="w-4 h-4" /> Unstated Assumptions
                  </h4>
                  <ul className="space-y-2">
                    {filteredMarkers.assumptions.map((item, i) => (
                      <li key={i} className="text-gray-700 dark:text-gray-300 text-sm flex items-start gap-3">
                        <span className="text-blue-500 mt-0.5">•</span>
                        <span className="leading-relaxed">{item.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {missingCount > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-[12px] font-bold text-gray-500 dark:text-marker-missing mb-3 uppercase tracking-widest">
                    <FileQuestion className="w-4 h-4" /> Missing Information
                  </h4>
                  <ul className="space-y-2">
                    {filteredMarkers.missing_info.map((item, i) => (
                      <li key={i} className="text-gray-700 dark:text-gray-300 text-sm flex items-start gap-3">
                        <span className="text-gray-400 mt-0.5">•</span>
                        <span className="leading-relaxed">{item.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
