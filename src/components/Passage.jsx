import { Fragment } from 'react';

/** Bible references ("Jean 13:1-17 ; Matthieu 6:1-4"), each kept on one line. */
export default function Passage({ texte }) {
  if (typeof texte !== 'string') return texte;
  return texte.split(' ; ').map((reference, i) => (
    <Fragment key={i}>
      {i > 0 && ' ; '}
      <span className="reference">{reference}</span>
    </Fragment>
  ));
}
