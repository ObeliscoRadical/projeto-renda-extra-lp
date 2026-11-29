/**
 * Obelisco Care — B2B AI Qualification & SLA Recommendation Engine
 * Used by both /obeliscocare LP and Obelisco Connect (/connect)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ObeliscoQualifier = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PLANS = {
    Essencial: {
      slug: 'essencial',
      name: 'Essencial',
      monthlyEur: 349,
      annualEur: 3490,
      annualSavingsEur: 698,
      includedHours: 3,
      slaHours: 48,
      preventiveVisitsPerYear: 2,
      extraHourDiscountPct: 5,
      reportCadence: 'Semestral'
    },
    Preventivo: {
      slug: 'preventivo',
      name: 'Preventivo',
      monthlyEur: 699,
      annualEur: 6990,
      annualSavingsEur: 1398,
      includedHours: 6,
      slaHours: 24,
      preventiveVisitsPerYear: 2,
      extraHourDiscountPct: 10,
      reportCadence: 'Trimestral'
    },
    Total: {
      slug: 'total',
      name: 'Total',
      monthlyEur: 1290,
      annualEur: 12900,
      annualSavingsEur: 2580,
      includedHours: 12,
      slaHours: 8,
      preventiveVisitsPerYear: 8,
      extraHourDiscountPct: 15,
      reportCadence: 'Mensal'
    }
  };

  function evaluateLead(input) {
    var sector = (input && input.sector) || 'restauracao';
    var scale = (input && input.scale) || 'medium';
    var incidentHistory = (input && input.incidentHistory) || 'med';
    var systemsCount = Number((input && input.systemsCount) || 2);
    var hourlyDowntimeCost = Number((input && input.hourlyDowntimeCost) || 220);
    var expectedUnprotectedHours = Number((input && input.expectedUnprotectedHours) || 12);

    var sectorWeight = {
      escritorio: 12,
      condominio: 16,
      restauracao: 22,
      clinica: 26,
      industria: 32
    }[sector] || 18;

    var scaleWeight = {
      small: 10,
      medium: 24,
      large: 38
    }[scale] || 20;

    var historyWeight = {
      low: 8,
      med: 20,
      high: 32
    }[incidentHistory] || 16;

    var systemsWeight = Math.min(20, Math.max(4, systemsCount * 5));
    var criticalityScore = Math.min(100, sectorWeight + scaleWeight + historyWeight + systemsWeight);

    var singleIncidentLossEur = (hourlyDowntimeCost * expectedUnprotectedHours) + 350;

    var recommendedTier = 'Essencial';
    if (criticalityScore >= 82 || singleIncidentLossEur >= 4500 || scale === 'large') {
      recommendedTier = 'Total';
    } else if (criticalityScore >= 46 || singleIncidentLossEur >= 1800) {
      recommendedTier = 'Preventivo';
    }

    var plan = PLANS[recommendedTier];
    var estimatedPreventedHours = Math.max(2, expectedUnprotectedHours - Math.min(expectedUnprotectedHours - 1, Math.round(plan.slaHours / 4)));
    var netAnnualRoiEur = Math.max(0, (singleIncidentLossEur * 2) - plan.annualEur);

    return {
      criticalityScore: criticalityScore,
      riskLevel: criticalityScore >= 82 ? 'Crítico' : criticalityScore >= 46 ? 'Moderado-Alto' : 'Controlado',
      recommendedTier: recommendedTier,
      plan: plan,
      singleIncidentLossEur: singleIncidentLossEur,
      estimatedPreventedHours: estimatedPreventedHours,
      netAnnualRoiEur: netAnnualRoiEur,
      summaryPt: 'Plano ' + plan.name + ' (' + plan.monthlyEur + '€/mês + IVA) com SLA até ' + plan.slaHours + 'h úteis e ' + plan.includedHours + 'h técnicas/mês.'
    };
  }

  return {
    PLANS: PLANS,
    evaluateLead: evaluateLead
  };
});
