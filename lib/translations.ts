import {
  SITE_COUNTY,
  SITE_DOMAIN,
  SITE_NAME,
  SITE_REGION,
  SOURCE_ADDRESS,
  SOURCE_DOCUMENT,
  SOURCE_EDITION,
  SOURCE_HOST,
  SOURCE_ORG,
  SOURCE_ORG_FULL,
  SOURCE_PHONE_DISPLAY,
} from '@/lib/site';

export type Locale = 'en' | 'es';

export type CatKey =
  | 'hotline' | 'shelter' | 'meal' | 'clinic' | 'mental' | 'drug'
  | 'counseling' | 'medicaid' | 'reentry' | 'utility' | 'legal'
  | 'jobs' | 'veteran' | 'lgbtq' | 'dropin' | 'food' | 'housing';

export type BadgeKey = 'free' | 'low' | 'hotline' | 'info';

export type TranslationSchema = {
  siteTitle: string;
  siteSubtitle: string;
  langToggleToEn: string;
  langToggleToEs: string;
  langToggleAria: string;
  signIn: string;
  signOut: string;
  signOutAria: string;
  emergency: string;
  emergencyPolice: string;
  emergencyCrisis: string;
  emergencySocial: string;
  emergencyShelter: string;
  emergencyDv: string;
  heroEyebrow: string;
  heroHeadlineBefore: string;
  heroHeadlineEmphasis: string;
  heroHeadlineAfter: string;
  heroSub: string;
  heroSubBold: string;
  heroSubAfter: string;
  searchPlaceholder: string;
  clearSearchAria: string;
  statsResources: string;
  statsCategories: string;
  statsAccessible: string;
  statsSpanish: string;
  filterByCategory: string;
  filterAll: string;
  location: string;
  sortByDistance: string;
  distanceNotAvailable: string;
  locationUnavailable: string;
  loadingDirectory: string;
  loadingDirectorySub: string;
  loadResourcesError: string;
  noMatchingResources: string;
  noMatchingResourcesSub: string;
  sourceCredit: string;
  callButton: string;
  getDirections: string;
  infoButton: string;
  shareButton: string;
  copiedTooltip: string;
  shareFailedTooltip: string;
  shareAria: (title: string) => string;
  priorityResource: string;
  accessibleBadge: string;
  spanishBadge: string;
  zipLabel: string;
  lastChecked: (date: string) => string;
  navDirectory: string;
  navPortal: string;
  navAbout: string;
  navMainAria: string;
  footerDataFrom: string;
  footerSource: string;
  footerVerify: string;
  footerEmergencies: string;
  footerCrisis: string;
  footerSocial: string;
  categories: Record<CatKey, string>;
  badges: Record<BadgeKey, string>;
  resultsFor: (count: number, query: string) => string;
  portalCheckingAccess: string;
  portalTitle: string;
  portalSignedOutBody: string;
  portalRequestAccess: string;
  portalPendingTitle: string;
  portalPendingBody: string;
  portalWelcome: (name: string) => string;
  portalSignedInBody: (org: string) => string;
  quickListTitle: string;
  quickListEmptySub: string;
  quickListEmptyHint: string;
  quickListSaved: (n: number) => string;
  shareAll: string;
  shareAllCopied: string;
  shareAllFailed: string;
  shareAllAria: string;
  removeFavoriteAria: (name: string) => string;
  aboutMission: string;
  aboutMissionText: string;
  aboutTeam: string;
  aboutTeamComingSoon: string;
  aboutShareTitle: string;
  aboutScanQr: string;
  aboutDownloadQr: string;
  aboutReportIssue: string;
  aboutReportIssueDesc: string;
  aboutSuggestResource: string;
  aboutSuggestResourceDesc: string;
  aboutQrSiteHost: string;
  reportModalTitle: string;
  suggestModalTitle: string;
  formResourceName: string;
  formIssueType: string;
  formIssueSelect: string;
  formWhatsWrong: string;
  formWhatsWrongPlaceholder: string;
  formEmailOptional: string;
  formYourEmail: string;
  formSubmitReport: string;
  formSubmitting: string;
  formCategoryRequired: string;
  formResourceNameRequired: string;
  formAddress: string;
  formPhone: string;
  formWebsite: string;
  formDescription: string;
  formSubmitSuggestion: string;
  formSelectCategory: string;
  formSuccess: string;
  formDone: string;
  issueWrongPhone: string;
  issueWrongAddress: string;
  issueClosed: string;
  issueWrongHours: string;
  issueOther: string;
  workingOnThis: string;
  workingOnThisContactPrefix: (name: string) => string;
  underConstruction: string;
  offlineTitle: string;
  offlineBody: string;
  offlineRetry: string;
  milesAway: string;
  lessThanPointOneMiles: string;
  footerSupplemental: string;
  closeModal: string;
  addFavorite: string;
  removeFavorite: string;
  formIssueNameRequired: string;
  formIssueTypeRequired: string;
  formWhatsWrongRequired: string;
  formCategoryLabel: string;
  formOptional: string;
  formReportNamePlaceholder: string;
  quickListExportTitle: string;
  quickListPhoneLabel: string;
  quickListAddressLabel: string;
  teamHeadshotAlt: (name: string) => string;
  portalYourOrg: string;
  authSignInTitle: string;
  authSignInSubtitle: string;
  authSigningIn: string;
  authNeedAccess: string;
  authPendingApproval: string;
  authEmail: string;
  authPassword: string;
  authSignInErrorNoUser: string;
  authRequestAccessTitle: string;
  authRequestAccessSubtitle: string;
  authAlreadyHaveAccount: string;
  authFullName: string;
  authOrganization: string;
  authLoadingOrgs: string;
  authSelectOrganization: string;
  authSelectOrgRequired: string;
  authSubmitRequest: string;
  authAccountCreateFailed: string;
  authRequestSubmittedTitle: string;
  authRequestSubmittedSubtitle: string;
  authReturnToSignIn: string;
  authBackToDirectory: string;
  authRequestSubmittedBody: string;
  offlineBodyFull: string;
  aboutFounderTitle: string;
  aboutDirectorTitle: string;
  aboutMarketingDirectorTitle: string;
  footerPrivacy: string;
  footerAboutInfo: string;
  navDisclosures: string;
  footerGeneralUseBefore: string;
  infoCanChange: string;
  infoLearnMore: string;
  aboutInfoTitle: string;
  aboutInfoWhatTitle: string;
  aboutInfoWhatBody: string;
  aboutInfoCurrentTitle: string;
  aboutInfoCurrentBody: string;
  aboutInfoSeparateTitle: string;
  aboutInfoSeparateBody: string;
  aboutInfoLimitsTitle: string;
  aboutInfoLimitsBody: string;
  aboutInfoEmergencyTitle: string;
  aboutInfoEmergencyBefore: string;
  aboutInfoEmergencyMid: string;
  aboutInfoEmergencyAfter: string;
  aboutInfoHelpTitle: string;
  aboutInfoHelpBefore: string;
  aboutInfoReportLink: string;
  aboutInfoHelpMid: string;
  aboutInfoSuggestLink: string;
  aboutInfoHelpAfter: string;
  aboutInfoLastReviewedLabel: string;
  aboutInfoLastReviewedDate: string;
  adminRequestsLink: string;
  adminRequestsAria: (count: number) => string;
  adminRequestsTitle: string;
  adminRequestsSubtitle: string;
  adminRequestsEmpty: string;
  adminRequestsLoadError: string;
  adminApprove: string;
  adminDeny: string;
  adminApproveAll: string;
  adminApproveAllConfirm: string;
  adminRoleLabel: string;
  adminRoleMember: string;
  adminRoleEboard: string;
  adminSignedUp: string;
  adminOrganization: string;
  adminNoOrganization: string;
  adminCurrentRole: string;
  adminActionFailed: string;
  adminRequestMissing: string;
  formNoPatientInfo: string;
  privacyTitle: string;
  privacyIntro: string;
  privacyWhatTrackedTitle: string;
  privacyWhatTracked: string;
  privacyWhatNotTitle: string;
  privacyWhatNot: string;
  privacyWhoSeesTitle: string;
  privacyWhoSees: string;
  privacyHowUsedTitle: string;
  privacyHowUsed: string;
  privacyRetentionTitle: string;
  privacyRetention: string;
  privacyWithdrawTitle: string;
  privacyWithdraw: string;
};

