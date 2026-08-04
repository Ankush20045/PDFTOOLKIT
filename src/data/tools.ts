import type { ToolDefinition } from '../types'

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  { key: 'merge', title: 'Merge PDF', description: 'Combine multiple PDFs into one.', icon: '🧩' },
  { key: 'split', title: 'Split PDF', description: 'Break one PDF into separate pages.', icon: '✂️' },
  { key: 'compress', title: 'Compress PDF', description: 'Reduce file size while keeping quality.', icon: '🗜️' },
  { key: 'rotate', title: 'Rotate PDF', description: 'Rotate pages by 90° increments.', icon: '🔄' },
  { key: 'extract', title: 'Extract Pages', description: 'Keep selected pages only.', icon: '📄' },
  { key: 'delete', title: 'Delete Pages', description: 'Remove pages you do not need.', icon: '🗑️' },
  { key: 'rearrange', title: 'Rearrange Pages', description: 'Sort pages into a new order.', icon: '📚' },
  { key: 'images-to-pdf', title: 'Images to PDF', description: 'Turn images into a single PDF.', icon: '🖼️' },
  { key: 'pdf-to-images', title: 'PDF to Images', description: 'Export each PDF page as an image.', icon: '🖨️' },
  { key: 'watermark', title: 'Watermark PDF', description: 'Add a text or image watermark.', icon: '💧' },
  { key: 'page-numbers', title: 'Page Numbers', description: 'Insert page numbers onto every page.', icon: '🔢' },
  { key: 'password-protect', title: 'Password Protect', description: 'Secure your PDF with a password.', icon: '🔒' },
  { key: 'unlock', title: 'Unlock PDF', description: 'Remove a password from a PDF.', icon: '🔓' },
]

export const TOOL_ROUTE_MAP: Record<string, ToolDefinition> = Object.fromEntries(
  TOOL_DEFINITIONS.map((tool) => [tool.key, tool]),
) as Record<string, ToolDefinition>
