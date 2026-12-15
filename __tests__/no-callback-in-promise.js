'use strict'

const rule = require('../rules/no-callback-in-promise')
const { RuleTester } = require('./rule-tester')
const ruleTester = new RuleTester({
  parserOptions: {
    ecmaVersion: 6,
  },
})

const errorMessage = 'Avoid calling back inside of a promise.'

ruleTester.run('no-callback-in-promise', rule, {
  valid: [
    // Promisification callbacks (#166) belong to the nested function.
    'Promise.resolve().then(() => Bluebird.fromCallback(callback => callback()))',
    'p.catch(() => fromCallback(function (cb) { cb() }))',
    'function run(callback) { return p.then(() => fromCallback(callback => callback())) }',
    'p.then(() => fromCallback(function named(done) { done() }))',
    'p.then(() => fromCallback(callback => { function finish() { callback() } finish() }))',
    'p.then(() => fromCallback(({callback}) => callback()))',
    'p.then(() => fromCallback((callback = noop) => callback()))',
    'p.then(() => fromCallback(function (callback = noop) { callback() }))',
    'p.then(() => fromCallback(function ({callback = noop}) { callback() }))',
    'p.then(() => fromCallback(function ({callback} = source) { callback() }))',
    'p.then(() => fromCallback(function (callback) { var callback; callback() }))',
    'p.then(callback => callback())',
    {
      code: 'p.then(() => fromCallback(callback => callback()))',
      options: [{ timeoutsErr: true }],
    },

    'function thing(cb) { cb() }',
    'doSomething(function(err) { cb(err) })',
    'function thing(callback) { callback() }',
    'doSomething(function(err) { callback(err) })',

    // Support safe callbacks (#220)
    'whatever.then((err) => { process.nextTick(() => cb()) })',
    'whatever.then((err) => { setImmediate(() => cb()) })',
    'whatever.then((err) => setImmediate(() => cb()))',
    'whatever.then((err) => process.nextTick(() => cb()))',
    'whatever.then((err) => process.nextTick(cb))',
    'whatever.then((err) => setImmediate(cb))',

    // arrow functions and other things
    'let thing = (cb) => cb()',
    'doSomething(err => cb(err))',

    // exceptions test
    {
      code: 'a.then(() => next())',
      options: [{ exceptions: ['next'] }],
    },
    {
      code: 'a.then(() => next()).catch((err) => next(err))',
      options: [{ exceptions: ['next'] }],
    },
    {
      code: 'a.then(next)',
      options: [{ exceptions: ['next'] }],
    },
    {
      code: 'a.then(next).catch(next)',
      options: [{ exceptions: ['next'] }],
    },

    // #572
    `while (!(step = call(next, iterator)).done) {
       if (result !== undefined) break;
     }`,
    // https://github.com/eslint-community/eslint-plugin-promise/issues/572#issuecomment-2501505747
    `function hasCallbackArg(callback) {
       console.log(callback);
     }`,
  ],

  invalid: [
    // Keep warning when the callback comes from outside the current handler.
    {
      code: 'function run(callback) { return p.then(() => fromCallback(done => callback())) }',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(callback => nested.then(() => callback())))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(callback => nested.then(() => callback()))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => { const cb = outerCallback; cb() })',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(callback => { callback = outerCallback; callback() }))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(function (callback) { var callback = outerCallback; callback() }))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.catch(() => fromCallback(function (cb) { var cb = outerCallback; cb() }))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(function (callback) { var callback = outerCallback; callback() })',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(function (callback = noop) { var callback = outerCallback; callback() }))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(function (callback) { var { callback } = source; callback() }))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(function (callback) { for (var callback of callbacks) callback() }))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(callback => nested.then(callback)))',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'p.then(() => fromCallback(callback => setTimeout(callback)))',
      options: [{ timeoutsErr: true }],
      errors: [{ message: errorMessage }],
    },

    {
      code: 'a.then(cb)',
      errors: [{ message: errorMessage, column: 8 }],
    },
    {
      code: 'a.then(() => cb())',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'a.then(function(err) { cb(err) })',
      errors: [{ message: errorMessage, column: 24 }],
    },
    {
      code: 'a.then(function(data) { cb(data) }, function(err) { cb(err) })',
      errors: [
        { column: 25, message: errorMessage },
        { column: 53, message: errorMessage },
      ],
    },
    {
      code: 'a.catch(function(err) { cb(err) })',
      errors: [{ message: errorMessage }],
    },

    // callback should also complain
    {
      code: 'a.then(callback)',
      errors: [{ message: errorMessage, column: 8 }],
    },
    {
      code: 'a.then(() => callback())',
      errors: [{ message: errorMessage }],
    },
    {
      code: 'a.then(function(err) { callback(err) })',
      errors: [{ message: errorMessage, column: 24 }],
    },
    {
      code: 'a.then(function(data) { callback(data) }, function(err) { callback(err) })',
      errors: [
        { message: errorMessage },
        { column: 59, message: errorMessage },
      ],
    },
    {
      code: 'a.catch(function(err) { callback(err) })',
      errors: [{ message: errorMessage }],
    },

    // #167
    {
      code: `
        function wait (callback) {
          return Promise.resolve()
            .then(() => {
              setTimeout(callback);
            });
        }
      `,
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },
    {
      code: `
        function wait (callback) {
          return Promise.resolve()
            .then(() => {
              setTimeout(() => callback());
            });
        }
      `,
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },

    {
      code: 'whatever.then((err) => { process.nextTick(() => cb()) })',
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },
    {
      code: 'whatever.then((err) => { setImmediate(() => cb()) })',
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },
    {
      code: 'whatever.then((err) => setImmediate(() => cb()))',
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },
    {
      code: 'whatever.then((err) => process.nextTick(() => cb()))',
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },
    {
      code: 'whatever.then((err) => process.nextTick(cb))',
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },
    {
      code: 'whatever.then((err) => setImmediate(cb))',
      errors: [{ message: errorMessage }],
      options: [
        {
          timeoutsErr: true,
        },
      ],
    },
  ],
})
