'use strict'

const rule = require('../rules/no-new-statics')
const { RuleTester } = require('./rule-tester')
const ruleTester = new RuleTester()

ruleTester.run('no-new-statics', rule, {
  valid: [
    'Promise.resolve()',
    'Promise.reject()',
    'Promise.all()',
    'Promise.race()',
    'Promise.withResolvers()',
    'new Promise(function (resolve, reject) {})',
    'new SomeClass()',
    'SomeClass.resolve()',
    'new SomeClass.resolve()',
  ],
  invalid: [
    {
      code: 'var result = new Promise.resolve',
      output: 'var result = Promise.resolve()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.resolve()'" }],
    },
    {
      code: 'var result = new(Promise.resolve)(1)',
      output: null,
      errors: [{ message: "Avoid calling 'new' on 'Promise.resolve()'" }],
    },
    {
      code: 'foo()\nnew(Promise).resolve(1)',
      output: null,
      errors: [{ message: "Avoid calling 'new' on 'Promise.resolve()'" }],
    },
    {
      code: 'var result = new/* keep */Promise.resolve(1)',
      output: null,
      errors: [{ message: "Avoid calling 'new' on 'Promise.resolve()'" }],
    },
    {
      code: 'function f() { return new // keep\nPromise.resolve(1) }',
      output: null,
      errors: [{ message: "Avoid calling 'new' on 'Promise.resolve()'" }],
    },
    {
      code: 'new Promise.resolve()',
      output: 'Promise.resolve()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.resolve()'" }],
    },
    {
      code: 'new Promise.reject()',
      output: 'Promise.reject()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.reject()'" }],
    },
    {
      code: 'new Promise.all()',
      output: 'Promise.all()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.all()'" }],
    },
    {
      code: 'new Promise.allSettled()',
      output: 'Promise.allSettled()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.allSettled()'" }],
    },
    {
      code: 'new Promise.any()',
      output: 'Promise.any()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.any()'" }],
    },
    {
      code: 'new Promise.race()',
      output: 'Promise.race()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.race()'" }],
    },
    {
      code: 'new Promise.withResolvers()',
      output: 'Promise.withResolvers()',
      errors: [{ message: "Avoid calling 'new' on 'Promise.withResolvers()'" }],
    },
    {
      code: `
        function foo() {
          var a = getA()
          return new Promise.resolve(a)
        }
      `,
      output: `
        function foo() {
          var a = getA()
          return Promise.resolve(a)
        }
      `,
      errors: [{ message: "Avoid calling 'new' on 'Promise.resolve()'" }],
    },
  ],
})
