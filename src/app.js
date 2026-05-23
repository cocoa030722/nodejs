const path = require('path');
const express = require('express');
const config = require('./config');
const router = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public')));

if (config.env === 'development') {
  const morgan = require('morgan');
  app.use(morgan('dev'));
}

app.use('/api', router);

app.use(errorHandler);

module.exports = app;
