import React, { useRef, useEffect } from 'react';

interface RenderCounterProps {
  name: string;
  color?: string;
  onRender?: () => void;
}

const RenderCounter: React.FC<RenderCounterProps> = ({ name, color = '#2196F3', onRender }) => {
  const renderCount = useRef(0);
  const lastRenderTime = useRef<number>(Date.now());

  useEffect(() => {
    renderCount.current += 1;
    lastRenderTime.current = Date.now();
    onRender?.();
  });

  return (
    <div style={{
      position: 'absolute',
      top: '8px',
      right: '8px',
      background: color,
      color: 'white',
      padding: '4px 8px',
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: 'bold',
      zIndex: 10,
      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
    }}>
      {name}: {renderCount.current} рендерів
    </div>
  );
};

export default RenderCounter;
