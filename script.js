/* =========================================================
   НАСТРОЙКИ САЙТА — МЕНЯЙТЕ ЗДЕСЬ
   Название бренда, Telegram и почта подставляются во все
   места страницы автоматически (шапка, контакты, подвал).
   ========================================================= */
const SITE_CONFIG = {
  brand: 'Kanzaev Studio',

  // Ссылка на Telegram и текст, который показывается рядом.
  // Замените на свой аккаунт, например: https://t.me/ivan_petrov
  telegramUrl: 'https://t.me/kanzaev_studio',
  telegramText: '@kanzaev_studio',

  // Рабочая почта для заявок.
  email: 'hello@kanzaev.studio',
};

/* =========================================================
   Дальше — логика страницы. Обычно менять ничего не нужно.
   ========================================================= */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---------- 1. Подстановка настроек ---------- */
  function applyConfig() {
    $$('[data-site="brand"]').forEach((el) => { el.textContent = SITE_CONFIG.brand; });

    $$('[data-site-link="telegram"]').forEach((el) => { el.href = SITE_CONFIG.telegramUrl; });
    $$('[data-site-text="telegram"]').forEach((el) => { el.textContent = SITE_CONFIG.telegramText; });

    const mailHref = 'mailto:' + SITE_CONFIG.email;
    $$('[data-site-link="email"]').forEach((el) => { el.href = mailHref; });
    $$('[data-site-text="email"]').forEach((el) => { el.textContent = SITE_CONFIG.email; });

    $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

    document.title = SITE_CONFIG.brand + ' — дизайн и разработка сайтов';
  }

  /* ---------- 2. Шапка: фон при скролле ---------- */
  function initHeader() {
    const header = $('.header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 3. Мобильное меню ---------- */
  function initMenu() {
    const burger = $('.burger');
    const nav = $('#nav');
    if (!burger || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };

    burger.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    $$('a', nav).forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 1020) setOpen(false); });
  }

  /* ---------- 4. Анимация появления блоков ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- 5. Форма: Telegram или почта ---------- */
  function initForm() {
    const form = $('#contact-form');
    if (!form) return;

    const status = $('#form-status');
    const fields = {
      name: $('#f-name'),
      contact: $('#f-contact'),
      message: $('#f-message'),
    };

    function setStatus(text, type) {
      status.textContent = text;
      status.className = 'form__status' + (type ? ' is-' + type : '');
    }

    function showError(input, text) {
      const wrap = input.closest('.form__field');
      const error = wrap ? $('.form__error', wrap) : null;
      if (wrap) wrap.classList.toggle('has-error', Boolean(text));
      if (error) error.textContent = text || '';
    }

    function validate() {
      let ok = true;
      const name = fields.name.value.trim();
      const contact = fields.contact.value.trim();
      const message = fields.message.value.trim();

      if (name.length < 2) { showError(fields.name, 'Напишите, как к вам обращаться.'); ok = false; }
      else showError(fields.name, '');

      if (contact.length < 3) { showError(fields.contact, 'Укажите Telegram или email для ответа.'); ok = false; }
      else showError(fields.contact, '');

      if (message.length < 10) { showError(fields.message, 'Опишите задачу чуть подробнее — хотя бы пару предложений.'); ok = false; }
      else showError(fields.message, '');

      return ok;
    }

    function buildMessage() {
      const name = fields.name.value.trim();
      const contact = fields.contact.value.trim();
      const message = fields.message.value.trim();
      return (
        'Здравствуйте! Хочу обсудить сайт.\n\n' +
        'Меня зовут: ' + name + '\n' +
        'Контакт для связи: ' + contact + '\n\n' +
        'Задача:\n' + message
      );
    }

    async function copyText(text) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (err) { /* переходим к запасному способу */ }

      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const done = document.execCommand('copy');
        document.body.removeChild(ta);
        return done;
      } catch (err) {
        return false;
      }
    }

    // Не даём форме перезагрузить страницу: заявку отправляем только через Telegram или почту
    form.addEventListener('submit', (e) => e.preventDefault());

    $$('[data-action]', form).forEach((button) => {
      button.addEventListener('click', async (event) => {
        event.preventDefault();

        if (!validate()) {
          setStatus('Проверьте поля формы — я отметил, что нужно поправить.', 'error');
          const firstError = $('.has-error input, .has-error textarea', form);
          if (firstError) firstError.focus();
          return;
        }

        const text = buildMessage();
        const action = button.getAttribute('data-action');

        if (action === 'telegram') {
          const copied = await copyText(text);
          window.open(SITE_CONFIG.telegramUrl, '_blank', 'noopener');
          setStatus(
            copied
              ? 'Текст заявки скопирован. Вставьте его в чат Telegram — откроется в новой вкладке.'
              : 'Открываю Telegram. Скопируйте текст из формы и вставьте его в чат.',
            'ok'
          );
        }

        if (action === 'email') {
          const subject = 'Заявка с сайта — ' + fields.name.value.trim();
          const href = 'mailto:' + SITE_CONFIG.email +
            '?subject=' + encodeURIComponent(subject) +
            '&body=' + encodeURIComponent(text);
          window.location.href = href;
          setStatus('Открываю почтовый клиент с готовым письмом. Если он не открылся — напишите на ' + SITE_CONFIG.email + '.', 'ok');
        }
      });
    });

    // Убираем ошибку, как только пользователь начал исправлять поле
    Object.keys(fields).forEach((key) => {
      fields[key].addEventListener('input', () => {
        if (fields[key].closest('.form__field').classList.contains('has-error')) {
          showError(fields[key], '');
        }
      });
    });
  }

  /* ---------- Запуск ---------- */
  function init() {
    applyConfig();
    initHeader();
    initMenu();
    initReveal();
    initForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
