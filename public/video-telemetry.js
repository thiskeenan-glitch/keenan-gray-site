/* Shared GA4 video telemetry. No playback controls or visual changes. */
(function () {
  "use strict";
  if (window.__filmVideoTelemetry || !/^(www\.)?(filmshow\.org|thiskeenan\.com|bydenne\.com)$/.test(location.hostname)) return;
  window.__filmVideoTelemetry = true;
  const states = new Map();
  const sdk = {};
  function emit(s, suffix, extra) {
    const name = (s.mode === "preview" ? "video_preview_" : "video_watch_") + suffix;
    const params = Object.assign({ video_id: s.id, video_provider: s.provider, playback_mode: s.mode, page_path: s.path }, extra);
    if (typeof window.gtag === "function") window.gtag("event", name, params);
    else if (Array.isArray(window.dataLayer)) window.dataLayer.push((function(){return arguments;})("event", name, params));
  }
  function flush(s) {
    const seconds = Math.floor(s.pending);
    if (seconds > 0) {
      s.pending -= seconds;
      emit(s, "time", { watch_seconds: seconds, value: seconds });
    }
  }
  function visible(el) {
    if (document.hidden || !el.isConnected || el.closest("[inert],[hidden]")) return false;
    const r = el.getBoundingClientRect(), w = Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left)), h = Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top));
    return r.width > 0 && r.height > 0 && w*h >= Math.min(r.width*r.height, innerWidth*innerHeight)*0.5 && getComputedStyle(el).visibility !== "hidden";
  }
  function reset(s) { s.last = null; }
  function sample(s, position, duration, playing) {
    if (!Number.isFinite(position) || !playing || !visible(s.el)) { reset(s); return; }
    const now = performance.now(), last = s.last;
    s.last = { position, now };
    if (!last) return;
    const dt = (now-last.now)/1000, advance = position-last.position;
    // Reject seeks, loops, background gaps and stalls.
    if (dt <= 0 || dt > 3 || advance <= 0 || advance > dt*3+0.3) return;
    const watched = Math.min(dt, advance);
    s.pending += watched;
    if (!s.started && s.pending >= 1) { s.started = true; emit(s, "start"); }
    if (s.pending >= 5) flush(s);
    if (s.mode !== "watch" || !Number.isFinite(duration) || duration <= 0 || duration > 14400) return;
    // Keep merged intervals of actual played content; repeat viewing does not inflate completion.
    let intervals = s.ranges.concat([[last.position, Math.min(position,duration)]]).sort((a,b)=>a[0]-b[0]);
    s.ranges = intervals.reduce((out, range) => {
      const previous = out[out.length-1];
      if (previous && range[0] <= previous[1]+0.05) previous[1] = Math.max(previous[1], range[1]);
      else out.push(range.slice());
      return out;
    }, []);
    const covered = s.ranges.reduce((total,r)=>total+r[1]-r[0],0);
    for (const milestone of [25,50,75,90]) {
      if (covered/duration*100 >= milestone && !s.milestones.has(milestone)) {
        s.milestones.add(milestone); emit(s,"progress",{video_percent: milestone});
      }
    }
    if (!s.completed && covered/duration >= 0.95 && position/duration >= 0.95) {
      s.completed = true; emit(s,"complete",{video_percent:95}); flush(s);
    }
  }
  function loadSdk(name, url, ready) {
    if (ready()) return Promise.resolve();
    if (sdk[name]) return sdk[name];
    sdk[name] = new Promise((resolve,reject)=>{
      const script = document.createElement("script");
      script.src=url; script.async=true; script.onerror=reject; document.head.appendChild(script);
      const started=Date.now();
      const timer=setInterval(()=>{if(ready()){clearInterval(timer);resolve();} else if(Date.now()-started>15000){clearInterval(timer);reject(new Error("SDK unavailable"));}},100);
    });
    return sdk[name];
  }
  function attach(el) {
    if(states.has(el))return;
    let url;
    try { url = new URL(el.getAttribute("src") || el.querySelector("source")?.getAttribute("src") || el.currentSrc || "",location.href); } catch(_){return;}
    const isNative=el.tagName==="VIDEO", vimeo=url.hostname==="player.vimeo.com", youtube=/^(www\.)?youtube(-nocookie)?\.com$/.test(url.hostname)&&url.pathname.startsWith("/embed/");
    if(!isNative&&!vimeo&&!youtube)return;
    if(youtube&&url.searchParams.get("enablejsapi")!=="1")return;
    const door = !!el.closest(".v2-doors__trailer");
    const preview = isNative ? (!door && (!el.controls || el.autoplay || el.loop)) : (url.searchParams.get("background")==="1" || url.searchParams.get("loop")==="1" || (url.searchParams.get("autoplay")==="1" && !el.closest(".watch-section,.dp-project-media,.video-shell")));
    const id = url.pathname.split("/").filter(Boolean).pop()?.slice(0,100);
    if(!id || (isNative && !el.getAttribute("src") && !el.querySelector("source") && !el.currentSrc))return;
    const s={el,id,provider:isNative?"html5":vimeo?"vimeo":"youtube",mode:preview?"preview":"watch",path:location.pathname,pending:0,last:null,ranges:[],milestones:new Set(),started:false,completed:false,cleanup:()=>{}};
    states.set(el,s);
    if(isNative){
      const tick=()=>sample(s,el.currentTime,el.duration,!el.paused&&!el.seeking&&(!door||!!el.closest(".v2-doors.is-open")));
      const stop=()=>{reset(s);flush(s);};
      const end=()=>{tick();stop();};
      el.addEventListener("timeupdate",tick);el.addEventListener("pause",stop);el.addEventListener("seeking",stop);el.addEventListener("ended",end);
      s.cleanup=()=>{el.removeEventListener("timeupdate",tick);el.removeEventListener("pause",stop);el.removeEventListener("seeking",stop);el.removeEventListener("ended",end);};
    } else if(vimeo){
      loadSdk("vimeo","https://player.vimeo.com/api/player.js",()=>!!window.Vimeo?.Player).then(()=>{
        if(!states.has(el))return;
        const p=new window.Vimeo.Player(el);let playing=false;
        const onPlay=()=>{playing=true;reset(s);};
        const onTime=d=>sample(s,d.seconds,d.duration,playing);
        const onStop=()=>{playing=false;reset(s);flush(s);};
        const onSeek=()=>reset(s);
        for(const [name,fn] of [["play",onPlay],["playing",onPlay],["timeupdate",onTime],["pause",onStop],["ended",onStop],["seeking",onSeek]])p.on(name,fn);
        p.getPaused().then(x=>{playing=!x;}).catch(()=>{});
        s.cleanup=()=>{for(const [name,fn] of [["play",onPlay],["playing",onPlay],["timeupdate",onTime],["pause",onStop],["ended",onStop],["seeking",onSeek]])p.off(name,fn);};
      }).catch(()=>{});
    } else {
      loadSdk("youtube","https://www.youtube.com/iframe_api",()=>!!window.YT?.Player).then(()=>{
        if(!states.has(el))return;
        const p=new window.YT.Player(el); const timer=setInterval(()=>{try{sample(s,p.getCurrentTime(),p.getDuration(),p.getPlayerState()===1);}catch(_){}},1000);
        s.cleanup=()=>clearInterval(timer); // Do not destroy the user's iframe.
      }).catch(()=>{});
    }
  }
  function scan(){
    for(const [el,s] of states) if(!el.isConnected){flush(s);s.cleanup();states.delete(el);}
    document.querySelectorAll("video,iframe").forEach(attach);
  }
  function flushAll(){for(const s of states.values()){flush(s);reset(s);}}
  const boot=()=>{scan();setInterval(scan,2000);};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
  document.addEventListener("visibilitychange",flushAll);
  window.addEventListener("pagehide",flushAll);
})();