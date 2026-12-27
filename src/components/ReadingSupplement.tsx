import { useState } from 'react'
import { supplementaryActivities } from '../data/article-activities'
import ArticleActivityFigure from './ArticleActivityFigure'

export default function ReadingSupplement({
  id,
  anchor = 'reading-activity',
}: {
  id: string
  anchor?: string
}) {
  const [open, setOpen] = useState(true)
  const activity = supplementaryActivities.get(id)
  if (!activity) return null
  return (
    <ArticleActivityFigure
      activity={activity}
      sectionId={anchor}
      mounted
      opened={open}
      onToggle={() => setOpen(!open)}
    />
  )
}
