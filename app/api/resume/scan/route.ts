import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { scanResumeBuffer } from '@/lib/resume-parser'

export const dynamic = 'force-dynamic'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Please attach a resume file to scan.' }, { status: 400 })
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'The selected file is empty.' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'Resume file must be smaller than 10 MB.' }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const parsed = scanResumeBuffer(buffer, file.name, file.type)

    return NextResponse.json({
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || 'application/octet-stream',
      parsed,
    })
  } catch (error) {
    console.error('Resume scan error:', error)
    return NextResponse.json(
      { error: 'Unable to scan this resume file. You can still upload it and update details manually.' },
      { status: 500 }
    )
  }
}
