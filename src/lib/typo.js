/**
 * French typography: a non-breaking space before ? ! : ; » and after «,
 * so a question mark never ends up alone on a new line. Applied to the
 * texts Kisha writes in the admin space as well as to the starter content.
 */
export function typo(texte) {
  if (typeof texte !== 'string') return texte;
  return texte.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ');
}
