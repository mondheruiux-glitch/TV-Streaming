/** The website that the codes open. Set VITE_SITE_URL when the channel's own address is ready. */
const SITE: string = import.meta.env.VITE_SITE_URL ?? 'https://ic-streaming.wasmer.app';

/** Where the sign-in functions live. Empty until the channel's Firebase project has them: then the TV cannot sign in. */
export const SIGN_IN_SERVER: string = import.meta.env.VITE_SIGN_IN_SERVER ?? '';
// While developing, a stand-in page plays the part of the website.
const TV_PAGE: string = import.meta.env.VITE_TV_PAGE ? window.location.origin + import.meta.env.VITE_TV_PAGE : `${SITE}/`;
export const tvLink = (code: string, isNew: boolean) => `${TV_PAGE}#tv/${code}${isNew ? '/new' : ''}`;
export const TV_PAGE_NAME = `${TV_PAGE.replace(/^https?:\/\//, '')}#tv`;

export const SITE_NAME = SITE.replace(/^https?:\/\//, '');
export const LINKS = {
  signin: `${SITE}/#signin`,
  signup: `${SITE}/#signup`,
  donate: `${SITE}/#donate`,
  // The website shows the account on its sign-in page once someone is signed in.
  account: `${SITE}/#signin`,
};
