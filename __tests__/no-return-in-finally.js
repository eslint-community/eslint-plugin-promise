'use strict'

const { RuleTester } = require('./rule-tester')
const rule = require('../rules/no-return-in-finally')
const ruleTester = new RuleTester({
  parserOptions: {
    ecmaVersion: 6,
  },
})

const message = 'No return in finally'

ruleTester.run('no-return-in-finally', rule, {
  valid: [
    'Promise.resolve(1).finally(() => { console.log(2) })',
    'Promise.reject(4).finally(() => { console.log(2) })',
    'Promise.reject(4).finally(() => {})',
    'myPromise.finally(() => {});',
    'Promise.resolve(1).finally(function () { })',
    'myPromise.finally(() => { function cleanup() { return 1 } cleanup() })',
    'myPromise.finally(() => { const cleanup = function () { return 1 }; cleanup() })',
    'myPromise.finally(() => { const cleanup = () => { return 1 }; cleanup() })',
    'myPromise.finally(() => { const cleanup = { run() { return 1 } }; cleanup.run() })',
    'function cleanup() { if (ready) return 1 }',
    'doSomething(() => { if (ready) return 1 })',
    'myPromise.then(() => { if (ready) return 1 })',
    'myPromise.finally(cleanup, () => { return 1 })',
  ],
  invalid: [
    {
      code: 'Promise.resolve(1).finally(() => { return 2 })',
      errors: [{ message }],
    },
    {
      code: 'Promise.reject(0).finally(() => { return 2 })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { return 2 });',
      errors: [{ message }],
    },
    {
      code: 'Promise.resolve(1).finally(function () { return 2 })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { if (ready) return 1 })',
      errors: [{ message, line: 1, column: 11, endColumn: 18 }],
    },
    {
      code: 'myPromise.finally(function () { if (ready) { return 1 } else { return 2 } })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { switch (state) { case 1: return 1; default: return 2 } })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { for (const item of items) { if (item) return item } })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { try { cleanup() } catch (err) { return err } finally { return 1 } })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { if (ready) return; cleanup() })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { function cleanup() { return 1 } if (ready) return cleanup() })',
      errors: [{ message }],
    },
    {
      code: 'myPromise.finally(() => { otherPromise.finally(() => { if (ready) return 1 }); if (ready) return 2 })',
      errors: [{ message }, { message }],
    },
  ],
})
