import React, { useState, useEffect, useRef } from 'react';
import { StakesPill } from './Phase1_Core_Components/StakesPill';
import { LensPanel } from './Phase1_Core_Components/LensPanel';
import { MarkdownMessage } from './Phase1_Core_Components/MarkdownMessage';
import { Bot, User, ZapOff, Send, Eye, Plus, FileText, Settings, AlertCircle } from 'lucide-react';
import { useLensStore } from './Phase2_State_Management/useLensStore';
import { useChatStore } from './Phase2_State_Management/useChatStore';
import { useChatStream } from './Phase3_Streaming/useChatStream';
import { VerifyModal } from './Phase4_Action_Handlers/VerifyModal';
import { cn } from './Phase2_State_Management/utils';

function App() {
  const [pillOpen, setPillOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [verifyModalClaim, setVerifyModalClaim] = useState(null);
  const [activeStep, setActiveStep] = useState(1);
  
  // Zustand State
  const { lensEnabled, toggleLens, stakesLevel, lensStatus, lensMarkers } = useLensStore();
  const { messages, isStreaming } = useChatStore();
  
  // Custom Hook for SSE
  const { sendMessage } = useChatStream();

  // Auto-scroll to bottom
  const messagesEndRef = useRef(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, lensStatus]);

  // Keyboard Shortcut Listener (Cmd/Ctrl + Shift + L)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        toggleLens();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleLens]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;
    sendMessage(inputValue);
    setInputValue('');
  };

  const handleAddressClaim = (claimText) => {
    if (isStreaming) return;
    const prompt = `Please review and fix this flagged item: "${claimText}"`;
    sendMessage(prompt);
  };

  const handleAddressAllClaims = (claims) => {
    if (isStreaming || !claims || claims.length === 0) return;
    const items = claims.map(c => `- ${c.claim_text}`).join('\n');
    const prompt = `Please fix these flagged items:\n${items}`;
    sendMessage(prompt);
  };

  const handleStakesChange = async (newLevel) => {
    if (newLevel.toLowerCase() === 'high' && lensStatus === 'complete' && messages.length > 0) {
       const userMsg = [...messages].reverse().find(m => m.role === 'user')?.content;
       const aiMsg = [...messages].reverse().find(m => m.role === 'assistant')?.content;
       if (!userMsg || !aiMsg) return;
       
       useLensStore.getState().setLensStatus('analyzing');
       try {
         const API_URL = import.meta.env.VITE_API_URL || '';
         const res = await fetch(`${API_URL}/api/v1/generation/re-evaluate-stakes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               prompt: userMsg,
               generated_text: aiMsg,
               new_stakes_level: newLevel
            })
         });
         const data = await res.json();
         useLensStore.getState().setLensMarkers(data);
         useLensStore.getState().setLensStatus('complete');
       } catch(e) {
         console.error(e);
         useLensStore.getState().setLensStatus('failed');
       }
    }
  };

  return (
    <div className="h-screen w-full bg-background text-gray-100 flex overflow-hidden font-sans">
      
      {/* 1. Left Sidebar */}
      <div className="w-64 bg-sidebar border-r border-border flex flex-col shrink-0">
        <div className="p-4 border-b border-border flex items-center gap-2">
           <span className="p-1 bg-orange-500 rounded text-white"><Eye className="w-4 h-4"/></span>
           <span className="font-semibold text-lg text-gray-800 dark:text-gray-100">Claude</span>
        </div>
        <div className="p-4">
          <button className="w-full flex items-center justify-center gap-2 bg-[#1e1e1e] hover:bg-[#2d2d2d] text-white py-2 rounded-lg transition-colors text-sm font-medium">
            <Plus className="w-4 h-4" /> New chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 pt-2">
          <div className="text-xs font-semibold text-gray-400 mb-3 tracking-wider">RECENTS</div>
          <div className="space-y-1">
             <div className="p-2 bg-orange-400/20 text-orange-600 rounded-lg text-sm truncate border border-orange-400/30 font-medium">FastAPI + React build...</div>
             <div className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-sm truncate flex items-center gap-2 text-gray-500 cursor-pointer"><FileText className="w-4 h-4" /> Resume rewrite</div>
             <div className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-sm truncate flex items-center gap-2 text-gray-500 cursor-pointer"><FileText className="w-4 h-4" /> Q4 planning notes</div>
          </div>
        </div>
        
        {/* Confidence Lens Toggle inside sidebar */}
        <div className="p-4 border-t border-border mt-auto">
          <div className="bg-surface p-3 rounded-xl border border-border shadow-sm">
            <div className="flex justify-between items-center mb-2">
               <div className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-gray-100">
                 <span className="text-orange-500"><Eye className="w-4 h-4"/></span> Confidence Lens
               </div>
               <button onClick={toggleLens} className={cn("w-10 h-6 rounded-full transition-colors relative shadow-inner", lensEnabled ? "bg-orange-600" : "bg-gray-300 dark:bg-gray-700")}>
                 <span className={cn("absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow", lensEnabled ? "translate-x-4" : "")} />
               </button>
            </div>
            <p className="text-[11px] text-gray-500 leading-tight">Shows what to verify, what was assumed, and what's missing.</p>
          </div>
          <div className="mt-4 flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm hover:text-gray-900 dark:hover:text-gray-200 cursor-pointer">
            <Settings className="w-4 h-4" /> Settings
          </div>
        </div>
      </div>

      {/* 2. Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-background relative">
        <main className="flex-1 overflow-y-auto p-8 flex flex-col items-center">
          <div className="w-full max-w-3xl space-y-8 pb-10">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-400 mt-20">
                How can I help you today?
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isLastMsg = idx === messages.length - 1;
                const isAI = msg.role === 'assistant';

                if (!isAI) {
                  return (
                    <div key={idx} className="flex gap-4 items-start">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0 text-sm">K</div>
                      <div className="flex-1 min-w-0 pt-1">
                        <div className="text-[15px] text-gray-800 dark:text-gray-200">{msg.content}</div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={idx} className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center shrink-0">
                      <Eye className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      {/* AI Stakes Pill Placement */}
                      {isLastMsg && lensEnabled && stakesLevel?.toLowerCase() !== 'none' && (
                        <div className="mb-4">
                          <StakesPill level={stakesLevel} isOpen={pillOpen} onClick={() => setPillOpen(!pillOpen)} onStakesChange={handleStakesChange} />
                        </div>
                      )}
                      
                      {/* Amber Banner for High Stakes */}
                      {isLastMsg && lensEnabled && stakesLevel?.toLowerCase() === 'high' && lensStatus === 'complete' && lensMarkers?.verify_worthy?.length > 0 && (
                        <div className="mb-4 p-3 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 text-sm flex items-start gap-2 shadow-sm">
                          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-orange-600" />
                          <div>
                            <strong>This looks more certain than it is.</strong> The code is clean and complete-looking, but {Math.min(lensMarkers.verify_worthy.length, 3)} claims below carry real risk in production. Polish ≠ correctness.
                          </div>
                        </div>
                      )}
                      
                      <div className="text-gray-800 dark:text-gray-200 leading-relaxed text-[15px]">
                        <MarkdownMessage 
                          content={msg.content || (isStreaming ? '...' : '')} 
                          lensEnabled={isLastMsg ? lensEnabled : false} 
                          lensMarkers={isLastMsg ? lensMarkers : null} 
                        />
                      </div>

                      {/* Lens Panel appended only on the very last AI message */}
                      {isLastMsg && lensEnabled && (lensStatus === 'analyzing' || lensStatus === 'complete') && (
                        <div id="lens-panel-container" className="mt-6">
                          {lensStatus === 'analyzing' ? (
                            <div className="bg-white dark:bg-surface border border-border p-3 rounded-xl flex items-center justify-center text-[13px] text-gray-500 font-medium animate-pulse shadow-sm">
                              Confidence Lens is analyzing...
                            </div>
                          ) : stakesLevel?.toLowerCase() === 'none' ? null : stakesLevel?.toLowerCase() === 'low' ? (
                            <div className="mt-2 text-[13px] text-gray-400">
                               ○ Lens skipped — low-stakes prompt, no annotations added
                            </div>
                          ) : (
                            <LensPanel 
                              markers={lensMarkers} 
                              autoExpand={stakesLevel?.toLowerCase() === 'high'} 
                              onAddressClaim={handleAddressClaim}
                              onAddressAllClaims={handleAddressAllClaims}
                              onVerifyClaim={setVerifyModalClaim}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Input Form */}
        <div className="p-4 flex justify-center w-full bg-background shrink-0">
          <div className="w-full max-w-3xl relative">
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Reply to Claude..."
                className="w-full bg-surface border border-border shadow-sm rounded-2xl px-5 py-4 pr-12 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300"
                disabled={isStreaming}
              />
              <button 
                type="submit"
                disabled={isStreaming || !inputValue.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            {lensEnabled && (
              <div className="text-[10px] text-gray-400 mt-2 text-center">
                Confidence Lens is on · ⌘ ⇧ L to toggle
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Right Legend Panel (Prototype Walkthrough) */}
      <div className="w-80 bg-sidebar border-l border-border flex flex-col shrink-0 p-6 overflow-y-auto">
         <h2 className="font-bold text-[15px] mb-1 text-gray-800 dark:text-gray-100 tracking-tight">Prototype walkthrough</h2>
         <p className="text-[13px] text-gray-500 mb-8 leading-relaxed">Click through the steps to see how Confidence Lens works.</p>
         
         {/* Legend items as Accordion */}
         <div className="space-y-3 mb-10">
            {[
              { 
                id: 1, 
                title: "Stakes detected & shown", 
                content: "Before generating, Claude classifies the task. \"Client demo on Monday\" + production code patterns → high stakes. Crucially, the pill is correctable — try clicking it.",
                color: "blue"
              },
              { 
                id: 2, 
                title: "Selective markers, not blanket warnings", 
                content: "Inline dots flag only 2-3 claims worth verifying — never the whole response. This is the fix for the 75% of users who ignore \"I might be wrong\" hedging. Hover any dot.",
                color: "orange"
              },
              { 
                id: 3, 
                title: "Three distinct marker types", 
                content: "Confidence Lens differentiates between verifiable claims, unstated assumptions, and missing information, reducing cognitive overload.",
                color: "gray"
              },
              { 
                id: 4, 
                title: "Reasoning is one click away", 
                content: "You can click on the Verify button or use the Address feature to instantly have Claude fix the flagged issues.",
                color: "gray"
              }
            ].map(step => {
              const isActive = activeStep === step.id;
              
              let baseColor = "gray";
              if (isActive && step.color === "blue") baseColor = "blue";
              if (isActive && step.color === "orange") baseColor = "orange";

              const colorMap = {
                blue: "bg-blue-50/50 text-gray-800 border-blue-100",
                orange: "bg-white dark:bg-surface text-gray-800 dark:text-gray-200 border-orange-200 shadow-sm",
                gray: "bg-gray-50/50 text-gray-500 border-gray-100"
              };

              const badgeMap = {
                blue: "bg-blue-500 text-white",
                orange: "bg-orange-500 text-white",
                gray: "bg-gray-400 text-white"
              };

              return (
                <div 
                  key={step.id}
                  onClick={() => setActiveStep(step.id)}
                  className={cn("p-3.5 rounded-xl border flex flex-col gap-2 transition-colors cursor-pointer hover:border-gray-300", colorMap[baseColor] || colorMap.gray)}
                >
                  <div className={cn("flex gap-3 items-center text-[13px]", isActive ? "font-semibold text-gray-800 dark:text-gray-200" : "font-medium text-gray-500")}>
                     <span className={cn("w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors", badgeMap[baseColor] || badgeMap.gray)}>{step.id}</span> 
                     {step.title}
                  </div>
                  {isActive && (
                    <p className="text-[12px] text-gray-500 pl-8 leading-relaxed">
                      {step.content}
                    </p>
                  )}
                </div>
              );
            })}
         </div>

         <h3 className="text-[11px] font-bold text-gray-400 tracking-widest mb-4 uppercase">Marker Types</h3>
         <div className="space-y-5">
            <div>
               <div className="flex items-center gap-2 font-semibold text-[13px] text-gray-800 dark:text-gray-200 mb-1">
                 <span className="w-2 h-2 rounded-full bg-marker-verify ring-4 ring-marker-verify/20"></span> Worth verifying
               </div>
               <p className="text-[12px] text-gray-500 pl-4 leading-relaxed">Highest-impact claims, ranked by confidence × stakes.</p>
            </div>
            <div>
               <div className="flex items-center gap-2 font-semibold text-[13px] text-gray-800 dark:text-gray-200 mb-1">
                 <span className="w-2 h-2 rounded-full bg-marker-assumption ring-4 ring-marker-assumption/20"></span> Assumptions
               </div>
               <p className="text-[12px] text-gray-500 pl-4 leading-relaxed">Claude's unstated inferences (versions, defaults, conventions).</p>
            </div>
            <div>
               <div className="flex items-center gap-2 font-semibold text-[13px] text-gray-800 dark:text-gray-200 mb-1">
                 <span className="w-2 h-2 rounded-full bg-marker-missing ring-4 ring-marker-missing/20"></span> Missing context
               </div>
               <p className="text-[12px] text-gray-500 pl-4 leading-relaxed">Information Claude didn't have but would have changed the answer.</p>
            </div>
         </div>
      </div>

      {/* Verification Modal */}
      <VerifyModal 
        isOpen={!!verifyModalClaim} 
        onClose={() => setVerifyModalClaim(null)} 
        claimText={verifyModalClaim} 
      />

    </div>
  );
}

export default App;
