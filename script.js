(() => {
  const apiMeta = document.querySelector('meta[name="timeorbit-api-base"]');
  const apiBase = (apiMeta?.content || window.location.origin).replace(/\/+$/, '');
  const elements = {
    dayNameText: document.querySelector('.day-name-text'),
    monthText: document.querySelector('.month-text'),
    dayText: document.querySelector('.day-text'),
  };
  const range = 270;
  const monthColor = '#007AFF';
  const dayNameColor = '#4CD964';
  let clockOffsetMs = 0;
  let calendarDateKey = '';

  function wrapCharacters(element) {
    const text = element.textContent;
    const characters = document.createDocumentFragment();

    for (let index = 0; index < text.length; index += 1) {
      const character = document.createElement('span');
      character.className = `char${index + 1}`;
      character.textContent = text.charAt(index);
      characters.appendChild(character);
    }

    element.textContent = '';
    element.appendChild(characters);
  }

  function fadeTo(element, opacity, duration) {
    element.style.transition = `opacity ${duration}ms`;
    void element.offsetWidth;
    element.style.opacity = String(opacity);
  }

  function buildClockScale() {
    const radiusPercentage = (200 / 450) * 100;
    const markerRadiusPercentage = (216 / 450) * 100;

    for (let minute = 0; minute < 60; minute += 1) {
      const angle = (minute * 6 - 90) * Math.PI / 180;
      const marker = document.createElement('span');
      const isHourMarker = minute % 5 === 0;

      marker.className = isHourMarker
        ? 'minute-marker hour-marker'
        : 'minute-marker';
      marker.setAttribute('aria-hidden', 'true');
      if (isHourMarker) {
        marker.dataset.hour = String(minute === 0 ? 12 : minute / 5);
      }
      marker.style.left =
        `${50 + markerRadiusPercentage * Math.cos(angle)}%`;
      marker.style.top =
        `${50 + markerRadiusPercentage * Math.sin(angle)}%`;
      marker.style.transform =
        `translate(-50%, -50%) rotate(${minute * 6}deg)`;
      elements.dayText.appendChild(marker);
    }

    for (let hour = 1; hour <= 12; hour += 1) {
      const angle = ((hour % 12) * 30 - 90) * Math.PI / 180;
      const number = document.createElement('span');
      number.className = `clock-number clock-number-${hour}`;
      number.textContent = String(hour);
      number.style.left = `${50 + radiusPercentage * Math.cos(angle)}%`;
      number.style.top = `${50 + radiusPercentage * Math.sin(angle)}%`;
      elements.dayText.appendChild(number);
    }
  }

  function rotateRing(input, sections, characters, ring, text, color) {
    const sectionWidth = range / sections;
    const initialRotation = 135 - (sectionWidth / 2);
    const rotateAmount = initialRotation - sectionWidth * (input - 1);
    const start = (characters * (input - 1)) + (input - 1) + 1;
    const ringElement = document.querySelector(ring);
    const textElement = document.querySelector(text);

    ringElement.style.transform = `rotate(${rotateAmount}deg)`;
    textElement.querySelectorAll('span').forEach((character) => {
      character.style.color = '';
    });

    for (let index = start; index < start + characters; index += 1) {
      const character = textElement.querySelector(`.char${index}`);
      if (character) {
        character.style.color = color;
      }
    }
  }

  function updateCalendar(date) {
    const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    if (dateKey === calendarDateKey) {
      return;
    }

    calendarDateKey = dateKey;
    const weekday = date.getDay();
    const mondayFirstDay = weekday === 0 ? 7 : weekday;
    rotateRing(
      mondayFirstDay,
      7,
      3,
      '#r1',
      '.day-name-text',
      dayNameColor,
    );
    rotateRing(
      date.getMonth() + 1,
      12,
      3,
      '#r2',
      '.month-text',
      monthColor,
    );
    loadBars(mondayFirstDay);
  }

  function updateClock() {
    const date = new Date(Date.now() + clockOffsetMs);
    const seconds = date.getSeconds() + date.getMilliseconds() / 1000;
    const minutes = date.getMinutes() + seconds / 60;
    const hours = (date.getHours() % 12) + minutes / 60;
    const currentHour = date.getHours() % 12 || 12;

    document.querySelector('#seconds').style.transform =
      `rotate(${seconds * 6}deg)`;
    document.querySelector('#minutes').style.transform =
      `rotate(${minutes * 6}deg)`;
    document.querySelector('#hours').style.transform =
      `rotate(${hours * 30}deg)`;
    document.querySelectorAll('.clock-number').forEach((number) => {
      number.classList.toggle(
        'current-hour',
        number.classList.contains(`clock-number-${currentHour}`),
      );
    });
    document.querySelectorAll('.hour-marker').forEach((marker) => {
      marker.classList.toggle(
        'current-hour-marker',
        marker.dataset.hour === String(currentHour),
      );
    });
    updateCalendar(date);
  }

  function loadBars(dayName) {
    for (let index = 1; index <= 7; index += 1) {
      const bar = document.querySelector(`#x${index}`);
      const height = index <= dayName
        ? Math.floor(Math.random() * 85) + 5
        : 2;
      bar.style.height = `${height}px`;
    }
  }

  async function fetchWithTimeout(url, timeoutMs = 5000) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await fetch(url, {
        cache: 'no-store',
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function syncServerTime() {
    const requestStartedAt = Date.now();

    try {
      const response = await fetchWithTimeout(`${apiBase}/api/time`);
      if (!response.ok) {
        throw new Error('Time service request failed.');
      }

      const payload = await response.json();
      const requestFinishedAt = Date.now();
      if (!Number.isFinite(payload.utcTimestamp)) {
        throw new Error('Time service response was invalid.');
      }

      clockOffsetMs = payload.utcTimestamp
        - ((requestStartedAt + requestFinishedAt) / 2);
    } catch {
      clockOffsetMs = 0;
    }

    updateClock();
  }

  function initialize() {
    [
      '.center-preview',
      '.day-name-preview',
      '.day-name-text',
      '.day-preview',
      '.month-preview',
      '.month-text',
    ].forEach((selector) => wrapCharacters(document.querySelector(selector)));
    buildClockScale();
    updateClock();

    fadeTo(document.querySelector('.day-preview'), 1, 10);
    fadeTo(document.querySelector('.month-preview'), 1, 10);
    fadeTo(document.querySelector('.day-name-preview'), 1, 10);
    fadeTo(document.querySelector('.center-preview'), 1, 10);

    window.setTimeout(() => {
      fadeTo(document.querySelector('.day-preview'), 0, 500);
      fadeTo(elements.dayText, 1, 500);
    }, 500);

    window.setTimeout(() => {
      fadeTo(document.querySelector('.month-preview'), 0, 500);
      fadeTo(document.querySelector('.fa-cloud'), 1, 500);
      fadeTo(document.querySelector('.temperature'), 1, 500);
      fadeTo(document.querySelector('.bars'), 1, 500);
      fadeTo(elements.monthText, 1, 500);
    }, 1000);

    window.setTimeout(() => {
      fadeTo(document.querySelector('.day-name-preview'), 0, 500);
      fadeTo(elements.dayNameText, 1, 500);
    }, 1500);

    window.setTimeout(() => {
      fadeTo(document.querySelector('.center-preview'), 0, 500);
      fadeTo(document.querySelector('.head'), 0, 500);
      fadeTo(document.querySelector('.torso'), 0, 500);
      document.querySelectorAll('.hand-container').forEach((hand) => {
        fadeTo(hand, 1, 500);
      });
    }, 2000);

    window.setInterval(updateClock, 1000);
    window.setInterval(() => void syncServerTime(), 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        void syncServerTime();
      }
    });

    void syncServerTime();
  }

  initialize();
})();
