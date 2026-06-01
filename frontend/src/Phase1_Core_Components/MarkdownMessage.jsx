import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { MarkerTooltip } from './MarkerTooltip';
import { useLensStore } from '../Phase2_State_Management/useLensStore';
import { cn } from '../Phase2_State_Management/utils';

export function MarkdownMessage({ content, lensEnabled, lensMarkers }) {
  const { stakesLevel } = useLensStore();
  
  // Inject custom HTML markers into the raw text if lens is enabled
  const processedContent = useMemo(() => {
    if (!lensEnabled || !lensMarkers || !content) return content;
    
    const level = stakesLevel?.toLowerCase() || 'medium';
    if (level === 'low') return content; // Low stakes = no markers
    const maxVerify = level === 'high' ? 3 : 2;
    
    // Split by code blocks to avoid injecting HTML into code blocks which will break react-markdown
    const parts = content.split(/(```[\s\S]*?```)/g);
    
    const inject = (textFragment, items, type, max = Infinity) => {
      if (!items) return textFragment;
      let res = textFragment;
      const limitedItems = items.slice(0, max);
      limitedItems.forEach(item => {
        const claimText = item.claim_text || item.description;
        if (!claimText) return;
        
        if (res.includes(claimText)) {
          const safeClaim = encodeURIComponent(claimText);
          const safeReason = encodeURIComponent(item.reason || item.description || '');
          const confidence = item.confidence_delta || 0;
          
          res = res.split(claimText).join(
            `<span class="lens-marker" data-type="${type}" data-claim="${safeClaim}" data-reason="${safeReason}" data-confidence="${confidence}">${claimText}</span>`
          );
        }
      });
      return res;
    };

    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) { // Not a code block
        let frag = parts[i];
        frag = inject(frag, lensMarkers.verify_worthy, 'verify', maxVerify);
        frag = inject(frag, lensMarkers.assumptions, 'assumption');
        frag = inject(frag, lensMarkers.missing_info, 'missing');
        parts[i] = frag;
      }
    }

    return parts.join('');
  }, [content, lensEnabled, lensMarkers, stakesLevel]);

  // Custom components for React Markdown
  const components = {
    span: ({ node, className, ...props }) => {
      if (className === 'lens-marker') {
        const type = props['data-type'];
        const claimText = decodeURIComponent(props['data-claim'] || '');
        const reason = decodeURIComponent(props['data-reason'] || '');
        const confidence = props['data-confidence'];
        
        return (
          <MarkerTooltip type={type} claimText={claimText} reason={reason} confidence={confidence}>
            {props.children}
          </MarkerTooltip>
        );
      }
      return <span className={className} {...props} />;
    },
    p: ({ children }) => <div className="mb-4 last:mb-0 leading-relaxed text-gray-800 dark:text-gray-200">{children}</div>,
    strong: ({ children }) => <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>,
    ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-1">{children}</ul>,
    ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-1">{children}</ol>,
    li: ({ children }) => <li>{children}</li>,
    h1: ({ children }) => <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 mt-6 tracking-tight">{children}</h1>,
    h2: ({ children }) => <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 mt-5 tracking-tight">{children}</h2>,
    h3: ({ children }) => <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 mt-4 tracking-tight">{children}</h3>,
    code: ({ node, inline, className, children, ...props }) => {
      const match = /language-(\w+)/.exec(className || '');
      
      if (inline) {
        return (
          <code className="px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 font-mono text-[13px]" {...props}>
            {children}
          </code>
        );
      }

      // Code Block Handling
      const codeString = String(children).replace(/\n$/, '');
      const lines = codeString.split('\n');

      const renderLine = (line, i) => {
        let marker = null;
        let type = null;
        
        if (lensEnabled && lensMarkers) {
            const checkMarker = (list, mType) => {
                return list?.find(m => line.includes(m.claim_text || m.description));
            };
            const verify = checkMarker(lensMarkers.verify_worthy, 'verify');
            if (verify) { marker = verify; type = 'verify'; }
            else {
                const assume = checkMarker(lensMarkers.assumptions, 'assumption');
                if (assume) { marker = assume; type = 'assumption'; }
                else {
                    const missing = checkMarker(lensMarkers.missing_info, 'missing');
                    if (missing) { marker = missing; type = 'missing'; }
                }
            }
        }
        
        const typeStyles = {
            verify: "bg-[#fff7ed] dark:bg-orange-500/10 border-marker-verify",
            assumption: "bg-[#eff6ff] dark:bg-blue-500/10 border-marker-assumption",
            missing: "bg-gray-100 dark:bg-gray-500/10 border-marker-missing"
        };
        
        return (
            <div key={i} className={cn("flex w-full items-start border-l-[3px]", marker ? typeStyles[type] : "border-transparent hover:bg-black/5 dark:hover:bg-white/5")}>
                {/* Marker Column */}
                <div className="w-8 shrink-0 flex items-center justify-center pt-[5px] select-none">
                    {marker && (
                        <MarkerTooltip type={type} claimText={marker.claim_text} reason={marker.reason || marker.description} confidence={marker.confidence_delta}>
                            <span className="sr-only">marker</span>
                        </MarkerTooltip>
                    )}
                </div>
                {/* Code Column */}
                <div className="flex-1 whitespace-pre-wrap py-0.5 pl-2 pr-4 min-w-0 break-words">{line || ' '}</div>
            </div>
        );
      };

      return (
        <div className="rounded-xl bg-[#F9F9F9] dark:bg-[#1e1e1e] border border-border overflow-hidden mb-5 shadow-sm mt-3 py-2">
          <div className="flex flex-col text-[13px] font-mono text-gray-800 dark:text-gray-300 leading-relaxed overflow-x-auto w-full">
            <div className="min-w-fit">
              {lines.map(renderLine)}
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="markdown-body font-sans text-[15px]">
      <ReactMarkdown 
        rehypePlugins={[rehypeRaw]}
        components={components}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
}
