#!/bin/sh
# Имитация вызова «Вызвать URL» из процесса GetCourse (POST). Данные вымышленные.
BASE="${1:-http://127.0.0.1:8787/getcourse_webhook/TEST_KEY}"
echo "1) полная оплата";   curl -g -s -X POST "$BASE?client_id=12345&callback_text=paid&email=test@example.com";    echo
echo "2) частичная оплата"; curl -g -s -X POST "$BASE?client_id=12345&callback_text=partial&email=test@example.com"; echo
echo "3) клиент не из бота (нет sb_id, только email)"; curl -g -s -X POST "$BASE?callback_text=paid&email=test@example.com"; echo
echo "4) ошибка: переменные не подставлены"; curl -g -s -X POST "$BASE?client_id={object.user.sb_id}&callback_text=paid"; echo
echo "5) ошибка: нет данных клиента"; curl -g -s -X POST "$BASE?callback_text=paid"; echo