export type IssueTypeValue =
  | 'wrong_phone'
  | 'wrong_address'
  | 'permanently_closed'
  | 'wrong_hours'
  | 'other';

const en: TranslationSchema = {
  siteTitle: SITE_NAME,
  siteSubtitle: 'Community Resource Directory',
  langToggleToEn: 'EN',
  langToggleToEs: 'ES',
  langToggleAria: 'Switch language',
  signIn: 'Sign In',
  signOut: 'Sign Out',
  signOutAria: 'Sign out',
  emergency: 'Emergency',
  emergencyPolice: 'Police/Fire/EMS',
  emergencyCrisis: 'Crisis/Suicide',
  emergencySocial: 'Social Services',
  emergencyShelter: 'Shelter Intake',
  emergencyDv: 'DV Hotline',
  heroEyebrow: `${SITE_COUNTY} · ${SITE_REGION}`,
  heroHeadlineBefore: 'Find the care & ',
  heroHeadlineEmphasis: 'support',
  heroHeadlineAfter: ' you need.',
  heroSub: 'A comprehensive directory combining the ',
  heroSubBold: `${SOURCE_ORG} ${SOURCE_DOCUMENT} (${SOURCE_EDITION})`,
  heroSubAfter:
    ' with additional community health resources — for patients, families, and care providers.',
  searchPlaceholder: 'Search by name, address, service, or need…',
  clearSearchAria: 'Clear search',
  statsResources: 'Resources',
  statsCategories: 'Categories',
  statsAccessible: '♿ Y = Accessible',
  statsSpanish: '🗣 H = Spanish',
  filterByCategory: 'Filter by Category',
  filterAll: 'All',
  location: 'Location',
  sortByDistance: 'Sort by Distance',
  distanceNotAvailable: 'Distance not available',
  locationUnavailable: "We couldn't get your location. Showing the normal order.",
  loadingDirectory: 'Loading directory…',
  loadingDirectorySub: 'Fetching resources from Supabase.',
  loadResourcesError: 'Could not load resources.',
  noMatchingResources: 'No matching resources found',
  noMatchingResourcesSub: 'Try a different search term or browse all categories.',
  sourceCredit:
    `Source: ${SOURCE_ORG} ${SOURCE_DOCUMENT}, ${SOURCE_EDITION}. Published by ${SOURCE_ORG_FULL} · ${SOURCE_ADDRESS} · ${SOURCE_PHONE_DISPLAY} · ${SOURCE_HOST} · Confirm details with each program. Y = Physically accessible · H = Spanish-speaking staff`,
  callButton: 'Call',
  getDirections: 'Get Directions',
  infoButton: 'Info',
  shareButton: 'Share',
  copiedTooltip: 'Copied!',
  shareFailedTooltip: 'Copy failed',
  shareAria: (title: string) => `Share ${title}`,
  priorityResource: 'Priority Resource',
  accessibleBadge: '♿ Accessible',
  spanishBadge: '🗣 Spanish',
  zipLabel: 'ZIP',
  lastChecked: (date: string) => `Last checked: ${date}`,
  navDirectory: 'Directory',
  navPortal: 'Portal',
  navAbout: 'About',
  navMainAria: 'Main',
  footerDataFrom: 'Data from',
  footerSource: `${SOURCE_ORG} ${SOURCE_DOCUMENT} ${SOURCE_EDITION}`,
  footerVerify: 'Verify all information directly with each organization. Not a substitute for professional medical advice.',
  footerEmergencies: 'Emergencies',
  footerCrisis: 'Crisis/Suicide',
  footerSocial: 'Social Services',
  categories: {
    hotline: 'Important Hotlines',
    shelter: 'Shelters & Housing',
    meal: 'Meal Sites',
    clinic: 'Health Clinics',
    mental: 'Mental Health Services',
    drug: 'Drug & Alcohol Services',
    counseling: 'Counseling Services',
    medicaid: 'Medicaid / Medicare',
    reentry: 'Re-Entry Programs',
    utility: 'Utility Assistance',
    legal: 'Legal Services',
    jobs: 'Jobs & Income',
    veteran: 'Veterans Services',
    lgbtq: 'LGBTQ+ Resources',
    dropin: 'Drop-In Centers',
    food: 'Food Banks & Pantries',
    housing: 'Housing Programs',
  },
  badges: {
    free: 'Free',
    low: 'Low Cost',
    hotline: 'Hotline',
    info: 'Info',
  },
  resultsFor: (count, query) =>
    count === 1 ? `1 result for "${query}"` : `${count} results for "${query}"`,
  portalCheckingAccess: 'Checking your access…',
  portalTitle: 'Partner portal',
  portalSignedOutBody:
    'Sign in to see your saved resources.',
  portalRequestAccess: 'Request access',
  portalPendingTitle: 'Access pending approval',
  portalPendingBody:
    'Your account has been registered but is still awaiting administrator approval. You will see portal content here once approved.',
  portalWelcome: (name) => `Welcome, ${name}`,
  portalSignedInBody: (org) =>
    `You are signed in to the partner portal for ${org}.`,
  quickListTitle: 'My Quick List',
  quickListEmptySub: 'Your saved resources will appear here.',
  quickListEmptyHint:
    'Tap the heart on any resource in the Directory to add it to your quick list.',
  quickListSaved: (n) =>
    n === 1 ? '1 saved resource' : `${n} saved resources`,
  shareAll: 'Share All',
  shareAllCopied: 'Copied!',
  shareAllFailed: 'Copy failed',
  shareAllAria: 'Copy all favorites as a list',
  removeFavoriteAria: (name) => `Remove ${name} from quick list`,
  aboutMission: 'Our Mission',
  aboutMissionText:
    `${SITE_NAME} is a free, mobile-first community resource directory designed to connect patients, volunteers, and clinicians with social services across ${SITE_REGION}. Built to support outreach and clinic-based care coordination, this tool brings together verified resources from the ${SOURCE_ORG} ${SOURCE_DOCUMENT} and supplemental community sources — accessible anywhere, even offline.`,
  aboutTeam: 'Our Team',
  aboutTeamComingSoon: 'More team members coming soon.',
  aboutShareTitle: `Share ${SITE_NAME}`,
  aboutScanQr: `Scan to open ${SITE_NAME}`,
  aboutDownloadQr: 'Download QR Code',
  aboutReportIssue: 'Report an Issue',
  aboutReportIssueDesc: 'Found outdated info? Let us know so we can fix a listing.',
  aboutSuggestResource: 'Suggest a Resource',
  aboutSuggestResourceDesc: 'Know a service we should add? Share it with the community.',
  aboutQrSiteHost: SITE_DOMAIN,
  reportModalTitle: 'Report an Issue',
  suggestModalTitle: 'Suggest a Resource',
  formResourceName: 'Resource Name',
  formIssueType: 'Issue type',
  formIssueSelect: 'Select an issue…',
  formWhatsWrong: "What's wrong?",
  formWhatsWrongPlaceholder:
    'Describe the issue so we can verify and update the listing.',
  formEmailOptional: 'Your email (optional)',
  formYourEmail: 'Your email',
  formSubmitReport: 'Submit report',
  formSubmitting: 'Submitting…',
  formCategoryRequired: 'Please select a category.',
  formResourceNameRequired: 'Resource name is required.',
  formAddress: 'Address',
  formPhone: 'Phone',
  formWebsite: 'Website',
  formDescription: 'Description',
  formSubmitSuggestion: 'Submit suggestion',
  formSelectCategory: 'Select a category…',
  formSuccess: "Thank you! We'll review this shortly.",
  formDone: 'Done',
  issueWrongPhone: 'Wrong phone number',
  issueWrongAddress: 'Wrong address',
  issueClosed: 'Permanently closed',
  issueWrongHours: 'Wrong hours',
  issueOther: 'Other',
  workingOnThis: 'I am working on this...',
  workingOnThisContactPrefix: (name) =>
    `If you believe this is a mistake please contact ${name} at `,
  underConstruction: 'Under Construction',
  offlineTitle: "You're offline",
  offlineBody: `${SITE_NAME} needs a connection to load the latest directory.`,
  offlineRetry: 'Try again',
  milesAway: 'mi (straight line)',
  lessThanPointOneMiles: 'Less than 0.1 mi (straight line)',
  footerSupplemental: `(${SOURCE_HOST}) + supplemental sources.`,
  closeModal: 'Close',
  addFavorite: 'Add to favorites',
  removeFavorite: 'Remove from favorites',
  formIssueNameRequired: 'Please enter a resource name.',
  formIssueTypeRequired: 'Please select an issue type.',
  formWhatsWrongRequired: 'Please describe what is wrong.',
  formCategoryLabel: 'Category',
  formOptional: '(optional)',
  formReportNamePlaceholder: 'e.g. Community Kitchen',
  quickListExportTitle: `My ${SITE_NAME} Quick List`,
  quickListPhoneLabel: 'Phone',
  quickListAddressLabel: 'Address',
  teamHeadshotAlt: (name) => `${name} headshot`,
  portalYourOrg: 'Your organization',
  authSignInTitle: 'Sign in',
  authSignInSubtitle: 'Partner organization portal access',
  authSigningIn: 'Signing in…',
  authNeedAccess: 'Need access?',
  authPendingApproval: 'Your access is pending approval',
  authEmail: 'Email',
  authPassword: 'Password',
  authSignInErrorNoUser: 'Sign-in succeeded but no user was returned. Please try again.',
  authRequestAccessTitle: 'Request access',
  authRequestAccessSubtitle: 'Register for partner organization portal access',
  authAlreadyHaveAccount: 'Already have an account?',
  authFullName: 'Full name',
  authOrganization: 'Organization',
  authLoadingOrgs: 'Loading organizations…',
  authSelectOrganization: 'Select an organization',
  authSelectOrgRequired: 'Please select an organization.',
  authSubmitRequest: 'Submit request',
  authAccountCreateFailed: 'Account could not be created. Please try again.',
  authRequestSubmittedTitle: 'Request submitted',
  authRequestSubmittedSubtitle: 'Thank you for registering',
  authReturnToSignIn: 'Return to sign in',
  authBackToDirectory: '← Directory',
  authRequestSubmittedBody:
    'Your request has been submitted. An administrator will review your access. You will be able to sign in once your account is approved.',
  offlineBodyFull:
    `${SITE_NAME} needs an internet connection the first time you open it. If you've used the app before, try again — your last saved directory may still load.`,
  aboutFounderTitle: 'Founder & Developer',
  aboutDirectorTitle: 'Director of Community Resources',
  aboutMarketingDirectorTitle: 'Director of Marketing',
  footerPrivacy: 'Privacy',
  footerAboutInfo: 'About this information',
  navDisclosures: 'Disclosures',
  footerGeneralUseBefore: 'Information is for general use only and may be out of date. See',
  infoCanChange: 'Info can change. Call ahead to confirm. We don\'t run these services.',
  infoLearnMore: 'Read our Disclosures',
  aboutInfoTitle: 'About this information',
  aboutInfoWhatTitle: 'What this site is',
  aboutInfoWhatBody:
    `${SITE_NAME} is a free directory to help people find community services in ${SITE_COUNTY}. It is for general information only. It is not medical, legal, or financial advice, and it does not replace talking with a doctor, caseworker, or other professional.`,
  aboutInfoCurrentTitle: 'We try hard to keep it current, but things change',
  aboutInfoCurrentBody:
    `Hours, addresses, phone numbers, and who qualifies can change without notice. We check our listings against trusted sources, including the ${SOURCE_ORG} ${SOURCE_DOCUMENT}, and update them regularly. We can't promise every listing is complete or correct. Please call ahead before you go.`,
  aboutInfoSeparateTitle: 'We don\'t run these services',
  aboutInfoSeparateBody:
    'The organizations listed are separate from us. Being listed isn\'t an endorsement or a guarantee of service, and we can\'t control what they offer, who they accept, or how they operate.',
  aboutInfoLimitsTitle: 'Limits of our responsibility',
  aboutInfoLimitsBody:
    'We are a small, volunteer, student-run project. We aren\'t responsible for how the information is used, for any service you can\'t get, or for anything that happens because a listing was out of date.',
  aboutInfoEmergencyTitle: 'In an emergency',
  aboutInfoEmergencyBefore: 'Call ',
  aboutInfoEmergencyMid: '. For mental health or suicide crisis support, call or text ',
  aboutInfoEmergencyAfter: '.',
  aboutInfoHelpTitle: 'Help us fix mistakes',
  aboutInfoHelpBefore: 'If something is wrong or missing, use the "',
  aboutInfoReportLink: 'Report a problem',
  aboutInfoHelpMid: '" or "',
  aboutInfoSuggestLink: 'Suggest a resource',
  aboutInfoHelpAfter: '" button. We review every report.',
  aboutInfoLastReviewedLabel: 'Last reviewed:',
  aboutInfoLastReviewedDate: 'October 2026',
  adminRequestsLink: 'Requests',
  adminRequestsAria: count =>
    count > 0 ? `Requests, ${count} pending` : 'Requests',
  adminRequestsTitle: 'Access requests',
  adminRequestsSubtitle: 'Approve or deny people waiting for an account.',
  adminRequestsEmpty: 'No one is waiting for access.',
  adminRequestsLoadError: 'The request list could not be loaded.',
  adminApprove: 'Approve',
  adminDeny: 'Deny',
  adminApproveAll: 'Approve all',
  adminApproveAllConfirm: 'Approve every pending request? They will be able to sign in.',
  adminRoleLabel: 'Role',
  adminRoleMember: 'Member',
  adminRoleEboard: 'E-board',
  adminSignedUp: 'Signed up',
  adminOrganization: 'Organization',
  adminNoOrganization: 'No organization',
  adminCurrentRole: 'Signup role',
  adminActionFailed: 'That action could not be completed. Please try again.',
  adminRequestMissing: 'That request is no longer pending.',
  formNoPatientInfo: 'Please don\'t include personal information about patients.',
  privacyTitle: 'Privacy',
  privacyIntro:
    `${SITE_NAME} is a public community resource directory. You can search and use it without an account.`,
  privacyWhatTrackedTitle: 'Accounts',
  privacyWhatTracked:
    'If you request access, we store the name, email, and organization you submit so an administrator can approve your account. If you save favorites, we store those resource ids on your account.',
  privacyWhatNotTitle: 'What we do not collect',
  privacyWhatNot:
    'We do not record which resources you view, your search text, or your device location. Our website host may still count page views in aggregate.',
  privacyWhoSeesTitle: 'Who can see it',
  privacyWhoSees:
    'Site administrators can see access requests and the account details needed to approve partners. Your saved list is visible to you when you are signed in.',
  privacyHowUsedTitle: 'How it is used',
  privacyHowUsed:
    'Account information is used to sign you in and show your saved quick list. Reports and suggestions you submit are used to correct the directory.',
  privacyRetentionTitle: 'How long we keep it',
  privacyRetention:
    'Account information stays while your account exists. Reports and suggestions are kept so listings can be reviewed and updated.',
  privacyWithdrawTitle: 'Closing an account',
  privacyWithdraw:
    'You can sign out at any time and keep using the public directory. To ask that an account be removed, use the contact on the disclosures page.',
};

