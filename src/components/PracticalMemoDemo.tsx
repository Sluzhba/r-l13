import React, { useState, useMemo, useCallback, memo } from 'react';

// Інтерфейси для типізації
interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  department: string;
}

interface SearchFiltersProps {
  users: User[];
  onFilteredUsers: (users: User[]) => void;
}

// Генерація фейкових даних користувачів
const generateUsers = (count: number): User[] => {
  const departments = ['IT', 'HR', 'Finance', 'Marketing', 'Operations'];
  const names = ['Олександр', 'Марія', 'Дмитро', 'Анна', 'Сергій', 'Оксана', 'Андрій', 'Тетяна'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: names[i % names.length],
    email: `user${i + 1}@company.com`,
    age: 20 + (i % 40),
    department: departments[i % departments.length]
  }));
};

// Компонент користувача (мемоізований)
const UserCard = memo(({ user, onSelect }: { 
  user: User; 
  onSelect: (user: User) => void; 
}) => {
  console.log(`🃏 Рендер картки користувача: ${user.name}`);
  
  return (
    <div style={{ 
      border: '1px solid #ddd', 
      padding: '10px', 
      margin: '5px', 
      borderRadius: '5px',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    }}
    onClick={() => onSelect(user)}
    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
    >
      <h4 style={{ margin: '0 0 5px 0' }}>{user.name}</h4>
      <p style={{ margin: '2px 0', fontSize: '12px', color: '#666' }}>
        {user.email} | Вік: {user.age} | {user.department}
      </p>
    </div>
  );
});

