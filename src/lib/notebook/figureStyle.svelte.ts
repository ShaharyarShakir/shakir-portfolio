/** One drawing style for every figure on the page, remembered for each visitor. */
export const figureStyle = $state({ comic: true });

export function loadFigureStyle() {
	try {
		figureStyle.comic = localStorage.getItem('figure-style') !== 'pencil';
	} catch {
		// Blocked storage: keep the default.
	}
}

export function toggleFigureStyle() {
	figureStyle.comic = !figureStyle.comic;
	try {
		localStorage.setItem('figure-style', figureStyle.comic ? 'comic' : 'pencil');
	} catch {
		// Without storage the pick lasts until the page is left.
	}
}
