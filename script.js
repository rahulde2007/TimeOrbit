(() => {
  const isLocalDevelopment = ['localhost', '127.0.0.1'].includes(
    window.location.hostname,
  );
  const apiBase = isLocalDevelopment ? 'http://127.0.0.1:3000' : '';
  const elements = {
    dayNameText: document.querySelector('.day-name-text'),
    monthText: document.querySelector('.month-text'),
    dayText: document.querySelector('.day-text'),
    weatherIcon: document.querySelector('#weather .fa-cloud'),
    temperature: document.querySelector('.temperature'),
    forecastBars: Array.from(document.querySelectorAll('.x')),
    forecastLabels: Array.from(document.querySelectorAll('.day-letter')),
  };
  const range = 270;
  const monthColor = '#007AFF';
  const dayNameColor = '#4CD964';
  let clockOffsetMs = 0;
  let calendarDateKey = '';
  let coordinatesPromise = null;
  let locationNamePromise = null;
  let weatherUpdatePromise = null;
  let lastWeatherUpdateAt = 0;
  let dynamicWeatherIcon = null;
  let hasCoordinates = false;
  let currentLocationName = null;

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

  function getCoordinates() {
    if (!coordinatesPromise) {
      coordinatesPromise = new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation is not available.'));
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }),
          (error) => reject(error),
          {
            enableHighAccuracy: false,
            maximumAge: 300000,
            timeout: 10000,
          },
        );
      }).then((coordinates) => {
        hasCoordinates = true;
        return coordinates;
      });
    }

    return coordinatesPromise;
  }

  function getLocationName(coordinates) {
    if (!locationNamePromise) {
      const query = new URLSearchParams({
        latitude: String(coordinates.latitude),
        longitude: String(coordinates.longitude),
        localityLanguage: 'en',
      });
      locationNamePromise = (async () => {
        const response = await fetchWithTimeout(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?${query}`,
          8000,
        );
        if (!response.ok) {
          throw new Error('Location lookup failed.');
        }

        const result = await response.json();
        const locality = [
          result.locality,
          result.city,
          result.principalSubdivision,
        ].find((name) => typeof name === 'string' && name.trim());
        return locality ? locality.trim() : null;
      })();
    }

    return locationNamePromise;
  }

  async function getWeatherData(coordinates) {
    const query = new URLSearchParams({
      latitude: String(coordinates.latitude),
      longitude: String(coordinates.longitude),
    });
    const response = await fetchWithTimeout(
      `${apiBase}/api/weather?${query}`,
      10000,
    );
    if (!response.ok) {
      throw new Error('Weather service request failed.');
    }

    return response.json();
  }

  function getWeatherIconClass(weatherCode) {
    if (weatherCode === 0 || weatherCode === 1) {
      return 'fa-sun-o';
    }
    if ([2, 3, 45, 48].includes(weatherCode)) {
      return 'fa-cloud';
    }
    if (
      (weatherCode >= 51 && weatherCode <= 67)
      || (weatherCode >= 80 && weatherCode <= 82)
    ) {
      return 'fa-tint';
    }
    if (
      (weatherCode >= 71 && weatherCode <= 77)
      || weatherCode === 85
      || weatherCode === 86
    ) {
      return 'fa-asterisk';
    }
    if (weatherCode >= 95 && weatherCode <= 99) {
      return 'fa-bolt';
    }
    return 'fa-cloud';
  }

  function updateWeatherIcon(weatherCode) {
    const nextIcon = getWeatherIconClass(weatherCode);
    if (dynamicWeatherIcon && dynamicWeatherIcon !== 'fa-cloud') {
      elements.weatherIcon.classList.remove(dynamicWeatherIcon);
    }
    if (nextIcon !== 'fa-cloud') {
      elements.weatherIcon.classList.add(nextIcon);
    }
    dynamicWeatherIcon = nextIcon;
  }

  function getWeekdayInitial(dateValue) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      throw new Error('Weather forecast contains an invalid date.');
    }

    const date = new Date(`${dateValue}T12:00:00Z`);
    if (
      !Number.isFinite(date.getTime())
      || date.toISOString().slice(0, 10) !== dateValue
    ) {
      throw new Error('Weather forecast contains an invalid date.');
    }

    return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getUTCDay()];
  }

  function updateForecast(daily) {
    if (!Array.isArray(daily) || daily.length !== 7) {
      throw new Error('Weather forecast must contain seven days.');
    }
    if (
      elements.forecastBars.length !== 7
      || elements.forecastLabels.length !== 7
    ) {
      throw new Error('The weekly weather graph is incomplete.');
    }

    const maximums = daily.map((day) => day.temperatureMaxC);
    if (maximums.some((temperature) => !Number.isFinite(temperature))) {
      throw new Error('Weather forecast contains invalid temperatures.');
    }
    const weekdayInitials = daily.map((day) => getWeekdayInitial(day.date));

    const lowestMaximum = Math.min(...maximums);
    const highestMaximum = Math.max(...maximums);
    const temperatureRange = highestMaximum - lowestMaximum;
    const minHeight = 5;
    const maxHeight = 85;

    daily.forEach((day, index) => {
      const proportion = temperatureRange === 0
        ? 0.5
        : (day.temperatureMaxC - lowestMaximum) / temperatureRange;
      const height = minHeight + proportion * (maxHeight - minHeight);

      elements.forecastBars[index].style.height =
        `${Math.max(minHeight, Math.min(maxHeight, height))}px`;
      elements.forecastLabels[index].textContent = weekdayInitials[index];
    });
  }

  function refreshWeather() {
    if (weatherUpdatePromise) {
      return weatherUpdatePromise;
    }

    weatherUpdatePromise = (async () => {
      try {
        if (!hasCoordinates) {
          elements.weatherIcon.dataset.location = 'Locating...';
        }
        const coordinates = await getCoordinates();
        const [locationResult, weatherResult] = await Promise.allSettled([
          getLocationName(coordinates),
          getWeatherData(coordinates),
        ]);

        if (locationResult.status === 'fulfilled' && locationResult.value) {
          currentLocationName = locationResult.value;
        }
        elements.weatherIcon.dataset.location =
          currentLocationName || 'Location unavailable';

        if (weatherResult.status !== 'fulfilled') {
          throw weatherResult.reason;
        }

        const weather = weatherResult.value;
        const temperature = weather.current?.temperatureC;
        const weatherCode = weather.current?.weatherCode;
        if (!Number.isFinite(temperature) || !Number.isInteger(weatherCode)) {
          throw new Error('Weather service returned invalid current conditions.');
        }

        elements.temperature.textContent =
          `${Math.round(temperature)}\u00B0C`;
        updateWeatherIcon(weatherCode);
        updateForecast(weather.daily);
        elements.weatherIcon.title =
          'Weather data: Open-Meteo (CC BY 4.0); location: BigDataCloud';
        elements.weatherIcon.setAttribute(
          'aria-label',
          `Current weather: ${weatherCode}`,
        );
        elements.temperature.title =
          'Weather data by Open-Meteo. License: https://open-meteo.com/en/licence';
      } catch (error) {
        elements.temperature.textContent = '--\u00B0C';
        elements.weatherIcon.title = 'Current weather is unavailable.';
        elements.weatherIcon.setAttribute(
          'aria-label',
          'Current weather unavailable',
        );
        elements.weatherIcon.dataset.location = hasCoordinates
          ? currentLocationName || 'Location unavailable'
          : 'Location unavailable';
        if (error.code === 1) {
          elements.weatherIcon.title =
            'Location permission was denied; weather is unavailable.';
        } else if (error.code === 3) {
          elements.weatherIcon.title =
            'Location request timed out; weather is unavailable.';
        }
      } finally {
        lastWeatherUpdateAt = Date.now();
        weatherUpdatePromise = null;
      }
    })();

    return weatherUpdatePromise;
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
    window.setInterval(() => void refreshWeather(), 15 * 60 * 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        void syncServerTime();
        if (Date.now() - lastWeatherUpdateAt >= 15 * 60 * 1000) {
          void refreshWeather();
        }
      }
    });

    void syncServerTime();
    void refreshWeather();
  }

  initialize();
})();
