# Balance Service

Микросервис для управления балансами пользователей с поддержкой транзакций.

## Стек технологий

- **NestJS** - Node.js framework
- **TypeScript** - типизация
- **TypeORM** - ORM для работы с БД
- **PostgreSQL** - база данных
- **Docker** - для запуска PostgreSQL

## Быстрый старт

```bash
# Установить зависимости
npm install

# Создать .env файл
cat > .env << EOF
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=balance_db
PORT=8080
EOF

# Запустить PostgreSQL
docker-compose up -d

# Применить миграции (создание таблиц + тестовые данные)
npm run build
npm run migration:run

# Запустить сервер
npm run start:dev
```

Сервер доступен на `http://localhost:8080`

## API

### GET `/balance/:userId`

Получить текущий баланс пользователя.

**Request:**
```bash
curl http://localhost:8080/balance/1
```

**Response:**
```json
{
  "userId": 1,
  "balance": "1200.00"
}
```

---

### POST `/balance/debit/:userId`

Списывает средства с баланса пользователя.

**Request:**
```bash
curl -X POST http://localhost:8080/balance/debit/1 \
  -H "Content-Type: application/json" \
  -d '{"amount": 100}'
```

**Response (Success):**
```json
{
  "balance": "1100.00"
}
```

**Response (Error):**
```json
{
  "statusCode": 400,
  "message": "Insufficient funds",
  "error": "Bad Request"
}
```

---

### GET `/transactions/:userId`

Получить историю транзакций пользователя.

**Request:**
```bash
curl http://localhost:8080/transactions/1
```

**Response:**
```json
{
  "userId": 1,
  "currentBalance": "1100.00",
  "transactions": [
    {
      "id": 1,
      "action": "debit",
      "amount": "100.00",
      "timestamp": "2024-10-27T12:34:56.789Z"
    }
  ]
}
```

## База данных

### Таблица `users`
- `id` - ID пользователя
- `balance` - баланс (decimal)

### Таблица `transactions`
- `id` - ID транзакции
- `userId` - ID пользователя (FK)
- `action` - тип операции ('debit' | 'credit')
- `amount` - сумма (decimal)
- `ts` - timestamp

### Тестовые данные

После миграций создаются 5 пользователей:
- User #1: balance = 1200.00
- User #2: balance = 750.25
- User #3: balance = 50.00
- User #4: balance = 3000.75
- User #5: balance = 150.99

## Ключевые особенности

### ✅ Транзакционная целостность
Все операции (обновление баланса + запись истории) выполняются в одной database transaction:
```typescript
await this.dataSource.transaction(async (manager) => {
  // 1. Чтение пользователя с блокировкой
  // 2. Проверка баланса
  // 3. Обновление баланса
  // 4. Запись транзакции
});
```

### ✅ Защита от Race Conditions
Используется `SELECT FOR UPDATE` (pessimistic locking):
```typescript
const user = await manager
  .getRepository(User)
  .createQueryBuilder('user')
  .where('user.id = :id', { id: userId })
  .setLock('pessimistic_write') // блокирует строку
  .getOne();
```

Это предотвращает двойное списание при конкурентных запросах.

### ✅ Валидация
- `class-validator` для DTO
- `ParseIntPipe` для параметров URL
- Проверка достаточности средств

### ✅ Обработка ошибок
- `400 Bad Request` - недостаточно средств или невалидные данные
- `404 Not Found` - пользователь не найден

## Тестирование

### Проверка в базе данных
```bash
# Подключиться к PostgreSQL
docker exec -it balance_postgres psql -U postgres -d balance_db

# Проверить баланс
SELECT * FROM users WHERE id = 1;

# Проверить историю транзакций
SELECT * FROM transactions WHERE "userId" = 1 ORDER BY ts DESC;
```

### Тест конкурентных запросов
```bash
# Запустить несколько запросов одновременно
for i in {1..5}; do
  curl -X POST http://localhost:8080/balance/debit/1 \
    -H "Content-Type: application/json" \
    -d '{"amount": 50}' &
done
```

Благодаря блокировкам запросы выполнятся последовательно без ошибок целостности.

## Команды

```bash
# Разработка
npm run start:dev       # запуск с hot-reload
npm run build           # сборка проекта

# База данных
npm run migration:run     # применить миграции
npm run migration:revert  # откатить миграцию

# Код
npm run lint            # проверка кода
npm run format          # форматирование
```

## Структура проекта

```
src/
├── balance/
│   ├── balance.controller.ts   # Endpoints: баланс, списание
│   ├── balance.service.ts      # Бизнес-логика с транзакциями
│   ├── balance.module.ts
│   └── dto/
│       └── debit.dto.ts        # Валидация запроса
├── transaction/
│   ├── transaction.controller.ts  # Endpoint: история транзакций
│   ├── transaction.service.ts     # Логика работы с транзакциями
│   ├── transaction.module.ts
│   └── entity/
│       └── transaction.entity.ts  # Модель транзакции
├── user/
│   ├── user.module.ts
│   └── entity/
│       └── user.entity.ts      # Модель пользователя
├── migrations/
│   ├── 1761560057171-Init.ts      # Создание таблиц
│   └── 1761571234567-SeedUsers.ts # Тестовые данные
├── app.module.ts
└── main.ts
```

## Лицензия

MIT
