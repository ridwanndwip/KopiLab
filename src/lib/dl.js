import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/* =====================================================================
   Kopi Lab: dataLayer helper (sesuai CoffeeLab_Implementation.xlsx, versi revisi)
   Semua event memakai pola:  { event: 'general_event', event_name: '<nama_event>', ...parameter }
   Di GTM: 1 trigger Custom Event "general_event" + 1 tag GA4 Event
           dengan Event Name = {{DLV - event_name}}.
   ===================================================================== */

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
/** Path bersih tanpa base path deploy (mis. GitHub Pages /nama-repo/). */
export const cleanPath = () => location.pathname.replace(BASE, '') || '/'

// Semua key parameter. Selalu di-reset (undefined) di setiap push supaya nilai event
// sebelumnya (mis. content_id) tidak "bocor" ke event berikutnya lewat data model GTM.
const PARAM_KEYS = [
  'event_name', 'event_label', 'content_id', 'content_name', 'content_type',
  'content_position', 'content_progress', 'click_name',
  'page_title', 'page_path', 'page_type', 'page_location', 'page_referrer',
]
const RESET = Object.fromEntries(PARAM_KEYS.map((k) => [k, undefined]))

export const dl = (o) => { (window.dataLayer = window.dataLayer || []).push(o) }

/** Push satu event general_event. page_title & page_path otomatis ikut di semua event. */
export function track(eventName, params = {}) {
  dl({
    ...RESET,
    event: 'general_event',
    event_name: eventName,
    page_title: document.title,
    page_path: cleanPath(),
    ...params,
  })
}

/** Parameter konten standar: content_id, content_name, content_type, event_label. */
export const contentMeta = (item, type = item.kind) => ({
  event_label: `${type} - ${item.title}`,
  content_id: item.slug,
  content_name: item.title,
  content_type: type,
})

/* ---------- 1. spa_page_view ---------- */
let prevUrl = document.referrer
export function usePage(title, pageType) {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = `${title} | Kopi Lab`
    track('spa_page_view', {
      page_type: pageType,
      page_location: location.href,
      page_referrer: prevUrl,
    })
    prevUrl = location.href
    window.scrollTo(0, 0)
  }, [pathname])
}

/* ---------- page_reached_* : dipanggil SETELAH usePage agar urutan event benar ---------- */
export function usePageReached(eventName, item, type) {
  const { pathname } = useLocation()
  useEffect(() => {
    if (item) track(eventName, contentMeta(item, type))
  }, [pathname, item?.slug])
}

/* ---------- scroll_depth (25/50/75/100) ---------- */
// Diukur terhadap elemen artikel (bukan seluruh dokumen). Tiap threshold hanya 1x per kunjungan halaman.
export function useScrollDepth(ref, item, type) {
  useEffect(() => {
    const el = ref.current
    if (!el || !item) return
    const fired = new Set()
    const check = () => {
      const r = el.getBoundingClientRect()
      const pct = ((window.innerHeight - r.top) / r.height) * 100
      for (const m of [25, 50, 75, 100]) {
        if (pct >= m && !fired.has(m)) {
          fired.add(m)
          track('scroll_depth', { ...contentMeta(item, type), content_progress: `${m}%` })
        }
      }
    }
    let raf = 0
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check) }
    window.addEventListener('scroll', onScroll, { passive: true })
    const t = setTimeout(check, 300) // setelah scrollTo(0,0) dari usePage selesai
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); clearTimeout(t) }
  }, [item?.slug])
}

/* ---------- video_tracking (YouTube IFrame API) ---------- */
let ytPromise
const loadYT = () => (ytPromise ||= new Promise((resolve) => {
  if (window.YT?.Player) return resolve(window.YT)
  const prev = window.onYouTubeIframeAPIReady
  window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT) }
  const s = document.createElement('script')
  s.src = 'https://www.youtube.com/iframe_api'
  document.head.appendChild(s)
}))

/** Memanggil onPlay SEKALI per kunjungan halaman, saat video pertama kali diputar. */
export function useYouTubePlay(iframeRef, onPlay, enabled, key) {
  const cb = useRef(onPlay)
  cb.current = onPlay
  useEffect(() => {
    if (!enabled) return
    let dead = false, fired = false
    loadYT().then((YT) => {
      if (dead || !iframeRef.current) return
      new YT.Player(iframeRef.current, {
        events: { onStateChange: (e) => { if (e.data === 1 && !fired) { fired = true; cb.current() } } }, // 1 = PLAYING
      })
    })
    return () => { dead = true }
  }, [enabled, key])
}
