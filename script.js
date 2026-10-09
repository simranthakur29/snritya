const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.primary-nav');

if (menuToggle && primaryNav) {
	menuToggle.addEventListener('click', () => {
		const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
		menuToggle.setAttribute('aria-expanded', String(!isOpen));
		menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
		primaryNav.classList.toggle('is-open', !isOpen);
	});

	primaryNav.querySelectorAll('a').forEach((link) => {
		link.addEventListener('click', () => {
			menuToggle.setAttribute('aria-expanded', 'false');
			menuToggle.setAttribute('aria-label', 'Open navigation');
			primaryNav.classList.remove('is-open');
		});
	});
}

const filterButtons = document.querySelectorAll('.filter-button');
const classCards = document.querySelectorAll('.class-card');
const filterEmpty = document.querySelector('.filter-empty');

filterButtons.forEach((button) => {
	button.addEventListener('click', () => {
		const filter = button.dataset.filter;
		let visibleCards = 0;

		filterButtons.forEach((filterButton) => {
			const isActive = filterButton === button;
			filterButton.classList.toggle('is-active', isActive);
			filterButton.setAttribute('aria-pressed', String(isActive));
		});

		classCards.forEach((card) => {
			const isVisible = filter === 'all' || card.dataset.style === filter;
			card.hidden = !isVisible;
			if (isVisible) visibleCards += 1;
		});

		filterEmpty.hidden = visibleCards !== 0;
	});
});

const contactForm = document.querySelector('.contact-form');

if (contactForm) {
	const formNote = contactForm.querySelector('.form-note');
	const submitButton = contactForm.querySelector('button[type="submit"]');

	contactForm.addEventListener('submit', async (event) => {
		event.preventDefault();

		if (!contactForm.reportValidity()) return;

		const formData = new FormData(contactForm);
		const booking = Object.fromEntries(formData.entries());
		const buttonLabel = submitButton.firstChild;
		submitButton.disabled = true;
		submitButton.setAttribute('aria-busy', 'true');
		buttonLabel.nodeValue = 'Sending enquiry... ';
		formNote.dataset.state = 'sending';
		formNote.textContent = 'Sending your enquiry...';

		try {
			const response = await fetch('/api/bookings', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(booking)
			});
			const contentType = response.headers.get('content-type') || '';
			if (!contentType.includes('application/json')) {
				throw new Error('The booking service is not deployed correctly yet. Please try again later or email us directly.');
			}
			const result = await response.json();

			if (!response.ok) throw new Error(result.message || 'Your enquiry could not be sent. Please try again.');

			contactForm.reset();
			formNote.dataset.state = 'success';
			formNote.textContent = 'Enquiry sent. We’ll be in touch soon.';
		} catch (error) {
			formNote.dataset.state = 'error';
			formNote.textContent = error.message || 'Connection problem. Please try again shortly.';
		} finally {
			submitButton.disabled = false;
			submitButton.removeAttribute('aria-busy');
			buttonLabel.nodeValue = 'Send an enquiry ';
		}
	});
}

/* # variables */
