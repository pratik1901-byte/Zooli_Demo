import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useSpeechInput } from '../lib/stt'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import { MicButton } from './MicButton'

/**
 * Type or speak a question. Spoken questions show the transcript for a moment
 * (the child or parent can edit it) and then send automatically.
 */
export function AskOllie({ onAsk, compact = false }: { onAsk: (question: string) => void; compact?: boolean }) {
  const { t, lang } = useStore()
  const [text, setText] = useState('')
  const [heard, setHeard] = useState<string | null>(null)
  const autoSend = useRef<number>()
  const stt = useSpeechInput(lang, (transcript) => {
    setHeard(transcript)
    setText(transcript)
    sfx.sparkle()
    window.clearTimeout(autoSend.current)
    autoSend.current = window.setTimeout(() => submit(transcript), 2600)
  })

  useEffect(() => () => window.clearTimeout(autoSend.current), [])

  function submit(q = text) {
    window.clearTimeout(autoSend.current)
    const clean = q.trim()
    if (!clean) return
    sfx.pop()
    onAsk(clean)
    setText('')
    setHeard(null)
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <AnimatePresence>
        {heard && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative overflow-hidden rounded-2xl bg-white px-4 py-2 text-lg font-bold text-bark-800 shadow-chunky">
            <span className="text-sky-600">🗣️ {t('youSaid')}:</span> “{heard}”
            <motion.span className="absolute bottom-0 left-0 h-1 bg-leaf-500" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.6, ease: 'linear' }} />
          </motion.div>
        )}
      </AnimatePresence>
      {stt.error === 'denied' && <div className="rounded-full bg-white/90 px-3 text-base font-bold text-berry-600">{t('micDenied')}</div>}
      {stt.error === 'failed' && <div className="rounded-full bg-white/90 px-3 text-base font-bold text-berry-600">{t('sttError')}</div>}
      <form
        className={`flex w-full items-center gap-2 ${compact ? 'max-w-md' : 'max-w-xl'}`}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <div className="flex flex-1 items-center gap-1 rounded-full bg-cream py-1 pl-4 pr-1" style={{ border: '4px solid #fff', boxShadow: '0 5px 0 #d9b48a, 0 10px 20px rgba(43,26,14,0.25)' }}>
          <span className="text-2xl">🦉</span>
          <input
            value={text}
            onChange={(e) => {
              window.clearTimeout(autoSend.current)
              setHeard(null)
              setText(e.target.value)
            }}
            placeholder={t('askPlaceholder')}
            aria-label={t('askOllie')}
            className="min-w-0 flex-1 bg-transparent px-2 py-2 text-lg font-bold text-bark-800 placeholder:text-bark-300 focus:outline-none md:text-xl"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            disabled={!text.trim()}
            className="rounded-full px-4 py-2 text-lg font-extrabold text-white disabled:opacity-40"
            style={{ background: 'linear-gradient(180deg,#58b947,#2f7a2c)', boxShadow: '0 3px 0 #1f5a1d' }}
          >
            {t('send')}
          </motion.button>
        </div>
        <MicButton status={stt.status} level={stt.level} onPress={stt.toggle} size={compact ? 56 : 64} showLabel={false} />
      </form>
    </div>
  )
}
