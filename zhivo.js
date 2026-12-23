// Анимации главной. Без JS и при «уменьшить движение» страница остаётся обычной.
(() => {
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const vd = $("#vd"), v = $("video", vd);
  $("#vopen").onclick = () => { vd.showModal(); v.currentTime = 0; v.play().catch(() => {}); };
  vd.addEventListener("close", () => v.pause());
  vd.addEventListener("click", e => { if (e.target === vd) vd.close(); });

  // Бот поддержки: реплики и ветки из salebot/14-podderzhka-uchenikov.json
  const BOT = {
    start: ["Здравствуйте! Это помощник учеников.\n\nЧто случилось?", ["Не открывается урок", "lesson"], ["Не пришло письмо", "mail"], ["Хочу вернуть деньги", "stop"], ["Позвать человека", "email"]],
    lesson: ["1. Проверьте, что вошли с той почтой, на которую покупали.\n2. Откройте урок в другом браузере или в режиме инкогнито.\n3. Посмотрите, принято ли предыдущее задание: следующий урок может ждать проверки.\n\nПомогло?", ["Да, спасибо", "done"], ["Нет, нужна помощь", "email"]],
    mail: ["1. Проверьте папки «Спам» и «Рассылки».\n2. Проверьте, нет ли опечатки в почте в профиле.\n3. Добавьте адрес школы в контакты.\n\nПомогло?", ["Да, спасибо", "done"], ["Нет, нужна помощь", "email"]],
    stop: ["Понял, зову человека. Напишите, пожалуйста, e-mail, на который оформлено обучение.", ["anna@example.com", "what"], ["моя почта", "wrong"]],
    email: ["Передам человеку. На какой e-mail оформлено обучение?", ["anna@example.com", "what"], ["моя почта", "wrong"]],
    wrong: ["Не похоже на e-mail. Пример: name@mail.ru", ["anna@example.com", "what"]],
    what: ["Опишите одним сообщением, что не получается: какой урок или заказ, что видите на экране.", ["Урок 2, белый экран", "sent"], ["Заказ оплачен дважды", "sent"]],
    sent: ["Спасибо, обращение передано. Ответим здесь в рабочее время.", ["Начать заново", "start"]],
    done: ["Отлично! Если что-то ещё понадобится, напишите /start.", ["/start", "start"]]
  };
  const talk = $("#talk"), keys = $("#keys"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const say = (cls, text) => {
    const m = document.createElement("p");
    m.className = cls; m.textContent = text; talk.append(m);
    talk.scrollTop = talk.scrollHeight;
    return m;
  };
  const step = (id, wait) => {
    const [text, ...btns] = BOT[id], m = say("bot", text);
    keys.replaceChildren();
    if (!calm) m.classList.add("typing");
    setTimeout(() => {
      m.classList.remove("typing");
      btns.forEach(([label, next]) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = label;
        b.onclick = () => { if (next === "start") talk.replaceChildren(); else say("me", label); step(next, 700); keys.focus(); };
        keys.append(b);
      });
    }, calm ? 0 : wait);
  };
  keys.tabIndex = -1;
  talk.replaceChildren();
  step("start", 0);

  // Телефон: остальные цены открываются кнопкой
  $("#allp").onclick = () => $(".price").classList.add("open");

  // ИИ-бот: выбранная модель попадает в схему
  const aim = $("#aim");
  $$("[name=ai]").forEach(x => x.addEventListener("change", () => { aim.textContent = x.value; }));

  if (matchMedia("(prefers-reduced-motion:reduce)").matches || !("IntersectionObserver" in window)) return;

  const seen = (el, fn, threshold = .35) => new IntersectionObserver((es, o) => {
    if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); }
  }, { threshold }).observe(el);
  const show = (els, step) => els.forEach((el, i) => el.animate(
    [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
    { duration: 420, delay: i * step, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));

  // Схема: блоки загораются по порядку, потом один раз показывается вторая ветка
  const branch = () => show($$($("#yes").checked ? ".by>*" : ".bn>*"), 220);
  show($$(".who .node"), 350);
  let touched = false;
  $$("[name=pay]").forEach(x => x.addEventListener("change", () => { touched = true; branch(); }));
  const flip = (id, ms) => setTimeout(() => { if (!touched) { $(id).checked = true; branch(); } }, ms);
  const flow = $(".flow");
  flow.classList.add("soon");
  seen(flow, () => {
    flow.classList.remove("soon");
    show($$(".flow>*"), 230);
    flip("#no", 4500);
    flip("#yes", 8000);
  }, .25);

  // Шаги запуска листаются сами один раз, пока человек не вмешался
  // На телефоне сценка играет, когда до неё долистали
  $$(".pane").forEach(p => seen(p, () => p.classList.add("play"), .5));
  seen($(".scn"), () => $(".scn").classList.add("play"));
  const run = $(".run"), steps = $$("[name=run]");
  seen(run, () => {
    if (innerWidth <= 600) return;
    run.classList.add("play");
    if (innerWidth <= 960) return;
    let i = 0;
    run.classList.add("auto");
    const stop = () => { clearInterval(t); run.classList.remove("auto"); };
    const t = setInterval(() => {
      if (run.matches(":hover")) return;
      steps[++i % steps.length].checked = true;
      if (i >= steps.length) stop();
    }, 4500);
    ["pointerdown", "keydown"].forEach(e => run.addEventListener(e, stop, { once: true }));
  });

  // ИИ-бот отвечает в разное время суток, пока блок на экране
  const aib = $("#aib"), aia = $("#aia"), aiq = $("#aiq"), hops = $$(".hop li");
  const DAY = [
    ["03:12", "Где запись вебинара?", "Запись в уроке 1, вкладка «Материалы». Входите с почтой, на которую покупали курс."],
    ["14:05", "Когда откроется урок 3?", "Сразу после проверки задания к уроку 2. Куратор ответит в комментариях к нему."],
    ["23:40", "Хочу вернуть деньги", "Передал ваш вопрос сотруднику. Он напишет вам утром."]
  ];
  let ai = 0, aiOn = false, aiBusy = false;
  const pause = ms => new Promise(r => setTimeout(r, ms));
  const pop = el => el.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
  const talkAi = async () => {
    if (aiBusy) return;
    aiBusy = true;
    while (aiOn) {
      const [time, q, a] = DAY[ai++ % DAY.length];
      aib.classList.toggle("day", time === "14:05");
      $("#ait").textContent = time; aiq.textContent = q; aia.style.opacity = 0;
      hops.forEach(h => h.classList.remove("on"));
      pop(aiq);
      for (const h of hops) { await pause(700); h.classList.add("on"); }
      aia.textContent = a; aia.style.opacity = 1; pop(aia);
      await pause(4200);
    }
    aiBusy = false;
  };
  new IntersectionObserver(es => { aiOn = es.at(-1).isIntersecting; if (aiOn) talkAi(); }, { threshold: .3 }).observe(aib);

  // Навыки раскрываются лесенкой
  const sk = $(".sk");
  sk.addEventListener("toggle", () => { if (sk.open) show($$(".skills>li"), 45); });

  // Блоки у фото чуть двигаются за курсором
  const who = $(".who");
  if (matchMedia("(hover:hover)").matches) $(".hero").addEventListener("pointermove", e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    $$(".node", who).forEach((n, i) => { const k = [22, -16, 28][i]; n.style.setProperty("--mx", x * k + "px"); n.style.setProperty("--my", y * k + "px"); });
  });

  // Первый экран и заголовки выезжают по очереди
  show($$(".ht>*"), 110);
  $$("main h2").forEach(h => {
    if (h.getBoundingClientRect().top < innerHeight) return;
    h.style.opacity = 0;
    seen(h, () => { h.style.opacity = ""; show([h], 0); }, .2);
  });

  // Находки, опыт, цены и шаги появляются лесенкой, если они ещё ниже экрана
  [".finds", ".jobs", ".steps", "#price ul", ".faq", ".ail"].forEach(q => {
    const el = $(q);
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("soon");
    seen(el, () => { el.classList.remove("soon"); show([...el.children], 60); }, .08);
  });
})();
