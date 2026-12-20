import { Building2 } from 'lucide-react'
import { HOSPITALS } from '../../data/hospitals'
import IconTile from './IconTile'

// Hospital icon (mustard for Al Shifa Hospital, blue for PIMS) with its name.
export default function HospitalName({ hospital }) {
  const h = HOSPITALS[hospital]
  return (
    <div className="flex items-center gap-3">
      <IconTile icon={Building2} tone={h.tone} size="sm" />
      <span className="font-semibold">{h.name}</span>
    </div>
  )
}
