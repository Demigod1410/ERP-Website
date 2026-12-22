import zlib from 'zlib'
import { DEPARTMENTS } from '@/lib/constants'

export interface ParsedResumeData {
  fullName?: string
  email?: string
  phone?: string
  department?: string
  graduationYear?: number
  cgpa?: number
  backlogs?: number
  skills: string[]
  textPreview: string
  extractionSource: 'pdf' | 'docx' | 'text' | 'fallback'
  characterCount: number
}

const KNOWN_SKILLS = [
  'JavaScript',
  'TypeScript',
  'React',
  'Next.js',
  'Vue.js',
  'Angular',
  'Node.js',
  'Express.js',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Bootstrap',
  'Sass',
  'Python',
  'Java',
  'Spring Boot',
  'C++',
  'C#',
  'C Programming',
  'Go',
  'Rust',
  'PHP',
  'Ruby',
  'Kotlin',
  'Swift',
  'Dart',
  'Flutter',
  'React Native',
  'SQL',
  'MySQL',
  'PostgreSQL',
  'MongoDB',
  'Redis',
  'Firebase',
  'Supabase',
  'SQLite',
  'Oracle',
  'GraphQL',
  'REST API',
  'Django',
  'Flask',
  'FastAPI',
  'ASP.NET',
  'AWS',
  'Azure',
  'GCP',
  'Cloud',
  'Docker',
  'Kubernetes',
  'Git',
  'GitHub',
  'Linux',
  'CI/CD',
  'Jenkins',
  'Terraform',
  'Data Structures',
  'Algorithms',
  'System Design',
  'OOP',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Machine Learning',
  'Deep Learning',
  'Data Science',
  'Artificial Intelligence',
  'NLP',
  'Computer Vision',
  'TensorFlow',
  'PyTorch',
  'Scikit-learn',
  'Pandas',
  'NumPy',
  'Power BI',
  'Tableau',
  'Excel',
  'Figma',
  'UI/UX',
  'Jest',
  'Cypress',
  'Selenium',
  'Playwright',
  'Postman',
  'Jira',
  'Agile',
  'Scrum',
  'Cybersecurity',
  'Networking',
  'DevOps',
  'Blockchain',
  'Solidity',
  'Embedded Systems',
  'VLSI',
  'MATLAB',
  'Arduino',
  'Raspberry Pi',
  'IoT',
  'AutoCAD',
  'SolidWorks',
  'CATIA',
  'ANSYS',
  'STAAD Pro',
  'Revit',
  'PLC',
  'SCADA',
  'Project Management',
  'Problem Solving',
  'Communication',
  'Leadership',
  'Teamwork',
]

const SKILL_ALIASES: Record<string, string> = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  reactjs: 'React',
  'react.js': 'React',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  express: 'Express.js',
  expressjs: 'Express.js',
  'express.js': 'Express.js',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  'tailwind css': 'Tailwind CSS',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  mongo: 'MongoDB',
  mongodb: 'MongoDB',
  dsa: 'Data Structures',
  'data structures and algorithms': 'Data Structures',
  'data structures': 'Data Structures',
  ml: 'Machine Learning',
  'machine learning': 'Machine Learning',
  dl: 'Deep Learning',
  'deep learning': 'Deep Learning',
  ai: 'Artificial Intelligence',
  'artificial intelligence': 'Artificial Intelligence',
  'c language': 'C Programming',
  'c programming': 'C Programming',
  'spring-boot': 'Spring Boot',
  'springboot': 'Spring Boot',
  'rest apis': 'REST API',
  restful: 'REST API',
  'restful api': 'REST API',
  'google cloud': 'GCP',
  'amazon web services': 'AWS',
  'microsoft azure': 'Azure',
  'object oriented programming': 'OOP',
  autocad: 'AutoCAD',
  solidworks: 'SolidWorks',
}

