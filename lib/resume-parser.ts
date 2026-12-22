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

function readZipEntryText(buffer: Buffer, targetSuffix: string): string | null {
  // Parse ZIP Central Directory for reliable compressed sizes (works with data descriptors too)
  const eocdSig = 0x06054b50
  let eocdOffset = -1
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65558); i--) {
    if (buffer.readUInt32LE(i) === eocdSig) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset === -1) return null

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

    if (name === targetSuffix || name.endsWith(targetSuffix)) {
      if (localHeaderOffset + 30 <= buffer.length && buffer.readUInt32LE(localHeaderOffset) === 0x04034b50) {
        const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26)
        const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28)
        const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen
        const compressed = buffer.subarray(dataStart, dataStart + compressedSize)
        if (method === 0) return compressed.toString('utf8')
        if (method === 8) return zlib.inflateRawSync(compressed).toString('utf8')
      }
    }

    cdOffset += 46 + nameLen + extraLen + commentLen
  }

  return null
}

function extractTextFromDocx(buffer: Buffer): string {
  const xml = readZipEntryText(buffer, 'word/document.xml')
  if (!xml) return ''
  const withBreaks = xml
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<\/w:tr>/g, '\n')
    .replace(/<\/w:tc>/g, ' ')
    .replace(/<w:tab[^>]*\/>/g, ' ')
    .replace(/<[^>]+>/g, '')
  return decodeXmlEntities(withBreaks)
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

function decodePdfHexString(hex: string): string {
  const clean = hex.replace(/\s+/g, '')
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
  return bytes.map((byte) => (byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : ' ')).join('')
}

function extractTextOperatorsFromPdfContent(content: string): string[] {
  const chunks: string[] = []
  const btRegex = /BT\b([\s\S]*?)ET\b/g
  let btMatch: RegExpExecArray | null

  const scanStream = (segment: string) => {
    // Parse (...) Tj, [...] TJ, and <...> Tj
    let i = 0
    while (i < segment.length) {
      const ch = segment[i]
      if (ch === '(') {
        let depth = 1
        let start = i + 1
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
        const literal = segment.slice(start, i - 1)
        const decoded = decodePdfLiteralString(literal)
        if (decoded.trim()) chunks.push(decoded)
        continue
      }
      if (ch === '<' && segment[i + 1] !== '<') {
        const end = segment.indexOf('>', i + 1)
        if (end !== -1) {
          const decoded = decodePdfHexString(segment.slice(i + 1, end))
          if (decoded.trim()) chunks.push(decoded)
          i = end + 1
          continue
        }
      }
      // Line break hints in PDF text operators
      if (
        (ch === 'T' && (segment[i + 1] === '*' || segment[i + 1] === 'd' || segment[i + 1] === 'D')) ||
        (ch === "'" || ch === '"')
      ) {
        if (chunks.length > 0 && chunks[chunks.length - 1] !== '\n') {
          chunks.push('\n')
        }
      }
      i++
    }
  }

  let foundBt = false
  while ((btMatch = btRegex.exec(content)) !== null) {
    foundBt = true
    scanStream(btMatch[1])
    chunks.push('\n')
  }

  if (!foundBt && /Tj|TJ/.test(content)) {
    scanStream(content)
  }

  return chunks
}

function extractTextFromPdf(buffer: Buffer): string {
  const raw = buffer.toString('latin1')
  const parts: string[] = []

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

    try {
      decodedContent = zlib.inflateSync(streamBuf).toString('latin1')
    } catch {
      try {
        decodedContent = zlib.inflateRawSync(streamBuf).toString('latin1')
      } catch {
        decodedContent = streamBuf.toString('latin1')
      }
    }

    const extracted = extractTextOperatorsFromPdfContent(decodedContent)
    if (extracted.length > 0) {
      parts.push(extracted.join(' '))
    }

    cursor = endStreamIdx + 9
  }

  return parts.join('\n')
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
): { text: string; source: 'pdf' | 'docx' | 'text' | 'fallback' } {
  const lowerName = fileName.toLowerCase()
  const lowerMime = mimeType.toLowerCase()

  if (
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.csv') ||
    lowerMime.startsWith('text/')
  ) {
    return { text: buffer.toString('utf8'), source: 'text' }
  }

  if (
    lowerName.endsWith('.docx') ||
    lowerMime.includes('wordprocessingml') ||
    (buffer.length >= 4 && buffer.readUInt32LE(0) === 0x04034b50)
  ) {
    try {
      const text = extractTextFromDocx(buffer)
      if (text.trim().length > 0) return { text, source: 'docx' }
    } catch {
      // Fall through to fallback extractor.
    }
  }

  if (
    lowerName.endsWith('.pdf') ||
    lowerMime.includes('pdf') ||
    buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  ) {
    const text = extractTextFromPdf(buffer)
    if (text.trim().length > 0) return { text, source: 'pdf' }
  }

  return { text: extractPrintableFallback(buffer), source: 'fallback' }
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

function extractName(text: string): string | undefined {
  const labeled = text.match(/^(?:full\s+)?name\s*[:\-]\s*([A-Za-z][A-Za-z .'-]{1,50})$/im)
  if (labeled) return labeled[1].trim()

  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8)

  const skipWords =
    /\b(resume|curriculum|vitae|cv|profile|summary|objective|contact|email|phone|mobile|address|linkedin|github|portfolio|education|experience|skills|projects|certifications|declaration)\b/i

  for (const line of lines) {
    if (line.length < 3 || line.length > 48) continue
    if (/[@:/\\|0-9]/.test(line)) continue
    if (skipWords.test(line)) continue
    const words = line.split(/\s+/)
    if (words.length >= 2 && words.length <= 4 && words.every((w) => /^[A-Za-z][A-Za-z.'-]*$/.test(w))) {
      return line === line.toUpperCase() ? toTitleCase(line) : line
    }
  }
  return undefined
}

function extractEmail(text: string): string | undefined {
  const match = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)
  return match ? match[0].toLowerCase() : undefined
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
  extractionSource: 'pdf' | 'docx' | 'text' | 'fallback' = 'text'
): ParsedResumeData {
  const text = normalizeText(rawText)
  return {
    fullName: extractName(text),
    email: extractEmail(text),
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
  const { text, source } = extractTextFromBuffer(buffer, fileName, mimeType)
  return parseResumeText(text, source)
}