const es: TranslationSchema = {
  siteTitle: SITE_NAME,
  siteSubtitle: 'Directorio de Recursos Comunitarios',
  langToggleToEn: 'EN',
  langToggleToEs: 'ES',
  langToggleAria: 'Cambiar idioma',
  signIn: 'Iniciar sesión',
  signOut: 'Cerrar sesión',
  signOutAria: 'Cerrar sesión',
  emergency: 'Emergencia',
  emergencyPolice: 'Policía/Bomberos/EMS',
  emergencyCrisis: 'Crisis/Suicidio',
  emergencySocial: 'Servicios Sociales',
  emergencyShelter: 'Refugio',
  emergencyDv: 'Línea de DV',
  heroEyebrow: `${SITE_COUNTY} · ${SITE_REGION}`,
  heroHeadlineBefore: 'Encuentre la atención y el ',
  heroHeadlineEmphasis: 'apoyo',
  heroHeadlineAfter: ' que necesita.',
  heroSub: 'Un directorio integral que combina la ',
  heroSubBold: `${SOURCE_ORG} ${SOURCE_DOCUMENT} (${SOURCE_EDITION})`,
  heroSubAfter:
    ' con recursos comunitarios de salud adicionales — para pacientes, familias y proveedores de atención.',
  searchPlaceholder: 'Buscar por nombre, dirección, servicio o necesidad…',
  clearSearchAria: 'Borrar búsqueda',
  statsResources: 'Recursos',
  statsCategories: 'Categorías',
  statsAccessible: '♿ Y = Accesible',
  statsSpanish: '🗣 H = Español',
  filterByCategory: 'Filtrar por categoría',
  filterAll: 'Todos',
  location: 'Ubicación',
  sortByDistance: 'Ordenar por distancia',
  distanceNotAvailable: 'Distancia no disponible',
  locationUnavailable: 'No pudimos obtener su ubicación. Mostrando el orden normal.',
  loadingDirectory: 'Cargando directorio…',
  loadingDirectorySub: 'Obteniendo recursos de Supabase.',
  loadResourcesError: 'No se pudieron cargar los recursos.',
  noMatchingResources: 'No se encontraron recursos',
  noMatchingResourcesSub: 'Pruebe otro término o explore todas las categorías.',
  sourceCredit:
    `Fuente: ${SOURCE_ORG} ${SOURCE_DOCUMENT}, ${SOURCE_EDITION}. Publicado por ${SOURCE_ORG_FULL} · ${SOURCE_ADDRESS} · ${SOURCE_PHONE_DISPLAY} · ${SOURCE_HOST} · Confirme los detalles con cada programa. Y = Accesible físicamente · H = Personal que habla español`,
  callButton: 'Llamar',
  getDirections: 'Cómo llegar',
  infoButton: 'Info',
  shareButton: 'Compartir',
  copiedTooltip: '¡Copiado!',
  shareFailedTooltip: 'Error al copiar',
  shareAria: (title) => `Compartir ${title}`,
  priorityResource: 'Recurso prioritario',
  accessibleBadge: '♿ Accesible',
  spanishBadge: '🗣 Español',
  zipLabel: 'ZIP',
  lastChecked: (date: string) => `Última revisión: ${date}`,
  navDirectory: 'Directorio',
  navPortal: 'Portal',
  navAbout: 'Acerca de',
  navMainAria: 'Principal',
  footerDataFrom: 'Datos de',
  footerSource: `${SOURCE_ORG} ${SOURCE_DOCUMENT} ${SOURCE_EDITION}`,
  footerVerify:
    'Verifique toda la información directamente con cada organización. No sustituye el consejo médico profesional.',
  footerEmergencies: 'Emergencias',
  footerCrisis: 'Crisis/Suicidio',
  footerSocial: 'Servicios Sociales',
  categories: {
    hotline: 'Líneas de emergencia importantes',
    shelter: 'Refugios y Vivienda',
    meal: 'Sitios de comidas',
    clinic: 'Clínicas de Salud',
    mental: 'Servicios de salud mental',
    drug: 'Servicios de drogas y alcohol',
    counseling: 'Servicios de consejería',
    medicaid: 'Medicaid / Medicare',
    reentry: 'Programas de reintegración',
    utility: 'Asistencia de servicios públicos',
    legal: 'Servicios legales',
    jobs: 'Empleo e ingresos',
    veteran: 'Servicios para veteranos',
    lgbtq: 'Recursos LGBTQ+',
    dropin: 'Centros de acogida',
    food: 'Bancos de alimentos y despensas',
    housing: 'Programas de vivienda',
  },
  badges: {
    free: 'Gratis',
    low: 'Bajo costo',
    hotline: 'Línea directa',
    info: 'Info',
  },
  resultsFor: (count, query) =>
    count === 1 ? `1 resultado para "${query}"` : `${count} resultados para "${query}"`,
  portalCheckingAccess: 'Verificando su acceso…',
  portalTitle: 'Portal de socios',
  portalSignedOutBody:
    'Inicie sesión para ver sus recursos guardados.',
  portalRequestAccess: 'Solicitar acceso',
  portalPendingTitle: 'Acceso pendiente de aprobación',
  portalPendingBody:
    'Su cuenta está registrada pero aún espera la aprobación del administrador. Verá el contenido del portal aquí una vez aprobado.',
  portalWelcome: (name) => `Bienvenido/a, ${name}`,
  portalSignedInBody: (org) => `Ha iniciado sesión en el portal de socios de ${org}.`,
  quickListTitle: 'Mi lista rápida',
  quickListEmptySub: 'Sus recursos guardados aparecerán aquí.',
  quickListEmptyHint:
    'Toque el corazón en cualquier recurso del Directorio para agregarlo a su lista rápida.',
  quickListSaved: (n) =>
    n === 1 ? '1 recurso guardado' : `${n} recursos guardados`,
  shareAll: 'Compartir todo',
  shareAllCopied: '¡Copiado!',
  shareAllFailed: 'Error al copiar',
  shareAllAria: 'Copiar todos los favoritos como lista',
  removeFavoriteAria: (name) => `Quitar ${name} de la lista rápida`,
  aboutMission: 'Nuestra misión',
  aboutMissionText:
    `${SITE_NAME} es un directorio de recursos comunitarios gratuito y optimizado para móviles, diseñado para conectar a pacientes, voluntarios y clínicos con servicios sociales en ${SITE_REGION}. Reúne recursos verificados de ${SOURCE_ORG} ${SOURCE_DOCUMENT} y fuentes comunitarias adicionales — accesible en cualquier lugar, incluso sin conexión.`,
  aboutTeam: 'Nuestro equipo',
  aboutTeamComingSoon: 'Próximamente más miembros del equipo.',
  aboutShareTitle: `Compartir ${SITE_NAME}`,
  aboutScanQr: `Escanee para abrir ${SITE_NAME}`,
  aboutDownloadQr: 'Descargar código QR',
  aboutReportIssue: 'Reportar un problema',
  aboutReportIssueDesc:
    '¿Encontró información desactualizada? Avísenos para que podamos corregir el listado.',
  aboutSuggestResource: 'Sugerir un recurso',
  aboutSuggestResourceDesc:
    '¿Conoce un servicio que debamos agregar? Compártalo con la comunidad.',
  aboutQrSiteHost: SITE_DOMAIN,
  reportModalTitle: 'Reportar un problema',
  suggestModalTitle: 'Sugerir un recurso',
  formResourceName: 'Nombre del recurso',
  formIssueType: 'Tipo de problema',
  formIssueSelect: 'Seleccione un problema…',
  formWhatsWrong: '¿Qué está mal?',
  formWhatsWrongPlaceholder:
    'Describa el problema para que podamos verificar y actualizar el listado.',
  formEmailOptional: 'Su correo (opcional)',
  formYourEmail: 'Su correo',
  formSubmitReport: 'Enviar reporte',
  formSubmitting: 'Enviando…',
  formCategoryRequired: 'Seleccione una categoría.',
  formResourceNameRequired: 'El nombre del recurso es obligatorio.',
  formAddress: 'Dirección',
  formPhone: 'Teléfono',
  formWebsite: 'Sitio web',
  formDescription: 'Descripción',
  formSubmitSuggestion: 'Enviar sugerencia',
  formSelectCategory: 'Seleccione una categoría…',
  formSuccess: '¡Gracias! Lo revisaremos pronto.',
  formDone: 'Listo',
  issueWrongPhone: 'Número de teléfono incorrecto',
  issueWrongAddress: 'Dirección incorrecta',
  issueClosed: 'Cerrado permanentemente',
  issueWrongHours: 'Horario incorrecto',
  issueOther: 'Otro',
  workingOnThis: 'Estoy trabajando en esto...',
  workingOnThisContactPrefix: (name) =>
    `Si cree que esto es un error, contacte a ${name} en `,
  underConstruction: 'En construcción',
  offlineTitle: 'Sin conexión',
  offlineBody:
    `${SITE_NAME} necesita conexión para cargar el directorio más reciente.`,
  offlineRetry: 'Intentar de nuevo',
  milesAway: 'mi (línea recta)',
  lessThanPointOneMiles: 'A menos de 0.1 mi (línea recta)',
  footerSupplemental: `(${SOURCE_HOST}) + fuentes complementarias.`,
  closeModal: 'Cerrar',
  addFavorite: 'Agregar a favoritos',
  removeFavorite: 'Quitar de favoritos',
  formIssueNameRequired: 'Ingrese el nombre del recurso.',
  formIssueTypeRequired: 'Seleccione un tipo de problema.',
  formWhatsWrongRequired: 'Describa qué está mal.',
  formCategoryLabel: 'Categoría',
  formOptional: '(opcional)',
  formReportNamePlaceholder: 'p. ej. Cocina comunitaria',
  quickListExportTitle: `Mi lista rápida de ${SITE_NAME}`,
  quickListPhoneLabel: 'Teléfono',
  quickListAddressLabel: 'Dirección',
  teamHeadshotAlt: (name) => `Foto de ${name}`,
  portalYourOrg: 'Su organización',
  authSignInTitle: 'Iniciar sesión',
  authSignInSubtitle: 'Acceso al portal de organizaciones asociadas',
  authSigningIn: 'Iniciando sesión…',
  authNeedAccess: '¿Necesita acceso?',
  authPendingApproval: 'Su acceso está pendiente de aprobación',
  authEmail: 'Correo electrónico',
  authPassword: 'Contraseña',
  authSignInErrorNoUser:
    'El inicio de sesión fue exitoso pero no se devolvió un usuario. Inténtelo de nuevo.',
  authRequestAccessTitle: 'Solicitar acceso',
  authRequestAccessSubtitle: 'Regístrese para acceder al portal de organizaciones asociadas',
  authAlreadyHaveAccount: '¿Ya tiene una cuenta?',
  authFullName: 'Nombre completo',
  authOrganization: 'Organización',
  authLoadingOrgs: 'Cargando organizaciones…',
  authSelectOrganization: 'Seleccione una organización',
  authSelectOrgRequired: 'Seleccione una organización.',
  authSubmitRequest: 'Enviar solicitud',
  authAccountCreateFailed: 'No se pudo crear la cuenta. Inténtelo de nuevo.',
  authRequestSubmittedTitle: 'Solicitud enviada',
  authRequestSubmittedSubtitle: 'Gracias por registrarse',
  authReturnToSignIn: 'Volver a iniciar sesión',
  authBackToDirectory: '← Directorio',
  authRequestSubmittedBody:
    'Su solicitud ha sido enviada. Un administrador revisará su acceso. Podrá iniciar sesión una vez que su cuenta sea aprobada.',
  offlineBodyFull:
    `${SITE_NAME} necesita conexión a internet la primera vez que lo abre. Si ya ha usado la aplicación, inténtelo de nuevo — su último directorio guardado puede seguir cargándose.`,
  aboutFounderTitle: 'Fundador y desarrollador',
  aboutDirectorTitle: 'Directora de recursos comunitarios',
  aboutMarketingDirectorTitle: 'Directora de marketing',
  footerPrivacy: 'Privacidad',
  footerAboutInfo: 'Acerca de esta información',
  navDisclosures: 'Divulgaciones',
  footerGeneralUseBefore: 'La información es solo para uso general y puede estar desactualizada. Consulte',
  infoCanChange: 'La información puede cambiar. Llame antes para confirmar. Nosotros no operamos estos servicios.',
  infoLearnMore: 'Lea nuestras divulgaciones',
  aboutInfoTitle: 'Acerca de esta información',
  aboutInfoWhatTitle: 'Qué es este sitio',
  aboutInfoWhatBody:
    `${SITE_NAME} es un directorio gratis para ayudar a las personas a encontrar servicios comunitarios en ${SITE_COUNTY}. Es solo información general. No es consejo médico, legal ni financiero, y no reemplaza hablar con un médico, un trabajador social u otro profesional.`,
  aboutInfoCurrentTitle: 'Trabajamos para mantenerla al día, pero las cosas cambian',
  aboutInfoCurrentBody:
    `Los horarios, las direcciones, los teléfonos y quién califica pueden cambiar sin aviso. Revisamos los listados con fuentes de confianza, incluido ${SOURCE_ORG} ${SOURCE_DOCUMENT}, y los actualizamos con frecuencia. No podemos prometer que cada listado esté completo o correcto. Llame antes de ir.`,
  aboutInfoSeparateTitle: 'Nosotros no operamos estos servicios',
  aboutInfoSeparateBody:
    'Las organizaciones de la lista son independientes de nosotros. Aparecer en la lista no es una recomendación ni una garantía de servicio, y no controlamos lo que ofrecen, a quién aceptan ni cómo funcionan.',
  aboutInfoLimitsTitle: 'Límites de nuestra responsabilidad',
  aboutInfoLimitsBody:
    'Somos un proyecto pequeño, de voluntarios y estudiantes. No somos responsables de cómo se usa la información, de un servicio que no pueda recibir, ni de lo que pase porque un listado estaba desactualizado.',
  aboutInfoEmergencyTitle: 'En una emergencia',
  aboutInfoEmergencyBefore: 'Llame al ',
  aboutInfoEmergencyMid: '. Para apoyo en una crisis de salud mental o suicidio, llame o envíe un mensaje de texto al ',
  aboutInfoEmergencyAfter: '.',
  aboutInfoHelpTitle: 'Ayúdenos a corregir errores',
  aboutInfoHelpBefore: 'Si algo está mal o falta, use el botón "',
  aboutInfoReportLink: 'Reportar un problema',
  aboutInfoHelpMid: '" o "',
  aboutInfoSuggestLink: 'Sugerir un recurso',
  aboutInfoHelpAfter: '". Revisamos cada reporte.',
  aboutInfoLastReviewedLabel: 'Última revisión:',
  aboutInfoLastReviewedDate: 'octubre de 2026',
  adminRequestsLink: 'Solicitudes',
  adminRequestsAria: count =>
    count > 0 ? `Solicitudes, ${count} pendientes` : 'Solicitudes',
  adminRequestsTitle: 'Solicitudes de acceso',
  adminRequestsSubtitle: 'Apruebe o rechace a las personas que esperan una cuenta.',
  adminRequestsEmpty: 'Nadie está esperando acceso.',
  adminRequestsLoadError: 'No se pudo cargar la lista de solicitudes.',
  adminApprove: 'Aprobar',
  adminDeny: 'Rechazar',
  adminApproveAll: 'Aprobar todas',
  adminApproveAllConfirm: '¿Aprobar todas las solicitudes pendientes? Podrán iniciar sesión.',
  adminRoleLabel: 'Rol',
  adminRoleMember: 'Miembro',
  adminRoleEboard: 'E-board',
  adminSignedUp: 'Registro',
  adminOrganization: 'Organización',
  adminNoOrganization: 'Sin organización',
  adminCurrentRole: 'Rol al registrarse',
  adminActionFailed: 'No se pudo completar la acción. Inténtelo de nuevo.',
  adminRequestMissing: 'Esa solicitud ya no está pendiente.',
  formNoPatientInfo: 'Por favor no incluya información personal sobre pacientes.',
  privacyTitle: 'Privacidad',
  privacyIntro:
    `${SITE_NAME} es un directorio público de recursos comunitarios. Puede buscarlo y usarlo sin cuenta.`,
  privacyWhatTrackedTitle: 'Cuentas',
  privacyWhatTracked:
    'Si solicita acceso, guardamos el nombre, el correo y la organización que envía para que un administrador pueda aprobar su cuenta. Si guarda favoritos, guardamos esos identificadores de recursos en su cuenta.',
  privacyWhatNotTitle: 'Qué no recopilamos',
  privacyWhatNot:
    'No registramos qué recursos ve, el texto de su búsqueda ni la ubicación de su dispositivo. El alojamiento del sitio puede seguir contando visitas de página de forma agregada.',
  privacyWhoSeesTitle: 'Quién puede verlo',
  privacyWhoSees:
    'Los administradores del sitio pueden ver las solicitudes de acceso y los datos de la cuenta necesarios para aprobar socios. Su lista guardada es visible para usted cuando tiene la sesión iniciada.',
  privacyHowUsedTitle: 'Cómo se usa',
  privacyHowUsed:
    'La información de la cuenta se usa para iniciar sesión y mostrar su lista rápida. Los reportes y sugerencias que envía se usan para corregir el directorio.',
  privacyRetentionTitle: 'Cuánto tiempo lo conservamos',
  privacyRetention:
    'La información de la cuenta permanece mientras exista su cuenta. Los reportes y sugerencias se conservan para revisar y actualizar los listados.',
  privacyWithdrawTitle: 'Cerrar una cuenta',
  privacyWithdraw:
    'Puede cerrar sesión en cualquier momento y seguir usando el directorio público. Para pedir que se elimine una cuenta, use el contacto en la página de divulgaciones.',
};

