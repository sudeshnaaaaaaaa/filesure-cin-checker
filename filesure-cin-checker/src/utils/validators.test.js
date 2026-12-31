
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { validateCIN } from './validateCIN.js'
import { validateLLPIN } from './validateLLPIN.js'

// CIN tests

test('Valid CIN is decoded correctly', () => {
  const result = validateCIN('L12345MH2020PLC123456')

  assert.equal(result.valid, true)
  assert.equal(result.status, 'Listed')
  assert.equal(result.state, 'Maharashtra')
  assert.equal(result.incorporationYear, '2020')
})

test('Invalid CIN starting character is rejected', () => {
  const result = validateCIN('X12345MH2020PLC123456')

  assert.equal(result.valid, false)
  assert.ok(result.errors.length > 0)
})

test('CIN with incorrect length is rejected', () => {
  const result = validateCIN('L12345MH2020PLC12345')

  assert.equal(result.valid, false)
})

test('Unknown state code produces a warning', () => {
  const result = validateCIN('L12345ZZ2020PLC123456')

  assert.equal(result.valid, true)
  assert.ok(result.warnings.length > 0)
})

// LLPIN tests

test('Valid LLPIN is accepted', () => {
  const result = validateLLPIN('ABC-1234')

  assert.equal(result.isValid, true)
  assert.equal(result.normalized, 'ABC-1234')
})

test('LLPIN without hyphen is normalized', () => {
  const result = validateLLPIN('ABC1234')

  assert.equal(result.isValid, true)
  assert.equal(result.normalized, 'ABC-1234')
})

test('Invalid LLPIN is rejected', () => {
  const result = validateLLPIN('AB-1234')

  assert.equal(result.isValid, false)
})

test('Empty LLPIN is rejected', () => {
  const result = validateLLPIN('')

  assert.equal(result.isValid, false)
})
