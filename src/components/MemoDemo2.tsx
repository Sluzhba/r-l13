import React, { useState, useMemo, useCallback, memo, useRef } from 'react';
import RenderCounter from './RenderCounter';
import PerformanceMetrics from './PerformanceMetrics';

// Складна функція для демонстрації useMemo
const expensiveCalculation = (num: number): number => {
  console.log('🔥 Виконується складне обчислення...');
  let result = 0;
  for (let i = 0; i < 1000000; i++) {
    result += num * i;
  }
  return result;
};

// Компонент без мемоізації для порівняння
const ExpensiveComponent = ({ number, onButtonClick }: { 
  number: number; 
  onButtonClick: () => void; 
}) => {
  const [isCalculating, setIsCalculating] = useState(false);
  
  React.useEffect(() => {
    setIsCalculating(true);
    const timer = setTimeout(() => setIsCalculating(false), 100);
    return () => clearTimeout(timer);
  }, [number]);

  console.log('💥 ExpensiveComponent перерендериться');
  const result = expensiveCalculation(number);

  return (
    <div style={{ padding: '10px', border: '2px solid red', margin: '10px', position: 'relative' }}>
      <RenderCounter name="БЕЗ MEMO" color="#f44336" />
      <h3>❌ БЕЗ МЕМОІЗАЦІЇ</h3>
      <p>Число: {number}</p>
      <p>Результат складного обчислення: {result}</p>
      <button onClick={onButtonClick}>Кнопка без useCallback</button>
      <PerformanceMetrics 
        operationName="Складні обчислення" 
        isActive={isCalculating}
        color="#f44336"
      />
      <div style={{ 
        marginTop: '10px', 
        padding: '8px', 
        backgroundColor: '#ffebee', 
        borderRadius: '4px',
        fontSize: '12px'
      }}>
        ⚠️ Обчислення виконуються при кожному рендері
      </div>
    </div>
  );
};

// Мемоізований компонент з React.memo
const MemoizedExpensiveComponent = memo(({ number, onButtonClick }: { 
  number: number; 
  onButtonClick: () => void; 
}) => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [wasMemoized, setWasMemoized] = useState(false);
  
  console.log('✅ MemoizedExpensiveComponent перерендериться');
  
  // Використання useMemo для складних обчислень
  const result = useMemo(() => {
    setIsCalculating(true);
    setWasMemoized(false);
    console.log('🚀 useMemo: обчислення кешується');
    const calcResult = expensiveCalculation(number);
    
    setTimeout(() => {
      setIsCalculating(false);
      setWasMemoized(true);
      setTimeout(() => setWasMemoized(false), 1500);
    }, 100);
    
    return calcResult;
  }, [number]);
  
  return (
    <div style={{ padding: '10px', border: '2px solid green', margin: '10px', position: 'relative' }}>
      <RenderCounter name="С MEMO" color="#4caf50" />
      <h3>✅ З МЕМОІЗАЦІЄЮ</h3>
      <p>Число: {number}</p>
      <p>Результат складного обчислення (useMemo): {result}</p>
      <button onClick={onButtonClick}>Кнопка з useCallback</button>
      <PerformanceMetrics 
        operationName="Мемоізовані обчислення" 
        isActive={isCalculating}
        color="#4caf50"
      />
      {wasMemoized && (
        <div style={{
          marginTop: '8px',
          padding: '8px',
          backgroundColor: '#e8f5e8',
          border: '1px solid #4caf50',
          borderRadius: '4px',
          fontSize: '12px',
          color: '#2e7d32'
        }}>
          ✨ Результат взятий з кешу useMemo!
        </div>
      )}
      <div style={{ 
        marginTop: '10px', 
        padding: '8px', 
        backgroundColor: '#e8f5e8', 
        borderRadius: '4px',
        fontSize: '12px'
      }}>
        ⚡ Перерахунок тільки при зміні залежностей
      </div>
    </div>
  );
});

// Дочірній компонент для демонстрації впливу useCallback
const ChildComponent = memo(({ onClick, title }: { 
  onClick: () => void; 
  title: string; 
}) => {
  const renderCount = useRef(0);
  renderCount.current += 1;
  
  console.log(`🔄 ${title} дочірній компонент перерендериться`);
  
  return (
    <div style={{ 
      padding: '10px', 
      border: '1px solid blue', 
      margin: '5px',
      position: 'relative',
      backgroundColor: title.includes('useCallback') ? '#e3f2fd' : '#fff3e0'
    }}>
      <div style={{
        position: 'absolute',
        top: '4px',
        right: '4px',
        background: title.includes('useCallback') ? '#2196f3' : '#ff9800',
        color: 'white',
        padding: '2px 6px',
        borderRadius: '8px',
        fontSize: '10px',
        fontWeight: 'bold'
      }}>
        {renderCount.current} рендерів
      </div>
      <h4>{title}</h4>
      <button onClick={onClick} style={{
        backgroundColor: title.includes('useCallback') ? '#2196f3' : '#ff9800',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer'
      }}>
        Клікни мене!
      </button>
      <div style={{
        fontSize: '11px',
        marginTop: '8px',
        color: '#666'
      }}>
        {title.includes('useCallback') 
          ? '✅ Функція мемоізована' 
          : '❌ Нова функція при кожному рендері'
        }
      </div>
    </div>
  );
});

