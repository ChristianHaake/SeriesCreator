import { useTranslation } from '../i18n';
import { methodCopy } from '../seo/methodCopy';
import { localizedPath } from '../seo/routes';

export function MethodIntro() {
  const { locale } = useTranslation();
  const copy = methodCopy[locale];

  return (
    <section className="method-intro" aria-labelledby="method-intro-title">
      <h2 id="method-intro-title">{copy.heading}</h2>
      <p>{copy.intro}</p>
      <ol>{copy.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <nav aria-label={copy.heading}>
        <a href="#editor-panel">{copy.start}</a>
        <a href={localizedPath('/beispiele', locale)}>{copy.examples}</a>
        <a href={localizedPath('/lehrkraefte', locale)}>{copy.educators}</a>
      </nav>
    </section>
  );
}
