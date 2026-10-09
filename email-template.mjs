function escapeHtml(value) {
	return value.replace(/[&<>"']/g, (character) => ({
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;'
	})[character]);
}

export function createBookingEmail({ name, email, interest, message }) {
	const safeName = escapeHtml(name);
	const safeEmail = escapeHtml(email);
	const safeInterest = escapeHtml(interest);
	const safeMessage = escapeHtml(message || 'No additional message.').replace(/\r?\n/g, '<br>');
	const receivedAt = new Date().toLocaleString('en-IN', {
		dateStyle: 'medium',
		timeStyle: 'short',
		timeZone: 'Asia/Kolkata'
	});
	const subject = `New ${interest} class enquiry | Snritya`;
	const text = [
		'SNRITYA DANCE SCHOOL',
		'NEW CLASS ENQUIRY',		'',
		`${name} is interested in ${interest}.`,		'',
		'CONTACT DETAILS',
		`Name: ${name}`,
		`Email: ${email}`,		'',
		'MESSAGE',
		message || 'No additional message.',		'',
		`Received: ${receivedAt}`,
		`Reply directly to this email or write to ${email}.`
	].join('\n');
	const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#f1eee7;color:#28251f;font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safeName} is interested in a ${safeInterest} class at Snritya.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f1eee7;width:100%;">
<tr><td align="center" style="padding:32px 14px;">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#fffdfa;border:1px solid #e5dfd3;border-radius:8px;overflow:hidden;">
<tr><td style="height:5px;background:#d8ed78;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:23px 28px;background:#28251f;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
<td width="44" valign="middle"><div style="width:38px;height:38px;border-radius:50%;background:#e76f51;color:#fff;text-align:center;font-family:Georgia,serif;font-size:24px;line-height:38px;font-style:italic;font-weight:bold;">S</div></td>
<td valign="middle" style="padding-left:11px;color:#fff;"><div style="font-family:Georgia,serif;font-size:20px;line-height:22px;">Snritya</div><div style="margin-top:3px;color:#c7c0b5;font-size:9px;line-height:12px;font-weight:bold;letter-spacing:1.4px;">DANCE SCHOOL</div></td>
<td align="right" valign="middle"><span style="display:inline-block;padding:7px 9px;background:#38362e;color:#d8ed78;font-size:9px;line-height:12px;font-weight:bold;letter-spacing:1px;">NEW ENQUIRY</span></td>
</tr></table>
</td></tr>
<tr><td style="padding:30px 28px 12px;">
<p style="margin:0 0 9px;color:#e76f51;font-size:10px;line-height:14px;font-weight:bold;letter-spacing:1.3px;">A NEW DANCER IS FINDING THEIR RHYTHM</p>
<h1 style="margin:0;color:#28251f;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:37px;font-weight:normal;">${safeName} is interested<br>in <span style="color:#e76f51;">${safeInterest}.</span></h1>
<p style="margin:13px 0 0;color:#77736c;font-size:14px;line-height:22px;">Here are the details from their class enquiry.</p>
</td></tr>
<tr><td style="padding:16px 28px 0;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f7f3ec;border:1px solid #e5dfd3;border-radius:6px;"><tr>
<td style="padding:15px 17px;border-bottom:1px solid #e5dfd3;"><div style="color:#77736c;font-size:9px;line-height:13px;font-weight:bold;letter-spacing:1px;">NAME</div><div style="padding-top:5px;color:#28251f;font-size:14px;line-height:20px;">${safeName}</div></td>
</tr><tr><td style="padding:15px 17px;border-bottom:1px solid #e5dfd3;"><div style="color:#77736c;font-size:9px;line-height:13px;font-weight:bold;letter-spacing:1px;">EMAIL ADDRESS</div><div style="padding-top:5px;font-size:14px;line-height:20px;"><a href="mailto:${safeEmail}" style="color:#28251f;text-decoration:underline;text-decoration-color:#e76f51;">${safeEmail}</a></div></td>
</tr><tr><td style="padding:15px 17px;"><div style="color:#77736c;font-size:9px;line-height:13px;font-weight:bold;letter-spacing:1px;">CLASS INTEREST</div><div style="padding-top:5px;color:#28251f;font-family:Georgia,'Times New Roman',serif;font-size:20px;line-height:25px;">${safeInterest}</div></td>
</tr></table>
</td></tr>
<tr><td style="padding:20px 28px 0;"><div style="color:#77736c;font-size:9px;line-height:13px;font-weight:bold;letter-spacing:1px;">A NOTE FROM ${safeName.toUpperCase()}</div>
<div style="margin-top:8px;padding:15px 17px;border-left:3px solid #e76f51;background:#fff8f3;color:#48443d;font-size:13px;line-height:21px;">${safeMessage}</div></td></tr>
<tr><td style="padding:23px 28px 27px;"><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="border-radius:4px;background:#28251f;"><a href="mailto:${safeEmail}" style="display:inline-block;padding:13px 17px;color:#fffdfa;font-size:12px;line-height:16px;font-weight:bold;text-decoration:none;">Reply to ${safeName} &nbsp; <span style="color:#d8ed78;">&#8599;</span></a></td></tr></table>
<p style="margin:15px 0 0;color:#77736c;font-size:10px;line-height:16px;">Received ${receivedAt} · Reply directly to this email to reach the dancer.</p></td></tr>
<tr><td style="padding:15px 28px;background:#28251f;color:#c7c0b5;font-size:10px;line-height:16px;">Snritya Dance School <span style="color:#d8ed78;">·</span> Move a little closer to yourself.</td></tr>
</table>
</td></tr></table>
</body></html>`;

	return { subject, text, html };
}