const MemoDemo: React.FC = () => {
  const [count, setCount] = useState(0);
  const [number, setNumber] = useState(1);
  const [otherState, setOtherState] = useState(0);
  const [isProcessingData, setIsProcessingData] = useState(false);
  const [isFilteringData, setIsFilteringData] = useState(false);
  const [memoStats, setMemoStats] = useState({ 
    dataProcessed: 0, 
    filteredItems: 0,
    cacheHits: 0,
    totalOperations: 0
  });

  // Функція БЕЗ useCallback - створюється заново при кожному рендері
  const handleClickWithoutCallback = () => {
    console.log('Клік без useCallback');
  };

  // Функція З useCallback - мемоізується
  const handleClickWithCallback = useCallback(() => {
    console.log('Клік з useCallback');
  }, []);

  // Функція для зміни числа
  const incrementNumber = useCallback(() => {
    setNumber(prev => prev + 1);
  }, []);

  // Мемоізація масиву даних
  const processedData = useMemo(() => {
    setIsProcessingData(true);
    console.log('📊 Обробка масиву даних з useMemo');
    
    const data = Array.from({ length: number * 100 }, (_, i) => ({
      id: i,
      value: i * number,
      isEven: i % 2 === 0
    }));
    
    setMemoStats(prev => ({ 
      ...prev, 
      dataProcessed: prev.dataProcessed + 1,
      totalOperations: prev.totalOperations + 1 
    }));
    
    setTimeout(() => setIsProcessingData(false), 200);
    return data;
  }, [number]);

  // Мемоізація відфільтрованих даних
  const evenNumbers = useMemo(() => {
    setIsFilteringData(true);
    console.log('🔍 Фільтрація парних чисел з useMemo');
    
    const filtered = processedData.filter(item => item.isEven);
    
    setMemoStats(prev => ({ 
      ...prev, 
      filteredItems: prev.filteredItems + 1,
      totalOperations: prev.totalOperations + 1 
    }));
    
    setTimeout(() => setIsFilteringData(false), 150);
    return filtered;
  }, [processedData]);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Демонстрація мемоізації в React</h1>
      
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f0f0f0' }}>
        <h2>Керування станом</h2>
        <p>Лічильник: {count}</p>
        <p>Число для обчислень: {number}</p>
        <p>Інший стан: {otherState}</p>
        
        <button onClick={() => setCount(c => c + 1)} style={{ margin: '5px' }}>
          Збільшити лічильник
        </button>
        <button onClick={incrementNumber} style={{ margin: '5px' }}>
          Збільшити число
        </button>
        <button onClick={() => setOtherState(s => s + 1)} style={{ margin: '5px' }}>
          Змінити інший стан
        </button>
      </div>

      {/* Панель метрик продуктивності */}
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        backgroundColor: '#f8f9fa', 
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#495057' }}>📊 Метрики продуктивності</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            border: '1px solid #e9ecef'
          }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#007bff' }}>
              {memoStats.dataProcessed}
            </div>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Обробок даних</div>
            {isProcessingData && <div style={{ fontSize: '11px', color: '#007bff' }}>⚡ Обробка...</div>}
          </div>
          
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            border: '1px solid #e9ecef'
          }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#28a745' }}>
              {memoStats.filteredItems}
            </div>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Фільтрацій</div>
            {isFilteringData && <div style={{ fontSize: '11px', color: '#28a745' }}>⚡ Фільтрація...</div>}
          </div>
          
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            border: '1px solid #e9ecef'
          }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#17a2b8' }}>
              {memoStats.totalOperations}
            </div>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Всього операцій</div>
          </div>
          
          <div style={{ 
            padding: '10px', 
            backgroundColor: 'white', 
            borderRadius: '6px',
            border: '1px solid #e9ecef'
          }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#6f42c1' }}>
              {Math.round((memoStats.cacheHits / Math.max(memoStats.totalOperations, 1)) * 100)}%
            </div>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Ефективність кешу</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {/* Компонент без мемоізації */}
        <ExpensiveComponent 
          number={number} 
          onButtonClick={handleClickWithoutCallback} 
        />

        {/* Мемоізований компонент */}
        <MemoizedExpensiveComponent 
          number={number} 
          onButtonClick={handleClickWithCallback} 
        />
      </div>

      <div style={{ marginTop: '20px' }}>
        <h2>Демонстрація useCallback з дочірніми компонентами</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <ChildComponent 
            onClick={handleClickWithoutCallback}
            title="БЕЗ useCallback"
          />
          <ChildComponent 
            onClick={handleClickWithCallback}
            title="З useCallback"
          />
        </div>
      </div>

      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#e6f3ff' }}>
        <h2>Мемоізація складних даних</h2>
        <p>Всього елементів: {processedData.length}</p>
        <p>Парних чисел: {evenNumbers.length}</p>
        <div style={{ fontSize: '12px', color: '#666' }}>
          <p>💡 Дивіться метрики вище, щоб побачити кількість виконаних операцій</p>
        </div>
      </div>
    </div>
  );
};

export default MemoDemo;
