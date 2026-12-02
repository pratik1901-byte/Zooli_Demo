import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { LANGS } from '../i18n/strings'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import { GlobeIcon } from './Icons'

export function LanguageSelector() {
  const { lang, dispatch, t } = useStore()
  const [open, setOpen] = useState(false)
  const current = LANGS.find((l) => l.id === lang)!
  return (
    <>
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => {
          sfx.pop()
          setOpen(true)
        }}
        aria-label={t('language')}
        className="flex h-14 items-center gap-2 rounded-full pl-1.5 pr-4 md:h-16"
        style={{ background: '#fff8ea', border: '3px solid #fff', boxShadow: 'inset 0 3px 0 rgba(255,255,255,0.7), 0 5px 0 #7a5130, 0 10px 16px rgba(0,0,0,0.25)' }}
      >
        <GlobeIcon size={42} />
        <span className="text-xl font-extrabold text-bark-800 md:text-2xl">{current.native}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] grid place-items-center bg-bark-900/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="parchment w-full max-w-3xl rounded-[36px] p-6 md:p-8"
              initial={{ scale: 0.6, y: 60, rotate: -3 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.7, y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-center gap-3">
                <GlobeIcon size={48} />
                <h2 className="text-3xl font-extrabold text-bark-800 md:text-4xl">{t('language')}</h2>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {LANGS.map((l, i) => {
                  const active = l.id === lang
                  return (
                    <motion.button
                      key={l.id}
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.05 * i, type: 'spring', stiffness: 260, damping: 18 }}
                      whileHover={{ y: -4, scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        sfx.sparkle()
                        dispatch({ type: 'lang', lang: l.id })
                        setTimeout(() => setOpen(false), 260)
                      }}
                      className="relative flex flex-col items-center gap-1 rounded-3xl px-3 py-4"
                      style={{
                        background: active ? l.color : '#fff',
                        border: `4px solid ${active ? '#fff' : l.color}`,
                        boxShadow: `0 6px 0 ${active ? '#3d2614' : l.color}, 0 12px 20px rgba(0,0,0,0.15)`,
                      }}
                    >
                      <span
                        className="grid h-16 w-16 place-items-center rounded-full text-4xl font-extrabold md:h-20 md:w-20 md:text-5xl"
                        style={{ background: active ? '#fff' : `${l.color}22`, color: l.color }}
                      >
                        {l.glyph}
                      </span>
                      <span className={`text-2xl font-extrabold ${active ? 'text-white' : 'text-bark-800'}`}>{l.native}</span>
                      <span className={`text-sm font-bold ${active ? 'text-white/85' : 'text-bark-600'}`}>{l.english}</span>
                      {active && <span className="absolute -right-2 -top-2 grid h-9 w-9 place-items-center rounded-full bg-leaf-500 text-xl text-white ring-4 ring-white">✓</span>}
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
