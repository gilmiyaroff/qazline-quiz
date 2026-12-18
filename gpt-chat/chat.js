(() => {
  'use strict';
  const wrapper = document.getElementById('ql-chat');
  const bridge = wrapper?.qlTilda;
  const $ = s => (wrapper || document).querySelector(s);
  const root = $('#chat'), thread = $('#thread'), initial = $('#greeting').cloneNode(true);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const params = new URLSearchParams(location.search);
  const tags = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','oppref']
    .filter(k => params.get(k)).map(k => k+': '+params.get(k).replace(/[\r\n]/g,' ').slice(0,300));
  const question = (field,text,options) => ({field,text,options});
  const first = question('Ученик','Для кого вы ищете уроки казахского?',['Для себя','Для ребёнка']);
  const time = ['Утром','Днём','Вечером','Время гибкое'];
  const formats = ['В группе','Индивидуально','Хочу сравнить оба варианта'];
  const adult = [
    question('Цель','В каких ситуациях вам пригодится казахский?',['В повседневной жизни','На работе','В общении с близкими','Хочу свободно говорить везде']),
    question('Уровень','Как у вас сейчас с казахским?',['Начинаю с нуля','Понимаю, но отвечаю по-русски','Говорю простыми фразами','Уже поддерживаю разговор']),
    question('Практика','Что вам хотелось бы отработать в первую очередь?',['Понимать речь на слух','Быстрее подбирать слова','Говорить без стеснения','Улучшить произношение']),
    question('Формат','Как вам удобнее заниматься онлайн с преподавателем?',formats),
    question('Время','Когда вам удобнее заниматься?',time)
  ];
  const child = [
    question('Возраст','Сколько лет ребёнку?',['До 6 лет','6–9 лет','10–13 лет','14 лет и старше']),
    question('Цель','Для чего ребёнку казахский?',['Общаться с родными','Лучше понимать уроки в школе','Подготовиться к казахской школе','Разговаривать с друзьями']),
    question('Уровень','Как у ребёнка сейчас с казахским?',['Пока не знает язык','Знает отдельные слова','Понимает, но отвечает по-русски','Может поддержать разговор']),
    question('Формат','Как ребёнку будет комфортнее заниматься онлайн?',formats),
    question('Время','Когда ребёнку удобно заниматься?',time)
  ];
  const context = [
    ['На уроках можно разыграть знакомую ситуацию. Например, как объяснить водителю, где остановиться.',
     'Тогда можно потренироваться отвечать коллегам и договариваться о встречах.',
     'Можно начать с бесед за ужином. Например, научиться рассказывать, как прошёл день.',
     'Будем опираться на знакомые ситуации, от заказа кофе до разговора с коллегами.'],
    ['Можно начать с коротких разговоров дома. Например, вместе позвать бабушку на чай.',
     'На занятиях можно потренироваться понимать задания и отвечать учителю.',
     'Можно разыграть первый день в школе. Ребёнок познакомится с одноклассниками и научится задавать вопросы учителю.',
     'Можно разыграть знакомство на площадке и научиться приглашать друзей в игру.']
  ];
  let answers = [], busy = false, finished = false, timer;
  function steps() { return [first,...(answers[0]===1 ? child : adult)]; }
  function product() { return answers.length ? (answers[0] ? 'child' : 'adult') : 'unknown'; }
  function track(event,extra={}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event,landing_variant:'gpt-chat',product:product(),demo:!bridge,...extra});
  }
  function preface(index) {
    if (index===1 && answers[0]===0) return 'Давайте подберём курс под вашу цель.';
    if (index===(answers[0]===1 ? 3 : 2)) return context[answers[0]][answers[index-1]];
    if (index===5) return ['В группе можно практиковаться с учениками своего уровня.','На индивидуальных занятиях можно двигаться в своём темпе.','Тогда предложим расписание и цены для обоих форматов.'][answers[4]];
    return '';
  }
  function comment() {
    return ['GPT Ads · Подбор в чате',...steps().map((q,i)=>q.field+': '+q.options[answers[i]]),...tags].join('\n');
  }
  function element(tag,cls,text) {
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    if(text) el.textContent=text;
    return el;
  }
  function message(parts) {
    const agent=element('div','agent');
    const avatar=element('div','avatar');
    avatar.setAttribute('aria-hidden','true');
    const words=element('div','words');
    for(const text of parts.filter(Boolean)) words.append(element('p','',text));
    agent.append(avatar,words);
    return agent;
  }
  function buildTurn(i) {
    if(i===0) return initial.cloneNode(true);
    const turn=element('div','turn');
    const q=steps()[i];
    turn.append(message([preface(i),q.text]));
    return turn;
  }
  function addOptions(turn,i) {
    if(i===0) return;
    const q=steps()[i], group=element('div','choices');
    group.setAttribute('role','group');
    group.setAttribute('aria-label',q.text);
    q.options.forEach((name,n)=>{
      const btn=element('button','answer',name);
      btn.dataset.pick=n;
      group.append(btn);
    });
    turn.append(group);
  }
  function addReply(turn,i) {
    turn.querySelector('.choices')?.remove();
    turn.querySelector('.hint')?.remove();
    const row=element('div','sent');
    const label=steps()[i].options[answers[i]];
    const reply=element('button','reply',label);
    reply.dataset.edit=i;
    reply.title='Изменить ответ';
    reply.setAttribute('aria-label','Изменить ответ «'+label+'»');
    reply.insertAdjacentHTML('beforeend',icon('pencil'));
    row.append(reply);
    turn.append(row);
  }
  function reveal(turn,focus) {
    const agent=turn.querySelector('.words');
    agent.tabIndex=-1;
    if(focus) { $('#announce').textContent=''; agent.focus({preventScroll:true}); }
    else $('#announce').textContent=agent.innerText;
    requestAnimationFrame(()=>{
      if(!turn.isConnected) return;
      const h=window.visualViewport?.height || window.innerHeight;
      const top=$('header').offsetHeight + 14;
      const r=turn.getBoundingClientRect();
      if(r.top<top){window.scrollBy({top:r.top-top,behavior:"instant"});return;} if(r.bottom>h-38){
        window.scrollBy({top:Math.min(r.top-top,r.bottom-h+60),behavior:reduce.matches?'instant':'smooth'});
      }
    });
  }
  function pick(n,keyboard) {
    const i=answers.length;
    if(busy || finished || !steps()[i]?.options[n]) return;
    busy=true;
    answers.push(n);
    track(i===0?'quiz_start':'quiz_step_'+i,{step:i});
    root.classList.remove('welcome');
    $('#restart').hidden=false;
    thread.querySelector('.latest')?.classList.remove('latest');
    addReply(thread.lastElementChild,i);
    thread.lastElementChild.lastElementChild.classList.add('latest');
    const waiting=element('div','turn');
    waiting.innerHTML='<div class="agent" aria-hidden="true"><div class="avatar"></div><div class="typing"><i></i><i></i><i></i></div></div>';
    thread.append(waiting);
    timer=setTimeout(()=>{
      const j=answers.length;
      const turn=j===steps().length ? contacts() : buildTurn(j);
      if(j<steps().length) addOptions(turn,j);
      turn.classList.add('incoming');
      waiting.replaceWith(turn);
      busy=false;
      reveal(turn,keyboard);
    },reduce.matches ? 0 : 410);
  }
  function rewind(i,keyboard) {
    bridge?.unmount();
    clearTimeout(timer);
    $('#announce').textContent='';
    busy=false;
    finished=false;
    answers=answers.slice(0,i);
    $('#restart').hidden=!i;
    root.classList.toggle('welcome',i===0);
    thread.replaceChildren();
    for(let n=0;n<i;n++) {
      const old=buildTurn(n);
      addReply(old,n);
      thread.append(old);
    }
    const turn=buildTurn(i);
    addOptions(turn,i);
    thread.append(turn);
    if(i===0) {
      window.scrollTo({top:0,behavior:'instant'});
      if(keyboard) turn.querySelector('button').focus({preventScroll:true});
    } else reveal(turn,keyboard);
  }
  function contacts() {
    track('quiz_complete');
    const turn=element('div','turn');
    const who=answers[0]===1?'для ребёнка':'для вас';
    const slot=['утренние занятия','дневные занятия','вечерние занятия','занятия в разное время'][answers[5]];
    const method=['в группе','с преподавателем один на один','в группе и индивидуально'][answers[4]];
    turn.append(message(['Подберём '+who+' '+slot+' '+method+'.','Куда прислать расписание и цены в WhatsApp?']));
    if (bridge) {
      const target = element('div','ql-native-slot');
      turn.append(target);
      // Mount only once the asynchronously created turn is part of the thread.
      queueMicrotask(() => {
        if (turn.isConnected) bridge.mount(target, comment(), () => complete(turn));
      });
      return turn;
    }
    turn.append($('#contacts').content.cloneNode(true));
    if(answers[0]===1) turn.querySelector('#nameLabel').textContent='Имя родителя';
    const form=turn.querySelector('form');
    const person=form.elements.person, phone=form.elements.phone;
    const error=(el,text)=>{
      el.setAttribute('aria-invalid',String(Boolean(text)));
      el.nextElementSibling.textContent=text;
    };
    [person,phone].forEach(el=>el.addEventListener('input',()=>error(el,'')));
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(finished||!form.isConnected) return;
      const value=phone.value.trim();
      const validName=/\p{L}/u.test(person.value);
      const validPhone=/^\+?[\d\s()-]+$/.test(value)&&/^(?:[78])?\d{10}$/.test(value.replace(/\D/g,''));
      error(person,validName?'':'Укажите имя.');
      error(phone,validPhone?'':'Проверьте номер, например +7 (700) 123-45-67.');
      if(!validName||!validPhone) return (validName?phone:person).focus();
      form.reset();
      form.replaceWith(message(['Сейчас не получилось отправить заявку. Свяжитесь с нами через сайт Qazline.']));
      const link=element('a','answer','Перейти на сайт Qazline');
      link.href='https://www.qazline.kz/';
      turn.append(link);
      reveal(turn,true);
    });
    return turn;
  }
  function complete(turn) {
    finished=true;
    bridge.unmount();
    turn.querySelector('.ql-native-slot')?.remove();
    thread.querySelectorAll('.reply').forEach(btn=>{
      btn.replaceWith(element('span','reply',btn.firstChild.textContent));
    });
    showThanks(true);
    track('lead_created',{path:'chat'});
  }
  function showThanks(confirmed) {
    const last=element('div','turn incoming');
    const note=message(['Рақмет!',confirmed?'Заявка принята. Напишем вам в WhatsApp и пришлём расписание и цены.':'']);
    note.querySelector('p').lang='kk';
    const sticker=element('img','chat-sticker chat-sticker--thanks');
    sticker.src='../media/qazline-sticker-13.webp';sticker.width=490;sticker.height=520;sticker.alt='';
    const stickerMessage=element('div','sticker-message');
    stickerMessage.append(sticker);
    last.append(note,stickerMessage);
    const done=element('div','done'), again=element('button','answer','Начать заново');
    again.addEventListener('click',()=>rewind(0,true));
    if (confirmed) {
      const instagram=element('a','qazline-instagram-cta','Подпишитесь на наш Instagram');
      instagram.href='https://www.instagram.com/qazline.kz/';
      instagram.target='_blank';
      instagram.rel='noopener noreferrer';
      done.append(instagram,document.createElement('br'));
    }
    done.append(again);
    last.append(done);
    thread.append(last);
    reveal(last,true);
  }
  thread.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn||!thread.contains(btn)) return;
    if(btn.hasAttribute('data-pick')) pick(Number(btn.dataset.pick),e.detail===0);
    if(btn.hasAttribute('data-edit')&&!finished) {
      track('quiz_edit',{step:Number(btn.dataset.edit)});
      rewind(Number(btn.dataset.edit),e.detail===0);
    }
  });
  $('#lessons').onclick=()=>$('#info').showModal();
  $('#brand').onclick=()=>$('#about').showModal();
  $('#restart').onclick=()=>finished?rewind(0,true):$('#reset').showModal();
  $('#confirm').onclick=()=>{
    $('#reset').close();
    track('quiz_restart');
    rewind(0,true);
  };
  (wrapper || document).querySelectorAll('.close,.close-action').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
  track('landing_view');
  if (!bridge && params.get('preview')==='thanks') {
    root.classList.remove('welcome');
    thread.replaceChildren();
    showThanks(false);
  }
})();
