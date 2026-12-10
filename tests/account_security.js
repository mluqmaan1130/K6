import ws from 'k6/ws'
import { check, fail, Fail } from 'k6'
import { resourceFunction } from './resources.js'

let global_resources = resourceFunction();

var qaxx = global_resources[0];
var app_id = global_resources[1];

export const options = {
  scenarios: {
    default: {
      executor: 'constant-vus',
      vus: 1,
      duration: '15s',
      gracefulStop: '2s'
    }
  },
  thresholds: {
    ws_connecting: [{ threshold: 'p(95)<2500', abortOnFail: false, delayAbortEval: '10s' }],
  },
}

export default function accountSecurity() {
  let url = 'wss://' + qaxx + '.example.dev/websockets/v3?app_id=' + app_id + ''
  let authDone = false
  const params = { tags: { my_tag: 'account_security' } };

  let response = ws.connect(url, params, function (socket) {
    auth_call(socket, authDone)
    if ((authDone = false)) {
      console.error(`User not authorised`)
      auth_call(socket, authDone)
    } else {
      socket.on('message', function (message) {
        var account_security_call_data = JSON.stringify({"account_security":1,"totp_action":"status"});
        const startTime = new Date()
        console.log(startTime)
        socket.send(account_security_call_data)
        if (message.error != null) {
          console.error(`Error received :`, message)
        } else {
          console.log(`Message received`)
        }
        const endTime = new Date()
        console.log(endTime)
        const requestTime = endTime - startTime
        console.log('Request and Response Time (ms):', requestTime)
        if (requestTime <= 1000) {
          console.log('RequestTime validated successfully!')
        } else {
          console.error('RequestTime validation failed!')
          fail_test_onvalidation_failure()
        }
        const response_obj = JSON.parse(message)
        //console.log(`message: ${message}`)
        if (message.includes('"msg_type":"account_security"')) {
          const is_enabled = `${response_obj.account_security.totp.is_enabled}`
          if (is_enabled == null) {
            console.error('is_enabled not_null validation failed!')
            fail_test_onvalidation_failure()
          } else {
            console.log('is_enabled not_null validated successfully!')
          }
        } else {
          console.log('No validation required')
        }
      })
    }
  })
  check(response, { 'status is 101': r => r && r.status == 101 })
  //socket.close();
  // socket.close()  // We do not close socket as the user needs to remain authenticated in same session until test duration.
  // WARN[0017] No script iterations fully finished, consider making the test duration longer is expected.
}

function auth_call (socket, authDone) {
  var auth_token = global_resources[2];
  var auth_call_data = JSON.stringify({ authorize: `${auth_token}` });
  socket.send(auth_call_data);
  socket.on('message', function (message) {
    if (message.includes('new_loginid')) {
      console.log('Authorisation successfull.')
      authDone = true
    } else if (message.includes('error')) {
      console.error(
        'Authorisation failed please check provided oauth variable is valid!!!',
        message
      )
      authDone = false
      fail('Test failed due to a authorisation failure.')
      socket.close()
    }
  })
  return authDone
}

export function fail_test_onvalidation_failure () {
  fail('validation failed')
}