const DEPARTMENT_PATTERNS: Array<{ department: string; pattern: RegExp }> = [
  {
    department: 'Computer Science',
    pattern: /\b(computer\s+science(?:\s*(?:&|and)\s*engineering)?|b\.?\s*tech\s*(?:in\s*)?cse|cse|cs\s*&\s*e)\b/i,
  },
  {
    department: 'Information Technology',
    pattern: /\b(information\s+technology|b\.?\s*tech\s*(?:in\s*)?it|info\s*tech)\b/i,
  },
  {
    department: 'Electronics & Communication',
    pattern: /\b(electronics\s*(?:&|and)\s*communication(?:\s*engineering)?|b\.?\s*tech\s*(?:in\s*)?ece|ece)\b/i,
  },
  {
    department: 'Electrical Engineering',
    pattern: /\b(electrical(?:\s*(?:&|and)\s*electronics)?\s*engineering|b\.?\s*tech\s*(?:in\s*)?eee?|eee)\b/i,
  },
  {
    department: 'Mechanical Engineering',
    pattern: /\b(mechanical\s+engineering|b\.?\s*tech\s*(?:in\s*)?me)\b/i,
  },
  {
    department: 'Civil Engineering',
    pattern: /\b(civil\s+engineering|b\.?\s*tech\s*(?:in\s*)?ce)\b/i,
  },
]

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
}

function readZipEntriesMatching(buffer: Buffer, matcher: (name: string) => boolean): string[] {
  const results: string[] = []
  const eocdSig = 0x06054b50
  let eocdOffset = -1
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65558); i--) {
    if (buffer.readUInt32LE(i) === eocdSig) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset === -1) return results

  const cdCount = buffer.readUInt16LE(eocdOffset + 10)
  let cdOffset = buffer.readUInt32LE(eocdOffset + 16)

  for (let entryIndex = 0; entryIndex < cdCount; entryIndex++) {
    if (cdOffset + 46 > buffer.length) break
    if (buffer.readUInt32LE(cdOffset) !== 0x02014b50) break

    const method = buffer.readUInt16LE(cdOffset + 10)
    const compressedSize = buffer.readUInt32LE(cdOffset + 20)
    const nameLen = buffer.readUInt16LE(cdOffset + 28)
    const extraLen = buffer.readUInt16LE(cdOffset + 30)
    const commentLen = buffer.readUInt16LE(cdOffset + 32)
    const localHeaderOffset = buffer.readUInt32LE(cdOffset + 42)
    const name = buffer.toString('utf8', cdOffset + 46, cdOffset + 46 + nameLen)

    if (matcher(name)) {
      if (localHeaderOffset + 30 <= buffer.length && buffer.readUInt32LE(localHeaderOffset) === 0x04034b50) {
        const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26)
        const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28)
        const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen
        const compressed = buffer.subarray(dataStart, dataStart + compressedSize)
        try {
          if (method === 0) results.push(compressed.toString('utf8'))
          else if (method === 8) results.push(zlib.inflateRawSync(compressed).toString('utf8'))
        } catch {
          // Skip malformed zip entry.
        }
      }
    }

    cdOffset += 46 + nameLen + extraLen + commentLen
  }

  return results
}

function xmlToPlainText(xml: string): string {
  const withBreaks = xml
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<\/w:tr>/g, '\n')
    .replace(/<\/w:tc>/g, ' | ')
    .replace(/<w:tab[^>]*\/>/g, ' ')
    .replace(/<[^>]+>/g, '')
  return decodeXmlEntities(withBreaks)
}

function extractTextFromDocx(buffer: Buffer): { text: string; mailtoEmails: string[] } {
  const headerXmls = readZipEntriesMatching(buffer, (name) => /^word\/header\d*\.xml$/i.test(name))
  const bodyXmls = readZipEntriesMatching(buffer, (name) => name === 'word/document.xml')
  const footerXmls = readZipEntriesMatching(buffer, (name) => /^word\/footer\d*\.xml$/i.test(name))
  const relXmls = readZipEntriesMatching(buffer, (name) => /^word\/_rels\/.*\.rels$/i.test(name))

  const mailtoEmails: string[] = []
  for (const rel of relXmls) {
    const matches = rel.match(/mailto:([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/gi) || []
    for (const match of matches) {
      mailtoEmails.push(match.replace(/^mailto:/i, '').toLowerCase())
    }
  }

  const sections = [...headerXmls, ...bodyXmls, ...footerXmls].map(xmlToPlainText).filter(Boolean)
  return { text: sections.join('\n'), mailtoEmails }
}

function decodePdfLiteralString(raw: string): string {
  let out = ''
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]
    if (ch === '\\' && i + 1 < raw.length) {
      const next = raw[++i]
      if (next === 'n') out += '\n'
      else if (next === 'r') out += '\r'
      else if (next === 't') out += '\t'
      else if (next === 'b') out += '\b'
      else if (next === 'f') out += '\f'
      else if (next === '(' || next === ')' || next === '\\') out += next
      else if (/[0-7]/.test(next)) {
        let octal = next
        if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) octal += raw[++i]
        if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) octal += raw[++i]
        out += String.fromCharCode(parseInt(octal, 8))
      } else if (next === '\r' || next === '\n') {
        if (next === '\r' && raw[i + 1] === '\n') i++
      } else {
        out += next
      }
    } else {
      out += ch
    }
  }
  return out
}

