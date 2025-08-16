import React, { useState, useEffect, useRef } from 'react';

interface PerformanceMetricsProps {
  operationName: string;
  isActive: boolean;
  color?: string;
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ 
  operationName, 
  isActive, 
  color = '#4CAF50' 
}) => {
  const [executionTime, setExecutionTime] = useState<number>(0);
  const [executionCount, setExecutionCount] = useState<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isActive) {
      startTimeRef.current = performance.now();
      setExecutionCount(prev => prev + 1);
    }
  }, [isActive]);

  useEffect(() => {
    if (isActive && startTimeRef.current) {
      const endTime = performance.now();
      const duration = endTime - startTimeRef.current;
      setExecutionTime(duration);
    }
  });

  if (!isActive && executionCount === 0) return null;

  return (
    <div style={{
      padding: '8px 12px',
      background: `${color}20`,
      border: `1px solid ${color}`,
      borderRadius: '6px',
      fontSize: '12px',
      marginTop: '8px'
    }}>
      <div style={{ color: color, fontWeight: 'bold' }}>
        {operationName}
      </div>
      <div style={{ color: '#666', marginTop: '2px' }}>
        Виконань: {executionCount} | 
        Час: {executionTime.toFixed(2)}ms
        {isActive && <span style={{ color: color }}> ⚡ Виконується...</span>}
      </div>
    </div>
  );
};

export default PerformanceMetrics;
