import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Engine, SCENES } from './engine'

export default function App() {
  const pRef = useRef<HTMLCanvasElement>(null), rRef = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null), audio = useRef<HTMLAudioElement | null>(null)
  const [started, setStarted] = useState(false), [playing, setPlaying] = useState(false), [scene, setScene] = useState(-1)

  useEffect(() => {
    const e = new Engine(pRef.current!, rRef.current!, setScene)
    engine.current = e
    const a = new Audio(`${import.meta.env.BASE_URL}music/love-song.mp3`); a.loop = true; a.volume = 0.6; audio.current = a
    return () => { e.destroy(); a.pause() }
  }, [])

  const begin = () => {
    setStarted(true); engine.current?.start()
    audio.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
  }
  const toggle = () => {
    const a = audio.current; if (!a) return
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {}); else { a.pause(); setPlaying(false) }
  }

  const hearts = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    left: Math.random() * 100, size: 14 + Math.random() * 26, dur: 6 + Math.random() * 6, delay: Math.random() * 6, key: i })), [])
  const finale = scene === SCENES.length - 1

  return (
    <>
      <canvas ref={rRef} /><canvas ref={pRef} />
      <AnimatePresence>
        {!started && (
          <motion.div className="start" exit={{ opacity: 0 }} transition={{ duration: 1 }}>
            <motion.div className="for" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }}>FOR MINHA</motion.div>
            <motion.button className="btn" onClick={begin}
              animate={{ scale: [1, 1.07, 1], boxShadow: ['0 0 18px #ff2e93', '0 0 44px #ff2e93', '0 0 18px #ff2e93'] }}
              transition={{ duration: 2, repeat: Infinity }} whileTap={{ scale: 0.95 }}>
              TAP TO PLAY MUSIC 🎵
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      {started && (
        <>
          <motion.div className="mark" initial={{ opacity: 0 }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 3, repeat: Infinity }}>MINHA</motion.div>
          <motion.button className="ctrl" onClick={toggle} initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileTap={{ scale: 0.9 }}
            aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? '❚❚' : '▶'}</motion.button>
        </>
      )}
      {finale && hearts.map(h => (
        <motion.div key={h.key} className="heart" style={{ left: `${h.left}%`, fontSize: h.size }}
          initial={{ y: '105vh', opacity: 0 }} animate={{ y: '-12vh', opacity: [0, 0.9, 0.9, 0], x: [0, 20, -20, 0] }}
          transition={{ duration: h.dur, delay: h.delay, repeat: Infinity, ease: 'easeOut' }}>❤</motion.div>
      ))}
    </>
  )
}
