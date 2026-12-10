import ws from "k6/ws";
import { check, fail } from "k6";
import { wsUrl, ENV } from "../config/env.js";

export function connectAndRun({ tag, token = ENV.token, sendPayload, validate, timeoutMs = 10000 }) {
  const params = { tags: { name: tag } };
  let authDone = false;

  const res = ws.connect(wsUrl(), params, function (socket) {
    socket.on("message", function (message) {
      if (!authDone) {
        if (message.includes('"msg_type":"authorize"') && !message.includes('"error"')) {
          authDone = true;
          socket.send(JSON.stringify(sendPayload));
        } else if (message.includes('"error"') && message.includes("authorize")) {
          fail(`${tag}: authorization failed (set K6_AUTH_TOKEN/K6_EU_AUTH_TOKEN)`);
          socket.close();
        }
        return;
      }

      if (message.includes(`"msg_type":"${tag}"`) || message.includes(`"${tag}"`)) {
        try {
          const obj = JSON.parse(message);
          if (obj.error) fail(`${tag}: ${obj.error.message || "api error"}`);
          if (validate) validate(obj, message);
        } catch (e) {
          fail(`${tag}: invalid JSON response`);
        } finally {
          socket.close();
        }
      }
    });

    socket.send(JSON.stringify({ authorize: token }));

    socket.setTimeout(function () {
      fail(`${tag}: timeout`);
      socket.close();
    }, timeoutMs);
  });

  check(res, { [`${tag} ws status 101`]: (r) => r && r.status === 101 });
}
