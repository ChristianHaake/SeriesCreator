import { ExternalLink } from 'lucide-react';
import type { Language } from '../i18n';
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO,
  CREATOR_ERROR_FORM_URL,
  CREATOR_FEATURE_FORM_URL,
} from './feedbackLinks';

const profiles = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/christianhaake/',
    path: 'M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/_haake/',
    path: 'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z',
  },
  {
    name: 'Threads',
    href: 'https://www.threads.com/@_haake',
    path: 'M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32l-1.757-1.18c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221Z',
  },
] as const;

const copy = {
  de: {
    title: 'Kontakt',
    intro:
      'SeriesCreator ist ein kostenloses haak3-Projekt für schulische Serienprojekte. Hier erreichst du uns bei Fragen, Fehlerberichten und Ideen.',
    emailHeading: 'Allgemeine Fragen & Datenschutz',
    emailNote:
      'SeriesCreator verarbeitet alle Eingaben lokal im Browser. Bitte hänge keine privaten Projektinhalte oder personenbezogenen Daten von Lernenden an.',
    feedbackHeading: 'Feedback & Fehlermeldungen',
    feedbackNote:
      'Für Fehlerberichte (bitte Browser und Schritte zur Reproduktion angeben) und Funktionswünsche nutze direkt die Formulare:',
    report: 'Fehler melden',
    suggest: 'Funktion vorschlagen',
    socialHeading: 'Profile',
    socialNote:
      'Externe Profile von Christian Haake öffnen sich erst nach dem Anklicken in einem neuen Tab:',
  },
  en: {
    title: 'Contact',
    intro:
      'SeriesCreator is a free haak3 project for classroom series projects. Reach out here with questions, bug reports, and ideas.',
    emailHeading: 'General & privacy enquiries',
    emailNote:
      'SeriesCreator processes all input locally in your browser. Please do not attach private project content or personal student data.',
    feedbackHeading: 'Feedback & bug reports',
    feedbackNote:
      'For bug reports (please include your browser and steps to reproduce) and feature requests, use the forms directly:',
    report: 'Report an error',
    suggest: 'Suggest a feature',
    socialHeading: 'Profiles',
    socialNote:
      'External profiles of Christian Haake open in a new tab only when selected:',
  },
  fr: {
    title: 'Contact',
    intro:
      'SeriesCreator est un projet haak3 gratuit pour les projets de séries scolaires. Vous pouvez nous contacter ici pour toute question, signalement de bug ou idée.',
    emailHeading: 'Questions générales et confidentialité',
    emailNote:
      'SeriesCreator traite toutes les saisies localement dans votre navigateur. Merci de ne pas joindre de contenus de projet privés ni de données personnelles d’élèves.',
    feedbackHeading: 'Retours et signalements',
    feedbackNote:
      'Pour signaler un bug (merci d’indiquer votre navigateur et les étapes pour le reproduire) ou proposer une fonctionnalité, utilisez directement les formulaires :',
    report: 'Signaler une erreur',
    suggest: 'Proposer une fonctionnalité',
    socialHeading: 'Profils',
    socialNote:
      'Les profils externes de Christian Haake s’ouvrent dans un nouvel onglet uniquement après activation :',
  },
  es: {
    title: 'Contacto',
    intro:
      'SeriesCreator es un proyecto gratuito de haak3 para proyectos escolares en formato de serie. Aquí puedes contactarnos para preguntas, informes de errores e ideas.',
    emailHeading: 'Consultas generales y privacidad',
    emailNote:
      'SeriesCreator procesa todos los datos localmente en tu navegador. Por favor, no adjuntes contenido privado del proyecto ni datos personales del alumnado.',
    feedbackHeading: 'Comentarios e informes de errores',
    feedbackNote:
      'Para informar de errores (indica tu navegador y los pasos para reproducirlos) y sugerir funciones, utiliza directamente los formularios:',
    report: 'Informar de un error',
    suggest: 'Sugerir una función',
    socialHeading: 'Perfiles',
    socialNote:
      'Los perfiles externos de Christian Haake solo se abren en una pestaña nueva al seleccionarlos:',
  },
  nl: {
    title: 'Contact',
    intro:
      'SeriesCreator is een gratis haak3-project voor schoolprojecten in serievorm. Neem hier contact op voor vragen, foutmeldingen en ideeën.',
    emailHeading: 'Algemene vragen & privacy',
    emailNote:
      'SeriesCreator verwerkt alle invoer lokaal in je browser. Voeg geen privé-projectinhoud of persoonsgegevens van leerlingen toe.',
    feedbackHeading: 'Feedback & foutmeldingen',
    feedbackNote:
      'Gebruik voor foutmeldingen (vermeld je browser en de stappen om te reproduceren) en functiewensen direct de formulieren:',
    report: 'Een fout melden',
    suggest: 'Een functie voorstellen',
    socialHeading: 'Profielen',
    socialNote:
      'Externe profielen van Christian Haake worden pas geopend in een nieuw tabblad wanneer je erop klikt:',
  },
} as const;

export function ContactPage({ locale }: { locale: Language }) {
  const c = copy[locale];

  return (
    <article className="markdown-page contact-page">
      <h1 id="content-title" tabIndex={-1}>{c.title}</h1>
      <p>{c.intro}</p>
      <section aria-labelledby="contact-email-title">
        <h2 id="contact-email-title">{c.emailHeading}</h2>
        <p>
          <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
        </p>
        <p>{c.emailNote}</p>
      </section>
      <section aria-labelledby="contact-feedback-title">
        <h2 id="contact-feedback-title">{c.feedbackHeading}</h2>
        <p>{c.feedbackNote}</p>
        <div className="contact-page__pills">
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
      </section>
      <section aria-labelledby="contact-social-title">
        <h2 id="contact-social-title">{c.socialHeading}</h2>
        <p>{c.socialNote}</p>
        <ul className="contact-page__profiles">
          {profiles.map(({ name, href, path }) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d={path} />
                </svg>
                <span>{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
