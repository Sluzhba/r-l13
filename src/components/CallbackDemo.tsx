import React, { useState, useCallback, memo, useRef, useEffect } from 'react';
import RenderCounter from './RenderCounter';

// Лічільники для відстеження створення функцій
let functionCreationCounter = 0;
let callbackCreationCounter = 0;

// Компонент кнопки, який показує, коли функція змінюється
const ButtonWithCallback = memo(({ 
  onClick, 
  label, 
  type 
}: { 
  onClick: () => void; 
  label: string;
  type: 'normal' | 'callback';
}) => {
  const [clickCount, setClickCount] = useState(0);
  const prevOnClick = useRef<(() => void) | null>(null);
  const [functionChanged, setFunctionChanged] = useState(false);

  // Перевіряємо, чи змінилася функція
  useEffect(() => {
    if (prevOnClick.current !== null && prevOnClick.current !== onClick) {
      setFunctionChanged(true);
      console.log(`🔄 Функція ${label} була пересворена!`);
      setTimeout(() => setFunctionChanged(false), 1000);
    }
    prevOnClick.current = onClick;
  }, [onClick, label]);

  const handleClick = () => {
    setClickCount(prev => prev + 1);
    onClick();
  };

  return (
    <div style={{ 
      padding: '16px', 
      border: `3px solid ${type === 'callback' ? '#4CAF50' : '#f44336'}`,
      borderRadius: '8px',
      margin: '8px 0',
      backgroundColor: functionChanged 
        ? (type === 'callback' ? '#e8f5e8' : '#ffebee')
        : '#f9f9f9',
      transition: 'all 0.3s ease',
      position: 'relative'
    }}>
      <RenderCounter name={`Button-${type}`} />
      
      {functionChanged && (
        <div style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          background: '#ff5722',
          color: 'white',
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '12px',
          animation: 'pulse 1s'
        }}>
          🔄 ФУНКЦІЯ ПЕРЕСТВОРЕНА!
        </div>
      )}

      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
        {type === 'callback' ? '✅ З useCallback' : '❌ БЕЗ useCallback'}
      </div>
      
      <button 
        onClick={handleClick}
        style={{
          backgroundColor: type === 'callback' ? '#4CAF50' : '#f44336',
          color: 'white',
          border: 'none',
          padding: '12px 20px',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '16px',
          transition: 'all 0.2s ease'
        }}
      >
        {label} (натиснуто: {clickCount})
      </button>

      <div style={{ 
        marginTop: '8px', 
        fontSize: '12px', 
        color: '#666',
        fontStyle: 'italic'
      }}>
        {type === 'callback' 
          ? 'Функція мемоізована - перестворюється тільки при зміні залежностей'
          : 'Функція створюється заново при кожному рендері батьківського компонента'
        }
      </div>
    </div>
  );
});

