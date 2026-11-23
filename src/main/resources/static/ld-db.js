/* Server-backed draft store for the authenticated Spring application. */
const ldb = (() => {
	const TYPES = [
		'bail', 'abail', 'wps', 'wpc', 'pil', 'general', 'whc', 'wpl', 'wpt', 'wpa227', 'wpcr',
		'writ_appeal', 'first_appeal', 'first_appeal_misc', 'first_appeal_mat', 'second_appeal',
		'misc_appeal', 'mac', 'civil_revision', 'review_petition', 'transfer_civil', 'condonation',
		'interim', 'mcc', 'bail_objection', 'covering_memo', 'criminal_appeal', 'acquittal_appeal',
		'criminal_revision', 'crmp', 'transfer_criminal', 'criminal_reference', 'contempt_case',
		'election_petition', 'tax_case', 'company_petition', 'arbitration_application',
		'arbitration_request', 'arbitration_appeal', 'misc_petition', 'civil_reference',
		'contempt', 'caveat', 'affidavit', 'vakalatnama'
	];
	const PAGE = {
		bail: 'Bail.html', abail: 'Anticipatory_Bail.html', wps: 'WPS.html',
		wpc: 'WPC.html', pil: 'PIL.html', general: 'Blank.html'
	};
	const LABEL = {
		bail: 'Bail application', abail: 'Anticipatory bail', wps: 'Writ petition (Service)',
		wpc: 'Writ petition (Civil)', pil: 'Public interest litigation', general: 'Blank / other',
		second_appeal: 'Second appeal (S.A.)', whc: 'Writ petition (Habeas Corpus)',
		wpl: 'Writ petition (Labour)', wpt: 'Writ petition (Tax)', wpa227: 'Writ petition (Article 227)',
		wpcr: 'Writ petition (Criminal)', writ_appeal: 'Writ appeal', first_appeal: 'First appeal (F.A.)',
		first_appeal_misc: 'First appeal (Misc.)', first_appeal_mat: 'First appeal (Matrimonial)',
		misc_appeal: 'Miscellaneous appeal (M.A.)', mac: 'Compensation appeal (M.A.C.)',
		civil_revision: 'Civil revision (C.R.)', review_petition: 'Review petition',
		transfer_civil: 'Transfer petition (Civil)', transfer_criminal: 'Transfer petition (Criminal)',
		criminal_appeal: 'Criminal appeal (Cr.A.)', acquittal_appeal: 'Acquittal appeal',
		criminal_reference: 'Criminal reference', contempt_case: 'Contempt case',
		election_petition: 'Election petition', tax_case: 'Tax case', company_petition: 'Company petition',
		arbitration_application: 'Arbitration application', arbitration_request: 'Arbitration request',
		arbitration_appeal: 'Arbitration appeal', misc_petition: 'Miscellaneous petition',
		civil_reference: 'Civil reference', condonation: 'Condonation of delay',
		interim: 'Interim application', mcc: 'M.C.C. restoration',
		bail_objection: 'Bail objection', covering_memo: 'Covering memo',
		criminal_revision: 'Criminal revision', crmp: 'Criminal miscellaneous petition',
		contempt: 'Contempt petition', caveat: 'Caveat application',
		affidavit: 'Affidavit', vakalatnama: 'Vakalatnama'
	};
	Object.keys(LABEL).forEach(type => {
		if (!PAGE[type]) PAGE[type] = 'Blank.html?type=' + encodeURIComponent(type);
	});

	let cache = [];
	let csrf = null;
	let migrationWarnings = [];

	async function request(url, options = {}) {
		const method = (options.method || 'GET').toUpperCase();
		const headers = new Headers(options.headers || {});
		if (options.body && !(options.body instanceof FormData)) {
			headers.set('Content-Type', 'application/json');
		}
		if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
			if (!csrf) throw new Error('Security token is not ready. Reload the library and try again.');
			headers.set(csrf.headerName, csrf.token);
		}

		const response = await fetch(url, {
			...options,
			method,
			headers,
			credentials: 'same-origin'
		});
		if (response.redirected) throw new Error('Your sign-in session expired. Sign in again.');
		if (!response.ok) {
			let detail = '';
			try {
				const problem = await response.json();
				detail = problem.detail || '';
			} catch {
				detail = '';
			}
			throw new Error(detail || `The server returned error ${response.status}.`);
		}
		if (response.status === 204) return null;
		return response.json();
	}

	async function initialize() {
		csrf = await fetch('/api/csrf', { credentials: 'same-origin' }).then(async response => {
			if (!response.ok) throw new Error('Could not establish a secure app session.');
			return response.json();
		});
		cache = await request('/api/drafts');
		const logoutToken = document.getElementById('logoutCsrf');
		if (logoutToken) logoutToken.value = csrf.token;
		return true;
	}

	const ready = initialize();
	return {
		TYPES,
		PAGE,
		LABEL,
		ready,
		get migrationWarnings() { return migrationWarnings.slice(); },
		list: type => cache.filter(record => record.type === type)
			.sort((left, right) => (right.updated || 0) - (left.updated || 0)),
		get: (type, id) => cache.find(record => record.type === type && record.id === id) || null,
		async put(record) {
			await ready;
			if (!record || !record.id || !TYPES.includes(record.type)) {
				throw new Error('Cannot save a draft with an invalid document type.');
			}
			const saved = await request('/api/drafts/' + encodeURIComponent(record.id), {
				method: 'PUT',
				body: JSON.stringify(record)
			});
			const index = cache.findIndex(item => item.id === saved.id);
			if (index < 0) cache.unshift(saved);
			else cache[index] = saved;
			return saved;
		},
		async del(type, id) {
			await ready;
			await request('/api/drafts/' + encodeURIComponent(id), { method: 'DELETE' });
			cache = cache.filter(record => !(record.type === type && record.id === id));
		},
		all: () => cache.slice(),
		newId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
		defaultName: type => LABEL[type] + ' – ' + new Date().toLocaleDateString('en-GB'),
		csrf: async () => {
			await ready;
			return csrf;
		},
		refresh: async () => {
			await ready;
			cache = await request('/api/drafts');
			return cache.slice();
		},
		migrate: () => ready
	};
})();
