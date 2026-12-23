"""Отчёт по источникам: регистрации, доходимость, заказы, оплаты, выручка, цена продажи.

Запуск:  python3 otchet_po_metkam.py uchastniki.csv [rashody.csv]
Проверка: python3 otchet_po_metkam.py test
uchastniki.csv: email,utm_source,minut,zakaz,oplacheno   (один человек может встретиться дважды)
rashody.csv:    utm_source,rashod
"""
import csv
import sys


def schitat(stroki, rashody=()):
    lyudi = {}
    for s in stroki:
        email = s["email"].strip().lower()
        if not email:
            continue
        # Источник берём из первой регистрации, оплаты складываем, минуты берём наибольшие.
        c = lyudi.setdefault(email, {"src": (s["utm_source"] or "").strip().lower() or "без метки", "minut": 0, "zakaz": 0, "oplata": 0.0})
        c["minut"] = max(c["minut"], int(s["minut"] or 0))
        c["zakaz"] = max(c["zakaz"], int(s["zakaz"] or 0))
        c["oplata"] += float((s["oplacheno"] or "0").replace(",", "."))
    r = {x["utm_source"].strip().lower(): float(x["rashod"]) for x in rashody}
    itog = {}
    for c in lyudi.values():
        i = itog.setdefault(c["src"], dict(reg=0, prishli=0, zakaz=0, oplat=0, vyruchka=0.0))
        i["reg"] += 1
        i["prishli"] += c["minut"] > 0
        i["zakaz"] += c["zakaz"]
        i["oplat"] += c["oplata"] > 0
        i["vyruchka"] += c["oplata"]
    for src in r:
        itog.setdefault(src, dict(reg=0, prishli=0, zakaz=0, oplat=0, vyruchka=0.0))
    for src, i in itog.items():
        i["rashod"] = r.get(src, 0.0)
        i["cena_prodazhi"] = i["rashod"] / i["oplat"] if i["oplat"] else None
    return dict(sorted(itog.items(), key=lambda x: -x[1]["vyruchka"]))


def chitat(put):
    with open(put, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def test():
    d = [
        dict(email="A@x.ru", utm_source="VK", minut="50", zakaz="1", oplacheno="100"),
        dict(email="a@x.ru ", utm_source="tg", minut="", zakaz="", oplacheno="50,5"),
        dict(email="b@x.ru", utm_source="", minut="0", zakaz="", oplacheno=""),
    ]
    i = schitat(d, [dict(utm_source="vk", rashod="300"), dict(utm_source="ads", rashod="10")])
    assert i["vk"] == dict(reg=1, prishli=1, zakaz=1, oplat=1, vyruchka=150.5, rashod=300.0, cena_prodazhi=300.0)
    assert i["без метки"]["reg"] == 1 and i["ads"]["cena_prodazhi"] is None and "tg" not in i
    print("ok")


def main():
    if sys.argv[1:] == ["test"]:
        return test()
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    itog = schitat(chitat(sys.argv[1]), chitat(sys.argv[2]) if len(sys.argv) == 3 else ())
    print("| Источник | Регистрации | Пришли | Заказы | Оплатили | Выручка, ₽ | Расход, ₽ | Цена продажи, ₽ |")
    print("|---|---|---|---|---|---|---|---|")
    for src, i in itog.items():
        dohod = f"{i['prishli']} ({i['prishli'] * 100 // i['reg']}%)" if i["reg"] else "0"
        cena = f"{i['cena_prodazhi']:,.0f}" if i["cena_prodazhi"] is not None else "—"
        print(f"| {src} | {i['reg']} | {dohod} | {i['zakaz']} | {i['oplat']} | {i['vyruchka']:,.0f} | {i['rashod']:,.0f} | {cena} |".replace(",", " "))


if __name__ == "__main__":
    main()
