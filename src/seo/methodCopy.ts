import type { SeoLanguage } from './routes';

export const methodCopy = {
  de: {
    heading: 'Unterrichtsserien planen',
    intro: 'Mit SeriesCreator gliedern Lernende ein Thema als fiktive Streaming-Serie. Sie wählen Perspektiven, begründen die Reihenfolge der Episoden und dokumentieren Quellen und Reflexion.',
    steps: ['Thema und Leitfrage festlegen', 'Staffeln und Episoden mit fachlichen Inhalten ausarbeiten', 'Ergebnis präsentieren und als Projektdatei sichern'],
    start: 'Im Editor starten', examples: 'Schulprojekte ansehen', educators: 'Hinweise für Lehrkräfte',
  },
  en: {
    heading: 'Plan classroom series',
    intro: 'With SeriesCreator, learners structure a topic as a fictional streaming series. They choose perspectives, explain the order of episodes, and document sources and reflection.',
    steps: ['Choose a topic and guiding question', 'Develop seasons and episodes with subject content', 'Present the result and save the project file'],
    start: 'Start in the editor', examples: 'Explore classroom projects', educators: 'Information for educators',
  },
  fr: {
    heading: 'Concevoir des séries pour la classe',
    intro: 'Avec SeriesCreator, les élèves structurent un sujet comme une série fictive. Ils choisissent des perspectives, justifient l’ordre des épisodes et consignent leurs sources et leur réflexion.',
    steps: ['Choisir un sujet et une question directrice', 'Développer les saisons et épisodes avec des contenus disciplinaires', 'Présenter le résultat et enregistrer le fichier du projet'],
    start: 'Ouvrir l’éditeur', examples: 'Voir les projets de classe', educators: 'Informations pour les enseignants',
  },
  es: {
    heading: 'Planifica series para clase',
    intro: 'Con SeriesCreator, el alumnado organiza un tema como una serie ficticia. Elige perspectivas, justifica el orden de los episodios y documenta las fuentes y la reflexión.',
    steps: ['Elegir un tema y una pregunta guía', 'Desarrollar temporadas y episodios con contenido curricular', 'Presentar el resultado y guardar el archivo del proyecto'],
    start: 'Empezar en el editor', examples: 'Ver proyectos escolares', educators: 'Información para docentes',
  },
  nl: {
    heading: 'Plan series voor de klas',
    intro: 'Met SeriesCreator structureren leerlingen een onderwerp als fictieve serie. Ze kiezen perspectieven, onderbouwen de volgorde van afleveringen en leggen bronnen en reflectie vast.',
    steps: ['Kies een onderwerp en een hoofdvraag', 'Werk seizoenen en afleveringen uit met vakinhoud', 'Presenteer het resultaat en sla het projectbestand op'],
    start: 'Begin in de editor', examples: 'Bekijk schoolprojecten', educators: 'Informatie voor docenten',
  },
} as const satisfies Record<SeoLanguage, { heading: string; intro: string; steps: readonly string[]; start: string; examples: string; educators: string }>;
