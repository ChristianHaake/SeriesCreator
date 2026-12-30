import { Coffee, ExternalLink } from 'lucide-react';
import type { Language } from '../i18n';
import {
  BUY_ME_A_COFFEE_URL,
  CONTACT_EMAIL,
  CONTACT_MAILTO,
  CREATOR_ERROR_FORM_URL,
  CREATOR_FEATURE_FORM_URL,
} from './feedbackLinks';

const copy = {
  de: {
    title: 'Unterstützen',
    heading: 'Wenn dir die App hilft, spendier mir einen Kaffee',
    coffee: 'Kaffee spendieren',
    external:
      'Der Link öffnet Buy Me a Coffee in einem neuen Tab. Erst dort wird eine Verbindung zum Anbieter hergestellt; diese Seite lädt kein Spenden-Widget.',
    description:
      'SeriesCreator bleibt kostenlos und ohne Konto nutzbar; freiwillige Beiträge schalten keine zusätzlichen Funktionen frei. Ich pflege die App, behebe Fehler und teste sie für verschiedene Browser und barrierearme Bedienung. Ein Kaffee unterstützt diese Arbeit freiwillig.',
    otherTitle: 'Auch ohne Geld helfen',
    otherDescription:
      'Ein Fehlerbericht oder eine Idee hilft mir ebenfalls, SeriesCreator zu verbessern. Gib dort keine Projektinhalte oder personenbezogenen Daten aus Schulprojekten ein.',
    report: 'Fehler melden',
    suggest: 'Funktion vorschlagen',
    contact: 'Für andere Fragen:',
  },
  en: {
    title: 'Support',
    heading: 'If the app helps you, buy me a coffee',
    coffee: 'Buy me a coffee',
    external:
      'This link opens Buy Me a Coffee in a new tab. The provider is contacted only then; this page loads no donation widget.',
    description:
      'SeriesCreator stays free to use without an account; voluntary contributions do not unlock additional features. I maintain the app, fix bugs, and test it across browsers and for accessible use. A coffee supports this work voluntarily.',
    otherTitle: 'Help without paying',
    otherDescription:
      'A bug report or an idea also helps me improve SeriesCreator. Do not include classroom project content or personal student data.',
    report: 'Report an error',
    suggest: 'Suggest a feature',
    contact: 'For other questions:',
  },
  fr: {
    title: 'Soutenir',
    heading: 'Si l’application vous aide, offrez-moi un café',
    coffee: 'Offrir un café',
    external:
      'Ce lien ouvre Buy Me a Coffee dans un nouvel onglet. Le fournisseur n’est contacté qu’à ce moment-là ; cette page ne charge aucun widget de don.',
    description:
      'SeriesCreator reste gratuit et accessible sans compte ; les contributions facultatives ne débloquent aucune fonctionnalité supplémentaire. J’entretiens l’application, corrige les bugs et la teste sur différents navigateurs ainsi que pour l’accessibilité. Un café soutient librement ce travail.',
    otherTitle: 'Aider sans payer',
    otherDescription:
      'Un signalement de bug ou une idée m’aide aussi à améliorer SeriesCreator. N’y saisissez ni contenu de projet ni données personnelles provenant de projets scolaires.',
    report: 'Signaler une erreur',
    suggest: 'Proposer une fonctionnalité',
    contact: 'Pour toute autre question :',
  },
  es: {
    title: 'Apoyar',
    heading: 'Si la aplicación te ayuda, invítame a un café',
    coffee: 'Invitar a un café',
    external:
      'Este enlace abre Buy Me a Coffee en una pestaña nueva. El proveedor solo recibe una conexión entonces; esta página no carga ningún widget de donación.',
    description:
      'SeriesCreator sigue siendo gratuita y se puede usar sin cuenta; las aportaciones voluntarias no desbloquean funciones adicionales. Mantengo la aplicación, corrijo errores y la pruebo en distintos navegadores y para un uso accesible. Un café apoya este trabajo de forma voluntaria.',
    otherTitle: 'Ayudar sin pagar',
    otherDescription:
      'Un informe de error o una idea también me ayuda a mejorar SeriesCreator. No incluyas contenido del proyecto ni datos personales de proyectos escolares.',
    report: 'Informar de un error',
    suggest: 'Sugerir una función',
    contact: 'Para otras preguntas:',
  },
  nl: {
    title: 'Steunen',
    heading: 'Als de app je helpt, trakteer me op een koffie',
    coffee: 'Trakteer op koffie',
    external:
      'Deze link opent Buy Me a Coffee in een nieuw tabblad. De aanbieder wordt pas dan benaderd; deze pagina laadt geen donatiewidget.',
    description:
      'SeriesCreator blijft gratis en zonder account te gebruiken; vrijwillige bijdragen geven geen toegang tot extra functies. Ik onderhoud de app, los fouten op en test hem in verschillende browsers en op toegankelijke bediening. Met een koffie steun je dit werk vrijwillig.',
    otherTitle: 'Helpen zonder te betalen',
    otherDescription:
      'Een foutmelding of idee helpt me ook om SeriesCreator te verbeteren. Vul daar geen projectinhoud of persoonsgegevens uit schoolprojecten in.',
    report: 'Een fout melden',
    suggest: 'Een functie voorstellen',
    contact: 'Voor andere vragen:',
  },
} as const;

export function SupportPage({ locale }: { locale: Language }) {
  const c = copy[locale];

  return (
    <article className="markdown-page support-page__article">
      <div className="support-page__hero">
        <Coffee className="support-page__icon" aria-hidden="true" size={28} />
        <h1 id="content-title" tabIndex={-1}>{c.title}</h1>
        <h2>{c.heading}</h2>
        <a
          className="support-page__action"
          href={BUY_ME_A_COFFEE_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Coffee aria-hidden="true" size={20} />
          <span>{c.coffee}</span>
          <ExternalLink aria-hidden="true" size={16} />
        </a>
        <p className="support-page__external">{c.external}</p>
        <p>{c.description}</p>
      </div>
      <section className="support-page__other" aria-labelledby="support-other-title">
        <h2 id="support-other-title">{c.otherTitle}</h2>
        <p>{c.otherDescription}</p>
        <div className="support-page__links">
          <a
            href={CREATOR_ERROR_FORM_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span>{c.report}</span>
            <ExternalLink aria-hidden="true" size={16} />
          </a>
          <a
            href={CREATOR_FEATURE_FORM_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span>{c.suggest}</span>
            <ExternalLink aria-hidden="true" size={16} />
          </a>
        </div>
        <p className="support-page__contact">
          {c.contact} <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
        </p>
      </section>
    </article>
  );
}