function decodeHexToUnicodeString(hex: string): string {
  const clean = hex.replace(/\s+/g, '')
  if (!clean) return ''
  const padded = clean.length % 2 === 1 ? `${clean}0` : clean
  let out = ''
  if (padded.length >= 4 && padded.length % 4 === 0) {
    for (let i = 0; i < padded.length; i += 4) {
      const code = parseInt(padded.slice(i, i + 4), 16)
      if (code >= 32) out += String.fromCharCode(code)
    }
  } else {
    for (let i = 0; i < padded.length; i += 2) {
      const code = parseInt(padded.slice(i, i + 2), 16)
      if (code >= 32) out += String.fromCharCode(code)
    }
  }
  return out
}

function parseToUnicodeCMap(cmapText: string, map: Map<string, string>) {
  // beginbfchar ... endbfchar
  const charBlockRegex = /beginbfchar([\s\S]*?)endbfchar/g
  let blockMatch: RegExpExecArray | null
  while ((blockMatch = charBlockRegex.exec(cmapText)) !== null) {
    const pairRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g
    let pair: RegExpExecArray | null
    while ((pair = pairRegex.exec(blockMatch[1])) !== null) {
      const src = pair[1].toUpperCase()
      const dst = decodeHexToUnicodeString(pair[2])
      if (dst) map.set(src, dst)
    }
  }

  // beginbfrange ... endbfrange
  const rangeBlockRegex = /beginbfrange([\s\S]*?)endbfrange/g
  while ((blockMatch = rangeBlockRegex.exec(cmapText)) !== null) {
    const simpleRangeRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g
    let match: RegExpExecArray | null
    while ((match = simpleRangeRegex.exec(blockMatch[1])) !== null) {
      const startHex = match[1].toUpperCase()
      const endHex = match[2].toUpperCase()
      const width = startHex.length
      const start = parseInt(startHex, 16)
      const end = parseInt(endHex, 16)
      let dstCode = parseInt(match[3], 16)
      if (end >= start && end - start < 512) {
        for (let code = start; code <= end; code++, dstCode++) {
          const key = code.toString(16).toUpperCase().padStart(width, '0')
          if (dstCode >= 32 && dstCode <= 0xffff) {
            map.set(key, String.fromCharCode(dstCode))
          }
        }
      }
    }
  }
}

function decodePdfHexString(hex: string, cmap?: Map<string, string>): string {
  const clean = hex.replace(/\s+/g, '').toUpperCase()
  if (!clean) return ''

  // Try ToUnicode CMap first (2-byte CID codes, then 1-byte codes)
  if (cmap && cmap.size > 0) {
    if (clean.length % 4 === 0) {
      let mapped = ''
      let hits = 0
      const total = clean.length / 4
      for (let i = 0; i < clean.length; i += 4) {
        const key = clean.slice(i, i + 4)
        const val = cmap.get(key)
        if (val !== undefined) {
          mapped += val
          hits++
        } else {
          mapped += decodeHexToUnicodeString(key)
        }
      }
      if (hits > 0 && hits >= total * 0.4) return mapped
    }
    if (clean.length % 2 === 0) {
      let mapped = ''
      let hits = 0
      const total = clean.length / 2
      for (let i = 0; i < clean.length; i += 2) {
        const key = clean.slice(i, i + 2)
        const val = cmap.get(key)
        if (val !== undefined) {
          mapped += val
          hits++
        }
      }
      if (hits > 0 && hits >= total * 0.4) return mapped
    }
  }

  const padded = clean.length % 2 === 1 ? `${clean}0` : clean
  const bytes: number[] = []
  for (let i = 0; i < padded.length; i += 2) {
    bytes.push(parseInt(padded.slice(i, i + 2), 16))
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let out = ''
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      out += String.fromCharCode((bytes[i] << 8) | bytes[i + 1])
    }
    return out
  }
  return bytes.map((byte) => (byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '')).join('')
}

