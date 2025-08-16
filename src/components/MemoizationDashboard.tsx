import React, { useState } from 'react';
import MemoDemo from './MemoDemo2';
import PracticalMemoDemo from './PracticalMemoDemo';
import PerformanceComparison from './PerformanceComparison';
import BestPracticesDemo from './BestPracticesDemo';
import CallbackDemo from './CallbackDemo';

const MemoizationDashboard: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<'basic' | 'practical' | 'performance' | 'best-practices' | 'callback'>('basic');

  const demos = [
    { 
      id: 'basic' as const, 
      title: '🎯 Базова демонстрація', 
      description: 'Основи useMemo, useCallback та React.memo'
    },
    { 
      id: 'callback' as const, 
      title: '🔄 useCallback демо', 
      description: 'Наглядна демонстрація роботи useCallback'
    },
    { 
      id: 'practical' as const, 
      title: '💼 Практичне застосування', 
      description: 'Реальний приклад з пошуком та фільтрацією даних'
    },
    { 
      id: 'performance' as const, 
      title: '⚡ Порівняння продуктивності', 
      description: 'Демонстрація впливу мемоізації на швидкодію'
    },
    { 
      id: 'best-practices' as const, 
      title: '🏆 Найкращі практики', 
      description: 'Комплексний приклад оптимізації реального додатку'
    }
  ];

  const renderDemo = () => {
    switch (activeDemo) {
      case 'basic':
        return <MemoDemo />;
      case 'callback':
        return <CallbackDemo />;
      case 'practical':
        return <PracticalMemoDemo />;
      case 'performance':
        return <PerformanceComparison />;
      case 'best-practices':
        return <BestPracticesDemo />;
      default:
        return <MemoDemo />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Навігаційна панель */}
      <div style={{ 
        backgroundColor: 'white', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)', 
        marginBottom: '0'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '20px' 
        }}>
          <h1 style={{ 
            margin: '0 0 20px 0', 
            color: '#333',
            fontSize: '28px',
            textAlign: 'center'
          }}>
            🚀 Демонстрація мемоізації в React
          </h1>
          
          <div style={{ 
            display: 'flex', 
            gap: '10px', 
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            {demos.map(demo => (
              <button
                key={demo.id}
                onClick={() => setActiveDemo(demo.id)}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  transition: 'all 0.3s ease',
                  backgroundColor: activeDemo === demo.id ? '#2196F3' : '#e0e0e0',
                  color: activeDemo === demo.id ? 'white' : '#333',
                  boxShadow: activeDemo === demo.id ? '0 2px 8px rgba(33,150,243,0.3)' : 'none',
                  transform: activeDemo === demo.id ? 'translateY(-2px)' : 'none'
                }}
              >
                <div>{demo.title}</div>
                <div style={{ 
                  fontSize: '12px', 
                  marginTop: '4px',
                  opacity: 0.9
                }}>
                  {demo.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Інформаційна панель */}
      <div style={{ 
        backgroundColor: '#2c3e50', 
        color: 'white', 
        padding: '15px 0' 
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '0 20px',
          textAlign: 'center'
        }}>
          <p style={{ margin: '0', fontSize: '16px' }}>
            💡 <strong>Порада:</strong> Відкрийте DevTools Console (F12), щоб побачити, коли виконуються обчислення та ререндери компонентів
          </p>
        </div>
      </div>

      {/* Контент демонстрації */}
      <div style={{ backgroundColor: '#f5f5f5' }}>
        {renderDemo()}
      </div>

      {/* Інформаційний футер */}
      <div style={{ 
        backgroundColor: 'white', 
        borderTop: '1px solid #e0e0e0',
        padding: '30px 0'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '0 20px' 
        }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '30px' 
          }}>
            <div>
              <h3 style={{ color: '#2196F3', marginTop: 0 }}>🎯 useMemo</h3>
              <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#666' }}>
                Мемоізує результат обчислень і перераховує їх тільки при зміні залежностей.
                Ідеально для дорогих операцій: сортування, фільтрації, математичних обчислень.
              </p>
            </div>
            
            <div>
              <h3 style={{ color: '#4CAF50', marginTop: 0 }}>🔄 useCallback</h3>
              <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#666' }}>
                Мемоізує функції і створює нову тільки при зміні залежностей.
                Запобігає зайвим ререндерам дочірніх компонентів, що отримують функції як пропи.
              </p>
            </div>
            
            <div>
              <h3 style={{ color: '#FF9800', marginTop: 0 }}>⚡ React.memo</h3>
              <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#666' }}>
                HOC, який мемоізує весь компонент і перерендерює його тільки при зміні пропів.
                Оптимізує функціональні компоненти, особливо ті, що отримують складні пропи.
              </p>
            </div>
          </div>
          
          <div style={{ 
            marginTop: '30px', 
            padding: '20px', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '8px',
            borderLeft: '4px solid #17a2b8'
          }}>
            <h4 style={{ color: '#17a2b8', marginTop: 0 }}>📚 Ключові принципи мемоізації:</h4>
            <ul style={{ fontSize: '14px', lineHeight: '1.8', color: '#333' }}>
              <li><strong>Використовуйте мемоізацію розумно</strong> - не всі компоненти потребують оптимізації</li>
              <li><strong>Правильно налаштовуйте залежності</strong> - невірні залежності можуть спричинити баги</li>
              <li><strong>Вимірюйте продуктивність</strong> - мемоізація має сенс тільки для дорогих операцій</li>
              <li><strong>Пам'ятайте про компроміси</strong> - мемоізація споживає додаткову пам'ять</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemoizationDashboard;
