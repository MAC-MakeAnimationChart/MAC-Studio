// Animated output for the bar chart race: GIF and MP4, both made in the browser with no library.
// The caller draws one canvas per picture; this file turns the pictures into a file.

export type DrawFrame = (frame: number) => Promise<HTMLCanvasElement>
export type VideoJob = {
  count: number // time points (rows) of the race
  secondsPerStep: number // how long the race takes to move from one time point to the next
  onProgress?: (done: number) => void // 0..1
}

const HOLD_SECONDS = 1.5 // the last picture stays a little, so the result can be read
const GIF_FPS = 15
const GIF_MAX_FRAMES = 450
const MP4_FPS = 30
const MP4_MAX_FRAMES = 5400

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

// Which time point (possibly between two rows) each moving picture shows, then how many pictures repeat the last one.
function timeline(job: VideoJob, fps: number, maxFrames: number) {
  if (job.count < 2) throw new Error('시점이 2개 이상 있어야 영상을 만들 수 있어요.')
  const steps = job.count - 1
  const moving = Math.max(2, Math.round(steps * job.secondsPerStep * fps))
  const hold = Math.round(HOLD_SECONDS * fps)
  if (moving + hold > maxFrames) throw new Error('영상이 너무 길어요. 시점당 시간을 줄이거나 시점 수를 줄여 주세요.')
  return { moving, hold, at: (i: number) => (Math.min(i, moving - 1) / (moving - 1)) * steps }
}

// ---------- GIF ----------

// 256 colors: the most common exact colors of a few sample pictures, topped up with grays for the soft edges of text.
function buildPalette(samples: HTMLCanvasElement[]) {
  const counts = new Map<number, number>()
  for (const canvas of samples) {
    const px = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
    for (let i = 0; i < px.length; i += 4) {
      const key = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2]
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }
  const common = [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 224)
    .map(([key]) => key)
  const palette = common.map((key) => [(key >> 16) & 255, (key >> 8) & 255, key & 255])
  for (let g = 0; palette.length < 256; g++) {
    const v = Math.round((g * 255) / 31)
    palette.push([v, v, v])
  }
  return palette
}

function makeIndexer(palette: number[][]) {
  const cache = new Map<number, number>()
  palette.forEach(([r, g, b], i) => cache.set((r << 16) | (g << 8) | b, i))
  return (r: number, g: number, b: number) => {
    const key = (r << 16) | (g << 8) | b
    const known = cache.get(key)
    if (known !== undefined) return known
    let best = 0
    let bestDist = Infinity
    for (let i = 0; i < palette.length; i++) {
      const dr = palette[i][0] - r
      const dg = palette[i][1] - g
      const db = palette[i][2] - b
      const dist = dr * dr + dg * dg + db * db
      if (dist < bestDist) {
        bestDist = dist
        best = i
      }
    }
    cache.set(key, best)
    return best
  }
}

class Bytes {
  data = new Uint8Array(1 << 16)
  length = 0
  push(...values: number[]) {
    this.ensure(values.length)
    for (const v of values) this.data[this.length++] = v
  }
  le16(v: number) {
    this.push(v & 255, (v >> 8) & 255)
  }
  append(bytes: Uint8Array) {
    this.ensure(bytes.length)
    this.data.set(bytes, this.length)
    this.length += bytes.length
  }
  private ensure(extra: number) {
    if (this.length + extra <= this.data.length) return
    const next = new Uint8Array(Math.max(this.data.length * 2, this.length + extra))
    next.set(this.data.subarray(0, this.length))
    this.data = next
  }
  done() {
    return this.data.subarray(0, this.length)
  }
}

// GIF's variable-width LZW. Hash table is a flat array keyed by (prefix code, next byte); `stamp` lets a reset skip clearing it.
const lzwCode = new Int32Array(1 << 20)
const lzwStamp = new Uint32Array(1 << 20)
let lzwGen = 0

function lzw(pixels: Uint8Array) {
  const CLEAR = 256
  const END = 257
  const out = new Bytes()
  let acc = 0
  let accBits = 0
  let size = 9
  let maxCode = 511
  let next = 258
  lzwGen++
  const write = (code: number) => {
    acc |= code << accBits
    accBits += size
    while (accBits >= 8) {
      out.push(acc & 255)
      acc >>>= 8
      accBits -= 8
    }
  }
  write(CLEAR)
  let prefix = pixels[0]
  for (let i = 1; i < pixels.length; i++) {
    const c = pixels[i]
    const key = (prefix << 8) | c
    if (lzwStamp[key] === lzwGen) {
      prefix = lzwCode[key]
      continue
    }
    write(prefix)
    if (next > maxCode && size < 12) {
      size++
      maxCode = (1 << size) - 1
    }
    if (next < 4096) {
      lzwCode[key] = next++
      lzwStamp[key] = lzwGen
    } else {
      write(CLEAR)
      lzwGen++
      size = 9
      maxCode = 511
      next = 258
    }
    prefix = c
  }
  write(prefix)
  write(END)
  if (accBits > 0) out.push(acc & 255)
  return out.done()
}

