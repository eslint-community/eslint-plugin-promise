'use strict'

const { getAncestors } = require('./lib/eslint-compat')
const getDocsUrl = require('./lib/get-docs-url')
const isPromise = require('./lib/is-promise')

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow return statements in `finally()`.',
      url: getDocsUrl('no-return-in-finally'),
    },
    schema: [],
    messages: {
      avoidReturnInFinally: 'No return in finally',
    },
  },
  create(context) {
    const reportedCallbacks = new WeakSet()

    return {
      ':function ReturnStatement'(node) {
        // Only the nearest function owns this return, even inside nested blocks.
        const callback = getAncestors(context, node)
          .reverse()
          .find((ancestor) =>
            [
              'ArrowFunctionExpression',
              'FunctionExpression',
              'FunctionDeclaration',
            ].includes(ancestor.type),
          )
        const call = callback.parent

        if (
          call.type !== 'CallExpression' ||
          call.arguments[0] !== callback ||
          !isPromise(call) ||
          call.callee.property.name !== 'finally' ||
          reportedCallbacks.has(callback)
        ) {
          return
        }

        reportedCallbacks.add(callback)
        context.report({
          node: call.callee.property,
          messageId: 'avoidReturnInFinally',
        })
      },
    }
  },
}
