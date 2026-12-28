import clsx from 'clsx'

/** Characters at the end that always stay visible: the extension and a bit of the name. */
const TAIL = 9

/** A file name on one line, shortened in the middle so that the extension stays. */
export function FileName({ name, className }: { name: string; className?: string }) {
  const characters = [...new Intl.Segmenter().segment(name)].map((s) => s.segment)
  const split = characters.length > TAIL * 2 ? characters.length - TAIL : characters.length
  return (
    <span className={clsx('flex min-w-0', className)}>
      <span className="min-w-0 truncate whitespace-pre">{characters.slice(0, split).join('')}</span>
      {split < characters.length && <span className="shrink-0 whitespace-pre">{characters.slice(split).join('')}</span>}
    </span>
  )
}
