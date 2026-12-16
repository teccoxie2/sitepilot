'use client'

import { useState, useSyncExternalStore } from 'react'
import GoogleAnalytics from './GoogleAnalytics'

const consentKey = 'sitepilot-analytics-consent'
type Consent = 'accepted' | 'rejected' | null

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener('pageshow', onChange)
  window.addEventListener('sitepilot-consent-change', onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener('pageshow', onChange)
    window.removeEventListener('sitepilot-consent-change', onChange)
  }
}

function getSnapshot(): Consent {
  if (navigator.doNotTrack === '1' || (navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl) return 'rejected'
  let value
  try { value = window.localStorage.getItem(consentKey) } catch { return 'rejected' }
  return value === 'accepted' || value === 'rejected' ? value : null
}

function getServerSnapshot(): Consent {
  return null
}

function setConsent(value: Exclude<Consent, null>) {
  try { window.localStorage.setItem(consentKey, value) } catch { return }
  window.dispatchEvent(new Event('sitepilot-consent-change'))
}

export default function AnalyticsConsent({ measurementId }: { measurementId?: string }) {
  const consent = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const [editing, setEditing] = useState(false)
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return null
  function choose(value: Exclude<Consent, null>) {
    if(value==='rejected') for(const part of document.cookie.split(';')) {
      const name=part.trim().split('=')[0]
      if(/^_ga(?:_|$)/.test(name)) for(const suffix of ['', '; Domain=sitepilot.co']) document.cookie=`${name}=; Path=/; Max-Age=0${suffix}`
    }
    setEditing(false)
    setConsent(value)
  }

  return (
    <>
      {consent === 'accepted' ? <GoogleAnalytics /> : null}
      <div data-sitepilot-measurement={measurementId} className="py-3 text-center text-sm">
        <button type="button" className="underline" onClick={() => setEditing(true)}>Analytics preferences</button>
        {consent && <span> · {consent === 'accepted' ? 'On' : 'Off'}</span>}
      </div>
      {consent === null || editing ? (
        <div
          role="dialog"
          aria-labelledby="analytics-consent-title"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 id="analytics-consent-title" className="font-semibold text-slate-950">Help us improve SitePilot</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Optional Google Analytics helps us understand page visits and tool actions. Browser privacy signals override Allow.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => choose('rejected')} className="btn-secondary px-4 py-2 text-sm">
              Decline
            </button>
            <button type="button" onClick={() => choose('accepted')} className="btn-brand px-4 py-2 text-sm">
              Allow analytics
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
