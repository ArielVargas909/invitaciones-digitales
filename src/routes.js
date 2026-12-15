import { lazy } from 'react';
import LandingFiesta from './landing-options/fiesta/LandingFiesta';

// Code Splitting: cada invitación se descarga bajo demanda solo al visitar su ruta
const BotanicalTheme = lazy(() => import('./themes/botanical/BotanicalTheme'));
const CurtainTheme = lazy(() => import('./themes/curtain/CurtainTheme'));
const QuinceTheme = lazy(() => import('./themes/quince/QuinceTheme'));
const GalaTheme = lazy(() => import('./themes/gala/GalaTheme'));
const AcademicTheme = lazy(() => import('./themes/academic/AcademicTheme'));
const CorporateTheme = lazy(() => import('./themes/corporate/CorporateTheme'));
const ChristmasTheme = lazy(() => import('./themes/christmas/ChristmasTheme'));
const HighschoolGradTheme = lazy(() => import('./themes/highschool-grad/HighschoolGradTheme'));
const WeddingTheme = lazy(() => import('./themes/wedding/WeddingTheme'));
const BirthdayPartyTheme = lazy(() => import('./themes/birthday-party/BirthdayPartyTheme'));
const ChristmasGlobeTheme = lazy(() => import('./themes/christmas-globe/ChristmasGlobeTheme'));
const PackTheme = lazy(() => import('./themes-pack/PackTheme'));
const LiveInvitation = lazy(() => import('./pages/LiveInvitation'));
const ExclusivePreview = lazy(() => import('./pages/ExclusivePreview'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const PanelApp = lazy(() => import('./panel/PanelApp'));

/**
 * Tabla única de rutas de la aplicación.
 * Cada entrada define su ruta canónica `path`, `aliases` opcionales que redirigen
 * con <Navigate replace /> a `path`, el componente y sus props.
 */
export const APP_ROUTES = [
  {
    path: '/',
    aliases: [],
    component: LandingFiesta,
  },
  {
    path: '/boda',
    aliases: [],
    component: BotanicalTheme,
    props: { tipoEvento: 'boda' },
  },
  {
    path: '/boda-premium',
    aliases: ['/cortina'],
    component: CurtainTheme,
    props: { tipoEvento: 'boda' },
  },
  {
    path: '/15-anos',
    aliases: [],
    component: QuinceTheme,
    props: { tipoEvento: '15-anos' },
  },
  {
    path: '/15-anos-gala',
    aliases: [],
    component: GalaTheme,
  },
  {
    path: '/graduacion',
    aliases: [],
    component: AcademicTheme,
  },
  {
    path: '/cumpleanos',
    aliases: [],
    component: BotanicalTheme,
    props: { tipoEvento: 'cumpleanos' },
  },
  {
    path: '/corporativo',
    aliases: [],
    component: CorporateTheme,
  },
  {
    path: '/navidad',
    aliases: ['/christmas'],
    component: ChristmasTheme,
  },
  {
    path: '/graduacion-secundaria',
    aliases: ['/highschool-grad', '/graduacion-colegio'],
    component: HighschoolGradTheme,
  },
  {
    path: '/wedding',
    aliases: ['/boda-marfil'],
    component: WeddingTheme,
  },
  {
    path: '/cumpleanos-fiesta',
    aliases: ['/birthday-party'],
    component: BirthdayPartyTheme,
  },
  {
    path: '/navidad-esfera',
    aliases: ['/christmas-globe'],
    component: ChristmasGlobeTheme,
  },
  {
    path: '/tema/:slug',
    aliases: [],
    component: PackTheme,
  },
  {
    path: '/i/:slug',
    aliases: [],
    component: LiveInvitation,
  },
  {
    // Vista previa de diseños exclusivos dentro del panel (iframe); sin datos no muestra nada
    path: '/vista-previa',
    aliases: [],
    component: ExclusivePreview,
  },
  {
    path: '/privacidad',
    aliases: [],
    component: PrivacyPolicy,
  },
  {
    path: '/terminos',
    aliases: [],
    component: TermsOfService,
  },
  {
    path: '/panel/*',
    aliases: [],
    component: PanelApp,
  },
];