function extractTextOperatorsFromPdfContent(content: string, cmap?: Map<string, string>): string {
  const output: string[] = []
  const appendText = (text: string) => {
    if (!text) return
    output.push(text)
  }
  const appendNewline = () => {
    if (output.length > 0 && !output[output.length - 1].endsWith('\n')) {
      output.push('\n')
    }
  }
  const appendSpace = () => {
    if (output.length === 0) return
    const last = output[output.length - 1]
    if (!last.endsWith(' ') && !last.endsWith('\n')) {
      output.push(' ')
    }
  }

  const scanSegment = (segment: string) => {
    let i = 0
    let inArray = false
    while (i < segment.length) {
      const ch = segment[i]

      if (ch === '[') {
        inArray = true
        i++
        continue
      }
      if (ch === ']') {
        inArray = false
        i++
        continue
      }

      if (ch === '(') {
        let depth = 1
        const start = i + 1
        i++
        while (i < segment.length && depth > 0) {
          if (segment[i] === '\\') {
            i += 2
            continue
          }
          if (segment[i] === '(') depth++
          else if (segment[i] === ')') depth--
          i++
        }
        const decoded = decodePdfLiteralString(segment.slice(start, i - 1))
        appendText(decoded)
        continue
      }

      if (ch === '<' && segment[i + 1] !== '<') {
        const end = segment.indexOf('>', i + 1)
        if (end !== -1) {
          const decoded = decodePdfHexString(segment.slice(i + 1, end), cmap)
          appendText(decoded)
          i = end + 1
          continue
        }
      }

      // Inside TJ arrays, negative kerning offsets <= -120 represent word spaces
      if (inArray && (ch === '-' || (ch >= '0' && ch <= '9'))) {
        let numStr = ch
        i++
        while (i < segment.length && /[0-9.]/.test(segment[i])) {
          numStr += segment[i++]
        }
        const kerning = Number(numStr)
        if (Number.isFinite(kerning) && kerning <= -120) {
          appendSpace()
        }
        continue
      }

      // Line break operators: T*, Td, TD, Tm, ', "
      if (ch === 'T' && (segment[i + 1] === '*' || segment[i + 1] === 'd' || segment[i + 1] === 'D' || segment[i + 1] === 'm')) {
        const op = segment[i + 1]
        if (op === '*') {
          appendNewline()
        } else {
          // Check preceding two numbers for Td/TD/Tm vertical move; if same line, add space
          const before = segment.slice(Math.max(0, i - 48), i).trim()
          const nums = before.match(/-?\d+(?:\.\d+)?/g)
          if (nums && nums.length >= 2) {
            const yVal = Number(nums[nums.length - 1])
            const xVal = Number(nums[nums.length - 2])
            if (op === 'm') {
              appendNewline()
            } else if (Math.abs(yVal) > 1.5) {
              appendNewline()
            } else if (xVal > 2) {
              appendSpace()
            }
          } else {
            appendNewline()
          }
        }
        i += 2
        continue
      }

      if (ch === "'" || ch === '"') {
        appendNewline()
        i++
        continue
      }

      // Separate consecutive Tj calls with a space only if neither ends/starts cleanly
      if (ch === 'T' && segment[i + 1] === 'j') {
        i += 2
        continue
      }

      i++
    }
  }

  const btRegex = /BT\b([\s\S]*?)ET\b/g
  let btMatch: RegExpExecArray | null
  let foundBt = false
  while ((btMatch = btRegex.exec(content)) !== null) {
    foundBt = true
    scanSegment(btMatch[1])
    appendNewline()
  }

  if (!foundBt && /Tj|TJ/.test(content)) {
    scanSegment(content)
  }

  return output.join('')
}

