import ws from 'k6/ws'
import { check, sleep, fail } from 'k6'

import { ENV } from '../config/env.js';
let qaxx = ENV.host
let app_id = ENV.appId
let count = 10
let ticks_history = 'R_50'

var req_id = 0

export const options = {
  scenarios: {
    contacts: {
      executor: 'constant-vus',
      vus: 5,
      duration: '30s',
      gracefulStop: '2s'
    }
  }
}

export default function tickHistory() {
  let url = 'wss://' + qaxx + '.example.dev/websockets/v3?app_id=' + app_id + ''
  const params = { tags: { my_tag: 'ticks_history' } };
  req_id++
  let response = ws.connect(url, params, function (socket) {
    var buffer = JSON.stringify({
      ticks_history: `${ticks_history}`,
      adjust_start_time: 1,
      count: `${count}`,
      end: 'latest',
      start: 1,
      style: 'ticks',
      req_id: req_id
    })

    const startTime = new Date()
    socket.send(buffer)
    socket.on('message', function (message) {
      socket.setTimeout(function () {
        console.log('ws_message not received!!!')
        socket.close()
      }, 1000)
      if (response_obj.error != null) {
        console.error(`Error received :`, message)
      } else {
        console.log(`Message received :`, message)
      }
      const endTime = new Date()
      const requestTime = endTime - startTime
      console.log('Request and Response Time (ms):', requestTime)

      if (requestTime <= 1000) {
        console.log('RequestTime validated successfully!')
      } else {
        console.log('RequestTime validation failed!')
        fail_test_onvalidation_failure()
      }
      const response_obj = JSON.parse(`${message}`)

      const prices = `${response_obj.history.prices}`
      if (prices == null) {
        console.log('Prices not_null validation failed!')
        fail_test_onvalidation_failure()
      } else {
        console.log('Prices not_null validated successfully!')
      }

      if (prices.split(',').length == `${count}`) {
        console.log('Prices length validated successfully!')
      } else {
        console.log('Prices length validation failed!')
        fail_test_onvalidation_failure()
      }
      socket.close()
    })
  })
  check(response, { 'status is 101': r => r && r.status == 101 })
  console.log('Executed iteration completely!!!')
}

export function fail_test_onvalidation_failure() {
  !fail('java validation failed')
}



// function validate_response(prices)
// {
//   prices === null;  // This check is not working
//   console.log(`${prices}`);
//   (prices.length) == 10;  // This check is not working
//      const validationFailed = true;

// }


      // console.log('Executing socket time out!!!');
      // socket.setTimeout(function () {
      //   console.log('2 seconds passed, closing the socket');
      //   fail_test_onvalidation_failure();
      // }, 2000);
      // console.log('Executed socket time out!!!');
