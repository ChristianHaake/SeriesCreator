export type SeoLocale = 'de' | 'en' | 'fr' | 'es' | 'nl';

export type SeoPath =
  | '/'
  | '/beispiele'
  | '/hilfe'
  | '/kontakt'
  | '/ueber'
  | '/lehrkraefte'
  | '/verantwortungsvoll'
  | '/unterstuetzung'
  | '/nutzungsbedingungen'
  | '/datenschutz'
  | '/impressum';

export type SeoPageMetadata = {
  title: string;
  description: string;
  /** Short introduction shown on the app's public home route. */
  intro?: string;
};

export const seoMetadata = {
  de: {
    '/': {
      title: 'SeriesCreator – Unterrichtsserien planen',
      description: 'Plane Unterrichtsthemen als fiktive Serien mit Staffeln, Episoden, Quellen und Präsentation direkt im Browser.',
      intro: 'Strukturiere Unterrichtsthemen als fiktive Streaming-Serie mit Staffeln, Episoden, Quellen und Reflexion.',
    },
    '/beispiele': {
      title: 'Schulprojekt-Beispiele · SeriesCreator',
      description: 'Sieh vollständige Schulprojekte zu Klima und Weimarer Republik in fünf Sprachen mit Episoden und Medieninhalten.',
    },
    '/hilfe': {
      title: 'Hilfe und Anleitung · SeriesCreator',
      description: 'Erfahre, wie du Staffeln und Episoden planst, Beispiele lädst, Projekte speicherst und Präsentationen exportierst.',
    },
    '/kontakt': {
      title: 'Kontakt und Feedback · SeriesCreator',
      description: 'Kontakt per E-Mail, Rückmeldeformulare für Fehler und Funktionswünsche sowie verifizierte Profile zu SeriesCreator.',
    },
    '/ueber': {
      title: 'Über SeriesCreator',
      description: 'Lies, wie SeriesCreator Unterrichtsinhalte als fiktive Serienprojekte mit Quellen und Reflexion strukturiert.',
    },
    '/lehrkraefte': {
      title: 'Hinweise für Lehrkräfte · SeriesCreator',
      description: 'Finde Unterrichtsszenarien, didaktische Hinweise und rechtliche Informationen zum Einsatz von SeriesCreator.',
    },
    '/verantwortungsvoll': {
      title: 'Verantwortungsvoller Einsatz · SeriesCreator',
      description: 'Hinweise zu Fiktion, sensiblen Themen, Bildrechten und Datenschutz bei Serienprojekten im Unterricht.',
    },
    '/unterstuetzung': {
      title: 'SeriesCreator unterstützen',
      description: 'Erfahre, wofür freiwillige Beiträge zum Betrieb und zur Wartung von SeriesCreator verwendet werden.',
    },
    '/nutzungsbedingungen': {
      title: 'Nutzungsbedingungen · SeriesCreator',
      description: 'Lies den Bildungszweck von SeriesCreator und die Verantwortung für Projektinhalte, Bilder und Exporte.',
    },
    '/datenschutz': {
      title: 'Datenschutz · SeriesCreator',
      description: 'Informiere dich über lokale Verarbeitung, Browser-Speicherung, Exporte und technische Daten beim Websitebesuch.',
    },
    '/impressum': {
      title: 'Impressum · SeriesCreator',
      description: 'Anbieterangaben und redaktionell verantwortliche Person für SeriesCreator.',
    },
  },
  en: {
    '/': {
      title: 'SeriesCreator – Plan classroom series',
      description: 'Plan classroom topics as fictional series with seasons, episodes, sources, and presentations in your browser.',
      intro: 'Structure classroom topics as fictional streaming series with seasons, episodes, sources, and reflection.',
    },
    '/beispiele': {
      title: 'Classroom project examples · SeriesCreator',
      description: 'Explore complete classroom projects about climate and the Weimar Republic, with episodes and media in five languages.',
    },
    '/hilfe': {
      title: 'Help and guide · SeriesCreator',
      description: 'Learn to plan seasons and episodes, load examples, save projects, and export presentations.',
    },
    '/kontakt': {
      title: 'Contact and feedback · SeriesCreator',
      description: 'Email contact, bug and feature feedback forms, and verified social profiles for SeriesCreator.',
    },
    '/ueber': {
      title: 'About SeriesCreator',
      description: 'Learn how SeriesCreator structures classroom topics as fictional series projects with sources and reflection.',
    },
    '/lehrkraefte': {
      title: 'Information for educators · SeriesCreator',
      description: 'Find classroom scenarios, teaching guidance, and legal information about using SeriesCreator.',
    },
    '/verantwortungsvoll': {
      title: 'Responsible use · SeriesCreator',
      description: 'Guidance on fictional settings, sensitive topics, image rights, and privacy in classroom series projects.',
    },
    '/unterstuetzung': {
      title: 'Support SeriesCreator',
      description: 'Learn how voluntary contributions help run and maintain SeriesCreator.',
    },
    '/nutzungsbedingungen': {
      title: 'Terms of use · SeriesCreator',
      description: 'Read about SeriesCreator’s educational purpose and user responsibility for project content, images, and exports.',
    },
    '/datenschutz': {
      title: 'Privacy · SeriesCreator',
      description: 'Read about local processing, browser storage, exports, and technical data collected during site visits.',
    },
    '/impressum': {
      title: 'Legal notice · SeriesCreator',
      description: 'Provider details and editorial responsibility for SeriesCreator.',
    },
  },
  fr: {
    '/': {
      title: 'SeriesCreator – Concevoir des séries pour la classe',
      description: 'Concevez dans votre navigateur des séries fictives pour la classe, avec saisons, épisodes, sources et présentation.',
      intro: 'Structurez des sujets de classe sous forme de séries fictives avec saisons, épisodes, sources et réflexion.',
    },
    '/beispiele': {
      title: 'Exemples de projets de classe · SeriesCreator',
      description: 'Découvrez des projets complets sur le climat et la République de Weimar, avec épisodes et médias en cinq langues.',
    },
    '/hilfe': {
      title: 'Aide et mode d’emploi · SeriesCreator',
      description: 'Apprenez à organiser saisons et épisodes, charger des exemples, enregistrer des projets et exporter des présentations.',
    },
    '/kontakt': {
      title: 'Contact et retours · SeriesCreator',
      description: 'Contact par e-mail, formulaires de signalement et de suggestion ainsi que profils vérifiés pour SeriesCreator.',
    },
    '/ueber': {
      title: 'À propos de SeriesCreator',
      description: 'Découvrez comment SeriesCreator structure des sujets de classe en projets de séries fictives avec sources et réflexion.',
    },
    '/lehrkraefte': {
      title: 'Informations pour les enseignants · SeriesCreator',
      description: 'Consultez des scénarios de classe, des conseils pédagogiques et des informations juridiques sur SeriesCreator.',
    },
    '/verantwortungsvoll': {
      title: 'Utilisation responsable · SeriesCreator',
      description: 'Conseils sur la fiction, les sujets sensibles, les droits sur les images et la vie privée dans les projets de classe.',
    },
    '/unterstuetzung': {
      title: 'Soutenir SeriesCreator',
      description: 'Découvrez comment les contributions volontaires soutiennent le fonctionnement et la maintenance de SeriesCreator.',
    },
    '/nutzungsbedingungen': {
      title: 'Conditions d’utilisation · SeriesCreator',
      description: 'Consultez la finalité pédagogique de SeriesCreator et la responsabilité des utilisateurs pour les contenus et exports.',
    },
    '/datenschutz': {
      title: 'Confidentialité · SeriesCreator',
      description: 'Informations sur le traitement local, le stockage dans le navigateur, les exports et les données techniques de visite.',
    },
    '/impressum': {
      title: 'Mentions légales · SeriesCreator',
      description: 'Coordonnées de l’éditeur et responsabilité éditoriale de SeriesCreator.',
    },
  },
  es: {
    '/': {
      title: 'SeriesCreator – Planifica series para clase',
      description: 'Planifica temas de clase como series ficticias con temporadas, episodios, fuentes y presentaciones desde el navegador.',
      intro: 'Organiza temas de clase como series ficticias con temporadas, episodios, fuentes y reflexión.',
    },
    '/beispiele': {
      title: 'Ejemplos de proyectos escolares · SeriesCreator',
      description: 'Explora proyectos escolares completos sobre clima y la República de Weimar, con episodios y recursos en cinco idiomas.',
    },
    '/hilfe': {
      title: 'Ayuda y guía · SeriesCreator',
      description: 'Aprende a planificar temporadas y episodios, cargar ejemplos, guardar proyectos y exportar presentaciones.',
    },
    '/kontakt': {
      title: 'Contacto y comentarios · SeriesCreator',
      description: 'Contacto por correo electrónico, formularios para errores y sugerencias y perfiles verificados de SeriesCreator.',
    },
    '/ueber': {
      title: 'Acerca de SeriesCreator',
      description: 'Conoce cómo SeriesCreator organiza temas de clase como proyectos de series ficticias con fuentes y reflexión.',
    },
    '/lehrkraefte': {
      title: 'Información para docentes · SeriesCreator',
      description: 'Consulta propuestas para el aula, orientaciones didácticas e información legal sobre el uso de SeriesCreator.',
    },
    '/verantwortungsvoll': {
      title: 'Uso responsable · SeriesCreator',
      description: 'Orientaciones sobre ficción, temas sensibles, derechos de imagen y privacidad en proyectos escolares de series.',
    },
    '/unterstuetzung': {
      title: 'Apoya SeriesCreator',
      description: 'Descubre cómo las contribuciones voluntarias ayudan a mantener SeriesCreator y su sitio web.',
    },
    '/nutzungsbedingungen': {
      title: 'Condiciones de uso · SeriesCreator',
      description: 'Lee el propósito educativo de SeriesCreator y la responsabilidad sobre contenidos, imágenes y archivos exportados.',
    },
    '/datenschutz': {
      title: 'Privacidad · SeriesCreator',
      description: 'Información sobre el procesamiento local, el almacenamiento del navegador, las exportaciones y los datos técnicos de visita.',
    },
    '/impressum': {
      title: 'Aviso legal · SeriesCreator',
      description: 'Datos del proveedor y responsabilidad editorial de SeriesCreator.',
    },
  },
  nl: {
    '/': {
      title: 'SeriesCreator – Plan series voor de klas',
      description: 'Plan lesthema’s als fictieve series met seizoenen, afleveringen, bronnen en presentaties in je browser.',
      intro: 'Structureer lesthema’s als fictieve series met seizoenen, afleveringen, bronnen en reflectie.',
    },
    '/beispiele': {
      title: 'Voorbeelden van schoolprojecten · SeriesCreator',
      description: 'Bekijk complete schoolprojecten over klimaat en de Weimarrepubliek, met afleveringen en media in vijf talen.',
    },
    '/hilfe': {
      title: 'Hulp en handleiding · SeriesCreator',
      description: 'Leer seizoenen en afleveringen plannen, voorbeelden laden, projecten opslaan en presentaties exporteren.',
    },
    '/kontakt': {
      title: 'Contact en feedback · SeriesCreator',
      description: 'E-mailcontact, formulieren voor foutmeldingen en functievoorstellen en geverifieerde profielen voor SeriesCreator.',
    },
    '/ueber': {
      title: 'Over SeriesCreator',
      description: 'Lees hoe SeriesCreator lesthema’s structureert als fictieve serieprojecten met bronnen en reflectie.',
    },
    '/lehrkraefte': {
      title: 'Informatie voor docenten · SeriesCreator',
      description: 'Bekijk lesscenario’s, didactische aanwijzingen en juridische informatie over het gebruik van SeriesCreator.',
    },
    '/verantwortungsvoll': {
      title: 'Verantwoord gebruik · SeriesCreator',
      description: 'Aanwijzingen over fictie, gevoelige onderwerpen, beeldrechten en privacy bij serieprojecten in de klas.',
    },
    '/unterstuetzung': {
      title: 'Steun SeriesCreator',
      description: 'Lees hoe vrijwillige bijdragen helpen bij het beheer en onderhoud van SeriesCreator.',
    },
    '/nutzungsbedingungen': {
      title: 'Gebruiksvoorwaarden · SeriesCreator',
      description: 'Lees over het onderwijsdoel van SeriesCreator en verantwoordelijkheid voor projectinhoud, afbeeldingen en exports.',
    },
    '/datenschutz': {
      title: 'Privacy · SeriesCreator',
      description: 'Informatie over lokale verwerking, browseropslag, exports en technische gegevens tijdens websitebezoek.',
    },
    '/impressum': {
      title: 'Colofon · SeriesCreator',
      description: 'Gegevens van de aanbieder en redactionele verantwoordelijkheid voor SeriesCreator.',
    },
  },
} as const satisfies Record<SeoLocale, Record<SeoPath, SeoPageMetadata>>;

export function getSeoMetadata(locale: SeoLocale, path: SeoPath): SeoPageMetadata {
  return seoMetadata[locale][path];
}
