import React, { useState, useMemo, useCallback, memo } from 'react';
import RenderCounter from './RenderCounter';
import PerformanceMetrics from './PerformanceMetrics';

// Тяжка функція для імітації складних обчислень
const heavyComputation = (items: number[], multiplier: number): number[] => {
  console.log(`⏳ Виконання важких обчислень для ${items.length} елементів`);
  const start = performance.now();
  
  // Імітація складної обробки
  let result = items.map(item => {
    let value = item;
    for (let i = 0; i < 10000; i++) {
      value = Math.sqrt(value * multiplier + i) % 1000;
    }
    return Math.floor(value);
  });
  
  const end = performance.now();
  console.log(`⏱️ Обчислення зайняли: ${(end - start).toFixed(2)}ms`);
  return result;
};

// Компонент БЕЗ мемоізації
const WithoutMemoization = ({ data, multiplier, onResult }: {
  data: number[];
  multiplier: number;
  onResult: (result: number[]) => void;
}) => {
  const [processedData, setProcessedData] = useState<number[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);
  const [executionTime, setExecutionTime] = useState(0);
  
  console.log('🔴 WithoutMemoization - рендер (БЕЗ мемоізації)');
  
  // БЕЗ useMemo - обчислення виконуються при кожній зміні data або multiplier
  React.useEffect(() => {
    setIsCalculating(true);
    const start = performance.now();
    
    // Виконуємо обчислення кожного разу
    const result = heavyComputation(data, multiplier);
    const end = performance.now();
    
    setProcessedData(result);
    setExecutionTime(end - start);
    setTimeout(() => {
      setIsCalculating(false);
      onResult(result);
    }, 100);
  }, [data, multiplier, onResult]);
  
  // БЕЗ useMemo - фільтрація виконується при кожному рендері
  const evenNumbers = processedData.filter(num => num % 2 === 0);
  const oddNumbers = processedData.filter(num => num % 2 !== 0);
  
  // БЕЗ useMemo - статистика перераховується при кожному рендері
  const statistics = {
    total: processedData.length,
    even: evenNumbers.length,
    odd: oddNumbers.length,
    average: processedData.length > 0 ? processedData.reduce((sum, num) => sum + num, 0) / processedData.length : 0,
    max: processedData.length > 0 ? Math.max(...processedData) : 0,
    min: processedData.length > 0 ? Math.min(...processedData) : 0
  };

  return (
    <div style={{ 
      padding: '15px', 
      border: '2px solid #f44336', 
      borderRadius: '8px', 
      backgroundColor: '#ffebee',
      position: 'relative'
    }}>
      <RenderCounter name="БЕЗ МЕМО" color="#f44336" />
      <h3 style={{ color: '#f44336', marginTop: '20px' }}>❌ БЕЗ МЕМОІЗАЦІЇ</h3>
      <PerformanceMetrics 
        operationName="Важкі обчислення БЕЗ мемоізації" 
        isActive={isCalculating}
        color="#f44336"
      />
      <div style={{ 
        marginTop: '10px',
        padding: '8px',
        backgroundColor: '#ffcdd2',
        borderRadius: '4px',
        fontSize: '14px'
      }}>
        ⏱️ Час виконання: <strong>{executionTime.toFixed(2)}ms</strong>
      </div>
      <div style={{ fontSize: '14px', marginTop: '10px' }}>
        <p>📊 <strong>Статистика:</strong></p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          <div>Всього: {statistics.total}</div>
          <div>Парних: {statistics.even}</div>
          <div>Непарних: {statistics.odd}</div>
          <div>Середнє: {statistics.average.toFixed(2)}</div>
          <div>Максимум: {statistics.max}</div>
          <div>Мінімум: {statistics.min}</div>
        </div>
        <p style={{ marginTop: '10px', color: '#666' }}>
          🔄 Всі обчислення виконуються при кожному рендері компонента
        </p>
      </div>
    </div>
  );
};

