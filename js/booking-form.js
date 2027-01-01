(function () {
  'use strict';

  var calc = window.JudeBooking;
  if (!calc) return;

  var teamQuote = document.body.classList.contains('page-quote-calculator');

  var welcomeScreenH = 0;
  var welcomeLiftTimer = 0;
  var welcomeLiftSettleTimer = 0;

  function welcomeViewportBox() {
    var vv = window.visualViewport;
    return {
      height: vv ? vv.height : window.innerHeight,
      top: vv ? vv.offsetTop : 0
    };
  }

  function welcomeFieldOpen() {
    var active = document.activeElement;
    return !!(active && active.closest && active.closest('.booking-step__inner--welcome'));
  }

  function welcomeCalendarPanel() {
    return document.querySelector('[data-welcome-q="date"][data-state="active"] .booking-welcome__date-drop.is-open .booking-welcome__date-panel');
  }

  /* What has to stay on screen: the open calendar, the field being typed in,
     or else the current question (the finish button once all are answered). */
  function welcomeLiftTarget() {
    var active = document.activeElement;
    var typing = welcomeFieldOpen() && /^(INPUT|TEXTAREA)$/.test(active.tagName) && !active.closest('[inert]');
    return welcomeCalendarPanel() ||
      (typing && (active.closest('.booking-welcome__field') || active)) ||
      document.querySelector('.booking-step__inner--welcome [data-welcome-q][data-state="active"]') ||
      document.querySelector('.booking-step__inner--welcome .booking-welcome__finish.is-open');
  }

  /* The lift showing right now, which trails the set value while it animates. */
  function welcomeShownLift(target) {
    var inner = target.closest('.booking-step__inner--welcome');
    var transform = inner && window.getComputedStyle(inner).transform;
    return transform && transform !== 'none' ? -new DOMMatrixReadOnly(transform).m42 : 0;
  }

  function applyWelcomeLift() {
    var root = document.documentElement;
    var panel = welcomeCalendarPanel();
    var target = welcomeLiftTarget();
    if (window.innerWidth >= 960 || !target) {
      root.style.setProperty('--keyboard-lift', '0px');
      return;
    }
    var box = welcomeViewportBox();
    var current = welcomeShownLift(target);
    var rect = target.getBoundingClientRect();
    var height = Math.max(rect.height, target.offsetHeight || 0);
    var footer = document.querySelector('.booking-welcome__footer');
    var limit = box.top + box.height - 16;
    if (footer) limit = Math.min(limit, footer.getBoundingClientRect().top - 12);
    var covered = Math.max(0, rect.top + height + current - limit);
    var lift = covered;
    if (!panel) {
      var overlap = Math.max(0, welcomeScreenH - box.height);
      lift = Math.max(covered, Math.round(overlap * 0.22));
      var minTop = box.top + 10;
      if (rect.top + current - lift < minTop) lift = Math.max(0, rect.top + current - minTop);
    }
    root.style.setProperty('--keyboard-lift', Math.round(lift) + 'px');
  }

  function queueWelcomeLift() {
    window.clearTimeout(welcomeLiftTimer);
    welcomeLiftTimer = window.setTimeout(applyWelcomeLift, 40);
  }

  function queueWelcomeLiftSettled() {
    queueWelcomeLift();
    window.clearTimeout(welcomeLiftSettleTimer);
    welcomeLiftSettleTimer = window.setTimeout(applyWelcomeLift, 680);
  }

  function lockWelcomeScreen() {
    var box = welcomeViewportBox();
    welcomeScreenH = box.height;
    document.documentElement.style.setProperty('--screen-h', Math.round(welcomeScreenH) + 'px');
  }

  function onWelcomeViewport() {
    var box = welcomeViewportBox();
    if ((welcomeFieldOpen() || welcomeCalendarPanel()) && welcomeScreenH - box.height > 140) {
      queueWelcomeLift();
      return;
    }
    if (!welcomeFieldOpen() && !welcomeCalendarPanel()) {
      lockWelcomeScreen();
      queueWelcomeLift();
    }
  }

  lockWelcomeScreen();
  window.addEventListener('resize', onWelcomeViewport);
  window.addEventListener('orientationchange', function () {
    welcomeScreenH = 0;
    lockWelcomeScreen();
  });
  document.addEventListener('focusin', function (event) {
    if (event.target.closest && event.target.closest('.booking-step__inner--welcome')) queueWelcomeLiftSettled();
  });
  document.addEventListener('focusout', function (event) {
    if (!(event.target.closest && event.target.closest('.booking-step__inner--welcome'))) return;
    window.setTimeout(function () {
      if (!welcomeFieldOpen() && !welcomeCalendarPanel()) queueWelcomeLiftSettled();
    }, 40);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onWelcomeViewport);
  }
  /* On short computer windows the form scrolls; the logo scrolls with it. */
  document.addEventListener('scroll', function (event) {
    var inner = event.target;
    if (!inner.classList || !inner.classList.contains('booking-step__inner--welcome')) return;
    document.documentElement.style.setProperty('--welcome-scroll', inner.scrollTop + 'px');
  }, true);

  var CAPACITY_NOTE = 'For this many guests in this window, we\'d usually recommend more time or an extra staff member — we\'ll follow up with the right setup before confirming.';

  var ADD_ONS = [
    { id: 'stamp', title: 'Custom stamp', image: '/images/book-table.jpg' },
    { id: 'menu_design', title: 'Custom menu design', image: '/images/book-table.jpg' },
    { id: 'stamp_design', title: 'Custom stamp design', image: '/images/book-latte.jpg' },
    { id: 'specialty_drink', title: 'Custom drink', image: '/images/book-hand.jpg' }
  ];

  var FOLLOWUP_ADDONS = [
    { id: 'stamp', title: 'Custom stamp' },
    { id: 'specialty_drink', title: 'Custom specialty drink' },
    { id: 'menu_design', title: 'Custom menu' }
  ];

  var FOLLOWUP_MEET = { id: 'google-meet', title: 'Google Meet' };

  var COLLAB_MAILTO = 'mailto:info@judecoffee.com?subject=' +
    encodeURIComponent('Event budget') +
    '&body=' +
    encodeURIComponent('Hi Jude team,\n\nBudget doesn\'t quite line up with the packages — I\'d still love to tell you about the event.\n\n');

  var STANDARD_INCLUDES = ['full espresso bar', 'house-made syrups', 'cold brew', 'drip coffee', 'a friendly jude barista'];

  var TIER_CARDS = [
    {
      id: 'solo',
      title: 'Solo',
      image: '/images/book-signature.jpg',
      extraClass: 'booking-tier-row--signature',
      blurb: 'our classic offering with one staff member',
      includes: STANDARD_INCLUDES
    },
    {
      id: 'duo',
      title: 'Duo',
      image: '/images/book-signature.jpg',
      extraClass: 'booking-tier-row--signature',
      blurb: 'our classic offering with two staff members',
      includes: STANDARD_INCLUDES
    }
  ];

  var GUEST_RANGES = [
    { id: 'under-25', label: 'Under 25', guests: 24, min: 10, max: 25 },
    { id: '26-50', label: '26\u201350', guests: 50, min: 26, max: 50 },
    { id: '51-75', label: '51\u201375', guests: 75, min: 51, max: 75 },
    { id: '76-100', label: '76\u2013100', guests: 100, min: 76, max: 100 },
    { id: '101-plus', label: '101+', guests: 125, min: 101, max: 300 }
  ];

  var BUDGET_CHOICES = [
    { id: 'under-750', label: 'Under $750', ceiling: 749, say: 'Under $750' },
    { id: '750-1250', label: '$750\u2013$1,250', ceiling: 1250, say: '$1,000' },
    { id: '1250-2000', label: '$1,250\u2013$2,000', ceiling: 2000, say: '$1,600' },
    { id: '2000-plus', label: '$2,000+', ceiling: 20000, say: '$2,000+' },
    { id: 'unsure', label: 'Not sure yet, show me what\u2019s popular', ceiling: 0, say: '' }
  ];

  var LENGTH_CHOICES = [
    { id: '1', label: '1', hours: 1 },
    { id: '2', label: '2', hours: 2 },
    { id: '3', label: '3', hours: 3 },
    { id: '4', label: '4', hours: 4 },
    { id: '5', label: '5', hours: 5 },
    { id: '6', label: '6', hours: 6 },
    { id: '7', label: '7', hours: 7 },
    { id: '8', label: '8', hours: 8 }
  ];

  /** Flip to true when Caleb asks to resume Cortado intake. */
  var CORTADO_INTAKE_ENABLED = true;

  var state = {
    tier: null,
    guestCount: '',
    durationHours: '',
    addOns: [],
    eventDate: '',
    eventDates: [],
    eventZip: '',
    eventCity: '',
    budgetChoice: '',
    contactNote: '',
    locationAddress: '',
    locationMiles: null,
    locationStatus: 'idle',
    budget: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    guestRange: '',
    hoursChoice: '',
    partialCaptured: false,
    submitted: false,
    submitStatus: '',
    submissionId: '',
    detailsSentKey: '',
    submitRevision: 0
  };

  var leadRequest = Promise.resolve();
  var sentContact = { name: '', phone: '' };

  if (!state.tier) state.tier = 'duo';
  if (teamQuote) {
    state.tier = 'duo';
    state.guestCount = '50';
    state.guestRange = '26-50';
    state.durationHours = '2';
    state.hoursChoice = '2';
  }

  var steps = [];
  var index = 0;
  var animating = false;
  var displayedAmount = 0;
  var amountFrame = 0;
  var geocodeTimer = 0;
  var geocodeSeq = 0;
  var placeTimer = 0;
  var placeSeq = 0;
  var placeActive = -1;

  var stage = document.getElementById('booking-stage');
  var pageEl = document.getElementById('booking-page');
  var estimateEl = document.getElementById('booking-estimate');
  var estimateLabel = document.getElementById('booking-estimate-label');
  var estimateValue = document.getElementById('booking-estimate-value');
  var prevBtn = document.getElementById('booking-prev');
  var nextBtn = document.getElementById('booking-next');
  var tiersEl = document.getElementById('booking-tiers');
  var mediaAmount = document.getElementById('booking-media-amount');
  var mediaCopy = document.getElementById('booking-media-copy');
  var mediaEyebrow = document.getElementById('booking-media-eyebrow');
  var mediaImg = document.getElementById('booking-media-img');
  var desktopSplitMq = window.matchMedia ? window.matchMedia('(min-width: 960px)') : null;

  function el(html) {
    var wrap = document.createElement('div');
    wrap.innerHTML = html.trim();
    return wrap.firstElementChild;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function firstName() {
    var name = String(state.contactName || '').trim();
    return name ? name.split(/\s+/)[0] : '';
  }

  function questionTitle(title) {
    return '<h2 class="booking-question">' + title + '</h2>';
  }

  function sheetMedia(src) {
    var image = src || '/images/book-latte.jpg';
    return (
      '<span class="booking-quote__media" aria-hidden="true">' +
        '<img src="' + image + '" alt="" width="1200" height="800">' +
        '<span class="booking-quote__shade"></span>' +
      '</span>'
    );
  }

  function welcomeNextButton() {
    return (
      '<button type="button" class="booking-welcome__next" data-welcome-next hidden aria-label="Next question">' +
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>'
    );
  }

  function welcomeField(opts) {
    var input = (
      '<input class="booking-welcome__field-input' + (opts.suffix ? ' booking-welcome__field-input--with-suffix' : '') + '" id="' + opts.id + '" name="' + opts.id + '"' +
        ' type="' + opts.type + '"' +
        (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') +
        (opts.autocomplete ? ' autocomplete="' + opts.autocomplete + '"' : '') +
        (opts.placeholder ? ' placeholder="' + escapeHtml(opts.placeholder) + '"' : '') +
        (opts.maxlength ? ' maxlength="' + opts.maxlength + '"' : '') +
        (opts.pattern ? ' pattern="' + opts.pattern + '"' : '') +
        (opts.suggest ? ' role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + opts.id + '-list"' : '') +
        (opts.min ? ' min="' + opts.min + '"' : '') +
        (opts.step ? ' step="' + opts.step + '"' : '') +
        (opts.value ? ' value="' + escapeHtml(opts.value) + '"' : '') +
      '>'
    );
    var showSuffix = opts.suffix && String(opts.value || '').trim();
    var control = opts.suffix
      ? '<span class="booking-welcome__control">' + input + '<span class="booking-welcome__suffix"' + (showSuffix ? '' : ' hidden') + '>' + escapeHtml(opts.suffix) + '</span></span>'
      : input;
    if (opts.suggest) {
      control =
        '<span class="booking-welcome__suggest">' +
          '<span class="booking-welcome__input-row">' +
            input +
            welcomeNextButton() +
          '</span>' +
          '<ul class="booking-welcome__suggest-list" id="' + opts.id + '-list" role="listbox" hidden></ul>' +
        '</span>';
    } else {
      control =
        '<span class="booking-welcome__input-row">' +
          control +
          welcomeNextButton() +
        '</span>';
    }
    return (
      '<label class="booking-welcome__field" for="' + opts.id + '">' +
        '<span class="booking-welcome__field-label">' + opts.label + '</span>' +
        control +
      '</label>'
    );
  }

  function welcomeBar(items, selectedId, attr, extraClass) {
    var index = -1;
    var i;
    for (i = 0; i < items.length; i++) {
      if (selectedId && items[i].id === selectedId) index = i;
    }
    var selected = index >= 0 ? items[index] : null;
    var scrubKind = attr === 'data-guest-range' ? 'guests' : (attr === 'data-length' ? 'hours' : '');
    return (
      '<div class="booking-welcome__bar' + (extraClass ? ' ' + extraClass : '') + (scrubKind ? ' booking-welcome__bar--scrub' : '') + '" role="slider" tabindex="0" style="--n:' + items.length + '" aria-valuemin="0" aria-valuemax="' + (items.length - 1) + '" aria-valuenow="' + (selected ? index : '') + '" aria-valuetext="' + (selected ? escapeHtml(selected.label) : 'Not chosen') + '"' + (scrubKind ? ' data-scrub="' + scrubKind + '"' : '') + '>' +
        '<span class="booking-welcome__bar-thumb" aria-hidden="true"' + (selected ? '' : ' hidden') + '></span>' +
        '<span class="booking-welcome__scrub" data-scrub-value hidden aria-live="polite"></span>' +
        items.map(function (item) {
          var on = selected && item.id === selected.id;
          return '<button type="button" class="booking-welcome__bar-stop' + (on ? ' is-selected' : '') + '" ' + attr + '="' + item.id + '" tabindex="-1">' + escapeHtml(item.label) + '</button>';
        }).join('') +
      '</div>'
    );
  }

  function guestRangeById(id) {
    var i;
    for (i = 0; i < GUEST_RANGES.length; i++) {
      if (GUEST_RANGES[i].id === id) return GUEST_RANGES[i];
    }
    return null;
  }

  function lengthChoiceById(id) {
    var i;
    for (i = 0; i < LENGTH_CHOICES.length; i++) {
      if (LENGTH_CHOICES[i].id === id) return LENGTH_CHOICES[i];
    }
    return null;
  }

  function tierById(id) {
    var i;
    for (i = 0; i < TIER_CARDS.length; i++) {
      if (TIER_CARDS[i].id === id) return TIER_CARDS[i];
    }
    return null;
  }

  function chevron(dir) {
    if (dir === 'up') return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10l4-4 4 4"/></svg>';
    if (dir === 'left') return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>';
    if (dir === 'right') return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>';
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  }

  function stepperField(opts) {
    return (
      '<div class="booking-stepper">' +
        '<label class="booking-label" for="' + opts.id + '">' + opts.label + '</label>' +
        '<div class="booking-stepper__row">' +
          '<input class="booking-input booking-input--stepper"' +
            ' id="' + opts.id + '"' +
            ' name="' + opts.id + '"' +
            ' type="number"' +
            ' inputmode="' + (opts.inputmode || 'numeric') + '"' +
            ' min="' + (opts.min || '1') + '"' +
            ' step="' + (opts.step || '1') + '"' +
            (opts.value ? ' value="' + escapeHtml(opts.value) + '"' : '') +
          '>' +
          '<div class="booking-stepper__btns">' +
            '<button type="button" class="booking-stepper__btn" data-step-for="' + opts.id + '" data-step-dir="1" data-step-amt="' + (opts.step || '1') + '" aria-label="Increase ' + opts.label + '">' + chevron('up') + '</button>' +
            '<button type="button" class="booking-stepper__btn" data-step-for="' + opts.id + '" data-step-dir="-1" data-step-amt="' + (opts.step || '1') + '" aria-label="Decrease ' + opts.label + '">' + chevron('down') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function continueArrow(aria) {
    return (
      '<div class="booking-actions">' +
        '<button type="button" class="booking-ok booking-ok--arrow" data-ok aria-label="' + (aria || 'Continue') + '">' +
          '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>' +
        '</button>' +
      '</div>'
    );
  }

  function lockedInButton() {
    return (
      '<div class="booking-actions booking-actions--submit">' +
        '<button type="button" class="booking-ok booking-ok--label" data-ok>Submit Estimate for Approval</button>' +
      '</div>'
    );
  }

  function inputBlock(opts) {
    return (
      '<div class="booking-field">' +
        (opts.label ? '<label class="booking-label" for="' + opts.id + '">' + opts.label + '</label>' : '') +
        '<input class="booking-input"' +
          ' id="' + opts.id + '"' +
          ' name="' + (opts.name || opts.id) + '"' +
          (opts.type ? ' type="' + opts.type + '"' : '') +
          (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') +
          (opts.autocomplete ? ' autocomplete="' + opts.autocomplete + '"' : '') +
          (opts.placeholder ? ' placeholder="' + opts.placeholder + '"' : '') +
          (opts.min ? ' min="' + opts.min + '"' : '') +
          (opts.step ? ' step="' + opts.step + '"' : '') +
          (opts.value ? ' value="' + escapeHtml(opts.value) + '"' : '') +
        '>' +
        (opts.hint ? '<p class="booking-hint" data-hint>' + opts.hint + '</p>' : '') +
        (opts.error !== false ? '<p class="booking-error" data-error hidden></p>' : '') +
      '</div>'
    );
  }

  function buildSteps() {
    if (teamQuote) return [{ id: 'path' }, { id: 'budget' }];
    return [
      { id: 'welcome' },
      { id: 'followup' }
    ];
  }

  function followupCheckBox(item, attr) {
    var on = state.addOns.indexOf(item.id) >= 0;
    return (
      '<button type="button" class="booking-sheet__addon' + (on ? ' is-on' : '') + '" ' + attr + '="' + item.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="booking-sheet__addon-check" aria-hidden="true">' +
          '<svg viewBox="0 0 16 16" width="12" height="12"><path d="M3.2 8.4 6.4 11.5 12.8 4.7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span>' +
        '<span class="booking-sheet__addon-label">' + escapeHtml(item.title) + '</span>' +
      '</button>'
    );
  }

  function followupAddonBoxes() {
    return FOLLOWUP_ADDONS.map(function (item) {
      return followupCheckBox(item, 'data-addon');
    }).join('');
  }

  function renderStep(step) {
    var node;
    switch (step.id) {
      case 'welcome':
        node = el(
          '<section class="booking-step booking-welcome" data-step="welcome">' +
            '<div class="booking-welcome__stage">' +
              '<span class="booking-welcome__media" aria-hidden="true">' +
                '<span class="booking-welcome__bleed">' +
                  '<img src="/images/IMG_2992.jpg" alt="" width="1037" height="684">' +
                '</span>' +
                '<img class="booking-welcome__photo" src="/images/IMG_2992.jpg" alt="" width="1037" height="684">' +
                '<span class="booking-welcome__shade"></span>' +
              '</span>' +
              '<div class="booking-welcome__progress" role="progressbar" aria-valuemin="0" aria-valuemax="6" aria-valuenow="0" aria-label="Booking progress">' +
                '<span class="booking-welcome__progress-fill"></span>' +
              '</div>' +
              '<a class="booking-welcome__logo" href="/" aria-label="Jude \u2014 Home">' +
                '<img src="/images/logo-cream.png" alt="" width="220" height="151">' +
              '</a>' +
              '<div class="booking-step__inner booking-step__inner--welcome">' +
                '<div class="booking-welcome__lockup">' +
                '<h1 class="booking-question" data-welcome-heading>' + welcomeHeadingMarkup() + '</h1>' +
                '<div class="booking-welcome__card">' +
                  welcomeQuestion('name', 'What\u2019s your name?', welcomeField({
                    id: 'booking-welcome-name',
                    label: 'What\u2019s your name?',
                    type: 'text',
                    autocomplete: 'name',
                    placeholder: 'John Smith',
                    value: state.contactName
                  })) +
                  welcomeQuestion('email', 'Where should we contact you?',
                    '<div class="booking-welcome__field">' +
                      '<span class="booking-welcome__field-label" id="booking-welcome-contact-label">Where should we contact you?</span>' +
                      '<span class="booking-welcome__contact-row' + (String(state.contactPhone || '').trim() ? ' is-phone-entered' : '') + '">' +
                        '<span class="booking-welcome__contact-box booking-welcome__contact-box--email">' +
                          '<input class="booking-welcome__field-input" id="booking-welcome-email" name="booking-welcome-email" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com" aria-label="Email" value="' + escapeHtml(state.contactEmail) + '">' +
                        '</span>' +
                        '<span class="booking-welcome__contact-box booking-welcome__contact-box--phone">' +
                          '<input class="booking-welcome__field-input" id="booking-welcome-phone" name="booking-welcome-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(863) 555-0100" aria-label="Phone number" value="' + escapeHtml(state.contactPhone) + '">' +
                        '</span>' +
                        welcomeNextButton() +
                      '</span>' +
                    '</div>'
                  ) +
                  welcomeQuestion('date', 'What day(s) for your event?',
                    '<div class="booking-welcome__field">' +
                      '<span class="booking-welcome__field-label">What day(s) for your event?</span>' +
                      '<span class="booking-welcome__input-row">' +
                        welcomeCalendarMarkup() +
                        welcomeNextButton() +
                      '</span>' +
                    '</div>'
                  ) +
                  welcomeQuestion('location', 'Where\u2019s your event?', welcomeField({
                    id: 'booking-welcome-place',
                    label: 'Where\u2019s your event?',
                    type: 'text',
                    autocomplete: 'street-address',
                    placeholder: 'Street address or city',
                    suggest: true,
                    value: state.locationAddress
                  })) +
                  welcomeQuestion('guests', 'How many guests?',
                    '<div class="booking-welcome__field">' +
                      '<span class="booking-welcome__field-label">How many guests?</span>' +
                      welcomeBar(GUEST_RANGES, state.guestRange, 'data-guest-range', 'booking-welcome__bar--guests') +
                    '</div>'
                  ) +
                  welcomeQuestion('length', 'How long should we serve?',
                    '<div class="booking-welcome__field">' +
                      '<span class="booking-welcome__field-label">How long should we serve?</span>' +
                      welcomeBar(LENGTH_CHOICES, state.hoursChoice, 'data-length') +
                    '</div>'
                  ) +
                  '<div class="booking-welcome__finish' + (welcomeReady() ? ' is-open' : '') + '">' +
                    '<div class="booking-welcome__finish-clip">' +
                      '<button type="button" class="booking-ok booking-welcome__estimate' + (welcomeReady() ? ' is-ready' : '') + '" data-ok' + (welcomeReady() ? '' : ' disabled') + '>Inquire for your custom quote.</button>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</section>'
        );
        break;
      case 'path':
        if (!state.tier || !tierById(state.tier)) state.tier = 'duo';
        node = el(
          '<section class="booking-step booking-quote" data-step="path">' +
            '<span class="booking-quote__media" aria-hidden="true">' +
              '<img src="/images/IMG_2992.jpg" alt="" width="1037" height="684">' +
              '<span class="booking-quote__shade"></span>' +
            '</span>' +
            '<div class="booking-quote__inner">' +
              '<h1 class="booking-question">' + (teamQuote ? 'Quote calculator.' : 'Here\u2019s your Jude setup.') + '</h1>' +
              '<p class="booking-quote__echo">' + (teamQuote ? 'For the Jude team. Not linked from the site.' : escapeHtml(quoteEcho())) + '</p>' +
              quoteSwitch() +
              quoteCard(tierById(state.tier)) +
              quoteDock() +
              '<p class="booking-error" data-error hidden></p>' +
            '</div>' +
          '</section>'
        );
        break;
      case 'details':
        node = el(
          '<section class="booking-step" data-step="details">' +
            '<div class="booking-step__inner">' +
              questionTitle('Tell us about the event.') +
              '<div class="booking-details">' +
                '<div class="booking-details__pair">' +
                  stepperField({ id: 'booking-guests', label: 'Guests', inputmode: 'numeric', min: '1', step: '1', value: state.guestCount }) +
                  stepperField({ id: 'booking-hours', label: 'Hours', inputmode: 'decimal', min: '1', step: '0.5', value: state.durationHours }) +
                '</div>' +
                '<p class="booking-hint' + (overCapacity() ? '' : ' is-hidden') + '" data-capacity>' + CAPACITY_NOTE + '</p>' +
                calendarMarkup() +
                inputBlock({
                  id: 'booking-location',
                  label: 'Address',
                  type: 'text',
                  autocomplete: 'street-address',
                  placeholder: 'Street, city',
                  value: state.locationAddress,
                  error: false
                }) +
                '<p class="booking-hint" data-travel-status>' + travelHint() + '</p>' +
                '<p class="booking-error" data-error hidden></p>' +
              '</div>' +
            '</div>' +
          '</section>'
        );
        break;
      case 'addons':
        node = el(
          '<section class="booking-step booking-step--fill" data-step="addons">' +
            '<div class="booking-step__inner booking-step__inner--wide booking-step__inner--fill">' +
              questionTitle('Want anything extra?') +
              '<div class="booking-path-list" role="group" aria-label="Extras">' +
                ADD_ONS.map(function (item) { return addonRow(item); }).join('') +
              '</div>' +
              '<button type="button" class="booking-skip" data-ok>Skip</button>' +
            '</div>' +
          '</section>'
        );
        break;
      case 'contact':
        node = el(
          '<section class="booking-step" data-step="contact">' +
            '<div class="booking-step__inner">' +
              questionTitle(firstName() ? 'Ok, ' + escapeHtml(firstName()) + ' — how can we reach you?' : 'How can we reach you?') +
              inputBlock({ id: 'booking-name', label: 'Name', type: 'text', autocomplete: 'name', placeholder: 'Jane', value: state.contactName, error: false }) +
              inputBlock({ id: 'booking-email', label: 'Email', type: 'email', autocomplete: 'email', placeholder: 'name@example.com', value: state.contactEmail, error: false }) +
              inputBlock({ id: 'booking-phone', label: 'Phone', type: 'tel', autocomplete: 'tel', placeholder: '(863) 555-0100', value: state.contactPhone, error: false }) +
              '<p class="booking-error" data-error hidden></p>' +
              continueArrow() +
            '</div>' +
          '</section>'
        );
        break;
      case 'review':
        node = el(
          '<section class="booking-step booking-step--review" data-step="review">' +
            '<div class="booking-step__inner">' +
              questionTitle('Want this locked in?') +
              '<p class="booking-lead">Our team will take a look and confirm for your event.</p>' +
              reviewCard() +
              lockedInButton() +
            '</div>' +
          '</section>'
        );
        break;
      case 'followup':
        node = el(
          '<section class="booking-step booking-sheet booking-sheet--thanks" data-step="followup">' +
            sheetMedia('/images/book-espresso.jpg') +
            '<div class="booking-quote__inner booking-sheet__inner">' +
              '<div class="booking-sheet__thanks">' +
                '<h1 class="booking-sheet__thanks-title">Thank you' + (firstName() ? ', ' + escapeHtml(firstName()) : '') + '</h1>' +
                '<p class="booking-sheet__thanks-lead">Our team will be in touch within 1\u20132 business days with a custom quote tailored to your event.</p>' +
              '</div>' +
              '<div class="booking-sheet__optional">' +
                '<div class="booking-sheet__optional-head">' +
                  '<h2 class="booking-sheet__optional-title">Optional</h2>' +
                  '<p class="booking-sheet__sub">' +
                    '<span>We believe hospitality is done best through</span>' +
                    '<span>relationship, so if you\u2019re willing, drop your</span>' +
                    '<span>number or select Google Meet down below.</span>' +
                    '<span>We\u2019d love to understand your need, budget,</span>' +
                    '<span>and how we best can work together to serve</span>' +
                    '<span>at your event.</span>' +
                  '</p>' +
                '</div>' +
                '<div class="booking-sheet__optional-row">' +
                  '<div class="booking-sheet__meet">' +
                    '<h3 class="booking-sheet__addons-title booking-sheet__field-label">Want to hop on a call?</h3>' +
                    '<div class="booking-sheet__meet-stack" role="group" aria-label="Meet details">' +
                      '<input id="booking-follow-name" class="booking-sheet__meet-input" type="text" autocomplete="name" aria-label="Name" placeholder="Name" value="' + escapeHtml(state.contactName) + '">' +
                      '<input id="booking-follow-phone" class="booking-sheet__meet-input" type="tel" autocomplete="tel" inputmode="tel" aria-label="Phone" placeholder="Phone" value="' + escapeHtml(state.contactPhone) + '">' +
                      followupCheckBox(FOLLOWUP_MEET, 'data-addon') +
                    '</div>' +
                  '</div>' +
                  '<div class="booking-sheet__field booking-sheet__field--note">' +
                    '<label class="booking-sheet__field-label" for="booking-follow-note">Anything else we should know?</label>' +
                    '<textarea id="booking-follow-note" rows="3" placeholder="Venue, event type, timing">' + escapeHtml(state.contactNote) + '</textarea>' +
                  '</div>' +
                  '<div class="booking-sheet__addons">' +
                    '<h3 class="booking-sheet__addons-title booking-sheet__field-label">Interested in add-ons?</h3>' +
                    '<div class="booking-sheet__addon-list" role="group" aria-label="Add-ons">' +
                      followupAddonBoxes() +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<p class="booking-error" data-error hidden></p>' +
                '<div class="booking-sheet__optional-actions">' +
                  '<button type="button" class="booking-quote__continue booking-sheet__continue" data-follow-send>Send these details</button>' +
                  '<a class="booking-sheet__skip" href="/">Back to the main site</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</section>'
        );
        break;
      case 'budget':
        node = el(
          '<section class="booking-step booking-sheet" data-step="budget">' +
            sheetMedia() +
            '<div class="booking-quote__inner booking-sheet__inner">' +
              questionTitle('Working with a budget? Perfect.') +
              '<p class="booking-sheet__sub">Tell us your number and we\u2019ll show you the best Jude setup that fits.</p>' +
              '<div class="booking-sheet__chips" role="group" aria-label="Budget">' +
                BUDGET_CHOICES.map(function (choice) {
                  var on = state.budgetChoice === choice.id;
                  return '<button type="button" class="booking-sheet__chip' + (on ? ' is-on' : '') + '" data-budget="' + choice.id + '">' + escapeHtml(choice.label) + '</button>';
                }).join('') +
              '</div>' +
              '<article class="booking-sheet__result" data-budget-result hidden></article>' +
              '<button type="button" class="booking-quote__continue" data-budget-send disabled>Send this to the Jude team</button>' +
              '<button type="button" class="booking-sheet__back" data-goto="path">\u2190 back to my quote</button>' +
            '</div>' +
          '</section>'
        );
        break;
      default:
        node = el(
          '<section class="booking-step booking-done" data-step="done">' +
            '<div class="booking-step__inner">' +
              '<h2 class="booking-question">We\'ve got it' + (firstName() ? ', ' + escapeHtml(firstName()) : '') + '.</h2>' +
              '<p class="booking-lead" data-done-copy>' + escapeHtml(doneCopy()) + '</p>' +
            '</div>' +
          '</section>'
        );
    }
    return node;
  }

  function includeList(items) {
    return '<ul class="booking-include">' + items.map(function (line) {
      return '<li>' + escapeHtml(line) + '</li>';
    }).join('') + '</ul>';
  }

  function overlayCard(opts) {
    var tag = opts.href ? 'a' : 'button';
    var selected = opts.selected ? ' is-selected' : '';
    var extraClass = opts.extraClass ? ' ' + opts.extraClass : '';
    var attrs = opts.href
      ? ' href="' + opts.href + '"'
      : ' type="button"';
    if (opts.data) attrs += ' ' + opts.data;
    if (opts.role) attrs += ' role="' + opts.role + '" aria-selected="' + (opts.selected ? 'true' : 'false') + '"';
    return (
      '<' + tag + ' class="booking-tier-row' + extraClass + selected + '"' + attrs + '>' +
        '<span class="booking-tier-row__media" aria-hidden="true">' +
          '<img src="' + opts.image + '" alt="" width="400" height="280">' +
          '<span class="booking-tier-row__shade"></span>' +
        '</span>' +
        '<span class="booking-tier-row__body">' +
          '<span class="booking-tier-row__heading">' +
            '<span class="booking-tier-row__title">' + escapeHtml(opts.title) + '</span>' +
            (opts.sub ? '<span class="booking-tier-row__sub">' + escapeHtml(opts.sub) + '</span>' : '') +
          '</span>' +
        '</span>' +
      '</' + tag + '>'
    );
  }

  function quoteTiers() {
    return ['solo', 'duo'].map(function (id) { return tierById(id); });
  }

  function displayedTier() {
    if (state.tier === 'custom') return state.tier;
    return calc.effectiveTier(state.tier || 'duo', state.guestCount) || 'duo';
  }

  function quoteSwitch() {
    var active = displayedTier();
    var tiers = quoteTiers();
    var index = 0;
    tiers.forEach(function (item, i) {
      if (item.id === active) index = i;
    });
    return (
      '<div class="booking-quote__switch" role="tablist" aria-label="Setup">' +
        '<span class="booking-quote__thumb" style="--quote-i:' + index + '" aria-hidden="true"></span>' +
        tiers.map(function (item) {
          var on = item.id === active;
          return '<button type="button" class="booking-quote__opt' + (on ? ' is-on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-tier="' + item.id + '">' + escapeHtml(item.title) + '</button>';
        }).join('') +
      '</div>'
    );
  }

  function partyBits() {
    var hours = Math.max(0, parseFloat(state.durationHours) || 0);
    hours = Math.round(hours * 2) / 2;
    var guests = Math.max(0, parseInt(state.guestCount, 10) || 0);
    var hoursText = hours % 1 === 0 ? String(hours) : String(hours);
    return {
      hours: hoursText,
      guests: String(guests),
      hoursLabel: hours === 1 ? 'hour' : 'hours',
      guestsLabel: guests === 1 ? 'guest' : 'guests'
    };
  }

  function stepGuestRange(dir) {
    var current = state.guestRange || rangeForCount(parseInt(state.guestCount, 10) || 0);
    var index = 0;
    var i;
    for (i = 0; i < GUEST_RANGES.length; i++) {
      if (GUEST_RANGES[i].id === current) index = i;
    }
    index = Math.max(0, Math.min(GUEST_RANGES.length - 1, index + dir));
    state.guestRange = GUEST_RANGES[index].id;
    state.guestCount = String(GUEST_RANGES[index].guests);
  }

  function rangeForCount(n) {
    if (n < 26) return 'under-25';
    if (n <= 50) return '26-50';
    if (n <= 75) return '51-75';
    if (n <= 100) return '76-100';
    return '101-plus';
  }

  function quotePill(key, countHtml, downLabel, upLabel) {
    return (
      '<span class="booking-quote__pill">' +
        '<button type="button" data-quote-step="' + key + '" data-quote-dir="-1" aria-label="' + downLabel + '">\u2212</button>' +
        '<span class="booking-quote__count">' + countHtml + '</span>' +
        '<button type="button" data-quote-step="' + key + '" data-quote-dir="1" aria-label="' + upLabel + '">+</button>' +
      '</span>'
    );
  }

  function tierAmount(tier) {
    var q = calc.calculate({
      tier: tier,
      guestCount: state.guestCount,
      durationHours: state.durationHours,
      locationMiles: state.locationMiles,
      budget: state.budget
    });
    if (q.ready) return q.amount;
    return calc.startingAmount(tier);
  }

  function formatEstimate(amount) {
    var n = Math.max(0, Math.round(Number(amount) || 0));
    return 'Est. $' + n.toLocaleString('en-US');
  }

  function quoteListHtml(item) {
    var html = '';
    if (item.includesLead) html += '<li class="is-lead">' + escapeHtml(item.includesLead) + '</li>';
    html += (item.includes || []).map(function (line) {
      return '<li>' + escapeHtml(line) + '</li>';
    }).join('');
    return html;
  }

  function shortEventDate(iso) {
    var full = formatEventDate(iso);
    return full ? full.replace(/, \d{4}$/, '') : '';
  }

  function isISODate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
  }

  function parseEventDates(raw) {
    var seen = {};
    return String(raw || '').split(',').map(function (part) {
      return part.trim();
    }).filter(function (iso) {
      if (!isISODate(iso) || seen[iso]) return false;
      seen[iso] = true;
      return true;
    }).sort();
  }

  function selectedEventDates() {
    var dates = parseEventDates((state.eventDates || []).join(','));
    if (!dates.length && isISODate(state.eventDate)) dates = [state.eventDate];
    return dates;
  }

  function setEventDates(dates) {
    var next = parseEventDates((dates || []).join(','));
    state.eventDates = next;
    state.eventDate = next[0] || '';
  }

  function toggleEventDate(iso) {
    if (!isISODate(iso)) return;
    var dates = selectedEventDates();
    var index = dates.indexOf(iso);
    if (index >= 0) dates.splice(index, 1);
    else dates.push(iso);
    setEventDates(dates);
  }

  function dateSelectionValid() {
    return selectedEventDates().length > 0;
  }

  function shortMonthDay(iso) {
    if (!isISODate(iso)) return '';
    var parts = iso.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatSelectedDates(style) {
    var dates = selectedEventDates();
    if (!dates.length) return '';
    if (dates.length === 1) {
      return style === 'short' ? shortEventDate(dates[0]) : formatEventDate(dates[0]);
    }
    var labels = dates.map(shortMonthDay);
    if (labels.length <= 3) return labels.join(', ');
    return labels[0] + ' + ' + (labels.length - 1) + ' more';
  }

  function quoteEcho() {
    var bits = [];
    var when = formatSelectedDates('short');
    if (when) bits.push(when);
    if (state.locationAddress) bits.push(state.locationAddress);
    else if (state.eventCity) bits.push(state.eventCity);
    else if (state.eventZip) bits.push(state.eventZip);
    var range = guestRangeById(state.guestRange);
    if (range) {
      if (range.id === 'under-25') bits.push('Under 25');
      else if (range.id === '101-plus') bits.push('101+ guests');
      else bits.push(range.guests + ' guests');
    }
    return bits.join(' \u00b7 ');
  }

  function amountForTier(tier) {
    var q = calc.calculate({
      tier: tier,
      guestCount: state.guestCount,
      durationHours: state.durationHours,
      locationMiles: state.locationMiles,
      budget: state.budget
    });
    if (q.ready) return calc.formatMoney(q.amount);
    return calc.formatMoney(calc.startingAmount(tier));
  }

  function quoteAmountText() {
    return formatEstimate(tierAmount(state.tier || 'duo'));
  }

  function quoteCard(item) {
    return (
      '<article class="booking-quote__card">' +
        '<div class="booking-quote__body">' +
          '<h2 class="booking-quote__name">' + escapeHtml(item.title) + '</h2>' +
          '<p class="booking-quote__blurb">' + escapeHtml(item.blurb) + '</p>' +
          '<ul class="booking-quote__list">' + quoteListHtml(item) + '</ul>' +
        '</div>' +
      '</article>'
    );
  }

  function quoteBreakdownHtml() {
    var q = quote();
    if (!q.ready) return '';
    return breakdownRows(q);
  }

  function quoteDock() {
    var party = partyBits();
    var pills =
      '<div class="booking-quote__party">' +
        quotePill('hours', '<span class="booking-quote__hours">' + party.hours + '</span> <span class="booking-quote__hours-label">' + party.hoursLabel + '</span>', 'Remove an hour', 'Add an hour') +
        quotePill('guests', '<span class="booking-quote__guests">' + party.guests + '</span> <span class="booking-quote__guests-label">' + party.guestsLabel + '</span>', 'Fewer guests', 'More guests') +
      '</div>';
    if (!teamQuote) {
      return (
        '<div class="booking-quote__dock">' +
          '<div class="booking-quote__price">' + pills + '</div>' +
          '<button type="button" class="booking-quote__continue" data-goto="followup">Send my quote to the Jude team</button>' +
          '<p class="booking-quote__fine">No payment yet. We\u2019ll confirm your date before anything is locked in.</p>' +
        '</div>'
      );
    }
    return (
      '<div class="booking-quote__dock">' +
        '<div class="booking-quote__price">' +
          '<span class="booking-quote__amount">' + quoteAmountText() + '</span>' +
          pills +
        '</div>' +
        '<div class="booking-quote__breakdown">' + quoteBreakdownHtml() + '</div>' +
        '<button type="button" class="booking-quote__budget" data-goto="budget">Working with a budget?</button>' +
      '</div>'
    );
  }

  function paintQuote(root, animate) {
    if (!root) return;
    var item = tierById(displayedTier()) || quoteTiers()[0];
    var tiers = quoteTiers();
    var index = 0;
    tiers.forEach(function (card, i) {
      if (card.id === item.id) index = i;
    });
    var thumb = root.querySelector('.booking-quote__thumb');
    var quoteSwitchEl = root.querySelector('.booking-quote__switch');
    if (thumb && !(quoteSwitchEl && quoteSwitchEl.classList.contains('is-dragging'))) {
      thumb.style.setProperty('--quote-i', String(index));
    }
    Array.prototype.forEach.call(root.querySelectorAll('.booking-quote__opt'), function (btn) {
      var on = btn.getAttribute('data-tier') === item.id;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    function apply() {
      var party = partyBits();
      var name = root.querySelector('.booking-quote__name');
      var blurb = root.querySelector('.booking-quote__blurb');
      var amount = root.querySelector('.booking-quote__amount');
      var hours = root.querySelector('.booking-quote__hours');
      var guests = root.querySelector('.booking-quote__guests');
      var list = root.querySelector('.booking-quote__list');
      if (name) name.textContent = item.title;
      var breakdown = root.querySelector('.booking-quote__breakdown');
      if (breakdown) breakdown.innerHTML = quoteBreakdownHtml();
      if (blurb) blurb.textContent = item.blurb;
      if (amount) amount.textContent = quoteAmountText();
      var echo = root.querySelector('.booking-quote__echo');
      if (echo && !teamQuote) echo.textContent = quoteEcho();
      Array.prototype.forEach.call(root.querySelectorAll('.booking-quote__opt'), function (btn) {
        btn.setAttribute('data-amount', amountForTier(btn.getAttribute('data-tier')));
      });
      if (hours) hours.textContent = party.hours;
      if (guests) guests.textContent = party.guests;
      var hoursLabel = root.querySelector('.booking-quote__hours-label');
      var guestsLabel = root.querySelector('.booking-quote__guests-label');
      if (hoursLabel) hoursLabel.textContent = party.hoursLabel;
      if (guestsLabel) guestsLabel.textContent = party.guestsLabel;
      if (list) list.innerHTML = quoteListHtml(item);
    }
    var body = root.querySelector('.booking-quote__body');
    if (animate && body) {
      body.classList.add('is-out');
      window.setTimeout(function () {
        apply();
        body.classList.remove('is-out');
      }, 160);
      return;
    }
    apply();
  }

  function syncHiddenSteps() {
    var desired = buildSteps();
    var pathNode = stage.querySelector('[data-step="path"]');
    steps = desired;
    index = desired.findIndex(function (step) { return step.id === 'path'; });
    if (index < 0) index = 0;
    desired.forEach(function (step) {
      if (step.id === 'path') return;
      if (!stage.querySelector('[data-step="' + step.id + '"]')) stage.appendChild(renderStep(step));
    });
    Array.prototype.forEach.call(stage.querySelectorAll('.booking-step'), function (node) {
      var id = node.getAttribute('data-step');
      if (id === 'path') return;
      var keep = desired.some(function (step) { return step.id === id; });
      if (!keep) node.remove();
    });
    if (pathNode) pathNode.classList.add('is-active');
  }

  function tierRow(item) {
    var open = item.id === 'duo' ? ' is-expanded' : '';
    return (
      '<button type="button" class="booking-tier-row ' + (item.extraClass || '') + open + '" data-tier="' + item.id + '" role="option" aria-selected="' + (state.tier === item.id ? 'true' : 'false') + '">' +
        '<span class="booking-tier-row__media" aria-hidden="true">' +
          '<img src="' + item.image + '" alt="" width="800" height="520">' +
        '</span>' +
        '<span class="booking-tier-row__sheet">' +
          '<span class="booking-tier-row__title">' + escapeHtml(item.title) + '</span>' +
          '<span class="booking-tier-row__more">' +
            '<span class="booking-tier-row__more-inner">' +
              (item.blurb ? '<span class="booking-tier-row__blurb">' + escapeHtml(item.blurb) + '</span>' : '') +
              '<span class="booking-tier-row__price">' +
                '<span class="booking-tier-row__price-value">' + calc.formatMoney(calc.startingAmount(item.id)) + '</span>' +
                '<span class="booking-tier-row__price-label">rate starts at</span>' +
              '</span>' +
              '<span class="booking-tier-row__rule"></span>' +
              includeList(item.includes) +
            '</span>' +
          '</span>' +
        '</span>' +
      '</button>'
    );
  }

  function addonRow(item) {
    return overlayCard({
      extraClass: 'booking-addon-row',
      data: 'data-addon="' + item.id + '"',
      selected: state.addOns.indexOf(item.id) >= 0,
      image: item.image,
      title: item.title,
      sub: item.sub
    });
  }

  function customQuoteBox() {
    return (
      '<a class="booking-custom" href="' + COLLAB_MAILTO + '">' +
        '<span class="booking-or">or</span>' +
        '<span class="booking-custom__title">Let us know your budget.</span>' +
      '</a>'
    );
  }

  function budgetNote() {
    return (
      '<div class="booking-budget-note">' +
        '<p class="booking-budget-note__lead">Budget doesn\'t quite line up with the packages above?</p>' +
        '<p class="booking-budget-note__body">Reach out <a class="booking-budget-note__link" href="' + COLLAB_MAILTO + '">here</a>. We set aside a limited number of spots each month for smaller local events and community partners we\'re excited to work with. No promises, but we\'d love to hear about yours.</p>' +
      '</div>'
    );
  }

  var calCursor = null;
  var calOpen = false;
  var welcomeHold = '';

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function toISODate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function currentCalMonth() {
    if (calCursor) return calCursor;
    if (state.eventDate) {
      var parts = state.eventDate.split('-');
      if (parts.length === 3) return new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    }
    var firstDate = selectedEventDates()[0];
    if (firstDate) {
      var firstParts = firstDate.split('-');
      if (firstParts.length === 3) return new Date(Number(firstParts[0]), Number(firstParts[1]) - 1, 1);
    }
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }

  function calendarMarkup() {
    var cursor = currentCalMonth();
    var year = cursor.getFullYear();
    var month = cursor.getMonth();
    var firstDow = new Date(year, month, 1).getDay();
    var dim = new Date(year, month + 1, 0).getDate();
    var today = toISODate(new Date());
    var selectedDates = selectedEventDates();
    var label = new Date(year, month, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' });
    var cells = [];
    var i;
    for (i = 0; i < firstDow; i++) cells.push('<span class="booking-cal__blank"></span>');
    for (i = 1; i <= dim; i++) {
      var iso = year + '-' + pad2(month + 1) + '-' + pad2(i);
      var on = selectedDates.indexOf(iso) >= 0;
      var cls = 'booking-cal__day';
      if (on) cls += ' is-selected';
      if (iso === today) cls += ' is-today';
      if (iso < today) cls += ' is-past';
      cells.push(
        '<button type="button" class="' + cls + '" data-pick-date="' + iso + '"' +
          (iso < today ? ' disabled' : '') +
          ' aria-pressed="' + on + '">' + i + '</button>'
      );
    }
    var dateLabel = selectedDates.length ? formatSelectedDates() : 'Add a date';
    var panel = '';
    if (calOpen) {
      panel =
        '<div class="booking-cal__panel">' +
          '<div class="booking-cal__nav">' +
            '<p class="booking-cal__label">' + label + '</p>' +
            '<div class="booking-cal__shifts">' +
              '<button type="button" class="booking-stepper__btn" data-cal-shift="1" aria-label="Next month">' + chevron('up') + '</button>' +
              '<button type="button" class="booking-stepper__btn" data-cal-shift="-1" aria-label="Previous month">' + chevron('down') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="booking-cal__week" aria-hidden="true"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>' +
          '<div class="booking-cal__grid">' + cells.join('') + '</div>' +
        '</div>';
    }
    return (
      '<div class="booking-cal' + (calOpen ? ' is-open' : '') + '" data-cal>' +
        '<button type="button" class="booking-cal__toggle" data-cal-toggle>' +
          '<span class="booking-cal__toggle-copy">' +
            '<span class="booking-label">Date</span>' +
            '<span class="booking-cal__value">' + dateLabel + '</span>' +
          '</span>' +
          chevron(calOpen ? 'up' : 'down') +
        '</button>' +
        panel +
      '</div>'
    );
  }

  function welcomeCalendarMarkup() {
    var cursor = currentCalMonth();
    var year = cursor.getFullYear();
    var month = cursor.getMonth();
    var firstDow = new Date(year, month, 1).getDay();
    var dim = new Date(year, month + 1, 0).getDate();
    var today = toISODate(new Date());
    var selectedDates = selectedEventDates();
    var selected = selectedDates.join(',');
    var label = new Date(year, month, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
    var cells = [];
    var i;
    for (i = 0; i < firstDow; i++) cells.push('<span class="booking-cal__blank"></span>');
    for (i = 1; i <= dim; i++) {
      var iso = year + '-' + pad2(month + 1) + '-' + pad2(i);
      var on = selectedDates.indexOf(iso) >= 0;
      var cls = 'booking-cal__day';
      if (on) cls += ' is-selected';
      if (iso === today) cls += ' is-today';
      if (iso < today) cls += ' is-past';
      cells.push(
        '<button type="button" class="' + cls + '" data-pick-date="' + iso + '"' +
          (iso < today ? ' disabled' : '') +
          ' aria-pressed="' + on + '">' + i + '</button>'
      );
    }
    var dateLabel = selectedDates.length ? formatSelectedDates() : 'mm/dd/yyyy';
    return (
      '<div class="booking-welcome__cal" data-cal>' +
        '<input type="hidden" id="booking-welcome-date" value="' + escapeHtml(selected) + '">' +
        '<button type="button" class="booking-welcome__date-btn" data-cal-toggle>' +
          '<span class="booking-welcome__date-value' + (selectedDates.length ? '' : ' is-empty') + '">' + escapeHtml(dateLabel) + '</span>' +
        '</button>' +
        '<div class="booking-welcome__date-drop' + (calOpen ? ' is-open' : '') + '"' + (calOpen ? '' : ' inert') + '>' +
          '<div class="booking-welcome__date-clip">' +
            '<div class="booking-welcome__date-panel">' +
              '<div class="booking-cal__nav">' +
                '<p class="booking-cal__label">' + label + '</p>' +
                '<div class="booking-cal__shifts">' +
                  '<button type="button" class="booking-stepper__btn" data-cal-shift="-1" aria-label="Previous month">' + chevron('left') + '</button>' +
                  '<button type="button" class="booking-stepper__btn" data-cal-shift="1" aria-label="Next month">' + chevron('right') + '</button>' +
                '</div>' +
              '</div>' +
              '<div class="booking-cal__week" aria-hidden="true"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>' +
              '<div class="booking-cal__grid">' + cells.join('') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function paintCalendar() {
    var node = activeNode();
    var cal = node && node.querySelector('[data-cal]');
    if (!cal) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = node.getAttribute('data-step') === 'welcome' ? welcomeCalendarMarkup() : calendarMarkup();
    cal.replaceWith(wrap.firstElementChild);
  }

  function nudgeStepper(id, dir, amt) {
    var input = document.getElementById(id);
    if (!input) return;
    var min = parseFloat(input.min);
    if (!Number.isFinite(min)) min = 1;
    var step = parseFloat(amt);
    if (!Number.isFinite(step) || step <= 0) step = 1;
    var current = parseFloat(input.value);
    if (!Number.isFinite(current)) current = dir > 0 ? 0 : min;
    var next = current + dir * step;
    if (next < min) next = min;
    if (id === 'booking-hours') next = Math.round(next * 2) / 2;
    else next = Math.round(next);
    input.value = String(next);
    readFields();
    refreshEstimate();
    clearError();
  }

  function travelHint() {
    if (state.locationStatus === 'calculating') return 'Calculating travel…';
    if (state.locationStatus === 'ready' && state.locationMiles != null) {
      return 'From Palmetto · first 5 miles free.';
    }
    if (state.locationStatus === 'error') return 'We\'ll add travel once we can map this address.';
    return 'From Palmetto · first 5 miles free.';
  }

  function quote() {
    return calc.calculate({
      tier: state.tier,
      guestCount: state.guestCount,
      durationHours: state.durationHours,
      locationMiles: state.locationMiles,
      budget: state.budget
    });
  }

  function overCapacity() {
    return quote().overCapacity;
  }

  function formatEventDate(iso) {
    if (!iso) return '';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function breakdownRows(q) {
    var rows = [];
    var hours = state.durationHours || '—';
    if (q.breakdown.staffing) {
      var staffN = q.breakdown.staffCount || 1;
      rows.push([
        'Staffing (' + staffN + ' × ' + calc.formatMoney(q.breakdown.staffingRate) + ' × ' + hours + ' hr)',
        calc.formatMoney(q.breakdown.staffing)
      ]);
    }
    if (q.breakdown.resourceFee) rows.push(['Resource', calc.formatMoney(q.breakdown.resourceFee)]);
    if (q.breakdown.perGuest) {
      var guestRate = calc.RATES.standard.perGuest;
      rows.push(['Guests (' + state.guestCount + ' × $' + Number(guestRate).toFixed(2) + ')', calc.formatMoney(q.breakdown.perGuest)]);
    }
    if (q.breakdown.addOns) rows.push(['Add-ons', calc.formatMoney(q.breakdown.addOns)]);
    if (q.breakdown.travelPending) rows.push(['Travel', 'TBD']);
    else if (q.breakdown.travel) rows.push(['Travel', calc.formatMoney(q.breakdown.travel)]);
    else rows.push(['Travel', calc.formatMoney(0)]);
    if (q.breakdown.minimumApplied) rows.push(['Minimum', calc.formatMoney(calc.RATES.minimumCharge)]);
    return rows.map(function (row) {
      return '<div class="booking-summary__row"><span>' + row[0] + '</span><span>' + row[1] + '</span></div>';
    }).join('');
  }

  function reviewCard() {
    var q = quote();
    var tier = tierById(displayedTier());
    var setup = tier ? tier.title + ' setup' : 'Your setup';
    var total = q.ready ? calc.formatMoney(q.amount) : (state.tier ? calc.formatMoney(calc.startingAmount(state.tier)) : '—');
    var facts = [];
    var guestRange = guestRangeById(state.guestRange);
    var lengthChoice = lengthChoiceById(state.hoursChoice);
    if (guestRange) facts.push(escapeHtml(guestRange.label) + ' guests');
    else if (state.guestCount) facts.push(state.guestCount + ' guests');
    if (lengthChoice) facts.push(lengthChoice.hours === 1 ? '1 hour' : lengthChoice.hours + ' hours');
    else if (state.durationHours) facts.push(state.durationHours + ' hours');
    if (selectedEventDates().length) facts.push(formatSelectedDates());
    if (state.locationAddress) facts.push(escapeHtml(state.locationAddress));
    else if (state.eventZip) facts.push('ZIP ' + escapeHtml(state.eventZip));
    if (state.contactName) facts.push(escapeHtml(state.contactName));
    if (state.addOns.length) {
      facts.push(state.addOns.map(function (id) {
        return calc.RATES.addOns[id] ? calc.RATES.addOns[id].label : id;
      }).join(', '));
    }
    return (
      '<article class="booking-summary" data-review-card>' +
        '<div class="booking-summary__top">' +
          '<p class="booking-summary__setup">' + escapeHtml(setup) + '</p>' +
          '<p class="booking-summary__total">' + total + '</p>' +
        '</div>' +
        (tier ? '<p class="booking-summary__label">Included</p>' + includeList(tier.includes) : '') +
        (facts.length ? '<p class="booking-summary__label">Event</p><ul class="booking-summary__facts">' + facts.map(function (line) { return '<li>' + line + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="booking-summary__label">Breakdown</p>' +
        '<div class="booking-summary__breakdown">' + breakdownRows(q) + '</div>' +
      '</article>'
    );
  }

  function currentStep() {
    return steps[index];
  }

  function mount() {
    var keepId = currentStep() && currentStep().id;
    steps = buildSteps();
    if (keepId) {
      var nextIndex = steps.findIndex(function (s) { return s.id === keepId; });
      index = nextIndex >= 0 ? nextIndex : Math.min(index, steps.length - 1);
    }
    stage.innerHTML = '';
    steps.forEach(function (step, i) {
      var node = renderStep(step);
      if (i === index) node.classList.add('is-active');
      stage.appendChild(node);
    });
    syncChrome();
    focusActive();
    bindWelcomeBars(stage);
    Array.prototype.forEach.call(stage.querySelectorAll('[data-scrub="hours"]'), paintHoursReadout);
    syncWelcomeArrow();
    Array.prototype.forEach.call(stage.querySelectorAll('[data-step="path"]'), bindPathReveal);
  }

  function bindPathReveal(root) {
    var inner = root.querySelector('.booking-step__inner--fill');
    var cards = Array.prototype.slice.call(root.querySelectorAll('[data-tier]'));
    if (!inner || !cards.length) return;

    function reveal() {
      var rootRect = inner.getBoundingClientRect();
      var viewH = inner.clientHeight || rootRect.height;
      if (!viewH) return;
      cards.forEach(function (card) {
        if (card.classList.contains('is-expanded')) return;
        var r = card.getBoundingClientRect();
        var top = r.top - rootRect.top;
        if (top < viewH * 0.46 && r.bottom > rootRect.top + 16) {
          card.classList.add('is-expanded');
        }
      });
    }

    if (root.getAttribute('data-path-bound') !== '1') {
      root.setAttribute('data-path-bound', '1');
      var frame = 0;
      inner.addEventListener('scroll', function () {
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          frame = 0;
          reveal();
        });
      }, { passive: true });
    }
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(reveal);
    });
  }

  function activeNode() {
    return stage.querySelector('.booking-step.is-active');
  }

  function showError(message) {
    var box = activeNode() && activeNode().querySelector('[data-error]');
    if (!box) return;
    box.hidden = false;
    box.classList.add('is-visible');
    box.textContent = message;
  }

  function clearError() {
    var box = activeNode() && activeNode().querySelector('[data-error]');
    if (!box) return;
    box.hidden = true;
    box.classList.remove('is-visible');
    box.textContent = '';
  }

  function fieldValue(node, id) {
    var input = node.querySelector('#' + id);
    return input ? input.value.trim() : '';
  }

  function readFields() {
    var node = activeNode();
    if (!node) return;
    var id = node.getAttribute('data-step');
    if (id === 'welcome') {
      state.contactName = fieldValue(node, 'booking-welcome-name');
      state.contactEmail = fieldValue(node, 'booking-welcome-email');
      state.contactPhone = fieldValue(node, 'booking-welcome-phone');
      setEventDates(parseEventDates(fieldValue(node, 'booking-welcome-date')));
      var nextPlace = fieldValue(node, 'booking-welcome-place');
      if (nextPlace !== state.locationAddress) {
        state.locationAddress = nextPlace;
        if (!nextPlace) {
          state.eventCity = '';
          state.eventZip = '';
          state.locationMiles = null;
          state.locationStatus = 'idle';
        }
      }
      syncWelcomeIntoLaterSteps();
    }
    if (id === 'budget') state.budget = fieldValue(node, 'booking-budget');
    if (id === 'details') {
      state.guestCount = fieldValue(node, 'booking-guests');
      state.durationHours = fieldValue(node, 'booking-hours');
      state.locationAddress = fieldValue(node, 'booking-location');
      var guestRange = guestRangeById(state.guestRange);
      if (guestRange && String(guestRange.guests) !== String(state.guestCount)) state.guestRange = '';
      var lengthChoice = lengthChoiceById(state.hoursChoice);
      if (lengthChoice && String(lengthChoice.hours) !== String(state.durationHours)) state.hoursChoice = '';
    }
    if (id === 'contact') {
      state.contactName = fieldValue(node, 'booking-name');
      state.contactEmail = fieldValue(node, 'booking-email');
      state.contactPhone = fieldValue(node, 'booking-phone');
      var welcomeEmail = stage.querySelector('#booking-welcome-email');
      if (welcomeEmail) welcomeEmail.value = state.contactEmail;
    }
    if (id === 'followup') {
      state.contactName = fieldValue(node, 'booking-follow-name');
      state.contactPhone = fieldValue(node, 'booking-follow-phone');
      state.contactNote = fieldValue(node, 'booking-follow-note');
    }
  }

  function emailLooksValid(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
  }

  function zipLooksValid(value) {
    return /^\d{5}$/.test(String(value || '').trim());
  }

  function locationLooksValid() {
    var address = String(state.locationAddress || '').trim();
    if (address.length >= 4) return true;
    if (zipLooksValid(state.eventZip)) return true;
    return Boolean(state.eventCity);
  }

  function guestsLookValid() {
    return parseInt(state.guestCount, 10) > 0 || Boolean(state.guestRange);
  }

  function hoursLookValid() {
    return parseFloat(state.durationHours) > 0 || Boolean(state.hoursChoice);
  }

  function nameLooksValid(value) {
    return String(value || '').trim().length >= 2;
  }

  function phoneDigits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function phoneLooksValid(value) {
    var digits = phoneDigits(value);
    if (digits.length === 11 && digits.charAt(0) === '1') digits = digits.slice(1);
    return digits.length === 10;
  }

  function contactLooksValid() {
    var email = String(state.contactEmail || '').trim();
    var phone = String(state.contactPhone || '').trim();
    if (email && !emailLooksValid(email)) return false;
    if (phone && !phoneLooksValid(phone)) return false;
    return emailLooksValid(email) || phoneLooksValid(phone);
  }

  function welcomeHeadingMarkup() {
    if (welcomeAboutEvent()) return 'Tell us about <br>your event.';
    return 'Tell us about <br>you.';
  }

  function welcomeAboutEvent() {
    if (!nameLooksValid(state.contactName) || !contactLooksValid()) return false;
    if (welcomeHold === 'name' || welcomeHold === 'email') return false;
    return true;
  }

  function welcomeSteps() {
    return [
      { id: 'name', ok: nameLooksValid(state.contactName) },
      { id: 'email', ok: contactLooksValid() },
      { id: 'date', ok: dateSelectionValid() },
      { id: 'location', ok: locationLooksValid() },
      { id: 'guests', ok: guestsLookValid() },
      { id: 'length', ok: hoursLookValid() }
    ];
  }

  function welcomeActiveIndex(steps) {
    var holdIndex = -1;
    var i;
    for (i = 0; i < steps.length; i++) {
      if (steps[i].id === welcomeHold) holdIndex = i;
    }
    if (holdIndex >= 0) {
      for (i = 0; i < holdIndex; i++) {
        if (!steps[i].ok) return i;
      }
      return holdIndex;
    }
    for (i = 0; i < steps.length; i++) {
      if (!steps[i].ok) return i;
    }
    return -1;
  }

  function welcomeQState(id) {
    var steps = welcomeSteps();
    var active = welcomeActiveIndex(steps);
    var i;
    for (i = 0; i < steps.length; i++) {
      if (steps[i].id !== id) continue;
      if (i === active) return 'active';
      if (steps[i].ok && (active < 0 || i < active)) return 'done';
      return 'wait';
    }
    return 'wait';
  }

  function welcomeAnswer(id) {
    if (id === 'name') return state.contactName || 'What\u2019s your name?';
    if (id === 'email') {
      var phoneAnswer = String(state.contactPhone || '').trim().replace(/ /g, '\u00a0').replace(/-/g, '\u2011');
      var contactBits = [String(state.contactEmail || '').trim(), phoneAnswer].filter(Boolean);
      return contactBits.length ? contactBits.join('  \u00b7  ') : 'Where should we contact you?';
    }
    if (id === 'date') return formatSelectedDates('short') || 'What day(s) for your event?';
    if (id === 'location') {
      return state.locationAddress || state.eventCity || state.eventZip || 'Where\u2019s your event?';
    }
    if (id === 'guests') {
      var guests = parseInt(state.guestCount, 10);
      if (guests > 0) {
        var rangeExact = guestRangeById(state.guestRange);
        if (rangeExact && rangeExact.id === 'under-25' && guests <= 25 && guests === rangeExact.guests) {
          return 'Under 25';
        }
        if (rangeExact && rangeExact.id === '101-plus' && guests >= 101 && guests === rangeExact.guests) {
          return '101+ guests';
        }
        return guests + (guests === 1 ? ' guest' : ' guests');
      }
      return 'How many guests?';
    }
    if (id === 'length') {
      var hours = parseFloat(state.durationHours);
      if (hours > 0) {
        if (hours === 1) return '1 hour';
        return hours + ' hours';
      }
      return 'How long should we serve?';
    }
    return '';
  }

  function welcomeQuestion(id, label, body) {
    var stateName = welcomeQState(id);
    var answer = welcomeAnswer(id);
    return (
      '<div class="booking-welcome__q" data-welcome-q="' + id + '" data-state="' + stateName + '">' +
        '<div class="booking-welcome__q-done"' + (stateName === 'done' ? '' : ' inert') + '>' +
          '<div class="booking-welcome__q-clip">' +
            '<button type="button" class="booking-welcome__checkrow" data-welcome-edit="' + id + '" aria-label="Edit ' + escapeHtml(answer) + '">' +
              '<span class="booking-welcome__check" aria-hidden="true"><svg viewBox="0 0 16 16" width="11" height="11"><path d="M3.2 8.4 6.4 11.5 12.8 4.7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
              '<span class="booking-welcome__answer">' + escapeHtml(answer) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="booking-welcome__q-ask"' + (stateName === 'active' ? '' : ' inert') + '>' +
          '<div class="booking-welcome__q-clip">' +
            '<div class="booking-welcome__q-ask-inner">' + body + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function welcomeReady() {
    return nameLooksValid(state.contactName) &&
      contactLooksValid() &&
      dateSelectionValid() &&
      guestsLookValid() &&
      hoursLookValid() &&
      locationLooksValid();
  }

  function syncWelcomeIntoLaterSteps() {
    var contactEmail = stage.querySelector('#booking-email');
    if (contactEmail) contactEmail.value = state.contactEmail;
    var guests = stage.querySelector('#booking-guests');
    if (guests) guests.value = state.guestCount;
    var hours = stage.querySelector('#booking-hours');
    if (hours) hours.value = state.durationHours;
    var dateValue = stage.querySelector('[data-step="details"] .booking-cal__value');
    if (dateValue) dateValue.textContent = selectedEventDates().length ? formatSelectedDates() : 'Add a date';
  }

  function placeWelcomeThumb(group) {
    var thumb = group.querySelector('.booking-welcome__bar-thumb');
    var selected = group.querySelector('.booking-welcome__bar-stop.is-selected');
    if (!thumb) return;
    if (!selected) {
      thumb.hidden = true;
      return;
    }
    thumb.hidden = false;
    thumb.style.left = selected.offsetLeft + 'px';
    thumb.style.top = selected.offsetTop + 'px';
    thumb.style.width = selected.offsetWidth + 'px';
    thumb.style.height = selected.offsetHeight + 'px';
  }

  function paintWelcomeChips(group, selectedId) {
    if (!group) return;
    var stops = group.querySelectorAll('.booking-welcome__bar-stop');
    var index = -1;
    Array.prototype.forEach.call(stops, function (chip, i) {
      var id = chip.getAttribute('data-guest-range') || chip.getAttribute('data-length');
      var on = Boolean(selectedId) && id === selectedId;
      chip.classList.toggle('is-selected', on);
      if (on) index = i;
    });
    group.setAttribute('aria-valuenow', index >= 0 ? String(index) : '');
    group.setAttribute('aria-valuetext', index >= 0 && stops[index] ? stops[index].textContent : 'Not chosen');
    placeWelcomeThumb(group);
    if (group.getAttribute('data-scrub') === 'hours') paintHoursReadout(group);
  }

  function paintHoursReadout(bar) {
    if (!bar || bar.classList.contains('is-scrubbing')) return;
    var hours = parseFloat(state.durationHours);
    var labeled = hours % 1 === 0;
    var scrub = bar.querySelector('[data-scrub-value]');
    if (!scrub) return;
    bar.classList.toggle('is-between', Number.isFinite(hours) && hours > 0 && !labeled);
    if (!Number.isFinite(hours) || hours <= 0 || labeled) {
      if (!bar.classList.contains('is-scrubbing')) {
        scrub.hidden = true;
        scrub.textContent = '';
        scrub.style.left = '';
      }
      return;
    }
    Array.prototype.forEach.call(bar.querySelectorAll('.booking-welcome__bar-stop'), function (stop) {
      stop.classList.add('is-dim');
      stop.classList.remove('is-selected');
    });
    scrub.hidden = false;
    scrub.textContent = String(hours) + (hours === 1 ? ' hr' : ' hrs');
    scrub.style.left = ((hours - 0.5) / LENGTH_CHOICES.length * 100) + '%';
    bar.setAttribute('aria-valuetext', scrub.textContent);
  }

  function setGuestExact(count) {
    var n = Math.max(10, Math.min(300, Math.round(count)));
    state.guestCount = String(n);
    state.guestRange = rangeForCount(n);
  }

  function setHoursExact(hours) {
    var h = Math.round(Number(hours) * 2) / 2;
    h = Math.max(1, Math.min(8, h));
    state.durationHours = String(h);
    state.hoursChoice = h % 1 === 0 ? String(h) : String(h);
  }

  function guestValueFromBar(bar, clientX) {
    var rect = bar.getBoundingClientRect();
    var t = (clientX - rect.left) / Math.max(1, rect.width);
    t = Math.max(0, Math.min(1, t));
    var seg = t * GUEST_RANGES.length;
    var index = Math.min(GUEST_RANGES.length - 1, Math.floor(seg));
    var local = Math.min(1, seg - index);
    var range = GUEST_RANGES[index];
    return Math.round(range.min + (range.max - range.min) * local);
  }

  function hoursValueFromBar(bar, clientX) {
    var rect = bar.getBoundingClientRect();
    var t = (clientX - rect.left) / Math.max(1, rect.width);
    t = Math.max(0, Math.min(1, t));
    // Each hour's number sits in the middle of its own slot, so 0.5 is the left edge.
    var raw = 0.5 + t * LENGTH_CHOICES.length;
    return Math.max(1, Math.min(LENGTH_CHOICES.length, Math.round(raw * 2) / 2));
  }

  function paintScrubBar(bar, label, clientX, opts) {
    var scrub = bar.querySelector('[data-scrub-value]');
    var stops = bar.querySelectorAll('.booking-welcome__bar-stop');
    var rect = bar.getBoundingClientRect();
    var hours = opts && opts.hours != null ? Number(opts.hours) : NaN;
    var wholeHours = Number.isFinite(hours) && hours % 1 === 0;
    var kind = bar.getAttribute('data-scrub') || '';
    bar.classList.add('is-scrubbing');
    Array.prototype.forEach.call(stops, function (stop) {
      var stopHours = parseFloat(stop.getAttribute('data-length') || '');
      var onWhole = kind === 'hours' && wholeHours && stopHours === hours;
      stop.classList.toggle('is-dim', !onWhole);
      stop.classList.toggle('is-selected', onWhole);
    });
    if (scrub) {
      if (kind === 'hours' && wholeHours) {
        scrub.hidden = true;
        scrub.textContent = '';
        scrub.style.left = '';
      } else {
        scrub.hidden = false;
        if (kind === 'hours') {
          scrub.textContent = label + (Number(label) === 1 ? ' hr' : ' hrs');
        } else {
          scrub.textContent = label;
        }
        var pad = 18;
        var x = Math.max(pad, Math.min(rect.width - pad, clientX - rect.left));
        scrub.style.left = x + 'px';
      }
    }
  }

  function clearScrubBar(bar) {
    var scrub = bar.querySelector('[data-scrub-value]');
    bar.classList.remove('is-scrubbing');
    Array.prototype.forEach.call(bar.querySelectorAll('.booking-welcome__bar-stop'), function (stop) {
      stop.classList.remove('is-dim');
    });
    if (scrub) {
      scrub.hidden = true;
      scrub.textContent = '';
      scrub.style.left = '';
    }
  }

  function bindWelcomeBars(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.booking-welcome__bar'), function (bar) {
      var pointerId = null;
      var moved = false;
      var startX = 0;
      var kind = bar.getAttribute('data-scrub') || '';

      function indexFromEvent(event) {
        var stops = bar.querySelectorAll('.booking-welcome__bar-stop');
        var i;
        var best = 0;
        var bestDist = Infinity;
        for (i = 0; i < stops.length; i++) {
          var rect = stops[i].getBoundingClientRect();
          var dx = event.clientX - (rect.left + rect.width / 2);
          var dy = event.clientY - (rect.top + rect.height / 2);
          var dist = dx * dx + dy * dy;
          if (dist < bestDist) {
            bestDist = dist;
            best = i;
          }
        }
        return best;
      }

      function scrub(event) {
        if (kind === 'guests') {
          var guests = guestValueFromBar(bar, event.clientX);
          setGuestExact(guests);
          paintScrubBar(bar, String(guests), event.clientX);
          return;
        }
        if (kind === 'hours') {
          var hours = hoursValueFromBar(bar, event.clientX);
          setHoursExact(hours);
          paintScrubBar(bar, String(hours), event.clientX, { hours: hours });
        }
      }

      bar.addEventListener('pointerdown', function (event) {
        if (event.button != null && event.button !== 0) return;
        pointerId = event.pointerId;
        moved = false;
        startX = event.clientX;
        if (bar.setPointerCapture) bar.setPointerCapture(event.pointerId);
      });
      bar.addEventListener('pointermove', function (event) {
        if (pointerId == null || event.pointerId !== pointerId) return;
        if (!moved && Math.abs(event.clientX - startX) < 8) return;
        moved = true;
        scrub(event);
        syncWelcomeIntoLaterSteps();
        syncWelcomeArrow();
        refreshEstimate();
      });
      function endPointer(event) {
        if (pointerId == null || (event && event.pointerId !== pointerId)) return;
        if (!moved) {
          var stop = bar.querySelectorAll('.booking-welcome__bar-stop')[indexFromEvent(event || { clientX: startX, clientY: 0 })];
          if (stop) stop.click();
        } else {
          if (kind === 'hours') {
            setHoursExact(parseFloat(state.durationHours) || 1);
          } else if (kind === 'guests') {
            setGuestExact(parseInt(state.guestCount, 10) || 10);
          }
          welcomeHold = '';
          clearScrubBar(bar);
          paintWelcomeChips(bar, kind === 'guests' ? state.guestRange : state.hoursChoice);
          if (kind === 'hours') paintHoursReadout(bar);
          syncWelcomeIntoLaterSteps();
          syncWelcomeArrow();
          refreshEstimate();
        }
        pointerId = null;
        moved = false;
      }
      bar.addEventListener('pointerup', endPointer);
      bar.addEventListener('pointercancel', endPointer);
      bar.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        event.stopPropagation();
        var stops = bar.querySelectorAll('.booking-welcome__bar-stop');
        var raw = bar.getAttribute('aria-valuenow');
        var current = raw === '' || raw == null ? -1 : Number(raw);
        var next = event.key === 'ArrowRight' ? Math.min(stops.length - 1, current + 1) : Math.max(0, current - 1);
        if (stops[next] && next !== current) stops[next].click();
      });
    });
  }

  function syncWelcomeReveal(node) {
    var steps = welcomeSteps();
    var active = welcomeActiveIndex(steps);
    var doneCount = 0;
    Array.prototype.forEach.call(node.querySelectorAll('[data-welcome-q]'), function (el) {
      var id = el.getAttribute('data-welcome-q');
      var index = -1;
      var i;
      for (i = 0; i < steps.length; i++) {
        if (steps[i].id === id) index = i;
      }
      var stateName = 'wait';
      if (index === active) stateName = 'active';
      else if (index >= 0 && steps[index].ok && (active < 0 || index < active)) stateName = 'done';
      if (stateName === 'done') doneCount += 1;
      el.setAttribute('data-state', stateName);
      var ask = el.querySelector('.booking-welcome__q-ask');
      var done = el.querySelector('.booking-welcome__q-done');
      if (ask) {
        if (stateName === 'active') ask.removeAttribute('inert');
        else ask.setAttribute('inert', '');
      }
      if (done) {
        if (stateName === 'done') done.removeAttribute('inert');
        else done.setAttribute('inert', '');
      }
      if (stateName === 'wait') el.setAttribute('inert', '');
      else el.removeAttribute('inert');
      var answerEl = el.querySelector('.booking-welcome__answer');
      var answer = welcomeAnswer(id);
      if (answerEl) answerEl.textContent = answer;
      var editBtn = el.querySelector('[data-welcome-edit]');
      if (editBtn) editBtn.setAttribute('aria-label', 'Edit ' + answer);
    });
    var progress = node.querySelector('.booking-welcome__progress');
    var fill = node.querySelector('.booking-welcome__progress-fill');
    if (progress) progress.setAttribute('aria-valuenow', String(doneCount));
    if (fill) fill.style.width = ((doneCount / steps.length) * 100) + '%';
    var finish = node.querySelector('.booking-welcome__finish');
    if (finish) finish.classList.toggle('is-open', active < 0);
    window.requestAnimationFrame(function () {
      Array.prototype.forEach.call(node.querySelectorAll('.booking-welcome__q[data-state="active"] .booking-welcome__bar'), placeWelcomeThumb);
    });
    var card = node.querySelector('.booking-welcome__card');
    if (card) card.setAttribute('data-reveal', String(active < 0 ? steps.length : active + 1));
    var heading = node.querySelector('[data-welcome-heading]');
    var headingMarkup = welcomeHeadingMarkup();
    if (heading && heading.innerHTML !== headingMarkup) heading.innerHTML = headingMarkup;
    var contactRow = node.querySelector('.booking-welcome__contact-row');
    if (contactRow) contactRow.classList.toggle('is-phone-entered', Boolean(String(state.contactPhone || '').trim()));
  }

  function questionIsValid(id) {
    if (id === 'name') return nameLooksValid(state.contactName);
    if (id === 'email') return contactLooksValid();
    if (id === 'date') return dateSelectionValid();
    if (id === 'location') return locationLooksValid();
    if (id === 'guests') return guestsLookValid();
    if (id === 'length') return hoursLookValid();
    return false;
  }

  function syncWelcomeNextButtons(node) {
    Array.prototype.forEach.call(node.querySelectorAll('[data-welcome-q]'), function (el) {
      var id = el.getAttribute('data-welcome-q');
      var nextBtn = el.querySelector('[data-welcome-next]');
      if (!nextBtn) return;
      var show = el.getAttribute('data-state') === 'active' && questionIsValid(id);
      nextBtn.hidden = !show;
    });
  }

  function advanceWelcomeFrom(questionEl, nextBtn) {
    var steps = welcomeSteps();
    var id = questionEl && questionEl.getAttribute('data-welcome-q');
    var index = -1;
    var i;
    for (i = 0; i < steps.length; i++) {
      if (steps[i].id === id) index = i;
    }
    function finishAdvance() {
      if (nextBtn) nextBtn.classList.remove('is-turning');
      welcomeHold = '';
      if (index >= 0 && index < steps.length - 1) {
        welcomeHold = steps[index + 1].id;
      }
      syncWelcomeArrow();
      var node = activeNode();
      var nextQ = node && welcomeHold && node.querySelector('[data-welcome-q="' + welcomeHold + '"]');
      var nextInput = nextQ && nextQ.querySelector('input, button.booking-welcome__date-btn, .booking-welcome__bar');
      if (nextInput && typeof nextInput.focus === 'function') {
        window.setTimeout(function () { nextInput.focus(); }, 60);
      }
    }
    if (nextBtn) {
      nextBtn.classList.add('is-turning');
      window.setTimeout(finishAdvance, 220);
      return;
    }
    finishAdvance();
  }

  function syncWelcomeArrow(node) {
    node = node || activeNode();
    if (!node || node.getAttribute('data-step') !== 'welcome') return;
    syncWelcomeReveal(node);
    syncWelcomeNextButtons(node);
    queueWelcomeLiftSettled();
    var arrow = node.querySelector('.booking-welcome__estimate');
    if (!arrow) return;
    var ready = welcomeReady();
    arrow.classList.toggle('is-ready', ready);
    arrow.disabled = !ready;
  }

  function contactValid() {
    if (state.contactName.length < 2) return 'What should we call you?';
    if (!emailLooksValid(state.contactEmail)) return 'Hmm… that email doesn\'t look right.';
    if (state.contactPhone.replace(/\D/g, '').length < 7) return 'A phone number helps us confirm.';
    return '';
  }

  function validate() {
    var step = currentStep();
    if (!step) return true;
    readFields();
    clearError();
    if (step.id === 'welcome' && !welcomeReady()) return false;
    if (step.id === 'path' && !state.tier) {
      showError('Pick a setup to continue.');
      return false;
    }
    if (step.id === 'budget' && !(parseFloat(String(state.budget).replace(/[^0-9.]/g, '')) > 0)) {
      showError('Hmm… that budget doesn\'t look right.');
      return false;
    }
    if (step.id === 'details') {
      if (!(parseInt(state.guestCount, 10) > 0)) {
        showError('Add a guest count to keep going.');
        return false;
      }
      if (!(parseFloat(state.durationHours) > 0)) {
        showError('How many hours should we be there?');
        return false;
      }
      if (!dateSelectionValid()) {
        showError('Pick a day — even a guess is fine.');
        return false;
      }
      if (state.locationAddress.length < 4) {
        showError('A venue name or address helps us price travel.');
        return false;
      }
    }
    if (step.id === 'contact') {
      var message = contactValid();
      if (message) {
        showError(message);
        return false;
      }
    }
    return true;
  }

  function capturePartial() {
    if (state.partialCaptured) return;
    if (contactValid()) return;
    state.partialCaptured = true;
  }

  function doneCopy() {
    if (state.submitStatus === 'accepted') {
      return 'Thanks — your inquiry is in Cortado. The Jude team will confirm from Lakeland.';
    }
    if (state.submitStatus === 'error') {
      return 'We couldn\'t reach Cortado just now. Your details are still on this page — try Send again, or email info@judecoffee.com.';
    }
    if (state.submitStatus === 'sending') {
      return 'Sending your inquiry to the Jude team\u2026';
    }
    return 'The Jude team will confirm from Lakeland.';
  }

  function paintDone(root) {
    var node = root || stage.querySelector('[data-step="done"]');
    if (!node) return;
    var copy = node.querySelector('[data-done-copy]');
    if (copy) copy.textContent = doneCopy();
    var title = node.querySelector('.booking-question');
    if (title) {
      title.textContent = 'We\'ve got it' + (firstName() ? ', ' + firstName() : '') + '.';
    }
  }

  function intakeIdempotencyKey() {
    // Stable across welcome + follow-up so Cortado keeps one lead.
    var stamp = [
      state.contactEmail || '',
      state.contactPhone || '',
      state.contactName || '',
      selectedEventDates().join(',') || '',
      state.tier || '',
      state.guestCount || '',
      state.durationHours || ''
    ].join('|');
    var key = 'jude-intake-' + stamp;
    if (key.length > 255) key = key.slice(0, 255);
    return key;
  }

  function isJudeTestEmail(email) {
    return String(email || '').trim().toLowerCase() === 'info@judecoffee.com';
  }

  function followupInterests() {
    return FOLLOWUP_ADDONS.concat([FOLLOWUP_MEET]).filter(function (item) {
      return state.addOns.indexOf(item.id) >= 0;
    }).map(function (item) { return item.title; });
  }

  function buildIntakePayload() {
    var submittedTier = state.tier === 'custom' ? 'custom' : displayedTier();
    var tier = tierById(submittedTier);
    var params = new URLSearchParams(window.location.search || '');
    var attribution = {
      landing_page_url: window.location.href,
      referrer_url: document.referrer || undefined
    };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (key) {
      var value = params.get(key);
      if (value) attribution[key] = value;
    });
    var quote = calc.calculate({
      tier: state.tier === 'custom' ? 'custom' : state.tier,
      guestCount: state.guestCount,
      durationHours: state.durationHours,
      locationMiles: state.locationMiles,
      budget: state.budget
    });
    var roundTripMiles =
      state.locationMiles != null && state.locationMiles !== ''
        ? Math.round(Number(state.locationMiles) * 2 * 10) / 10
        : undefined;
    var location =
      String(state.locationAddress || '').trim() ||
      [state.eventCity, state.eventZip].filter(Boolean).join(', ') ||
      undefined;
    return {
      customer_email: state.contactEmail,
      customer_name: state.contactName,
      customer_phone: state.contactPhone,
      event_date: state.eventDate,
      event_guest_count: parseInt(state.guestCount, 10) || undefined,
      event_duration_hours: parseFloat(state.durationHours) || undefined,
      event_location: location,
      event_city: state.eventCity || undefined,
      event_zip: state.eventZip || undefined,
      event_type: tier ? tier.title : submittedTier,
      tier: submittedTier,
      tier_label: tier ? tier.title : submittedTier,
      duration_hours: state.durationHours,
      guest_count: state.guestCount,
      budget: state.budget || undefined,
      additional_info: (function () {
        var bits = [];
        var dates = selectedEventDates();
        if (dates.length > 1) {
          bits.push('Event dates: ' + dates.join(', '));
          bits.push('Hours, guests and quoted totals above are per day, for ' + dates.length + ' days.');
        }
        if (state.contactNote) bits.push(state.contactNote);
        var labels = followupInterests();
        if (labels.length) bits.push('Interests: ' + labels.join(', '));
        return bits.length ? bits.join('\n') : undefined;
      })(),
      round_trip_miles: roundTripMiles,
      quoted_subtotal: quote.ready ? quote.quotedSubtotal : undefined,
      quoted_tax: quote.ready ? quote.tax : undefined,
      quoted_total: quote.ready ? quote.total : undefined,
      quote_source: 'reach-out',
      timezone: 'America/New_York',
      attribution: attribution
    };
  }

  function submitLeadToCortado() {
    if (!CORTADO_INTAKE_ENABLED) {
      return Promise.resolve({ ok: true, skipped: true, dryRun: true });
    }
    if (teamQuote) {
      return Promise.resolve({ ok: true, skipped: true });
    }
    if (state.submitted && state.submitStatus === 'accepted') {
      return Promise.resolve({ ok: true, submission_id: state.submissionId });
    }
    if (!contactLooksValid() || !dateSelectionValid()) {
      return Promise.resolve({
        ok: false,
        error: 'invalid_field',
        message: 'An email or phone number and an event date are required.'
      });
    }
    // Dry-run: info@judecoffee.com never hits Cortado / never emails.
    if (isJudeTestEmail(state.contactEmail)) {
      state.submitted = true;
      state.submitStatus = 'accepted';
      state.submissionId = '';
      paintDone();
      return Promise.resolve({ ok: true, skipped: true, reason: 'test_email' });
    }
    state.submitStatus = 'sending';
    paintDone();
    var key = intakeIdempotencyKey();
    sentContact = { name: state.contactName, phone: state.contactPhone };
    leadRequest = fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': key
      },
      body: JSON.stringify(buildIntakePayload())
    }).then(function (res) {
      return res.json().then(function (data) {
        return { status: res.status, data: data || {} };
      }).catch(function () {
        return { status: res.status, data: {} };
      });
    }).then(function (result) {
      if (result.status === 202 && result.data.ok) {
        state.submitted = true;
        state.submitStatus = 'accepted';
        state.submissionId = result.data.submission_id || '';
        paintDone();
        return { ok: true, submission_id: state.submissionId };
      }
      state.submitStatus = 'error';
      paintDone();
      return {
        ok: false,
        error: (result.data && result.data.error) || 'send_failed',
        message: (result.data && result.data.message) || 'Could not send inquiry.'
      };
    }).catch(function () {
      state.submitStatus = 'error';
      paintDone();
      return { ok: false, error: 'network', message: 'Could not reach the Jude intake.' };
    });
    return leadRequest;
  }

  function shortHash(text) {
    var hash = 5381;
    var i;
    for (i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
    return hash.toString(36);
  }

  /* Optional details typed on the thank-you page. Cortado has no way to add to
     a saved lead, so they go in as a second lead marked as extra details. */
  function submitFollowupDetails() {
    return leadRequest.then(function () {
      // The first inquiry never saved: send everything together instead.
      if (state.submitStatus !== 'accepted') return submitLeadToCortado();

      var phoneChanged = state.contactPhone && state.contactPhone !== sentContact.phone;
      var nameChanged = state.contactName && state.contactName !== sentContact.name;
      if (!state.contactNote && !followupInterests().length && !phoneChanged && !nameChanged) {
        return { ok: false, message: 'Add a detail above and we\'ll pass it along.' };
      }
      if (state.contactPhone && !phoneLooksValid(state.contactPhone)) {
        return { ok: false, message: 'Hmm\u2026 that phone number doesn\'t look right.' };
      }
      if (isJudeTestEmail(state.contactEmail)) return { ok: true, skipped: true, reason: 'test_email' };

      var payload = buildIntakePayload();
      payload.quote_source = 'Extra details for an inquiry already sent, not a new event';
      if (phoneChanged) {
        payload.additional_info = ['Phone: ' + state.contactPhone, payload.additional_info].filter(Boolean).join('\n');
      }
      var body = JSON.stringify(payload);
      var key = 'jude-details-' + shortHash(body) + '-' + state.contactEmail.slice(0, 200);
      if (key === state.detailsSentKey) return { ok: true };
      return fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: body
      }).then(function (res) {
        if (res.status !== 202) throw new Error('not accepted');
        state.detailsSentKey = key;
        return { ok: true };
      }).catch(function () {
        return { ok: false, message: 'Couldn\'t send right now. Please try again or email info@judecoffee.com.' };
      });
    });
  }

  function goSoon(delta) {
    function attempt() {
      if (animating) {
        window.setTimeout(attempt, 60);
        return;
      }
      go(delta);
    }
    window.setTimeout(attempt, 180);
  }

  function budgetChoiceById(id) {
    var i;
    for (i = 0; i < BUDGET_CHOICES.length; i++) {
      if (BUDGET_CHOICES[i].id === id) return BUDGET_CHOICES[i];
    }
    return null;
  }

  function packageQuote(tier, hours, guests) {
    return calc.calculate({
      tier: tier,
      guestCount: guests,
      durationHours: hours,
      locationMiles: state.locationMiles,
      addOns: []
    });
  }

  function budgetOffer(choice) {
    if (!choice || choice.id === 'unsure') {
      var popular = packageQuote('duo', 2, 50);
      return { tier: 'duo', hours: 2, guests: 50, amount: popular.amount };
    }
    var tiers = ['duo', 'solo'];
    var hoursOpts = [4, 3, 2, 1];
    var guestOpts = [125, 100, 75, 50, 24];
    var best = null;
    tiers.forEach(function (tier, ti) {
      hoursOpts.forEach(function (hours) {
        guestOpts.forEach(function (guests) {
          var q = packageQuote(tier, hours, guests);
          if (!q.ready || q.amount > choice.ceiling) return;
          var score = (3 - ti) * 1000000 + q.amount;
          if (!best || score > best.score) {
            best = { tier: calc.effectiveTier(tier, guests) || tier, hours: hours, guests: guests, amount: q.amount, score: score };
          }
        });
      });
    });
    return best;
  }

  function budgetSentence(choice, offer) {
    if (!offer) return 'That range is under our $500 minimum. Try the next one up, or send a note and we\u2019ll look.';
    var tier = tierById(offer.tier);
    var name = tier ? tier.title : 'Duo';
    var hours = offer.hours === 1 ? '1 hour' : offer.hours + ' hours';
    var guests = offer.guests === 24 ? 'under 25 guests' : 'up to ' + offer.guests + ' guests';
    var setup = name + ', ' + hours + ', ' + guests + '. ' + formatEstimate(offer.amount) + '.';
    if (choice.id === 'unsure') return 'Here\u2019s what\u2019s popular: ' + setup;
    return 'Here\u2019s what ' + choice.say + ' gets you: ' + setup;
  }

  function paintBudget(root) {
    if (!root) return;
    var choice = budgetChoiceById(state.budgetChoice);
    Array.prototype.forEach.call(root.querySelectorAll('[data-budget]'), function (btn) {
      btn.classList.toggle('is-on', Boolean(choice && btn.getAttribute('data-budget') === choice.id));
    });
    var result = root.querySelector('[data-budget-result]');
    var send = root.querySelector('[data-budget-send]');
    if (!choice) {
      if (result) result.hidden = true;
      if (send) send.disabled = true;
      return;
    }
    var offer = budgetOffer(choice);
    if (result) {
      result.hidden = false;
      result.textContent = budgetSentence(choice, offer);
    }
    if (send) send.disabled = !offer;
  }

  function applyBudgetChoice() {
    var choice = budgetChoiceById(state.budgetChoice);
    var offer = budgetOffer(choice);
    if (!offer) return;
    state.tier = offer.tier;
    state.durationHours = String(offer.hours);
    setHoursExact(offer.hours);
    state.guestCount = String(offer.guests);
    state.guestRange = rangeForCount(offer.guests);
    state.budget = choice && choice.ceiling ? String(Math.min(choice.ceiling, 20000)) : '';
  }

  function goTo(id) {
    var to = steps.findIndex(function (step) { return step.id === id; });
    if (to < 0 || to === index) return;
    go(to - index, true);
  }

  function go(delta, force) {
    if (animating) return;
    if (delta > 0 && !force && !validate()) return;
    if (delta < 0 && index <= 0) return;
    var from = index;
    var to = index + delta;
    if (to < 0 || to >= steps.length) return;
    if (currentStep() && currentStep().id === 'contact' && delta > 0) {
      capturePartial();
    }
    if (currentStep() && currentStep().id === 'review' && delta > 0) {
      state.submitted = true;
    }
    animating = true;
    var nodes = stage.querySelectorAll('.booking-step');
    var current = nodes[from];
    var next = nodes[to];
    current.classList.toggle('is-exit-back', delta < 0);
    current.classList.add('is-leaving');
    current.classList.remove('is-active');
    next.classList.toggle('is-exit-back', delta < 0);
    index = to;
    requestAnimationFrame(function () {
      next.classList.add('is-active');
      next.classList.remove('is-exit-back');
      if (steps[to] && steps[to].id === 'path') paintQuote(next, false);
      if (steps[to] && steps[to].id === 'budget') paintBudget(next);
      if (steps[to] && steps[to].id === 'done') paintDone(next);
      if (steps[to] && steps[to].id === 'followup') {
        var followName = next.querySelector('#booking-follow-name');
        var followPhone = next.querySelector('#booking-follow-phone');
        if (followName && !followName.value && state.contactName) followName.value = state.contactName;
        if (followPhone && !followPhone.value && state.contactPhone) followPhone.value = state.contactPhone;
      }
      syncChrome();
      window.setTimeout(function () {
        current.classList.remove('is-exit-back');
        current.classList.remove('is-leaving');
        animating = false;
        focusActive();
      }, 480);
    });
  }

  function focusActive() {
    var node = activeNode();
    if (!node) return;
    var input = node.querySelector('.booking-welcome__field-input, .booking-input:not([type="date"])');
    if (input) {
      window.setTimeout(function () { input.focus(); }, 280);
    }
  }

  function setTier(tier, rebuild) {
    state.tier = tier;
    if (rebuild !== false) {
      var was = currentStep() && currentStep().id;
      mount();
      var target = steps.findIndex(function (s) { return s.id === was; });
      if (target >= 0) {
        stage.querySelectorAll('.booking-step').forEach(function (n, i) {
          n.classList.toggle('is-active', i === target);
        });
        index = target;
      }
      syncChrome();
    }
  }

  function toggleAddon(id) {
    var i = state.addOns.indexOf(id);
    if (i >= 0) state.addOns.splice(i, 1);
    else state.addOns.push(id);
    var on = state.addOns.indexOf(id) >= 0;
    var btn = activeNode() && activeNode().querySelector('[data-addon="' + id + '"]');
    if (btn) {
      btn.classList.toggle('is-selected', on);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    refreshEstimate();
  }

  function quoteReady() {
    var q = quote();
    if (state.tier === 'custom') return Boolean(state.budget && state.guestCount && state.durationHours);
    return q.ready;
  }

  function liveAmount() {
    var q = quote();
    if (state.tier === 'custom') return 0;
    if (q.ready) return q.amount;
    if (state.tier) return calc.startingAmount(state.tier);
    return 0;
  }

  function refreshEstimate() {
    var q = quote();
    var step = currentStep();
    var show = Boolean(state.tier && step && step.id !== 'welcome' && step.id !== 'path' && step.id !== 'followup' && step.id !== 'budget' && step.id !== 'done');
    estimateEl.classList.toggle('is-visible', show);
    if (state.tier === 'custom') {
      estimateLabel.textContent = q.recommendedLabel ? 'Looks like' : 'Estimate';
      var label = q.recommendedLabel || '—';
      estimateValue.textContent = label;
      if (mediaAmount) mediaAmount.textContent = label;
      if (mediaEyebrow) mediaEyebrow.textContent = 'Recommended';
      if (mediaCopy) mediaCopy.textContent = 'Budget-first. We\'ll confirm the fit by hand.';
      var capCustom = activeNode() && activeNode().querySelector('[data-capacity]');
      if (capCustom) capCustom.classList.toggle('is-hidden', !q.overCapacity);
      var travelCustom = activeNode() && activeNode().querySelector('[data-travel-status]');
      if (travelCustom) travelCustom.textContent = travelHint();
      return;
    }
    estimateLabel.textContent = q.ready ? 'Estimate' : 'Rate starts at';
    if (mediaEyebrow) mediaEyebrow.textContent = q.ready ? 'Live estimate' : 'Rate starts at';
    animateAmount(liveAmount());
    if (mediaCopy) {
      mediaCopy.textContent = q.ready
        ? (q.breakdown.travelPending ? 'Travel lands after we map the address.' : 'Updates as you go.')
        : 'Pick a setup to see the starting number.';
    }
    var cap = activeNode() && activeNode().querySelector('[data-capacity]');
    if (cap) cap.classList.toggle('is-hidden', !q.overCapacity);
    var travelStatus = activeNode() && activeNode().querySelector('[data-travel-status]');
    if (travelStatus) travelStatus.textContent = travelHint();
    var reviewCardEl = activeNode() && activeNode().querySelector('[data-review-card]');
    if (reviewCardEl) {
      var wrap = document.createElement('div');
      wrap.innerHTML = reviewCard();
      reviewCardEl.replaceWith(wrap.firstElementChild);
    }
  }

  function animateAmount(target) {
    var from = displayedAmount;
    var to = target;
    if (amountFrame) cancelAnimationFrame(amountFrame);
    if (Math.abs(to - from) < 1) {
      displayedAmount = to;
      writeAmount(to);
      return;
    }
    var start = performance.now();
    function tick(now) {
      var t = Math.min(1, (now - start) / 420);
      var eased = 1 - Math.pow(1 - t, 3);
      var value = from + (to - from) * eased;
      displayedAmount = value;
      writeAmount(value);
      if (t < 1) amountFrame = requestAnimationFrame(tick);
    }
    amountFrame = requestAnimationFrame(tick);
  }

  function writeAmount(value) {
    var text = calc.formatMoney(value);
    estimateValue.textContent = text;
    if (mediaAmount) mediaAmount.textContent = text;
  }

  function syncDesktopMedia() {
    if (!mediaImg) return;
    var tier = tierById(state.tier);
    var nextSrc = (tier && tier.image) || '/images/book-latte.jpg';
    if (mediaImg.getAttribute('src') === nextSrc) return;
    mediaImg.setAttribute('src', nextSrc);
  }

  function syncChrome() {
    var step = currentStep();
    var countable = steps.filter(function (s) { return s.id !== 'welcome' && s.id !== 'done'; });
    var pos = countable.findIndex(function (s) { return step && s.id === step.id; });
    if (pageEl) {
      var showPage = Boolean(step && step.id !== 'welcome' && step.id !== 'path' && step.id !== 'followup' && step.id !== 'budget' && step.id !== 'done' && pos >= 0);
      pageEl.hidden = !showPage;
      pageEl.textContent = showPage ? ((pos + 1) + '/' + countable.length) : '';
    }
    prevBtn.disabled = index <= 0;
    nextBtn.disabled = !step || step.id === 'done';
    var app = document.getElementById('booking-app');
    var isDesktop = Boolean(desktopSplitMq && desktopSplitMq.matches);
    var isWelcome = Boolean(step && step.id === 'welcome');
    var isPath = Boolean(step && step.id === 'path');
    var quiet = Boolean(step && (step.id === 'path' || step.id === 'followup' || step.id === 'budget' || step.id === 'done'));
    app.classList.toggle('is-welcome', isWelcome);
    app.classList.toggle('is-path', isPath);
    app.classList.toggle('is-quiet', quiet);
    app.classList.toggle('is-split', isDesktop && !isWelcome && !isPath && !quiet);
    document.body.classList.toggle('booking-desktop', isDesktop);
    if (step && step.id === 'path') {
      var pathNode = stage.querySelector('[data-step="path"].is-active') || stage.querySelector('[data-step="path"]');
      if (pathNode) bindPathReveal(pathNode);
    }
    var showTiers = state.tier && step && !quiet && step.id !== 'welcome';
    tiersEl.hidden = !showTiers;
    tiersEl.classList.toggle('is-visible', showTiers);
    app.classList.toggle('has-tiers', showTiers);
    Array.prototype.forEach.call(tiersEl.querySelectorAll('[data-tier]'), function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-tier') === displayedTier());
    });
    syncDesktopMedia();
    refreshEstimate();
  }

  function placeList(input) {
    var suggest = input && input.closest && input.closest('.booking-welcome__suggest');
    return suggest ? suggest.querySelector('.booking-welcome__suggest-list') : null;
  }

  function playInquireCelebration(done) {
    var existing = document.querySelector('.booking-inquire-burst');
    if (existing) existing.remove();
    var burst = document.createElement('div');
    burst.className = 'booking-inquire-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.innerHTML =
      '<img class="booking-inquire-burst__mug" src="/images/illus-mug-green.png?v=20261221green1" alt="" width="200" height="280">';
    document.body.appendChild(burst);
    document.body.classList.add('is-inquire-celebrating');
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        burst.classList.add('is-on');
      });
    });
    window.setTimeout(function () {
      if (typeof done === 'function') done();
    }, 480);
    window.setTimeout(function () {
      burst.classList.add('is-out');
    }, 780);
    window.setTimeout(function () {
      document.body.classList.remove('is-inquire-celebrating');
      if (burst.parentNode) burst.parentNode.removeChild(burst);
    }, 1180);
  }

  function hidePlaceSuggest(input) {
    var list = placeList(input);
    placeActive = -1;
    if (!list) return;
    list.hidden = true;
    list.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
  }

  function placeSuggestionLabel(row) {
    var address = row.address || {};
    var city = address.city || address.town || address.village || address.hamlet || address.municipality;
    var region = address.state;
    var road = address.road || address.pedestrian || address.residential;
    if (address.house_number && road && city && region) {
      return address.house_number + ' ' + road + ', ' + city + ', ' + region;
    }
    if (address.house_number && road && region) {
      return address.house_number + ' ' + road + ', ' + region;
    }
    if (road && city && region) return road + ', ' + city + ', ' + region;
    if (city && region) return city + ', ' + region;
    var parts = String(row.display_name || '').split(',').map(function (part) { return part.trim(); }).filter(Boolean);
    if (parts.length >= 3 && /united states/i.test(parts[parts.length - 1])) {
      return parts.slice(0, Math.min(3, parts.length - 1)).join(', ');
    }
    return parts.slice(0, 3).join(', ');
  }

  function placeSuggestRank(row) {
    var address = row.address || {};
    var type = String(row.type || row.class || '').toLowerCase();
    var score = 0;
    if (address.house_number) score += 40;
    if (address.road || address.pedestrian || address.residential) score += 20;
    if (type === 'house' || type === 'residential' || type === 'yes') score += 15;
    if (/florida/i.test(String(row.display_name || ''))) score += 10;
    return score;
  }

  function paintPlaceActive(list) {
    var options = list.querySelectorAll('[data-place]');
    Array.prototype.forEach.call(options, function (option, i) {
      var on = i === placeActive;
      option.classList.toggle('is-active', on);
      if (on) option.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderPlaceSuggest(input, rows) {
    var list = placeList(input);
    var seen = {};
    var items = [];
    if (!list) return;
    rows.forEach(function (row) {
      var label = placeSuggestionLabel(row);
      var lat = parseFloat(row.lat);
      var lng = parseFloat(row.lon);
      if (!label || seen[label.toLowerCase()]) return;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      seen[label.toLowerCase()] = true;
      items.push({ label: label, lat: lat, lng: lng, rank: placeSuggestRank(row) });
    });
    items.sort(function (a, b) {
      return b.rank - a.rank;
    });
    items = items.slice(0, 6);
    if (!items.length) {
      hidePlaceSuggest(input);
      return;
    }
    placeActive = -1;
    list.innerHTML = items.map(function (item) {
      return (
        '<li role="presentation">' +
          '<button type="button" class="booking-welcome__suggest-option" role="option"' +
            ' data-place="' + escapeHtml(item.label) + '"' +
            ' data-lat="' + item.lat + '"' +
            ' data-lng="' + item.lng + '">' +
            escapeHtml(item.label) +
          '</button>' +
        '</li>'
      );
    }).join('');
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function applyMilesFromCoords(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    var oneWay = calc.haversineMiles(calc.ORIGIN.lat, calc.ORIGIN.lng, lat, lng);
    state.locationMiles = Math.round(oneWay * 10) / 10;
    state.locationStatus = 'ready';
    return true;
  }

  function applyPlaceSuggestion(input, label, lat, lng) {
    input.value = label;
    state.locationAddress = label;
    hidePlaceSuggest(input);
    syncWelcomeIntoLaterSteps();
    if (applyMilesFromCoords(parseFloat(lat), parseFloat(lng))) {
      syncWelcomeArrow();
      refreshEstimate();
      return;
    }
    scheduleGeocode();
    syncWelcomeArrow();
  }

  function schedulePlaceSuggest(input) {
    window.clearTimeout(placeTimer);
    var query = String(input.value || '').trim();
    if (query.length < 2) {
      hidePlaceSuggest(input);
      return;
    }
    placeTimer = window.setTimeout(function () { fetchPlaceSuggest(input, query); }, 280);
  }

  function fetchPlaceSuggest(input, query) {
    var seq = ++placeSeq;
    var bias = query + (/,\s*(fl|florida)\b/i.test(query) ? '' : ', Florida');
    var url =
      'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&countrycodes=us&q=' +
      encodeURIComponent(bias);
    fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('suggest ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        if (seq !== placeSeq || document.activeElement !== input) return;
        renderPlaceSuggest(input, rows || []);
      })
      .catch(function () {
        if (seq !== placeSeq) return;
        hidePlaceSuggest(input);
      });
  }

  function geocodeQuery() {
    var address = String(state.locationAddress || '').trim();
    if (address.length >= 4) return address;
    var zip = String(state.eventZip || '').trim();
    if (/^\d{5}$/.test(zip)) return zip;
    return '';
  }

  function scheduleGeocode() {
    window.clearTimeout(geocodeTimer);
    var address = geocodeQuery();
    if (!address) {
      state.locationMiles = null;
      state.locationStatus = 'idle';
      refreshEstimate();
      return;
    }
    state.locationStatus = 'calculating';
    refreshEstimate();
    geocodeTimer = window.setTimeout(function () { geocodeAddress(address); }, 450);
  }

  function geocodeAddress(address) {
    var seq = ++geocodeSeq;
    var query = address + (/,?\s*(fl|florida)\b/i.test(address) ? '' : ', Florida, USA');
    var url =
      'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=3&countrycodes=us&q=' +
      encodeURIComponent(query);
    fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('geocode ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        if (seq !== geocodeSeq) return;
        if (!rows || !rows.length) throw new Error('no result');
        var best = rows.slice().sort(function (a, b) {
          return placeSuggestRank(b) - placeSuggestRank(a);
        })[0];
        var lat = parseFloat(best.lat);
        var lng = parseFloat(best.lon);
        if (!applyMilesFromCoords(lat, lng)) throw new Error('bad coords');
        var parsed = best.address || {};
        state.eventCity = parsed.city || parsed.town || parsed.village || parsed.hamlet || parsed.municipality || '';
        if (parsed.postcode) state.eventZip = String(parsed.postcode).slice(0, 5);
        var welcomeNode = stage.querySelector('[data-step="welcome"]');
        if (welcomeNode) syncWelcomeArrow(welcomeNode);
        var echo = stage.querySelector('.booking-quote__echo');
        if (echo && !teamQuote) echo.textContent = quoteEcho();
        refreshEstimate();
      })
      .catch(function () {
        if (seq !== geocodeSeq) return;
        state.locationMiles = null;
        state.locationStatus = 'error';
        refreshEstimate();
      });
  }

  var quoteDrag = null;
  var quoteDragMoved = false;

  function quoteSwitchSlot(sw) {
    var rect = sw.getBoundingClientRect();
    var style = window.getComputedStyle(sw);
    var padL = parseFloat(style.paddingLeft) || 0;
    var padR = parseFloat(style.paddingRight) || 0;
    return Math.max(1, (rect.width - padL - padR) / Math.max(1, quoteTiers().length));
  }

  function onQuotePointerDown(event) {
    var sw = event.target.closest && event.target.closest('.booking-quote__switch');
    if (!sw || !sw.closest('[data-step="path"]')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    var thumb = sw.querySelector('.booking-quote__thumb');
    var startI = 0;
    quoteTiers().forEach(function (item, i) {
      if (item.id === displayedTier()) startI = i;
    });
    if (thumb) {
      var live = parseFloat(window.getComputedStyle(thumb).getPropertyValue('--quote-i'));
      if (isFinite(live)) startI = live;
    }
    quoteDrag = {
      sw: sw,
      pointerId: event.pointerId,
      startX: event.clientX,
      startI: startI,
      moved: false,
      index: startI,
      target: event.target
    };
    if (sw.setPointerCapture) {
      try { sw.setPointerCapture(event.pointerId); } catch (err) { /* synthetic events */ }
    }
  }

  function onQuotePointerMove(event) {
    if (!quoteDrag || event.pointerId !== quoteDrag.pointerId) return;
    var sw = quoteDrag.sw;
    var slot = quoteSwitchSlot(sw);
    if (!quoteDrag.moved && Math.abs(event.clientX - quoteDrag.startX) < 8) return;
    quoteDrag.moved = true;
    event.preventDefault();
    var index = Math.max(0, Math.min(quoteTiers().length - 1, quoteDrag.startI + (event.clientX - quoteDrag.startX) / slot));
    quoteDrag.index = index;
    sw.classList.add('is-dragging');
    var thumb = sw.querySelector('.booking-quote__thumb');
    if (thumb) thumb.style.setProperty('--quote-i', String(index));
    var nearest = Math.round(index);
    var next = quoteTiers()[nearest];
    var path = sw.closest('[data-step="path"]');
    if (next && next.id !== state.tier) {
      setTier(next.id, false);
      if (path) paintQuote(path, false);
      syncHiddenSteps();
      syncChrome();
      return;
    }
    Array.prototype.forEach.call(sw.querySelectorAll('.booking-quote__opt'), function (btn, i) {
      var on = i === nearest;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function onQuotePointerUp(event) {
    if (!quoteDrag || event.pointerId !== quoteDrag.pointerId) return;
    var drag = quoteDrag;
    quoteDrag = null;
    var sw = drag.sw;
    if (sw.releasePointerCapture) {
      try { sw.releasePointerCapture(event.pointerId); } catch (err) { /* already released */ }
    }
    sw.classList.remove('is-dragging');
    var path = sw.closest('[data-step="path"]');
    if (!drag.moved) {
      var tapped = drag.target && drag.target.closest ? drag.target.closest('.booking-quote__opt') : null;
      if (!tapped) return;
      var tappedTier = tapped.getAttribute('data-tier');
      if (!tappedTier || tappedTier === state.tier) return;
      setTier(tappedTier, false);
      syncHiddenSteps();
      if (path) paintQuote(path, true);
      syncChrome();
      return;
    }
    quoteDragMoved = true;
    window.setTimeout(function () { quoteDragMoved = false; }, 400);
    var nearest = Math.max(0, Math.min(quoteTiers().length - 1, Math.round(drag.index)));
    var next = quoteTiers()[nearest];
    window.requestAnimationFrame(function () {
      if (next && next.id !== state.tier) {
        setTier(next.id, false);
        syncHiddenSteps();
        if (path) paintQuote(path, false);
        syncChrome();
        return;
      }
      if (path) paintQuote(path, false);
    });
  }

  function onStageClick(event) {
    var nextBtn = event.target.closest('[data-welcome-next]');
    if (nextBtn) {
      event.preventDefault();
      readFields();
      var questionEl = nextBtn.closest('[data-welcome-q]');
      if (questionEl && questionEl.getAttribute('data-welcome-q') === 'date') calOpen = false;
      if (questionEl && questionIsValid(questionEl.getAttribute('data-welcome-q'))) {
        advanceWelcomeFrom(questionEl, nextBtn);
      }
      return;
    }
    var edit = event.target.closest('[data-welcome-edit]');
    if (edit) {
      event.preventDefault();
      event.stopPropagation();
      var editId = edit.getAttribute('data-welcome-edit');
      welcomeHold = editId;
      var welcomeNode = edit.closest('[data-step="welcome"]') || activeNode();
      if (editId === 'date') calOpen = true;
      syncWelcomeArrow(welcomeNode);
      if (editId === 'date') paintCalendar();
      var question = edit.closest('[data-welcome-q]');
      window.setTimeout(function () {
        var focusEl = question && question.querySelector('input, .booking-welcome__date-btn, .booking-welcome__bar');
        if (focusEl && typeof focusEl.focus === 'function') focusEl.focus();
      }, 30);
      return;
    }
    var budgetBtn = event.target.closest('[data-budget]');
    if (budgetBtn) {
      event.preventDefault();
      state.budgetChoice = budgetBtn.getAttribute('data-budget');
      paintBudget(budgetBtn.closest('[data-step]'));
      return;
    }
    var sendBudget = event.target.closest('[data-budget-send]');
    if (sendBudget) {
      event.preventDefault();
      if (sendBudget.disabled) return;
      applyBudgetChoice();
      goTo('followup');
      return;
    }
    var followSend = event.target.closest('[data-follow-send]');
    if (followSend) {
      event.preventDefault();
      if (followSend.disabled || followSend.getAttribute('aria-busy') === 'true') return;
      readFields();
      followSend.setAttribute('aria-busy', 'true');
      followSend.disabled = true;
      submitFollowupDetails().then(function (result) {
        followSend.removeAttribute('aria-busy');
        followSend.disabled = false;
        if (!result.ok) {
          showError(result.message || 'Could not send your details.');
          return;
        }
        clearError();
        followSend.textContent = 'Details sent';
      });
      return;
    }
    var jump = event.target.closest('[data-goto]');
    if (jump) {
      event.preventDefault();
      readFields();
      var target = jump.getAttribute('data-goto');
      if (target === 'done') {
        if (jump.disabled || jump.getAttribute('aria-busy') === 'true') return;
        jump.setAttribute('aria-busy', 'true');
        jump.disabled = true;
        submitLeadToCortado().then(function (result) {
          jump.removeAttribute('aria-busy');
          jump.disabled = false;
          if (!result.ok) {
            showError(result.message || 'Could not send your inquiry.');
            return;
          }
          clearError();
          goTo('done');
        });
        return;
      }
      goTo(target);
      return;
    }
    var day = event.target.closest('[data-pick-date]');
    if (day && !day.disabled) {
      event.preventDefault();
      toggleEventDate(day.getAttribute('data-pick-date'));
      calOpen = true;
      welcomeHold = currentStep() && currentStep().id === 'welcome' ? 'date' : '';
      paintCalendar();
      queueWelcomeLiftSettled();
      if (currentStep() && currentStep().id === 'welcome') {
        syncWelcomeArrow();
        refreshEstimate();
      }
      clearError();
      return;
    }
    var toggle = event.target.closest('[data-cal-toggle]');
    if (toggle) {
      event.preventDefault();
      calOpen = !calOpen;
      paintCalendar();
      queueWelcomeLiftSettled();
      return;
    }
    var shift = event.target.closest('[data-cal-shift]');
    if (shift) {
      event.preventDefault();
      var dir = Number(shift.getAttribute('data-cal-shift'));
      var cur = currentCalMonth();
      calCursor = new Date(cur.getFullYear(), cur.getMonth() + dir, 1);
      paintCalendar();
      queueWelcomeLiftSettled();
      return;
    }
    var nudge = event.target.closest('[data-step-for]');
    if (nudge) {
      event.preventDefault();
      nudgeStepper(
        nudge.getAttribute('data-step-for'),
        Number(nudge.getAttribute('data-step-dir')),
        nudge.getAttribute('data-step-amt')
      );
      return;
    }
    var guestChip = event.target.closest('[data-guest-range]');
    if (guestChip) {
      event.preventDefault();
      var guestPick = guestRangeById(guestChip.getAttribute('data-guest-range'));
      if (!guestPick) return;
      welcomeHold = '';
      state.guestRange = guestPick.id;
      state.guestCount = String(guestPick.guests);
      paintWelcomeChips(guestChip.parentNode, guestPick.id);
      syncWelcomeIntoLaterSteps();
      refreshEstimate();
      syncWelcomeArrow();
      return;
    }
    var lengthChip = event.target.closest('[data-length]');
    if (lengthChip) {
      event.preventDefault();
      var lengthPick = lengthChoiceById(lengthChip.getAttribute('data-length'));
      if (!lengthPick) return;
      welcomeHold = '';
      state.hoursChoice = lengthPick.id;
      state.durationHours = String(lengthPick.hours);
      paintWelcomeChips(lengthChip.parentNode, lengthPick.id);
      syncWelcomeIntoLaterSteps();
      refreshEstimate();
      syncWelcomeArrow();
      return;
    }
    var placeOpt = event.target.closest('[data-place]');
    if (placeOpt) {
      event.preventDefault();
      var placeInput = stage.querySelector('#booking-welcome-place');
      if (placeInput) {
        applyPlaceSuggestion(
          placeInput,
          placeOpt.getAttribute('data-place'),
          placeOpt.getAttribute('data-lat'),
          placeOpt.getAttribute('data-lng')
        );
      }
      return;
    }
    var ok = event.target.closest('[data-ok]');
    if (ok) {
      event.preventDefault();
      if (ok.disabled || ok.getAttribute('aria-busy') === 'true') return;
      if (!state.tier) state.tier = 'duo';
      if (currentStep() && currentStep().id === 'welcome') {
        readFields();
        scheduleGeocode();
        if (!validate()) return;
        ok.setAttribute('aria-busy', 'true');
        ok.disabled = true;
        ok.classList.add('is-celebrating');
        playInquireCelebration(function () {
          clearError();
          go(1, true);
          submitLeadToCortado().then(function (result) {
            ok.removeAttribute('aria-busy');
            ok.disabled = false;
            ok.classList.remove('is-celebrating');
            if (!result.ok && !result.skipped) {
              showError(result.message || 'Could not send your inquiry.');
            }
          });
        });
        return;
      }
      go(1);
      return;
    }
    var path = event.target.closest('[data-step="path"]');
    if (event.target.closest('a[href^="mailto:"]')) return;
    var nudge = event.target.closest('[data-quote-step]');
    if (nudge && path) {
      event.preventDefault();
      var key = nudge.getAttribute('data-quote-step');
      var dir = Number(nudge.getAttribute('data-quote-dir')) || 0;
      if (key === 'hours') {
        var hours = (Math.round((parseFloat(state.durationHours) || 1) * 2) / 2) + (dir * 0.5);
        hours = Math.max(1, Math.min(8, hours));
        setHoursExact(hours);
      } else {
        stepGuestRange(dir);
      }
      paintQuote(path, false);
      var welcome = stage.querySelector('[data-step="welcome"]');
      if (welcome) {
        var guestChip = welcome.querySelector('[data-guest-range]');
        var lengthChip = welcome.querySelector('[data-length]');
        if (guestChip) paintWelcomeChips(guestChip.closest('.booking-welcome__bar'), state.guestRange);
        if (lengthChip) paintWelcomeChips(lengthChip.closest('.booking-welcome__bar'), state.hoursChoice);
      }
      syncWelcomeIntoLaterSteps();
      refreshEstimate();
      return;
    }
    var tierBtn = event.target.closest('.booking-quote__opt');
    if (tierBtn && path) {
      if (quoteDragMoved) {
        quoteDragMoved = false;
        return;
      }
      event.preventDefault();
      var nextTier = tierBtn.getAttribute('data-tier');
      if (!nextTier || nextTier === state.tier) return;
      setTier(nextTier, false);
      syncHiddenSteps();
      paintQuote(path, true);
      syncChrome();
      return;
    }
    var addon = event.target.closest('[data-addon]');
    if (addon) {
      event.preventDefault();
      toggleAddon(addon.getAttribute('data-addon'));
    }
  }

  function onStageInput(event) {
    readFields();
    refreshEstimate();
    clearError();
    var step = currentStep();
    if (step && step.id === 'welcome') {
      syncWelcomeArrow();
      if (event.target && event.target.id === 'booking-welcome-place') {
        schedulePlaceSuggest(event.target);
        scheduleGeocode();
      }
    }
    if (step && step.id === 'details' && event.target && event.target.id === 'booking-location') scheduleGeocode();
    if (step && step.id === 'contact' && event.target && event.target.id === 'booking-phone' && !contactValid()) {
      capturePartial();
    }
  }

  function onStageBlur(event) {
    if (event.target && event.target.id === 'booking-welcome-place') {
      var placeInput = event.target;
      window.setTimeout(function () {
        if (document.activeElement !== placeInput) {
          hidePlaceSuggest(placeInput);
          readFields();
          scheduleGeocode();
        }
      }, 160);
    }
    if (!event.target || !event.target.classList.contains('booking-input')) return;
    var step = currentStep();
    if (step && step.id === 'contact') {
      readFields();
      if (!contactValid()) capturePartial();
    }
  }

  function onStageKey(event) {
    var placeInput = event.target && event.target.id === 'booking-welcome-place' ? event.target : null;
    var list = placeInput ? placeList(placeInput) : null;
    var open = list && !list.hidden;
    if (placeInput && open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      event.stopPropagation();
      var count = list.querySelectorAll('[data-place]').length;
      placeActive = event.key === 'ArrowDown'
        ? Math.min(count - 1, placeActive + 1)
        : Math.max(0, placeActive - 1);
      paintPlaceActive(list);
      return;
    }
    if (placeInput && open && event.key === 'Escape') {
      event.preventDefault();
      hidePlaceSuggest(placeInput);
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      if (event.target.tagName === 'TEXTAREA') return;
      if (placeInput && open) {
        var picked = list.querySelectorAll('[data-place]')[placeActive >= 0 ? placeActive : 0];
        if (picked) {
          event.preventDefault();
          event.stopPropagation();
          applyPlaceSuggestion(
            placeInput,
            picked.getAttribute('data-place'),
            picked.getAttribute('data-lat'),
            picked.getAttribute('data-lng')
          );
          return;
        }
      }
      event.preventDefault();
      if (!state.tier) state.tier = 'duo';
      if (currentStep() && currentStep().id === 'welcome') scheduleGeocode();
      go(1);
    }
  }

  function onGlobalKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    var tag = event.target && event.target.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA';
    if (typing && (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      return;
    }
    if (event.target && event.target.closest && event.target.closest('.booking-welcome__bar')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      go(-1, true);
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      go(1);
      return;
    }
    if (typing) return;
    var key = String(event.key || '').toUpperCase();
    var node = activeNode();
    if (!node) return;
    var choice = node.querySelector('[data-key="' + key + '"]');
    if (choice) choice.click();
  }

  prevBtn.addEventListener('click', function () {
    var step = currentStep();
    if (teamQuote && step && (step.id === 'budget' || step.id === 'done')) {
      goTo('path');
      return;
    }
    go(-1, true);
  });
  nextBtn.addEventListener('click', function () { go(1); });
  tiersEl.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-tier]');
    if (!btn) return;
    setTier(btn.getAttribute('data-tier'), true);
  });
  document.addEventListener('keydown', onGlobalKey);
  stage.addEventListener('pointerdown', onQuotePointerDown);
  stage.addEventListener('pointermove', onQuotePointerMove);
  stage.addEventListener('pointerup', onQuotePointerUp);
  stage.addEventListener('pointercancel', onQuotePointerUp);
  stage.addEventListener('pointerdown', function (event) {
    var placeOpt = event.target.closest('[data-place]');
    if (placeOpt) {
      event.preventDefault();
      var placeInput = stage.querySelector('#booking-welcome-place');
      if (placeInput) {
        applyPlaceSuggestion(
          placeInput,
          placeOpt.getAttribute('data-place'),
          placeOpt.getAttribute('data-lat'),
          placeOpt.getAttribute('data-lng')
        );
      }
      return;
    }
    var editBtn = event.target.closest('[data-welcome-edit]');
    if (!editBtn) return;
    var editId = editBtn.getAttribute('data-welcome-edit');
    welcomeHold = editId;
    if (editId === 'date') calOpen = true;
    var welcomeNode = editBtn.closest('[data-step="welcome"]') || activeNode();
    syncWelcomeArrow(welcomeNode);
    if (editId === 'date') paintCalendar();
  });
  stage.addEventListener('click', onStageClick);
  stage.addEventListener('input', onStageInput);
  stage.addEventListener('focusin', function (event) {
    var question = event.target.closest && event.target.closest('[data-welcome-q]');
    if (!question) return;
    var id = question.getAttribute('data-welcome-q');
    if (id === 'guests' || id === 'length') return;
    if (event.target.closest('[data-welcome-edit]')) return;
    welcomeHold = id;
    syncWelcomeReveal(question.closest('[data-step]'));
  });
  stage.addEventListener('focusout', function (event) {
    var question = event.target.closest && event.target.closest('[data-welcome-q]');
    if (!question) return;
    var id = question.getAttribute('data-welcome-q');
    if (welcomeHold !== id) return;
    if (event.relatedTarget && question.contains(event.relatedTarget)) return;
    if (event.relatedTarget && event.relatedTarget.closest && event.relatedTarget.closest('[data-welcome-edit]')) return;
    if (event.relatedTarget && event.relatedTarget.closest && event.relatedTarget.closest('[data-welcome-next]')) return;
    if (id === 'date' && calOpen) return;
    window.setTimeout(function () {
      if (welcomeHold !== id) return;
      var active = document.activeElement;
      if (active && active.closest && active.closest('[data-welcome-q="' + id + '"]')) return;
      if (active && active.closest && active.closest('[data-welcome-edit]')) return;
      welcomeHold = '';
      syncWelcomeArrow(question.closest('[data-step]'));
    }, 0);
  });
  stage.addEventListener('focusout', onStageBlur);
  stage.addEventListener('keydown', onStageKey);

  function onDesktopSplitChange() {
    syncChrome();
  }
  if (desktopSplitMq) {
    if (typeof desktopSplitMq.addEventListener === 'function') {
      desktopSplitMq.addEventListener('change', onDesktopSplitChange);
    } else if (typeof desktopSplitMq.addListener === 'function') {
      desktopSplitMq.addListener(onDesktopSplitChange);
    }
  }

  mount();
})();
