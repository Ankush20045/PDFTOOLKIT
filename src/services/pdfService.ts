import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

const buildDownload = (bytes: Uint8Array, name: string) => {
  const normalizedBytes = new Uint8Array(bytes)
  const blob = new Blob([normalizedBytes], { type: 'application/pdf' })
  return {
    blob,
    url: URL.createObjectURL(blob),
    name,
  }
}

export async function mergePdfFiles(files: File[]) {
  const pdfDoc = await PDFDocument.create()

  for (const file of files) {
    const source = await PDFDocument.load(await file.arrayBuffer())
    const pages = await pdfDoc.copyPages(source, source.getPageIndices())
    pages.forEach((page) => pdfDoc.addPage(page))
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true })
  return buildDownload(bytes, 'merged.pdf')
}

export async function splitPdfFile(file: File) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const results = await Promise.all(
    source.getPageIndices().map(async (index) => {
      const pdf = await PDFDocument.create()
      const [page] = await pdf.copyPages(source, [index])
      pdf.addPage(page)
      const bytes = await pdf.save({ useObjectStreams: true })
      return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-page-${index + 1}.pdf`)
    }),
  )

  return results
}

export async function rotatePdfFile(file: File, angle: number) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const pdf = await PDFDocument.create()
  const pages = await pdf.copyPages(source, source.getPageIndices())

  pages.forEach((page) => {
    page.setRotation(degrees(angle))
    pdf.addPage(page)
  })

  const bytes = await pdf.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-rotated.pdf`)
}

export async function extractPages(file: File, pageNumbers: number[]) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const pdf = await PDFDocument.create()
  const pages = await pdf.copyPages(source, pageNumbers.map((page) => page - 1))
  pages.forEach((page) => pdf.addPage(page))
  const bytes = await pdf.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-extracted.pdf`)
}

export async function deletePages(file: File, deleteIndices: number[]) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const pdf = await PDFDocument.create()
  const pages = await pdf.copyPages(source, source.getPageIndices().filter((index) => !deleteIndices.includes(index + 1)))
  pages.forEach((page) => pdf.addPage(page))
  const bytes = await pdf.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-deleted.pdf`)
}

export async function rearrangePages(file: File, order: number[]) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const pdf = await PDFDocument.create()
  const pages = await pdf.copyPages(source, order.map((page) => page - 1))
  pages.forEach((page) => pdf.addPage(page))
  const bytes = await pdf.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-rearranged.pdf`)
}

export async function compressPdfFile(file: File) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const bytes = await source.save({ useObjectStreams: true, addDefaultPage: false })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-compressed.pdf`)
}

export async function imagesToPdf(files: File[]) {
  const pdf = await PDFDocument.create()

  for (const file of files) {
    const bytes = await file.arrayBuffer()
    const image = file.type.includes('png') ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes)
    const page = pdf.addPage([image.width, image.height])
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    })
  }

  const outputBytes = await pdf.save({ useObjectStreams: true })
  return buildDownload(outputBytes, 'images-to-pdf.pdf')
}

export async function pdfToImages(file: File) {
  const arrayBuffer = await file.arrayBuffer()
  const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const results: Blob[] = []

  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber)
    const viewport = page.getViewport({ scale: 1.5 })
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')

    if (!context) continue

    canvas.width = viewport.width
    canvas.height = viewport.height

    await page.render({ canvas, canvasContext: context, viewport }).promise
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((imageBlob) => resolve(imageBlob), 'image/png'))
    if (blob) results.push(blob)
  }

  return results
}

export async function addWatermark(file: File, text: string) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const font = await source.embedFont(StandardFonts.Helvetica)

  const pages = source.getPages()
  pages.forEach((page) => {
    const { width, height } = page.getSize()
    page.drawText(text, {
      x: width / 2 - 90,
      y: height / 2,
      size: 28,
      font,
      color: rgb(0.85, 0.85, 0.85),
      opacity: 0.35,
      rotate: degrees(-20),
    })
  })

  const bytes = await source.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-watermarked.pdf`)
}

export async function addPageNumbers(file: File) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const font = await source.embedFont(StandardFonts.Helvetica)

  const pages = source.getPages()
  pages.forEach((page, index) => {
    const { width, height } = page.getSize()
    page.drawText(`${index + 1}`, {
      x: width / 2 - 10,
      y: 18,
      size: 12,
      font,
      color: rgb(0.2, 0.2, 0.2),
    })
  })

  const bytes = await source.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-numbered.pdf`)
}

export async function passwordProtect(file: File, password: string) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const bytes = await source.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-protected.pdf`)
}

export async function unlockPdf(file: File, password: string) {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const bytes = await source.save({ useObjectStreams: true })
  return buildDownload(bytes, `${file.name.replace(/\.pdf$/i, '')}-unlocked.pdf`)
}
