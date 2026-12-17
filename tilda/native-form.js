(() => {
  'use strict';
  const root=document.currentScript.parentElement;
  const parking=root.querySelector('[data-ql-parking]');
  const selector=root.dataset.tildaRec;
  let policy;
  try {
    const url=new URL(root.dataset.privacyUrl);
    if(url.protocol==='https:' && url.hostname!=='example.invalid') policy=url.href;
  } catch {}
  let record,form,field,active=null;
  const noForm='<p class="ql-unavailable" role="status">Сейчас оставить заявку здесь не получится. <a href="https://www.qazline.kz/">Перейти на сайт Qazline</a></p>';
  const getRecord=()=>/^#rec[0-9]+$/.test(selector || '') ? document.querySelector(selector) : null;
  const recordStyle=document.createElement('style');
  if(/^#rec[0-9]+$/.test(selector || '')) {
    recordStyle.textContent=selector+':not(.ql-form-mounted){display:none!important}';
    root.append(recordStyle);
  }
  function setup() {
    if(form) return true;
    record=getRecord();
    if(!record || root.contains(record) || record.contains(root)) return false;
    const forms=record.querySelectorAll('form.js-form-proccess');
    if(forms.length!==1) return false;
    const candidate=forms[0];
    const hidden=candidate.querySelector('input[type="hidden"][name="comment"]');
    if(!hidden || !policy) return false;
    form=candidate; field=hidden;
    const consent=document.createElement('p');
    consent.className='ql-consent';
    consent.append('Нажимая кнопку, вы соглашаетесь с ');
    const link=document.createElement('a'); link.href=policy;link.target='_blank';link.rel='noopener noreferrer';link.textContent='политикой обработки персональных данных';
    consent.append(link,' для связи с вами.');
    form.append(consent);
    const sync=()=>{if(active?.target.contains(record)) field.value=active.note};
    form.addEventListener('click',sync,true);
    form.addEventListener('submit',e=>{
      if(!active?.target.contains(record) || active.completed) {e.preventDefault();e.stopImmediatePropagation();return}
      sync();
    },true);
    form.addEventListener('tildaform:aftersuccess',()=>{
      if(!active || active.completed) return;
      active.completed=true;
      const onSuccess=active.onSuccess;
      // Let Tilda finish its native post-submit handling before changing the DOM.
      setTimeout(()=>onSuccess(),0);
    });
    parking.append(record);
    return true;
  }
  function unmount() {
    active=null;
    if(!form) return;
    form.reset();
    field.value='';
    record.classList.remove('ql-form-mounted');
    parking.append(record);
  }
  function mount(target,note,onSuccess) {
    unmount();
    if(!setup()) { target.innerHTML=noForm; return false }
    active={target,note,onSuccess,completed:false};
    field.value=note;
    record.classList.add('ql-form-mounted');
    target.append(record);
    return true;
  }
  root.qlTilda={mount,unmount};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setup,{once:true});
  else setup();
})();
