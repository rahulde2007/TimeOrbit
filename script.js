$(function () {

	var date, dayName, month;
	var range = 270,
		sectionsDayName = 7,
		sectionsMonth = 12,
		charactersDayName = 3,
		charactersMonth = 3,
		monthColor = '#007AFF',
		dayNameColor = '#4CD964';

	if (!$.fn.lettering) {
		$.fn.lettering = function () {
			return this.each(function () {
				var text = this.textContent;
				var characters = document.createDocumentFragment();

				for (var i = 0; i < text.length; i++) {
					var character = document.createElement('span');
					character.className = 'char' + (i + 1);
					character.textContent = text.charAt(i);
					characters.appendChild(character);
				}

				this.textContent = '';
				this.appendChild(characters);
			});
		};
	}


	// Rotate the selected ring the correct amount and illuminate the correct characters of the ring text
	function rotateRing(input, sections, characters, ring, text, color) {
		var sectionWidth = range / sections;
		var initialRotation = 135 - (sectionWidth / 2);
		var rotateAmount = initialRotation - sectionWidth * (input - 1);
		var start = (characters * (input - 1)) + (input - 1) + 1;

		$(ring).css({
			'-webkit-transform': 'rotate(' + rotateAmount + 'deg)',
			'-moz-transform': 'rotate(' + rotateAmount + 'deg)',
			'-ms-transform': 'rotate(' + rotateAmount + 'deg)',
			'transform': 'rotate(' + rotateAmount + 'deg)'
		});

		for (var i = start; i < start + characters; i++) {
			$(text).children('.char' + i).css({
				'color': color
			});
		}
	}

	function buildClockNumbers() {
		var container = $('.day-text').empty()[0];
		var radiusPercentage = (200 / 450) * 100;

		for (var hour = 1; hour <= 12; hour++) {
			var angle = ((hour % 12) * 30 - 90) * Math.PI / 180;
			var number = document.createElement('span');
			number.className = 'clock-number clock-number-' + hour;
			number.textContent = hour;
			number.style.left = (50 + radiusPercentage * Math.cos(angle)) + '%';
			number.style.top = (50 + radiusPercentage * Math.sin(angle)) + '%';
			container.appendChild(number);
		}
	}

	// Update the analog hands from the user's local time.
	function clockRotation() {
		function updateClock() {
			var date = new Date();
			var seconds = date.getSeconds() + date.getMilliseconds() / 1000;
			var minutes = date.getMinutes() + seconds / 60;
			var hours = (date.getHours() % 12) + minutes / 60;
			var secondsRotation = seconds * 6;
			var minutesRotation = minutes * 6;
			var hoursRotation = hours * 30;
			var currentHour = date.getHours() % 12 || 12;

			$("#seconds").css({
				'-webkit-transform': 'rotate(' + secondsRotation + 'deg)',
				'-moz-transform': 'rotate(' + secondsRotation + 'deg)',
				'-ms-transform': 'rotate(' + secondsRotation + 'deg)',
				'transform': 'rotate(' + secondsRotation + 'deg)'
			});
			$("#minutes").css({
				'-webkit-transform': 'rotate(' + minutesRotation + 'deg)',
				'-moz-transform': 'rotate(' + minutesRotation + 'deg)',
				'-ms-transform': 'rotate(' + minutesRotation + 'deg)',
				'transform': 'rotate(' + minutesRotation + 'deg)'
			});
			$("#hours").css({
				'-webkit-transform': 'rotate(' + hoursRotation + 'deg)',
				'-moz-transform': 'rotate(' + hoursRotation + 'deg)',
				'-ms-transform': 'rotate(' + hoursRotation + 'deg)',
				'transform': 'rotate(' + hoursRotation + 'deg)'
			});

			$('.clock-number').removeClass('current-hour');
			$('.clock-number-' + currentHour).addClass('current-hour');
		}

		updateClock();
		setInterval(updateClock, 1000);
	}

	// Give column representing passed days and the current day this week a height
	function loadBars() {
		for (var i = 1; i <= dayName; i++) {
			var newHeight = (Math.floor(Math.random() * 85) + 5);
			var newTop = 110 - newHeight;
			$("#x" + i).css({
				'height': newHeight + 'px',
			});
		}
	}

	function init() {
		$(".center-preview").lettering();
		$(".day-name-preview").lettering();
		$(".day-name-text").lettering();
		$(".day-preview").lettering();
		$(".month-preview").lettering();
		$(".month-text").lettering();
		buildClockNumbers();
		$('.day-preview').fadeTo(10, 1);
		$('.month-preview').fadeTo(10, 1);
		$('.day-name-preview').fadeTo(10, 1);
		$('.center-preview').fadeTo(10, 1);

		// Get date variables
		date = new Date();
		dayName = date.getDay(); // Day of week (1-7)
		month = date.getMonth() + 1; // Current month (1-12)
		if (dayName == 0) {
			dayName = 7;
		}
		// Fade from the day preview to the fixed clock-number dial.
		setTimeout(function () {
			$('.day-preview').fadeTo(500, 0);
			$('.day-text').fadeTo(500, 1);
		}, 500);

		// Fade in/out second dial and rotate. Also fade in and animate side elements.
		setTimeout(function () {
			$('.month-preview').fadeTo(500, 0);
			$('.fa-cloud').fadeTo(500, 1);
			$('.temperature').fadeTo(500, 1);
			$('.bars').fadeTo(500, 1);
			$('.month-text').fadeTo(500, 1, function () {
				rotateRing(month, sectionsMonth, charactersMonth, '#r2', '.month-text', monthColor);
				loadBars();
			});
		}, 1000);

		// Fade in/out first dial and rotate
		setTimeout(function () {
			$('.day-name-preview').fadeTo(500, 0);
			$('.day-name-text').fadeTo(500, 1, function () {
				rotateRing(dayName, sectionsDayName, charactersDayName, '#r1', '.day-name-text', dayNameColor);
			});
		}, 1500);

		// Fade in/out center dial
		setTimeout(function () {
			$('.center-preview').fadeTo(500, 0);
			$('.head').fadeTo(500, 0);
			$('.torso').fadeTo(500, 0);
			$(".hand-container").fadeTo(500, 1, function () {
				//console.log("Clock faded in");
			});
		}, 2000);

		// Begin clock rotation now it is visible
		clockRotation();
	}

	init();
});