// The Trustpilot micro widget of Overgear: the word for the score, the score, and the Trustpilot logo, one line that links to the reviews of the shop. A component of the sublibrary:
// it depends on nothing but the logo file of Trustpilot (their brand asset, the white one, for the dark pages) and the score it is given.

/** The word Trustpilot says for a score: Excellent from 4.5, Great from 4, Average from 3, Poor from 2, Bad below. */
export const trustWord = (score) => (score >= 4.5 ? 'Excellent' : score >= 4 ? 'Great' : score >= 3 ? 'Average' : score >= 2 ? 'Poor' : 'Bad');

/** "Excellent 4.9 out of 5 [Trustpilot]": a link to the page of the shop on Trustpilot. `logo` is the address of the logo file. */
export function TrustpilotMicro({ score, href, logo, className }) {
  return (
    <a className={`og-tpilot${className ? ` ${className}` : ''}`} href={href} target="_blank" rel="noreferrer noopener" data-test-id="trustpilot">
      <strong className="og-tpilot__word">{trustWord(score)}</strong>
      <span className="og-tpilot__score">{`${score.toFixed(1)} out of 5`}</span>
      <img className="og-tpilot__logo" src={logo} alt="Trustpilot" height="20" />
    </a>
  );
}