function subBlocks(out: Bytes, data: Uint8Array) {
  for (let i = 0; i < data.length; i += 255) {
    const part = data.subarray(i, i + 255)
    out.push(part.length)
    out.append(part)
  }
  out.push(0)
}

export async function exportGif(draw: DrawFrame, job: VideoJob, name: string) {
  const line = timeline(job, GIF_FPS, GIF_MAX_FRAMES)
  const total = line.moving
  const steps = job.count - 1
  const first = await draw(0)
  const palette = buildPalette([first, await draw(steps / 2), await draw(steps)])
  const index = makeIndexer(palette)
  const { width, height } = first
  const out = new Bytes()
  out.push(0x47, 0x49, 0x46, 0x38, 0x39, 0x61) // GIF89a
  out.le16(width)
  out.le16(height)
  out.push(0xf7, 0, 0) // global 256-color table
  for (const [r, g, b] of palette) out.push(r, g, b)
  out.push(0x21, 0xff, 0x0b, ...Array.from('NETSCAPE2.0', (ch) => ch.charCodeAt(0)), 3, 1, 0, 0, 0) // loop forever
  const delay = Math.round(100 / GIF_FPS)
  const holdDelay = Math.round(HOLD_SECONDS * 100)
  for (let i = 0; i < total; i++) {
    const canvas = i === 0 ? first : await draw(line.at(i))
    const px = canvas.getContext('2d')!.getImageData(0, 0, width, height).data
    const pixels = new Uint8Array(width * height)
    for (let p = 0, q = 0; p < pixels.length; p++, q += 4) pixels[p] = index(px[q], px[q + 1], px[q + 2])
    out.push(0x21, 0xf9, 4, 0x04) // graphic control: keep the previous picture, then draw over it
    out.le16(i === total - 1 ? holdDelay : delay)
    out.push(0, 0)
    out.push(0x2c)
    out.le16(0)
    out.le16(0)
    out.le16(width)
    out.le16(height)
    out.push(0, 8) // no local table, LZW minimum code size
    subBlocks(out, lzw(pixels))
    job.onProgress?.((i + 1) / total)
    await tick()
  }
  out.push(0x3b)
  download(new Blob([out.done() as BlobPart], { type: 'image/gif' }), `${name}.gif`)
}

// ---------- MP4 ----------

type Sample = { data: Uint8Array; key: boolean }

const u16 = (v: number) => [(v >> 8) & 255, v & 255]
const u32 = (v: number) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]
const text = (s: string) => Array.from(s, (c) => c.charCodeAt(0))
const concat = (parts: (number[] | Uint8Array)[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}
const box = (type: string, ...parts: (number[] | Uint8Array)[]) => {
  const body = concat(parts)
  return concat([u32(body.length + 8), text(type), body])
}
// the identity transform: 3 x 3 numbers, 16.16 fixed point except the last (2.30)
const MATRIX = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)]

