(() => {
  const allowed = () => parent !== window && location.hostname === 'sitepilot.co' && !location.search && !location.hash && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl && localStorage.getItem('sitepilot-analytics-consent') === 'accepted';
  if (!allowed()) return;
  history.replaceState(null,'','/');
  const id = parent.document.querySelector('[data-sitepilot-measurement]')?.dataset.sitepilotMeasurement;
  if (!/^G-[A-Z0-9]+$/.test(id || '')) return;
  window.dataLayer = [];
  function ga(){window.dataLayer.push(arguments)}
  ga('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  ga('set','send_page_view',false);
  ga('js',new Date());
  ga('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_referrer:'',page_location:location.origin+'/'});
  addEventListener('message',e=>{
    if(e.source!==parent || e.origin!==location.origin || !allowed())return;
    const {name,path,detail}=e.data||{};
    if(!['page_view','tool_start','tool_complete','report_export','report_share','affiliate_click','apply_submit'].includes(name) || typeof path!=='string' || !/^\/[a-z0-9/-]{0,155}$/.test(path))return;
    const params={page_location:location.origin+path,page_title:path==='/'?location.hostname:path.slice(1),page_referrer:'',page_path:path};
    if(name==='contact_click' && ['phone','email'].includes(detail))params.method=detail;
    if(['clipboard','csv','address_bar','print_pdf','markdown_memo'].includes(detail))params[name==='report_share'?'share_channel':'format']=detail;
    const tool={'/ai-implementation-cost-calculator-enterprise-2026':'ai_implementation_cost_roi','/ai-procurement-decision-matrix-tool-2026':'ai_procurement_decision_matrix','/hosting-platform-fit-scorecard-2026':'hosting_platform_fit_scorecard'}[path];
    if(tool)params.tool_id=tool;
    ga('event',name,params);
  });
  const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script);
})();