// Компонент З мемоізацією
const WithMemoization = memo(({ data, multiplier, onResult }: {
  data: number[];
  multiplier: number;
  onResult: (result: number[]) => void;
}) => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [isCalculatingStats, setIsCalculatingStats] = useState(false);
  const [executionTimes, setExecutionTimes] = useState({
    computation: 0,
    filtering: 0,
    statistics: 0
  });
  
  console.log('🟢 WithMemoization - рендер');
  
  // З useMemo - обчислення кешуються та виконуються тільки при зміні залежностей
  const processedData = useMemo(() => {
    setIsCalculating(true);
    const start = performance.now();
    const result = heavyComputation(data, multiplier);
    const end = performance.now();
    
    setExecutionTimes(prev => ({ ...prev, computation: end - start }));
    setTimeout(() => setIsCalculating(false), 100);
    return result;
  }, [data, multiplier]);
  
  // З useMemo - фільтрація виконується тільки при зміні processedData
  const evenNumbers = useMemo(() => {
    setIsFiltering(true);
    console.log('🔍 Фільтрація парних чисел');
    const start = performance.now();
    const result = processedData.filter(num => num % 2 === 0);
    const end = performance.now();
    
    setExecutionTimes(prev => ({ ...prev, filtering: end - start }));
    setTimeout(() => setIsFiltering(false), 100);
    return result;
  }, [processedData]);
  
  const oddNumbers = useMemo(() => {
    console.log('🔍 Фільтрація непарних чисел');
    return processedData.filter(num => num % 2 !== 0);
  }, [processedData]);
  
  // З useMemo - статистика перераховується тільки при зміні processedData
  const statistics = useMemo(() => {
    setIsCalculatingStats(true);
    console.log('📈 Розрахунок статистики');
    const start = performance.now();
    
    const stats = {
      total: processedData.length,
      even: evenNumbers.length,
      odd: oddNumbers.length,
      average: processedData.reduce((sum, num) => sum + num, 0) / processedData.length,
      max: Math.max(...processedData),
      min: Math.min(...processedData)
    };
    
    const end = performance.now();
    setExecutionTimes(prev => ({ ...prev, statistics: end - start }));
    setTimeout(() => setIsCalculatingStats(false), 100);
    return stats;
  }, [processedData, evenNumbers, oddNumbers]);

  // useCallback для мемоізації ефекту
  const memoizedOnResult = useCallback(() => {
    onResult(processedData);
  }, [processedData, onResult]);

  React.useEffect(() => {
    memoizedOnResult();
  }, [memoizedOnResult]);

  return (
    <div style={{ 
      padding: '15px', 
      border: '2px solid #4caf50', 
      borderRadius: '8px', 
      backgroundColor: '#e8f5e8',
      position: 'relative'
    }}>
      <RenderCounter name="С МЕМО" color="#4caf50" />
      <h3 style={{ color: '#4caf50', marginTop: '20px' }}>✅ З МЕМОІЗАЦІЄЮ</h3>
      
      <PerformanceMetrics 
        operationName="Важкі обчислення З мемоізацією" 
        isActive={isCalculating}
        color="#4caf50"
      />
      
      <div style={{ marginTop: '8px' }}>
        <PerformanceMetrics 
          operationName="Фільтрація даних" 
          isActive={isFiltering}
          color="#2196f3"
        />
      </div>
      
      <div style={{ marginTop: '8px' }}>
        <PerformanceMetrics 
          operationName="Розрахунок статистики" 
          isActive={isCalculatingStats}
          color="#ff9800"
        />
      </div>
      
      <div style={{ 
        marginTop: '10px',
        padding: '8px',
        backgroundColor: '#c8e6c9',
        borderRadius: '4px',
        fontSize: '12px'
      }}>
        ⏱️ Часи виконання:<br/>
        • Обчислення: <strong>{executionTimes.computation.toFixed(2)}ms</strong><br/>
        • Фільтрація: <strong>{executionTimes.filtering.toFixed(2)}ms</strong><br/>
        • Статистика: <strong>{executionTimes.statistics.toFixed(2)}ms</strong>
      </div>
      
      <div style={{ fontSize: '14px', marginTop: '10px' }}>
        <p>📊 <strong>Статистика:</strong></p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          <div>Всього: {statistics.total}</div>
          <div>Парних: {statistics.even}</div>
          <div>Непарних: {statistics.odd}</div>
          <div>Середнє: {statistics.average.toFixed(2)}</div>
          <div>Максимум: {statistics.max}</div>
          <div>Мінімум: {statistics.min}</div>
        </div>
        <p style={{ marginTop: '10px', color: '#666' }}>
          ⚡ Обчислення кешуються і виконуються тільки при зміні залежностей
        </p>
      </div>
    </div>
  );
});

