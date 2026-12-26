# Enforce the use of `catch()` on un-returned promises (`promise/catch-or-return`)

💼 This rule is enabled in the following configs: ✅ `flat/recommended`, ✅
`recommended`.

<!-- end auto-generated rule header -->

## Rule Details

By default, end a promise chain with `catch()` or return it so the caller can
handle the rejection.

The rule reports this chain because the function discards the promise.

```js
function loadData() {
  myPromise.then(doSomething)
}
```

Both functions below satisfy the rule. The first returns the promise and the
second handles rejection locally.

```js
function loadData() {
  return myPromise.then(doSomething)
}

function loadDataAndHandleErrors() {
  myPromise.then(doSomething).catch(handleErrors)
}
```

## Options

### `allowThen`

The second argument to `then()` can also be used to handle a promise rejection,
but it won't catch any errors from the first argument callback. Because of this,
this rule reports usage of `then()` with two arguments without `catch()` by
default.

However, you can use `{ allowThen: true }` to allow using `then()` with two
arguments instead of `catch()` to handle promise rejections.

Examples of **incorrect** code for the default `{ allowThen: false }` option:

```js
myPromise.then(doSomething, handleErrors)
myPromise.then(null, handleErrors)
```

Examples of **correct** code for the `{ allowThen: true }` option:

```js
myPromise.then(doSomething, handleErrors)
myPromise.then(null, handleErrors)
myPromise.then(doSomething).catch(handleErrors)
```

### `allowThenStrict`

`allowThenStrict` is similar to `allowThen` but it only permits `then` when the
fulfillment handler is `null`. This option ensures that the final rejected
handler works like a `catch` and can handle any uncaught errors from the final
`then`.

Examples of **incorrect** code for the default `{ allowThenStrict: false }`
option:

```js
myPromise.then(doSomething, handleErrors)
myPromise.then(null, handleErrors)
```

Examples of **correct** code for the `{ allowThenStrict: true }` option:

```js
myPromise.then(null, handleErrors)
myPromise.then(doSomething).catch(handleErrors)
```

Examples of **incorrect** code for the `{ allowThenStrict: true }` option:

```js
myPromise.then(doSomething, handleErrors)
```

### `allowFinally`

Set `allowFinally` to `true` to allow cleanup after a chain that already
satisfies the rule. The following entry goes in the `rules` section of your
ESLint configuration.

```json
{
  "promise/catch-or-return": ["error", { "allowFinally": true }]
}
```

The rule still reports this chain because it has no rejection handler.

```js
myPromise.then(doSomething).finally(cleanUp)
```

This chain passes because `catch()` handles rejection before cleanup.

```js
myPromise.then(doSomething).catch(handleErrors).finally(cleanUp)
```

Adding `'finally'` to `terminationMethod` allows both examples. A `finally()`
callback runs on either outcome and does not handle a rejection by itself.

### `terminationMethod`

You can pass a `{ terminationMethod: 'done' }` as an option to this rule to
require `done()` instead of `catch()` at the end of the promise chain. This is
useful for many non-standard Promise implementations.

You can also pass an array of methods such as
`{ terminationMethod: ['catch', 'asCallback', 'finally'] }`.

This will allow any of

```js
Promise.resolve(1)
  .then(() => {
    throw new Error('oops')
  })
  .catch(logerror)
Promise.resolve(1)
  .then(() => {
    throw new Error('oops')
  })
  .asCallback(cb)
Promise.resolve(1)
  .then(() => {
    throw new Error('oops')
  })
  .finally(cleanUp)
```
