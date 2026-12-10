import balance from "./balance.js";
import exchangeRates from "./exchange_rates.js";
import getFinancialAssessment from "./get_financial_assmnt.js";
import getSelfExclusion from "./get_self_exclusion.js";
import getSettings from "./get_settings.js";

export const options = {
  vus: 1,
  duration: __ENV.K6_DURATION || "10s",
};

export default function () {
  exchangeRates();
  balance();
  getSettings();
  getSelfExclusion();
  getFinancialAssessment();
}
