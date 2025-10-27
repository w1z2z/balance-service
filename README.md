# Balance Service

Сервис для управления балансами пользователей с поддержкой транзакций.

## Стек технологий

- **NestJS** - фреймворк
- **TypeScript** - типизация
- **TypeORM** - ORM + миграции
- **PostgreSQL** - база данных
- **Swagger** - документация API
- **Docker** - для PostgreSQL

## Быстрый старт

```bash
# Установить зависимости
npm install

# Создать .env файл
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

- **Сервер:** `http://localhost:8080`
- **Swagger:** `http://localhost:8080/api`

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
  "message": "Недостаточно средств",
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
Все операции выполняются в одной database transaction - либо все, либо ничего:
```typescript
await this.dataSource.transaction(async (manager) => {
  // 1. Чтение с блокировкой (SELECT FOR UPDATE)
  // 2. Проверка баланса
  // 3. Обновление баланса
  // 4. Запись в историю
});
```

### ✅ Защита от Race Conditions
Используется `SELECT FOR UPDATE` - блокирует строку до конца транзакции. Предотвращает двойное списание при конкурентных запросах.

### ✅ Валидация
- `class-validator` для DTO
- `ParseIntPipe` для параметров URL
- Проверка достаточности средств

### ✅ Swagger документация
Интерактивная документация API доступна по адресу `/api`

### ✅ Обработка ошибок
- `400` - недостаточно средств или невалидные данные
- `404` - пользователь не найден

## Тестирование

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
│   ├── balance.controller.ts      # API: баланс, списание
│   ├── balance.service.ts         # Логика с транзакциями
│   ├── balance.module.ts
│   └── dto/                       # DTO для запросов/ответов
├── transaction/
│   ├── transaction.controller.ts # API: история
│   ├── transaction.service.ts
│   ├── transaction.module.ts
│   ├── dto/                       # DTO для ответов
│   └── entity/
│       └── transaction.entity.ts # Модель транзакции
├── user/
│   └── entity/
│       └── user.entity.ts        # Модель пользователя
├── migrations/                    # Миграции БД
├── app.module.ts                  # Главный модуль
└── main.ts                        # Точка входа + Swagger
```
