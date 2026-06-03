# WB MCP Server

MCP-сервер для **Wildberries Seller API**. Подключает AI-ассистентов (Cursor, Claude Desktop и др.) к вашему магазину на Wildberries.

## Возможности

- **16 инструментов**: товары, цены, остатки, заказы, поставки, статистика, отзывы
- **Универсальный запрос** `wb_request` — вызов любого метода WB API
- **Rate limiting** — 300 req/min, интервал 200ms, обработка штрафов HTTP 409
- **Правильные домены** — content-api, marketplace-api, statistics-api и др.
- **stdio и HTTP** транспорты

## Быстрый старт

### 1. Получите API-токен

1. Откройте [личный кабинет продавца WB](https://seller.wildberries.ru/)
2. Перейдите в **Профиль → Интеграции API**
3. Создайте токен с нужными категориями доступа (Контент, Маркетплейс, Статистика и т.д.)

### 2. Установка

```bash
git clone https://github.com/ruslanyudin/Wb.git
cd Wb
npm install
npm run build
```

### 3. Подключение в Cursor

Добавьте в настройки MCP (`.cursor/mcp.json` или Settings → MCP):

```json
{
  "mcpServers": {
    "wildberries": {
      "command": "node",
      "args": ["/absolute/path/to/Wb/dist/index.js"],
      "env": {
        "WB_API_TOKEN": "ваш-токен-wb"
      }
    }
  }
}
```

Или через `npx` после публикации:

```json
{
  "mcpServers": {
    "wildberries": {
      "command": "npx",
      "args": ["-y", "wb-mcp-server"],
      "env": {
        "WB_API_TOKEN": "ваш-токен-wb"
      }
    }
  }
}
```

### 4. Запуск вручную

```bash
# stdio (для MCP-клиентов)
WB_API_TOKEN=ваш-токен npm start

# HTTP-транспорт (порт 3000)
WB_API_TOKEN=ваш-токен npm run start:http
```

## Инструменты

| Инструмент | Описание |
|---|---|
| `ping` | Проверка доступности API |
| `seller_info` | Информация о продавце |
| `list_products` | Список карточек товаров |
| `get_product` | Детали карточки по nmID |
| `update_prices` | Обновление цен (в копейках!) |
| `get_stocks` | Остатки на складе |
| `update_stocks` | Обновление остатков |
| `get_orders` | Список заказов FBS |
| `get_new_orders` | Новые необработанные заказы |
| `get_sales` | Отчёт по продажам |
| `get_statistics` | Детализированная статистика |
| `get_warehouses` | Список складов |
| `get_supplies` | Список поставок |
| `create_supply` | Создание поставки |
| `get_feedbacks` | Отзывы покупателей |
| `reply_feedback` | Ответ на отзыв |
| `wb_request` | Произвольный запрос к WB API |

## Категории API (для `wb_request` и `ping`)

| Категория | Домен |
|---|---|
| `common` | common-api.wildberries.ru |
| `content` | content-api.wildberries.ru |
| `marketplace` | marketplace-api.wildberries.ru |
| `statistics` | statistics-api.wildberries.ru |
| `prices` | discounts-prices-api.wildberries.ru |
| `feedbacks` | feedbacks-api.wildberries.ru |
| `supplies` | supplies-api.wildberries.ru |
| `analytics` | seller-analytics-api.wildberries.ru |
| `advert` | advert-api.wildberries.ru |
| `finance` | finance-api.wildberries.ru |

## Переменные окружения

| Переменная | Описание | Обязательна |
|---|---|---|
| `WB_API_TOKEN` | API-токен Wildberries | Да |
| `WB_TOKEN` | Альтернативное имя для токена | Нет |
| `PORT` | Порт HTTP-сервера (по умолчанию 3000) | Нет |

## Разработка

```bash
npm install
npm run dev      # запуск через tsx
npm test         # тесты
npm run build    # сборка
```

## Документация WB API

- [dev.wildberries.ru](https://dev.wildberries.ru/)
- [OpenAPI документация](https://dev.wildberries.ru/en/docs/openapi/api-information)

## Лицензия

MIT
