
(function(){
  'use strict';
  const PRICE_PER_COIN = 5;
  const FIRST_TRY_COINS = 100;
  const SECOND_TRY_COINS = 50;
  const MAX_DISCOUNT = 10000;
  const WHATSAPP_NUMBER = '77082397128'; // Номер взят из опубликованного мини-урока Qazline.
  // Относительные пути работают в GitHub Pages и на локальном сервере; абсолютные — в HTML-вставке Tilda.
  const IMAGE_ROOT = 'https://gilmiyaroff.github.io/qazline_test/monety/images/';
  const IMAGE_FILES = [
    'qazline_01_privetstvie.webp',
    'qazline_02_kak_dela.webp',
    'qazline_03_menya_zovut_dana_v2.webp',
    'qazline_04_do_vstrechi.webp',
    'qazline_05_chay_v_kofeyne.webp',
    'qazline_06_spasibo_za_zakaz.webp',
    'qazline_07_prosim_vody.webp',
    'qazline_08_bolshe_nichego.webp',
    'qazline_09_skolko_stoit_kniga.webp',
    'qazline_10_tsena_dve_tysyachi.webp',
    'qazline_11_dva_bileta_v_kino.webp',
    'qazline_12_bolshe_nichego_v_magazine.webp',
    'qazline_13_ostanovite_taksi_zdes.webp',
    'qazline_14_edem_v_aeroport.webp',
    'qazline_15_gde_apteka.webp',
    'qazline_16_kotoryy_chas.webp',
    'qazline_17_segodnya_svoboden.webp',
    'qazline_18_vstretimsya_vecherom.webp',
    'qazline_19_oplata_kartoy.webp',
    'qazline_20_finalnyy_dialog_o_knige.webp'
  ];
  // Новая версия хранилища: предыдущие результаты нельзя достоверно пересчитать
  // (раньше и первая, и вторая попытки приносили по одной монете).
  const STORAGE_KEY = 'qazline-miniquiz-tilda-v1';
  const stages = [
    {name:'Знакомство',label:'Первые фразы'},
    {name:'Заходим в кафе',label:'Вежливые просьбы'},
    {name:'В магазине',label:'Покупки и цены'},
    {name:'По городу',label:'Такси и дорога'},
    {name:'Разговор без страха',label:'Жизненные диалоги'}
  ];
  // Все 20 ситуаций рассчитаны на новичков. Примеры и объяснения проверяются методистом до коммерческого запуска.
  const questions = [
    {emoji:'👋',place:'На улице',context:'Вы встречаете знакомого. Он улыбается и говорит:',speech:'Сәлем!',prompt:'Как ответите на приветствие?',options:['Рақмет!','Сәлем!','Қайырлы түн!','Сау бол!'],correct:1,explain:'«Сәлем!» — дружеское «Привет!». Можно просто ответить так же.'},
    {emoji:'🙂',place:'Первая встреча',context:'Знакомый интересуется, как у вас дела:',speech:'Қалың қалай? · Как дела?',prompt:'Какой ответ подойдёт?',options:['Сау бол!','Менің атым Дана.','Жақсы, рақмет!','Мен Астанада тұрамын.'],correct:2,explain:'«Жақсы, рақмет!» — «Хорошо, спасибо!». Очень полезный ответ на каждый день.'},
    {emoji:'🤝',place:'Давайте знакомиться',context:'Новый знакомый спрашивает, откуда вы приехали:',speech:'Қайдан келдің? · Откуда приехал(а)?',prompt:'Как сказать, что вы приехали из Алматы?',options:['Мен Алматыдан келдім.','Мен Алматыда тұрамын.','Мен Алматыға барамын.','Мен Алматыда оқимын.'],correct:0,explain:'«Мен Алматыдан келдім» — «Я приехал(а) из Алматы». Окончание «-дан» здесь указывает, откуда вы приехали. «Алматыда» — в Алматы, а «Алматыға» — в Алматы (куда).'},
    {emoji:'🙌',place:'До встречи!',context:'Вы уходите после приятного разговора.',speech:'',prompt:'Как попрощаетесь с другом на казахском?',options:['Қайырлы таң!','Кешіріңіз!','Сәлем!','Сау бол!'],correct:3,explain:'«Сау бол!» — «Пока!». Вежливый вариант — «Сау болыңыз!».'},

    {emoji:'☕',place:'Кофейня',context:'Бариста предлагает вам чай и спрашивает:',speech:'Шай ішесіз бе? · Будете чай?',prompt:'Как ответить: «Да, буду пить чай»?',options:['Жоқ, шай ішпеймін.','Иә, шай ішемін!','Маған кофе керек.','Су ішемін.'],correct:1,explain:'«Иә, шай ішемін!» — «Да, буду пить чай!». «Иә» — да, «шай» — чай, «ішемін» — буду пить.'},
    {emoji:'🥐',place:'У кассы',context:'Бариста принёс ваш заказ.',speech:'',prompt:'Как поблагодарите его?',options:['Сау болыңыз!','Кешіріңіз!','Рақмет!','Сәлеметсіз бе!'],correct:2,explain:'«Рақмет!» — «Спасибо!». Коротко, просто и всегда к месту.'},
    {emoji:'🥤',place:'Ещё один заказ',context:'Вы в кофейне и хотите пить.',speech:'',prompt:'Как сказать: «Дайте мне воды, пожалуйста»?',options:['Маған су беріңізші.','Су бар ма?','Судың бағасы қанша?','Маған шай беріңізші.'],correct:0,explain:'«Маған су беріңізші» — «Дайте мне воды, пожалуйста». Так можно попросить и другие вещи.'},
    {emoji:'🧁',place:'Всё заказали',context:'Бариста спрашивает, нужно ли что-то ещё:',speech:'Тағы бірдеңе керек пе? · Что-нибудь ещё?',prompt:'Как вежливо отказаться от дополнительного заказа?',options:['Тағы бір кофе беріңізші.','Маған десерт беріңізші.','Иә, тағы шай аламын.','Жоқ, рақмет. Керек емес!'],correct:3,explain:'«Жоқ, рақмет. Керек емес!» — «Нет, спасибо. Не нужно!». «Керек емес» означает «не нужно». Так вежливо отказываются от дополнительного заказа. Другие варианты — новые заказы.'},

    {emoji:'📚',place:'Книжный магазин',context:'Вы показываете продавцу интересную книгу.',speech:'',prompt:'Как спросить: «Сколько стоит эта книга?»',options:['Бұл кітап қайда?','Мына кітап қанша тұрады?','Бұл кітап бар ма?','Бұл кітап жақсы ма?'],correct:1,explain:'«Мына кітап қанша тұрады?» — «Сколько стоит вот эта книга?». «Мына» уместно, когда вы показываете на книгу, а «қанша тұрады?» — «сколько стоит?».'},
    {emoji:'💳',place:'Узнаём цену',context:'Продавец отвечает на ваш вопрос о цене:',speech:'Жеті мың теңге.',prompt:'Сколько стоит покупка?',options:['700 ₸','17 ₸','7 000 ₸','77 ₸'],correct:2,explain:'«Жеті мың теңге» — семь тысяч тенге. Вы уже умеете понимать цены!' },
    {emoji:'🎟️',place:'У билетной кассы',context:'Вы пришли в кино с другом и хотите узнать цену.',speech:'',prompt:'Как спросить, сколько стоят два билета?',options:['Екі билет қанша тұрады?','Бір билет беріңізші.','Бір билет қанша тұрады?','Екі билет бар ма?'],correct:0,explain:'«Екі билет қанша тұрады?» — «Сколько стоят два билета?». «Екі» — два, а «қанша тұрады?» — «сколько стоит?».'},
    {emoji:'🛍️',place:'На кассе магазина',context:'Вы закончили покупки. Продавец спрашивает:',speech:'Тағы не керек? · Что ещё нужно?',prompt:'Как вежливо сказать: «Это всё, спасибо»?',options:['Маған пакет беріңізші.','Тағы бір нан аламын.','Су бар ма?','Болды, рақмет!'],correct:3,explain:'«Болды, рақмет!» — «Это всё, спасибо!». Так можно закончить заказ, не прося ничего дополнительно.'},

    {emoji:'🚕',place:'В такси',context:'Такси подъехало к нужному месту.',speech:'',prompt:'Как попросить водителя остановиться здесь?',options:['Оңға бұрылыңызшы.','Осы жерден тоқтаңызшы.','Солға бұрылыңызшы.','Тура жүріңізші.'],correct:1,explain:'«Осы жерден тоқтаңызшы» — «Остановитесь здесь, пожалуйста». Вежливая просьба водителю остановиться у нужного места.'},
    {emoji:'🛫',place:'Едем в аэропорт',context:'Водитель задаёт вопрос:',speech:'Қайда барасыз? · Куда едете?',prompt:'Как коротко ответить: «В аэропорт»?',options:['Үйге.','Вокзалға.','Әуежайға.','Мектепке.'],correct:2,explain:'«Әуежайға» — «В аэропорт». Короткий ответ тоже может быть полноценным.'},
    {emoji:'🏥',place:'Нужна помощь',context:'Вы ищете аптеку в незнакомом районе и обращаетесь к прохожему.',speech:'',prompt:'Как вежливо спросить, есть ли аптека поблизости?',options:['Кешіріңіз, жақын жерде дәріхана бар ма?','Кешіріңіз, дәріхана ашық па?','Кешіріңіз, жақын жерде дүкен бар ма?','Кешіріңіз, дәріхана нешеде ашылады?'],correct:0,explain:'«Кешіріңіз, жақын жерде дәріхана бар ма?» — «Извините, поблизости есть аптека?». Так естественно обратиться к прохожему.'},
    {emoji:'🕒',place:'Возле остановки',context:'Кто-то спрашивает время:',speech:'Қазір сағат неше? · Который час?',prompt:'Как сказать: «Сейчас половина третьего (2:30)»?',options:['Сағат үшке жиырма минут қалды.','Сағат төрт жиырма.','Сағат үш он бес.','Сағат екі жарым.'],correct:3,explain:'«Сағат екі жарым» — «Половина третьего» (2:30). «Сағат» — час, «екі» — два, «жарым» — половина.' },

    {emoji:'📱',place:'Переписка с другом',context:'На телефон приходит сообщение:',speech:'Бүгін боссың ба? · Сегодня свободен?',prompt:'Как ответить: «Да, сегодня я свободен»?',options:['Бүгін жұмысым көп.','Иә, бүгін боспын!','Бүгін уақытым жоқ.','Ертең бос боламын.'],correct:1,explain:'«Иә, бүгін боспын!» — «Да, сегодня я свободен!». «Бүгін» означает «сегодня». Теперь можно договариваться о встрече.'},
    {emoji:'🌆',place:'Планы на вечер',context:'Друг предлагает встретиться:',speech:'Кешке кездесеміз бе? · Встретимся вечером?',prompt:'Как согласиться на встречу?',options:['Жоқ, бүгін қолым тимейді.','Ертең кездесеміз бе?','Жақсы, кешке кездесейік!','Кешке үйде боламын.'],correct:2,explain:'«Жақсы, кешке кездесейік!» — «Хорошо, давай встретимся вечером!». «Кешке» означает «вечером». Это естественный способ согласиться с предложением друга.'},
    {emoji:'💳',place:'Покупка в магазине',context:'Вы стоите у кассы магазина.',speech:'',prompt:'Как спросить, можно ли оплатить картой?',options:['Картамен төлеуге бола ма?','Қолма-қол төлеуге бола ма?','Картамен төлеймін.','Төлемді қалай жасаймын?'],correct:0,explain:'«Картамен төлеуге бола ма?» — «Можно оплатить картой?». Суперполезная фраза для покупок.'},
    {emoji:'🏆',place:'Финальный диалог',context:'Вы общаетесь с продавцом в книжном магазине.',speech:'',prompt:'Какой диалог поможет узнать стоимость книги?',options:['Сәлеметсіз бе! Бұл кітапты көре аламын ба? Рақмет!','Сәлеметсіз бе! Бұл кітап бар ма? Рақмет!','Сәлеметсіз бе! Бұл кітап қайда тұр? Рақмет!','Сәлеметсіз бе! Бұл кітап қанша тұрады? Рақмет!'],correct:3,explain:'Отлично! «Сәлеметсіз бе!» — здравствуйте, «Бұл кітап қанша тұрады?» — сколько стоит эта книга, «Рақмет!» — спасибо.'}
  ];
  // Переводы в порядке исходного options, а не перемешанных букв на экране.
  const OPTION_TRANSLATIONS = [
    ['Спасибо!','Привет!','Доброй ночи!','Пока!'],
    ['Пока!','Меня зовут Дана.','Хорошо, спасибо!','Я живу в Астане.'],
    ['Я приехал(а) из Алматы.','Я живу в Алматы.','Я еду в Алматы.','Я учусь в Алматы.'],
    ['Доброе утро!','Извините!','Привет!','Пока!'],
    ['Нет, я не пью чай.','Да, буду пить чай!','Мне нужен кофе.','Я пью воду.'],
    ['До свидания!','Извините!','Спасибо!','Здравствуйте!'],
    ['Дайте мне воды, пожалуйста.','Есть вода?','Сколько стоит вода?','Дайте мне чай, пожалуйста.'],
    ['Ещё один кофе, пожалуйста.','Дайте мне десерт, пожалуйста.','Да, возьму ещё чай.','Нет, спасибо. Не нужно!'],
    ['Где эта книга?','Сколько стоит эта книга?','Есть ли эта книга?','Эта книга хорошая?'],
    ['Семьсот тенге.','Семнадцать тенге.','Семь тысяч тенге.','Семьдесят семь тенге.'],
    ['Сколько стоят два билета?','Один билет, пожалуйста.','Сколько стоит один билет?','Есть ли два билета?'],
    ['Дайте мне пакет, пожалуйста.','Возьму ещё один хлеб.','Есть вода?','Всё, спасибо!'],
    ['Поверните направо, пожалуйста.','Остановитесь здесь, пожалуйста.','Поверните налево, пожалуйста.','Езжайте прямо, пожалуйста.'],
    ['Домой.','На вокзал.','В аэропорт.','В школу.'],
    ['Извините, поблизости есть аптека?','Извините, аптека открыта?','Извините, поблизости есть магазин?','Извините, во сколько открывается аптека?'],
    ['Без двадцати три (2:40).','Четыре часа двадцать минут (4:20).','Три часа пятнадцать минут (3:15).','Половина третьего (2:30).'],
    ['Сегодня у меня много работы.','Да, сегодня я свободен (свободна)!','Сегодня у меня нет времени.','Завтра я буду свободен (свободна).'],
    ['Нет, сегодня я занят(а).','Встретимся завтра?','Хорошо, давай встретимся вечером!','Вечером буду дома.'],
    ['Можно оплатить картой?','Можно оплатить наличными?','Я оплачу картой.','Как мне оплатить?'],
    ['Здравствуйте! Можно посмотреть эту книгу? Спасибо!','Здравствуйте! Эта книга есть в наличии? Спасибо!','Здравствуйте! Где находится эта книга? Спасибо!','Здравствуйте! Сколько стоит эта книга? Спасибо!']
  ];
  // Порядок вариантов на экране (индексы исходных options).
  // За 20 вопросов правильный вариант: A — 4 раза, B — 5, C — 5, D — 6.
  // Порядок фиксирован, чтобы ответы не менялись при повторной попытке и перезагрузке.
  const ANSWER_ORDERS = [
    [2,0,1,3], [0,2,3,1], [0,3,1,2], [2,1,0,3],
    [2,3,0,1], [0,2,1,3], [0,2,1,3], [0,2,3,1],
    [3,0,2,1], [3,2,1,0], [2,3,0,1], [0,1,2,3],
    [1,2,0,3], [0,2,3,1], [2,3,1,0], [2,1,3,0],
    [1,2,0,3], [0,1,3,2], [3,0,1,2], [0,2,3,1]
  ];
  const $ = id => document.getElementById(id);
  const formatNumber = n => new Intl.NumberFormat('ru-RU').format(n);
  const money = n => formatNumber(n) + ' ₸';
  const coinText = n => { const rem = n % 10, tens = n % 100; return formatNumber(n) + ' ' + (tens >= 11 && tens <= 14 ? 'монет' : rem === 1 ? 'монета' : rem >= 2 && rem <= 4 ? 'монеты' : 'монет'); };
  const discountFor = coins => Math.min(MAX_DISCOUNT, coins * PRICE_PER_COIN);
  const rewardFor = attempt => attempt === 1 ? FIRST_TRY_COINS : attempt === 2 ? SECOND_TRY_COINS : 0;
  const state = {index:0, highestIndex:0, coins:0, attempts:0, tried:[], resolved:false, finished:false, started:false, screen:'intro', reviewing:false, history:[]};
  function saveQuestion(){
    if(!state.started||state.finished||state.index>=questions.length)return;
    if(state.history[state.index]?.legacy)return;
    state.history[state.index]={attempts:state.attempts,tried:[...state.tried],resolved:state.resolved};
  }
  function loadQuestion(index){
    const saved=state.history[index];
    state.attempts=saved?.attempts||0;
    state.tried=Array.isArray(saved?.tried)?[...saved.tried]:[];
    state.resolved=Boolean(saved?.resolved);
  }
  function persist(){
    saveQuestion();
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){}
  }
  function restore(){
    try{
      const previous=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
      if(!previous?.started)return;
      if(!Number.isInteger(previous.index)||previous.index<0||previous.index>=questions.length||!Number.isInteger(previous.coins)||previous.coins<0||previous.coins>20*FIRST_TRY_COINS||previous.coins%SECOND_TRY_COINS!==0||typeof previous.finished!=='boolean')return;
      Object.assign(state,previous);
      state.tried=Array.isArray(previous.tried)?previous.tried.filter(n=>Number.isInteger(n)&&n>=0&&n<4):[];
      if(Array.isArray(previous.history)){
        state.history=previous.history.slice(0,questions.length).map(entry=>entry&&typeof entry==='object'?{
          attempts:Number.isInteger(entry.attempts)?Math.min(2,Math.max(0,entry.attempts)):0,
          tried:Array.isArray(entry.tried)?entry.tried.filter(n=>Number.isInteger(n)&&n>=0&&n<4).slice(0,2):[],
          resolved:Boolean(entry.resolved),legacy:Boolean(entry.legacy)
        }:null);
      }else{
        // Старая версия хранила только текущий вопрос. Предыдущие блокируем от повторного начисления.
        state.history=Array.from({length:previous.index+1},(_,i)=>i<previous.index
          ?{attempts:2,tried:[],resolved:true,legacy:true}
          :{attempts:previous.attempts||0,tried:[...state.tried],resolved:Boolean(previous.resolved)});
      }
      state.highestIndex=Number.isInteger(previous.highestIndex)?Math.max(state.index,Math.min(questions.length-1,previous.highestIndex)):state.index;
      state.screen=['intro','quiz','result'].includes(previous.screen)?previous.screen:'quiz';
      state.reviewing=previous.reviewing===true;
      if(state.finished&&state.screen==='intro'){showIntro();}
      else if(state.finished&&state.screen==='quiz'&&state.reviewing){loadQuestion(state.index);showQuiz(false);}
      else if(state.finished){showResult();}
      else if(state.screen==='intro'){showIntro();}
      else{loadQuestion(state.index);showQuiz(false);}
    }catch(e){}
  }
  function setScreen(name){['intro','quiz','result'].forEach(s=>$(s+'-screen').classList.toggle('hidden',s!==name));$('ql-game').classList.toggle('playing',name==='quiz');$('ql-game').classList.toggle('intro-active',name==='intro');}
  function updateScore(){ $('coin-top').textContent=coinText(state.coins);$('coin-top-mobile').textContent=coinText(state.coins);$('coin-header').textContent=coinText(state.coins); }
  function showIntro(){state.screen='intro';setScreen('intro');$('start-btn').textContent=state.finished?'Посмотреть награду':state.started?'Продолжить игру':'Начать игру';persist();window.scrollTo({top:0,behavior:'instant'});}
  function showQuiz(resume=true){
    if(resume&&state.started){saveQuestion();state.index=state.highestIndex;loadQuestion(state.index);}
    state.started=true;state.screen='quiz';setScreen('quiz');renderQuestion();persist();
  }
  function stageOf(index){return Math.min(4,Math.floor(index/4));}
  function renderStages(){const current=stageOf(state.index);$('stage-list').innerHTML=stages.map((s,i)=>'<div class="journey-step '+(i<current?'done':i===current?'active':'')+'"><span class="journey-number">'+(i<current?'✓':i+1)+'</span><span><strong>'+s.name+'</strong><small>'+s.label+'</small></span></div>').join('');}
  function renderQuestion(){
    const q=questions[state.index];if(!q){showResult();return;}
    setScreen('quiz');updateScore();renderStages();
    const progressText='ВОПРОС '+(state.index+1)+' / 20';
    $('question-counter').textContent=progressText;
    $('mobile-question-counter').textContent=progressText;
    $('mobile-header-counter').textContent=progressText;
    $('back-btn').textContent=state.index===0?'← Главная':'← Назад';
    $('stage-counter').textContent='Этап '+(stageOf(state.index)+1)+' из 5';
    $('progress-fill').style.width=(state.index/20*100)+'%';
    $('scene-label').textContent=q.place;
    $('scene-emoji').textContent=q.emoji;
    $('scene-icon').classList.remove('fallback');
    const sceneImage=$('scene-image');
    sceneImage.onerror=()=>{ $('scene-icon').classList.add('fallback'); };
    sceneImage.src=IMAGE_ROOT+IMAGE_FILES[state.index];
    if(state.index<IMAGE_FILES.length-1){const preload=new Image();preload.src=IMAGE_ROOT+IMAGE_FILES[state.index+1];}
    $('scene-context').textContent=q.context;
    $('scene-speech').textContent=q.speech;
    $('scene-speech').classList.toggle('hidden',!q.speech);
    $('question-title').textContent=q.prompt;
    $('choices').innerHTML='';
    ANSWER_ORDERS[state.index].forEach((originalIndex,position)=>{
      const b=document.createElement('button');b.type='button';b.className='choice';b.dataset.answer=originalIndex;
      b.innerHTML='<span class="letter">'+String.fromCharCode(65+position)+'</span><span class="choice-copy"></span>';
      b.querySelector('.choice-copy').textContent=q.options[originalIndex];
      b.addEventListener('click',()=>choose(originalIndex));
      $('choices').appendChild(b);
    });
    $('feedback').innerHTML='';
    $('next-btn').classList.toggle('hidden',!state.resolved);
    $('next-btn').disabled=!state.resolved;
    $('next-btn').textContent=state.index===19?(state.finished?'К результату':'Забрать награду'):'Продолжить';
    $('earned-note').innerHTML='С первой попытки <b>+100 монет</b>';
    if(state.history[state.index]?.legacy){
      markAnswers();
      $('next-btn').classList.remove('hidden');$('next-btn').disabled=false;
      $('earned-note').textContent='Вопрос уже пройден';
      feedback('','Результат сохранён','Монеты за этот вопрос уже учтены. Повторно отвечать не нужно.',true);
    }else if(state.resolved){renderResolved();}else if(state.attempts===1){renderRetry();}
  }
  function markAnswers(){const q=questions[state.index];$('choices').querySelectorAll('.choice').forEach(b=>{const id=Number(b.dataset.answer);const isCorrect=id===q.correct;const isWrong=state.tried.includes(id)&&!isCorrect;b.classList.toggle('correct',state.resolved&&isCorrect);b.classList.toggle('wrong',isWrong);b.disabled=state.resolved||state.tried.includes(id);});}
  function feedback(kind,heading,body,showTranslations=false){
    const panel=document.createElement('div');panel.className='feedback '+kind;
    const strong=document.createElement('strong');strong.textContent=heading;
    const explanation=document.createElement('span');explanation.textContent=body;
    const details=document.createElement('button');details.type='button';details.className='feedback-details';details.textContent='Почему?';
    details.setAttribute('aria-expanded','false');
    panel.append(strong,explanation,details);
    if(showTranslations){
      const translations=document.createElement('div');translations.className='answer-translations';
      const title=document.createElement('div');title.className='translation-heading';title.textContent='Все варианты с переводом';translations.appendChild(title);
      const q=questions[state.index];
      ANSWER_ORDERS[state.index].forEach((originalIndex,position)=>{
        const row=document.createElement('div');row.className='translation-row'+(originalIndex===q.correct?' correct':'');
        const letter=document.createElement('div');letter.className='translation-letter';letter.textContent=String.fromCharCode(65+position);
        const words=document.createElement('div');
        const original=document.createElement('div');original.className='translation-original';original.textContent=q.options[originalIndex];
        const meaning=document.createElement('div');meaning.className='translation-meaning';meaning.textContent=OPTION_TRANSLATIONS[state.index][originalIndex];
        words.append(original,meaning);row.append(letter,words);translations.appendChild(row);
      });
      panel.appendChild(translations);
    }
    details.addEventListener('click',()=>{
      const open=panel.classList.toggle('expanded');$('feedback').classList.toggle('expanded',open);
      details.textContent=open?'Скрыть':'Почему?';details.setAttribute('aria-expanded',String(open));
      if(open)requestAnimationFrame(()=>panel.scrollIntoView({behavior:'smooth',block:'start'}));
    });
    $('feedback').classList.remove('expanded');$('feedback').replaceChildren(panel);
  }
  function renderRetry(){markAnswers();feedback('try','Почти! Попробуйте ещё раз 💪','Осталась одна попытка. За правильный ответ получите 50 монет.');$('earned-note').innerHTML='Ещё одна попытка: <b>+50 монет</b>';}
  function renderResolved(){
    const q=questions[state.index];markAnswers();
    $('next-btn').classList.remove('hidden');$('next-btn').disabled=false;
    const success=state.tried[state.tried.length-1]===q.correct;
    const reward=success?rewardFor(state.attempts):0;
    $('earned-note').innerHTML=success?'<b>+'+reward+' монет</b> в копилку!':'<b>0 монет</b> · идём дальше';
    feedback(success?'':'no',success?'Правильно! +'+reward+' монет':'Ничего страшного — вы учитесь!',q.explain,true);
  }
  function burst(reward){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const target=window.matchMedia('(max-width: 640px)').matches?$('coin-header'):$('coin-top');const rect=target.getBoundingClientRect();const el=document.createElement('div');el.className='coin-burst';el.innerHTML='+'+reward+' <span class="gold-coin" aria-hidden="true"></span>';el.style.left=Math.max(8,rect.left+rect.width/2-38)+'px';el.style.top=Math.max(68,rect.top+15)+'px';$('ql-game').appendChild(el);setTimeout(()=>el.remove(),1100);}
  function choose(id){if(state.resolved||state.tried.includes(id))return;const q=questions[state.index];state.tried.push(id);state.attempts++;if(id===q.correct){const reward=rewardFor(state.attempts);state.coins+=reward;state.resolved=true;burst(reward);updateScore();renderResolved();}else if(state.attempts===1){renderRetry();}else{state.resolved=true;renderResolved();}persist();}
  function scrollToQuestion(){const top=$('quiz-screen').getBoundingClientRect().top+window.scrollY-8;window.scrollTo({top,behavior:'smooth'});}
  function next(){
    if(!state.resolved)return;
    saveQuestion();
    if(state.index===19){state.finished=true;showResult();persist();return;}
    state.index++;state.highestIndex=Math.max(state.highestIndex,state.index);
    loadQuestion(state.index);renderQuestion();persist();scrollToQuestion();
  }
  function back(){
    saveQuestion();
    if(state.index===0){showIntro();return;}
    state.index--;loadQuestion(state.index);renderQuestion();persist();scrollToQuestion();
  }
  function showResult(){state.finished=true;state.reviewing=false;state.screen='result';setScreen('result');$('result-coins').textContent=formatNumber(state.coins);$('result-discount').textContent=money(discountFor(state.coins));const message='Здравствуйте! Я прошёл(ла) интерактивную игру Qazline «Собери монеты» и набрал(а) '+coinText(state.coins)+'. Моя скидка — '+money(discountFor(state.coins))+'. Подскажите, как воспользоваться скидкой на обучение?';$('whatsapp-link').href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(message);if(state.leadSubmitted===true){$('ql-lead-form').hidden=true;$('whatsapp-link').hidden=false;document.querySelector('#ql-game .result-instruction').textContent='Скидка закреплена! Наш менеджер свяжется с вами.';}window.scrollTo({top:0,behavior:'instant'});}
  function reviewAnswers(){state.reviewing=true;state.index=questions.length-1;loadQuestion(state.index);showQuiz(false);window.scrollTo({top:0,behavior:'instant'});}
  // TILDA INTEGRATION: define window.qazlineSubmitLead(payload) before submission.
  // Return a Promise resolving to {success:true} ONLY after the real form confirms success.
  // No personal data is transmitted or stored by this standalone prototype.
  const trackingKeys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','gclid','fbclid','ttclid'];
  let attribution={};
  try{attribution=JSON.parse(sessionStorage.getItem('ql-tilda-attribution')||'{}')||{};}catch(e){}
  const query=new URLSearchParams(location.search);
  trackingKeys.forEach(k=>{if(query.has(k))attribution[k]=query.get(k);});
  if(!attribution.landing_page)attribution.landing_page=location.origin+location.pathname;
  try{sessionStorage.setItem('ql-tilda-attribution',JSON.stringify(attribution));}catch(e){}
  const demoMode=query.get('demo')==='1';
  let submitting=false;
  $('ql-lead-form').addEventListener('submit',async e=>{
    e.preventDefault();
    if(submitting||!state.finished)return;
    let phone=$('ql-phone').value.replace(/\D/g,'');
    if(phone.length===10)phone='7'+phone;
    if(phone.length===11&&phone[0]==='8')phone='7'+phone.slice(1);
    if(!/^7\d{10}$/.test(phone)){$('ql-lead-status').textContent='Введите корректный номер телефона +7.';return;}
    const name=$('ql-name').value.trim();
    if(!name){$('ql-lead-status').textContent='Укажите ваше имя.';return;}
    const quiz_discount=discountFor(state.coins);
    const quiz_coins=state.coins;
    const quiz_title='Скидочный тест — '+name+' — '+formatNumber(quiz_discount)+' ₸';
    const payload={...attribution,name,phone:'+'+phone,quiz_discount,quiz_coins,quiz_title};
    submitting=true;$('ql-claim').disabled=true;$('ql-lead-status').textContent='Отправляем заявку…';
    try{
      if(!demoMode&&typeof window.qazlineSubmitLead!=='function')throw Error('not_connected');
      const result=demoMode?{success:true}:await window.qazlineSubmitLead(payload);
      if(result?.success!==true)throw Error('submit_failed');
      $('ql-lead-form').hidden=true;
      document.querySelector('#ql-game .result-instruction').textContent=demoMode?'Демо: заявка не отправлена.':'Скидка закреплена! Наш менеджер свяжется с вами.';
      $('ql-lead-status').textContent=demoMode?'Тестовый режим: данные никуда не отправлены.':'Вы также можете написать нам самостоятельно.';
      $('whatsapp-link').hidden=false;
      if(!demoMode){state.leadSubmitted=true;persist();}
    }catch(err){$('ql-lead-status').textContent=err.message==='not_connected'?'Форма пока не подключена. Заявка не отправлена.':'Не удалось отправить заявку. Попробуйте ещё раз.';}
    finally{submitting=false;$('ql-claim').disabled=false;}
  });
  if(!demoMode)$('test-reset-btn').closest('.test-reset-wrap').hidden=true;
  if(demoMode)$('ql-lead-status').textContent='Демо-режим: заявка не отправляется.';
  $('start-btn').addEventListener('click',()=>{if(state.finished){showResult();persist();}else showQuiz();});
  $('review-btn').addEventListener('click',reviewAnswers);
  $('back-btn').addEventListener('click',back);
  $('next-btn').addEventListener('click',next);
  $('test-reset-btn').addEventListener('click',()=>{
    if(state.started&&!window.confirm('Начать тест заново? Все ответы, монеты и сохранённый прогресс будут сброшены.'))return;
    try{localStorage.removeItem(STORAGE_KEY);}catch(e){}
    window.location.reload();
  });
  document.addEventListener('keydown',e=>{if($('quiz-screen').classList.contains('hidden')||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;const i=Number(e.key)-1;if(i>=0&&i<4&&!state.resolved){const b=$('choices').querySelector('[data-answer="'+i+'"]');if(b&&!b.disabled)b.click();}else if(e.key==='Enter'&&state.resolved&&document.activeElement.tagName!=='BUTTON')next();});
  // Монетки появляются по одной, редко и только на первом экране.
  function spawnFlyingCoin(){
    if(document.hidden||!$('ql-game').classList.contains('intro-active')||$('flying-coins').childElementCount>0)return;
    const coin=document.createElement('span');
    const leftLane=Math.random()<.5;
    const x=leftLane?5+Math.random()*17:78+Math.random()*16;
    const duration=4800+Math.random()*1700;
    coin.className='flying-coin';
    coin.style.left=x+'%';
    coin.style.setProperty('--size',Math.round(22+Math.random()*12)+'px');
    coin.style.setProperty('--drift',Math.round((Math.random()-.5)*75)+'px');
    coin.style.setProperty('--duration',duration+'ms');
    coin.addEventListener('animationend',()=>coin.remove(),{once:true});
    $('flying-coins').appendChild(coin);
    setTimeout(()=>coin.remove(),duration+150);
  }
  function scheduleFlyingCoin(){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    setTimeout(()=>{spawnFlyingCoin();scheduleFlyingCoin();},4800+Math.random()*4200);
  }
  scheduleFlyingCoin();
  restore();
})();
