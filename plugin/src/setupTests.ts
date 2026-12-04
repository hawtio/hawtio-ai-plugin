// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'
import { ReadableStream } from 'stream/web'
import { TextDecoder, TextEncoder } from 'util'

Object.assign(global, {
  TextEncoder,
  TextDecoder,
  ReadableStream,
})

// hawtio-core fetches 'hawtconfig.json' relative to the jsdom origin (http://localhost/), but no server is running in
// tests. The failure is harmless (empty config is used), so hide just these logs to keep the test output readable.
const originalConsoleError = console.error
console.error = (...args: unknown[]) => {
  // jsdom errors come from another realm, so duck-type them instead of using instanceof
  const [first] = args as [{ message?: string; type?: string } | undefined]
  const isJsdomConnectionError = first?.message === 'AggregateError' && first?.type === 'XMLHttpRequest'
  // Logger passes the message in several arguments, e.g. ['[hawtio-core-config]', 'Error fetching', 'hawtconfig.json', ...]
  const isHawtconfigError = args
    .filter(arg => typeof arg === 'string')
    .join(' ')
    .includes('Error fetching hawtconfig.json')
  if (isJsdomConnectionError || isHawtconfigError) {
    return
  }
  originalConsoleError(...args)
}