// Компонент фільтрів
const SearchFilters: React.FC<SearchFiltersProps> = memo(({ users, onFilteredUsers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [minAge, setMinAge] = useState(0);
  const [maxAge, setMaxAge] = useState(100);

  // Мемоізація списку унікальних відділів
  const departments = useMemo(() => {
    console.log('🏢 Обчислення списку відділів');
    return Array.from(new Set(users.map(user => user.department))).sort();
  }, [users]);

  // Мемоізація відфільтрованих користувачів
  const filteredUsers = useMemo(() => {
    console.log('🔍 Фільтрація користувачів');
    return users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDepartment = !selectedDepartment || user.department === selectedDepartment;
      const matchesAge = user.age >= minAge && user.age <= maxAge;
      
      return matchesSearch && matchesDepartment && matchesAge;
    });
  }, [users, searchTerm, selectedDepartment, minAge, maxAge]);

  // Мемоізація статистики
  const statistics = useMemo(() => {
    console.log('📊 Обчислення статистики');
    const total = filteredUsers.length;
    const avgAge = total > 0 ? 
      Math.round(filteredUsers.reduce((sum, user) => sum + user.age, 0) / total) : 0;
    
    const departmentCounts = filteredUsers.reduce((acc, user) => {
      acc[user.department] = (acc[user.department] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { total, avgAge, departmentCounts };
  }, [filteredUsers]);

  // Ефект для передачі відфільтрованих користувачів батьківському компоненту
  React.useEffect(() => {
    onFilteredUsers(filteredUsers);
  }, [filteredUsers, onFilteredUsers]);

  return (
    <div style={{ padding: '15px', border: '2px solid #4CAF50', borderRadius: '8px' }}>
      <h3 style={{ color: '#4CAF50', marginTop: 0 }}>Фільтри пошуку (з мемоізацією)</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
        <div>
          <label>Пошук за ім'ям/email:</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Введіть текст для пошуку..."
            style={{ width: '100%', padding: '5px', marginTop: '5px' }}
          />
        </div>

        <div>
          <label>Відділ:</label>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            style={{ width: '100%', padding: '5px', marginTop: '5px' }}
          >
            <option value="">Всі відділи</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Мінімальний вік: {minAge}</label>
          <input
            type="range"
            min="18"
            max="65"
            value={minAge}
            onChange={(e) => setMinAge(Number(e.target.value))}
            style={{ width: '100%', marginTop: '5px' }}
          />
        </div>

        <div>
          <label>Максимальний вік: {maxAge}</label>
          <input
            type="range"
            min="18"
            max="65"
            value={maxAge}
            onChange={(e) => setMaxAge(Number(e.target.value))}
            style={{ width: '100%', marginTop: '5px' }}
          />
        </div>
      </div>

      <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '5px' }}>
        <h4 style={{ margin: '0 0 10px 0' }}>Статистика (мемоізована):</h4>
        <p><strong>Знайдено користувачів:</strong> {statistics.total}</p>
        <p><strong>Середній вік:</strong> {statistics.avgAge} років</p>
        <div>
          <strong>По відділах:</strong>
          {Object.entries(statistics.departmentCounts).map(([dept, count]) => (
            <span key={dept} style={{ 
              margin: '0 10px 0 5px', 
              padding: '2px 8px', 
              backgroundColor: '#e0e0e0', 
              borderRadius: '12px', 
              fontSize: '12px' 
            }}>
              {dept}: {count}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});

// Головний компонент для практичного застосування мемоізації
const PracticalMemoDemo: React.FC = () => {
  const [userCount, setUserCount] = useState(50);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [renderCounter, setRenderCounter] = useState(0);

  // Мемоізація згенерованих користувачів
  const users = useMemo(() => {
    console.log('👥 Генерація користувачів');
    return generateUsers(userCount);
  }, [userCount]);

  // Мемоізований callback для обробки фільтрованих користувачів
  const handleFilteredUsers = useCallback((users: User[]) => {
    setFilteredUsers(users);
  }, []);

  // Мемоізований callback для вибору користувача
  const handleUserSelect = useCallback((user: User) => {
    console.log('👤 Вибір користувача:', user.name);
    setSelectedUser(user);
  }, []);

  // Мемоізація відсортованих користувачів
  const sortedUsers = useMemo(() => {
    console.log('📈 Сортування користувачів');
    return [...filteredUsers].sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredUsers]);

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Практичне застосування мемоізації</h1>
        <div>
          <button 
            onClick={() => setRenderCounter(c => c + 1)}
            style={{ padding: '10px', marginRight: '10px' }}
          >
            Примусовий ререндер ({renderCounter})
          </button>
          <label>
            Кількість користувачів: 
            <select 
              value={userCount} 
              onChange={(e) => setUserCount(Number(e.target.value))}
              style={{ marginLeft: '10px', padding: '5px' }}
            >
              <option value={10}>10</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
              <option value={1000}>1000</option>
            </select>
          </label>
        </div>
      </div>

      <SearchFilters users={users} onFilteredUsers={handleFilteredUsers} />

      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div style={{ flex: 1 }}>
          <h3>Користувачі ({sortedUsers.length})</h3>
          <div style={{ 
            maxHeight: '400px', 
            overflowY: 'auto', 
            border: '1px solid #ddd', 
            borderRadius: '5px',
            padding: '10px'
          }}>
            {sortedUsers.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#666' }}>Користувачів не знайдено</p>
            ) : (
              sortedUsers.map(user => (
                <UserCard 
                  key={user.id} 
                  user={user} 
                  onSelect={handleUserSelect}
                />
              ))
            )}
          </div>
        </div>

        {selectedUser && (
          <div style={{ 
            width: '300px', 
            padding: '15px', 
            border: '2px solid #2196F3', 
            borderRadius: '8px',
            height: 'fit-content'
          }}>
            <h3 style={{ color: '#2196F3', marginTop: 0 }}>Обраний користувач</h3>
            <p><strong>Ім'я:</strong> {selectedUser.name}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Вік:</strong> {selectedUser.age} років</p>
            <p><strong>Відділ:</strong> {selectedUser.department}</p>
            <button 
              onClick={() => setSelectedUser(null)}
              style={{ 
                width: '100%', 
                padding: '8px', 
                backgroundColor: '#f44336', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Очистити вибір
            </button>
          </div>
        )}
      </div>

      <div style={{ 
        marginTop: '20px', 
        padding: '10px', 
        backgroundColor: '#fff3cd', 
        borderRadius: '5px',
        fontSize: '14px'
      }}>
        <h4>💡 Що демонструє цей приклад:</h4>
        <ul>
          <li><strong>useMemo:</strong> Кешування генерації користувачів, фільтрації, статистики та сортування</li>
          <li><strong>useCallback:</strong> Мемоізація функцій обробки подій для уникнення зайвих ререндерів</li>
          <li><strong>React.memo:</strong> Оптимізація компонентів UserCard та SearchFilters</li>
          <li>Відкрийте DevTools Console, щоб побачити, коли виконуються обчислення</li>
          <li>Змініть фільтри або натисніть "Примусовий ререндер", щоб побачити ефект мемоізації</li>
        </ul>
      </div>
    </div>
  );
};

export default PracticalMemoDemo;
