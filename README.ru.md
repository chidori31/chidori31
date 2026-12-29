## Инструменты разработчика и проверка данных

Пишу на Python и TypeScript. Разбираюсь, где тормозит CI, почему пропадают заказы и как проверить расхождения в документах.

[**Попробовать все четыре проекта →**](https://chidori31.github.io/chidori31/ru/) · [Данные и методика](https://github.com/chidori31/chidori31/blob/main/EXAMPLES.md) · [English](https://github.com/chidori31)

### [Runbend](https://github.com/chidori31/runbend) · Какую задачу CI ускорить первой?

В [одном из запусков Vite](https://github.com/vitejs/vite/actions/runs/52150544006) шаг `Test serve` встречается в шести задачах. Если ускорить его вдвое во всех шести, суммарное время работы сократится на **172 секунды**. Результат сборки появится на **51 секунду** раньше. Остальное время задачи выполняются параллельно.

[![Прогноз Runbend при ускорении Test serve вдвое. Время сборки меняется с 6 мин 16 с до 5 мин 25 с.](docs/assets/runbend.png)](https://chidori31.github.io/runbend/#demo=vite&step=Test+serve&cut=50)

[Повторить расчёт](https://chidori31.github.io/runbend/#demo=vite&step=Test+serve&cut=50) · [Ускорить только Windows](https://chidori31.github.io/runbend/#demo=vite&job=161260266313&cut=50) · [Запустить из терминала](https://github.com/chidori31/runbend/blob/main/docs/cli.md)

### Другие проекты

| Проект | Что попробовать |
| --- | --- |
| [SyncGuard](https://github.com/chidori31/SyncGuard) | [Воспроизвести сбой 1С](https://chidori31.github.io/chidori31/ru/#checks-outage) и проверить, почему два расхождения со сделками Битрикс24 остаются открытыми. |
| [Document Intelligence](https://github.com/chidori31/document-intelligence) | [Сравнить договор с приложением](https://chidori31.github.io/chidori31/ru/#terms-conflict) и найти строки, где указаны 10 и 15 рабочих дней. |
| [Кабинет покупателя](https://github.com/chidori31/buyer-cabinet) | [Открыть заявку](https://chidori31.github.io/buyer-cabinet/), найти `тройник` и выгрузить две найденные строки в CSV. |

Для заказов и документов использованы учебные данные. Для CI показан прогноз по записи реального запуска.

Если инструмент ошибся, откройте issue в репозитории проекта. Приложите небольшой обезличенный пример и ожидаемый результат.
