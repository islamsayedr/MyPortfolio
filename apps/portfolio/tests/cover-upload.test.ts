import assert from 'node:assert/strict'
import test from 'node:test'
import { COVER_MAX_BYTES, validateCoverFile, validateCoverMetadata } from '../src/work/cover-file'
import { boundedServerFunctionRequest, SERVER_FUNCTION_MAX_BYTES } from '../src/server/request-body'

const png = new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0])

test('cover validation accepts JPEG/PNG/WebP signatures, not just filenames', async () => {
  assert.deepEqual(await validateCoverFile(new File([png], 'anything.txt', { type: 'image/png' })), { mime: 'image/png', extension: 'png' })
  assert.equal((await validateCoverFile(new File([new Uint8Array([255,216,255,224])], 'image.jpg', { type: 'image/jpeg' }))).extension, 'jpg')
  assert.equal((await validateCoverFile(new File(['RIFF1234WEBPdata'], 'image.webp', { type: 'image/webp' }))).extension, 'webp')
  await assert.rejects(validateCoverFile(new File(['<svg onload="alert(1)">'], 'fake.png', { type: 'image/png' })), /does not match/)
  await assert.rejects(validateCoverFile(new File(['<svg/>'], 'image.svg', { type: 'image/svg+xml' })), /JPEG, PNG, or WebP/)
  assert.throws(() => validateCoverMetadata({ size: 0, type: 'image/png' }), /5 MB/)
  assert.throws(() => validateCoverMetadata({ size: COVER_MAX_BYTES + 1, type: 'image/png' }), /5 MB/)
})

test('server function body limiting preserves valid multipart files', async () => {
  const form = new FormData(); form.set('file', new File([png], 'cover.png', { type: 'image/png' }))
  const request = new Request('https://example.com/_serverFn/test', { method: 'POST', body: form })
  const result = await boundedServerFunctionRequest(request)
  assert.ok(result instanceof Request)
  const data = await result.formData()
  const file = data.get('file') as File
  assert.equal(file.name, 'cover.png')
  assert.deepEqual(new Uint8Array(await file.arrayBuffer()), png)
})

test('body limiting rejects oversized declared and streamed requests', async () => {
  const declared = await boundedServerFunctionRequest(new Request('https://example.com/_serverFn/test', { method: 'POST', body: 'a', headers: { 'content-length': String(SERVER_FUNCTION_MAX_BYTES + 1) } }))
  assert.ok(declared instanceof Response); assert.equal(declared.status, 413)
  const stream = new ReadableStream<Uint8Array>({ start(controller) { controller.enqueue(new Uint8Array(SERVER_FUNCTION_MAX_BYTES)); controller.enqueue(new Uint8Array(1)); controller.close() } })
  const request = new Request('https://example.com/_serverFn/test', { method: 'POST', body: stream, duplex: 'half' } as RequestInit)
  const streamed = await boundedServerFunctionRequest(request)
  assert.ok(streamed instanceof Response); assert.equal(streamed.status, 413)
})
