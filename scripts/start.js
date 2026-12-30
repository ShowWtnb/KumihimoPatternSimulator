'use strict';

// react-scripts 5.0.1 targets webpack-dev-server 4, but the security fixes only
// exist in v5. Convert the CRA dev server config to the v5 format, then run the
// regular CRA start script.
process.env.NODE_ENV = 'development';
process.env.BABEL_ENV = 'development';

// Must be loaded first: it reads the .env files that the config depends on.
require('react-scripts/config/env');

const WebpackDevServer = require('webpack-dev-server');
const configPath = require.resolve('react-scripts/config/webpackDevServer.config');
const createConfig = require(configPath);

require.cache[configPath].exports = (...args) => {
  const {
    https,
    proxy,
    onBeforeSetupMiddleware,
    onAfterSetupMiddleware,
    ...config
  } = createConfig(...args);

  return {
    ...config,
    ...(proxy && { proxy }),
    server: https
      ? { type: 'https', options: https === true ? {} : https }
      : 'http',
    setupMiddlewares(middlewares, devServer) {
      onBeforeSetupMiddleware(devServer);
      // Middlewares pushed here run after the built-in ones, as in v4.
      const after = [];
      onAfterSetupMiddleware({ app: { use: (fn) => after.push(fn) } });
      return [...middlewares, ...after];
    },
  };
};

// Removed in v5, but still called by the CRA start script on shutdown.
WebpackDevServer.prototype.close = function close(callback = () => {}) {
  this.stopCallback(callback);
};

require('react-scripts/scripts/start');
