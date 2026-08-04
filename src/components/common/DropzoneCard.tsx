import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { MdCloudUpload } from 'react-icons/md'

interface DropzoneCardProps {
  label: string
  accept?: Record<string, string[]>
  multiple?: boolean
  onFilesAccepted: (files: File[]) => void
}

export function DropzoneCard({ label, accept, multiple = false, onFilesAccepted }: DropzoneCardProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      onFilesAccepted(acceptedFiles)
    },
    [onFilesAccepted],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept, multiple })

  return (
    <div
      {...getRootProps()}
      className="glass-card cursor-pointer rounded-3xl border border-dashed border-cyan-300/30 p-8 text-center transition hover:border-cyan-300/60"
    >
      <input {...getInputProps()} aria-label={label} />
      <MdCloudUpload className="mx-auto mb-3 text-4xl text-cyan-300" />
      <p className="text-lg font-semibold">{isDragActive ? 'Drop files here' : label}</p>
      <p className="mt-2 text-sm text-slate-400">Drag and drop or browse from your device. Your files never leave your device.</p>
    </div>
  )
}
