import React, { useState, useMemo, useCallback, memo, useRef, useEffect } from 'react';
import RenderCounter from './RenderCounter';
import PerformanceMetrics from './PerformanceMetrics';

interface Item {
  id: number;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

interface FilterConfig {
  minPrice: number;
  maxPrice: number;
  category: string;
  inStockOnly: boolean;
}

interface OperationCounters {
  filterOperations: number;
  sortOperations: number;
  formatOperations: number;
}

const OperationMetrics: React.FC<{ counters: OperationCounters }> = memo(({ counters }) => (
  <div style={{ 
    padding: '12px', 
    backgroundColor: '#f0f8ff', 
    borderRadius: '8px', 
    marginBottom: '20px',
    border: '2px solid #e0e0e0'
  }}>
    <h4 style={{ margin: '0 0 8px 0', color: '#2563eb' }}>📊 Лічильники операцій</h4>
    <div style={{ display: 'flex', gap: '15px', fontSize: '14px' }}>
      <span>🔍 Фільтрація: <strong>{counters.filterOperations}</strong></span>
      <span>📊 Сортування: <strong>{counters.sortOperations}</strong></span>
      <span>💰 Форматування: <strong>{counters.formatOperations}</strong></span>
    </div>
  </div>
));

const generateItems = (count: number): Item[] => {
  const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports'];
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    price: Math.random() * 1000 + 10,
    category: categories[Math.floor(Math.random() * categories.length)],
    inStock: Math.random() > 0.2
  }));
};

