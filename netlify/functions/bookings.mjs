import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const recipient = process.env.BOOKING_TO_EMAIL || 'simranthkur29@gmail.com';
const allowedStyles = new Set(['Kathak', 'Hip-hop', 'Contemporary', 'Salsa', 'Bhangra', 'Ballet', 'Not sure yet']);
const maxBodyBytes = 8192;

export const config = {
	rateLimit: {
		action: 'rate_limit',
		aggregateBy: 'ip',
		windowSize: 900,
		windowLimit: 5
	}
};

function jsonResponse(statusCode, message, extra = {}) {
	return Response.json({ ...extra, ...(message ? { message } : {}) }, {
		status: statusCode,
		headers: {
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff'
		}
	});
}

function escapeHtml(value) {
	return value.replace(/[&<>"']/g, (character) => ({
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;'
	})[character]);
}

function isAllowedOrigin(origin, context) {
	if (!origin) return false;

	let requestOrigin;
	try {
		requestOrigin = new URL(origin).origin;
	} catch {
		return false;
	}

	const trustedOrigins = [
		process.env.SITE_ORIGIN,
		process.env.DEPLOY_PRIME_URL,
		process.env.URL,
		context.site?.url
	].filter(Boolean);

	return trustedOrigins.some((trustedOrigin) => {
		try {
			return new URL(trustedOrigin).origin === requestOrigin;
		} catch {
			return false;
		}
	});
}

export default async (request, context) => {
	if (request.method !== 'POST') {
		return jsonResponse(405, 'Method not allowed.', { ok: false });
	}

	if (!isAllowedOrigin(request.headers.get('origin'), context)) {
		return jsonResponse(403, 'Request origin could not be verified.', { ok: false });
	}

	if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
		return jsonResponse(415, 'Please send a valid enquiry.', { ok: false });
	}

	const declaredSize = Number(request.headers.get('content-length') || 0);
	if (declaredSize > maxBodyBytes) {
		return jsonResponse(413, 'Enquiry is too long.', { ok: false });
	}

	let booking;
	try {
		const body = await request.text();
		if (Buffer.byteLength(body, 'utf8') > maxBodyBytes) {
			return jsonResponse(413, 'Enquiry is too long.', { ok: false });
		}
		booking = JSON.parse(body);
	} catch {
		return jsonResponse(400, 'Please check your enquiry and try again.', { ok: false });
	}

	if (!booking || typeof booking !== 'object' || Array.isArray(booking)) {
		return jsonResponse(400, 'Please check your enquiry and try again.', { ok: false });
	}

	if (typeof booking.website === 'string' && booking.website.trim()) {
		return jsonResponse(200, '', { ok: true });
	}

	const name = typeof booking.name === 'string' ? booking.name.trim() : '';
	const email = typeof booking.email === 'string' ? booking.email.trim() : '';
	const interest = typeof booking.interest === 'string' ? booking.interest.trim() : '';
	const message = typeof booking.message === 'string' ? booking.message.trim() : '';

	if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254 || !allowedStyles.has(interest) || message.length > 1500) {
		return jsonResponse(400, 'Please check your name, email, class and message.', { ok: false });
	}

	const from = process.env.RESEND_FROM_EMAIL;
	if (!resend || !from) {
		return jsonResponse(503, 'Online enquiries are not configured yet. Please email us directly.', { ok: false });
	}

	const safeName = escapeHtml(name);
	const safeEmail = escapeHtml(email);
	const safeInterest = escapeHtml(interest);
	const safeMessage = escapeHtml(message || 'No additional message.').replace(/\r?\n/g, '<br>');
	let result;

	try {
		result = await resend.emails.send({
			from,
			to: [recipient],
			replyTo: email,
			subject: `Dance class enquiry: ${interest}`,
			text: `Name: ${name}\nEmail: ${email}\nClass: ${interest}\n\n${message || 'No additional message.'}`,
			html: `<h2>New Snritya class enquiry</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Class:</strong> ${safeInterest}</p><p><strong>Message:</strong><br>${safeMessage}</p>`
		});
	} catch {
		return jsonResponse(502, 'Email delivery is temporarily unavailable. Please try again.', { ok: false });
	}

	if (result.error) {
		console.error('Resend rejected a booking notification:', result.error.name);
		return jsonResponse(502, 'Email delivery is temporarily unavailable. Please try again.', { ok: false });
	}

	return jsonResponse(200, '', { ok: true });
};