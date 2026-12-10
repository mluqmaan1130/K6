import ws from 'k6/ws'
import { check, sleep, fail } from 'k6'

import { ENV } from '../config/env.js';
let qaxx = ENV.host
let app_id = ENV.appId
let currencies = ['USD', 'AUD', 'GBP', 'EUR']

var req_id = 0
let i = 0

export const options = {
  scenarios: {
    default: {
      executor: 'constant-vus',
      vus: 1,
      duration: '10s',
      gracefulStop: '2s'
    }
  },
  thresholds: {
    ws_connecting: [{ threshold: 'p(95)<2500', abortOnFail: false, delayAbortEval: '10s' }],
  },
}

function currency() {
  while (currencies != null) {
    var json_data = {
      exchange_rates: 1,
      subscribe: 1,
      base_currency: currencies[i % currencies.length],
      req_id: req_id
    }
    return json_data
  }
}

export default function exchangeRates () {
  i++
  req_id++
  let url = 'wss://' + qaxx + '.example.dev/websockets/v3?app_id=' + app_id + ''
  const params = { tags: { my_tag: 'exchange_rates' } };

  let response = ws.connect(url, params, function (socket) {
    var buffer = JSON.stringify(currency())
    const startTime = new Date()
    socket.send(buffer)
    socket.on('message', function (message) {
      const response_obj = JSON.parse(`${message}`)
      if (response_obj.error != null) {
        console.error(`Error received :`, message)
      } else {
        console.log(`Message received!`)
      }
      const endTime = new Date()
      const requestTime = endTime - startTime
      console.log('Request and Response Time (ms):', requestTime)

      if (requestTime <= 700) {
        console.log('requestTime validated successfully!')
      } else {
        console.log('requestTime validation failed!')
        fail_test_onvalidation_failure()
      }
      const rates = `${response_obj.rates}`
      if (rates == null) {
        console.log('rates not_null validation failed!')
        fail_test_onvalidation_failure()
      } else {
        console.log('rates not_null validated successfully!')
      }
      socket.setTimeout(function () {
        console.log('ws_message not received!!!')
        socket.close()
      }, 1000)
    })
  })
  check(response, { 'status is 101': r => r && r.status == 101 })
  console.log('Executed iteration completely!!!')
}

export function fail_test_onvalidation_failure() {
  !fail('validation failed')
}