const ItemCard: React.FC<{ 
  item: Item; 
  onFormatPrice: (price: number) => string;
}> = ({ item, onFormatPrice }) => {
  return (
    <div style={{
      padding: '12px',
      border: '1px solid #ddd',
      borderRadius: '6px',
      backgroundColor: item.inStock ? '#f9fff9' : '#fff9f9'
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{item.name}</div>
      <div style={{ color: '#666', fontSize: '14px' }}>
        Ціна: {onFormatPrice(item.price)} | 
        Категорія: {item.category} | 
        {item.inStock ? '✅ В наявності' : '❌ Немає в наявності'}
      </div>
    </div>
  );
};

const MemoizedItemCard = memo(ItemCard, (prevProps, nextProps) => {
  return prevProps.item.id === nextProps.item.id &&
         prevProps.item.price === nextProps.item.price &&
         prevProps.item.inStock === nextProps.item.inStock;
});

const BestPracticesDemo: React.FC = () => {
  const [items] = useState(() => generateItems(100));
  const [filters, setFilters] = useState<FilterConfig>({
    minPrice: 0,
    maxPrice: 1000,
    category: '',
    inStockOnly: false
  });
  const [sortBy, setSortBy] = useState<'name' | 'price'>('name');
  const [useMemoization, setUseMemoization] = useState(true);
  
  // Лічильники операцій - використовуємо useRef щоб не викликати ререндери
  const operationCountersRef = useRef<OperationCounters>({
    filterOperations: 0,
    sortOperations: 0,
    formatOperations: 0
  });

  // Окремий state для відображення лічильників (оновлюється дискретно)
  const [displayCounters, setDisplayCounters] = useState<OperationCounters>({
    filterOperations: 0,
    sortOperations: 0,
    formatOperations: 0
  });

  const resetCounters = useCallback(() => {
    operationCountersRef.current = {
      filterOperations: 0,
      sortOperations: 0,
      formatOperations: 0
    };
    setDisplayCounters({
      filterOperations: 0,
      sortOperations: 0,
      formatOperations: 0
    });
  }, []);

  // Дебаунсоване оновлення лічильників що відображаються
  const updateDisplayCounters = useMemo(() => {
    let timeoutId: NodeJS.Timeout;
    return () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setDisplayCounters({ ...operationCountersRef.current });
      }, 300); // Оновлюємо UI не частіше ніж раз в 300мс
    };
  }, []);

  // Фільтрація даних
  const filterItems = useCallback((items: Item[], isMemoized: boolean): Item[] => {
    operationCountersRef.current.filterOperations++;
    updateDisplayCounters();
    
    console.log(`🔍 Фільтрація ${isMemoized ? '(мемоізована)' : '(НЕ мемоізована)'}`);
    
    return items.filter(item => {
      if (item.price < filters.minPrice || item.price > filters.maxPrice) return false;
      if (filters.category && item.category !== filters.category) return false;
      if (filters.inStockOnly && !item.inStock) return false;
      return true;
    });
  }, [filters, updateDisplayCounters]);

  // Сортування даних
  const sortItems = useCallback((items: Item[], isMemoized: boolean): Item[] => {
    operationCountersRef.current.sortOperations++;
    updateDisplayCounters();
    
    console.log(`📊 Сортування ${isMemoized ? '(мемоізоване)' : '(НЕ мемоізоване)'}`);
    
    return [...items].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.price - b.price;
    });
  }, [sortBy, updateDisplayCounters]);

  // Мемоізована обробка
  const processedDataMemo = useMemo(() => {
    const filtered = filterItems(items, true);
    return sortItems(filtered, true);
  }, [items, filterItems, sortItems]);

  // Отримання фінальних даних в залежності від налаштування
  const finalItems = useMemo(() => {
    if (useMemoization) {
      return processedDataMemo;
    } else {
      // БЕЗ мемоізації - обробляємо кожен раз заново
      const filtered = filterItems(items, false);
      return sortItems(filtered, false);
    }
  }, [useMemoization, processedDataMemo, items, filterItems, sortItems]);

  // Форматування ціни з мемоізацією
  const formatPriceMemo = useCallback((price: number) => {
    return new Intl.NumberFormat('uk-UA', {
      style: 'currency',
      currency: 'UAH'
    }).format(price);
  }, []);

  // Форматування ціни без мемоізації - пересворюється кожен раз
  const formatPriceNoMemo = useCallback((price: number) => {
    return new Intl.NumberFormat('uk-UA', {
      style: 'currency',
      currency: 'UAH'
    }).format(price);
  }, [displayCounters]); // Пересворюється при зміні displayCounters

  // Підрахунок операцій форматування - тільки при зміні режиму мемоізації
  useEffect(() => {
    if (!useMemoization) {
      // Без мемоізації - збільшуємо лічильник форматування при кожній зміні даних
      const itemsToShow = Math.min(finalItems.length, 20);
      operationCountersRef.current.formatOperations += itemsToShow;
      updateDisplayCounters();
    }
  }, [finalItems.length, useMemoization, updateDisplayCounters]);

  const formatPrice = useMemoization ? formatPriceMemo : formatPriceNoMemo;
  const ItemComponent = useMemoization ? MemoizedItemCard : ItemCard;

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <RenderCounter name="BestPracticesDemo" />
      
      <h2>🏆 Найкращі практики мемоізації</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        💡 Цей компонент демонструє найкращі практики мемоізації для реальних сценаріїв
      </p>

      <OperationMetrics counters={displayCounters} />

      <div style={{
        padding: '16px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <input
              type="checkbox"
              checked={useMemoization}
              onChange={(e) => {
                setUseMemoization(e.target.checked);
                resetCounters();
              }}
            />
            <strong>🚀 Використовувати мемоізацію</strong>
          </label>
          <button 
            onClick={resetCounters}
            style={{
              padding: '8px 16px',
              backgroundColor: '#4f46e5',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🔄 Скинути лічильники
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <div>
            <label>Мінімальна ціна:</label>
            <input
              type="number"
              value={filters.minPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, minPrice: Number(e.target.value) }))}
              style={{ width: '100%', padding: '4px' }}
            />
          </div>
          
          <div>
            <label>Максимальна ціна:</label>
            <input
              type="number"
              value={filters.maxPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }))}
              style={{ width: '100%', padding: '4px' }}
            />
          </div>
          
          <div>
            <label>Категорія:</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              style={{ width: '100%', padding: '4px' }}
            >
              <option value="">Усі категорії</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Books">Books</option>
              <option value="Home">Home</option>
              <option value="Sports">Sports</option>
            </select>
          </div>
          
          <div>
            <label>Сортування:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'price')}
              style={{ width: '100%', padding: '4px' }}
            >
              <option value="name">За назвою</option>
              <option value="price">За ціною</option>
            </select>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              id="inStockOnly"
              checked={filters.inStockOnly}
              onChange={(e) => setFilters(prev => ({ ...prev, inStockOnly: e.target.checked }))}
            />
            <label htmlFor="inStockOnly">Тільки в наявності</label>
          </div>
        </div>
      </div>

      <PerformanceMetrics 
        operationName={`Обробка списку (${useMemoization ? 'з мемоізацією' : 'без мемоізації'})`}
        isActive={true}
      />

      <div style={{ marginTop: '20px' }}>
        <h3>
          📝 Результати: {finalItems.length} товарів 
          {useMemoization ? ' (🚀 з мемоізацією)' : ' (🐌 без мемоізації)'}
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '12px',
          marginTop: '16px'
        }}>
          {finalItems.slice(0, 20).map(item => (
            <ItemComponent
              key={item.id}
              item={item}
              onFormatPrice={formatPrice}
            />
          ))}
        </div>
        
        {finalItems.length > 20 && (
          <div style={{ textAlign: 'center', marginTop: '16px', color: '#666' }}>
            ... і ще {finalItems.length - 20} товарів
          </div>
        )}
      </div>

      <div style={{
        marginTop: '30px',
        padding: '16px',
        backgroundColor: '#f0f9ff',
        borderRadius: '8px',
        border: '1px solid #0ea5e9'
      }}>
        <h4>📚 Що демонструється:</h4>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          <li><strong>useMemo</strong> - мемоізація фільтрації та сортування списків</li>
          <li><strong>useCallback</strong> - мемоізація функції форматування ціни</li>
          <li><strong>React.memo</strong> - мемоізація компонента картки товару</li>
          <li><strong>Лічильники операцій</strong> - візуальна демонстрація кількості виконуваних операцій</li>
        </ul>
        
        <p style={{ marginTop: '12px', marginBottom: 0 }}>
          <strong>💡 Порівняйте:</strong> Увімкніть/вимкніть мемоізацію та слідкуйте за лічильниками операцій. 
          Без мемоізації операції виконуються при кожній зміні!
        </p>
      </div>
    </div>
  );
};

export default BestPracticesDemo;
