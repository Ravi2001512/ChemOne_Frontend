import { Download, FileText } from 'lucide-react'

export function PdfIcon() {
  return <span className="lm-pdf" aria-hidden="true"><FileText size={24}/>PDF</span>
}

export default function WorksheetDownload({worksheet}) {
  return <a href={worksheet.fileUrl} download={worksheet.fileName} target="_blank" rel="noreferrer"
    aria-label={'Download ' + worksheet.fileName} title="Download PDF" className="lms-button lm-download">
    <Download size={17}/>Download
  </a>
}
