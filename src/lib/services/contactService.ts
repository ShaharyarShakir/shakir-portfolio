export interface ContactPayload {
	name: string;
	email: string;
	message: string;
	/** Honeypot; real visitors leave it empty. */
	website?: string;
}

export interface ContactResult {
	success: boolean;
	error?: string;
}

export async function sendContactMessage(payload: ContactPayload): Promise<ContactResult> {
	try {
		const res = await fetch('/api/contact', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});
		const data = (await res.json().catch(() => ({}))) as ContactResult;
		if (res.ok && data.success) return { success: true };
		return { success: false, error: data.error ?? 'The letter did not go through.' };
	} catch {
		return { success: false, error: 'Could not reach the server.' };
	}
}