const CallbackDemo: React.FC = () => {
  const [parentRenderCount, setParentRenderCount] = useState(0);
  const [message, setMessage] = useState('');
  const [dependency, setDependency] = useState(0);

  // Примусово викликаємо ререндер батьківського компонента
  const forceRerender = () => {
    setParentRenderCount(prev => prev + 1);
  };

  // Функція БЕЗ useCallback - перестворюється при кожному рендері
  const handleClickNormal = () => {
    functionCreationCounter++;
    setMessage(`Звичайна функція викликана! Створено функцій: ${functionCreationCounter}`);
    console.log('🔴 Звичайна функція (перестворюється щоразу)');
  };

  // Функція З useCallback - мемоізується
  const handleClickCallback = useCallback(() => {
    callbackCreationCounter++;
    setMessage(`useCallback функція викликана! Створено callback'ів: ${callbackCreationCounter}`);
    console.log('🟢 useCallback функція (мемоізована)');
  }, []); // Порожній масив залежностей

  // Функція З useCallback, яка залежить від dependency
  const handleClickWithDependency = useCallback(() => {
    setMessage(`Callback з залежністю: ${dependency}`);
    console.log(`🔵 useCallback з залежністю: ${dependency}`);
  }, [dependency]); // Перестворюється тільки коли dependency змінюється

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <RenderCounter name="CallbackDemo (Батьківський)" />
      
      <h2>🎯 Демонстрація useCallback</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        💡 Цей компонент показує, коли функції перестворюються і як useCallback цьому запобігає
      </p>

      {/* Статистика */}
      <div style={{
        backgroundColor: '#f0f9ff',
        padding: '16px',
        borderRadius: '8px',
        marginBottom: '20px',
        border: '2px solid #e0e7ff'
      }}>
        <h3>📊 Статистика</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <strong>Рендерів батьківського:</strong> {parentRenderCount}
          </div>
          <div>
            <strong>Створено звичайних функцій:</strong> {functionCreationCounter}
          </div>
          <div>
            <strong>Створено callback'ів:</strong> {callbackCreationCounter}
          </div>
          <div>
            <strong>Значення залежності:</strong> {dependency}
          </div>
        </div>
      </div>

      {/* Кнопки керування */}
      <div style={{ 
        backgroundColor: '#f5f5f5', 
        padding: '16px', 
        borderRadius: '8px', 
        marginBottom: '20px' 
      }}>
        <h3>🎮 Керування</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            onClick={forceRerender}
            style={{
              backgroundColor: '#2196F3',
              color: 'white',
              border: 'none',
              padding: '10px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🔄 Примусовий ререндер
          </button>
          
          <button 
            onClick={() => setDependency(prev => prev + 1)}
            style={{
              backgroundColor: '#9C27B0',
              color: 'white',
              border: 'none',
              padding: '10px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            ➕ Змінити залежність
          </button>

          <button 
            onClick={() => setMessage('')}
            style={{
              backgroundColor: '#607D8B',
              color: 'white',
              border: 'none',
              padding: '10px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🗑️ Очистити повідомлення
          </button>
        </div>
      </div>

      {/* Повідомлення */}
      {message && (
        <div style={{
          backgroundColor: '#e8f5e8',
          padding: '12px',
          borderRadius: '6px',
          marginBottom: '20px',
          border: '2px solid #4CAF50'
        }}>
          <strong>💬 Остання дія:</strong> {message}
        </div>
      )}

      {/* Демонстраційні кнопки */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '16px' }}>
        <ButtonWithCallback
          onClick={handleClickNormal}
          label="Звичайна функція"
          type="normal"
        />

        <ButtonWithCallback
          onClick={handleClickCallback}
          label="useCallback функція"
          type="callback"
        />
      </div>

      <div style={{ marginTop: '16px' }}>
        <ButtonWithCallback
          onClick={handleClickWithDependency}
          label={`Callback з залежністю (${dependency})`}
          type="callback"
        />
      </div>

      {/* Пояснення */}
      <div style={{
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#fff3e0',
        borderRadius: '8px',
        border: '2px solid #ff9800'
      }}>
        <h3>📚 Що відбувається:</h3>
        <ul style={{ paddingLeft: '20px', lineHeight: '1.6' }}>
          <li><strong>Звичайна функція:</strong> Створюється заново при кожному рендері батьківського компонента</li>
          <li><strong>useCallback функція:</strong> Створюється тільки один раз (або при зміні залежностей)</li>
          <li><strong>Callback з залежністю:</strong> Перестворюється тільки коли змінюється значення dependency</li>
        </ul>
        
        <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f0f9ff', borderRadius: '4px' }}>
          <strong>💡 Спробуйте:</strong>
          <ol style={{ marginTop: '8px', paddingLeft: '20px' }}>
            <li>Натисніть "Примусовий ререндер" кілька разів</li>
            <li>Подивіться, які кнопки показують "ФУНКЦІЯ ПЕРЕСТВОРЕНА!"</li>
            <li>Натисніть "Змінити залежність" - тільки callback з залежністю оновиться</li>
            <li>Стежте за лічильниками в статистиці</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default CallbackDemo;