// A plain (not fragmented) MP4 with one H.264 track: ftyp, moov with the sample tables, then every picture in one mdat.
function muxMp4(samples: Sample[], description: Uint8Array, width: number, height: number, timescale: number, delta: number) {
  const duration = samples.length * delta
  const ftyp = box('ftyp', text('isom'), u32(512), text('isom'), text('iso2'), text('avc1'), text('mp41'))
  const moov = (offset: number) =>
    box(
      'moov',
      box('mvhd', u32(0), u32(0), u32(0), u32(timescale), u32(duration), u32(0x10000), u16(0x100), u16(0), u32(0), u32(0), MATRIX, new Array(24).fill(0), u32(2)),
      box(
        'trak',
        box('tkhd', u32(3), u32(0), u32(0), u32(1), u32(0), u32(duration), u32(0), u32(0), u16(0), u16(0), u16(0), u16(0), MATRIX, u32(width << 16), u32(height << 16)),
        box(
          'mdia',
          box('mdhd', u32(0), u32(0), u32(0), u32(timescale), u32(duration), u16(0x55c4), u16(0)),
          box('hdlr', u32(0), u32(0), text('vide'), u32(0), u32(0), u32(0), text('VideoHandler'), [0]),
          box(
            'minf',
            box('vmhd', u32(1), u16(0), u16(0), u16(0), u16(0)),
            box('dinf', box('dref', u32(0), u32(1), box('url ', u32(1)))),
            box(
              'stbl',
              box(
                'stsd',
                u32(0),
                u32(1),
                box(
                  'avc1',
                  new Array(6).fill(0),
                  u16(1),
                  u16(0),
                  u16(0),
                  new Array(12).fill(0),
                  u16(width),
                  u16(height),
                  u32(0x480000),
                  u32(0x480000),
                  u32(0),
                  u16(1),
                  new Array(32).fill(0),
                  u16(0x18),
                  u16(0xffff),
                  box('avcC', description),
                ),
              ),
              box('stts', u32(0), u32(1), u32(samples.length), u32(delta)),
              box(
                'stss',
                u32(0),
                u32(samples.filter((s) => s.key).length),
                samples.flatMap((s, i) => (s.key ? u32(i + 1) : [])),
              ),
              box('stsc', u32(0), u32(1), u32(1), u32(samples.length), u32(1)),
              box(
                'stsz',
                u32(0),
                u32(0),
                u32(samples.length),
                samples.flatMap((s) => u32(s.data.length)),
              ),
              box('stco', u32(0), u32(1), u32(offset)),
            ),
          ),
        ),
      ),
    )
  const moovSize = moov(0).length // the chunk offset has a fixed size, so the box size does not depend on it
  const mdat = box('mdat', ...samples.map((s) => s.data))
  return concat([ftyp, moov(ftyp.length + moovSize + 8), mdat])
}

export function canExportMp4() {
  return typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined'
}

export async function exportMp4(draw: DrawFrame, job: VideoJob, name: string) {
  if (!canExportMp4()) throw new Error('이 브라우저는 MP4를 만들 수 없어요. 최신 크롬·엣지·사파리를 쓰거나 GIF로 내려받아 주세요.')
  const line = timeline(job, MP4_FPS, MP4_MAX_FRAMES)
  const first = await draw(0)
  // H.264 needs even sizes; a picture with an odd side is copied onto a canvas one pixel larger
  const width = first.width + (first.width % 2)
  const height = first.height + (first.height % 2)
  const fit = (canvas: HTMLCanvasElement) => {
    if (canvas.width === width && canvas.height === height) return canvas
    const padded = document.createElement('canvas')
    padded.width = width
    padded.height = height
    const ctx = padded.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(canvas, 0, 0)
    return padded
  }
  const base = { width, height, bitrate: 6_000_000, framerate: MP4_FPS, avc: { format: 'avc' as const } }
  let config: VideoEncoderConfig | null = null
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42001f']) {
    const tried = { ...base, codec }
    if ((await VideoEncoder.isConfigSupported(tried).catch(() => null))?.supported) {
      config = tried
      break
    }
  }
  if (!config) throw new Error('이 브라우저는 MP4를 만들 수 없어요. 최신 크롬·엣지·사파리를 쓰거나 GIF로 내려받아 주세요.')

  const samples: Sample[] = []
  const state: { description: Uint8Array | null; failure: Error | null } = { description: null, failure: null }
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const raw = meta?.decoderConfig?.description
      if (raw && !state.description) state.description = new Uint8Array(ArrayBuffer.isView(raw) ? raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) : raw)
      const data = new Uint8Array(chunk.byteLength)
      chunk.copyTo(data)
      samples.push({ data, key: chunk.type === 'key' })
    },
    error: (e) => {
      state.failure = e instanceof Error ? e : new Error('영상을 만들지 못했어요.')
    },
  })
  encoder.configure(config)
  const total = line.moving + line.hold
  const micro = 1_000_000 / MP4_FPS
  let canvas = fit(first)
  for (let i = 0; i < total; i++) {
    if (state.failure) throw state.failure
    if (i > 0 && i < line.moving) canvas = fit(await draw(line.at(i)))
    const frame = new VideoFrame(canvas, { timestamp: Math.round(i * micro), duration: Math.round(micro) })
    encoder.encode(frame, { keyFrame: i % (MP4_FPS * 2) === 0 })
    frame.close()
    while (encoder.encodeQueueSize > 8) await tick()
    job.onProgress?.((i + 1) / total)
    if (i % 4 === 0) await tick()
  }
  await encoder.flush()
  encoder.close()
  if (state.failure) throw state.failure
  const { description } = state
  if (!description || !samples.length) throw new Error('영상을 만들지 못했어요.')
  const timescale = MP4_FPS * 1000
  const bytes = muxMp4(samples, description, width, height, timescale, 1000)
  download(new Blob([bytes as BlobPart], { type: 'video/mp4' }), `${name}.mp4`)
}
