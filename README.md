# WB MCP Server

MCP-сервер для **Wildberries Seller API**. Подключает AI-ассистентов (Cursor, Claude Desktop и др.) к вашему магазину на Wildberries.

## Возможности

- **40+ инструментов**: товары, заказы, **финансы**, **цены**, **отчёты**, отзывы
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

### Основные

| Инструмент | Описание |
|---|---|
| `ping` | Проверка доступности API |
| `seller_info` | Информация о продавце |
| `list_products` | Список карточек товаров |
| `get_product` | Детали карточки по nmID |
| `get_stocks` / `update_stocks` | Остатки на складе |
| `get_orders` / `get_new_orders` | Заказы FBS |
| `get_warehouses` | Список складов |
| `get_supplies` / `create_supply` | Поставки |
| `get_feedbacks` / `reply_feedback` | Отзывы |
| `wb_request` | Произвольный запрос к WB API |

### Финансы (токен категории «Финансы»)

| Инструмент | Описание |
|---|---|
| `get_balance` | Баланс продавца, сумма к выводу |
| `list_sales_reports` | Список отчётов реализации |
| `get_realization_report` | Детализация реализации за период (новый API) |
| `get_realization_report_by_id` | Детализация по ID отчёта |
| `list_acquiring_reports` | Отчёты об издержках на приём платежей |
| `get_acquiring_details` | Детализация издержек за период |
| `list_documents` | Список документов (акты, уведомления) |
| `list_document_categories` | Категории документов |

### Цены (токен категории «Цены и скидки»)

| Инструмент | Описание |
|---|---|
| `update_prices` | Обновить цены и скидки (в копейках!) |
| `get_prices` | Список товаров с ценами |
| `get_prices_by_nm` | Цены по артикулам WB |
| `get_prices_by_size` | Цены по размерам |
| `update_club_discount` | Скидки WB Клуба |
| `update_size_prices` | Цены по размерам |
| `get_price_upload_status` | Статус загрузок цен |
| `get_price_buffer_status` | Статус отложенных скидок (акции) |
| `get_quarantine_products` | Товары в карантине |

### Отчёты

| Инструмент | Описание |
|---|---|
| `get_sales` | Продажи и возвраты (Statistics API) |
| `get_orders_report` | Заказы (Statistics API) |
| `get_statistics` | Детализация реализации v5 (устаревает) |
| `get_realization_report_legacy` | То же через Statistics API v5 |
| `create_paid_storage_report` | Создать отчёт о платном хранении |
| `get_paid_storage_status` | Статус отчёта платного хранения |
| `download_paid_storage_report` | Скачать отчёт платного хранения |
| `create_warehouse_remains_report` | Создать отчёт об остатках на складах |
| `get_warehouse_remains_status` | Статус отчёта остатков |
| `download_warehouse_remains_report` | Скачать отчёт остатков |
| `get_sales_funnel` | Воронка продаж (подписка «Джем») |
| `get_deductions_report` | Удержания за подмены |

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
| `documents` | documents-api.wildberries.ru |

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
