(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const quiz = $('#quiz'), info = $('#info'), stage = $('#stage');
  const bridge = document.getElementById('ql-ads')?.qlTilda;
  const arrow = '<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg>';
  const back = '<button class="back" type="button" data-back>'+arrow+'Назад</button>';
  const params = new URLSearchParams(location.search);
  const attribution = {};
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','oppref']) {
    const value = params.get(key);
    if (value) attribution[key] = value.slice(0,300).replace(/[\r\n]/g,' ');
  }

  const when = ['Время','Когда удобнее заниматься?',['Утром','Днём','Вечером','Расписание гибкое']];
  const format = ['Формат','Какой формат вам ближе?',['В группе своего уровня','Один на один с преподавателем','Хочу сравнить оба варианта']];
  const questions = {
    adult: [
      ['Цель','Где вы хотите говорить по-казахски?',['В повседневной жизни','На работе с коллегами и клиентами','Дома с родными','Везде, где есть возможность']],
      ['Уровень','Как у вас сейчас с казахским?',['Начинаю с нуля','Понимаю, но отвечаю по-русски','Могу поддержать простой разговор','Говорю и хочу звучать естественнее']],
      ['Трудности','Что сейчас сложнее всего?',['Не знаю, с чего начать','Трудно подобрать слова','Боюсь ошибиться','Не с кем практиковаться']],
      format, when
    ],
    child: [
      ['Возраст','Сколько лет ребёнку?',['До 6 лет','6–9 лет','10–13 лет','14 лет и старше']],
      ['Цель','Что важнее всего для ребёнка?',['Разговаривать с близкими','Лучше понимать уроки в школе','Подготовиться к казахской школе','Общаться с друзьями']],
      ['Уровень','Как у ребёнка с казахским?',['Пока не знает язык','Знает отдельные слова','Понимает, но отвечает по-русски','Уже говорит простыми фразами']],
      format, when
    ]
  };
  const examples = {
    adult: [
      'В кафе попробуйте заказать чай. «Бір шай беріңізші» — «Дайте, пожалуйста, один чай».',
      'На работе предложите созвон. «Қашан сөйлесе аламыз?» — «Когда мы можем поговорить?»',
      'Спросите близкого человека за ужином. «Күнің қалай өтті?» — «Как прошёл твой день?»',
      'Начните знакомство с вопроса. «Сіз қай қаладансыз?» — «Вы из какого города?»'
    ],
    child: [
      'Предложите ребёнку позвать бабушку на чай. «Әже, шай ішесіз бе?» — «Бабушка, будете чай?»',
      'Потренируйте просьбу на уроке. «Қайталаңызшы» — «Повторите, пожалуйста».',
      'Поиграйте в школу. Спросите «Қалам қайда?» — «Где ручка?» Пусть ребёнок найдёт её и ответит «Міне!» — «Вот!»',
      'Попробуйте вместе пригласить друга в игру. «Бірге ойнайық!» — «Давай поиграем вместе!»'
    ]
  };
  const labels = {adult:'Для взрослых',child:'Для детей'};
  let type, step, answers, direct = false;
  function track(event, data = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event, demo:!bridge, landing_variant:'gpt-ads', product:type || 'unknown', ...data});
  }
  function show(markup) {
    bridge?.unmount();
    stage.innerHTML = markup;
    if (!quiz.open) quiz.showModal();
    quiz.scrollTop = 0;
    $('#qtitle').focus({preventScroll:true});
  }
  function start(product) {
    direct = false;
    type = product;
    step = 0;
    answers = [];
    track('quiz_start');
    render();
  }
  function render() {
    const list = questions[type];
    const last = step === list.length;
    const head = '<div class="step">'+labels[type]+'<span>'+(last?'Ваш результат':(step+1)+' из '+list.length)+'</span></div>';
    if (last) return contacts(head);
    const [,title,options] = list[step];
    show(head+'<h2 id="qtitle" tabindex="-1">'+title+'</h2>'+
      options.map((text,i)=>'<button class="choice" data-index="'+i+'" aria-pressed="'+(answers[step]===i)+'">'+text+arrow+'</button>').join('')+back);
  }
  function comment() {
    return ['Заявка с посадочной GPT Ads',direct ? 'Оставил контакт без теста' : labels[type],
      ...(direct ? [] : questions[type].map(([field,,options],i)=>field+': '+options[answers[i]])),
      ...Object.entries(attribution).map(([key,value])=>key+': '+value)
    ].join('\n');
  }
  function contacts(head) {
    const caption = direct ? 'Оставьте контакт' : ['Занятия в группе','Индивидуальные занятия','Группа или индивидуально'][answers[3]];
    const demo = direct ? '' : examples[type][answers[type==='adult'?0:1]];
    const intro = head+'<h2 id="qtitle" tabindex="-1">'+caption+'</h2>'+
      (demo ? '<p class="result">'+demo+'</p>' : '')+
      '<p>Пришлём в WhatsApp расписание и стоимость '+(!direct && answers[3]===2?'обоих форматов.':'занятий.')+'</p>';
    const returnButton = direct ? '<button class="back" type="button" data-finish>'+arrow+'Назад</button>' : back;
    if (bridge) {
      show(intro+'<div data-ql-slot></div>'+returnButton);
      bridge.mount(stage.querySelector('[data-ql-slot]'), comment(), () => {
        track('lead_created',{path:direct?'direct':'quiz'});
        showThanks(true);
      });
      return;
    }
    show(intro+
      '<form autocomplete="off"><label for="name">'+(type==='child'?'Имя родителя':'Ваше имя')+'</label>'+
      '<input id="name" name="person" required maxlength="70" placeholder="Имя">'+
      '<label for="phone">Номер WhatsApp</label>'+
      '<input id="phone" name="phone" type="tel" inputmode="tel" placeholder="+7 (___) ___-__-__" maxlength="24" required>'+
      '<button class="cta" type="submit">Получить расписание и цены'+arrow+'</button>'+
      '<small>Нажимая кнопку, вы соглашаетесь на обработку персональных данных для связи с вами.</small></form>'+returnButton);
    const person = $('#name'), phone = $('#phone');
    for (const input of [person,phone]) input.oninput = () => input.setCustomValidity('');
    stage.querySelector('form').onsubmit = e => {
      e.preventDefault();
      if (!/\p{L}/u.test(person.value)) {
        person.setCustomValidity('Укажите имя.');
        return person.reportValidity();
      }
      const digits = phone.value.replace(/\D/g,'');
      if (!/^\+?[\d()\s-]+$/.test(phone.value.trim()) || !/^(?:[78])?\d{10}$/.test(digits)) {
        phone.setCustomValidity('Укажите номер с кодом +7, например +7 (700) 123-45-67.');
        return phone.reportValidity();
      }
      // The GitHub preview never sends or stores the form.
      show('<h2 id="qtitle" tabindex="-1">Не удалось отправить заявку</h2><p class="ql-unavailable" role="status">Заявку не удалось отправить. <a href="https://www.qazline.kz/">Свяжитесь с нами через сайт Qazline</a>.</p><button class="cta" data-finish>Готово</button>');
    };
  }
  function showThanks(confirmed) {
    show('<img class="thanks-photo" src="../media/qazline-13.webp" width="760" height="1140" alt="">'+
      '<h2 id="qtitle" tabindex="-1" lang="kk">Рақмет!</h2>'+
      (confirmed ? '<p>Заявка принята. Напишем вам в WhatsApp и пришлём расписание и цены.</p>' : '')+
      (confirmed ? '<a class="qazline-instagram-cta" href="https://www.instagram.com/qazline.kz/" target="_blank" rel="noopener noreferrer">Подпишитесь на наш Instagram</a>' : '')+
      '<button class="cta" data-finish>Готово</button>');
  }
  function selectProduct() {
    show('<h2 id="qtitle" tabindex="-1">Выберите курс</h2>'+
      Object.entries(labels).map(([key,title])=>'<button class="choice" data-start="'+key+'">'+title+arrow+'</button>').join(''));
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if (data.info) {
      const faq = data.info === 'faq';
      $('#ititle').textContent = button.textContent;
      $('#questions').hidden = !faq;
      $('#explain').hidden = faq;
      info.showModal();
      info.scrollTop = 0;
    } else if (button.id==='choose') {
      info.close();
      selectProduct();
    } else if (button.matches('.close,[data-finish]')) {
      button.closest('dialog').close();
    } else if ('direct' in data) {
      direct = true;
      type = undefined;
      track('direct_start');
      contacts('');
    } else if ('select' in data) {
      selectProduct();
    } else if (data.start) {
      start(data.start);
    } else if ('index' in data) {
      answers[step] = Number(data.index);
      step++;
      track('quiz_step_'+step,{step});
      if (step === questions[type].length) track('quiz_complete');
      render();
    } else if ('back' in data) {
      if (step===0) return selectProduct();
      step--;
      render();
    }
  });
  quiz.addEventListener('close',()=>{bridge?.unmount();stage.replaceChildren()});
  track('landing_view');
  const preset = params.get('type');
  if (!bridge && params.get('preview')==='thanks') showThanks(false);
  else if (preset==='adult' || preset==='child') start(preset);
})();
