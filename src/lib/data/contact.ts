/** The only place contact details and the site address are written. Import from here. */
const githubUser = 'ShaharyarShakir';
const linkedinUser = 'shaharyar-shakir-3674a027b';
const whatsappNumber = '923326724511';

export const contact = {
	email: 'shakirshaharyar125@gmail.com',
	githubUser,
	github: `https://github.com/${githubUser}`,
	linkedinUser,
	linkedin: `https://linkedin.com/in/${linkedinUser}`,
	x: `https://x.com/${githubUser}`,
	whatsappLabel: `+${whatsappNumber.slice(0, 2)} ${whatsappNumber.slice(2, 5)} ${whatsappNumber.slice(5)}`,
	whatsapp: `https://wa.me/${whatsappNumber}`,
};

/** Used for canonical links, RSS and the sitemap. static/robots.txt repeats it. */
export const SITE_URL = 'https://portfolio.shaharyarshakir.workers.dev';