function extractTextFromPdf(buffer: Buffer): { text: string; mailtoEmails: string[] } {
  const raw = buffer.toString('latin1')
  const decodedStreams: string[] = []
  const cmap = new Map<string, string>()

  // Collect mailto: URIs from PDF link annotations (/URI (mailto:...))
  const mailtoEmails: string[] = []
  const mailtoRegex = /mailto:([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/gi
  let mailtoMatch: RegExpExecArray | null
  while ((mailtoMatch = mailtoRegex.exec(raw)) !== null) {
    mailtoEmails.push(mailtoMatch[1].toLowerCase())
  }

  let cursor = 0
  while (cursor < buffer.length) {
    const streamIdx = raw.indexOf('stream', cursor)
    if (streamIdx === -1) break

    let dataStart = streamIdx + 6
    if (raw[dataStart] === '\r' && raw[dataStart + 1] === '\n') dataStart += 2
    else if (raw[dataStart] === '\n' || raw[dataStart] === '\r') dataStart += 1
    else {
      cursor = streamIdx + 6
      continue
    }

    const endStreamIdx = raw.indexOf('endstream', dataStart)
    if (endStreamIdx === -1) break

    let dataEnd = endStreamIdx
    if (raw[dataEnd - 2] === '\r' && raw[dataEnd - 1] === '\n') dataEnd -= 2
    else if (raw[dataEnd - 1] === '\n' || raw[dataEnd - 1] === '\r') dataEnd -= 1

    const streamBuf = buffer.subarray(dataStart, dataEnd)
    let decodedContent = ''

    const candidates = [
      streamBuf,
      buffer.subarray(dataStart, endStreamIdx),
      buffer.subarray(dataStart, Math.max(dataStart, endStreamIdx - 1)),
    ]
    for (const candidate of candidates) {
      if (candidate.length === 0) continue
      try {
        decodedContent = zlib.inflateSync(candidate).toString('latin1')
        break
      } catch {
        try {
          decodedContent = zlib.inflateRawSync(candidate).toString('latin1')
          break
        } catch {
          // Try next boundary variant.
        }
      }
    }
    if (!decodedContent) {
      decodedContent = streamBuf.toString('latin1')
    }

    // Collect ToUnicode CMap mappings before decoding text streams
    if (decodedContent.includes('beginbfchar') || decodedContent.includes('beginbfrange')) {
      parseToUnicodeCMap(decodedContent, cmap)
    } else {
      decodedStreams.push(decodedContent)
    }

    cursor = endStreamIdx + 9
  }

  const parts: string[] = []
  for (const content of decodedStreams) {
    const extracted = extractTextOperatorsFromPdfContent(content, cmap)
    if (extracted.trim().length > 0) {
      parts.push(extracted)
    }
  }

  return { text: parts.join('\n'), mailtoEmails }
}

function extractPrintableFallback(buffer: Buffer): string {
  const raw = buffer.toString('utf8')
  const matches = raw.match(/[A-Za-z0-9@.+:,;()/\-&'"\s]{4,}/g)
  return (matches || []).join(' ')
}

export function extractTextFromBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType = ''
): { text: string; source: 'pdf' | 'docx' | 'text' | 'fallback'; mailtoEmails: string[] } {
  const lowerName = fileName.toLowerCase()
  const lowerMime = mimeType.toLowerCase()

  if (
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.csv') ||
    lowerMime.startsWith('text/')
  ) {
    return { text: buffer.toString('utf8'), source: 'text', mailtoEmails: [] }
  }

  if (
    lowerName.endsWith('.docx') ||
    lowerMime.includes('wordprocessingml') ||
    (buffer.length >= 4 && buffer.readUInt32LE(0) === 0x04034b50)
  ) {
    try {
      const { text, mailtoEmails } = extractTextFromDocx(buffer)
      if (text.trim().length > 0 || mailtoEmails.length > 0) {
        return { text, source: 'docx', mailtoEmails }
      }
    } catch {
      // Fall through to fallback extractor.
    }
  }

  if (
    lowerName.endsWith('.pdf') ||
    lowerMime.includes('pdf') ||
    buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  ) {
    const { text, mailtoEmails } = extractTextFromPdf(buffer)
    if (text.trim().length > 0 || mailtoEmails.length > 0) {
      return { text, source: 'pdf', mailtoEmails }
    }
  }

  return { text: extractPrintableFallback(buffer), source: 'fallback', mailtoEmails: [] }
}

function normalizeText(raw: string): string {
  return raw
    .replace(/\u0000/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .split(/\s+/)
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ')
}

function collapseSpacedLetters(line: string): string {
  // Turns "A A R A V   S H A R M A" or "J o h n  D o e" into "AARAV SHARMA" / "John Doe"
  const tokens = line.trim().split(/\s+/)
  if (tokens.length >= 4 && tokens.filter((t) => t.length === 1 && /[A-Za-z]/.test(t)).length >= tokens.length * 0.7) {
    // Reconstruct words separated by multiple spaces in original line
    return line
      .trim()
      .split(/\s{2,}/)
      .map((group) => group.replace(/\s+/g, ''))
      .join(' ')
  }
  return line.trim()
}

const NAME_SKIP_PATTERN =
  /\b(resume|curriculum|vitae|cv|profile|summary|objective|contact|email|e-mail|phone|mobile|tel|address|linkedin|github|portfolio|website|education|experience|work|skills|technical|projects|certifications|achievements|declaration|languages|hobbies|interests|references|internships?|software|engineer|developer|analyst|designer|architect|manager|consultant|scientist|intern|student|fresher|b\.?tech|b\.?e\.?|m\.?tech|bsc|msc|bca|mca|college|university|institute|school|academy|department|engineering|computer|science|information|technology|electronics|electrical|mechanical|civil|india|mumbai|delhi|pune|bengaluru|bangalore|hyderabad|chennai|kolkata|noida|gurgaon)\b/i

function isLikelyPersonName(candidate: string): boolean {
  const cleaned = candidate.trim().replace(/^(?:mr|ms|mrs|dr)\.?\s+/i, '')
  if (cleaned.length < 3 || cleaned.length > 48) return false
  if (/[@:/\\|0-9()[\]{}#+*=]/.test(cleaned)) return false
  if (NAME_SKIP_PATTERN.test(cleaned)) return false
  const words = cleaned.split(/\s+/)
  if (words.length < 2 || words.length > 4) return false
  return words.every((w) => /^[A-Za-z][A-Za-z.'-]*$/.test(w) && w.length >= 1)
}

function normalizeNameCase(name: string): string {
  const cleaned = name.trim().replace(/^(?:mr|ms|mrs|dr)\.?\s+/i, '')
  return cleaned === cleaned.toUpperCase() || cleaned === cleaned.toLowerCase()
    ? toTitleCase(cleaned)
    : cleaned
}

function extractName(text: string): string | undefined {
  // 1. Explicit "Name: ..." label anywhere in the resume
  const labeled = text.match(/^(?:full\s+)?name\s*[:\-]\s*([A-Za-z][A-Za-z .'-]{1,50})$/im)
  if (labeled && isLikelyPersonName(labeled[1])) return normalizeNameCase(labeled[1])

  // 2. Inspect top lines (allowing separators like "|" / "•" / "—" / "," on header lines)
  const rawLines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 15)

  for (const rawLine of rawLines) {
    const deSpaced = collapseSpacedLetters(rawLine)
    const segments = deSpaced.split(/\s*[|•·—–,]+\s*/).map((s) => s.trim()).filter(Boolean)
    for (const seg of segments) {
      if (isLikelyPersonName(seg)) {
        return normalizeNameCase(seg)
      }
    }
  }

  // 3. Two consecutive single-word lines (e.g. two-column / stacked resume header)
  for (let i = 0; i < Math.min(rawLines.length - 1, 8); i++) {
    const first = collapseSpacedLetters(rawLines[i]).trim()
    const second = collapseSpacedLetters(rawLines[i + 1]).trim()
    if (
      /^[A-Za-z]{2,20}$/.test(first) &&
      /^[A-Za-z]{2,20}$/.test(second) &&
      !NAME_SKIP_PATTERN.test(first) &&
      !NAME_SKIP_PATTERN.test(second)
    ) {
      return normalizeNameCase(`${first} ${second}`)
    }
  }

  return undefined
}

function extractEmail(text: string, mailtoEmails: string[] = []): string | undefined {
  const candidates: string[] = []
  const seen = new Set<string>()
  const push = (raw: string) => {
    const cleaned = raw.trim().toLowerCase().replace(/^mailto:/i, '').replace(/[.,;:)>\]'"]+$/, '')
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,15}$/.test(cleaned)) return
    if (/(?:^|\.)example\.com$|noreply|no-reply/.test(cleaned)) return
    if (!seen.has(cleaned)) {
      seen.add(cleaned)
      candidates.push(cleaned)
    }
  }

  // 1. Direct mailto: links (PDF /URI annotations & DOCX relationships)
  for (const email of mailtoEmails) push(email)

  // 2. Standard email regex across text
  const directMatches = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,15}/g) || []
  for (const match of directMatches) push(match)

  // 3. Repair emails broken by spaces around '@' or '.' during PDF extraction
  const spacedRegex =
    /([A-Za-z0-9][A-Za-z0-9._%+-]{0,40}(?:\s*\.\s*[A-Za-z0-9._%+-]+)*)\s*@\s*([A-Za-z0-9-]+(?:\s*\.\s*[A-Za-z0-9-]+)*\s*\.\s*[A-Za-z]{2,10})/g
  let spacedMatch: RegExpExecArray | null
  while ((spacedMatch = spacedRegex.exec(text)) !== null) {
    const repaired = `${spacedMatch[1]}@${spacedMatch[2]}`.replace(/\s+/g, '')
    push(repaired)
  }

  if (candidates.length === 0) return undefined

  // Prefer personal emails over generic institutional/company mailboxes
  const genericPrefix = /^(?:info|contact|support|admin|hr|careers|placements?|admissions|help|hello|office)@/i
  return candidates.find((email) => !genericPrefix.test(email)) || candidates[0]
}

function inferNameFromEmail(email?: string): string | undefined {
  if (!email) return undefined
  const local = email.split('@')[0]
  if (!local) return undefined
  const parts = local.split(/[._-]+/).filter((part) => /^[A-Za-z]{2,20}$/.test(part))
  if (parts.length >= 2 && parts.length <= 3) {
    const candidate = parts.map((p) => p[0].toUpperCase() + p.slice(1).toLowerCase()).join(' ')
    if (isLikelyPersonName(candidate)) return candidate
  }
  return undefined
}

function extractPhone(text: string): string | undefined {
  const candidates = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/g) || []
  for (const candidate of candidates) {
    const digits = candidate.replace(/\D/g, '')
    if (digits.length >= 10 && digits.length <= 13) {
      return candidate.trim().replace(/\s{2,}/g, ' ')
    }
  }
  return undefined
}

function extractCgpa(text: string): number | undefined {
  const patterns = [
    /(?:C\.?G\.?P\.?A\.?|G\.?P\.?A\.?|C\.?P\.?I\.?)[\s:=\-–]*(?:of\s*)?([0-9](?:\.[0-9]{1,2})?|10(?:\.0{1,2})?)\b/i,
    /\b([0-9]\.[0-9]{1,2})\s*\/\s*10(?:\.0+)?\b/,
  ]
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) {
      const value = Number(match[1])
      if (Number.isFinite(value) && value >= 0 && value <= 10) {
        return Math.round(value * 100) / 100
      }
    }
  }
  return undefined
}

function extractBacklogs(text: string): number | undefined {
  if (/\bno\s+(?:active\s+|current\s+|standing\s+)?backlogs?\b/i.test(text)) return 0
  if (/\b(?:active\s+|current\s+)?backlogs?\s*[:=\-]\s*(?:none|nil|na|n\/a)\b/i.test(text)) return 0
  const afterLabel = text.match(/\b(?:active\s+|current\s+)?backlogs?\s*[:=\-]?\s*(\d{1,2})\b/i)
  if (afterLabel) return Number(afterLabel[1])
  const beforeLabel = text.match(/\b(\d{1,2})\s+(?:active\s+|current\s+)?backlogs?\b/i)
  if (beforeLabel) return Number(beforeLabel[1])
  return undefined
}

function extractDepartment(text: string): string | undefined {
  for (const dept of DEPARTMENTS) {
    if (new RegExp(`\\b${dept.replace(/[&]/g, '(?:&|and)')}\\b`, 'i').test(text)) {
      return dept
    }
  }
  for (const entry of DEPARTMENT_PATTERNS) {
    if (entry.pattern.test(text)) return entry.department
  }
  return undefined
}

function extractGraduationYear(text: string): number | undefined {
  const labeled = text.match(
    /(?:graduation(?:\s+year)?|graduating|expected(?:\s+graduation)?|class\s+of|batch(?:\s+of)?|passing(?:\s+year)?)\s*[:=\-]?\s*(20[2-3]\d)\b/i
  )
  if (labeled) return Number(labeled[1])

  const range = text.match(/\b20[1-2]\d\s*[-–—to]+\s*(20[2-3]\d)\b/i)
  if (range) return Number(range[1])

  const degreeYear = text.match(/\b(?:b\.?\s*tech|b\.?\s*e\.?|bachelor)[^.\n]{0,40}\b(20[2-3]\d)\b/i)
  if (degreeYear) return Number(degreeYear[1])

  return undefined
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function extractSkills(text: string): string[] {
  const found = new Set<string>()
  const addSkill = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return
    const lower = trimmed.toLowerCase()
    const alias = SKILL_ALIASES[lower]
    if (alias) {
      found.add(alias)
      return
    }
    const exact = KNOWN_SKILLS.find((skill) => skill.toLowerCase() === lower)
    if (exact) {
      found.add(exact)
      return
    }
    found.add(trimmed)
  }

  // 1. Dictionary scan across entire resume
  for (const skill of KNOWN_SKILLS) {
    const escaped = escapeRegExp(skill)
    const pattern =
      skill === 'C++' || skill === 'C#'
        ? new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, 'i')
        : new RegExp(`\\b${escaped}\\b`, 'i')
    if (pattern.test(text)) found.add(skill)
  }

  for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
    if (alias.length <= 2) continue
    if (new RegExp(`\\b${escapeRegExp(alias)}\\b`, 'i').test(text)) {
      found.add(canonical)
    }
  }

  // 2. Parse explicit Skills section lines (captures extra domain skills too)
  const sectionMatch = text.match(
    /(?:^|\n)\s*(?:technical\s+skills|core\s+skills|key\s+skills|skills(?:\s*&\s*tools)?)\s*[:\-]?\s*\n?([\s\S]{1,400})/i
  )
  if (sectionMatch) {
    const sectionBody = sectionMatch[1]
      .split(/\n\s*(?:experience|education|projects|certifications|achievements|internships|summary|objective|declaration)\b/i)[0]
      .replace(/^[A-Za-z &/]+:\s*/gm, '')

    const tokens = sectionBody
      .split(/[,|•·;\n]+/)
      .map((token) => token.replace(/^[-*]\s*/, '').trim())
      .filter((token) => token.length >= 2 && token.length <= 32 && !/\.$/.test(token) && !/^\d+$/.test(token))

    for (const token of tokens) {
      if (token.split(/\s+/).length <= 3) addSkill(token)
    }
  }

  return Array.from(found).slice(0, 25)
}

export function parseResumeText(
  rawText: string,
  extractionSource: 'pdf' | 'docx' | 'text' | 'fallback' = 'text',
  mailtoEmails: string[] = []
): ParsedResumeData {
  const text = normalizeText(rawText)
  const email = extractEmail(text, mailtoEmails)
  const fullName = extractName(text) || inferNameFromEmail(email)
  return {
    fullName,
    email,
    phone: extractPhone(text),
    department: extractDepartment(text),
    graduationYear: extractGraduationYear(text),
    cgpa: extractCgpa(text),
    backlogs: extractBacklogs(text),
    skills: extractSkills(text),
    textPreview: text.slice(0, 600),
    extractionSource,
    characterCount: text.length,
  }
}

export function scanResumeBuffer(buffer: Buffer, fileName: string, mimeType = ''): ParsedResumeData {
  const { text, source, mailtoEmails } = extractTextFromBuffer(buffer, fileName, mimeType)
  return parseResumeText(text, source, mailtoEmails)
}