// Дочірній компонент для демонстрації впливу useCallback
const ActionButton = memo(({ onClick, label, color }: {
  onClick: () => void;
  label: string;
  color: string;
}) => {
  const [clickCount, setClickCount] = useState(0);
  const renderCountRef = React.useRef(0);
  renderCountRef.current += 1;
  
  console.log(`🔘 Рендер кнопки: ${label}`);
  
  const handleClick = () => {
    setClickCount(prev => prev + 1);
    onClick();
  };
  
  return (
    <div style={{ position: 'relative', display: 'inline-block', margin: '4px' }}>
      <button
        onClick={handleClick}
        style={{
          padding: '8px 16px',
          backgroundColor: color,
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        {label}
      </button>
      <div style={{
        position: 'absolute',
        top: '-8px',
        right: '-8px',
        background: '#ff4081',
        color: 'white',
        borderRadius: '50%',
        width: '16px',
        height: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '10px',
        fontWeight: 'bold'
      }}>
        {renderCountRef.current}
      </div>
      {clickCount > 0 && (
        <div style={{
          position: 'absolute',
          bottom: '-18px',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '10px',
          color: '#666',
          whiteSpace: 'nowrap'
        }}>
          Кликов: {clickCount}
        </div>
      )}
    </div>
  );
});

// Компонент для вимірювання продуктивності
const PerformanceComparison: React.FC = () => {
  const [dataSize, setDataSize] = useState(1000);
  const [multiplier, setMultiplier] = useState(2);
  const [triggerRerender, setTriggerRerender] = useState(0);
  const [results, setResults] = useState<{ with: number[], without: number[] }>({ 
    with: [], 
    without: [] 
  });
  const [totalOperations, setTotalOperations] = useState({
    withMemo: 0,
    withoutMemo: 0,
    buttonClicks: 0
  });

  // Генерація даних
  const data = useMemo(() => {
    console.log(`🎲 Генерація ${dataSize} випадкових чисел`);
    return Array.from({ length: dataSize }, () => Math.floor(Math.random() * 1000));
  }, [dataSize]);

  // Функції БЕЗ useCallback (створюються заново при кожному рендері)
  const handleWithoutMemoResult = useCallback((result: number[]) => {
    setResults(prev => ({ ...prev, without: result }));
    setTotalOperations(prev => ({ ...prev, withoutMemo: prev.withoutMemo + 1 }));
  }, []);

  const handleSizeChangeWithoutCallback = () => {
    setDataSize(prev => prev === 1000 ? 2000 : 1000);
    setTotalOperations(prev => ({ ...prev, buttonClicks: prev.buttonClicks + 1 }));
  };

  const handleMultiplierChangeWithoutCallback = () => {
    setMultiplier(prev => prev === 2 ? 3 : 2);
    setTotalOperations(prev => ({ ...prev, buttonClicks: prev.buttonClicks + 1 }));
  };

  // Функції З useCallback (мемоізуються)
  const handleWithMemoResult = useCallback((result: number[]) => {
    setResults(prev => ({ ...prev, with: result }));
    setTotalOperations(prev => ({ ...prev, withMemo: prev.withMemo + 1 }));
  }, []);

  const handleSizeChangeWithCallback = useCallback(() => {
    setDataSize(prev => prev === 1000 ? 2000 : 1000);
    setTotalOperations(prev => ({ ...prev, buttonClicks: prev.buttonClicks + 1 }));
  }, []);

  const handleMultiplierChangeWithCallback = useCallback(() => {
    setMultiplier(prev => prev === 2 ? 3 : 2);
    setTotalOperations(prev => ({ ...prev, buttonClicks: prev.buttonClicks + 1 }));
  }, []);

  const handleTriggerRerender = useCallback(() => {
    setTriggerRerender(prev => prev + 1);
    setTotalOperations(prev => ({ ...prev, buttonClicks: prev.buttonClicks + 1 }));
  }, []);

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Порівняння продуктивності: З мемоізацією vs Без мемоізації</h1>
      
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        backgroundColor: '#f0f8ff', 
        borderRadius: '8px' 
      }}>
        <h3>🎛️ Керування</h3>
        <p><strong>Розмір даних:</strong> {dataSize} елементів | <strong>Множник:</strong> {multiplier} | <strong>Ререндери:</strong> {triggerRerender}</p>
        
        <div style={{ marginTop: '10px' }}>
          <ActionButton
            onClick={handleSizeChangeWithoutCallback}
            label="Змінити розмір (БЕЗ useCallback)"
            color="#f44336"
          />
          <ActionButton
            onClick={handleSizeChangeWithCallback}
            label="Змінити розмір (З useCallback)"
            color="#4caf50"
          />
          <ActionButton
            onClick={handleMultiplierChangeWithoutCallback}
            label="Змінити множник (БЕЗ useCallback)"
            color="#ff9800"
          />
          <ActionButton
            onClick={handleMultiplierChangeWithCallback}
            label="Змінити множник (З useCallback)"
            color="#2196f3"
          />
          <ActionButton
            onClick={handleTriggerRerender}
            label="Примусовий ререндер"
            color="#9c27b0"
          />
        </div>
      </div>

      {/* Панель загальних метрик */}
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        backgroundColor: '#fff9c4', 
        borderRadius: '8px',
        border: '1px solid #fbc02d'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#f57f17' }}>📊 Загальні метрики продуктивності</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            textAlign: 'center',
            border: '1px solid #ddd'
          }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f44336' }}>
              {totalOperations.withoutMemo}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>Операцій БЕЗ мемо</div>
          </div>
          
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            textAlign: 'center',
            border: '1px solid #ddd'
          }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4caf50' }}>
              {totalOperations.withMemo}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>Операцій З мемо</div>
          </div>
          
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            textAlign: 'center',
            border: '1px solid #ddd'
          }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2196f3' }}>
              {totalOperations.buttonClicks}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>Натискань кнопок</div>
          </div>
          
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            textAlign: 'center',
            border: '1px solid #ddd'
          }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#9c27b0' }}>
              {Math.round(((totalOperations.withoutMemo - totalOperations.withMemo) / Math.max(totalOperations.withoutMemo, 1)) * 100)}%
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>Економія операцій</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <WithoutMemoization 
          data={data}
          multiplier={multiplier}
          onResult={handleWithoutMemoResult}
        />
        <WithMemoization 
          data={data}
          multiplier={multiplier}
          onResult={handleWithMemoResult}
        />
      </div>

      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        backgroundColor: '#fff9c4', 
        borderRadius: '8px' 
      }}>
        <h3>🔍 Що спостерігати:</h3>
        <ul style={{ fontSize: '14px', lineHeight: '1.6' }}>
          <li>
            <strong>Відкрийте DevTools Console</strong> - ви побачите коли виконуються обчислення
          </li>
          <li>
            <strong>Натисніть "Примусовий ререндер"</strong> - компонент БЕЗ мемоізації виконає всі обчислення заново, а З мемоізацією використає кешовані результати
          </li>
          <li>
            <strong>Змініть розмір або множник</strong> - обидва компоненти виконають обчислення, але тільки мемоізований компонент запам'ятає результат
          </li>
          <li>
            <strong>Зверніть увагу на кнопки</strong> - кнопки з useCallback не перерендеряться без потреби
          </li>
          <li>
            <strong>Час виконання</strong> - в консолі показується час виконання обчислень
          </li>
        </ul>
      </div>

      {(results.with.length > 0 || results.without.length > 0) && (
        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          backgroundColor: '#f3e5f5', 
          borderRadius: '8px' 
        }}>
          <h3>📊 Результати обробки:</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '14px' }}>
            <div>
              <h4 style={{ color: '#f44336' }}>БЕЗ мемоізації:</h4>
              <p>Перших 10 елементів: {results.without.slice(0, 10).join(', ')}...</p>
              <p>Всього оброблено: {results.without.length} елементів</p>
            </div>
            <div>
              <h4 style={{ color: '#4caf50' }}>З мемоізацією:</h4>
              <p>Перших 10 елементів: {results.with.slice(0, 10).join(', ')}...</p>
              <p>Всього оброблено: {results.with.length} елементів</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceComparison;
