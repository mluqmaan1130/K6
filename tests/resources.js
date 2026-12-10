import { ENV } from "../config/env.js";

export function resourceFunction() {
  return [ENV.host, ENV.appId, ENV.token, ENV.euToken];
}
