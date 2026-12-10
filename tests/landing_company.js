import ws from 'k6/ws'
import { check, sleep, fail } from 'k6'
import { resourceFunction } from './resources.js'

let global_resources = resourceFunction();

var qaxx = global_resources[0];
var app_id = global_resources[1];
let countries = ['af','ax','al','dz','as','ad','ao','ai','aq','ag','ar','am','aw','au','at','az','bs','bh',
'bd','bb','by','be','bz','bj','bm','bt','bo','ba','bw','bv','br','io','vg','bn','bg','bf','bi','kh','cm','ca',
'cv','bq','ky','cf','td','cl','cn','cx','cc','co','km','cg','cd','ck','cr','ci','hr','cu','cw','cy','cz','dk',
'dj','dm','do','ec','eg','sv','gq','er','ee','et','fk','fo','fj','fi','fr','gf','pf','tf','ga','gm','ge','de',
'gh','gi','gr','gl','gd','gp','gu','gt','gg','gn','gw','gy','ht','hm','hn','hk','hu','is','in','id','ir','iq',
'ie','im','il','it','jm','jp','je','jo','kz','ke','ki','kw','kg','la','lv','lb','ls','lr','ly','li','lt','lu',
'mo','mk','mg','mw','my','mv','ml','mt','mh','mq','mr','mu','yt','mx','fm','md','mc','mn','me','ms','ma','mz',
'mm','na','nr','np','nl','nc','nz','ni','ne','ng','nu','nf','kp','mp','no','om','pk','pw','ps','pa','pg','py',
'pe','ph','pn','pl','pt','pr','qa','re','ro','ru','rw','bl','sh','kn','lc','mf','pm','ws','sm','st','sa','sn',
'rs','sc','sl','sg','sx','sk','si','sb','so','za','gs','kr','ss','es','lk','vc','sd','sr','sj','sz','se','ch',
'sy','tw','tj','tz','th','tl','tg','tk','to','tt','tn','tr','tm','tc','tv','um','vi','ug','ua','ae','gb','us',
'uy','uz','vu','va','ve','vn','wf','eh','ye','zm','zw']

var req_id = 0
let i = 0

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
  
  export default function landingCompany() {
    let url = 'wss://' + qaxx + '.example.dev/websockets/v3?app_id=' + app_id + ''
    let authDone = false
    const params = { tags: { my_tag: 'landing_company' } };

  
    let response = ws.connect(url, params, function (socket) {
      auth_call(socket, authDone)
      if ((authDone = false)) {
        console.error(`User not authorised`)
        auth_call(socket, authDone)
      } else {
        socket.on('message', function (message) {
        function country() {
        while (countries != null) {
            var json_data = {
            landing_company: countries[i % countries.length]
            };
            i++;
        return json_data;
        }
        }
        var landing_company_call_data = JSON.stringify(country());
        console.log(landing_company_call_data);
          const startTime = new Date()
          socket.send(landing_company_call_data)
          if (message.error != null) {
            console.error(`Error received :`, message)
          } else {
            console.log("Message received successfully")
          }
          const endTime = new Date()
          const requestTime = endTime - startTime
          console.log('Request and Response Time (ms):', requestTime)
          if (requestTime <= 1000) {
            console.log('RequestTime validated successfully!')
          } else {
            console.error('RequestTime validation failed!!!')
            fail_test_onvalidation_failure()
          }
          const response_obj = JSON.parse(message)
          //console.log(`message: ${message}`)
          if (message.includes('"msg_type":"landing_company"')) {
            const name = `${response_obj.landing_company.name}`
            if (name == null) {
              console.error('name not_null validation failed!!!')
              fail_test_onvalidation_failure()
            } else {
              console.log('name not_null validated successfully!')
            };
            var jsonLength = (JSON.stringify(response_obj)).length;
            console.log('response length:', jsonLength);
            if (jsonLength > 21000){
              console.log("response content length validated successfully!");
            }
            else {
              console.error('response content length validation failed!!!')
              fail_test_onvalidation_failure();
            };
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
  