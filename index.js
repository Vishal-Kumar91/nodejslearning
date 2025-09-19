// var express = require('express');
// var app = express();
// var cors = require ('cors') ;
// var bodyparser = require('body-parser')
//  const routes = require('./route/router');

//  app.use(bodyparser.urlencoded ( { extended : false } ));

//  app.use(bodyparser.json());

//  require('dotenv').config() ;
//  app.use((req, res, next) => {
//     res.setHeader("Access-Control-Allow-Origin", "*");
//     res.header(
//       "Access-Control-Allow-Headers",
//       "Origin, X-Requested-With, Content-Type, Accept"
//     );
//     next();
//   });
 
//  app.use('/', routes); 
//  app.use(cors())


//  app.listen(process.env.PORT || 4215, function () {
//     console.log('Server running on port ' + (process.env.PORT || 4215))
// });


var express = require('express');
var app = express();
var cors = require('cors');
require('dotenv').config();

const routes = require('./route/router');

// ✅ Use only express built-in parsers (no need for body-parser separately)
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ limit: "200mb", extended: true }));

// ✅ Enable CORS
app.use(cors());

// ✅ CORS headers (if you need custom headers)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  next();
});

// ✅ Routes
app.use('/', routes);

// ✅ Start server
app.listen(process.env.PORT || 4215, function () {
  console.log('Server running on port ' + (process.env.PORT || 4215));
});
