'use strict'

const { test } = require('node:test')
const Fastify = require('fastify')
const Sensible = require('../index')

test('request.is API', (t, done) => {
  t.plan(3)

  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is('json'))
  })

  fastify.inject({
    method: 'GET',
    url: '/',
    payload: { foo: 'bar' }
  }, (err, res) => {
    t.assert.ifError(err)
    t.assert.strictEqual(res.statusCode, 200)
    t.assert.deepStrictEqual(
      res.payload,
      'json'
    )
    done()
  })
})

test('request.is API (with array)', (t, done) => {
  t.plan(3)

  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is(['html', 'json']))
  })

  fastify.inject({
    method: 'GET',
    url: '/',
    payload: { foo: 'bar' }
  }, (err, res) => {
    t.assert.ifError(err)
    t.assert.strictEqual(res.statusCode, 200)
    t.assert.deepStrictEqual(
      res.payload,
      'json'
    )
    done()
  })
})

test('request.is API (with multiple types)', (t, done) => {
  t.plan(3)

  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is('html', 'json'))
  })

  fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  }, (err, res) => {
    t.assert.ifError(err)
    t.assert.strictEqual(res.statusCode, 200)
    t.assert.strictEqual(res.payload, 'json')
    done()
  })
})

test('request.is API (without types)', (t, done) => {
  t.plan(3)

  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is())
  })

  fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  }, (err, res) => {
    t.assert.ifError(err)
    t.assert.strictEqual(res.statusCode, 200)
    t.assert.strictEqual(res.payload, 'application/json')
    done()
  })
})

test('request.is API (no body)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.get('/', (req, reply) => {
    result = req.is('json')
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/'
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, null)
})

test('request.is API (missing content-type header)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.get('/', (req, reply) => {
    result = req.is('json')
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: { 'content-length': '0' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (invalid content-type header)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.get('/', (req, reply) => {
    result = req.is('json')
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'invalid'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (wildcard content-type header application/*)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.get('/', (req, reply) => {
    result = req.is()
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'application/*'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (wildcard content-type header */*)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.get('/', (req, reply) => {
    result = req.is()
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': '*/*'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (empty array)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is([]))
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'application/json')
})

test('request.is API (no match)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.post('/', (req, reply) => {
    result = req.is('html')
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (candidate with parameters returns false)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.post('/', (req, reply) => {
    result = req.is('application/json; charset=utf-8')
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    payload: JSON.stringify({ foo: 'bar' })
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (invalid candidate type)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.post('/', (req, reply) => {
    result = req.is('invalid')
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (non-string candidate type)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  let result
  fastify.post('/', (req, reply) => {
    result = req.is(123)
    reply.send('ok')
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(result, false)
})

test('request.is API (invalid candidate followed by valid type)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is('invalid', 'json'))
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'json')
})

test('request.is API (shorthand before full mime type)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is('json', 'application/json'))
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'json')
})

test('request.is API (full mime type before shorthand)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is('application/json', 'json'))
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'application/json')
})

test('request.is API (html shorthand)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is('html'))
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'text/html; charset=utf-8'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'html')
})

test('request.is API (urlencoded shorthand)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is('urlencoded'))
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'application/x-www-form-urlencoded'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'urlencoded')
})

test('request.is API (multipart shorthand)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is('multipart'))
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'multipart/form-data; boundary=---'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'multipart')
})

test('request.is API (wildcard)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is('application/*'))
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'application/json'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'application/json')
})

test('request.is API (+suffix)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is('+json'))
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'application/vnd.api+json'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'application/vnd.api+json')
})

test('request.is API (case-insensitive shorthand)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is('JSON'))
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'JSON')
})

test('request.is API (case-insensitive full mime type)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is('Application/JSON'))
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'Application/JSON')
})

test('request.is API (case-insensitive wildcard)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.post('/', (req, reply) => {
    reply.send(req.is('APPLICATION/*'))
  })

  const res = await fastify.inject({
    method: 'POST',
    url: '/',
    payload: { foo: 'bar' }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'application/json')
})

test('request.is API (case-insensitive +suffix)', async (t) => {
  const fastify = Fastify()
  fastify.register(Sensible)

  fastify.get('/', (req, reply) => {
    reply.send(req.is('+JSON'))
  })

  const res = await fastify.inject({
    method: 'GET',
    url: '/',
    headers: {
      'content-length': '0',
      'content-type': 'application/vnd.api+json'
    }
  })

  t.assert.strictEqual(res.statusCode, 200)
  t.assert.strictEqual(res.payload, 'application/vnd.api+json')
})
