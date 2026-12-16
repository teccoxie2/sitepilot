'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

type AnalyticsParamValue = string | number | boolean | undefined

export interface AnalyticsEventParams {
  category?: string
  label?: string
  value?: number
  [key: string]: AnalyticsParamValue
}

export const ANALYTICS_EVENTS = {
  TOOL_START: 'tool_start',
  TOOL_COMPLETE: 'tool_complete',
  REPORT_EXPORT: 'report_export',
  REPORT_SHARE: 'report_share',
  APPLY_SUBMIT: 'apply_submit',
  AFFILIATE_CLICK: 'affiliate_click',
} as const

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS]

const eventCategories: Record<AnalyticsEventName, string> = {
  [ANALYTICS_EVENTS.TOOL_START]: 'tool',
  [ANALYTICS_EVENTS.TOOL_COMPLETE]: 'tool',
  [ANALYTICS_EVENTS.REPORT_EXPORT]: 'report',
  [ANALYTICS_EVENTS.REPORT_SHARE]: 'report',
  [ANALYTICS_EVENTS.APPLY_SUBMIT]: 'lead',
  [ANALYTICS_EVENTS.AFFILIATE_CLICK]: 'affiliate',
}

let frame: HTMLIFrameElement | undefined
function stopFrame(){frame?.remove();frame=undefined}
let lastPath = ''
function send(name:string, detail?:string) {
  if(typeof window==='undefined'||!hasConsent()||!window.crypto?.getRandomValues) return
  const path = location.pathname
  if(name==='page_view' && path===lastPath) return
  if(name==='page_view') lastPath=path
  if(!frame){
    frame=document.createElement('iframe');frame.style.cssText='position:fixed;left:-500px;top:0;width:100px;height:100px;pointer-events:none;border:0';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');frame.title='Optional analytics';frame.referrerPolicy='no-referrer';frame.src='/measurement.html';
    frame.onload=()=>{if(frame)frame.dataset.ready='1'};
    document.body.append(frame);
  }
  const target=frame;
  const post=()=>{if(target===frame && hasConsent())target.contentWindow?.postMessage({name,path:path,detail},location.origin)};
  if(target.dataset.ready)post();else target.addEventListener('load',post,{once:true});
}
export default function GoogleAnalytics() {
  const path = usePathname()
  useEffect(()=>{
    if(path) send('page_view')
    return ()=>{ if(!hasConsent()){lastPath='';stopFrame()} }
  },[path])
  return null
}

export function hasConsent() {
  try { return localStorage.getItem('sitepilot-analytics-consent') === 'accepted' && navigator.doNotTrack !== '1' && !(navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl } catch { return false }
}

// Legacy positional arguments remain supported for existing callers.
export function trackEvent(action: string, category: string, label?: string, value?: number): void
export function trackEvent(action: AnalyticsEventName, params?: AnalyticsEventParams): void
export function trackEvent(
  action: string,
  categoryOrParams: string | AnalyticsEventParams = 'engagement',
  label?: string,
  value?: number,
) {
  const params: AnalyticsEventParams =
    typeof categoryOrParams === 'string'
      ? { category: categoryOrParams, label, value }
      : categoryOrParams
  const detail = action==='report_export'?params.format:action==='report_share'?params.share_channel:undefined
  send(action,typeof detail==='string'?detail:undefined)
}

function trackNamedEvent(eventName: AnalyticsEventName, params: AnalyticsEventParams = {}) {
  trackEvent(eventName, { ...params, category: eventCategories[eventName] })
}

export function trackToolStart(toolId: string, params: AnalyticsEventParams = {}) {
  trackNamedEvent(ANALYTICS_EVENTS.TOOL_START, {
    ...params,
    label: params.label ?? toolId,
    tool_id: toolId,
  })
}

export function trackToolComplete(toolId: string, params: AnalyticsEventParams = {}) {
  trackNamedEvent(ANALYTICS_EVENTS.TOOL_COMPLETE, {
    ...params,
    label: params.label ?? toolId,
    tool_id: toolId,
  })
}

export function trackReportExport(reportType: string, format = 'unknown', params: AnalyticsEventParams = {}) {
  trackNamedEvent(ANALYTICS_EVENTS.REPORT_EXPORT, {
    ...params,
    label: params.label ?? reportType,
    report_type: reportType,
    format,
  })
}

export function trackReportShare(reportType: string, channel = 'unknown', params: AnalyticsEventParams = {}) {
  trackNamedEvent(ANALYTICS_EVENTS.REPORT_SHARE, {
    ...params,
    label: params.label ?? reportType,
    report_type: reportType,
    share_channel: channel,
  })
}

export function trackApplySubmit(formName: string, params: AnalyticsEventParams = {}) {
  trackNamedEvent(ANALYTICS_EVENTS.APPLY_SUBMIT, {
    ...params,
    label: params.label ?? formName,
    form_name: formName,
  })
}

// Helper function to track affiliate link clicks.
export function trackAffiliateClick(provider: string, plan: string, source: string) {
  trackNamedEvent(ANALYTICS_EVENTS.AFFILIATE_CLICK, {
    label: `${provider}_${plan}_${source}`,
    provider,
    plan,
    source,
  })
}
