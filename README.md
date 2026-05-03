# NestJS RabbitMQ Telegram Monorepo

Монорепозиторий содержит два Nest.js сервиса:

- `api-service` принимает HTTP API запросы и публикует событие в RabbitMQ.
- `queue-processor` читает RabbitMQ очередь через `@nestjs/microservices`, слушает Telegram bot updates и отправляет уведомления в Telegram.

Бизнес-логика находится в `src/libs/domain/*`. Контроллеры только принимают входные данные и вызывают domain-сервисы.

## Структура

- `src/apps/api-service` - HTTP сервис.
- `src/apps/queue-processor` - RabbitMQ consumer сервис.
- `src/libs/domain` - бизнес-логика.
- `src/libs/rabbitmq` - публикация в RabbitMQ и transport options.
- `src/libs/config` - чтение и валидация env значений.
- `src/libs/repository` - Prisma и репозитории.
- `prisma/schema.prisma` - схема базы данных.

## Запуск

в .env.example прописать токен бота в TELEGRAM_BOT_TOKEN параметр

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run docker:up
```

Docker Compose поднимает Postgres, RabbitMQ, `api-service` и `queue-processor` одной командой.

Swagger доступен по адресу:

```text
http://localhost:3000/docs
```

RabbitMQ Management:

```text
http://localhost:15672
```

## Локальная разработка

```bash
npm run start:dev:api-service
npm run start:dev:queue-processor
```

## Пример запроса

```bash
curl -X POST http://localhost:3000/notifications \
  -H "Content-Type: application/json" \
  -d '{"message":"Order #42 is ready"}'
```

Для идемпотентности можно передать `eventId` в формате UUID. Если `recipient` не указан, событие будет обработано как рассылка по пользователям, которые отправили боту команду `/start` записав свои recipientId в базу.

`queue-processor` слушает Telegram updates и сохраняет `chatId` таких пользователей в таблицу `TelegramSubscriber`. Для личных сообщений Telegram Bot API все равно использует `chatId`, поэтому username сохраняется только как дополнительная информация.

## Проверки

```bash
npm run build
npm run test:e2e
```
