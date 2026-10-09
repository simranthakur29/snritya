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

	contactForm.addEventListener('submit', (event) => {
		event.preventDefault();

		if (!contactForm.reportValidity()) return;

		const formData = new FormData(contactForm);
		const name = formData.get('name').trim();
		const email = formData.get('email').trim();
		const interest = formData.get('interest');
		const message = formData.get('message').trim();
		const subject = encodeURIComponent(`Dance class enquiry: ${interest}`);
		const body = encodeURIComponent(
			`Hi Snritya Dance School,\n\nI'd love to know more about ${interest}.\n\nName: ${name}\nEmail: ${email}\n${message ? `A little more: ${message}\n` : ''}\nLooking forward to hearing from you!`
		);

		formNote.textContent = 'Your email app is opening with your enquiry ready to send.';
		window.location.href = `mailto:hello@snrityastudio.in?subject=${subject}&body=${body}`;
	});
}

/* # variables */
