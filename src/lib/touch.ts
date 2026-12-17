/** Telefoon of tablet: de vinger is de voornaamste bediening. Een laptop met touchscreen telt niet mee. */
export const isTouch = () => matchMedia('(pointer: coarse)').matches
