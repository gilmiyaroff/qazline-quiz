/* Qazline GPT Ads. Load once on the published Tilda pages, via your consent flow. */
(function (w, d) {
  'use strict';
  const targets = {
    '/gpt/1': ['ql-ads', 'form6961184103'],
    '/gpt/2': ['ql-chat', 'form6961222803'],
  };
  const target = targets[w.location.pathname.replace(/\/$/, '')];
  if (!target || w.__qazlineOpenAILeadPixel) return;
  w.__qazlineOpenAILeadPixel = true;

  if (!w.oaiq) {
    const queue = function () { queue.q.push(arguments); };
    queue.q = [];
    w.oaiq = queue;
    const sdk = d.createElement('script');
    sdk.async = true;
    sdk.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
    d.head.appendChild(sdk);
  }
  const pixelId = '26U9RuwWYiN8UhAsDL7doY';
  w.oaiq('init', { pixelId });

  const [rootId, formId] = target;
  const isTarget = (form) => form && form.id === formId &&
    d.getElementById(rootId)?.contains(form);
  const seenTransactions = new Set();
  let sentForSubmission = false;
  d.addEventListener('submit', (event) => {
    if (isTarget(event.target)) sentForSubmission = false;
  }, true);
  // Tilda dispatches this on the form; use capture even if it doesn't bubble.
  d.addEventListener('tildaform:aftersuccess', (event) => {
    const form = event.target;
    if (!isTarget(form) || sentForSubmission) return;
    const id = form.tildaTranId;
    const transaction = typeof id === 'string' || typeof id === 'number' ? String(id).trim() : '';
    if (transaction && seenTransactions.has(transaction)) return;
    if (transaction) seenTransactions.add(transaction);
    sentForSubmission = true;
    w.oaiq('measure', 'lead_created', { type: 'customer_action' });
  }, true);
})(window, document);
