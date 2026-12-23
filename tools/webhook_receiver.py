#!/usr/bin/env python3
"""Учебный приёмник вебхуков: принимает GET/POST как операция «Вызвать URL» в GetCourse,
печатает метод, путь, параметры из URL, заголовки и тело, пишет строку в webhook.log.
Путь /getcourse_webhook/<ключ> повторяет адрес Salebot; проверяет client_id/phone/email и callback_text.
Запуск: python3 webhook_receiver.py [порт]   (по умолчанию 8787)"""
import json, sys, time
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs

class H(BaseHTTPRequestHandler):
    def _handle(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        n = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(n).decode("utf-8", "replace") if n else ""
        problems = []
        if not (q.get("client_id") or q.get("phone") or q.get("email")):
            problems.append("нет client_id, phone и email: клиента не найти")
        if not q.get("callback_text"):
            problems.append("нет callback_text: нечем сработать условию блока")
        if "{object" in self.path:
            problems.append("в URL остались неподставленные переменные {object...}")
        cond = "getcourse " + q["callback_text"] if q.get("callback_text") else None
        rec = {"time": time.strftime("%Y-%m-%d %H:%M:%S"), "method": self.command, "path": u.path,
               "params": q, "body": body, "block_condition": cond, "problems": problems}
        line = json.dumps(rec, ensure_ascii=False)
        print(line, flush=True)
        with open("webhook.log", "a", encoding="utf-8") as f:
            f.write(line + "\n")
        self.send_response(200 if not problems else 400)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.end_headers()
        self.wfile.write(json.dumps({"ok": not problems, "problems": problems}, ensure_ascii=False).encode())
    do_GET = do_POST = _handle
    def log_message(self, *a): pass

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
    print(f"Слушаю http://127.0.0.1:{port}/getcourse_webhook/<ключ>", flush=True)
    HTTPServer(("127.0.0.1", port), H).serve_forever()
