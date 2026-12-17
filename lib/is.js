'use strict'

const { safeParse } = require('fast-content-type-parse')
const mimeTypes = require('mime-types')
const { hasBody, DEFAULT_LOOKUP, normalize, match } = require('type-is')

// RFC 6838 media-type validation (matches media-typer.test() used by type-is v2)
const MEDIA_TYPE_REGEXP = /^[a-z0-9][a-z0-9!#$&^_-]{0,126}\/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}$/
// RFC 9110 token/token pattern validation for candidate patterns (allows wildcards)
const TYPE_PATTERN_REGEXP = /^[!#$%&'*+\-.^_`|~0-9a-z]+\/[!#$%&'*+\-.^_`|~0-9a-z]+$/

const typeIsOptions = {
  lookup (value) {
    return DEFAULT_LOOKUP(value) || mimeTypes.lookup(value) || undefined
  }
}

// Preserve type-is v2 request.is behavior on top of type-is v3
function is (...types) {
  const req = this.raw
  if (!hasBody(req)) return null

  const value = req.headers['content-type']
  if (!value) return false

  const { type: actualType } = safeParse(value)
  if (!MEDIA_TYPE_REGEXP.test(actualType)) return false

  const typeList = types.length === 1 && Array.isArray(types[0])
    ? types[0]
    : types

  if (typeList.length === 0) {
    return actualType
  }

  for (let i = 0; i < typeList.length; i++) {
    const candidate = typeList[i]
    if (typeof candidate !== 'string') continue
    const normalized = normalize(candidate.toLowerCase(), typeIsOptions)
    if (TYPE_PATTERN_REGEXP.test(normalized) && match(normalized)(actualType)) {
      return candidate[0] === '+' || candidate.includes('*')
        ? actualType
        : candidate
    }
  }

  return false
}

module.exports = is
