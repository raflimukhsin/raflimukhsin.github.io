import { useEffect, useState } from 'react'

// Two long hairlines down the page on the edges of the content column, like a ledger's ruled
// margins, with a small cross on each line where a section begins. Sits over the sections at very
// low opacity so it also reads across their solid backgrounds. `wrapRef` is the element whose
// child sections get a cross.
export default function GuideLines({ wrapRef }) {
  const [marks, setMarks] = useState([])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const measure = () => setMarks([...wrap.children].filter((el) => el.tagName === 'SECTION').map((el) => el.offsetTop))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [wrapRef])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] px-5 sm:px-8 lg:px-20">
      <div className="relative mx-auto h-full max-w-[1280px]">
        <span className="absolute inset-y-0 left-0 w-px bg-white/[0.08]" />
        <span className="absolute inset-y-0 right-0 w-px bg-white/[0.08]" />
        {marks.map((top, i) => (
          <span key={i} className="absolute inset-x-0" style={{ top }}>
            <span className="absolute top-0 left-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 bg-[linear-gradient(currentColor,currentColor)_center/1px_100%_no-repeat,linear-gradient(currentColor,currentColor)_center/100%_1px_no-repeat] text-gold/60" />
            <span className="absolute top-0 right-0 h-3 w-3 translate-x-1/2 -translate-y-1/2 bg-[linear-gradient(currentColor,currentColor)_center/1px_100%_no-repeat,linear-gradient(currentColor,currentColor)_center/100%_1px_no-repeat] text-gold/60" />
          </span>
        ))}
      </div>
    </div>
  )
}
