function Kv(e,t){for(var n=0;n<t.length;n++){const r=t[n];if(typeof r!="string"&&!Array.isArray(r)){for(const i in r)if(i!=="default"&&!(i in e)){const o=Object.getOwnPropertyDescriptor(r,i);o&&Object.defineProperty(e,i,o.get?o:{enumerable:!0,get:()=>r[i]})}}}return Object.freeze(Object.defineProperty(e,Symbol.toStringTag,{value:"Module"}))}(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))r(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const s of o.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&r(s)}).observe(document,{childList:!0,subtree:!0});function n(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(i){if(i.ep)return;i.ep=!0;const o=n(i);fetch(i.href,o)}})();function Gv(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var xh={exports:{}},Ps={},yh={exports:{}},H={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Bi=Symbol.for("react.element"),Yv=Symbol.for("react.portal"),Xv=Symbol.for("react.fragment"),qv=Symbol.for("react.strict_mode"),Qv=Symbol.for("react.profiler"),Jv=Symbol.for("react.provider"),Zv=Symbol.for("react.context"),ex=Symbol.for("react.forward_ref"),tx=Symbol.for("react.suspense"),nx=Symbol.for("react.memo"),rx=Symbol.for("react.lazy"),pd=Symbol.iterator;function ix(e){return e===null||typeof e!="object"?null:(e=pd&&e[pd]||e["@@iterator"],typeof e=="function"?e:null)}var wh={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},bh=Object.assign,kh={};function Rr(e,t,n){this.props=e,this.context=t,this.refs=kh,this.updater=n||wh}Rr.prototype.isReactComponent={};Rr.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};Rr.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Sh(){}Sh.prototype=Rr.prototype;function ku(e,t,n){this.props=e,this.context=t,this.refs=kh,this.updater=n||wh}var Su=ku.prototype=new Sh;Su.constructor=ku;bh(Su,Rr.prototype);Su.isPureReactComponent=!0;var hd=Array.isArray,jh=Object.prototype.hasOwnProperty,ju={current:null},Eh={key:!0,ref:!0,__self:!0,__source:!0};function Ch(e,t,n){var r,i={},o=null,s=null;if(t!=null)for(r in t.ref!==void 0&&(s=t.ref),t.key!==void 0&&(o=""+t.key),t)jh.call(t,r)&&!Eh.hasOwnProperty(r)&&(i[r]=t[r]);var a=arguments.length-2;if(a===1)i.children=n;else if(1<a){for(var l=Array(a),c=0;c<a;c++)l[c]=arguments[c+2];i.children=l}if(e&&e.defaultProps)for(r in a=e.defaultProps,a)i[r]===void 0&&(i[r]=a[r]);return{$$typeof:Bi,type:e,key:o,ref:s,props:i,_owner:ju.current}}function ox(e,t){return{$$typeof:Bi,type:e.type,key:t,ref:e.ref,props:e.props,_owner:e._owner}}function Eu(e){return typeof e=="object"&&e!==null&&e.$$typeof===Bi}function sx(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(n){return t[n]})}var md=/\/+/g;function ra(e,t){return typeof e=="object"&&e!==null&&e.key!=null?sx(""+e.key):t.toString(36)}function No(e,t,n,r,i){var o=typeof e;(o==="undefined"||o==="boolean")&&(e=null);var s=!1;if(e===null)s=!0;else switch(o){case"string":case"number":s=!0;break;case"object":switch(e.$$typeof){case Bi:case Yv:s=!0}}if(s)return s=e,i=i(s),e=r===""?"."+ra(s,0):r,hd(i)?(n="",e!=null&&(n=e.replace(md,"$&/")+"/"),No(i,t,n,"",function(c){return c})):i!=null&&(Eu(i)&&(i=ox(i,n+(!i.key||s&&s.key===i.key?"":(""+i.key).replace(md,"$&/")+"/")+e)),t.push(i)),1;if(s=0,r=r===""?".":r+":",hd(e))for(var a=0;a<e.length;a++){o=e[a];var l=r+ra(o,a);s+=No(o,t,n,l,i)}else if(l=ix(e),typeof l=="function")for(e=l.call(e),a=0;!(o=e.next()).done;)o=o.value,l=r+ra(o,a++),s+=No(o,t,n,l,i);else if(o==="object")throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.");return s}function ro(e,t,n){if(e==null)return e;var r=[],i=0;return No(e,r,"","",function(o){return t.call(n,o,i++)}),r}function ax(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n)},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var De={current:null},Ao={transition:null},lx={ReactCurrentDispatcher:De,ReactCurrentBatchConfig:Ao,ReactCurrentOwner:ju};function Ph(){throw Error("act(...) is not supported in production builds of React.")}H.Children={map:ro,forEach:function(e,t,n){ro(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return ro(e,function(){t++}),t},toArray:function(e){return ro(e,function(t){return t})||[]},only:function(e){if(!Eu(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};H.Component=Rr;H.Fragment=Xv;H.Profiler=Qv;H.PureComponent=ku;H.StrictMode=qv;H.Suspense=tx;H.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=lx;H.act=Ph;H.cloneElement=function(e,t,n){if(e==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=bh({},e.props),i=e.key,o=e.ref,s=e._owner;if(t!=null){if(t.ref!==void 0&&(o=t.ref,s=ju.current),t.key!==void 0&&(i=""+t.key),e.type&&e.type.defaultProps)var a=e.type.defaultProps;for(l in t)jh.call(t,l)&&!Eh.hasOwnProperty(l)&&(r[l]=t[l]===void 0&&a!==void 0?a[l]:t[l])}var l=arguments.length-2;if(l===1)r.children=n;else if(1<l){a=Array(l);for(var c=0;c<l;c++)a[c]=arguments[c+2];r.children=a}return{$$typeof:Bi,type:e.type,key:i,ref:o,props:r,_owner:s}};H.createContext=function(e){return e={$$typeof:Zv,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Jv,_context:e},e.Consumer=e};H.createElement=Ch;H.createFactory=function(e){var t=Ch.bind(null,e);return t.type=e,t};H.createRef=function(){return{current:null}};H.forwardRef=function(e){return{$$typeof:ex,render:e}};H.isValidElement=Eu;H.lazy=function(e){return{$$typeof:rx,_payload:{_status:-1,_result:e},_init:ax}};H.memo=function(e,t){return{$$typeof:nx,type:e,compare:t===void 0?null:t}};H.startTransition=function(e){var t=Ao.transition;Ao.transition={};try{e()}finally{Ao.transition=t}};H.unstable_act=Ph;H.useCallback=function(e,t){return De.current.useCallback(e,t)};H.useContext=function(e){return De.current.useContext(e)};H.useDebugValue=function(){};H.useDeferredValue=function(e){return De.current.useDeferredValue(e)};H.useEffect=function(e,t){return De.current.useEffect(e,t)};H.useId=function(){return De.current.useId()};H.useImperativeHandle=function(e,t,n){return De.current.useImperativeHandle(e,t,n)};H.useInsertionEffect=function(e,t){return De.current.useInsertionEffect(e,t)};H.useLayoutEffect=function(e,t){return De.current.useLayoutEffect(e,t)};H.useMemo=function(e,t){return De.current.useMemo(e,t)};H.useReducer=function(e,t,n){return De.current.useReducer(e,t,n)};H.useRef=function(e){return De.current.useRef(e)};H.useState=function(e){return De.current.useState(e)};H.useSyncExternalStore=function(e,t,n){return De.current.useSyncExternalStore(e,t,n)};H.useTransition=function(){return De.current.useTransition()};H.version="18.3.1";yh.exports=H;var b=yh.exports;const Th=Gv(b),ux=Kv({__proto__:null,default:Th},[b]);/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var cx=b,dx=Symbol.for("react.element"),fx=Symbol.for("react.fragment"),px=Object.prototype.hasOwnProperty,hx=cx.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,mx={key:!0,ref:!0,__self:!0,__source:!0};function Rh(e,t,n){var r,i={},o=null,s=null;n!==void 0&&(o=""+n),t.key!==void 0&&(o=""+t.key),t.ref!==void 0&&(s=t.ref);for(r in t)px.call(t,r)&&!mx.hasOwnProperty(r)&&(i[r]=t[r]);if(e&&e.defaultProps)for(r in t=e.defaultProps,t)i[r]===void 0&&(i[r]=t[r]);return{$$typeof:dx,type:e,key:o,ref:s,props:i,_owner:hx.current}}Ps.Fragment=fx;Ps.jsx=Rh;Ps.jsxs=Rh;xh.exports=Ps;var u=xh.exports,Za={},Nh={exports:{}},Qe={},Ah={exports:{}},Lh={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */(function(e){function t(N,O){var F=N.length;N.push(O);e:for(;0<F;){var G=F-1>>>1,ee=N[G];if(0<i(ee,O))N[G]=O,N[F]=ee,F=G;else break e}}function n(N){return N.length===0?null:N[0]}function r(N){if(N.length===0)return null;var O=N[0],F=N.pop();if(F!==O){N[0]=F;e:for(var G=0,ee=N.length,te=ee>>>1;G<te;){var me=2*(G+1)-1,we=N[me],Ie=me+1,be=N[Ie];if(0>i(we,F))Ie<ee&&0>i(be,we)?(N[G]=be,N[Ie]=F,G=Ie):(N[G]=we,N[me]=F,G=me);else if(Ie<ee&&0>i(be,F))N[G]=be,N[Ie]=F,G=Ie;else break e}}return O}function i(N,O){var F=N.sortIndex-O.sortIndex;return F!==0?F:N.id-O.id}if(typeof performance=="object"&&typeof performance.now=="function"){var o=performance;e.unstable_now=function(){return o.now()}}else{var s=Date,a=s.now();e.unstable_now=function(){return s.now()-a}}var l=[],c=[],d=1,f=null,p=3,v=!1,w=!1,x=!1,y=typeof setTimeout=="function"?setTimeout:null,h=typeof clearTimeout=="function"?clearTimeout:null,m=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function g(N){for(var O=n(c);O!==null;){if(O.callback===null)r(c);else if(O.startTime<=N)r(c),O.sortIndex=O.expirationTime,t(l,O);else break;O=n(c)}}function k(N){if(x=!1,g(N),!w)if(n(l)!==null)w=!0,W(j);else{var O=n(c);O!==null&&z(k,O.startTime-N)}}function j(N,O){w=!1,x&&(x=!1,h(S),S=-1),v=!0;var F=p;try{for(g(O),f=n(l);f!==null&&(!(f.expirationTime>O)||N&&!U());){var G=f.callback;if(typeof G=="function"){f.callback=null,p=f.priorityLevel;var ee=G(f.expirationTime<=O);O=e.unstable_now(),typeof ee=="function"?f.callback=ee:f===n(l)&&r(l),g(O)}else r(l);f=n(l)}if(f!==null)var te=!0;else{var me=n(c);me!==null&&z(k,me.startTime-O),te=!1}return te}finally{f=null,p=F,v=!1}}var C=!1,P=null,S=-1,_=5,M=-1;function U(){return!(e.unstable_now()-M<_)}function L(){if(P!==null){var N=e.unstable_now();M=N;var O=!0;try{O=P(!0,N)}finally{O?R():(C=!1,P=null)}}else C=!1}var R;if(typeof m=="function")R=function(){m(L)};else if(typeof MessageChannel<"u"){var A=new MessageChannel,V=A.port2;A.port1.onmessage=L,R=function(){V.postMessage(null)}}else R=function(){y(L,0)};function W(N){P=N,C||(C=!0,R())}function z(N,O){S=y(function(){N(e.unstable_now())},O)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(N){N.callback=null},e.unstable_continueExecution=function(){w||v||(w=!0,W(j))},e.unstable_forceFrameRate=function(N){0>N||125<N?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):_=0<N?Math.floor(1e3/N):5},e.unstable_getCurrentPriorityLevel=function(){return p},e.unstable_getFirstCallbackNode=function(){return n(l)},e.unstable_next=function(N){switch(p){case 1:case 2:case 3:var O=3;break;default:O=p}var F=p;p=O;try{return N()}finally{p=F}},e.unstable_pauseExecution=function(){},e.unstable_requestPaint=function(){},e.unstable_runWithPriority=function(N,O){switch(N){case 1:case 2:case 3:case 4:case 5:break;default:N=3}var F=p;p=N;try{return O()}finally{p=F}},e.unstable_scheduleCallback=function(N,O,F){var G=e.unstable_now();switch(typeof F=="object"&&F!==null?(F=F.delay,F=typeof F=="number"&&0<F?G+F:G):F=G,N){case 1:var ee=-1;break;case 2:ee=250;break;case 5:ee=1073741823;break;case 4:ee=1e4;break;default:ee=5e3}return ee=F+ee,N={id:d++,callback:O,priorityLevel:N,startTime:F,expirationTime:ee,sortIndex:-1},F>G?(N.sortIndex=F,t(c,N),n(l)===null&&N===n(c)&&(x?(h(S),S=-1):x=!0,z(k,F-G))):(N.sortIndex=ee,t(l,N),w||v||(w=!0,W(j))),N},e.unstable_shouldYield=U,e.unstable_wrapCallback=function(N){var O=p;return function(){var F=p;p=O;try{return N.apply(this,arguments)}finally{p=F}}}})(Lh);Ah.exports=Lh;var gx=Ah.exports;/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var vx=b,Xe=gx;function T(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,n=1;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var _h=new Set,hi={};function Un(e,t){xr(e,t),xr(e+"Capture",t)}function xr(e,t){for(hi[e]=t,e=0;e<t.length;e++)_h.add(t[e])}var Ot=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),el=Object.prototype.hasOwnProperty,xx=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,gd={},vd={};function yx(e){return el.call(vd,e)?!0:el.call(gd,e)?!1:xx.test(e)?vd[e]=!0:(gd[e]=!0,!1)}function wx(e,t,n,r){if(n!==null&&n.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return r?!1:n!==null?!n.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function bx(e,t,n,r){if(t===null||typeof t>"u"||wx(e,t,n,r))return!0;if(r)return!1;if(n!==null)switch(n.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function Oe(e,t,n,r,i,o,s){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=r,this.attributeNamespace=i,this.mustUseProperty=n,this.propertyName=e,this.type=t,this.sanitizeURL=o,this.removeEmptyString=s}var Ee={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){Ee[e]=new Oe(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];Ee[t]=new Oe(t,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){Ee[e]=new Oe(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){Ee[e]=new Oe(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){Ee[e]=new Oe(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){Ee[e]=new Oe(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){Ee[e]=new Oe(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){Ee[e]=new Oe(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){Ee[e]=new Oe(e,5,!1,e.toLowerCase(),null,!1,!1)});var Cu=/[\-:]([a-z])/g;function Pu(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(Cu,Pu);Ee[t]=new Oe(t,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(Cu,Pu);Ee[t]=new Oe(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(Cu,Pu);Ee[t]=new Oe(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){Ee[e]=new Oe(e,1,!1,e.toLowerCase(),null,!1,!1)});Ee.xlinkHref=new Oe("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){Ee[e]=new Oe(e,1,!1,e.toLowerCase(),null,!0,!0)});function Tu(e,t,n,r){var i=Ee.hasOwnProperty(t)?Ee[t]:null;(i!==null?i.type!==0:r||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(bx(t,n,i,r)&&(n=null),r||i===null?yx(t)&&(n===null?e.removeAttribute(t):e.setAttribute(t,""+n)):i.mustUseProperty?e[i.propertyName]=n===null?i.type===3?!1:"":n:(t=i.attributeName,r=i.attributeNamespace,n===null?e.removeAttribute(t):(i=i.type,n=i===3||i===4&&n===!0?"":""+n,r?e.setAttributeNS(r,t,n):e.setAttribute(t,n))))}var Ut=vx.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,io=Symbol.for("react.element"),Xn=Symbol.for("react.portal"),qn=Symbol.for("react.fragment"),Ru=Symbol.for("react.strict_mode"),tl=Symbol.for("react.profiler"),Mh=Symbol.for("react.provider"),zh=Symbol.for("react.context"),Nu=Symbol.for("react.forward_ref"),nl=Symbol.for("react.suspense"),rl=Symbol.for("react.suspense_list"),Au=Symbol.for("react.memo"),Kt=Symbol.for("react.lazy"),Dh=Symbol.for("react.offscreen"),xd=Symbol.iterator;function Or(e){return e===null||typeof e!="object"?null:(e=xd&&e[xd]||e["@@iterator"],typeof e=="function"?e:null)}var ae=Object.assign,ia;function Yr(e){if(ia===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);ia=t&&t[1]||""}return`
`+ia+e}var oa=!1;function sa(e,t){if(!e||oa)return"";oa=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(c){var r=c}Reflect.construct(e,[],t)}else{try{t.call()}catch(c){r=c}e.call(t.prototype)}else{try{throw Error()}catch(c){r=c}e()}}catch(c){if(c&&r&&typeof c.stack=="string"){for(var i=c.stack.split(`
`),o=r.stack.split(`
`),s=i.length-1,a=o.length-1;1<=s&&0<=a&&i[s]!==o[a];)a--;for(;1<=s&&0<=a;s--,a--)if(i[s]!==o[a]){if(s!==1||a!==1)do if(s--,a--,0>a||i[s]!==o[a]){var l=`
`+i[s].replace(" at new "," at ");return e.displayName&&l.includes("<anonymous>")&&(l=l.replace("<anonymous>",e.displayName)),l}while(1<=s&&0<=a);break}}}finally{oa=!1,Error.prepareStackTrace=n}return(e=e?e.displayName||e.name:"")?Yr(e):""}function kx(e){switch(e.tag){case 5:return Yr(e.type);case 16:return Yr("Lazy");case 13:return Yr("Suspense");case 19:return Yr("SuspenseList");case 0:case 2:case 15:return e=sa(e.type,!1),e;case 11:return e=sa(e.type.render,!1),e;case 1:return e=sa(e.type,!0),e;default:return""}}function il(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case qn:return"Fragment";case Xn:return"Portal";case tl:return"Profiler";case Ru:return"StrictMode";case nl:return"Suspense";case rl:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case zh:return(e.displayName||"Context")+".Consumer";case Mh:return(e._context.displayName||"Context")+".Provider";case Nu:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Au:return t=e.displayName||null,t!==null?t:il(e.type)||"Memo";case Kt:t=e._payload,e=e._init;try{return il(e(t))}catch{}}return null}function Sx(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return il(t);case 8:return t===Ru?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function un(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function Oh(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function jx(e){var t=Oh(e)?"checked":"value",n=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),r=""+e[t];if(!e.hasOwnProperty(t)&&typeof n<"u"&&typeof n.get=="function"&&typeof n.set=="function"){var i=n.get,o=n.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(s){r=""+s,o.call(this,s)}}),Object.defineProperty(e,t,{enumerable:n.enumerable}),{getValue:function(){return r},setValue:function(s){r=""+s},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function oo(e){e._valueTracker||(e._valueTracker=jx(e))}function Ih(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r="";return e&&(r=Oh(e)?e.checked?"true":"false":e.value),e=r,e!==n?(t.setValue(e),!0):!1}function Yo(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function ol(e,t){var n=t.checked;return ae({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:n??e._wrapperState.initialChecked})}function yd(e,t){var n=t.defaultValue==null?"":t.defaultValue,r=t.checked!=null?t.checked:t.defaultChecked;n=un(t.value!=null?t.value:n),e._wrapperState={initialChecked:r,initialValue:n,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function Fh(e,t){t=t.checked,t!=null&&Tu(e,"checked",t,!1)}function sl(e,t){Fh(e,t);var n=un(t.value),r=t.type;if(n!=null)r==="number"?(n===0&&e.value===""||e.value!=n)&&(e.value=""+n):e.value!==""+n&&(e.value=""+n);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?al(e,t.type,n):t.hasOwnProperty("defaultValue")&&al(e,t.type,un(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function wd(e,t,n){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var r=t.type;if(!(r!=="submit"&&r!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,n||t===e.value||(e.value=t),e.defaultValue=t}n=e.name,n!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,n!==""&&(e.name=n)}function al(e,t,n){(t!=="number"||Yo(e.ownerDocument)!==e)&&(n==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+n&&(e.defaultValue=""+n))}var Xr=Array.isArray;function fr(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t["$"+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty("$"+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=""+un(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function ll(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(T(91));return ae({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function bd(e,t){var n=t.value;if(n==null){if(n=t.children,t=t.defaultValue,n!=null){if(t!=null)throw Error(T(92));if(Xr(n)){if(1<n.length)throw Error(T(93));n=n[0]}t=n}t==null&&(t=""),n=t}e._wrapperState={initialValue:un(n)}}function Vh(e,t){var n=un(t.value),r=un(t.defaultValue);n!=null&&(n=""+n,n!==e.value&&(e.value=n),t.defaultValue==null&&e.defaultValue!==n&&(e.defaultValue=n)),r!=null&&(e.defaultValue=""+r)}function kd(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function Bh(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function ul(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?Bh(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var so,Uh=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,n,r,i){MSApp.execUnsafeLocalFunction(function(){return e(t,n,r,i)})}:e}(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(so=so||document.createElement("div"),so.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=so.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function mi(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var ti={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},Ex=["Webkit","ms","Moz","O"];Object.keys(ti).forEach(function(e){Ex.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),ti[t]=ti[e]})});function $h(e,t,n){return t==null||typeof t=="boolean"||t===""?"":n||typeof t!="number"||t===0||ti.hasOwnProperty(e)&&ti[e]?(""+t).trim():t+"px"}function Wh(e,t){e=e.style;for(var n in t)if(t.hasOwnProperty(n)){var r=n.indexOf("--")===0,i=$h(n,t[n],r);n==="float"&&(n="cssFloat"),r?e.setProperty(n,i):e[n]=i}}var Cx=ae({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function cl(e,t){if(t){if(Cx[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(T(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(T(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(T(61))}if(t.style!=null&&typeof t.style!="object")throw Error(T(62))}}function dl(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var fl=null;function Lu(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var pl=null,pr=null,hr=null;function Sd(e){if(e=Wi(e)){if(typeof pl!="function")throw Error(T(280));var t=e.stateNode;t&&(t=Ls(t),pl(e.stateNode,e.type,t))}}function Hh(e){pr?hr?hr.push(e):hr=[e]:pr=e}function Kh(){if(pr){var e=pr,t=hr;if(hr=pr=null,Sd(e),t)for(e=0;e<t.length;e++)Sd(t[e])}}function Gh(e,t){return e(t)}function Yh(){}var aa=!1;function Xh(e,t,n){if(aa)return e(t,n);aa=!0;try{return Gh(e,t,n)}finally{aa=!1,(pr!==null||hr!==null)&&(Yh(),Kh())}}function gi(e,t){var n=e.stateNode;if(n===null)return null;var r=Ls(n);if(r===null)return null;n=r[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(n&&typeof n!="function")throw Error(T(231,t,typeof n));return n}var hl=!1;if(Ot)try{var Ir={};Object.defineProperty(Ir,"passive",{get:function(){hl=!0}}),window.addEventListener("test",Ir,Ir),window.removeEventListener("test",Ir,Ir)}catch{hl=!1}function Px(e,t,n,r,i,o,s,a,l){var c=Array.prototype.slice.call(arguments,3);try{t.apply(n,c)}catch(d){this.onError(d)}}var ni=!1,Xo=null,qo=!1,ml=null,Tx={onError:function(e){ni=!0,Xo=e}};function Rx(e,t,n,r,i,o,s,a,l){ni=!1,Xo=null,Px.apply(Tx,arguments)}function Nx(e,t,n,r,i,o,s,a,l){if(Rx.apply(this,arguments),ni){if(ni){var c=Xo;ni=!1,Xo=null}else throw Error(T(198));qo||(qo=!0,ml=c)}}function $n(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,t.flags&4098&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function qh(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function jd(e){if($n(e)!==e)throw Error(T(188))}function Ax(e){var t=e.alternate;if(!t){if(t=$n(e),t===null)throw Error(T(188));return t!==e?null:e}for(var n=e,r=t;;){var i=n.return;if(i===null)break;var o=i.alternate;if(o===null){if(r=i.return,r!==null){n=r;continue}break}if(i.child===o.child){for(o=i.child;o;){if(o===n)return jd(i),e;if(o===r)return jd(i),t;o=o.sibling}throw Error(T(188))}if(n.return!==r.return)n=i,r=o;else{for(var s=!1,a=i.child;a;){if(a===n){s=!0,n=i,r=o;break}if(a===r){s=!0,r=i,n=o;break}a=a.sibling}if(!s){for(a=o.child;a;){if(a===n){s=!0,n=o,r=i;break}if(a===r){s=!0,r=o,n=i;break}a=a.sibling}if(!s)throw Error(T(189))}}if(n.alternate!==r)throw Error(T(190))}if(n.tag!==3)throw Error(T(188));return n.stateNode.current===n?e:t}function Qh(e){return e=Ax(e),e!==null?Jh(e):null}function Jh(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=Jh(e);if(t!==null)return t;e=e.sibling}return null}var Zh=Xe.unstable_scheduleCallback,Ed=Xe.unstable_cancelCallback,Lx=Xe.unstable_shouldYield,_x=Xe.unstable_requestPaint,fe=Xe.unstable_now,Mx=Xe.unstable_getCurrentPriorityLevel,_u=Xe.unstable_ImmediatePriority,em=Xe.unstable_UserBlockingPriority,Qo=Xe.unstable_NormalPriority,zx=Xe.unstable_LowPriority,tm=Xe.unstable_IdlePriority,Ts=null,jt=null;function Dx(e){if(jt&&typeof jt.onCommitFiberRoot=="function")try{jt.onCommitFiberRoot(Ts,e,void 0,(e.current.flags&128)===128)}catch{}}var gt=Math.clz32?Math.clz32:Fx,Ox=Math.log,Ix=Math.LN2;function Fx(e){return e>>>=0,e===0?32:31-(Ox(e)/Ix|0)|0}var ao=64,lo=4194304;function qr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Jo(e,t){var n=e.pendingLanes;if(n===0)return 0;var r=0,i=e.suspendedLanes,o=e.pingedLanes,s=n&268435455;if(s!==0){var a=s&~i;a!==0?r=qr(a):(o&=s,o!==0&&(r=qr(o)))}else s=n&~i,s!==0?r=qr(s):o!==0&&(r=qr(o));if(r===0)return 0;if(t!==0&&t!==r&&!(t&i)&&(i=r&-r,o=t&-t,i>=o||i===16&&(o&4194240)!==0))return t;if(r&4&&(r|=n&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=r;0<t;)n=31-gt(t),i=1<<n,r|=e[n],t&=~i;return r}function Vx(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Bx(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,o=e.pendingLanes;0<o;){var s=31-gt(o),a=1<<s,l=i[s];l===-1?(!(a&n)||a&r)&&(i[s]=Vx(a,t)):l<=t&&(e.expiredLanes|=a),o&=~a}}function gl(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function nm(){var e=ao;return ao<<=1,!(ao&4194240)&&(ao=64),e}function la(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function Ui(e,t,n){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-gt(t),e[t]=n}function Ux(e,t){var n=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<n;){var i=31-gt(n),o=1<<i;t[i]=0,r[i]=-1,e[i]=-1,n&=~o}}function Mu(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-gt(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}var X=0;function rm(e){return e&=-e,1<e?4<e?e&268435455?16:536870912:4:1}var im,zu,om,sm,am,vl=!1,uo=[],Zt=null,en=null,tn=null,vi=new Map,xi=new Map,Yt=[],$x="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function Cd(e,t){switch(e){case"focusin":case"focusout":Zt=null;break;case"dragenter":case"dragleave":en=null;break;case"mouseover":case"mouseout":tn=null;break;case"pointerover":case"pointerout":vi.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":xi.delete(t.pointerId)}}function Fr(e,t,n,r,i,o){return e===null||e.nativeEvent!==o?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:o,targetContainers:[i]},t!==null&&(t=Wi(t),t!==null&&zu(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function Wx(e,t,n,r,i){switch(t){case"focusin":return Zt=Fr(Zt,e,t,n,r,i),!0;case"dragenter":return en=Fr(en,e,t,n,r,i),!0;case"mouseover":return tn=Fr(tn,e,t,n,r,i),!0;case"pointerover":var o=i.pointerId;return vi.set(o,Fr(vi.get(o)||null,e,t,n,r,i)),!0;case"gotpointercapture":return o=i.pointerId,xi.set(o,Fr(xi.get(o)||null,e,t,n,r,i)),!0}return!1}function lm(e){var t=Pn(e.target);if(t!==null){var n=$n(t);if(n!==null){if(t=n.tag,t===13){if(t=qh(n),t!==null){e.blockedOn=t,am(e.priority,function(){om(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Lo(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=xl(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);fl=r,n.target.dispatchEvent(r),fl=null}else return t=Wi(n),t!==null&&zu(t),e.blockedOn=n,!1;t.shift()}return!0}function Pd(e,t,n){Lo(e)&&n.delete(t)}function Hx(){vl=!1,Zt!==null&&Lo(Zt)&&(Zt=null),en!==null&&Lo(en)&&(en=null),tn!==null&&Lo(tn)&&(tn=null),vi.forEach(Pd),xi.forEach(Pd)}function Vr(e,t){e.blockedOn===t&&(e.blockedOn=null,vl||(vl=!0,Xe.unstable_scheduleCallback(Xe.unstable_NormalPriority,Hx)))}function yi(e){function t(i){return Vr(i,e)}if(0<uo.length){Vr(uo[0],e);for(var n=1;n<uo.length;n++){var r=uo[n];r.blockedOn===e&&(r.blockedOn=null)}}for(Zt!==null&&Vr(Zt,e),en!==null&&Vr(en,e),tn!==null&&Vr(tn,e),vi.forEach(t),xi.forEach(t),n=0;n<Yt.length;n++)r=Yt[n],r.blockedOn===e&&(r.blockedOn=null);for(;0<Yt.length&&(n=Yt[0],n.blockedOn===null);)lm(n),n.blockedOn===null&&Yt.shift()}var mr=Ut.ReactCurrentBatchConfig,Zo=!0;function Kx(e,t,n,r){var i=X,o=mr.transition;mr.transition=null;try{X=1,Du(e,t,n,r)}finally{X=i,mr.transition=o}}function Gx(e,t,n,r){var i=X,o=mr.transition;mr.transition=null;try{X=4,Du(e,t,n,r)}finally{X=i,mr.transition=o}}function Du(e,t,n,r){if(Zo){var i=xl(e,t,n,r);if(i===null)xa(e,t,r,es,n),Cd(e,r);else if(Wx(i,e,t,n,r))r.stopPropagation();else if(Cd(e,r),t&4&&-1<$x.indexOf(e)){for(;i!==null;){var o=Wi(i);if(o!==null&&im(o),o=xl(e,t,n,r),o===null&&xa(e,t,r,es,n),o===i)break;i=o}i!==null&&r.stopPropagation()}else xa(e,t,r,null,n)}}var es=null;function xl(e,t,n,r){if(es=null,e=Lu(r),e=Pn(e),e!==null)if(t=$n(e),t===null)e=null;else if(n=t.tag,n===13){if(e=qh(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return es=e,null}function um(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(Mx()){case _u:return 1;case em:return 4;case Qo:case zx:return 16;case tm:return 536870912;default:return 16}default:return 16}}var qt=null,Ou=null,_o=null;function cm(){if(_o)return _o;var e,t=Ou,n=t.length,r,i="value"in qt?qt.value:qt.textContent,o=i.length;for(e=0;e<n&&t[e]===i[e];e++);var s=n-e;for(r=1;r<=s&&t[n-r]===i[o-r];r++);return _o=i.slice(e,1<r?1-r:void 0)}function Mo(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function co(){return!0}function Td(){return!1}function Je(e){function t(n,r,i,o,s){this._reactName=n,this._targetInst=i,this.type=r,this.nativeEvent=o,this.target=s,this.currentTarget=null;for(var a in e)e.hasOwnProperty(a)&&(n=e[a],this[a]=n?n(o):o[a]);return this.isDefaultPrevented=(o.defaultPrevented!=null?o.defaultPrevented:o.returnValue===!1)?co:Td,this.isPropagationStopped=Td,this}return ae(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=co)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=co)},persist:function(){},isPersistent:co}),t}var Nr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Iu=Je(Nr),$i=ae({},Nr,{view:0,detail:0}),Yx=Je($i),ua,ca,Br,Rs=ae({},$i,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Fu,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==Br&&(Br&&e.type==="mousemove"?(ua=e.screenX-Br.screenX,ca=e.screenY-Br.screenY):ca=ua=0,Br=e),ua)},movementY:function(e){return"movementY"in e?e.movementY:ca}}),Rd=Je(Rs),Xx=ae({},Rs,{dataTransfer:0}),qx=Je(Xx),Qx=ae({},$i,{relatedTarget:0}),da=Je(Qx),Jx=ae({},Nr,{animationName:0,elapsedTime:0,pseudoElement:0}),Zx=Je(Jx),ey=ae({},Nr,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),ty=Je(ey),ny=ae({},Nr,{data:0}),Nd=Je(ny),ry={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},iy={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},oy={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function sy(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=oy[e])?!!t[e]:!1}function Fu(){return sy}var ay=ae({},$i,{key:function(e){if(e.key){var t=ry[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Mo(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?iy[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Fu,charCode:function(e){return e.type==="keypress"?Mo(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Mo(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),ly=Je(ay),uy=ae({},Rs,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Ad=Je(uy),cy=ae({},$i,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Fu}),dy=Je(cy),fy=ae({},Nr,{propertyName:0,elapsedTime:0,pseudoElement:0}),py=Je(fy),hy=ae({},Rs,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),my=Je(hy),gy=[9,13,27,32],Vu=Ot&&"CompositionEvent"in window,ri=null;Ot&&"documentMode"in document&&(ri=document.documentMode);var vy=Ot&&"TextEvent"in window&&!ri,dm=Ot&&(!Vu||ri&&8<ri&&11>=ri),Ld=" ",_d=!1;function fm(e,t){switch(e){case"keyup":return gy.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function pm(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var Qn=!1;function xy(e,t){switch(e){case"compositionend":return pm(t);case"keypress":return t.which!==32?null:(_d=!0,Ld);case"textInput":return e=t.data,e===Ld&&_d?null:e;default:return null}}function yy(e,t){if(Qn)return e==="compositionend"||!Vu&&fm(e,t)?(e=cm(),_o=Ou=qt=null,Qn=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return dm&&t.locale!=="ko"?null:t.data;default:return null}}var wy={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Md(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!wy[e.type]:t==="textarea"}function hm(e,t,n,r){Hh(r),t=ts(t,"onChange"),0<t.length&&(n=new Iu("onChange","change",null,n,r),e.push({event:n,listeners:t}))}var ii=null,wi=null;function by(e){Em(e,0)}function Ns(e){var t=er(e);if(Ih(t))return e}function ky(e,t){if(e==="change")return t}var mm=!1;if(Ot){var fa;if(Ot){var pa="oninput"in document;if(!pa){var zd=document.createElement("div");zd.setAttribute("oninput","return;"),pa=typeof zd.oninput=="function"}fa=pa}else fa=!1;mm=fa&&(!document.documentMode||9<document.documentMode)}function Dd(){ii&&(ii.detachEvent("onpropertychange",gm),wi=ii=null)}function gm(e){if(e.propertyName==="value"&&Ns(wi)){var t=[];hm(t,wi,e,Lu(e)),Xh(by,t)}}function Sy(e,t,n){e==="focusin"?(Dd(),ii=t,wi=n,ii.attachEvent("onpropertychange",gm)):e==="focusout"&&Dd()}function jy(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Ns(wi)}function Ey(e,t){if(e==="click")return Ns(t)}function Cy(e,t){if(e==="input"||e==="change")return Ns(t)}function Py(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var xt=typeof Object.is=="function"?Object.is:Py;function bi(e,t){if(xt(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!el.call(t,i)||!xt(e[i],t[i]))return!1}return!0}function Od(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Id(e,t){var n=Od(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=Od(n)}}function vm(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?vm(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function xm(){for(var e=window,t=Yo();t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href=="string"}catch{n=!1}if(n)e=t.contentWindow;else break;t=Yo(e.document)}return t}function Bu(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function Ty(e){var t=xm(),n=e.focusedElem,r=e.selectionRange;if(t!==n&&n&&n.ownerDocument&&vm(n.ownerDocument.documentElement,n)){if(r!==null&&Bu(n)){if(t=r.start,e=r.end,e===void 0&&(e=t),"selectionStart"in n)n.selectionStart=t,n.selectionEnd=Math.min(e,n.value.length);else if(e=(t=n.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var i=n.textContent.length,o=Math.min(r.start,i);r=r.end===void 0?o:Math.min(r.end,i),!e.extend&&o>r&&(i=r,r=o,o=i),i=Id(n,o);var s=Id(n,r);i&&s&&(e.rangeCount!==1||e.anchorNode!==i.node||e.anchorOffset!==i.offset||e.focusNode!==s.node||e.focusOffset!==s.offset)&&(t=t.createRange(),t.setStart(i.node,i.offset),e.removeAllRanges(),o>r?(e.addRange(t),e.extend(s.node,s.offset)):(t.setEnd(s.node,s.offset),e.addRange(t)))}}for(t=[],e=n;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<t.length;n++)e=t[n],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var Ry=Ot&&"documentMode"in document&&11>=document.documentMode,Jn=null,yl=null,oi=null,wl=!1;function Fd(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;wl||Jn==null||Jn!==Yo(r)||(r=Jn,"selectionStart"in r&&Bu(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),oi&&bi(oi,r)||(oi=r,r=ts(yl,"onSelect"),0<r.length&&(t=new Iu("onSelect","select",null,t,n),e.push({event:t,listeners:r}),t.target=Jn)))}function fo(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var Zn={animationend:fo("Animation","AnimationEnd"),animationiteration:fo("Animation","AnimationIteration"),animationstart:fo("Animation","AnimationStart"),transitionend:fo("Transition","TransitionEnd")},ha={},ym={};Ot&&(ym=document.createElement("div").style,"AnimationEvent"in window||(delete Zn.animationend.animation,delete Zn.animationiteration.animation,delete Zn.animationstart.animation),"TransitionEvent"in window||delete Zn.transitionend.transition);function As(e){if(ha[e])return ha[e];if(!Zn[e])return e;var t=Zn[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in ym)return ha[e]=t[n];return e}var wm=As("animationend"),bm=As("animationiteration"),km=As("animationstart"),Sm=As("transitionend"),jm=new Map,Vd="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function pn(e,t){jm.set(e,t),Un(t,[e])}for(var ma=0;ma<Vd.length;ma++){var ga=Vd[ma],Ny=ga.toLowerCase(),Ay=ga[0].toUpperCase()+ga.slice(1);pn(Ny,"on"+Ay)}pn(wm,"onAnimationEnd");pn(bm,"onAnimationIteration");pn(km,"onAnimationStart");pn("dblclick","onDoubleClick");pn("focusin","onFocus");pn("focusout","onBlur");pn(Sm,"onTransitionEnd");xr("onMouseEnter",["mouseout","mouseover"]);xr("onMouseLeave",["mouseout","mouseover"]);xr("onPointerEnter",["pointerout","pointerover"]);xr("onPointerLeave",["pointerout","pointerover"]);Un("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Un("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Un("onBeforeInput",["compositionend","keypress","textInput","paste"]);Un("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Un("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Un("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Qr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Ly=new Set("cancel close invalid load scroll toggle".split(" ").concat(Qr));function Bd(e,t,n){var r=e.type||"unknown-event";e.currentTarget=n,Nx(r,t,void 0,e),e.currentTarget=null}function Em(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var o=void 0;if(t)for(var s=r.length-1;0<=s;s--){var a=r[s],l=a.instance,c=a.currentTarget;if(a=a.listener,l!==o&&i.isPropagationStopped())break e;Bd(i,a,c),o=l}else for(s=0;s<r.length;s++){if(a=r[s],l=a.instance,c=a.currentTarget,a=a.listener,l!==o&&i.isPropagationStopped())break e;Bd(i,a,c),o=l}}}if(qo)throw e=ml,qo=!1,ml=null,e}function Q(e,t){var n=t[El];n===void 0&&(n=t[El]=new Set);var r=e+"__bubble";n.has(r)||(Cm(t,e,2,!1),n.add(r))}function va(e,t,n){var r=0;t&&(r|=4),Cm(n,e,r,t)}var po="_reactListening"+Math.random().toString(36).slice(2);function ki(e){if(!e[po]){e[po]=!0,_h.forEach(function(n){n!=="selectionchange"&&(Ly.has(n)||va(n,!1,e),va(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[po]||(t[po]=!0,va("selectionchange",!1,t))}}function Cm(e,t,n,r){switch(um(t)){case 1:var i=Kx;break;case 4:i=Gx;break;default:i=Du}n=i.bind(null,t,n,e),i=void 0,!hl||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(i=!0),r?i!==void 0?e.addEventListener(t,n,{capture:!0,passive:i}):e.addEventListener(t,n,!0):i!==void 0?e.addEventListener(t,n,{passive:i}):e.addEventListener(t,n,!1)}function xa(e,t,n,r,i){var o=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var s=r.tag;if(s===3||s===4){var a=r.stateNode.containerInfo;if(a===i||a.nodeType===8&&a.parentNode===i)break;if(s===4)for(s=r.return;s!==null;){var l=s.tag;if((l===3||l===4)&&(l=s.stateNode.containerInfo,l===i||l.nodeType===8&&l.parentNode===i))return;s=s.return}for(;a!==null;){if(s=Pn(a),s===null)return;if(l=s.tag,l===5||l===6){r=o=s;continue e}a=a.parentNode}}r=r.return}Xh(function(){var c=o,d=Lu(n),f=[];e:{var p=jm.get(e);if(p!==void 0){var v=Iu,w=e;switch(e){case"keypress":if(Mo(n)===0)break e;case"keydown":case"keyup":v=ly;break;case"focusin":w="focus",v=da;break;case"focusout":w="blur",v=da;break;case"beforeblur":case"afterblur":v=da;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":v=Rd;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":v=qx;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":v=dy;break;case wm:case bm:case km:v=Zx;break;case Sm:v=py;break;case"scroll":v=Yx;break;case"wheel":v=my;break;case"copy":case"cut":case"paste":v=ty;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":v=Ad}var x=(t&4)!==0,y=!x&&e==="scroll",h=x?p!==null?p+"Capture":null:p;x=[];for(var m=c,g;m!==null;){g=m;var k=g.stateNode;if(g.tag===5&&k!==null&&(g=k,h!==null&&(k=gi(m,h),k!=null&&x.push(Si(m,k,g)))),y)break;m=m.return}0<x.length&&(p=new v(p,w,null,n,d),f.push({event:p,listeners:x}))}}if(!(t&7)){e:{if(p=e==="mouseover"||e==="pointerover",v=e==="mouseout"||e==="pointerout",p&&n!==fl&&(w=n.relatedTarget||n.fromElement)&&(Pn(w)||w[It]))break e;if((v||p)&&(p=d.window===d?d:(p=d.ownerDocument)?p.defaultView||p.parentWindow:window,v?(w=n.relatedTarget||n.toElement,v=c,w=w?Pn(w):null,w!==null&&(y=$n(w),w!==y||w.tag!==5&&w.tag!==6)&&(w=null)):(v=null,w=c),v!==w)){if(x=Rd,k="onMouseLeave",h="onMouseEnter",m="mouse",(e==="pointerout"||e==="pointerover")&&(x=Ad,k="onPointerLeave",h="onPointerEnter",m="pointer"),y=v==null?p:er(v),g=w==null?p:er(w),p=new x(k,m+"leave",v,n,d),p.target=y,p.relatedTarget=g,k=null,Pn(d)===c&&(x=new x(h,m+"enter",w,n,d),x.target=g,x.relatedTarget=y,k=x),y=k,v&&w)t:{for(x=v,h=w,m=0,g=x;g;g=Gn(g))m++;for(g=0,k=h;k;k=Gn(k))g++;for(;0<m-g;)x=Gn(x),m--;for(;0<g-m;)h=Gn(h),g--;for(;m--;){if(x===h||h!==null&&x===h.alternate)break t;x=Gn(x),h=Gn(h)}x=null}else x=null;v!==null&&Ud(f,p,v,x,!1),w!==null&&y!==null&&Ud(f,y,w,x,!0)}}e:{if(p=c?er(c):window,v=p.nodeName&&p.nodeName.toLowerCase(),v==="select"||v==="input"&&p.type==="file")var j=ky;else if(Md(p))if(mm)j=Cy;else{j=jy;var C=Sy}else(v=p.nodeName)&&v.toLowerCase()==="input"&&(p.type==="checkbox"||p.type==="radio")&&(j=Ey);if(j&&(j=j(e,c))){hm(f,j,n,d);break e}C&&C(e,p,c),e==="focusout"&&(C=p._wrapperState)&&C.controlled&&p.type==="number"&&al(p,"number",p.value)}switch(C=c?er(c):window,e){case"focusin":(Md(C)||C.contentEditable==="true")&&(Jn=C,yl=c,oi=null);break;case"focusout":oi=yl=Jn=null;break;case"mousedown":wl=!0;break;case"contextmenu":case"mouseup":case"dragend":wl=!1,Fd(f,n,d);break;case"selectionchange":if(Ry)break;case"keydown":case"keyup":Fd(f,n,d)}var P;if(Vu)e:{switch(e){case"compositionstart":var S="onCompositionStart";break e;case"compositionend":S="onCompositionEnd";break e;case"compositionupdate":S="onCompositionUpdate";break e}S=void 0}else Qn?fm(e,n)&&(S="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(S="onCompositionStart");S&&(dm&&n.locale!=="ko"&&(Qn||S!=="onCompositionStart"?S==="onCompositionEnd"&&Qn&&(P=cm()):(qt=d,Ou="value"in qt?qt.value:qt.textContent,Qn=!0)),C=ts(c,S),0<C.length&&(S=new Nd(S,e,null,n,d),f.push({event:S,listeners:C}),P?S.data=P:(P=pm(n),P!==null&&(S.data=P)))),(P=vy?xy(e,n):yy(e,n))&&(c=ts(c,"onBeforeInput"),0<c.length&&(d=new Nd("onBeforeInput","beforeinput",null,n,d),f.push({event:d,listeners:c}),d.data=P))}Em(f,t)})}function Si(e,t,n){return{instance:e,listener:t,currentTarget:n}}function ts(e,t){for(var n=t+"Capture",r=[];e!==null;){var i=e,o=i.stateNode;i.tag===5&&o!==null&&(i=o,o=gi(e,n),o!=null&&r.unshift(Si(e,o,i)),o=gi(e,t),o!=null&&r.push(Si(e,o,i))),e=e.return}return r}function Gn(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function Ud(e,t,n,r,i){for(var o=t._reactName,s=[];n!==null&&n!==r;){var a=n,l=a.alternate,c=a.stateNode;if(l!==null&&l===r)break;a.tag===5&&c!==null&&(a=c,i?(l=gi(n,o),l!=null&&s.unshift(Si(n,l,a))):i||(l=gi(n,o),l!=null&&s.push(Si(n,l,a)))),n=n.return}s.length!==0&&e.push({event:t,listeners:s})}var _y=/\r\n?/g,My=/\u0000|\uFFFD/g;function $d(e){return(typeof e=="string"?e:""+e).replace(_y,`
`).replace(My,"")}function ho(e,t,n){if(t=$d(t),$d(e)!==t&&n)throw Error(T(425))}function ns(){}var bl=null,kl=null;function Sl(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var jl=typeof setTimeout=="function"?setTimeout:void 0,zy=typeof clearTimeout=="function"?clearTimeout:void 0,Wd=typeof Promise=="function"?Promise:void 0,Dy=typeof queueMicrotask=="function"?queueMicrotask:typeof Wd<"u"?function(e){return Wd.resolve(null).then(e).catch(Oy)}:jl;function Oy(e){setTimeout(function(){throw e})}function ya(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8)if(n=i.data,n==="/$"){if(r===0){e.removeChild(i),yi(t);return}r--}else n!=="$"&&n!=="$?"&&n!=="$!"||r++;n=i}while(n);yi(t)}function nn(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function Hd(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"){if(t===0)return e;t--}else n==="/$"&&t++}e=e.previousSibling}return null}var Ar=Math.random().toString(36).slice(2),St="__reactFiber$"+Ar,ji="__reactProps$"+Ar,It="__reactContainer$"+Ar,El="__reactEvents$"+Ar,Iy="__reactListeners$"+Ar,Fy="__reactHandles$"+Ar;function Pn(e){var t=e[St];if(t)return t;for(var n=e.parentNode;n;){if(t=n[It]||n[St]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=Hd(e);e!==null;){if(n=e[St])return n;e=Hd(e)}return t}e=n,n=e.parentNode}return null}function Wi(e){return e=e[St]||e[It],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function er(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(T(33))}function Ls(e){return e[ji]||null}var Cl=[],tr=-1;function hn(e){return{current:e}}function J(e){0>tr||(e.current=Cl[tr],Cl[tr]=null,tr--)}function q(e,t){tr++,Cl[tr]=e.current,e.current=t}var cn={},Le=hn(cn),Be=hn(!1),Dn=cn;function yr(e,t){var n=e.type.contextTypes;if(!n)return cn;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===t)return r.__reactInternalMemoizedMaskedChildContext;var i={},o;for(o in n)i[o]=t[o];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=i),i}function Ue(e){return e=e.childContextTypes,e!=null}function rs(){J(Be),J(Le)}function Kd(e,t,n){if(Le.current!==cn)throw Error(T(168));q(Le,t),q(Be,n)}function Pm(e,t,n){var r=e.stateNode;if(t=t.childContextTypes,typeof r.getChildContext!="function")return n;r=r.getChildContext();for(var i in r)if(!(i in t))throw Error(T(108,Sx(e)||"Unknown",i));return ae({},n,r)}function is(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||cn,Dn=Le.current,q(Le,e),q(Be,Be.current),!0}function Gd(e,t,n){var r=e.stateNode;if(!r)throw Error(T(169));n?(e=Pm(e,t,Dn),r.__reactInternalMemoizedMergedChildContext=e,J(Be),J(Le),q(Le,e)):J(Be),q(Be,n)}var At=null,_s=!1,wa=!1;function Tm(e){At===null?At=[e]:At.push(e)}function Vy(e){_s=!0,Tm(e)}function mn(){if(!wa&&At!==null){wa=!0;var e=0,t=X;try{var n=At;for(X=1;e<n.length;e++){var r=n[e];do r=r(!0);while(r!==null)}At=null,_s=!1}catch(i){throw At!==null&&(At=At.slice(e+1)),Zh(_u,mn),i}finally{X=t,wa=!1}}return null}var nr=[],rr=0,os=null,ss=0,rt=[],it=0,On=null,Lt=1,_t="";function Sn(e,t){nr[rr++]=ss,nr[rr++]=os,os=e,ss=t}function Rm(e,t,n){rt[it++]=Lt,rt[it++]=_t,rt[it++]=On,On=e;var r=Lt;e=_t;var i=32-gt(r)-1;r&=~(1<<i),n+=1;var o=32-gt(t)+i;if(30<o){var s=i-i%5;o=(r&(1<<s)-1).toString(32),r>>=s,i-=s,Lt=1<<32-gt(t)+i|n<<i|r,_t=o+e}else Lt=1<<o|n<<i|r,_t=e}function Uu(e){e.return!==null&&(Sn(e,1),Rm(e,1,0))}function $u(e){for(;e===os;)os=nr[--rr],nr[rr]=null,ss=nr[--rr],nr[rr]=null;for(;e===On;)On=rt[--it],rt[it]=null,_t=rt[--it],rt[it]=null,Lt=rt[--it],rt[it]=null}var Ge=null,Ke=null,ne=!1,mt=null;function Nm(e,t){var n=st(5,null,null,0);n.elementType="DELETED",n.stateNode=t,n.return=e,t=e.deletions,t===null?(e.deletions=[n],e.flags|=16):t.push(n)}function Yd(e,t){switch(e.tag){case 5:var n=e.type;return t=t.nodeType!==1||n.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,Ge=e,Ke=nn(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,Ge=e,Ke=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(n=On!==null?{id:Lt,overflow:_t}:null,e.memoizedState={dehydrated:t,treeContext:n,retryLane:1073741824},n=st(18,null,null,0),n.stateNode=t,n.return=e,e.child=n,Ge=e,Ke=null,!0):!1;default:return!1}}function Pl(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Tl(e){if(ne){var t=Ke;if(t){var n=t;if(!Yd(e,t)){if(Pl(e))throw Error(T(418));t=nn(n.nextSibling);var r=Ge;t&&Yd(e,t)?Nm(r,n):(e.flags=e.flags&-4097|2,ne=!1,Ge=e)}}else{if(Pl(e))throw Error(T(418));e.flags=e.flags&-4097|2,ne=!1,Ge=e}}}function Xd(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Ge=e}function mo(e){if(e!==Ge)return!1;if(!ne)return Xd(e),ne=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!Sl(e.type,e.memoizedProps)),t&&(t=Ke)){if(Pl(e))throw Am(),Error(T(418));for(;t;)Nm(e,t),t=nn(t.nextSibling)}if(Xd(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(T(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"){if(t===0){Ke=nn(e.nextSibling);break e}t--}else n!=="$"&&n!=="$!"&&n!=="$?"||t++}e=e.nextSibling}Ke=null}}else Ke=Ge?nn(e.stateNode.nextSibling):null;return!0}function Am(){for(var e=Ke;e;)e=nn(e.nextSibling)}function wr(){Ke=Ge=null,ne=!1}function Wu(e){mt===null?mt=[e]:mt.push(e)}var By=Ut.ReactCurrentBatchConfig;function Ur(e,t,n){if(e=n.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(n._owner){if(n=n._owner,n){if(n.tag!==1)throw Error(T(309));var r=n.stateNode}if(!r)throw Error(T(147,e));var i=r,o=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===o?t.ref:(t=function(s){var a=i.refs;s===null?delete a[o]:a[o]=s},t._stringRef=o,t)}if(typeof e!="string")throw Error(T(284));if(!n._owner)throw Error(T(290,e))}return e}function go(e,t){throw e=Object.prototype.toString.call(t),Error(T(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function qd(e){var t=e._init;return t(e._payload)}function Lm(e){function t(h,m){if(e){var g=h.deletions;g===null?(h.deletions=[m],h.flags|=16):g.push(m)}}function n(h,m){if(!e)return null;for(;m!==null;)t(h,m),m=m.sibling;return null}function r(h,m){for(h=new Map;m!==null;)m.key!==null?h.set(m.key,m):h.set(m.index,m),m=m.sibling;return h}function i(h,m){return h=an(h,m),h.index=0,h.sibling=null,h}function o(h,m,g){return h.index=g,e?(g=h.alternate,g!==null?(g=g.index,g<m?(h.flags|=2,m):g):(h.flags|=2,m)):(h.flags|=1048576,m)}function s(h){return e&&h.alternate===null&&(h.flags|=2),h}function a(h,m,g,k){return m===null||m.tag!==6?(m=Pa(g,h.mode,k),m.return=h,m):(m=i(m,g),m.return=h,m)}function l(h,m,g,k){var j=g.type;return j===qn?d(h,m,g.props.children,k,g.key):m!==null&&(m.elementType===j||typeof j=="object"&&j!==null&&j.$$typeof===Kt&&qd(j)===m.type)?(k=i(m,g.props),k.ref=Ur(h,m,g),k.return=h,k):(k=Bo(g.type,g.key,g.props,null,h.mode,k),k.ref=Ur(h,m,g),k.return=h,k)}function c(h,m,g,k){return m===null||m.tag!==4||m.stateNode.containerInfo!==g.containerInfo||m.stateNode.implementation!==g.implementation?(m=Ta(g,h.mode,k),m.return=h,m):(m=i(m,g.children||[]),m.return=h,m)}function d(h,m,g,k,j){return m===null||m.tag!==7?(m=_n(g,h.mode,k,j),m.return=h,m):(m=i(m,g),m.return=h,m)}function f(h,m,g){if(typeof m=="string"&&m!==""||typeof m=="number")return m=Pa(""+m,h.mode,g),m.return=h,m;if(typeof m=="object"&&m!==null){switch(m.$$typeof){case io:return g=Bo(m.type,m.key,m.props,null,h.mode,g),g.ref=Ur(h,null,m),g.return=h,g;case Xn:return m=Ta(m,h.mode,g),m.return=h,m;case Kt:var k=m._init;return f(h,k(m._payload),g)}if(Xr(m)||Or(m))return m=_n(m,h.mode,g,null),m.return=h,m;go(h,m)}return null}function p(h,m,g,k){var j=m!==null?m.key:null;if(typeof g=="string"&&g!==""||typeof g=="number")return j!==null?null:a(h,m,""+g,k);if(typeof g=="object"&&g!==null){switch(g.$$typeof){case io:return g.key===j?l(h,m,g,k):null;case Xn:return g.key===j?c(h,m,g,k):null;case Kt:return j=g._init,p(h,m,j(g._payload),k)}if(Xr(g)||Or(g))return j!==null?null:d(h,m,g,k,null);go(h,g)}return null}function v(h,m,g,k,j){if(typeof k=="string"&&k!==""||typeof k=="number")return h=h.get(g)||null,a(m,h,""+k,j);if(typeof k=="object"&&k!==null){switch(k.$$typeof){case io:return h=h.get(k.key===null?g:k.key)||null,l(m,h,k,j);case Xn:return h=h.get(k.key===null?g:k.key)||null,c(m,h,k,j);case Kt:var C=k._init;return v(h,m,g,C(k._payload),j)}if(Xr(k)||Or(k))return h=h.get(g)||null,d(m,h,k,j,null);go(m,k)}return null}function w(h,m,g,k){for(var j=null,C=null,P=m,S=m=0,_=null;P!==null&&S<g.length;S++){P.index>S?(_=P,P=null):_=P.sibling;var M=p(h,P,g[S],k);if(M===null){P===null&&(P=_);break}e&&P&&M.alternate===null&&t(h,P),m=o(M,m,S),C===null?j=M:C.sibling=M,C=M,P=_}if(S===g.length)return n(h,P),ne&&Sn(h,S),j;if(P===null){for(;S<g.length;S++)P=f(h,g[S],k),P!==null&&(m=o(P,m,S),C===null?j=P:C.sibling=P,C=P);return ne&&Sn(h,S),j}for(P=r(h,P);S<g.length;S++)_=v(P,h,S,g[S],k),_!==null&&(e&&_.alternate!==null&&P.delete(_.key===null?S:_.key),m=o(_,m,S),C===null?j=_:C.sibling=_,C=_);return e&&P.forEach(function(U){return t(h,U)}),ne&&Sn(h,S),j}function x(h,m,g,k){var j=Or(g);if(typeof j!="function")throw Error(T(150));if(g=j.call(g),g==null)throw Error(T(151));for(var C=j=null,P=m,S=m=0,_=null,M=g.next();P!==null&&!M.done;S++,M=g.next()){P.index>S?(_=P,P=null):_=P.sibling;var U=p(h,P,M.value,k);if(U===null){P===null&&(P=_);break}e&&P&&U.alternate===null&&t(h,P),m=o(U,m,S),C===null?j=U:C.sibling=U,C=U,P=_}if(M.done)return n(h,P),ne&&Sn(h,S),j;if(P===null){for(;!M.done;S++,M=g.next())M=f(h,M.value,k),M!==null&&(m=o(M,m,S),C===null?j=M:C.sibling=M,C=M);return ne&&Sn(h,S),j}for(P=r(h,P);!M.done;S++,M=g.next())M=v(P,h,S,M.value,k),M!==null&&(e&&M.alternate!==null&&P.delete(M.key===null?S:M.key),m=o(M,m,S),C===null?j=M:C.sibling=M,C=M);return e&&P.forEach(function(L){return t(h,L)}),ne&&Sn(h,S),j}function y(h,m,g,k){if(typeof g=="object"&&g!==null&&g.type===qn&&g.key===null&&(g=g.props.children),typeof g=="object"&&g!==null){switch(g.$$typeof){case io:e:{for(var j=g.key,C=m;C!==null;){if(C.key===j){if(j=g.type,j===qn){if(C.tag===7){n(h,C.sibling),m=i(C,g.props.children),m.return=h,h=m;break e}}else if(C.elementType===j||typeof j=="object"&&j!==null&&j.$$typeof===Kt&&qd(j)===C.type){n(h,C.sibling),m=i(C,g.props),m.ref=Ur(h,C,g),m.return=h,h=m;break e}n(h,C);break}else t(h,C);C=C.sibling}g.type===qn?(m=_n(g.props.children,h.mode,k,g.key),m.return=h,h=m):(k=Bo(g.type,g.key,g.props,null,h.mode,k),k.ref=Ur(h,m,g),k.return=h,h=k)}return s(h);case Xn:e:{for(C=g.key;m!==null;){if(m.key===C)if(m.tag===4&&m.stateNode.containerInfo===g.containerInfo&&m.stateNode.implementation===g.implementation){n(h,m.sibling),m=i(m,g.children||[]),m.return=h,h=m;break e}else{n(h,m);break}else t(h,m);m=m.sibling}m=Ta(g,h.mode,k),m.return=h,h=m}return s(h);case Kt:return C=g._init,y(h,m,C(g._payload),k)}if(Xr(g))return w(h,m,g,k);if(Or(g))return x(h,m,g,k);go(h,g)}return typeof g=="string"&&g!==""||typeof g=="number"?(g=""+g,m!==null&&m.tag===6?(n(h,m.sibling),m=i(m,g),m.return=h,h=m):(n(h,m),m=Pa(g,h.mode,k),m.return=h,h=m),s(h)):n(h,m)}return y}var br=Lm(!0),_m=Lm(!1),as=hn(null),ls=null,ir=null,Hu=null;function Ku(){Hu=ir=ls=null}function Gu(e){var t=as.current;J(as),e._currentValue=t}function Rl(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,r!==null&&(r.childLanes|=t)):r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t),e===n)break;e=e.return}}function gr(e,t){ls=e,Hu=ir=null,e=e.dependencies,e!==null&&e.firstContext!==null&&(e.lanes&t&&(Ve=!0),e.firstContext=null)}function lt(e){var t=e._currentValue;if(Hu!==e)if(e={context:e,memoizedValue:t,next:null},ir===null){if(ls===null)throw Error(T(308));ir=e,ls.dependencies={lanes:0,firstContext:e}}else ir=ir.next=e;return t}var Tn=null;function Yu(e){Tn===null?Tn=[e]:Tn.push(e)}function Mm(e,t,n,r){var i=t.interleaved;return i===null?(n.next=n,Yu(t)):(n.next=i.next,i.next=n),t.interleaved=n,Ft(e,r)}function Ft(e,t){e.lanes|=t;var n=e.alternate;for(n!==null&&(n.lanes|=t),n=e,e=e.return;e!==null;)e.childLanes|=t,n=e.alternate,n!==null&&(n.childLanes|=t),n=e,e=e.return;return n.tag===3?n.stateNode:null}var Gt=!1;function Xu(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function zm(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Mt(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function rn(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,K&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,Ft(e,n)}return i=r.interleaved,i===null?(t.next=t,Yu(r)):(t.next=i.next,i.next=t),r.interleaved=t,Ft(e,n)}function zo(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194240)!==0)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Mu(e,n)}}function Qd(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,o=null;if(n=n.firstBaseUpdate,n!==null){do{var s={eventTime:n.eventTime,lane:n.lane,tag:n.tag,payload:n.payload,callback:n.callback,next:null};o===null?i=o=s:o=o.next=s,n=n.next}while(n!==null);o===null?i=o=t:o=o.next=t}else i=o=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:o,shared:r.shared,effects:r.effects},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}function us(e,t,n,r){var i=e.updateQueue;Gt=!1;var o=i.firstBaseUpdate,s=i.lastBaseUpdate,a=i.shared.pending;if(a!==null){i.shared.pending=null;var l=a,c=l.next;l.next=null,s===null?o=c:s.next=c,s=l;var d=e.alternate;d!==null&&(d=d.updateQueue,a=d.lastBaseUpdate,a!==s&&(a===null?d.firstBaseUpdate=c:a.next=c,d.lastBaseUpdate=l))}if(o!==null){var f=i.baseState;s=0,d=c=l=null,a=o;do{var p=a.lane,v=a.eventTime;if((r&p)===p){d!==null&&(d=d.next={eventTime:v,lane:0,tag:a.tag,payload:a.payload,callback:a.callback,next:null});e:{var w=e,x=a;switch(p=t,v=n,x.tag){case 1:if(w=x.payload,typeof w=="function"){f=w.call(v,f,p);break e}f=w;break e;case 3:w.flags=w.flags&-65537|128;case 0:if(w=x.payload,p=typeof w=="function"?w.call(v,f,p):w,p==null)break e;f=ae({},f,p);break e;case 2:Gt=!0}}a.callback!==null&&a.lane!==0&&(e.flags|=64,p=i.effects,p===null?i.effects=[a]:p.push(a))}else v={eventTime:v,lane:p,tag:a.tag,payload:a.payload,callback:a.callback,next:null},d===null?(c=d=v,l=f):d=d.next=v,s|=p;if(a=a.next,a===null){if(a=i.shared.pending,a===null)break;p=a,a=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(!0);if(d===null&&(l=f),i.baseState=l,i.firstBaseUpdate=c,i.lastBaseUpdate=d,t=i.shared.interleaved,t!==null){i=t;do s|=i.lane,i=i.next;while(i!==t)}else o===null&&(i.shared.lanes=0);Fn|=s,e.lanes=s,e.memoizedState=f}}function Jd(e,t,n){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var r=e[t],i=r.callback;if(i!==null){if(r.callback=null,r=n,typeof i!="function")throw Error(T(191,i));i.call(r)}}}var Hi={},Et=hn(Hi),Ei=hn(Hi),Ci=hn(Hi);function Rn(e){if(e===Hi)throw Error(T(174));return e}function qu(e,t){switch(q(Ci,t),q(Ei,e),q(Et,Hi),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:ul(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=ul(t,e)}J(Et),q(Et,t)}function kr(){J(Et),J(Ei),J(Ci)}function Dm(e){Rn(Ci.current);var t=Rn(Et.current),n=ul(t,e.type);t!==n&&(q(Ei,e),q(Et,n))}function Qu(e){Ei.current===e&&(J(Et),J(Ei))}var ie=hn(0);function cs(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||n.data==="$?"||n.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var ba=[];function Ju(){for(var e=0;e<ba.length;e++)ba[e]._workInProgressVersionPrimary=null;ba.length=0}var Do=Ut.ReactCurrentDispatcher,ka=Ut.ReactCurrentBatchConfig,In=0,se=null,ge=null,xe=null,ds=!1,si=!1,Pi=0,Uy=0;function Ce(){throw Error(T(321))}function Zu(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!xt(e[n],t[n]))return!1;return!0}function ec(e,t,n,r,i,o){if(In=o,se=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,Do.current=e===null||e.memoizedState===null?Ky:Gy,e=n(r,i),si){o=0;do{if(si=!1,Pi=0,25<=o)throw Error(T(301));o+=1,xe=ge=null,t.updateQueue=null,Do.current=Yy,e=n(r,i)}while(si)}if(Do.current=fs,t=ge!==null&&ge.next!==null,In=0,xe=ge=se=null,ds=!1,t)throw Error(T(300));return e}function tc(){var e=Pi!==0;return Pi=0,e}function kt(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return xe===null?se.memoizedState=xe=e:xe=xe.next=e,xe}function ut(){if(ge===null){var e=se.alternate;e=e!==null?e.memoizedState:null}else e=ge.next;var t=xe===null?se.memoizedState:xe.next;if(t!==null)xe=t,ge=e;else{if(e===null)throw Error(T(310));ge=e,e={memoizedState:ge.memoizedState,baseState:ge.baseState,baseQueue:ge.baseQueue,queue:ge.queue,next:null},xe===null?se.memoizedState=xe=e:xe=xe.next=e}return xe}function Ti(e,t){return typeof t=="function"?t(e):t}function Sa(e){var t=ut(),n=t.queue;if(n===null)throw Error(T(311));n.lastRenderedReducer=e;var r=ge,i=r.baseQueue,o=n.pending;if(o!==null){if(i!==null){var s=i.next;i.next=o.next,o.next=s}r.baseQueue=i=o,n.pending=null}if(i!==null){o=i.next,r=r.baseState;var a=s=null,l=null,c=o;do{var d=c.lane;if((In&d)===d)l!==null&&(l=l.next={lane:0,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null}),r=c.hasEagerState?c.eagerState:e(r,c.action);else{var f={lane:d,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null};l===null?(a=l=f,s=r):l=l.next=f,se.lanes|=d,Fn|=d}c=c.next}while(c!==null&&c!==o);l===null?s=r:l.next=a,xt(r,t.memoizedState)||(Ve=!0),t.memoizedState=r,t.baseState=s,t.baseQueue=l,n.lastRenderedState=r}if(e=n.interleaved,e!==null){i=e;do o=i.lane,se.lanes|=o,Fn|=o,i=i.next;while(i!==e)}else i===null&&(n.lanes=0);return[t.memoizedState,n.dispatch]}function ja(e){var t=ut(),n=t.queue;if(n===null)throw Error(T(311));n.lastRenderedReducer=e;var r=n.dispatch,i=n.pending,o=t.memoizedState;if(i!==null){n.pending=null;var s=i=i.next;do o=e(o,s.action),s=s.next;while(s!==i);xt(o,t.memoizedState)||(Ve=!0),t.memoizedState=o,t.baseQueue===null&&(t.baseState=o),n.lastRenderedState=o}return[o,r]}function Om(){}function Im(e,t){var n=se,r=ut(),i=t(),o=!xt(r.memoizedState,i);if(o&&(r.memoizedState=i,Ve=!0),r=r.queue,nc(Bm.bind(null,n,r,e),[e]),r.getSnapshot!==t||o||xe!==null&&xe.memoizedState.tag&1){if(n.flags|=2048,Ri(9,Vm.bind(null,n,r,i,t),void 0,null),ye===null)throw Error(T(349));In&30||Fm(n,t,i)}return i}function Fm(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=se.updateQueue,t===null?(t={lastEffect:null,stores:null},se.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function Vm(e,t,n,r){t.value=n,t.getSnapshot=r,Um(t)&&$m(e)}function Bm(e,t,n){return n(function(){Um(t)&&$m(e)})}function Um(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!xt(e,n)}catch{return!0}}function $m(e){var t=Ft(e,1);t!==null&&vt(t,e,1,-1)}function Zd(e){var t=kt();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Ti,lastRenderedState:e},t.queue=e,e=e.dispatch=Hy.bind(null,se,e),[t.memoizedState,e]}function Ri(e,t,n,r){return e={tag:e,create:t,destroy:n,deps:r,next:null},t=se.updateQueue,t===null?(t={lastEffect:null,stores:null},se.updateQueue=t,t.lastEffect=e.next=e):(n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e)),e}function Wm(){return ut().memoizedState}function Oo(e,t,n,r){var i=kt();se.flags|=e,i.memoizedState=Ri(1|t,n,void 0,r===void 0?null:r)}function Ms(e,t,n,r){var i=ut();r=r===void 0?null:r;var o=void 0;if(ge!==null){var s=ge.memoizedState;if(o=s.destroy,r!==null&&Zu(r,s.deps)){i.memoizedState=Ri(t,n,o,r);return}}se.flags|=e,i.memoizedState=Ri(1|t,n,o,r)}function ef(e,t){return Oo(8390656,8,e,t)}function nc(e,t){return Ms(2048,8,e,t)}function Hm(e,t){return Ms(4,2,e,t)}function Km(e,t){return Ms(4,4,e,t)}function Gm(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Ym(e,t,n){return n=n!=null?n.concat([e]):null,Ms(4,4,Gm.bind(null,t,e),n)}function rc(){}function Xm(e,t){var n=ut();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&Zu(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function qm(e,t){var n=ut();t=t===void 0?null:t;var r=n.memoizedState;return r!==null&&t!==null&&Zu(t,r[1])?r[0]:(e=e(),n.memoizedState=[e,t],e)}function Qm(e,t,n){return In&21?(xt(n,t)||(n=nm(),se.lanes|=n,Fn|=n,e.baseState=!0),t):(e.baseState&&(e.baseState=!1,Ve=!0),e.memoizedState=n)}function $y(e,t){var n=X;X=n!==0&&4>n?n:4,e(!0);var r=ka.transition;ka.transition={};try{e(!1),t()}finally{X=n,ka.transition=r}}function Jm(){return ut().memoizedState}function Wy(e,t,n){var r=sn(e);if(n={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null},Zm(e))eg(t,n);else if(n=Mm(e,t,n,r),n!==null){var i=Me();vt(n,e,r,i),tg(n,t,r)}}function Hy(e,t,n){var r=sn(e),i={lane:r,action:n,hasEagerState:!1,eagerState:null,next:null};if(Zm(e))eg(t,i);else{var o=e.alternate;if(e.lanes===0&&(o===null||o.lanes===0)&&(o=t.lastRenderedReducer,o!==null))try{var s=t.lastRenderedState,a=o(s,n);if(i.hasEagerState=!0,i.eagerState=a,xt(a,s)){var l=t.interleaved;l===null?(i.next=i,Yu(t)):(i.next=l.next,l.next=i),t.interleaved=i;return}}catch{}finally{}n=Mm(e,t,i,r),n!==null&&(i=Me(),vt(n,e,r,i),tg(n,t,r))}}function Zm(e){var t=e.alternate;return e===se||t!==null&&t===se}function eg(e,t){si=ds=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function tg(e,t,n){if(n&4194240){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,Mu(e,n)}}var fs={readContext:lt,useCallback:Ce,useContext:Ce,useEffect:Ce,useImperativeHandle:Ce,useInsertionEffect:Ce,useLayoutEffect:Ce,useMemo:Ce,useReducer:Ce,useRef:Ce,useState:Ce,useDebugValue:Ce,useDeferredValue:Ce,useTransition:Ce,useMutableSource:Ce,useSyncExternalStore:Ce,useId:Ce,unstable_isNewReconciler:!1},Ky={readContext:lt,useCallback:function(e,t){return kt().memoizedState=[e,t===void 0?null:t],e},useContext:lt,useEffect:ef,useImperativeHandle:function(e,t,n){return n=n!=null?n.concat([e]):null,Oo(4194308,4,Gm.bind(null,t,e),n)},useLayoutEffect:function(e,t){return Oo(4194308,4,e,t)},useInsertionEffect:function(e,t){return Oo(4,2,e,t)},useMemo:function(e,t){var n=kt();return t=t===void 0?null:t,e=e(),n.memoizedState=[e,t],e},useReducer:function(e,t,n){var r=kt();return t=n!==void 0?n(t):t,r.memoizedState=r.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},r.queue=e,e=e.dispatch=Wy.bind(null,se,e),[r.memoizedState,e]},useRef:function(e){var t=kt();return e={current:e},t.memoizedState=e},useState:Zd,useDebugValue:rc,useDeferredValue:function(e){return kt().memoizedState=e},useTransition:function(){var e=Zd(!1),t=e[0];return e=$y.bind(null,e[1]),kt().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,n){var r=se,i=kt();if(ne){if(n===void 0)throw Error(T(407));n=n()}else{if(n=t(),ye===null)throw Error(T(349));In&30||Fm(r,t,n)}i.memoizedState=n;var o={value:n,getSnapshot:t};return i.queue=o,ef(Bm.bind(null,r,o,e),[e]),r.flags|=2048,Ri(9,Vm.bind(null,r,o,n,t),void 0,null),n},useId:function(){var e=kt(),t=ye.identifierPrefix;if(ne){var n=_t,r=Lt;n=(r&~(1<<32-gt(r)-1)).toString(32)+n,t=":"+t+"R"+n,n=Pi++,0<n&&(t+="H"+n.toString(32)),t+=":"}else n=Uy++,t=":"+t+"r"+n.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},Gy={readContext:lt,useCallback:Xm,useContext:lt,useEffect:nc,useImperativeHandle:Ym,useInsertionEffect:Hm,useLayoutEffect:Km,useMemo:qm,useReducer:Sa,useRef:Wm,useState:function(){return Sa(Ti)},useDebugValue:rc,useDeferredValue:function(e){var t=ut();return Qm(t,ge.memoizedState,e)},useTransition:function(){var e=Sa(Ti)[0],t=ut().memoizedState;return[e,t]},useMutableSource:Om,useSyncExternalStore:Im,useId:Jm,unstable_isNewReconciler:!1},Yy={readContext:lt,useCallback:Xm,useContext:lt,useEffect:nc,useImperativeHandle:Ym,useInsertionEffect:Hm,useLayoutEffect:Km,useMemo:qm,useReducer:ja,useRef:Wm,useState:function(){return ja(Ti)},useDebugValue:rc,useDeferredValue:function(e){var t=ut();return ge===null?t.memoizedState=e:Qm(t,ge.memoizedState,e)},useTransition:function(){var e=ja(Ti)[0],t=ut().memoizedState;return[e,t]},useMutableSource:Om,useSyncExternalStore:Im,useId:Jm,unstable_isNewReconciler:!1};function pt(e,t){if(e&&e.defaultProps){t=ae({},t),e=e.defaultProps;for(var n in e)t[n]===void 0&&(t[n]=e[n]);return t}return t}function Nl(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:ae({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var zs={isMounted:function(e){return(e=e._reactInternals)?$n(e)===e:!1},enqueueSetState:function(e,t,n){e=e._reactInternals;var r=Me(),i=sn(e),o=Mt(r,i);o.payload=t,n!=null&&(o.callback=n),t=rn(e,o,i),t!==null&&(vt(t,e,i,r),zo(t,e,i))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=Me(),i=sn(e),o=Mt(r,i);o.tag=1,o.payload=t,n!=null&&(o.callback=n),t=rn(e,o,i),t!==null&&(vt(t,e,i,r),zo(t,e,i))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=Me(),r=sn(e),i=Mt(n,r);i.tag=2,t!=null&&(i.callback=t),t=rn(e,i,r),t!==null&&(vt(t,e,r,n),zo(t,e,r))}};function tf(e,t,n,r,i,o,s){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(r,o,s):t.prototype&&t.prototype.isPureReactComponent?!bi(n,r)||!bi(i,o):!0}function ng(e,t,n){var r=!1,i=cn,o=t.contextType;return typeof o=="object"&&o!==null?o=lt(o):(i=Ue(t)?Dn:Le.current,r=t.contextTypes,o=(r=r!=null)?yr(e,i):cn),t=new t(n,o),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=zs,e.stateNode=t,t._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=i,e.__reactInternalMemoizedMaskedChildContext=o),t}function nf(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&zs.enqueueReplaceState(t,t.state,null)}function Al(e,t,n,r){var i=e.stateNode;i.props=n,i.state=e.memoizedState,i.refs={},Xu(e);var o=t.contextType;typeof o=="object"&&o!==null?i.context=lt(o):(o=Ue(t)?Dn:Le.current,i.context=yr(e,o)),i.state=e.memoizedState,o=t.getDerivedStateFromProps,typeof o=="function"&&(Nl(e,t,o,n),i.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof i.getSnapshotBeforeUpdate=="function"||typeof i.UNSAFE_componentWillMount!="function"&&typeof i.componentWillMount!="function"||(t=i.state,typeof i.componentWillMount=="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount=="function"&&i.UNSAFE_componentWillMount(),t!==i.state&&zs.enqueueReplaceState(i,i.state,null),us(e,n,i,r),i.state=e.memoizedState),typeof i.componentDidMount=="function"&&(e.flags|=4194308)}function Sr(e,t){try{var n="",r=t;do n+=kx(r),r=r.return;while(r);var i=n}catch(o){i=`
Error generating stack: `+o.message+`
`+o.stack}return{value:e,source:t,stack:i,digest:null}}function Ea(e,t,n){return{value:e,source:null,stack:n??null,digest:t??null}}function Ll(e,t){try{console.error(t.value)}catch(n){setTimeout(function(){throw n})}}var Xy=typeof WeakMap=="function"?WeakMap:Map;function rg(e,t,n){n=Mt(-1,n),n.tag=3,n.payload={element:null};var r=t.value;return n.callback=function(){hs||(hs=!0,Ul=r),Ll(e,t)},n}function ig(e,t,n){n=Mt(-1,n),n.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r=="function"){var i=t.value;n.payload=function(){return r(i)},n.callback=function(){Ll(e,t)}}var o=e.stateNode;return o!==null&&typeof o.componentDidCatch=="function"&&(n.callback=function(){Ll(e,t),typeof r!="function"&&(on===null?on=new Set([this]):on.add(this));var s=t.stack;this.componentDidCatch(t.value,{componentStack:s!==null?s:""})}),n}function rf(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Xy;var i=new Set;r.set(t,i)}else i=r.get(t),i===void 0&&(i=new Set,r.set(t,i));i.has(n)||(i.add(n),e=u1.bind(null,e,t,n),t.then(e,e))}function of(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function sf(e,t,n,r,i){return e.mode&1?(e.flags|=65536,e.lanes=i,e):(e===t?e.flags|=65536:(e.flags|=128,n.flags|=131072,n.flags&=-52805,n.tag===1&&(n.alternate===null?n.tag=17:(t=Mt(-1,1),t.tag=2,rn(n,t,1))),n.lanes|=1),e)}var qy=Ut.ReactCurrentOwner,Ve=!1;function _e(e,t,n,r){t.child=e===null?_m(t,null,n,r):br(t,e.child,n,r)}function af(e,t,n,r,i){n=n.render;var o=t.ref;return gr(t,i),r=ec(e,t,n,r,o,i),n=tc(),e!==null&&!Ve?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~i,Vt(e,t,i)):(ne&&n&&Uu(t),t.flags|=1,_e(e,t,r,i),t.child)}function lf(e,t,n,r,i){if(e===null){var o=n.type;return typeof o=="function"&&!dc(o)&&o.defaultProps===void 0&&n.compare===null&&n.defaultProps===void 0?(t.tag=15,t.type=o,og(e,t,o,r,i)):(e=Bo(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(o=e.child,!(e.lanes&i)){var s=o.memoizedProps;if(n=n.compare,n=n!==null?n:bi,n(s,r)&&e.ref===t.ref)return Vt(e,t,i)}return t.flags|=1,e=an(o,r),e.ref=t.ref,e.return=t,t.child=e}function og(e,t,n,r,i){if(e!==null){var o=e.memoizedProps;if(bi(o,r)&&e.ref===t.ref)if(Ve=!1,t.pendingProps=r=o,(e.lanes&i)!==0)e.flags&131072&&(Ve=!0);else return t.lanes=e.lanes,Vt(e,t,i)}return _l(e,t,n,r,i)}function sg(e,t,n){var r=t.pendingProps,i=r.children,o=e!==null?e.memoizedState:null;if(r.mode==="hidden")if(!(t.mode&1))t.memoizedState={baseLanes:0,cachePool:null,transitions:null},q(sr,He),He|=n;else{if(!(n&1073741824))return e=o!==null?o.baseLanes|n:n,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,q(sr,He),He|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=o!==null?o.baseLanes:n,q(sr,He),He|=r}else o!==null?(r=o.baseLanes|n,t.memoizedState=null):r=n,q(sr,He),He|=r;return _e(e,t,i,n),t.child}function ag(e,t){var n=t.ref;(e===null&&n!==null||e!==null&&e.ref!==n)&&(t.flags|=512,t.flags|=2097152)}function _l(e,t,n,r,i){var o=Ue(n)?Dn:Le.current;return o=yr(t,o),gr(t,i),n=ec(e,t,n,r,o,i),r=tc(),e!==null&&!Ve?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~i,Vt(e,t,i)):(ne&&r&&Uu(t),t.flags|=1,_e(e,t,n,i),t.child)}function uf(e,t,n,r,i){if(Ue(n)){var o=!0;is(t)}else o=!1;if(gr(t,i),t.stateNode===null)Io(e,t),ng(t,n,r),Al(t,n,r,i),r=!0;else if(e===null){var s=t.stateNode,a=t.memoizedProps;s.props=a;var l=s.context,c=n.contextType;typeof c=="object"&&c!==null?c=lt(c):(c=Ue(n)?Dn:Le.current,c=yr(t,c));var d=n.getDerivedStateFromProps,f=typeof d=="function"||typeof s.getSnapshotBeforeUpdate=="function";f||typeof s.UNSAFE_componentWillReceiveProps!="function"&&typeof s.componentWillReceiveProps!="function"||(a!==r||l!==c)&&nf(t,s,r,c),Gt=!1;var p=t.memoizedState;s.state=p,us(t,r,s,i),l=t.memoizedState,a!==r||p!==l||Be.current||Gt?(typeof d=="function"&&(Nl(t,n,d,r),l=t.memoizedState),(a=Gt||tf(t,n,a,r,p,l,c))?(f||typeof s.UNSAFE_componentWillMount!="function"&&typeof s.componentWillMount!="function"||(typeof s.componentWillMount=="function"&&s.componentWillMount(),typeof s.UNSAFE_componentWillMount=="function"&&s.UNSAFE_componentWillMount()),typeof s.componentDidMount=="function"&&(t.flags|=4194308)):(typeof s.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),s.props=r,s.state=l,s.context=c,r=a):(typeof s.componentDidMount=="function"&&(t.flags|=4194308),r=!1)}else{s=t.stateNode,zm(e,t),a=t.memoizedProps,c=t.type===t.elementType?a:pt(t.type,a),s.props=c,f=t.pendingProps,p=s.context,l=n.contextType,typeof l=="object"&&l!==null?l=lt(l):(l=Ue(n)?Dn:Le.current,l=yr(t,l));var v=n.getDerivedStateFromProps;(d=typeof v=="function"||typeof s.getSnapshotBeforeUpdate=="function")||typeof s.UNSAFE_componentWillReceiveProps!="function"&&typeof s.componentWillReceiveProps!="function"||(a!==f||p!==l)&&nf(t,s,r,l),Gt=!1,p=t.memoizedState,s.state=p,us(t,r,s,i);var w=t.memoizedState;a!==f||p!==w||Be.current||Gt?(typeof v=="function"&&(Nl(t,n,v,r),w=t.memoizedState),(c=Gt||tf(t,n,c,r,p,w,l)||!1)?(d||typeof s.UNSAFE_componentWillUpdate!="function"&&typeof s.componentWillUpdate!="function"||(typeof s.componentWillUpdate=="function"&&s.componentWillUpdate(r,w,l),typeof s.UNSAFE_componentWillUpdate=="function"&&s.UNSAFE_componentWillUpdate(r,w,l)),typeof s.componentDidUpdate=="function"&&(t.flags|=4),typeof s.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof s.componentDidUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(t.flags|=4),typeof s.getSnapshotBeforeUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=w),s.props=r,s.state=w,s.context=l,r=c):(typeof s.componentDidUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(t.flags|=4),typeof s.getSnapshotBeforeUpdate!="function"||a===e.memoizedProps&&p===e.memoizedState||(t.flags|=1024),r=!1)}return Ml(e,t,n,r,o,i)}function Ml(e,t,n,r,i,o){ag(e,t);var s=(t.flags&128)!==0;if(!r&&!s)return i&&Gd(t,n,!1),Vt(e,t,o);r=t.stateNode,qy.current=t;var a=s&&typeof n.getDerivedStateFromError!="function"?null:r.render();return t.flags|=1,e!==null&&s?(t.child=br(t,e.child,null,o),t.child=br(t,null,a,o)):_e(e,t,a,o),t.memoizedState=r.state,i&&Gd(t,n,!0),t.child}function lg(e){var t=e.stateNode;t.pendingContext?Kd(e,t.pendingContext,t.pendingContext!==t.context):t.context&&Kd(e,t.context,!1),qu(e,t.containerInfo)}function cf(e,t,n,r,i){return wr(),Wu(i),t.flags|=256,_e(e,t,n,r),t.child}var zl={dehydrated:null,treeContext:null,retryLane:0};function Dl(e){return{baseLanes:e,cachePool:null,transitions:null}}function ug(e,t,n){var r=t.pendingProps,i=ie.current,o=!1,s=(t.flags&128)!==0,a;if((a=s)||(a=e!==null&&e.memoizedState===null?!1:(i&2)!==0),a?(o=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(i|=1),q(ie,i&1),e===null)return Tl(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?(t.mode&1?e.data==="$!"?t.lanes=8:t.lanes=1073741824:t.lanes=1,null):(s=r.children,e=r.fallback,o?(r=t.mode,o=t.child,s={mode:"hidden",children:s},!(r&1)&&o!==null?(o.childLanes=0,o.pendingProps=s):o=Is(s,r,0,null),e=_n(e,r,n,null),o.return=t,e.return=t,o.sibling=e,t.child=o,t.child.memoizedState=Dl(n),t.memoizedState=zl,e):ic(t,s));if(i=e.memoizedState,i!==null&&(a=i.dehydrated,a!==null))return Qy(e,t,s,r,a,i,n);if(o){o=r.fallback,s=t.mode,i=e.child,a=i.sibling;var l={mode:"hidden",children:r.children};return!(s&1)&&t.child!==i?(r=t.child,r.childLanes=0,r.pendingProps=l,t.deletions=null):(r=an(i,l),r.subtreeFlags=i.subtreeFlags&14680064),a!==null?o=an(a,o):(o=_n(o,s,n,null),o.flags|=2),o.return=t,r.return=t,r.sibling=o,t.child=r,r=o,o=t.child,s=e.child.memoizedState,s=s===null?Dl(n):{baseLanes:s.baseLanes|n,cachePool:null,transitions:s.transitions},o.memoizedState=s,o.childLanes=e.childLanes&~n,t.memoizedState=zl,r}return o=e.child,e=o.sibling,r=an(o,{mode:"visible",children:r.children}),!(t.mode&1)&&(r.lanes=n),r.return=t,r.sibling=null,e!==null&&(n=t.deletions,n===null?(t.deletions=[e],t.flags|=16):n.push(e)),t.child=r,t.memoizedState=null,r}function ic(e,t){return t=Is({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function vo(e,t,n,r){return r!==null&&Wu(r),br(t,e.child,null,n),e=ic(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Qy(e,t,n,r,i,o,s){if(n)return t.flags&256?(t.flags&=-257,r=Ea(Error(T(422))),vo(e,t,s,r)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(o=r.fallback,i=t.mode,r=Is({mode:"visible",children:r.children},i,0,null),o=_n(o,i,s,null),o.flags|=2,r.return=t,o.return=t,r.sibling=o,t.child=r,t.mode&1&&br(t,e.child,null,s),t.child.memoizedState=Dl(s),t.memoizedState=zl,o);if(!(t.mode&1))return vo(e,t,s,null);if(i.data==="$!"){if(r=i.nextSibling&&i.nextSibling.dataset,r)var a=r.dgst;return r=a,o=Error(T(419)),r=Ea(o,r,void 0),vo(e,t,s,r)}if(a=(s&e.childLanes)!==0,Ve||a){if(r=ye,r!==null){switch(s&-s){case 4:i=2;break;case 16:i=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:i=32;break;case 536870912:i=268435456;break;default:i=0}i=i&(r.suspendedLanes|s)?0:i,i!==0&&i!==o.retryLane&&(o.retryLane=i,Ft(e,i),vt(r,e,i,-1))}return cc(),r=Ea(Error(T(421))),vo(e,t,s,r)}return i.data==="$?"?(t.flags|=128,t.child=e.child,t=c1.bind(null,e),i._reactRetry=t,null):(e=o.treeContext,Ke=nn(i.nextSibling),Ge=t,ne=!0,mt=null,e!==null&&(rt[it++]=Lt,rt[it++]=_t,rt[it++]=On,Lt=e.id,_t=e.overflow,On=t),t=ic(t,r.children),t.flags|=4096,t)}function df(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),Rl(e.return,t,n)}function Ca(e,t,n,r,i){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i)}function cg(e,t,n){var r=t.pendingProps,i=r.revealOrder,o=r.tail;if(_e(e,t,r.children,n),r=ie.current,r&2)r=r&1|2,t.flags|=128;else{if(e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&df(e,n,t);else if(e.tag===19)df(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(q(ie,r),!(t.mode&1))t.memoizedState=null;else switch(i){case"forwards":for(n=t.child,i=null;n!==null;)e=n.alternate,e!==null&&cs(e)===null&&(i=n),n=n.sibling;n=i,n===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),Ca(t,!1,i,n,o);break;case"backwards":for(n=null,i=t.child,t.child=null;i!==null;){if(e=i.alternate,e!==null&&cs(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}Ca(t,!0,n,null,o);break;case"together":Ca(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function Io(e,t){!(t.mode&1)&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function Vt(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),Fn|=t.lanes,!(n&t.childLanes))return null;if(e!==null&&t.child!==e.child)throw Error(T(153));if(t.child!==null){for(e=t.child,n=an(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=an(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Jy(e,t,n){switch(t.tag){case 3:lg(t),wr();break;case 5:Dm(t);break;case 1:Ue(t.type)&&is(t);break;case 4:qu(t,t.stateNode.containerInfo);break;case 10:var r=t.type._context,i=t.memoizedProps.value;q(as,r._currentValue),r._currentValue=i;break;case 13:if(r=t.memoizedState,r!==null)return r.dehydrated!==null?(q(ie,ie.current&1),t.flags|=128,null):n&t.child.childLanes?ug(e,t,n):(q(ie,ie.current&1),e=Vt(e,t,n),e!==null?e.sibling:null);q(ie,ie.current&1);break;case 19:if(r=(n&t.childLanes)!==0,e.flags&128){if(r)return cg(e,t,n);t.flags|=128}if(i=t.memoizedState,i!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),q(ie,ie.current),r)break;return null;case 22:case 23:return t.lanes=0,sg(e,t,n)}return Vt(e,t,n)}var dg,Ol,fg,pg;dg=function(e,t){for(var n=t.child;n!==null;){if(n.tag===5||n.tag===6)e.appendChild(n.stateNode);else if(n.tag!==4&&n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return;n=n.return}n.sibling.return=n.return,n=n.sibling}};Ol=function(){};fg=function(e,t,n,r){var i=e.memoizedProps;if(i!==r){e=t.stateNode,Rn(Et.current);var o=null;switch(n){case"input":i=ol(e,i),r=ol(e,r),o=[];break;case"select":i=ae({},i,{value:void 0}),r=ae({},r,{value:void 0}),o=[];break;case"textarea":i=ll(e,i),r=ll(e,r),o=[];break;default:typeof i.onClick!="function"&&typeof r.onClick=="function"&&(e.onclick=ns)}cl(n,r);var s;n=null;for(c in i)if(!r.hasOwnProperty(c)&&i.hasOwnProperty(c)&&i[c]!=null)if(c==="style"){var a=i[c];for(s in a)a.hasOwnProperty(s)&&(n||(n={}),n[s]="")}else c!=="dangerouslySetInnerHTML"&&c!=="children"&&c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&c!=="autoFocus"&&(hi.hasOwnProperty(c)?o||(o=[]):(o=o||[]).push(c,null));for(c in r){var l=r[c];if(a=i!=null?i[c]:void 0,r.hasOwnProperty(c)&&l!==a&&(l!=null||a!=null))if(c==="style")if(a){for(s in a)!a.hasOwnProperty(s)||l&&l.hasOwnProperty(s)||(n||(n={}),n[s]="");for(s in l)l.hasOwnProperty(s)&&a[s]!==l[s]&&(n||(n={}),n[s]=l[s])}else n||(o||(o=[]),o.push(c,n)),n=l;else c==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,a=a?a.__html:void 0,l!=null&&a!==l&&(o=o||[]).push(c,l)):c==="children"?typeof l!="string"&&typeof l!="number"||(o=o||[]).push(c,""+l):c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&(hi.hasOwnProperty(c)?(l!=null&&c==="onScroll"&&Q("scroll",e),o||a===l||(o=[])):(o=o||[]).push(c,l))}n&&(o=o||[]).push("style",n);var c=o;(t.updateQueue=c)&&(t.flags|=4)}};pg=function(e,t,n,r){n!==r&&(t.flags|=4)};function $r(e,t){if(!ne)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Pe(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&14680064,r|=i.flags&14680064,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function Zy(e,t,n){var r=t.pendingProps;switch($u(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Pe(t),null;case 1:return Ue(t.type)&&rs(),Pe(t),null;case 3:return r=t.stateNode,kr(),J(Be),J(Le),Ju(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(mo(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,mt!==null&&(Hl(mt),mt=null))),Ol(e,t),Pe(t),null;case 5:Qu(t);var i=Rn(Ci.current);if(n=t.type,e!==null&&t.stateNode!=null)fg(e,t,n,r,i),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!r){if(t.stateNode===null)throw Error(T(166));return Pe(t),null}if(e=Rn(Et.current),mo(t)){r=t.stateNode,n=t.type;var o=t.memoizedProps;switch(r[St]=t,r[ji]=o,e=(t.mode&1)!==0,n){case"dialog":Q("cancel",r),Q("close",r);break;case"iframe":case"object":case"embed":Q("load",r);break;case"video":case"audio":for(i=0;i<Qr.length;i++)Q(Qr[i],r);break;case"source":Q("error",r);break;case"img":case"image":case"link":Q("error",r),Q("load",r);break;case"details":Q("toggle",r);break;case"input":yd(r,o),Q("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!o.multiple},Q("invalid",r);break;case"textarea":bd(r,o),Q("invalid",r)}cl(n,o),i=null;for(var s in o)if(o.hasOwnProperty(s)){var a=o[s];s==="children"?typeof a=="string"?r.textContent!==a&&(o.suppressHydrationWarning!==!0&&ho(r.textContent,a,e),i=["children",a]):typeof a=="number"&&r.textContent!==""+a&&(o.suppressHydrationWarning!==!0&&ho(r.textContent,a,e),i=["children",""+a]):hi.hasOwnProperty(s)&&a!=null&&s==="onScroll"&&Q("scroll",r)}switch(n){case"input":oo(r),wd(r,o,!0);break;case"textarea":oo(r),kd(r);break;case"select":case"option":break;default:typeof o.onClick=="function"&&(r.onclick=ns)}r=i,t.updateQueue=r,r!==null&&(t.flags|=4)}else{s=i.nodeType===9?i:i.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=Bh(n)),e==="http://www.w3.org/1999/xhtml"?n==="script"?(e=s.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is=="string"?e=s.createElement(n,{is:r.is}):(e=s.createElement(n),n==="select"&&(s=e,r.multiple?s.multiple=!0:r.size&&(s.size=r.size))):e=s.createElementNS(e,n),e[St]=t,e[ji]=r,dg(e,t,!1,!1),t.stateNode=e;e:{switch(s=dl(n,r),n){case"dialog":Q("cancel",e),Q("close",e),i=r;break;case"iframe":case"object":case"embed":Q("load",e),i=r;break;case"video":case"audio":for(i=0;i<Qr.length;i++)Q(Qr[i],e);i=r;break;case"source":Q("error",e),i=r;break;case"img":case"image":case"link":Q("error",e),Q("load",e),i=r;break;case"details":Q("toggle",e),i=r;break;case"input":yd(e,r),i=ol(e,r),Q("invalid",e);break;case"option":i=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},i=ae({},r,{value:void 0}),Q("invalid",e);break;case"textarea":bd(e,r),i=ll(e,r),Q("invalid",e);break;default:i=r}cl(n,i),a=i;for(o in a)if(a.hasOwnProperty(o)){var l=a[o];o==="style"?Wh(e,l):o==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,l!=null&&Uh(e,l)):o==="children"?typeof l=="string"?(n!=="textarea"||l!=="")&&mi(e,l):typeof l=="number"&&mi(e,""+l):o!=="suppressContentEditableWarning"&&o!=="suppressHydrationWarning"&&o!=="autoFocus"&&(hi.hasOwnProperty(o)?l!=null&&o==="onScroll"&&Q("scroll",e):l!=null&&Tu(e,o,l,s))}switch(n){case"input":oo(e),wd(e,r,!1);break;case"textarea":oo(e),kd(e);break;case"option":r.value!=null&&e.setAttribute("value",""+un(r.value));break;case"select":e.multiple=!!r.multiple,o=r.value,o!=null?fr(e,!!r.multiple,o,!1):r.defaultValue!=null&&fr(e,!!r.multiple,r.defaultValue,!0);break;default:typeof i.onClick=="function"&&(e.onclick=ns)}switch(n){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return Pe(t),null;case 6:if(e&&t.stateNode!=null)pg(e,t,e.memoizedProps,r);else{if(typeof r!="string"&&t.stateNode===null)throw Error(T(166));if(n=Rn(Ci.current),Rn(Et.current),mo(t)){if(r=t.stateNode,n=t.memoizedProps,r[St]=t,(o=r.nodeValue!==n)&&(e=Ge,e!==null))switch(e.tag){case 3:ho(r.nodeValue,n,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&ho(r.nodeValue,n,(e.mode&1)!==0)}o&&(t.flags|=4)}else r=(n.nodeType===9?n:n.ownerDocument).createTextNode(r),r[St]=t,t.stateNode=r}return Pe(t),null;case 13:if(J(ie),r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(ne&&Ke!==null&&t.mode&1&&!(t.flags&128))Am(),wr(),t.flags|=98560,o=!1;else if(o=mo(t),r!==null&&r.dehydrated!==null){if(e===null){if(!o)throw Error(T(318));if(o=t.memoizedState,o=o!==null?o.dehydrated:null,!o)throw Error(T(317));o[St]=t}else wr(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;Pe(t),o=!1}else mt!==null&&(Hl(mt),mt=null),o=!0;if(!o)return t.flags&65536?t:null}return t.flags&128?(t.lanes=n,t):(r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(t.child.flags|=8192,t.mode&1&&(e===null||ie.current&1?ve===0&&(ve=3):cc())),t.updateQueue!==null&&(t.flags|=4),Pe(t),null);case 4:return kr(),Ol(e,t),e===null&&ki(t.stateNode.containerInfo),Pe(t),null;case 10:return Gu(t.type._context),Pe(t),null;case 17:return Ue(t.type)&&rs(),Pe(t),null;case 19:if(J(ie),o=t.memoizedState,o===null)return Pe(t),null;if(r=(t.flags&128)!==0,s=o.rendering,s===null)if(r)$r(o,!1);else{if(ve!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if(s=cs(e),s!==null){for(t.flags|=128,$r(o,!1),r=s.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),t.subtreeFlags=0,r=n,n=t.child;n!==null;)o=n,e=r,o.flags&=14680066,s=o.alternate,s===null?(o.childLanes=0,o.lanes=e,o.child=null,o.subtreeFlags=0,o.memoizedProps=null,o.memoizedState=null,o.updateQueue=null,o.dependencies=null,o.stateNode=null):(o.childLanes=s.childLanes,o.lanes=s.lanes,o.child=s.child,o.subtreeFlags=0,o.deletions=null,o.memoizedProps=s.memoizedProps,o.memoizedState=s.memoizedState,o.updateQueue=s.updateQueue,o.type=s.type,e=s.dependencies,o.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),n=n.sibling;return q(ie,ie.current&1|2),t.child}e=e.sibling}o.tail!==null&&fe()>jr&&(t.flags|=128,r=!0,$r(o,!1),t.lanes=4194304)}else{if(!r)if(e=cs(s),e!==null){if(t.flags|=128,r=!0,n=e.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),$r(o,!0),o.tail===null&&o.tailMode==="hidden"&&!s.alternate&&!ne)return Pe(t),null}else 2*fe()-o.renderingStartTime>jr&&n!==1073741824&&(t.flags|=128,r=!0,$r(o,!1),t.lanes=4194304);o.isBackwards?(s.sibling=t.child,t.child=s):(n=o.last,n!==null?n.sibling=s:t.child=s,o.last=s)}return o.tail!==null?(t=o.tail,o.rendering=t,o.tail=t.sibling,o.renderingStartTime=fe(),t.sibling=null,n=ie.current,q(ie,r?n&1|2:n&1),t):(Pe(t),null);case 22:case 23:return uc(),r=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(t.flags|=8192),r&&t.mode&1?He&1073741824&&(Pe(t),t.subtreeFlags&6&&(t.flags|=8192)):Pe(t),null;case 24:return null;case 25:return null}throw Error(T(156,t.tag))}function e1(e,t){switch($u(t),t.tag){case 1:return Ue(t.type)&&rs(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return kr(),J(Be),J(Le),Ju(),e=t.flags,e&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 5:return Qu(t),null;case 13:if(J(ie),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(T(340));wr()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return J(ie),null;case 4:return kr(),null;case 10:return Gu(t.type._context),null;case 22:case 23:return uc(),null;case 24:return null;default:return null}}var xo=!1,Re=!1,t1=typeof WeakSet=="function"?WeakSet:Set,D=null;function or(e,t){var n=e.ref;if(n!==null)if(typeof n=="function")try{n(null)}catch(r){ue(e,t,r)}else n.current=null}function Il(e,t,n){try{n()}catch(r){ue(e,t,r)}}var ff=!1;function n1(e,t){if(bl=Zo,e=xm(),Bu(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var i=r.anchorOffset,o=r.focusNode;r=r.focusOffset;try{n.nodeType,o.nodeType}catch{n=null;break e}var s=0,a=-1,l=-1,c=0,d=0,f=e,p=null;t:for(;;){for(var v;f!==n||i!==0&&f.nodeType!==3||(a=s+i),f!==o||r!==0&&f.nodeType!==3||(l=s+r),f.nodeType===3&&(s+=f.nodeValue.length),(v=f.firstChild)!==null;)p=f,f=v;for(;;){if(f===e)break t;if(p===n&&++c===i&&(a=s),p===o&&++d===r&&(l=s),(v=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=v}n=a===-1||l===-1?null:{start:a,end:l}}else n=null}n=n||{start:0,end:0}}else n=null;for(kl={focusedElem:e,selectionRange:n},Zo=!1,D=t;D!==null;)if(t=D,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,D=e;else for(;D!==null;){t=D;try{var w=t.alternate;if(t.flags&1024)switch(t.tag){case 0:case 11:case 15:break;case 1:if(w!==null){var x=w.memoizedProps,y=w.memoizedState,h=t.stateNode,m=h.getSnapshotBeforeUpdate(t.elementType===t.type?x:pt(t.type,x),y);h.__reactInternalSnapshotBeforeUpdate=m}break;case 3:var g=t.stateNode.containerInfo;g.nodeType===1?g.textContent="":g.nodeType===9&&g.documentElement&&g.removeChild(g.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(T(163))}}catch(k){ue(t,t.return,k)}if(e=t.sibling,e!==null){e.return=t.return,D=e;break}D=t.return}return w=ff,ff=!1,w}function ai(e,t,n){var r=t.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var i=r=r.next;do{if((i.tag&e)===e){var o=i.destroy;i.destroy=void 0,o!==void 0&&Il(t,n,o)}i=i.next}while(i!==r)}}function Ds(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var n=t=t.next;do{if((n.tag&e)===e){var r=n.create;n.destroy=r()}n=n.next}while(n!==t)}}function Fl(e){var t=e.ref;if(t!==null){var n=e.stateNode;switch(e.tag){case 5:e=n;break;default:e=n}typeof t=="function"?t(e):t.current=e}}function hg(e){var t=e.alternate;t!==null&&(e.alternate=null,hg(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[St],delete t[ji],delete t[El],delete t[Iy],delete t[Fy])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function mg(e){return e.tag===5||e.tag===3||e.tag===4}function pf(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||mg(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Vl(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.nodeType===8?n.parentNode.insertBefore(e,t):n.insertBefore(e,t):(n.nodeType===8?(t=n.parentNode,t.insertBefore(e,n)):(t=n,t.appendChild(e)),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=ns));else if(r!==4&&(e=e.child,e!==null))for(Vl(e,t,n),e=e.sibling;e!==null;)Vl(e,t,n),e=e.sibling}function Bl(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Bl(e,t,n),e=e.sibling;e!==null;)Bl(e,t,n),e=e.sibling}var ke=null,ht=!1;function Wt(e,t,n){for(n=n.child;n!==null;)gg(e,t,n),n=n.sibling}function gg(e,t,n){if(jt&&typeof jt.onCommitFiberUnmount=="function")try{jt.onCommitFiberUnmount(Ts,n)}catch{}switch(n.tag){case 5:Re||or(n,t);case 6:var r=ke,i=ht;ke=null,Wt(e,t,n),ke=r,ht=i,ke!==null&&(ht?(e=ke,n=n.stateNode,e.nodeType===8?e.parentNode.removeChild(n):e.removeChild(n)):ke.removeChild(n.stateNode));break;case 18:ke!==null&&(ht?(e=ke,n=n.stateNode,e.nodeType===8?ya(e.parentNode,n):e.nodeType===1&&ya(e,n),yi(e)):ya(ke,n.stateNode));break;case 4:r=ke,i=ht,ke=n.stateNode.containerInfo,ht=!0,Wt(e,t,n),ke=r,ht=i;break;case 0:case 11:case 14:case 15:if(!Re&&(r=n.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){i=r=r.next;do{var o=i,s=o.destroy;o=o.tag,s!==void 0&&(o&2||o&4)&&Il(n,t,s),i=i.next}while(i!==r)}Wt(e,t,n);break;case 1:if(!Re&&(or(n,t),r=n.stateNode,typeof r.componentWillUnmount=="function"))try{r.props=n.memoizedProps,r.state=n.memoizedState,r.componentWillUnmount()}catch(a){ue(n,t,a)}Wt(e,t,n);break;case 21:Wt(e,t,n);break;case 22:n.mode&1?(Re=(r=Re)||n.memoizedState!==null,Wt(e,t,n),Re=r):Wt(e,t,n);break;default:Wt(e,t,n)}}function hf(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var n=e.stateNode;n===null&&(n=e.stateNode=new t1),t.forEach(function(r){var i=d1.bind(null,e,r);n.has(r)||(n.add(r),r.then(i,i))})}}function dt(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];try{var o=e,s=t,a=s;e:for(;a!==null;){switch(a.tag){case 5:ke=a.stateNode,ht=!1;break e;case 3:ke=a.stateNode.containerInfo,ht=!0;break e;case 4:ke=a.stateNode.containerInfo,ht=!0;break e}a=a.return}if(ke===null)throw Error(T(160));gg(o,s,i),ke=null,ht=!1;var l=i.alternate;l!==null&&(l.return=null),i.return=null}catch(c){ue(i,t,c)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)vg(t,e),t=t.sibling}function vg(e,t){var n=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(dt(t,e),wt(e),r&4){try{ai(3,e,e.return),Ds(3,e)}catch(x){ue(e,e.return,x)}try{ai(5,e,e.return)}catch(x){ue(e,e.return,x)}}break;case 1:dt(t,e),wt(e),r&512&&n!==null&&or(n,n.return);break;case 5:if(dt(t,e),wt(e),r&512&&n!==null&&or(n,n.return),e.flags&32){var i=e.stateNode;try{mi(i,"")}catch(x){ue(e,e.return,x)}}if(r&4&&(i=e.stateNode,i!=null)){var o=e.memoizedProps,s=n!==null?n.memoizedProps:o,a=e.type,l=e.updateQueue;if(e.updateQueue=null,l!==null)try{a==="input"&&o.type==="radio"&&o.name!=null&&Fh(i,o),dl(a,s);var c=dl(a,o);for(s=0;s<l.length;s+=2){var d=l[s],f=l[s+1];d==="style"?Wh(i,f):d==="dangerouslySetInnerHTML"?Uh(i,f):d==="children"?mi(i,f):Tu(i,d,f,c)}switch(a){case"input":sl(i,o);break;case"textarea":Vh(i,o);break;case"select":var p=i._wrapperState.wasMultiple;i._wrapperState.wasMultiple=!!o.multiple;var v=o.value;v!=null?fr(i,!!o.multiple,v,!1):p!==!!o.multiple&&(o.defaultValue!=null?fr(i,!!o.multiple,o.defaultValue,!0):fr(i,!!o.multiple,o.multiple?[]:"",!1))}i[ji]=o}catch(x){ue(e,e.return,x)}}break;case 6:if(dt(t,e),wt(e),r&4){if(e.stateNode===null)throw Error(T(162));i=e.stateNode,o=e.memoizedProps;try{i.nodeValue=o}catch(x){ue(e,e.return,x)}}break;case 3:if(dt(t,e),wt(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{yi(t.containerInfo)}catch(x){ue(e,e.return,x)}break;case 4:dt(t,e),wt(e);break;case 13:dt(t,e),wt(e),i=e.child,i.flags&8192&&(o=i.memoizedState!==null,i.stateNode.isHidden=o,!o||i.alternate!==null&&i.alternate.memoizedState!==null||(ac=fe())),r&4&&hf(e);break;case 22:if(d=n!==null&&n.memoizedState!==null,e.mode&1?(Re=(c=Re)||d,dt(t,e),Re=c):dt(t,e),wt(e),r&8192){if(c=e.memoizedState!==null,(e.stateNode.isHidden=c)&&!d&&e.mode&1)for(D=e,d=e.child;d!==null;){for(f=D=d;D!==null;){switch(p=D,v=p.child,p.tag){case 0:case 11:case 14:case 15:ai(4,p,p.return);break;case 1:or(p,p.return);var w=p.stateNode;if(typeof w.componentWillUnmount=="function"){r=p,n=p.return;try{t=r,w.props=t.memoizedProps,w.state=t.memoizedState,w.componentWillUnmount()}catch(x){ue(r,n,x)}}break;case 5:or(p,p.return);break;case 22:if(p.memoizedState!==null){gf(f);continue}}v!==null?(v.return=p,D=v):gf(f)}d=d.sibling}e:for(d=null,f=e;;){if(f.tag===5){if(d===null){d=f;try{i=f.stateNode,c?(o=i.style,typeof o.setProperty=="function"?o.setProperty("display","none","important"):o.display="none"):(a=f.stateNode,l=f.memoizedProps.style,s=l!=null&&l.hasOwnProperty("display")?l.display:null,a.style.display=$h("display",s))}catch(x){ue(e,e.return,x)}}}else if(f.tag===6){if(d===null)try{f.stateNode.nodeValue=c?"":f.memoizedProps}catch(x){ue(e,e.return,x)}}else if((f.tag!==22&&f.tag!==23||f.memoizedState===null||f===e)&&f.child!==null){f.child.return=f,f=f.child;continue}if(f===e)break e;for(;f.sibling===null;){if(f.return===null||f.return===e)break e;d===f&&(d=null),f=f.return}d===f&&(d=null),f.sibling.return=f.return,f=f.sibling}}break;case 19:dt(t,e),wt(e),r&4&&hf(e);break;case 21:break;default:dt(t,e),wt(e)}}function wt(e){var t=e.flags;if(t&2){try{e:{for(var n=e.return;n!==null;){if(mg(n)){var r=n;break e}n=n.return}throw Error(T(160))}switch(r.tag){case 5:var i=r.stateNode;r.flags&32&&(mi(i,""),r.flags&=-33);var o=pf(e);Bl(e,o,i);break;case 3:case 4:var s=r.stateNode.containerInfo,a=pf(e);Vl(e,a,s);break;default:throw Error(T(161))}}catch(l){ue(e,e.return,l)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function r1(e,t,n){D=e,xg(e)}function xg(e,t,n){for(var r=(e.mode&1)!==0;D!==null;){var i=D,o=i.child;if(i.tag===22&&r){var s=i.memoizedState!==null||xo;if(!s){var a=i.alternate,l=a!==null&&a.memoizedState!==null||Re;a=xo;var c=Re;if(xo=s,(Re=l)&&!c)for(D=i;D!==null;)s=D,l=s.child,s.tag===22&&s.memoizedState!==null?vf(i):l!==null?(l.return=s,D=l):vf(i);for(;o!==null;)D=o,xg(o),o=o.sibling;D=i,xo=a,Re=c}mf(e)}else i.subtreeFlags&8772&&o!==null?(o.return=i,D=o):mf(e)}}function mf(e){for(;D!==null;){var t=D;if(t.flags&8772){var n=t.alternate;try{if(t.flags&8772)switch(t.tag){case 0:case 11:case 15:Re||Ds(5,t);break;case 1:var r=t.stateNode;if(t.flags&4&&!Re)if(n===null)r.componentDidMount();else{var i=t.elementType===t.type?n.memoizedProps:pt(t.type,n.memoizedProps);r.componentDidUpdate(i,n.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var o=t.updateQueue;o!==null&&Jd(t,o,r);break;case 3:var s=t.updateQueue;if(s!==null){if(n=null,t.child!==null)switch(t.child.tag){case 5:n=t.child.stateNode;break;case 1:n=t.child.stateNode}Jd(t,s,n)}break;case 5:var a=t.stateNode;if(n===null&&t.flags&4){n=a;var l=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":l.autoFocus&&n.focus();break;case"img":l.src&&(n.src=l.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var c=t.alternate;if(c!==null){var d=c.memoizedState;if(d!==null){var f=d.dehydrated;f!==null&&yi(f)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(T(163))}Re||t.flags&512&&Fl(t)}catch(p){ue(t,t.return,p)}}if(t===e){D=null;break}if(n=t.sibling,n!==null){n.return=t.return,D=n;break}D=t.return}}function gf(e){for(;D!==null;){var t=D;if(t===e){D=null;break}var n=t.sibling;if(n!==null){n.return=t.return,D=n;break}D=t.return}}function vf(e){for(;D!==null;){var t=D;try{switch(t.tag){case 0:case 11:case 15:var n=t.return;try{Ds(4,t)}catch(l){ue(t,n,l)}break;case 1:var r=t.stateNode;if(typeof r.componentDidMount=="function"){var i=t.return;try{r.componentDidMount()}catch(l){ue(t,i,l)}}var o=t.return;try{Fl(t)}catch(l){ue(t,o,l)}break;case 5:var s=t.return;try{Fl(t)}catch(l){ue(t,s,l)}}}catch(l){ue(t,t.return,l)}if(t===e){D=null;break}var a=t.sibling;if(a!==null){a.return=t.return,D=a;break}D=t.return}}var i1=Math.ceil,ps=Ut.ReactCurrentDispatcher,oc=Ut.ReactCurrentOwner,at=Ut.ReactCurrentBatchConfig,K=0,ye=null,pe=null,je=0,He=0,sr=hn(0),ve=0,Ni=null,Fn=0,Os=0,sc=0,li=null,Fe=null,ac=0,jr=1/0,Nt=null,hs=!1,Ul=null,on=null,yo=!1,Qt=null,ms=0,ui=0,$l=null,Fo=-1,Vo=0;function Me(){return K&6?fe():Fo!==-1?Fo:Fo=fe()}function sn(e){return e.mode&1?K&2&&je!==0?je&-je:By.transition!==null?(Vo===0&&(Vo=nm()),Vo):(e=X,e!==0||(e=window.event,e=e===void 0?16:um(e.type)),e):1}function vt(e,t,n,r){if(50<ui)throw ui=0,$l=null,Error(T(185));Ui(e,n,r),(!(K&2)||e!==ye)&&(e===ye&&(!(K&2)&&(Os|=n),ve===4&&Xt(e,je)),$e(e,r),n===1&&K===0&&!(t.mode&1)&&(jr=fe()+500,_s&&mn()))}function $e(e,t){var n=e.callbackNode;Bx(e,t);var r=Jo(e,e===ye?je:0);if(r===0)n!==null&&Ed(n),e.callbackNode=null,e.callbackPriority=0;else if(t=r&-r,e.callbackPriority!==t){if(n!=null&&Ed(n),t===1)e.tag===0?Vy(xf.bind(null,e)):Tm(xf.bind(null,e)),Dy(function(){!(K&6)&&mn()}),n=null;else{switch(rm(r)){case 1:n=_u;break;case 4:n=em;break;case 16:n=Qo;break;case 536870912:n=tm;break;default:n=Qo}n=Cg(n,yg.bind(null,e))}e.callbackPriority=t,e.callbackNode=n}}function yg(e,t){if(Fo=-1,Vo=0,K&6)throw Error(T(327));var n=e.callbackNode;if(vr()&&e.callbackNode!==n)return null;var r=Jo(e,e===ye?je:0);if(r===0)return null;if(r&30||r&e.expiredLanes||t)t=gs(e,r);else{t=r;var i=K;K|=2;var o=bg();(ye!==e||je!==t)&&(Nt=null,jr=fe()+500,Ln(e,t));do try{a1();break}catch(a){wg(e,a)}while(!0);Ku(),ps.current=o,K=i,pe!==null?t=0:(ye=null,je=0,t=ve)}if(t!==0){if(t===2&&(i=gl(e),i!==0&&(r=i,t=Wl(e,i))),t===1)throw n=Ni,Ln(e,0),Xt(e,r),$e(e,fe()),n;if(t===6)Xt(e,r);else{if(i=e.current.alternate,!(r&30)&&!o1(i)&&(t=gs(e,r),t===2&&(o=gl(e),o!==0&&(r=o,t=Wl(e,o))),t===1))throw n=Ni,Ln(e,0),Xt(e,r),$e(e,fe()),n;switch(e.finishedWork=i,e.finishedLanes=r,t){case 0:case 1:throw Error(T(345));case 2:jn(e,Fe,Nt);break;case 3:if(Xt(e,r),(r&130023424)===r&&(t=ac+500-fe(),10<t)){if(Jo(e,0)!==0)break;if(i=e.suspendedLanes,(i&r)!==r){Me(),e.pingedLanes|=e.suspendedLanes&i;break}e.timeoutHandle=jl(jn.bind(null,e,Fe,Nt),t);break}jn(e,Fe,Nt);break;case 4:if(Xt(e,r),(r&4194240)===r)break;for(t=e.eventTimes,i=-1;0<r;){var s=31-gt(r);o=1<<s,s=t[s],s>i&&(i=s),r&=~o}if(r=i,r=fe()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3e3>r?3e3:4320>r?4320:1960*i1(r/1960))-r,10<r){e.timeoutHandle=jl(jn.bind(null,e,Fe,Nt),r);break}jn(e,Fe,Nt);break;case 5:jn(e,Fe,Nt);break;default:throw Error(T(329))}}}return $e(e,fe()),e.callbackNode===n?yg.bind(null,e):null}function Wl(e,t){var n=li;return e.current.memoizedState.isDehydrated&&(Ln(e,t).flags|=256),e=gs(e,t),e!==2&&(t=Fe,Fe=n,t!==null&&Hl(t)),e}function Hl(e){Fe===null?Fe=e:Fe.push.apply(Fe,e)}function o1(e){for(var t=e;;){if(t.flags&16384){var n=t.updateQueue;if(n!==null&&(n=n.stores,n!==null))for(var r=0;r<n.length;r++){var i=n[r],o=i.getSnapshot;i=i.value;try{if(!xt(o(),i))return!1}catch{return!1}}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Xt(e,t){for(t&=~sc,t&=~Os,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var n=31-gt(t),r=1<<n;e[n]=-1,t&=~r}}function xf(e){if(K&6)throw Error(T(327));vr();var t=Jo(e,0);if(!(t&1))return $e(e,fe()),null;var n=gs(e,t);if(e.tag!==0&&n===2){var r=gl(e);r!==0&&(t=r,n=Wl(e,r))}if(n===1)throw n=Ni,Ln(e,0),Xt(e,t),$e(e,fe()),n;if(n===6)throw Error(T(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,jn(e,Fe,Nt),$e(e,fe()),null}function lc(e,t){var n=K;K|=1;try{return e(t)}finally{K=n,K===0&&(jr=fe()+500,_s&&mn())}}function Vn(e){Qt!==null&&Qt.tag===0&&!(K&6)&&vr();var t=K;K|=1;var n=at.transition,r=X;try{if(at.transition=null,X=1,e)return e()}finally{X=r,at.transition=n,K=t,!(K&6)&&mn()}}function uc(){He=sr.current,J(sr)}function Ln(e,t){e.finishedWork=null,e.finishedLanes=0;var n=e.timeoutHandle;if(n!==-1&&(e.timeoutHandle=-1,zy(n)),pe!==null)for(n=pe.return;n!==null;){var r=n;switch($u(r),r.tag){case 1:r=r.type.childContextTypes,r!=null&&rs();break;case 3:kr(),J(Be),J(Le),Ju();break;case 5:Qu(r);break;case 4:kr();break;case 13:J(ie);break;case 19:J(ie);break;case 10:Gu(r.type._context);break;case 22:case 23:uc()}n=n.return}if(ye=e,pe=e=an(e.current,null),je=He=t,ve=0,Ni=null,sc=Os=Fn=0,Fe=li=null,Tn!==null){for(t=0;t<Tn.length;t++)if(n=Tn[t],r=n.interleaved,r!==null){n.interleaved=null;var i=r.next,o=n.pending;if(o!==null){var s=o.next;o.next=i,r.next=s}n.pending=r}Tn=null}return e}function wg(e,t){do{var n=pe;try{if(Ku(),Do.current=fs,ds){for(var r=se.memoizedState;r!==null;){var i=r.queue;i!==null&&(i.pending=null),r=r.next}ds=!1}if(In=0,xe=ge=se=null,si=!1,Pi=0,oc.current=null,n===null||n.return===null){ve=1,Ni=t,pe=null;break}e:{var o=e,s=n.return,a=n,l=t;if(t=je,a.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){var c=l,d=a,f=d.tag;if(!(d.mode&1)&&(f===0||f===11||f===15)){var p=d.alternate;p?(d.updateQueue=p.updateQueue,d.memoizedState=p.memoizedState,d.lanes=p.lanes):(d.updateQueue=null,d.memoizedState=null)}var v=of(s);if(v!==null){v.flags&=-257,sf(v,s,a,o,t),v.mode&1&&rf(o,c,t),t=v,l=c;var w=t.updateQueue;if(w===null){var x=new Set;x.add(l),t.updateQueue=x}else w.add(l);break e}else{if(!(t&1)){rf(o,c,t),cc();break e}l=Error(T(426))}}else if(ne&&a.mode&1){var y=of(s);if(y!==null){!(y.flags&65536)&&(y.flags|=256),sf(y,s,a,o,t),Wu(Sr(l,a));break e}}o=l=Sr(l,a),ve!==4&&(ve=2),li===null?li=[o]:li.push(o),o=s;do{switch(o.tag){case 3:o.flags|=65536,t&=-t,o.lanes|=t;var h=rg(o,l,t);Qd(o,h);break e;case 1:a=l;var m=o.type,g=o.stateNode;if(!(o.flags&128)&&(typeof m.getDerivedStateFromError=="function"||g!==null&&typeof g.componentDidCatch=="function"&&(on===null||!on.has(g)))){o.flags|=65536,t&=-t,o.lanes|=t;var k=ig(o,a,t);Qd(o,k);break e}}o=o.return}while(o!==null)}Sg(n)}catch(j){t=j,pe===n&&n!==null&&(pe=n=n.return);continue}break}while(!0)}function bg(){var e=ps.current;return ps.current=fs,e===null?fs:e}function cc(){(ve===0||ve===3||ve===2)&&(ve=4),ye===null||!(Fn&268435455)&&!(Os&268435455)||Xt(ye,je)}function gs(e,t){var n=K;K|=2;var r=bg();(ye!==e||je!==t)&&(Nt=null,Ln(e,t));do try{s1();break}catch(i){wg(e,i)}while(!0);if(Ku(),K=n,ps.current=r,pe!==null)throw Error(T(261));return ye=null,je=0,ve}function s1(){for(;pe!==null;)kg(pe)}function a1(){for(;pe!==null&&!Lx();)kg(pe)}function kg(e){var t=Eg(e.alternate,e,He);e.memoizedProps=e.pendingProps,t===null?Sg(e):pe=t,oc.current=null}function Sg(e){var t=e;do{var n=t.alternate;if(e=t.return,t.flags&32768){if(n=e1(n,t),n!==null){n.flags&=32767,pe=n;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ve=6,pe=null;return}}else if(n=Zy(n,t,He),n!==null){pe=n;return}if(t=t.sibling,t!==null){pe=t;return}pe=t=e}while(t!==null);ve===0&&(ve=5)}function jn(e,t,n){var r=X,i=at.transition;try{at.transition=null,X=1,l1(e,t,n,r)}finally{at.transition=i,X=r}return null}function l1(e,t,n,r){do vr();while(Qt!==null);if(K&6)throw Error(T(327));n=e.finishedWork;var i=e.finishedLanes;if(n===null)return null;if(e.finishedWork=null,e.finishedLanes=0,n===e.current)throw Error(T(177));e.callbackNode=null,e.callbackPriority=0;var o=n.lanes|n.childLanes;if(Ux(e,o),e===ye&&(pe=ye=null,je=0),!(n.subtreeFlags&2064)&&!(n.flags&2064)||yo||(yo=!0,Cg(Qo,function(){return vr(),null})),o=(n.flags&15990)!==0,n.subtreeFlags&15990||o){o=at.transition,at.transition=null;var s=X;X=1;var a=K;K|=4,oc.current=null,n1(e,n),vg(n,e),Ty(kl),Zo=!!bl,kl=bl=null,e.current=n,r1(n),_x(),K=a,X=s,at.transition=o}else e.current=n;if(yo&&(yo=!1,Qt=e,ms=i),o=e.pendingLanes,o===0&&(on=null),Dx(n.stateNode),$e(e,fe()),t!==null)for(r=e.onRecoverableError,n=0;n<t.length;n++)i=t[n],r(i.value,{componentStack:i.stack,digest:i.digest});if(hs)throw hs=!1,e=Ul,Ul=null,e;return ms&1&&e.tag!==0&&vr(),o=e.pendingLanes,o&1?e===$l?ui++:(ui=0,$l=e):ui=0,mn(),null}function vr(){if(Qt!==null){var e=rm(ms),t=at.transition,n=X;try{if(at.transition=null,X=16>e?16:e,Qt===null)var r=!1;else{if(e=Qt,Qt=null,ms=0,K&6)throw Error(T(331));var i=K;for(K|=4,D=e.current;D!==null;){var o=D,s=o.child;if(D.flags&16){var a=o.deletions;if(a!==null){for(var l=0;l<a.length;l++){var c=a[l];for(D=c;D!==null;){var d=D;switch(d.tag){case 0:case 11:case 15:ai(8,d,o)}var f=d.child;if(f!==null)f.return=d,D=f;else for(;D!==null;){d=D;var p=d.sibling,v=d.return;if(hg(d),d===c){D=null;break}if(p!==null){p.return=v,D=p;break}D=v}}}var w=o.alternate;if(w!==null){var x=w.child;if(x!==null){w.child=null;do{var y=x.sibling;x.sibling=null,x=y}while(x!==null)}}D=o}}if(o.subtreeFlags&2064&&s!==null)s.return=o,D=s;else e:for(;D!==null;){if(o=D,o.flags&2048)switch(o.tag){case 0:case 11:case 15:ai(9,o,o.return)}var h=o.sibling;if(h!==null){h.return=o.return,D=h;break e}D=o.return}}var m=e.current;for(D=m;D!==null;){s=D;var g=s.child;if(s.subtreeFlags&2064&&g!==null)g.return=s,D=g;else e:for(s=m;D!==null;){if(a=D,a.flags&2048)try{switch(a.tag){case 0:case 11:case 15:Ds(9,a)}}catch(j){ue(a,a.return,j)}if(a===s){D=null;break e}var k=a.sibling;if(k!==null){k.return=a.return,D=k;break e}D=a.return}}if(K=i,mn(),jt&&typeof jt.onPostCommitFiberRoot=="function")try{jt.onPostCommitFiberRoot(Ts,e)}catch{}r=!0}return r}finally{X=n,at.transition=t}}return!1}function yf(e,t,n){t=Sr(n,t),t=rg(e,t,1),e=rn(e,t,1),t=Me(),e!==null&&(Ui(e,1,t),$e(e,t))}function ue(e,t,n){if(e.tag===3)yf(e,e,n);else for(;t!==null;){if(t.tag===3){yf(t,e,n);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof r.componentDidCatch=="function"&&(on===null||!on.has(r))){e=Sr(n,e),e=ig(t,e,1),t=rn(t,e,1),e=Me(),t!==null&&(Ui(t,1,e),$e(t,e));break}}t=t.return}}function u1(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),t=Me(),e.pingedLanes|=e.suspendedLanes&n,ye===e&&(je&n)===n&&(ve===4||ve===3&&(je&130023424)===je&&500>fe()-ac?Ln(e,0):sc|=n),$e(e,t)}function jg(e,t){t===0&&(e.mode&1?(t=lo,lo<<=1,!(lo&130023424)&&(lo=4194304)):t=1);var n=Me();e=Ft(e,t),e!==null&&(Ui(e,t,n),$e(e,n))}function c1(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),jg(e,n)}function d1(e,t){var n=0;switch(e.tag){case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(n=i.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(T(314))}r!==null&&r.delete(t),jg(e,n)}var Eg;Eg=function(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps||Be.current)Ve=!0;else{if(!(e.lanes&n)&&!(t.flags&128))return Ve=!1,Jy(e,t,n);Ve=!!(e.flags&131072)}else Ve=!1,ne&&t.flags&1048576&&Rm(t,ss,t.index);switch(t.lanes=0,t.tag){case 2:var r=t.type;Io(e,t),e=t.pendingProps;var i=yr(t,Le.current);gr(t,n),i=ec(null,t,r,e,i,n);var o=tc();return t.flags|=1,typeof i=="object"&&i!==null&&typeof i.render=="function"&&i.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,Ue(r)?(o=!0,is(t)):o=!1,t.memoizedState=i.state!==null&&i.state!==void 0?i.state:null,Xu(t),i.updater=zs,t.stateNode=i,i._reactInternals=t,Al(t,r,e,n),t=Ml(null,t,r,!0,o,n)):(t.tag=0,ne&&o&&Uu(t),_e(null,t,i,n),t=t.child),t;case 16:r=t.elementType;e:{switch(Io(e,t),e=t.pendingProps,i=r._init,r=i(r._payload),t.type=r,i=t.tag=p1(r),e=pt(r,e),i){case 0:t=_l(null,t,r,e,n);break e;case 1:t=uf(null,t,r,e,n);break e;case 11:t=af(null,t,r,e,n);break e;case 14:t=lf(null,t,r,pt(r.type,e),n);break e}throw Error(T(306,r,""))}return t;case 0:return r=t.type,i=t.pendingProps,i=t.elementType===r?i:pt(r,i),_l(e,t,r,i,n);case 1:return r=t.type,i=t.pendingProps,i=t.elementType===r?i:pt(r,i),uf(e,t,r,i,n);case 3:e:{if(lg(t),e===null)throw Error(T(387));r=t.pendingProps,o=t.memoizedState,i=o.element,zm(e,t),us(t,r,null,n);var s=t.memoizedState;if(r=s.element,o.isDehydrated)if(o={element:r,isDehydrated:!1,cache:s.cache,pendingSuspenseBoundaries:s.pendingSuspenseBoundaries,transitions:s.transitions},t.updateQueue.baseState=o,t.memoizedState=o,t.flags&256){i=Sr(Error(T(423)),t),t=cf(e,t,r,n,i);break e}else if(r!==i){i=Sr(Error(T(424)),t),t=cf(e,t,r,n,i);break e}else for(Ke=nn(t.stateNode.containerInfo.firstChild),Ge=t,ne=!0,mt=null,n=_m(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(wr(),r===i){t=Vt(e,t,n);break e}_e(e,t,r,n)}t=t.child}return t;case 5:return Dm(t),e===null&&Tl(t),r=t.type,i=t.pendingProps,o=e!==null?e.memoizedProps:null,s=i.children,Sl(r,i)?s=null:o!==null&&Sl(r,o)&&(t.flags|=32),ag(e,t),_e(e,t,s,n),t.child;case 6:return e===null&&Tl(t),null;case 13:return ug(e,t,n);case 4:return qu(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=br(t,null,r,n):_e(e,t,r,n),t.child;case 11:return r=t.type,i=t.pendingProps,i=t.elementType===r?i:pt(r,i),af(e,t,r,i,n);case 7:return _e(e,t,t.pendingProps,n),t.child;case 8:return _e(e,t,t.pendingProps.children,n),t.child;case 12:return _e(e,t,t.pendingProps.children,n),t.child;case 10:e:{if(r=t.type._context,i=t.pendingProps,o=t.memoizedProps,s=i.value,q(as,r._currentValue),r._currentValue=s,o!==null)if(xt(o.value,s)){if(o.children===i.children&&!Be.current){t=Vt(e,t,n);break e}}else for(o=t.child,o!==null&&(o.return=t);o!==null;){var a=o.dependencies;if(a!==null){s=o.child;for(var l=a.firstContext;l!==null;){if(l.context===r){if(o.tag===1){l=Mt(-1,n&-n),l.tag=2;var c=o.updateQueue;if(c!==null){c=c.shared;var d=c.pending;d===null?l.next=l:(l.next=d.next,d.next=l),c.pending=l}}o.lanes|=n,l=o.alternate,l!==null&&(l.lanes|=n),Rl(o.return,n,t),a.lanes|=n;break}l=l.next}}else if(o.tag===10)s=o.type===t.type?null:o.child;else if(o.tag===18){if(s=o.return,s===null)throw Error(T(341));s.lanes|=n,a=s.alternate,a!==null&&(a.lanes|=n),Rl(s,n,t),s=o.sibling}else s=o.child;if(s!==null)s.return=o;else for(s=o;s!==null;){if(s===t){s=null;break}if(o=s.sibling,o!==null){o.return=s.return,s=o;break}s=s.return}o=s}_e(e,t,i.children,n),t=t.child}return t;case 9:return i=t.type,r=t.pendingProps.children,gr(t,n),i=lt(i),r=r(i),t.flags|=1,_e(e,t,r,n),t.child;case 14:return r=t.type,i=pt(r,t.pendingProps),i=pt(r.type,i),lf(e,t,r,i,n);case 15:return og(e,t,t.type,t.pendingProps,n);case 17:return r=t.type,i=t.pendingProps,i=t.elementType===r?i:pt(r,i),Io(e,t),t.tag=1,Ue(r)?(e=!0,is(t)):e=!1,gr(t,n),ng(t,r,i),Al(t,r,i,n),Ml(null,t,r,!0,e,n);case 19:return cg(e,t,n);case 22:return sg(e,t,n)}throw Error(T(156,t.tag))};function Cg(e,t){return Zh(e,t)}function f1(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function st(e,t,n,r){return new f1(e,t,n,r)}function dc(e){return e=e.prototype,!(!e||!e.isReactComponent)}function p1(e){if(typeof e=="function")return dc(e)?1:0;if(e!=null){if(e=e.$$typeof,e===Nu)return 11;if(e===Au)return 14}return 2}function an(e,t){var n=e.alternate;return n===null?(n=st(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&14680064,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n}function Bo(e,t,n,r,i,o){var s=2;if(r=e,typeof e=="function")dc(e)&&(s=1);else if(typeof e=="string")s=5;else e:switch(e){case qn:return _n(n.children,i,o,t);case Ru:s=8,i|=8;break;case tl:return e=st(12,n,t,i|2),e.elementType=tl,e.lanes=o,e;case nl:return e=st(13,n,t,i),e.elementType=nl,e.lanes=o,e;case rl:return e=st(19,n,t,i),e.elementType=rl,e.lanes=o,e;case Dh:return Is(n,i,o,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case Mh:s=10;break e;case zh:s=9;break e;case Nu:s=11;break e;case Au:s=14;break e;case Kt:s=16,r=null;break e}throw Error(T(130,e==null?e:typeof e,""))}return t=st(s,n,t,i),t.elementType=e,t.type=r,t.lanes=o,t}function _n(e,t,n,r){return e=st(7,e,r,t),e.lanes=n,e}function Is(e,t,n,r){return e=st(22,e,r,t),e.elementType=Dh,e.lanes=n,e.stateNode={isHidden:!1},e}function Pa(e,t,n){return e=st(6,e,null,t),e.lanes=n,e}function Ta(e,t,n){return t=st(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function h1(e,t,n,r,i){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=la(0),this.expirationTimes=la(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=la(0),this.identifierPrefix=r,this.onRecoverableError=i,this.mutableSourceEagerHydrationData=null}function fc(e,t,n,r,i,o,s,a,l){return e=new h1(e,t,n,a,l),t===1?(t=1,o===!0&&(t|=8)):t=0,o=st(3,null,null,t),e.current=o,o.stateNode=e,o.memoizedState={element:r,isDehydrated:n,cache:null,transitions:null,pendingSuspenseBoundaries:null},Xu(o),e}function m1(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Xn,key:r==null?null:""+r,children:e,containerInfo:t,implementation:n}}function Pg(e){if(!e)return cn;e=e._reactInternals;e:{if($n(e)!==e||e.tag!==1)throw Error(T(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(Ue(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(T(171))}if(e.tag===1){var n=e.type;if(Ue(n))return Pm(e,n,t)}return t}function Tg(e,t,n,r,i,o,s,a,l){return e=fc(n,r,!0,e,i,o,s,a,l),e.context=Pg(null),n=e.current,r=Me(),i=sn(n),o=Mt(r,i),o.callback=t??null,rn(n,o,i),e.current.lanes=i,Ui(e,i,r),$e(e,r),e}function Fs(e,t,n,r){var i=t.current,o=Me(),s=sn(i);return n=Pg(n),t.context===null?t.context=n:t.pendingContext=n,t=Mt(o,s),t.payload={element:e},r=r===void 0?null:r,r!==null&&(t.callback=r),e=rn(i,t,s),e!==null&&(vt(e,i,s,o),zo(e,i,s)),s}function vs(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function wf(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function pc(e,t){wf(e,t),(e=e.alternate)&&wf(e,t)}function g1(){return null}var Rg=typeof reportError=="function"?reportError:function(e){console.error(e)};function hc(e){this._internalRoot=e}Vs.prototype.render=hc.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(T(409));Fs(e,t,null,null)};Vs.prototype.unmount=hc.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;Vn(function(){Fs(null,e,null,null)}),t[It]=null}};function Vs(e){this._internalRoot=e}Vs.prototype.unstable_scheduleHydration=function(e){if(e){var t=sm();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Yt.length&&t!==0&&t<Yt[n].priority;n++);Yt.splice(n,0,e),n===0&&lm(e)}};function mc(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Bs(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function bf(){}function v1(e,t,n,r,i){if(i){if(typeof r=="function"){var o=r;r=function(){var c=vs(s);o.call(c)}}var s=Tg(t,r,e,0,null,!1,!1,"",bf);return e._reactRootContainer=s,e[It]=s.current,ki(e.nodeType===8?e.parentNode:e),Vn(),s}for(;i=e.lastChild;)e.removeChild(i);if(typeof r=="function"){var a=r;r=function(){var c=vs(l);a.call(c)}}var l=fc(e,0,!1,null,null,!1,!1,"",bf);return e._reactRootContainer=l,e[It]=l.current,ki(e.nodeType===8?e.parentNode:e),Vn(function(){Fs(t,l,n,r)}),l}function Us(e,t,n,r,i){var o=n._reactRootContainer;if(o){var s=o;if(typeof i=="function"){var a=i;i=function(){var l=vs(s);a.call(l)}}Fs(t,s,e,i)}else s=v1(n,t,e,i,r);return vs(s)}im=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var n=qr(t.pendingLanes);n!==0&&(Mu(t,n|1),$e(t,fe()),!(K&6)&&(jr=fe()+500,mn()))}break;case 13:Vn(function(){var r=Ft(e,1);if(r!==null){var i=Me();vt(r,e,1,i)}}),pc(e,1)}};zu=function(e){if(e.tag===13){var t=Ft(e,134217728);if(t!==null){var n=Me();vt(t,e,134217728,n)}pc(e,134217728)}};om=function(e){if(e.tag===13){var t=sn(e),n=Ft(e,t);if(n!==null){var r=Me();vt(n,e,t,r)}pc(e,t)}};sm=function(){return X};am=function(e,t){var n=X;try{return X=e,t()}finally{X=n}};pl=function(e,t,n){switch(t){case"input":if(sl(e,n),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var i=Ls(r);if(!i)throw Error(T(90));Ih(r),sl(r,i)}}}break;case"textarea":Vh(e,n);break;case"select":t=n.value,t!=null&&fr(e,!!n.multiple,t,!1)}};Gh=lc;Yh=Vn;var x1={usingClientEntryPoint:!1,Events:[Wi,er,Ls,Hh,Kh,lc]},Wr={findFiberByHostInstance:Pn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},y1={bundleType:Wr.bundleType,version:Wr.version,rendererPackageName:Wr.rendererPackageName,rendererConfig:Wr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Ut.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Qh(e),e===null?null:e.stateNode},findFiberByHostInstance:Wr.findFiberByHostInstance||g1,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var wo=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!wo.isDisabled&&wo.supportsFiber)try{Ts=wo.inject(y1),jt=wo}catch{}}Qe.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=x1;Qe.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!mc(t))throw Error(T(200));return m1(e,t,null,n)};Qe.createRoot=function(e,t){if(!mc(e))throw Error(T(299));var n=!1,r="",i=Rg;return t!=null&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),t=fc(e,1,!1,null,null,n,!1,r,i),e[It]=t.current,ki(e.nodeType===8?e.parentNode:e),new hc(t)};Qe.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(T(188)):(e=Object.keys(e).join(","),Error(T(268,e)));return e=Qh(t),e=e===null?null:e.stateNode,e};Qe.flushSync=function(e){return Vn(e)};Qe.hydrate=function(e,t,n){if(!Bs(t))throw Error(T(200));return Us(null,e,t,!0,n)};Qe.hydrateRoot=function(e,t,n){if(!mc(e))throw Error(T(405));var r=n!=null&&n.hydratedSources||null,i=!1,o="",s=Rg;if(n!=null&&(n.unstable_strictMode===!0&&(i=!0),n.identifierPrefix!==void 0&&(o=n.identifierPrefix),n.onRecoverableError!==void 0&&(s=n.onRecoverableError)),t=Tg(t,null,e,1,n??null,i,!1,o,s),e[It]=t.current,ki(e),r)for(e=0;e<r.length;e++)n=r[e],i=n._getVersion,i=i(n._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[n,i]:t.mutableSourceEagerHydrationData.push(n,i);return new Vs(t)};Qe.render=function(e,t,n){if(!Bs(t))throw Error(T(200));return Us(null,e,t,!1,n)};Qe.unmountComponentAtNode=function(e){if(!Bs(e))throw Error(T(40));return e._reactRootContainer?(Vn(function(){Us(null,null,e,!1,function(){e._reactRootContainer=null,e[It]=null})}),!0):!1};Qe.unstable_batchedUpdates=lc;Qe.unstable_renderSubtreeIntoContainer=function(e,t,n,r){if(!Bs(n))throw Error(T(200));if(e==null||e._reactInternals===void 0)throw Error(T(38));return Us(e,t,n,!1,r)};Qe.version="18.3.1-next-f1338f8080-20240426";function Ng(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Ng)}catch(e){console.error(e)}}Ng(),Nh.exports=Qe;var w1=Nh.exports,kf=w1;Za.createRoot=kf.createRoot,Za.hydrateRoot=kf.hydrateRoot;/**
 * @remix-run/router v1.23.2
 *
 * Copyright (c) Remix Software Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE.md file in the root directory of this source tree.
 *
 * @license MIT
 */function Ai(){return Ai=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e},Ai.apply(this,arguments)}var Jt;(function(e){e.Pop="POP",e.Push="PUSH",e.Replace="REPLACE"})(Jt||(Jt={}));const Sf="popstate";function b1(e){e===void 0&&(e={});function t(r,i){let{pathname:o,search:s,hash:a}=r.location;return Kl("",{pathname:o,search:s,hash:a},i.state&&i.state.usr||null,i.state&&i.state.key||"default")}function n(r,i){return typeof i=="string"?i:xs(i)}return S1(t,n,null,e)}function he(e,t){if(e===!1||e===null||typeof e>"u")throw new Error(t)}function gc(e,t){if(!e){typeof console<"u"&&console.warn(t);try{throw new Error(t)}catch{}}}function k1(){return Math.random().toString(36).substr(2,8)}function jf(e,t){return{usr:e.state,key:e.key,idx:t}}function Kl(e,t,n,r){return n===void 0&&(n=null),Ai({pathname:typeof e=="string"?e:e.pathname,search:"",hash:""},typeof t=="string"?Lr(t):t,{state:n,key:t&&t.key||r||k1()})}function xs(e){let{pathname:t="/",search:n="",hash:r=""}=e;return n&&n!=="?"&&(t+=n.charAt(0)==="?"?n:"?"+n),r&&r!=="#"&&(t+=r.charAt(0)==="#"?r:"#"+r),t}function Lr(e){let t={};if(e){let n=e.indexOf("#");n>=0&&(t.hash=e.substr(n),e=e.substr(0,n));let r=e.indexOf("?");r>=0&&(t.search=e.substr(r),e=e.substr(0,r)),e&&(t.pathname=e)}return t}function S1(e,t,n,r){r===void 0&&(r={});let{window:i=document.defaultView,v5Compat:o=!1}=r,s=i.history,a=Jt.Pop,l=null,c=d();c==null&&(c=0,s.replaceState(Ai({},s.state,{idx:c}),""));function d(){return(s.state||{idx:null}).idx}function f(){a=Jt.Pop;let y=d(),h=y==null?null:y-c;c=y,l&&l({action:a,location:x.location,delta:h})}function p(y,h){a=Jt.Push;let m=Kl(x.location,y,h);c=d()+1;let g=jf(m,c),k=x.createHref(m);try{s.pushState(g,"",k)}catch(j){if(j instanceof DOMException&&j.name==="DataCloneError")throw j;i.location.assign(k)}o&&l&&l({action:a,location:x.location,delta:1})}function v(y,h){a=Jt.Replace;let m=Kl(x.location,y,h);c=d();let g=jf(m,c),k=x.createHref(m);s.replaceState(g,"",k),o&&l&&l({action:a,location:x.location,delta:0})}function w(y){let h=i.location.origin!=="null"?i.location.origin:i.location.href,m=typeof y=="string"?y:xs(y);return m=m.replace(/ $/,"%20"),he(h,"No window.location.(origin|href) available to create URL for href: "+m),new URL(m,h)}let x={get action(){return a},get location(){return e(i,s)},listen(y){if(l)throw new Error("A history only accepts one active listener");return i.addEventListener(Sf,f),l=y,()=>{i.removeEventListener(Sf,f),l=null}},createHref(y){return t(i,y)},createURL:w,encodeLocation(y){let h=w(y);return{pathname:h.pathname,search:h.search,hash:h.hash}},push:p,replace:v,go(y){return s.go(y)}};return x}var Ef;(function(e){e.data="data",e.deferred="deferred",e.redirect="redirect",e.error="error"})(Ef||(Ef={}));function j1(e,t,n){return n===void 0&&(n="/"),E1(e,t,n)}function E1(e,t,n,r){let i=typeof t=="string"?Lr(t):t,o=vc(i.pathname||"/",n);if(o==null)return null;let s=Ag(e);C1(s);let a=null;for(let l=0;a==null&&l<s.length;++l){let c=I1(o);a=z1(s[l],c)}return a}function Ag(e,t,n,r){t===void 0&&(t=[]),n===void 0&&(n=[]),r===void 0&&(r="");let i=(o,s,a)=>{let l={relativePath:a===void 0?o.path||"":a,caseSensitive:o.caseSensitive===!0,childrenIndex:s,route:o};l.relativePath.startsWith("/")&&(he(l.relativePath.startsWith(r),'Absolute route path "'+l.relativePath+'" nested under path '+('"'+r+'" is not valid. An absolute child route path ')+"must start with the combined path of all its parent routes."),l.relativePath=l.relativePath.slice(r.length));let c=ln([r,l.relativePath]),d=n.concat(l);o.children&&o.children.length>0&&(he(o.index!==!0,"Index routes must not have child routes. Please remove "+('all child routes from route path "'+c+'".')),Ag(o.children,t,d,c)),!(o.path==null&&!o.index)&&t.push({path:c,score:_1(c,o.index),routesMeta:d})};return e.forEach((o,s)=>{var a;if(o.path===""||!((a=o.path)!=null&&a.includes("?")))i(o,s);else for(let l of Lg(o.path))i(o,s,l)}),t}function Lg(e){let t=e.split("/");if(t.length===0)return[];let[n,...r]=t,i=n.endsWith("?"),o=n.replace(/\?$/,"");if(r.length===0)return i?[o,""]:[o];let s=Lg(r.join("/")),a=[];return a.push(...s.map(l=>l===""?o:[o,l].join("/"))),i&&a.push(...s),a.map(l=>e.startsWith("/")&&l===""?"/":l)}function C1(e){e.sort((t,n)=>t.score!==n.score?n.score-t.score:M1(t.routesMeta.map(r=>r.childrenIndex),n.routesMeta.map(r=>r.childrenIndex)))}const P1=/^:[\w-]+$/,T1=3,R1=2,N1=1,A1=10,L1=-2,Cf=e=>e==="*";function _1(e,t){let n=e.split("/"),r=n.length;return n.some(Cf)&&(r+=L1),t&&(r+=R1),n.filter(i=>!Cf(i)).reduce((i,o)=>i+(P1.test(o)?T1:o===""?N1:A1),r)}function M1(e,t){return e.length===t.length&&e.slice(0,-1).every((r,i)=>r===t[i])?e[e.length-1]-t[t.length-1]:0}function z1(e,t,n){let{routesMeta:r}=e,i={},o="/",s=[];for(let a=0;a<r.length;++a){let l=r[a],c=a===r.length-1,d=o==="/"?t:t.slice(o.length)||"/",f=D1({path:l.relativePath,caseSensitive:l.caseSensitive,end:c},d),p=l.route;if(!f)return null;Object.assign(i,f.params),s.push({params:i,pathname:ln([o,f.pathname]),pathnameBase:$1(ln([o,f.pathnameBase])),route:p}),f.pathnameBase!=="/"&&(o=ln([o,f.pathnameBase]))}return s}function D1(e,t){typeof e=="string"&&(e={path:e,caseSensitive:!1,end:!0});let[n,r]=O1(e.path,e.caseSensitive,e.end),i=t.match(n);if(!i)return null;let o=i[0],s=o.replace(/(.)\/+$/,"$1"),a=i.slice(1);return{params:r.reduce((c,d,f)=>{let{paramName:p,isOptional:v}=d;if(p==="*"){let x=a[f]||"";s=o.slice(0,o.length-x.length).replace(/(.)\/+$/,"$1")}const w=a[f];return v&&!w?c[p]=void 0:c[p]=(w||"").replace(/%2F/g,"/"),c},{}),pathname:o,pathnameBase:s,pattern:e}}function O1(e,t,n){t===void 0&&(t=!1),n===void 0&&(n=!0),gc(e==="*"||!e.endsWith("*")||e.endsWith("/*"),'Route path "'+e+'" will be treated as if it were '+('"'+e.replace(/\*$/,"/*")+'" because the `*` character must ')+"always follow a `/` in the pattern. To get rid of this warning, "+('please change the route path to "'+e.replace(/\*$/,"/*")+'".'));let r=[],i="^"+e.replace(/\/*\*?$/,"").replace(/^\/*/,"/").replace(/[\\.*+^${}|()[\]]/g,"\\$&").replace(/\/:([\w-]+)(\?)?/g,(s,a,l)=>(r.push({paramName:a,isOptional:l!=null}),l?"/?([^\\/]+)?":"/([^\\/]+)"));return e.endsWith("*")?(r.push({paramName:"*"}),i+=e==="*"||e==="/*"?"(.*)$":"(?:\\/(.+)|\\/*)$"):n?i+="\\/*$":e!==""&&e!=="/"&&(i+="(?:(?=\\/|$))"),[new RegExp(i,t?void 0:"i"),r]}function I1(e){try{return e.split("/").map(t=>decodeURIComponent(t).replace(/\//g,"%2F")).join("/")}catch(t){return gc(!1,'The URL path "'+e+'" could not be decoded because it is is a malformed URL segment. This is probably due to a bad percent '+("encoding ("+t+").")),e}}function vc(e,t){if(t==="/")return e;if(!e.toLowerCase().startsWith(t.toLowerCase()))return null;let n=t.endsWith("/")?t.length-1:t.length,r=e.charAt(n);return r&&r!=="/"?null:e.slice(n)||"/"}const F1=/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i,V1=e=>F1.test(e);function B1(e,t){t===void 0&&(t="/");let{pathname:n,search:r="",hash:i=""}=typeof e=="string"?Lr(e):e,o;if(n)if(V1(n))o=n;else{if(n.includes("//")){let s=n;n=n.replace(/\/\/+/g,"/"),gc(!1,"Pathnames cannot have embedded double slashes - normalizing "+(s+" -> "+n))}n.startsWith("/")?o=Pf(n.substring(1),"/"):o=Pf(n,t)}else o=t;return{pathname:o,search:W1(r),hash:H1(i)}}function Pf(e,t){let n=t.replace(/\/+$/,"").split("/");return e.split("/").forEach(i=>{i===".."?n.length>1&&n.pop():i!=="."&&n.push(i)}),n.length>1?n.join("/"):"/"}function Ra(e,t,n,r){return"Cannot include a '"+e+"' character in a manually specified "+("`to."+t+"` field ["+JSON.stringify(r)+"].  Please separate it out to the ")+("`to."+n+"` field. Alternatively you may provide the full path as ")+'a string in <Link to="..."> and the router will parse it for you.'}function U1(e){return e.filter((t,n)=>n===0||t.route.path&&t.route.path.length>0)}function _g(e,t){let n=U1(e);return t?n.map((r,i)=>i===n.length-1?r.pathname:r.pathnameBase):n.map(r=>r.pathnameBase)}function Mg(e,t,n,r){r===void 0&&(r=!1);let i;typeof e=="string"?i=Lr(e):(i=Ai({},e),he(!i.pathname||!i.pathname.includes("?"),Ra("?","pathname","search",i)),he(!i.pathname||!i.pathname.includes("#"),Ra("#","pathname","hash",i)),he(!i.search||!i.search.includes("#"),Ra("#","search","hash",i)));let o=e===""||i.pathname==="",s=o?"/":i.pathname,a;if(s==null)a=n;else{let f=t.length-1;if(!r&&s.startsWith("..")){let p=s.split("/");for(;p[0]==="..";)p.shift(),f-=1;i.pathname=p.join("/")}a=f>=0?t[f]:"/"}let l=B1(i,a),c=s&&s!=="/"&&s.endsWith("/"),d=(o||s===".")&&n.endsWith("/");return!l.pathname.endsWith("/")&&(c||d)&&(l.pathname+="/"),l}const ln=e=>e.join("/").replace(/\/\/+/g,"/"),$1=e=>e.replace(/\/+$/,"").replace(/^\/*/,"/"),W1=e=>!e||e==="?"?"":e.startsWith("?")?e:"?"+e,H1=e=>!e||e==="#"?"":e.startsWith("#")?e:"#"+e;function K1(e){return e!=null&&typeof e.status=="number"&&typeof e.statusText=="string"&&typeof e.internal=="boolean"&&"data"in e}const zg=["post","put","patch","delete"];new Set(zg);const G1=["get",...zg];new Set(G1);/**
 * React Router v6.30.3
 *
 * Copyright (c) Remix Software Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE.md file in the root directory of this source tree.
 *
 * @license MIT
 */function Li(){return Li=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e},Li.apply(this,arguments)}const xc=b.createContext(null),Y1=b.createContext(null),Wn=b.createContext(null),$s=b.createContext(null),Hn=b.createContext({outlet:null,matches:[],isDataRoute:!1}),Dg=b.createContext(null);function X1(e,t){let{relative:n}=t===void 0?{}:t;Ki()||he(!1);let{basename:r,navigator:i}=b.useContext(Wn),{hash:o,pathname:s,search:a}=Ig(e,{relative:n}),l=s;return r!=="/"&&(l=s==="/"?r:ln([r,s])),i.createHref({pathname:l,search:a,hash:o})}function Ki(){return b.useContext($s)!=null}function gn(){return Ki()||he(!1),b.useContext($s).location}function Og(e){b.useContext(Wn).static||b.useLayoutEffect(e)}function vn(){let{isDataRoute:e}=b.useContext(Hn);return e?lw():q1()}function q1(){Ki()||he(!1);let e=b.useContext(xc),{basename:t,future:n,navigator:r}=b.useContext(Wn),{matches:i}=b.useContext(Hn),{pathname:o}=gn(),s=JSON.stringify(_g(i,n.v7_relativeSplatPath)),a=b.useRef(!1);return Og(()=>{a.current=!0}),b.useCallback(function(c,d){if(d===void 0&&(d={}),!a.current)return;if(typeof c=="number"){r.go(c);return}let f=Mg(c,JSON.parse(s),o,d.relative==="path");e==null&&t!=="/"&&(f.pathname=f.pathname==="/"?t:ln([t,f.pathname])),(d.replace?r.replace:r.push)(f,d.state,d)},[t,r,s,o,e])}function Ig(e,t){let{relative:n}=t===void 0?{}:t,{future:r}=b.useContext(Wn),{matches:i}=b.useContext(Hn),{pathname:o}=gn(),s=JSON.stringify(_g(i,r.v7_relativeSplatPath));return b.useMemo(()=>Mg(e,JSON.parse(s),o,n==="path"),[e,s,o,n])}function Q1(e,t){return J1(e,t)}function J1(e,t,n,r){Ki()||he(!1);let{navigator:i}=b.useContext(Wn),{matches:o}=b.useContext(Hn),s=o[o.length-1],a=s?s.params:{};s&&s.pathname;let l=s?s.pathnameBase:"/";s&&s.route;let c=gn(),d;if(t){var f;let y=typeof t=="string"?Lr(t):t;l==="/"||(f=y.pathname)!=null&&f.startsWith(l)||he(!1),d=y}else d=c;let p=d.pathname||"/",v=p;if(l!=="/"){let y=l.replace(/^\//,"").split("/");v="/"+p.replace(/^\//,"").split("/").slice(y.length).join("/")}let w=j1(e,{pathname:v}),x=rw(w&&w.map(y=>Object.assign({},y,{params:Object.assign({},a,y.params),pathname:ln([l,i.encodeLocation?i.encodeLocation(y.pathname).pathname:y.pathname]),pathnameBase:y.pathnameBase==="/"?l:ln([l,i.encodeLocation?i.encodeLocation(y.pathnameBase).pathname:y.pathnameBase])})),o,n,r);return t&&x?b.createElement($s.Provider,{value:{location:Li({pathname:"/",search:"",hash:"",state:null,key:"default"},d),navigationType:Jt.Pop}},x):x}function Z1(){let e=aw(),t=K1(e)?e.status+" "+e.statusText:e instanceof Error?e.message:JSON.stringify(e),n=e instanceof Error?e.stack:null,i={padding:"0.5rem",backgroundColor:"rgba(200,200,200, 0.5)"};return b.createElement(b.Fragment,null,b.createElement("h2",null,"Unexpected Application Error!"),b.createElement("h3",{style:{fontStyle:"italic"}},t),n?b.createElement("pre",{style:i},n):null,null)}const ew=b.createElement(Z1,null);class tw extends b.Component{constructor(t){super(t),this.state={location:t.location,revalidation:t.revalidation,error:t.error}}static getDerivedStateFromError(t){return{error:t}}static getDerivedStateFromProps(t,n){return n.location!==t.location||n.revalidation!=="idle"&&t.revalidation==="idle"?{error:t.error,location:t.location,revalidation:t.revalidation}:{error:t.error!==void 0?t.error:n.error,location:n.location,revalidation:t.revalidation||n.revalidation}}componentDidCatch(t,n){console.error("React Router caught the following error during render",t,n)}render(){return this.state.error!==void 0?b.createElement(Hn.Provider,{value:this.props.routeContext},b.createElement(Dg.Provider,{value:this.state.error,children:this.props.component})):this.props.children}}function nw(e){let{routeContext:t,match:n,children:r}=e,i=b.useContext(xc);return i&&i.static&&i.staticContext&&(n.route.errorElement||n.route.ErrorBoundary)&&(i.staticContext._deepestRenderedBoundaryId=n.route.id),b.createElement(Hn.Provider,{value:t},r)}function rw(e,t,n,r){var i;if(t===void 0&&(t=[]),n===void 0&&(n=null),r===void 0&&(r=null),e==null){var o;if(!n)return null;if(n.errors)e=n.matches;else if((o=r)!=null&&o.v7_partialHydration&&t.length===0&&!n.initialized&&n.matches.length>0)e=n.matches;else return null}let s=e,a=(i=n)==null?void 0:i.errors;if(a!=null){let d=s.findIndex(f=>f.route.id&&(a==null?void 0:a[f.route.id])!==void 0);d>=0||he(!1),s=s.slice(0,Math.min(s.length,d+1))}let l=!1,c=-1;if(n&&r&&r.v7_partialHydration)for(let d=0;d<s.length;d++){let f=s[d];if((f.route.HydrateFallback||f.route.hydrateFallbackElement)&&(c=d),f.route.id){let{loaderData:p,errors:v}=n,w=f.route.loader&&p[f.route.id]===void 0&&(!v||v[f.route.id]===void 0);if(f.route.lazy||w){l=!0,c>=0?s=s.slice(0,c+1):s=[s[0]];break}}}return s.reduceRight((d,f,p)=>{let v,w=!1,x=null,y=null;n&&(v=a&&f.route.id?a[f.route.id]:void 0,x=f.route.errorElement||ew,l&&(c<0&&p===0?(uw("route-fallback"),w=!0,y=null):c===p&&(w=!0,y=f.route.hydrateFallbackElement||null)));let h=t.concat(s.slice(0,p+1)),m=()=>{let g;return v?g=x:w?g=y:f.route.Component?g=b.createElement(f.route.Component,null):f.route.element?g=f.route.element:g=d,b.createElement(nw,{match:f,routeContext:{outlet:d,matches:h,isDataRoute:n!=null},children:g})};return n&&(f.route.ErrorBoundary||f.route.errorElement||p===0)?b.createElement(tw,{location:n.location,revalidation:n.revalidation,component:x,error:v,children:m(),routeContext:{outlet:null,matches:h,isDataRoute:!0}}):m()},null)}var Fg=function(e){return e.UseBlocker="useBlocker",e.UseRevalidator="useRevalidator",e.UseNavigateStable="useNavigate",e}(Fg||{}),Vg=function(e){return e.UseBlocker="useBlocker",e.UseLoaderData="useLoaderData",e.UseActionData="useActionData",e.UseRouteError="useRouteError",e.UseNavigation="useNavigation",e.UseRouteLoaderData="useRouteLoaderData",e.UseMatches="useMatches",e.UseRevalidator="useRevalidator",e.UseNavigateStable="useNavigate",e.UseRouteId="useRouteId",e}(Vg||{});function iw(e){let t=b.useContext(xc);return t||he(!1),t}function ow(e){let t=b.useContext(Y1);return t||he(!1),t}function sw(e){let t=b.useContext(Hn);return t||he(!1),t}function Bg(e){let t=sw(),n=t.matches[t.matches.length-1];return n.route.id||he(!1),n.route.id}function aw(){var e;let t=b.useContext(Dg),n=ow(),r=Bg();return t!==void 0?t:(e=n.errors)==null?void 0:e[r]}function lw(){let{router:e}=iw(Fg.UseNavigateStable),t=Bg(Vg.UseNavigateStable),n=b.useRef(!1);return Og(()=>{n.current=!0}),b.useCallback(function(i,o){o===void 0&&(o={}),n.current&&(typeof i=="number"?e.navigate(i):e.navigate(i,Li({fromRouteId:t},o)))},[e,t])}const Tf={};function uw(e,t,n){Tf[e]||(Tf[e]=!0)}function cw(e,t){e==null||e.v7_startTransition,e==null||e.v7_relativeSplatPath}function bt(e){he(!1)}function dw(e){let{basename:t="/",children:n=null,location:r,navigationType:i=Jt.Pop,navigator:o,static:s=!1,future:a}=e;Ki()&&he(!1);let l=t.replace(/^\/*/,"/"),c=b.useMemo(()=>({basename:l,navigator:o,static:s,future:Li({v7_relativeSplatPath:!1},a)}),[l,a,o,s]);typeof r=="string"&&(r=Lr(r));let{pathname:d="/",search:f="",hash:p="",state:v=null,key:w="default"}=r,x=b.useMemo(()=>{let y=vc(d,l);return y==null?null:{location:{pathname:y,search:f,hash:p,state:v,key:w},navigationType:i}},[l,d,f,p,v,w,i]);return x==null?null:b.createElement(Wn.Provider,{value:c},b.createElement($s.Provider,{children:n,value:x}))}function fw(e){let{children:t,location:n}=e;return Q1(Gl(t),n)}new Promise(()=>{});function Gl(e,t){t===void 0&&(t=[]);let n=[];return b.Children.forEach(e,(r,i)=>{if(!b.isValidElement(r))return;let o=[...t,i];if(r.type===b.Fragment){n.push.apply(n,Gl(r.props.children,o));return}r.type!==bt&&he(!1),!r.props.index||!r.props.children||he(!1);let s={id:r.props.id||o.join("-"),caseSensitive:r.props.caseSensitive,element:r.props.element,Component:r.props.Component,index:r.props.index,path:r.props.path,loader:r.props.loader,action:r.props.action,errorElement:r.props.errorElement,ErrorBoundary:r.props.ErrorBoundary,hasErrorBoundary:r.props.ErrorBoundary!=null||r.props.errorElement!=null,shouldRevalidate:r.props.shouldRevalidate,handle:r.props.handle,lazy:r.props.lazy};r.props.children&&(s.children=Gl(r.props.children,o)),n.push(s)}),n}/**
 * React Router DOM v6.30.3
 *
 * Copyright (c) Remix Software Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE.md file in the root directory of this source tree.
 *
 * @license MIT
 */function Yl(){return Yl=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e},Yl.apply(this,arguments)}function pw(e,t){if(e==null)return{};var n={},r=Object.keys(e),i,o;for(o=0;o<r.length;o++)i=r[o],!(t.indexOf(i)>=0)&&(n[i]=e[i]);return n}function hw(e){return!!(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)}function mw(e,t){return e.button===0&&(!t||t==="_self")&&!hw(e)}function Xl(e){return e===void 0&&(e=""),new URLSearchParams(typeof e=="string"||Array.isArray(e)||e instanceof URLSearchParams?e:Object.keys(e).reduce((t,n)=>{let r=e[n];return t.concat(Array.isArray(r)?r.map(i=>[n,i]):[[n,r]])},[]))}function gw(e,t){let n=Xl(e);return t&&t.forEach((r,i)=>{n.has(i)||t.getAll(i).forEach(o=>{n.append(i,o)})}),n}const vw=["onClick","relative","reloadDocument","replace","state","target","to","preventScrollReset","viewTransition"],xw="6";try{window.__reactRouterVersion=xw}catch{}const yw="startTransition",Rf=ux[yw];function ww(e){let{basename:t,children:n,future:r,window:i}=e,o=b.useRef();o.current==null&&(o.current=b1({window:i,v5Compat:!0}));let s=o.current,[a,l]=b.useState({action:s.action,location:s.location}),{v7_startTransition:c}=r||{},d=b.useCallback(f=>{c&&Rf?Rf(()=>l(f)):l(f)},[l,c]);return b.useLayoutEffect(()=>s.listen(d),[s,d]),b.useEffect(()=>cw(r),[r]),b.createElement(dw,{basename:t,children:n,location:a.location,navigationType:a.action,navigator:s,future:r})}const bw=typeof window<"u"&&typeof window.document<"u"&&typeof window.document.createElement<"u",kw=/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i,Na=b.forwardRef(function(t,n){let{onClick:r,relative:i,reloadDocument:o,replace:s,state:a,target:l,to:c,preventScrollReset:d,viewTransition:f}=t,p=pw(t,vw),{basename:v}=b.useContext(Wn),w,x=!1;if(typeof c=="string"&&kw.test(c)&&(w=c,bw))try{let g=new URL(window.location.href),k=c.startsWith("//")?new URL(g.protocol+c):new URL(c),j=vc(k.pathname,v);k.origin===g.origin&&j!=null?c=j+k.search+k.hash:x=!0}catch{}let y=X1(c,{relative:i}),h=Sw(c,{replace:s,state:a,target:l,preventScrollReset:d,relative:i,viewTransition:f});function m(g){r&&r(g),g.defaultPrevented||h(g)}return b.createElement("a",Yl({},p,{href:w||y,onClick:x||o?r:m,ref:n,target:l}))});var Nf;(function(e){e.UseScrollRestoration="useScrollRestoration",e.UseSubmit="useSubmit",e.UseSubmitFetcher="useSubmitFetcher",e.UseFetcher="useFetcher",e.useViewTransitionState="useViewTransitionState"})(Nf||(Nf={}));var Af;(function(e){e.UseFetcher="useFetcher",e.UseFetchers="useFetchers",e.UseScrollRestoration="useScrollRestoration"})(Af||(Af={}));function Sw(e,t){let{target:n,replace:r,state:i,preventScrollReset:o,relative:s,viewTransition:a}=t===void 0?{}:t,l=vn(),c=gn(),d=Ig(e,{relative:s});return b.useCallback(f=>{if(mw(f,n)){f.preventDefault();let p=r!==void 0?r:xs(c)===xs(d);l(e,{replace:p,state:i,preventScrollReset:o,relative:s,viewTransition:a})}},[c,l,d,r,i,n,e,o,s,a])}function Ug(e){let t=b.useRef(Xl(e)),n=b.useRef(!1),r=gn(),i=b.useMemo(()=>gw(r.search,n.current?null:t.current),[r.search]),o=vn(),s=b.useCallback((a,l)=>{const c=Xl(typeof a=="function"?a(i):a);n.current=!0,o("?"+c,l)},[o,i]);return[i,s]}const jw={home:{gu:"હોમ",en:"Home"},login:{gu:"લૉગિન",en:"Login"},register:{gu:"નોંધણી",en:"Register"},results:{gu:"પરિણામ",en:"Results"},schemes:{gu:"ઓફર્સ",en:"Offers"},contact:{gu:"સંપર્ક",en:"Contact"},langToggle:{gu:"EN",en:"GU"},tagline:{gu:"જમો અને જીતો....ખરીદો અને જીતો.....",en:"Prizes are Guaranteed... Again and Again!"},joinNow:{gu:"હવે જોડાઓ",en:"Join Now"},viewResults:{gu:"પરિણામ જુઓ",en:"View Results"},totalPrizes:{gu:"કુલ ઇનામ",en:"Total Prizes"},members:{gu:"સભ્યો",en:"Members"},currentPart:{gu:"Live",en:"Live"},loading:{gu:"લોડ થઈ રહ્યું છે...",en:"Loading..."},noImages:{gu:"કોઈ છબી ઉપલબ્ધ નથી",en:"No images available"},securePayment:{gu:"સુરક્ષિત પેમેન્ટ",en:"Secure Payment"},instantResults:{gu:"તરત રિઝલ્ટ",en:"Instant Results"},trusted:{gu:"100% વિશ્વાસ",en:"100% Trusted"},part:{gu:"ભાગ",en:"Part"},info:{gu:"માહિતી",en:"Info"},result:{gu:"પરિણામ",en:"Result"},offersBadge:{gu:"ઓફર્સ",en:"OFFERS"},megaOffers:{gu:"મેગા ઓફર્સ",en:"Mega Offers"},loadError:{gu:"ડેટા લોડ કરવામાં ભૂલ: ",en:"Failed to load: "},retry:{gu:"ફરી પ્રયાસ કરો",en:"Retry"},noOffers:{gu:"કોઈ ઓફર મળી નથી",en:"No offers found"},contactUs:{gu:"સંપર્ક કરો",en:"Contact Us"},contactSub:{gu:"અમારો સંપર્ક કરો — અમે મદદ કરવા સદૈવ તૈયાર છીએ",en:"Reach out to us — we are always here to help"},contactBadge:{gu:"સંપર્ક",en:"CONTACT US"},name:{gu:"નામ",en:"Name"},namePlaceholder:{gu:"તમારું નામ દાખલ કરો",en:"Enter your name"},mobile:{gu:"મોબાઇલ નંબર",en:"Mobile Number"},mobilePlaceholder:{gu:"10 અંકનો નંબર",en:"10-digit mobile number"},userId:{gu:"યુઝર ID",en:"User ID"},userIdPlaceholder:{gu:"યુઝર ID દાખલ કરો",en:"Enter User ID"},schemeOptional:{gu:"સ્કીમ (વૈકલ્પિક)",en:"Scheme (Optional)"},selectScheme:{gu:"— સ્કીમ પસંદ કરો —",en:"— Select Scheme —"},subject:{gu:"વિષય",en:"Subject"},subjectPlaceholder:{gu:"સંદેશ વિષય દાખલ કરો",en:"Enter message subject"},message:{gu:"સંદેશ",en:"Message"},messagePlaceholder:{gu:"તમારો સંદેશ અહીં લખો...",en:"Write your message here..."},send:{gu:"સંદેશ મોકલો",en:"Send Message"},sending:{gu:"મોકલી રહ્યા છીએ...",en:"Sending..."},nameRequired:{gu:"કૃપા કરી નામ દાખલ કરો",en:"Please enter your name"},mobileInvalid:{gu:"કૃપા કરી માન્ય 10 અંકનો મોબાઇલ નંબર દાખલ કરો",en:"Please enter a valid 10-digit mobile number"},subjectRequired:{gu:"કૃપા કરી વિષય દાખલ કરો",en:"Please enter a subject"},messageRequired:{gu:"કૃપા કરી સંદેશ દાખલ કરો",en:"Please enter your message"},successMessage:{gu:"તમારો સંદેશ સફળતાપૂર્વક મોકલાઈ ગયો!",en:"Your message has been sent successfully!"},errorFallback:{gu:"કંઈક ખોટું થયું. કૃપા કરી ફરી પ્રયાસ કરો.",en:"Something went wrong. Please try again."},stat1Label:{gu:"કુલ ઇનામ",en:"Total Prizes"},stat2Label:{gu:"ઓફર ભાગ",en:"Offer Parts"},stat3Label:{gu:"ગેરંટી",en:"Guarantee"},stat4Label:{gu:"ઇનામ",en:"Prize"},howItWorks:{gu:"કેવી રીતે ભાગ લેવો?",en:"How it Works"},step1:{gu:"નોંધણી કરો",en:"Register"},step1Desc:{gu:"ઓફરમાં ભાગ લઈ નોંધણી કરો",en:"Register to participate in offer"},step2:{gu:"ટિકિટ ખરીદો",en:"Buy Ticket"},step2Desc:{gu:"ભાગ લઈ ટિકિટ ખરીદો",en:"Buy your ticket to participate"},step3:{gu:"ઇનામ જીતો",en:"Win Prize"},step3Desc:{gu:"ભાગ્ય અજમાવો અને ઇનામ જીતો",en:"Try your luck and win prizes"},loginTitle:{gu:"લૉગિન",en:"Login"},password:{gu:"પાસવર્ડ",en:"Password"},forgotPassword:{gu:"પાસવર્ડ ભૂલ્યા?",en:"Forgot Password?"},noAccount:{gu:"ખાતું નથી?",en:"No account?"},signUp:{gu:"સાઇન અપ",en:"Sign Up"},enterEmailError:{gu:"કૃપા કરીને તમારું ઇમેઇલ દાખલ કરો",en:"Please enter your email"},noAccountFound:{gu:"કોઈ ખાતું મળ્યું નથી. કૃપા કરીને પહેલા નોંધણી કરો.",en:"No account found. Please register first."},otpSent:{gu:"ઓટીપી સફળતાપૂર્વક મોકલવામાં આવ્યો!",en:"OTP sent successfully!"},verifying:{gu:"ચકાસી રહ્યા છીએ...",en:"Verifying..."},createAccount:{gu:"ખાતું બનાવો",en:"Create Account"},resultSoon:{gu:"નું પરિણામ ટૂંક સમયમાં આવશે",en:"coming soon"},enterValidMobile:{gu:"કૃપા કરી સાચો મોબાઈલ નંબર નાખો",en:"Please enter a valid mobile number"},selectRoundPlaceholder:{gu:"રાઉન્ડ પસંદ કરો...",en:"Select round..."},enterMobileLabel:{gu:"તમારો મોબાઈલ નંબર નાખો અને સબમીટ કરો",en:"Enter your mobile number and submit"},enterMobilePlaceholder:{gu:"મોબાઈલ નંબર નાખો...",en:"Enter mobile number..."},submitBtn:{gu:"સબમીટ",en:"Submit"},footerDesc:{gu:"પ્રમાણિક અને પારદર્શક સમયબદ્ધ અને સુવિધા જૂની અને જાણીતી ...",en:"Another name for trust is Honest Group. With over 45 successful offers..."},quickLinks:{gu:"ઝડપી લિંક્સ",en:"Quick Links"},allRights:{gu:"બધા હકો આરક્ષિત",en:"All rights reserved"},clickForInfo:{gu:"માહિતી માટે ક્લિક કરો",en:"Click for Info"},clickForResult:{gu:"પરિણામ માટે ક્લિક કરો",en:"Click for Result"},contactTitle:{gu:"અમારો સંપર્ક",en:"Contact Us"},address:{gu:"સરનામું",en:"Address"},phone:{gu:"ફોન",en:"Phone"},contactInfo:{gu:"સંપર્ક માહિતી",en:"Contact Information"},registrationNo:{gu:"નોંધણી",en:"Registration"},whatsappGroup:{gu:"WhatsApp ગ્રૂપ",en:"WhatsApp Group"},whatsappDesc:{gu:"અમારા WhatsApp ગ્રૂપમાં જોડાઓ અને લાઈવ અપડેટ મેળવો",en:"Join our WhatsApp group and get live updates"},memberDetails:{gu:"સભ્ય વિગતો",en:"Member Details"},totalDraws:{gu:"કુલ ગીફ્ટ રાઉન્ડ",en:"Total Gift Rounds"},paid:{gu:"ચૂકવેલ",en:"Paid"},pending:{gu:"બાકી",en:"Pending"},wins:{gu:"જીત",en:"Wins"},drawPaymentStatus:{gu:"ગીફ્ટ રાઉન્ડ પેમેન્ટ સ્ટેટસ",en:"Gift Round Payment Status"},amount:{gu:"રકમ",en:"Amount"},status:{gu:"સ્થિતિ",en:"Status"},markedBy:{gu:"નોંધાવનાર",en:"Marked By"},view:{gu:"જુઓ",en:"VIEW"},close:{gu:"બંધ કરો",en:"Close"},winningPrizes:{gu:"જીતેલા પુરસ્કાર",en:"Winning Prizes"},prizesWon:{gu:"પુરસ્કાર જીત્યા",en:"prizes won"},draw:{gu:"ગીફ્ટ રાઉન્ડ",en:"Gift Round"},failed:{gu:"નિષ્ફળ",en:"Failed"},noMemberFound:{gu:"આ મોબાઈલ નંબર સાથે કોઈ સભ્ય મળ્યો નથી",en:"No member found with this mobile number"},checkMobile:{gu:"કૃપા કરીને યોગ્ય મોબાઈલ નંબર દાખલ કરો.",en:"Please check the mobile number."},goBack:{gu:"પાછા જાઓ",en:"Go Back"},memberInfo:{gu:"સભ્ય માહિતી",en:"Member Info"},resultsBadge:{gu:"પરિણામ",en:"RESULTS"},resultsSub:{gu:"તમારું રિઝલ્ટ તપાસો અથવા સભ્ય માહિતી જુઓ",en:"Check your result or view member info"},checkResult:{gu:"રિઝલ્ટ તપાસો",en:"Check Result"},offerLabel:{gu:"ઓફર",en:"Offer"},selectOffer:{gu:"ઓફર પસંદ કરો...",en:"Select offer..."},roundLabel:{gu:"રાઉન્ડ",en:"Round"},noRounds:{gu:"રાઉન્ડ નથી",en:"No rounds"},searching:{gu:"શોધી રહ્યા છે...",en:"Searching..."},searchMember:{gu:"સભ્ય શોધો",en:"Search Member"},selectOfferRound:{gu:"કૃપા કરી ઓફર અને રાઉન્ડ પસંદ કરો",en:"Please select offer and round"},drawNotDeclared:{gu:"આ રાઉન્ડ માટે હજુ ગીફ્ટ રાઉન્ડ જાહેર થયો નથી",en:"Gift Round not declared for this round yet"},noWinnersDeclared:{gu:"રાઉન્ડ {round} માટે હજુ વિજેતા જાહેર થયા નથી",en:"No winners declared yet for Round {round}"},failedToLoad:{gu:"ડેટા લોડ કરવામાં ભૂલ",en:"Failed to load results"},back:{gu:"પાછા",en:"Back"},round:{gu:"રાઉન્ડ",en:"Round"},winners:{gu:"વિજેતા",en:"winners"},searchTicketPlaceholder:{gu:"ટિકિટ નંબર શોધો...",en:"Search by ticket number..."},searchTicketAria:{gu:"ટિકિટ નંબર શોધો",en:"Search ticket number"},noResultsFound:{gu:"કોઈ પરિણામ મળ્યું નથી",en:"No results found"},rank:{gu:"ક્રમ",en:"Rank"},ticketNo:{gu:"ટિકિટ નંબર",en:"Ticket No."},prize:{gu:"ઇનામ",en:"Prize"},of:{gu:"માંથી",en:"of"},noDataAvailable:{gu:"કોઈ ડેટા ઉપલબ્ધ નથી",en:"No data available"},ourNumbers:{gu:"અમારા આંકડા",en:"OUR NUMBERS"},ourAchievements:{gu:"આપણી સિદ્ધિઓ",en:"Our Achievements"},achievementsDesc:{gu:"45 ભાગની સફળ યાત્રામાં હજારો પરિવારોના સ્વપ્ન સાકાર થયા",en:"Across 45 successful parts, thousands of families saw their dreams come true"},winnersSay:{gu:"વિજેતાઓના અનુભવ",en:"WINNERS SAY"},winnerStories:{gu:"વિજેતાઓના અનુભવ",en:"Winner Stories"},winnerStoriesDesc:{gu:"સ્વપ્ન જોવાવાળા, ભાગ લેવાવાળા, અને ઇનામ જીતવાવાળા — તેઓ શું કહે છે",en:"Those who dared to dream, participated, and won — hear what they say"}},$g=b.createContext({lang:"gu",setLang:()=>{},t:e=>e});function Ew({children:e}){const[t,n]=b.useState("gu"),r=(i,o)=>{var a;let s=((a=jw[i])==null?void 0:a[t])||i;return o&&Object.entries(o).forEach(([l,c])=>{s=s.replace(`{${l}}`,String(c))}),s};return u.jsx($g.Provider,{value:{lang:t,setLang:n,t:r},children:e})}function Ze(){return b.useContext($g)}function Wg(e,t){return function(){return e.apply(t,arguments)}}const{toString:Cw}=Object.prototype,{getPrototypeOf:Ws}=Object,{iterator:Hs,toStringTag:Hg}=Symbol,Ks=(e=>t=>{const n=Cw.call(t);return e[n]||(e[n]=n.slice(8,-1).toLowerCase())})(Object.create(null)),yt=e=>(e=e.toLowerCase(),t=>Ks(t)===e),Gs=e=>t=>typeof t===e,{isArray:_r}=Array,Er=Gs("undefined");function Gi(e){return e!==null&&!Er(e)&&e.constructor!==null&&!Er(e.constructor)&&We(e.constructor.isBuffer)&&e.constructor.isBuffer(e)}const Kg=yt("ArrayBuffer");function Pw(e){let t;return typeof ArrayBuffer<"u"&&ArrayBuffer.isView?t=ArrayBuffer.isView(e):t=e&&e.buffer&&Kg(e.buffer),t}const Tw=Gs("string"),We=Gs("function"),Gg=Gs("number"),Yi=e=>e!==null&&typeof e=="object",Rw=e=>e===!0||e===!1,Uo=e=>{if(Ks(e)!=="object")return!1;const t=Ws(e);return(t===null||t===Object.prototype||Object.getPrototypeOf(t)===null)&&!(Hg in e)&&!(Hs in e)},Nw=e=>{if(!Yi(e)||Gi(e))return!1;try{return Object.keys(e).length===0&&Object.getPrototypeOf(e)===Object.prototype}catch{return!1}},Aw=yt("Date"),Lw=yt("File"),_w=e=>!!(e&&typeof e.uri<"u"),Mw=e=>e&&typeof e.getParts<"u",zw=yt("Blob"),Dw=yt("FileList"),Ow=e=>Yi(e)&&We(e.pipe);function Iw(){return typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}}const Lf=Iw(),_f=typeof Lf.FormData<"u"?Lf.FormData:void 0,Fw=e=>{if(!e)return!1;if(_f&&e instanceof _f)return!0;const t=Ws(e);if(!t||t===Object.prototype||!We(e.append))return!1;const n=Ks(e);return n==="formdata"||n==="object"&&We(e.toString)&&e.toString()==="[object FormData]"},Vw=yt("URLSearchParams"),[Bw,Uw,$w,Ww]=["ReadableStream","Request","Response","Headers"].map(yt),Hw=e=>e.trim?e.trim():e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g,"");function Xi(e,t,{allOwnKeys:n=!1}={}){if(e===null||typeof e>"u")return;let r,i;if(typeof e!="object"&&(e=[e]),_r(e))for(r=0,i=e.length;r<i;r++)t.call(null,e[r],r,e);else{if(Gi(e))return;const o=n?Object.getOwnPropertyNames(e):Object.keys(e),s=o.length;let a;for(r=0;r<s;r++)a=o[r],t.call(null,e[a],a,e)}}function Yg(e,t){if(Gi(e))return null;t=t.toLowerCase();const n=Object.keys(e);let r=n.length,i;for(;r-- >0;)if(i=n[r],t===i.toLowerCase())return i;return null}const Nn=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:global,Xg=e=>!Er(e)&&e!==Nn;function ql(...e){const{caseless:t,skipUndefined:n}=Xg(this)&&this||{},r={},i=(o,s)=>{if(s==="__proto__"||s==="constructor"||s==="prototype")return;const a=t&&Yg(r,s)||s,l=Ql(r,a)?r[a]:void 0;Uo(l)&&Uo(o)?r[a]=ql(l,o):Uo(o)?r[a]=ql({},o):_r(o)?r[a]=o.slice():(!n||!Er(o))&&(r[a]=o)};for(let o=0,s=e.length;o<s;o++)e[o]&&Xi(e[o],i);return r}const Kw=(e,t,n,{allOwnKeys:r}={})=>(Xi(t,(i,o)=>{n&&We(i)?Object.defineProperty(e,o,{__proto__:null,value:Wg(i,n),writable:!0,enumerable:!0,configurable:!0}):Object.defineProperty(e,o,{__proto__:null,value:i,writable:!0,enumerable:!0,configurable:!0})},{allOwnKeys:r}),e),Gw=e=>(e.charCodeAt(0)===65279&&(e=e.slice(1)),e),Yw=(e,t,n,r)=>{e.prototype=Object.create(t.prototype,r),Object.defineProperty(e.prototype,"constructor",{__proto__:null,value:e,writable:!0,enumerable:!1,configurable:!0}),Object.defineProperty(e,"super",{__proto__:null,value:t.prototype}),n&&Object.assign(e.prototype,n)},Xw=(e,t,n,r)=>{let i,o,s;const a={};if(t=t||{},e==null)return t;do{for(i=Object.getOwnPropertyNames(e),o=i.length;o-- >0;)s=i[o],(!r||r(s,e,t))&&!a[s]&&(t[s]=e[s],a[s]=!0);e=n!==!1&&Ws(e)}while(e&&(!n||n(e,t))&&e!==Object.prototype);return t},qw=(e,t,n)=>{e=String(e),(n===void 0||n>e.length)&&(n=e.length),n-=t.length;const r=e.indexOf(t,n);return r!==-1&&r===n},Qw=e=>{if(!e)return null;if(_r(e))return e;let t=e.length;if(!Gg(t))return null;const n=new Array(t);for(;t-- >0;)n[t]=e[t];return n},Jw=(e=>t=>e&&t instanceof e)(typeof Uint8Array<"u"&&Ws(Uint8Array)),Zw=(e,t)=>{const r=(e&&e[Hs]).call(e);let i;for(;(i=r.next())&&!i.done;){const o=i.value;t.call(e,o[0],o[1])}},eb=(e,t)=>{let n;const r=[];for(;(n=e.exec(t))!==null;)r.push(n);return r},tb=yt("HTMLFormElement"),nb=e=>e.toLowerCase().replace(/[-_\s]([a-z\d])(\w*)/g,function(n,r,i){return r.toUpperCase()+i}),Ql=(({hasOwnProperty:e})=>(t,n)=>e.call(t,n))(Object.prototype),rb=yt("RegExp"),qg=(e,t)=>{const n=Object.getOwnPropertyDescriptors(e),r={};Xi(n,(i,o)=>{let s;(s=t(i,o,e))!==!1&&(r[o]=s||i)}),Object.defineProperties(e,r)},ib=e=>{qg(e,(t,n)=>{if(We(e)&&["arguments","caller","callee"].includes(n))return!1;const r=e[n];if(We(r)){if(t.enumerable=!1,"writable"in t){t.writable=!1;return}t.set||(t.set=()=>{throw Error("Can not rewrite read-only method '"+n+"'")})}})},ob=(e,t)=>{const n={},r=i=>{i.forEach(o=>{n[o]=!0})};return _r(e)?r(e):r(String(e).split(t)),n},sb=()=>{},ab=(e,t)=>e!=null&&Number.isFinite(e=+e)?e:t;function lb(e){return!!(e&&We(e.append)&&e[Hg]==="FormData"&&e[Hs])}const ub=e=>{const t=new WeakSet,n=r=>{if(Yi(r)){if(t.has(r))return;if(Gi(r))return r;if(!("toJSON"in r)){t.add(r);const i=_r(r)?[]:{};return Xi(r,(o,s)=>{const a=n(o);!Er(a)&&(i[s]=a)}),t.delete(r),i}}return r};return n(e)},cb=yt("AsyncFunction"),db=e=>e&&(Yi(e)||We(e))&&We(e.then)&&We(e.catch),Qg=((e,t)=>e?setImmediate:t?((n,r)=>(Nn.addEventListener("message",({source:i,data:o})=>{i===Nn&&o===n&&r.length&&r.shift()()},!1),i=>{r.push(i),Nn.postMessage(n,"*")}))(`axios@${Math.random()}`,[]):n=>setTimeout(n))(typeof setImmediate=="function",We(Nn.postMessage)),fb=typeof queueMicrotask<"u"?queueMicrotask.bind(Nn):typeof process<"u"&&process.nextTick||Qg,pb=e=>e!=null&&We(e[Hs]),E={isArray:_r,isArrayBuffer:Kg,isBuffer:Gi,isFormData:Fw,isArrayBufferView:Pw,isString:Tw,isNumber:Gg,isBoolean:Rw,isObject:Yi,isPlainObject:Uo,isEmptyObject:Nw,isReadableStream:Bw,isRequest:Uw,isResponse:$w,isHeaders:Ww,isUndefined:Er,isDate:Aw,isFile:Lw,isReactNativeBlob:_w,isReactNative:Mw,isBlob:zw,isRegExp:rb,isFunction:We,isStream:Ow,isURLSearchParams:Vw,isTypedArray:Jw,isFileList:Dw,forEach:Xi,merge:ql,extend:Kw,trim:Hw,stripBOM:Gw,inherits:Yw,toFlatObject:Xw,kindOf:Ks,kindOfTest:yt,endsWith:qw,toArray:Qw,forEachEntry:Zw,matchAll:eb,isHTMLForm:tb,hasOwnProperty:Ql,hasOwnProp:Ql,reduceDescriptors:qg,freezeMethods:ib,toObjectSet:ob,toCamelCase:nb,noop:sb,toFiniteNumber:ab,findKey:Yg,global:Nn,isContextDefined:Xg,isSpecCompliantForm:lb,toJSONObject:ub,isAsyncFn:cb,isThenable:db,setImmediate:Qg,asap:fb,isIterable:pb},hb=E.toObjectSet(["age","authorization","content-length","content-type","etag","expires","from","host","if-modified-since","if-unmodified-since","last-modified","location","max-forwards","proxy-authorization","referer","retry-after","user-agent"]),mb=e=>{const t={};let n,r,i;return e&&e.split(`
`).forEach(function(s){i=s.indexOf(":"),n=s.substring(0,i).trim().toLowerCase(),r=s.substring(i+1).trim(),!(!n||t[n]&&hb[n])&&(n==="set-cookie"?t[n]?t[n].push(r):t[n]=[r]:t[n]=t[n]?t[n]+", "+r:r)}),t};function gb(e){let t=0,n=e.length;for(;t<n;){const r=e.charCodeAt(t);if(r!==9&&r!==32)break;t+=1}for(;n>t;){const r=e.charCodeAt(n-1);if(r!==9&&r!==32)break;n-=1}return t===0&&n===e.length?e:e.slice(t,n)}const vb=new RegExp("[\\u0000-\\u0008\\u000a-\\u001f\\u007f]+","g"),xb=new RegExp("[^\\u0009\\u0020-\\u007e\\u0080-\\u00ff]+","g");function yc(e,t){return E.isArray(e)?e.map(n=>yc(n,t)):gb(String(e).replace(t,""))}const yb=e=>yc(e,vb),wb=e=>yc(e,xb);function Jg(e){const t=Object.create(null);return E.forEach(e.toJSON(),(n,r)=>{t[r]=wb(n)}),t}const Mf=Symbol("internals");function Hr(e){return e&&String(e).trim().toLowerCase()}function $o(e){return e===!1||e==null?e:E.isArray(e)?e.map($o):yb(String(e))}function bb(e){const t=Object.create(null),n=/([^\s,;=]+)\s*(?:=\s*([^,;]+))?/g;let r;for(;r=n.exec(e);)t[r[1]]=r[2];return t}const kb=e=>/^[-_a-zA-Z0-9^`|~,!#$%&'*+.]+$/.test(e.trim());function Aa(e,t,n,r,i){if(E.isFunction(r))return r.call(this,t,n);if(i&&(t=n),!!E.isString(t)){if(E.isString(r))return t.indexOf(r)!==-1;if(E.isRegExp(r))return r.test(t)}}function Sb(e){return e.trim().toLowerCase().replace(/([a-z\d])(\w*)/g,(t,n,r)=>n.toUpperCase()+r)}function jb(e,t){const n=E.toCamelCase(" "+t);["get","set","has"].forEach(r=>{Object.defineProperty(e,r+n,{__proto__:null,value:function(i,o,s){return this[r].call(this,t,i,o,s)},configurable:!0})})}let ze=class{constructor(t){t&&this.set(t)}set(t,n,r){const i=this;function o(a,l,c){const d=Hr(l);if(!d)throw new Error("header name must be a non-empty string");const f=E.findKey(i,d);(!f||i[f]===void 0||c===!0||c===void 0&&i[f]!==!1)&&(i[f||l]=$o(a))}const s=(a,l)=>E.forEach(a,(c,d)=>o(c,d,l));if(E.isPlainObject(t)||t instanceof this.constructor)s(t,n);else if(E.isString(t)&&(t=t.trim())&&!kb(t))s(mb(t),n);else if(E.isObject(t)&&E.isIterable(t)){let a={},l,c;for(const d of t){if(!E.isArray(d))throw TypeError("Object iterator must return a key-value pair");a[c=d[0]]=(l=a[c])?E.isArray(l)?[...l,d[1]]:[l,d[1]]:d[1]}s(a,n)}else t!=null&&o(n,t,r);return this}get(t,n){if(t=Hr(t),t){const r=E.findKey(this,t);if(r){const i=this[r];if(!n)return i;if(n===!0)return bb(i);if(E.isFunction(n))return n.call(this,i,r);if(E.isRegExp(n))return n.exec(i);throw new TypeError("parser must be boolean|regexp|function")}}}has(t,n){if(t=Hr(t),t){const r=E.findKey(this,t);return!!(r&&this[r]!==void 0&&(!n||Aa(this,this[r],r,n)))}return!1}delete(t,n){const r=this;let i=!1;function o(s){if(s=Hr(s),s){const a=E.findKey(r,s);a&&(!n||Aa(r,r[a],a,n))&&(delete r[a],i=!0)}}return E.isArray(t)?t.forEach(o):o(t),i}clear(t){const n=Object.keys(this);let r=n.length,i=!1;for(;r--;){const o=n[r];(!t||Aa(this,this[o],o,t,!0))&&(delete this[o],i=!0)}return i}normalize(t){const n=this,r={};return E.forEach(this,(i,o)=>{const s=E.findKey(r,o);if(s){n[s]=$o(i),delete n[o];return}const a=t?Sb(o):String(o).trim();a!==o&&delete n[o],n[a]=$o(i),r[a]=!0}),this}concat(...t){return this.constructor.concat(this,...t)}toJSON(t){const n=Object.create(null);return E.forEach(this,(r,i)=>{r!=null&&r!==!1&&(n[i]=t&&E.isArray(r)?r.join(", "):r)}),n}[Symbol.iterator](){return Object.entries(this.toJSON())[Symbol.iterator]()}toString(){return Object.entries(this.toJSON()).map(([t,n])=>t+": "+n).join(`
`)}getSetCookie(){return this.get("set-cookie")||[]}get[Symbol.toStringTag](){return"AxiosHeaders"}static from(t){return t instanceof this?t:new this(t)}static concat(t,...n){const r=new this(t);return n.forEach(i=>r.set(i)),r}static accessor(t){const r=(this[Mf]=this[Mf]={accessors:{}}).accessors,i=this.prototype;function o(s){const a=Hr(s);r[a]||(jb(i,s),r[a]=!0)}return E.isArray(t)?t.forEach(o):o(t),this}};ze.accessor(["Content-Type","Content-Length","Accept","Accept-Encoding","User-Agent","Authorization"]);E.reduceDescriptors(ze.prototype,({value:e},t)=>{let n=t[0].toUpperCase()+t.slice(1);return{get:()=>e,set(r){this[n]=r}}});E.freezeMethods(ze);const Eb="[REDACTED ****]";function Cb(e){if(E.hasOwnProp(e,"toJSON"))return!0;let t=Object.getPrototypeOf(e);for(;t&&t!==Object.prototype;){if(E.hasOwnProp(t,"toJSON"))return!0;t=Object.getPrototypeOf(t)}return!1}function Pb(e,t){const n=new Set(t.map(o=>String(o).toLowerCase())),r=[],i=o=>{if(o===null||typeof o!="object"||E.isBuffer(o))return o;if(r.indexOf(o)!==-1)return;o instanceof ze&&(o=o.toJSON()),r.push(o);let s;if(E.isArray(o))s=[],o.forEach((a,l)=>{const c=i(a);E.isUndefined(c)||(s[l]=c)});else{if(!E.isPlainObject(o)&&Cb(o))return r.pop(),o;s=Object.create(null);for(const[a,l]of Object.entries(o)){const c=n.has(a.toLowerCase())?Eb:i(l);E.isUndefined(c)||(s[a]=c)}}return r.pop(),s};return i(e)}let I=class Zg extends Error{static from(t,n,r,i,o,s){const a=new Zg(t.message,n||t.code,r,i,o);return a.cause=t,a.name=t.name,t.status!=null&&a.status==null&&(a.status=t.status),s&&Object.assign(a,s),a}constructor(t,n,r,i,o){super(t),Object.defineProperty(this,"message",{__proto__:null,value:t,enumerable:!0,writable:!0,configurable:!0}),this.name="AxiosError",this.isAxiosError=!0,n&&(this.code=n),r&&(this.config=r),i&&(this.request=i),o&&(this.response=o,this.status=o.status)}toJSON(){const t=this.config,n=t&&E.hasOwnProp(t,"redact")?t.redact:void 0,r=E.isArray(n)&&n.length>0?Pb(t,n):E.toJSONObject(t);return{message:this.message,name:this.name,description:this.description,number:this.number,fileName:this.fileName,lineNumber:this.lineNumber,columnNumber:this.columnNumber,stack:this.stack,config:r,code:this.code,status:this.status}}};I.ERR_BAD_OPTION_VALUE="ERR_BAD_OPTION_VALUE";I.ERR_BAD_OPTION="ERR_BAD_OPTION";I.ECONNABORTED="ECONNABORTED";I.ETIMEDOUT="ETIMEDOUT";I.ECONNREFUSED="ECONNREFUSED";I.ERR_NETWORK="ERR_NETWORK";I.ERR_FR_TOO_MANY_REDIRECTS="ERR_FR_TOO_MANY_REDIRECTS";I.ERR_DEPRECATED="ERR_DEPRECATED";I.ERR_BAD_RESPONSE="ERR_BAD_RESPONSE";I.ERR_BAD_REQUEST="ERR_BAD_REQUEST";I.ERR_CANCELED="ERR_CANCELED";I.ERR_NOT_SUPPORT="ERR_NOT_SUPPORT";I.ERR_INVALID_URL="ERR_INVALID_URL";I.ERR_FORM_DATA_DEPTH_EXCEEDED="ERR_FORM_DATA_DEPTH_EXCEEDED";const Tb=null;function Jl(e){return E.isPlainObject(e)||E.isArray(e)}function e0(e){return E.endsWith(e,"[]")?e.slice(0,-2):e}function La(e,t,n){return e?e.concat(t).map(function(i,o){return i=e0(i),!n&&o?"["+i+"]":i}).join(n?".":""):t}function Rb(e){return E.isArray(e)&&!e.some(Jl)}const Nb=E.toFlatObject(E,{},null,function(t){return/^is[A-Z]/.test(t)});function Ys(e,t,n){if(!E.isObject(e))throw new TypeError("target must be an object");t=t||new FormData,n=E.toFlatObject(n,{metaTokens:!0,dots:!1,indexes:!1},!1,function(y,h){return!E.isUndefined(h[y])});const r=n.metaTokens,i=n.visitor||f,o=n.dots,s=n.indexes,a=n.Blob||typeof Blob<"u"&&Blob,l=n.maxDepth===void 0?100:n.maxDepth,c=a&&E.isSpecCompliantForm(t);if(!E.isFunction(i))throw new TypeError("visitor must be a function");function d(x){if(x===null)return"";if(E.isDate(x))return x.toISOString();if(E.isBoolean(x))return x.toString();if(!c&&E.isBlob(x))throw new I("Blob is not supported. Use a Buffer instead.");return E.isArrayBuffer(x)||E.isTypedArray(x)?c&&typeof Blob=="function"?new Blob([x]):Buffer.from(x):x}function f(x,y,h){let m=x;if(E.isReactNative(t)&&E.isReactNativeBlob(x))return t.append(La(h,y,o),d(x)),!1;if(x&&!h&&typeof x=="object"){if(E.endsWith(y,"{}"))y=r?y:y.slice(0,-2),x=JSON.stringify(x);else if(E.isArray(x)&&Rb(x)||(E.isFileList(x)||E.endsWith(y,"[]"))&&(m=E.toArray(x)))return y=e0(y),m.forEach(function(k,j){!(E.isUndefined(k)||k===null)&&t.append(s===!0?La([y],j,o):s===null?y:y+"[]",d(k))}),!1}return Jl(x)?!0:(t.append(La(h,y,o),d(x)),!1)}const p=[],v=Object.assign(Nb,{defaultVisitor:f,convertValue:d,isVisitable:Jl});function w(x,y,h=0){if(!E.isUndefined(x)){if(h>l)throw new I("Object is too deeply nested ("+h+" levels). Max depth: "+l,I.ERR_FORM_DATA_DEPTH_EXCEEDED);if(p.indexOf(x)!==-1)throw Error("Circular reference detected in "+y.join("."));p.push(x),E.forEach(x,function(g,k){(!(E.isUndefined(g)||g===null)&&i.call(t,g,E.isString(k)?k.trim():k,y,v))===!0&&w(g,y?y.concat(k):[k],h+1)}),p.pop()}}if(!E.isObject(e))throw new TypeError("data must be an object");return w(e),t}function zf(e){const t={"!":"%21","'":"%27","(":"%28",")":"%29","~":"%7E","%20":"+"};return encodeURIComponent(e).replace(/[!'()~]|%20/g,function(r){return t[r]})}function wc(e,t){this._pairs=[],e&&Ys(e,this,t)}const t0=wc.prototype;t0.append=function(t,n){this._pairs.push([t,n])};t0.toString=function(t){const n=t?function(r){return t.call(this,r,zf)}:zf;return this._pairs.map(function(i){return n(i[0])+"="+n(i[1])},"").join("&")};function Ab(e){return encodeURIComponent(e).replace(/%3A/gi,":").replace(/%24/g,"$").replace(/%2C/gi,",").replace(/%20/g,"+")}function n0(e,t,n){if(!t)return e;const r=n&&n.encode||Ab,i=E.isFunction(n)?{serialize:n}:n,o=i&&i.serialize;let s;if(o?s=o(t,i):s=E.isURLSearchParams(t)?t.toString():new wc(t,i).toString(r),s){const a=e.indexOf("#");a!==-1&&(e=e.slice(0,a)),e+=(e.indexOf("?")===-1?"?":"&")+s}return e}class Df{constructor(){this.handlers=[]}use(t,n,r){return this.handlers.push({fulfilled:t,rejected:n,synchronous:r?r.synchronous:!1,runWhen:r?r.runWhen:null}),this.handlers.length-1}eject(t){this.handlers[t]&&(this.handlers[t]=null)}clear(){this.handlers&&(this.handlers=[])}forEach(t){E.forEach(this.handlers,function(r){r!==null&&t(r)})}}const bc={silentJSONParsing:!0,forcedJSONParsing:!0,clarifyTimeoutError:!1,legacyInterceptorReqResOrdering:!0},Lb=typeof URLSearchParams<"u"?URLSearchParams:wc,_b=typeof FormData<"u"?FormData:null,Mb=typeof Blob<"u"?Blob:null,zb={isBrowser:!0,classes:{URLSearchParams:Lb,FormData:_b,Blob:Mb},protocols:["http","https","file","blob","url","data"]},kc=typeof window<"u"&&typeof document<"u",Zl=typeof navigator=="object"&&navigator||void 0,Db=kc&&(!Zl||["ReactNative","NativeScript","NS"].indexOf(Zl.product)<0),Ob=typeof WorkerGlobalScope<"u"&&self instanceof WorkerGlobalScope&&typeof self.importScripts=="function",Ib=kc&&window.location.href||"http://localhost",Fb=Object.freeze(Object.defineProperty({__proto__:null,hasBrowserEnv:kc,hasStandardBrowserEnv:Db,hasStandardBrowserWebWorkerEnv:Ob,navigator:Zl,origin:Ib},Symbol.toStringTag,{value:"Module"})),Ne={...Fb,...zb};function Vb(e,t){return Ys(e,new Ne.classes.URLSearchParams,{visitor:function(n,r,i,o){return Ne.isNode&&E.isBuffer(n)?(this.append(r,n.toString("base64")),!1):o.defaultVisitor.apply(this,arguments)},...t})}function Bb(e){return E.matchAll(/\w+|\[(\w*)]/g,e).map(t=>t[0]==="[]"?"":t[1]||t[0])}function Ub(e){const t={},n=Object.keys(e);let r;const i=n.length;let o;for(r=0;r<i;r++)o=n[r],t[o]=e[o];return t}function r0(e){function t(n,r,i,o){let s=n[o++];if(s==="__proto__")return!0;const a=Number.isFinite(+s),l=o>=n.length;return s=!s&&E.isArray(i)?i.length:s,l?(E.hasOwnProp(i,s)?i[s]=E.isArray(i[s])?i[s].concat(r):[i[s],r]:i[s]=r,!a):((!E.hasOwnProp(i,s)||!E.isObject(i[s]))&&(i[s]=[]),t(n,r,i[s],o)&&E.isArray(i[s])&&(i[s]=Ub(i[s])),!a)}if(E.isFormData(e)&&E.isFunction(e.entries)){const n={};return E.forEachEntry(e,(r,i)=>{t(Bb(r),i,n,0)}),n}return null}const Yn=(e,t)=>e!=null&&E.hasOwnProp(e,t)?e[t]:void 0;function $b(e,t,n){if(E.isString(e))try{return(t||JSON.parse)(e),E.trim(e)}catch(r){if(r.name!=="SyntaxError")throw r}return(n||JSON.stringify)(e)}const qi={transitional:bc,adapter:["xhr","http","fetch"],transformRequest:[function(t,n){const r=n.getContentType()||"",i=r.indexOf("application/json")>-1,o=E.isObject(t);if(o&&E.isHTMLForm(t)&&(t=new FormData(t)),E.isFormData(t))return i?JSON.stringify(r0(t)):t;if(E.isArrayBuffer(t)||E.isBuffer(t)||E.isStream(t)||E.isFile(t)||E.isBlob(t)||E.isReadableStream(t))return t;if(E.isArrayBufferView(t))return t.buffer;if(E.isURLSearchParams(t))return n.setContentType("application/x-www-form-urlencoded;charset=utf-8",!1),t.toString();let a;if(o){const l=Yn(this,"formSerializer");if(r.indexOf("application/x-www-form-urlencoded")>-1)return Vb(t,l).toString();if((a=E.isFileList(t))||r.indexOf("multipart/form-data")>-1){const c=Yn(this,"env"),d=c&&c.FormData;return Ys(a?{"files[]":t}:t,d&&new d,l)}}return o||i?(n.setContentType("application/json",!1),$b(t)):t}],transformResponse:[function(t){const n=Yn(this,"transitional")||qi.transitional,r=n&&n.forcedJSONParsing,i=Yn(this,"responseType"),o=i==="json";if(E.isResponse(t)||E.isReadableStream(t))return t;if(t&&E.isString(t)&&(r&&!i||o)){const a=!(n&&n.silentJSONParsing)&&o;try{return JSON.parse(t,Yn(this,"parseReviver"))}catch(l){if(a)throw l.name==="SyntaxError"?I.from(l,I.ERR_BAD_RESPONSE,this,null,Yn(this,"response")):l}}return t}],timeout:0,xsrfCookieName:"XSRF-TOKEN",xsrfHeaderName:"X-XSRF-TOKEN",maxContentLength:-1,maxBodyLength:-1,env:{FormData:Ne.classes.FormData,Blob:Ne.classes.Blob},validateStatus:function(t){return t>=200&&t<300},headers:{common:{Accept:"application/json, text/plain, */*","Content-Type":void 0}}};E.forEach(["delete","get","head","post","put","patch","query"],e=>{qi.headers[e]={}});function _a(e,t){const n=this||qi,r=t||n,i=ze.from(r.headers);let o=r.data;return E.forEach(e,function(a){o=a.call(n,o,i.normalize(),t?t.status:void 0)}),i.normalize(),o}function i0(e){return!!(e&&e.__CANCEL__)}let Qi=class extends I{constructor(t,n,r){super(t??"canceled",I.ERR_CANCELED,n,r),this.name="CanceledError",this.__CANCEL__=!0}};function o0(e,t,n){const r=n.config.validateStatus;!n.status||!r||r(n.status)?e(n):t(new I("Request failed with status code "+n.status,n.status>=400&&n.status<500?I.ERR_BAD_REQUEST:I.ERR_BAD_RESPONSE,n.config,n.request,n))}function Wb(e){const t=/^([-+\w]{1,25}):(?:\/\/)?/.exec(e);return t&&t[1]||""}function Hb(e,t){e=e||10;const n=new Array(e),r=new Array(e);let i=0,o=0,s;return t=t!==void 0?t:1e3,function(l){const c=Date.now(),d=r[o];s||(s=c),n[i]=l,r[i]=c;let f=o,p=0;for(;f!==i;)p+=n[f++],f=f%e;if(i=(i+1)%e,i===o&&(o=(o+1)%e),c-s<t)return;const v=d&&c-d;return v?Math.round(p*1e3/v):void 0}}function Kb(e,t){let n=0,r=1e3/t,i,o;const s=(c,d=Date.now())=>{n=d,i=null,o&&(clearTimeout(o),o=null),e(...c)};return[(...c)=>{const d=Date.now(),f=d-n;f>=r?s(c,d):(i=c,o||(o=setTimeout(()=>{o=null,s(i)},r-f)))},()=>i&&s(i)]}const ys=(e,t,n=3)=>{let r=0;const i=Hb(50,250);return Kb(o=>{if(!o||typeof o.loaded!="number")return;const s=o.loaded,a=o.lengthComputable?o.total:void 0,l=a!=null?Math.min(s,a):s,c=Math.max(0,l-r),d=i(c);r=Math.max(r,l);const f={loaded:l,total:a,progress:a?l/a:void 0,bytes:c,rate:d||void 0,estimated:d&&a?(a-l)/d:void 0,event:o,lengthComputable:a!=null,[t?"download":"upload"]:!0};e(f)},n)},Of=(e,t)=>{const n=e!=null;return[r=>t[0]({lengthComputable:n,total:e,loaded:r}),t[1]]},If=e=>(...t)=>E.asap(()=>e(...t)),Gb=Ne.hasStandardBrowserEnv?((e,t)=>n=>(n=new URL(n,Ne.origin),e.protocol===n.protocol&&e.host===n.host&&(t||e.port===n.port)))(new URL(Ne.origin),Ne.navigator&&/(msie|trident)/i.test(Ne.navigator.userAgent)):()=>!0,Yb=Ne.hasStandardBrowserEnv?{write(e,t,n,r,i,o,s){if(typeof document>"u")return;const a=[`${e}=${encodeURIComponent(t)}`];E.isNumber(n)&&a.push(`expires=${new Date(n).toUTCString()}`),E.isString(r)&&a.push(`path=${r}`),E.isString(i)&&a.push(`domain=${i}`),o===!0&&a.push("secure"),E.isString(s)&&a.push(`SameSite=${s}`),document.cookie=a.join("; ")},read(e){if(typeof document>"u")return null;const t=document.cookie.split(";");for(let n=0;n<t.length;n++){const r=t[n].replace(/^\s+/,""),i=r.indexOf("=");if(i!==-1&&r.slice(0,i)===e)return decodeURIComponent(r.slice(i+1))}return null},remove(e){this.write(e,"",Date.now()-864e5,"/")}}:{write(){},read(){return null},remove(){}};function Xb(e){return typeof e!="string"?!1:/^([a-z][a-z\d+\-.]*:)?\/\//i.test(e)}function qb(e,t){return t?e.replace(/\/?\/$/,"")+"/"+t.replace(/^\/+/,""):e}function s0(e,t,n){let r=!Xb(t);return e&&(r||n===!1)?qb(e,t):t}const Ff=e=>e instanceof ze?{...e}:e;function Bn(e,t){t=t||{};const n=Object.create(null);Object.defineProperty(n,"hasOwnProperty",{__proto__:null,value:Object.prototype.hasOwnProperty,enumerable:!1,writable:!0,configurable:!0});function r(c,d,f,p){return E.isPlainObject(c)&&E.isPlainObject(d)?E.merge.call({caseless:p},c,d):E.isPlainObject(d)?E.merge({},d):E.isArray(d)?d.slice():d}function i(c,d,f,p){if(E.isUndefined(d)){if(!E.isUndefined(c))return r(void 0,c,f,p)}else return r(c,d,f,p)}function o(c,d){if(!E.isUndefined(d))return r(void 0,d)}function s(c,d){if(E.isUndefined(d)){if(!E.isUndefined(c))return r(void 0,c)}else return r(void 0,d)}function a(c,d,f){if(E.hasOwnProp(t,f))return r(c,d);if(E.hasOwnProp(e,f))return r(void 0,c)}const l={url:o,method:o,data:o,baseURL:s,transformRequest:s,transformResponse:s,paramsSerializer:s,timeout:s,timeoutMessage:s,withCredentials:s,withXSRFToken:s,adapter:s,responseType:s,xsrfCookieName:s,xsrfHeaderName:s,onUploadProgress:s,onDownloadProgress:s,decompress:s,maxContentLength:s,maxBodyLength:s,beforeRedirect:s,transport:s,httpAgent:s,httpsAgent:s,cancelToken:s,socketPath:s,allowedSocketPaths:s,responseEncoding:s,validateStatus:a,headers:(c,d,f)=>i(Ff(c),Ff(d),f,!0)};return E.forEach(Object.keys({...e,...t}),function(d){if(d==="__proto__"||d==="constructor"||d==="prototype")return;const f=E.hasOwnProp(l,d)?l[d]:i,p=E.hasOwnProp(e,d)?e[d]:void 0,v=E.hasOwnProp(t,d)?t[d]:void 0,w=f(p,v,d);E.isUndefined(w)&&f!==a||(n[d]=w)}),n}const Qb=["content-type","content-length"];function Jb(e,t,n){if(n!=="content-only"){e.set(t);return}Object.entries(t).forEach(([r,i])=>{Qb.includes(r.toLowerCase())&&e.set(r,i)})}const Zb=e=>encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi,(t,n)=>String.fromCharCode(parseInt(n,16))),a0=e=>{const t=Bn({},e),n=p=>E.hasOwnProp(t,p)?t[p]:void 0,r=n("data");let i=n("withXSRFToken");const o=n("xsrfHeaderName"),s=n("xsrfCookieName");let a=n("headers");const l=n("auth"),c=n("baseURL"),d=n("allowAbsoluteUrls"),f=n("url");if(t.headers=a=ze.from(a),t.url=n0(s0(c,f,d),e.params,e.paramsSerializer),l&&a.set("Authorization","Basic "+btoa((l.username||"")+":"+(l.password?Zb(l.password):""))),E.isFormData(r)&&(Ne.hasStandardBrowserEnv||Ne.hasStandardBrowserWebWorkerEnv?a.setContentType(void 0):E.isFunction(r.getHeaders)&&Jb(a,r.getHeaders(),n("formDataHeaderPolicy"))),Ne.hasStandardBrowserEnv&&(E.isFunction(i)&&(i=i(t)),i===!0||i==null&&Gb(t.url))){const v=o&&s&&Yb.read(s);v&&a.set(o,v)}return t},e2=typeof XMLHttpRequest<"u",t2=e2&&function(e){return new Promise(function(n,r){const i=a0(e);let o=i.data;const s=ze.from(i.headers).normalize();let{responseType:a,onUploadProgress:l,onDownloadProgress:c}=i,d,f,p,v,w;function x(){v&&v(),w&&w(),i.cancelToken&&i.cancelToken.unsubscribe(d),i.signal&&i.signal.removeEventListener("abort",d)}let y=new XMLHttpRequest;y.open(i.method.toUpperCase(),i.url,!0),y.timeout=i.timeout;function h(){if(!y)return;const g=ze.from("getAllResponseHeaders"in y&&y.getAllResponseHeaders()),j={data:!a||a==="text"||a==="json"?y.responseText:y.response,status:y.status,statusText:y.statusText,headers:g,config:e,request:y};o0(function(P){n(P),x()},function(P){r(P),x()},j),y=null}"onloadend"in y?y.onloadend=h:y.onreadystatechange=function(){!y||y.readyState!==4||y.status===0&&!(y.responseURL&&y.responseURL.startsWith("file:"))||setTimeout(h)},y.onabort=function(){y&&(r(new I("Request aborted",I.ECONNABORTED,e,y)),x(),y=null)},y.onerror=function(k){const j=k&&k.message?k.message:"Network Error",C=new I(j,I.ERR_NETWORK,e,y);C.event=k||null,r(C),x(),y=null},y.ontimeout=function(){let k=i.timeout?"timeout of "+i.timeout+"ms exceeded":"timeout exceeded";const j=i.transitional||bc;i.timeoutErrorMessage&&(k=i.timeoutErrorMessage),r(new I(k,j.clarifyTimeoutError?I.ETIMEDOUT:I.ECONNABORTED,e,y)),x(),y=null},o===void 0&&s.setContentType(null),"setRequestHeader"in y&&E.forEach(Jg(s),function(k,j){y.setRequestHeader(j,k)}),E.isUndefined(i.withCredentials)||(y.withCredentials=!!i.withCredentials),a&&a!=="json"&&(y.responseType=i.responseType),c&&([p,w]=ys(c,!0),y.addEventListener("progress",p)),l&&y.upload&&([f,v]=ys(l),y.upload.addEventListener("progress",f),y.upload.addEventListener("loadend",v)),(i.cancelToken||i.signal)&&(d=g=>{y&&(r(!g||g.type?new Qi(null,e,y):g),y.abort(),x(),y=null)},i.cancelToken&&i.cancelToken.subscribe(d),i.signal&&(i.signal.aborted?d():i.signal.addEventListener("abort",d)));const m=Wb(i.url);if(m&&!Ne.protocols.includes(m)){r(new I("Unsupported protocol "+m+":",I.ERR_BAD_REQUEST,e));return}y.send(o||null)})},n2=(e,t)=>{if(e=e?e.filter(Boolean):[],!t&&!e.length)return;const n=new AbortController;let r=!1;const i=function(l){if(!r){r=!0,s();const c=l instanceof Error?l:this.reason;n.abort(c instanceof I?c:new Qi(c instanceof Error?c.message:c))}};let o=t&&setTimeout(()=>{o=null,i(new I(`timeout of ${t}ms exceeded`,I.ETIMEDOUT))},t);const s=()=>{e&&(o&&clearTimeout(o),o=null,e.forEach(l=>{l.unsubscribe?l.unsubscribe(i):l.removeEventListener("abort",i)}),e=null)};e.forEach(l=>l.addEventListener("abort",i));const{signal:a}=n;return a.unsubscribe=()=>E.asap(s),a},r2=function*(e,t){let n=e.byteLength;if(n<t){yield e;return}let r=0,i;for(;r<n;)i=r+t,yield e.slice(r,i),r=i},i2=async function*(e,t){for await(const n of o2(e))yield*r2(n,t)},o2=async function*(e){if(e[Symbol.asyncIterator]){yield*e;return}const t=e.getReader();try{for(;;){const{done:n,value:r}=await t.read();if(n)break;yield r}}finally{await t.cancel()}},Vf=(e,t,n,r)=>{const i=i2(e,t);let o=0,s,a=l=>{s||(s=!0,r&&r(l))};return new ReadableStream({async pull(l){try{const{done:c,value:d}=await i.next();if(c){a(),l.close();return}let f=d.byteLength;if(n){let p=o+=f;n(p)}l.enqueue(new Uint8Array(d))}catch(c){throw a(c),c}},cancel(l){return a(l),i.return()}},{highWaterMark:2})};function s2(e){if(!e||typeof e!="string"||!e.startsWith("data:"))return 0;const t=e.indexOf(",");if(t<0)return 0;const n=e.slice(5,t),r=e.slice(t+1);if(/;base64/i.test(n)){let s=r.length;const a=r.length;for(let v=0;v<a;v++)if(r.charCodeAt(v)===37&&v+2<a){const w=r.charCodeAt(v+1),x=r.charCodeAt(v+2);(w>=48&&w<=57||w>=65&&w<=70||w>=97&&w<=102)&&(x>=48&&x<=57||x>=65&&x<=70||x>=97&&x<=102)&&(s-=2,v+=2)}let l=0,c=a-1;const d=v=>v>=2&&r.charCodeAt(v-2)===37&&r.charCodeAt(v-1)===51&&(r.charCodeAt(v)===68||r.charCodeAt(v)===100);c>=0&&(r.charCodeAt(c)===61?(l++,c--):d(c)&&(l++,c-=3)),l===1&&c>=0&&(r.charCodeAt(c)===61||d(c))&&l++;const p=Math.floor(s/4)*3-(l||0);return p>0?p:0}if(typeof Buffer<"u"&&typeof Buffer.byteLength=="function")return Buffer.byteLength(r,"utf8");let o=0;for(let s=0,a=r.length;s<a;s++){const l=r.charCodeAt(s);if(l<128)o+=1;else if(l<2048)o+=2;else if(l>=55296&&l<=56319&&s+1<a){const c=r.charCodeAt(s+1);c>=56320&&c<=57343?(o+=4,s++):o+=3}else o+=3}return o}const Sc="1.16.1",Bf=64*1024,{isFunction:bo}=E,Uf=(e,...t)=>{try{return!!e(...t)}catch{return!1}},a2=e=>{const t=E.global!==void 0&&E.global!==null?E.global:globalThis,{ReadableStream:n,TextEncoder:r}=t;e=E.merge.call({skipUndefined:!0},{Request:t.Request,Response:t.Response},e);const{fetch:i,Request:o,Response:s}=e,a=i?bo(i):typeof fetch=="function",l=bo(o),c=bo(s);if(!a)return!1;const d=a&&bo(n),f=a&&(typeof r=="function"?(h=>m=>h.encode(m))(new r):async h=>new Uint8Array(await new o(h).arrayBuffer())),p=l&&d&&Uf(()=>{let h=!1;const m=new o(Ne.origin,{body:new n,method:"POST",get duplex(){return h=!0,"half"}}),g=m.headers.has("Content-Type");return m.body!=null&&m.body.cancel(),h&&!g}),v=c&&d&&Uf(()=>E.isReadableStream(new s("").body)),w={stream:v&&(h=>h.body)};a&&["text","arrayBuffer","blob","formData","stream"].forEach(h=>{!w[h]&&(w[h]=(m,g)=>{let k=m&&m[h];if(k)return k.call(m);throw new I(`Response type '${h}' is not supported`,I.ERR_NOT_SUPPORT,g)})});const x=async h=>{if(h==null)return 0;if(E.isBlob(h))return h.size;if(E.isSpecCompliantForm(h))return(await new o(Ne.origin,{method:"POST",body:h}).arrayBuffer()).byteLength;if(E.isArrayBufferView(h)||E.isArrayBuffer(h))return h.byteLength;if(E.isURLSearchParams(h)&&(h=h+""),E.isString(h))return(await f(h)).byteLength},y=async(h,m)=>{const g=E.toFiniteNumber(h.getContentLength());return g??x(m)};return async h=>{let{url:m,method:g,data:k,signal:j,cancelToken:C,timeout:P,onDownloadProgress:S,onUploadProgress:_,responseType:M,headers:U,withCredentials:L="same-origin",fetchOptions:R,maxContentLength:A,maxBodyLength:V}=a0(h);const W=E.isNumber(A)&&A>-1,z=E.isNumber(V)&&V>-1;let N=i||fetch;M=M?(M+"").toLowerCase():"text";let O=n2([j,C&&C.toAbortSignal()],P),F=null;const G=O&&O.unsubscribe&&(()=>{O.unsubscribe()});let ee;try{if(W&&typeof m=="string"&&m.startsWith("data:")&&s2(m)>A)throw new I("maxContentLength size of "+A+" exceeded",I.ERR_BAD_RESPONSE,h,F);if(z&&g!=="get"&&g!=="head"){const Y=await y(U,k);if(typeof Y=="number"&&isFinite(Y)&&Y>V)throw new I("Request body larger than maxBodyLength limit",I.ERR_BAD_REQUEST,h,F)}if(_&&p&&g!=="get"&&g!=="head"&&(ee=await y(U,k))!==0){let Y=new o(m,{method:"POST",body:k,duplex:"half"}),Tt;if(E.isFormData(k)&&(Tt=Y.headers.get("content-type"))&&U.setContentType(Tt),Y.body){const[yn,wn]=Of(ee,ys(If(_)));k=Vf(Y.body,Bf,yn,wn)}}E.isString(L)||(L=L?"include":"omit");const te=l&&"credentials"in o.prototype;if(E.isFormData(k)){const Y=U.getContentType();Y&&/^multipart\/form-data/i.test(Y)&&!/boundary=/i.test(Y)&&U.delete("content-type")}U.set("User-Agent","axios/"+Sc,!1);const me={...R,signal:O,method:g.toUpperCase(),headers:Jg(U.normalize()),body:k,duplex:"half",credentials:te?L:void 0};F=l&&new o(m,me);let we=await(l?N(F,R):N(m,me));if(W){const Y=E.toFiniteNumber(we.headers.get("content-length"));if(Y!=null&&Y>A)throw new I("maxContentLength size of "+A+" exceeded",I.ERR_BAD_RESPONSE,h,F)}const Ie=v&&(M==="stream"||M==="response");if(v&&we.body&&(S||W||Ie&&G)){const Y={};["status","statusText","headers"].forEach($t=>{Y[$t]=we[$t]});const Tt=E.toFiniteNumber(we.headers.get("content-length")),[yn,wn]=S&&Of(Tt,ys(If(S),!0))||[];let Dr=0;const no=$t=>{if(W&&(Dr=$t,Dr>A))throw new I("maxContentLength size of "+A+" exceeded",I.ERR_BAD_RESPONSE,h,F);yn&&yn($t)};we=new s(Vf(we.body,Bf,no,()=>{wn&&wn(),G&&G()}),Y)}M=M||"text";let be=await w[E.findKey(w,M)||"text"](we,h);if(W&&!v&&!Ie){let Y;if(be!=null&&(typeof be.byteLength=="number"?Y=be.byteLength:typeof be.size=="number"?Y=be.size:typeof be=="string"&&(Y=typeof r=="function"?new r().encode(be).byteLength:be.length)),typeof Y=="number"&&Y>A)throw new I("maxContentLength size of "+A+" exceeded",I.ERR_BAD_RESPONSE,h,F)}return!Ie&&G&&G(),await new Promise((Y,Tt)=>{o0(Y,Tt,{data:be,headers:ze.from(we.headers),status:we.status,statusText:we.statusText,config:h,request:F})})}catch(te){if(G&&G(),O&&O.aborted&&O.reason instanceof I){const me=O.reason;throw me.config=h,F&&(me.request=F),te!==me&&(me.cause=te),me}throw te&&te.name==="TypeError"&&/Load failed|fetch/i.test(te.message)?Object.assign(new I("Network Error",I.ERR_NETWORK,h,F,te&&te.response),{cause:te.cause||te}):I.from(te,te&&te.code,h,F,te&&te.response)}}},l2=new Map,l0=e=>{let t=e&&e.env||{};const{fetch:n,Request:r,Response:i}=t,o=[r,i,n];let s=o.length,a=s,l,c,d=l2;for(;a--;)l=o[a],c=d.get(l),c===void 0&&d.set(l,c=a?new Map:a2(t)),d=c;return c};l0();const jc={http:Tb,xhr:t2,fetch:{get:l0}};E.forEach(jc,(e,t)=>{if(e){try{Object.defineProperty(e,"name",{__proto__:null,value:t})}catch{}Object.defineProperty(e,"adapterName",{__proto__:null,value:t})}});const $f=e=>`- ${e}`,u2=e=>E.isFunction(e)||e===null||e===!1;function c2(e,t){e=E.isArray(e)?e:[e];const{length:n}=e;let r,i;const o={};for(let s=0;s<n;s++){r=e[s];let a;if(i=r,!u2(r)&&(i=jc[(a=String(r)).toLowerCase()],i===void 0))throw new I(`Unknown adapter '${a}'`);if(i&&(E.isFunction(i)||(i=i.get(t))))break;o[a||"#"+s]=i}if(!i){const s=Object.entries(o).map(([l,c])=>`adapter ${l} `+(c===!1?"is not supported by the environment":"is not available in the build"));let a=n?s.length>1?`since :
`+s.map($f).join(`
`):" "+$f(s[0]):"as no adapter specified";throw new I("There is no suitable adapter to dispatch the request "+a,"ERR_NOT_SUPPORT")}return i}const u0={getAdapter:c2,adapters:jc};function Ma(e){if(e.cancelToken&&e.cancelToken.throwIfRequested(),e.signal&&e.signal.aborted)throw new Qi(null,e)}function Wf(e){return Ma(e),e.headers=ze.from(e.headers),e.data=_a.call(e,e.transformRequest),["post","put","patch"].indexOf(e.method)!==-1&&e.headers.setContentType("application/x-www-form-urlencoded",!1),u0.getAdapter(e.adapter||qi.adapter,e)(e).then(function(r){Ma(e),e.response=r;try{r.data=_a.call(e,e.transformResponse,r)}finally{delete e.response}return r.headers=ze.from(r.headers),r},function(r){if(!i0(r)&&(Ma(e),r&&r.response)){e.response=r.response;try{r.response.data=_a.call(e,e.transformResponse,r.response)}finally{delete e.response}r.response.headers=ze.from(r.response.headers)}return Promise.reject(r)})}const Xs={};["object","boolean","number","function","string","symbol"].forEach((e,t)=>{Xs[e]=function(r){return typeof r===e||"a"+(t<1?"n ":" ")+e}});const Hf={};Xs.transitional=function(t,n,r){function i(o,s){return"[Axios v"+Sc+"] Transitional option '"+o+"'"+s+(r?". "+r:"")}return(o,s,a)=>{if(t===!1)throw new I(i(s," has been removed"+(n?" in "+n:"")),I.ERR_DEPRECATED);return n&&!Hf[s]&&(Hf[s]=!0,console.warn(i(s," has been deprecated since v"+n+" and will be removed in the near future"))),t?t(o,s,a):!0}};Xs.spelling=function(t){return(n,r)=>(console.warn(`${r} is likely a misspelling of ${t}`),!0)};function d2(e,t,n){if(typeof e!="object")throw new I("options must be an object",I.ERR_BAD_OPTION_VALUE);const r=Object.keys(e);let i=r.length;for(;i-- >0;){const o=r[i],s=Object.prototype.hasOwnProperty.call(t,o)?t[o]:void 0;if(s){const a=e[o],l=a===void 0||s(a,o,e);if(l!==!0)throw new I("option "+o+" must be "+l,I.ERR_BAD_OPTION_VALUE);continue}if(n!==!0)throw new I("Unknown option "+o,I.ERR_BAD_OPTION)}}const Wo={assertOptions:d2,validators:Xs},et=Wo.validators;let Mn=class{constructor(t){this.defaults=t||{},this.interceptors={request:new Df,response:new Df}}async request(t,n){try{return await this._request(t,n)}catch(r){if(r instanceof Error){let i={};Error.captureStackTrace?Error.captureStackTrace(i):i=new Error;const o=(()=>{if(!i.stack)return"";const s=i.stack.indexOf(`
`);return s===-1?"":i.stack.slice(s+1)})();try{if(!r.stack)r.stack=o;else if(o){const s=o.indexOf(`
`),a=s===-1?-1:o.indexOf(`
`,s+1),l=a===-1?"":o.slice(a+1);String(r.stack).endsWith(l)||(r.stack+=`
`+o)}}catch{}}throw r}}_request(t,n){typeof t=="string"?(n=n||{},n.url=t):n=t||{},n=Bn(this.defaults,n);const{transitional:r,paramsSerializer:i,headers:o}=n;r!==void 0&&Wo.assertOptions(r,{silentJSONParsing:et.transitional(et.boolean),forcedJSONParsing:et.transitional(et.boolean),clarifyTimeoutError:et.transitional(et.boolean),legacyInterceptorReqResOrdering:et.transitional(et.boolean)},!1),i!=null&&(E.isFunction(i)?n.paramsSerializer={serialize:i}:Wo.assertOptions(i,{encode:et.function,serialize:et.function},!0)),n.allowAbsoluteUrls!==void 0||(this.defaults.allowAbsoluteUrls!==void 0?n.allowAbsoluteUrls=this.defaults.allowAbsoluteUrls:n.allowAbsoluteUrls=!0),Wo.assertOptions(n,{baseUrl:et.spelling("baseURL"),withXsrfToken:et.spelling("withXSRFToken")},!0),n.method=(n.method||this.defaults.method||"get").toLowerCase();let s=o&&E.merge(o.common,o[n.method]);o&&E.forEach(["delete","get","head","post","put","patch","query","common"],w=>{delete o[w]}),n.headers=ze.concat(s,o);const a=[];let l=!0;this.interceptors.request.forEach(function(x){if(typeof x.runWhen=="function"&&x.runWhen(n)===!1)return;l=l&&x.synchronous;const y=n.transitional||bc;y&&y.legacyInterceptorReqResOrdering?a.unshift(x.fulfilled,x.rejected):a.push(x.fulfilled,x.rejected)});const c=[];this.interceptors.response.forEach(function(x){c.push(x.fulfilled,x.rejected)});let d,f=0,p;if(!l){const w=[Wf.bind(this),void 0];for(w.unshift(...a),w.push(...c),p=w.length,d=Promise.resolve(n);f<p;)d=d.then(w[f++],w[f++]);return d}p=a.length;let v=n;for(;f<p;){const w=a[f++],x=a[f++];try{v=w(v)}catch(y){x.call(this,y);break}}try{d=Wf.call(this,v)}catch(w){return Promise.reject(w)}for(f=0,p=c.length;f<p;)d=d.then(c[f++],c[f++]);return d}getUri(t){t=Bn(this.defaults,t);const n=s0(t.baseURL,t.url,t.allowAbsoluteUrls);return n0(n,t.params,t.paramsSerializer)}};E.forEach(["delete","get","head","options"],function(t){Mn.prototype[t]=function(n,r){return this.request(Bn(r||{},{method:t,url:n,data:(r||{}).data}))}});E.forEach(["post","put","patch","query"],function(t){function n(r){return function(o,s,a){return this.request(Bn(a||{},{method:t,headers:r?{"Content-Type":"multipart/form-data"}:{},url:o,data:s}))}}Mn.prototype[t]=n(),t!=="query"&&(Mn.prototype[t+"Form"]=n(!0))});let f2=class c0{constructor(t){if(typeof t!="function")throw new TypeError("executor must be a function.");let n;this.promise=new Promise(function(o){n=o});const r=this;this.promise.then(i=>{if(!r._listeners)return;let o=r._listeners.length;for(;o-- >0;)r._listeners[o](i);r._listeners=null}),this.promise.then=i=>{let o;const s=new Promise(a=>{r.subscribe(a),o=a}).then(i);return s.cancel=function(){r.unsubscribe(o)},s},t(function(o,s,a){r.reason||(r.reason=new Qi(o,s,a),n(r.reason))})}throwIfRequested(){if(this.reason)throw this.reason}subscribe(t){if(this.reason){t(this.reason);return}this._listeners?this._listeners.push(t):this._listeners=[t]}unsubscribe(t){if(!this._listeners)return;const n=this._listeners.indexOf(t);n!==-1&&this._listeners.splice(n,1)}toAbortSignal(){const t=new AbortController,n=r=>{t.abort(r)};return this.subscribe(n),t.signal.unsubscribe=()=>this.unsubscribe(n),t.signal}static source(){let t;return{token:new c0(function(i){t=i}),cancel:t}}};function p2(e){return function(n){return e.apply(null,n)}}function h2(e){return E.isObject(e)&&e.isAxiosError===!0}const eu={Continue:100,SwitchingProtocols:101,Processing:102,EarlyHints:103,Ok:200,Created:201,Accepted:202,NonAuthoritativeInformation:203,NoContent:204,ResetContent:205,PartialContent:206,MultiStatus:207,AlreadyReported:208,ImUsed:226,MultipleChoices:300,MovedPermanently:301,Found:302,SeeOther:303,NotModified:304,UseProxy:305,Unused:306,TemporaryRedirect:307,PermanentRedirect:308,BadRequest:400,Unauthorized:401,PaymentRequired:402,Forbidden:403,NotFound:404,MethodNotAllowed:405,NotAcceptable:406,ProxyAuthenticationRequired:407,RequestTimeout:408,Conflict:409,Gone:410,LengthRequired:411,PreconditionFailed:412,PayloadTooLarge:413,UriTooLong:414,UnsupportedMediaType:415,RangeNotSatisfiable:416,ExpectationFailed:417,ImATeapot:418,MisdirectedRequest:421,UnprocessableEntity:422,Locked:423,FailedDependency:424,TooEarly:425,UpgradeRequired:426,PreconditionRequired:428,TooManyRequests:429,RequestHeaderFieldsTooLarge:431,UnavailableForLegalReasons:451,InternalServerError:500,NotImplemented:501,BadGateway:502,ServiceUnavailable:503,GatewayTimeout:504,HttpVersionNotSupported:505,VariantAlsoNegotiates:506,InsufficientStorage:507,LoopDetected:508,NotExtended:510,NetworkAuthenticationRequired:511,WebServerIsDown:521,ConnectionTimedOut:522,OriginIsUnreachable:523,TimeoutOccurred:524,SslHandshakeFailed:525,InvalidSslCertificate:526};Object.entries(eu).forEach(([e,t])=>{eu[t]=e});function d0(e){const t=new Mn(e),n=Wg(Mn.prototype.request,t);return E.extend(n,Mn.prototype,t,{allOwnKeys:!0}),E.extend(n,t,null,{allOwnKeys:!0}),n.create=function(i){return d0(Bn(e,i))},n}const ce=d0(qi);ce.Axios=Mn;ce.CanceledError=Qi;ce.CancelToken=f2;ce.isCancel=i0;ce.VERSION=Sc;ce.toFormData=Ys;ce.AxiosError=I;ce.Cancel=ce.CanceledError;ce.all=function(t){return Promise.all(t)};ce.spread=p2;ce.isAxiosError=h2;ce.mergeConfig=Bn;ce.AxiosHeaders=ze;ce.formToJSON=e=>r0(E.isHTMLForm(e)?new FormData(e):e);ce.getAdapter=u0.getAdapter;ce.HttpStatusCode=eu;ce.default=ce;const{Axios:fC,AxiosError:pC,CanceledError:hC,isCancel:mC,CancelToken:gC,VERSION:vC,all:xC,Cancel:yC,isAxiosError:wC,spread:bC,toFormData:kC,AxiosHeaders:SC,HttpStatusCode:jC,formToJSON:EC,getAdapter:CC,mergeConfig:PC,create:TC}=ce,m2="https://api.snhighwayfoodmall.in/api",ct=ce.create({baseURL:m2,withCredentials:!0,headers:{"Content-Type":"application/json",Accept:"application/json"}});ct.interceptors.request.use(e=>{const t=localStorage.getItem("token");return t&&(e.headers.Authorization=`Bearer ${t}`),e},e=>Promise.reject(e));ct.interceptors.response.use(e=>e,e=>(e.response&&e.response.status===401&&(console.error("Unauthorized Access Boss! Redirecting to Login..."),localStorage.removeItem("token"),sessionStorage.clear(),window.location.pathname!=="/login"&&(window.location.href="/login")),Promise.reject(e)));const f0=b.createContext(null);function g2({children:e}){const[t,n]=b.useState(null),[r,i]=b.useState(!0);b.useEffect(()=>{ct.get("/me").then(s=>n(s.data.user)).catch(()=>n(null)).finally(()=>i(!1))},[]);const o=async()=>{if(window.confirm("Kya aap logout karna chahte hain?")){try{await ct.post("/logout")}catch{}n(null),window.location.href="/"}};return u.jsx(f0.Provider,{value:{user:t,loading:r,logout:o,setUser:n},children:e})}function v2(){const e=b.useContext(f0);if(!e)throw new Error("useAuth must be used within AuthProvider");return e}const Ec=b.createContext({});function Cc(e){const t=b.useRef(null);return t.current===null&&(t.current=e()),t.current}const qs=b.createContext(null),Pc=b.createContext({transformPagePoint:e=>e,isStatic:!1,reducedMotion:"never"});class x2 extends b.Component{getSnapshotBeforeUpdate(t){const n=this.props.childRef.current;if(n&&t.isPresent&&!this.props.isPresent){const r=this.props.sizeRef.current;r.height=n.offsetHeight||0,r.width=n.offsetWidth||0,r.top=n.offsetTop,r.left=n.offsetLeft}return null}componentDidUpdate(){}render(){return this.props.children}}function y2({children:e,isPresent:t}){const n=b.useId(),r=b.useRef(null),i=b.useRef({width:0,height:0,top:0,left:0}),{nonce:o}=b.useContext(Pc);return b.useInsertionEffect(()=>{const{width:s,height:a,top:l,left:c}=i.current;if(t||!r.current||!s||!a)return;r.current.dataset.motionPopId=n;const d=document.createElement("style");return o&&(d.nonce=o),document.head.appendChild(d),d.sheet&&d.sheet.insertRule(`
          [data-motion-pop-id="${n}"] {
            position: absolute !important;
            width: ${s}px !important;
            height: ${a}px !important;
            top: ${l}px !important;
            left: ${c}px !important;
          }
        `),()=>{document.head.removeChild(d)}},[t]),u.jsx(x2,{isPresent:t,childRef:r,sizeRef:i,children:b.cloneElement(e,{ref:r})})}const w2=({children:e,initial:t,isPresent:n,onExitComplete:r,custom:i,presenceAffectsLayout:o,mode:s})=>{const a=Cc(b2),l=b.useId(),c=b.useCallback(f=>{a.set(f,!0);for(const p of a.values())if(!p)return;r&&r()},[a,r]),d=b.useMemo(()=>({id:l,initial:t,isPresent:n,custom:i,onExitComplete:c,register:f=>(a.set(f,!1),()=>a.delete(f))}),o?[Math.random(),c]:[n,c]);return b.useMemo(()=>{a.forEach((f,p)=>a.set(p,!1))},[n]),b.useEffect(()=>{!n&&!a.size&&r&&r()},[n]),s==="popLayout"&&(e=u.jsx(y2,{isPresent:n,children:e})),u.jsx(qs.Provider,{value:d,children:e})};function b2(){return new Map}function p0(e=!0){const t=b.useContext(qs);if(t===null)return[!0,null];const{isPresent:n,onExitComplete:r,register:i}=t,o=b.useId();b.useEffect(()=>{e&&i(o)},[e]);const s=b.useCallback(()=>e&&r&&r(o),[o,r,e]);return!n&&r?[!1,s]:[!0]}const ko=e=>e.key||"";function Kf(e){const t=[];return b.Children.forEach(e,n=>{b.isValidElement(n)&&t.push(n)}),t}const Tc=typeof window<"u",h0=Tc?b.useLayoutEffect:b.useEffect,k2=({children:e,custom:t,initial:n=!0,onExitComplete:r,presenceAffectsLayout:i=!0,mode:o="sync",propagate:s=!1})=>{const[a,l]=p0(s),c=b.useMemo(()=>Kf(e),[e]),d=s&&!a?[]:c.map(ko),f=b.useRef(!0),p=b.useRef(c),v=Cc(()=>new Map),[w,x]=b.useState(c),[y,h]=b.useState(c);h0(()=>{f.current=!1,p.current=c;for(let k=0;k<y.length;k++){const j=ko(y[k]);d.includes(j)?v.delete(j):v.get(j)!==!0&&v.set(j,!1)}},[y,d.length,d.join("-")]);const m=[];if(c!==w){let k=[...c];for(let j=0;j<y.length;j++){const C=y[j],P=ko(C);d.includes(P)||(k.splice(j,0,C),m.push(C))}o==="wait"&&m.length&&(k=m),h(Kf(k)),x(c);return}const{forceRender:g}=b.useContext(Ec);return u.jsx(u.Fragment,{children:y.map(k=>{const j=ko(k),C=s&&!a?!1:c===y||d.includes(j),P=()=>{if(v.has(j))v.set(j,!0);else return;let S=!0;v.forEach(_=>{_||(S=!1)}),S&&(g==null||g(),h(p.current),s&&(l==null||l()),r&&r())};return u.jsx(w2,{isPresent:C,initial:!f.current||n?void 0:!1,custom:C?void 0:t,presenceAffectsLayout:i,mode:o,onExitComplete:C?void 0:P,children:k},j)})})},Ye=e=>e;let m0=Ye;function Rc(e){let t;return()=>(t===void 0&&(t=e()),t)}const Cr=(e,t,n)=>{const r=t-e;return r===0?1:(n-e)/r},zt=e=>e*1e3,Dt=e=>e/1e3,S2={useManualTiming:!1};function j2(e){let t=new Set,n=new Set,r=!1,i=!1;const o=new WeakSet;let s={delta:0,timestamp:0,isProcessing:!1};function a(c){o.has(c)&&(l.schedule(c),e()),c(s)}const l={schedule:(c,d=!1,f=!1)=>{const v=f&&r?t:n;return d&&o.add(c),v.has(c)||v.add(c),c},cancel:c=>{n.delete(c),o.delete(c)},process:c=>{if(s=c,r){i=!0;return}r=!0,[t,n]=[n,t],t.forEach(a),t.clear(),r=!1,i&&(i=!1,l.process(c))}};return l}const So=["read","resolveKeyframes","update","preRender","render","postRender"],E2=40;function g0(e,t){let n=!1,r=!0;const i={delta:0,timestamp:0,isProcessing:!1},o=()=>n=!0,s=So.reduce((h,m)=>(h[m]=j2(o),h),{}),{read:a,resolveKeyframes:l,update:c,preRender:d,render:f,postRender:p}=s,v=()=>{const h=performance.now();n=!1,i.delta=r?1e3/60:Math.max(Math.min(h-i.timestamp,E2),1),i.timestamp=h,i.isProcessing=!0,a.process(i),l.process(i),c.process(i),d.process(i),f.process(i),p.process(i),i.isProcessing=!1,n&&t&&(r=!1,e(v))},w=()=>{n=!0,r=!0,i.isProcessing||e(v)};return{schedule:So.reduce((h,m)=>{const g=s[m];return h[m]=(k,j=!1,C=!1)=>(n||w(),g.schedule(k,j,C)),h},{}),cancel:h=>{for(let m=0;m<So.length;m++)s[So[m]].cancel(h)},state:i,steps:s}}const{schedule:Z,cancel:dn,state:Se,steps:za}=g0(typeof requestAnimationFrame<"u"?requestAnimationFrame:Ye,!0),v0=b.createContext({strict:!1}),Gf={animation:["animate","variants","whileHover","whileTap","exit","whileInView","whileFocus","whileDrag"],exit:["exit"],drag:["drag","dragControls"],focus:["whileFocus"],hover:["whileHover","onHoverStart","onHoverEnd"],tap:["whileTap","onTap","onTapStart","onTapCancel"],pan:["onPan","onPanStart","onPanSessionStart","onPanEnd"],inView:["whileInView","onViewportEnter","onViewportLeave"],layout:["layout","layoutId"]},Pr={};for(const e in Gf)Pr[e]={isEnabled:t=>Gf[e].some(n=>!!t[n])};function C2(e){for(const t in e)Pr[t]={...Pr[t],...e[t]}}const P2=new Set(["animate","exit","variants","initial","style","values","variants","transition","transformTemplate","custom","inherit","onBeforeLayoutMeasure","onAnimationStart","onAnimationComplete","onUpdate","onDragStart","onDrag","onDragEnd","onMeasureDragConstraints","onDirectionLock","onDragTransitionEnd","_dragX","_dragY","onHoverStart","onHoverEnd","onViewportEnter","onViewportLeave","globalTapTarget","ignoreStrict","viewport"]);function ws(e){return e.startsWith("while")||e.startsWith("drag")&&e!=="draggable"||e.startsWith("layout")||e.startsWith("onTap")||e.startsWith("onPan")||e.startsWith("onLayout")||P2.has(e)}let x0=e=>!ws(e);function T2(e){e&&(x0=t=>t.startsWith("on")?!ws(t):e(t))}try{T2(require("@emotion/is-prop-valid").default)}catch{}function R2(e,t,n){const r={};for(const i in e)i==="values"&&typeof e.values=="object"||(x0(i)||n===!0&&ws(i)||!t&&!ws(i)||e.draggable&&i.startsWith("onDrag"))&&(r[i]=e[i]);return r}function N2(e){if(typeof Proxy>"u")return e;const t=new Map,n=(...r)=>e(...r);return new Proxy(n,{get:(r,i)=>i==="create"?e:(t.has(i)||t.set(i,e(i)),t.get(i))})}const Qs=b.createContext({});function _i(e){return typeof e=="string"||Array.isArray(e)}function Js(e){return e!==null&&typeof e=="object"&&typeof e.start=="function"}const Nc=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],Ac=["initial",...Nc];function Zs(e){return Js(e.animate)||Ac.some(t=>_i(e[t]))}function y0(e){return!!(Zs(e)||e.variants)}function A2(e,t){if(Zs(e)){const{initial:n,animate:r}=e;return{initial:n===!1||_i(n)?n:void 0,animate:_i(r)?r:void 0}}return e.inherit!==!1?t:{}}function L2(e){const{initial:t,animate:n}=A2(e,b.useContext(Qs));return b.useMemo(()=>({initial:t,animate:n}),[Yf(t),Yf(n)])}function Yf(e){return Array.isArray(e)?e.join(" "):e}const _2=Symbol.for("motionComponentSymbol");function ar(e){return e&&typeof e=="object"&&Object.prototype.hasOwnProperty.call(e,"current")}function M2(e,t,n){return b.useCallback(r=>{r&&e.onMount&&e.onMount(r),t&&(r?t.mount(r):t.unmount()),n&&(typeof n=="function"?n(r):ar(n)&&(n.current=r))},[t])}const Lc=e=>e.replace(/([a-z])([A-Z])/gu,"$1-$2").toLowerCase(),z2="framerAppearId",w0="data-"+Lc(z2),{schedule:_c}=g0(queueMicrotask,!1),b0=b.createContext({});function D2(e,t,n,r,i){var o,s;const{visualElement:a}=b.useContext(Qs),l=b.useContext(v0),c=b.useContext(qs),d=b.useContext(Pc).reducedMotion,f=b.useRef(null);r=r||l.renderer,!f.current&&r&&(f.current=r(e,{visualState:t,parent:a,props:n,presenceContext:c,blockInitialAnimation:c?c.initial===!1:!1,reducedMotionConfig:d}));const p=f.current,v=b.useContext(b0);p&&!p.projection&&i&&(p.type==="html"||p.type==="svg")&&O2(f.current,n,i,v);const w=b.useRef(!1);b.useInsertionEffect(()=>{p&&w.current&&p.update(n,c)});const x=n[w0],y=b.useRef(!!x&&!(!((o=window.MotionHandoffIsComplete)===null||o===void 0)&&o.call(window,x))&&((s=window.MotionHasOptimisedAnimation)===null||s===void 0?void 0:s.call(window,x)));return h0(()=>{p&&(w.current=!0,window.MotionIsMounted=!0,p.updateFeatures(),_c.render(p.render),y.current&&p.animationState&&p.animationState.animateChanges())}),b.useEffect(()=>{p&&(!y.current&&p.animationState&&p.animationState.animateChanges(),y.current&&(queueMicrotask(()=>{var h;(h=window.MotionHandoffMarkAsComplete)===null||h===void 0||h.call(window,x)}),y.current=!1))}),p}function O2(e,t,n,r){const{layoutId:i,layout:o,drag:s,dragConstraints:a,layoutScroll:l,layoutRoot:c}=t;e.projection=new n(e.latestValues,t["data-framer-portal-id"]?void 0:k0(e.parent)),e.projection.setOptions({layoutId:i,layout:o,alwaysMeasureLayout:!!s||a&&ar(a),visualElement:e,animationType:typeof o=="string"?o:"both",initialPromotionConfig:r,layoutScroll:l,layoutRoot:c})}function k0(e){if(e)return e.options.allowProjection!==!1?e.projection:k0(e.parent)}function I2({preloadedFeatures:e,createVisualElement:t,useRender:n,useVisualState:r,Component:i}){var o,s;e&&C2(e);function a(c,d){let f;const p={...b.useContext(Pc),...c,layoutId:F2(c)},{isStatic:v}=p,w=L2(c),x=r(c,v);if(!v&&Tc){V2();const y=B2(p);f=y.MeasureLayout,w.visualElement=D2(i,x,p,t,y.ProjectionNode)}return u.jsxs(Qs.Provider,{value:w,children:[f&&w.visualElement?u.jsx(f,{visualElement:w.visualElement,...p}):null,n(i,c,M2(x,w.visualElement,d),x,v,w.visualElement)]})}a.displayName=`motion.${typeof i=="string"?i:`create(${(s=(o=i.displayName)!==null&&o!==void 0?o:i.name)!==null&&s!==void 0?s:""})`}`;const l=b.forwardRef(a);return l[_2]=i,l}function F2({layoutId:e}){const t=b.useContext(Ec).id;return t&&e!==void 0?t+"-"+e:e}function V2(e,t){b.useContext(v0).strict}function B2(e){const{drag:t,layout:n}=Pr;if(!t&&!n)return{};const r={...t,...n};return{MeasureLayout:t!=null&&t.isEnabled(e)||n!=null&&n.isEnabled(e)?r.MeasureLayout:void 0,ProjectionNode:r.ProjectionNode}}const U2=["animate","circle","defs","desc","ellipse","g","image","line","filter","marker","mask","metadata","path","pattern","polygon","polyline","rect","stop","switch","symbol","svg","text","tspan","use","view"];function Mc(e){return typeof e!="string"||e.includes("-")?!1:!!(U2.indexOf(e)>-1||/[A-Z]/u.test(e))}function Xf(e){const t=[{},{}];return e==null||e.values.forEach((n,r)=>{t[0][r]=n.get(),t[1][r]=n.getVelocity()}),t}function zc(e,t,n,r){if(typeof t=="function"){const[i,o]=Xf(r);t=t(n!==void 0?n:e.custom,i,o)}if(typeof t=="string"&&(t=e.variants&&e.variants[t]),typeof t=="function"){const[i,o]=Xf(r);t=t(n!==void 0?n:e.custom,i,o)}return t}const tu=e=>Array.isArray(e),$2=e=>!!(e&&typeof e=="object"&&e.mix&&e.toValue),W2=e=>tu(e)?e[e.length-1]||0:e,Ae=e=>!!(e&&e.getVelocity);function Ho(e){const t=Ae(e)?e.get():e;return $2(t)?t.toValue():t}function H2({scrapeMotionValuesFromProps:e,createRenderState:t,onUpdate:n},r,i,o){const s={latestValues:K2(r,i,o,e),renderState:t()};return n&&(s.onMount=a=>n({props:r,current:a,...s}),s.onUpdate=a=>n(a)),s}const S0=e=>(t,n)=>{const r=b.useContext(Qs),i=b.useContext(qs),o=()=>H2(e,t,r,i);return n?o():Cc(o)};function K2(e,t,n,r){const i={},o=r(e,{});for(const p in o)i[p]=Ho(o[p]);let{initial:s,animate:a}=e;const l=Zs(e),c=y0(e);t&&c&&!l&&e.inherit!==!1&&(s===void 0&&(s=t.initial),a===void 0&&(a=t.animate));let d=n?n.initial===!1:!1;d=d||s===!1;const f=d?a:s;if(f&&typeof f!="boolean"&&!Js(f)){const p=Array.isArray(f)?f:[f];for(let v=0;v<p.length;v++){const w=zc(e,p[v]);if(w){const{transitionEnd:x,transition:y,...h}=w;for(const m in h){let g=h[m];if(Array.isArray(g)){const k=d?g.length-1:0;g=g[k]}g!==null&&(i[m]=g)}for(const m in x)i[m]=x[m]}}}return i}const Mr=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],Kn=new Set(Mr),j0=e=>t=>typeof t=="string"&&t.startsWith(e),E0=j0("--"),G2=j0("var(--"),Dc=e=>G2(e)?Y2.test(e.split("/*")[0].trim()):!1,Y2=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu,C0=(e,t)=>t&&typeof e=="number"?t.transform(e):e,Bt=(e,t,n)=>n>t?t:n<e?e:n,zr={test:e=>typeof e=="number",parse:parseFloat,transform:e=>e},Mi={...zr,transform:e=>Bt(0,1,e)},jo={...zr,default:1},Ji=e=>({test:t=>typeof t=="string"&&t.endsWith(e)&&t.split(" ").length===1,parse:parseFloat,transform:t=>`${t}${e}`}),Ht=Ji("deg"),Ct=Ji("%"),B=Ji("px"),X2=Ji("vh"),q2=Ji("vw"),qf={...Ct,parse:e=>Ct.parse(e)/100,transform:e=>Ct.transform(e*100)},Q2={borderWidth:B,borderTopWidth:B,borderRightWidth:B,borderBottomWidth:B,borderLeftWidth:B,borderRadius:B,radius:B,borderTopLeftRadius:B,borderTopRightRadius:B,borderBottomRightRadius:B,borderBottomLeftRadius:B,width:B,maxWidth:B,height:B,maxHeight:B,top:B,right:B,bottom:B,left:B,padding:B,paddingTop:B,paddingRight:B,paddingBottom:B,paddingLeft:B,margin:B,marginTop:B,marginRight:B,marginBottom:B,marginLeft:B,backgroundPositionX:B,backgroundPositionY:B},J2={rotate:Ht,rotateX:Ht,rotateY:Ht,rotateZ:Ht,scale:jo,scaleX:jo,scaleY:jo,scaleZ:jo,skew:Ht,skewX:Ht,skewY:Ht,distance:B,translateX:B,translateY:B,translateZ:B,x:B,y:B,z:B,perspective:B,transformPerspective:B,opacity:Mi,originX:qf,originY:qf,originZ:B},Qf={...zr,transform:Math.round},Oc={...Q2,...J2,zIndex:Qf,size:B,fillOpacity:Mi,strokeOpacity:Mi,numOctaves:Qf},Z2={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},ek=Mr.length;function tk(e,t,n){let r="",i=!0;for(let o=0;o<ek;o++){const s=Mr[o],a=e[s];if(a===void 0)continue;let l=!0;if(typeof a=="number"?l=a===(s.startsWith("scale")?1:0):l=parseFloat(a)===0,!l||n){const c=C0(a,Oc[s]);if(!l){i=!1;const d=Z2[s]||s;r+=`${d}(${c}) `}n&&(t[s]=c)}}return r=r.trim(),n?r=n(t,i?"":r):i&&(r="none"),r}function Ic(e,t,n){const{style:r,vars:i,transformOrigin:o}=e;let s=!1,a=!1;for(const l in t){const c=t[l];if(Kn.has(l)){s=!0;continue}else if(E0(l)){i[l]=c;continue}else{const d=C0(c,Oc[l]);l.startsWith("origin")?(a=!0,o[l]=d):r[l]=d}}if(t.transform||(s||n?r.transform=tk(t,e.transform,n):r.transform&&(r.transform="none")),a){const{originX:l="50%",originY:c="50%",originZ:d=0}=o;r.transformOrigin=`${l} ${c} ${d}`}}const nk={offset:"stroke-dashoffset",array:"stroke-dasharray"},rk={offset:"strokeDashoffset",array:"strokeDasharray"};function ik(e,t,n=1,r=0,i=!0){e.pathLength=1;const o=i?nk:rk;e[o.offset]=B.transform(-r);const s=B.transform(t),a=B.transform(n);e[o.array]=`${s} ${a}`}function Jf(e,t,n){return typeof e=="string"?e:B.transform(t+n*e)}function ok(e,t,n){const r=Jf(t,e.x,e.width),i=Jf(n,e.y,e.height);return`${r} ${i}`}function Fc(e,{attrX:t,attrY:n,attrScale:r,originX:i,originY:o,pathLength:s,pathSpacing:a=1,pathOffset:l=0,...c},d,f){if(Ic(e,c,f),d){e.style.viewBox&&(e.attrs.viewBox=e.style.viewBox);return}e.attrs=e.style,e.style={};const{attrs:p,style:v,dimensions:w}=e;p.transform&&(w&&(v.transform=p.transform),delete p.transform),w&&(i!==void 0||o!==void 0||v.transform)&&(v.transformOrigin=ok(w,i!==void 0?i:.5,o!==void 0?o:.5)),t!==void 0&&(p.x=t),n!==void 0&&(p.y=n),r!==void 0&&(p.scale=r),s!==void 0&&ik(p,s,a,l,!1)}const Vc=()=>({style:{},transform:{},transformOrigin:{},vars:{}}),P0=()=>({...Vc(),attrs:{}}),Bc=e=>typeof e=="string"&&e.toLowerCase()==="svg";function T0(e,{style:t,vars:n},r,i){Object.assign(e.style,t,i&&i.getProjectionStyles(r));for(const o in n)e.style.setProperty(o,n[o])}const R0=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]);function N0(e,t,n,r){T0(e,t,void 0,r);for(const i in t.attrs)e.setAttribute(R0.has(i)?i:Lc(i),t.attrs[i])}const bs={};function sk(e){Object.assign(bs,e)}function A0(e,{layout:t,layoutId:n}){return Kn.has(e)||e.startsWith("origin")||(t||n!==void 0)&&(!!bs[e]||e==="opacity")}function Uc(e,t,n){var r;const{style:i}=e,o={};for(const s in i)(Ae(i[s])||t.style&&Ae(t.style[s])||A0(s,e)||((r=n==null?void 0:n.getValue(s))===null||r===void 0?void 0:r.liveStyle)!==void 0)&&(o[s]=i[s]);return o}function L0(e,t,n){const r=Uc(e,t,n);for(const i in e)if(Ae(e[i])||Ae(t[i])){const o=Mr.indexOf(i)!==-1?"attr"+i.charAt(0).toUpperCase()+i.substring(1):i;r[o]=e[i]}return r}function ak(e,t){try{t.dimensions=typeof e.getBBox=="function"?e.getBBox():e.getBoundingClientRect()}catch{t.dimensions={x:0,y:0,width:0,height:0}}}const Zf=["x","y","width","height","cx","cy","r"],lk={useVisualState:S0({scrapeMotionValuesFromProps:L0,createRenderState:P0,onUpdate:({props:e,prevProps:t,current:n,renderState:r,latestValues:i})=>{if(!n)return;let o=!!e.drag;if(!o){for(const a in i)if(Kn.has(a)){o=!0;break}}if(!o)return;let s=!t;if(t)for(let a=0;a<Zf.length;a++){const l=Zf[a];e[l]!==t[l]&&(s=!0)}s&&Z.read(()=>{ak(n,r),Z.render(()=>{Fc(r,i,Bc(n.tagName),e.transformTemplate),N0(n,r)})})}})},uk={useVisualState:S0({scrapeMotionValuesFromProps:Uc,createRenderState:Vc})};function _0(e,t,n){for(const r in t)!Ae(t[r])&&!A0(r,n)&&(e[r]=t[r])}function ck({transformTemplate:e},t){return b.useMemo(()=>{const n=Vc();return Ic(n,t,e),Object.assign({},n.vars,n.style)},[t])}function dk(e,t){const n=e.style||{},r={};return _0(r,n,e),Object.assign(r,ck(e,t)),r}function fk(e,t){const n={},r=dk(e,t);return e.drag&&e.dragListener!==!1&&(n.draggable=!1,r.userSelect=r.WebkitUserSelect=r.WebkitTouchCallout="none",r.touchAction=e.drag===!0?"none":`pan-${e.drag==="x"?"y":"x"}`),e.tabIndex===void 0&&(e.onTap||e.onTapStart||e.whileTap)&&(n.tabIndex=0),n.style=r,n}function pk(e,t,n,r){const i=b.useMemo(()=>{const o=P0();return Fc(o,t,Bc(r),e.transformTemplate),{...o.attrs,style:{...o.style}}},[t]);if(e.style){const o={};_0(o,e.style,e),i.style={...o,...i.style}}return i}function hk(e=!1){return(n,r,i,{latestValues:o},s)=>{const l=(Mc(n)?pk:fk)(r,o,s,n),c=R2(r,typeof n=="string",e),d=n!==b.Fragment?{...c,...l,ref:i}:{},{children:f}=r,p=b.useMemo(()=>Ae(f)?f.get():f,[f]);return b.createElement(n,{...d,children:p})}}function mk(e,t){return function(r,{forwardMotionProps:i}={forwardMotionProps:!1}){const s={...Mc(r)?lk:uk,preloadedFeatures:e,useRender:hk(i),createVisualElement:t,Component:r};return I2(s)}}function M0(e,t){if(!Array.isArray(t))return!1;const n=t.length;if(n!==e.length)return!1;for(let r=0;r<n;r++)if(t[r]!==e[r])return!1;return!0}function ea(e,t,n){const r=e.getProps();return zc(r,t,n!==void 0?n:r.custom,e)}const gk=Rc(()=>window.ScrollTimeline!==void 0);class vk{constructor(t){this.stop=()=>this.runAll("stop"),this.animations=t.filter(Boolean)}get finished(){return Promise.all(this.animations.map(t=>"finished"in t?t.finished:t))}getAll(t){return this.animations[0][t]}setAll(t,n){for(let r=0;r<this.animations.length;r++)this.animations[r][t]=n}attachTimeline(t,n){const r=this.animations.map(i=>{if(gk()&&i.attachTimeline)return i.attachTimeline(t);if(typeof n=="function")return n(i)});return()=>{r.forEach((i,o)=>{i&&i(),this.animations[o].stop()})}}get time(){return this.getAll("time")}set time(t){this.setAll("time",t)}get speed(){return this.getAll("speed")}set speed(t){this.setAll("speed",t)}get startTime(){return this.getAll("startTime")}get duration(){let t=0;for(let n=0;n<this.animations.length;n++)t=Math.max(t,this.animations[n].duration);return t}runAll(t){this.animations.forEach(n=>n[t]())}flatten(){this.runAll("flatten")}play(){this.runAll("play")}pause(){this.runAll("pause")}cancel(){this.runAll("cancel")}complete(){this.runAll("complete")}}class xk extends vk{then(t,n){return Promise.all(this.animations).then(t).catch(n)}}function $c(e,t){return e?e[t]||e.default||e:void 0}const nu=2e4;function z0(e){let t=0;const n=50;let r=e.next(t);for(;!r.done&&t<nu;)t+=n,r=e.next(t);return t>=nu?1/0:t}function Wc(e){return typeof e=="function"}function ep(e,t){e.timeline=t,e.onfinish=null}const Hc=e=>Array.isArray(e)&&typeof e[0]=="number",yk={linearEasing:void 0};function wk(e,t){const n=Rc(e);return()=>{var r;return(r=yk[t])!==null&&r!==void 0?r:n()}}const ks=wk(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing"),D0=(e,t,n=10)=>{let r="";const i=Math.max(Math.round(t/n),2);for(let o=0;o<i;o++)r+=e(Cr(0,i-1,o))+", ";return`linear(${r.substring(0,r.length-2)})`};function O0(e){return!!(typeof e=="function"&&ks()||!e||typeof e=="string"&&(e in ru||ks())||Hc(e)||Array.isArray(e)&&e.every(O0))}const Jr=([e,t,n,r])=>`cubic-bezier(${e}, ${t}, ${n}, ${r})`,ru={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:Jr([0,.65,.55,1]),circOut:Jr([.55,0,1,.45]),backIn:Jr([.31,.01,.66,-.59]),backOut:Jr([.33,1.53,.69,.99])};function I0(e,t){if(e)return typeof e=="function"&&ks()?D0(e,t):Hc(e)?Jr(e):Array.isArray(e)?e.map(n=>I0(n,t)||ru.easeOut):ru[e]}const ft={x:!1,y:!1};function F0(){return ft.x||ft.y}function bk(e,t,n){var r;if(e instanceof Element)return[e];if(typeof e=="string"){let i=document;const o=(r=void 0)!==null&&r!==void 0?r:i.querySelectorAll(e);return o?Array.from(o):[]}return Array.from(e)}function V0(e,t){const n=bk(e),r=new AbortController,i={passive:!0,...t,signal:r.signal};return[n,i,()=>r.abort()]}function tp(e){return t=>{t.pointerType==="touch"||F0()||e(t)}}function kk(e,t,n={}){const[r,i,o]=V0(e,n),s=tp(a=>{const{target:l}=a,c=t(a);if(typeof c!="function"||!l)return;const d=tp(f=>{c(f),l.removeEventListener("pointerleave",d)});l.addEventListener("pointerleave",d,i)});return r.forEach(a=>{a.addEventListener("pointerenter",s,i)}),o}const B0=(e,t)=>t?e===t?!0:B0(e,t.parentElement):!1,Kc=e=>e.pointerType==="mouse"?typeof e.button!="number"||e.button<=0:e.isPrimary!==!1,Sk=new Set(["BUTTON","INPUT","SELECT","TEXTAREA","A"]);function jk(e){return Sk.has(e.tagName)||e.tabIndex!==-1}const Zr=new WeakSet;function np(e){return t=>{t.key==="Enter"&&e(t)}}function Da(e,t){e.dispatchEvent(new PointerEvent("pointer"+t,{isPrimary:!0,bubbles:!0}))}const Ek=(e,t)=>{const n=e.currentTarget;if(!n)return;const r=np(()=>{if(Zr.has(n))return;Da(n,"down");const i=np(()=>{Da(n,"up")}),o=()=>Da(n,"cancel");n.addEventListener("keyup",i,t),n.addEventListener("blur",o,t)});n.addEventListener("keydown",r,t),n.addEventListener("blur",()=>n.removeEventListener("keydown",r),t)};function rp(e){return Kc(e)&&!F0()}function Ck(e,t,n={}){const[r,i,o]=V0(e,n),s=a=>{const l=a.currentTarget;if(!rp(a)||Zr.has(l))return;Zr.add(l);const c=t(a),d=(v,w)=>{window.removeEventListener("pointerup",f),window.removeEventListener("pointercancel",p),!(!rp(v)||!Zr.has(l))&&(Zr.delete(l),typeof c=="function"&&c(v,{success:w}))},f=v=>{d(v,n.useGlobalTarget||B0(l,v.target))},p=v=>{d(v,!1)};window.addEventListener("pointerup",f,i),window.addEventListener("pointercancel",p,i)};return r.forEach(a=>{!jk(a)&&a.getAttribute("tabindex")===null&&(a.tabIndex=0),(n.useGlobalTarget?window:a).addEventListener("pointerdown",s,i),a.addEventListener("focus",c=>Ek(c,i),i)}),o}function Pk(e){return e==="x"||e==="y"?ft[e]?null:(ft[e]=!0,()=>{ft[e]=!1}):ft.x||ft.y?null:(ft.x=ft.y=!0,()=>{ft.x=ft.y=!1})}const U0=new Set(["width","height","top","left","right","bottom",...Mr]);let Ko;function Tk(){Ko=void 0}const Pt={now:()=>(Ko===void 0&&Pt.set(Se.isProcessing||S2.useManualTiming?Se.timestamp:performance.now()),Ko),set:e=>{Ko=e,queueMicrotask(Tk)}};function Gc(e,t){e.indexOf(t)===-1&&e.push(t)}function Yc(e,t){const n=e.indexOf(t);n>-1&&e.splice(n,1)}class Xc{constructor(){this.subscriptions=[]}add(t){return Gc(this.subscriptions,t),()=>Yc(this.subscriptions,t)}notify(t,n,r){const i=this.subscriptions.length;if(i)if(i===1)this.subscriptions[0](t,n,r);else for(let o=0;o<i;o++){const s=this.subscriptions[o];s&&s(t,n,r)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}function $0(e,t){return t?e*(1e3/t):0}const ip=30,Rk=e=>!isNaN(parseFloat(e));class Nk{constructor(t,n={}){this.version="11.18.2",this.canTrackVelocity=null,this.events={},this.updateAndNotify=(r,i=!0)=>{const o=Pt.now();this.updatedAt!==o&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(r),this.current!==this.prev&&this.events.change&&this.events.change.notify(this.current),i&&this.events.renderRequest&&this.events.renderRequest.notify(this.current)},this.hasAnimated=!1,this.setCurrent(t),this.owner=n.owner}setCurrent(t){this.current=t,this.updatedAt=Pt.now(),this.canTrackVelocity===null&&t!==void 0&&(this.canTrackVelocity=Rk(this.current))}setPrevFrameValue(t=this.current){this.prevFrameValue=t,this.prevUpdatedAt=this.updatedAt}onChange(t){return this.on("change",t)}on(t,n){this.events[t]||(this.events[t]=new Xc);const r=this.events[t].add(n);return t==="change"?()=>{r(),Z.read(()=>{this.events.change.getSize()||this.stop()})}:r}clearListeners(){for(const t in this.events)this.events[t].clear()}attach(t,n){this.passiveEffect=t,this.stopPassiveEffect=n}set(t,n=!0){!n||!this.passiveEffect?this.updateAndNotify(t,n):this.passiveEffect(t,this.updateAndNotify)}setWithVelocity(t,n,r){this.set(n),this.prev=void 0,this.prevFrameValue=t,this.prevUpdatedAt=this.updatedAt-r}jump(t,n=!0){this.updateAndNotify(t),this.prev=t,this.prevUpdatedAt=this.prevFrameValue=void 0,n&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}get(){return this.current}getPrevious(){return this.prev}getVelocity(){const t=Pt.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||t-this.updatedAt>ip)return 0;const n=Math.min(this.updatedAt-this.prevUpdatedAt,ip);return $0(parseFloat(this.current)-parseFloat(this.prevFrameValue),n)}start(t){return this.stop(),new Promise(n=>{this.hasAnimated=!0,this.animation=t(n),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function zi(e,t){return new Nk(e,t)}function Ak(e,t,n){e.hasValue(t)?e.getValue(t).set(n):e.addValue(t,zi(n))}function Lk(e,t){const n=ea(e,t);let{transitionEnd:r={},transition:i={},...o}=n||{};o={...o,...r};for(const s in o){const a=W2(o[s]);Ak(e,s,a)}}function _k(e){return!!(Ae(e)&&e.add)}function iu(e,t){const n=e.getValue("willChange");if(_k(n))return n.add(t)}function W0(e){return e.props[w0]}const H0=(e,t,n)=>(((1-3*n+3*t)*e+(3*n-6*t))*e+3*t)*e,Mk=1e-7,zk=12;function Dk(e,t,n,r,i){let o,s,a=0;do s=t+(n-t)/2,o=H0(s,r,i)-e,o>0?n=s:t=s;while(Math.abs(o)>Mk&&++a<zk);return s}function Zi(e,t,n,r){if(e===t&&n===r)return Ye;const i=o=>Dk(o,0,1,e,n);return o=>o===0||o===1?o:H0(i(o),t,r)}const K0=e=>t=>t<=.5?e(2*t)/2:(2-e(2*(1-t)))/2,G0=e=>t=>1-e(1-t),Y0=Zi(.33,1.53,.69,.99),qc=G0(Y0),X0=K0(qc),q0=e=>(e*=2)<1?.5*qc(e):.5*(2-Math.pow(2,-10*(e-1))),Qc=e=>1-Math.sin(Math.acos(e)),Q0=G0(Qc),J0=K0(Qc),Z0=e=>/^0[^.\s]+$/u.test(e);function Ok(e){return typeof e=="number"?e===0:e!==null?e==="none"||e==="0"||Z0(e):!0}const ci=e=>Math.round(e*1e5)/1e5,Jc=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function Ik(e){return e==null}const Fk=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,Zc=(e,t)=>n=>!!(typeof n=="string"&&Fk.test(n)&&n.startsWith(e)||t&&!Ik(n)&&Object.prototype.hasOwnProperty.call(n,t)),ev=(e,t,n)=>r=>{if(typeof r!="string")return r;const[i,o,s,a]=r.match(Jc);return{[e]:parseFloat(i),[t]:parseFloat(o),[n]:parseFloat(s),alpha:a!==void 0?parseFloat(a):1}},Vk=e=>Bt(0,255,e),Oa={...zr,transform:e=>Math.round(Vk(e))},An={test:Zc("rgb","red"),parse:ev("red","green","blue"),transform:({red:e,green:t,blue:n,alpha:r=1})=>"rgba("+Oa.transform(e)+", "+Oa.transform(t)+", "+Oa.transform(n)+", "+ci(Mi.transform(r))+")"};function Bk(e){let t="",n="",r="",i="";return e.length>5?(t=e.substring(1,3),n=e.substring(3,5),r=e.substring(5,7),i=e.substring(7,9)):(t=e.substring(1,2),n=e.substring(2,3),r=e.substring(3,4),i=e.substring(4,5),t+=t,n+=n,r+=r,i+=i),{red:parseInt(t,16),green:parseInt(n,16),blue:parseInt(r,16),alpha:i?parseInt(i,16)/255:1}}const ou={test:Zc("#"),parse:Bk,transform:An.transform},lr={test:Zc("hsl","hue"),parse:ev("hue","saturation","lightness"),transform:({hue:e,saturation:t,lightness:n,alpha:r=1})=>"hsla("+Math.round(e)+", "+Ct.transform(ci(t))+", "+Ct.transform(ci(n))+", "+ci(Mi.transform(r))+")"},Te={test:e=>An.test(e)||ou.test(e)||lr.test(e),parse:e=>An.test(e)?An.parse(e):lr.test(e)?lr.parse(e):ou.parse(e),transform:e=>typeof e=="string"?e:e.hasOwnProperty("red")?An.transform(e):lr.transform(e)},Uk=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function $k(e){var t,n;return isNaN(e)&&typeof e=="string"&&(((t=e.match(Jc))===null||t===void 0?void 0:t.length)||0)+(((n=e.match(Uk))===null||n===void 0?void 0:n.length)||0)>0}const tv="number",nv="color",Wk="var",Hk="var(",op="${}",Kk=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function Di(e){const t=e.toString(),n=[],r={color:[],number:[],var:[]},i=[];let o=0;const a=t.replace(Kk,l=>(Te.test(l)?(r.color.push(o),i.push(nv),n.push(Te.parse(l))):l.startsWith(Hk)?(r.var.push(o),i.push(Wk),n.push(l)):(r.number.push(o),i.push(tv),n.push(parseFloat(l))),++o,op)).split(op);return{values:n,split:a,indexes:r,types:i}}function rv(e){return Di(e).values}function iv(e){const{split:t,types:n}=Di(e),r=t.length;return i=>{let o="";for(let s=0;s<r;s++)if(o+=t[s],i[s]!==void 0){const a=n[s];a===tv?o+=ci(i[s]):a===nv?o+=Te.transform(i[s]):o+=i[s]}return o}}const Gk=e=>typeof e=="number"?0:e;function Yk(e){const t=rv(e);return iv(e)(t.map(Gk))}const fn={test:$k,parse:rv,createTransformer:iv,getAnimatableNone:Yk},Xk=new Set(["brightness","contrast","saturate","opacity"]);function qk(e){const[t,n]=e.slice(0,-1).split("(");if(t==="drop-shadow")return e;const[r]=n.match(Jc)||[];if(!r)return e;const i=n.replace(r,"");let o=Xk.has(t)?1:0;return r!==n&&(o*=100),t+"("+o+i+")"}const Qk=/\b([a-z-]*)\(.*?\)/gu,su={...fn,getAnimatableNone:e=>{const t=e.match(Qk);return t?t.map(qk).join(" "):e}},Jk={...Oc,color:Te,backgroundColor:Te,outlineColor:Te,fill:Te,stroke:Te,borderColor:Te,borderTopColor:Te,borderRightColor:Te,borderBottomColor:Te,borderLeftColor:Te,filter:su,WebkitFilter:su},ed=e=>Jk[e];function ov(e,t){let n=ed(e);return n!==su&&(n=fn),n.getAnimatableNone?n.getAnimatableNone(t):void 0}const Zk=new Set(["auto","none","0"]);function eS(e,t,n){let r=0,i;for(;r<e.length&&!i;){const o=e[r];typeof o=="string"&&!Zk.has(o)&&Di(o).values.length&&(i=e[r]),r++}if(i&&n)for(const o of t)e[o]=ov(n,i)}const sp=e=>e===zr||e===B,ap=(e,t)=>parseFloat(e.split(", ")[t]),lp=(e,t)=>(n,{transform:r})=>{if(r==="none"||!r)return 0;const i=r.match(/^matrix3d\((.+)\)$/u);if(i)return ap(i[1],t);{const o=r.match(/^matrix\((.+)\)$/u);return o?ap(o[1],e):0}},tS=new Set(["x","y","z"]),nS=Mr.filter(e=>!tS.has(e));function rS(e){const t=[];return nS.forEach(n=>{const r=e.getValue(n);r!==void 0&&(t.push([n,r.get()]),r.set(n.startsWith("scale")?1:0))}),t}const Tr={width:({x:e},{paddingLeft:t="0",paddingRight:n="0"})=>e.max-e.min-parseFloat(t)-parseFloat(n),height:({y:e},{paddingTop:t="0",paddingBottom:n="0"})=>e.max-e.min-parseFloat(t)-parseFloat(n),top:(e,{top:t})=>parseFloat(t),left:(e,{left:t})=>parseFloat(t),bottom:({y:e},{top:t})=>parseFloat(t)+(e.max-e.min),right:({x:e},{left:t})=>parseFloat(t)+(e.max-e.min),x:lp(4,13),y:lp(5,14)};Tr.translateX=Tr.x;Tr.translateY=Tr.y;const zn=new Set;let au=!1,lu=!1;function sv(){if(lu){const e=Array.from(zn).filter(r=>r.needsMeasurement),t=new Set(e.map(r=>r.element)),n=new Map;t.forEach(r=>{const i=rS(r);i.length&&(n.set(r,i),r.render())}),e.forEach(r=>r.measureInitialState()),t.forEach(r=>{r.render();const i=n.get(r);i&&i.forEach(([o,s])=>{var a;(a=r.getValue(o))===null||a===void 0||a.set(s)})}),e.forEach(r=>r.measureEndState()),e.forEach(r=>{r.suspendedScrollY!==void 0&&window.scrollTo(0,r.suspendedScrollY)})}lu=!1,au=!1,zn.forEach(e=>e.complete()),zn.clear()}function av(){zn.forEach(e=>{e.readKeyframes(),e.needsMeasurement&&(lu=!0)})}function iS(){av(),sv()}class td{constructor(t,n,r,i,o,s=!1){this.isComplete=!1,this.isAsync=!1,this.needsMeasurement=!1,this.isScheduled=!1,this.unresolvedKeyframes=[...t],this.onComplete=n,this.name=r,this.motionValue=i,this.element=o,this.isAsync=s}scheduleResolve(){this.isScheduled=!0,this.isAsync?(zn.add(this),au||(au=!0,Z.read(av),Z.resolveKeyframes(sv))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:t,name:n,element:r,motionValue:i}=this;for(let o=0;o<t.length;o++)if(t[o]===null)if(o===0){const s=i==null?void 0:i.get(),a=t[t.length-1];if(s!==void 0)t[0]=s;else if(r&&n){const l=r.readValue(n,a);l!=null&&(t[0]=l)}t[0]===void 0&&(t[0]=a),i&&s===void 0&&i.set(t[0])}else t[o]=t[o-1]}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(){this.isComplete=!0,this.onComplete(this.unresolvedKeyframes,this.finalKeyframe),zn.delete(this)}cancel(){this.isComplete||(this.isScheduled=!1,zn.delete(this))}resume(){this.isComplete||this.scheduleResolve()}}const lv=e=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e),oS=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function sS(e){const t=oS.exec(e);if(!t)return[,];const[,n,r,i]=t;return[`--${n??r}`,i]}function uv(e,t,n=1){const[r,i]=sS(e);if(!r)return;const o=window.getComputedStyle(t).getPropertyValue(r);if(o){const s=o.trim();return lv(s)?parseFloat(s):s}return Dc(i)?uv(i,t,n+1):i}const cv=e=>t=>t.test(e),aS={test:e=>e==="auto",parse:e=>e},dv=[zr,B,Ct,Ht,q2,X2,aS],up=e=>dv.find(cv(e));class fv extends td{constructor(t,n,r,i,o){super(t,n,r,i,o,!0)}readKeyframes(){const{unresolvedKeyframes:t,element:n,name:r}=this;if(!n||!n.current)return;super.readKeyframes();for(let l=0;l<t.length;l++){let c=t[l];if(typeof c=="string"&&(c=c.trim(),Dc(c))){const d=uv(c,n.current);d!==void 0&&(t[l]=d),l===t.length-1&&(this.finalKeyframe=c)}}if(this.resolveNoneKeyframes(),!U0.has(r)||t.length!==2)return;const[i,o]=t,s=up(i),a=up(o);if(s!==a)if(sp(s)&&sp(a))for(let l=0;l<t.length;l++){const c=t[l];typeof c=="string"&&(t[l]=parseFloat(c))}else this.needsMeasurement=!0}resolveNoneKeyframes(){const{unresolvedKeyframes:t,name:n}=this,r=[];for(let i=0;i<t.length;i++)Ok(t[i])&&r.push(i);r.length&&eS(t,r,n)}measureInitialState(){const{element:t,unresolvedKeyframes:n,name:r}=this;if(!t||!t.current)return;r==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=Tr[r](t.measureViewportBox(),window.getComputedStyle(t.current)),n[0]=this.measuredOrigin;const i=n[n.length-1];i!==void 0&&t.getValue(r,i).jump(i,!1)}measureEndState(){var t;const{element:n,name:r,unresolvedKeyframes:i}=this;if(!n||!n.current)return;const o=n.getValue(r);o&&o.jump(this.measuredOrigin,!1);const s=i.length-1,a=i[s];i[s]=Tr[r](n.measureViewportBox(),window.getComputedStyle(n.current)),a!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=a),!((t=this.removedTransforms)===null||t===void 0)&&t.length&&this.removedTransforms.forEach(([l,c])=>{n.getValue(l).set(c)}),this.resolveNoneKeyframes()}}const cp=(e,t)=>t==="zIndex"?!1:!!(typeof e=="number"||Array.isArray(e)||typeof e=="string"&&(fn.test(e)||e==="0")&&!e.startsWith("url("));function lS(e){const t=e[0];if(e.length===1)return!0;for(let n=0;n<e.length;n++)if(e[n]!==t)return!0}function uS(e,t,n,r){const i=e[0];if(i===null)return!1;if(t==="display"||t==="visibility")return!0;const o=e[e.length-1],s=cp(i,t),a=cp(o,t);return!s||!a?!1:lS(e)||(n==="spring"||Wc(n))&&r}const cS=e=>e!==null;function ta(e,{repeat:t,repeatType:n="loop"},r){const i=e.filter(cS),o=t&&n!=="loop"&&t%2===1?0:i.length-1;return!o||r===void 0?i[o]:r}const dS=40;class pv{constructor({autoplay:t=!0,delay:n=0,type:r="keyframes",repeat:i=0,repeatDelay:o=0,repeatType:s="loop",...a}){this.isStopped=!1,this.hasAttemptedResolve=!1,this.createdAt=Pt.now(),this.options={autoplay:t,delay:n,type:r,repeat:i,repeatDelay:o,repeatType:s,...a},this.updateFinishedPromise()}calcStartTime(){return this.resolvedAt?this.resolvedAt-this.createdAt>dS?this.resolvedAt:this.createdAt:this.createdAt}get resolved(){return!this._resolved&&!this.hasAttemptedResolve&&iS(),this._resolved}onKeyframesResolved(t,n){this.resolvedAt=Pt.now(),this.hasAttemptedResolve=!0;const{name:r,type:i,velocity:o,delay:s,onComplete:a,onUpdate:l,isGenerator:c}=this.options;if(!c&&!uS(t,r,i,o))if(s)this.options.duration=0;else{l&&l(ta(t,this.options,n)),a&&a(),this.resolveFinishedPromise();return}const d=this.initPlayback(t,n);d!==!1&&(this._resolved={keyframes:t,finalKeyframe:n,...d},this.onPostResolved())}onPostResolved(){}then(t,n){return this.currentFinishedPromise.then(t,n)}flatten(){this.options.type="keyframes",this.options.ease="linear"}updateFinishedPromise(){this.currentFinishedPromise=new Promise(t=>{this.resolveFinishedPromise=t})}}const oe=(e,t,n)=>e+(t-e)*n;function Ia(e,t,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*(2/3-n)*6:e}function fS({hue:e,saturation:t,lightness:n,alpha:r}){e/=360,t/=100,n/=100;let i=0,o=0,s=0;if(!t)i=o=s=n;else{const a=n<.5?n*(1+t):n+t-n*t,l=2*n-a;i=Ia(l,a,e+1/3),o=Ia(l,a,e),s=Ia(l,a,e-1/3)}return{red:Math.round(i*255),green:Math.round(o*255),blue:Math.round(s*255),alpha:r}}function Ss(e,t){return n=>n>0?t:e}const Fa=(e,t,n)=>{const r=e*e,i=n*(t*t-r)+r;return i<0?0:Math.sqrt(i)},pS=[ou,An,lr],hS=e=>pS.find(t=>t.test(e));function dp(e){const t=hS(e);if(!t)return!1;let n=t.parse(e);return t===lr&&(n=fS(n)),n}const fp=(e,t)=>{const n=dp(e),r=dp(t);if(!n||!r)return Ss(e,t);const i={...n};return o=>(i.red=Fa(n.red,r.red,o),i.green=Fa(n.green,r.green,o),i.blue=Fa(n.blue,r.blue,o),i.alpha=oe(n.alpha,r.alpha,o),An.transform(i))},mS=(e,t)=>n=>t(e(n)),eo=(...e)=>e.reduce(mS),uu=new Set(["none","hidden"]);function gS(e,t){return uu.has(e)?n=>n<=0?e:t:n=>n>=1?t:e}function vS(e,t){return n=>oe(e,t,n)}function nd(e){return typeof e=="number"?vS:typeof e=="string"?Dc(e)?Ss:Te.test(e)?fp:wS:Array.isArray(e)?hv:typeof e=="object"?Te.test(e)?fp:xS:Ss}function hv(e,t){const n=[...e],r=n.length,i=e.map((o,s)=>nd(o)(o,t[s]));return o=>{for(let s=0;s<r;s++)n[s]=i[s](o);return n}}function xS(e,t){const n={...e,...t},r={};for(const i in n)e[i]!==void 0&&t[i]!==void 0&&(r[i]=nd(e[i])(e[i],t[i]));return i=>{for(const o in r)n[o]=r[o](i);return n}}function yS(e,t){var n;const r=[],i={color:0,var:0,number:0};for(let o=0;o<t.values.length;o++){const s=t.types[o],a=e.indexes[s][i[s]],l=(n=e.values[a])!==null&&n!==void 0?n:0;r[o]=l,i[s]++}return r}const wS=(e,t)=>{const n=fn.createTransformer(t),r=Di(e),i=Di(t);return r.indexes.var.length===i.indexes.var.length&&r.indexes.color.length===i.indexes.color.length&&r.indexes.number.length>=i.indexes.number.length?uu.has(e)&&!i.values.length||uu.has(t)&&!r.values.length?gS(e,t):eo(hv(yS(r,i),i.values),n):Ss(e,t)};function mv(e,t,n){return typeof e=="number"&&typeof t=="number"&&typeof n=="number"?oe(e,t,n):nd(e)(e,t)}const bS=5;function gv(e,t,n){const r=Math.max(t-bS,0);return $0(n-e(r),t-r)}const le={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1},Va=.001;function kS({duration:e=le.duration,bounce:t=le.bounce,velocity:n=le.velocity,mass:r=le.mass}){let i,o,s=1-t;s=Bt(le.minDamping,le.maxDamping,s),e=Bt(le.minDuration,le.maxDuration,Dt(e)),s<1?(i=c=>{const d=c*s,f=d*e,p=d-n,v=cu(c,s),w=Math.exp(-f);return Va-p/v*w},o=c=>{const f=c*s*e,p=f*n+n,v=Math.pow(s,2)*Math.pow(c,2)*e,w=Math.exp(-f),x=cu(Math.pow(c,2),s);return(-i(c)+Va>0?-1:1)*((p-v)*w)/x}):(i=c=>{const d=Math.exp(-c*e),f=(c-n)*e+1;return-Va+d*f},o=c=>{const d=Math.exp(-c*e),f=(n-c)*(e*e);return d*f});const a=5/e,l=jS(i,o,a);if(e=zt(e),isNaN(l))return{stiffness:le.stiffness,damping:le.damping,duration:e};{const c=Math.pow(l,2)*r;return{stiffness:c,damping:s*2*Math.sqrt(r*c),duration:e}}}const SS=12;function jS(e,t,n){let r=n;for(let i=1;i<SS;i++)r=r-e(r)/t(r);return r}function cu(e,t){return e*Math.sqrt(1-t*t)}const ES=["duration","bounce"],CS=["stiffness","damping","mass"];function pp(e,t){return t.some(n=>e[n]!==void 0)}function PS(e){let t={velocity:le.velocity,stiffness:le.stiffness,damping:le.damping,mass:le.mass,isResolvedFromDuration:!1,...e};if(!pp(e,CS)&&pp(e,ES))if(e.visualDuration){const n=e.visualDuration,r=2*Math.PI/(n*1.2),i=r*r,o=2*Bt(.05,1,1-(e.bounce||0))*Math.sqrt(i);t={...t,mass:le.mass,stiffness:i,damping:o}}else{const n=kS(e);t={...t,...n,mass:le.mass},t.isResolvedFromDuration=!0}return t}function vv(e=le.visualDuration,t=le.bounce){const n=typeof e!="object"?{visualDuration:e,keyframes:[0,1],bounce:t}:e;let{restSpeed:r,restDelta:i}=n;const o=n.keyframes[0],s=n.keyframes[n.keyframes.length-1],a={done:!1,value:o},{stiffness:l,damping:c,mass:d,duration:f,velocity:p,isResolvedFromDuration:v}=PS({...n,velocity:-Dt(n.velocity||0)}),w=p||0,x=c/(2*Math.sqrt(l*d)),y=s-o,h=Dt(Math.sqrt(l/d)),m=Math.abs(y)<5;r||(r=m?le.restSpeed.granular:le.restSpeed.default),i||(i=m?le.restDelta.granular:le.restDelta.default);let g;if(x<1){const j=cu(h,x);g=C=>{const P=Math.exp(-x*h*C);return s-P*((w+x*h*y)/j*Math.sin(j*C)+y*Math.cos(j*C))}}else if(x===1)g=j=>s-Math.exp(-h*j)*(y+(w+h*y)*j);else{const j=h*Math.sqrt(x*x-1);g=C=>{const P=Math.exp(-x*h*C),S=Math.min(j*C,300);return s-P*((w+x*h*y)*Math.sinh(S)+j*y*Math.cosh(S))/j}}const k={calculatedDuration:v&&f||null,next:j=>{const C=g(j);if(v)a.done=j>=f;else{let P=0;x<1&&(P=j===0?zt(w):gv(g,j,C));const S=Math.abs(P)<=r,_=Math.abs(s-C)<=i;a.done=S&&_}return a.value=a.done?s:C,a},toString:()=>{const j=Math.min(z0(k),nu),C=D0(P=>k.next(j*P).value,j,30);return j+"ms "+C}};return k}function hp({keyframes:e,velocity:t=0,power:n=.8,timeConstant:r=325,bounceDamping:i=10,bounceStiffness:o=500,modifyTarget:s,min:a,max:l,restDelta:c=.5,restSpeed:d}){const f=e[0],p={done:!1,value:f},v=S=>a!==void 0&&S<a||l!==void 0&&S>l,w=S=>a===void 0?l:l===void 0||Math.abs(a-S)<Math.abs(l-S)?a:l;let x=n*t;const y=f+x,h=s===void 0?y:s(y);h!==y&&(x=h-f);const m=S=>-x*Math.exp(-S/r),g=S=>h+m(S),k=S=>{const _=m(S),M=g(S);p.done=Math.abs(_)<=c,p.value=p.done?h:M};let j,C;const P=S=>{v(p.value)&&(j=S,C=vv({keyframes:[p.value,w(p.value)],velocity:gv(g,S,p.value),damping:i,stiffness:o,restDelta:c,restSpeed:d}))};return P(0),{calculatedDuration:null,next:S=>{let _=!1;return!C&&j===void 0&&(_=!0,k(S),P(S)),j!==void 0&&S>=j?C.next(S-j):(!_&&k(S),p)}}}const TS=Zi(.42,0,1,1),RS=Zi(0,0,.58,1),xv=Zi(.42,0,.58,1),NS=e=>Array.isArray(e)&&typeof e[0]!="number",AS={linear:Ye,easeIn:TS,easeInOut:xv,easeOut:RS,circIn:Qc,circInOut:J0,circOut:Q0,backIn:qc,backInOut:X0,backOut:Y0,anticipate:q0},mp=e=>{if(Hc(e)){m0(e.length===4);const[t,n,r,i]=e;return Zi(t,n,r,i)}else if(typeof e=="string")return AS[e];return e};function LS(e,t,n){const r=[],i=n||mv,o=e.length-1;for(let s=0;s<o;s++){let a=i(e[s],e[s+1]);if(t){const l=Array.isArray(t)?t[s]||Ye:t;a=eo(l,a)}r.push(a)}return r}function _S(e,t,{clamp:n=!0,ease:r,mixer:i}={}){const o=e.length;if(m0(o===t.length),o===1)return()=>t[0];if(o===2&&t[0]===t[1])return()=>t[1];const s=e[0]===e[1];e[0]>e[o-1]&&(e=[...e].reverse(),t=[...t].reverse());const a=LS(t,r,i),l=a.length,c=d=>{if(s&&d<e[0])return t[0];let f=0;if(l>1)for(;f<e.length-2&&!(d<e[f+1]);f++);const p=Cr(e[f],e[f+1],d);return a[f](p)};return n?d=>c(Bt(e[0],e[o-1],d)):c}function MS(e,t){const n=e[e.length-1];for(let r=1;r<=t;r++){const i=Cr(0,t,r);e.push(oe(n,1,i))}}function zS(e){const t=[0];return MS(t,e.length-1),t}function DS(e,t){return e.map(n=>n*t)}function OS(e,t){return e.map(()=>t||xv).splice(0,e.length-1)}function js({duration:e=300,keyframes:t,times:n,ease:r="easeInOut"}){const i=NS(r)?r.map(mp):mp(r),o={done:!1,value:t[0]},s=DS(n&&n.length===t.length?n:zS(t),e),a=_S(s,t,{ease:Array.isArray(i)?i:OS(t,i)});return{calculatedDuration:e,next:l=>(o.value=a(l),o.done=l>=e,o)}}const IS=e=>{const t=({timestamp:n})=>e(n);return{start:()=>Z.update(t,!0),stop:()=>dn(t),now:()=>Se.isProcessing?Se.timestamp:Pt.now()}},FS={decay:hp,inertia:hp,tween:js,keyframes:js,spring:vv},VS=e=>e/100;class rd extends pv{constructor(t){super(t),this.holdTime=null,this.cancelTime=null,this.currentTime=0,this.playbackSpeed=1,this.pendingPlayState="running",this.startTime=null,this.state="idle",this.stop=()=>{if(this.resolver.cancel(),this.isStopped=!0,this.state==="idle")return;this.teardown();const{onStop:l}=this.options;l&&l()};const{name:n,motionValue:r,element:i,keyframes:o}=this.options,s=(i==null?void 0:i.KeyframeResolver)||td,a=(l,c)=>this.onKeyframesResolved(l,c);this.resolver=new s(o,a,n,r,i),this.resolver.scheduleResolve()}flatten(){super.flatten(),this._resolved&&Object.assign(this._resolved,this.initPlayback(this._resolved.keyframes))}initPlayback(t){const{type:n="keyframes",repeat:r=0,repeatDelay:i=0,repeatType:o,velocity:s=0}=this.options,a=Wc(n)?n:FS[n]||js;let l,c;a!==js&&typeof t[0]!="number"&&(l=eo(VS,mv(t[0],t[1])),t=[0,100]);const d=a({...this.options,keyframes:t});o==="mirror"&&(c=a({...this.options,keyframes:[...t].reverse(),velocity:-s})),d.calculatedDuration===null&&(d.calculatedDuration=z0(d));const{calculatedDuration:f}=d,p=f+i,v=p*(r+1)-i;return{generator:d,mirroredGenerator:c,mapPercentToKeyframes:l,calculatedDuration:f,resolvedDuration:p,totalDuration:v}}onPostResolved(){const{autoplay:t=!0}=this.options;this.play(),this.pendingPlayState==="paused"||!t?this.pause():this.state=this.pendingPlayState}tick(t,n=!1){const{resolved:r}=this;if(!r){const{keyframes:S}=this.options;return{done:!0,value:S[S.length-1]}}const{finalKeyframe:i,generator:o,mirroredGenerator:s,mapPercentToKeyframes:a,keyframes:l,calculatedDuration:c,totalDuration:d,resolvedDuration:f}=r;if(this.startTime===null)return o.next(0);const{delay:p,repeat:v,repeatType:w,repeatDelay:x,onUpdate:y}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,t):this.speed<0&&(this.startTime=Math.min(t-d/this.speed,this.startTime)),n?this.currentTime=t:this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=Math.round(t-this.startTime)*this.speed;const h=this.currentTime-p*(this.speed>=0?1:-1),m=this.speed>=0?h<0:h>d;this.currentTime=Math.max(h,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=d);let g=this.currentTime,k=o;if(v){const S=Math.min(this.currentTime,d)/f;let _=Math.floor(S),M=S%1;!M&&S>=1&&(M=1),M===1&&_--,_=Math.min(_,v+1),!!(_%2)&&(w==="reverse"?(M=1-M,x&&(M-=x/f)):w==="mirror"&&(k=s)),g=Bt(0,1,M)*f}const j=m?{done:!1,value:l[0]}:k.next(g);a&&(j.value=a(j.value));let{done:C}=j;!m&&c!==null&&(C=this.speed>=0?this.currentTime>=d:this.currentTime<=0);const P=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&C);return P&&i!==void 0&&(j.value=ta(l,this.options,i)),y&&y(j.value),P&&this.finish(),j}get duration(){const{resolved:t}=this;return t?Dt(t.calculatedDuration):0}get time(){return Dt(this.currentTime)}set time(t){t=zt(t),this.currentTime=t,this.holdTime!==null||this.speed===0?this.holdTime=t:this.driver&&(this.startTime=this.driver.now()-t/this.speed)}get speed(){return this.playbackSpeed}set speed(t){const n=this.playbackSpeed!==t;this.playbackSpeed=t,n&&(this.time=Dt(this.currentTime))}play(){if(this.resolver.isScheduled||this.resolver.resume(),!this._resolved){this.pendingPlayState="running";return}if(this.isStopped)return;const{driver:t=IS,onPlay:n,startTime:r}=this.options;this.driver||(this.driver=t(o=>this.tick(o))),n&&n();const i=this.driver.now();this.holdTime!==null?this.startTime=i-this.holdTime:this.startTime?this.state==="finished"&&(this.startTime=i):this.startTime=r??this.calcStartTime(),this.state==="finished"&&this.updateFinishedPromise(),this.cancelTime=this.startTime,this.holdTime=null,this.state="running",this.driver.start()}pause(){var t;if(!this._resolved){this.pendingPlayState="paused";return}this.state="paused",this.holdTime=(t=this.currentTime)!==null&&t!==void 0?t:0}complete(){this.state!=="running"&&this.play(),this.pendingPlayState=this.state="finished",this.holdTime=null}finish(){this.teardown(),this.state="finished";const{onComplete:t}=this.options;t&&t()}cancel(){this.cancelTime!==null&&this.tick(this.cancelTime),this.teardown(),this.updateFinishedPromise()}teardown(){this.state="idle",this.stopDriver(),this.resolveFinishedPromise(),this.updateFinishedPromise(),this.startTime=this.cancelTime=null,this.resolver.cancel()}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(t){return this.startTime=0,this.tick(t,!0)}}const BS=new Set(["opacity","clipPath","filter","transform"]);function US(e,t,n,{delay:r=0,duration:i=300,repeat:o=0,repeatType:s="loop",ease:a="easeInOut",times:l}={}){const c={[t]:n};l&&(c.offset=l);const d=I0(a,i);return Array.isArray(d)&&(c.easing=d),e.animate(c,{delay:r,duration:i,easing:Array.isArray(d)?"linear":d,fill:"both",iterations:o+1,direction:s==="reverse"?"alternate":"normal"})}const $S=Rc(()=>Object.hasOwnProperty.call(Element.prototype,"animate")),Es=10,WS=2e4;function HS(e){return Wc(e.type)||e.type==="spring"||!O0(e.ease)}function KS(e,t){const n=new rd({...t,keyframes:e,repeat:0,delay:0,isGenerator:!0});let r={done:!1,value:e[0]};const i=[];let o=0;for(;!r.done&&o<WS;)r=n.sample(o),i.push(r.value),o+=Es;return{times:void 0,keyframes:i,duration:o-Es,ease:"linear"}}const yv={anticipate:q0,backInOut:X0,circInOut:J0};function GS(e){return e in yv}class gp extends pv{constructor(t){super(t);const{name:n,motionValue:r,element:i,keyframes:o}=this.options;this.resolver=new fv(o,(s,a)=>this.onKeyframesResolved(s,a),n,r,i),this.resolver.scheduleResolve()}initPlayback(t,n){let{duration:r=300,times:i,ease:o,type:s,motionValue:a,name:l,startTime:c}=this.options;if(!a.owner||!a.owner.current)return!1;if(typeof o=="string"&&ks()&&GS(o)&&(o=yv[o]),HS(this.options)){const{onComplete:f,onUpdate:p,motionValue:v,element:w,...x}=this.options,y=KS(t,x);t=y.keyframes,t.length===1&&(t[1]=t[0]),r=y.duration,i=y.times,o=y.ease,s="keyframes"}const d=US(a.owner.current,l,t,{...this.options,duration:r,times:i,ease:o});return d.startTime=c??this.calcStartTime(),this.pendingTimeline?(ep(d,this.pendingTimeline),this.pendingTimeline=void 0):d.onfinish=()=>{const{onComplete:f}=this.options;a.set(ta(t,this.options,n)),f&&f(),this.cancel(),this.resolveFinishedPromise()},{animation:d,duration:r,times:i,type:s,ease:o,keyframes:t}}get duration(){const{resolved:t}=this;if(!t)return 0;const{duration:n}=t;return Dt(n)}get time(){const{resolved:t}=this;if(!t)return 0;const{animation:n}=t;return Dt(n.currentTime||0)}set time(t){const{resolved:n}=this;if(!n)return;const{animation:r}=n;r.currentTime=zt(t)}get speed(){const{resolved:t}=this;if(!t)return 1;const{animation:n}=t;return n.playbackRate}set speed(t){const{resolved:n}=this;if(!n)return;const{animation:r}=n;r.playbackRate=t}get state(){const{resolved:t}=this;if(!t)return"idle";const{animation:n}=t;return n.playState}get startTime(){const{resolved:t}=this;if(!t)return null;const{animation:n}=t;return n.startTime}attachTimeline(t){if(!this._resolved)this.pendingTimeline=t;else{const{resolved:n}=this;if(!n)return Ye;const{animation:r}=n;ep(r,t)}return Ye}play(){if(this.isStopped)return;const{resolved:t}=this;if(!t)return;const{animation:n}=t;n.playState==="finished"&&this.updateFinishedPromise(),n.play()}pause(){const{resolved:t}=this;if(!t)return;const{animation:n}=t;n.pause()}stop(){if(this.resolver.cancel(),this.isStopped=!0,this.state==="idle")return;this.resolveFinishedPromise(),this.updateFinishedPromise();const{resolved:t}=this;if(!t)return;const{animation:n,keyframes:r,duration:i,type:o,ease:s,times:a}=t;if(n.playState==="idle"||n.playState==="finished")return;if(this.time){const{motionValue:c,onUpdate:d,onComplete:f,element:p,...v}=this.options,w=new rd({...v,keyframes:r,duration:i,type:o,ease:s,times:a,isGenerator:!0}),x=zt(this.time);c.setWithVelocity(w.sample(x-Es).value,w.sample(x).value,Es)}const{onStop:l}=this.options;l&&l(),this.cancel()}complete(){const{resolved:t}=this;t&&t.animation.finish()}cancel(){const{resolved:t}=this;t&&t.animation.cancel()}static supports(t){const{motionValue:n,name:r,repeatDelay:i,repeatType:o,damping:s,type:a}=t;if(!n||!n.owner||!(n.owner.current instanceof HTMLElement))return!1;const{onUpdate:l,transformTemplate:c}=n.owner.getProps();return $S()&&r&&BS.has(r)&&!l&&!c&&!i&&o!=="mirror"&&s!==0&&a!=="inertia"}}const YS={type:"spring",stiffness:500,damping:25,restSpeed:10},XS=e=>({type:"spring",stiffness:550,damping:e===0?2*Math.sqrt(550):30,restSpeed:10}),qS={type:"keyframes",duration:.8},QS={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},JS=(e,{keyframes:t})=>t.length>2?qS:Kn.has(e)?e.startsWith("scale")?XS(t[1]):YS:QS;function ZS({when:e,delay:t,delayChildren:n,staggerChildren:r,staggerDirection:i,repeat:o,repeatType:s,repeatDelay:a,from:l,elapsed:c,...d}){return!!Object.keys(d).length}const id=(e,t,n,r={},i,o)=>s=>{const a=$c(r,e)||{},l=a.delay||r.delay||0;let{elapsed:c=0}=r;c=c-zt(l);let d={keyframes:Array.isArray(n)?n:[null,n],ease:"easeOut",velocity:t.getVelocity(),...a,delay:-c,onUpdate:p=>{t.set(p),a.onUpdate&&a.onUpdate(p)},onComplete:()=>{s(),a.onComplete&&a.onComplete()},name:e,motionValue:t,element:o?void 0:i};ZS(a)||(d={...d,...JS(e,d)}),d.duration&&(d.duration=zt(d.duration)),d.repeatDelay&&(d.repeatDelay=zt(d.repeatDelay)),d.from!==void 0&&(d.keyframes[0]=d.from);let f=!1;if((d.type===!1||d.duration===0&&!d.repeatDelay)&&(d.duration=0,d.delay===0&&(f=!0)),f&&!o&&t.get()!==void 0){const p=ta(d.keyframes,a);if(p!==void 0)return Z.update(()=>{d.onUpdate(p),d.onComplete()}),new xk([])}return!o&&gp.supports(d)?new gp(d):new rd(d)};function e5({protectedKeys:e,needsAnimating:t},n){const r=e.hasOwnProperty(n)&&t[n]!==!0;return t[n]=!1,r}function wv(e,t,{delay:n=0,transitionOverride:r,type:i}={}){var o;let{transition:s=e.getDefaultTransition(),transitionEnd:a,...l}=t;r&&(s=r);const c=[],d=i&&e.animationState&&e.animationState.getState()[i];for(const f in l){const p=e.getValue(f,(o=e.latestValues[f])!==null&&o!==void 0?o:null),v=l[f];if(v===void 0||d&&e5(d,f))continue;const w={delay:n,...$c(s||{},f)};let x=!1;if(window.MotionHandoffAnimation){const h=W0(e);if(h){const m=window.MotionHandoffAnimation(h,f,Z);m!==null&&(w.startTime=m,x=!0)}}iu(e,f),p.start(id(f,p,v,e.shouldReduceMotion&&U0.has(f)?{type:!1}:w,e,x));const y=p.animation;y&&c.push(y)}return a&&Promise.all(c).then(()=>{Z.update(()=>{a&&Lk(e,a)})}),c}function du(e,t,n={}){var r;const i=ea(e,t,n.type==="exit"?(r=e.presenceContext)===null||r===void 0?void 0:r.custom:void 0);let{transition:o=e.getDefaultTransition()||{}}=i||{};n.transitionOverride&&(o=n.transitionOverride);const s=i?()=>Promise.all(wv(e,i,n)):()=>Promise.resolve(),a=e.variantChildren&&e.variantChildren.size?(c=0)=>{const{delayChildren:d=0,staggerChildren:f,staggerDirection:p}=o;return t5(e,t,d+c,f,p,n)}:()=>Promise.resolve(),{when:l}=o;if(l){const[c,d]=l==="beforeChildren"?[s,a]:[a,s];return c().then(()=>d())}else return Promise.all([s(),a(n.delay)])}function t5(e,t,n=0,r=0,i=1,o){const s=[],a=(e.variantChildren.size-1)*r,l=i===1?(c=0)=>c*r:(c=0)=>a-c*r;return Array.from(e.variantChildren).sort(n5).forEach((c,d)=>{c.notify("AnimationStart",t),s.push(du(c,t,{...o,delay:n+l(d)}).then(()=>c.notify("AnimationComplete",t)))}),Promise.all(s)}function n5(e,t){return e.sortNodePosition(t)}function r5(e,t,n={}){e.notify("AnimationStart",t);let r;if(Array.isArray(t)){const i=t.map(o=>du(e,o,n));r=Promise.all(i)}else if(typeof t=="string")r=du(e,t,n);else{const i=typeof t=="function"?ea(e,t,n.custom):t;r=Promise.all(wv(e,i,n))}return r.then(()=>{e.notify("AnimationComplete",t)})}const i5=Ac.length;function bv(e){if(!e)return;if(!e.isControllingVariants){const n=e.parent?bv(e.parent)||{}:{};return e.props.initial!==void 0&&(n.initial=e.props.initial),n}const t={};for(let n=0;n<i5;n++){const r=Ac[n],i=e.props[r];(_i(i)||i===!1)&&(t[r]=i)}return t}const o5=[...Nc].reverse(),s5=Nc.length;function a5(e){return t=>Promise.all(t.map(({animation:n,options:r})=>r5(e,n,r)))}function l5(e){let t=a5(e),n=vp(),r=!0;const i=l=>(c,d)=>{var f;const p=ea(e,d,l==="exit"?(f=e.presenceContext)===null||f===void 0?void 0:f.custom:void 0);if(p){const{transition:v,transitionEnd:w,...x}=p;c={...c,...x,...w}}return c};function o(l){t=l(e)}function s(l){const{props:c}=e,d=bv(e.parent)||{},f=[],p=new Set;let v={},w=1/0;for(let y=0;y<s5;y++){const h=o5[y],m=n[h],g=c[h]!==void 0?c[h]:d[h],k=_i(g),j=h===l?m.isActive:null;j===!1&&(w=y);let C=g===d[h]&&g!==c[h]&&k;if(C&&r&&e.manuallyAnimateOnMount&&(C=!1),m.protectedKeys={...v},!m.isActive&&j===null||!g&&!m.prevProp||Js(g)||typeof g=="boolean")continue;const P=u5(m.prevProp,g);let S=P||h===l&&m.isActive&&!C&&k||y>w&&k,_=!1;const M=Array.isArray(g)?g:[g];let U=M.reduce(i(h),{});j===!1&&(U={});const{prevResolvedValues:L={}}=m,R={...L,...U},A=z=>{S=!0,p.has(z)&&(_=!0,p.delete(z)),m.needsAnimating[z]=!0;const N=e.getValue(z);N&&(N.liveStyle=!1)};for(const z in R){const N=U[z],O=L[z];if(v.hasOwnProperty(z))continue;let F=!1;tu(N)&&tu(O)?F=!M0(N,O):F=N!==O,F?N!=null?A(z):p.add(z):N!==void 0&&p.has(z)?A(z):m.protectedKeys[z]=!0}m.prevProp=g,m.prevResolvedValues=U,m.isActive&&(v={...v,...U}),r&&e.blockInitialAnimation&&(S=!1),S&&(!(C&&P)||_)&&f.push(...M.map(z=>({animation:z,options:{type:h}})))}if(p.size){const y={};p.forEach(h=>{const m=e.getBaseTarget(h),g=e.getValue(h);g&&(g.liveStyle=!0),y[h]=m??null}),f.push({animation:y})}let x=!!f.length;return r&&(c.initial===!1||c.initial===c.animate)&&!e.manuallyAnimateOnMount&&(x=!1),r=!1,x?t(f):Promise.resolve()}function a(l,c){var d;if(n[l].isActive===c)return Promise.resolve();(d=e.variantChildren)===null||d===void 0||d.forEach(p=>{var v;return(v=p.animationState)===null||v===void 0?void 0:v.setActive(l,c)}),n[l].isActive=c;const f=s(l);for(const p in n)n[p].protectedKeys={};return f}return{animateChanges:s,setActive:a,setAnimateFunction:o,getState:()=>n,reset:()=>{n=vp(),r=!0}}}function u5(e,t){return typeof t=="string"?t!==e:Array.isArray(t)?!M0(t,e):!1}function bn(e=!1){return{isActive:e,protectedKeys:{},needsAnimating:{},prevResolvedValues:{}}}function vp(){return{animate:bn(!0),whileInView:bn(),whileHover:bn(),whileTap:bn(),whileDrag:bn(),whileFocus:bn(),exit:bn()}}class xn{constructor(t){this.isMounted=!1,this.node=t}update(){}}class c5 extends xn{constructor(t){super(t),t.animationState||(t.animationState=l5(t))}updateAnimationControlsSubscription(){const{animate:t}=this.node.getProps();Js(t)&&(this.unmountControls=t.subscribe(this.node))}mount(){this.updateAnimationControlsSubscription()}update(){const{animate:t}=this.node.getProps(),{animate:n}=this.node.prevProps||{};t!==n&&this.updateAnimationControlsSubscription()}unmount(){var t;this.node.animationState.reset(),(t=this.unmountControls)===null||t===void 0||t.call(this)}}let d5=0;class f5 extends xn{constructor(){super(...arguments),this.id=d5++}update(){if(!this.node.presenceContext)return;const{isPresent:t,onExitComplete:n}=this.node.presenceContext,{isPresent:r}=this.node.prevPresenceContext||{};if(!this.node.animationState||t===r)return;const i=this.node.animationState.setActive("exit",!t);n&&!t&&i.then(()=>n(this.id))}mount(){const{register:t}=this.node.presenceContext||{};t&&(this.unmount=t(this.id))}unmount(){}}const p5={animation:{Feature:c5},exit:{Feature:f5}};function Oi(e,t,n,r={passive:!0}){return e.addEventListener(t,n,r),()=>e.removeEventListener(t,n)}function to(e){return{point:{x:e.pageX,y:e.pageY}}}const h5=e=>t=>Kc(t)&&e(t,to(t));function di(e,t,n,r){return Oi(e,t,h5(n),r)}const xp=(e,t)=>Math.abs(e-t);function m5(e,t){const n=xp(e.x,t.x),r=xp(e.y,t.y);return Math.sqrt(n**2+r**2)}class kv{constructor(t,n,{transformPagePoint:r,contextWindow:i,dragSnapToOrigin:o=!1}={}){if(this.startEvent=null,this.lastMoveEvent=null,this.lastMoveEventInfo=null,this.handlers={},this.contextWindow=window,this.updatePoint=()=>{if(!(this.lastMoveEvent&&this.lastMoveEventInfo))return;const f=Ua(this.lastMoveEventInfo,this.history),p=this.startEvent!==null,v=m5(f.offset,{x:0,y:0})>=3;if(!p&&!v)return;const{point:w}=f,{timestamp:x}=Se;this.history.push({...w,timestamp:x});const{onStart:y,onMove:h}=this.handlers;p||(y&&y(this.lastMoveEvent,f),this.startEvent=this.lastMoveEvent),h&&h(this.lastMoveEvent,f)},this.handlePointerMove=(f,p)=>{this.lastMoveEvent=f,this.lastMoveEventInfo=Ba(p,this.transformPagePoint),Z.update(this.updatePoint,!0)},this.handlePointerUp=(f,p)=>{this.end();const{onEnd:v,onSessionEnd:w,resumeAnimation:x}=this.handlers;if(this.dragSnapToOrigin&&x&&x(),!(this.lastMoveEvent&&this.lastMoveEventInfo))return;const y=Ua(f.type==="pointercancel"?this.lastMoveEventInfo:Ba(p,this.transformPagePoint),this.history);this.startEvent&&v&&v(f,y),w&&w(f,y)},!Kc(t))return;this.dragSnapToOrigin=o,this.handlers=n,this.transformPagePoint=r,this.contextWindow=i||window;const s=to(t),a=Ba(s,this.transformPagePoint),{point:l}=a,{timestamp:c}=Se;this.history=[{...l,timestamp:c}];const{onSessionStart:d}=n;d&&d(t,Ua(a,this.history)),this.removeListeners=eo(di(this.contextWindow,"pointermove",this.handlePointerMove),di(this.contextWindow,"pointerup",this.handlePointerUp),di(this.contextWindow,"pointercancel",this.handlePointerUp))}updateHandlers(t){this.handlers=t}end(){this.removeListeners&&this.removeListeners(),dn(this.updatePoint)}}function Ba(e,t){return t?{point:t(e.point)}:e}function yp(e,t){return{x:e.x-t.x,y:e.y-t.y}}function Ua({point:e},t){return{point:e,delta:yp(e,Sv(t)),offset:yp(e,g5(t)),velocity:v5(t,.1)}}function g5(e){return e[0]}function Sv(e){return e[e.length-1]}function v5(e,t){if(e.length<2)return{x:0,y:0};let n=e.length-1,r=null;const i=Sv(e);for(;n>=0&&(r=e[n],!(i.timestamp-r.timestamp>zt(t)));)n--;if(!r)return{x:0,y:0};const o=Dt(i.timestamp-r.timestamp);if(o===0)return{x:0,y:0};const s={x:(i.x-r.x)/o,y:(i.y-r.y)/o};return s.x===1/0&&(s.x=0),s.y===1/0&&(s.y=0),s}const jv=1e-4,x5=1-jv,y5=1+jv,Ev=.01,w5=0-Ev,b5=0+Ev;function qe(e){return e.max-e.min}function k5(e,t,n){return Math.abs(e-t)<=n}function wp(e,t,n,r=.5){e.origin=r,e.originPoint=oe(t.min,t.max,e.origin),e.scale=qe(n)/qe(t),e.translate=oe(n.min,n.max,e.origin)-e.originPoint,(e.scale>=x5&&e.scale<=y5||isNaN(e.scale))&&(e.scale=1),(e.translate>=w5&&e.translate<=b5||isNaN(e.translate))&&(e.translate=0)}function fi(e,t,n,r){wp(e.x,t.x,n.x,r?r.originX:void 0),wp(e.y,t.y,n.y,r?r.originY:void 0)}function bp(e,t,n){e.min=n.min+t.min,e.max=e.min+qe(t)}function S5(e,t,n){bp(e.x,t.x,n.x),bp(e.y,t.y,n.y)}function kp(e,t,n){e.min=t.min-n.min,e.max=e.min+qe(t)}function pi(e,t,n){kp(e.x,t.x,n.x),kp(e.y,t.y,n.y)}function j5(e,{min:t,max:n},r){return t!==void 0&&e<t?e=r?oe(t,e,r.min):Math.max(e,t):n!==void 0&&e>n&&(e=r?oe(n,e,r.max):Math.min(e,n)),e}function Sp(e,t,n){return{min:t!==void 0?e.min+t:void 0,max:n!==void 0?e.max+n-(e.max-e.min):void 0}}function E5(e,{top:t,left:n,bottom:r,right:i}){return{x:Sp(e.x,n,i),y:Sp(e.y,t,r)}}function jp(e,t){let n=t.min-e.min,r=t.max-e.max;return t.max-t.min<e.max-e.min&&([n,r]=[r,n]),{min:n,max:r}}function C5(e,t){return{x:jp(e.x,t.x),y:jp(e.y,t.y)}}function P5(e,t){let n=.5;const r=qe(e),i=qe(t);return i>r?n=Cr(t.min,t.max-r,e.min):r>i&&(n=Cr(e.min,e.max-i,t.min)),Bt(0,1,n)}function T5(e,t){const n={};return t.min!==void 0&&(n.min=t.min-e.min),t.max!==void 0&&(n.max=t.max-e.min),n}const fu=.35;function R5(e=fu){return e===!1?e=0:e===!0&&(e=fu),{x:Ep(e,"left","right"),y:Ep(e,"top","bottom")}}function Ep(e,t,n){return{min:Cp(e,t),max:Cp(e,n)}}function Cp(e,t){return typeof e=="number"?e:e[t]||0}const Pp=()=>({translate:0,scale:1,origin:0,originPoint:0}),ur=()=>({x:Pp(),y:Pp()}),Tp=()=>({min:0,max:0}),de=()=>({x:Tp(),y:Tp()});function nt(e){return[e("x"),e("y")]}function Cv({top:e,left:t,right:n,bottom:r}){return{x:{min:t,max:n},y:{min:e,max:r}}}function N5({x:e,y:t}){return{top:t.min,right:e.max,bottom:t.max,left:e.min}}function A5(e,t){if(!t)return e;const n=t({x:e.left,y:e.top}),r=t({x:e.right,y:e.bottom});return{top:n.y,left:n.x,bottom:r.y,right:r.x}}function $a(e){return e===void 0||e===1}function pu({scale:e,scaleX:t,scaleY:n}){return!$a(e)||!$a(t)||!$a(n)}function En(e){return pu(e)||Pv(e)||e.z||e.rotate||e.rotateX||e.rotateY||e.skewX||e.skewY}function Pv(e){return Rp(e.x)||Rp(e.y)}function Rp(e){return e&&e!=="0%"}function Cs(e,t,n){const r=e-n,i=t*r;return n+i}function Np(e,t,n,r,i){return i!==void 0&&(e=Cs(e,i,r)),Cs(e,n,r)+t}function hu(e,t=0,n=1,r,i){e.min=Np(e.min,t,n,r,i),e.max=Np(e.max,t,n,r,i)}function Tv(e,{x:t,y:n}){hu(e.x,t.translate,t.scale,t.originPoint),hu(e.y,n.translate,n.scale,n.originPoint)}const Ap=.999999999999,Lp=1.0000000000001;function L5(e,t,n,r=!1){const i=n.length;if(!i)return;t.x=t.y=1;let o,s;for(let a=0;a<i;a++){o=n[a],s=o.projectionDelta;const{visualElement:l}=o.options;l&&l.props.style&&l.props.style.display==="contents"||(r&&o.options.layoutScroll&&o.scroll&&o!==o.root&&dr(e,{x:-o.scroll.offset.x,y:-o.scroll.offset.y}),s&&(t.x*=s.x.scale,t.y*=s.y.scale,Tv(e,s)),r&&En(o.latestValues)&&dr(e,o.latestValues))}t.x<Lp&&t.x>Ap&&(t.x=1),t.y<Lp&&t.y>Ap&&(t.y=1)}function cr(e,t){e.min=e.min+t,e.max=e.max+t}function _p(e,t,n,r,i=.5){const o=oe(e.min,e.max,i);hu(e,t,n,o,r)}function dr(e,t){_p(e.x,t.x,t.scaleX,t.scale,t.originX),_p(e.y,t.y,t.scaleY,t.scale,t.originY)}function Rv(e,t){return Cv(A5(e.getBoundingClientRect(),t))}function _5(e,t,n){const r=Rv(e,n),{scroll:i}=t;return i&&(cr(r.x,i.offset.x),cr(r.y,i.offset.y)),r}const Nv=({current:e})=>e?e.ownerDocument.defaultView:null,M5=new WeakMap;class z5{constructor(t){this.openDragLock=null,this.isDragging=!1,this.currentDirection=null,this.originPoint={x:0,y:0},this.constraints=!1,this.hasMutatedConstraints=!1,this.elastic=de(),this.visualElement=t}start(t,{snapToCursor:n=!1}={}){const{presenceContext:r}=this.visualElement;if(r&&r.isPresent===!1)return;const i=d=>{const{dragSnapToOrigin:f}=this.getProps();f?this.pauseAnimation():this.stopAnimation(),n&&this.snapToCursor(to(d).point)},o=(d,f)=>{const{drag:p,dragPropagation:v,onDragStart:w}=this.getProps();if(p&&!v&&(this.openDragLock&&this.openDragLock(),this.openDragLock=Pk(p),!this.openDragLock))return;this.isDragging=!0,this.currentDirection=null,this.resolveConstraints(),this.visualElement.projection&&(this.visualElement.projection.isAnimationBlocked=!0,this.visualElement.projection.target=void 0),nt(y=>{let h=this.getAxisMotionValue(y).get()||0;if(Ct.test(h)){const{projection:m}=this.visualElement;if(m&&m.layout){const g=m.layout.layoutBox[y];g&&(h=qe(g)*(parseFloat(h)/100))}}this.originPoint[y]=h}),w&&Z.postRender(()=>w(d,f)),iu(this.visualElement,"transform");const{animationState:x}=this.visualElement;x&&x.setActive("whileDrag",!0)},s=(d,f)=>{const{dragPropagation:p,dragDirectionLock:v,onDirectionLock:w,onDrag:x}=this.getProps();if(!p&&!this.openDragLock)return;const{offset:y}=f;if(v&&this.currentDirection===null){this.currentDirection=D5(y),this.currentDirection!==null&&w&&w(this.currentDirection);return}this.updateAxis("x",f.point,y),this.updateAxis("y",f.point,y),this.visualElement.render(),x&&x(d,f)},a=(d,f)=>this.stop(d,f),l=()=>nt(d=>{var f;return this.getAnimationState(d)==="paused"&&((f=this.getAxisMotionValue(d).animation)===null||f===void 0?void 0:f.play())}),{dragSnapToOrigin:c}=this.getProps();this.panSession=new kv(t,{onSessionStart:i,onStart:o,onMove:s,onSessionEnd:a,resumeAnimation:l},{transformPagePoint:this.visualElement.getTransformPagePoint(),dragSnapToOrigin:c,contextWindow:Nv(this.visualElement)})}stop(t,n){const r=this.isDragging;if(this.cancel(),!r)return;const{velocity:i}=n;this.startAnimation(i);const{onDragEnd:o}=this.getProps();o&&Z.postRender(()=>o(t,n))}cancel(){this.isDragging=!1;const{projection:t,animationState:n}=this.visualElement;t&&(t.isAnimationBlocked=!1),this.panSession&&this.panSession.end(),this.panSession=void 0;const{dragPropagation:r}=this.getProps();!r&&this.openDragLock&&(this.openDragLock(),this.openDragLock=null),n&&n.setActive("whileDrag",!1)}updateAxis(t,n,r){const{drag:i}=this.getProps();if(!r||!Eo(t,i,this.currentDirection))return;const o=this.getAxisMotionValue(t);let s=this.originPoint[t]+r[t];this.constraints&&this.constraints[t]&&(s=j5(s,this.constraints[t],this.elastic[t])),o.set(s)}resolveConstraints(){var t;const{dragConstraints:n,dragElastic:r}=this.getProps(),i=this.visualElement.projection&&!this.visualElement.projection.layout?this.visualElement.projection.measure(!1):(t=this.visualElement.projection)===null||t===void 0?void 0:t.layout,o=this.constraints;n&&ar(n)?this.constraints||(this.constraints=this.resolveRefConstraints()):n&&i?this.constraints=E5(i.layoutBox,n):this.constraints=!1,this.elastic=R5(r),o!==this.constraints&&i&&this.constraints&&!this.hasMutatedConstraints&&nt(s=>{this.constraints!==!1&&this.getAxisMotionValue(s)&&(this.constraints[s]=T5(i.layoutBox[s],this.constraints[s]))})}resolveRefConstraints(){const{dragConstraints:t,onMeasureDragConstraints:n}=this.getProps();if(!t||!ar(t))return!1;const r=t.current,{projection:i}=this.visualElement;if(!i||!i.layout)return!1;const o=_5(r,i.root,this.visualElement.getTransformPagePoint());let s=C5(i.layout.layoutBox,o);if(n){const a=n(N5(s));this.hasMutatedConstraints=!!a,a&&(s=Cv(a))}return s}startAnimation(t){const{drag:n,dragMomentum:r,dragElastic:i,dragTransition:o,dragSnapToOrigin:s,onDragTransitionEnd:a}=this.getProps(),l=this.constraints||{},c=nt(d=>{if(!Eo(d,n,this.currentDirection))return;let f=l&&l[d]||{};s&&(f={min:0,max:0});const p=i?200:1e6,v=i?40:1e7,w={type:"inertia",velocity:r?t[d]:0,bounceStiffness:p,bounceDamping:v,timeConstant:750,restDelta:1,restSpeed:10,...o,...f};return this.startAxisValueAnimation(d,w)});return Promise.all(c).then(a)}startAxisValueAnimation(t,n){const r=this.getAxisMotionValue(t);return iu(this.visualElement,t),r.start(id(t,r,0,n,this.visualElement,!1))}stopAnimation(){nt(t=>this.getAxisMotionValue(t).stop())}pauseAnimation(){nt(t=>{var n;return(n=this.getAxisMotionValue(t).animation)===null||n===void 0?void 0:n.pause()})}getAnimationState(t){var n;return(n=this.getAxisMotionValue(t).animation)===null||n===void 0?void 0:n.state}getAxisMotionValue(t){const n=`_drag${t.toUpperCase()}`,r=this.visualElement.getProps(),i=r[n];return i||this.visualElement.getValue(t,(r.initial?r.initial[t]:void 0)||0)}snapToCursor(t){nt(n=>{const{drag:r}=this.getProps();if(!Eo(n,r,this.currentDirection))return;const{projection:i}=this.visualElement,o=this.getAxisMotionValue(n);if(i&&i.layout){const{min:s,max:a}=i.layout.layoutBox[n];o.set(t[n]-oe(s,a,.5))}})}scalePositionWithinConstraints(){if(!this.visualElement.current)return;const{drag:t,dragConstraints:n}=this.getProps(),{projection:r}=this.visualElement;if(!ar(n)||!r||!this.constraints)return;this.stopAnimation();const i={x:0,y:0};nt(s=>{const a=this.getAxisMotionValue(s);if(a&&this.constraints!==!1){const l=a.get();i[s]=P5({min:l,max:l},this.constraints[s])}});const{transformTemplate:o}=this.visualElement.getProps();this.visualElement.current.style.transform=o?o({},""):"none",r.root&&r.root.updateScroll(),r.updateLayout(),this.resolveConstraints(),nt(s=>{if(!Eo(s,t,null))return;const a=this.getAxisMotionValue(s),{min:l,max:c}=this.constraints[s];a.set(oe(l,c,i[s]))})}addListeners(){if(!this.visualElement.current)return;M5.set(this.visualElement,this);const t=this.visualElement.current,n=di(t,"pointerdown",l=>{const{drag:c,dragListener:d=!0}=this.getProps();c&&d&&this.start(l)}),r=()=>{const{dragConstraints:l}=this.getProps();ar(l)&&l.current&&(this.constraints=this.resolveRefConstraints())},{projection:i}=this.visualElement,o=i.addEventListener("measure",r);i&&!i.layout&&(i.root&&i.root.updateScroll(),i.updateLayout()),Z.read(r);const s=Oi(window,"resize",()=>this.scalePositionWithinConstraints()),a=i.addEventListener("didUpdate",({delta:l,hasLayoutChanged:c})=>{this.isDragging&&c&&(nt(d=>{const f=this.getAxisMotionValue(d);f&&(this.originPoint[d]+=l[d].translate,f.set(f.get()+l[d].translate))}),this.visualElement.render())});return()=>{s(),n(),o(),a&&a()}}getProps(){const t=this.visualElement.getProps(),{drag:n=!1,dragDirectionLock:r=!1,dragPropagation:i=!1,dragConstraints:o=!1,dragElastic:s=fu,dragMomentum:a=!0}=t;return{...t,drag:n,dragDirectionLock:r,dragPropagation:i,dragConstraints:o,dragElastic:s,dragMomentum:a}}}function Eo(e,t,n){return(t===!0||t===e)&&(n===null||n===e)}function D5(e,t=10){let n=null;return Math.abs(e.y)>t?n="y":Math.abs(e.x)>t&&(n="x"),n}class O5 extends xn{constructor(t){super(t),this.removeGroupControls=Ye,this.removeListeners=Ye,this.controls=new z5(t)}mount(){const{dragControls:t}=this.node.getProps();t&&(this.removeGroupControls=t.subscribe(this.controls)),this.removeListeners=this.controls.addListeners()||Ye}unmount(){this.removeGroupControls(),this.removeListeners()}}const Mp=e=>(t,n)=>{e&&Z.postRender(()=>e(t,n))};class I5 extends xn{constructor(){super(...arguments),this.removePointerDownListener=Ye}onPointerDown(t){this.session=new kv(t,this.createPanHandlers(),{transformPagePoint:this.node.getTransformPagePoint(),contextWindow:Nv(this.node)})}createPanHandlers(){const{onPanSessionStart:t,onPanStart:n,onPan:r,onPanEnd:i}=this.node.getProps();return{onSessionStart:Mp(t),onStart:Mp(n),onMove:r,onEnd:(o,s)=>{delete this.session,i&&Z.postRender(()=>i(o,s))}}}mount(){this.removePointerDownListener=di(this.node.current,"pointerdown",t=>this.onPointerDown(t))}update(){this.session&&this.session.updateHandlers(this.createPanHandlers())}unmount(){this.removePointerDownListener(),this.session&&this.session.end()}}const Go={hasAnimatedSinceResize:!0,hasEverUpdated:!1};function zp(e,t){return t.max===t.min?0:e/(t.max-t.min)*100}const Kr={correct:(e,t)=>{if(!t.target)return e;if(typeof e=="string")if(B.test(e))e=parseFloat(e);else return e;const n=zp(e,t.target.x),r=zp(e,t.target.y);return`${n}% ${r}%`}},F5={correct:(e,{treeScale:t,projectionDelta:n})=>{const r=e,i=fn.parse(e);if(i.length>5)return r;const o=fn.createTransformer(e),s=typeof i[0]!="number"?1:0,a=n.x.scale*t.x,l=n.y.scale*t.y;i[0+s]/=a,i[1+s]/=l;const c=oe(a,l,.5);return typeof i[2+s]=="number"&&(i[2+s]/=c),typeof i[3+s]=="number"&&(i[3+s]/=c),o(i)}};class V5 extends b.Component{componentDidMount(){const{visualElement:t,layoutGroup:n,switchLayoutGroup:r,layoutId:i}=this.props,{projection:o}=t;sk(B5),o&&(n.group&&n.group.add(o),r&&r.register&&i&&r.register(o),o.root.didUpdate(),o.addEventListener("animationComplete",()=>{this.safeToRemove()}),o.setOptions({...o.options,onExitComplete:()=>this.safeToRemove()})),Go.hasEverUpdated=!0}getSnapshotBeforeUpdate(t){const{layoutDependency:n,visualElement:r,drag:i,isPresent:o}=this.props,s=r.projection;return s&&(s.isPresent=o,i||t.layoutDependency!==n||n===void 0?s.willUpdate():this.safeToRemove(),t.isPresent!==o&&(o?s.promote():s.relegate()||Z.postRender(()=>{const a=s.getStack();(!a||!a.members.length)&&this.safeToRemove()}))),null}componentDidUpdate(){const{projection:t}=this.props.visualElement;t&&(t.root.didUpdate(),_c.postRender(()=>{!t.currentAnimation&&t.isLead()&&this.safeToRemove()}))}componentWillUnmount(){const{visualElement:t,layoutGroup:n,switchLayoutGroup:r}=this.props,{projection:i}=t;i&&(i.scheduleCheckAfterUnmount(),n&&n.group&&n.group.remove(i),r&&r.deregister&&r.deregister(i))}safeToRemove(){const{safeToRemove:t}=this.props;t&&t()}render(){return null}}function Av(e){const[t,n]=p0(),r=b.useContext(Ec);return u.jsx(V5,{...e,layoutGroup:r,switchLayoutGroup:b.useContext(b0),isPresent:t,safeToRemove:n})}const B5={borderRadius:{...Kr,applyTo:["borderTopLeftRadius","borderTopRightRadius","borderBottomLeftRadius","borderBottomRightRadius"]},borderTopLeftRadius:Kr,borderTopRightRadius:Kr,borderBottomLeftRadius:Kr,borderBottomRightRadius:Kr,boxShadow:F5};function U5(e,t,n){const r=Ae(e)?e:zi(e);return r.start(id("",r,t,n)),r.animation}function $5(e){return e instanceof SVGElement&&e.tagName!=="svg"}const W5=(e,t)=>e.depth-t.depth;class H5{constructor(){this.children=[],this.isDirty=!1}add(t){Gc(this.children,t),this.isDirty=!0}remove(t){Yc(this.children,t),this.isDirty=!0}forEach(t){this.isDirty&&this.children.sort(W5),this.isDirty=!1,this.children.forEach(t)}}function K5(e,t){const n=Pt.now(),r=({timestamp:i})=>{const o=i-n;o>=t&&(dn(r),e(o-t))};return Z.read(r,!0),()=>dn(r)}const Lv=["TopLeft","TopRight","BottomLeft","BottomRight"],G5=Lv.length,Dp=e=>typeof e=="string"?parseFloat(e):e,Op=e=>typeof e=="number"||B.test(e);function Y5(e,t,n,r,i,o){i?(e.opacity=oe(0,n.opacity!==void 0?n.opacity:1,X5(r)),e.opacityExit=oe(t.opacity!==void 0?t.opacity:1,0,q5(r))):o&&(e.opacity=oe(t.opacity!==void 0?t.opacity:1,n.opacity!==void 0?n.opacity:1,r));for(let s=0;s<G5;s++){const a=`border${Lv[s]}Radius`;let l=Ip(t,a),c=Ip(n,a);if(l===void 0&&c===void 0)continue;l||(l=0),c||(c=0),l===0||c===0||Op(l)===Op(c)?(e[a]=Math.max(oe(Dp(l),Dp(c),r),0),(Ct.test(c)||Ct.test(l))&&(e[a]+="%")):e[a]=c}(t.rotate||n.rotate)&&(e.rotate=oe(t.rotate||0,n.rotate||0,r))}function Ip(e,t){return e[t]!==void 0?e[t]:e.borderRadius}const X5=_v(0,.5,Q0),q5=_v(.5,.95,Ye);function _v(e,t,n){return r=>r<e?0:r>t?1:n(Cr(e,t,r))}function Fp(e,t){e.min=t.min,e.max=t.max}function tt(e,t){Fp(e.x,t.x),Fp(e.y,t.y)}function Vp(e,t){e.translate=t.translate,e.scale=t.scale,e.originPoint=t.originPoint,e.origin=t.origin}function Bp(e,t,n,r,i){return e-=t,e=Cs(e,1/n,r),i!==void 0&&(e=Cs(e,1/i,r)),e}function Q5(e,t=0,n=1,r=.5,i,o=e,s=e){if(Ct.test(t)&&(t=parseFloat(t),t=oe(s.min,s.max,t/100)-s.min),typeof t!="number")return;let a=oe(o.min,o.max,r);e===o&&(a-=t),e.min=Bp(e.min,t,n,a,i),e.max=Bp(e.max,t,n,a,i)}function Up(e,t,[n,r,i],o,s){Q5(e,t[n],t[r],t[i],t.scale,o,s)}const J5=["x","scaleX","originX"],Z5=["y","scaleY","originY"];function $p(e,t,n,r){Up(e.x,t,J5,n?n.x:void 0,r?r.x:void 0),Up(e.y,t,Z5,n?n.y:void 0,r?r.y:void 0)}function Wp(e){return e.translate===0&&e.scale===1}function Mv(e){return Wp(e.x)&&Wp(e.y)}function Hp(e,t){return e.min===t.min&&e.max===t.max}function ej(e,t){return Hp(e.x,t.x)&&Hp(e.y,t.y)}function Kp(e,t){return Math.round(e.min)===Math.round(t.min)&&Math.round(e.max)===Math.round(t.max)}function zv(e,t){return Kp(e.x,t.x)&&Kp(e.y,t.y)}function Gp(e){return qe(e.x)/qe(e.y)}function Yp(e,t){return e.translate===t.translate&&e.scale===t.scale&&e.originPoint===t.originPoint}class tj{constructor(){this.members=[]}add(t){Gc(this.members,t),t.scheduleRender()}remove(t){if(Yc(this.members,t),t===this.prevLead&&(this.prevLead=void 0),t===this.lead){const n=this.members[this.members.length-1];n&&this.promote(n)}}relegate(t){const n=this.members.findIndex(i=>t===i);if(n===0)return!1;let r;for(let i=n;i>=0;i--){const o=this.members[i];if(o.isPresent!==!1){r=o;break}}return r?(this.promote(r),!0):!1}promote(t,n){const r=this.lead;if(t!==r&&(this.prevLead=r,this.lead=t,t.show(),r)){r.instance&&r.scheduleRender(),t.scheduleRender(),t.resumeFrom=r,n&&(t.resumeFrom.preserveOpacity=!0),r.snapshot&&(t.snapshot=r.snapshot,t.snapshot.latestValues=r.animationValues||r.latestValues),t.root&&t.root.isUpdating&&(t.isLayoutDirty=!0);const{crossfade:i}=t.options;i===!1&&r.hide()}}exitAnimationComplete(){this.members.forEach(t=>{const{options:n,resumingFrom:r}=t;n.onExitComplete&&n.onExitComplete(),r&&r.options.onExitComplete&&r.options.onExitComplete()})}scheduleRender(){this.members.forEach(t=>{t.instance&&t.scheduleRender(!1)})}removeLeadSnapshot(){this.lead&&this.lead.snapshot&&(this.lead.snapshot=void 0)}}function nj(e,t,n){let r="";const i=e.x.translate/t.x,o=e.y.translate/t.y,s=(n==null?void 0:n.z)||0;if((i||o||s)&&(r=`translate3d(${i}px, ${o}px, ${s}px) `),(t.x!==1||t.y!==1)&&(r+=`scale(${1/t.x}, ${1/t.y}) `),n){const{transformPerspective:c,rotate:d,rotateX:f,rotateY:p,skewX:v,skewY:w}=n;c&&(r=`perspective(${c}px) ${r}`),d&&(r+=`rotate(${d}deg) `),f&&(r+=`rotateX(${f}deg) `),p&&(r+=`rotateY(${p}deg) `),v&&(r+=`skewX(${v}deg) `),w&&(r+=`skewY(${w}deg) `)}const a=e.x.scale*t.x,l=e.y.scale*t.y;return(a!==1||l!==1)&&(r+=`scale(${a}, ${l})`),r||"none"}const Cn={type:"projectionFrame",totalNodes:0,resolvedTargetDeltas:0,recalculatedProjection:0},ei=typeof window<"u"&&window.MotionDebug!==void 0,Wa=["","X","Y","Z"],rj={visibility:"hidden"},Xp=1e3;let ij=0;function Ha(e,t,n,r){const{latestValues:i}=t;i[e]&&(n[e]=i[e],t.setStaticValue(e,0),r&&(r[e]=0))}function Dv(e){if(e.hasCheckedOptimisedAppear=!0,e.root===e)return;const{visualElement:t}=e.options;if(!t)return;const n=W0(t);if(window.MotionHasOptimisedAnimation(n,"transform")){const{layout:i,layoutId:o}=e.options;window.MotionCancelOptimisedAnimation(n,"transform",Z,!(i||o))}const{parent:r}=e;r&&!r.hasCheckedOptimisedAppear&&Dv(r)}function Ov({attachResizeListener:e,defaultParent:t,measureScroll:n,checkIsScrollRoot:r,resetTransform:i}){return class{constructor(s={},a=t==null?void 0:t()){this.id=ij++,this.animationId=0,this.children=new Set,this.options={},this.isTreeAnimating=!1,this.isAnimationBlocked=!1,this.isLayoutDirty=!1,this.isProjectionDirty=!1,this.isSharedProjectionDirty=!1,this.isTransformDirty=!1,this.updateManuallyBlocked=!1,this.updateBlockedByResize=!1,this.isUpdating=!1,this.isSVG=!1,this.needsReset=!1,this.shouldResetTransform=!1,this.hasCheckedOptimisedAppear=!1,this.treeScale={x:1,y:1},this.eventHandlers=new Map,this.hasTreeAnimated=!1,this.updateScheduled=!1,this.scheduleUpdate=()=>this.update(),this.projectionUpdateScheduled=!1,this.checkUpdateFailed=()=>{this.isUpdating&&(this.isUpdating=!1,this.clearAllSnapshots())},this.updateProjection=()=>{this.projectionUpdateScheduled=!1,ei&&(Cn.totalNodes=Cn.resolvedTargetDeltas=Cn.recalculatedProjection=0),this.nodes.forEach(aj),this.nodes.forEach(fj),this.nodes.forEach(pj),this.nodes.forEach(lj),ei&&window.MotionDebug.record(Cn)},this.resolvedRelativeTargetAt=0,this.hasProjected=!1,this.isVisible=!0,this.animationProgress=0,this.sharedNodes=new Map,this.latestValues=s,this.root=a?a.root||a:this,this.path=a?[...a.path,a]:[],this.parent=a,this.depth=a?a.depth+1:0;for(let l=0;l<this.path.length;l++)this.path[l].shouldResetTransform=!0;this.root===this&&(this.nodes=new H5)}addEventListener(s,a){return this.eventHandlers.has(s)||this.eventHandlers.set(s,new Xc),this.eventHandlers.get(s).add(a)}notifyListeners(s,...a){const l=this.eventHandlers.get(s);l&&l.notify(...a)}hasListeners(s){return this.eventHandlers.has(s)}mount(s,a=this.root.hasTreeAnimated){if(this.instance)return;this.isSVG=$5(s),this.instance=s;const{layoutId:l,layout:c,visualElement:d}=this.options;if(d&&!d.current&&d.mount(s),this.root.nodes.add(this),this.parent&&this.parent.children.add(this),a&&(c||l)&&(this.isLayoutDirty=!0),e){let f;const p=()=>this.root.updateBlockedByResize=!1;e(s,()=>{this.root.updateBlockedByResize=!0,f&&f(),f=K5(p,250),Go.hasAnimatedSinceResize&&(Go.hasAnimatedSinceResize=!1,this.nodes.forEach(Qp))})}l&&this.root.registerSharedNode(l,this),this.options.animate!==!1&&d&&(l||c)&&this.addEventListener("didUpdate",({delta:f,hasLayoutChanged:p,hasRelativeTargetChanged:v,layout:w})=>{if(this.isTreeAnimationBlocked()){this.target=void 0,this.relativeTarget=void 0;return}const x=this.options.transition||d.getDefaultTransition()||xj,{onLayoutAnimationStart:y,onLayoutAnimationComplete:h}=d.getProps(),m=!this.targetLayout||!zv(this.targetLayout,w)||v,g=!p&&v;if(this.options.layoutRoot||this.resumeFrom&&this.resumeFrom.instance||g||p&&(m||!this.currentAnimation)){this.resumeFrom&&(this.resumingFrom=this.resumeFrom,this.resumingFrom.resumingFrom=void 0),this.setAnimationOrigin(f,g);const k={...$c(x,"layout"),onPlay:y,onComplete:h};(d.shouldReduceMotion||this.options.layoutRoot)&&(k.delay=0,k.type=!1),this.startAnimation(k)}else p||Qp(this),this.isLead()&&this.options.onExitComplete&&this.options.onExitComplete();this.targetLayout=w})}unmount(){this.options.layoutId&&this.willUpdate(),this.root.nodes.remove(this);const s=this.getStack();s&&s.remove(this),this.parent&&this.parent.children.delete(this),this.instance=void 0,dn(this.updateProjection)}blockUpdate(){this.updateManuallyBlocked=!0}unblockUpdate(){this.updateManuallyBlocked=!1}isUpdateBlocked(){return this.updateManuallyBlocked||this.updateBlockedByResize}isTreeAnimationBlocked(){return this.isAnimationBlocked||this.parent&&this.parent.isTreeAnimationBlocked()||!1}startUpdate(){this.isUpdateBlocked()||(this.isUpdating=!0,this.nodes&&this.nodes.forEach(hj),this.animationId++)}getTransformTemplate(){const{visualElement:s}=this.options;return s&&s.getProps().transformTemplate}willUpdate(s=!0){if(this.root.hasTreeAnimated=!0,this.root.isUpdateBlocked()){this.options.onExitComplete&&this.options.onExitComplete();return}if(window.MotionCancelOptimisedAnimation&&!this.hasCheckedOptimisedAppear&&Dv(this),!this.root.isUpdating&&this.root.startUpdate(),this.isLayoutDirty)return;this.isLayoutDirty=!0;for(let d=0;d<this.path.length;d++){const f=this.path[d];f.shouldResetTransform=!0,f.updateScroll("snapshot"),f.options.layoutRoot&&f.willUpdate(!1)}const{layoutId:a,layout:l}=this.options;if(a===void 0&&!l)return;const c=this.getTransformTemplate();this.prevTransformTemplateValue=c?c(this.latestValues,""):void 0,this.updateSnapshot(),s&&this.notifyListeners("willUpdate")}update(){if(this.updateScheduled=!1,this.isUpdateBlocked()){this.unblockUpdate(),this.clearAllSnapshots(),this.nodes.forEach(qp);return}this.isUpdating||this.nodes.forEach(cj),this.isUpdating=!1,this.nodes.forEach(dj),this.nodes.forEach(oj),this.nodes.forEach(sj),this.clearAllSnapshots();const a=Pt.now();Se.delta=Bt(0,1e3/60,a-Se.timestamp),Se.timestamp=a,Se.isProcessing=!0,za.update.process(Se),za.preRender.process(Se),za.render.process(Se),Se.isProcessing=!1}didUpdate(){this.updateScheduled||(this.updateScheduled=!0,_c.read(this.scheduleUpdate))}clearAllSnapshots(){this.nodes.forEach(uj),this.sharedNodes.forEach(mj)}scheduleUpdateProjection(){this.projectionUpdateScheduled||(this.projectionUpdateScheduled=!0,Z.preRender(this.updateProjection,!1,!0))}scheduleCheckAfterUnmount(){Z.postRender(()=>{this.isLayoutDirty?this.root.didUpdate():this.root.checkUpdateFailed()})}updateSnapshot(){this.snapshot||!this.instance||(this.snapshot=this.measure())}updateLayout(){if(!this.instance||(this.updateScroll(),!(this.options.alwaysMeasureLayout&&this.isLead())&&!this.isLayoutDirty))return;if(this.resumeFrom&&!this.resumeFrom.instance)for(let l=0;l<this.path.length;l++)this.path[l].updateScroll();const s=this.layout;this.layout=this.measure(!1),this.layoutCorrected=de(),this.isLayoutDirty=!1,this.projectionDelta=void 0,this.notifyListeners("measure",this.layout.layoutBox);const{visualElement:a}=this.options;a&&a.notify("LayoutMeasure",this.layout.layoutBox,s?s.layoutBox:void 0)}updateScroll(s="measure"){let a=!!(this.options.layoutScroll&&this.instance);if(this.scroll&&this.scroll.animationId===this.root.animationId&&this.scroll.phase===s&&(a=!1),a){const l=r(this.instance);this.scroll={animationId:this.root.animationId,phase:s,isRoot:l,offset:n(this.instance),wasRoot:this.scroll?this.scroll.isRoot:l}}}resetTransform(){if(!i)return;const s=this.isLayoutDirty||this.shouldResetTransform||this.options.alwaysMeasureLayout,a=this.projectionDelta&&!Mv(this.projectionDelta),l=this.getTransformTemplate(),c=l?l(this.latestValues,""):void 0,d=c!==this.prevTransformTemplateValue;s&&(a||En(this.latestValues)||d)&&(i(this.instance,c),this.shouldResetTransform=!1,this.scheduleRender())}measure(s=!0){const a=this.measurePageBox();let l=this.removeElementScroll(a);return s&&(l=this.removeTransform(l)),yj(l),{animationId:this.root.animationId,measuredBox:a,layoutBox:l,latestValues:{},source:this.id}}measurePageBox(){var s;const{visualElement:a}=this.options;if(!a)return de();const l=a.measureViewportBox();if(!(((s=this.scroll)===null||s===void 0?void 0:s.wasRoot)||this.path.some(wj))){const{scroll:d}=this.root;d&&(cr(l.x,d.offset.x),cr(l.y,d.offset.y))}return l}removeElementScroll(s){var a;const l=de();if(tt(l,s),!((a=this.scroll)===null||a===void 0)&&a.wasRoot)return l;for(let c=0;c<this.path.length;c++){const d=this.path[c],{scroll:f,options:p}=d;d!==this.root&&f&&p.layoutScroll&&(f.wasRoot&&tt(l,s),cr(l.x,f.offset.x),cr(l.y,f.offset.y))}return l}applyTransform(s,a=!1){const l=de();tt(l,s);for(let c=0;c<this.path.length;c++){const d=this.path[c];!a&&d.options.layoutScroll&&d.scroll&&d!==d.root&&dr(l,{x:-d.scroll.offset.x,y:-d.scroll.offset.y}),En(d.latestValues)&&dr(l,d.latestValues)}return En(this.latestValues)&&dr(l,this.latestValues),l}removeTransform(s){const a=de();tt(a,s);for(let l=0;l<this.path.length;l++){const c=this.path[l];if(!c.instance||!En(c.latestValues))continue;pu(c.latestValues)&&c.updateSnapshot();const d=de(),f=c.measurePageBox();tt(d,f),$p(a,c.latestValues,c.snapshot?c.snapshot.layoutBox:void 0,d)}return En(this.latestValues)&&$p(a,this.latestValues),a}setTargetDelta(s){this.targetDelta=s,this.root.scheduleUpdateProjection(),this.isProjectionDirty=!0}setOptions(s){this.options={...this.options,...s,crossfade:s.crossfade!==void 0?s.crossfade:!0}}clearMeasurements(){this.scroll=void 0,this.layout=void 0,this.snapshot=void 0,this.prevTransformTemplateValue=void 0,this.targetDelta=void 0,this.target=void 0,this.isLayoutDirty=!1}forceRelativeParentToResolveTarget(){this.relativeParent&&this.relativeParent.resolvedRelativeTargetAt!==Se.timestamp&&this.relativeParent.resolveTargetDelta(!0)}resolveTargetDelta(s=!1){var a;const l=this.getLead();this.isProjectionDirty||(this.isProjectionDirty=l.isProjectionDirty),this.isTransformDirty||(this.isTransformDirty=l.isTransformDirty),this.isSharedProjectionDirty||(this.isSharedProjectionDirty=l.isSharedProjectionDirty);const c=!!this.resumingFrom||this!==l;if(!(s||c&&this.isSharedProjectionDirty||this.isProjectionDirty||!((a=this.parent)===null||a===void 0)&&a.isProjectionDirty||this.attemptToResolveRelativeTarget||this.root.updateBlockedByResize))return;const{layout:f,layoutId:p}=this.options;if(!(!this.layout||!(f||p))){if(this.resolvedRelativeTargetAt=Se.timestamp,!this.targetDelta&&!this.relativeTarget){const v=this.getClosestProjectingParent();v&&v.layout&&this.animationProgress!==1?(this.relativeParent=v,this.forceRelativeParentToResolveTarget(),this.relativeTarget=de(),this.relativeTargetOrigin=de(),pi(this.relativeTargetOrigin,this.layout.layoutBox,v.layout.layoutBox),tt(this.relativeTarget,this.relativeTargetOrigin)):this.relativeParent=this.relativeTarget=void 0}if(!(!this.relativeTarget&&!this.targetDelta)){if(this.target||(this.target=de(),this.targetWithTransforms=de()),this.relativeTarget&&this.relativeTargetOrigin&&this.relativeParent&&this.relativeParent.target?(this.forceRelativeParentToResolveTarget(),S5(this.target,this.relativeTarget,this.relativeParent.target)):this.targetDelta?(this.resumingFrom?this.target=this.applyTransform(this.layout.layoutBox):tt(this.target,this.layout.layoutBox),Tv(this.target,this.targetDelta)):tt(this.target,this.layout.layoutBox),this.attemptToResolveRelativeTarget){this.attemptToResolveRelativeTarget=!1;const v=this.getClosestProjectingParent();v&&!!v.resumingFrom==!!this.resumingFrom&&!v.options.layoutScroll&&v.target&&this.animationProgress!==1?(this.relativeParent=v,this.forceRelativeParentToResolveTarget(),this.relativeTarget=de(),this.relativeTargetOrigin=de(),pi(this.relativeTargetOrigin,this.target,v.target),tt(this.relativeTarget,this.relativeTargetOrigin)):this.relativeParent=this.relativeTarget=void 0}ei&&Cn.resolvedTargetDeltas++}}}getClosestProjectingParent(){if(!(!this.parent||pu(this.parent.latestValues)||Pv(this.parent.latestValues)))return this.parent.isProjecting()?this.parent:this.parent.getClosestProjectingParent()}isProjecting(){return!!((this.relativeTarget||this.targetDelta||this.options.layoutRoot)&&this.layout)}calcProjection(){var s;const a=this.getLead(),l=!!this.resumingFrom||this!==a;let c=!0;if((this.isProjectionDirty||!((s=this.parent)===null||s===void 0)&&s.isProjectionDirty)&&(c=!1),l&&(this.isSharedProjectionDirty||this.isTransformDirty)&&(c=!1),this.resolvedRelativeTargetAt===Se.timestamp&&(c=!1),c)return;const{layout:d,layoutId:f}=this.options;if(this.isTreeAnimating=!!(this.parent&&this.parent.isTreeAnimating||this.currentAnimation||this.pendingAnimation),this.isTreeAnimating||(this.targetDelta=this.relativeTarget=void 0),!this.layout||!(d||f))return;tt(this.layoutCorrected,this.layout.layoutBox);const p=this.treeScale.x,v=this.treeScale.y;L5(this.layoutCorrected,this.treeScale,this.path,l),a.layout&&!a.target&&(this.treeScale.x!==1||this.treeScale.y!==1)&&(a.target=a.layout.layoutBox,a.targetWithTransforms=de());const{target:w}=a;if(!w){this.prevProjectionDelta&&(this.createProjectionDeltas(),this.scheduleRender());return}!this.projectionDelta||!this.prevProjectionDelta?this.createProjectionDeltas():(Vp(this.prevProjectionDelta.x,this.projectionDelta.x),Vp(this.prevProjectionDelta.y,this.projectionDelta.y)),fi(this.projectionDelta,this.layoutCorrected,w,this.latestValues),(this.treeScale.x!==p||this.treeScale.y!==v||!Yp(this.projectionDelta.x,this.prevProjectionDelta.x)||!Yp(this.projectionDelta.y,this.prevProjectionDelta.y))&&(this.hasProjected=!0,this.scheduleRender(),this.notifyListeners("projectionUpdate",w)),ei&&Cn.recalculatedProjection++}hide(){this.isVisible=!1}show(){this.isVisible=!0}scheduleRender(s=!0){var a;if((a=this.options.visualElement)===null||a===void 0||a.scheduleRender(),s){const l=this.getStack();l&&l.scheduleRender()}this.resumingFrom&&!this.resumingFrom.instance&&(this.resumingFrom=void 0)}createProjectionDeltas(){this.prevProjectionDelta=ur(),this.projectionDelta=ur(),this.projectionDeltaWithTransform=ur()}setAnimationOrigin(s,a=!1){const l=this.snapshot,c=l?l.latestValues:{},d={...this.latestValues},f=ur();(!this.relativeParent||!this.relativeParent.options.layoutRoot)&&(this.relativeTarget=this.relativeTargetOrigin=void 0),this.attemptToResolveRelativeTarget=!a;const p=de(),v=l?l.source:void 0,w=this.layout?this.layout.source:void 0,x=v!==w,y=this.getStack(),h=!y||y.members.length<=1,m=!!(x&&!h&&this.options.crossfade===!0&&!this.path.some(vj));this.animationProgress=0;let g;this.mixTargetDelta=k=>{const j=k/1e3;Jp(f.x,s.x,j),Jp(f.y,s.y,j),this.setTargetDelta(f),this.relativeTarget&&this.relativeTargetOrigin&&this.layout&&this.relativeParent&&this.relativeParent.layout&&(pi(p,this.layout.layoutBox,this.relativeParent.layout.layoutBox),gj(this.relativeTarget,this.relativeTargetOrigin,p,j),g&&ej(this.relativeTarget,g)&&(this.isProjectionDirty=!1),g||(g=de()),tt(g,this.relativeTarget)),x&&(this.animationValues=d,Y5(d,c,this.latestValues,j,m,h)),this.root.scheduleUpdateProjection(),this.scheduleRender(),this.animationProgress=j},this.mixTargetDelta(this.options.layoutRoot?1e3:0)}startAnimation(s){this.notifyListeners("animationStart"),this.currentAnimation&&this.currentAnimation.stop(),this.resumingFrom&&this.resumingFrom.currentAnimation&&this.resumingFrom.currentAnimation.stop(),this.pendingAnimation&&(dn(this.pendingAnimation),this.pendingAnimation=void 0),this.pendingAnimation=Z.update(()=>{Go.hasAnimatedSinceResize=!0,this.currentAnimation=U5(0,Xp,{...s,onUpdate:a=>{this.mixTargetDelta(a),s.onUpdate&&s.onUpdate(a)},onComplete:()=>{s.onComplete&&s.onComplete(),this.completeAnimation()}}),this.resumingFrom&&(this.resumingFrom.currentAnimation=this.currentAnimation),this.pendingAnimation=void 0})}completeAnimation(){this.resumingFrom&&(this.resumingFrom.currentAnimation=void 0,this.resumingFrom.preserveOpacity=void 0);const s=this.getStack();s&&s.exitAnimationComplete(),this.resumingFrom=this.currentAnimation=this.animationValues=void 0,this.notifyListeners("animationComplete")}finishAnimation(){this.currentAnimation&&(this.mixTargetDelta&&this.mixTargetDelta(Xp),this.currentAnimation.stop()),this.completeAnimation()}applyTransformsToTarget(){const s=this.getLead();let{targetWithTransforms:a,target:l,layout:c,latestValues:d}=s;if(!(!a||!l||!c)){if(this!==s&&this.layout&&c&&Iv(this.options.animationType,this.layout.layoutBox,c.layoutBox)){l=this.target||de();const f=qe(this.layout.layoutBox.x);l.x.min=s.target.x.min,l.x.max=l.x.min+f;const p=qe(this.layout.layoutBox.y);l.y.min=s.target.y.min,l.y.max=l.y.min+p}tt(a,l),dr(a,d),fi(this.projectionDeltaWithTransform,this.layoutCorrected,a,d)}}registerSharedNode(s,a){this.sharedNodes.has(s)||this.sharedNodes.set(s,new tj),this.sharedNodes.get(s).add(a);const c=a.options.initialPromotionConfig;a.promote({transition:c?c.transition:void 0,preserveFollowOpacity:c&&c.shouldPreserveFollowOpacity?c.shouldPreserveFollowOpacity(a):void 0})}isLead(){const s=this.getStack();return s?s.lead===this:!0}getLead(){var s;const{layoutId:a}=this.options;return a?((s=this.getStack())===null||s===void 0?void 0:s.lead)||this:this}getPrevLead(){var s;const{layoutId:a}=this.options;return a?(s=this.getStack())===null||s===void 0?void 0:s.prevLead:void 0}getStack(){const{layoutId:s}=this.options;if(s)return this.root.sharedNodes.get(s)}promote({needsReset:s,transition:a,preserveFollowOpacity:l}={}){const c=this.getStack();c&&c.promote(this,l),s&&(this.projectionDelta=void 0,this.needsReset=!0),a&&this.setOptions({transition:a})}relegate(){const s=this.getStack();return s?s.relegate(this):!1}resetSkewAndRotation(){const{visualElement:s}=this.options;if(!s)return;let a=!1;const{latestValues:l}=s;if((l.z||l.rotate||l.rotateX||l.rotateY||l.rotateZ||l.skewX||l.skewY)&&(a=!0),!a)return;const c={};l.z&&Ha("z",s,c,this.animationValues);for(let d=0;d<Wa.length;d++)Ha(`rotate${Wa[d]}`,s,c,this.animationValues),Ha(`skew${Wa[d]}`,s,c,this.animationValues);s.render();for(const d in c)s.setStaticValue(d,c[d]),this.animationValues&&(this.animationValues[d]=c[d]);s.scheduleRender()}getProjectionStyles(s){var a,l;if(!this.instance||this.isSVG)return;if(!this.isVisible)return rj;const c={visibility:""},d=this.getTransformTemplate();if(this.needsReset)return this.needsReset=!1,c.opacity="",c.pointerEvents=Ho(s==null?void 0:s.pointerEvents)||"",c.transform=d?d(this.latestValues,""):"none",c;const f=this.getLead();if(!this.projectionDelta||!this.layout||!f.target){const x={};return this.options.layoutId&&(x.opacity=this.latestValues.opacity!==void 0?this.latestValues.opacity:1,x.pointerEvents=Ho(s==null?void 0:s.pointerEvents)||""),this.hasProjected&&!En(this.latestValues)&&(x.transform=d?d({},""):"none",this.hasProjected=!1),x}const p=f.animationValues||f.latestValues;this.applyTransformsToTarget(),c.transform=nj(this.projectionDeltaWithTransform,this.treeScale,p),d&&(c.transform=d(p,c.transform));const{x:v,y:w}=this.projectionDelta;c.transformOrigin=`${v.origin*100}% ${w.origin*100}% 0`,f.animationValues?c.opacity=f===this?(l=(a=p.opacity)!==null&&a!==void 0?a:this.latestValues.opacity)!==null&&l!==void 0?l:1:this.preserveOpacity?this.latestValues.opacity:p.opacityExit:c.opacity=f===this?p.opacity!==void 0?p.opacity:"":p.opacityExit!==void 0?p.opacityExit:0;for(const x in bs){if(p[x]===void 0)continue;const{correct:y,applyTo:h}=bs[x],m=c.transform==="none"?p[x]:y(p[x],f);if(h){const g=h.length;for(let k=0;k<g;k++)c[h[k]]=m}else c[x]=m}return this.options.layoutId&&(c.pointerEvents=f===this?Ho(s==null?void 0:s.pointerEvents)||"":"none"),c}clearSnapshot(){this.resumeFrom=this.snapshot=void 0}resetTree(){this.root.nodes.forEach(s=>{var a;return(a=s.currentAnimation)===null||a===void 0?void 0:a.stop()}),this.root.nodes.forEach(qp),this.root.sharedNodes.clear()}}}function oj(e){e.updateLayout()}function sj(e){var t;const n=((t=e.resumeFrom)===null||t===void 0?void 0:t.snapshot)||e.snapshot;if(e.isLead()&&e.layout&&n&&e.hasListeners("didUpdate")){const{layoutBox:r,measuredBox:i}=e.layout,{animationType:o}=e.options,s=n.source!==e.layout.source;o==="size"?nt(f=>{const p=s?n.measuredBox[f]:n.layoutBox[f],v=qe(p);p.min=r[f].min,p.max=p.min+v}):Iv(o,n.layoutBox,r)&&nt(f=>{const p=s?n.measuredBox[f]:n.layoutBox[f],v=qe(r[f]);p.max=p.min+v,e.relativeTarget&&!e.currentAnimation&&(e.isProjectionDirty=!0,e.relativeTarget[f].max=e.relativeTarget[f].min+v)});const a=ur();fi(a,r,n.layoutBox);const l=ur();s?fi(l,e.applyTransform(i,!0),n.measuredBox):fi(l,r,n.layoutBox);const c=!Mv(a);let d=!1;if(!e.resumeFrom){const f=e.getClosestProjectingParent();if(f&&!f.resumeFrom){const{snapshot:p,layout:v}=f;if(p&&v){const w=de();pi(w,n.layoutBox,p.layoutBox);const x=de();pi(x,r,v.layoutBox),zv(w,x)||(d=!0),f.options.layoutRoot&&(e.relativeTarget=x,e.relativeTargetOrigin=w,e.relativeParent=f)}}}e.notifyListeners("didUpdate",{layout:r,snapshot:n,delta:l,layoutDelta:a,hasLayoutChanged:c,hasRelativeTargetChanged:d})}else if(e.isLead()){const{onExitComplete:r}=e.options;r&&r()}e.options.transition=void 0}function aj(e){ei&&Cn.totalNodes++,e.parent&&(e.isProjecting()||(e.isProjectionDirty=e.parent.isProjectionDirty),e.isSharedProjectionDirty||(e.isSharedProjectionDirty=!!(e.isProjectionDirty||e.parent.isProjectionDirty||e.parent.isSharedProjectionDirty)),e.isTransformDirty||(e.isTransformDirty=e.parent.isTransformDirty))}function lj(e){e.isProjectionDirty=e.isSharedProjectionDirty=e.isTransformDirty=!1}function uj(e){e.clearSnapshot()}function qp(e){e.clearMeasurements()}function cj(e){e.isLayoutDirty=!1}function dj(e){const{visualElement:t}=e.options;t&&t.getProps().onBeforeLayoutMeasure&&t.notify("BeforeLayoutMeasure"),e.resetTransform()}function Qp(e){e.finishAnimation(),e.targetDelta=e.relativeTarget=e.target=void 0,e.isProjectionDirty=!0}function fj(e){e.resolveTargetDelta()}function pj(e){e.calcProjection()}function hj(e){e.resetSkewAndRotation()}function mj(e){e.removeLeadSnapshot()}function Jp(e,t,n){e.translate=oe(t.translate,0,n),e.scale=oe(t.scale,1,n),e.origin=t.origin,e.originPoint=t.originPoint}function Zp(e,t,n,r){e.min=oe(t.min,n.min,r),e.max=oe(t.max,n.max,r)}function gj(e,t,n,r){Zp(e.x,t.x,n.x,r),Zp(e.y,t.y,n.y,r)}function vj(e){return e.animationValues&&e.animationValues.opacityExit!==void 0}const xj={duration:.45,ease:[.4,0,.1,1]},eh=e=>typeof navigator<"u"&&navigator.userAgent&&navigator.userAgent.toLowerCase().includes(e),th=eh("applewebkit/")&&!eh("chrome/")?Math.round:Ye;function nh(e){e.min=th(e.min),e.max=th(e.max)}function yj(e){nh(e.x),nh(e.y)}function Iv(e,t,n){return e==="position"||e==="preserve-aspect"&&!k5(Gp(t),Gp(n),.2)}function wj(e){var t;return e!==e.root&&((t=e.scroll)===null||t===void 0?void 0:t.wasRoot)}const bj=Ov({attachResizeListener:(e,t)=>Oi(e,"resize",t),measureScroll:()=>({x:document.documentElement.scrollLeft||document.body.scrollLeft,y:document.documentElement.scrollTop||document.body.scrollTop}),checkIsScrollRoot:()=>!0}),Ka={current:void 0},Fv=Ov({measureScroll:e=>({x:e.scrollLeft,y:e.scrollTop}),defaultParent:()=>{if(!Ka.current){const e=new bj({});e.mount(window),e.setOptions({layoutScroll:!0}),Ka.current=e}return Ka.current},resetTransform:(e,t)=>{e.style.transform=t!==void 0?t:"none"},checkIsScrollRoot:e=>window.getComputedStyle(e).position==="fixed"}),kj={pan:{Feature:I5},drag:{Feature:O5,ProjectionNode:Fv,MeasureLayout:Av}};function rh(e,t,n){const{props:r}=e;e.animationState&&r.whileHover&&e.animationState.setActive("whileHover",n==="Start");const i="onHover"+n,o=r[i];o&&Z.postRender(()=>o(t,to(t)))}class Sj extends xn{mount(){const{current:t}=this.node;t&&(this.unmount=kk(t,n=>(rh(this.node,n,"Start"),r=>rh(this.node,r,"End"))))}unmount(){}}class jj extends xn{constructor(){super(...arguments),this.isActive=!1}onFocus(){let t=!1;try{t=this.node.current.matches(":focus-visible")}catch{t=!0}!t||!this.node.animationState||(this.node.animationState.setActive("whileFocus",!0),this.isActive=!0)}onBlur(){!this.isActive||!this.node.animationState||(this.node.animationState.setActive("whileFocus",!1),this.isActive=!1)}mount(){this.unmount=eo(Oi(this.node.current,"focus",()=>this.onFocus()),Oi(this.node.current,"blur",()=>this.onBlur()))}unmount(){}}function ih(e,t,n){const{props:r}=e;e.animationState&&r.whileTap&&e.animationState.setActive("whileTap",n==="Start");const i="onTap"+(n==="End"?"":n),o=r[i];o&&Z.postRender(()=>o(t,to(t)))}class Ej extends xn{mount(){const{current:t}=this.node;t&&(this.unmount=Ck(t,n=>(ih(this.node,n,"Start"),(r,{success:i})=>ih(this.node,r,i?"End":"Cancel")),{useGlobalTarget:this.node.props.globalTapTarget}))}unmount(){}}const mu=new WeakMap,Ga=new WeakMap,Cj=e=>{const t=mu.get(e.target);t&&t(e)},Pj=e=>{e.forEach(Cj)};function Tj({root:e,...t}){const n=e||document;Ga.has(n)||Ga.set(n,{});const r=Ga.get(n),i=JSON.stringify(t);return r[i]||(r[i]=new IntersectionObserver(Pj,{root:e,...t})),r[i]}function Rj(e,t,n){const r=Tj(t);return mu.set(e,n),r.observe(e),()=>{mu.delete(e),r.unobserve(e)}}const Nj={some:0,all:1};class Aj extends xn{constructor(){super(...arguments),this.hasEnteredView=!1,this.isInView=!1}startObserver(){this.unmount();const{viewport:t={}}=this.node.getProps(),{root:n,margin:r,amount:i="some",once:o}=t,s={root:n?n.current:void 0,rootMargin:r,threshold:typeof i=="number"?i:Nj[i]},a=l=>{const{isIntersecting:c}=l;if(this.isInView===c||(this.isInView=c,o&&!c&&this.hasEnteredView))return;c&&(this.hasEnteredView=!0),this.node.animationState&&this.node.animationState.setActive("whileInView",c);const{onViewportEnter:d,onViewportLeave:f}=this.node.getProps(),p=c?d:f;p&&p(l)};return Rj(this.node.current,s,a)}mount(){this.startObserver()}update(){if(typeof IntersectionObserver>"u")return;const{props:t,prevProps:n}=this.node;["amount","margin","root"].some(Lj(t,n))&&this.startObserver()}unmount(){}}function Lj({viewport:e={}},{viewport:t={}}={}){return n=>e[n]!==t[n]}const _j={inView:{Feature:Aj},tap:{Feature:Ej},focus:{Feature:jj},hover:{Feature:Sj}},Mj={layout:{ProjectionNode:Fv,MeasureLayout:Av}},gu={current:null},Vv={current:!1};function zj(){if(Vv.current=!0,!!Tc)if(window.matchMedia){const e=window.matchMedia("(prefers-reduced-motion)"),t=()=>gu.current=e.matches;e.addListener(t),t()}else gu.current=!1}const Dj=[...dv,Te,fn],Oj=e=>Dj.find(cv(e)),oh=new WeakMap;function Ij(e,t,n){for(const r in t){const i=t[r],o=n[r];if(Ae(i))e.addValue(r,i);else if(Ae(o))e.addValue(r,zi(i,{owner:e}));else if(o!==i)if(e.hasValue(r)){const s=e.getValue(r);s.liveStyle===!0?s.jump(i):s.hasAnimated||s.set(i)}else{const s=e.getStaticValue(r);e.addValue(r,zi(s!==void 0?s:i,{owner:e}))}}for(const r in n)t[r]===void 0&&e.removeValue(r);return t}const sh=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];class Fj{scrapeMotionValuesFromProps(t,n,r){return{}}constructor({parent:t,props:n,presenceContext:r,reducedMotionConfig:i,blockInitialAnimation:o,visualState:s},a={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.values=new Map,this.KeyframeResolver=td,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const v=Pt.now();this.renderScheduledAt<v&&(this.renderScheduledAt=v,Z.render(this.render,!1,!0))};const{latestValues:l,renderState:c,onUpdate:d}=s;this.onUpdate=d,this.latestValues=l,this.baseTarget={...l},this.initialValues=n.initial?{...l}:{},this.renderState=c,this.parent=t,this.props=n,this.presenceContext=r,this.depth=t?t.depth+1:0,this.reducedMotionConfig=i,this.options=a,this.blockInitialAnimation=!!o,this.isControllingVariants=Zs(n),this.isVariantNode=y0(n),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(t&&t.current);const{willChange:f,...p}=this.scrapeMotionValuesFromProps(n,{},this);for(const v in p){const w=p[v];l[v]!==void 0&&Ae(w)&&w.set(l[v],!1)}}mount(t){this.current=t,oh.set(t,this),this.projection&&!this.projection.instance&&this.projection.mount(t),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((n,r)=>this.bindToMotionValue(r,n)),Vv.current||zj(),this.shouldReduceMotion=this.reducedMotionConfig==="never"?!1:this.reducedMotionConfig==="always"?!0:gu.current,this.parent&&this.parent.children.add(this),this.update(this.props,this.presenceContext)}unmount(){oh.delete(this.current),this.projection&&this.projection.unmount(),dn(this.notifyUpdate),dn(this.render),this.valueSubscriptions.forEach(t=>t()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),this.parent&&this.parent.children.delete(this);for(const t in this.events)this.events[t].clear();for(const t in this.features){const n=this.features[t];n&&(n.unmount(),n.isMounted=!1)}this.current=null}bindToMotionValue(t,n){this.valueSubscriptions.has(t)&&this.valueSubscriptions.get(t)();const r=Kn.has(t),i=n.on("change",a=>{this.latestValues[t]=a,this.props.onUpdate&&Z.preRender(this.notifyUpdate),r&&this.projection&&(this.projection.isTransformDirty=!0)}),o=n.on("renderRequest",this.scheduleRender);let s;window.MotionCheckAppearSync&&(s=window.MotionCheckAppearSync(this,t,n)),this.valueSubscriptions.set(t,()=>{i(),o(),s&&s(),n.owner&&n.stop()})}sortNodePosition(t){return!this.current||!this.sortInstanceNodePosition||this.type!==t.type?0:this.sortInstanceNodePosition(this.current,t.current)}updateFeatures(){let t="animation";for(t in Pr){const n=Pr[t];if(!n)continue;const{isEnabled:r,Feature:i}=n;if(!this.features[t]&&i&&r(this.props)&&(this.features[t]=new i(this)),this.features[t]){const o=this.features[t];o.isMounted?o.update():(o.mount(),o.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):de()}getStaticValue(t){return this.latestValues[t]}setStaticValue(t,n){this.latestValues[t]=n}update(t,n){(t.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=t,this.prevPresenceContext=this.presenceContext,this.presenceContext=n;for(let r=0;r<sh.length;r++){const i=sh[r];this.propEventSubscriptions[i]&&(this.propEventSubscriptions[i](),delete this.propEventSubscriptions[i]);const o="on"+i,s=t[o];s&&(this.propEventSubscriptions[i]=this.on(i,s))}this.prevMotionValues=Ij(this,this.scrapeMotionValuesFromProps(t,this.prevProps,this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue(),this.onUpdate&&this.onUpdate(this)}getProps(){return this.props}getVariant(t){return this.props.variants?this.props.variants[t]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(t){const n=this.getClosestVariantNode();if(n)return n.variantChildren&&n.variantChildren.add(t),()=>n.variantChildren.delete(t)}addValue(t,n){const r=this.values.get(t);n!==r&&(r&&this.removeValue(t),this.bindToMotionValue(t,n),this.values.set(t,n),this.latestValues[t]=n.get())}removeValue(t){this.values.delete(t);const n=this.valueSubscriptions.get(t);n&&(n(),this.valueSubscriptions.delete(t)),delete this.latestValues[t],this.removeValueFromRenderState(t,this.renderState)}hasValue(t){return this.values.has(t)}getValue(t,n){if(this.props.values&&this.props.values[t])return this.props.values[t];let r=this.values.get(t);return r===void 0&&n!==void 0&&(r=zi(n===null?void 0:n,{owner:this}),this.addValue(t,r)),r}readValue(t,n){var r;let i=this.latestValues[t]!==void 0||!this.current?this.latestValues[t]:(r=this.getBaseTargetFromProps(this.props,t))!==null&&r!==void 0?r:this.readValueFromInstance(this.current,t,this.options);return i!=null&&(typeof i=="string"&&(lv(i)||Z0(i))?i=parseFloat(i):!Oj(i)&&fn.test(n)&&(i=ov(t,n)),this.setBaseTarget(t,Ae(i)?i.get():i)),Ae(i)?i.get():i}setBaseTarget(t,n){this.baseTarget[t]=n}getBaseTarget(t){var n;const{initial:r}=this.props;let i;if(typeof r=="string"||typeof r=="object"){const s=zc(this.props,r,(n=this.presenceContext)===null||n===void 0?void 0:n.custom);s&&(i=s[t])}if(r&&i!==void 0)return i;const o=this.getBaseTargetFromProps(this.props,t);return o!==void 0&&!Ae(o)?o:this.initialValues[t]!==void 0&&i===void 0?void 0:this.baseTarget[t]}on(t,n){return this.events[t]||(this.events[t]=new Xc),this.events[t].add(n)}notify(t,...n){this.events[t]&&this.events[t].notify(...n)}}class Bv extends Fj{constructor(){super(...arguments),this.KeyframeResolver=fv}sortInstanceNodePosition(t,n){return t.compareDocumentPosition(n)&2?1:-1}getBaseTargetFromProps(t,n){return t.style?t.style[n]:void 0}removeValueFromRenderState(t,{vars:n,style:r}){delete n[t],delete r[t]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:t}=this.props;Ae(t)&&(this.childSubscription=t.on("change",n=>{this.current&&(this.current.textContent=`${n}`)}))}}function Vj(e){return window.getComputedStyle(e)}class Bj extends Bv{constructor(){super(...arguments),this.type="html",this.renderInstance=T0}readValueFromInstance(t,n){if(Kn.has(n)){const r=ed(n);return r&&r.default||0}else{const r=Vj(t),i=(E0(n)?r.getPropertyValue(n):r[n])||0;return typeof i=="string"?i.trim():i}}measureInstanceViewportBox(t,{transformPagePoint:n}){return Rv(t,n)}build(t,n,r){Ic(t,n,r.transformTemplate)}scrapeMotionValuesFromProps(t,n,r){return Uc(t,n,r)}}class Uj extends Bv{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=de}getBaseTargetFromProps(t,n){return t[n]}readValueFromInstance(t,n){if(Kn.has(n)){const r=ed(n);return r&&r.default||0}return n=R0.has(n)?n:Lc(n),t.getAttribute(n)}scrapeMotionValuesFromProps(t,n,r){return L0(t,n,r)}build(t,n,r){Fc(t,n,this.isSVGTag,r.transformTemplate)}renderInstance(t,n,r,i){N0(t,n,r,i)}mount(t){this.isSVGTag=Bc(t.tagName),super.mount(t)}}const $j=(e,t)=>Mc(e)?new Uj(t):new Bj(t,{allowProjection:e!==b.Fragment}),Wj=mk({...p5,..._j,...kj,...Mj},$j),ot=N2(Wj);/**
 * @license lucide-react v0.383.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hj=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Uv=(...e)=>e.filter((t,n,r)=>!!t&&r.indexOf(t)===n).join(" ");/**
 * @license lucide-react v0.383.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Kj={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.383.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gj=b.forwardRef(({color:e="currentColor",size:t=24,strokeWidth:n=2,absoluteStrokeWidth:r,className:i="",children:o,iconNode:s,...a},l)=>b.createElement("svg",{ref:l,...Kj,width:t,height:t,stroke:e,strokeWidth:r?Number(n)*24/Number(t):n,className:Uv("lucide",i),...a},[...s.map(([c,d])=>b.createElement(c,d)),...Array.isArray(o)?o:[o]]));/**
 * @license lucide-react v0.383.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const od=(e,t)=>{const n=b.forwardRef(({className:r,...i},o)=>b.createElement(Gj,{ref:o,iconNode:t,className:Uv(`lucide-${Hj(e)}`,r),...i}));return n.displayName=`${e}`,n};/**
 * @license lucide-react v0.383.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ah=od("Instagram",[["rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5",key:"2e1cvw"}],["path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z",key:"9exkf1"}],["line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5",key:"r4j83e"}]]);/**
 * @license lucide-react v0.383.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yj=od("Menu",[["line",{x1:"4",x2:"20",y1:"12",y2:"12",key:"1e0a9i"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6",key:"1owob3"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18",key:"yk5zj1"}]]);/**
 * @license lucide-react v0.383.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lh=od("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),vu="/assets/SN_LOGO-1-BPn-q94l.png",sd=[.22,1,.36,1],Xj={hidden:{opacity:0,x:-20},visible:e=>({opacity:1,x:0,transition:{duration:.6,ease:sd,delay:e*.1}})},uh={hidden:{opacity:0,x:20},visible:e=>({opacity:1,x:0,transition:{duration:.6,ease:sd,delay:e*.1}})},qj={hidden:{opacity:0,scale:.85},visible:{opacity:1,scale:1,transition:{duration:.7,ease:sd}}},$v=[{key:"home",labelKey:"home",path:"/"},{key:"schemes",labelKey:"schemes",path:"/schemes"}],xu=[{key:"results",labelKey:"results",path:"/results"},{key:"agent",labelKey:"agent",path:"/agent"},{key:"contact",labelKey:"contact",path:"/contact"}],Qj=[...$v,...xu];function Jj(){if(typeof window>"u")return"light";const e=localStorage.getItem("theme");return e||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}function Zj(e){document.documentElement.setAttribute("data-theme",e),localStorage.setItem("theme",e)}function eE(){const{t:e,lang:t,setLang:n}=Ze(),{user:r,logout:i}=v2(),[o,s]=b.useState(!1),[a,l]=b.useState(!1),[c,d]=b.useState(Jj),{pathname:f}=gn(),p=vn();b.useEffect(()=>{Zj(c)},[c]),b.useEffect(()=>{const h=()=>s(window.scrollY>50);return window.addEventListener("scroll",h,{passive:!0}),()=>window.removeEventListener("scroll",h)},[]);const v=()=>d(h=>h==="light"?"dark":"light"),w=h=>f===h,x=h=>{p(h),l(!1)},y=()=>u.jsx("span",{style:{fontSize:"1rem",lineHeight:1},children:c==="light"?"🌙":"☀️"});return u.jsxs(u.Fragment,{children:[u.jsxs("nav",{className:`navbar ${o?"navbar--scrolled":""}`,children:[u.jsx("div",{className:"nav-left",children:u.jsx("ul",{className:"nav-links hide-mobile",children:$v.map((h,m)=>u.jsx(ot.li,{variants:Xj,initial:"hidden",animate:"visible",custom:m,children:u.jsx("button",{className:`nav-link ${w(h.path)?"nav-link--active":""}`,onClick:()=>x(h.path),children:e(h.labelKey)})},h.key))})}),u.jsx(ot.div,{className:"nav-logo-wrap",variants:qj,initial:"hidden",animate:"visible",children:u.jsx("button",{className:"nav-logo",onClick:()=>x("/"),children:u.jsx("img",{src:vu,alt:"Honest Group"})})}),u.jsxs("div",{className:"nav-right",children:[u.jsx("ul",{className:"nav-links hide-mobile",children:xu.map((h,m)=>u.jsx(ot.li,{variants:uh,initial:"hidden",animate:"visible",custom:m,children:u.jsx("button",{className:`nav-link ${w(h.path)?"nav-link--active":""}`,onClick:()=>x(h.path),children:h.key==="agent"?t==="gu"?"એજન્ટ":"Agent":e(h.labelKey)})},h.key))}),u.jsxs(ot.div,{className:"nav-cta-wrap",variants:uh,initial:"hidden",animate:"visible",custom:xu.length,children:[u.jsx("button",{className:"nav-lang-btn",onClick:()=>n(t==="gu"?"en":"gu"),children:e("langToggle")}),u.jsx("a",{href:"https://www.instagram.com/honestgroups.in2009",target:"_blank",rel:"noreferrer","aria-label":"Instagram",className:"nav-insta",children:u.jsx(ah,{size:18})}),u.jsx("button",{className:"nav-theme-btn",onClick:v,"aria-label":"Toggle theme",title:c==="light"?"Dark mode":"Light mode",children:u.jsx(y,{})})]}),u.jsx("button",{className:"nav-hamburger",onClick:()=>l(!a),"aria-label":"Toggle menu",children:a?u.jsx(lh,{size:24}):u.jsx(Yj,{size:24})})]})]}),u.jsx(k2,{children:a&&u.jsxs(ot.div,{className:"mobile-menu",initial:{x:"100%"},animate:{x:0},exit:{x:"100%"},transition:{type:"spring",damping:28,stiffness:280},children:[u.jsx("button",{className:"mobile-close",onClick:()=>l(!1),children:u.jsx(lh,{size:26})}),u.jsx("img",{src:vu,alt:"SNHFM",className:"mobile-logo"}),u.jsxs("div",{className:"mobile-meta",children:[u.jsx("button",{className:"nav-lang-btn",onClick:()=>n(t==="gu"?"en":"gu"),children:e("langToggle")}),u.jsx("a",{href:"https://www.instagram.com/honestgroups.in2009",target:"_blank",rel:"noreferrer",className:"nav-insta",children:u.jsx(ah,{size:18})}),u.jsx("button",{className:"nav-theme-btn",onClick:v,"aria-label":"Toggle theme",children:u.jsx(y,{})})]}),u.jsx("ul",{className:"mobile-links",children:Qj.map(h=>u.jsx("li",{children:u.jsx("button",{className:`mobile-link ${w(h.path)?"mobile-link--active":""}`,onClick:()=>x(h.path),children:h.key==="agent"?t==="gu"?"એજન્ટ":"Agent":e(h.labelKey)})},h.key))})]})})]})}const tE=()=>u.jsx("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"currentColor",children:u.jsx("path",{d:"M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"})}),nE=()=>u.jsx("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"currentColor",children:u.jsx("path",{d:"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.82 0-1.666.253-2.028.694-.362.44-.362 1.196-.362 2.37v.916h4.376l-.601 3.667h-3.775v7.98z"})}),rE=()=>u.jsxs("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5"}),u.jsx("path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"}),u.jsx("line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5"})]}),iE=()=>u.jsx("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"currentColor",children:u.jsx("path",{d:"M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"})});function oE({setRef:e}){const{t}=Ze();b.useEffect(()=>{const i="footer-inline-styles";if(!document.getElementById(i)){const o=document.createElement("style");o.id=i,o.textContent=`
        @import url("https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Nunito+Sans:wght@300;400;600;700&family=Baloo+2:wght@400..800&display=swap");

        :root {
          --white: #ffffff;
          --off-white: #faf9f6;
          --gray-50: #f4f4f4;
          --gray-100: #eaeaea;
          --gray-200: #d1d1d1;
          --gray-400: #888888;
          --gray-600: #555555;
          --gray-800: #222222;
          --navy: #111111;
          --gold: #c5a059;
          --gold-light: #dfbd73;
          --gold-pale: rgba(197, 160, 89, 0.1);
          --radius-sm: 4px;
          --radius-md: 8px;
          --radius-lg: 12px;
          --radius-xl: 20px;
          --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.04);
          --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.06);
          --shadow-lg: 0 16px 40px rgba(0, 0, 0, 0.08);
          --shadow-bottom: 0 20px 50px rgba(0, 0, 0, 0.25);
          --nav-h: 80px;
          --topbar-h: 40px;
          --trans: 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          --ff-display: "Playfair Display", Georgia, serif;
          --ff-body: "Nunito Sans", system-ui, sans-serif;
        }

        /* ─── App Wrapper & Natural Sticky Footer ─────────────────────────── */
        .app-wrapper {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: var(--bg-page);
        }

        .content-layer {
          position: relative;
          flex: 1 0 auto;
          width: 100%;
          background: transparent;
          margin-bottom: 0 !important;
        }

        /* ─── Footer ─────────────────────────────────────────────────────── */
        .footer-layer {
          position: relative !important;
          width: 100%;
          margin-top: auto;
          z-index: 10;
          background: var(--navy);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          overflow: hidden;
        }

        .footer-content {
          padding: 4.5rem 3rem 2rem;
          position: relative;
          z-index: 2;
        }

        .footer-watermark {
          position: absolute;
          bottom: -8%;
          left: 50%;
          transform: translateX(-50%);
          font-size: 20vw;
          font-family: var(--ff-display);
          font-weight: 700;
          white-space: nowrap;
          cursor: default;
          z-index: 0;
          pointer-events: auto;
          background: linear-gradient(120deg, rgba(255,255,255,0.02) 20%, rgba(197,160,89,0.15) 50%, rgba(255,255,255,0.02) 80%);
          background-size: 200% auto;
          color: transparent;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: watermarkShine 15s linear infinite;
        }

        .footer-watermark:hover {
          background: linear-gradient(120deg, rgba(255,255,255,0.05) 20%, rgba(197,160,89,0.25) 50%, rgba(255,255,255,0.05) 80%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
        }

        @keyframes watermarkShine {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .footer-top {
          position: relative;
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 4rem;
          max-width: 1200px;
          margin: 0 auto 4rem;
          padding-bottom: 4rem;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }

        .footer-top::after {
          content: "";
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 0px;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          animation: expandGoldLine 3s ease-in-out forwards;
          animation-delay: 0.5s;
        }

        @keyframes expandGoldLine {
          0% { width: 0px; opacity: 0; }
          100% { width: 100%; opacity: 1; }
        }

        .footer-brand img {
          height: 55px;
          margin-bottom: 1.5rem;
        }

        .footer-logo-frame {
          display: inline-block;
          position: relative;
        }
        .footer-logo-frame::before,
        .footer-logo-frame::after {
          display: none;
        }

        @keyframes gold-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes gold-pulse {
          0%,100% { opacity: 0.55; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.04); }
        }

        .footer-brand p {
          font-size: 14px;
          line-height: 1.8;
          max-width: 350px;
          color: rgba(255,255,255,0.5);
        }

        .footer-socials {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
          margin-top: 2rem;
        }

        .social-icon-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(197,160,89,0.4);
          background: rgba(197,160,89,0.08);
          color: var(--gold);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          transition: all var(--trans);
        }
        .social-icon-btn:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: var(--white);
          transform: translateY(-3px);
          box-shadow: 0 6px 16px rgba(197,160,89,0.3);
        }

        .footer-col h4 {
          font-size: 12px;
          font-family: var(--ff-body);
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--white);
          margin-bottom: 2rem;
        }

        .footer-col ul {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .footer-col li {
          font-size: 14px;
          color: rgba(255,255,255,0.5);
          display: flex;
          align-items: flex-start;
          gap: 10px;
          transition: color var(--trans);
          line-height: 1.5;
        }
        .footer-col li:hover {
          color: var(--gold);
        }
        .footer-col a {
          color: rgba(255,255,255,0.5);
          transition: color var(--trans);
        }
        .footer-col a:hover {
          color: var(--gold);
        }
        .footer-col li svg {
          flex-shrink: 0;
          margin-top: 3px;
          color: var(--gold);
        }

        .footer-bottom {
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          max-width: 1200px;
          margin: 0 auto;
          flex-wrap: wrap;
          gap: 1rem;
          letter-spacing: 0.03em;
          text-align: center;
        }
        .footer-bottom a {
          color: var(--gold);
          font-weight: 600;
        }

        /* ─── Responsive ─────────────────────────────────────────────────── */
        @media (max-width: 992px) {
          .footer-top {
            grid-template-columns: 1fr 1fr;
            gap: 3rem;
          }
        }

        @media (max-width: 768px) {
          .footer-layer {
            position: relative;
            height: auto;
            display: block;
          }
          .footer-watermark {
            font-size: 30vw;
            bottom: 0;
            opacity: 0.5;
          }
          .footer-top {
            grid-template-columns: 1fr;
            gap: 2.5rem;
            text-align: center;
          }
          .footer-brand p {
            margin: 0 auto;
          }
          .footer-socials {
            justify-content: center;
          }
          .footer-col ul {
            align-items: center;
          }
          .footer-col li {
            justify-content: center;
          }
          .footer-content {
            padding: 4rem 1.5rem 2rem;
          }
          .footer-bottom {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }
          .footer-logo-frame {
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            width: 120px;
            height: 120px;
            margin: 0 auto 1.5rem;
          }
          .footer-logo-frame::before {
            display: block;
            content: "";
            position: absolute;
            inset: 0;
            border-radius: 50%;
            border: 2px dashed var(--gold);
            animation: gold-spin 8s linear infinite;
            opacity: 0.75;
          }
          .footer-logo-frame::after {
            display: block;
            content: "";
            position: absolute;
            inset: 8px;
            border-radius: 50%;
            border: 1.5px solid var(--gold-light);
            animation: gold-pulse 3s ease-in-out infinite;
          }
          .footer-logo-frame img {
            width: 84px;
            height: 84px;
            object-fit: contain;
            border-radius: 50%;
            background: rgba(255,255,255,0.06);
            padding: 10px;
            margin: 0;
            position: relative;
            z-index: 1;
          }
        }

        @media (max-width: 480px) {
          .footer-watermark {
            font-size: 30vw;
          }
        }
      `,document.head.appendChild(o)}return()=>{const o=document.getElementById(i);o&&o.remove()}},[]);const n=[{labelKey:"home",href:"/"},{labelKey:"schemes",href:"/schemes"},{labelKey:"results",href:"/results"},{labelKey:"contact",href:"/contact"}],r=[{label:"Twitter",href:"https://twitter.com/honestgroup",icon:tE},{label:"Facebook",href:"https://facebook.com/honestgroup",icon:nE},{label:"Instagram",href:"https://www.instagram.com/honestgroups.in2009",icon:rE},{label:"LinkedIn",href:"https://linkedin.com/company/honestgroup",icon:iE}];return u.jsxs("footer",{className:"footer-layer",ref:e,children:[u.jsx("div",{className:"footer-watermark",title:"HONEST",children:"SNHFM"}),u.jsxs("div",{className:"footer-content",children:[u.jsxs("div",{className:"footer-top",children:[u.jsxs("div",{className:"footer-brand",children:[u.jsx("div",{className:"footer-logo-frame",children:u.jsx("img",{src:vu,alt:"Honest Group"})}),u.jsx("p",{children:t("footerDesc")}),u.jsx("div",{className:"footer-socials",children:r.map(({label:i,href:o,icon:s})=>u.jsx("a",{href:o,target:"_blank",rel:"noopener noreferrer",className:"social-icon-btn","aria-label":i,title:i,children:u.jsx(s,{})},i))})]}),u.jsxs("div",{className:"footer-col",children:[u.jsx("h4",{children:t("quickLinks")}),u.jsx("ul",{children:n.map(i=>u.jsx("li",{children:u.jsx("a",{href:i.href,children:t(i.labelKey)})},i.labelKey))})]})]}),u.jsx("div",{className:"footer-bottom",children:u.jsxs("span",{className:"footer-copyright",children:["© ",new Date().getFullYear()," ",t("allRights")]})})]})]})}function sE({children:e}){return u.jsxs("div",{className:"app-wrapper",children:[u.jsxs("div",{className:"content-layer",children:[u.jsx(eE,{}),u.jsx("main",{children:e})]}),u.jsx(oE,{})]})}const ch="/assets/slider-82uFil5y.webp",Co=[{captionGu:"ભવ્ય ઇનામ જીતો",captionEn:"Win Grand Prizes",sub:"Every week, new winners emerge"},{captionGu:"કાર જીતવાની તક",captionEn:"Chance to Win a Car",sub:"Luxury vehicles up for grabs"},{captionGu:"સોના-ચાંદીના ઇનામ",captionEn:"Gold & Silver Prizes",sub:"Pure gold coins & silver bars"}],aE="મેગા ઓફર",lE="Mega Offer",uE=[{value:"Trusted",label:"Service",icon:"🤝",glowColor:"34,197,94"},{value:"Instant",label:"Payout",icon:"⚡",glowColor:"234,179,8"},{value:"Secure",label:"Platform",icon:"🔒",glowColor:"59,130,246"},{value:"24/7",label:"Support",icon:"🕒",glowColor:"197,160,89"}],Wv=[.22,1,.36,1],cE={hidden:{strokeDashoffset:800,fillOpacity:0},visible:e=>({strokeDashoffset:0,fillOpacity:1,transition:{strokeDashoffset:{duration:2.5,ease:"easeInOut",delay:e*.4},fillOpacity:{duration:1,ease:"easeIn",delay:e*.4+1.8}}})},Po=e=>({hidden:{opacity:0,y:20},visible:{opacity:1,y:0,transition:{duration:.8,ease:Wv,delay:e}}});function dE(e=968){const[t,n]=b.useState(()=>typeof window<"u"?window.innerWidth<=e:!1);return b.useEffect(()=>{const r=window.matchMedia(`(max-width: ${e}px)`),i=o=>n(o.matches);return n(r.matches),r.addEventListener("change",i),()=>r.removeEventListener("change",i)},[e]),t}const dh=(e,t)=>{if(!e)return[];const n=e.split(" "),r=[];let i="";return n.forEach(o=>{i.length+o.length>t?(i.trim()!==""&&r.push(i.trim()),i=o+" "):i+=o+" "}),i.trim()!==""&&r.push(i.trim()),r},fh="hero-merged-styles";if(typeof document<"u"&&!document.getElementById(fh)){const e=document.createElement("style");e.id=fh,e.textContent=`
@keyframes fadeInUp   { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
@keyframes pulse      { 0%{transform:scale(1);opacity:.5} 100%{transform:scale(2.8);opacity:0} }
@keyframes progress   { from{transform:scaleX(0)} to{transform:scaleX(1)} }
@keyframes shimmerSlide{ 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
@keyframes skeletonPulse{ 0%,100%{opacity:.35} 50%{opacity:.7} }
@keyframes spinRing   { to{transform:rotate(360deg)} }

.hero{position:relative;min-height:100vh;display:flex;align-items:center;overflow:hidden;
  background-color:var(--bg-page);color:var(--text-primary);padding:120px 0 60px;
  z-index:1;transition:background-color .3s ease,color .3s ease}
.hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:160px;
  background:linear-gradient(to bottom,transparent 0%,var(--bg-page) 100%);
  pointer-events:none;z-index:2}

.hero .hero-ambient{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.hero .hero-ambient canvas{position:absolute;inset:0;width:100%;height:100%}

.hero .container{position:relative;z-index:3;max-width:1280px;margin:0 auto;padding:0 24px;width:100%}
.hero .hero-grid{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center;margin-bottom:72px}

.hero-badge{display:inline-flex;align-items:center;gap:10px;padding:6px 16px;
  background:var(--gold-pale);border:1.5px solid var(--border-gold);border-radius:var(--radius-xl);
  font-size:.8rem;font-weight:700;font-family:var(--ff-body);color:var(--gold);
  letter-spacing:.04em;margin-bottom:24px}
.hero-badge .badge-pulse{width:8px;height:8px;background:#2eb85c;border-radius:50%;position:relative;flex-shrink:0}
.hero-badge .badge-pulse::after{content:'';position:absolute;inset:-4px;border-radius:50%;
  background:#2eb85c;animation:pulse 2s ease-out infinite}

.hero-svg-title{display:flex;flex-direction:column;gap:0;margin-bottom:12px;width:100%;
  max-width:520px;align-items:flex-start;margin-left:0;margin-right:auto}
@media(max-width:968px){
  .hero-svg-title{max-width:100%;align-items:center;margin-left:auto;margin-right:auto}
}
.hero-svg-line{width:100%;height:auto;overflow:visible}
.hero-svg-text{fill:transparent;stroke-width:1.5;paint-order:stroke fill}

/* ✅ Reduced Font Sizes */
.hero-svg-text--gu{font-family:'Noto Sans Gujarati',var(--ff-display);font-size:54px;font-weight:800;
  stroke:var(--gold);fill:var(--gold);filter:drop-shadow(0 4px 12px rgba(197,160,89,.2))}
.hero-svg-text--en{font-family:var(--ff-display);font-size:36px;font-style:italic;font-weight:500;
  stroke:var(--text-secondary);fill:var(--text-secondary);letter-spacing:.02em}

.hero-tagline{font-size:clamp(1rem,1.8vw,1.15rem);font-style:italic;font-family:var(--ff-display);
  color:var(--text-primary);margin-bottom:10px;font-weight:500;line-height:1.6}
.hero-desc{font-size:.95rem;font-family:'Noto Sans Gujarati',var(--ff-body);color:var(--text-secondary);
  line-height:1.75;margin-bottom:32px;max-width:460px}

.hero-buttons{display:flex;gap:14px;margin-bottom:36px;flex-wrap:wrap}
.hero-buttons button{display:inline-flex;align-items:center;gap:10px;padding:13px 28px;
  border-radius:var(--radius-md);font-size:.9rem;font-weight:600;font-family:var(--ff-body);
  cursor:pointer;transition:all var(--trans);letter-spacing:.04em}
.hero-buttons button svg{width:17px;height:17px;transition:transform var(--trans)}
.hero-buttons button:hover svg{transform:translateX(3px)}
.btn-primary{background:var(--navy);color:var(--gold);border:1px solid var(--gold)}
.btn-primary:hover{background:var(--gold);color:#fff;box-shadow:0 6px 22px rgba(197,160,89,.35);transform:translateY(-2px)}
.btn-secondary{background:transparent;color:var(--text-primary);border:1px solid var(--border-soft)}
.btn-secondary:hover{border-color:var(--gold);color:var(--gold);background:var(--gold-pale);transform:translateY(-2px)}

.trust-badges{display:flex;gap:20px;flex-wrap:wrap}
.trust-badges .trust-item{display:flex;align-items:center;gap:7px;font-size:.8rem;
  font-family:var(--ff-body);color:var(--text-muted)}

.hero-visual{perspective:1200px}
.hero-visual .slider-container{position:relative;width:100%;height:460px;
  border-radius:var(--radius-xl);transform-style:preserve-3d}
.hero-visual .slider-track{position:relative;width:100%;height:100%;transform-style:preserve-3d}

.hero-visual .slide{position:absolute;inset:0;border-radius:var(--radius-xl);overflow:hidden;
  transition:transform .7s cubic-bezier(.4,0,.2,1),opacity .7s ease;box-shadow:var(--shadow-lg)}
.hero-visual .slide.active{box-shadow:var(--shadow-lg),0 0 0 3px rgba(197,160,89,.25)}
.hero-visual .slide .slide-image-wrapper{position:relative;width:100%;height:100%;overflow:hidden}
.hero-visual .slide .slide-image-wrapper img{width:100%;height:100%;object-fit:cover;
  transition:transform .7s ease;display:block}
.hero-visual .slide.active .slide-image-wrapper img{transform:scale(1.04)}
.hero-visual .slide .slide-image-wrapper .slide-shimmer{position:absolute;inset:0;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);
  transform:translateX(-100%);animation:shimmerSlide 2.5s infinite}

.hero-visual .slide-skeleton-overlay{position:absolute;inset:0;border-radius:var(--radius-xl);
  background:rgba(0,0,0,0.42);backdrop-filter:blur(2px);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;
  z-index:20;pointer-events:none}
.hero-visual .slide-skeleton-ring{width:48px;height:48px;border-radius:50%;
  border:3px solid rgba(197,160,89,.2);border-top-color:var(--gold);
  animation:spinRing 1s linear infinite}
.hero-visual .slide-skeleton-text{font-size:.78rem;font-family:var(--ff-body);
  color:rgba(255,255,255,.7);letter-spacing:.06em;animation:skeletonPulse 1.8s ease-in-out infinite}

.hero-visual .slider-arrow{position:absolute;top:50%;transform:translateY(-50%);
  width:42px;height:42px;border-radius:50%;background:var(--bg-surface);
  border:1px solid var(--border-soft);box-shadow:var(--shadow-sm);color:var(--text-primary);
  display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:10;transition:all var(--trans)}
.hero-visual .slider-arrow svg{width:18px;height:18px}
.hero-visual .slider-arrow:hover{background:var(--gold);border-color:var(--gold);color:#fff;
  transform:translateY(-50%) scale(1.08);box-shadow:var(--shadow-md)}
.hero-visual .slider-arrow.prev{left:14px}
.hero-visual .slider-arrow.next{right:14px}

.hero-visual .slider-dots{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);
  display:flex;gap:8px;z-index:10}
.hero-visual .slider-dots .dot{position:relative;width:28px;height:4px;border-radius:var(--radius-sm);
  background:rgba(255,255,255,.4);border:none;cursor:pointer;overflow:hidden;transition:all var(--trans)}
.hero-visual .slider-dots .dot .dot-progress{position:absolute;inset:0;background:var(--gold);
  border-radius:var(--radius-sm);animation:progress 5s linear;transform-origin:left}
.hero-visual .slider-dots .dot.active{width:38px;background:rgba(197,160,89,.4)}
.hero-visual .slider-dots .dot:hover{background:rgba(255,255,255,.6)}

.hero-stats{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.stat-card{position:relative;overflow:hidden;background:var(--card-bg);border:1px solid var(--card-border);
  border-radius:14px;padding:20px 12px 16px;text-align:center;cursor:default;
  transition:transform .3s ease,border-color .3s ease,box-shadow .3s ease,background .3s ease;
  animation:fadeInUp .6s ease-out both;animation-delay:var(--delay,0s);
  z-index:2;box-shadow:0 2px 12px rgba(0,0,0,.06)}
.stat-card::before{content:'';position:absolute;inset:0;border-radius:14px;
  background:radial-gradient(120px circle at var(--mx,50%) var(--my,50%),var(--glow,rgba(197,160,89,.18)) 0%,transparent 70%);
  opacity:0;transition:opacity .35s ease;pointer-events:none;z-index:0}
.stat-card:hover::before{opacity:1}
.stat-card:hover{transform:translateY(-6px) scale(1.02);border-color:var(--border-gold);box-shadow:0 12px 32px rgba(0,0,0,.1)}
.stat-card .stat-icon{font-size:1.6rem;margin-bottom:8px;display:block;position:relative;z-index:1;transition:transform .3s ease}
.stat-card:hover .stat-icon{transform:scale(1.18) translateY(-2px)}
.stat-card .stat-value{font-size:1.05rem;font-weight:700;font-family:var(--ff-display);color:var(--gold);
  margin-bottom:4px;line-height:1;position:relative;z-index:1}
.stat-card .stat-label{font-size:.72rem;font-family:'Noto Sans Gujarati',var(--ff-body);
  color:var(--text-muted);letter-spacing:.04em;position:relative;z-index:1}

@media(max-width:968px){
  .hero .hero-grid{grid-template-columns:1fr;gap:40px;text-align:center}
  .hero-desc{margin-left:auto;margin-right:auto}
  .hero-buttons{justify-content:center}
  .trust-badges{justify-content:center}
  .hero-visual .slider-container{height:380px}
}
@media(max-width:768px){
  .hero{padding:100px 0 50px}
  .hero-stats{grid-template-columns:repeat(2,1fr)}
  /* ✅ Properly reduced fonts for Mobile screen to prevent overflow */
  .hero-svg-text--gu{font-size:38px !important}
  .hero-svg-text--en{font-size:26px !important}
}
`,document.head.appendChild(e)}const yu=60,fE=85,Ii=200,pE=1800,hE=[{type:"h",lane:1,dir:1,opacity:.45,width:1.2},{type:"h",lane:4,dir:-1,opacity:.38,width:1},{type:"v",lane:2,dir:1,opacity:.42,width:1.1},{type:"v",lane:6,dir:-1,opacity:.35,width:1}];function mE(e,t,n){const r=e.type==="h"?t:n;return{def:e,head:e.dir===1?-Ii:r+Ii,done:!1}}function gE(e,t,n,r){if(e.head===null||e.done)return;e.head+=e.def.dir*fE*t;const i=e.def.type==="h"?n:r;(e.def.dir===1?e.head-Ii>i:e.head+Ii<0)&&(e.done=!0)}function vE(e,t){if(t.head===null||t.done)return;const{def:n,head:r}=t,i=n.lane*yu,o=r-n.dir*Ii;let s;n.type==="h"?s=e.createLinearGradient(o,i,r,i):s=e.createLinearGradient(i,o,i,r),s.addColorStop(0,"rgba(197,160,89,0)"),s.addColorStop(.35,`rgba(197,160,89,${n.opacity*.25})`),s.addColorStop(.8,`rgba(197,160,89,${n.opacity})`),s.addColorStop(1,`rgba(255,238,160,${n.opacity})`),e.beginPath(),e.strokeStyle=s,e.lineWidth=n.width,n.type==="h"?(e.moveTo(o,i),e.lineTo(r,i)):(e.moveTo(i,o),e.lineTo(i,r)),e.stroke();const a=n.type==="h"?r:i,l=n.type==="h"?i:r,c=e.createRadialGradient(a,l,0,a,l,7);c.addColorStop(0,`rgba(255,232,120,${n.opacity})`),c.addColorStop(1,"rgba(197,160,89,0)"),e.beginPath(),e.fillStyle=c,e.arc(a,l,7,0,Math.PI*2),e.fill()}function xE(e,t,n){e.clearRect(0,0,t,n),e.lineWidth=.5,e.strokeStyle="rgba(197,160,89,0.055)";for(let r=0;r<=t;r+=yu)e.beginPath(),e.moveTo(r,0),e.lineTo(r,n),e.stroke();for(let r=0;r<=n;r+=yu)e.beginPath(),e.moveTo(0,r),e.lineTo(t,r),e.stroke()}function yE(e){b.useEffect(()=>{const t=e.current;if(!t)return;const n=t.getContext("2d");if(!n)return;let r=0,i=0,o=0,s=null,a=[],l="pausing",c=0;const d=t,f=()=>{a=hE.map(y=>mE(y,r,i)),l="running"},p=()=>{r=d.offsetWidth,i=d.offsetHeight,d.width=r,d.height=i};p();const v=setTimeout(f,500),w=new ResizeObserver(p);w.observe(d);const x=y=>{s||(s=y);const h=Math.min((y-s)/1e3,.05);s=y,xE(n,r,i),l==="running"?(a.forEach(m=>{gE(m,h,r,i),vE(n,m)}),a.every(m=>m.done)&&(l="pausing",c=0)):(c+=h*1e3,c>=pE&&f()),o=requestAnimationFrame(x)};return o=requestAnimationFrame(x),()=>{clearTimeout(v),cancelAnimationFrame(o),w.disconnect()}},[e])}function wE({stat:e,delay:t}){const n=b.useRef(null),r=o=>{const s=n.current;if(!s)return;const a=s.getBoundingClientRect();s.style.setProperty("--mx",`${(o.clientX-a.left)/a.width*100}%`),s.style.setProperty("--my",`${(o.clientY-a.top)/a.height*100}%`)},i=()=>{const o=n.current;o&&(o.style.setProperty("--mx","50%"),o.style.setProperty("--my","50%"))};return u.jsxs("div",{ref:n,className:"stat-card",style:{"--delay":`${t}s`,"--glow":`rgba(${e.glowColor},.22)`},onMouseMove:r,onMouseLeave:i,children:[u.jsx("span",{className:"stat-icon",children:e.icon}),u.jsx("div",{className:"stat-value",children:e.value}),u.jsx("div",{className:"stat-label",children:e.label})]})}function ph({viewBox:e,text:t,y:n,className:r,custom:i,isMobile:o,vbWidth:s}){const a=o?s/2:12,l=o?"middle":"start";return u.jsx("svg",{viewBox:e,xmlns:"http://www.w3.org/2000/svg",className:"hero-svg-line",children:u.jsx(ot.text,{x:a,y:n,textAnchor:l,className:`hero-svg-text ${r}`,custom:i,variants:cE,style:{strokeDasharray:800},children:t})})}const bE="https://api.snhighwayfoodmall.in/api",kE="https://api.snhighwayfoodmall.in/storage";function SE(e){if(!e)return null;if(e.startsWith("http"))return e;const t=e.startsWith("/")?e.slice(1):e;return`${kE}/${t}`}function jE(){const[e,t]=b.useState([]),[n,r]=b.useState("loading");return b.useEffect(()=>{const i=new AbortController;return(async()=>{var o;try{const s=await fetch(`${bE}/public/sliders`,{headers:{Accept:"application/json"},signal:i.signal});if(!s.ok)throw new Error(`HTTP ${s.status}`);const l=(await s.json()).data||[],c=l.find(d=>d.is_active!==!1)??l[0];if((o=c==null?void 0:c.slides)!=null&&o.length){const d=c.slides.filter(f=>f.is_active!==!1).sort((f,p)=>(f.sort_order??0)-(p.sort_order??0)).map(f=>{const p=f.image_url||SE(f.image_path);return p?{src:p,title_gu:f.title_gu||"",title_en:f.title_en||"",subtitle_gu:f.subtitle_gu||"",subtitle_en:f.subtitle_en||"",link_url:f.link_url||null}:null}).filter(f=>!!f);if(d.length>0){t(d),r("ready");return}}r("empty")}catch(s){if(s.name==="AbortError")return;console.warn("[Hero] Slider API error:",s.message),r("error")}})(),()=>i.abort()},[]),{slides:e,status:n}}function EE({onNavigate:e}){const{t,lang:n}=Ze();vn();const r=dE(),{slides:i,status:o}=jE(),s=i.map((R,A)=>({src:R.src,title_gu:R.title_gu,title_en:R.title_en,subtitle_gu:R.subtitle_gu,subtitle_en:R.subtitle_en,captionGu:R.title_gu||Co[A%Co.length].captionGu,captionEn:R.title_en||Co[A%Co.length].captionEn})),a=s.length,[l,c]=b.useState(0),[d,f]=b.useState(!1),p=b.useRef(null),v=b.useRef(null),[w,x]=b.useState(!1);yE(v),b.useEffect(()=>{a>0&&c(a*1e3)},[a]),b.useEffect(()=>{const R=new IntersectionObserver(([V])=>V.isIntersecting&&x(!0),{threshold:.2}),A=p.current;return A&&R.observe(A),()=>{A&&R.unobserve(A)}},[]);const y=b.useCallback(()=>{d||a<2||(f(!0),c(R=>R+1),setTimeout(()=>f(!1),700))},[d,a]),h=b.useCallback(()=>{d||a<2||(f(!0),c(R=>R-1),setTimeout(()=>f(!1),700))},[d,a]),m=b.useCallback(R=>{if(d||a<1)return;const A=(l%a+a)%a;let V=R-A;V!==0&&(V<0&&(V+=a),f(!0),c(W=>W+V),setTimeout(()=>f(!1),700))},[d,l,a]);b.useEffect(()=>{if(a<2)return;const R=setInterval(y,5e3);return()=>clearInterval(R)},[y,a]);const g=a>0?(l%a+a)%a:0,k=a>0?s[g]:void 0,j=(k==null?void 0:k.title_gu)||aE,C=(k==null?void 0:k.title_en)||lE,P=n==="gu"?(k==null?void 0:k.subtitle_gu)||(k==null?void 0:k.subtitle_en)||t("tagline"):(k==null?void 0:k.subtitle_en)||(k==null?void 0:k.subtitle_gu)||t("tagline"),S=()=>o==="loading"?u.jsxs(u.Fragment,{children:[u.jsx("div",{className:"slide active",style:{zIndex:5},children:u.jsxs("div",{className:"slide-image-wrapper",children:[u.jsx("img",{src:ch,alt:"Mega Offer",loading:"eager"}),u.jsx("div",{className:"slide-shimmer"})]})}),u.jsxs("div",{className:"slide-skeleton-overlay",children:[u.jsx("div",{className:"slide-skeleton-ring"}),u.jsx("span",{className:"slide-skeleton-text",children:t("loading")})]})]}):o==="empty"||o==="error"||a===0?u.jsx("div",{className:"slide active",style:{zIndex:5},children:u.jsxs("div",{className:"slide-image-wrapper",children:[u.jsx("img",{src:ch,alt:"Mega Offer",loading:"eager"}),u.jsx("div",{className:"slide-shimmer"})]})}):u.jsxs(u.Fragment,{children:[u.jsx("div",{className:"slider-track",children:s.map((R,A)=>{let V=A-l;V=V%a,V>a/2&&(V-=a),V<-a/2&&(V+=a);const W=Math.abs(V),z=A===g;return u.jsx("div",{className:`slide${z?" active":""}`,style:{transform:`translateX(${V*60}%) translateZ(${z?0:-200}px) rotateY(${V*-15}deg) scale(${z?1:.85})`,opacity:W>1?0:1-W*.4,zIndex:z?10:5-W},children:u.jsxs("div",{className:"slide-image-wrapper",children:[u.jsx("img",{src:R.src,alt:n==="gu"?R.captionGu:R.captionEn,loading:A===0?"eager":"lazy"}),u.jsx("div",{className:"slide-shimmer"})]})},A)})}),a>1&&u.jsxs(u.Fragment,{children:[u.jsx("button",{className:"slider-arrow prev",onClick:h,"aria-label":"Previous",children:u.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:u.jsx("polyline",{points:"15 18 9 12 15 6"})})}),u.jsx("button",{className:"slider-arrow next",onClick:y,"aria-label":"Next",children:u.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",children:u.jsx("polyline",{points:"9 18 15 12 9 6"})})}),u.jsx("div",{className:"slider-dots",children:s.map((R,A)=>u.jsx("button",{className:`dot${A===g?" active":""}`,onClick:()=>m(A),"aria-label":`Slide ${A+1}`,children:A===g&&u.jsx("span",{className:"dot-progress"})},A))})]})]}),_=r?14:22,M=r?22:34,U=dh(j,_),L=dh(C,M);return u.jsxs("section",{className:"hero",children:[u.jsx("div",{className:"hero-ambient",children:u.jsx("canvas",{ref:v})}),u.jsxs("div",{className:"container",children:[u.jsxs("div",{className:"hero-grid",children:[u.jsxs("div",{className:"hero-content",children:[u.jsxs(ot.div,{className:"hero-badge",variants:Po(.1),initial:"hidden",animate:"visible",children:[u.jsx("span",{className:"badge-pulse"}),u.jsx("span",{children:t("currentPart")})]}),u.jsxs(ot.div,{className:"hero-svg-title",initial:"hidden",animate:"visible","aria-label":"Mega Offer",children:[U.map((R,A)=>u.jsx(ph,{viewBox:"0 0 500 80",vbWidth:500,text:R,y:60,className:"hero-svg-text--gu",custom:0,isMobile:r},`gu-${A}`)),L.map((R,A)=>u.jsx(ph,{viewBox:"0 0 500 55",vbWidth:500,text:R,y:40,className:"hero-svg-text--en",custom:1,isMobile:r},`en-${A}`))]}),u.jsx(ot.p,{className:"hero-tagline",variants:Po(1.2),initial:"hidden",animate:"visible",children:P}),u.jsxs(ot.div,{className:"hero-buttons",variants:Po(1.6),initial:"hidden",animate:"visible",children:[u.jsxs("button",{className:"btn-primary",onClick:()=>e("schemes"),children:[u.jsx("span",{children:t("joinNow")}),u.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:u.jsx("path",{d:"M5 12h14M12 5l7 7-7 7"})})]}),u.jsxs("button",{className:"btn-secondary",onClick:()=>e("results"),children:[u.jsx("span",{children:t("viewResults")}),u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[u.jsx("path",{d:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"}),u.jsx("circle",{cx:"12",cy:"12",r:"3"})]})]})]}),u.jsxs(ot.div,{className:"trust-badges",variants:Po(1.8),initial:"hidden",animate:"visible",children:[u.jsxs("div",{className:"trust-item",children:[u.jsx("span",{children:"🔒"}),u.jsx("span",{children:t("securePayment")})]}),u.jsxs("div",{className:"trust-item",children:[u.jsx("span",{children:"⚡"}),u.jsx("span",{children:t("instantResults")})]}),u.jsxs("div",{className:"trust-item",children:[u.jsx("span",{children:"🛡️"}),u.jsx("span",{children:t("trusted")})]})]})]}),u.jsx(ot.div,{className:"hero-visual",initial:{opacity:0,scale:.95},animate:{opacity:1,scale:1},transition:{duration:.8,delay:.5,ease:Wv},children:u.jsx("div",{className:"slider-container",children:S()})})]}),u.jsx("div",{className:`hero-stats${w?" visible":""}`,ref:p,children:uE.map((R,A)=>u.jsx(wE,{stat:R,delay:A*.1},A))})]})]})}function hh(e){const t=e.is_active===1||e.is_active===!0||e.is_active==="1"||e.status==="active";return{...e,name:e.scheme_name||e.name,part_number:e.scheme_name||e.name,status:t?"active":"completed",total_draws:e.total_draws||0}}async function na(e){var t,n;try{const r=await ct.get("/public/schemes",{signal:e}),i=((t=r.data)==null?void 0:t.data)||r.data||[];return(Array.isArray(i)?i:[]).filter(o=>o.is_active===1||o.is_active===!0||o.is_active==="1"||o.status==="active").map(hh)}catch{const r=await ct.get("/admin/schemes?status=active",{signal:e}),i=((n=r.data)==null?void 0:n.data)||r.data||[];return(Array.isArray(i)?i:[]).filter(o=>o.is_active===1||o.is_active===!0||o.is_active==="1"||o.status==="active").map(hh)}}async function CE(e){const t=await ct.get(`/installments/scheme/${e}`);return t.data&&Array.isArray(t.data.data)?t.data.data:Array.isArray(t.data)?t.data:[]}function PE({scheme:e,lang:t,onNavigate:n,index:r,total:i}){const{t:o}=Ze(),s=b.useRef(null),a=b.useRef(null),l=e.prize_description?e.prize_description:e.gifts&&e.gifts.length>0?e.gifts.map(v=>v.name).join(", "):"—",c=v=>{if(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches)return;const w=s.current,x=a.current;if(!w||!x)return;const y=w.getBoundingClientRect(),h=(v.clientX-y.left)/y.width,m=(v.clientY-y.top)/y.height,g=(m-.5)*-22,k=(h-.5)*22;w.style.transform=`perspective(900px) rotateX(${g}deg) rotateY(${k}deg)`,x.style.setProperty("--mx",`${h*100}%`),x.style.setProperty("--my",`${m*100}%`),x.style.setProperty("--glow-opacity","1")},d=()=>{const v=s.current,w=a.current;!v||!w||(v.style.transform="perspective(900px) rotateX(0deg) rotateY(0deg)",w.style.setProperty("--glow-opacity","0"))},f=()=>{n("results",{offerId:e.id,schemeName:e.name})},p=`${r*80}ms`;return u.jsx("div",{ref:s,className:"card-tilt-wrap",style:{"--delay":p},onMouseMove:c,onMouseLeave:d,onClick:f,children:u.jsxs("div",{ref:a,className:"offer-card",style:{"--mx":"50%","--my":"50%","--glow-opacity":"0"},children:[u.jsx("div",{className:"card-glow"}),u.jsx("div",{className:"card-shine"}),u.jsxs("div",{className:"card-inner",children:[u.jsx("div",{className:"card-accent-bar"}),u.jsx("div",{className:"card-header",children:u.jsxs("div",{className:"part-badge",children:[u.jsx("span",{className:"part-num",children:e.name}),u.jsx("span",{className:"part-lbl",children:o("part")})]})}),u.jsxs("div",{className:"prize-row",children:[u.jsxs("svg",{className:"trophy-icon",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6"}),u.jsx("path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18"}),u.jsx("path",{d:"M4 22h16"}),u.jsx("path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"}),u.jsx("path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"}),u.jsx("path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z"})]}),u.jsx("span",{className:"prize-text",title:l,children:l})]}),u.jsxs("div",{className:"card-footer",children:[u.jsxs("button",{className:"btn-info",onClick:v=>{v.stopPropagation(),n("results",{offerId:e.id,tab:"member"})},children:[u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"12",cy:"12",r:"10"}),u.jsx("line",{x1:"12",y1:"16",x2:"12",y2:"12"}),u.jsx("line",{x1:"12",y1:"8",x2:"12.01",y2:"8"})]}),o("info")]}),u.jsxs("button",{className:"btn-result",onClick:v=>{v.stopPropagation(),f()},children:[u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"}),u.jsx("polyline",{points:"14 2 14 8 20 8"}),u.jsx("line",{x1:"16",y1:"13",x2:"8",y2:"13"}),u.jsx("line",{x1:"16",y1:"17",x2:"8",y2:"17"})]}),o("result")]})]})]})]})})}function TE(){return u.jsx("div",{className:"card-tilt-wrap skeleton-wrap",children:u.jsx("div",{className:"offer-card skeleton-card",children:u.jsxs("div",{className:"card-inner",children:[u.jsx("div",{className:"sk sk-header"}),u.jsx("div",{className:"sk sk-prize"}),u.jsx("div",{className:"sk sk-footer"})]})})})}function mh(e){return e===1?"single":e===2?"two":""}function Hv({onNavigate:e}){const{t,lang:n}=Ze(),[r,i]=b.useState([]),[o,s]=b.useState(!0),[a,l]=b.useState(3),[c,d]=b.useState(null);b.useEffect(()=>{const p=new AbortController,v=setTimeout(()=>{p.abort()},1e4);let w=!1;return s(!0),d(null),na(p.signal).then(x=>{if(!w){const y=x.filter(h=>h.is_active===1||h.is_active===!0||h.is_active==="1"||h.status==="active");i(y),l(y.length>0?y.length:3)}}).catch(x=>{w||(x.name==="AbortError"?d("Request timed out. Please try again."):d(x.message))}).finally(()=>{w||s(!1),clearTimeout(v)}),()=>{w=!0,p.abort(),clearTimeout(v)}},[]);const f=[...r].reverse();return u.jsxs("section",{className:"offers-page",id:"offers",children:[u.jsxs("div",{className:"container",children:[u.jsxs("div",{className:"header",children:[u.jsxs("div",{className:"tag",children:[u.jsx("span",{className:"pulse"}),t("offersBadge")]}),u.jsx("div",{className:"divider"}),u.jsx("h1",{children:t("megaOffers")})]}),u.jsx("div",{className:`grid ${mh(o?a:f.length)}`,children:o?Array.from({length:a}).map((p,v)=>u.jsx(TE,{},v)):c?u.jsxs("div",{className:"error-box",children:[u.jsxs("p",{children:[t("loadError"),c]}),u.jsx("button",{onClick:()=>window.location.reload(),children:t("retry")})]}):f.length===0?u.jsx("div",{className:"empty",children:t("noOffers")}):f.map((p,v)=>u.jsx(PE,{scheme:p,lang:n,onNavigate:e,index:v,total:f.length},p.id))})]}),u.jsx("style",{children:`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&display=swap');

        .offers-page {
          min-height: 100vh;
          padding: clamp(90px,12vh,130px) 0 clamp(60px,8vh,100px);
          background: var(--bg-page);
          color: var(--text-primary);
          transition: background-color 0.3s ease, color 0.3s ease;
          position: relative;
        }
        .offers-page::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 160px;
          background: linear-gradient(to bottom, var(--bg-page) 0%, transparent 100%);
          pointer-events: none;
          z-index: 0;
        }
        .offers-page .container {
          max-width: 1160px;
          margin: 0 auto;
          padding: 0 clamp(16px,4vw,40px);
          position: relative;
          z-index: 1;
        }

        .offers-page .header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: clamp(36px,5vw,56px);
        }
        .offers-page .header .tag {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 16px;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-gold);
          border-radius: 50px;
          font-size: 11px;
          font-weight: 700;
          color: var(--gold);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 14px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.06);
          width: fit-content;
        }
        .offers-page .header .tag .pulse {
          width: 7px; height: 7px;
          background: var(--green);
          border-radius: 50%;
          flex-shrink: 0;
          display: inline-block;
          animation: pulseAnim 2s infinite;
        }
        @keyframes pulseAnim {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:0.5; transform:scale(1.4); }
        }
        .offers-page .header .divider {
          width: 40px; height: 3px;
          background: var(--gold);
          border-radius: 2px;
          margin: 0 auto 16px;
        }
        .offers-page .header h1 {
          font-size: clamp(2rem,5vw,3rem);
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 10px;
          line-height: 1.2;
        }
        .offers-page .header p {
          font-style: italic;
          color: var(--text-muted);
          font-size: clamp(0.85rem,2vw,1rem);
          max-width: 520px;
          margin: 0 auto;
          line-height: 1.7;
        }

        .offers-page .grid {
          display: grid;
          /* FIX: Changed 1fr to minmax(0, 1fr) to force grid to contain long text */
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(14px,2.5vw,28px);
          align-items: start;
        }
        .offers-page .grid.single {
          display: flex;
          justify-content: center;
        }
        .offers-page .grid.single .card-tilt-wrap {
          width: min(100%, 360px);
        }
        .offers-page .grid.two {
          /* FIX: Changed 1fr to minmax(0, 1fr) */
          grid-template-columns: repeat(2, minmax(0, 1fr));
          max-width: 720px;
          margin: 0 auto;
        }

        .skeleton-wrap {
          min-height: 200px;
        }

        .card-tilt-wrap {
          transform-style: preserve-3d;
          transition: transform 0.08s linear;
          cursor: pointer;
          border-radius: 22px;
          animation: cardIn 0.55s cubic-bezier(0.22,1,0.36,1) both;
          animation-delay: var(--delay, 0ms);
          will-change: transform;
          touch-action: pan-y !important;
          -webkit-tap-highlight-color: transparent;
        }
        @keyframes cardIn {
          from { opacity:0; transform: perspective(900px) translateY(32px) scale(0.97); }
          to   { opacity:1; transform: perspective(900px) translateY(0) scale(1); }
        }
        .card-tilt-wrap:not(:hover) {
          transition: transform 0.45s cubic-bezier(0.22,1,0.36,1);
        }

        .offers-page .offer-card {
          position: relative;
          border-radius: 22px;
          overflow: hidden;
          width: 100%; /* Ensure card takes exactly 100% of grid cell */
          touch-action: pan-y !important;
        }

        .offers-page .offer-card .card-glow {
          position: absolute;
          inset: -1px;
          border-radius: 22px;
          pointer-events: none !important;
          z-index: 0;
          background: radial-gradient(
            120px circle at var(--mx,50%) var(--my,50%),
            rgba(var(--gold-rgb),0.15) 0%,
            transparent 70%
          );
          opacity: var(--glow-opacity,0);
          transition: opacity 0.25s ease;
        }

        .offers-page .offer-card .card-shine {
          position: absolute;
          inset: 0;
          border-radius: 22px;
          pointer-events: none !important;
          z-index: 3;
          background: linear-gradient(
            115deg,
            transparent 40%,
            rgba(255,255,255,0.03) 50%,
            transparent 60%
          );
          background-size: 200% 100%;
          background-position: 200% 0;
          transition: background-position 0s;
        }
        .card-tilt-wrap:hover .card-shine {
          background-position: -200% 0;
          transition: background-position 0.55s ease;
        }

        .offers-page .offer-card .card-inner {
          position: relative;
          z-index: 2;
          background: var(--card-bg);
          backdrop-filter: blur(20px);
          border: 1.5px solid var(--border-gold);
          border-radius: 22px;
          padding: 26px 24px 22px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          box-shadow:
            0 4px 24px rgba(0,0,0,0.08),
            0 1px 0 rgba(255,255,255,0.06) inset,
            0 -1px 0 rgba(0,0,0,0.12) inset;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
          width: 100%; /* Ensure card-inner doesn't stretch */
          box-sizing: border-box;
          touch-action: pan-y !important;
        }

        .card-tilt-wrap:hover .card-inner {
          border-color: rgba(var(--gold-rgb),0.4);
          box-shadow:
            0 16px 40px rgba(0,0,0,0.14),
            0 2px 8px rgba(0,0,0,0.08),
            0 1px 0 rgba(255,255,255,0.06) inset;
        }

        .offers-page .card-accent-bar {
          position: absolute;
          top: 0; left: 24px; right: 24px;
          height: 2px;
          border-radius: 0 0 2px 2px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 4;
          pointer-events: none !important;
        }

        .offers-page .card-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
        }
        .offers-page .part-badge {
          display: flex;
          align-items: baseline;
          gap: 7px;
        }
        .offers-page .part-num {
          font-size: clamp(3rem,5.5vw,4rem);
          font-weight: 800;
          color: var(--gold);
          line-height: 1;
          letter-spacing: -0.02em;
          transition: transform 0.3s ease;
          display: block;
        }

        .card-tilt-wrap:hover .part-num {
          transform: scale(1.02);
        }

        .offers-page .part-lbl {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--text-muted);
          letter-spacing: 0.1em;
          padding-bottom: 4px;
        }

        .offers-page .prize-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 14px;
          border-radius: 12px;
          background: var(--gold-pale);
          border: 1px solid var(--border-gold);
          min-width: 0;
          max-width: 100%; /* FIX: Prevents row from stretching beyond card */
          box-sizing: border-box; /* FIX: Ensures padding doesn't add to width */
          transition: background 0.2s ease, border-color 0.2s ease;
        }

        .card-tilt-wrap:hover .prize-row {
          background: var(--gold-pale);
          border-color: var(--border-gold);
        }

        .offers-page .trophy-icon {
          width: 17px; height: 17px;
          color: var(--gold);
          flex-shrink: 0;
        }
        
        .offers-page .prize-text {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
          flex: 1; /* FIX: Forces the text to fill available space but shrink when needed */
          letter-spacing: 0.02em;
        }

        .offers-page .card-footer {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .offers-page .card-footer button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 11px 10px;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          letter-spacing: 0.02em;
        }
        .offers-page .card-footer button svg {
          width: 14px; height: 14px;
          flex-shrink: 0;
        }
        .offers-page .btn-info {
          background: var(--glass-bg);
          border: 1.5px solid var(--border-gold) !important;
          color: var(--text-primary);
        }
        .offers-page .btn-info:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(var(--gold-rgb),0.4) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .offers-page .btn-result {
          background: rgba(46,184,92,0.08);
          border: 1.5px solid rgba(46,184,92,0.35) !important;
          color: var(--green);
        }
        .offers-page .btn-result:hover {
          background: rgba(46,184,92,0.12);
          border-color: rgba(46,184,92,0.5) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(46,184,92,0.1);
        }

        .offers-page .skeleton-card .card-inner {
          pointer-events: none;
        }
        .offers-page {
          --sk-base: #f0eeea;
          --sk-shine: #e2dfd8;
        }

        [data-theme="dark"] .offers-page {
          --sk-base: rgba(255, 255, 255, 0.07);
          --sk-shine: rgba(255, 255, 255, 0.13);
        }
        .offers-page .sk {
          border-radius: 8px;
          background: linear-gradient(
            90deg,
            var(--sk-base) 25%,
            var(--sk-shine) 50%,
            var(--sk-base) 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
        }
        .offers-page .sk-header { height: 60px; }
        .offers-page .sk-prize  { height: 44px; border-radius: 12px; }
        .offers-page .sk-footer { height: 46px; }
        @keyframes shimmer {
          to { background-position: -200% 0; }
        }

        .offers-page .empty {
          text-align: center; padding: 60px;
          color: var(--text-muted); font-size: 1rem;
          grid-column: 1/-1;
        }
        .offers-page .error-box {
          text-align: center; padding: 40px;
          color: #b02a37; grid-column: 1/-1;
          background: rgba(220,53,69,0.06);
          border: 1px solid rgba(220,53,69,0.2);
          border-radius: 14px;
        }
        .offers-page .error-box button {
          margin-top: 12px; padding: 8px 20px;
          border-radius: 8px; cursor: pointer;
          background: #b02a37; color: #fff;
          border: none; font-weight: 600; font-size: 13px;
        }

        @media (max-width: 900px) {
          /* FIX: Changed 1fr to minmax(0, 1fr) here too */
          .offers-page .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .offers-page .grid.single { display: flex; }
        }
        @media (max-width: 560px) {
          /* FIX: Ensure mobile single column respects boundaries */
          .offers-page .grid,
          .offers-page .grid.two { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 360px) {
          .offers-page .card-footer { grid-template-columns: 1fr; }
        }
        @media (pointer: coarse), (max-width: 768px) {
          .card-tilt-wrap {
            transform: none !important;
            transform-style: flat !important;
            will-change: auto !important;
            touch-action: pan-y !important;
          }
          .card-tilt-wrap:hover {
            transform: none !important;
          }
          .offers-page .offer-card,
          .offers-page .card-inner {
            touch-action: pan-y !important;
          }
        }
      `})]})}const gh="homepage-merged-styles";if(typeof document<"u"&&!document.getElementById(gh)){const e=document.createElement("style");e.id=gh,e.textContent=`
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes float-icon {
  0%,100% { transform: translateY(0); }
  50%     { transform: translateY(-6px); }
}
@keyframes pulseAnim {
  0%,100% { opacity:1; transform:scale(1); }
  50% { opacity:0.5; transform:scale(1.4); }
}
@keyframes cardIn {
  from { opacity:0; transform:perspective(900px) translateY(24px); }
  to { opacity:1; transform:perspective(900px) translateY(0); }
}
@keyframes shimmer {
  to { background-position: -200% 0; }
}
@keyframes shimmerSlide {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

/* ─── OFFERS ─── */
.offers-page {
  min-height: 100vh;
  padding: clamp(90px,12vh,130px) 0 clamp(60px,8vh,100px);
  background: var(--bg-page);
  color: var(--text-primary);
  transition: background-color 0.3s ease, color 0.3s ease;
}
.offers-page .container {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 clamp(16px,4vw,40px);
}
.offers-page .header {
  text-align: center;
  margin-bottom: clamp(36px,5vw,56px);
}
.offers-page .header .tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 16px;
  background: var(--glass-bg);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-gold);
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 700;
  color: var(--gold);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 14px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
}
.offers-page .header .tag .pulse {
  width: 7px; height: 7px;
  background: var(--green);
  border-radius: 50%;
  flex-shrink: 0;
  animation: pulseAnim 2s infinite;
}
.offers-page .header .divider {
  width: 40px; height: 3px;
  background: var(--gold);
  border-radius: 2px;
  margin: 0 auto 16px;
}
.offers-page .header h1 {
  font-size: clamp(2rem,5vw,3rem);
  font-weight: 800;
  color: var(--text-primary);
  margin-bottom: 10px;
  line-height: 1.2;
}
.offers-page .header p {
  font-style: italic;
  color: var(--text-muted);
  font-size: clamp(0.85rem,2vw,1rem);
  max-width: 520px;
  margin: 0 auto;
  line-height: 1.7;
}

.offers-page .grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(14px,2.5vw,24px);
  align-items: start;
}
.offers-page .grid.single {
  display: flex;
  justify-content: center;
}
.offers-page .grid.single .offer-card {
  width: min(100%, 340px);
}
.offers-page .grid.two {
  grid-template-columns: repeat(2, 1fr);
  max-width: 720px;
  margin: 0 auto;
}

.offers-page .offer-card {
  position: relative;
  border-radius: 20px;
  cursor: pointer;
  transition: box-shadow 0.15s ease;
  transform-style: preserve-3d;
  will-change: transform;
  animation: cardIn 0.5s ease both;
  animation-delay: var(--delay, 0ms);
}
.offers-page .offer-card .card-glow {
  position: absolute;
  inset: 0;
  border-radius: 20px;
  pointer-events: none;
  z-index: 0;
  background: radial-gradient(
    160px circle at var(--mx,50%) var(--my,50%),
    rgba(var(--gold-rgb),0.3) 0%,
    transparent 80%
  );
  opacity: var(--glow-opacity,0);
  transition: opacity 0.3s ease;
}
.offers-page .offer-card .card-inner {
  position: relative;
  z-index: 1;
  background: var(--card-bg);
  backdrop-filter: blur(16px);
  border: 1.5px solid var(--border-gold);
  border-radius: 20px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  transform-style: preserve-3d;
}
.offers-page .offer-card:hover .card-inner {
  border-color: rgba(var(--gold-rgb),0.7);
  box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
}
.offers-page .card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  transform-style: preserve-3d;
}
.offers-page .part-badge {
  display: flex;
  align-items: baseline;
  gap: 5px;
  transform: translateZ(20px);
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.offers-page .part-num {
  font-size: clamp(2.2rem,4.5vw,3.2rem);
  font-weight: 800;
  color: var(--gold);
  line-height: 1;
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.offers-page .offer-card:hover .part-badge {
  transform: translate3d(0%, -15px, 100px);
}
.offers-page .offer-card:hover .part-num {
  text-shadow: 0 10px 40px rgba(var(--gold-rgb),0.5);
}
.offers-page .part-lbl {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 0.06em;
}
.offers-page .card-rank {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.04em;
}
.offers-page .prize-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 13px;
  border-radius: 11px;
  background: var(--gold-pale);
  border: 1px solid var(--border-gold);
  min-width: 0;
  transform: translateZ(10px);
  transition: transform 0.3s ease;
}
.offers-page .offer-card:hover .prize-row {
  transform: translateZ(30px);
}
.offers-page .trophy-icon {
  width: 17px; height: 17px;
  color: var(--gold);
  flex-shrink: 0;
}
.offers-page .prize-text {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.offers-page .card-footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  transform: translateZ(5px);
}
.offers-page .card-footer button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 11px 10px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}
.offers-page .card-footer button svg {
  width: 14px; height: 14px;
  flex-shrink: 0;
}
.offers-page .btn-info {
  background: var(--glass-bg);
  border: 1.5px solid var(--border-gold) !important;
  color: var(--text-primary);
}
.offers-page .btn-info:hover {
  background: var(--gold-pale);
  border-color: var(--gold) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(var(--gold-rgb),0.2);
}
.offers-page .btn-result {
  background: rgba(46,184,92,0.08);
  border: 1.5px solid rgba(46,184,92,0.35) !important;
  color: var(--green);
}
.offers-page .btn-result:hover {
  background: rgba(46,184,92,0.12);
  border-color: var(--green) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(46,184,92,0.15);
}
.offers-page .skeleton-card .card-inner {
  pointer-events: none;
}
.offers-page .sk {
  border-radius: 8px;
  background: linear-gradient(90deg, var(--gray-50) 25%, var(--gray-100) 50%, var(--gray-50) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
.offers-page .sk-header { height: 36px; }
.offers-page .sk-prize { height: 42px; border-radius: 11px; }
.offers-page .sk-footer { height: 44px; }
.offers-page .empty {
  text-align: center;
  padding: 60px;
  color: var(--text-muted);
  font-size: 1rem;
  grid-column: 1/-1;
}
.offers-page .error-box {
  text-align: center;
  padding: 40px;
  color: #b02a37;
  grid-column: 1/-1;
  background: rgba(220,53,69,0.06);
  border: 1px solid rgba(220,53,69,0.2);
  border-radius: 14px;
}
.offers-page .error-box button {
  margin-top: 12px;
  padding: 8px 20px;
  border-radius: 8px;
  cursor: pointer;
  background: #b02a37;
  color: #fff;
  border: none;
  font-weight: 600;
  font-size: 13px;
}

/* ─── How It Works / Stats / Testimonials ─── */
.how-section {
  background: var(--bg-page);
  padding: clamp(72px, 10vh, 110px) 0;
  transition: background-color 0.3s ease;
}
.how-container {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 40px);
}
.how-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: clamp(32px, 5vw, 52px);
}
.how-header .tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 16px;
  background: var(--glass-bg);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-gold);
  border-radius: 50px;
  font-size: 11px;
  font-weight: 700;
  color: var(--gold);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
}
.how-header .tag .pulse {
  width: 7px; height: 7px;
  background: var(--green);
  border-radius: 50%;
  flex-shrink: 0;
  display: inline-block;
  animation: pulseAnim 2s infinite;
}
.how-header .divider {
  width: 40px; height: 3px;
  background: var(--gold);
  border-radius: 2px;
  margin: 0 auto 16px;
}
.how-header h2 {
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
  line-height: 1.2;
}
.how-header p {
  font-style: italic;
  color: var(--text-muted);
  font-size: clamp(0.85rem, 2vw, 1rem);
  max-width: 520px;
  margin: 10px auto 0;
  line-height: 1.7;
}
.how-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: clamp(14px, 2.5vw, 24px);
}
.how-card {
  position: relative;
  overflow: hidden;
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  border: 1.5px solid var(--border-gold);
  border-radius: var(--radius-xl);
  box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  cursor: default;
}
.how-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
  border-color: rgba(var(--gold-rgb),0.5);
}
.how-card .card-glow {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-xl);
  pointer-events: none;
  z-index: 0;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.how-card .card-inner {
  position: relative;
  z-index: 1;
  height: 100%;
}
.how-card .step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--text-primary);
  color: var(--gold);
  border-radius: 50%;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 16px;
  border: 1px solid var(--border-gold);
}
.how-card .icon-wrap {
  font-size: 2.4rem;
  margin-bottom: 14px;
  display: block;
}
.how-card h4 {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}
.how-card p {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.7;
}
.how-connectors {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 32px;
}
.how-connectors .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--gold);
  opacity: 0.7;
}

/* ─── STATS ─── */
.stats-section {
  background: var(--bg-page);
  padding: clamp(72px, 10vh, 110px) 0;
  transition: background-color 0.3s ease;
  position: relative;
}
.stats-section::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 80px;
  background: linear-gradient(to bottom, var(--bg-page) 0%, transparent 100%);
  pointer-events: none;
  z-index: 0;
}
.stats-section .how-container {
  position: relative;
  z-index: 1;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
  gap: clamp(12px, 2vw, 20px);
}
.stat-card {
  position: relative;
  overflow: hidden;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 14px;
  padding: 28px 20px;
  text-align: center;
  cursor: default;
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
  animation: fadeInUp 0.6s ease-out both;
  animation-delay: var(--delay, 0s);
  z-index: 2;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}
.stat-card .stat-glow {
  position: absolute;
  inset: 0;
  border-radius: 14px;
  background: radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), var(--glow, rgba(197,160,89,0.18)) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
  z-index: 0;
}
.stat-card:hover .stat-glow { opacity: 1; }
.stat-card:hover {
  transform: translateY(-6px) scale(1.02);
  border-color: var(--border-gold);
  box-shadow: var(--shadow-xl);
}
.stat-card .stat-icon {
  font-size: 2rem;
  margin-bottom: 12px;
  display: block;
  position: relative;
  z-index: 1;
  transition: transform 0.3s ease;
}
.stat-card:hover .stat-icon {
  transform: scale(1.18) translateY(-2px);
}
.stat-card .stat-number {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  color: var(--gold);
  line-height: 1;
  margin-bottom: 8px;
  letter-spacing: -0.02em;
  position: relative;
  z-index: 1;
}
.stat-card .stat-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.02em;
  position: relative;
  z-index: 1;
}

/* ─── TESTIMONIALS ─── */
.testimonial-section {
  background: var(--bg-page);
  padding: clamp(72px, 10vh, 110px) 0;
  transition: background-color 0.3s ease;
}
.testimonial-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
  gap: clamp(14px, 2.5vw, 24px);
  align-items: stretch;
}
.testimonial-card {
  height: 100%;
  position: relative;
  overflow: hidden;
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  border: 1.5px solid var(--border-gold);
  border-radius: var(--radius-xl);
  box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  cursor: default;
}
.testimonial-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
  border-color: rgba(var(--gold-rgb),0.5);
}
.testimonial-card .quote-mark {
  font-size: 3rem;
  line-height: 1;
  color: var(--gold);
  opacity: 0.25;
  margin-bottom: -8px;
  user-select: none;
}
.testimonial-card .quote-text {
  font-style: italic;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.75;
  flex: 1;
}
.testimonial-card .testimonial-footer {
  display: flex;
  align-items: center;
  gap: 12px;
}
.testimonial-card .avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.95rem;
  border: 2px solid rgba(var(--gold-rgb), 0.3);
}
.testimonial-card .name {
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--text-primary);
}
.testimonial-card .city {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.testimonial-card .badge-part {
  padding: 2px 9px;
  background: var(--gold-pale);
  border: 1px solid var(--border-gold);
  border-radius: var(--radius-pill);
  font-size: 10px;
  font-weight: 700;
  color: var(--gold);
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.testimonial-card .badge-prize {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 600;
  white-space: nowrap;
}

/* ─── Trust Strip ─── */
.trust-strip {
  margin-top: 40px;
  padding: 18px 28px;
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  border: 1.5px solid var(--border-gold);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(16px, 4vw, 48px);
  flex-wrap: wrap;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05), inset 0 0 0 1px var(--glass-border);
}
.trust-strip .trust-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.trust-strip .trust-item span:first-child {
  font-size: 1.1rem;
}
.trust-strip .trust-item span:last-child {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-secondary);
}

/* ─── Responsive ─── */
@media (max-width: 900px) {
  .offers-page .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 768px) {
  .offers-page .grid { grid-template-columns: 1fr; }
  .offers-page .grid.two { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 360px) {
  .offers-page .card-footer { grid-template-columns: 1fr; }
}
`,document.head.appendChild(e)}function RE({tag:e,title:t,subtitle:n}){return u.jsxs("div",{className:"how-header",children:[u.jsx("div",{style:{textAlign:"center",marginBottom:"14px"},children:u.jsxs("span",{className:"tag",children:[u.jsx("span",{className:"pulse"}),e]})}),u.jsx("div",{className:"divider"}),u.jsx("h2",{children:t}),n&&u.jsx("p",{children:n})]})}function NE({children:e,glowColor:t="197,160,89",className:n=""}){const r=b.useRef(null),i=b.useRef(null),o=a=>{const l=r.current,c=i.current;if(!l||!c)return;const d=l.getBoundingClientRect(),f=(a.clientX-d.left)/d.width*100,p=(a.clientY-d.top)/d.height*100;c.style.background=`radial-gradient(130px circle at ${f}% ${p}%, rgba(${t},0.22) 0%, transparent 70%)`,c.style.opacity="1"},s=()=>{i.current&&(i.current.style.opacity="0")};return u.jsxs("div",{ref:r,className:`how-card ${n}`,onMouseMove:o,onMouseLeave:s,children:[u.jsx("div",{ref:i,className:"card-glow"}),u.jsx("div",{className:"card-inner",children:e})]})}function AE(){const{t:e}=Ze(),t=[{icon:"📝",titleKey:"step1",descKey:"step1Desc"},{icon:"🎫",titleKey:"step2",descKey:"step2Desc"},{icon:"🏆",titleKey:"step3",descKey:"step3Desc"}];return u.jsx("section",{className:"how-section",children:u.jsxs("div",{className:"how-container",children:[u.jsx(RE,{tag:e("howItWorks").toUpperCase(),title:e("howItWorks")}),u.jsx("div",{className:"how-grid",children:t.map((n,r)=>u.jsx(NE,{glowColor:"197,160,89",children:u.jsxs("div",{style:{padding:"28px 24px",textAlign:"center"},children:[u.jsx("div",{className:"step-number",children:r+1}),u.jsx("div",{className:"icon-wrap",style:{animation:`float-icon ${3.5+r*.5}s ease-in-out infinite`},children:n.icon}),u.jsx("h4",{children:e(n.titleKey)}),u.jsx("p",{children:e(n.descKey)})]})},r))}),u.jsx("div",{className:"how-connectors",children:t.map((n,r)=>u.jsxs("div",{style:{display:"flex",alignItems:"center",gap:8},children:[u.jsx("div",{className:"dot"}),r<t.length-1&&u.jsx("div",{style:{width:60,height:1,background:"var(--gold)",opacity:.25}})]},r))})]})})}function LE({onNavigate:e}){return u.jsxs(u.Fragment,{children:[u.jsx(EE,{onNavigate:e}),u.jsx(Hv,{onNavigate:e}),u.jsx(AE,{})]})}function _E({onNavigate:e}){const{lang:t}=Ze();return u.jsx("div",{children:u.jsx(Hv,{onNavigate:e})})}const Rt={search:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"11",cy:"11",r:"8"}),u.jsx("path",{d:"m21 21-4.35-4.35"})]}),user:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"}),u.jsx("circle",{cx:"12",cy:"7",r:"4"})]}),chevron:u.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:u.jsx("polyline",{points:"6 9 12 15 18 9"})}),alert:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"}),u.jsx("line",{x1:"12",y1:"9",x2:"12",y2:"13"}),u.jsx("line",{x1:"12",y1:"17",x2:"12.01",y2:"17"})]}),info:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"12",cy:"12",r:"10"}),u.jsx("line",{x1:"12",y1:"16",x2:"12",y2:"12"}),u.jsx("line",{x1:"12",y1:"8",x2:"12.01",y2:"8"})]}),trophy:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6"}),u.jsx("path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18"}),u.jsx("path",{d:"M4 22h16"}),u.jsx("path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"}),u.jsx("path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"}),u.jsx("path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z"})]})};function vh(){const{t:e,lang:t}=Ze(),[n]=Ug(),r=vn(),[i,o]=b.useState("check"),[s,a]=b.useState([]),[l,c]=b.useState(""),[d,f]=b.useState(""),[p,v]=b.useState([]),[w,x]=b.useState(!1),[y,h]=b.useState(!1),[m,g]=b.useState(""),[k,j]=b.useState("info"),[C,P]=b.useState(""),[S,_]=b.useState("");b.useEffect(()=>{window.scrollTo({top:0,behavior:"smooth"})},[]),b.useEffect(()=>{na().then(a).catch(L=>console.error("Failed to load offers",L))},[]),b.useEffect(()=>{if(s.length===0)return;const L=n.get("offerId"),R=n.get("tab");L&&(R==="member"?(o("member"),_(L)):(o("check"),c(L)))},[n,s]),b.useEffect(()=>{if(!l){v([]),f("");return}x(!0),CE(l).then(L=>{let R=[];if(L&&L.length>0)R=L.map(A=>({id:A.installment_number,installmentId:A.id,nameEn:`Round ${A.installment_number}`,nameGu:`રાઉન્ડ ${A.installment_number}`,draw_date:A.draw_date,amount:A.amount}));else{const A=s.find(W=>W.id.toString()===l),V=(A==null?void 0:A.total_draws)||0;R=Array.from({length:V},(W,z)=>({id:z+1,installmentId:null,nameEn:`Round ${z+1}`,nameGu:`રાઉન્ડ ${z+1}`,draw_date:null,amount:null}))}v(R),R.length>0?f(R[0].id.toString()):f("")}).catch(()=>{const L=s.find(A=>A.id.toString()===l),R=(L==null?void 0:L.total_draws)||0;if(R>0){const A=Array.from({length:R},(V,W)=>({id:W+1,installmentId:null,nameEn:`Round ${W+1}`,nameGu:`રાઉન્ડ ${W+1}`,draw_date:null,amount:null}));v(A),f(A[0].id.toString())}else v([]),f("")}).finally(()=>x(!1))},[l,s]);const M=async()=>{if(i==="check"){if(!l||!d){g(e("selectOfferRound")),j("error");return}const L=p.find(A=>A.id.toString()===d),R=L==null?void 0:L.installmentId;if(!R){g(e("drawNotDeclared")),j("info");return}h(!0),g("");try{const V=(await ct.get(`/winners/scheme/${l}/installment/${R}`)).data,W=Array.isArray(V==null?void 0:V.data)?V.data:Array.isArray(V)?V:[];if(W.length===0)g(`${e("noWinnersDeclared")} ${d}`),j("info");else{const z=s.find(O=>O.id.toString()===l),N=t==="gu"?(z==null?void 0:z.titleGu)||(z==null?void 0:z.name):(z==null?void 0:z.titleEn)||(z==null?void 0:z.name);r(`/winners?offerId=${l}&installmentId=${R}&round=${d}`,{state:{winners:W,offerName:N,round:d,offerId:l,installmentId:R,lang:t}})}}catch{g(e("failedToLoad")),j("error")}finally{h(!1)}}else{if(!C||C.length<10){g(e("enterValidMobile")),j("error");return}r("/member-details",{state:{mobile:C,preSelectedSchemeId:S||""}})}},U=L=>{o(L),g(""),c(""),f(""),P(""),v([]),_("")};return u.jsxs("div",{className:"results-page",children:[u.jsx("div",{className:"container",children:u.jsxs("div",{className:"card-wrapper",onMouseMove:L=>{const R=L.currentTarget,A=R.getBoundingClientRect();R.style.setProperty("--mx",`${(L.clientX-A.left)/A.width*100}%`),R.style.setProperty("--my",`${(L.clientY-A.top)/A.height*100}%`),R.style.setProperty("--glow-opacity","1")},onMouseLeave:L=>L.currentTarget.style.setProperty("--glow-opacity","0"),children:[u.jsx("div",{className:"glow-layer"}),u.jsxs("div",{className:"header",children:[u.jsxs("div",{className:"tag-badge",children:[u.jsx("span",{className:"pulse"}),e("resultsBadge")]}),u.jsx("div",{className:"divider"}),u.jsx("h1",{children:e("results")}),u.jsx("p",{children:e("resultsSub")})]}),u.jsxs("div",{className:"tabs-wrapper",children:[u.jsxs("button",{className:`tab-btn ${i==="check"?"active":""}`,onClick:()=>U("check"),children:[Rt.search,e("checkResult")]}),u.jsxs("button",{className:`tab-btn ${i==="member"?"active":""}`,onClick:()=>U("member"),children:[Rt.user,e("memberInfo")]})]}),i==="check"&&u.jsxs("div",{className:"form-content grid-2",children:[u.jsxs("div",{className:"field",children:[u.jsx("label",{children:e("offerLabel")}),u.jsxs("div",{className:"input-wrap",children:[u.jsxs("select",{value:l,onChange:L=>c(L.target.value),children:[u.jsx("option",{value:"",disabled:!0,hidden:!0,children:e("selectOffer")}),s.map(L=>u.jsx("option",{value:L.id,children:t==="gu"?L.titleGu||L.name:L.titleEn||L.name},L.id))]}),u.jsx("span",{className:"chevron",children:Rt.chevron})]})]}),u.jsxs("div",{className:"field",children:[u.jsx("label",{children:e("roundLabel")}),u.jsx("div",{className:"input-wrap",children:w?u.jsxs("div",{className:"round-loading",children:[u.jsx("span",{className:"rp-spinner"}),e("loading")]}):u.jsxs(u.Fragment,{children:[u.jsxs("select",{value:d,onChange:L=>f(L.target.value),disabled:p.length===0,children:[u.jsx("option",{value:"",disabled:!0,hidden:!0,children:p.length===0&&l?e("noRounds"):e("selectRoundPlaceholder")}),p.map(L=>u.jsx("option",{value:L.id,children:t==="gu"?L.nameGu:L.nameEn},L.id))]}),u.jsx("span",{className:"chevron",children:Rt.chevron})]})})]}),u.jsx("button",{className:"btn-primary",onClick:M,disabled:y,children:y?u.jsxs(u.Fragment,{children:[u.jsx("span",{className:"rp-spinner",style:{borderTopColor:"#fff",borderColor:"rgba(255,255,255,0.3)"}}),e("searching")]}):u.jsxs(u.Fragment,{children:[Rt.trophy,e("checkResult")]})})]}),i==="member"&&u.jsxs("div",{className:"form-content",children:[u.jsxs("div",{className:"field",children:[u.jsx("label",{children:e("offerLabel")||"Select Offer (optional)"}),u.jsxs("div",{className:"input-wrap",children:[u.jsxs("select",{value:S,onChange:L=>_(L.target.value),children:[u.jsx("option",{value:"",children:t==="gu"?"બધી યોજનાઓ (All Offers)":"All Offers"}),s.map(L=>u.jsx("option",{value:L.id,children:t==="gu"?L.titleGu||L.name:L.titleEn||L.name},L.id))]}),u.jsx("span",{className:"chevron",children:Rt.chevron})]})]}),u.jsxs("div",{className:"field",children:[u.jsx("label",{children:e("enterMobileLabel")}),u.jsx("input",{type:"tel",inputMode:"numeric",placeholder:e("enterMobilePlaceholder"),value:C,onChange:L=>{const R=L.target.value.replace(/\D/g,"");R.length<=10&&P(R)},maxLength:10})]}),u.jsx("button",{className:"btn-primary",onClick:M,disabled:y,children:y?u.jsxs(u.Fragment,{children:[u.jsx("span",{className:"rp-spinner",style:{borderTopColor:"#fff",borderColor:"rgba(255,255,255,0.3)"}}),e("searching")]}):u.jsxs(u.Fragment,{children:[Rt.search,e("searchMember")]})})]}),m&&u.jsxs("div",{className:`msg-box ${k}`,children:[k==="error"?Rt.alert:Rt.info,u.jsx("span",{children:m})]})]})}),u.jsx("style",{children:`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

        .results-page {
          min-height: 100vh;
          padding: clamp(80px,12vh,120px) 0 clamp(40px,8vh,80px);
          background: var(--bg-page); color: var(--text-primary);
          font-family: var(--ff-body);
          transition: background-color 0.3s ease, color 0.3s ease;
        }
        .results-page .container { max-width: 680px; margin: 0 auto; padding: 0 clamp(16px,4vw,32px); }

        .results-page .card-wrapper {
          position: relative; background: var(--card-bg);
          backdrop-filter: blur(14px); border: 1.5px solid var(--border-gold);
          border-radius: var(--radius-lg); padding: clamp(28px,5vw,44px);
          box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }
        .results-page .card-wrapper:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
          border-color: rgba(var(--gold-rgb),0.5);
        }
        .results-page .glow-layer {
          position: absolute; inset: 0; border-radius: var(--radius-lg);
          pointer-events: none; z-index: 0;
          background: radial-gradient(130px circle at var(--mx,50%) var(--my,50%), rgba(var(--gold-rgb),0.12) 0%, transparent 70%);
          opacity: var(--glow-opacity,0); transition: opacity .3s ease;
        }
        .results-page .card-wrapper > *:not(.glow-layer) { position: relative; z-index: 1; }

        .results-page .header { text-align: center; margin-bottom: clamp(24px,4vw,32px); }
        .results-page .tag-badge {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 5px 16px; background: var(--glass-bg);
          backdrop-filter: blur(12px); border: 1px solid var(--border-gold);
          border-radius: var(--radius-pill); font-size: 11px; font-weight: 700; color: var(--gold);
          letter-spacing: .1em; text-transform: uppercase; margin-bottom: 14px;
        }
        .results-page .tag-badge .pulse {
          width: 7px; height: 7px; background: var(--green);
          border-radius: 50%; flex-shrink: 0; animation: pulseAnim 2s infinite;
        }
        @keyframes pulseAnim {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:0.5; transform:scale(1.4); }
        }
        .results-page .divider {
          width: 40px; height: 3px; background: var(--gold);
          border-radius: 2px; margin: 0 auto 16px;
        }
        .results-page .header h1 {
          font-size: clamp(1.5rem,4vw,2rem); font-weight: 800;
          color: var(--text-primary); margin-bottom: 6px; line-height: 1.2;
        }
        .results-page .header p {
          font-style: italic; color: var(--text-muted);
          font-size: clamp(.85rem,2vw,.95rem); max-width: 480px;
          margin: 0 auto; line-height: 1.7;
        }

        .results-page .tabs-wrapper {
          display: flex; gap: 10px; margin-bottom: clamp(24px,4vw,32px);
          padding: 6px; background: var(--glass-bg);
          border: 1px solid var(--border-gold); border-radius: 14px;
        }
        .results-page .tab-btn {
          flex: 1; display: flex; align-items: center; justify-content: center;
          gap: 8px; padding: clamp(10px,2vw,12px) clamp(12px,3vw,16px);
          border-radius: 10px; border: none; background: transparent;
          color: var(--text-muted); font-size: clamp(.85rem,2vw,.95rem);
          font-weight: 600; cursor: pointer; transition: all .25s ease; white-space: nowrap;
        }
        .results-page .tab-btn svg { width: 18px; height: 18px; flex-shrink: 0; }
        .results-page .tab-btn.active {
          background: var(--gold); color: #fff;
          box-shadow: 0 4px 15px rgba(var(--gold-rgb),0.25);
        }
        .results-page .tab-btn:not(.active):hover { color: var(--text-primary); background: rgba(var(--gold-rgb),0.08); }

        .results-page .form-content { display: grid; grid-template-columns: 1fr; gap: 18px; }
        .results-page .form-content.grid-2 { grid-template-columns: 1fr 1fr; }
        .results-page .form-content .btn-primary { grid-column: 1/-1; }
        .results-page .field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .results-page .field label {
          font-size: clamp(.75rem,1.8vw,.85rem); font-weight: 600;
          color: var(--text-secondary); text-transform: uppercase; letter-spacing: .06em;
        }
        .results-page .input-wrap { position: relative; }
        .results-page .input-wrap .chevron {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          width: 16px; height: 16px; color: var(--text-muted); pointer-events: none;
        }
        .results-page select, .results-page input {
          width: 100%; appearance: none; -webkit-appearance: none;
          padding: clamp(12px,2.5vw,14px) clamp(14px,3vw,16px);
          border-radius: var(--radius-md); background: var(--input-bg);
          border: 1px solid var(--border-gold); color: var(--text-primary);
          font-size: clamp(.9rem,2vw,1rem); outline: none;
          transition: all .2s ease; cursor: pointer; box-sizing: border-box;
        }
        .results-page select { padding-right: 40px; }
        .results-page select:focus, .results-page input:focus {
          border-color: var(--gold); background: var(--bg-surface);
          box-shadow: 0 0 0 3px rgba(var(--gold-rgb),0.08);
        }
        .results-page input::placeholder { color: var(--text-muted); }
        .results-page select option { background: var(--bg-surface); color: var(--text-primary); }

        .results-page .round-loading {
          display: flex; align-items: center; gap: 8px;
          padding: clamp(12px,2.5vw,14px) clamp(14px,3vw,16px);
          border-radius: var(--radius-md); background: var(--glass-bg);
          border: 1px solid var(--border-gold); color: var(--text-muted);
          font-size: clamp(.9rem,2vw,1rem);
        }
        .rp-spinner {
          width: 16px; height: 16px; border: 2px solid var(--border-gold);
          border-top-color: var(--gold); border-radius: 50%;
          animation: rp-spin .7s linear infinite; flex-shrink: 0;
        }
        @keyframes rp-spin { to { transform: rotate(360deg); } }

        .results-page .btn-primary {
          width: 100%; padding: clamp(14px,3vw,16px);
          border-radius: var(--radius-md); border: none;
          background: linear-gradient(135deg, var(--gold), #8a6a2a);
          color: #fff; font-size: clamp(.95rem,2.2vw,1.05rem); font-weight: 700;
          cursor: pointer; transition: all .25s ease;
          box-shadow: 0 4px 20px rgba(var(--gold-rgb),0.2); margin-top: 4px;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .results-page .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(var(--gold-rgb),0.35); }
        .results-page .btn-primary:active { transform: translateY(0); }
        .results-page .btn-primary:disabled { opacity: .65; cursor: not-allowed; transform: none; }
        .results-page .btn-primary svg { width: 18px; height: 18px; flex-shrink: 0; }

        .results-page .msg-box {
          margin-top: clamp(16px,3vw,20px); padding: clamp(14px,3vw,16px) clamp(16px,3vw,20px);
          border-radius: var(--radius-md); display: flex; align-items: flex-start;
          gap: 12px; font-size: clamp(.85rem,2vw,.95rem); line-height: 1.5;
          animation: rp-msgIn .3s ease;
        }
        @keyframes rp-msgIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        .results-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }
        .results-page .msg-box.error { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
        .results-page .msg-box.info  { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

        @media (max-width: 768px) {
          .results-page .form-content.grid-2 { grid-template-columns: 1fr; }
        }
      `})]})}async function ME(e){return(await ct.post("/complaints",e)).data}const To={send:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("line",{x1:"22",y1:"2",x2:"11",y2:"13"}),u.jsx("polygon",{points:"22 2 15 22 11 13 2 9 22 2"})]}),success:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M22 11.08V12a10 10 0 1 1-5.93-9.14"}),u.jsx("polyline",{points:"22 4 12 14.01 9 11.01"})]}),alert:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"}),u.jsx("line",{x1:"12",y1:"9",x2:"12",y2:"13"}),u.jsx("line",{x1:"12",y1:"17",x2:"12.01",y2:"17"})]}),info:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"12",cy:"12",r:"10"}),u.jsx("line",{x1:"12",y1:"16",x2:"12",y2:"12"}),u.jsx("line",{x1:"12",y1:"8",x2:"12.01",y2:"8"})]})};function zE(){const{t:e,lang:t}=Ze(),[n,r]=b.useState(""),[i,o]=b.useState(""),[s,a]=b.useState(""),[l,c]=b.useState(""),[d,f]=b.useState(null),[p,v]=b.useState(""),[w,x]=b.useState([]),[y,h]=b.useState(""),[m,g]=b.useState("info"),[k,j]=b.useState(!1);b.useEffect(()=>{na().then(x).catch(()=>x([]))},[]);const C=async()=>{var P,S,_,M;if(!n.trim()){h(e("nameRequired")),g("error");return}if(!i||i.length<10){h(e("mobileInvalid")),g("error");return}if(!s.trim()){h(e("subjectRequired")),g("error");return}if(!l.trim()){h(e("messageRequired")),g("error");return}j(!0),h("");try{await ME({subject:s.trim(),phone:i,message:`Name: ${n.trim()}
Mobile: ${i}

${l.trim()}`,scheme_id:d??void 0,user_id:p?Number(p):void 0}),g("success"),h(e("successMessage")),r(""),o(""),a(""),c(""),f(null),v("")}catch(U){g("error");const L=(S=(P=U==null?void 0:U.response)==null?void 0:P.data)==null?void 0:S.errors;if(L){const R=Object.values(L)[0];h(R[0])}else{const R=e("errorFallback");h(((M=(_=U==null?void 0:U.response)==null?void 0:_.data)==null?void 0:M.message)||(U==null?void 0:U.message)||R)}}finally{j(!1)}};return u.jsxs("div",{className:"suggestion-page",children:[u.jsx("style",{children:`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

        .suggestion-page {
          min-height: 100vh;
          padding: clamp(80px, 12vh, 120px) 0 clamp(40px, 8vh, 80px);
          background: var(--bg-page);
          color: var(--text-primary);
          font-family: var(--ff-body);
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .suggestion-page .container {
          max-width: 760px;
          margin: 0 auto;
          padding: 0 clamp(16px, 4vw, 32px);
        }

        .suggestion-page .card-wrapper {
          position: relative;
          background: var(--card-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1.5px solid var(--border-gold);
          border-radius: var(--radius-lg);
          padding: clamp(28px, 5vw, 44px);
          box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          overflow: visible;
        }

        .suggestion-page .card-wrapper:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
          border-color: rgba(var(--gold-rgb), 0.5);
        }

        .suggestion-page .card-wrapper .glow-layer {
          position: absolute;
          inset: 0;
          border-radius: var(--radius-lg);
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(130px circle at var(--mx, 50%) var(--my, 50%), rgba(var(--gold-rgb), 0.12) 0%, transparent 70%);
          opacity: var(--glow-opacity, 0);
          transition: opacity 0.3s ease;
        }

        .suggestion-page .card-wrapper > *:not(.glow-layer) {
          position: relative;
          z-index: 1;
        }

        .suggestion-page .header {
          text-align: center;
          margin-bottom: clamp(24px, 4vw, 32px);
        }

        .suggestion-page .header .tag-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 16px;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-gold);
          border-radius: var(--radius-pill);
          font-size: 11px;
          font-weight: 700;
          color: var(--gold);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 14px;
          box-shadow: var(--shadow-sm);
        }

        .suggestion-page .header .tag-badge .pulse {
          width: 7px;
          height: 7px;
          background: var(--green);
          border-radius: 50%;
          flex-shrink: 0;
          animation: pulseAnim 2s ease-in-out infinite;
        }

        @keyframes pulseAnim {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .suggestion-page .header .divider {
          width: 40px;
          height: 3px;
          background: var(--gold);
          border-radius: 2px;
          margin: 0 auto 16px;
        }

        .suggestion-page .header h1 {
          font-family: var(--ff-display);
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px;
          line-height: 1.2;
        }

        .suggestion-page .header p {
          font-family: var(--ff-italic);
          font-style: italic;
          color: var(--text-muted);
          font-size: clamp(0.85rem, 2vw, 0.95rem);
          max-width: 480px;
          margin: 0 auto;
          line-height: 1.7;
        }

        .suggestion-page .form-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .suggestion-page .form-content .field-full { grid-column: 1 / -1; }
        .suggestion-page .form-content .btn-row   { grid-column: 1 / -1; }

        .suggestion-page .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .suggestion-page .field label {
          font-size: clamp(0.75rem, 1.8vw, 0.85rem);
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 2px;
        }

        .suggestion-page input,
        .suggestion-page textarea,
        .suggestion-page select {
          width: 100%;
          padding: clamp(12px, 2.5vw, 14px) clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          background: var(--input-bg);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid var(--border-gold);
          color: var(--text-primary);
          font-size: clamp(0.9rem, 2vw, 1rem);
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
          appearance: none;
          -webkit-appearance: none;
        }

        .suggestion-page select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23a07830' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 36px;
          cursor: pointer;
        }

        .suggestion-page select option {
          background: var(--bg-surface, #1a1a1a);
          color: var(--text-primary);
        }

        .suggestion-page input:focus,
        .suggestion-page textarea:focus,
        .suggestion-page select:focus {
          border-color: var(--gold);
          background: var(--bg-surface);
          box-shadow: 0 0 0 3px rgba(var(--gold-rgb), 0.08);
        }

        .suggestion-page input::placeholder,
        .suggestion-page textarea::placeholder { color: var(--text-muted); }

        .suggestion-page textarea {
          resize: vertical;
          min-height: 120px;
          line-height: 1.6;
        }

        .suggestion-page .btn-primary {
          width: 100%;
          padding: clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          border: none;
          background: linear-gradient(135deg, var(--gold), #8a6a2a);
          color: #fff;
          font-size: clamp(0.95rem, 2.2vw, 1.05rem);
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 20px rgba(var(--gold-rgb), 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
        }

        .suggestion-page .btn-primary svg { width: 18px; height: 18px; }

        .suggestion-page .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(var(--gold-rgb), 0.35);
        }

        .suggestion-page .btn-primary:active:not(:disabled) { transform: translateY(0); }
        .suggestion-page .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

        .suggestion-page .btn-primary .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .suggestion-page .msg-box {
          margin-top: clamp(16px, 3vw, 20px);
          padding: clamp(14px, 3vw, 16px) clamp(16px, 3vw, 20px);
          border-radius: var(--radius-md);
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: clamp(0.85rem, 2vw, 0.95rem);
          line-height: 1.5;
          animation: msgIn 0.3s ease;
        }

        @keyframes msgIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .suggestion-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }

        .suggestion-page .msg-box.error   { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
        .suggestion-page .msg-box.success { background: rgba(46,213,115,0.08); border: 1px solid rgba(46,213,115,0.2); color: var(--green); }
        .suggestion-page .msg-box.info    { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

        .suggestion-page textarea::-webkit-scrollbar { width: 6px; }
        .suggestion-page textarea::-webkit-scrollbar-track { background: var(--bg-surface-2); border-radius: 10px; }
        .suggestion-page textarea::-webkit-scrollbar-thumb { background: var(--gold); border-radius: 10px; }
        .suggestion-page textarea::-webkit-scrollbar-thumb:hover { background: var(--gold-light); }

        @media (max-width: 600px) {
          .suggestion-page .form-content { grid-template-columns: 1fr; }
        }
      `}),u.jsx("div",{className:"container",children:u.jsxs("div",{className:"card-wrapper",onMouseMove:P=>{const S=P.currentTarget,_=S.getBoundingClientRect();S.style.setProperty("--mx",`${(P.clientX-_.left)/_.width*100}%`),S.style.setProperty("--my",`${(P.clientY-_.top)/_.height*100}%`),S.style.setProperty("--glow-opacity","1")},onMouseLeave:P=>P.currentTarget.style.setProperty("--glow-opacity","0"),children:[u.jsx("div",{className:"glow-layer"}),u.jsxs("div",{className:"header",children:[u.jsxs("div",{className:"tag-badge",children:[u.jsx("span",{className:"pulse"}),t==="gu"?"તમારું સૂચન":"Feedback"]}),u.jsx("div",{className:"divider"}),u.jsx("h1",{children:t==="gu"?"આપણું સૂચન":"Suggestions"}),u.jsx("p",{children:t==="gu"?"અમને તમારું સૂચન મોકલો.":"We would love to hear your suggestions."})]}),u.jsxs("div",{className:"form-content",children:[u.jsxs("div",{className:"field",children:[u.jsx("label",{children:e("name")}),u.jsx("input",{type:"text",placeholder:e("namePlaceholder"),value:n,onChange:P=>r(P.target.value)})]}),u.jsxs("div",{className:"field",children:[u.jsx("label",{children:e("mobile")}),u.jsx("input",{type:"tel",inputMode:"numeric",placeholder:e("mobilePlaceholder"),value:i,onChange:P=>{const S=P.target.value.replace(/\D/g,"");S.length<=10&&o(S)},maxLength:10})]}),u.jsxs("div",{className:"field field-full",children:[u.jsx("label",{children:e("subject")}),u.jsx("input",{type:"text",placeholder:e("subjectPlaceholder"),value:s,onChange:P=>a(P.target.value)})]}),u.jsxs("div",{className:"field field-full",children:[u.jsx("label",{children:e("message")}),u.jsx("textarea",{placeholder:e("messagePlaceholder"),value:l,onChange:P=>c(P.target.value),rows:5})]}),u.jsx("div",{className:"btn-row",children:u.jsx("button",{className:"btn-primary",onClick:C,disabled:k,children:k?u.jsxs(u.Fragment,{children:[u.jsx("span",{className:"spinner"}),e("sending")]}):u.jsxs(u.Fragment,{children:[To.send,t==="gu"?"મોકલો":"Send"]})})})]}),y&&u.jsxs("div",{className:`msg-box ${m}`,children:[m==="error"&&To.alert,m==="success"&&To.success,m==="info"&&To.info,u.jsx("span",{children:y})]})]})})]})}const kn={trophy:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6"}),u.jsx("path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18"}),u.jsx("path",{d:"M4 22h16"}),u.jsx("path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"}),u.jsx("path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"}),u.jsx("path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z"})]}),medal:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"12",cy:"9",r:"5"}),u.jsx("path",{d:"m9 14-2 8"}),u.jsx("path",{d:"m15 14 2 8"}),u.jsx("path",{d:"M12 9v.01"})]}),search:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"11",cy:"11",r:"8"}),u.jsx("path",{d:"m21 21-4.35-4.35"})]}),close:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("line",{x1:"18",y1:"6",x2:"6",y2:"18"}),u.jsx("line",{x1:"6",y1:"6",x2:"18",y2:"18"})]}),arrowLeft:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("line",{x1:"19",y1:"12",x2:"5",y2:"12"}),u.jsx("polyline",{points:"12 19 5 12 12 5"})]})},wu=60,DE=85,Fi=200,OE=1800,IE=[{type:"h",lane:1,dir:1,opacity:.45,width:1.2},{type:"h",lane:4,dir:-1,opacity:.38,width:1},{type:"v",lane:2,dir:1,opacity:.42,width:1.1},{type:"v",lane:6,dir:-1,opacity:.35,width:1}];function FE(e,t,n){const r=e.type==="h"?t:n,i=e.dir===1?-Fi:r+Fi;return{def:e,head:i,done:!1}}function VE(e,t,n,r){if(e.head===null||e.done)return;e.head+=e.def.dir*DE*t;const i=e.def.type==="h"?n:r;(e.def.dir===1?e.head-Fi>i:e.head+Fi<0)&&(e.done=!0)}function BE(e,t,n,r){if(t.head===null||t.done)return;const{def:i,head:o}=t,s=i.lane*wu,a=o-i.dir*Fi,l=i.opacity;let c;i.type==="h"?c=e.createLinearGradient(a,s,o,s):c=e.createLinearGradient(s,a,s,o),c.addColorStop(0,"rgba(197,160,89,0)"),c.addColorStop(.35,`rgba(197,160,89,${l*.25})`),c.addColorStop(.8,`rgba(197,160,89,${l})`),c.addColorStop(1,`rgba(255,238,160,${l})`),e.beginPath(),e.strokeStyle=c,e.lineWidth=i.width,i.type==="h"?(e.moveTo(a,s),e.lineTo(o,s)):(e.moveTo(s,a),e.lineTo(s,o)),e.stroke();const d=i.type==="h"?o:s,f=i.type==="h"?s:o,p=e.createRadialGradient(d,f,0,d,f,7);p.addColorStop(0,`rgba(255,232,120,${l})`),p.addColorStop(1,"rgba(197,160,89,0)"),e.beginPath(),e.fillStyle=p,e.arc(d,f,7,0,Math.PI*2),e.fill()}function UE(e,t,n){e.clearRect(0,0,t,n),e.lineWidth=.5,e.strokeStyle="rgba(197,160,89,0.055)";for(let r=0;r<=t;r+=wu)e.beginPath(),e.moveTo(r,0),e.lineTo(r,n),e.stroke();for(let r=0;r<=n;r+=wu)e.beginPath(),e.moveTo(0,r),e.lineTo(t,r),e.stroke()}function $E(e){b.useEffect(()=>{const t=e.current;if(!t)return;const n=t.getContext("2d");if(!n)return;let r=0,i=0,o=0,s=null,a=[],l="pausing",c=0;function d(){a=IE.map(x=>FE(x,r,i)),l="running"}function f(){if(!t)return;const x=t.parentElement;r=(x?x.offsetWidth:t.offsetWidth)||800,i=(x?x.offsetHeight:t.offsetHeight)||600,t.width=Math.floor(r),t.height=Math.floor(i)}f();const p=setTimeout(d,300),v=new ResizeObserver(()=>f());v.observe(t);function w(x){s||(s=x);const y=Math.min((x-s)/1e3,.05);s=x,UE(n,r,i),l==="running"?(a.forEach(h=>{VE(h,y,r,i),BE(n,h)}),a.every(h=>h.done)&&(l="pausing",c=0)):(c+=y*1e3,c>=OE&&d()),o=requestAnimationFrame(w)}return o=requestAnimationFrame(w),()=>{clearTimeout(p),cancelAnimationFrame(o),v.disconnect()}},[e])}const Ya=40;function WE(){const e=gn(),[t]=Ug(),{t:n,lang:r}=Ze(),i=b.useRef(null);$E(i);const o=e.state,s=t.get("offerId")||(o==null?void 0:o.offerId)||"",a=t.get("installmentId")||(o==null?void 0:o.installmentId)||"",l=t.get("round")||(o==null?void 0:o.round)||"",c=t.get("offerName")||(o==null?void 0:o.offerName)||"",[d,f]=b.useState((o==null?void 0:o.winners)??[]),[p,v]=b.useState(c),[w,x]=b.useState(l),[y,h]=b.useState(!(o!=null&&o.winners)&&!!(s&&a)),[m,g]=b.useState(""),[k,j]=b.useState(Ya),C=b.useRef(null),P=(o==null?void 0:o.lang)||r||"en",S=b.useCallback(async()=>{if(!(o!=null&&o.winners&&o.winners.length>0)&&!(!s||!a)){h(!0);try{const[R,A]=await Promise.all([ct.get(`/winners/scheme/${s}/installment/${a}`),na().catch(()=>[])]),V=R.data,W=Array.isArray(V==null?void 0:V.data)?V.data:Array.isArray(V)?V:[];if(f(W),!p&&A.length>0){const z=A.find(N=>N.id.toString()===s);z&&v(P==="gu"?z.titleGu||z.name:z.titleEn||z.name)}!w&&l&&x(l)}catch(R){console.error("Failed to load winners:",R)}finally{h(!1)}}},[o==null?void 0:o.winners,s,a,p,w,l,P]);b.useEffect(()=>{S()},[S]);const _=b.useMemo(()=>{if(!m.trim())return d;const R=m.trim().toLowerCase();return d.filter(A=>A.ticket_number.toLowerCase().includes(R))},[d,m]);b.useEffect(()=>{j(Ya)},[m,d]),b.useEffect(()=>{if(k>=_.length)return;const R=C.current;if(!R)return;const A=new IntersectionObserver(V=>{V[0].isIntersecting&&j(W=>Math.min(W+Ya,_.length))},{rootMargin:"350px"});return A.observe(R),()=>A.disconnect()},[k,_.length]);const M=b.useMemo(()=>_.slice(0,k),[_,k]),U=R=>{g(R.target.value)},L=w?P==="gu"?`${p||"ઓફર"} — ${n("round")} ${w}`:`${p||"Offer"} — ${n("round")} ${w}`:p||n("results");return y?u.jsxs("div",{className:"winners-page",style:$.page,children:[u.jsx("style",{children:Xa}),u.jsx("canvas",{ref:i,className:"winners-bg-canvas"}),u.jsxs("div",{className:"winners-container",style:$.container,children:[u.jsx("div",{style:$.topBar,children:u.jsxs(Na,{to:"/results",style:$.backLink,children:[u.jsx("span",{style:$.backIcon,children:kn.arrowLeft}),n("back")]})}),u.jsxs("div",{style:{textAlign:"center",padding:"4rem 2rem"},children:[u.jsx("div",{className:"wov-spinner"}),u.jsx("p",{style:{fontFamily:"var(--ff-body)",color:"var(--text-muted)",marginTop:16},children:n("loading")})]})]})]}):!o&&d.length===0&&!y?u.jsxs("div",{className:"winners-page",style:$.page,children:[u.jsx("style",{children:Xa}),u.jsx("canvas",{ref:i,className:"winners-bg-canvas"}),u.jsxs("div",{className:"winners-container",style:$.container,children:[u.jsx("div",{style:$.topBar,children:u.jsxs(Na,{to:"/results",style:$.backLink,children:[u.jsx("span",{style:$.backIcon,children:kn.arrowLeft}),n("back")]})}),u.jsx("div",{style:{textAlign:"center",padding:"3rem"},children:u.jsx("p",{style:{fontFamily:"var(--ff-body)",color:"var(--text-muted)"},children:n("noDataAvailable")})})]})]}):u.jsxs("div",{className:"winners-page",style:$.page,children:[u.jsx("style",{children:Xa}),u.jsx("canvas",{ref:i,className:"winners-bg-canvas"}),u.jsxs("div",{className:"winners-container",style:$.container,children:[u.jsx("div",{style:$.topBar,children:u.jsxs(Na,{to:"/results",style:$.backLink,children:[u.jsx("span",{style:$.backIcon,children:kn.arrowLeft}),n("back")]})}),u.jsxs("div",{style:$.header,children:[u.jsx("div",{style:$.trophyBox,children:kn.trophy}),u.jsx("h1",{style:$.title,children:L}),u.jsxs("p",{style:$.subtitle,children:[_.length," ",n("Winners")]})]}),u.jsxs("div",{style:$.searchWrapper,children:[u.jsx("span",{style:$.searchIcon,children:kn.search}),u.jsx("input",{type:"text",placeholder:n("searchTicketPlaceholder"),value:m,onChange:U,style:$.searchInput,"aria-label":n("searchTicketAria")}),m&&u.jsx("button",{onClick:()=>g(""),style:$.clearBtn,"aria-label":"Clear",children:kn.close})]}),_.length===0?u.jsx("div",{style:$.emptyState,children:u.jsx("p",{children:n("noResultsFound")})}):u.jsx("div",{style:$.tableContainer,children:u.jsxs("table",{style:$.table,children:[u.jsx("thead",{children:u.jsxs("tr",{style:$.tableHeaderRow,children:[u.jsx("th",{style:$.thRank,children:n("rank")}),u.jsx("th",{style:$.thTicket,children:n("ticketNo")}),u.jsx("th",{style:$.thPrize,children:n("prize")})]})}),u.jsxs("tbody",{children:[M.map((R,A)=>{const V=A+1,W=V<=3;return u.jsxs("tr",{style:{...$.tableRow,...W?$.topRow:{}},children:[u.jsx("td",{style:$.tdRank,children:u.jsx("span",{className:`wov-rank ${V===1?"r1":V===2?"r2":V===3?"r3":""}`,children:V})}),u.jsx("td",{style:$.tdTicket,children:u.jsxs("span",{style:$.ticketChip,children:[W&&u.jsx("span",{style:{...$.ticketMedal,color:V===1?"var(--gold)":V===2?"#9e9e9e":"#cd7f32"},children:kn.medal}),R.ticket_number]})}),u.jsx("td",{style:$.tdPrize,children:u.jsx("div",{style:$.prizeName,children:R.prize_name})})]},R.id||`${R.ticket_number}-${A}`)}),k<_.length&&u.jsx("tr",{ref:C,children:u.jsx("td",{colSpan:3,style:{textAlign:"center",padding:"16px",color:"var(--text-muted)"},children:u.jsx("div",{className:"wov-loading-dot"})})})]})]})})]})]})}const $={page:{position:"relative",minHeight:"100vh",background:"var(--bg-page)",padding:"80px 20px 80px",fontFamily:"var(--ff-body)",color:"var(--text-primary)",transition:"background-color 0.3s ease, color 0.3s ease"},container:{position:"relative",zIndex:1,maxWidth:"1100px",margin:"0 auto",background:"var(--card-bg)",backdropFilter:"blur(16px)",WebkitBackdropFilter:"blur(16px)",border:"1px solid var(--border-gold)",borderRadius:"var(--radius-xl)",padding:"clamp(28px, 5vw, 48px)",boxShadow:"var(--shadow-sm), inset 0 0 0 1px var(--glass-border)"},topBar:{display:"flex",alignItems:"center",marginBottom:"20px"},backLink:{display:"inline-flex",alignItems:"center",gap:6,color:"var(--gold)",textDecoration:"none",fontWeight:700,fontSize:"0.88rem",letterSpacing:"0.01em",padding:"7px 14px 7px 10px",borderRadius:10,border:"1.5px solid var(--border-gold)",background:"rgba(var(--gold-rgb),0.06)",transition:"background 0.18s, color 0.18s",fontFamily:"var(--ff-body)"},backIcon:{width:16,height:16,display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0},header:{textAlign:"center",marginBottom:"36px"},trophyBox:{display:"inline-flex",alignItems:"center",justifyContent:"center",width:56,height:56,background:"linear-gradient(135deg, var(--gold), #8a6a2a)",borderRadius:16,marginBottom:16,boxShadow:"0 4px 14px rgba(var(--gold-rgb),0.35)",color:"#fff"},title:{fontSize:"clamp(1.25rem, 2.8vw, 1.75rem)",fontWeight:700,margin:"0 0 6px",lineHeight:1.25,letterSpacing:"-0.01em",fontFamily:"var(--ff-body)",color:"var(--text-primary)"},subtitle:{fontSize:"0.9rem",color:"var(--gold)",fontWeight:600,margin:"0 0 4px",fontFamily:"var(--ff-body)"},searchWrapper:{position:"relative",maxWidth:420,margin:"0 auto 36px",display:"flex",alignItems:"center"},searchIcon:{position:"absolute",left:14,color:"var(--text-muted)",width:18,height:18,zIndex:2},searchInput:{width:"100%",padding:"12px 40px 12px 42px",borderRadius:12,border:"1.5px solid var(--border-gold)",background:"var(--input-bg)",fontSize:"0.95rem",fontFamily:"var(--ff-body)",outline:"none",transition:"border-color 0.2s, box-shadow 0.2s",boxSizing:"border-box",color:"var(--text-primary)"},clearBtn:{position:"absolute",right:10,background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",padding:4,display:"flex",alignItems:"center",zIndex:2},tableContainer:{overflowX:"auto",borderRadius:14,border:"1.5px solid var(--border-gold)",background:"var(--glass-bg)",WebkitOverflowScrolling:"touch"},table:{width:"100%",borderCollapse:"collapse",minWidth:480,fontFamily:"var(--ff-body)"},tableHeaderRow:{background:"var(--bg-surface-2)",borderBottom:"2px solid var(--border-gold)",position:"sticky",top:0},thRank:{padding:"14px 16px",fontWeight:700,color:"var(--gold)",textTransform:"uppercase",letterSpacing:".08em",fontSize:"0.72rem",textAlign:"center",width:80,fontFamily:"var(--ff-body)"},thTicket:{padding:"14px 16px 14px 32px",fontWeight:700,color:"var(--gold)",textTransform:"uppercase",letterSpacing:".08em",fontSize:"0.72rem",textAlign:"left",fontFamily:"var(--ff-body)"},thPrize:{padding:"14px 16px",fontWeight:700,color:"var(--gold)",textTransform:"uppercase",letterSpacing:".08em",fontSize:"0.72rem",textAlign:"left",fontFamily:"var(--ff-body)"},tableRow:{borderBottom:"1px solid var(--border-gold)",transition:"background 0.15s"},topRow:{background:"rgba(var(--gold-rgb),0.06)"},tdRank:{textAlign:"center",padding:"16px"},tdTicket:{padding:"16px 16px 16px 32px"},tdPrize:{padding:"16px"},ticketChip:{display:"inline-flex",alignItems:"center",gap:8,padding:"6px 14px",background:"rgba(var(--gold-rgb),0.08)",border:"1.5px solid var(--border-gold)",borderRadius:24,fontSize:"0.9rem",fontWeight:700,color:"var(--text-primary)",letterSpacing:".02em",fontFamily:"var(--ff-body)"},ticketMedal:{width:14,height:14,display:"inline-flex",alignItems:"center",justifyContent:"center"},prizeName:{fontWeight:700,fontSize:"0.95rem",color:"var(--text-primary)",fontFamily:"var(--ff-body)",letterSpacing:"-0.01em"},emptyState:{textAlign:"center",padding:"3rem",color:"var(--text-muted)",fontFamily:"var(--ff-body)"}},Xa=`
  .winners-bg-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    pointer-events: none;
    z-index: 0;
  }

  .winners-page {
    position: relative;
    isolation: isolate;
  }

  .wov-spinner {
    width: 36px;
    height: 36px;
    border: 3px solid var(--border-gold);
    border-top-color: var(--gold);
    border-radius: 50%;
    margin: 0 auto;
    animation: wov-spin 0.7s linear infinite;
  }
  @keyframes wov-spin { to { transform: rotate(360deg); } }

  .wov-loading-dot {
    width: 8px;
    height: 8px;
    background: var(--gold);
    border-radius: 50%;
    margin: 0 auto;
    animation: wov-pulse 1s infinite alternate;
  }
  @keyframes wov-pulse { from { opacity: 0.3; transform: scale(0.8); } to { opacity: 1; transform: scale(1.3); } }

  .wov-rank {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    font-size: 0.82rem;
    font-weight: 700;
    border: 1.5px solid var(--border-gold);
    color: var(--text-muted);
    background: var(--bg-surface);
    font-family: var(--ff-body);
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
    transition: background-color 0.3s ease, color 0.3s ease;
  }
  .wov-rank.r1 {
    background: linear-gradient(135deg, var(--gold), #8a6a2a);
    border-color: var(--gold);
    color: #fff;
    box-shadow: 0 3px 12px rgba(var(--gold-rgb),0.45);
    width: 40px;
    height: 40px;
    font-size: 0.9rem;
  }
  .wov-rank.r2 {
    background: linear-gradient(135deg, #bdbdbd, #757575);
    border-color: #bdbdbd;
    color: #fff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  }
  .wov-rank.r3 {
    background: linear-gradient(135deg, #cd7f32, #8b4513);
    border-color: #cd7f32;
    color: #fff;
    box-shadow: 0 2px 8px rgba(205,127,50,0.3);
  }

  .winners-page input::placeholder {
    color: var(--text-muted);
    font-family: var(--ff-body);
  }
  .winners-page input:focus {
    border-color: var(--gold) !important;
    box-shadow: 0 0 0 3px rgba(var(--gold-rgb),0.1);
  }

  .winners-page a[href]:hover {
    background: rgba(var(--gold-rgb),0.12) !important;
    color: #a07835 !important;
  }

  @media (max-width: 600px) {
    .winners-page {
      padding: 70px 8px 30px;
    }
    .winners-container {
      padding: 16px 12px !important;
      border-radius: 14px !important;
    }
    .winners-container table {
      min-width: 300px !important;
    }
    .winners-container th,
    .winners-container td {
      padding: 8px 6px !important;
      font-size: 0.75rem !important;
    }
    .wov-rank {
      width: 28px !important;
      height: 28px !important;
      font-size: 0.7rem !important;
    }
    .wov-rank.r1 {
      width: 32px !important;
      height: 32px !important;
      font-size: 0.8rem !important;
    }
  }
`,Gr="/assets/Sn%20foodmall-BbVsVok5.png",HE=()=>{const e="SN HIGHWAY FOOD MALL   ",n=[];for(let i=-1e3;i<3e3;i+=60)n.push(`<text x="-1500" y="${i}"
             font-family="Arial,Helvetica,sans-serif" font-size="30" font-weight="900"
             fill="#000000" fill-opacity="0.25" letter-spacing="4">
                ${Array(60).fill(e).join("")}
             </text>`);const r=`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="2000" viewBox="0 0 2000 2000">
        <g transform="rotate(-25 1000 1000)">
            ${n.join(`
`)}
        </g>
    </svg>`;return`data:image/svg+xml;charset=utf-8,${encodeURIComponent(r)}`},bu=60,KE=85,Vi=200,GE=1800,YE=[{type:"h",lane:1,dir:1,opacity:.45,width:1.2},{type:"h",lane:4,dir:-1,opacity:.38,width:1},{type:"v",lane:2,dir:1,opacity:.42,width:1.1},{type:"v",lane:6,dir:-1,opacity:.35,width:1}];function XE(e,t,n){const r=e.type==="h"?t:n;return{def:e,head:e.dir===1?-Vi:r+Vi,done:!1}}function qE(e,t,n,r){if(e.done)return;e.head+=e.def.dir*KE*t;const i=e.def.type==="h"?n:r;(e.def.dir===1?e.head-Vi>i:e.head+Vi<0)&&(e.done=!0)}function QE(e,t){if(t.done)return;const{def:n,head:r}=t,i=n.lane*bu,o=r-n.dir*Vi,s=n.opacity;let a;n.type==="h"?a=e.createLinearGradient(o,i,r,i):a=e.createLinearGradient(i,o,i,r),a.addColorStop(0,"rgba(197,160,89,0)"),a.addColorStop(.35,`rgba(197,160,89,${s*.25})`),a.addColorStop(.8,`rgba(197,160,89,${s})`),a.addColorStop(1,`rgba(255,238,160,${s})`),e.beginPath(),e.strokeStyle=a,e.lineWidth=n.width,n.type==="h"?(e.moveTo(o,i),e.lineTo(r,i)):(e.moveTo(i,o),e.lineTo(i,r)),e.stroke();const l=n.type==="h"?r:i,c=n.type==="h"?i:r,d=e.createRadialGradient(l,c,0,l,c,7);d.addColorStop(0,`rgba(255,232,120,${s})`),d.addColorStop(1,"rgba(197,160,89,0)"),e.beginPath(),e.fillStyle=d,e.arc(l,c,7,0,Math.PI*2),e.fill()}function JE(e,t,n){e.clearRect(0,0,t,n),e.lineWidth=.5,e.strokeStyle="rgba(197,160,89,0.055)";for(let r=0;r<=t;r+=bu)e.beginPath(),e.moveTo(r,0),e.lineTo(r,n),e.stroke();for(let r=0;r<=n;r+=bu)e.beginPath(),e.moveTo(0,r),e.lineTo(t,r),e.stroke()}function ZE(e){b.useEffect(()=>{const t=e.current;if(!t)return;const n=t.getContext("2d");if(!n)return;let r=0,i=0,o=0,s=null,a=[],l="pause",c=0;const d=()=>{a=YE.map(x=>XE(x,r,i)),l="run"},f=()=>{const x=t.parentElement;r=(x?x.offsetWidth:t.offsetWidth)||800,i=(x?x.offsetHeight:t.offsetHeight)||600,t.width=Math.floor(r),t.height=Math.floor(i)};f();const p=setTimeout(d,400),v=new ResizeObserver(f);v.observe(t);const w=x=>{s||(s=x);const y=Math.min((x-s)/1e3,.05);s=x,JE(n,r,i),l==="run"?(a.forEach(h=>{qE(h,y,r,i),QE(n,h)}),a.every(h=>h.done)&&(l="pause",c=0)):(c+=y*1e3,c>=GE&&d()),o=requestAnimationFrame(w)};return o=requestAnimationFrame(w),()=>{clearTimeout(p),cancelAnimationFrame(o),v.disconnect()}},[e])}function qa({canvasRef:e}){return u.jsx("canvas",{ref:e,style:{position:"absolute",inset:0,width:"100%",height:"100%",display:"block",pointerEvents:"none",zIndex:0}})}function eC({winnings:e,lang:t,onClose:n}){const{t:r}=Ze();return u.jsx("div",{onClick:n,style:{position:"fixed",inset:0,zIndex:9999,background:"var(--overlay-bg)",backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"20px 16px",animation:"mdOverlayIn 0.22s ease"},children:u.jsxs("div",{onClick:i=>i.stopPropagation(),style:{background:"var(--bg-surface)",borderRadius:28,border:"1.5px solid var(--border-gold)",boxShadow:"0 0 0 1px var(--border-gold), 0 40px 100px rgba(0,0,0,0.4)",width:"100%",maxWidth:560,maxHeight:"88vh",overflowY:"auto",position:"relative",animation:"mdCardIn 0.32s cubic-bezier(0.34,1.48,0.64,1)"},children:[u.jsxs("div",{style:{background:"linear-gradient(135deg, var(--gold) 0%, #f0d080 40%, var(--gold) 70%, #7a5520 100%)",borderRadius:"26px 26px 0 0",padding:"32px 28px 28px",textAlign:"center",position:"relative",overflow:"hidden"},children:[u.jsx("div",{style:{position:"absolute",inset:0,background:"linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)",animation:"shimmer 2.4s ease-in-out infinite"}}),u.jsx("button",{onClick:n,style:{position:"absolute",top:14,right:14,background:"rgba(0,0,0,0.22)",border:"1.5px solid rgba(255,255,255,0.3)",borderRadius:10,width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#fff",fontSize:"0.95rem",fontWeight:700,fontFamily:"var(--ff-body)",zIndex:2},children:"✕"}),u.jsx("div",{style:{fontSize:"3.2rem",marginBottom:10,position:"relative",zIndex:1},children:"🏆"}),u.jsx("h2",{style:{margin:0,fontSize:"clamp(1.3rem,3.5vw,1.6rem)",fontWeight:800,color:"#1a0f00",fontFamily:"var(--ff-body)",letterSpacing:"-0.02em",position:"relative",zIndex:1},children:r("winningPrizes")}),u.jsxs("p",{style:{margin:"6px 0 0",color:"rgba(30,15,0,0.75)",fontWeight:700,fontSize:"0.9rem",fontFamily:"var(--ff-body)",position:"relative",zIndex:1},children:[e.length," ",r("prizesWon")]})]}),u.jsx("div",{style:{padding:"20px 20px 24px",display:"flex",flexDirection:"column",gap:12},children:e.map((i,o)=>u.jsxs("div",{style:{background:"rgba(255,255,255,0.05)",border:"1.5px solid var(--border-gold)",borderRadius:18,padding:"18px 20px",display:"flex",alignItems:"center",gap:16,boxShadow:"0 2px 16px rgba(0,0,0,0.2)"},children:[u.jsxs("div",{style:{flexShrink:0,width:52,height:52,background:"linear-gradient(135deg, var(--gold), #7a5520)",borderRadius:15,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 14px rgba(var(--gold-rgb),0.4)"},children:[u.jsx("span",{style:{color:"rgba(255,255,255,0.7)",fontSize:"0.5rem",fontWeight:700,letterSpacing:"0.06em",fontFamily:"var(--ff-body)",textAlign:"center",lineHeight:1.2},children:t==="gu"?"ગીફ્ટ":"GIFT"}),u.jsx("span",{style:{color:"#fff",fontWeight:800,fontSize:"1.1rem",lineHeight:1,fontFamily:"var(--ff-body)"},children:i.round??"?"})]}),u.jsxs("div",{style:{flex:1,minWidth:0},children:[u.jsx("div",{style:{fontWeight:800,fontSize:"1.05rem",color:"var(--text-primary)",fontFamily:"var(--ff-body)",letterSpacing:"-0.01em",marginBottom:4},children:i.prize_name}),i.draw_date&&u.jsxs("div",{style:{fontSize:"0.78rem",color:"var(--text-muted)",fontFamily:"var(--ff-body)",display:"flex",alignItems:"center",gap:4},children:[u.jsx("span",{children:"📅"})," ",i.draw_date]})]}),u.jsxs("div",{style:{flexShrink:0,background:"rgba(var(--gold-rgb),0.15)",border:"1.5px solid var(--border-gold)",borderRadius:12,padding:"8px 16px",fontWeight:800,fontSize:"1.05rem",color:"var(--gold)",fontFamily:"var(--ff-body)"},children:["₹",Number(i.prize_amount).toLocaleString("en-IN")]})]},o))}),u.jsx("div",{style:{padding:"0 20px 24px",textAlign:"center"},children:u.jsx("button",{onClick:n,style:{background:"linear-gradient(135deg, var(--gold), #7a5520)",border:"none",borderRadius:14,padding:"13px 40px",color:"#fff",fontWeight:800,fontSize:"0.95rem",fontFamily:"var(--ff-body)",cursor:"pointer",letterSpacing:"0.02em",boxShadow:"0 4px 16px rgba(var(--gold-rgb),0.35)",width:"100%",maxWidth:260},children:r("close")})})]})})}function tC({msg:e,type:t,onDone:n}){return b.useEffect(()=>{const r=setTimeout(n,3500);return()=>clearTimeout(r)},[n]),u.jsxs("div",{style:{position:"fixed",bottom:28,left:"50%",transform:"translateX(-50%)",zIndex:99999,display:"flex",alignItems:"center",gap:10,background:t==="success"?"#0f2718":"#2a0a0a",border:`1.5px solid ${t==="success"?"#22c55e":"#ef4444"}`,borderRadius:14,padding:"14px 22px",boxShadow:"0 8px 32px rgba(0,0,0,0.4)",fontFamily:"var(--ff-body)",color:t==="success"?"#22c55e":"#ef4444",fontWeight:700,fontSize:"0.95rem",animation:"mdOverlayIn 0.2s ease",maxWidth:"calc(100vw - 40px)"},children:[u.jsx("span",{style:{fontSize:"1.2rem"},children:t==="success"?"✅":"❌"}),e]})}const nC=`ઓફિસ થી મળેલ લવાજમ ભર્યા ની પાકી પહોંચ દર મહિને એજન્ટ પાસે થી લેવી ફરજીયાત છે. ઓફિસ પહોંચ વગર નું લવાજમ માન્ય રાખવામાં આવશે નહી. લવાજમ ભરેલ નહી હોઈ એવા મેમ્બર ને નિયમો અનુસાર ગિફ્ટ રાઉન્ડનો લાભ મળવા પાત્ર નથી. ઓનલાઈન લવાજમ માહિતી અને રિઝલ્ટ માહિતી જોવા માટે નીચેની લીંક નો ઉપયોગ કરવો
https://megaoffer.snhighwayfoodmall.in`;function rC(){const{t:e,lang:t}=Ze(),n=gn(),r=vn(),i=n.state,o=(i==null?void 0:i.mobile)||"",s=(i==null?void 0:i.preSelectedSchemeId)||"",a=b.useRef(null);ZE(a);const[l,c]=b.useState(!0),[d,f]=b.useState(""),[p,v]=b.useState([]),[w,x]=b.useState(null),[y,h]=b.useState(s),[m,g]=b.useState(null),k=b.useCallback(()=>{if(!o){r("/results");return}c(!0),ct.get(`/member/details?mobile=${o}`).then(S=>{S.data.success?v(S.data.data):f(S.data.error||e("failed"))}).catch(()=>f(e("noMemberFound"))).finally(()=>c(!1))},[o,r,e]);b.useEffect(()=>{k()},[k]);const j=(S,_,M)=>{var F,G,ee,te,me,we,Ie,be,Y,Tt,yn,wn,Dr,no,$t,ad,ld,ud,cd,dd,fd;let U=new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"2-digit",year:"numeric"});const L=(F=S.payment_status[_])==null?void 0:F.draw_date;L&&(U=new Date(L).toLocaleDateString("en-IN",{day:"2-digit",month:"2-digit",year:"numeric"}));const R=U,A=HE(),V=Gr.startsWith("http")||Gr.startsWith("data:")?Gr:window.location.origin+(Gr.startsWith("/")?"":"/")+Gr;(ee=(G=S.sub_agent)==null?void 0:G.name)!=null&&ee.trim(),(me=(te=S.sub_agent)==null?void 0:te.phone)!=null&&me.trim()&&`${S.sub_agent.phone.trim()}`,(Ie=(we=S.sub_agent)==null?void 0:we.village)!=null&&Ie.trim();const W=((be=S.notice_message)==null?void 0:be.trim())||nC,z=((Y=S.payment_status[_])==null?void 0:Y.installment_id)||_,N=`
      <div class="ticket-card">
          <div class="watermark-container">
              <div class="wm-svg-bg" style="background-image: url('${A}');"></div>
              <img src="${V}" class="watermark-logo-img" alt="" onerror="this.style.display='none'" />
          </div>
          <div class="t-content">
              <div class="t-header">
                  <div class="diamond-box">
                      <div class="diamond-inner">
                          <div class="d-offer">ઓફર</div>
                          <div class="d-scheme">${S.scheme.scheme_name||S.scheme.name||"ફૂડ ઓફર"}</div>
                      </div>
                  </div>
                  <div class="id-section">
                      <div class="id-label">મેમ્બર આઈ.ડી.નંબર</div>
                      <div class="id-value">${S.series}-${S.ticket_number}</div>
                  </div>
                  <div class="mega-badge">
                      <div class="mb-sp">SPECIAL</div>
                      <div class="mb-mg">MEGA</div>
                      <div class="mb-of">OFFER</div>
                  </div>
              </div>
              <div class="t-title">ફૂડ ઓફર ઈન્ટોલમેન્ટ-(રાઉન્ડ ${_})</div>
              <div class="t-form">
                  <div class="t-row">
                      <span class="t-label">નામ:-</span>
                      <span class="t-val">${S.name||""}</span>
                  </div>
                  <div class="t-row">
                      <span class="t-label">ગામ:-</span>
                      <span class="t-val">${S.village||""}</span>
                  </div>
                  <div class="t-row">
                      <span class="t-label">મોબાઈલ નંબર:-</span>
                      <span class="t-val">${S.mobile||""}</span>
                  </div>
                  <div class="split-row">
                      <div class="t-row">
                          <span class="t-label">રીસીપ નંબર:-</span>
                          <span class="t-val">${z}</span>
                      </div>
                      <div class="t-row">
                          <span class="t-label">તારીખ:-</span>
                          <span class="t-val">${R}</span>
                      </div>
                  </div>
                  <div class="t-row notice">
                      <span class="t-label" style="align-items:flex-start;padding-top:6px;">સુચના :-</span>
                      <span class="t-val" style="font-size:10px;align-items:flex-start;padding-top:6px;line-height:1.35;white-space:pre-wrap;">${W}</span>
                  </div>
                  <div class="t-row" style="display: flex; padding: 4px 6px; align-items: stretch;">
                      <div style="flex: 1; border-right: 1px dashed #ccc; padding-right: 6px;">
                          <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">સબ એજન્ટ નામ</div>
                          <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                              <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${((Tt=S.sub_agent)==null?void 0:Tt.name)||"—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${((yn=S.sub_agent)==null?void 0:yn.sub_agent_code)||"—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${((wn=S.sub_agent)==null?void 0:wn.village)||"—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${((Dr=S.sub_agent)==null?void 0:Dr.phone)||"—"}</td></tr>
                          </table>
                      </div>
                      <div style="flex: 1; padding-left: 6px;">
                          <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">મેઇન એજન્ટ</div>
                          <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                              <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${(($t=(no=S.sub_agent)==null?void 0:no.agent)==null?void 0:$t.name)||"—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${((ld=(ad=S.sub_agent)==null?void 0:ad.agent)==null?void 0:ld.agent_code)||"—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${((cd=(ud=S.sub_agent)==null?void 0:ud.agent)==null?void 0:cd.village)||"—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${((fd=(dd=S.sub_agent)==null?void 0:dd.agent)==null?void 0:fd.phone)||"—"}</td></tr>
                          </table>
                      </div>
                  </div>
                  <div class="t-row signature-row">
                      <span class="t-label">સહી..</span>
                      <span class="t-val" style="font-size: 16px; color: #16a34a; text-align:left; padding-left:10px;">✓</span>
                  </div>
              </div>
          </div>
      </div>`,O=window.open("","_blank");O&&(O.document.write(`<!DOCTYPE html>
    <html><head>
    <meta charset="utf-8"/>
    <title>Receipt — ${S.name}</title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
    <style>
        @page { margin:0; size:portrait; }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { margin:0; padding:8mm; font-family:'Noto Sans Gujarati',Arial,sans-serif; font-size:15px; color:#000; background:#fff; }
        .tickets-page { padding:0; display:flex; justify-content:center; }
        .ticket-grid { width:100%; max-width:10cm; }
        .ticket-card {
            background:#ffffff; border:1.5px dashed #888; padding:10px 20px;
            position:relative; font-family:Arial,sans-serif; break-inside:avoid;
            page-break-inside:avoid; overflow:hidden; display:flex; flex-direction:column;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
            height:148.5mm;
        }
        .watermark-container {
            position:absolute; top:0; left:0; right:0; bottom:0;
            pointer-events:none; z-index:0; overflow:hidden;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .wm-svg-bg {
            position:absolute; top:0; left:0; width:100%; height:100%;
            background-repeat:no-repeat; background-size:100% 100%;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .watermark-logo-img {
            position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);
            width:320px; opacity:0.15; filter:grayscale(100%) contrast(1.5);
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        @media print {
            .watermark-container,.wm-svg-bg,.watermark-logo-img { display:block !important; visibility:visible !important; }
        }
        .t-content { position:relative; z-index:1; display:flex; flex-direction:column; height:100%; }
        .t-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px; }
        .diamond-box {
            width:60px; height:60px; background:#e6f2ff; border:1.5px solid #000;
            transform:rotate(45deg); display:flex; align-items:center; justify-content:center;
            margin-top:8px; margin-left:8px;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .diamond-inner { transform:rotate(-45deg); text-align:center; line-height:1.2; }
        .d-offer { font-weight:900; font-size:11px; color:#002244; }
        .d-scheme {
            font-weight:900; font-size:13px; color:#cc0000;
            max-width:52px; overflow:hidden; text-overflow:ellipsis;
            white-space:nowrap; display:block; min-height:12px;
        }
        .id-section { display:flex; flex-direction:column; align-items:center; }
        .id-label {
            background:#ffffe0; border:1px solid #999; padding:2px 15px;
            border-radius:4px; font-weight:bold; font-size:11px; margin-bottom:4px; color:#000;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .id-value {
            background:#ffe6f2; border:1px solid #999; padding:2px 25px;
            border-radius:12px; font-weight:bold; font-size:13px;
            min-width:120px; text-align:center; color:#000;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .mega-badge {
            background:#000; border:2.5px solid #ffb300; border-radius:50%;
            width:60px; height:60px; display:flex; flex-direction:column;
            align-items:center; justify-content:center; line-height:1.1;
            box-shadow:2px 2px 5px rgba(0,0,0,0.2);
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .mb-sp { color:#ffb300; font-size:7px; font-weight:bold; letter-spacing:1px; }
        .mb-mg { color:#fff; font-size:16px; font-weight:900; }
        .mb-of { color:#fff; font-size:10px; font-weight:bold; }
        .t-title { text-align:center; color:#cc0000; font-weight:900; font-size:15px; margin:8px 0; letter-spacing:0.5px; }
        .t-form { display:flex; flex-direction:column; flex-grow:1; gap:8px; padding-bottom:8px; }
        .t-row { display:flex; background:#fff; border:1px solid #aaa; min-height:32px; align-items:stretch; }
        .t-row.notice { min-height:50px; }
        .t-row.signature-row { margin-top:auto; min-height:36px; border-bottom:1px solid #aaa; }
        .t-label { color:#cc0000; font-weight:bold; font-size:12.5px; padding:3px 8px; white-space:nowrap; display:flex; align-items:center; }
        .t-val { flex:1; padding:3px 8px; font-weight:bold; font-size:11.5px; color:#000; display:flex; align-items:center; }
        .split-row { display:flex; gap:10px; }
        .split-row .t-row { flex:1; }
    </style></head><body>
        <div class="tickets-page">
            <div class="ticket-grid">${N}</div>
        </div>
        <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);};<\/script>
    </body></html>`),O.document.close())};if(l)return u.jsxs("div",{className:"md-page",style:Qa,children:[u.jsx("style",{children:Ja}),u.jsx(qa,{canvasRef:a}),u.jsx("div",{style:{minHeight:"60vh",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",zIndex:1},children:u.jsxs("div",{style:{textAlign:"center"},children:[u.jsx("div",{className:"md-spinner"}),u.jsx("p",{style:{color:"var(--text-muted)",fontFamily:"var(--ff-body)",marginTop:16},children:e("loading")})]})})]});if(d)return u.jsxs("div",{className:"md-page",style:Qa,children:[u.jsx("style",{children:Ja}),u.jsx(qa,{canvasRef:a}),u.jsx("div",{style:{minHeight:"60vh",display:"flex",alignItems:"center",justifyContent:"center",padding:20,position:"relative",zIndex:1},children:u.jsxs("div",{style:{maxWidth:420,textAlign:"center",background:"var(--card-bg)",backdropFilter:"blur(14px)",WebkitBackdropFilter:"blur(14px)",padding:40,borderRadius:20,boxShadow:"var(--shadow-md)",border:"1.5px solid var(--border-gold)"},children:[u.jsx("div",{style:{fontSize:48,marginBottom:16},children:"😕"}),u.jsx("h2",{style:{color:"#c0392b",marginBottom:10,fontFamily:"var(--ff-body)"},children:d}),u.jsx("p",{style:{color:"var(--text-muted)",marginBottom:24,fontFamily:"var(--ff-body)"},children:e("checkMobile")}),u.jsx("button",{onClick:()=>r("/results"),className:"md-back-btn",children:e("goBack")})]})})]});const C=Array.from(new Map(p.map(S=>[S.scheme.id,S.scheme])).values()),P=y?p.filter(S=>S.scheme.id.toString()===y):p;return u.jsxs("div",{className:"md-page",style:Qa,children:[u.jsx("style",{children:Ja}),u.jsx(qa,{canvasRef:a}),w&&u.jsx(eC,{winnings:w,lang:t,onClose:()=>x(null)}),m&&u.jsx(tC,{msg:m.msg,type:m.type,onDone:()=>g(null)}),u.jsxs("div",{style:{position:"relative",zIndex:1,maxWidth:1e3,margin:"0 auto",padding:"clamp(80px,10vh,110px) 20px clamp(60px,8vh,80px)"},children:[u.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:28,flexWrap:"wrap",gap:12},children:[u.jsx("h1",{style:{margin:0,fontSize:"clamp(1.4rem,3vw,1.9rem)",fontWeight:800,color:"var(--text-primary)",fontFamily:"var(--ff-body)",letterSpacing:"-0.025em"},children:e("memberDetails")}),u.jsxs("button",{onClick:()=>r("/results"),className:"md-back-btn",children:["← ",e("goBack")]})]}),C.length>1&&u.jsxs("div",{className:"md-filter-wrap",children:[u.jsx("label",{className:"md-filter-label",children:e("offerLabel")||"Filter by Offer"}),u.jsxs("div",{className:"md-select-container",children:[u.jsxs("select",{className:"md-select",value:y,onChange:S=>h(S.target.value),children:[u.jsx("option",{value:"",children:t==="gu"?"બધી યોજનાઓ":"All Offers"}),C.map(S=>u.jsx("option",{value:S.id,children:S.scheme_name||S.name||"ફૂડ ઓફર"},S.id))]}),u.jsx("svg",{className:"md-select-icon",width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:u.jsx("polyline",{points:"6 9 12 15 18 9"})})]})]}),P.map((S,_)=>{const M=new Set(S.winnings.map(z=>z.round!=null?String(z.round):null).filter(Boolean)),L=S.winnings.length>0?Math.min(...S.winnings.map(z=>z.round??1/0)):1/0,R=Object.entries(S.payment_status).filter(([z])=>Number(z)<=L),A=R.length,V=R.filter(([,z])=>z.status==="paid").length,W=R.filter(([,z])=>z.status==="pending").length;return u.jsxs("div",{className:"md-card",children:[u.jsxs("div",{className:"md-member-head",children:[u.jsx("div",{className:"md-avatar",children:S.name.charAt(0).toUpperCase()}),u.jsxs("div",{style:{flex:1,minWidth:0},children:[u.jsx("div",{className:"md-member-name",children:S.name}),u.jsxs("div",{className:"md-member-meta",children:[u.jsxs("span",{className:"md-meta-chip",children:["📞 ",S.mobile]}),u.jsxs("span",{className:"md-meta-chip",children:["🎫 ",S.ticket_number," · ",S.series]}),S.village&&u.jsxs("span",{className:"md-meta-chip",children:["📍 ",S.village]}),S.gift_choice&&u.jsxs("span",{className:"md-meta-chip",children:["🎁 ",S.gift_choice]})]})]}),S.scheme.thumbnail&&u.jsxs("div",{className:"md-scheme-thumb-wrap",children:[u.jsx("img",{src:`/storage/${S.scheme.thumbnail}`,alt:"Scheme",className:"md-scheme-thumb"}),u.jsx("span",{className:"md-scheme-thumb-label",children:S.scheme.scheme_name||S.scheme.name||"ફૂડ ઓફર"})]})]}),!S.scheme.thumbnail&&u.jsx("div",{className:"md-scheme-pill",children:S.scheme.scheme_name||S.scheme.name||"ફૂડ ઓફર"}),u.jsxs("div",{className:"md-stats-row",children:[u.jsxs("div",{className:"md-stat",children:[u.jsx("span",{className:"md-stat-num",style:{color:"var(--text-primary)"},children:A}),u.jsx("span",{className:"md-stat-lbl",children:e("totalDraws")})]}),u.jsxs("div",{className:"md-stat",children:[u.jsx("span",{className:"md-stat-num",style:{color:"var(--green)"},children:V}),u.jsx("span",{className:"md-stat-lbl",children:e("paid")})]}),u.jsxs("div",{className:"md-stat",children:[u.jsx("span",{className:"md-stat-num",style:{color:"#f97316"},children:W}),u.jsx("span",{className:"md-stat-lbl",children:e("pending")})]})]}),S.sub_agent&&u.jsxs("div",{className:"md-subagent-row",children:[u.jsxs("span",{className:"md-meta-chip",children:["👤 ",S.sub_agent.name]}),S.sub_agent.phone&&u.jsxs("span",{className:"md-meta-chip",children:["📞 ",S.sub_agent.phone]}),S.sub_agent.village&&u.jsxs("span",{className:"md-meta-chip",children:["📍 ",S.sub_agent.village]})]}),u.jsx("div",{className:"md-section-title",children:e("drawPaymentStatus")}),u.jsx("div",{className:"md-table-wrap",children:u.jsx("div",{style:{overflowX:"auto"},children:u.jsxs("table",{className:"md-table",children:[u.jsx("thead",{children:u.jsxs("tr",{children:[u.jsx("th",{children:t==="gu"?"ગીફ્ટ રાઉન્ડ":"Gift Round"}),u.jsx("th",{children:e("amount")}),u.jsx("th",{children:e("status")}),u.jsx("th",{children:t==="gu"?"એક્શન":"Action"})]})}),u.jsx("tbody",{children:R.map(([z,N])=>{const O=M.has(z);return u.jsxs("tr",{className:O?"md-tr-win":"",children:[u.jsx("td",{className:"md-td-draw",children:O?u.jsxs("span",{className:"md-draw-win",children:[u.jsx("span",{children:"🏆"}),z]}):u.jsx("span",{className:"md-draw-num",children:z})}),u.jsxs("td",{className:"md-td-amt",children:["₹",Number(N.amount).toLocaleString("en-IN")]}),u.jsx("td",{style:{padding:"12px 16px"},children:u.jsx("span",{className:`md-badge md-badge--${N.status}`,children:N.status==="paid"?e("paid"):e("pending")})}),u.jsx("td",{className:"md-td-pay",children:N.status==="paid"?u.jsxs("button",{className:"md-pay-btn md-btn-receipt",onClick:()=>j(S,z,N.amount),children:["🧾 ",t==="gu"?"રસીદ":"Receipt"]}):null})]},z)})})]})})})]},_)}),P.length===0&&!l&&!d&&u.jsx("div",{style:{textAlign:"center",padding:"40px 0",color:"var(--text-muted)",fontFamily:"var(--ff-body)"},children:"No records found for the selected offer."})]})]})}const Qa={position:"relative",minHeight:"100vh",background:"var(--bg-page)",overflow:"hidden",transition:"background-color 0.3s ease"},Ja=`
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');

@keyframes mdSpinKf    { to { transform: rotate(360deg); } }
@keyframes mdOverlayIn { from { opacity:0 } to { opacity:1 } }
@keyframes mdCardIn {
  from { opacity:0; transform: scale(0.88) translateY(24px); }
  to   { opacity:1; transform: scale(1)    translateY(0);    }
}
@keyframes shimmer {
  0%   { transform: translateX(-100%); }
  60%  { transform: translateX(100%); }
  100% { transform: translateX(100%); }
}

.md-page::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 160px;
  background: linear-gradient(to bottom, transparent 0%, var(--bg-page) 100%);
  pointer-events: none;
  z-index: 0;
}

.md-spinner {
  width:38px; height:38px; border-radius:50%; margin:0 auto;
  border:3px solid var(--border-gold); border-top-color:var(--gold);
  animation: mdSpinKf 0.7s linear infinite;
}

.md-back-btn {
  display:inline-flex; align-items:center; gap:6px;
  background:rgba(var(--gold-rgb),0.07); border:1.5px solid var(--border-gold);
  color:var(--gold); padding:9px 20px 9px 14px; border-radius:11px;
  font-weight:700; cursor:pointer; font-size:0.88rem; font-family:var(--ff-body);
  transition:background 0.18s, color 0.18s;
}
.md-back-btn:hover { background:rgba(var(--gold-rgb),0.15); }

.md-filter-wrap { margin-bottom: 24px; display: flex; flex-direction: column; gap: 8px; }
.md-filter-label {
  font-size: 0.8rem; font-weight: 700; color: var(--text-secondary);
  text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--ff-body);
}
.md-select-container { position: relative; max-width: 320px; }
.md-select {
  width: 100%; appearance: none; -webkit-appearance: none;
  padding: 12px 40px 12px 16px; border-radius: 12px;
  background: var(--bg-surface-2); border: 1.5px solid var(--border-gold);
  color: var(--text-primary); font-size: 0.95rem; font-family: var(--ff-body);
  outline: none; cursor: pointer; transition: all 0.2s ease;
}
.md-select:focus { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(var(--gold-rgb), 0.1); }
.md-select-icon {
  position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
  pointer-events: none; color: var(--gold);
}

.md-card {
  background: var(--card-bg);
  backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px);
  border-radius:22px; border:1.5px solid var(--border-gold);
  padding:clamp(20px,4vw,34px); margin-bottom:24px;
  box-shadow:var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
  transition: background-color 0.3s ease, border-color 0.3s ease;
}

.md-member-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 20px; }
.md-avatar {
  width: 56px; height: 56px; border-radius: 16px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--gold) 0%, #7a5520 100%);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.5rem; font-weight: 800; color: #fff;
  font-family: var(--ff-body); box-shadow: 0 4px 14px rgba(var(--gold-rgb), 0.3);
}
.md-member-name {
  font-size: clamp(1.15rem,2.5vw,1.45rem); font-weight: 800;
  color: var(--text-primary); font-family: var(--ff-body);
  letter-spacing: -0.02em; margin-bottom: 10px; line-height: 1.2;
}
.md-member-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.md-meta-chip {
  display: inline-flex; align-items: center; gap: 4px;
  background: var(--bg-surface-2); border: 1px solid var(--border-gold);
  border-radius: 8px; padding: 4px 10px;
  font-size: 0.8rem; font-weight: 600; color: var(--text-secondary);
  font-family: var(--ff-body); white-space: nowrap;
}
.md-scheme-thumb-wrap { display: flex; flex-direction: column; align-items: center; gap: 5px; flex-shrink: 0; }
.md-scheme-thumb {
  width: 54px; height: 54px; border-radius: 13px; object-fit: cover;
  border: 1.5px solid var(--border-gold); box-shadow: 0 3px 12px rgba(0,0,0,0.3);
}
.md-scheme-thumb-label {
  font-size: 0.62rem; font-weight: 700; color: var(--gold); font-family: var(--ff-body);
  text-align: center; max-width: 64px; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; letter-spacing: 0.02em;
  background: rgba(var(--gold-rgb),0.1); border: 1px solid var(--border-gold);
  border-radius: 6px; padding: 2px 6px;
}
.md-scheme-pill {
  display: inline-block; font-size: 0.88rem; font-weight: 700;
  color: var(--gold); font-family: var(--ff-body);
  background: rgba(var(--gold-rgb),0.09); border: 1.5px solid var(--border-gold);
  border-radius: 10px; padding: 6px 16px; margin-bottom: 20px;
}

.md-subagent-row {
  display: flex; flex-wrap: wrap; gap: 6px;
  margin-bottom: 16px; padding: 10px 14px;
  background: var(--bg-surface-2); border: 1px solid var(--border-gold);
  border-radius: 10px;
}

.md-stats-row {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 12px; margin-bottom: 24px;
}

.md-stat {
  position: relative; background: var(--bg-surface-2);
  border: 1px solid var(--border-gold); border-radius: 14px; padding: 18px 14px;
  text-align: center; display: flex; flex-direction: column; align-items: center; gap: 5px;
}
.md-stat-num { font-size: 1.65rem; font-weight: 800; line-height: 1; font-family: var(--ff-body); }
.md-stat-lbl {
  font-size: 0.7rem; font-weight: 700; color: var(--text-muted);
  text-transform: uppercase; letter-spacing: 0.06em; font-family: var(--ff-body);
}

.md-section-title {
  font-size: 0.92rem; font-weight: 700; color: var(--text-primary);
  font-family: var(--ff-body); margin-bottom: 10px;
}

.md-table-wrap { border-radius: 14px; border: 1.5px solid var(--border-gold); overflow: hidden; }
.md-table { width: 100%; border-collapse: collapse; min-width: 320px; font-family: var(--ff-body); }
.md-table thead tr { background: var(--bg-surface-2); border-bottom: 2px solid var(--border-gold); }
.md-table th {
  padding: 11px 16px; text-align: left; font-size: 0.7rem; font-weight: 700;
  color: var(--gold); text-transform: uppercase; letter-spacing: 0.08em;
}
.md-table tbody tr { border-bottom: 1px solid var(--border-gold); transition: background 0.12s; }
.md-table tbody tr:last-child { border-bottom: none; }
.md-table tbody tr:hover { background: rgba(var(--gold-rgb),0.05); }
.md-tr-win { background: rgba(var(--gold-rgb),0.10) !important; }
.md-td-draw { padding: 13px 16px; }
.md-draw-num {
  display: inline-flex; align-items: center;
  font-weight: 700; color: var(--text-secondary); font-size: 0.9rem; font-family: var(--ff-body);
}
.md-draw-win {
  display: inline-flex; align-items: center; gap: 7px;
  font-weight: 800; color: var(--gold); font-size: 0.9rem; font-family: var(--ff-body);
}
.md-td-amt { padding: 13px 16px; font-weight: 700; color: var(--text-primary); font-size: 0.9rem; }

.md-td-pay { padding: 8px 14px; white-space: nowrap; }
.md-pay-btn {
  display: inline-flex; align-items: center; gap: 6px;
  background: linear-gradient(135deg, #16a34a, #15803d);
  border: none; border-radius: 9px; padding: 7px 14px;
  color: #fff; font-size: 0.78rem; font-weight: 700;
  font-family: var(--ff-body); cursor: pointer; letter-spacing: 0.02em;
  box-shadow: 0 3px 10px rgba(22,163,74,0.3);
  transition: transform 0.14s ease, box-shadow 0.14s ease, opacity 0.14s;
}
.md-pay-btn:hover:not(:disabled) {
  transform: translateY(-2px); box-shadow: 0 6px 18px rgba(22,163,74,0.4);
}
.md-pay-btn:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }

.md-btn-receipt {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  box-shadow: 0 3px 10px rgba(245,158,11,0.3);
}
.md-btn-receipt:hover:not(:disabled) {
  box-shadow: 0 6px 18px rgba(245,158,11,0.4);
}

.md-badge {
  display: inline-block; padding: 4px 14px; border-radius: 20px;
  font-size: 0.72rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.04em; font-family: var(--ff-body);
}
.md-badge--paid    { background: #d4edda; color: #155724; }
.md-badge--pending { background: #fff3cd; color: #856404; }

@media (max-width:600px) {
  .md-table { min-width: 300px; }
  .md-table th, .md-td-draw, .md-td-amt { padding: 9px 10px; }
  .md-td-pay { padding: 6px 8px; }
  .md-pay-btn { font-size: 0.72rem; padding: 6px 10px; }
  .md-member-meta { gap: 5px; }
  .md-avatar { width: 46px; height: 46px; font-size: 1.2rem; border-radius: 12px; }
}
`,Ro={send:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("line",{x1:"22",y1:"2",x2:"11",y2:"13"}),u.jsx("polygon",{points:"22 2 15 22 11 13 2 9 22 2"})]}),success:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M22 11.08V12a10 10 0 1 1-5.93-9.14"}),u.jsx("polyline",{points:"22 4 12 14.01 9 11.01"})]}),alert:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"}),u.jsx("line",{x1:"12",y1:"9",x2:"12",y2:"13"}),u.jsx("line",{x1:"12",y1:"17",x2:"12.01",y2:"17"})]}),info:u.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"12",cy:"12",r:"10"}),u.jsx("line",{x1:"12",y1:"16",x2:"12",y2:"12"}),u.jsx("line",{x1:"12",y1:"8",x2:"12.01",y2:"8"})]})};function iC(){const{t:e,lang:t}=Ze(),[n,r]=b.useState(""),[i,o]=b.useState(""),[s,a]=b.useState(""),[l,c]=b.useState(""),[d,f]=b.useState(""),[p,v]=b.useState(""),[w,x]=b.useState("info"),[y,h]=b.useState(!1),m=async()=>{var g,k;if(!n.trim()){v(t==="gu"?"નામ જરૂરી છે":"Name is required"),x("error");return}if(!d||d.length<10){v(t==="gu"?"સાચો મોબાઇલ નંબર દાખલ કરો":"Invalid mobile number"),x("error");return}if(!i.trim()||!s.trim()||!l.trim()){v(t==="gu"?"બધી વિગતો ભરો":"Please fill all location details"),x("error");return}h(!0),v("");try{const j={name:n,mobile:d,gam:i,taluka:s,district:l};await ct.post("/agent-requests",j),x("success"),v(t==="gu"?"તમારી અરજી સફળતાપૂર્વક મોકલાઈ ગઈ છે!":"Your application has been sent successfully!"),r(""),o(""),a(""),c(""),f("")}catch(j){x("error"),v(((k=(g=j.response)==null?void 0:g.data)==null?void 0:k.message)||(j==null?void 0:j.message)||(t==="gu"?"કોઈ ભૂલ થઈ છે":"Something went wrong"))}finally{h(!1)}};return u.jsxs("div",{className:"agent-page",children:[u.jsx("style",{children:`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

        .agent-page {
          min-height: 100vh;
          padding: clamp(80px, 12vh, 120px) 0 clamp(40px, 8vh, 80px);
          background: var(--bg-page);
          color: var(--text-primary);
          font-family: var(--ff-body);
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .agent-page .container {
          max-width: 760px;
          margin: 0 auto;
          padding: 0 clamp(16px, 4vw, 32px);
        }

        .agent-page .card-wrapper {
          position: relative;
          background: var(--card-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1.5px solid var(--border-gold);
          border-radius: var(--radius-lg);
          padding: clamp(28px, 5vw, 44px);
          box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          overflow: visible;
        }

        .agent-page .card-wrapper:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
          border-color: rgba(var(--gold-rgb), 0.5);
        }

        .agent-page .card-wrapper .glow-layer {
          position: absolute;
          inset: 0;
          border-radius: var(--radius-lg);
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(130px circle at var(--mx, 50%) var(--my, 50%), rgba(var(--gold-rgb), 0.12) 0%, transparent 70%);
          opacity: var(--glow-opacity, 0);
          transition: opacity 0.3s ease;
        }

        .agent-page .card-wrapper > *:not(.glow-layer) {
          position: relative;
          z-index: 1;
        }

        .agent-page .header {
          text-align: center;
          margin-bottom: clamp(24px, 4vw, 32px);
        }

        .agent-page .header .tag-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 16px;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-gold);
          border-radius: var(--radius-pill);
          font-size: 11px;
          font-weight: 700;
          color: var(--gold);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 14px;
          box-shadow: var(--shadow-sm);
        }

        .agent-page .header .tag-badge .pulse {
          width: 7px;
          height: 7px;
          background: var(--green);
          border-radius: 50%;
          flex-shrink: 0;
          animation: pulseAnim 2s ease-in-out infinite;
        }

        @keyframes pulseAnim {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .agent-page .header .divider {
          width: 40px;
          height: 3px;
          background: var(--gold);
          border-radius: 2px;
          margin: 0 auto 16px;
        }

        .agent-page .header h1 {
          font-family: var(--ff-display);
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px;
          line-height: 1.2;
        }

        .agent-page .form-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .agent-page .form-content .field-full { grid-column: 1 / -1; }
        .agent-page .form-content .btn-row   { grid-column: 1 / -1; }

        .agent-page .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .agent-page .field label {
          font-size: clamp(0.75rem, 1.8vw, 0.85rem);
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 2px;
        }

        .agent-page input {
          width: 100%;
          padding: clamp(12px, 2.5vw, 14px) clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          background: var(--input-bg);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid var(--border-gold);
          color: var(--text-primary);
          font-size: clamp(0.9rem, 2vw, 1rem);
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
          appearance: none;
          -webkit-appearance: none;
        }

        .agent-page input:focus {
          border-color: var(--gold);
          background: var(--bg-surface);
          box-shadow: 0 0 0 3px rgba(var(--gold-rgb), 0.08);
        }

        .agent-page input::placeholder { color: var(--text-muted); }

        .agent-page .btn-primary {
          width: 100%;
          padding: clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          border: none;
          background: linear-gradient(135deg, var(--gold), #8a6a2a);
          color: #fff;
          font-size: clamp(0.95rem, 2.2vw, 1.05rem);
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 20px rgba(var(--gold-rgb), 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
        }

        .agent-page .btn-primary svg { width: 18px; height: 18px; }

        .agent-page .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(var(--gold-rgb), 0.35);
        }

        .agent-page .btn-primary:active:not(:disabled) { transform: translateY(0); }
        .agent-page .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

        .agent-page .btn-primary .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .agent-page .msg-box {
          margin-top: clamp(16px, 3vw, 20px);
          padding: clamp(14px, 3vw, 16px) clamp(16px, 3vw, 20px);
          border-radius: var(--radius-md);
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: clamp(0.85rem, 2vw, 0.95rem);
          line-height: 1.5;
          animation: msgIn 0.3s ease;
        }

        @keyframes msgIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .agent-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }
        .agent-page .msg-box.error   { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
        .agent-page .msg-box.success { background: rgba(46,213,115,0.08); border: 1px solid rgba(46,213,115,0.2); color: var(--green); }
        .agent-page .msg-box.info    { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

        @media (max-width: 600px) {
          .agent-page .form-content { grid-template-columns: 1fr; }
        }
      `}),u.jsx("div",{className:"container",children:u.jsxs("div",{className:"card-wrapper",onMouseMove:g=>{const k=g.currentTarget,j=k.getBoundingClientRect();k.style.setProperty("--mx",`${(g.clientX-j.left)/j.width*100}%`),k.style.setProperty("--my",`${(g.clientY-j.top)/j.height*100}%`),k.style.setProperty("--glow-opacity","1")},onMouseLeave:g=>g.currentTarget.style.setProperty("--glow-opacity","0"),children:[u.jsx("div",{className:"glow-layer"}),u.jsxs("div",{className:"header",children:[u.jsxs("div",{className:"tag-badge",children:[u.jsx("span",{className:"pulse"}),t==="gu"?"નવા એજન્ટ":"New Agent"]}),u.jsx("div",{className:"divider"}),u.jsx("h1",{children:t==="gu"?"એજન્ટ તરીકે જોડાઓ":"Become an Agent"})]}),u.jsxs("div",{className:"form-content",children:[u.jsxs("div",{className:"field field-full",children:[u.jsx("label",{children:t==="gu"?"નામ":"Name"}),u.jsx("input",{type:"text",placeholder:t==="gu"?"તમારું પૂરું નામ":"Enter your full name",value:n,onChange:g=>r(g.target.value)})]}),u.jsxs("div",{className:"field",children:[u.jsx("label",{children:t==="gu"?"મોબાઇલ નંબર":"Mobile Number"}),u.jsx("input",{type:"tel",inputMode:"numeric",placeholder:"10 digit mobile",value:d,onChange:g=>{const k=g.target.value.replace(/\D/g,"");k.length<=10&&f(k)},maxLength:10})]}),u.jsxs("div",{className:"field",children:[u.jsx("label",{children:t==="gu"?"ગામ":"Village"}),u.jsx("input",{type:"text",placeholder:t==="gu"?"ગામનું નામ":"Enter village name",value:i,onChange:g=>o(g.target.value)})]}),u.jsxs("div",{className:"field",children:[u.jsx("label",{children:t==="gu"?"તાલુકો":"Taluka"}),u.jsx("input",{type:"text",placeholder:t==="gu"?"તાલુકો":"Enter taluka",value:s,onChange:g=>a(g.target.value)})]}),u.jsxs("div",{className:"field",children:[u.jsx("label",{children:t==="gu"?"જિલ્લો":"District"}),u.jsx("input",{type:"text",placeholder:t==="gu"?"જિલ્લો":"Enter district",value:l,onChange:g=>c(g.target.value)})]}),u.jsx("div",{className:"btn-row",children:u.jsx("button",{className:"btn-primary",onClick:m,disabled:y,children:y?u.jsxs(u.Fragment,{children:[u.jsx("span",{className:"spinner"}),t==="gu"?"મોકલાઈ રહ્યું છે...":"Sending..."]}):u.jsxs(u.Fragment,{children:[Ro.send,t==="gu"?"અરજી કરો":"Apply Now"]})})})]}),p&&u.jsxs("div",{className:`msg-box ${w}`,children:[w==="error"&&Ro.alert,w==="success"&&Ro.success,w==="info"&&Ro.info,u.jsx("span",{children:p})]})]})})]})}function oC(){const e=vn(),t=(n,r)=>{if(r){const i=new URLSearchParams;Object.entries(r).forEach(([o,s])=>{i.append(o,String(s))}),e(`${n}?${i.toString()}`)}else e(n)};return u.jsxs(fw,{children:[u.jsx(bt,{path:"/",element:u.jsx(LE,{onNavigate:t})}),u.jsx(bt,{path:"/schemes",element:u.jsx(_E,{onNavigate:t})}),u.jsx(bt,{path:"/results",element:u.jsx(vh,{})}),u.jsx(bt,{path:"/winners",element:u.jsx(WE,{})}),u.jsx(bt,{path:"/member-info",element:u.jsx(vh,{})}),u.jsx(bt,{path:"/member-details",element:u.jsx(rC,{})}),u.jsx(bt,{path:"/contact",element:u.jsx(zE,{})}),u.jsx(bt,{path:"/agent",element:u.jsx(iC,{})})," ",u.jsx(bt,{path:"*",element:u.jsx(sC,{})})]})}function sC(){const e=vn();return u.jsxs("div",{className:"not-found-page",children:[u.jsx("style",{children:`
                @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap');

                .not-found-page {
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    background: #ffffff;
                    font-family: 'Nunito', system-ui, sans-serif;
                    padding: 2rem;
                    text-align: center;
                    box-sizing: border-box;
                }

                .error-row {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.25rem;
                    margin-bottom: 2.5rem;
                    position: relative;
                }

                .big-4 {
                    font-size: 14rem;
                    font-weight: 800;
                    color: #a8e6cf;
                    line-height: 0.85;
                    letter-spacing: -0.04em;
                    text-shadow:
                        1px 1px 0 #8dd7b5,
                        2px 2px 0 #8dd7b5,
                        3px 3px 0 #8dd7b5,
                        4px 4px 0 #8dd7b5,
                        5px 5px 0 #8dd7b5,
                        6px 6px 0 #7bc8a4;
                    user-select: none;
                    position: relative;
                    z-index: 1;
                }

                .donut-wrapper {
                    position: relative;
                    width: 200px;
                    height: 200px;
                    flex-shrink: 0;
                    z-index: 2;
                    margin: 0 -10px;
                }

                .donut-body {
                    position: absolute;
                    inset: 0;
                    border-radius: 50%;
                    background: #f8c3c3;
                    box-shadow: inset 0 -6px 15px rgba(0,0,0,0.06);
                    overflow: visible;
                }

                .icing-layer {
                    position: absolute;
                    top: 5px;
                    left: 5px;
                    right: 5px;
                    height: 72%;
                    border-radius: 50% 50% 45% 45% / 60% 60% 40% 40%;
                    background: #5d4037;
                    z-index: 2;
                }

                .icing-drip {
                    position: absolute;
                    background: #5d4037;
                    border-radius: 0 0 12px 12px;
                    z-index: 2;
                }

                .drip-1 { 
                    top: 65%; 
                    left: 18%; 
                    width: 18px; 
                    height: 35px; 
                    border-radius: 0 0 50% 50%;
                }
                .drip-2 { 
                    top: 68%; 
                    left: 38%; 
                    width: 14px; 
                    height: 28px; 
                    border-radius: 0 0 50% 50%;
                }
                .drip-3 { 
                    top: 66%; 
                    left: 55%; 
                    width: 16px; 
                    height: 32px; 
                    border-radius: 0 0 50% 50%;
                }
                .drip-4 { 
                    top: 64%; 
                    right: 15%; 
                    width: 20px; 
                    height: 38px; 
                    border-radius: 0 0 50% 50%;
                }

                .hole {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -45%);
                    width: 65px;
                    height: 65px;
                    border-radius: 50%;
                    background: #ffffff;
                    z-index: 3;
                    box-shadow: inset 0 2px 4px rgba(0,0,0,0.04);
                }

                .bite {
                    position: absolute;
                    top: -8px;
                    right: -6px;
                    width: 70px;
                    height: 70px;
                    border-radius: 50%;
                    background: #ffffff;
                    z-index: 5;
                }

                .bite::before {
                    content: '';
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: #ffffff;
                }

                .bite::after {
                    content: '';
                    position: absolute;
                    top: 45px;
                    right: 8px;
                    width: 35px;
                    height: 35px;
                    border-radius: 50%;
                    background: #ffffff;
                }

                .crumb {
                    position: absolute;
                    border-radius: 50%;
                    z-index: 6;
                }

                .crumb-1 { top: -5px; right: -35px; width: 7px; height: 7px; background: #5d4037; }
                .crumb-2 { top: 10px; right: -45px; width: 5px; height: 5px; background: #f8c3c3; }
                .crumb-3 { top: -15px; right: -20px; width: 6px; height: 6px; background: #ffffff; }
                .crumb-4 { top: 25px; right: -40px; width: 4px; height: 4px; background: #5d4037; }
                .crumb-5 { top: 0px; right: -55px; width: 5px; height: 5px; background: #f8c3c3; }

                .sprinkle {
                    position: absolute;
                    width: 12px;
                    height: 5px;
                    border-radius: 3px;
                    z-index: 4;
                }

                .sp-1 { top: 20%; left: 25%; background: #b2dfdb; transform: rotate(35deg); }
                .sp-2 { top: 15%; left: 50%; background: #ffffff; transform: rotate(-10deg); }
                .sp-3 { top: 22%; right: 25%; background: #f8bbd0; transform: rotate(45deg); }
                .sp-4 { top: 35%; left: 18%; background: #ffffff; transform: rotate(5deg); }
                .sp-5 { top: 32%; left: 45%; background: #f8bbd0; transform: rotate(-30deg); }
                .sp-6 { top: 38%; right: 22%; background: #b2dfdb; transform: rotate(60deg); }
                .sp-7 { top: 28%; left: 70%; background: #ffffff; transform: rotate(20deg); }
                .sp-8 { top: 45%; left: 30%; background: #f8bbd0; transform: rotate(-45deg); }

                .face {
                    position: absolute;
                    bottom: 22%;
                    left: 50%;
                    transform: translateX(-50%);
                    z-index: 4;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 5px;
                }

                .eyes {
                    display: flex;
                    gap: 20px;
                }

                .eye {
                    width: 8px;
                    height: 8px;
                    background: #2d2d2d;
                    border-radius: 50%;
                }

                .mouth {
                    width: 12px;
                    height: 4px;
                    border-bottom: 2.5px solid #2d2d2d;
                    border-radius: 0 0 50% 50%;
                }

                .cheeks {
                    position: absolute;
                    bottom: 18%;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 90px;
                    display: flex;
                    justify-content: space-between;
                    z-index: 4;
                }

                .cheek {
                    width: 12px;
                    height: 8px;
                    background: rgba(255, 130, 130, 0.3);
                    border-radius: 50%;
                }

                .title {
                    font-size: 2.4rem;
                    font-weight: 700;
                    color: #2d2d2d;
                    margin: 0 0 0.8rem 0;
                }

                .subtitle {
                    font-size: 1.1rem;
                    color: #a8a8a8;
                    max-width: 500px;
                    line-height: 1.6;
                    margin: 0 0 2.5rem 0;
                }

                .btn-home {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    padding: 18px 40px;
                    border-radius: 50px;
                    border: none;
                    background: #ffccbc;
                    color: #ffffff;
                    font-size: 1.15rem;
                    font-weight: 700;
                    cursor: pointer;
                    font-family: inherit;
                    box-shadow:
                        0 5px 0 #e6b8a8,
                        0 8px 25px rgba(255, 204, 188, 0.35);
                    transition: all 0.15s ease;
                }

                .btn-home:hover {
                    transform: translateY(-2px);
                    box-shadow:
                        0 7px 0 #e6b8a8,
                        0 12px 30px rgba(255, 204, 188, 0.45);
                }

                .btn-home:active {
                    transform: translateY(5px);
                    box-shadow:
                        0 0 0 #e6b8a8,
                        0 3px 10px rgba(255, 204, 188, 0.25);
                }

                @media (max-width: 640px) {
                    .big-4 { font-size: 8rem; }
                    .donut-wrapper { width: 130px; height: 130px; margin: 0 -5px; }
                    .hole { width: 42px; height: 42px; }
                    .bite { width: 45px; height: 45px; top: -5px; right: -3px; }
                    .bite::before { width: 32px; height: 32px; top: 12px; right: 12px; }
                    .bite::after { width: 22px; height: 22px; top: 28px; right: 5px; }
                    .icing-drip { height: 20px !important; }
                    .title { font-size: 1.7rem; }
                    .subtitle { font-size: 0.95rem; }
                    .btn-home { padding: 15px 30px; font-size: 1rem; }
                }
            `}),u.jsxs("div",{className:"error-row",children:[u.jsx("span",{className:"big-4",children:"4"}),u.jsx("div",{className:"donut-wrapper",children:u.jsxs("div",{className:"donut-body",children:[u.jsxs("div",{className:"icing-layer",children:[u.jsx("div",{className:"icing-drip drip-1"}),u.jsx("div",{className:"icing-drip drip-2"}),u.jsx("div",{className:"icing-drip drip-3"}),u.jsx("div",{className:"icing-drip drip-4"}),u.jsx("div",{className:"sprinkle sp-1"}),u.jsx("div",{className:"sprinkle sp-2"}),u.jsx("div",{className:"sprinkle sp-3"}),u.jsx("div",{className:"sprinkle sp-4"}),u.jsx("div",{className:"sprinkle sp-5"}),u.jsx("div",{className:"sprinkle sp-6"}),u.jsx("div",{className:"sprinkle sp-7"}),u.jsx("div",{className:"sprinkle sp-8"})]}),u.jsx("div",{className:"hole"}),u.jsx("div",{className:"bite"}),u.jsx("div",{className:"crumb crumb-1"}),u.jsx("div",{className:"crumb crumb-2"}),u.jsx("div",{className:"crumb crumb-3"}),u.jsx("div",{className:"crumb crumb-4"}),u.jsx("div",{className:"crumb crumb-5"}),u.jsxs("div",{className:"cheeks",children:[u.jsx("div",{className:"cheek"}),u.jsx("div",{className:"cheek"})]}),u.jsxs("div",{className:"face",children:[u.jsxs("div",{className:"eyes",children:[u.jsx("div",{className:"eye"}),u.jsx("div",{className:"eye"})]}),u.jsx("div",{className:"mouth"})]})]})}),u.jsx("span",{className:"big-4",children:"4"})]}),u.jsx("h1",{className:"title",children:"Oopsie! Something's missing..."}),u.jsx("p",{className:"subtitle",children:"It seems like we donut find what you searched. The page you were looking for doesn't exist, isn't available or was loading incorrectly."}),u.jsxs("button",{className:"btn-home",onClick:()=>e("/"),children:["Back To Home ",u.jsx("span",{style:{fontSize:"1.4rem",lineHeight:1},children:"›"})]})]})}const aC=()=>{const[e,t]=b.useState(".");return b.useEffect(()=>{const n=setInterval(()=>{t(r=>r.length>=3?".":r+".")},600);return()=>clearInterval(n)},[]),u.jsxs("div",{style:re.wrapper,children:[u.jsx("style",{children:`
        @keyframes spin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(0.8); opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .maint-card { animation: fadeUp 0.6s ease both; }
        .maint-card:nth-child(2) { animation-delay: 0.1s; }
        .maint-card:nth-child(3) { animation-delay: 0.2s; }
      `}),u.jsx("div",{style:re.gridBg}),u.jsxs("div",{style:re.container,children:[u.jsxs("div",{style:re.iconWrapper,className:"maint-card",children:[u.jsx("div",{style:re.pulseRing}),u.jsx("div",{style:re.iconCircle,children:u.jsxs("svg",{width:"48",height:"48",viewBox:"0 0 24 24",fill:"none",stroke:"#334155",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("path",{d:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z",opacity:"0.15",fill:"#334155"}),u.jsx("path",{d:"M12 8v4l3 3"}),u.jsx("circle",{cx:"12",cy:"12",r:"10"}),u.jsx("path",{d:"M12 6V4M12 20v-2M6 12H4M20 12h-2M7.05 7.05 5.636 5.636M18.364 18.364l-1.414-1.414M7.05 16.95l-1.414 1.414M18.364 5.636l-1.414 1.414"})]})})]}),u.jsxs("div",{style:re.textBlock,className:"maint-card",children:[u.jsx("h1",{style:re.heading,children:"Under Maintenance"}),u.jsxs("p",{style:re.subheading,children:["We're making improvements to serve you better",e]})]}),u.jsxs("div",{style:re.cardsRow,className:"maint-card",children:[u.jsxs("div",{style:re.infoCard,children:[u.jsx("div",{style:re.infoIcon,children:u.jsxs("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"#475569",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("circle",{cx:"12",cy:"12",r:"10"}),u.jsx("line",{x1:"12",y1:"8",x2:"12",y2:"12"}),u.jsx("line",{x1:"12",y1:"16",x2:"12.01",y2:"16"})]})}),u.jsxs("div",{children:[u.jsx("p",{style:re.infoLabel,children:"Status"}),u.jsx("p",{style:re.infoValue,children:"Scheduled maintenance"})]})]}),u.jsxs("div",{style:re.infoCard,children:[u.jsx("div",{style:re.infoIcon,children:u.jsxs("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"#475569",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[u.jsx("rect",{x:"3",y:"4",width:"18",height:"18",rx:"2",ry:"2"}),u.jsx("line",{x1:"16",y1:"2",x2:"16",y2:"6"}),u.jsx("line",{x1:"8",y1:"2",x2:"8",y2:"6"}),u.jsx("line",{x1:"3",y1:"10",x2:"21",y2:"10"})]})}),u.jsxs("div",{children:[u.jsx("p",{style:re.infoLabel,children:"Expected"}),u.jsx("p",{style:re.infoValue,children:"Back shortly"})]})]})]}),u.jsxs("div",{style:re.progressWrapper,className:"maint-card",children:[u.jsx("div",{style:re.progressBar,children:u.jsx("div",{style:re.progressFill})}),u.jsx("p",{style:re.progressText,children:"System update in progress"})]}),u.jsx("p",{style:re.footer,className:"maint-card",children:"We apologize for the inconvenience. Please check back soon."})]})]})},re={wrapper:{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg, #f0ede8 0%, #e8e3db 50%, #f7f5f0 100%)",fontFamily:"'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",position:"relative",overflow:"hidden"},gridBg:{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(71,85,105,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(71,85,105,0.06) 1px, transparent 1px)",backgroundSize:"48px 48px",pointerEvents:"none"},container:{position:"relative",zIndex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:"28px",padding:"48px 24px",maxWidth:"480px",width:"100%",textAlign:"center"},iconWrapper:{position:"relative",width:"96px",height:"96px",display:"flex",alignItems:"center",justifyContent:"center"},pulseRing:{position:"absolute",inset:0,borderRadius:"50%",border:"2px solid rgba(71,85,105,0.3)",animation:"pulse-ring 2s ease-out infinite"},iconCircle:{width:"80px",height:"80px",borderRadius:"50%",background:"#ffffff",border:"1.5px solid #e2ddd6",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 20px rgba(51,65,85,0.1)"},textBlock:{display:"flex",flexDirection:"column",gap:"10px"},heading:{fontSize:"36px",fontWeight:700,color:"#1e293b",margin:0,letterSpacing:"-0.5px",lineHeight:1.1},subheading:{fontSize:"16px",color:"#64748b",margin:0,lineHeight:1.6,minWidth:"280px"},cardsRow:{display:"flex",gap:"14px",flexWrap:"wrap",justifyContent:"center",width:"100%"},infoCard:{flex:"1 1 160px",background:"#ffffff",border:"1px solid #e8e3db",borderRadius:"12px",padding:"16px 20px",display:"flex",alignItems:"center",gap:"12px",textAlign:"left",boxShadow:"0 1px 6px rgba(51,65,85,0.06)"},infoIcon:{width:"36px",height:"36px",borderRadius:"8px",background:"#f7f5f0",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0},infoLabel:{fontSize:"11px",fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",color:"#94a3b8",margin:"0 0 2px"},infoValue:{fontSize:"13px",fontWeight:500,color:"#334155",margin:0},progressWrapper:{width:"100%",display:"flex",flexDirection:"column",gap:"10px",alignItems:"center"},progressBar:{width:"100%",height:"4px",background:"#e2ddd6",borderRadius:"4px",overflow:"hidden"},progressFill:{height:"100%",width:"65%",background:"linear-gradient(90deg, #475569, #94a3b8)",borderRadius:"4px",animation:"none"},progressText:{fontSize:"12px",color:"#94a3b8",margin:0},footer:{fontSize:"13px",color:"#94a3b8",margin:0,lineHeight:1.6}};function lC(){const[e,t]=b.useState(!1);return b.useEffect(()=>{ce.get("https://api.snhighwayfoodmall.in/api/public/maintenance-status").then(r=>{var i;(i=r.data)!=null&&i.maintenance&&t(!0)}).catch(r=>{console.error("Maintenance Check Error:",r)})},[]),e?u.jsx(aC,{}):u.jsx(Ew,{children:u.jsx(g2,{children:u.jsx(sE,{children:u.jsx(oC,{})})})})}Za.createRoot(document.getElementById("root")).render(u.jsx(Th.StrictMode,{children:u.jsx(ww,{children:u.jsx(lC,{})})}));
