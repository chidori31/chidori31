## Инструменты разработчика и проверка данных

Пишу на Python и TypeScript. Разбираюсь, где тормозит CI, почему пропадают заказы и как проверить расхождения в документах.

[**Открыть восемь проектов в браузере →**](https://chidori31.github.io/chidori31/ru/) · [Данные и методика](https://github.com/chidori31/chidori31/blob/main/EXAMPLES.md) · [English](https://github.com/chidori31)

### [Runbend](https://github.com/chidori31/runbend) · Какую задачу CI ускорить первой?

В [одном из запусков Vite](https://github.com/vitejs/vite/actions/runs/52150544006) ускорение шага `Test serve` вдвое во всех шести задачах убрало бы 172 секунды работы и 51 секунду ожидания. Если сократить время двух задач на 136 секунд, сборка уложится в **4 минуты**. Выигрыш по сравнению с первым вариантом составит **85 секунд**.

[![Прогноз Runbend на одном запуске Vite. Первый вариант даёт 5:25, второй — 4:00.](docs/assets/runbend.png)](https://chidori31.github.io/runbend/#demo=vite&target=240&cap=50&a_step=Test+serve&a_cut=50)

[**Сравнить оба варианта**](https://chidori31.github.io/runbend/#demo=vite&target=240&cap=50&a_step=Test+serve&a_cut=50) · [Windows и macOS](https://chidori31.github.io/runbend/#demo=vite&job=161260266265&cut=50&a_job=161260266313&a_cut=50) · [Автономная версия и CLI](https://github.com/chidori31/runbend/releases/latest)

Повторится ли результат? В [следующих 11 сопоставимых запусках Vite](https://chidori31.github.io/runbend/series/ru/) сокращение шага `Test serve` вдвое дало бы от 31 до 46 секунд выигрыша в каждом запуске. Можно [сравнить свои сборки по одной публичной ссылке](https://chidori31.github.io/runbend/rank/ru/) или [запустить три примера в терминале без сети](https://chidori31.github.io/chidori31/ru/runbend/#cli).

[**А если финиш не меняется?**](https://chidori31.github.io/runbend/series/ru/#work) В запуске № 34840 сборка всё равно ждёт Windows и заканчивается за 4:30. Если сократить работу на macOS на 105 секунд, сумма минут по задачам после округления уменьшится с 23 до 21.

### Другие проекты

| Проект | Что попробовать |
| --- | --- |
| [SyncGuard](https://github.com/chidori31/SyncGuard) | [Изменить срок с пяти до шести минут](https://chidori31.github.io/chidori31/ru/syncguard/deadlines/) или [воспроизвести сбой 1С](https://chidori31.github.io/chidori31/ru/syncguard/#checks-outage). |
| [Document Intelligence](https://github.com/chidori31/document-intelligence) | [Сравнить договор с приложением](https://chidori31.github.io/chidori31/ru/documents/#terms-conflict) и [открыть отчёт для печати](https://chidori31.github.io/chidori31/assets/terms-conflict.html) со строками, где указаны 10 и 15 рабочих дней. |
| [Кабинет покупателя](https://github.com/chidori31/buyer-cabinet) | [Открыть заявку](https://chidori31.github.io/buyer-cabinet/), найти `тройник` и распечатать две строки. [Лист целиком (PDF)](https://chidori31.github.io/buyer-cabinet/docs/quote.pdf) |
| [Training](https://github.com/chidori31/training-booking-system) | [Сравнить часы PostgreSQL при блокировке](https://chidori31.github.io/chidori31/ru/training/clock/) или [узнать, кто получит место](https://chidori31.github.io/chidori31/ru/training/#queue-promoted) после отмены. |
| [CampusOps](https://github.com/chidori31/campusops-infrastructure-lab) | [Воспроизвести конфликт в PATCH](https://chidori31.github.io/chidori31/ru/campusops/#patch-conflict) и проверить, какие поля сохранились после ответа 409. |
| [University News](https://github.com/chidori31/university-news-crossposter) | [Проверить свою новость](https://chidori31.github.io/university-news-crossposter/) для Telegram, MAX и VK. Узнать, как [один знак](https://chidori31.github.io/chidori31/ru/news/#draft-separate) меняет подпись к фото. |
| [Тренажёр ВСМ](https://github.com/chidori31/vsm-training-platform) | [Показать только завершённые попытки](https://chidori31.github.io/chidori31/ru/vsm/#roster-complete) и проверить, какие решения может разобрать инструктор. |

Для CI показан прогноз по записи реального запуска. В остальных примерах использованы учебные данные. В [демо](https://chidori31.github.io/chidori31/ru/) можно скопировать ссылку на выбранный результат или сохранить его в PNG.

### Вклад участников

В Runbend вошли три внешних PR. [Hiue259](https://github.com/chidori31/runbend/pull/3) показал, [как сокращение на 12 секунд даёт больший выигрыш, чем на 40](https://github.com/chidori31/runbend/blob/main/docs/snapshot.md#compare-a-repeated-step-across-parallel-jobs). [ame-ml-ai](https://github.com/chidori31/runbend/pull/5) убрал предупреждение Firefox на страницах сравнения. [Debykyl88](https://github.com/chidori31/runbend/pull/7) исправил подсказку при лимите 100 %.

[Задачи для первого вклада](https://github.com/chidori31/runbend/labels/good%20first%20issue). В [примере из четырёх задач](https://github.com/chidori31/runbend/issues/8) нужно объяснить, как одна из них может завершиться раньше, если её длительность менять нельзя.

В [PR для SyncGuard](https://github.com/chidori31/SyncGuard/pull/2) предложили экспорт сверки в JSON. В учебном примере при отсутствии расхождений сумма равна `"0.00"`, а при недоступности источника — `null`.

Если инструмент ошибся, откройте issue в репозитории проекта. Приложите небольшой обезличенный пример и ожидаемый результат.
