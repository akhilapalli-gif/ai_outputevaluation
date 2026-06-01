import { useState, useCallback } from 'react';
import { useChatStore } from '../Phase2_State_Management/useChatStore';
import { useLensStore } from '../Phase2_State_Management/useLensStore';

export function useChatStream() {
  const { addMessage, updateLastMessage, setStreaming } = useChatStore();
  const { setLensStatus, setLensMarkers, lensEnabled, setStakesLevel } = useLensStore();
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (prompt) => {
    // 1. Add user message
    addMessage({ role: 'user', content: prompt });
    
    // 2. Add empty AI message placeholder
    addMessage({ role: 'assistant', content: '' });
    
    setStreaming(true);
    setError(null);
    
    if (lensEnabled) {
      setLensStatus('idle'); // Reset lens status
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_URL}/api/v1/generation/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          history: [] // Simplify for now
        })
      });

      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') break;
            
            try {
              const eventData = JSON.parse(dataStr);

              if (eventData.type === 'text') {
                fullContent += eventData.content;
                updateLastMessage(fullContent);
              } 
              else if (eventData.type === 'stakes') {
                // Capitalize the first letter (high -> High)
                const level = eventData.data.stakes_level;
                const formattedLevel = level.charAt(0).toUpperCase() + level.slice(1);
                setStakesLevel(formattedLevel);
                // Also set the domain if it was provided
                if (eventData.data.domain) {
                   // We don't have a setDomain in store yet, but we could add one.
                }
              }
              else if (eventData.type === 'lens_markers') {
                setLensMarkers(eventData.data);
                setLensStatus('complete');
              }
              else if (eventData.type === 'status') {
                if (eventData.content === 'Analysing response for confidence flags...') {
                  setLensStatus('analyzing');
                }
              }
              else if (eventData.type === 'error') {
                console.error("Backend SSE Error:", eventData.content);
                // Set to error to hide analyzing state gracefully
                setLensStatus('error');
              }
            } catch (err) {
              console.error('SSE Parse error', err, dataStr);
            }
          }
        }
      }
    } catch (err) {
      console.error("Stream error:", err);
      setError(err.message);
      setLensStatus('failed');
    } finally {
      setStreaming(false);
    }
  }, [addMessage, updateLastMessage, setStreaming, setLensStatus, setLensMarkers, lensEnabled]);

  return { sendMessage, error };
}
