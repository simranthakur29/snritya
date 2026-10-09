import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resend } from 'resend';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 3000);
const siteOrigin = new URL(process.env.SITE_ORIGIN || `http://localhost:${port}`).origin;
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const bookingRecipient = process.env.BOOKING_TO_EMAIL;
const bookingStyles = new Set(['Kathak', 'Hip-hop', 'Contemporary', 'Salsa', 'Bhangra', 'Ballet', 'Not sure yet']);
const rateLimits = new Map();
const rateWindowMs = 15 * 60 * 1000;
const maxRequestsPerWindow = 5;
const maxBodyBytes = 8192;
const publicPages = new Set(['/', '/index.html', '/classes.html', '/studio.html', '/gallery.html', '/contact.html', '/style.css', '/script.js']);
const mimeTypes = new Map([
	['.css', 'text/css; charset=utf-8'],
	['.html', 'text/html; charset=utf-8'],
	['.jpeg', 'image/jpeg'],
	['.jpg', 'image/jpeg'],
	['.js', 'text/javascript; charset=utf-8'],
	['.png', 'image/png'],
	['.svg', 'image/svg+xml'],
	['.webp', 'image/webp'],
	['.woff', 'font/woff'],
	['.woff2', 'font/woff2']
]);

function setSecurityHeaders(response) {
	response.setHeader('X-Content-Type-Options', 'nosniff');
	response.setHeader('X-Frame-Options', 'DENY');
	response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	response.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
}

function sendJson(response, status, payload) {
	response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
	response.end(JSON.stringify(payload));
}

function checkRateLimit(ip) {
	const now = Date.now();
	if (rateLimits.size >= 5000) {
		for (const [key, entry] of rateLimits) {
			if (now - entry.startedAt >= rateWindowMs) rateLimits.delete(key);
		}
		if (rateLimits.size >= 5000 && !rateLimits.has(ip)) return true;
	}
	const current = rateLimits.get(ip);

	if (!current || now - current.startedAt >= rateWindowMs) {
		rateLimits.set(ip, { startedAt: now, count: 1 });
		return false;
	}

	current.count += 1;
	return current.count > maxRequestsPerWindow;
}

async function readJsonBody(request) {
	const chunks = [];
	let size = 0;

	for await (const chunk of request) {
		size += chunk.length;
		if (size > maxBodyBytes) throw new RangeError('Request body too large.');
		chunks.push(chunk);
	}

	return JSON.parse(Buffer.concat(chunks).toString('utf8'));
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

async function handleBooking(request, response) {
	if (request.method !== 'POST') {
		response.setHeader('Allow', 'POST');
		return sendJson(response, 405, { message: 'Method not allowed.' });
	}

	if (request.headers.origin !== siteOrigin) {
		return sendJson(response, 403, { message: 'Request origin could not be verified.' });
	}

	if (checkRateLimit(request.socket.remoteAddress || 'unknown')) {
		return sendJson(response, 429, { message: 'Too many enquiries. Please try again later.' });
	}

	if (request.headers['content-type']?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
		return sendJson(response, 415, { message: 'Please send a valid enquiry.' });
	}

	let booking;
	try {
		booking = await readJsonBody(request);
	} catch (error) {
		const tooLarge = error instanceof RangeError;
		return sendJson(response, tooLarge ? 413 : 400, { message: tooLarge ? 'Enquiry is too long.' : 'Please check your enquiry and try again.' });
	}

	if (!booking || typeof booking !== 'object' || Array.isArray(booking)) {
		return sendJson(response, 400, { message: 'Please check your enquiry and try again.' });
	}

	if (typeof booking.website === 'string' && booking.website.trim()) {
		return sendJson(response, 200, { ok: true });
	}

	const name = typeof booking.name === 'string' ? booking.name.trim() : '';
	const email = typeof booking.email === 'string' ? booking.email.trim() : '';
	const interest = typeof booking.interest === 'string' ? booking.interest.trim() : '';
	const message = typeof booking.message === 'string' ? booking.message.trim() : '';

	if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254 || !bookingStyles.has(interest) || message.length > 1500) {
		return sendJson(response, 400, { message: 'Please check your name, email, class and message.' });
	}

	if (!resend || !process.env.RESEND_FROM_EMAIL || !bookingRecipient) {
		return sendJson(response, 503, { message: 'Online enquiries are not configured yet. Please email us directly.' });
	}

	const safeName = escapeHtml(name);
	const safeEmail = escapeHtml(email);
	const safeInterest = escapeHtml(interest);
	const safeMessage = escapeHtml(message || 'No additional message.').replace(/\r?\n/g, '<br>');
	let result;

	try {
		result = await resend.emails.send({
			from: process.env.RESEND_FROM_EMAIL,
			to: [bookingRecipient],
			replyTo: email,
			subject: `Dance class enquiry: ${interest}`,
			text: `Name: ${name}\nEmail: ${email}\nClass: ${interest}\n\n${message || 'No additional message.'}`,
			html: `<h2>New Snritya class enquiry</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Class:</strong> ${safeInterest}</p><p><strong>Message:</strong><br>${safeMessage}</p>`,
			idempotencyKey: `booking/${randomUUID()}`
		});
	} catch {
		return sendJson(response, 502, { message: 'Email delivery is temporarily unavailable. Please try again.' });
	}

	if (result.error) {
		console.error('Resend rejected a booking notification:', result.error.name);
		return sendJson(response, 502, { message: 'Email delivery is temporarily unavailable. Please try again.' });
	}

	return sendJson(response, 200, { ok: true });
}

async function handleStaticFile(pathname, response) {
	const isAsset = pathname.startsWith('/assets/') && !pathname.split('/').some((part) => part.startsWith('.')) && mimeTypes.has(extname(pathname).toLowerCase());
	if (!publicPages.has(pathname) && !isAsset) {
		response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
		return response.end('Not found');
	}

	const relativePath = pathname === '/' ? '/index.html' : pathname;
	const filePath = resolve(root, `.${relativePath}`);
	if (!filePath.startsWith(`${resolve(root)}${sep}`)) {
		response.writeHead(404);
		return response.end();
	}

	try {
		const file = await readFile(filePath);
		const extension = extname(filePath).toLowerCase();
		response.writeHead(200, {
			'Content-Type': mimeTypes.get(extension) || 'application/octet-stream',
			'Cache-Control': ['.html', '.js', '.css'].includes(extension) ? 'no-cache' : 'public, max-age=86400'
		});
		response.end(file);
	} catch {
		response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
		response.end('Not found');
	}
}

const server = createServer(async (request, response) => {
	setSecurityHeaders(response);
	let pathname;

	try {
		pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
	} catch {
		return sendJson(response, 400, { message: 'Invalid request.' });
	}

	if (pathname === '/api/bookings') return handleBooking(request, response);
	if (request.method !== 'GET' && request.method !== 'HEAD') {
		response.writeHead(405, { Allow: 'GET, HEAD' });
		return response.end();
	}

	return handleStaticFile(pathname, response);
});

server.listen(port, process.env.HOST || '127.0.0.1', () => {
	console.log(`Snritya Dance School is running at http://localhost:${port}`);
	if (!resend || !process.env.RESEND_FROM_EMAIL || !bookingRecipient) console.log('Add Resend settings to .env to enable booking emails.');
});