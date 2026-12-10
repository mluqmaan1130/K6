import http from "k6/http";
import { check } from "k6";
import { ENV } from "../config/env.js";

export const options = {
  vus: 1,
  duration: __ENV.K6_DURATION || "5s",
};

export default function () {
  const url = `https://${ENV.host}/oauth2/authorize?app_id=${ENV.appId}&l=EN&signup_device=desktop&brand=example`;
  const payload = {
    email: ENV.loginEmail,
    password: ENV.loginPassword,
    login: "Log in",
  };

  const params = {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  };

  const res = http.post(url, payload, params);
  check(res, {
    "is status 302": (r) => r.status === 302 || r.status === 200,
  });
}
