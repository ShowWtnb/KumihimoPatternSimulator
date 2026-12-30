'use strict';

// html-webpack-plugin only uses this package to minify index.html in production
// builds. Return the HTML unchanged instead.
exports.minify = (html) => html;
