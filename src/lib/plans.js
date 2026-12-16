/**
 * Plan (precio) de cada diseño y del cliente. Une el catálogo (themes-pack + exclusivos) con los precios.
 */
import { getTheme } from '../themes-pack/registry';
import { TEMPLATES } from '../landing-options/shared/templates';
import { PLAN_IDS, amountToPayBs, isAbovePlan, planPriceBs } from '../landing-options/shared/pricing';

/** Plan del diseño: 'basica' | 'interactiva' | 'premium' | 'exclusivo'. */
export function templatePlanFor(themeSlug, exclusiveId = null) {
  if (exclusiveId && TEMPLATES.some((t) => t.exclusive && t.id === exclusiveId)) return 'exclusivo';
  return getTheme(themeSlug)?.plan || 'basica';
}

/** Plan del cliente según su perfil (por defecto Básica). */
export const clientPlanOf = (profile) => (PLAN_IDS.includes(profile?.plan_id) ? profile.plan_id : 'basica');

/** Paquete que se guarda en el pedido: el mayor entre el plan del cliente y el del diseño. */
export function orderPackageFor(templatePlan, clientPlan) {
  if (templatePlan === 'exclusivo') return 'a-medida';
  return planPriceBs(templatePlan) > planPriceBs(clientPlan) ? templatePlan : clientPlan;
}

export { amountToPayBs, isAbovePlan, planPriceBs };
