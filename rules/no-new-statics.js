'use strict'

const PROMISE_STATICS = require('./lib/promise-statics')
const getDocsUrl = require('./lib/get-docs-url')
const { getSourceCode } = require('./lib/eslint-compat')

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow calling `new` on a Promise static method.',
      url: getDocsUrl('no-new-statics'),
    },
    fixable: 'code',
    schema: [],
    messages: {
      avoidNewStatic: "Avoid calling 'new' on 'Promise.{{ name }}()'",
    },
  },
  create(context) {
    const sourceCode = getSourceCode(context)
    return {
      NewExpression(node) {
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.object.name === 'Promise' &&
          PROMISE_STATICS.has(node.callee.property.name)
        ) {
          context.report({
            node,
            messageId: 'avoidNewStatic',
            data: { name: node.callee.property.name },
            fix(fixer) {
              const keyword = sourceCode.getFirstToken(node)
              const next = sourceCode.getTokenAfter(keyword, {
                includeComments: true,
              })
              // Avoid moving comments or exposing a leading parenthesis.
              if (next.value === '(' || next.range[0] !== node.callee.range[0])
                return null

              const removeNew = fixer.removeRange([
                keyword.range[0],
                next.range[0],
              ])
              if (node.range[1] === node.callee.range[1]) {
                return [removeNew, fixer.insertTextAfter(node, '()')]
              }
              return removeNew
            },
          })
        }
      },
    }
  },
}
