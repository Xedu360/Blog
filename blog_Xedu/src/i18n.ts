export type Language = 'es' | 'en';

const languageStorageKey = 'xedu-language';

export function getCurrentLanguage(): Language {
	const storedLanguage = window.localStorage.getItem(languageStorageKey);
	if (storedLanguage === 'es' || storedLanguage === 'en') return storedLanguage;
	return document.documentElement.lang === 'en' ? 'en' : 'es';
}

function translatePage(language: Language) {
	document.documentElement.lang = language;

	document.querySelectorAll<HTMLElement>('[data-i18n-es][data-i18n-en]').forEach((element) => {
		element.textContent = element.getAttribute(`data-i18n-${language}`) ?? '';
	});

	const localizedAttributes = ['aria-label', 'alt', 'content', 'placeholder', 'title', 'href'];
	localizedAttributes.forEach((attribute) => {
		document
			.querySelectorAll<Element>(`[data-i18n-${attribute}-es][data-i18n-${attribute}-en]`)
			.forEach((element) => {
				const value = element.getAttribute(`data-i18n-${attribute}-${language}`);
				if (value !== null) element.setAttribute(attribute, value);
			});
	});

	document.querySelectorAll<HTMLImageElement>('img[data-i18n-src-es][data-i18n-src-en]').forEach((element) => {
		const value = element.getAttribute(`data-i18n-src-${language}`);
		if (value !== null) element.setAttribute('src', value);
	});

	document.querySelectorAll<HTMLElement>('[data-cv-language]').forEach((element) => {
		element.hidden = element.dataset.cvLanguage !== language;
	});

	document.querySelectorAll<HTMLElement>('[data-i18n-date][datetime]').forEach((element) => {
		const dateValue = element.getAttribute('datetime');
		if (!dateValue) return;

		const date = new Date(dateValue);
		if (Number.isNaN(date.valueOf())) return;

		element.textContent = new Intl.DateTimeFormat(language === 'es' ? 'es-ES' : 'en-GB', {
			day: '2-digit',
			month: 'short',
			year: 'numeric',
		})
			.format(date)
			.replace(/\.$/, '');
	});

	document.querySelectorAll<HTMLButtonElement>('[data-language]').forEach((button) => {
		button.setAttribute('aria-pressed', String(button.dataset.language === language));
	});
}

export function initializeLanguageSwitcher() {
	document.addEventListener('site:translate', () => translatePage(getCurrentLanguage()));

	const storedLanguage = window.localStorage.getItem(languageStorageKey);
	const initialLanguage: Language = storedLanguage === 'en' ? 'en' : 'es';
	translatePage(initialLanguage);

	document.querySelectorAll<HTMLButtonElement>('[data-language]').forEach((button) => {
		button.addEventListener('click', () => {
			const language = button.dataset.language;
			if (language !== 'es' && language !== 'en') {
				throw new Error(`Unsupported language: ${language}`);
			}

			window.localStorage.setItem(languageStorageKey, language);
			translatePage(language);
			document.dispatchEvent(
				new CustomEvent('site:languagechange', { detail: { language } }),
			);
		});
	});
}
