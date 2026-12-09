export const SITE_ORIGIN = "https://www.smartfiletools.app";
export const UTM = (medium: string) => `utm_source=chrome_extension&utm_medium=${medium}`;
/** Largest image the OCR page accepts (stored in session storage, which holds 10 MB in total). */
export const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