export const translations: Record<Locale, TranslationSchema> = { en, es };

export const CATEGORY_ORDER: CatKey[] = [
  'hotline', 'shelter', 'meal', 'clinic', 'mental', 'drug',
  'counseling', 'medicaid', 'reentry', 'utility', 'legal',
  'jobs', 'veteran', 'lgbtq', 'dropin', 'food', 'housing',
];

export function getCategoryLabels(locale: Locale): Record<CatKey, string> {
  return translations[locale].categories;
}

export function getDirectoryCategoryList(locale: Locale): string[] {
  return CATEGORY_ORDER.map(k => translations[locale].categories[k]);
}

/** Localized labels with English values for database storage. */
export function getDirectoryCategoryOptions(locale: Locale): { label: string; value: string }[] {
  return CATEGORY_ORDER.map(k => ({
    label: translations[locale].categories[k],
    value: translations.en.categories[k],
  }));
}

export const ISSUE_TYPE_VALUES: IssueTypeValue[] = [
  'wrong_phone',
  'wrong_address',
  'permanently_closed',
  'wrong_hours',
  'other',
];

export function getIssueTypeOptions(
  t: TranslationSchema,
): { value: IssueTypeValue; label: string }[] {
  return [
    { value: 'wrong_phone', label: t.issueWrongPhone },
    { value: 'wrong_address', label: t.issueWrongAddress },
    { value: 'permanently_closed', label: t.issueClosed },
    { value: 'wrong_hours', label: t.issueWrongHours },
    { value: 'other', label: t.issueOther },
  ];
}

/** English label stored in the database for admin review. */
export function issueTypeDbLabel(value: IssueTypeValue): string {
  const map: Record<IssueTypeValue, keyof TranslationSchema> = {
    wrong_phone: 'issueWrongPhone',
    wrong_address: 'issueWrongAddress',
    permanently_closed: 'issueClosed',
    wrong_hours: 'issueWrongHours',
    other: 'issueOther',
  };
  return translations.en[map[value]] as string;
}
