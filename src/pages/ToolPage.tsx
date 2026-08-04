import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaDownload, FaRedo, FaSpinner } from 'react-icons/fa'
import { TOOL_ROUTE_MAP } from '../data/tools'
import { DropzoneCard } from '../components/common/DropzoneCard'
import { bytesToSize } from '../utils/format'
import {
  addPageNumbers,
  addWatermark,
  compressPdfFile,
  deletePages,
  extractPages,
  imagesToPdf,
  mergePdfFiles,
  passwordProtect,
  pdfToImages,
  rearrangePages,
  rotatePdfFile,
  splitPdfFile,
  unlockPdf,
} from '../services/pdfService'

interface DownloadItem {
  name: string
  url: string
}

export function ToolPage() {
  const { toolKey } = useParams()
  const tool = TOOL_ROUTE_MAP[toolKey ?? 'merge']
  const [files, setFiles] = useState<File[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [outputItems, setOutputItems] = useState<DownloadItem[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const [password, setPassword] = useState('')

  const totalSize = useMemo(() => files.reduce((sum, file) => sum + file.size, 0), [files])

  const handleFilesAccepted = (incoming: File[]) => {
    setFiles(incoming)
    setOutputItems([])
    setNotice(`${incoming.length} file(s) ready for ${tool.title.toLowerCase()}.`)
  }

  const handleProcess = async () => {
    if (!files.length) {
      setNotice('Please add at least one file first.')
      return
    }

    setIsProcessing(true)
    setNotice('Processing locally in your browser...')

    try {
      let downloads: DownloadItem[] = []

      switch (tool.key) {
        case 'merge':
          if (files.length < 2) {
            throw new Error('Select at least two PDF files to merge.')
          }
          downloads = [await mergePdfFiles(files).then(({ url, name }) => ({ url, name }))]
          break
        case 'split':
          if (files.length !== 1) {
            throw new Error('Split requires exactly one PDF file.')
          }
          downloads = (await splitPdfFile(files[0])).map(({ url, name }) => ({ url, name }))
          break
        case 'compress':
          downloads = [await compressPdfFile(files[0]).then(({ url, name }) => ({ url, name }))]
          break
        case 'rotate':
          downloads = [await rotatePdfFile(files[0], 90).then(({ url, name }) => ({ url, name }))]
          break
        case 'extract':
          downloads = [await extractPages(files[0], [1, 2]).then(({ url, name }) => ({ url, name }))]
          break
        case 'delete':
          downloads = [await deletePages(files[0], [2]).then(({ url, name }) => ({ url, name }))]
          break
        case 'rearrange':
          downloads = [await rearrangePages(files[0], [2, 1]).then(({ url, name }) => ({ url, name }))]
          break
        case 'images-to-pdf':
          downloads = [await imagesToPdf(files).then(({ url, name }) => ({ url, name }))]
          break
        case 'pdf-to-images':
          const imageBlobs = await pdfToImages(files[0])
          downloads = imageBlobs.map((blob, index) => ({
            name: `${files[0].name.replace(/\.pdf$/i, '')}-page-${index + 1}.png`,
            url: URL.createObjectURL(blob),
          }))
          break
        case 'watermark':
          downloads = [await addWatermark(files[0], 'Confidential').then(({ url, name }) => ({ url, name }))]
          break
        case 'page-numbers':
          downloads = [await addPageNumbers(files[0]).then(({ url, name }) => ({ url, name }))]
          break
        case 'password-protect':
          if (!password.trim()) throw new Error('Provide a password to protect the PDF.')
          downloads = [await passwordProtect(files[0], password).then(({ url, name }) => ({ url, name }))]
          break
        case 'unlock':
          if (!password.trim()) throw new Error('Provide the current password to unlock the PDF.')
          downloads = [await unlockPdf(files[0], password).then(({ url, name }) => ({ url, name }))]
          break
        default:
          throw new Error('This tool is not available yet.')
      }

      setOutputItems(downloads)
      setNotice('Processing complete. Download your result.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'An unexpected error occurred.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReset = () => {
    setFiles([])
    setOutputItems([])
    setNotice('Workspace reset.')
  }

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-[32px] p-6 md:p-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-cyan-200">{tool.title}</span>
          <h1 className="mt-3 text-3xl font-semibold">{tool.title}</h1>
          <p className="mt-2 max-w-2xl text-slate-300">{tool.description}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
          <div className="font-medium text-white">Privacy</div>
          <div>Your files never leave your device.</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-4">
          <DropzoneCard
            label={`Upload for ${tool.title}`}
            accept={{ 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }}
            multiple={tool.key === 'merge' || tool.key === 'images-to-pdf'}
            onFilesAccepted={handleFilesAccepted}
          />

          {tool.key === 'password-protect' || tool.key === 'unlock' ? (
            <div className="glass-card rounded-3xl p-4">
              <label className="mb-2 block text-sm font-semibold text-slate-200">Password</label>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-2 text-slate-100"
                type="password"
                placeholder="Enter password"
              />
            </div>
          ) : null}

          <div className="glass-card rounded-3xl p-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-slate-300">Selected files</span>
              <span className="text-slate-400">{files.length} • {bytesToSize(totalSize)}</span>
            </div>
            {files.length ? (
              <ul className="space-y-2 text-sm text-slate-200">
                {files.map((file) => (
                  <li key={file.name} className="rounded-2xl bg-white/5 px-3 py-2">{file.name}</li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl bg-white/5 px-3 py-4 text-sm text-slate-400">No files selected yet.</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-4">
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-300">
              {isProcessing && <FaSpinner className="animate-spin" />}
              <span>{notice ?? 'Ready to process local files'}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full bg-gradient-to-r from-cyan-300 to-blue-500 transition-all ${isProcessing ? 'w-70 animate-pulse' : 'w-100'}`} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={handleProcess} className="rounded-full bg-cyan-300 px-4 py-2 font-semibold text-slate-950">Process</button>
              <button onClick={handleReset} className="rounded-full border border-white/10 px-4 py-2">Reset</button>
              {outputItems.map((item) => (
                <a key={item.name} href={item.url} download={item.name} className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 font-semibold text-slate-950">
                  <FaDownload /> {item.name}
                </a>
              ))}
            </div>
          </div>
          <div className="glass-card rounded-3xl p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <FaRedo /> File preview
            </div>
            <div className="rounded-2xl bg-white/5 p-4 text-sm text-slate-300">
              {files.length ? files.map((file) => `${file.name} (${bytesToSize(file.size)})`).join(' • ') : 'Preview appears here after file selection.'}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
