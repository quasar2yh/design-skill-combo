/* three.js r188 (MIT) is bundled in this file, see licenses/ */
var sh=0,$l=1,rh=2;var xr=1,ah=2,Os=3,_n=0,Fe=1,hn=2,ss=0,Bs=1,Jl=2,Kl=3,jl=4,rs=5;var xi=100,oh=101,lh=102,ch=103,uh=104,hh=200,ei=201,fh=202,dh=203,Ql=204,tc=205,ph=206,mh=207,gh=208,xh=209,vh=210,_h=211,yh=212,Mh=213,Sh=214,ya=0,Ma=1,Sa=2,As=3,ba=4,Ea=5,wa=6,Ta=7,ec=0,bh=1,Eh=2,Ln=0,nc=1,ic=2,sc=3,rc=4,ac=5,oc=6,lc=7;var cc=300,vi=301,Fi=302,vr=303,_r=304,pi=1e3,He=1001,Aa=1002,le=1003,Ka=1004;var uc=1005;var me=1006,wh=1007;var Ke=1008;var je=1009,hc=1010,fc=1011,zs=1012,ja=1013,rn=1014,fn=1015,Xe=1016,Qa=1017,to=1018,as=1020,dc=35902,pc=35899,mc=1021,gc=1022,an=1023,Pn=1026,ni=1027,eo=1028,no=1029,Oi=1030,io=1031;var so=1033,yr=33776,Mr=33777,Sr=33778,br=33779,ro=35840,ao=35841,oo=35842,lo=35843,co=36196,uo=37492,ho=37496,fo=37488,po=37489,Er=37490,mo=37491,go=37808,xo=37809,vo=37810,_o=37811,yo=37812,Mo=37813,So=37814,bo=37815,Eo=37816,wo=37817,To=37818,Ao=37819,Ro=37820,Co=37821,Po=36492,Io=36494,Lo=36495,Do=36283,No=36284,wr=36285,Uo=36286;var tr=2300,Ra=2301,va=2302,zl=2303,kl=2400,Hl=2401,Vl=2402;var Th=3200;var xc=0,Ah=1,yn="",We="srgb",Ji="srgb-linear",er="linear",oe="srgb";var _a=7680;var Rh=519,Ch=512,Ph=513,Ih=514,os=515,Lh=516,Dh=517,vc=518,_c=519,Nh=35044,yc=35048;var Ce="300 es",Cn=2e3,nr=2001;function hd(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var fd={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(fd.Float16Array=Float16Array);function dd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ir(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Uh(){let i=ir("canvas");return i.style.display="block",i}var Au={},Rs=null;function Mc(...i){let t="THREE."+i.shift();Rs?Rs("log",t,...i):console.log(t,...i)}function Fh(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ht(...i){i=Fh(i);let t="THREE."+i.shift();if(Rs)Rs("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Ot(...i){i=Fh(i);let t="THREE."+i.shift();if(Rs)Rs("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function jn(...i){let t=i.join(" ");t in Au||(Au[t]=!0,Ht(...i))}function Oh(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Bh={[ya]:ya,[Sa]:wa,[ba]:ba,[As]:Ea,[Ma]:Ma,[wa]:Sa,[Ta]:Ta,[Ea]:As},Qn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},$e=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var gl=Math.PI/180,Ca=180/Math.PI;function Tr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return($e[i&255]+$e[i>>8&255]+$e[i>>16&255]+$e[i>>24&255]+"-"+$e[t&255]+$e[t>>8&255]+"-"+$e[t>>16&15|64]+$e[t>>24&255]+"-"+$e[e&63|128]+$e[e>>8&255]+"-"+$e[e>>16&255]+$e[e>>24&255]+$e[n&255]+$e[n>>8&255]+$e[n>>16&255]+$e[n>>24&255]).toLowerCase()}function te(i,t,e){return Math.max(t,Math.min(e,i))}function pd(i,t){return(i%t+t)%t}function xl(i,t,e){return(1-e)*i+e*t}function Fo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Sc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function md(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Sc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function gd(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Sc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Ac=class Ac{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Ac.prototype.isVector2=!0;var Pt=Ac,cn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let u=n[s+0],c=n[s+1],l=n[s+2],f=n[s+3],h=r[a+0],d=r[a+1],p=r[a+2],x=r[a+3];if(f!==x||u!==h||c!==d||l!==p){let m=u*h+c*d+l*p+f*x;m<0&&(h=-h,d=-d,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){let _=Math.acos(m),S=Math.sin(_);g=Math.sin(g*_)/S,o=Math.sin(o*_)/S,u=u*g+h*o,c=c*g+d*o,l=l*g+p*o,f=f*g+x*o}else{u=u*g+h*o,c=c*g+d*o,l=l*g+p*o,f=f*g+x*o;let _=1/Math.sqrt(u*u+c*c+l*l+f*f);u*=_,c*=_,l*=_,f*=_}}t[e]=u,t[e+1]=c,t[e+2]=l,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],u=n[s+1],c=n[s+2],l=n[s+3],f=r[a],h=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+l*f+u*d-c*h,t[e+1]=u*p+l*h+c*f-o*d,t[e+2]=c*p+l*d+o*h-u*f,t[e+3]=l*p-o*f-u*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,u=Math.sin,c=o(n/2),l=o(s/2),f=o(r/2),h=u(n/2),d=u(s/2),p=u(r/2);switch(a){case"XYZ":this._x=h*l*f+c*d*p,this._y=c*d*f-h*l*p,this._z=c*l*p+h*d*f,this._w=c*l*f-h*d*p;break;case"YXZ":this._x=h*l*f+c*d*p,this._y=c*d*f-h*l*p,this._z=c*l*p-h*d*f,this._w=c*l*f+h*d*p;break;case"ZXY":this._x=h*l*f-c*d*p,this._y=c*d*f+h*l*p,this._z=c*l*p+h*d*f,this._w=c*l*f-h*d*p;break;case"ZYX":this._x=h*l*f-c*d*p,this._y=c*d*f+h*l*p,this._z=c*l*p-h*d*f,this._w=c*l*f+h*d*p;break;case"YZX":this._x=h*l*f+c*d*p,this._y=c*d*f+h*l*p,this._z=c*l*p-h*d*f,this._w=c*l*f-h*d*p;break;case"XZY":this._x=h*l*f-c*d*p,this._y=c*d*f-h*l*p,this._z=c*l*p+h*d*f,this._w=c*l*f+h*d*p;break;default:Ht("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],u=e[9],c=e[2],l=e[6],f=e[10],h=n+o+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(l-u)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(l-u)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(u+l)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(u+l)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(te(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,u=e._y,c=e._z,l=e._w;return this._x=n*l+a*o+s*c-r*u,this._y=s*l+a*u+r*o-n*c,this._z=r*l+a*c+n*u-s*o,this._w=a*l-n*o-s*u-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let u=1-e;if(o<.9995){let c=Math.acos(o),l=Math.sin(c);u=Math.sin(u*c)/l,e=Math.sin(e*c)/l,this._x=this._x*u+n*e,this._y=this._y*u+s*e,this._z=this._z*u+r*e,this._w=this._w*u+a*e,this._onChangeCallback()}else this._x=this._x*u+n*e,this._y=this._y*u+s*e,this._z=this._z*u+r*e,this._w=this._w*u+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Rc=class Rc{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ru.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ru.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,u=t.w,c=2*(a*s-o*n),l=2*(o*e-r*s),f=2*(r*n-a*e);return this.x=e+u*c+a*f-o*l,this.y=n+u*l+o*c-r*f,this.z=s+u*f+r*l-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,u=e.z;return this.x=s*u-r*o,this.y=r*a-n*u,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return vl.copy(this).projectOnVector(t),this.sub(vl)}reflect(t){return this.sub(vl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Rc.prototype.isVector3=!0;var k=Rc,vl=new k,Ru=new cn,Cc=class Cc{constructor(t,e,n,s,r,a,o,u,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,u,c)}set(t,e,n,s,r,a,o,u,c){let l=this.elements;return l[0]=t,l[1]=s,l[2]=o,l[3]=e,l[4]=r,l[5]=u,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],u=n[6],c=n[1],l=n[4],f=n[7],h=n[2],d=n[5],p=n[8],x=s[0],m=s[3],g=s[6],_=s[1],S=s[4],y=s[7],E=s[2],b=s[5],v=s[8];return r[0]=a*x+o*_+u*E,r[3]=a*m+o*S+u*b,r[6]=a*g+o*y+u*v,r[1]=c*x+l*_+f*E,r[4]=c*m+l*S+f*b,r[7]=c*g+l*y+f*v,r[2]=h*x+d*_+p*E,r[5]=h*m+d*S+p*b,r[8]=h*g+d*y+p*v,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],u=t[6],c=t[7],l=t[8];return e*a*l-e*o*c-n*r*l+n*o*u+s*r*c-s*a*u}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],u=t[6],c=t[7],l=t[8],f=l*a-o*c,h=o*u-l*r,d=c*r-a*u,p=e*f+n*h+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=f*x,t[1]=(s*c-l*n)*x,t[2]=(o*n-s*a)*x,t[3]=h*x,t[4]=(l*e-s*u)*x,t[5]=(s*r-o*e)*x,t[6]=d*x,t[7]=(n*u-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let u=Math.cos(r),c=Math.sin(r);return this.set(n*u,n*c,-n*(u*a+c*o)+a+t,-s*c,s*u,-s*(-c*a+u*o)+o+e,0,0,1),this}scale(t,e){return jn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(_l.makeScale(t,e)),this}rotate(t){return jn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(_l.makeRotation(-t)),this}translate(t,e){return jn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(_l.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Cc.prototype.isMatrix3=!0;var Bt=Cc,_l=new Bt,Cu=new Bt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pu=new Bt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function xd(){let i={enabled:!0,workingColorSpace:Ji,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===oe&&(s.r=di(s.r),s.g=di(s.g),s.b=di(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===oe&&(s.r=Ts(s.r),s.g=Ts(s.g),s.b=Ts(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===yn?er:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ji]:{primaries:t,whitePoint:n,transfer:er,toXYZ:Cu,fromXYZ:Pu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:We},outputColorSpaceConfig:{drawingBufferColorSpace:We}},[We]:{primaries:t,whitePoint:n,transfer:oe,toXYZ:Cu,fromXYZ:Pu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:We}}}),i}var Qt=xd();function di(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ts(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var fs,Pa=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{fs===void 0&&(fs=ir("canvas")),fs.width=t.width,fs.height=t.height;let s=fs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=fs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ir("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=di(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(di(e[n]/255)*255):e[n]=di(e[n]);return{data:e,width:t.width,height:t.height}}else return Ht("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},vd=0,Cs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:vd++}),this.uuid=Tr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(yl(s[a].image)):r.push(yl(s[a]))}else r=yl(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function yl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Pa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ht("Texture: Unable to serialize Texture."),{})}var _d=0,Ml=new k,nn=class i extends Qn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=He,s=He,r=me,a=Ke,o=an,u=je,c=i.DEFAULT_ANISOTROPY,l=yn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=Tr(),this.name="",this.source=new Cs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=u,this.offset=new Pt(0,0),this.repeat=new Pt(1,1),this.center=new Pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Bt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=l,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ml).x}get height(){return this.source.getSize(Ml).y}get depth(){return this.source.getSize(Ml).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ht(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ht(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==cc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case pi:t.x=t.x-Math.floor(t.x);break;case He:t.x=t.x<0?0:1;break;case Aa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case pi:t.y=t.y-Math.floor(t.y);break;case He:t.y=t.y<0?0:1;break;case Aa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null;nn.DEFAULT_MAPPING=cc;nn.DEFAULT_ANISOTROPY=1;var Pc=class Pc{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=te(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,u=t.elements,c=u[0],l=u[4],f=u[8],h=u[1],d=u[5],p=u[9],x=u[2],m=u[6],g=u[10];if(Math.abs(l-h)<.01&&Math.abs(f-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(l+h)<.1&&Math.abs(f+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,y=(d+1)/2,E=(g+1)/2,b=(l+h)/4,v=(f+x)/4,T=(p+m)/4;return S>y&&S>E?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=b/n,r=v/n):y>E?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=b/s,r=T/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=v/r,s=T/r),this.set(n,s,r,e),this}let _=Math.sqrt((m-p)*(m-p)+(f-x)*(f-x)+(h-l)*(h-l));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(f-x)/_,this.z=(h-l)/_,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this.w=te(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this.w=te(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Pc.prototype.isVector4=!0;var Jt=Pc,Ia=class extends Qn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:me,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Jt(0,0,t,e),this.scissorTest=!1,this.viewport=new Jt(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new nn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:me,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],u=o.images?o.images[0]:o.image;u.width=t,u.height=e,u.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=u.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Cs(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},qe=class extends Ia{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ki=class extends nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=le,this.minFilter=le,this.wrapR=He,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var mi=class extends nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=le,this.minFilter=le,this.wrapR=He,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Ja=class Ja{constructor(t,e,n,s,r,a,o,u,c,l,f,h,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,u,c,l,f,h,d,p,x,m)}set(t,e,n,s,r,a,o,u,c,l,f,h,d,p,x,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=u,g[2]=c,g[6]=l,g[10]=f,g[14]=h,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ja().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/ds.setFromMatrixColumn(t,0).length(),r=1/ds.setFromMatrixColumn(t,1).length(),a=1/ds.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),u=Math.cos(s),c=Math.sin(s),l=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let h=a*l,d=a*f,p=o*l,x=o*f;e[0]=u*l,e[4]=-u*f,e[8]=c,e[1]=d+p*c,e[5]=h-x*c,e[9]=-o*u,e[2]=x-h*c,e[6]=p+d*c,e[10]=a*u}else if(t.order==="YXZ"){let h=u*l,d=u*f,p=c*l,x=c*f;e[0]=h+x*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*l,e[9]=-o,e[2]=d*o-p,e[6]=x+h*o,e[10]=a*u}else if(t.order==="ZXY"){let h=u*l,d=u*f,p=c*l,x=c*f;e[0]=h-x*o,e[4]=-a*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*l,e[9]=x-h*o,e[2]=-a*c,e[6]=o,e[10]=a*u}else if(t.order==="ZYX"){let h=a*l,d=a*f,p=o*l,x=o*f;e[0]=u*l,e[4]=p*c-d,e[8]=h*c+x,e[1]=u*f,e[5]=x*c+h,e[9]=d*c-p,e[2]=-c,e[6]=o*u,e[10]=a*u}else if(t.order==="YZX"){let h=a*u,d=a*c,p=o*u,x=o*c;e[0]=u*l,e[4]=x-h*f,e[8]=p*f+d,e[1]=f,e[5]=a*l,e[9]=-o*l,e[2]=-c*l,e[6]=d*f+p,e[10]=h-x*f}else if(t.order==="XZY"){let h=a*u,d=a*c,p=o*u,x=o*c;e[0]=u*l,e[4]=-f,e[8]=c*l,e[1]=h*f+x,e[5]=a*l,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*l,e[10]=x*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(yd,t,Md)}lookAt(t,e,n){let s=this.elements;return gn.subVectors(t,e),gn.lengthSq()===0&&(gn.z=1),gn.normalize(),Ti.crossVectors(n,gn),Ti.lengthSq()===0&&(Math.abs(n.z)===1?gn.x+=1e-4:gn.z+=1e-4,gn.normalize(),Ti.crossVectors(n,gn)),Ti.normalize(),Vr.crossVectors(gn,Ti),s[0]=Ti.x,s[4]=Vr.x,s[8]=gn.x,s[1]=Ti.y,s[5]=Vr.y,s[9]=gn.y,s[2]=Ti.z,s[6]=Vr.z,s[10]=gn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],u=n[8],c=n[12],l=n[1],f=n[5],h=n[9],d=n[13],p=n[2],x=n[6],m=n[10],g=n[14],_=n[3],S=n[7],y=n[11],E=n[15],b=s[0],v=s[4],T=s[8],F=s[12],I=s[1],M=s[5],P=s[9],R=s[13],D=s[2],O=s[6],z=s[10],L=s[14],B=s[3],U=s[7],G=s[11],Z=s[15];return r[0]=a*b+o*I+u*D+c*B,r[4]=a*v+o*M+u*O+c*U,r[8]=a*T+o*P+u*z+c*G,r[12]=a*F+o*R+u*L+c*Z,r[1]=l*b+f*I+h*D+d*B,r[5]=l*v+f*M+h*O+d*U,r[9]=l*T+f*P+h*z+d*G,r[13]=l*F+f*R+h*L+d*Z,r[2]=p*b+x*I+m*D+g*B,r[6]=p*v+x*M+m*O+g*U,r[10]=p*T+x*P+m*z+g*G,r[14]=p*F+x*R+m*L+g*Z,r[3]=_*b+S*I+y*D+E*B,r[7]=_*v+S*M+y*O+E*U,r[11]=_*T+S*P+y*z+E*G,r[15]=_*F+S*R+y*L+E*Z,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],u=t[9],c=t[13],l=t[2],f=t[6],h=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],_=u*d-c*h,S=o*d-c*f,y=o*h-u*f,E=a*d-c*l,b=a*h-u*l,v=a*f-o*l;return e*(x*_-m*S+g*y)-n*(p*_-m*E+g*b)+s*(p*S-x*E+g*v)-r*(p*y-x*b+m*v)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],u=t[2],c=t[6],l=t[10];return e*(a*l-o*c)-n*(r*l-o*u)+s*(r*c-a*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],u=t[6],c=t[7],l=t[8],f=t[9],h=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],_=e*o-n*a,S=e*u-s*a,y=e*c-r*a,E=n*u-s*o,b=n*c-r*o,v=s*c-r*u,T=l*x-f*p,F=l*m-h*p,I=l*g-d*p,M=f*m-h*x,P=f*g-d*x,R=h*g-d*m,D=_*R-S*P+y*M+E*I-b*F+v*T;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/D;return t[0]=(o*R-u*P+c*M)*O,t[1]=(s*P-n*R-r*M)*O,t[2]=(x*v-m*b+g*E)*O,t[3]=(h*b-f*v-d*E)*O,t[4]=(u*I-a*R-c*F)*O,t[5]=(e*R-s*I+r*F)*O,t[6]=(m*y-p*v-g*S)*O,t[7]=(l*v-h*y+d*S)*O,t[8]=(a*P-o*I+c*T)*O,t[9]=(n*I-e*P-r*T)*O,t[10]=(p*b-x*y+g*_)*O,t[11]=(f*y-l*b-d*_)*O,t[12]=(o*F-a*M-u*T)*O,t[13]=(e*M-n*F+s*T)*O,t[14]=(x*S-p*E-m*_)*O,t[15]=(l*E-f*S+h*_)*O,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,u=t.z,c=r*a,l=r*o;return this.set(c*a+n,c*o-s*u,c*u+s*o,0,c*o+s*u,l*o+n,l*u-s*a,0,c*u-s*o,l*u+s*a,r*u*u+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,u=e._w,c=r+r,l=a+a,f=o+o,h=r*c,d=r*l,p=r*f,x=a*l,m=a*f,g=o*f,_=u*c,S=u*l,y=u*f,E=n.x,b=n.y,v=n.z;return s[0]=(1-(x+g))*E,s[1]=(d+y)*E,s[2]=(p-S)*E,s[3]=0,s[4]=(d-y)*b,s[5]=(1-(h+g))*b,s[6]=(m+_)*b,s[7]=0,s[8]=(p+S)*v,s[9]=(m-_)*v,s[10]=(1-(h+x))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=ds.set(s[0],s[1],s[2]).length(),o=ds.set(s[4],s[5],s[6]).length(),u=ds.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Bn.copy(this);let c=1/a,l=1/o,f=1/u;return Bn.elements[0]*=c,Bn.elements[1]*=c,Bn.elements[2]*=c,Bn.elements[4]*=l,Bn.elements[5]*=l,Bn.elements[6]*=l,Bn.elements[8]*=f,Bn.elements[9]*=f,Bn.elements[10]*=f,e.setFromRotationMatrix(Bn),n.x=a,n.y=o,n.z=u,this}makePerspective(t,e,n,s,r,a,o=Cn,u=!1){let c=this.elements,l=2*r/(e-t),f=2*r/(n-s),h=(e+t)/(e-t),d=(n+s)/(n-s),p,x;if(u)p=r/(a-r),x=a*r/(a-r);else if(o===Cn)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===nr)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Cn,u=!1){let c=this.elements,l=2/(e-t),f=2/(n-s),h=-(e+t)/(e-t),d=-(n+s)/(n-s),p,x;if(u)p=1/(a-r),x=a/(a-r);else if(o===Cn)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===nr)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Ja.prototype.isMatrix4=!0;var Dt=Ja,ds=new k,Bn=new Dt,yd=new k(0,0,0),Md=new k(1,1,1),Ti=new k,Vr=new k,gn=new k,Iu=new Dt,Lu=new cn,In=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],u=s[1],c=s[5],l=s[9],f=s[2],h=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(te(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-te(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(u,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(te(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(u,r));break;case"ZYX":this._y=Math.asin(-te(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(u,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(te(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-te(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-l,d),this._y=0);break;default:Ht("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Iu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Iu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Lu.setFromEuler(this),this.setFromQuaternion(Lu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};In.DEFAULT_ORDER="XYZ";var sr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Sd=0,Du=new k,ps=new cn,li=new Dt,Gr=new k,Ys=new k,bd=new k,Ed=new cn,Nu=new k(1,0,0),Uu=new k(0,1,0),Fu=new k(0,0,1),Ou={type:"added"},wd={type:"removed"},ms={type:"childadded",child:null},Sl={type:"childremoved",child:null},bl=!0,El=!0,Gn=class i extends Qn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sd++}),this.uuid=Tr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new k,e=new In,n=new cn,s=new k(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Dt},normalMatrix:{value:new Bt}}),this.matrix=new Dt,this.matrixWorld=new Dt,this.matrixAutoUpdate=bl,this.matrixWorldAutoUpdate=El,this.matrixWorldNeedsUpdate=!1,this.layers=new sr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ps.setFromAxisAngle(t,e),this.quaternion.multiply(ps),this}rotateOnWorldAxis(t,e){return ps.setFromAxisAngle(t,e),this.quaternion.premultiply(ps),this}rotateX(t){return this.rotateOnAxis(Nu,t)}rotateY(t){return this.rotateOnAxis(Uu,t)}rotateZ(t){return this.rotateOnAxis(Fu,t)}translateOnAxis(t,e){return Du.copy(t).applyQuaternion(this.quaternion),this.position.add(Du.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Nu,t)}translateY(t){return this.translateOnAxis(Uu,t)}translateZ(t){return this.translateOnAxis(Fu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(li.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Gr.copy(t):Gr.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ys.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?li.lookAt(Ys,Gr,this.up):li.lookAt(Gr,Ys,this.up),this.quaternion.setFromRotationMatrix(li),s&&(li.extractRotation(s.matrixWorld),ps.setFromRotationMatrix(li),this.quaternion.premultiply(ps.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ot("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ou),ms.child=t,this.dispatchEvent(ms),ms.child=null):Ot("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wd),Sl.child=t,this.dispatchEvent(Sl),Sl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),li.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),li.multiply(t.parent.matrixWorld)),t.applyMatrix4(li),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ou),ms.child=t,this.dispatchEvent(ms),ms.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,t,bd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,Ed,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,u){return o[u.uuid]===void 0&&(o[u.uuid]=u.toJSON(t)),u.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let u=o.shapes;if(Array.isArray(u))for(let c=0,l=u.length;c<l;c++){let f=u[c];r(t.shapes,f)}else r(t.shapes,u)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let u=0,c=this.material.length;u<c;u++)o.push(r(t.materials,this.material[u]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let u=this.animations[o];s.animations.push(r(t.animations,u))}}if(e){let o=a(t.geometries),u=a(t.materials),c=a(t.textures),l=a(t.images),f=a(t.shapes),h=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),u.length>0&&(n.materials=u),c.length>0&&(n.textures=c),l.length>0&&(n.images=l),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let u=[];for(let c in o){let l=o[c];delete l.metadata,u.push(l)}return u}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),bl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),bl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),El}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),El=t}};Gn.DEFAULT_UP=new k(0,1,0);var en=class extends Gn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Td={type:"move"},Ps=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new en,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new en,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new en,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,u=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,n),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let l=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=l.position.distanceTo(f.position),d=.02,p=.005;c.inputState.pinching&&h>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else u!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(u.matrix.fromArray(r.transform.matrix),u.matrix.decompose(u.position,u.quaternion,u.scale),u.matrixWorldNeedsUpdate=!0,r.linearVelocity?(u.hasLinearVelocity=!0,u.linearVelocity.copy(r.linearVelocity)):u.hasLinearVelocity=!1,r.angularVelocity?(u.hasAngularVelocity=!0,u.angularVelocity.copy(r.angularVelocity)):u.hasAngularVelocity=!1,u.eventsEnabled&&u.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Td)))}return o!==null&&(o.visible=s!==null),u!==null&&(u.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new en;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},zh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},zn={h:0,s:0,l:0},qi={h:0,s:0,l:0};function wl(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var ie=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=We){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Qt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Qt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Qt.workingColorSpace){if(t=pd(t,1),e=te(e,0,1),n=te(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=wl(a,r,t+1/3),this.g=wl(a,r,t),this.b=wl(a,r,t-1/3)}return Qt.colorSpaceToWorking(this,s),this}setStyle(t,e=We){function n(r){r!==void 0&&parseFloat(r)<1&&Ht("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ht("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ht("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=We){let n=zh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ht("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=di(t.r),this.g=di(t.g),this.b=di(t.b),this}copyLinearToSRGB(t){return this.r=Ts(t.r),this.g=Ts(t.g),this.b=Ts(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=We){return Qt.workingToColorSpace(Je.copy(this),t),Math.round(te(Je.r*255,0,255))*65536+Math.round(te(Je.g*255,0,255))*256+Math.round(te(Je.b*255,0,255))}getHexString(t=We){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Qt.workingColorSpace){Qt.workingToColorSpace(Je.copy(this),e);let n=Je.r,s=Je.g,r=Je.b,a=Math.max(n,s,r),o=Math.min(n,s,r),u,c,l=(o+a)/2;if(o===a)u=0,c=0;else{let f=a-o;switch(c=l<=.5?f/(a+o):f/(2-a-o),a){case n:u=(s-r)/f+(s<r?6:0);break;case s:u=(r-n)/f+2;break;case r:u=(n-s)/f+4;break}u/=6}return t.h=u,t.s=c,t.l=l,t}getRGB(t,e=Qt.workingColorSpace){return Qt.workingToColorSpace(Je.copy(this),e),t.r=Je.r,t.g=Je.g,t.b=Je.b,t}getStyle(t=We){Qt.workingToColorSpace(Je.copy(this),t);let e=Je.r,n=Je.g,s=Je.b;return t!==We?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(zn),this.setHSL(zn.h+t,zn.s+e,zn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(zn),t.getHSL(qi),zn.s===0&&(zn.h=qi.h),qi.s===0&&(qi.h=zn.h);let n=xl(zn.h,qi.h,e),s=xl(zn.s,qi.s,e),r=xl(zn.l,qi.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Je=new ie;ie.NAMES=zh;var un=class extends Gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new In,this.environmentIntensity=1,this.environmentRotation=new In,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},kn=new k,ci=new k,Tl=new k,ui=new k,gs=new k,xs=new k,Bu=new k,Al=new k,Rl=new k,Cl=new k,Pl=new Jt,Il=new Jt,Ll=new Jt,rr=class i{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),kn.subVectors(t,e),s.cross(kn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){kn.subVectors(s,e),ci.subVectors(n,e),Tl.subVectors(t,e);let a=kn.dot(kn),o=kn.dot(ci),u=kn.dot(Tl),c=ci.dot(ci),l=ci.dot(Tl),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let h=1/f,d=(c*u-o*l)*h,p=(a*l-o*u)*h;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ui)===null?!1:ui.x>=0&&ui.y>=0&&ui.x+ui.y<=1}static getInterpolation(t,e,n,s,r,a,o,u){return this.getBarycoord(t,e,n,s,ui)===null?(u.x=0,u.y=0,"z"in u&&(u.z=0),"w"in u&&(u.w=0),null):(u.setScalar(0),u.addScaledVector(r,ui.x),u.addScaledVector(a,ui.y),u.addScaledVector(o,ui.z),u)}static getInterpolatedAttribute(t,e,n,s,r,a){return Pl.setScalar(0),Il.setScalar(0),Ll.setScalar(0),Pl.fromBufferAttribute(t,e),Il.fromBufferAttribute(t,n),Ll.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Pl,r.x),a.addScaledVector(Il,r.y),a.addScaledVector(Ll,r.z),a}static isFrontFacing(t,e,n,s){return kn.subVectors(n,e),ci.subVectors(t,e),kn.cross(ci).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return kn.subVectors(this.c,this.b),ci.subVectors(this.a,this.b),kn.cross(ci).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;gs.subVectors(s,n),xs.subVectors(r,n),Al.subVectors(t,n);let u=gs.dot(Al),c=xs.dot(Al);if(u<=0&&c<=0)return e.copy(n);Rl.subVectors(t,s);let l=gs.dot(Rl),f=xs.dot(Rl);if(l>=0&&f<=l)return e.copy(s);let h=u*f-l*c;if(h<=0&&u>=0&&l<=0&&u-l>0)return a=u/(u-l),e.copy(n).addScaledVector(gs,a);Cl.subVectors(t,r);let d=gs.dot(Cl),p=xs.dot(Cl);if(p>=0&&d<=p)return e.copy(r);let x=d*c-u*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(xs,o);let m=l*p-d*f;if(m<=0&&f-l>=0&&d-p>=0)return Bu.subVectors(r,s),o=(f-l)/(f-l+(d-p)),e.copy(s).addScaledVector(Bu,o);let g=1/(m+x+h);return a=x*g,o=h*g,e.copy(n).addScaledVector(gs,a).addScaledVector(xs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ti=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Hn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Hn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Hn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Hn):Hn.fromBufferAttribute(r,a),Hn.applyMatrix4(t.matrixWorld),this.expandByPoint(Hn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Wr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Wr.copy(n.boundingBox)),Wr.applyMatrix4(t.matrixWorld),this.union(Wr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Hn),Hn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Zs),qr.subVectors(this.max,Zs),vs.subVectors(t.a,Zs),_s.subVectors(t.b,Zs),ys.subVectors(t.c,Zs),!Dl(Ad,vs,_s,ys,qr)))return!1;Ai.subVectors(_s,vs),Ri.subVectors(ys,_s),Xi.subVectors(vs,ys);let e=[0,-Ai.z,Ai.y,0,-Ri.z,Ri.y,0,-Xi.z,Xi.y,Ai.z,0,-Ai.x,Ri.z,0,-Ri.x,Xi.z,0,-Xi.x,-Ai.y,Ai.x,0,-Ri.y,Ri.x,0,-Xi.y,Xi.x,0];return Dl(e,vs,_s,ys,qr)?(Xr.crossVectors(Ai,Ri),e=[Xr.x,Xr.y,Xr.z],Dl(e,vs,_s,ys,qr)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Hn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Hn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(hi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},hi=[new k,new k,new k,new k,new k,new k,new k,new k],Hn=new k,Wr=new ti,vs=new k,_s=new k,ys=new k,Ai=new k,Ri=new k,Xi=new k,Zs=new k,qr=new k,Xr=new k,Yi=new k,Ad=[1,0,0,0,1,0,0,0,1];function Dl(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Yi.fromArray(i,r);let o=s.x*Math.abs(Yi.x)+s.y*Math.abs(Yi.y)+s.z*Math.abs(Yi.z),u=t.dot(Yi),c=e.dot(Yi),l=n.dot(Yi);if(Math.max(-Math.max(u,c,l),Math.min(u,c,l))>o)return!1}return!0}var Le=new k,Yr=new Pt,Rd=0,ee=class extends Qn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Nh,this.updateRanges=[],this.gpuType=fn,this.version=0,this._normalizationScale=t!==void 0?Sc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Yr.fromBufferAttribute(this,e),Yr.applyMatrix3(t),this.setXY(e,Yr.x,Yr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix3(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix4(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyNormalMatrix(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.transformDirection(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):md(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):gd(t,this.array)}};var Is=class extends ee{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ls=class extends ee{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ne=class extends ee{constructor(t,e,n){super(new Float32Array(t),e,n)}},Cd=new ti,$s=new k,Nl=new k,gi=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Cd.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;$s.subVectors(t,this.center);let e=$s.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector($s,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Nl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint($s.copy(t.center).add(Nl)),this.expandByPoint($s.copy(t.center).sub(Nl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Pd=0,Rn=new Dt,Ul=new Gn,Ms=new k,xn=new ti,Js=new ti,Jn=new k,Zr=new k,$r=new k,he=class i extends Qn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pd++}),this.uuid=Tr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(hd(t)?Ls:Is)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Bt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Rn.makeRotationFromQuaternion(t),this.applyMatrix4(Rn),this}rotateX(t){return Rn.makeRotationX(t),this.applyMatrix4(Rn),this}rotateY(t){return Rn.makeRotationY(t),this.applyMatrix4(Rn),this}rotateZ(t){return Rn.makeRotationZ(t),this.applyMatrix4(Rn),this}translate(t,e,n){return Rn.makeTranslation(t,e,n),this.applyMatrix4(Rn),this}scale(t,e,n){return Rn.makeScale(t,e,n),this.applyMatrix4(Rn),this}lookAt(t){return Ul.lookAt(t),Ul.updateMatrix(),this.applyMatrix4(Ul.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ms).negate(),this.translate(Ms.x,Ms.y,Ms.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ne(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ht("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ti);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];xn.setFromBufferAttribute(r),this.morphTargetsRelative?(Zr.addVectors(this.boundingBox.min,xn.min),$r.addVectors(this.boundingBox.max,xn.max),this.boundingBox.expandByPoint(Zr),this.boundingBox.expandByPoint($r)):(this.boundingBox.expandByPoint(xn.min),this.boundingBox.expandByPoint(xn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){let n=this.boundingSphere.center;if(xn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Js.setFromBufferAttribute(o),this.morphTargetsRelative?(Zr.addVectors(xn.min,Js.min),$r.addVectors(xn.max,Js.max),xn.expandByPoint(Zr),xn.expandByPoint($r)):(xn.expandByPoint(Js.min),xn.expandByPoint(Js.max))}xn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Jn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Jn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],u=this.morphTargetsRelative;for(let c=0,l=o.count;c<l;c++)Jn.fromBufferAttribute(o,c),u&&(Ms.fromBufferAttribute(t,c),Jn.add(Ms)),s=Math.max(s,n.distanceToSquared(Jn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new ee(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],u=[],c=new Uint8Array(n.count);for(let F=0;F<n.count;F++)o[F]=new k,u[F]=new k;let l=new k,f=new k,h=new k,d=new Pt,p=new Pt,x=new Pt,m=new k,g=new k;function _(F,I,M){c[F]=c[I]=c[M]=1,l.fromBufferAttribute(n,F),f.fromBufferAttribute(n,I),h.fromBufferAttribute(n,M),d.fromBufferAttribute(r,F),p.fromBufferAttribute(r,I),x.fromBufferAttribute(r,M),f.sub(l),h.sub(l),p.sub(d),x.sub(d);let P=1/(p.x*x.y-x.x*p.y);isFinite(P)&&(m.copy(f).multiplyScalar(x.y).addScaledVector(h,-p.y).multiplyScalar(P),g.copy(h).multiplyScalar(p.x).addScaledVector(f,-x.x).multiplyScalar(P),o[F].add(m),o[I].add(m),o[M].add(m),u[F].add(g),u[I].add(g),u[M].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let F=0,I=S.length;F<I;++F){let M=S[F],P=M.start,R=M.count;for(let D=P,O=Math.min(t.count,P+R);D<O;D+=3)_(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let y=new k,E=new k,b=new k,v=new k;function T(F){b.fromBufferAttribute(s,F),v.copy(b);let I=o[F];y.copy(I),y.sub(b.multiplyScalar(b.dot(I))).normalize(),y.lengthSq()===0&&(Math.abs(v.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(v,y).normalize()),E.crossVectors(v,I);let P=E.dot(u[F])<0?-1:1;a.setXYZW(F,y.x,y.y,y.z,P)}for(let F=0,I=n.count;F<I;++F)c[F]&&T(F);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new ee(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);let s=new k,r=new k,a=new k,o=new k,u=new k,c=new k,l=new k,f=new k;if(t)for(let h=0,d=t.count;h<d;h+=3){let p=t.getX(h+0),x=t.getX(h+1),m=t.getX(h+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,m),l.subVectors(a,r),f.subVectors(s,r),l.cross(f),o.fromBufferAttribute(n,p),u.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),o.add(l),u.add(l),c.add(l),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,u.x,u.y,u.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),l.subVectors(a,r),f.subVectors(s,r),l.cross(f),n.setXYZ(h+0,l.x,l.y,l.z),n.setXYZ(h+1,l.x,l.y,l.z),n.setXYZ(h+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Jn.fromBufferAttribute(t,e),Jn.normalize(),t.setXYZ(e,Jn.x,Jn.y,Jn.z)}toNonIndexed(){function t(o,u){let c=o.array,l=o.itemSize,f=o.normalized,h=new c.constructor(u.length*l),d=0,p=0;for(let x=0,m=u.length;x<m;x++){o.isInterleavedBufferAttribute?d=u[x]*o.data.stride+o.offset:d=u[x]*l;for(let g=0;g<l;g++)h[p++]=c[d++]}return new ee(h,l,f)}if(this.index===null)return Ht("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let u=s[o],c=t(u,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let u=[],c=r[o];for(let l=0,f=c.length;l<f;l++){let h=c[l],d=t(h,n);u.push(d)}e.morphAttributes[o]=u}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,u=a.length;o<u;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let u=this.parameters;for(let c in u)u[c]!==void 0&&(t[c]=u[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let u in n){let c=n[u];t.data.attributes[u]=c.toJSON(t.data)}let s={},r=!1;for(let u in this.morphAttributes){let c=this.morphAttributes[u],l=[];for(let f=0,h=c.length;f<h;f++){let d=c[f];l.push(d.toJSON(t.data))}l.length>0&&(s[u]=l,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let l=s[c];this.setAttribute(c,l.clone(e))}let r=t.morphAttributes;for(let c in r){let l=[],f=r[c];for(let h=0,d=f.length;h<d;h++)l.push(f[h].clone(e));this.morphAttributes[c]=l}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,l=a.length;c<l;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let u=t.boundingSphere;return u!==null&&(this.boundingSphere=u.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Fl=new k,Id=new k,Ld=new Bt,Vn=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Fl.subVectors(n,e).cross(Id.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Fl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Ld.getNormalMatrix(t),s=this.coplanarPoint(Fl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Dd=0,Pi=class extends Qn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Dd++}),this.uuid=Tr(),this.name="",this.type="Material",this.blending=Bs,this.side=_n,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ql,this.blendDst=tc,this.blendEquation=xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ie(0,0,0),this.blendAlpha=0,this.depthFunc=As,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Rh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_a,this.stencilZFail=_a,this.stencilZPass=_a,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ht(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ht(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let u=r[o];delete u.metadata,a.push(u)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ie().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Vn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Pt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Pt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var fi=new k,Ol=new k,Jr=new k,Kr=new k,ar=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,fi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=fi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(fi.copy(this.origin).addScaledVector(this.direction,e),fi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Ol.copy(t).add(e).multiplyScalar(.5),Jr.copy(e).sub(t).normalize(),Kr.copy(this.origin).sub(Ol);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Jr),o=Kr.dot(this.direction),u=-Kr.dot(Jr),c=Kr.lengthSq(),l=Math.abs(1-a*a),f,h,d,p;if(l>0)if(f=a*u-o,h=a*o-u,p=r*l,f>=0)if(h>=-p)if(h<=p){let x=1/l;f*=x,h*=x,d=f*(f+a*h+2*o)+h*(a*f+h+2*u)+c}else h=r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*u)+c;else h=-r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*u)+c;else h<=-p?(f=Math.max(0,-(-a*r+o)),h=f>0?-r:Math.min(Math.max(-r,-u),r),d=-f*f+h*(h+2*u)+c):h<=p?(f=0,h=Math.min(Math.max(-r,-u),r),d=h*(h+2*u)+c):(f=Math.max(0,-(a*r+o)),h=f>0?r:Math.min(Math.max(-r,-u),r),d=-f*f+h*(h+2*u)+c);else h=a>0?-r:r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*u)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Ol).addScaledVector(Jr,h),d}intersectSphere(t,e){if(t.radius<0)return null;fi.subVectors(t.center,this.origin);let n=fi.dot(this.direction),s=fi.dot(fi)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,u=n+a;return u<0?null:o<0?this.at(u,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,u,c=1/this.direction.x,l=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,s=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,s=(t.min.x-h.x)*c),l>=0?(r=(t.min.y-h.y)*l,a=(t.max.y-h.y)*l):(r=(t.max.y-h.y)*l,a=(t.min.y-h.y)*l),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(t.min.z-h.z)*f,u=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,u=(t.min.z-h.z)*f),n>u||o>s)||((o>n||n!==n)&&(n=o),(u<s||s!==s)&&(s=u),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,fi)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,u=o.x,c=o.y,l=o.z,f=t.x-a.x,h=t.y-a.y,d=t.z-a.z,p=e.x-a.x,x=e.y-a.y,m=e.z-a.z,g=n.x-a.x,_=n.y-a.y,S=n.z-a.z,y=Math.abs(u),E=Math.abs(c),b=Math.abs(l),v,T,F,I,M,P,R,D,O,z,L,B;if(y>=E&&y>=b?(F=u,P=f,O=p,B=g,u>=0?(v=c,T=l,I=h,M=d,R=x,D=m,z=_,L=S):(v=l,T=c,I=d,M=h,R=m,D=x,z=S,L=_)):E>=b?(F=c,P=h,O=x,B=_,c>=0?(v=l,T=u,I=d,M=f,R=m,D=p,z=S,L=g):(v=u,T=l,I=f,M=d,R=p,D=m,z=g,L=S)):(F=l,P=d,O=m,B=S,l>=0?(v=u,T=c,I=f,M=h,R=p,D=x,z=g,L=_):(v=c,T=u,I=h,M=f,R=x,D=p,z=_,L=g)),F===0)return null;let U=v/F,G=T/F,Z=1/F,st=I-U*P,ut=M-G*P,W=R-U*O,nt=D-G*O,J=z-U*B,rt=L-G*B,at=J*nt-rt*W,It=st*rt-ut*J,j=W*ut-nt*st;if(s){if(at<0||It<0||j<0)return null}else if((at<0||It<0||j<0)&&(at>0||It>0||j>0))return null;let it=at+It+j;if(it===0)return null;let Et=Z*(at*P+It*O+j*B);return(it>0?Et<0:Et>0)?null:this.at(Et/it,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ds=class extends Pi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ie(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new In,this.combine=ec,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},zu=new Dt,Zi=new ar,jr=new gi,ku=new k,Qr=new k,ta=new k,ea=new k,Hu=new k,Vu=new k,Gu=new k,na=new Pt,ia=new Pt,sa=new Pt,Bl=new Jt,ra=new Jt,Wu=new k,aa=new k,Kt=class extends Gn{constructor(t=new he,e=new Ds){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let u=this.morphTargetInfluences;if(a&&u){ra.setScalar(0);for(let c=0,l=a.length;c<l;c++){let f=u[c];f!==0&&(Bl.fromBufferAttribute(a[c],e),o?ra.addScaledVector(Bl,f):ra.addScaledVector(Bl.sub(n),f))}n.add(ra)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(r),Zi.copy(t.ray).recast(t.near),!(jr.containsPoint(Zi.origin)===!1&&(Zi.intersectSphere(jr,ku)===null||Zi.origin.distanceToSquared(ku)>(t.far-t.near)**2))&&(zu.copy(r).invert(),Zi.copy(t.ray).applyMatrix4(zu),!(n.boundingBox!==null&&Zi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Zi)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,u=r.attributes.position,c=r.attributes.uv,l=r.attributes.uv1,f=r.attributes.normal,h=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=h.length;p<x;p++){let m=h[p],g=a[m.materialIndex],_=Math.max(m.start,d.start),S=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let y=_,E=S;y<E;y+=3){let b=o.getX(y),v=o.getX(y+1),T=o.getX(y+2);s=oa(this,g,t,n,c,l,f,b,v,T),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let _=o.getX(m),S=o.getX(m+1),y=o.getX(m+2);s=oa(this,a,t,n,c,l,f,_,S,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(u!==void 0)if(Array.isArray(a))for(let p=0,x=h.length;p<x;p++){let m=h[p],g=a[m.materialIndex],_=Math.max(m.start,d.start),S=Math.min(u.count,Math.min(m.start+m.count,d.start+d.count));for(let y=_,E=S;y<E;y+=3){let b=y,v=y+1,T=y+2;s=oa(this,g,t,n,c,l,f,b,v,T),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(u.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let _=m,S=m+1,y=m+2;s=oa(this,a,t,n,c,l,f,_,S,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Nd(i,t,e,n,s,r,a,o){let u;if(t.side===Fe?u=n.intersectTriangle(a,r,s,!0,o):u=n.intersectTriangle(s,r,a,t.side===_n,o),u===null)return null;aa.copy(o),aa.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(aa);return c<e.near||c>e.far?null:{distance:c,point:aa.clone(),object:i}}function oa(i,t,e,n,s,r,a,o,u,c){i.getVertexAttribute("position",o,Qr),i.getVertexAttribute("position",u,ta),i.getVertexAttribute("position",c,ea);let l=Nd(i,t,e,n,Qr,ta,ea,Wu);if(l){let f=new k;rr.getBarycoord(Wu,Qr,ta,ea,f),s&&(i.getVertexAttribute("uv",o,na),i.getVertexAttribute("uv",u,ia),i.getVertexAttribute("uv",c,sa),l.uv=new Pt().addScaledVector(na,f.x).addScaledVector(ia,f.y).addScaledVector(sa,f.z)),r&&(i.getVertexAttribute("uv1",o,na),i.getVertexAttribute("uv1",u,ia),i.getVertexAttribute("uv1",c,sa),l.uv1=new Pt().addScaledVector(na,f.x).addScaledVector(ia,f.y).addScaledVector(sa,f.z)),a&&(i.getVertexAttribute("normal",o,Hu),i.getVertexAttribute("normal",u,Vu),i.getVertexAttribute("normal",c,Gu),l.normal=new k().addScaledVector(Hu,f.x).addScaledVector(Vu,f.y).addScaledVector(Gu,f.z),l.normal.dot(n.direction)>0&&l.normal.multiplyScalar(-1));let h={a:o,b:u,c,normal:new k,materialIndex:0};rr.getNormal(Qr,ta,ea,h.normal),l.face=h,l.barycoord=f}return l}var ji=class extends nn{constructor(t=null,e=1,n=1,s,r,a,o,u,c=le,l=le,f,h){super(null,a,o,u,c,l,s,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ii=class extends ee{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ss=new Dt,qu=new Dt,la=[],Xu=new ti,Ud=new Dt,Ks=new Kt,js=new gi,or=class extends Kt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ii(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Ud)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ti),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ss),Xu.copy(t.boundingBox).applyMatrix4(Ss),this.boundingBox.union(Xu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new gi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ss),js.copy(t.boundingSphere).applyMatrix4(Ss),this.boundingSphere.union(js)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Ks.geometry=this.geometry,Ks.material=this.material,Ks.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),js.copy(this.boundingSphere),js.applyMatrix4(n),t.ray.intersectsSphere(js)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ss),qu.multiplyMatrices(n,Ss),Ks.matrixWorld=qu,Ks.raycast(t,la);for(let a=0,o=la.length;a<o;a++){let u=la[a];u.instanceId=r,u.object=this,e.push(u)}la.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ii(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ji(new Float32Array(s*this.count),s,this.count,eo,fn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,u=s*t;return r[u]=o,r.set(n,u+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},$i=new gi,Fd=new Pt(.5,.5),ca=new k,Qi=class{constructor(t=new Vn,e=new Vn,n=new Vn,s=new Vn,r=new Vn,a=new Vn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Cn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],u=r[2],c=r[3],l=r[4],f=r[5],h=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],_=r[12],S=r[13],y=r[14],E=r[15];if(s[0].setComponents(c-a,d-l,g-p,E-_).normalize(),s[1].setComponents(c+a,d+l,g+p,E+_).normalize(),s[2].setComponents(c+o,d+f,g+x,E+S).normalize(),s[3].setComponents(c-o,d-f,g-x,E-S).normalize(),n)s[4].setComponents(u,h,m,y).normalize(),s[5].setComponents(c-u,d-h,g-m,E-y).normalize();else if(s[4].setComponents(c-u,d-h,g-m,E-y).normalize(),e===Cn)s[5].setComponents(c+u,d+h,g+m,E+y).normalize();else if(e===nr)s[5].setComponents(u,h,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),$i.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),$i.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere($i)}intersectsSprite(t){$i.center.set(0,0,0);let e=Fd.distanceTo(t.center);return $i.radius=.7071067811865476+e,$i.applyMatrix4(t.matrixWorld),this.intersectsSphere($i)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ca.x=s.normal.x>0?t.max.x:t.min.x,ca.y=s.normal.y>0?t.max.y:t.min.y,ca.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ca)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Yu=new Dt,La=class i{constructor(){this.coordinateSystem=Cn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Yu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Qi),n[s].setFromProjectionMatrix(Yu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Qi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Da=class extends Pi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ie(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Zu=new Dt,Gl=new ar,ua=new gi,ha=new k,Ns=class extends Gn{constructor(t=new he,e=new Da){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ua.copy(n.boundingSphere),ua.applyMatrix4(s),ua.radius+=r,t.ray.intersectsSphere(ua)===!1)return;Zu.copy(s).invert(),Gl.copy(t.ray).applyMatrix4(Zu);let o=r/s.getMaxScaleOnAxis(),u=o*o,c=n.index,f=n.attributes.position;if(c!==null){let h=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=h,x=d;p<x;p++){let m=c.getX(p);ha.fromBufferAttribute(f,m),$u(ha,m,u,s,t,e,this)}}else{let h=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let p=h,x=d;p<x;p++)ha.fromBufferAttribute(f,p),$u(ha,p,u,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function $u(i,t,e,n,s,r,a){let o=Gl.distanceSqToPoint(i);if(o<e){let u=new k;Gl.closestPointToPoint(i,u),u.applyMatrix4(n);let c=s.ray.origin.distanceTo(u);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:u,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var ts=class extends nn{constructor(t=[],e=vi,n,s,r,a,o,u,c,l){super(t,e,n,s,r,a,o,u,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},lr=class extends nn{constructor(t,e,n,s,r,a,o,u,c){super(t,e,n,s,r,a,o,u,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var sn=class extends nn{constructor(t,e,n=rn,s,r,a,o=le,u=le,c,l=Pn,f=1){if(l!==Pn&&l!==ni)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:f};super(h,s,r,a,o,u,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Cs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},cr=class extends sn{constructor(t,e=rn,n=vi,s,r,a=le,o=le,u,c=Pn){let l={width:t,height:t,depth:1},f=[l,l,l,l,l,l];super(t,t,e,n,s,r,a,o,u,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ur=class extends nn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Us=class i extends he{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let u=[],c=[],l=[],f=[],h=0,d=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,s,a,2),p("x","z","y",1,-1,t,n,-e,s,a,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(u),this.setAttribute("position",new ne(c,3)),this.setAttribute("normal",new ne(l,3)),this.setAttribute("uv",new ne(f,2));function p(x,m,g,_,S,y,E,b,v,T,F){let I=y/v,M=E/T,P=y/2,R=E/2,D=b/2,O=v+1,z=T+1,L=0,B=0,U=new k;for(let G=0;G<z;G++){let Z=G*M-R;for(let st=0;st<O;st++){let ut=st*I-P;U[x]=ut*_,U[m]=Z*S,U[g]=D,c.push(U.x,U.y,U.z),U[x]=0,U[m]=0,U[g]=b>0?1:-1,l.push(U.x,U.y,U.z),f.push(st/v),f.push(1-G/T),L+=1}}for(let G=0;G<T;G++)for(let Z=0;Z<v;Z++){let st=h+Z+O*G,ut=h+Z+O*(G+1),W=h+(Z+1)+O*(G+1),nt=h+(Z+1)+O*G;u.push(st,ut,nt),u.push(ut,W,nt),B+=6}o.addGroup(d,B,F),d+=B,h+=L}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Na=class i extends he{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],a=[];o(s),c(n),l(),this.setAttribute("position",new ne(r,3)),this.setAttribute("normal",new ne(r.slice(),3)),this.setAttribute("uv",new ne(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let S=new k,y=new k,E=new k;for(let b=0;b<e.length;b+=3)d(e[b+0],S),d(e[b+1],y),d(e[b+2],E),u(S,y,E,_)}function u(_,S,y,E){let b=E+1,v=[];for(let T=0;T<=b;T++){v[T]=[];let F=_.clone().lerp(y,T/b),I=S.clone().lerp(y,T/b),M=b-T;for(let P=0;P<=M;P++)P===0&&T===b?v[T][P]=F:v[T][P]=F.clone().lerp(I,P/M)}for(let T=0;T<b;T++)for(let F=0;F<2*(b-T)-1;F++){let I=Math.floor(F/2);F%2===0?(h(v[T][I+1]),h(v[T+1][I]),h(v[T][I])):(h(v[T][I+1]),h(v[T+1][I+1]),h(v[T+1][I]))}}function c(_){let S=new k;for(let y=0;y<r.length;y+=3)S.x=r[y+0],S.y=r[y+1],S.z=r[y+2],S.normalize().multiplyScalar(_),r[y+0]=S.x,r[y+1]=S.y,r[y+2]=S.z}function l(){let _=new k;for(let S=0;S<r.length;S+=3){_.x=r[S+0],_.y=r[S+1],_.z=r[S+2];let y=m(_)/2/Math.PI+.5,E=g(_)/Math.PI+.5;a.push(y,1-E)}p(),f()}function f(){for(let _=0;_<a.length;_+=6){let S=a[_+0],y=a[_+2],E=a[_+4],b=Math.max(S,y,E),v=Math.min(S,y,E);b>.9&&v<.1&&(S<.2&&(a[_+0]+=1),y<.2&&(a[_+2]+=1),E<.2&&(a[_+4]+=1))}}function h(_){r.push(_.x,_.y,_.z)}function d(_,S){let y=_*3;S.x=t[y+0],S.y=t[y+1],S.z=t[y+2]}function p(){let _=new k,S=new k,y=new k,E=new k,b=new Pt,v=new Pt,T=new Pt;for(let F=0,I=0;F<r.length;F+=9,I+=6){_.set(r[F+0],r[F+1],r[F+2]),S.set(r[F+3],r[F+4],r[F+5]),y.set(r[F+6],r[F+7],r[F+8]),b.set(a[I+0],a[I+1]),v.set(a[I+2],a[I+3]),T.set(a[I+4],a[I+5]),E.copy(_).add(S).add(y).divideScalar(3);let M=m(E);x(b,I+0,_,M),x(v,I+2,S,M),x(T,I+4,y,M)}}function x(_,S,y,E){E<0&&_.x===1&&(a[S]=_.x-1),y.x===0&&y.z===0&&(a[S]=E/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function g(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};function Od(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=kh(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,u,c;if(n&&(r=Vd(i,t,r,e)),i.length>80*e){o=i[0],u=i[1];let l=o,f=u;for(let h=e;h<s;h+=e){let d=i[h],p=i[h+1];d<o&&(o=d),p<u&&(u=p),d>l&&(l=d),p>f&&(f=p)}c=Math.max(l-o,f-u),c=c!==0?32767/c:0}return hr(r,a,e,o,u,c,0),a}function kh(i,t,e,n,s){let r;if(s===Qd(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=Ju(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Ju(a/n|0,i[a],i[a+1],r);return r&&Fs(r,r.next)&&(dr(r),r=r.next),r}function es(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Fs(e,e.next)||Te(e.prev,e,e.next)===0)){if(dr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function hr(i,t,e,n,s,r,a){if(!i)return;!a&&r&&Yd(i,n,s,r);let o=i;for(;i.prev!==i.next;){let u=i.prev,c=i.next;if(r?zd(i,n,s,r):Bd(i)){t.push(u.i,i.i,c.i),dr(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=kd(es(i),t),hr(i,t,e,n,s,r,2)):a===2&&Hd(i,t,e,n,s,r):hr(es(i),t,e,n,s,r,1);break}}}function Bd(i){let t=i.prev,e=i,n=i.next;if(Te(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,u=e.y,c=n.y,l=Math.min(s,r,a),f=Math.min(o,u,c),h=Math.max(s,r,a),d=Math.max(o,u,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=h&&p.y>=f&&p.y<=d&&Qs(s,o,r,u,a,c,p.x,p.y)&&Te(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function zd(i,t,e,n){let s=i.prev,r=i,a=i.next;if(Te(s,r,a)>=0)return!1;let o=s.x,u=r.x,c=a.x,l=s.y,f=r.y,h=a.y,d=Math.min(o,u,c),p=Math.min(l,f,h),x=Math.max(o,u,c),m=Math.max(l,f,h),g=Wl(d,p,t,e,n),_=Wl(x,m,t,e,n),S=i.prevZ,y=i.nextZ;for(;S&&S.z>=g&&y&&y.z<=_;){if(S.x>=d&&S.x<=x&&S.y>=p&&S.y<=m&&S!==s&&S!==a&&Qs(o,l,u,f,c,h,S.x,S.y)&&Te(S.prev,S,S.next)>=0||(S=S.prevZ,y.x>=d&&y.x<=x&&y.y>=p&&y.y<=m&&y!==s&&y!==a&&Qs(o,l,u,f,c,h,y.x,y.y)&&Te(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;S&&S.z>=g;){if(S.x>=d&&S.x<=x&&S.y>=p&&S.y<=m&&S!==s&&S!==a&&Qs(o,l,u,f,c,h,S.x,S.y)&&Te(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;y&&y.z<=_;){if(y.x>=d&&y.x<=x&&y.y>=p&&y.y<=m&&y!==s&&y!==a&&Qs(o,l,u,f,c,h,y.x,y.y)&&Te(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function kd(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Fs(n,s)&&Vh(n,e,e.next,s)&&fr(n,s)&&fr(s,n)&&(t.push(n.i,e.i,s.i),dr(e),dr(e.next),e=i=s),e=e.next}while(e!==i);return es(e)}function Hd(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Jd(a,o)){let u=Gh(a,o);a=es(a,a.next),u=es(u,u.next),hr(a,t,e,n,s,r,0),hr(u,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Vd(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,u=r<a-1?t[r+1]*n:i.length,c=kh(i,o,u,n,!1);c===c.next&&(c.steiner=!0),s.push($d(c))}s.sort(Gd);for(let r=0;r<s.length;r++)e=Wd(s[r],e);return e}function Gd(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Wd(i,t){let e=qd(i,t);if(!e)return t;let n=Gh(e,i);return es(n,n.next),es(e,e.next)}function qd(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(Fs(i,e))return e;do{if(Fs(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let f=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>r&&(r=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,u=a.x,c=a.y,l=1/0;e=a;do{if(n>=e.x&&e.x>=u&&n!==e.x&&Hh(s<c?n:r,s,u,c,s<c?r:n,s,e.x,e.y)){let f=Math.abs(s-e.y)/(n-e.x);fr(e,i)&&(f<l||f===l&&(e.x>a.x||e.x===a.x&&Xd(a,e)))&&(a=e,l=f)}e=e.next}while(e!==o);return a}function Xd(i,t){return Te(i.prev,i,t.prev)<0&&Te(t.next,i,i.next)<0}function Yd(i,t,e,n){let s=i;do s.z===0&&(s.z=Wl(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Zd(s)}function Zd(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let u=e;for(;o>0||u>0&&a;)o!==0&&(u===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,u--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Wl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function $d(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Hh(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Qs(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&Hh(i,t,e,n,s,r,a,o)}function Jd(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Kd(i,t)&&(fr(i,t)&&fr(t,i)&&jd(i,t)&&(Te(i.prev,i,t.prev)||Te(i,t.prev,t))||Fs(i,t)&&Te(i.prev,i,i.next)>0&&Te(t.prev,t,t.next)>0)}function Te(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Fs(i,t){return i.x===t.x&&i.y===t.y}function Vh(i,t,e,n){let s=da(Te(i,t,e)),r=da(Te(i,t,n)),a=da(Te(e,n,i)),o=da(Te(e,n,t));return!!(s!==r&&a!==o||s===0&&fa(i,e,t)||r===0&&fa(i,n,t)||a===0&&fa(e,i,n)||o===0&&fa(e,t,n))}function fa(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function da(i){return i>0?1:i<0?-1:0}function Kd(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Vh(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function fr(i,t){return Te(i.prev,i,i.next)<0?Te(i,t,i.next)>=0&&Te(i,i.prev,t)>=0:Te(i,t,i.prev)<0||Te(i,i.next,t)<0}function jd(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Gh(i,t){let e=ql(i.i,i.x,i.y),n=ql(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Ju(i,t,e,n){let s=ql(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function dr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function ql(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Qd(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Xl=class{static triangulate(t,e,n=2){return Od(t,e,n)}},ns=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];Ku(t),ju(n,t);let a=t.length;e.forEach(Ku);for(let u=0;u<e.length;u++)s.push(a),a+=e[u].length,ju(n,e[u]);let o=Xl.triangulate(n,s);for(let u=0;u<o.length;u+=3)r.push(o.slice(u,u+3));return r}};function Ku(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function ju(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var pr=class i extends Na{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Wn=class i extends he{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),u=Math.floor(s),c=o+1,l=u+1,f=t/o,h=e/u,d=[],p=[],x=[],m=[];for(let g=0;g<l;g++){let _=g*h-a;for(let S=0;S<c;S++){let y=S*f-r;p.push(y,-_,0),x.push(0,0,1),m.push(S/o),m.push(1-g/u)}}for(let g=0;g<u;g++)for(let _=0;_<o;_++){let S=_+c*g,y=_+c*(g+1),E=_+1+c*(g+1),b=_+1+c*g;d.push(S,y,b),d.push(y,E,b)}this.setIndex(d),this.setAttribute("position",new ne(p,3)),this.setAttribute("normal",new ne(x,3)),this.setAttribute("uv",new ne(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};function ls(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Qu(s))s.isRenderTargetTexture?(Ht("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Qu(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Qe(i){let t={};for(let e=0;e<i.length;e++){let n=ls(i[e]);for(let s in n)t[s]=n[s]}return t}function Qu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function tp(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function bc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Qt.workingColorSpace}var Wh={clone:ls,merge:Qe},ep=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,np=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ae=class extends Pi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ep,this.fragmentShader=np,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ls(t.uniforms),this.uniformsGroups=tp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new ie().setHex(s.value);break;case"v2":this.uniforms[n].value=new Pt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new k().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Jt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Bt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Dt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Ua=class extends ae{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Fa=class extends Pi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Th,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Oa=class extends Pi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function bs(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function pa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Li=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let u=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===u)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ba=class extends Li{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:kl,endingEnd:kl}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],u=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Hl:r=t,o=2*e-n;break;case Vl:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(u===void 0)switch(this.getSettings_().endingEnd){case Hl:a=t,u=2*n-e;break;case Vl:a=1,u=n+s[1]-s[0];break;default:a=t-1,u=e}let c=(n-e)*.5,l=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(u-n),this._offsetPrev=r*l,this._offsetNext=a*l}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,u=t*o,c=u-o,l=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),x=p*p,m=x*p,g=-h*m+2*h*x-h*p,_=(1+h)*m+(-1.5-2*h)*x+(-.5+h)*p+1,S=(-1-d)*m+(1.5+d)*x+.5*p,y=d*m-d*x;for(let E=0;E!==o;++E)r[E]=g*a[l+E]+_*a[c+E]+S*a[u+E]+y*a[f+E];return r}},za=class extends Li{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,u=t*o,c=u-o,l=(n-e)/(s-e),f=1-l;for(let h=0;h!==o;++h)r[h]=a[c+h]*f+a[u+h]*l;return r}},ka=class extends Li{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Ha=class extends Li{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,u=t*o,c=u-o,l=this.inTangents,f=this.outTangents;if(!l||!f){let p=(n-e)/(s-e),x=1-p;for(let m=0;m!==o;++m)r[m]=a[c+m]*x+a[u+m]*p;return r}let h=o*2,d=t-1;for(let p=0;p!==o;++p){let x=a[c+p],m=a[u+p],g=d*h+p*2,_=f[g],S=f[g+1],y=t*h+p*2,E=l[y],b=l[y+1],v=sp(n,e,_,E,s);r[p]=qh(v,x,S,b,m)}return r}};function qh(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function ip(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function sp(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=qh(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let u=ip(r,t,e,n,s);if(Math.abs(u)<1e-10)break;r=Math.max(0,Math.min(1,r-o/u))}return r}var vn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=bs(e,this.TimeBufferType),this.values=bs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:bs(t.times,Array),values:bs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),pa(t.settings)&&(n.settings={inTangents:bs(t.settings.inTangents,Array),outTangents:bs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ka(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new za(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ba(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Ha(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case tr:e=this.InterpolantFactoryMethodDiscrete;break;case Ra:e=this.InterpolantFactoryMethodLinear;break;case va:e=this.InterpolantFactoryMethodSmooth;break;case zl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ht("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return tr;case this.InterpolantFactoryMethodLinear:return Ra;case this.InterpolantFactoryMethodSmooth:return va;case this.InterpolantFactoryMethodBezier:return zl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;pa(this.settings)&&(th(this.settings.inTangents,t),th(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;pa(this.settings)&&(eh(this.settings.inTangents,t),eh(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ot("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ot("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let u=n[o];if(typeof u=="number"&&isNaN(u)){Ot("KeyframeTrack: Time is not a valid number.",this,o,u),t=!1;break}if(a!==null&&a>u){Ot("KeyframeTrack: Out of order keys.",this,o,u,a),t=!1;break}a=u}if(s!==void 0&&dd(s))for(let o=0,u=s.length;o!==u;++o){let c=s[o];if(isNaN(c)){Ot("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===va,r=t.length-1,a=1;for(let o=1;o<r;++o){let u=!1,c=t[o],l=t[o+1];if(c!==l&&(o!==1||c!==t[0]))if(s)u=!0;else{let f=o*n,h=f-n,d=f+n;for(let p=0;p!==n;++p){let x=e[f+p];if(x!==e[h+p]||x!==e[d+p]){u=!0;break}}}if(u){if(o!==a){t[a]=t[o];let f=o*n,h=a*n;for(let d=0;d!==n;++d)e[h+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,u=a*n,c=0;c!==n;++c)e[u+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,pa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function th(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function eh(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}vn.prototype.ValueTypeName="";vn.prototype.TimeBufferType=Float32Array;vn.prototype.ValueBufferType=Float32Array;vn.prototype.DefaultInterpolation=Ra;var Di=class extends vn{constructor(t,e,n){super(t,e,n)}};Di.prototype.ValueTypeName="bool";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=tr;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Va=class extends vn{constructor(t,e,n,s){super(t,e,n,s)}};Va.prototype.ValueTypeName="color";var Ga=class extends vn{constructor(t,e,n,s){super(t,e,n,s)}};Ga.prototype.ValueTypeName="number";var Wa=class extends Li{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,u=(n-e)/(s-e),c=t*o;for(let l=c+o;c!==l;c+=4)cn.slerpFlat(r,0,a,c-o,a,c,u);return r}},mr=class extends vn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Wa(this.times,this.values,this.getValueSize(),t)}};mr.prototype.ValueTypeName="quaternion";mr.prototype.InterpolantFactoryMethodSmooth=void 0;var Ni=class extends vn{constructor(t,e,n){super(t,e,n)}};Ni.prototype.ValueTypeName="string";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=tr;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var qa=class extends vn{constructor(t,e,n,s){super(t,e,n,s)}};qa.prototype.ValueTypeName="vector";var Xa=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,u,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(l){o++,r===!1&&s.onStart!==void 0&&s.onStart(l,a,o),r=!0},this.itemEnd=function(l){a++,s.onProgress!==void 0&&s.onProgress(l,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(l){s.onError!==void 0&&s.onError(l)},this.resolveURL=function(l){return l=l.normalize("NFC"),u?u(l):l},this.setURLModifier=function(l){return u=l,this},this.addHandler=function(l,f){return c.push(l,f),this},this.removeHandler=function(l){let f=c.indexOf(l);return f!==-1&&c.splice(f,2),this},this.getHandler=function(l){for(let f=0,h=c.length;f<h;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(l))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Xh=new Xa,Ya=class{constructor(t){this.manager=t!==void 0?t:Xh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Ya.DEFAULT_MATERIAL_NAME="__DEFAULT";var ma=new k,ga=new cn,Kn=new k,is=class extends Gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Dt,this.projectionMatrix=new Dt,this.projectionMatrixInverse=new Dt,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(ma,ga,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ma,ga,Kn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(ma,ga,Kn),Kn.x===1&&Kn.y===1&&Kn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ma,ga,Kn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Ci=new k,nh=new Pt,ih=new Pt,De=class extends is{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ca*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(gl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ca*2*Math.atan(Math.tan(gl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ci.x,Ci.y).multiplyScalar(-t/Ci.z),Ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ci.x,Ci.y).multiplyScalar(-t/Ci.z)}getViewSize(t,e){return this.getViewBounds(t,nh,ih),e.subVectors(ih,nh)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(gl*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let u=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/u,e-=a.offsetY*n/c,s*=a.width/u,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Za=class extends is{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,u=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,l=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=l*this.view.offsetY,u=o-l*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,u,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var gr=class extends he{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Es=-90,ws=1,Ui=class extends Gn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new De(Es,ws,t,e);s.layers=this.layers,this.add(s);let r=new De(Es,ws,t,e);r.layers=this.layers,this.add(r);let a=new De(Es,ws,t,e);a.layers=this.layers,this.add(a);let o=new De(Es,ws,t,e);o.layers=this.layers,this.add(o);let u=new De(Es,ws,t,e);u.layers=this.layers,this.add(u);let c=new De(Es,ws,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,u]=e;for(let c of e)this.remove(c);if(t===Cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),u.up.set(0,1,0),u.lookAt(0,0,-1);else if(t===nr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),u.up.set(0,-1,0),u.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,u,c,l]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(f,h,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},$a=class extends De{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Ec="\\[\\]\\.:\\/",rp=new RegExp("["+Ec+"]","g"),wc="[^"+Ec+"]",ap="[^"+Ec.replace("\\.","")+"]",op=/((?:WC+[\/:])*)/.source.replace("WC",wc),lp=/(WCOD+)?/.source.replace("WCOD",ap),cp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",wc),up=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",wc),hp=new RegExp("^"+op+lp+cp+up+"$"),fp=["material","materials","bones","map"],xa=["__proto__","constructor","prototype"],Yl=class{constructor(t,e,n){let s=n||ve.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ve=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(rp,"")}static parseTrackName(t){let e=hp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);fp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let u=n(o.children);if(u)return u}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ht("PropertyBinding: No target node found for track: "+this.path+".");return}if(xa.includes(n)||xa.includes(e.objectIndex)||xa.includes(s)||xa.includes(r)){Ot("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let l=0;l<t.length;l++)if(t[l].name===c){c=l;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Ot("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let u=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Ot("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}u=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(u=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(u=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[u],this.setValue=this.SetterByBindingTypeAndVersioning[u][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ve.Composite=Yl;ve.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ve.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ve.prototype.GetterByBindingType=[ve.prototype._getValue_direct,ve.prototype._getValue_array,ve.prototype._getValue_arrayElement,ve.prototype._getValue_toArray];ve.prototype.SetterByBindingTypeAndVersioning=[[ve.prototype._setValue_direct,ve.prototype._setValue_direct_setNeedsUpdate,ve.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_array,ve.prototype._setValue_array_setNeedsUpdate,ve.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_arrayElement,ve.prototype._setValue_arrayElement_setNeedsUpdate,ve.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_fromArray,ve.prototype._setValue_fromArray_setNeedsUpdate,ve.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var E_=new Float32Array(1);var Ic=class Ic{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};Ic.prototype.isMatrix2=!0;var Zl=Ic;function Tc(i,t,e,n){let s=dp(n);switch(e){case mc:return i*t;case eo:return i*t/s.components*s.byteLength;case no:return i*t/s.components*s.byteLength;case Oi:return i*t*2/s.components*s.byteLength;case io:return i*t*2/s.components*s.byteLength;case gc:return i*t*3/s.components*s.byteLength;case an:return i*t*4/s.components*s.byteLength;case so:return i*t*4/s.components*s.byteLength;case yr:case Mr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Sr:case br:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ao:case lo:return Math.max(i,16)*Math.max(t,8)/4;case ro:case oo:return Math.max(i,8)*Math.max(t,8)/2;case co:case uo:case fo:case po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ho:case Er:case mo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case go:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case xo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case vo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case _o:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case yo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Mo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case So:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case bo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Eo:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case wo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case To:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ao:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ro:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Co:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Po:case Io:case Lo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Do:case No:return Math.ceil(i/4)*Math.ceil(t/4)*8;case wr:case Uo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function dp(i){switch(i){case je:case hc:return{byteLength:1,components:1};case zs:case fc:case Xe:return{byteLength:2,components:1};case Qa:case to:return{byteLength:2,components:4};case rn:case ja:case fn:return{byteLength:4,components:1};case dc:case pc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ht("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function mf(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Mp(i){let t=new WeakMap;function e(u,c){let l=u.array,f=u.usage,h=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,f),u.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:u.version,size:h}}function n(u,c,l){let f=c.array,h=c.updateRanges;if(i.bindBuffer(l,u),h.length===0)i.bufferSubData(l,0,f);else{h.sort(s);let d=0;for(let p=1;p<h.length;p++){let x=h[d],m=h[p];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++d,h[d]=m)}h.length=d+1;for(let p=0,x=h.length;p<x;p++){let m=h[p];i.bufferSubData(l,m.start*f.BYTES_PER_ELEMENT,f,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(u,c){return u.start-c.start}function r(u){return u.isInterleavedBufferAttribute&&(u=u.data),t.get(u)}function a(u){u.isInterleavedBufferAttribute&&(u=u.data);let c=t.get(u);c&&(i.deleteBuffer(c.buffer),t.delete(u))}function o(u,c){if(u.isInterleavedBufferAttribute&&(u=u.data),u.isGLBufferAttribute){let f=t.get(u);(!f||f.version<u.version)&&t.set(u,{buffer:u.buffer,type:u.type,bytesPerElement:u.elementSize,version:u.version});return}let l=t.get(u);if(l===void 0)t.set(u,e(u,c));else if(l.version<u.version){if(l.size!==u.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,u,c),l.version=u.version}}return{get:r,remove:a,update:o}}var Sp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,bp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ep=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,wp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ap=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Rp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Cp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Pp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Ip=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Lp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Dp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Np=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Up=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Fp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Op=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Bp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,zp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,kp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Vp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Gp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Wp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,qp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Xp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Yp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Zp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,$p=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Kp="gl_FragColor = linearToOutputTexel( gl_FragColor );",jp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Qp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,t0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,n0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,i0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,s0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,r0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,a0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,o0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,l0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,c0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,u0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,h0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,f0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,d0=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,p0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,m0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,g0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,x0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,v0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,_0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,y0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,M0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,S0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,b0=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,E0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,w0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,A0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,R0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,C0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,P0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,I0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,L0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,D0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,N0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,U0=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,F0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,B0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,z0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,k0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,H0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,V0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,W0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,q0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,X0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Y0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Z0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,J0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,K0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,j0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Q0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,tm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,em=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,nm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,im=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,sm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,rm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,am=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,om=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,cm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,um=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,hm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,fm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,pm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,mm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,gm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,xm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ym=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Mm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Sm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Em=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Am=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Rm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Pm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Lm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Nm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Um=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Fm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Om=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,km=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Vm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ym=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$m=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Jm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Km=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Qm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,tg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Zt={alphahash_fragment:Sp,alphahash_pars_fragment:bp,alphamap_fragment:Ep,alphamap_pars_fragment:wp,alphatest_fragment:Tp,alphatest_pars_fragment:Ap,aomap_fragment:Rp,aomap_pars_fragment:Cp,batching_pars_vertex:Pp,batching_vertex:Ip,begin_vertex:Lp,beginnormal_vertex:Dp,bsdfs:Np,iridescence_fragment:Up,bumpmap_pars_fragment:Fp,clipping_planes_fragment:Op,clipping_planes_pars_fragment:Bp,clipping_planes_pars_vertex:zp,clipping_planes_vertex:kp,color_fragment:Hp,color_pars_fragment:Vp,color_pars_vertex:Gp,color_vertex:Wp,common:qp,defaultnormal_vertex:Xp,displacementmap_pars_vertex:Yp,displacementmap_vertex:Zp,emissivemap_fragment:$p,emissivemap_pars_fragment:Jp,colorspace_fragment:Kp,colorspace_pars_fragment:jp,envmap_fragment:Qp,envmap_common_pars_fragment:t0,envmap_pars_fragment:e0,envmap_pars_vertex:n0,envmap_physical_pars_fragment:d0,envmap_vertex:i0,fog_vertex:s0,fog_pars_vertex:r0,fog_fragment:a0,fog_pars_fragment:o0,gradientmap_pars_fragment:l0,lightmap_pars_fragment:c0,lights_lambert_fragment:u0,lights_lambert_pars_fragment:h0,lights_pars_begin:f0,lights_toon_fragment:p0,lights_toon_pars_fragment:m0,lights_phong_fragment:g0,lights_phong_pars_fragment:x0,lights_physical_fragment:v0,lights_physical_pars_fragment:_0,lights_fragment_begin:y0,lights_fragment_maps:M0,lights_fragment_end:S0,lightprobes_pars_fragment:b0,logdepthbuf_fragment:E0,logdepthbuf_pars_fragment:w0,logdepthbuf_pars_vertex:T0,logdepthbuf_vertex:A0,map_fragment:R0,map_pars_fragment:C0,map_particle_fragment:P0,map_particle_pars_fragment:I0,metalnessmap_fragment:L0,metalnessmap_pars_fragment:D0,morphinstance_vertex:N0,morphcolor_vertex:U0,morphnormal_vertex:F0,morphtarget_pars_vertex:O0,morphtarget_vertex:B0,normal_fragment_begin:z0,normal_fragment_maps:k0,normal_pars_fragment:H0,normal_pars_vertex:V0,normal_vertex:G0,normalmap_pars_fragment:W0,clearcoat_normal_fragment_begin:q0,clearcoat_normal_fragment_maps:X0,clearcoat_pars_fragment:Y0,iridescence_pars_fragment:Z0,opaque_fragment:$0,packing:J0,premultiplied_alpha_fragment:K0,project_vertex:j0,dithering_fragment:Q0,dithering_pars_fragment:tm,roughnessmap_fragment:em,roughnessmap_pars_fragment:nm,shadowmap_pars_fragment:im,shadowmap_pars_vertex:sm,shadowmap_vertex:rm,shadowmask_pars_fragment:am,skinbase_vertex:om,skinning_pars_vertex:lm,skinning_vertex:cm,skinnormal_vertex:um,specularmap_fragment:hm,specularmap_pars_fragment:fm,tonemapping_fragment:dm,tonemapping_pars_fragment:pm,transmission_fragment:mm,transmission_pars_fragment:gm,uv_pars_fragment:xm,uv_pars_vertex:vm,uv_vertex:_m,worldpos_vertex:ym,background_vert:Mm,background_frag:Sm,backgroundCube_vert:bm,backgroundCube_frag:Em,cube_vert:wm,cube_frag:Tm,depth_vert:Am,depth_frag:Rm,distance_vert:Cm,distance_frag:Pm,equirect_vert:Im,equirect_frag:Lm,linedashed_vert:Dm,linedashed_frag:Nm,meshbasic_vert:Um,meshbasic_frag:Fm,meshlambert_vert:Om,meshlambert_frag:Bm,meshmatcap_vert:zm,meshmatcap_frag:km,meshnormal_vert:Hm,meshnormal_frag:Vm,meshphong_vert:Gm,meshphong_frag:Wm,meshphysical_vert:qm,meshphysical_frag:Xm,meshtoon_vert:Ym,meshtoon_frag:Zm,points_vert:$m,points_frag:Jm,shadow_vert:Km,shadow_frag:jm,sprite_vert:Qm,sprite_frag:tg},cs=class extends qe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new ts(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Us(5,5,5),r=new ae({name:"CubemapFromEquirect",uniforms:ls(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Fe,blending:ss});r.uniforms.tEquirect.value=e;let a=new Kt(s,r),o=e.minFilter;return e.minFilter===Ke&&(e.minFilter=me),new Ui(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},zo=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Ui(1,10,null),this._boxMesh=new Kt(new Us(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===vi||t.mapping===Fi?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zh(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Yh(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Yh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ko(i,t,e){return new cs(i,{minFilter:Ke,generateMipmaps:t,type:Xe,colorSpace:Ji,depthBuffer:e})}function Hs(i,t,e){return new ae({name:i,uniforms:t,vertexShader:Zt.cube_vert,fragmentShader:e,side:Fe,blending:ss,depthTest:!1,depthWrite:!1})}function Yh(i){return Hs(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Zh(i){return Hs(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var eg=256,$h=256,ng=512,Nc=class{constructor(t){this._cubeMapGenerator=new zo(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Fo(6/r),16),eg),o=Math.min(2*a,$h),u=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(r*r-c*c/3-u*u/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=ko(a,!1,!1),n.texture.minFilter=me);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=ig());let h=this._blurMaterial.uniforms;return h.envMap.value=f.texture,h.falloff.value=-.5/(l*l),h.level.value=Math.log2(f.width/o),h.sourceSize.value=o,h.radius.value=a>16?Math.ceil(4*l/u):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===vi||t.mapping===Fi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Fo(s),$h),ng);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ko(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function ig(){return Hs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Mt={common:{diffuse:{value:new ie(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Bt},alphaMap:{value:null},alphaMapTransform:{value:new Bt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Bt}},envmap:{envMap:{value:null},envMapRotation:{value:new Bt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Bt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Bt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Bt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Bt},normalScale:{value:new Pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Bt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Bt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Bt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Bt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ie(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ie(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Bt},alphaTest:{value:0},uvTransform:{value:new Bt}},sprite:{diffuse:{value:new ie(16777215)},opacity:{value:1},center:{value:new Pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Bt},alphaMap:{value:null},alphaMapTransform:{value:new Bt},alphaTest:{value:0}}},si={basic:{uniforms:Qe([Mt.common,Mt.specularmap,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:Qe([Mt.common,Mt.specularmap,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.fog,Mt.lights,{emissive:{value:new ie(0)},envMapIntensity:{value:1}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:Qe([Mt.common,Mt.specularmap,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.fog,Mt.lights,{emissive:{value:new ie(0)},specular:{value:new ie(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:Qe([Mt.common,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.roughnessmap,Mt.metalnessmap,Mt.fog,Mt.lights,{emissive:{value:new ie(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:Qe([Mt.common,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.gradientmap,Mt.fog,Mt.lights,{emissive:{value:new ie(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:Qe([Mt.common,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:Qe([Mt.points,Mt.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:Qe([Mt.common,Mt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:Qe([Mt.common,Mt.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:Qe([Mt.common,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:Qe([Mt.sprite,Mt.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Bt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Bt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distance:{uniforms:Qe([Mt.common,Mt.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distance_vert,fragmentShader:Zt.distance_frag},shadow:{uniforms:Qe([Mt.lights,Mt.fog,{color:{value:new ie(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};si.physical={uniforms:Qe([si.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Bt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Bt},clearcoatNormalScale:{value:new Pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Bt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Bt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Bt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Bt},sheen:{value:0},sheenColor:{value:new ie(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Bt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Bt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Bt},transmissionSamplerSize:{value:new Pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Bt},attenuationDistance:{value:0},attenuationColor:{value:new ie(0)},specularColor:{value:new ie(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Bt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Bt},anisotropyVector:{value:new Pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Bt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};var Oo={r:0,b:0,g:0},sg=new Dt,gf=new Bt;gf.set(-1,0,0,0,1,0,0,0,1);function rg(i,t,e,n,s,r){let a=new ie(0),o=s===!0?0:1,u,c,l=null,f=0,h=null,d=new WeakMap,p=null;function x(E){let b=E.isScene===!0?E.background:null;if(b&&b.isTexture){let v=b.mapping;(v===vi||v===Fi||v===vr||v===_r)&&E.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(E):b=t.get(b)}return b}function m(E){let b=E.background,v=d.get(E);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},d.set(E,v));let T=E.backgroundBlurriness;if(v.texture!==b||v.version!==b.pmremVersion||v.blurriness!==T){let F=b.image;if(!(F&&(b.isCubeTexture===!0?F.length===6&&F.includes(void 0)===!1:F.height>0)))return null;p===null&&(p=new Nc(i)),v.renderTarget=p.fromTexture(b,T,v.renderTarget),v.texture!==b&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),b.addEventListener("dispose",v.onTextureDispose),v.texture=b),v.version=b.pmremVersion,v.blurriness=T}return v.renderTarget.texture}function g(E){let b=!1,v=x(E);v===null?S(a,o):v&&v.isColor&&(S(v,1),b=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(E,b){let v=x(b);v&&v.isCubeTexture?(c===void 0&&(c=new Kt(new Us(1,1,1),new ae({name:"BackgroundCubeMaterial",uniforms:ls(si.backgroundCube.uniforms),vertexShader:si.backgroundCube.vertexShader,fragmentShader:si.backgroundCube.fragmentShader,side:Fe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,F,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(sg.makeRotationFromEuler(b.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(gf),c.material.toneMapped=Qt.getTransfer(v.colorSpace)!==oe,(l!==v||f!==v.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,l=v,f=v.version,h=i.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(u===void 0&&(u=new Kt(new Wn(2,2),new ae({name:"BackgroundMaterial",uniforms:ls(si.background.uniforms),vertexShader:si.background.vertexShader,fragmentShader:si.background.fragmentShader,side:_n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),Object.defineProperty(u.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(u)),u.material.uniforms.t2D.value=v,u.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,u.material.toneMapped=Qt.getTransfer(v.colorSpace)!==oe,v.matrixAutoUpdate===!0&&v.updateMatrix(),u.material.uniforms.uvTransform.value.copy(v.matrix),(l!==v||f!==v.version||h!==i.toneMapping)&&(u.material.needsUpdate=!0,l=v,f=v.version,h=i.toneMapping),u.layers.enableAll(),E.unshift(u,u.geometry,u.material,0,0,null))}function S(E,b){E.getRGB(Oo,bc(i)),e.buffers.color.setClear(Oo.r,Oo.g,Oo.b,b,r)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(E,b=1){a.set(E),o=b,S(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,S(a,o)},render:g,addToRenderList:_,dispose:y}}function ag(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,a=!1;function o(M,P,R,D,O){let z=!1,L=f(M,D,R,P);r!==L&&(r=L,c(r.object)),z=d(M,D,R,O),z&&p(M,D,R,O),O!==null&&t.update(O,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,y(M,P,R,D),O!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function u(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function l(M){return i.deleteVertexArray(M)}function f(M,P,R,D){let O=D.wireframe===!0,z=n[P.id];z===void 0&&(z={},n[P.id]=z);let L=M.isInstancedMesh===!0?M.id:0,B=z[L];B===void 0&&(B={},z[L]=B);let U=B[R.id];U===void 0&&(U={},B[R.id]=U);let G=U[O];return G===void 0&&(G=h(u()),U[O]=G),G}function h(M){let P=[],R=[],D=[];for(let O=0;O<e;O++)P[O]=0,R[O]=0,D[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:R,attributeDivisors:D,object:M,attributes:{},index:null}}function d(M,P,R,D){let O=r.attributes,z=P.attributes,L=0,B=R.getAttributes();for(let U in B)if(B[U].location>=0){let Z=O[U],st=z[U];if(st===void 0&&(U==="instanceMatrix"&&M.instanceMatrix&&(st=M.instanceMatrix),U==="instanceColor"&&M.instanceColor&&(st=M.instanceColor)),Z===void 0||Z.attribute!==st||st&&Z.data!==st.data)return!0;L++}return r.attributesNum!==L||r.index!==D}function p(M,P,R,D){let O={},z=P.attributes,L=0,B=R.getAttributes();for(let U in B)if(B[U].location>=0){let Z=z[U];Z===void 0&&(U==="instanceMatrix"&&M.instanceMatrix&&(Z=M.instanceMatrix),U==="instanceColor"&&M.instanceColor&&(Z=M.instanceColor));let st={};st.attribute=Z,Z&&Z.data&&(st.data=Z.data),O[U]=st,L++}r.attributes=O,r.attributesNum=L,r.index=D}function x(){let M=r.newAttributes;for(let P=0,R=M.length;P<R;P++)M[P]=0}function m(M){g(M,0)}function g(M,P){let R=r.newAttributes,D=r.enabledAttributes,O=r.attributeDivisors;R[M]=1,D[M]===0&&(i.enableVertexAttribArray(M),D[M]=1),O[M]!==P&&(i.vertexAttribDivisor(M,P),O[M]=P)}function _(){let M=r.newAttributes,P=r.enabledAttributes;for(let R=0,D=P.length;R<D;R++)P[R]!==M[R]&&(i.disableVertexAttribArray(R),P[R]=0)}function S(M,P,R,D,O,z,L){L===!0?i.vertexAttribIPointer(M,P,R,O,z):i.vertexAttribPointer(M,P,R,D,O,z)}function y(M,P,R,D){x();let O=D.attributes,z=R.getAttributes(),L=P.defaultAttributeValues;for(let B in z){let U=z[B];if(U.location>=0){let G=O[B];if(G===void 0&&(B==="instanceMatrix"&&M.instanceMatrix&&(G=M.instanceMatrix),B==="instanceColor"&&M.instanceColor&&(G=M.instanceColor)),G!==void 0){let Z=G.normalized,st=G.itemSize,ut=t.get(G);if(ut===void 0)continue;let W=ut.buffer,nt=ut.type,J=ut.bytesPerElement,rt=nt===i.INT||nt===i.UNSIGNED_INT||G.gpuType===ja;if(G.isInterleavedBufferAttribute){let at=G.data,It=at.isInterleavedBuffer===!0?at.stride:at.itemSize,j=G.offset;if(at.isInstancedInterleavedBuffer||at.isInstancedBufferAttribute){for(let it=0;it<U.locationSize;it++)g(U.location+it,at.meshPerAttribute);M.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let it=0;it<U.locationSize;it++)m(U.location+it);i.bindBuffer(i.ARRAY_BUFFER,W);for(let it=0;it<U.locationSize;it++)S(U.location+it,st/U.locationSize,nt,Z,It*J,(j+st/U.locationSize*it)*J,rt)}else{if(G.isInstancedBufferAttribute){for(let at=0;at<U.locationSize;at++)g(U.location+at,G.meshPerAttribute);M.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let at=0;at<U.locationSize;at++)m(U.location+at);i.bindBuffer(i.ARRAY_BUFFER,W);for(let at=0;at<U.locationSize;at++)S(U.location+at,st/U.locationSize,nt,Z,st*J,st/U.locationSize*at*J,rt)}}else if(L!==void 0){let Z=L[B];if(Z!==void 0)switch(Z.length){case 2:i.vertexAttrib2fv(U.location,Z);break;case 3:i.vertexAttrib3fv(U.location,Z);break;case 4:i.vertexAttrib4fv(U.location,Z);break;default:i.vertexAttrib1fv(U.location,Z)}}}}_()}function E(){F();for(let M in n){let P=n[M];for(let R in P){let D=P[R];for(let O in D){let z=D[O];for(let L in z)l(z[L].object),delete z[L];delete D[O]}}delete n[M]}}function b(M){if(n[M.id]===void 0)return;let P=n[M.id];for(let R in P){let D=P[R];for(let O in D){let z=D[O];for(let L in z)l(z[L].object),delete z[L];delete D[O]}}delete n[M.id]}function v(M){for(let P in n){let R=n[P];for(let D in R){let O=R[D];if(O[M.id]===void 0)continue;let z=O[M.id];for(let L in z)l(z[L].object),delete z[L];delete O[M.id]}}}function T(M){for(let P in n){let R=n[P],D=M.isInstancedMesh===!0?M.id:0,O=R[D];if(O!==void 0){for(let z in O){let L=O[z];for(let B in L)l(L[B].object),delete L[B];delete O[z]}delete R[D],Object.keys(R).length===0&&delete n[P]}}}function F(){I(),a=!0,r!==s&&(r=s,c(r.object))}function I(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:F,resetDefaultState:I,dispose:E,releaseStatesOfGeometry:b,releaseStatesOfObject:T,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:_}}function og(i,t,e){let n;function s(u){n=u}function r(u,c){i.drawArrays(n,u,c),e.update(c,n,1)}function a(u,c,l){l!==0&&(i.drawArraysInstanced(n,u,c,l),e.update(c,n,l))}function o(u,c,l){if(l===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,u,0,c,0,l);let h=0;for(let d=0;d<l;d++)h+=c[d];e.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function lg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let v=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(v){return!(v!==an&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){let T=v===Xe&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==je&&v!==fn&&!T&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function u(v){if(v==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",l=u(c);l!==c&&(Ht("WebGLRenderer:",c,"not supported, using",l,"instead."),c=l);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Ht("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Ht("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:u,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:_,maxVaryings:S,maxFragmentUniforms:y,maxSamples:E,samples:b}}function cg(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Vn,o=new Bt,u={value:null,needsUpdate:!1};this.uniform=u,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let d=f.length!==0||h||n!==0||s;return s=h,n=f.length,d},this.beginShadows=function(){r=!0,l(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){e=l(f,h,0)},this.setState=function(f,h,d){let p=f.clippingPlanes,x=f.clipIntersection,m=f.clipShadows,g=i.get(f);if(!s||p===null||p.length===0||r&&!m)r?l(null):c();else{let _=r?0:n,S=_*4,y=g.clippingState||null;u.value=y,y=l(p,h,S,d);for(let E=0;E!==S;++E)y[E]=e[E];g.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function c(){u.value!==e&&(u.value=e,u.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function l(f,h,d,p){let x=f!==null?f.length:0,m=null;if(x!==0){if(m=u.value,p!==!0||m===null){let g=d+x*4,_=h.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,y=d;S!==x;++S,y+=4)a.copy(f[S]).applyMatrix4(_,o),a.normal.toArray(m,y),m[y+3]=a.constant}u.value=m,u.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var Jh=256,ug=3,hg=20,xf=256,vf=16,fg=3,dg=new k,pg=new ie,Ho=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new zo(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=dg}=r,u=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);e>0&&(l.texture.mipmapsAutoUpdate=!1);let f=u.autoClear,h=u.autoClearColor,d=u.autoClearDepth,p=u.autoClearStencil,x=t.background;u.autoClear=!0,u.autoClearColor=!0,u.autoClearDepth=!0,u.autoClearStencil=!0,x===null&&(t.background=u.getClearColor(pg));let m=new Ui(n,s,l);return m.position.copy(o),m.update(u,t),u.autoClear=f,u.autoClearColor=h,u.autoClearDepth=d,u.autoClearStencil=p,t.background=x,e>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Jh,Fo(t))}_fromTexture(t,e){t.mapping===vi||t.mapping===Fi?this._setSize(t.image.length===0?Jh:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=ko(t,!1,!1),n=Math.log2(t)-ug;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ko(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=mg(),this._integrationMaterial=gg());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/vf);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-fg)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let u=o>0?Math.log2(e)+.5*Math.log2(6/(xf*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=u,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=xg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function mg(){return Hs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${xf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gg(){return Hs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:vf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function xg(){return Hs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${hg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function vg(i){let t=new WeakMap,e=new WeakMap,n=null;function s(h,d=!1){return h==null?null:d?a(h):r(h)}function r(h){if(h&&h.isTexture){let d=h.mapping;if(d===vr||d===_r)if(t.has(h)){let p=t.get(h).texture;return o(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let x=new cs(p.height);return x.fromEquirectangularTexture(i,h),t.set(h,x),h.addEventListener("dispose",c),o(x.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let d=h.mapping,p=d===vr||d===_r,x=d===vi||d===Fi;if(p||x){let m=e.get(h),g=m!==void 0?m.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==g)return n===null&&(n=new Ho(i)),m=p?n.fromEquirectangular(h,m):n.fromCubemap(h,m),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),m.texture;if(m!==void 0)return m.texture;{let _=h.image;return p&&_&&_.height>0||x&&_&&u(_)?(n===null&&(n=new Ho(i)),m=p?n.fromEquirectangular(h):n.fromCubemap(h),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),h.addEventListener("dispose",l),m.texture):null}}}return h}function o(h,d){return d===vr?h.mapping=vi:d===_r&&(h.mapping=Fi),h}function u(h){let d=0,p=6;for(let x=0;x<p;x++)h[x]!==void 0&&d++;return d===p}function c(h){let d=h.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function l(h){let d=h.target;d.removeEventListener("dispose",l);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function _g(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&jn("WebGLRenderer: "+n+" extension not supported."),s}}}function yg(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){u(p.target)}function u(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function l(p){let x=p.attributes;for(let m in x)t.update(x[m],i.ARRAY_BUFFER)}function f(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let _=x!==null?x.count:m.count-1,S=m.count>=65535?Ls:Is,y=new S(Math.ceil(_/3)*6,1),E=y.array;if(x!==null){let v=x.array;g=x.version;for(let T=0,F=0;T<_;T+=3){let I=v[T+0],M=v[T+1],P=v[T+2];E[F++]=I,E[F++]=M,E[F++]=M,E[F++]=P,E[F++]=P,E[F++]=I}}else{g=m.version;for(let v=0,T=0;v<_;v+=3){let F=v+0,I=v+1,M=v+2;E[T++]=F,E[T++]=I,E[T++]=I,E[T++]=M,E[T++]=M,E[T++]=F}}y.version=g;let b=r.get(p);b&&t.remove(b),r.set(p,y)}function h(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in s){let x=s[p].deref();x!==void 0&&u(x)}}return{get:c,update:l,getWireframeAttribute:h,dispose:d}}function Mg(i,t,e){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function u(f,h){i.drawElements(n,h,r,f*a),e.update(h,n,1)}function c(f,h,d){d!==0&&(i.drawElementsInstanced(n,h,r,f*a,d),e.update(h,n,d))}function l(f,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,f,0,d);let x=0;for(let m=0;m<d;m++)x+=h[m];e.update(x,n,1)}this.setMode=s,this.setIndex=o,this.render=u,this.renderInstances=c,this.renderMultiDraw=l}function Sg(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Ot("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function bg(i,t,e){let n=new WeakMap,s=new Jt;function r(a,o,u){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=l!==void 0?l.length:0,h=n.get(o);if(h===void 0||h.count!==f){let F=function(){v.dispose(),n.delete(o),o.removeEventListener("dispose",F)};h!==void 0&&h.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],S=0;d===!0&&(S=1),p===!0&&(S=2),x===!0&&(S=3);let y=o.attributes.position.count*S,E=1;y>t.maxTextureSize&&(E=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let b=new Float32Array(y*E*4*f),v=new Ki(b,y,E,f);v.type=fn,v.needsUpdate=!0;let T=S*4;for(let I=0;I<f;I++){let M=m[I],P=g[I],R=_[I],D=y*E*4*I;for(let O=0;O<M.count;O++){let z=O*T;d===!0&&(s.fromBufferAttribute(M,O),b[D+z+0]=s.x,b[D+z+1]=s.y,b[D+z+2]=s.z,b[D+z+3]=0),p===!0&&(s.fromBufferAttribute(P,O),b[D+z+4]=s.x,b[D+z+5]=s.y,b[D+z+6]=s.z,b[D+z+7]=0),x===!0&&(s.fromBufferAttribute(R,O),b[D+z+8]=s.x,b[D+z+9]=s.y,b[D+z+10]=s.z,b[D+z+11]=R.itemSize===4?s.w:1)}}h={count:f,texture:v,size:new Pt(y,E)},n.set(o,h),o.addEventListener("dispose",F)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)u.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=o.morphTargetsRelative?1:1-d;u.getUniforms().setValue(i,"morphTargetBaseInfluence",p),u.getUniforms().setValue(i,"morphTargetInfluences",c)}u.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),u.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function Eg(i,t,e,n,s){let r=new WeakMap;function a(c){let l=s.render.frame,f=c.geometry,h=t.get(c,f);if(r.get(h)!==l&&(t.update(h),r.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",u)===!1&&c.addEventListener("dispose",u),r.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==l&&(d.update(),r.set(d,l))}return h}function o(){r=new WeakMap}function u(c){let l=c.target;l.removeEventListener("dispose",u),n.releaseStatesOfObject(l),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:a,dispose:o}}var wg={[nc]:"LINEAR_TONE_MAPPING",[ic]:"REINHARD_TONE_MAPPING",[sc]:"CINEON_TONE_MAPPING",[rc]:"ACES_FILMIC_TONE_MAPPING",[oc]:"AGX_TONE_MAPPING",[lc]:"NEUTRAL_TONE_MAPPING",[ac]:"CUSTOM_TONE_MAPPING"};function Tg(i,t,e,n,s,r){let a=new qe(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,u=null,c=null,l=new he;l.setAttribute("position",new ne([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new ne([0,2,0,0,2,0],2));let f=new Ua({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new Kt(l,f),d=new Za(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,_=null,S=[],y=!1,E=performance.now();this.setSize=function(b,v){a.setSize(b,v),o!==null&&o.setSize(b,v),u!==null&&u.setSize(b,v);for(let T=0;T<S.length;T++){let F=S[T];F.setSize&&F.setSize(b,v)}},this.setEffects=function(b){S=b,y=S.length>0&&S[0].isRenderPass===!0;let v=a.width,T=a.height;S.length>0&&o===null&&(o=new qe(v,T,{type:Xe,depthBuffer:!1,stencilBuffer:!1}),u=new qe(v,T,{type:Xe,depthBuffer:!1,stencilBuffer:!1}));let F=s===!0&&S.some(I=>I.needsDepthTexture===!0);F!==(a.depthTexture!==null)&&(F===!0&&c===null&&(c=new sn(v,T),r===!0&&(c.format=ni,c.type=as)),a.dispose(),a.depthTexture=F?c:null,a.resolveDepthBuffer=F,a.storeMultisampledDepthBuffer=F);for(let I=0;I<S.length;I++){let M=S[I];M.setSize&&M.setSize(v,T),F&&M.needsDepthTexture===!0&&M.setDepthTexture&&M.setDepthTexture(c)}},this.begin=function(b,v){if(m||b.toneMapping===Ln&&S.length===0)return!1;if(_=v,v!==null){let T=v.width,F=v.height;(a.width!==T||a.height!==F)&&this.setSize(T,F)}return y===!1&&b.setRenderTarget(a),g=b.toneMapping,b.toneMapping=Ln,!0},this.hasRenderPass=function(){return y},this.end=function(b){b.toneMapping=g,m=!0;let v=performance.now(),T=(v-E)/1e3;E=v;let F=a,I=o;for(let M=0;M<S.length;M++){let P=S[M];P.enabled!==!1&&(P.render(b,I,F,T),P.needsSwap!==!1&&(F=I,I=I===o?u:o))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,f.defines={},Qt.getTransfer(p)===oe&&(f.defines.SRGB_TRANSFER="");let M=wg[x];M&&(f.defines[M]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=F.texture,b.setRenderTarget(_),b.render(h,d),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),u!==null&&u.dispose(),c!==null&&c.dispose(),l.dispose(),f.dispose()}}var _f=new nn,yf=new sn(1,1),Mf=new cr(1),Sf=new Ki,bf=new mi,Ef=new ts,Kh=[],jh=[],Qh=new Float32Array(16),tf=new Float32Array(9),ef=new Float32Array(4);function Vs(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Kh[s];if(r===void 0&&(r=new Float32Array(s),Kh[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Oe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Go(i,t){let e=jh[t];e===void 0&&(e=new Int32Array(t),jh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Ag(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Rg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2fv(this.addr,t),Be(e,t)}}function Cg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;i.uniform3fv(this.addr,t),Be(e,t)}}function Pg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4fv(this.addr,t),Be(e,t)}}function Ig(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;ef.set(n),i.uniformMatrix2fv(this.addr,!1,ef),Be(e,n)}}function Lg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;tf.set(n),i.uniformMatrix3fv(this.addr,!1,tf),Be(e,n)}}function Dg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;Qh.set(n),i.uniformMatrix4fv(this.addr,!1,Qh),Be(e,n)}}function Ng(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Ug(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2iv(this.addr,t),Be(e,t)}}function Fg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3iv(this.addr,t),Be(e,t)}}function Og(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4iv(this.addr,t),Be(e,t)}}function Bg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function zg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2uiv(this.addr,t),Be(e,t)}}function kg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3uiv(this.addr,t),Be(e,t)}}function Hg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4uiv(this.addr,t),Be(e,t)}}function Wo(i){return i.version===0&&(i.compareFunction=_c,i.needsUpdate=!0),i}function Vg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Wo(yf):r=_f,e.setTexture2D(t||r,s)}function Gg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||bf,s)}function Wg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Wo(Mf):r=Ef,e.setTextureCube(t||r,s)}function qg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Sf,s)}function Xg(i){switch(i){case 5126:return Ag;case 35664:return Rg;case 35665:return Cg;case 35666:return Pg;case 35674:return Ig;case 35675:return Lg;case 35676:return Dg;case 5124:case 35670:return Ng;case 35667:case 35671:return Ug;case 35668:case 35672:return Fg;case 35669:case 35673:return Og;case 5125:return Bg;case 36294:return zg;case 36295:return kg;case 36296:return Hg;case 35678:case 36198:case 36298:case 36306:case 35682:return Vg;case 35679:case 36299:case 36307:return Gg;case 35680:case 36300:case 36308:case 36293:return Wg;case 36289:case 36303:case 36311:case 36292:return qg}}function Yg(i,t){i.uniform1fv(this.addr,t)}function Zg(i,t){let e=Vs(t,this.size,2);i.uniform2fv(this.addr,e)}function $g(i,t){let e=Vs(t,this.size,3);i.uniform3fv(this.addr,e)}function Jg(i,t){let e=Vs(t,this.size,4);i.uniform4fv(this.addr,e)}function Kg(i,t){let e=Vs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function jg(i,t){let e=Vs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Qg(i,t){let e=Vs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function tx(i,t){i.uniform1iv(this.addr,t)}function ex(i,t){i.uniform2iv(this.addr,t)}function nx(i,t){i.uniform3iv(this.addr,t)}function ix(i,t){i.uniform4iv(this.addr,t)}function sx(i,t){i.uniform1uiv(this.addr,t)}function rx(i,t){i.uniform2uiv(this.addr,t)}function ax(i,t){i.uniform3uiv(this.addr,t)}function ox(i,t){i.uniform4uiv(this.addr,t)}function lx(i,t,e){let n=this.cache,s=t.length,r=Go(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Wo(yf):a=_f;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function cx(i,t,e){let n=this.cache,s=t.length,r=Go(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||bf,r[a])}function ux(i,t,e){let n=this.cache,s=t.length,r=Go(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Wo(Mf):a=Ef;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function hx(i,t,e){let n=this.cache,s=t.length,r=Go(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Sf,r[a])}function fx(i){switch(i){case 5126:return Yg;case 35664:return Zg;case 35665:return $g;case 35666:return Jg;case 35674:return Kg;case 35675:return jg;case 35676:return Qg;case 5124:case 35670:return tx;case 35667:case 35671:return ex;case 35668:case 35672:return nx;case 35669:case 35673:return ix;case 5125:return sx;case 36294:return rx;case 36295:return ax;case 36296:return ox;case 35678:case 36198:case 36298:case 36306:case 35682:return lx;case 35679:case 36299:case 36307:return cx;case 35680:case 36300:case 36308:case 36293:return ux;case 36289:case 36303:case 36311:case 36292:return hx}}var Uc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Xg(e.type)}},Fc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=fx(e.type)}},Oc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Lc=/(\w+)(\])?(\[|\.)?/g;function nf(i,t){i.seq.push(t),i.map[t.id]=t}function dx(i,t,e){let n=i.name,s=n.length;for(Lc.lastIndex=0;;){let r=Lc.exec(n),a=Lc.lastIndex,o=r[1],u=r[2]==="]",c=r[3];if(u&&(o=o|0),c===void 0||c==="["&&a+2===s){nf(e,c===void 0?new Uc(o,i,t):new Fc(o,i,t));break}else{let f=e.map[o];f===void 0&&(f=new Oc(o),nf(e,f)),e=f}}}var ks=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),u=t.getUniformLocation(e,o.name);dx(o,u,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],u=n[o.id];u.needsUpdate!==!1&&o.setValue(t,u.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function sf(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var px=37297,mx=0;function gx(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var rf=new Bt;function xx(i){Qt._getMatrix(rf,Qt.workingColorSpace,i);let t=`mat3( ${rf.elements.map(e=>e.toFixed(4))} )`;switch(Qt.getTransfer(i)){case er:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return Ht("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function af(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+gx(i.getShaderSource(t),o)}else return r}function vx(i,t){let e=xx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var _x={[nc]:"Linear",[ic]:"Reinhard",[sc]:"Cineon",[rc]:"ACESFilmic",[oc]:"AgX",[lc]:"Neutral",[ac]:"Custom"};function yx(i,t){let e=_x[t];return e===void 0?(Ht("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Bo=new k;function Mx(){Qt.getLuminanceCoefficients(Bo);let i=Bo.x.toFixed(4),t=Bo.y.toFixed(4),e=Bo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Sx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rr).join(`
`)}function bx(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Ex(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Rr(i){return i!==""}function of(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function lf(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var wx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Bc(i){return i.replace(wx,Tx)}function Tx(i,t){let e=Zt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Bc(e)}var Ax=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cf(i){return i.replace(Ax,Rx)}function Rx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function uf(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Cx={[xr]:"SHADOWMAP_TYPE_PCF",[Os]:"SHADOWMAP_TYPE_VSM"};function Px(i){return Cx[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ix={[Fi]:"ENVMAP_MODE_REFRACTION"};function Lx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Ix[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Dx={[ec]:"ENVMAP_BLENDING_MULTIPLY",[bh]:"ENVMAP_BLENDING_MIX",[Eh]:"ENVMAP_BLENDING_ADD"};function Nx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Dx[i.combine]||"ENVMAP_BLENDING_NONE"}function Ux(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,u=Px(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",l=Lx(e),f=Nx(e),h=Sx(e),d=bx(r),p=s.createProgram(),x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Rr).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Rr).join(`
`),m.length>0&&(m+=`
`)):(x=[uf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+u:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rr).join(`
`),m=[uf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+l:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+u:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ln?"#define TONE_MAPPING":"",e.toneMapping!==Ln?Zt.tonemapping_pars_fragment:"",e.toneMapping!==Ln?yx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,vx("linearToOutputTexel",e.outputColorSpace),Mx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Rr).join(`
`)),a=Bc(a),a=of(a,e),a=lf(a,e),o=Bc(o),o=of(o,e),o=lf(o,e),a=cf(a),o=cf(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Ce?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ce?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=g+x+a,S=g+m+o,y=sf(s,s.VERTEX_SHADER,_),E=sf(s,s.FRAGMENT_SHADER,S);s.attachShader(p,y),s.attachShader(p,E),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(I){if(i.debug.checkShaderErrors){let M=s.getProgramInfoLog(p)||"",P=s.getShaderInfoLog(y)||"",R=s.getShaderInfoLog(E)||"",D=M.trim(),O=P.trim(),z=R.trim(),L=!0,B=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(L=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,y,E);else{let U=af(s,y,"vertex"),G=af(s,E,"fragment");Ot("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+D+`
`+U+`
`+G)}else D!==""?Ht("WebGLProgram: Program Info Log:",D):(O===""||z==="")&&(B=!1);B&&(I.diagnostics={runnable:L,programLog:D,vertexShader:{log:O,prefix:x},fragmentShader:{log:z,prefix:m}})}s.deleteShader(y),s.deleteShader(E),v=new ks(s,p),T=Ex(s,p)}let v;this.getUniforms=function(){return v===void 0&&b(this),v};let T;this.getAttributes=function(){return T===void 0&&b(this),T};let F=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=s.getProgramParameter(p,px)),F},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=mx++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=E,this}var Fx=0,zc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new kc(t),e.set(t,n)),n}},kc=class{constructor(t){this.id=Fx++,this.code=t,this.usedTimes=0}};function Ox(i){return i===Oi||i===Er||i===wr}function Bx(i,t,e,n,s,r){let a=new sr,o=new zc,u=new Set,c=[],l=new Map,f=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(v){return u.add(v),v===0?"uv":`uv${v}`}function p(v,T,F,I,M,P){let R=I.fog,D=M.geometry,O=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?I.environment:null,z=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,L=t.get(v.envMap||O,z),B=h[v.type],U=n.precision;v.precision!==null&&(U=n.getMaxPrecision(v.precision),U!==v.precision&&Ht("WebGLProgram.getParameters:",v.precision,"not supported, using",U,"instead."));let G=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,Z=G!==void 0?G.length:0,st=0;D.morphAttributes.position!==void 0&&(st=1),D.morphAttributes.normal!==void 0&&(st=2),D.morphAttributes.color!==void 0&&(st=3);let ut,W,nt,J;if(B){let yt=si[B];ut=yt.vertexShader,W=yt.fragmentShader}else{ut=v.vertexShader,W=v.fragmentShader;let yt=o.getVertexShaderStage(v),Yt=o.getFragmentShaderStage(v);o.update(v,yt,Yt),nt=yt.id,J=Yt.id}let rt=i.getRenderTarget(),at=i.state.buffers.depth.getReversed(),It=M.isInstancedMesh===!0,j=M.isBatchedMesh===!0,it=!!v.map,Et=!!v.matcap,Vt=!!L,Nt=Vt&&L.isPMREMTexture===!0,Me=!!v.aoMap,fe=!!v.lightMap,En=!!v.bumpMap&&v.wireframe===!1,Se=!!v.normalMap,Un=!!v.displacementMap,Ge=!!v.emissiveMap,mn=!!v.metalnessMap,wn=!!v.roughnessMap,Tn=v.anisotropy>0,V=v.clearcoat>0,An=v.diffuseRoughness>0,be=v.dispersion>0,Ee=v.retroreflectivity>0,pt=v.iridescence>0,Ne=v.sheen>0,Ut=v.transmission>0,Wt=Tn&&!!v.anisotropyMap,C=V&&!!v.clearcoatMap,w=V&&!!v.clearcoatNormalMap,q=V&&!!v.clearcoatRoughnessMap,ot=An&&!!v.diffuseRoughnessMap,et=pt&&!!v.iridescenceMap,ft=pt&&!!v.iridescenceThicknessMap,mt=Ne&&!!v.sheenColorMap,Q=Ne&&!!v.sheenRoughnessMap,tt=!!v.specularMap,dt=!!v.specularColorMap,wt=!!v.specularIntensityMap,N=Ut&&!!v.transmissionMap,K=Ut&&!!v.thicknessMap,lt=!!v.gradientMap,ht=!!v.alphaMap,vt=v.alphaTest>0,_t=!!v.alphaHash,Ft=!!v.extensions,ct=Ln;v.toneMapped&&(rt===null||rt.isXRRenderTarget===!0)&&(ct=i.toneMapping);let Xt=Nt?L.isCompressedCubeTexture?L.image[0].mipmaps:L.mipmaps:null,Ct={shaderID:B,shaderType:v.type,shaderName:v.name,vertexShader:ut,fragmentShader:W,defines:v.defines,customVertexShaderID:nt,customFragmentShaderID:J,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:U,batching:j,batchingColor:j&&M._colorsTexture!==null,instancing:It,instancingColor:It&&M.instanceColor!==null,instancingMorph:It&&M.morphTexture!==null,outputColorSpace:rt===null?i.outputColorSpace:rt.isXRRenderTarget===!0?rt.texture.colorSpace:Qt.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:it,matcap:Et,envMap:Vt,envMapMode:Vt&&L.mapping,envMapPMREM:Nt,envMapMaxLod:Nt?Xt.length-1:null,envMapSize:Nt?Xt[0].width:null,aoMap:Me,lightMap:fe,bumpMap:En,normalMap:Se,displacementMap:Un,emissiveMap:Ge,normalMapObjectSpace:Se&&v.normalMapType===Ah,normalMapTangentSpace:Se&&v.normalMapType===xc,packedNormalMap:Se&&v.normalMapType===xc&&Ox(v.normalMap.format),metalnessMap:mn,roughnessMap:wn,anisotropy:Tn,anisotropyMap:Wt,clearcoat:V,clearcoatMap:C,clearcoatNormalMap:w,clearcoatRoughnessMap:q,diffuseRoughness:An,diffuseRoughnessMap:ot,dispersion:be,retroreflection:Ee,iridescence:pt,iridescenceMap:et,iridescenceThicknessMap:ft,sheen:Ne,sheenColorMap:mt,sheenRoughnessMap:Q,specularMap:tt,specularColorMap:dt,specularIntensityMap:wt,transmission:Ut,transmissionMap:N,thicknessMap:K,gradientMap:lt,opaque:v.transparent===!1&&v.blending===Bs&&v.alphaToCoverage===!1,alphaMap:ht,alphaTest:vt,alphaHash:_t,combine:v.combine,mapUv:it&&d(v.map.channel),aoMapUv:Me&&d(v.aoMap.channel),lightMapUv:fe&&d(v.lightMap.channel),bumpMapUv:En&&d(v.bumpMap.channel),normalMapUv:Se&&d(v.normalMap.channel),displacementMapUv:Un&&d(v.displacementMap.channel),emissiveMapUv:Ge&&d(v.emissiveMap.channel),metalnessMapUv:mn&&d(v.metalnessMap.channel),roughnessMapUv:wn&&d(v.roughnessMap.channel),anisotropyMapUv:Wt&&d(v.anisotropyMap.channel),clearcoatMapUv:C&&d(v.clearcoatMap.channel),clearcoatNormalMapUv:w&&d(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&d(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ot&&d(v.diffuseRoughnessMap.channel),iridescenceMapUv:et&&d(v.iridescenceMap.channel),iridescenceThicknessMapUv:ft&&d(v.iridescenceThicknessMap.channel),sheenColorMapUv:mt&&d(v.sheenColorMap.channel),sheenRoughnessMapUv:Q&&d(v.sheenRoughnessMap.channel),specularMapUv:tt&&d(v.specularMap.channel),specularColorMapUv:dt&&d(v.specularColorMap.channel),specularIntensityMapUv:wt&&d(v.specularIntensityMap.channel),transmissionMapUv:N&&d(v.transmissionMap.channel),thicknessMapUv:K&&d(v.thicknessMap.channel),alphaMapUv:ht&&d(v.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(Se||Tn),vertexNormals:!!D.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:M.isPoints===!0&&!!D.attributes.uv&&(it||ht),fog:!!R,useFog:v.fog===!0,fogExp2:!!R&&R.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||D.attributes.normal===void 0&&Se===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:at,skinning:M.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:Z,morphTextureStride:st,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbeGrids:P.filter(yt=>yt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&F.length>0,shadowMapType:i.shadowMap.type,toneMapping:ct,decodeVideoTexture:it&&v.map.isVideoTexture===!0&&Qt.getTransfer(v.map.colorSpace)===oe,decodeVideoTextureEmissive:Ge&&v.emissiveMap.isVideoTexture===!0&&Qt.getTransfer(v.emissiveMap.colorSpace)===oe,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===hn,flipSided:v.side===Fe,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Ft&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ft&&v.extensions.multiDraw===!0||j)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Ct.vertexUv1s=u.has(1),Ct.vertexUv2s=u.has(2),Ct.vertexUv3s=u.has(3),u.clear(),Ct}function x(v){let T=[];if(v.shaderID?T.push(v.shaderID):(T.push(v.customVertexShaderID),T.push(v.customFragmentShaderID)),v.defines!==void 0)for(let F in v.defines)T.push(F),T.push(v.defines[F]);return v.isRawShaderMaterial===!1&&(m(T,v),g(T,v)),T.push(v.customProgramCacheKey),T.join()}function m(v,T){v.push(T.precision),v.push(T.outputColorSpace),v.push(T.envMapMode),v.push(T.envMapPMREM),v.push(T.envMapMaxLod),v.push(T.envMapSize),v.push(T.mapUv),v.push(T.alphaMapUv),v.push(T.lightMapUv),v.push(T.aoMapUv),v.push(T.bumpMapUv),v.push(T.normalMapUv),v.push(T.displacementMapUv),v.push(T.emissiveMapUv),v.push(T.metalnessMapUv),v.push(T.roughnessMapUv),v.push(T.anisotropyMapUv),v.push(T.clearcoatMapUv),v.push(T.clearcoatNormalMapUv),v.push(T.clearcoatRoughnessMapUv),v.push(T.diffuseRoughnessMapUv),v.push(T.iridescenceMapUv),v.push(T.iridescenceThicknessMapUv),v.push(T.sheenColorMapUv),v.push(T.sheenRoughnessMapUv),v.push(T.specularMapUv),v.push(T.specularColorMapUv),v.push(T.specularIntensityMapUv),v.push(T.transmissionMapUv),v.push(T.thicknessMapUv),v.push(T.combine),v.push(T.fogExp2),v.push(T.sizeAttenuation),v.push(T.morphTargetsCount),v.push(T.numSunLights),v.push(T.numDirLights),v.push(T.numPointLights),v.push(T.numSpotLights),v.push(T.numSpotLightMaps),v.push(T.numHemiLights),v.push(T.numRectAreaLights),v.push(T.numSunLightShadows),v.push(T.numDirLightShadows),v.push(T.numPointLightShadows),v.push(T.numSpotLightShadows),v.push(T.numSpotLightShadowsWithMaps),v.push(T.numLightProbeGrids),v.push(T.shadowMapType),v.push(T.toneMapping),v.push(T.numClippingPlanes),v.push(T.numClipIntersection),v.push(T.depthPacking)}function g(v,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.diffuseRoughness&&a.enable(25),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function _(v){let T=h[v.type],F;if(T){let I=si[T];F=Wh.clone(I.uniforms)}else F=v.uniforms;return F}function S(v,T){let F=l.get(T);return F!==void 0?++F.usedTimes:(F=new Ux(i,T,v,s),c.push(F),l.set(T,F)),F}function y(v){if(--v.usedTimes===0){let T=c.indexOf(v);c[T]=c[c.length-1],c.pop(),l.delete(v.cacheKey),v.destroy()}}function E(v){o.remove(v)}function b(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:_,acquireProgram:S,releaseProgram:y,releaseShaderCache:E,programs:c,dispose:b}}function zx(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,u){i.get(a)[o]=u}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function kx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function hf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function ff(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(h){let d=0;return h.isInstancedMesh&&(d+=2),h.isSkinnedMesh&&(d+=1),d}function o(h,d,p,x,m,g){let _=i[t];return _===void 0?(_={id:h.id,object:h,geometry:d,material:p,materialVariant:a(h),groupOrder:x,renderOrder:h.renderOrder,z:m,group:g},i[t]=_):(_.id=h.id,_.object=h,_.geometry=d,_.material=p,_.materialVariant=a(h),_.groupOrder=x,_.renderOrder=h.renderOrder,_.z=m,_.group=g),t++,_}function u(h,d,p,x,m,g,_){_.reversedDepth===!0&&(m=-m);let S=o(h,d,p,x,m,g);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):e.push(S)}function c(h,d,p,x,m,g){let _=o(h,d,p,x,m,g);p.transmission>0?n.unshift(_):p.transparent===!0?s.unshift(_):e.unshift(_)}function l(h,d){e.length>1&&e.sort(h||kx),n.length>1&&n.sort(d||hf),s.length>1&&s.sort(d||hf)}function f(){for(let h=t,d=i.length;h<d;h++){let p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:u,unshift:c,finish:f,sort:l}}function Hx(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new ff,i.set(n,[a])):s>=r.length?(a=new ff,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Vx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new k,color:new ie};break;case"SpotLight":e={position:new k,direction:new k,color:new ie,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new ie,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new ie,groundColor:new ie};break;case"RectAreaLight":e={color:new ie,position:new k,halfWidth:new k,halfHeight:new k};break}return i[t.id]=e,e}}}function Gx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Wx=0;function qx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Xx(i){let t=new Vx,e=Gx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new k,r=new Dt,a=new Dt;function o(c){let l=0,f=0,h=0,d=0,p=0,x=0,m=0,g=0,_=0,S=0,y=0,E=0,b=0,v=0,T=0,F=0;c.sort(qx);for(let M=0,P=c.length;M<P;M++){let R=c[M],D=R.color,O=R.intensity,z=R.distance,L=null;if(R.shadow&&R.shadow.map&&(R.shadow.map.texture.format===Oi?L=R.shadow.map.texture:L=R.shadow.map.depthTexture||R.shadow.map.texture),R.isAmbientLight)l+=D.r*O,f+=D.g*O,h+=D.b*O;else if(R.isSunLight){let B=t.get(R);if(B.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let U=R.shadow,G=e.get(R);G.shadowIntensity=U.intensity,G.shadowBias=U.bias,G.shadowNormalBias=U.normalBias,G.shadowRadius=U.radius,G.shadowMapSize.copy(U.mapSize).multiply(U.getFrameExtents()),n.sunShadow[p]=G,n.sunShadowMap[p]=L;let Z=U.getViewportCount();for(let st=0;st<Z;st++)n.sunShadowMatrix[x+st]=U.getMatrix(st),n.sunShadowCascade[x+st]=U._cascadeData[st];x+=Z,p++}n.sun[d]=B,d++}else if(R.isDirectionalLight){let B=t.get(R);if(B.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let U=R.shadow,G=e.get(R);G.shadowIntensity=U.intensity,G.shadowBias=U.bias,G.shadowNormalBias=U.normalBias,G.shadowRadius=U.radius,G.shadowMapSize=U.mapSize,n.directionalShadow[m]=G,n.directionalShadowMap[m]=L,n.directionalShadowMatrix[m]=R.shadow.matrix,E++}n.directional[m]=B,m++}else if(R.isSpotLight){let B=t.get(R);B.position.setFromMatrixPosition(R.matrixWorld),B.color.copy(D).multiplyScalar(O),B.distance=z,B.coneCos=Math.cos(R.angle),B.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),B.decay=R.decay,n.spot[_]=B;let U=R.shadow;if(R.map&&(n.spotLightMap[T]=R.map,T++,U.updateMatrices(R),R.castShadow&&F++),n.spotLightMatrix[_]=U.matrix,R.castShadow){let G=e.get(R);G.shadowIntensity=U.intensity,G.shadowBias=U.bias,G.shadowNormalBias=U.normalBias,G.shadowRadius=U.radius,G.shadowMapSize=U.mapSize,n.spotShadow[_]=G,n.spotShadowMap[_]=L,v++}_++}else if(R.isRectAreaLight){let B=t.get(R);B.color.copy(D).multiplyScalar(O),B.halfWidth.set(R.width*.5,0,0),B.halfHeight.set(0,R.height*.5,0),n.rectArea[S]=B,S++}else if(R.isPointLight){let B=t.get(R);if(B.color.copy(R.color).multiplyScalar(R.intensity),B.distance=R.distance,B.decay=R.decay,R.castShadow){let U=R.shadow,G=e.get(R);G.shadowIntensity=U.intensity,G.shadowBias=U.bias,G.shadowNormalBias=U.normalBias,G.shadowRadius=U.radius,G.shadowMapSize=U.mapSize,G.shadowCameraNear=U.camera.near,G.shadowCameraFar=U.camera.far,n.pointShadow[g]=G,n.pointShadowMap[g]=L,n.pointShadowMatrix[g]=R.shadow.matrix,b++}n.point[g]=B,g++}else if(R.isHemisphereLight){let B=t.get(R);B.skyColor.copy(R.color).multiplyScalar(O),B.groundColor.copy(R.groundColor).multiplyScalar(O),n.hemi[y]=B,y++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Mt.LTC_FLOAT_1,n.rectAreaLTC2=Mt.LTC_FLOAT_2):(n.rectAreaLTC1=Mt.LTC_HALF_1,n.rectAreaLTC2=Mt.LTC_HALF_2)),n.ambient[0]=l,n.ambient[1]=f,n.ambient[2]=h;let I=n.hash;(I.sunLength!==d||I.directionalLength!==m||I.pointLength!==g||I.spotLength!==_||I.rectAreaLength!==S||I.hemiLength!==y||I.numSunShadows!==p||I.numDirectionalShadows!==E||I.numPointShadows!==b||I.numSpotShadows!==v||I.numSpotMaps!==T)&&(n.sun.length=d,n.directional.length=m,n.spot.length=_,n.rectArea.length=S,n.point.length=g,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+T-F,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=F,I.sunLength=d,I.directionalLength=m,I.pointLength=g,I.spotLength=_,I.rectAreaLength=S,I.hemiLength=y,I.numSunShadows=p,I.numDirectionalShadows=E,I.numPointShadows=b,I.numSpotShadows=v,I.numSpotMaps=T,n.version=Wx++)}function u(c,l){let f=0,h=0,d=0,p=0,x=0,m=0,g=l.matrixWorldInverse;for(let _=0,S=c.length;_<S;_++){let y=c[_];if(y.isSunLight){let E=n.sun[f];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(g),f++}else if(y.isDirectionalLight){let E=n.directional[h];E.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),h++}else if(y.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),E.halfWidth.set(y.width*.5,0,0),E.halfHeight.set(0,y.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),x++}else if(y.isPointLight){let E=n.point[d];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(g),m++}}}return{setup:o,setupView:u,state:n}}function df(i){let t=new Xx(i),e=[],n=[],s=[];function r(f){l.camera=f,e.length=0,n.length=0,s.length=0}function a(f){f.isLightProbeGrid?s.push(f):e.push(f)}function o(f){n.push(f)}function u(){t.setup(e),s.sort((f,h)=>f.priority-h.priority||f.id-h.id)}function c(f){t.setupView(e,f)}let l={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:l,setupLights:u,setupLightsView:c,pushLight:a,pushShadow:o}}function Yx(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new df(i),t.set(s,[o])):r>=a.length?(o=new df(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Zx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,$x=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Jx=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],Kx=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],pf=new Dt,Ar=new k,Dc=new k;function jx(i,t,e){let n=new Qi,s=new Pt,r=new Pt,a=new Jt,o=new Fa,u=new Oa,c={},l=e.maxTextureSize,f={[_n]:Fe,[Fe]:_n,[hn]:hn},h=new ae({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pt},radius:{value:4}},vertexShader:Zx,fragmentShader:$x}),d=h.clone();d.defines.HORIZONTAL_PASS=1;let p=new he;p.setAttribute("position",new ee(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Kt(p,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=xr;let g=this.type;this.render=function(b,v,T){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===ah&&(Ht("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=xr);let F=i.getRenderTarget(),I=i.getActiveCubeFace(),M=i.getActiveMipmapLevel(),P=i.state;P.setBlending(ss),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let R=g!==this.type;R&&v.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(O=>O.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,O=b.length;D<O;D++){let z=b[D],L=z.shadow;if(L===void 0){Ht("WebGLShadowMap:",z,"has no shadow.");continue}if(L.autoUpdate===!1&&L.needsUpdate===!1)continue;s.copy(L.mapSize);let B=L.getFrameExtents();s.multiply(B),r.copy(L.mapSize),(s.x>l||s.y>l)&&(s.x>l&&(r.x=Math.floor(l/B.x),s.x=r.x*B.x,L.mapSize.x=r.x),s.y>l&&(r.y=Math.floor(l/B.y),s.y=r.y*B.y,L.mapSize.y=r.y));let U=i.state.buffers.depth.getReversed();if(L.camera._reversedDepth=U,L.map===null||R===!0){if(L.map!==null&&(L.map.depthTexture!==null&&(L.map.depthTexture.dispose(),L.map.depthTexture=null),L.map.dispose()),this.type===Os){if(z.isPointLight){Ht("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}L.map=new qe(s.x,s.y,{format:Oi,type:Xe,minFilter:me,magFilter:me,generateMipmaps:!1}),L.map.texture.name=z.name+".shadowMap",L.map.depthTexture=new sn(s.x,s.y,fn),L.map.depthTexture.name=z.name+".shadowMapDepth",L.map.depthTexture.format=Pn,L.map.depthTexture.compareFunction=null,L.map.depthTexture.minFilter=le,L.map.depthTexture.magFilter=le}else z.isPointLight?(L.map=new cs(s.x),L.map.depthTexture=new cr(s.x,rn)):(L.map=new qe(s.x,s.y),L.map.depthTexture=new sn(s.x,s.y,rn)),L.map.depthTexture.name=z.name+".shadowMap",L.map.depthTexture.format=Pn,this.type===xr?(L.map.depthTexture.compareFunction=U?vc:os,L.map.depthTexture.minFilter=me,L.map.depthTexture.magFilter=me):(L.map.depthTexture.compareFunction=null,L.map.depthTexture.minFilter=le,L.map.depthTexture.magFilter=le);L.camera.updateProjectionMatrix()}L.map.isWebGLCubeRenderTarget!==!0&&(L.map.width!==s.x||L.map.height!==s.y)&&L.map.setSize(s.x,s.y);let G=L.map.isWebGLCubeRenderTarget?6:L.getViewportCount();z.isPointLight!==!0&&L.updateMatrices(z,T);let Z=(L.camera.layers.mask&4294967294)!==0?L.camera.layers:T.layers;for(let st=0;st<G;st++){let ut=L.getCamera(st);if(z.isPointLight){let W=L.camera,nt=L.matrix,J=z.distance||W.far;J!==W.far&&(W.far=J,W.updateProjectionMatrix()),Ar.setFromMatrixPosition(z.matrixWorld),W.position.copy(Ar),Dc.copy(W.position),Dc.add(Jx[st]),W.up.copy(Kx[st]),W.lookAt(Dc),W.updateMatrixWorld(),nt.makeTranslation(-Ar.x,-Ar.y,-Ar.z),pf.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),L._frustum.setFromProjectionMatrix(pf,W.coordinateSystem,W.reversedDepth)}if(L.map.isWebGLCubeRenderTarget)i.setRenderTarget(L.map,st),i.clear();else{st===0&&(i.setRenderTarget(L.map),i.clear());let W=L.getViewport(st);a.set(r.x*W.x,r.y*W.y,r.x*W.z,r.y*W.w),P.viewport(a)}n=L.getFrustum(st),y(v,T,ut,z,Z,this.type)}L.isPointLightShadow!==!0&&this.type===Os&&_(L,T),L.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(F,I,M)};function _(b,v){let T=t.update(x);h.defines.VSM_SAMPLES!==b.blurSamples&&(h.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null?b.mapPass=new qe(s.x,s.y,{format:Oi,type:Xe}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),h.uniforms.shadow_pass.value=b.map.depthTexture,h.uniforms.resolution.value.set(b.map.width,b.map.height),h.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(v,null,T,h,x,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(v,null,T,d,x,null)}function S(b,v,T,F){let I=null,M=T.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(M!==void 0)I=M;else if(I=T.isPointLight===!0?u:o,i.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let P=I.uuid,R=v.uuid,D=c[P];D===void 0&&(D={},c[P]=D);let O=D[R];O===void 0&&(O=I.clone(),D[R]=O,v.addEventListener("dispose",E)),I=O}if(I.visible=v.visible,I.wireframe=v.wireframe,F===Os?I.side=v.shadowSide!==null?v.shadowSide:v.side:I.side=v.shadowSide!==null?v.shadowSide:f[v.side],I.alphaMap=v.alphaMap,I.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,I.map=v.map,I.clipShadows=v.clipShadows,I.clippingPlanes=v.clippingPlanes,I.clipIntersection=v.clipIntersection,I.displacementMap=v.displacementMap,I.displacementScale=v.displacementScale,I.displacementBias=v.displacementBias,I.wireframeLinewidth=v.wireframeLinewidth,I.linewidth=v.linewidth,T.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let P=i.properties.get(I);P.light=T}return I}function y(b,v,T,F,I,M){if(b.visible===!1)return;if(b.layers.test(I)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&M===Os)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,b.matrixWorld);let D=t.update(b),O=b.material;if(Array.isArray(O)){let z=D.groups;for(let L=0,B=z.length;L<B;L++){let U=z[L],G=O[U.materialIndex];if(G&&G.visible){let Z=S(b,G,F,M);b.onBeforeShadow(i,b,v,T,D,Z,U),i.renderBufferDirect(T,null,D,Z,b,U),b.onAfterShadow(i,b,v,T,D,Z,U)}}}else if(O.visible){let z=S(b,O,F,M);b.onBeforeShadow(i,b,v,T,D,z,null),i.renderBufferDirect(T,null,D,z,b,null),b.onAfterShadow(i,b,v,T,D,z,null)}}let R=b.children;for(let D=0,O=R.length;D<O;D++)y(R[D],v,T,F,I,M)}function E(b){b.target.removeEventListener("dispose",E);for(let T in c){let F=c[T],I=b.target.uuid;I in F&&(F[I].dispose(),delete F[I])}}}function Qx(i,t){function e(){let N=!1,K=new Jt,lt=null,ht=new Jt(0,0,0,0);return{setMask:function(vt){lt!==vt&&!N&&(i.colorMask(vt,vt,vt,vt),lt=vt)},setLocked:function(vt){N=vt},setClear:function(vt,_t,Ft,ct,Xt){Xt===!0&&(vt*=ct,_t*=ct,Ft*=ct),K.set(vt,_t,Ft,ct),ht.equals(K)===!1&&(i.clearColor(vt,_t,Ft,ct),ht.copy(K))},reset:function(){N=!1,lt=null,ht.set(-1,0,0,0)}}}function n(){let N=!1,K=!1,lt=null,ht=null,vt=null;return{setReversed:function(_t){if(K!==_t){let Ft=t.get("EXT_clip_control");_t?Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.ZERO_TO_ONE_EXT):Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.NEGATIVE_ONE_TO_ONE_EXT),K=_t;let ct=vt;vt=null,this.setClear(ct)}},getReversed:function(){return K},setTest:function(_t){_t?at(i.DEPTH_TEST):It(i.DEPTH_TEST)},setMask:function(_t){lt!==_t&&!N&&(i.depthMask(_t),lt=_t)},setFunc:function(_t){if(K&&(_t=Bh[_t]),ht!==_t){switch(_t){case ya:i.depthFunc(i.NEVER);break;case Ma:i.depthFunc(i.ALWAYS);break;case Sa:i.depthFunc(i.LESS);break;case As:i.depthFunc(i.LEQUAL);break;case ba:i.depthFunc(i.EQUAL);break;case Ea:i.depthFunc(i.GEQUAL);break;case wa:i.depthFunc(i.GREATER);break;case Ta:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ht=_t}},setLocked:function(_t){N=_t},setClear:function(_t){vt!==_t&&(vt=_t,K&&(_t=1-_t),i.clearDepth(_t))},reset:function(){N=!1,lt=null,ht=null,vt=null,K=!1}}}function s(){let N=!1,K=null,lt=null,ht=null,vt=null,_t=null,Ft=null,ct=null,Xt=null;return{setTest:function(Ct){N||(Ct?at(i.STENCIL_TEST):It(i.STENCIL_TEST))},setMask:function(Ct){K!==Ct&&!N&&(i.stencilMask(Ct),K=Ct)},setFunc:function(Ct,yt,Yt){(lt!==Ct||ht!==yt||vt!==Yt)&&(i.stencilFunc(Ct,yt,Yt),lt=Ct,ht=yt,vt=Yt)},setOp:function(Ct,yt,Yt){(_t!==Ct||Ft!==yt||ct!==Yt)&&(i.stencilOp(Ct,yt,Yt),_t=Ct,Ft=yt,ct=Yt)},setLocked:function(Ct){N=Ct},setClear:function(Ct){Xt!==Ct&&(i.clearStencil(Ct),Xt=Ct)},reset:function(){N=!1,K=null,lt=null,ht=null,vt=null,_t=null,Ft=null,ct=null,Xt=null}}}let r=new e,a=new n,o=new s,u={},c=new WeakMap,l={},f={},h={},d=new WeakMap,p=[],x=null,m=!1,g=null,_=null,S=null,y=null,E=null,b=null,v=null,T=new ie(0,0,0),F=0,I=!1,M=null,P=null,R=null,D=null,O=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),L=!1,B=0,U=i.getParameter(i.VERSION);U.indexOf("WebGL")!==-1?(B=parseFloat(/^WebGL (\d)/.exec(U)[1]),L=B>=1):U.indexOf("OpenGL ES")!==-1&&(B=parseFloat(/^OpenGL ES (\d)/.exec(U)[1]),L=B>=2);let G=null,Z={},st=i.getParameter(i.SCISSOR_BOX),ut=i.getParameter(i.VIEWPORT),W=new Jt().fromArray(st),nt=new Jt().fromArray(ut);function J(N,K,lt,ht){let vt=new Uint8Array(4),_t=i.createTexture();i.bindTexture(N,_t),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ft=0;Ft<lt;Ft++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(K,0,i.RGBA,1,1,ht,0,i.RGBA,i.UNSIGNED_BYTE,vt):i.texImage2D(K+Ft,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,vt);return _t}let rt={};rt[i.TEXTURE_2D]=J(i.TEXTURE_2D,i.TEXTURE_2D,1),rt[i.TEXTURE_CUBE_MAP]=J(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),rt[i.TEXTURE_2D_ARRAY]=J(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),rt[i.TEXTURE_3D]=J(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),at(i.DEPTH_TEST),a.setFunc(As),Se(!1),Un($l),at(i.CULL_FACE),fe(ss);function at(N){l[N]!==!0&&(i.enable(N),l[N]=!0)}function It(N){l[N]!==!1&&(i.disable(N),l[N]=!1)}function j(N,K){return N===i.FRAMEBUFFER?h[i.DRAW_FRAMEBUFFER]===K&&h[i.READ_FRAMEBUFFER]===K?!1:(i.bindFramebuffer(i.FRAMEBUFFER,K),h[i.DRAW_FRAMEBUFFER]=K,h[i.READ_FRAMEBUFFER]=K,!0):h[N]===K?!1:(i.bindFramebuffer(N,K),h[N]=K,!0)}function it(N){return N===i.FRAMEBUFFER&&(N=i.DRAW_FRAMEBUFFER),h[N]||null}function Et(N,K){let lt=p,ht=!1;if(N){lt=d.get(K),lt===void 0&&(lt=[],d.set(K,lt));let vt=N.textures;if(lt.length!==vt.length||lt[0]!==i.COLOR_ATTACHMENT0){for(let _t=0,Ft=vt.length;_t<Ft;_t++)lt[_t]=i.COLOR_ATTACHMENT0+_t;lt.length=vt.length,ht=!0}}else lt[0]!==i.BACK&&(lt[0]=i.BACK,ht=!0);ht&&i.drawBuffers(lt)}function Vt(N){return x!==N?(i.useProgram(N),x=N,!0):!1}let Nt={[xi]:i.FUNC_ADD,[oh]:i.FUNC_SUBTRACT,[lh]:i.FUNC_REVERSE_SUBTRACT};Nt[ch]=i.MIN,Nt[uh]=i.MAX;let Me={[hh]:i.ZERO,[ei]:i.ONE,[fh]:i.SRC_COLOR,[Ql]:i.SRC_ALPHA,[vh]:i.SRC_ALPHA_SATURATE,[gh]:i.DST_COLOR,[ph]:i.DST_ALPHA,[dh]:i.ONE_MINUS_SRC_COLOR,[tc]:i.ONE_MINUS_SRC_ALPHA,[xh]:i.ONE_MINUS_DST_COLOR,[mh]:i.ONE_MINUS_DST_ALPHA,[_h]:i.CONSTANT_COLOR,[yh]:i.ONE_MINUS_CONSTANT_COLOR,[Mh]:i.CONSTANT_ALPHA,[Sh]:i.ONE_MINUS_CONSTANT_ALPHA};function fe(N,K,lt,ht,vt,_t,Ft,ct,Xt,Ct){if(N===ss){m===!0&&(It(i.BLEND),m=!1);return}if(m===!1&&(at(i.BLEND),m=!0),N!==rs){if(N!==g||Ct!==I){if((_!==xi||E!==xi)&&(i.blendEquation(i.FUNC_ADD),_=xi,E=xi),Ct)switch(N){case Bs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Jl:i.blendFunc(i.ONE,i.ONE);break;case Kl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case jl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ot("WebGLState: Invalid blending: ",N);break}else switch(N){case Bs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Jl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Kl:Ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case jl:Ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ot("WebGLState: Invalid blending: ",N);break}S=null,y=null,b=null,v=null,T.set(0,0,0),F=0,g=N,I=Ct}return}vt=vt||K,_t=_t||lt,Ft=Ft||ht,(K!==_||vt!==E)&&(i.blendEquationSeparate(Nt[K],Nt[vt]),_=K,E=vt),(lt!==S||ht!==y||_t!==b||Ft!==v)&&(i.blendFuncSeparate(Me[lt],Me[ht],Me[_t],Me[Ft]),S=lt,y=ht,b=_t,v=Ft),(ct.equals(T)===!1||Xt!==F)&&(i.blendColor(ct.r,ct.g,ct.b,Xt),T.copy(ct),F=Xt),g=N,I=!1}function En(N,K){N.side===hn?It(i.CULL_FACE):at(i.CULL_FACE);let lt=N.side===Fe;K&&(lt=!lt),Se(lt),N.blending===Bs&&N.transparent===!1?fe(ss):fe(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let ht=N.stencilWrite;o.setTest(ht),ht&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),mn(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?at(i.SAMPLE_ALPHA_TO_COVERAGE):It(i.SAMPLE_ALPHA_TO_COVERAGE)}function Se(N){M!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),M=N)}function Un(N){N!==sh?(at(i.CULL_FACE),N!==P&&(N===$l?i.cullFace(i.BACK):N===rh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):It(i.CULL_FACE),P=N}function Ge(N){N!==R&&(L&&i.lineWidth(N),R=N)}function mn(N,K,lt){N?(at(i.POLYGON_OFFSET_FILL),(D!==K||O!==lt)&&(D=K,O=lt,a.getReversed()&&(K=-K,lt=-lt),i.polygonOffset(K,lt))):It(i.POLYGON_OFFSET_FILL)}function wn(N){N?at(i.SCISSOR_TEST):It(i.SCISSOR_TEST)}function Tn(N){N===void 0&&(N=i.TEXTURE0+z-1),G!==N&&(i.activeTexture(N),G=N)}function V(N,K,lt){lt===void 0&&(G===null?lt=i.TEXTURE0+z-1:lt=G);let ht=Z[lt];ht===void 0&&(ht={type:void 0,texture:void 0},Z[lt]=ht),(ht.type!==N||ht.texture!==K)&&(G!==lt&&(i.activeTexture(lt),G=lt),i.bindTexture(N,K||rt[N]),ht.type=N,ht.texture=K)}function An(){let N=Z[G];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function be(){try{i.compressedTexImage2D(...arguments)}catch(N){Ot("WebGLState:",N)}}function Ee(){try{i.compressedTexImage3D(...arguments)}catch(N){Ot("WebGLState:",N)}}function pt(){try{i.texSubImage2D(...arguments)}catch(N){Ot("WebGLState:",N)}}function Ne(){try{i.texSubImage3D(...arguments)}catch(N){Ot("WebGLState:",N)}}function Ut(){try{i.compressedTexSubImage2D(...arguments)}catch(N){Ot("WebGLState:",N)}}function Wt(){try{i.compressedTexSubImage3D(...arguments)}catch(N){Ot("WebGLState:",N)}}function C(){try{i.texStorage2D(...arguments)}catch(N){Ot("WebGLState:",N)}}function w(){try{i.texStorage3D(...arguments)}catch(N){Ot("WebGLState:",N)}}function q(){try{i.texImage2D(...arguments)}catch(N){Ot("WebGLState:",N)}}function ot(){try{i.texImage3D(...arguments)}catch(N){Ot("WebGLState:",N)}}function et(N){return f[N]!==void 0?f[N]:i.getParameter(N)}function ft(N,K){f[N]!==K&&(i.pixelStorei(N,K),f[N]=K)}function mt(N){W.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),W.copy(N))}function Q(N){nt.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),nt.copy(N))}function tt(N,K){let lt=c.get(K);lt===void 0&&(lt=new WeakMap,c.set(K,lt));let ht=lt.get(N);ht===void 0&&(ht=i.getUniformBlockIndex(K,N.name),i.uniformBlockBinding(K,ht,ht),lt.set(N,ht))}function dt(N,K,lt){let vt=c.get(K).get(N);u[vt]!==lt&&(i.bindBufferBase(i.UNIFORM_BUFFER,vt,lt),u[vt]=lt)}function wt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),l={},f={},G=null,Z={},h={},u={},d=new WeakMap,p=[],x=null,m=!1,g=null,_=null,S=null,y=null,E=null,b=null,v=null,T=new ie(0,0,0),F=0,I=!1,M=null,P=null,R=null,D=null,O=null,W.set(0,0,i.canvas.width,i.canvas.height),nt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:at,disable:It,bindFramebuffer:j,getBoundFramebuffer:it,drawBuffers:Et,useProgram:Vt,setBlending:fe,setMaterial:En,setFlipSided:Se,setCullFace:Un,setLineWidth:Ge,setPolygonOffset:mn,setScissorTest:wn,activeTexture:Tn,bindTexture:V,unbindTexture:An,compressedTexImage2D:be,compressedTexImage3D:Ee,texImage2D:q,texImage3D:ot,pixelStorei:ft,getParameter:et,updateUBOMapping:tt,uniformBlockBinding:dt,texStorage2D:C,texStorage3D:w,texSubImage2D:pt,texSubImage3D:Ne,compressedTexSubImage2D:Ut,compressedTexSubImage3D:Wt,scissor:mt,viewport:Q,reset:wt}}function tv(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,u=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Pt,l=new WeakMap,f=new Set,h,d=new WeakMap,p=new Set,x=new FinalizationRegistry(C=>p.delete(C)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,w){return m?new OffscreenCanvas(C,w):ir("canvas")}function _(C,w,q){let ot=1,et=Wt(C);if((et.width>q||et.height>q)&&(ot=q/Math.max(et.width,et.height)),ot<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ft=Math.floor(ot*et.width),mt=Math.floor(ot*et.height);h===void 0&&(h=g(ft,mt));let Q=w?g(ft,mt):h;return Q.width=ft,Q.height=mt,Q.getContext("2d").drawImage(C,0,0,ft,mt),Ht("WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+ft+"x"+mt+")."),Q}else return"data"in C&&Ht("WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),C;return C}function S(C){return C.type===fn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function y(C){i.generateMipmap(C)}function E(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(C,w,q,ot,et,ft=!1){if(C!==null){if(i[C]!==void 0)return i[C];Ht("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let mt;ot&&(mt=t.get("EXT_texture_norm16"),mt||Ht("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=w;if(w===i.RED&&(q===i.FLOAT&&(Q=i.R32F),q===i.HALF_FLOAT&&(Q=i.R16F),q===i.UNSIGNED_BYTE&&(Q=i.R8),q===i.UNSIGNED_SHORT&&mt&&(Q=mt.R16_EXT),q===i.SHORT&&mt&&(Q=mt.R16_SNORM_EXT)),w===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(Q=i.R8UI),q===i.UNSIGNED_SHORT&&(Q=i.R16UI),q===i.UNSIGNED_INT&&(Q=i.R32UI),q===i.BYTE&&(Q=i.R8I),q===i.SHORT&&(Q=i.R16I),q===i.INT&&(Q=i.R32I)),w===i.RG&&(q===i.FLOAT&&(Q=i.RG32F),q===i.HALF_FLOAT&&(Q=i.RG16F),q===i.UNSIGNED_BYTE&&(Q=i.RG8),q===i.UNSIGNED_SHORT&&mt&&(Q=mt.RG16_EXT),q===i.SHORT&&mt&&(Q=mt.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(q===i.UNSIGNED_BYTE&&(Q=i.RG8UI),q===i.UNSIGNED_SHORT&&(Q=i.RG16UI),q===i.UNSIGNED_INT&&(Q=i.RG32UI),q===i.BYTE&&(Q=i.RG8I),q===i.SHORT&&(Q=i.RG16I),q===i.INT&&(Q=i.RG32I)),w===i.RGB_INTEGER&&(q===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),q===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),q===i.UNSIGNED_INT&&(Q=i.RGB32UI),q===i.BYTE&&(Q=i.RGB8I),q===i.SHORT&&(Q=i.RGB16I),q===i.INT&&(Q=i.RGB32I)),w===i.RGBA_INTEGER&&(q===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),q===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),q===i.UNSIGNED_INT&&(Q=i.RGBA32UI),q===i.BYTE&&(Q=i.RGBA8I),q===i.SHORT&&(Q=i.RGBA16I),q===i.INT&&(Q=i.RGBA32I)),w===i.RGB&&(q===i.UNSIGNED_SHORT&&mt&&(Q=mt.RGB16_EXT),q===i.SHORT&&mt&&(Q=mt.RGB16_SNORM_EXT),q===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),q===i.UNSIGNED_INT_10F_11F_11F_REV&&(Q=i.R11F_G11F_B10F)),w===i.RGBA){let tt=ft?er:Qt.getTransfer(et);q===i.FLOAT&&(Q=i.RGBA32F),q===i.HALF_FLOAT&&(Q=i.RGBA16F),q===i.UNSIGNED_BYTE&&(Q=tt===oe?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT&&mt&&(Q=mt.RGBA16_EXT),q===i.SHORT&&mt&&(Q=mt.RGBA16_SNORM_EXT),q===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Q}function v(C,w){let q;return C?w===null||w===rn||w===as?q=i.DEPTH24_STENCIL8:w===fn?q=i.DEPTH32F_STENCIL8:w===zs&&(q=i.DEPTH24_STENCIL8,Ht("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===rn||w===as?q=i.DEPTH_COMPONENT24:w===fn?q=i.DEPTH_COMPONENT32F:w===zs&&(q=i.DEPTH_COMPONENT16),q}function T(C,w){return S(C)===!0||C.isFramebufferTexture&&C.minFilter!==le&&C.minFilter!==me?Math.log2(Math.max(w.width,w.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?w.mipmaps.length:1}function F(C){let w=new WeakRef(C);n.get(C).__ref=w,p.add(w),x.register(C,w,w)}function I(C){let w=n.get(C).__ref;w!==void 0&&(p.delete(w),x.unregister(w))}function M(C){R(C.target)}function P(C){D(C.target)}function R(C){C.removeEventListener("dispose",M),I(C),z(C),C.isVideoTexture&&l.delete(C),C.isHTMLTexture&&f.delete(C)}function D(C){C.removeEventListener("dispose",P),I(C),B(C)}function O(){for(let C of p){let w=C.deref();w!==void 0&&(w.isRenderTarget===!0?D(w):R(w))}p.clear(),f.clear()}function z(C){let w=n.get(C);if(w.__webglInit===void 0)return;let q=C.source,ot=d.get(q);if(ot){let et=ot[w.__cacheKey];et.usedTimes--,et.usedTimes===0&&L(C),Object.keys(ot).length===0&&d.delete(q)}n.remove(C)}function L(C){let w=n.get(C);i.deleteTexture(w.__webglTexture);let q=C.source,ot=d.get(q);delete ot[w.__cacheKey],a.memory.textures--}function B(C){let w=n.get(C);w.__depthDisposeCallback&&w.__depthDisposeCallback();let q=C.depthTexture;if(q&&q.renderTarget===C&&R(q),C.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(w.__webglFramebuffer[et]))for(let ft=0;ft<w.__webglFramebuffer[et].length;ft++)i.deleteFramebuffer(w.__webglFramebuffer[et][ft]);else i.deleteFramebuffer(w.__webglFramebuffer[et]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[et])}else{if(Array.isArray(w.__webglFramebuffer))for(let et=0;et<w.__webglFramebuffer.length;et++)i.deleteFramebuffer(w.__webglFramebuffer[et]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let et=0;et<w.__webglColorRenderbuffer.length;et++)w.__webglColorRenderbuffer[et]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[et]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let ot=C.textures;for(let et=0,ft=ot.length;et<ft;et++){let mt=n.get(ot[et]);mt.__webglTexture&&(i.deleteTexture(mt.__webglTexture),a.memory.textures--),n.remove(ot[et])}n.remove(C)}let U=0;function G(){U=0}function Z(){return U}function st(C){U=C}function ut(){let C=U;return C>=s.maxTextures&&Ht("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),U+=1,C}function W(C){let w=[];return w.push(C.wrapS),w.push(C.wrapT),w.push(C.wrapR||0),w.push(C.magFilter),w.push(C.minFilter),w.push(C.anisotropy),w.push(C.internalFormat),w.push(C.format),w.push(C.type),w.push(C.generateMipmaps),w.push(C.mipmapsAutoUpdate),w.push(C.premultiplyAlpha),w.push(C.flipY),w.push(C.unpackAlignment),w.push(C.colorSpace),w.join()}function nt(C,w){let q=n.get(C);if(C.isVideoTexture&&Ne(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&q.__version!==C.version){let ot=C.image;if(ot===null)Ht("WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)Ht("WebGLRenderer: Texture marked for update but image is incomplete");else{fe(q,C,w);return}}else C.isExternalTexture&&(q.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+w)}function J(C,w){let q=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&q.__version!==C.version){fe(q,C,w);return}else C.isExternalTexture&&(q.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+w)}function rt(C,w){let q=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&q.__version!==C.version){fe(q,C,w);return}e.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+w)}function at(C,w){let q=n.get(C);if(C.version>0&&q.__version!==C.version){En(q,C,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+w)}let It={[pi]:i.REPEAT,[He]:i.CLAMP_TO_EDGE,[Aa]:i.MIRRORED_REPEAT},j={[le]:i.NEAREST,[Ka]:i.NEAREST_MIPMAP_NEAREST,[uc]:i.NEAREST_MIPMAP_LINEAR,[me]:i.LINEAR,[wh]:i.LINEAR_MIPMAP_NEAREST,[Ke]:i.LINEAR_MIPMAP_LINEAR},it={[Ch]:i.NEVER,[_c]:i.ALWAYS,[Ph]:i.LESS,[os]:i.LEQUAL,[Ih]:i.EQUAL,[vc]:i.GEQUAL,[Lh]:i.GREATER,[Dh]:i.NOTEQUAL};function Et(C,w){let q=w.magFilter,ot=w.minFilter;if(w.type===fn&&w.format!==Pn&&w.format!==ni&&t.has("OES_texture_float_linear")===!1&&((q!==le||ot!==le&&ot!==Ka)&&jn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=le,ot=ot!==le&&ot!==me&&w.mipmaps.length>0?Ka:le),i.texParameteri(C,i.TEXTURE_WRAP_S,It[w.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,It[w.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,It[w.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,j[q]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,j[ot]),w.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,it[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===le||w.minFilter!==uc&&w.minFilter!==Ke||w.type===fn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let et=t.get("EXT_texture_filter_anisotropic");i.texParameterf(C,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Vt(C,w){let q=!1;C.__webglInit===void 0&&(C.__webglInit=!0,w.addEventListener("dispose",M),F(w));let ot=w.source,et=d.get(ot);et===void 0&&(et={},d.set(ot,et));let ft=W(w);if(ft!==C.__cacheKey){et[ft]===void 0&&(et[ft]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,q=!0),et[ft].usedTimes++;let mt=et[C.__cacheKey];mt!==void 0&&(et[C.__cacheKey].usedTimes--,mt.usedTimes===0&&L(w)),C.__cacheKey=ft,C.__webglTexture=et[ft].texture}return q}function Nt(C,w,q){return Math.floor(Math.floor(C/q)/w)}function Me(C,w,q,ot){let ft=C.updateRanges;if(ft.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,q,ot,w.data);else{ft.sort((wt,N)=>wt.start-N.start);let mt=0;for(let wt=1;wt<ft.length;wt++){let N=ft[mt],K=ft[wt],lt=N.start+N.count,ht=Nt(K.start,w.width,4),vt=Nt(N.start,w.width,4);K.start<=lt+1&&ht===vt&&Nt(K.start+K.count-1,w.width,4)===ht?N.count=Math.max(N.count,K.start+K.count-N.start):(++mt,ft[mt]=K)}ft.length=mt+1;let Q=e.getParameter(i.UNPACK_ROW_LENGTH),tt=e.getParameter(i.UNPACK_SKIP_PIXELS),dt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let wt=0,N=ft.length;wt<N;wt++){let K=ft[wt],lt=Math.floor(K.start/4),ht=Math.ceil(K.count/4),vt=lt%w.width,_t=Math.floor(lt/w.width),Ft=ht,ct=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,vt),e.pixelStorei(i.UNPACK_SKIP_ROWS,_t),e.texSubImage2D(i.TEXTURE_2D,0,vt,_t,Ft,ct,q,ot,w.data)}C.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,Q),e.pixelStorei(i.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(i.UNPACK_SKIP_ROWS,dt)}}function fe(C,w,q){let ot=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(ot=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(ot=i.TEXTURE_3D);let et=Vt(C,w),ft=w.source;e.bindTexture(ot,C.__webglTexture,i.TEXTURE0+q);let mt=n.get(ft);if(ft.version!==mt.__version||et===!0){if(e.activeTexture(i.TEXTURE0+q),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let ct=Qt.getPrimaries(Qt.workingColorSpace),Xt=w.colorSpace===yn?null:Qt.getPrimaries(w.colorSpace),Ct=w.colorSpace===yn||ct===Xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct)}e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let tt=_(w.image,!1,s.maxTextureSize);tt=Ut(w,tt);let dt=r.convert(w.format,w.colorSpace),wt=r.convert(w.type),N=b(w.internalFormat,dt,wt,w.normalized,w.colorSpace,w.isVideoTexture);Et(ot,w);let K,lt=w.mipmaps,ht=w.isVideoTexture!==!0,vt=mt.__version===void 0||et===!0,_t=ft.dataReady,Ft=T(w,tt);if(w.isDepthTexture)N=v(w.format===ni,w.type),vt&&(ht?e.texStorage2D(i.TEXTURE_2D,1,N,tt.width,tt.height):e.texImage2D(i.TEXTURE_2D,0,N,tt.width,tt.height,0,dt,wt,null));else if(w.isDataTexture)if(lt.length>0){ht&&vt&&e.texStorage2D(i.TEXTURE_2D,Ft,N,lt[0].width,lt[0].height);for(let ct=0,Xt=lt.length;ct<Xt;ct++)K=lt[ct],ht?_t&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,K.width,K.height,dt,wt,K.data):e.texImage2D(i.TEXTURE_2D,ct,N,K.width,K.height,0,dt,wt,K.data);w.generateMipmaps=!1}else ht?(vt&&e.texStorage2D(i.TEXTURE_2D,Ft,N,tt.width,tt.height),_t&&Me(w,tt,dt,wt)):e.texImage2D(i.TEXTURE_2D,0,N,tt.width,tt.height,0,dt,wt,tt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ht&&vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ft,N,lt[0].width,lt[0].height,tt.depth);for(let ct=0,Xt=lt.length;ct<Xt;ct++)if(K=lt[ct],w.format!==an)if(dt!==null)if(ht){if(_t)if(w.layerUpdates.size>0){let Ct=Tc(K.width,K.height,w.format,w.type);for(let yt of w.layerUpdates){let Yt=K.data.subarray(yt*Ct/K.data.BYTES_PER_ELEMENT,(yt+1)*Ct/K.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,yt,K.width,K.height,1,dt,Yt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,0,K.width,K.height,tt.depth,dt,K.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ct,N,K.width,K.height,tt.depth,0,K.data,0,0);else Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ht?_t&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,0,K.width,K.height,tt.depth,dt,wt,K.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ct,N,K.width,K.height,tt.depth,0,dt,wt,K.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{ht&&vt&&e.texStorage2D(i.TEXTURE_2D,Ft,N,lt[0].width,lt[0].height);for(let ct=0,Xt=lt.length;ct<Xt;ct++)K=lt[ct],w.format!==an?dt!==null?ht?_t&&e.compressedTexSubImage2D(i.TEXTURE_2D,ct,0,0,K.width,K.height,dt,K.data):e.compressedTexImage2D(i.TEXTURE_2D,ct,N,K.width,K.height,0,K.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ht?_t&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,K.width,K.height,dt,wt,K.data):e.texImage2D(i.TEXTURE_2D,ct,N,K.width,K.height,0,dt,wt,K.data)}else if(w.isDataArrayTexture)if(ht){if(vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ft,N,tt.width,tt.height,tt.depth),_t)if(w.layerUpdates.size>0){let ct=Tc(tt.width,tt.height,w.format,w.type);for(let Xt of w.layerUpdates){let Ct=tt.data.subarray(Xt*ct/tt.data.BYTES_PER_ELEMENT,(Xt+1)*ct/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Xt,tt.width,tt.height,1,dt,wt,Ct)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,dt,wt,tt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,N,tt.width,tt.height,tt.depth,0,dt,wt,tt.data);else if(w.isData3DTexture)ht?(vt&&e.texStorage3D(i.TEXTURE_3D,Ft,N,tt.width,tt.height,tt.depth),_t&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,dt,wt,tt.data)):e.texImage3D(i.TEXTURE_3D,0,N,tt.width,tt.height,tt.depth,0,dt,wt,tt.data);else if(w.isFramebufferTexture){if(vt)if(ht)e.texStorage2D(i.TEXTURE_2D,Ft,N,tt.width,tt.height);else{let ct=tt.width,Xt=tt.height;for(let Ct=0;Ct<Ft;Ct++)e.texImage2D(i.TEXTURE_2D,Ct,N,ct,Xt,0,dt,wt,null),ct>>=1,Xt>>=1}}else if(w.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let ct=i.canvas;if(ct.getAttribute("content")!=="drawable"&&ct.setAttribute("content","drawable"),tt.hasAttribute("drawable")||tt.setAttribute("drawable",""),tt.parentNode!==ct){ct.appendChild(tt),f.add(w),ct.onpaint=Yt=>{let Ie=Yt.changedElements;for(let Fn of f)Ie.includes(Fn.image)&&(Fn.needsUpdate=!0)},ct.requestPaint();return}let Xt;try{Xt=ct.getElementImageDefaultSize(tt)}catch(Yt){if(Yt.name!=="InvalidStateError")throw Yt;ct.requestPaint();return}let Ct=Math.ceil(Xt.width),yt=Math.ceil(Xt.height);if(Ct===0||yt===0)return;(vt||C.__width!==Ct||C.__height!==yt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ct,yt,0,i.RGBA,i.UNSIGNED_BYTE,null),C.__width=Ct,C.__height=yt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,tt,{width:Ct,height:yt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(lt.length>0){if(ht&&vt){let ct=Wt(lt[0]);e.texStorage2D(i.TEXTURE_2D,Ft,N,ct.width,ct.height)}for(let ct=0,Xt=lt.length;ct<Xt;ct++)K=lt[ct],ht?_t&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,dt,wt,K):e.texImage2D(i.TEXTURE_2D,ct,N,dt,wt,K);w.generateMipmaps=!1}else if(ht){if(vt){let ct=Wt(tt);e.texStorage2D(i.TEXTURE_2D,Ft,N,ct.width,ct.height)}_t&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,dt,wt,tt)}else e.texImage2D(i.TEXTURE_2D,0,N,dt,wt,tt);S(w)&&w.mipmapsAutoUpdate===!0&&y(ot),mt.__version=ft.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function En(C,w,q){if(w.image.length!==6)return;let ot=Vt(C,w),et=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+q);let ft=n.get(et);if(et.version!==ft.__version||ot===!0){e.activeTexture(i.TEXTURE0+q);let mt=Qt.getPrimaries(Qt.workingColorSpace),Q=w.colorSpace===yn?null:Qt.getPrimaries(w.colorSpace),tt=w.colorSpace===yn||mt===Q?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let dt=w.isCompressedTexture||w.image[0].isCompressedTexture,wt=w.image[0]&&w.image[0].isDataTexture,N=[];for(let yt=0;yt<6;yt++)!dt&&!wt?N[yt]=_(w.image[yt],!0,s.maxCubemapSize):N[yt]=wt?w.image[yt].image:w.image[yt],N[yt]=Ut(w,N[yt]);let K=N[0],lt=r.convert(w.format,w.colorSpace),ht=r.convert(w.type),vt=b(w.internalFormat,lt,ht,w.normalized,w.colorSpace),_t=w.isVideoTexture!==!0,Ft=ft.__version===void 0||ot===!0,ct=et.dataReady,Xt=T(w,K);Et(i.TEXTURE_CUBE_MAP,w);let Ct;if(w.isDepthTexture){if(vt=v(w.format===ni,w.type),Ft)if(_t)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,vt,K.width,K.height);else for(let yt=0;yt<6;yt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,vt,K.width,K.height,0,lt,ht,null)}else if(dt){_t&&Ft&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Xt,vt,K.width,K.height);for(let yt=0;yt<6;yt++){Ct=N[yt].mipmaps;for(let Yt=0;Yt<Ct.length;Yt++){let Ie=Ct[Yt];w.format!==an?lt!==null?_t?ct&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt,0,0,Ie.width,Ie.height,lt,Ie.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt,vt,Ie.width,Ie.height,0,Ie.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):_t?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt,0,0,Ie.width,Ie.height,lt,ht,Ie.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt,vt,Ie.width,Ie.height,0,lt,ht,Ie.data)}}}else{if(Ct=w.mipmaps,_t&&Ft){Ct.length>0&&Xt++;let yt=Wt(N[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Xt,vt,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(wt){_t?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,N[yt].width,N[yt].height,lt,ht,N[yt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,vt,N[yt].width,N[yt].height,0,lt,ht,N[yt].data);for(let Yt=0;Yt<Ct.length;Yt++){let Fn=Ct[Yt].image[yt].image;_t?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt+1,0,0,Fn.width,Fn.height,lt,ht,Fn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt+1,vt,Fn.width,Fn.height,0,lt,ht,Fn.data)}}else{_t?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,lt,ht,N[yt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,vt,lt,ht,N[yt]);for(let Yt=0;Yt<Ct.length;Yt++){let Ie=Ct[Yt];_t?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt+1,0,0,lt,ht,Ie.image[yt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Yt+1,vt,lt,ht,Ie.image[yt])}}}S(w)&&w.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),ft.__version=et.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function Se(C,w,q,ot,et,ft){let mt=r.convert(q.format,q.colorSpace),Q=r.convert(q.type),tt=b(q.internalFormat,mt,Q,q.normalized,q.colorSpace),dt=n.get(w),wt=n.get(q);if(wt.__renderTarget=w,!dt.__hasExternalTextures){let N=Math.max(1,w.width>>ft),K=Math.max(1,w.height>>ft);et===i.TEXTURE_3D||et===i.TEXTURE_2D_ARRAY?e.texImage3D(et,ft,tt,N,K,w.depth,0,mt,Q,null):e.texImage2D(et,ft,tt,N,K,0,mt,Q,null)}e.bindFramebuffer(i.FRAMEBUFFER,C),pt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,et,wt.__webglTexture,0,Ee(w)):(et===i.TEXTURE_2D||et>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ot,et,wt.__webglTexture,ft),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Un(C,w,q){if(i.bindRenderbuffer(i.RENDERBUFFER,C),w.depthBuffer){let ot=w.depthTexture,et=ot&&ot.isDepthTexture?ot.type:null,ft=v(w.stencilBuffer,et),mt=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;pt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ee(w),ft,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ee(w),ft,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,ft,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,mt,i.RENDERBUFFER,C)}else{let ot=w.textures;for(let et=0;et<ot.length;et++){let ft=ot[et],mt=r.convert(ft.format,ft.colorSpace),Q=r.convert(ft.type),tt=b(ft.internalFormat,mt,Q,ft.normalized,ft.colorSpace);pt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ee(w),tt,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ee(w),tt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,tt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ge(C,w,q){let ot=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,C),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let et=n.get(w.depthTexture);et.__renderTarget=w;let ft=ot?w.depthTexture.image[0]:w.depthTexture.image;(!et.__webglTexture||ft.width!==w.width||ft.height!==w.height)&&(ft.width=w.width,ft.height=w.height,w.depthTexture.needsUpdate=!0),ot?at(w.depthTexture,0):nt(w.depthTexture,0);let mt=et.__webglTexture,Q=Ee(w),tt=ot?i.TEXTURE_CUBE_MAP_POSITIVE_X+q:i.TEXTURE_2D,dt=w.depthTexture.format===ni?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===Pn)pt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,dt,tt,mt,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,dt,tt,mt,0);else if(w.depthTexture.format===ni)pt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,dt,tt,mt,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,dt,tt,mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function mn(C){let w=n.get(C),q=C.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==C.depthTexture){let ot=C.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),ot){let et=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,ot.removeEventListener("dispose",et)};ot.addEventListener("dispose",et),w.__depthDisposeCallback=et}w.__boundDepthTexture=ot}if(C.depthTexture&&!w.__autoAllocateDepthBuffer)if(q)for(let ot=0;ot<6;ot++)Ge(w.__webglFramebuffer[ot],C,ot);else C.texture.mipmaps.length>0?Ge(w.__webglFramebuffer[0],C,0):Ge(w.__webglFramebuffer,C,0);else if(q){w.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[ot]),w.__webglDepthbuffer[ot]===void 0)w.__webglDepthbuffer[ot]=i.createRenderbuffer(),Un(w.__webglDepthbuffer[ot],C,!1);else{let et=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=w.__webglDepthbuffer[ot];i.bindRenderbuffer(i.RENDERBUFFER,ft),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,ft)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Un(w.__webglDepthbuffer,C,!1);else{let et=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ft),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,ft)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function wn(C,w,q){let ot=n.get(C);w!==void 0&&Se(ot.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&mn(C)}function Tn(C){let w=C.texture,q=n.get(C),ot=n.get(w);C.addEventListener("dispose",P),F(C);let et=C.textures,ft=C.isWebGLCubeRenderTarget===!0,mt=et.length>1;if(mt||(ot.__webglTexture===void 0&&(ot.__webglTexture=i.createTexture()),ot.__version=w.version,a.memory.textures++),ft){q.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0){q.__webglFramebuffer[Q]=[];for(let tt=0;tt<w.mipmaps.length;tt++)q.__webglFramebuffer[Q][tt]=i.createFramebuffer()}else q.__webglFramebuffer[Q]=i.createFramebuffer()}else{if(w.mipmaps.length>0){q.__webglFramebuffer=[];for(let Q=0;Q<w.mipmaps.length;Q++)q.__webglFramebuffer[Q]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(mt)for(let Q=0,tt=et.length;Q<tt;Q++){let dt=n.get(et[Q]);dt.__webglTexture===void 0&&(dt.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&pt(C)===!1){q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let Q=0;Q<et.length;Q++){let tt=et[Q];q.__webglColorRenderbuffer[Q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[Q]);let dt=r.convert(tt.format,tt.colorSpace),wt=r.convert(tt.type),N=b(tt.internalFormat,dt,wt,tt.normalized,tt.colorSpace,C.isXRRenderTarget===!0),K=Ee(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,K,N,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,q.__webglColorRenderbuffer[Q])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),Un(q.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ft){e.bindTexture(i.TEXTURE_CUBE_MAP,ot.__webglTexture),Et(i.TEXTURE_CUBE_MAP,w);for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0)for(let tt=0;tt<w.mipmaps.length;tt++)Se(q.__webglFramebuffer[Q][tt],C,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,tt);else Se(q.__webglFramebuffer[Q],C,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);S(w)?y(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(mt){for(let Q=0,tt=et.length;Q<tt;Q++){let dt=et[Q],wt=n.get(dt),N=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(N=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(N,wt.__webglTexture),Et(N,dt),Se(q.__webglFramebuffer,C,dt,i.COLOR_ATTACHMENT0+Q,N,0),S(dt)&&y(N)}e.unbindTexture()}else{let Q=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(Q=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(Q,ot.__webglTexture),Et(Q,w),w.mipmaps.length>0)for(let tt=0;tt<w.mipmaps.length;tt++)Se(q.__webglFramebuffer[tt],C,w,i.COLOR_ATTACHMENT0,Q,tt);else Se(q.__webglFramebuffer,C,w,i.COLOR_ATTACHMENT0,Q,0);S(w)?y(Q):w.mipmaps.length>0&&i.texParameteri(Q,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&mn(C)}function V(C){let w=C.textures;for(let q=0,ot=w.length;q<ot;q++){let et=w[q];if(S(et)&&et.mipmapsAutoUpdate===!0){let ft=E(C),mt=n.get(et).__webglTexture;e.bindTexture(ft,mt),y(ft),e.unbindTexture()}}}let An=[];function be(C){if(C.samples>0){if(pt(C)===!1){let w=C.textures,q=C.width,ot=C.height,et=i.COLOR_BUFFER_BIT,ft=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,mt=n.get(C),Q=w.length>1;if(Q)for(let dt=0;dt<w.length;dt++)e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let dt=0;dt<w.length;dt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(et|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(et|=i.STENCIL_BUFFER_BIT)),Q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,mt.__webglColorRenderbuffer[dt]);let wt=n.get(w[dt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,wt,0)}i.blitFramebuffer(0,0,q,ot,0,0,q,ot,et,i.NEAREST),u===!0&&(An.length=0,An.push(i.COLOR_ATTACHMENT0+dt),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&An.push(ft),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,An))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Q)for(let dt=0;dt<w.length;dt++){e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.RENDERBUFFER,mt.__webglColorRenderbuffer[dt]);let wt=n.get(w[dt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+dt,i.TEXTURE_2D,wt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&u){let w=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Ee(C){return Math.min(s.maxSamples,C.samples)}function pt(C){let w=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Ne(C){let w=a.render.frame;l.get(C)!==w&&(l.set(C,w),C.update())}function Ut(C,w){let q=C.colorSpace,ot=C.format,et=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||q!==Ji&&q!==yn&&(Qt.getTransfer(q)===oe?(ot!==an||et!==je)&&Ht("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ot("WebGLTextures: Unsupported texture color space:",q)),w}function Wt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=ut,this.resetTextureUnits=G,this.getTextureUnits=Z,this.setTextureUnits=st,this.setTexture2D=nt,this.setTexture2DArray=J,this.setTexture3D=rt,this.setTextureCube=at,this.rebindTextures=wn,this.setupRenderTarget=Tn,this.updateRenderTargetMipmap=V,this.updateMultisampleRenderTarget=be,this.setupDepthRenderbuffer=mn,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=pt,this.dispose=O}function ev(i,t){function e(n,s=yn){let r,a=Qt.getTransfer(s);if(n===je)return i.UNSIGNED_BYTE;if(n===Qa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===to)return i.UNSIGNED_SHORT_5_5_5_1;if(n===dc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===pc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===hc)return i.BYTE;if(n===fc)return i.SHORT;if(n===zs)return i.UNSIGNED_SHORT;if(n===ja)return i.INT;if(n===rn)return i.UNSIGNED_INT;if(n===fn)return i.FLOAT;if(n===Xe)return i.HALF_FLOAT;if(n===mc)return i.ALPHA;if(n===gc)return i.RGB;if(n===an)return i.RGBA;if(n===Pn)return i.DEPTH_COMPONENT;if(n===ni)return i.DEPTH_STENCIL;if(n===eo)return i.RED;if(n===no)return i.RED_INTEGER;if(n===Oi)return i.RG;if(n===io)return i.RG_INTEGER;if(n===so)return i.RGBA_INTEGER;if(n===yr||n===Mr||n===Sr||n===br)if(a===oe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===yr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===yr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Mr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===br)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ro||n===ao||n===oo||n===lo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ro)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ao)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===lo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===co||n===uo||n===ho||n===fo||n===po||n===Er||n===mo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===co||n===uo)return a===oe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ho)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===fo)return r.COMPRESSED_R11_EAC;if(n===po)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Er)return r.COMPRESSED_RG11_EAC;if(n===mo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===go||n===xo||n===vo||n===_o||n===yo||n===Mo||n===So||n===bo||n===Eo||n===wo||n===To||n===Ao||n===Ro||n===Co)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===go)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===xo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===vo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===_o)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===yo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Mo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===So)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===bo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Eo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===wo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===To)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ao)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ro)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Co)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Po||n===Io||n===Lo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Po)return a===oe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Io)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Lo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Do||n===No||n===wr||n===Uo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Do)return r.COMPRESSED_RED_RGTC1_EXT;if(n===No)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Uo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===as?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var nv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,iv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Hc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new ur(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new ae({vertexShader:nv,fragmentShader:iv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Kt(new Wn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Vc=class extends Qn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",u=1,c=null,l=null,f=null,h=null,d=null,p=null,x=typeof XRWebGLBinding<"u",m=new Hc,g={},_=e.getContextAttributes(),S=null,y=null,E=[],b=[],v=new Pt,T=null,F=null,I=new De;I.viewport=new Jt;let M=new De;M.viewport=new Jt;let P=[I,M],R=new $a,D=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let nt=E[W];return nt===void 0&&(nt=new Ps,E[W]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(W){let nt=E[W];return nt===void 0&&(nt=new Ps,E[W]=nt),nt.getGripSpace()},this.getHand=function(W){let nt=E[W];return nt===void 0&&(nt=new Ps,E[W]=nt),nt.getHandSpace()};function z(W){let nt=b.indexOf(W.inputSource);if(nt===-1)return;let J=E[nt];J!==void 0&&(J.update(W.inputSource,W.frame,c||a),J.dispatchEvent({type:W.type,data:W.inputSource}))}function L(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",L),s.removeEventListener("inputsourceschange",B);for(let W=0;W<E.length;W++){let nt=b[W];nt!==null&&(b[W]=null,E[W].disconnect(nt))}D=null,O=null,m.reset();for(let W in g)delete g[W];if(t.setRenderTarget(S),d=null,h=null,f=null,s=null,y=null,ut.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(v.width,v.height,!1),F!==null){let W=F.camera;W.fov=F.fov,W.zoom=F.zoom,W.updateProjectionMatrix(),F=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,n.isPresenting===!0&&Ht("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,n.isPresenting===!0&&Ht("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(W){c=W},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",L),s.addEventListener("inputsourceschange",B),_.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let J=null,rt=null,at=null;_.depth&&(at=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,J=_.stencil?ni:Pn,rt=_.stencil?as:rn);let It={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};f=this.getBinding(),h=f.createProjectionLayer(It),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),y=new qe(h.textureWidth,h.textureHeight,{format:an,type:je,depthTexture:new sn(h.textureWidth,h.textureHeight,rt,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let J={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,J),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new qe(d.framebufferWidth,d.framebufferHeight,{format:an,type:je,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(u),c=null,a=await s.requestReferenceSpace(o),ut.setContext(s),ut.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function B(W){for(let nt=0;nt<W.removed.length;nt++){let J=W.removed[nt],rt=b.indexOf(J);rt>=0&&(b[rt]=null,E[rt].disconnect(J))}for(let nt=0;nt<W.added.length;nt++){let J=W.added[nt],rt=b.indexOf(J);if(rt===-1){for(let It=0;It<E.length;It++)if(It>=b.length){b.push(J),rt=It;break}else if(b[It]===null){b[It]=J,rt=It;break}if(rt===-1)break}let at=E[rt];at&&at.connect(J)}}function U(W,nt){nt===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(nt.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;let nt=W.near,J=W.far;m.texture!==null&&(m.depthNear>0&&(nt=m.depthNear),m.depthFar>0&&(J=m.depthFar)),R.near=M.near=I.near=nt,R.far=M.far=I.far=J,(D!==R.near||O!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),D=R.near,O=R.far),R.layers.mask=W.layers.mask|6,I.layers.mask=R.layers.mask&-5,M.layers.mask=R.layers.mask&-3;let rt=W.parent,at=R.cameras;U(R,rt);for(let It=0;It<at.length;It++)U(at[It],rt);R.projectionMatrix.copy(I.projectionMatrix),R.projectionMatrixInverse.copy(I.projectionMatrixInverse),F===null&&W.isPerspectiveCamera&&(F={camera:W,fov:W.fov,zoom:W.zoom}),G(W,R,rt)};function G(W,nt,J){J===null?W.matrix.copy(nt.matrixWorld):(W.matrix.copy(J.matrixWorld),W.matrix.invert(),W.matrix.multiply(nt.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(nt.projectionMatrix),W.projectionMatrixInverse.copy(nt.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=Ca*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(h===null&&d===null))return u},this.setFoveation=function(W){u=W,h!==null&&(h.fixedFoveation=W),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=W)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(W){return g[W]};let Z=null;function st(W,nt){if(l=nt.getViewerPose(c||a),p=nt,l!==null){let J=l.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let rt=!1;J.length!==R.cameras.length&&(R.cameras.length=0,rt=!0);for(let it=0;it<J.length;it++){let Et=J[it],Vt=null;if(d!==null)Vt=d.getViewport(Et);else{let Me=f.getViewSubImage(h,Et);Vt=Me.viewport,it===0&&(t.setRenderTargetTextures(y,Me.colorTexture,Me.depthStencilTexture),t.setRenderTarget(y))}let Nt=P[it];Nt===void 0&&(Nt=new De,Nt.layers.enable(it),Nt.viewport=new Jt,P[it]=Nt),Nt.matrix.fromArray(Et.transform.matrix),Nt.matrix.decompose(Nt.position,Nt.quaternion,Nt.scale),Nt.projectionMatrix.fromArray(Et.projectionMatrix),Nt.projectionMatrixInverse.copy(Nt.projectionMatrix).invert(),Nt.viewport.set(Vt.x,Vt.y,Vt.width,Vt.height),it===0&&(R.matrix.copy(Nt.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),rt===!0&&R.cameras.push(Nt)}let at=s.enabledFeatures;if(at&&at.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){f=n.getBinding();let it=f.getDepthInformation(J[0]);it&&it.isValid&&it.texture&&m.init(it,s.renderState)}if(at&&at.includes("camera-access")&&x){t.state.unbindTexture(),f=n.getBinding();for(let it=0;it<J.length;it++){let Et=J[it].camera;if(Et){let Vt=g[Et];Vt||(Vt=new ur,g[Et]=Vt);let Nt=f.getCameraImage(Et);Vt.sourceTexture=Nt}}}}for(let J=0;J<E.length;J++){let rt=b[J],at=E[J];rt!==null&&at!==void 0&&at.update(rt,nt,c||a)}Z&&Z(W,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),p=null}let ut=new mf;ut.setAnimationLoop(st),this.setAnimationLoop=function(W){Z=W},this.dispose=function(){}}},sv=new Dt,wf=new Bt;wf.set(-1,0,0,0,1,0,0,0,1);function rv(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,bc(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,_,S,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),f(m,g)):g.isMeshPhongMaterial?(r(m,g),l(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),h(m,g),g.isMeshPhysicalMaterial&&d(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?u(m,g,_,S):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Fe&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Fe&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let _=t.get(g),S=_.envMap,y=_.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(sv.makeRotationFromEuler(y)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(wf),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function u(m,g,_,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*_,m.scale.value=S*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function f(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function h(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,_){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Fe&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let _=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function av(i,t,e,n){let s={},r={};function a(_,S){let y=S.program;n.uniformBlockBinding(_,y,s[_.id])}function o(_,S){let y=s[_.id];y===void 0&&(p(_),y=u(_),s[_.id]=y,_.addEventListener("dispose",m));let E=S.program;n.updateUBOMapping(_,E);let b=t.render.frame;r[_.id]!==b&&(c(_),r[_.id]=b)}function u(_){let S=i.createBuffer(),y=_.__size,E=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,y,E),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function c(_){let S=s[_.id],y=_.uniforms,E=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let b=0,v=y.length;b<v;b++){let T=y[b];if(Array.isArray(T))for(let F=0,I=T.length;F<I;F++)l(T[F],b,F,E);else l(T,b,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function l(_,S,y,E){if(h(_,S,y,E)===!0){let b=_.__offset,v=_.value;if(Array.isArray(v)){let T=0;for(let F=0;F<v.length;F++){let I=v[F],M=x(I,!0);f(I,_.__data,T),T+=M.storage/Float32Array.BYTES_PER_ELEMENT}}else f(v,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,_.__data)}}function f(_,S,y){typeof _=="number"||typeof _=="boolean"?S[y]=_:_.isMatrix3?(S[y]=_.elements[0],S[y+1]=_.elements[1],S[y+2]=_.elements[2],S[y+3]=0,S[y+4]=_.elements[3],S[y+5]=_.elements[4],S[y+6]=_.elements[5],S[y+7]=0,S[y+8]=_.elements[6],S[y+9]=_.elements[7],S[y+10]=_.elements[8],S[y+11]=0):ArrayBuffer.isView(_)?S.set(_.subarray(0,S.length-y),y):_.toArray(S,y)}function h(_,S,y,E){let b=_.value,v=S+"_"+y;if(Array.isArray(b)){E[v]===void 0&&(E[v]=[]);let T=E[v],F=!1;for(let I=0;I<b.length;I++)d(b[I],T,I)===!0&&(F=!0);return F}return d(b,E,v)}function d(_,S,y){if(S[y]===void 0)return typeof _=="number"||typeof _=="boolean"?S[y]=_:ArrayBuffer.isView(_)?S[y]=_.slice():S[y]=_.clone(),!0;{let E=S[y];if(typeof _=="number"||typeof _=="boolean"){if(E!==_)return S[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(E.equals(_)===!1)return E.copy(_),!0}}return!1}function p(_){let S=_.uniforms,y=0,E=16;for(let v=0,T=S.length;v<T;v++){let F=Array.isArray(S[v])?S[v]:[S[v]];for(let I=0,M=F.length;I<M;I++){let P=F[I],R=Array.isArray(P.value)?P.value:[P.value],D=Array.isArray(S[v])||Array.isArray(P.value),O=y;for(let L=0,B=R.length;L<B;L++){let U=R[L],G=x(U,D),Z=y%E,st=Z%G.boundary,ut=Z+st;y+=st,ut!==0&&E-ut<G.storage&&(y+=E-ut),L===0&&(O=y),y+=G.storage}let z=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new z((y-O)/Float32Array.BYTES_PER_ELEMENT),P.__offset=O}}let b=y%E;return b>0&&(y+=E-b),_.__size=y,_.__cache={},this}function x(_,S){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?Ht("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):Ht("WebGLRenderer: Unsupported uniform value type.",_),S===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(_){let S=_.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function g(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:a,update:o,dispose:g}}var ov=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ii=null;function lv(){return ii===null&&(ii=new ji(ov,16,16,Oi,Xe),ii.name="DFG_LUT",ii.minFilter=me,ii.magFilter=me,ii.wrapS=He,ii.wrapT=He,ii.generateMipmaps=!1,ii.needsUpdate=!0),ii}var Vo=class{constructor(t={}){let{canvas:e=Uh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:u=!0,preserveDrawingBuffer:c=!1,powerPreference:l="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:d=je}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=d,m=new Set([so,io,no]),g=new Set([je,rn,zs,as,Qa,to]),_=new Uint32Array(4),S=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,b=null,v=[],T=[],F=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ln,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,M=!1,P=null,R=null,D=null,O=null;this._outputColorSpace=We;let z=0,L=0,B=null,U=-1,G=null,Z=new Jt,st=new Jt,ut=null,W=new ie(0),nt=0,J=e.width,rt=e.height,at=1,It=null,j=null,it=new Jt(0,0,J,rt),Et=new Jt(0,0,J,rt),Vt=!1,Nt=new Qi,Me=new La,fe=!1,En=!1,Se=new Dt,Un=new k,Ge=new Jt,mn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},wn=!1;function Tn(){return B===null?at:1}let V=n;function An(A,H){return e.getContext(A,H)}let be,Ee,pt,Ne,Ut,Wt,C,w,q,ot,et,ft,mt,Q,tt,dt,wt,N,K,lt,ht,vt,_t;try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:u,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Xt,!1),e.addEventListener("webglcontextrestored",Ct,!1),e.addEventListener("webglcontextcreationerror",yt,!1),V===null){let H="webgl2";if(V=An(H,A),V===null)throw An(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ft()}catch(A){throw e.removeEventListener("webglcontextlost",Xt,!1),e.removeEventListener("webglcontextrestored",Ct,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),Ot("WebGLRenderer: "+A.message),A}function Ft(){be=new _g(V),be.init(),ht=new ev(V,be),Ee=new lg(V,be,t,ht),pt=new Qx(V,be),Ee.reversedDepthBuffer&&h&&pt.buffers.depth.setReversed(!0),R=V.createFramebuffer(),D=V.createFramebuffer(),O=V.createFramebuffer(),Ne=new Sg(V),Ut=new zx,Wt=new tv(V,be,pt,Ut,Ee,ht,Ne),C=new vg(I),w=new Mp(V),vt=new ag(V,w),q=new yg(V,w,Ne,vt),ot=new Eg(V,q,w,vt,Ne),N=new bg(V,Ee,Wt),tt=new cg(Ut),et=new Bx(I,C,be,Ee,vt,tt),ft=new rv(I,Ut),mt=new Hx,Q=new Yx(be),wt=new rg(I,C,pt,ot,p,u),dt=new jx(I,ot,Ee),_t=new av(V,Ne,Ee,pt),K=new og(V,be,Ne),lt=new Mg(V,be,Ne),Ne.programs=et.programs,I.capabilities=Ee,I.extensions=be,I.properties=Ut,I.renderLists=mt,I.shadowMap=dt,I.state=pt,I.info=Ne}x!==je&&(F=new Tg(x,e.width,e.height,o,s,r));let ct=new Vc(I,V);this.xr=ct,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let A=be.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=be.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return at},this.setPixelRatio=function(A){A===void 0||A===at||(at=A,this.setSize(J,rt,!1))},this.getSize=function(A){return A.set(J,rt)},this.setSize=function(A,H,$=!0){if(ct.isPresenting){Ht("WebGLRenderer: Can't change size while VR device is presenting.");return}J=A,rt=H,e.width=Math.floor(A*at),e.height=Math.floor(H*at),$===!0&&(e.style.width=A+"px",e.style.height=H+"px"),F!==null&&F.setSize(e.width,e.height),this.setViewport(0,0,A,H)},this.getDrawingBufferSize=function(A){return A.set(J*at,rt*at).floor()},this.setDrawingBufferSize=function(A,H,$){J=A,rt=H,at=$,e.width=Math.floor(A*$),e.height=Math.floor(H*$),F!==null&&F.setSize(e.width,e.height),this.setViewport(0,0,A,H)},this.setEffects=function(A){if(x===je){Ot("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let H=0;H<A.length;H++)if(A[H].isOutputPass===!0){Ht("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}F.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(Z)},this.getViewport=function(A){return A.copy(it)},this.setViewport=function(A,H,$,X){A.isVector4?it.set(A.x,A.y,A.z,A.w):it.set(A,H,$,X),pt.viewport(Z.copy(it).multiplyScalar(Tn()).round())},this.getScissor=function(A){return A.copy(Et)},this.setScissor=function(A,H,$,X){A.isVector4?Et.set(A.x,A.y,A.z,A.w):Et.set(A,H,$,X),pt.scissor(st.copy(Et).multiplyScalar(Tn()).round())},this.getScissorTest=function(){return Vt},this.setScissorTest=function(A){pt.setScissorTest(Vt=A)},this.setOpaqueSort=function(A){It=A},this.setTransparentSort=function(A){j=A},this.getClearColor=function(A){return A.copy(wt.getClearColor())},this.setClearColor=function(){wt.setClearColor(...arguments)},this.getClearAlpha=function(){return wt.getClearAlpha()},this.setClearAlpha=function(){wt.setClearAlpha(...arguments)},this.clear=function(A=!0,H=!0,$=!0){let X=0;if(A){let Y=!1;if(B!==null){let gt=B.texture.format;Y=m.has(gt)}if(Y){let gt=B.texture.type,Tt=g.has(gt),xt=wt.getClearColor(),St=wt.getClearAlpha(),Lt=xt.r,kt=xt.g,jt=xt.b;Tt?(_[0]=Lt,_[1]=kt,_[2]=jt,_[3]=St,V.clearBufferuiv(V.COLOR,0,_)):(S[0]=Lt,S[1]=kt,S[2]=jt,S[3]=St,V.clearBufferiv(V.COLOR,0,S))}else X|=V.COLOR_BUFFER_BIT}H&&(X|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(X|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&V.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),P=A},this.dispose=function(){e.removeEventListener("webglcontextlost",Xt,!1),e.removeEventListener("webglcontextrestored",Ct,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),F!==null&&F.dispose(),wt.dispose(),mt.dispose(),Q.dispose(),Wt.dispose(),Ut.dispose(),C.dispose(),ot.dispose(),q.dispose(),vt.dispose(),_t.dispose(),et.dispose(),ct.dispose(),ct.removeEventListener("sessionstart",xu),ct.removeEventListener("sessionend",vu),Vi.stop()};function Xt(A){A.preventDefault(),Mc("WebGLRenderer: Context Lost."),M=!0}function Ct(){Mc("WebGLRenderer: Context Restored."),M=!1;let A=Ne.autoReset,H=dt.enabled,$=dt.autoUpdate,X=dt.needsUpdate,Y=dt.type;Ft(),Ne.autoReset=A,dt.enabled=H,dt.autoUpdate=$,dt.needsUpdate=X,dt.type=Y}function yt(A){Ot("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Yt(A){let H=A.target;H.removeEventListener("dispose",Yt),Ie(H)}function Ie(A){Fn(A),Ut.remove(A)}function Fn(A){let H=Ut.get(A).programs;H!==void 0&&(H.forEach(function($){et.releaseProgram($)}),(A.isShaderMaterial||A.isNodeMaterial)&&et.releaseShaderCache(A))}this.renderBufferDirect=function(A,H,$,X,Y,gt){H===null&&(H=mn);let Tt=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,xt=ld(A,H,$,X,Y);pt.setMaterial(X,Tt);let St=$.index,Lt=1;if(X.wireframe===!0){if(St=q.getWireframeAttribute($),St===void 0)return;Lt=2}let kt=$.drawRange,jt=$.attributes.position,Rt=kt.start*Lt,$t=(kt.start+kt.count)*Lt;gt!==null&&(Rt=Math.max(Rt,gt.start*Lt),$t=Math.min($t,(gt.start+gt.count)*Lt)),St!==null?(Rt=Math.max(Rt,0),$t=Math.min($t,St.count)):jt!=null&&(Rt=Math.max(Rt,0),$t=Math.min($t,jt.count));let Re=$t-Rt;if(Re<0||Re===1/0)return;vt.setup(Y,X,xt,$,St);let pe,de=K;if(St!==null&&(pe=w.get(St),de=lt,de.setIndex(pe)),Y.isMesh)X.wireframe===!0?(pt.setLineWidth(X.wireframeLinewidth*Tn()),de.setMode(V.LINES)):de.setMode(V.TRIANGLES);else if(Y.isLine){let Ye=X.linewidth;Ye===void 0&&(Ye=1),pt.setLineWidth(Ye*Tn()),Y.isLineSegments?de.setMode(V.LINES):Y.isLineLoop?de.setMode(V.LINE_LOOP):de.setMode(V.LINE_STRIP)}else Y.isPoints?de.setMode(V.POINTS):Y.isSprite&&de.setMode(V.TRIANGLES);if(Y.isBatchedMesh)if(be.get("WEBGL_multi_draw"))de.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let Ye=Y._multiDrawStarts,At=Y._multiDrawCounts,tn=Y._multiDrawCount,re=St?w.get(St).bytesPerElement:1,Gi=Ut.get(X).currentProgram.getUniforms();for(let Ze=0;Ze<tn;Ze++)Gi.setValue(V,"_gl_DrawID",Ze),de.render(Ye[Ze]/re,At[Ze])}else if(Y.isInstancedMesh)de.renderInstances(Rt,Re,Y.count);else if($.isInstancedBufferGeometry){let Ye=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,At=Math.min($.instanceCount,Ye);de.renderInstances(Rt,Re,At)}else de.render(Rt,Re)};function gu(A,H,$,X){P!==null&&A.isNodeMaterial&&P.setObject(X,A),fe===!0&&tt.setState(A,$,!1),A.transparent===!0&&A.side===hn&&A.forceSinglePass===!1?(A.side=Fe,A.needsUpdate=!0,Xs(A,H,X),A.side=_n,A.needsUpdate=!0,Xs(A,H,X),A.side=hn):Xs(A,H,X)}this.compile=function(A,H,$=null){$===null&&($=A),P!==null&&P.renderStart(A,H,$),b=Q.get($),b.init(H),T.push(b),$.traverseVisible(function(Y){Y.isLight&&Y.layers.test(H.layers)&&(b.pushLight(Y),Y.castShadow&&b.pushShadow(Y))}),A!==$&&A.traverseVisible(function(Y){Y.isLight&&Y.layers.test(H.layers)&&(b.pushLight(Y),Y.castShadow&&b.pushShadow(Y))}),b.setupLights(),P!==null&&P.updateLights(b.state.lightsArray),En=this.localClippingEnabled,fe=tt.init(this.clippingPlanes,En),fe===!0&&tt.setGlobalState(this.clippingPlanes,H),P!==null&&dt.render(b.state.shadowsArray,$,H);let X=new Set;return A.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let gt=Y.material;if(gt)if(Array.isArray(gt))for(let Tt=0;Tt<gt.length;Tt++){let xt=gt[Tt];gu(xt,$,H,Y),X.add(xt)}else gu(gt,$,H,Y),X.add(gt)}),b=T.pop(),P!==null&&P.renderEnd(),X},this.compileAsync=function(A,H,$=null){let X=this.compile(A,H,$);return new Promise(Y=>{function gt(){if(X.forEach(function(Tt){let St=Ut.get(Tt).currentProgram;(St===void 0||St.isReady())&&X.delete(Tt)}),X.size===0){Y(A);return}setTimeout(gt,10)}be.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let pl=null;function ad(A){pl&&pl(A)}function xu(){Vi.stop()}function vu(){Vi.start()}let Vi=new mf;Vi.setAnimationLoop(ad),typeof self<"u"&&Vi.setContext(self),this.setAnimationLoop=function(A){pl=A,ct.setAnimationLoop(A),A===null?Vi.stop():Vi.start()},ct.addEventListener("sessionstart",xu),ct.addEventListener("sessionend",vu),this.render=function(A,H){if(H!==void 0&&H.isCamera!==!0){Ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;P!==null&&P.renderStart(A,H);let $=ct.enabled===!0&&ct.isPresenting===!0,X=F!==null&&(B===null||$)&&F.begin(I,B);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(H),H=ct.getCamera()),A.isScene===!0&&A.onBeforeRender(I,A,H,B),b=Q.get(A,T.length),b.init(H),b.state.textureUnits=Wt.getTextureUnits(),T.push(b),Se.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),H.isArrayCamera?Me.setFromArrayCamera(H):Nt.setFromProjectionMatrix(Se,Cn,H.reversedDepth),En=this.localClippingEnabled,fe=tt.init(this.clippingPlanes,En),E=mt.get(A,v.length),E.init(),v.push(E),this.info.render.frame++,ct.enabled===!0&&ct.isPresenting===!0){let Tt=I.xr.getDepthSensingMesh();Tt!==null&&ml(Tt,H,-1/0,I.sortObjects)}ml(A,H,0,I.sortObjects),E.finish(),P!==null&&P.updateLights(b.state.lightsArray),I.sortObjects===!0&&E.sort(It,j),wn=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,wn&&wt.addToRenderList(E,A),this.info.autoReset===!0&&this.info.reset(),fe===!0&&tt.beginShadows();let Y=b.state.shadowsArray;if(dt.render(Y,A,H),fe===!0&&tt.endShadows(),(X&&F.hasRenderPass())===!1){let Tt=E.opaque,xt=E.transmissive;if(b.setupLights(),H.isArrayCamera){let St=H.cameras;if(xt.length>0)for(let Lt=0,kt=St.length;Lt<kt;Lt++){let jt=St[Lt];yu(Tt,xt,A,jt)}wn&&wt.render(A);for(let Lt=0,kt=St.length;Lt<kt;Lt++){let jt=St[Lt];_u(E,A,jt,jt.viewport)}}else xt.length>0&&yu(Tt,xt,A,H),wn&&wt.render(A),_u(E,A,H)}B!==null&&L===0&&(Wt.updateMultisampleRenderTarget(B),Wt.updateRenderTargetMipmap(B)),X&&F.end(I),A.isScene===!0&&A.onAfterRender(I,A,H),vt.resetDefaultState(),U=-1,G=null,T.pop(),T.length>0?(b=T[T.length-1],Wt.setTextureUnits(b.state.textureUnits),fe===!0&&tt.setGlobalState(I.clippingPlanes,b.state.camera)):b=null,v.pop(),v.length>0?E=v[v.length-1]:E=null,P!==null&&P.renderEnd()};function ml(A,H,$,X){if(A.visible===!1)return;if(A.layers.test(H.layers)){if(A.isGroup)$=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(H);else if(A.isLight)b.pushLight(A),A.castShadow&&b.pushShadow(A);else if(A.isSprite){let Tt=H.isArrayCamera?Me:Nt;if(!A.frustumCulled||A.intersectsFrustum(Tt)){X&&Ge.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Se);let xt=ot.update(A),St=A.material;St.visible&&E.push(A,xt,St,$,Ge.z,null,H)}}else if(A.isMesh||A.isLine||A.isPoints){let Tt=H.isArrayCamera?Me:Nt;if(!A.frustumCulled||A.intersectsFrustum(Tt)){let xt=ot.update(A),St=A.material;if(X&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Ge.copy(A.boundingSphere.center)):(xt.boundingSphere===null&&xt.computeBoundingSphere(),Ge.copy(xt.boundingSphere.center)),Ge.applyMatrix4(A.matrixWorld).applyMatrix4(Se)),Array.isArray(St)){let Lt=xt.groups;for(let kt=0,jt=Lt.length;kt<jt;kt++){let Rt=Lt[kt],$t=St[Rt.materialIndex];$t&&$t.visible&&E.push(A,xt,$t,$,Ge.z,Rt,H)}}else St.visible&&E.push(A,xt,St,$,Ge.z,null,H)}}}let gt=A.children;for(let Tt=0,xt=gt.length;Tt<xt;Tt++)ml(gt[Tt],H,$,X)}function _u(A,H,$,X){let{opaque:Y,transmissive:gt,transparent:Tt}=A;b.setupLightsView($),fe===!0&&tt.setGlobalState(I.clippingPlanes,$),X&&pt.viewport(Z.copy(X)),Y.length>0&&kr(Y,H,$),gt.length>0&&kr(gt,H,$),Tt.length>0&&kr(Tt,H,$),pt.buffers.depth.setTest(!0),pt.buffers.depth.setMask(!0),pt.buffers.color.setMask(!0),pt.setPolygonOffset(!1)}function yu(A,H,$,X){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[X.id]===void 0){let Rt=be.has("EXT_color_buffer_half_float")||be.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[X.id]=new qe(1,1,{generateMipmaps:!0,type:Rt?Xe:je,minFilter:Ke,samples:Math.max(4,Ee.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Qt.workingColorSpace})}let gt=b.state.transmissionRenderTarget[X.id],Tt=X.viewport||Z;gt.setSize(Tt.z*I.transmissionResolutionScale,Tt.w*I.transmissionResolutionScale);let xt=I.getRenderTarget(),St=I.getActiveCubeFace(),Lt=I.getActiveMipmapLevel();I.setRenderTarget(gt),I.getClearColor(W),nt=I.getClearAlpha(),nt<1&&I.setClearColor(16777215,.5),I.clear(),wn&&wt.render($);let kt=I.toneMapping;I.toneMapping=Ln;let jt=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),b.setupLightsView(X),fe===!0&&tt.setGlobalState(I.clippingPlanes,X),kr(A,$,X),Wt.updateMultisampleRenderTarget(gt),Wt.updateRenderTargetMipmap(gt),be.has("WEBGL_multisampled_render_to_texture")===!1){let Rt=!1;for(let $t=0,Re=H.length;$t<Re;$t++){let pe=H[$t],{object:de,geometry:Ye,material:At,group:tn}=pe;if(At.side===hn&&de.layers.test(X.layers)){let re=At.side;At.side=Fe,At.needsUpdate=!0,Mu(de,$,X,Ye,At,tn),At.side=re,At.needsUpdate=!0,Rt=!0}}Rt===!0&&(Wt.updateMultisampleRenderTarget(gt),Wt.updateRenderTargetMipmap(gt))}I.setRenderTarget(xt,St,Lt),I.setClearColor(W,nt),jt!==void 0&&(X.viewport=jt),I.toneMapping=kt}function kr(A,H,$){let X=H.isScene===!0?H.overrideMaterial:null;for(let Y=0,gt=A.length;Y<gt;Y++){let Tt=A[Y],{object:xt,geometry:St,group:Lt}=Tt,kt=Tt.material;kt.allowOverride===!0&&X!==null&&(kt=X),xt.layers.test($.layers)&&Mu(xt,H,$,St,kt,Lt)}}function Mu(A,H,$,X,Y,gt){P!==null&&Y.isNodeMaterial&&P.setObject(A,Y),A.onBeforeRender(I,H,$,X,Y,gt),A.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),Y.onBeforeRender(I,H,$,X,A,gt),Y.transparent===!0&&Y.side===hn&&Y.forceSinglePass===!1?(Y.side=Fe,Y.needsUpdate=!0,I.renderBufferDirect($,H,X,Y,A,gt),Y.side=_n,Y.needsUpdate=!0,I.renderBufferDirect($,H,X,Y,A,gt),Y.side=hn):I.renderBufferDirect($,H,X,Y,A,gt),A.onAfterRender(I,H,$,X,Y,gt)}function Su(A){let H=0;for(let $ of A)$.texture!==null&&H++;return H}function Xs(A,H,$){H.isScene!==!0&&(H=mn);let X=Ut.get(A),Y=b.state.lights,gt=b.state.shadowsArray,Tt=Y.state.version,xt=et.getParameters(A,Y.state,gt,H,$,b.state.lightProbeGridArray),St=et.getProgramCacheKey(xt),Lt=X.programs;X.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?H.environment:null,X.fog=H.fog;let kt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;X.envMap=C.get(A.envMap||X.environment,kt),X.envMapRotation=X.environment!==null&&A.envMap===null?H.environmentRotation:A.envMapRotation,Lt===void 0&&(A.addEventListener("dispose",Yt),Lt=new Map,X.programs=Lt,X.programVariants=new Map);let jt=Lt.get(St);if(jt!==void 0){if(X.currentProgram===jt&&X.lightsStateVersion===Tt)return Eu(A,xt),jt}else xt.uniforms=et.getUniforms(A),P!==null&&A.isNodeMaterial&&P.build(A,$,xt),A.onBeforeCompile(xt,I),jt=et.acquireProgram(xt,St),Lt.set(St,jt),X.uniforms=xt.uniforms;let Rt=X.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Rt.clippingPlanes=tt.uniform),Eu(A,xt),X.needsLights=ud(A),X.lightsStateVersion=Tt,X.needsLights&&(Rt.ambientLightColor.value=Y.state.ambient,Rt.sunLights.value=Y.state.sun,Rt.sunLightShadows.value=Y.state.sunShadow,Rt.directionalLights.value=Y.state.directional,Rt.directionalLightShadows.value=Y.state.directionalShadow,Rt.spotLights.value=Y.state.spot,Rt.spotLightShadows.value=Y.state.spotShadow,Rt.rectAreaLights.value=Y.state.rectArea,Rt.ltc_1.value=Y.state.rectAreaLTC1,Rt.ltc_2.value=Y.state.rectAreaLTC2,Rt.pointLights.value=Y.state.point,Rt.pointLightShadows.value=Y.state.pointShadow,Rt.hemisphereLights.value=Y.state.hemi,Rt.sunShadowMatrix.value=Y.state.sunShadowMatrix,Rt.sunShadowCascade.value=Y.state.sunShadowCascade,Rt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Rt.spotLightMatrix.value=Y.state.spotLightMatrix,Rt.spotLightMap.value=Y.state.spotLightMap,Rt.pointShadowMatrix.value=Y.state.pointShadowMatrix),X.numLightProbeGrids=Su(b.state.lightProbeGridArray),X.currentProgram=jt,X.uniformsList=null,jt}function od(A,H,$,X,Y){let gt=Ut.get(A),Tt=gt.currentProgram.id+","+X+","+Y,xt=gt.programVariants.get(Tt);return xt===void 0?(xt=Xs(A,H,$),gt.programVariants.set(Tt,xt)):(gt.currentProgram=xt,gt.uniformsList=null,gt.outputColorSpace=X,gt.toneMapping=Y),xt}function bu(A){if(A.uniformsList===null){let H=A.currentProgram.getUniforms();A.uniformsList=ks.seqWithValue(H.seq,A.uniforms)}return A.uniformsList}function Eu(A,H){let $=Ut.get(A);$.outputColorSpace=H.outputColorSpace,$.batching=H.batching,$.batchingColor=H.batchingColor,$.instancing=H.instancing,$.instancingColor=H.instancingColor,$.instancingMorph=H.instancingMorph,$.skinning=H.skinning,$.morphTargets=H.morphTargets,$.morphNormals=H.morphNormals,$.morphColors=H.morphColors,$.morphTargetsCount=H.morphTargetsCount,$.numClippingPlanes=H.numClippingPlanes,$.numIntersection=H.numClipIntersection,$.vertexAlphas=H.vertexAlphas,$.vertexTangents=H.vertexTangents,$.toneMapping=H.toneMapping}function ld(A,H,$,X,Y){H.isScene!==!0&&(H=mn),Wt.resetTextureUnits();let gt=H.fog,Tt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?H.environment:null,xt=B===null?I.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:Qt.workingColorSpace,St=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Lt=C.get(X.envMap||Tt,St),kt=X.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,jt=!!$.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Rt=!!$.morphAttributes.position,$t=!!$.morphAttributes.normal,Re=!!$.morphAttributes.color,pe=Ln;X.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(pe=I.toneMapping);let de=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Ye=de!==void 0?de.length:0,At=Ut.get(X),tn=b.state.lights;if(fe===!0&&(En===!0||A!==G)){let xe=A===G&&X.id===U;tt.setState(X,A,xe)}let re=!1,Gi=!1;X.version===At.__version?At.needsLights&&At.lightsStateVersion!==tn.state.version||Y.isBatchedMesh&&At.batching===!1||!Y.isBatchedMesh&&At.batching===!0||Y.isBatchedMesh&&At.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&At.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&At.instancing===!1||!Y.isInstancedMesh&&At.instancing===!0||Y.isSkinnedMesh&&At.skinning===!1||!Y.isSkinnedMesh&&At.skinning===!0||Y.isInstancedMesh&&At.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&At.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&At.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&At.instancingMorph===!1&&Y.morphTexture!==null||At.envMap!==Lt||X.fog===!0&&At.fog!==gt||At.numClippingPlanes!==void 0&&(At.numClippingPlanes!==tt.numPlanes||At.numIntersection!==tt.numIntersection)||At.vertexAlphas!==kt||At.vertexTangents!==jt||At.morphTargets!==Rt||At.morphNormals!==$t||At.morphColors!==Re||At.morphTargetsCount!==Ye||At.numLightProbeGrids!==Su(b.state.lightProbeGridArray)?re=!0:(At.outputColorSpace!==xt||At.toneMapping!==pe)&&(Gi=!0):(re=!0,At.__version=X.version);let Ze=At.currentProgram;(re===!0||Gi===!0)&&(Ze=Gi===!0?od(X,H,Y,xt,pe):Xs(X,H,Y),P&&X.isNodeMaterial&&P.onUpdateProgram(X,Ze,At));let Hr=!1,wi=!1,Wi=!1,se=Ze.getUniforms(),ke=At.uniforms;if(pt.useProgram(Ze.program)&&(Hr=!0,wi=!0,Wi=!0),X.id!==U&&(U=X.id,wi=!0),Hr||G!==A){pt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),se.setValue(V,"projectionMatrix",A.projectionMatrix),se.setValue(V,"viewMatrix",A.matrixWorldInverse);let Ue=se.map.cameraPosition;Ue!==void 0&&Ue.setValue(V,Un.setFromMatrixPosition(A.matrixWorld)),Ee.logarithmicDepthBuffer&&se.setValue(V,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&se.setValue(V,"isOrthographic",A.isOrthographicCamera===!0),G!==A&&(G=A,wi=!0,Wi=!0)}if(At.needsLights&&(tn.state.sunShadowMap.length>0&&se.setValue(V,"sunShadowMap",tn.state.sunShadowMap,Wt),tn.state.directionalShadowMap.length>0&&se.setValue(V,"directionalShadowMap",tn.state.directionalShadowMap,Wt),tn.state.spotShadowMap.length>0&&se.setValue(V,"spotShadowMap",tn.state.spotShadowMap,Wt),tn.state.pointShadowMap.length>0&&se.setValue(V,"pointShadowMap",tn.state.pointShadowMap,Wt)),Y.isSkinnedMesh){se.setOptional(V,Y,"bindMatrix"),se.setOptional(V,Y,"bindMatrixInverse");let xe=Y.skeleton;xe&&(xe.boneTexture===null&&xe.computeBoneTexture(),se.setValue(V,"boneTexture",xe.boneTexture,Wt))}Y.isBatchedMesh&&(se.setOptional(V,Y,"batchingTexture"),se.setValue(V,"batchingTexture",Y._matricesTexture,Wt),se.setOptional(V,Y,"batchingIdTexture"),se.setValue(V,"batchingIdTexture",Y._indirectTexture,Wt),se.setOptional(V,Y,"batchingColorTexture"),Y._colorsTexture!==null&&se.setValue(V,"batchingColorTexture",Y._colorsTexture,Wt));let On=$.morphAttributes;if((On.position!==void 0||On.normal!==void 0||On.color!==void 0)&&N.update(Y,$,Ze),(wi||At.receiveShadow!==Y.receiveShadow)&&(At.receiveShadow=Y.receiveShadow,se.setValue(V,"receiveShadow",Y.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&H.environment!==null&&(ke.envMapIntensity.value=H.environmentIntensity),ke.dfgLUT!==void 0&&(ke.dfgLUT.value=lv()),wi){if(se.setValue(V,"toneMappingExposure",I.toneMappingExposure),At.needsLights&&cd(ke,Wi),gt&&X.fog===!0&&ft.refreshFogUniforms(ke,gt),ft.refreshMaterialUniforms(ke,X,at,rt,b.state.transmissionRenderTarget[A.id]),At.needsLights&&At.numLightProbeGrids>0){let xe=y,Ue=0;for(let $n of b.state.lightProbeGridArray)$n.texture!==null&&(xe.textures[Ue]=$n.texture,xe.min[Ue]=$n.boundingBox.min,xe.max[Ue]=$n.boundingBox.max,xe.resolution[Ue]=$n.resolution,xe.intensity[Ue]=$n.intensity,Ue++);for(let $n in xe)xe[$n].length=Ue;ke.probesSH.value=xe.textures,ke.probesMin.value=xe.min,ke.probesMax.value=xe.max,ke.probesResolution.value=xe.resolution,ke.probesIntensity.value=xe.intensity}ks.upload(V,bu(At),ke,Wt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(ks.upload(V,bu(At),ke,Wt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&se.setValue(V,"center",Y.center),se.setValue(V,"modelViewMatrix",Y.modelViewMatrix),se.setValue(V,"normalMatrix",Y.normalMatrix),se.setValue(V,"modelMatrix",Y.matrixWorld),X.uniformsGroups!==void 0){let xe=X.uniformsGroups;for(let Ue=0,$n=xe.length;Ue<$n;Ue++){let Tu=xe[Ue];_t.update(Tu,Ze),_t.bind(Tu,Ze)}}return Ze}function cd(A,H){A.ambientLightColor.needsUpdate=H,A.sunLights.needsUpdate=H,A.sunLightShadows.needsUpdate=H,A.directionalLights.needsUpdate=H,A.directionalLightShadows.needsUpdate=H,A.pointLights.needsUpdate=H,A.pointLightShadows.needsUpdate=H,A.spotLights.needsUpdate=H,A.spotLightShadows.needsUpdate=H,A.rectAreaLights.needsUpdate=H,A.hemisphereLights.needsUpdate=H}function ud(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return L},this.getRenderTarget=function(){return B},this.setRenderTargetTextures=function(A,H,$){let X=Ut.get(A);X.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Ut.get(A.texture).__webglTexture=H,Ut.get(A.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:$,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,H){let $=Ut.get(A);$.__webglFramebuffer=H,$.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(A,H=0,$=0){B=A,z=H,L=$;let X=null,Y=!1,gt=!1;if(A){let xt=Ut.get(A);if(xt.__useDefaultFramebuffer!==void 0){pt.bindFramebuffer(V.FRAMEBUFFER,xt.__webglFramebuffer),Z.copy(A.viewport),st.copy(A.scissor),ut=A.scissorTest,pt.viewport(Z),pt.scissor(st),pt.setScissorTest(ut),U=-1;return}else if(xt.__webglFramebuffer===void 0)Wt.setupRenderTarget(A);else if(xt.__hasExternalTextures)Wt.rebindTextures(A,Ut.get(A.texture).__webglTexture,Ut.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let kt=A.depthTexture;if(xt.__boundDepthTexture!==kt){if(kt!==null&&Ut.has(kt)&&(A.width!==kt.image.width||A.height!==kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Wt.setupDepthRenderbuffer(A)}}let St=A.texture;(St.isData3DTexture||St.isDataArrayTexture||St.isCompressedArrayTexture)&&(gt=!0);let Lt=Ut.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Lt[H])?X=Lt[H][$]:X=Lt[H],Y=!0):A.samples>0&&Wt.useMultisampledRTT(A)===!1?X=Ut.get(A).__webglMultisampledFramebuffer:Array.isArray(Lt)?X=Lt[$]:X=Lt,Z.copy(A.viewport),st.copy(A.scissor),ut=A.scissorTest}else Z.copy(it).multiplyScalar(at).round(),st.copy(Et).multiplyScalar(at).round(),ut=Vt;if($!==0&&(X=R),pt.bindFramebuffer(V.FRAMEBUFFER,X)&&pt.drawBuffers(A,X),pt.viewport(Z),pt.scissor(st),pt.setScissorTest(ut),Y){let xt=Ut.get(A.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+H,xt.__webglTexture,$)}else if(gt){let xt=H;for(let St=0;St<A.textures.length;St++){let Lt=Ut.get(A.textures[St]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+St,Lt.__webglTexture,$,xt)}}else if(A!==null&&$!==0){let xt=Ut.get(A.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,xt.__webglTexture,$)}U=-1};function wu(A){let H=Ut.get(A);return(H.__readFormat!==A.format||H.__readType!==A.type)&&(H.__readFormat=A.format,H.__readType=A.type,H.__formatReadable=Ee.textureFormatReadable(A.format),H.__typeReadable=Ee.textureTypeReadable(A.type)),H}this.readRenderTargetPixels=function(A,H,$,X,Y,gt,Tt,xt=0){if(!(A&&A.isWebGLRenderTarget)){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let St=Ut.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Tt!==void 0&&(St=St[Tt]),Array.isArray(St)&&(St=St[0]),St){let Lt=pt.getBoundFramebuffer(V.READ_FRAMEBUFFER);pt.bindFramebuffer(V.READ_FRAMEBUFFER,St);try{let kt=A.textures[xt],jt=kt.format,Rt=kt.type;A.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+xt);let $t=wu(kt);if($t.__formatReadable===!1){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if($t.__typeReadable===!1){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=A.width-X&&$>=0&&$<=A.height-Y&&V.readPixels(H,$,X,Y,ht.convert(jt),ht.convert(Rt),gt)}finally{pt.bindFramebuffer(V.READ_FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(A,H,$,X,Y,gt,Tt,xt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=Ut.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Tt!==void 0&&(St=St[Tt]),Array.isArray(St)&&(St=St[0]),St)if(H>=0&&H<=A.width-X&&$>=0&&$<=A.height-Y){let Lt=pt.getBoundFramebuffer(V.READ_FRAMEBUFFER);pt.bindFramebuffer(V.READ_FRAMEBUFFER,St);let kt=A.textures[xt],jt=kt.format,Rt=kt.type;A.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+xt);let $t=wu(kt);if($t.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if($t.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Re=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,Re),V.bufferData(V.PIXEL_PACK_BUFFER,gt.byteLength,V.STREAM_READ),V.readPixels(H,$,X,Y,ht.convert(jt),ht.convert(Rt),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),pt.bindFramebuffer(V.READ_FRAMEBUFFER,Lt);let pe=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await Oh(V,pe,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,Re),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,gt),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(Re),V.deleteSync(pe),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,H=null,$=0){let X=Math.pow(2,-$),Y=Math.floor(A.image.width*X),gt=Math.floor(A.image.height*X),Tt=H!==null?H.x:0,xt=H!==null?H.y:0;Wt.setTexture2D(A,0),pt.activeTexture(V.TEXTURE0),V.copyTexSubImage2D(V.TEXTURE_2D,$,0,0,Tt,xt,Y,gt),pt.unbindTexture()},this.copyTextureToTexture=function(A,H,$=null,X=null,Y=0,gt=0){let Tt,xt,St,Lt,kt,jt,Rt,$t,Re,pe=A.isCompressedTexture?A.mipmaps[gt]:A.image;if($!==null)Tt=$.max.x-$.min.x,xt=$.max.y-$.min.y,St=$.isBox3?$.max.z-$.min.z:1,Lt=$.min.x,kt=$.min.y,jt=$.isBox3?$.min.z:0;else{let se=Math.pow(2,-Y);Tt=Math.floor(A.width*se),xt=Math.floor(A.height*se),A.isDataArrayTexture?St=pe.depth:A.isData3DTexture?St=Math.floor(pe.depth*se):St=1,Lt=0,kt=0,jt=0}X!==null?(Rt=X.x,$t=X.y,Re=X.z):(Rt=0,$t=0,Re=0);let de=ht.convert(H.format),Ye=ht.convert(H.type),At;H.isData3DTexture?(Wt.setTexture3D(H,0),At=V.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(Wt.setTexture2DArray(H,0),At=V.TEXTURE_2D_ARRAY):(Wt.setTexture2D(H,0),At=V.TEXTURE_2D),pt.activeTexture(V.TEXTURE0),pt.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,H.flipY),pt.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),pt.pixelStorei(V.UNPACK_ALIGNMENT,H.unpackAlignment);let tn=pt.getParameter(V.UNPACK_ROW_LENGTH),re=pt.getParameter(V.UNPACK_IMAGE_HEIGHT),Gi=pt.getParameter(V.UNPACK_SKIP_PIXELS),Ze=pt.getParameter(V.UNPACK_SKIP_ROWS),Hr=pt.getParameter(V.UNPACK_SKIP_IMAGES);pt.pixelStorei(V.UNPACK_ROW_LENGTH,pe.width),pt.pixelStorei(V.UNPACK_IMAGE_HEIGHT,pe.height),pt.pixelStorei(V.UNPACK_SKIP_PIXELS,Lt),pt.pixelStorei(V.UNPACK_SKIP_ROWS,kt),pt.pixelStorei(V.UNPACK_SKIP_IMAGES,jt);let wi=A.isDataArrayTexture||A.isData3DTexture,Wi=H.isDataArrayTexture||H.isData3DTexture;if(A.isDepthTexture){let se=Ut.get(A),ke=Ut.get(H),On=Ut.get(se.__renderTarget),xe=Ut.get(ke.__renderTarget);pt.bindFramebuffer(V.READ_FRAMEBUFFER,On.__webglFramebuffer),pt.bindFramebuffer(V.DRAW_FRAMEBUFFER,xe.__webglFramebuffer);for(let Ue=0;Ue<St;Ue++)wi&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Ut.get(A).__webglTexture,Y,jt+Ue),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Ut.get(H).__webglTexture,gt,Re+Ue)),V.blitFramebuffer(Lt,kt,Lt+Tt,kt+xt,Rt,$t,Rt+Tt,$t+xt,V.DEPTH_BUFFER_BIT,V.NEAREST);pt.bindFramebuffer(V.READ_FRAMEBUFFER,null),pt.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(Y!==0||A.isRenderTargetTexture||Ut.has(A)){let se=Ut.get(A),ke=Ut.get(H);pt.bindFramebuffer(V.READ_FRAMEBUFFER,D),pt.bindFramebuffer(V.DRAW_FRAMEBUFFER,O);for(let On=0;On<St;On++)wi?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,se.__webglTexture,Y,jt+On):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,se.__webglTexture,Y),Wi?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,ke.__webglTexture,gt,Re+On):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,ke.__webglTexture,gt),Y!==0?V.blitFramebuffer(Lt,kt,Lt+Tt,kt+xt,Rt,$t,Rt+Tt,$t+xt,V.COLOR_BUFFER_BIT,V.NEAREST):Wi?V.copyTexSubImage3D(At,gt,Rt,$t,Re+On,Lt,kt,Tt,xt):V.copyTexSubImage2D(At,gt,Rt,$t,Lt,kt,Tt,xt);pt.bindFramebuffer(V.READ_FRAMEBUFFER,null),pt.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else Wi?A.isDataTexture||A.isData3DTexture?V.texSubImage3D(At,gt,Rt,$t,Re,Tt,xt,St,de,Ye,pe.data):H.isCompressedArrayTexture?V.compressedTexSubImage3D(At,gt,Rt,$t,Re,pe.width,pe.height,St,de,pe.data):V.texSubImage3D(At,gt,Rt,$t,Re,Tt,xt,St,de,Ye,pe):A.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,gt,Rt,$t,Tt,xt,de,Ye,pe.data):A.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,gt,Rt,$t,pe.width,pe.height,de,pe.data):V.texSubImage2D(V.TEXTURE_2D,gt,Rt,$t,Tt,xt,de,Ye,pe);pt.pixelStorei(V.UNPACK_ROW_LENGTH,tn),pt.pixelStorei(V.UNPACK_IMAGE_HEIGHT,re),pt.pixelStorei(V.UNPACK_SKIP_PIXELS,Gi),pt.pixelStorei(V.UNPACK_SKIP_ROWS,Ze),pt.pixelStorei(V.UNPACK_SKIP_IMAGES,Hr),gt===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0&&V.generateMipmap(At),pt.unbindTexture()},this.initRenderTarget=function(A){Ut.get(A).__webglFramebuffer===void 0&&Wt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Wt.setTextureCube(A,0):A.isData3DTexture?Wt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Wt.setTexture2DArray(A,0):Wt.setTexture2D(A,0),pt.unbindTexture()},this.resetState=function(){z=0,L=0,B=null,pt.reset(),vt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Qt._getUnpackColorSpace()}};function we(i){let t=i>>>0,e=()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296};return e.range=(n,s)=>n+(s-n)*e(),e.int=(n,s)=>Math.floor(n+(s-n+1)*e()),e.pick=n=>n[Math.floor(e()*n.length)],e.chance=n=>e()<n,e}var Pr=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),ue=(i,t,e)=>i+(t-i)*e,pn=(i,t,e)=>{let n=Pr((e-i)/(t-i));return n*n*(3-2*n)},Dn=(i,t,e)=>{let n=Pr((e-i)/(t-i));return n*n*n*(n*(n*6-15)+10)},cv=i=>i-Math.floor(i),Cr=i=>cv(Math.sin(i*127.1+311.7)*43758.5453);function Mn(i,t=0){let e=Math.floor(i),n=i-e,s=n*n*(3-2*n);return ue(Cr(e+t*57.3),Cr(e+1+t*57.3),s)*2-1}var uv=i=>i<=.04045?i/12.92:Math.pow((i+.055)/1.055,2.4),Ir=i=>{let t=parseInt(i.replace("#",""),16);return[t>>16&255,t>>8&255,t&255].map(e=>uv(e/255))};var ce=(i,t=1)=>`rgba(${i[0]|0},${i[1]|0},${i[2]|0},${t})`,Wc=i=>{let t=parseInt(i.slice(1),16);return[t>>16&255,t>>8&255,t&255]},qo=class{constructor(t,e=4096,n=4096){this.glyphs=t,this.cache=new Map,this.measure=!1,this.w=e,this.h=n,this.canvas=document.createElement("canvas"),this.canvas.width=e,this.canvas.height=n,this.g=this.canvas.getContext("2d",{willReadFrequently:!0,colorSpace:"srgb"}),this.g.fillStyle="#000",this.g.fillRect(0,0,e,n),this.x=4,this.y=4,this.row=0,this.regions={},this.R=we(77)}path(t,e){let n=t+e,s=this.cache.get(n);if(!s){let r=this.glyphs[t]&&this.glyphs[t][e];s=r?{adv:r[0]/1e3,p:new Path2D(r[1]),box:hv(r[1])}:null,this.cache.set(n,s)}return s}alloc(t,e,n){e=Math.ceil(e),n=Math.ceil(n),this.x+e+6>this.w&&(this.x=4,this.y+=this.row+6,this.row=0);let s={x:this.x,y:this.y,w:e,h:n};return this.x+=e+6,this.row=Math.max(this.row,n),this.y+n>this.h&&console.warn("atlas full",t,this.y+n),s.uv=[s.x/this.w,1-(s.y+s.h)/this.h,(s.x+s.w)/this.w,1-s.y/this.h],this.regions[t]=s,s}paint(t,e){let n=this.g;n.save(),n.beginPath(),n.rect(t.x-2,t.y-2,t.w+4,t.h+4),n.clip(),n.translate(t.x,t.y),e(n,t.w,t.h),n.restore()}glyph(t,e,n,s,r,a,o,u=0){if(n==="\xB7"){t.beginPath(),t.arc(s+a/2,r+o/2,Math.min(a,o)*.13,0,7),t.fill();return}let c=this.path(e,n);if(!c)return;let[l,f,h,d]=c.box,p=a/h,x=o/d;if(u){let m=Math.min(p,x);p=p*(1-u)+m*u,x=x*(1-u)+m*u}t.save(),t.translate(s+a/2,r+o/2),t.scale(p,-x),t.translate(-(l+h/2),-(f+d/2)),t.fill(c.p),t.restore()}text(t,e,n,s,r,a,o=.5,u=0){let c=0,l=[...n].map(h=>{let d=h===" "?{adv:.3}:h==="\xB7"?{adv:.4,dot:1}:this.path(e,h)||{adv:.5},p={c:h,q:d,x:c};return c+=(d.adv+u)*a,p});c-=u*a;let f=s-c*o;for(let{q:h,x:d}of l){if(h.dot){t.beginPath(),t.arc(f+d+.2*a,r-.34*a,.08*a,0,7),t.fill();continue}h.p&&(t.save(),t.translate(f+d,r),t.scale(a/1e3,-a/1e3),t.fill(h.p),t.restore())}return c}glow(t,e,n,s,r){t.save(),t.globalCompositeOperation="lighter",t.shadowColor=e,t.shadowBlur=n*2,t.globalAlpha=s;let a=9e3;t.shadowOffsetX=a,t.shadowOffsetY=0,t.translate(-a,0),t.fillStyle="#fff",t.strokeStyle="#fff",r(t),t.restore()}grime(t,e,n,s=1,r=this.R){t.save(),t.globalCompositeOperation="multiply";let a=t.createLinearGradient(0,0,0,n);a.addColorStop(0,ce([150,146,138],.55*s)),a.addColorStop(.06,"rgba(255,255,255,0)"),a.addColorStop(.9,"rgba(255,255,255,0)"),a.addColorStop(1,ce([120,110,95],.75*s)),t.fillStyle=a,t.fillRect(0,0,e,n);for(let[u,c]of[[0,1],[e,-1]]){let l=t.createLinearGradient(u,0,u+c*e*.1,0);l.addColorStop(0,ce([110,104,96],.6*s)),l.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=l,t.fillRect(0,0,e,n)}let o=Math.round(e*.16);for(let u=0;u<o;u++){let c=r()*e,l=n*(.05+.4*r()*r()),f=.6+r()*2.4,h=t.createLinearGradient(0,0,0,l),d=(.1+.35*r())*s;h.addColorStop(0,ce([70,62,52],d)),h.addColorStop(1,ce([70,62,52],0)),t.fillStyle=h,t.fillRect(c,0,f,l)}for(let u=0;u<o*2;u++){t.fillStyle=ce([50,44,38],.15+.4*r());let c=n-Math.abs(r()+r()-1)*n*.3;t.fillRect(r()*e,c,1+r()*2.5,1+r()*2)}t.restore()}tubes(t,e,n,s,r,a=this.R,o=0){t.save(),t.globalCompositeOperation="multiply";let u=Math.max(1,Math.round((r?e:n)/s/.34)),c=r?t.createLinearGradient(0,0,e,0):t.createLinearGradient(0,0,0,n);for(let h=0;h<=12*u;h++){let d=h/(12*u),p=.5-.5*Math.cos(d*u*Math.PI*2),x=168+87*Math.pow(p,.8);c.addColorStop(d,ce([x,x,x]))}t.fillStyle=c,t.fillRect(0,0,e,n);let l=(r?n:e)/s,f=Math.max(1,Math.round(l/1.25));for(let h=0;h<f;h++){let d=h/f*(r?n:e),p=(r?n:e)/f,x=o&&h===f-1?.34+.2*a():.86+.14*a();t.fillStyle=ce([255*x,255*Math.min(1,x*1.04),255*x]),r?t.fillRect(0,d,e,p):t.fillRect(d,0,p,n);let m=r?t.createLinearGradient(0,d-p*.06,0,d+p*.06):t.createLinearGradient(d-p*.06,0,d+p*.06,0);m.addColorStop(0,"rgba(255,255,255,0)"),m.addColorStop(.5,"rgba(90,90,90,.55)"),m.addColorStop(1,"rgba(255,255,255,0)"),h&&(t.fillStyle=m,t.fillRect(0,0,e,n))}t.restore()}average(t){if(!this.measure)return[0,0,0];let e=this.g.getImageData(t.x,t.y,t.w,t.h).data,n=[0,0,0],s=0;for(let r=0;r<e.length;r+=28)n[0]+=Gc[e[r]],n[1]+=Gc[e[r+1]],n[2]+=Gc[e[r+2]],s++;return n.map(r=>r/s)}},Gc=new Float32Array(256).map((i,t)=>{let e=t/255;return e<=.04045?e/12.92:((e+.055)/1.055)**2.4});function hv(i){let t=i.match(/-?\d+/g).map(Number),e=1e9,n=1e9,s=-1e9,r=-1e9;for(let a=0;a<t.length;a+=2)e=Math.min(e,t[a]),s=Math.max(s,t[a]),n=Math.min(n,t[a+1]),r=Math.max(r,t[a+1]);return[e,n,s-e,r-n]}function Xo(i,t,e,n){let s=i.alloc(t,e.w*n,e.h*n),r=we(t.length*31+Math.round((e.z+50)*97)),a=e.h>=e.w;return i.paint(s,(o,u,c)=>{let l=Wc(e.ink),f=Wc(e.bg);o.fillStyle=e.bg,o.fillRect(-2,-2,u+4,c+4);let h=[...e.t],d=Math.min(u,c)*.1,p=e.sub&&a?u*.42:0,x=e.style==="split",m=c-p-d*(e.sub?1.4:2);x&&(o.fillStyle=e.bg2,o.fillRect(-2,c-p-d*1.2,u+4,p+d*1.2+4));let g=_=>{if(a){let S=m/h.length;h.forEach((y,E)=>{if(y===" ")return;let b=Math.min(S*.88,u*1.25),v=Math.min(u*.76,b*1.22);i.glyph(_,e.f,y,(u-v)/2,d+E*S+(S-b)/2,v,b,.35)})}else{let S=c*.74,y=0;for(let b of h)y+=(b===" "?.3:b==="\xB7"?.4:(i.path(e.f,b)||{adv:.5}).adv)*S;let E=Math.min(1.25,u*.9/y);_.save(),_.translate(u/2,c*.5+S*.34),_.scale(E,1),i.text(_,e.f,e.t,0,0,S,.5),_.restore()}};if(e.style==="dark")i.glow(o,e.ink,u*.16,.5,g),i.glow(o,e.ink,u*.04,.6,g);else{o.strokeStyle=ce(l,.8),o.lineWidth=Math.max(1.5,Math.min(u,c)*.018);let _=Math.min(u,c)*.055;x||o.strokeRect(_,_,u-2*_,c-2*_)}if(o.fillStyle=e.ink,g(o),e.sub&&a){o.fillStyle=x?e.ink2:ce(l,.92);let _=e.sub.length,S=Math.min(p*.82,u*.84/_);[...e.sub].forEach((y,E)=>i.glyph(o,e.f,y,u/2+(E-_/2)*S+S*.05,c-d*.55-p*.5-S*.45,S*.9,S*.9,.6))}e.style!=="dark"&&i.tubes(o,u,c,n,a,r,e.sick),i.grime(o,u,c,e.style==="dark"?.6:1,r)}),s}function Tf(i,t,e,n,s,r,a="#0b0a0c"){let o=i.alloc(t,e*s,n*s),u=we(Math.round(e*971+n*313));return i.paint(o,(c,l,f)=>{c.fillStyle=a,c.fillRect(-2,-2,l+4,f+4);for(let h=0;h<60;h++)c.fillStyle=ce([60,56,52],.05+u()*.07),c.fillRect(u()*l,u()*f,1+u()*3,4+u()*40);for(let h of r){let d=p=>{p.lineWidth=Math.max(2,.02*s),p.lineCap="round",p.lineJoin="round";for(let x of h.paths)p.beginPath(),x.p.forEach((m,g)=>g?p.lineTo(l/2+m[0]*s,f/2-m[1]*s):p.moveTo(l/2+m[0]*s,f/2-m[1]*s)),x.closed&&p.closePath(),p.stroke()};i.glow(c,h.color,.028*s,.85,d),i.glow(c,h.color,.075*s,.8,d),i.glow(c,h.color,.2*s,.7,d)}i.grime(c,l,f,.7,u)}),o}function Af(i,t,e){let s=[...e.t],r=e.dir==="v",a=r?20:Math.ceil(s.reduce((c,l)=>c+(l===" "?.5:1.06),0)*20),o=r?s.reduce((c,l)=>c+(l===" "?10:22),0):20,u=i.alloc(t,a,o);return i.paint(u,c=>{c.fillStyle="#000",c.fillRect(-2,-2,a+4,o+4),c.fillStyle="#fff";let l=0;for(let h of s){if(h===" "){l+=r?10:20*.5;continue}r?(i.glyph(c,"doh",h,1.5,l+1.5,17,17,.4),l+=22):(i.glyph(c,"doh",h,l+1,1.5,20-2.5,17,.4),l+=20*1.06)}let f=i.g.getImageData(u.x,u.y,u.w,u.h);for(let h=0;h<f.data.length;h+=4){let d=f.data[h]>104?255:0;f.data[h]=f.data[h+1]=f.data[h+2]=d}i.g.putImageData(f,u.x,u.y)}),u}function Rf(i){let t=we(4242),e=[],n=190,s=150;return[{c:[255,196,120],k:"curtain"},{c:[255,214,160],k:"blind"},{c:[190,226,255],k:"tv"},{c:[255,170,84],k:"plants"},{c:[204,238,224],k:"tube"},{c:[255,150,110],k:"curtain"},{c:[170,210,235],k:"blind"},{c:[255,206,140],k:"paper"}].forEach((a,o)=>{let u=i.alloc("win"+o,n,s);i.paint(u,(c,l,f)=>{let h=c.createLinearGradient(0,0,0,f);if(h.addColorStop(0,ce(a.c.map(p=>p*.95))),h.addColorStop(.45,ce(a.c.map(p=>p*.62))),h.addColorStop(1,ce(a.c.map(p=>p*.26))),c.fillStyle=h,c.fillRect(0,0,l,f),a.k==="curtain")for(let p=0;p<l;p+=5){let x=p>l*.56&&p<l*.7,m=.55+.45*Math.sin(p*.42+Math.sin(p*.11)*2);c.fillStyle=x?ce([12,10,8],.75):ce([30,16,8],.42*(1-m)),c.fillRect(p,0,5,f)}else if(a.k==="blind"){for(let p=0;p<f;p+=6)c.fillStyle=ce([8,10,12],p>f*.72?.2:.62),c.fillRect(0,p,l,2.6);c.fillStyle=ce([8,8,10],.8),c.fillRect(l*.3,0,1.5,f),c.fillRect(l*.74,0,1.5,f)}else if(a.k==="tv"){c.fillStyle=ce([4,8,14],.72),c.fillRect(0,0,l,f);let p=c.createRadialGradient(l*.3,f*.75,4,l*.3,f*.75,l*.6);p.addColorStop(0,ce(a.c,.95)),p.addColorStop(1,ce(a.c,0)),c.fillStyle=p,c.fillRect(0,0,l,f)}else if(a.k==="plants"){c.fillStyle=ce([10,8,4],.92);for(let p=0;p<26;p++){let x=t()*l,m=f-t()*f*.5;c.beginPath(),c.ellipse(x,m,4+t()*12,2+t()*5,t()*3,0,7),c.fill()}c.fillRect(0,f*.86,l,f)}else if(a.k==="tube")c.fillStyle=ce([250,255,250]),c.fillRect(l*.18,f*.08,l*.6,5),c.fillStyle=ce([16,24,24],.55),c.fillRect(l*.05,f*.5,l*.3,f),c.fillRect(l*.62,f*.36,l*.24,f);else for(let p=0;p<9;p++)c.fillStyle=ce([150,120,80],.16+t()*.3),c.fillRect(p%3*l*.33,Math.floor(p/3)*f*.33,l*.32,f*.32);c.globalCompositeOperation="multiply";let d=c.createRadialGradient(l/2,f*.4,f*.2,l/2,f*.5,l*.72);d.addColorStop(0,"#fff"),d.addColorStop(1,"#6a6a6a"),c.fillStyle=d,c.fillRect(0,0,l,f),c.globalCompositeOperation="source-over"}),e.push(u)}),e}function Cf(i){let t=we(99),e=[],n=(s,r,a,o)=>{let u=i.alloc(s,r,a);i.paint(u,c=>{o(c,r,a),i.grime(c,r,a,.9,t),fv(c,r,a,t)}),e.push(u)};return n("p_moon",150,214,(s,r,a)=>{s.fillStyle="#16323c",s.fillRect(0,0,r,a);let o=s.createRadialGradient(r*.44,a*.36,2,r*.5,a*.4,r*.36);o.addColorStop(0,"#fff8e0"),o.addColorStop(.95,"#cfc7a4"),o.addColorStop(1,"rgba(207,199,164,0)"),s.fillStyle=o,s.beginPath(),s.arc(r/2,a*.4,r*.36,0,7),s.fill(),s.fillStyle="#f5ecd0",i.text(s,"song","\uB2EC \uC774\uC8FC \uC124\uBA85\uD68C",r/2,a*.78,21),s.fillStyle="#d8502c",i.text(s,"bhs","\uB9C8\uC9C0\uB9C9 \uBAA8\uC9D1",r/2,a*.93,24)}),n("p_miss",130,180,(s,r,a)=>{s.fillStyle="#d8d2c2",s.fillRect(0,0,r,a),s.fillStyle="#a01818",i.text(s,"bhs","\uC0AC\uB78C\uC744",r/2,36,32),s.fillStyle="#222",i.text(s,"doh","\uCC3E\uC2B5\uB2C8\uB2E4",r/2,64,27),s.fillStyle="#8b8678",s.fillRect(r*.24,76,r*.52,66),s.fillStyle="#4b473f",s.beginPath(),s.arc(r/2,103,14,0,7),s.fill(),s.beginPath(),s.ellipse(r/2,142,27,22,0,Math.PI,0),s.fill(),s.fillStyle="#333";for(let o=0;o<3;o++)s.fillRect(18,152+o*8,r-36-o*16,2.5)}),n("p_lease",190,120,(s,r,a)=>{s.fillStyle="#c9bd52",s.fillRect(0,0,r,a),s.fillStyle="#8c1212",i.text(s,"bhs","\uC784\uB300",r/2,78,74),s.fillStyle="#222";for(let o=0;o<2;o++)s.fillRect(24,92+o*10,r-48,3)}),n("p_warn",120,90,(s,r,a)=>{s.fillStyle="#b98a12",s.fillRect(0,0,r,a),s.fillStyle="#141414",i.text(s,"doh","\uACE0\uC555 \uC704\uD5D8",r/2,38,27),i.text(s,"doh","\uB9CC\uC9C0\uC9C0 \uB9C8\uC2DC\uC624",r/2,70,19)}),n("p_ad",130,180,(s,r,a)=>{s.fillStyle="#7d1f2b",s.fillRect(0,0,r,a),s.fillStyle="#f0d9a8",i.text(s,"song","\uB9C8\uC9C0\uB9C9",r/2,60,36),i.text(s,"song","\uB2EC",r/2,128,64),s.fillRect(20,146,r-40,3),s.fillRect(34,156,r-68,3)}),e}function fv(i,t,e,n){i.save(),i.globalCompositeOperation="multiply";for(let s=0;s<5;s++){let r=n()*t;i.fillStyle="rgba(70,62,50,.28)",i.fillRect(r,0,1,e)}i.globalCompositeOperation="source-over";for(let s=0;s<4;s++){i.fillStyle="#2c2a28";let r=n()>.5?t:0,a=n()>.5?e:0,o=6+n()*24;i.beginPath(),i.moveTo(r,a),i.lineTo(r+(r?-o:o),a),i.lineTo(r,a+(a?-o:o)*(.5+n())),i.fill()}i.restore()}function Pf(i){let t=i.alloc("vending",260,420),e=we(5);return i.paint(t,(n,s,r)=>{let a=n.createLinearGradient(0,0,0,r);a.addColorStop(0,"#eefcff"),a.addColorStop(.55,"#bfe9f4"),a.addColorStop(.56,"#0f3b4b"),a.addColorStop(1,"#0a2733"),n.fillStyle=a,n.fillRect(0,0,s,r),n.fillStyle="#0c86a8",n.fillRect(0,0,s,r*.12),n.fillStyle="#fff",i.text(n,"bhs","\uC790\uD310\uAE30",s/2,r*.095,40);let o=["#c8281e","#1e63c8","#e0a21a","#2c9c5a","#e8e4da","#6a3a1e","#d24f86"];for(let u=0;u<3;u++)for(let c=0;c<7;c++){let l=s*.06+c*s*.127,f=r*(.15+u*.135);if(n.fillStyle="rgba(30,70,84,.35)",n.fillRect(l-2,f+r*.1,s*.115,4),e()<.3){n.fillStyle="#d2271e",n.fillRect(l+4,f+r*.112,s*.07,5);continue}let h=n.createLinearGradient(l,0,l+s*.095,0),d=Wc(o[e.int(0,6)]);h.addColorStop(0,ce(d.map(p=>p*.45))),h.addColorStop(.35,ce(d)),h.addColorStop(.5,ce(d.map(p=>Math.min(255,p+70)))),h.addColorStop(1,ce(d.map(p=>p*.4))),n.fillStyle=h,n.beginPath(),n.roundRect(l,f,s*.095,r*.1,5),n.fill(),n.fillStyle="#4fc878",n.fillRect(l+4,f+r*.112,s*.07,4)}n.fillStyle="#05161c",n.fillRect(s*.1,r*.8,s*.8,r*.12),n.fillStyle="#ffce5a",i.text(n,"doh","\uB0C9",s*.2,r*.7,30),n.fillStyle="#ff6a4a",i.text(n,"doh","\uC628",s*.34,r*.7,30),n.fillStyle="#9fe",n.fillRect(s*.62,r*.63,s*.24,r*.05),i.grime(n,s,r,.5,e)}),t}function If(i){let t=i.alloc("menu",420,250),e=we(8);return i.paint(t,(n,s,r)=>{let a=n.createLinearGradient(0,0,0,r);a.addColorStop(0,"#ffcf8a"),a.addColorStop(.5,"#d98a3e"),a.addColorStop(1,"#5a2a10"),n.fillStyle=a,n.fillRect(0,0,s,r),["\uAD6D\uC218","\uBE44\uBE54\uAD6D\uC218","\uB9CC\uB450","\uC5B4\uBB35","\uAE40\uBC25","\uC655\uB9CC\uB450"].forEach((o,u)=>{let c=18+u*66;n.fillStyle="#f4e6c8",n.fillRect(c,20,54,128),n.fillStyle="#7a1408",[...o].forEach((l,f)=>i.glyph(n,"dok",l,c+11,26+f*29,32,27,.5))}),n.fillStyle="rgba(40,16,6,.7)",n.fillRect(0,r*.7,s,6);for(let o=0;o<12;o++)n.fillStyle=ce([60+e()*120,40+e()*50,20],.9),n.fillRect(14+o*33,r*.7-26-e()*12,18,34)}),t}var ri=(i,t,e)=>i.average(t).map(n=>n*e);var Yo=new k,Zo=new k,Bi=class{constructor(t,e){this.Type=t,this.a=new t(e),this.n=0}need(t){if(this.n+t<=this.a.length)return;let e=new this.Type(Math.max(this.a.length*2,this.n+t));e.set(this.a),this.a=e}done(){return this.a.slice(0,this.n)}},bt=(i,t=0,e=.7,n=0,s={})=>({c:i,l:t,r:e,m:n,g:.3,e:0,s:1,...s}),qn=class{constructor(t=6e4){this.p=new Bi(Float32Array,t*3),this.n=new Bi(Int8Array,t*4),this.t=new Bi(Float32Array,t*2),this.c=new Bi(Uint8Array,t*4),this.m=new Bi(Uint8Array,t*4),this.i=new Bi(Uint32Array,t*6),this.vc=0,this.stack=[new Dt],this.nm=[new Bt]}push(t=0,e=0,n=0,s=0,r=0,a=0,o=1){let u=new Dt().compose(new k(t,e,n),new cn().setFromEuler(new In(r,s,a,"YXZ")),new k(o,o,o));return this.pushM(u)}pushM(t){let e=new Dt().multiplyMatrices(this.stack[this.stack.length-1],t);return this.stack.push(e),this.nm.push(new Bt().getNormalMatrix(e)),this}pop(){return this.stack.pop(),this.nm.pop(),this}vert(t,e,n,s,r,a,o,u,c){let l=this.p,f=this.n,h=this.t,d=this.c,p=this.m;l.need(3),f.need(4),h.need(2),d.need(4),p.need(4),Yo.set(t,e,n).applyMatrix4(this.stack[this.stack.length-1]),Zo.set(s,r,a).applyMatrix3(this.nm[this.nm.length-1]).normalize(),l.a[l.n++]=Yo.x,l.a[l.n++]=Yo.y,l.a[l.n++]=Yo.z,f.a[f.n++]=Math.round(Zo.x*127),f.a[f.n++]=Math.round(Zo.y*127),f.a[f.n++]=Math.round(Zo.z*127),f.a[f.n++]=0,h.a[h.n++]=o,h.a[h.n++]=u;let x=c.c;return d.a[d.n++]=x>>16&255,d.a[d.n++]=x>>8&255,d.a[d.n++]=x&255,d.a[d.n++]=Math.round(Math.min(1,c.g)*255),p.a[p.n++]=c.l,p.a[p.n++]=Math.round(c.r*255),p.a[p.n++]=Math.round(c.m*255),p.a[p.n++]=Math.round(Math.min(1,c.e)*255),this.vc++}tri(t,e,n){this.i.need(3);let s=this.i;s.a[s.n++]=t,s.a[s.n++]=e,s.a[s.n++]=n}quad(t,e,n,s,r,a){let o=e[0]-t[0],u=e[1]-t[1],c=e[2]-t[2],l=s[0]-t[0],f=s[1]-t[1],h=s[2]-t[2],d=u*h-c*f,p=c*l-o*h,x=o*f-u*l,m=Math.hypot(d,p,x)||1;d/=m,p/=m,x/=m;let g=a;if(!g){let S=r.s||1,y=Math.abs(d),E=Math.abs(p),b=Math.abs(x),v=y>=E&&y>=b?T=>[T[2]*S,T[1]*S]:E>=b?T=>[T[0]*S,T[2]*S]:T=>[T[0]*S,T[1]*S];g=[v(t),v(e),v(n),v(s)]}let _=this.vert(t[0],t[1],t[2],d,p,x,g[0][0],g[0][1],r);this.vert(e[0],e[1],e[2],d,p,x,g[1][0],g[1][1],r),this.vert(n[0],n[1],n[2],d,p,x,g[2][0],g[2][1],r),this.vert(s[0],s[1],s[2],d,p,x,g[3][0],g[3][1],r),this.tri(_,_+1,_+2),this.tri(_,_+2,_+3)}box(t,e,n,s,r,a,o,u={}){let c=t-s/2,l=t+s/2,f=e-r/2,h=e+r/2,d=n-a/2,p=n+a/2,x=u.skip||"",m=Math.min(u.ch||0,s*.49,r*.49,a*.49);if(!m){x.includes("+x")||this.quad([l,f,p],[l,f,d],[l,h,d],[l,h,p],o),x.includes("-x")||this.quad([c,f,d],[c,f,p],[c,h,p],[c,h,d],o),x.includes("+y")||this.quad([c,h,p],[l,h,p],[l,h,d],[c,h,d],o),x.includes("-y")||this.quad([c,f,d],[l,f,d],[l,f,p],[c,f,p],o),x.includes("+z")||this.quad([c,f,p],[l,f,p],[l,h,p],[c,h,p],o),x.includes("-z")||this.quad([l,f,d],[c,f,d],[c,h,d],[l,h,d],o);return}let g=c+m,_=l-m,S=f+m,y=h-m,E=d+m,b=p-m;x.includes("+x")||this.quad([l,S,b],[l,S,E],[l,y,E],[l,y,b],o),x.includes("-x")||this.quad([c,S,E],[c,S,b],[c,y,b],[c,y,E],o),x.includes("+y")||this.quad([g,h,b],[_,h,b],[_,h,E],[g,h,E],o),x.includes("-y")||this.quad([g,f,E],[_,f,E],[_,f,b],[g,f,b],o),x.includes("+z")||this.quad([g,S,p],[_,S,p],[_,y,p],[g,y,p],o),x.includes("-z")||this.quad([_,S,d],[g,S,d],[g,y,d],[_,y,d],o),this.quad([_,S,p],[l,S,b],[l,y,b],[_,y,p],o),this.quad([c,S,b],[g,S,p],[g,y,p],[c,y,b],o),this.quad([l,S,E],[_,S,d],[_,y,d],[l,y,E],o),this.quad([g,S,d],[c,S,E],[c,y,E],[g,y,d],o),this.quad([g,y,p],[_,y,p],[_,h,b],[g,h,b],o),this.quad([_,y,d],[g,y,d],[g,h,E],[_,h,E],o),this.quad([l,y,b],[l,y,E],[_,h,E],[_,h,b],o),this.quad([c,y,E],[c,y,b],[g,h,b],[g,h,E],o),this.quad([_,S,p],[g,S,p],[g,f,b],[_,f,b],o),this.quad([g,S,d],[_,S,d],[_,f,E],[g,f,E],o),this.quad([l,S,E],[l,S,b],[_,f,b],[_,f,E],o),this.quad([c,S,b],[c,S,E],[g,f,E],[g,f,b],o)}cyl(t,e,n,s,r,a,o={}){let u=e[0]-t[0],c=e[1]-t[1],l=e[2]-t[2],f=Math.hypot(u,c,l)||1e-6,h=[u/f,c/f,l/f],d=Math.abs(h[1])<.95?[0,1,0]:[1,0,0],p=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]],x=Math.hypot(...p);p=p.map(y=>y/x);let m=[h[1]*p[2]-h[2]*p[1],h[2]*p[0]-h[0]*p[2],h[0]*p[1]-h[1]*p[0]],g=this.vc,_=(n-s)/f;for(let y=0;y<=r;y++){let E=y/r*Math.PI*2,b=Math.cos(E),v=Math.sin(E),T=p[0]*b+m[0]*v,F=p[1]*b+m[1]*v,I=p[2]*b+m[2]*v,M=T+h[0]*_,P=F+h[1]*_,R=I+h[2]*_,D=y/r*Math.PI*2*Math.max(n,s)*(a.s||1);this.vert(t[0]+T*n,t[1]+F*n,t[2]+I*n,M,P,R,D,0,a),this.vert(e[0]+T*s,e[1]+F*s,e[2]+I*s,M,P,R,D,f*(a.s||1),a)}for(let y=0;y<r;y++){let E=g+y*2;this.tri(E,E+3,E+1),this.tri(E,E+2,E+3)}let S=(y,E,b)=>{if(E<1e-5)return;let v=this.vert(y[0],y[1],y[2],h[0]*b,h[1]*b,h[2]*b,0,0,a);for(let T=0;T<=r;T++){let F=T/r*Math.PI*2,I=Math.cos(F),M=Math.sin(F);this.vert(y[0]+(p[0]*I+m[0]*M)*E,y[1]+(p[1]*I+m[1]*M)*E,y[2]+(p[2]*I+m[2]*M)*E,h[0]*b,h[1]*b,h[2]*b,I*E,M*E,a)}for(let T=0;T<r;T++)b>0?this.tri(v,v+1+T,v+2+T):this.tri(v,v+2+T,v+1+T)};o.cap0!==!1&&o.caps!==!1&&S(t,n,-1),o.cap1!==!1&&o.caps!==!1&&S(e,s,1)}tube(t,e,n,s,r={}){let a=t.length;if(a<2)return;let o=!!r.closed,u=g=>{let _=t[o?(g-1+a)%a:Math.max(0,g-1)],S=t[o?(g+1)%a:Math.min(a-1,g+1)],y=[S[0]-_[0],S[1]-_[1],S[2]-_[2]],E=Math.hypot(...y)||1;return[y[0]/E,y[1]/E,y[2]/E]},c=u(0),l=Math.abs(c[1])<.9?[0,1,0]:[0,0,1],f=(g,_)=>[g[1]*_[2]-g[2]*_[1],g[2]*_[0]-g[0]*_[2],g[0]*_[1]-g[1]*_[0]],h=g=>{let _=Math.hypot(...g)||1;return[g[0]/_,g[1]/_,g[2]/_]},d=h(f(l,c)),p=this.vc,x=o?a+1:a,m=0;for(let g=0;g<x;g++){let _=g%a,S=u(_),y=d[0]*S[0]+d[1]*S[1]+d[2]*S[2];d=h([d[0]-S[0]*y,d[1]-S[1]*y,d[2]-S[2]*y]);let E=f(S,d);if(g>0){let v=t[(g-1)%a];m+=Math.hypot(t[_][0]-v[0],t[_][1]-v[1],t[_][2]-v[2])}let b=typeof e=="function"?e(g/(x-1)):e;for(let v=0;v<=n;v++){let T=v/n*Math.PI*2,F=Math.cos(T),I=Math.sin(T),M=d[0]*F+E[0]*I,P=d[1]*F+E[1]*I,R=d[2]*F+E[2]*I;this.vert(t[_][0]+M*b,t[_][1]+P*b,t[_][2]+R*b,M,P,R,v/n*6.283*b,m,s)}}for(let g=0;g<x-1;g++)for(let _=0;_<n;_++){let S=p+g*(n+1)+_,y=S+n+1;this.tri(S,S+1,y+1),this.tri(S,y+1,y)}if(!o&&r.caps!==!1)for(let g of[0,1]){let _=g?a-1:0,S=u(_),y=g?1:-1,E=p+(g?(x-1)*(n+1):0),b=this.vert(t[_][0],t[_][1],t[_][2],S[0]*y,S[1]*y,S[2]*y,0,0,s);for(let v=0;v<n;v++)g?this.tri(b,E+v,E+v+1):this.tri(b,E+v+1,E+v)}}lathe(t,e,n,s,r,a,o={}){let u=this.vc,c=s.length,l=o.arc||Math.PI*2,f=o.a0||0;for(let h=0;h<c;h++){let d=s[h],p=s[Math.min(c-1,h+1)],x=s[Math.max(0,h-1)],m=p[0]-x[0],g=p[1]-x[1],_=Math.hypot(m,g)||1;for(let S=0;S<=r;S++){let y=f+S/r*l,E=Math.cos(y),b=Math.sin(y);this.vert(t+E*d[0],e+d[1],n+b*d[0],E*g/_,-m/_,b*g/_,S/r*l*.5,d[1],a)}}for(let h=0;h<c-1;h++)for(let d=0;d<r;d++){let p=u+h*(r+1)+d,x=p+r+1;this.tri(p,x+1,p+1),this.tri(p,x,x+1)}}extrude(t,e,n,s={}){let r=t.extractPoints(s.curve||6),a=[r.shape,...r.holes];if(ns.isClockWise(r.shape)&&r.shape.reverse(),r.holes.forEach(o=>{ns.isClockWise(o)||o.reverse()}),s.front!==!1){let o=ns.triangulateShape(r.shape,r.holes),u=r.shape.concat(...r.holes),c=this.vc;u.forEach(l=>this.vert(l.x,l.y,e,0,0,1,l.x,l.y,s.fm||n)),o.forEach(l=>this.tri(c+l[0],c+l[1],c+l[2]))}for(let o of a){let u=o.length;for(let c=0;c<u;c++){let l=o[c],f=o[(c+1)%u];Math.hypot(f.x-l.x,f.y-l.y)<1e-5||this.quad([l.x,l.y,0],[f.x,f.y,0],[f.x,f.y,e],[l.x,l.y,e],n)}}}geometry(t=0,e=null){let n=new he;return n.setAttribute("position",new ee(this.p.done(),3)),n.setAttribute("normal",new ee(this.n.done(),4,!0)),n.setAttribute("uv",new ee(this.t.done(),2)),n.setAttribute("color",new ee(this.c.done(),4,!0)),n.setAttribute("mat",new ee(this.m.done(),4,!1)),n.setIndex(new ee(e||this.i.done(),1)),n}chunks(t){let e=this.i.a,n=this.p.a,s=this.i.n/3,r=new Map;for(let o=0;o<s;o++){let u=e[o*3],c=e[o*3+1],l=e[o*3+2],f=(n[u*3]+n[c*3]+n[l*3])/3,h=(n[u*3+1]+n[c*3+1]+n[l*3+1])/3,d=(n[u*3+2]+n[c*3+2]+n[l*3+2])/3,p=t(f,h,d),x=r.get(p);x||r.set(p,x=[]),x.push(u,c,l)}let a=[];for(let[o,u]of r){let c=new Map,l=new Uint32Array(u.length),f=[];for(let p=0;p<u.length;p++){let x=c.get(u[p]);x===void 0&&(x=f.length,c.set(u[p],x),f.push(u[p])),l[p]=x}let h=new he,d=(p,x,m)=>{let g=new m(f.length*x);for(let _=0;_<f.length;_++)for(let S=0;S<x;S++)g[_*x+S]=p[f[_]*x+S];return g};h.setAttribute("position",new ee(d(this.p.a,3,Float32Array),3)),h.setAttribute("normal",new ee(d(this.n.a,4,Int8Array),4,!0)),h.setAttribute("uv",new ee(d(this.t.a,2,Float32Array),2)),h.setAttribute("color",new ee(d(this.c.a,4,Uint8Array),4,!0)),h.setAttribute("mat",new ee(d(this.m.a,4,Uint8Array),4,!1)),h.setIndex(new ee(f.length<65536?new Uint16Array(l):l,1)),h.computeBoundingSphere(),h.computeBoundingBox(),a.push({key:o,geometry:h})}return a}get triangles(){return this.i.n/3}};function $o(i,t,e,n=14){let s=[];for(let r=0;r<=n;r++){let a=r/n;s.push([i[0]+(t[0]-i[0])*a,i[1]+(t[1]-i[1])*a-e*4*a*(1-a),i[2]+(t[2]-i[2])*a])}return s}function _i(i,t,e=4,n=!1){let s=[],r=i.length;for(let a=0;a<r;a++){let o=i[a];if(!n&&(a===0||a===r-1)){s.push(o);continue}let u=i[(a-1+r)%r],c=i[(a+1)%r],l=u[0]-o[0],f=u[1]-o[1],h=c[0]-o[0],d=c[1]-o[1],p=Math.hypot(l,f),x=Math.hypot(h,d),m=Math.min(t,p*.48,x*.48),g=[o[0]+l/p*m,o[1]+f/p*m],_=[o[0]+h/x*m,o[1]+d/x*m];for(let S=0;S<=e;S++){let y=S/e,E=1-y;s.push([E*E*g[0]+2*E*y*o[0]+y*y*_[0],E*E*g[1]+2*E*y*o[1]+y*y*_[1]])}}return s}var $c=(i,t,e,n)=>({o:[i,t,e,n]}),dv=[[0,1],[0,0],[1,0],[1,1]],qc={\u3131:[[[0,1],[1,1],[.92,0]]],\u3134:[[[0,1],[0,0],[1,0]]],\u3137:[[[1,1],[0,1],[0,0],[1,0]]],\u3139:[[[0,1],[1,1],[1,.52],[0,.52],[0,0],[1,0]]],\u3141:[{closed:dv}],\u3142:[[[0,1],[0,0],[1,0],[1,1]],[[0,.5],[1,.5]]],\u3145:[[[.5,1],[.42,.55],[0,0]],[[.47,.62],[1,0]]],\u3147:[$c(.5,.5,.5,.5)],\u3148:[[[0,1],[1,1]],[[.5,1],[.42,.55],[0,0]],[[.47,.6],[1,0]]],\u314A:[[[.3,1],[.7,1]],[[0,.76],[1,.76]],[[.5,.76],[.42,.42],[0,0]],[[.47,.46],[1,0]]],\u314B:[[[0,1],[1,1],[.92,0]],[[0,.52],[.94,.52]]],\u314C:[[[1,1],[0,1],[0,0],[1,0]],[[0,.5],[.94,.5]]],\u314D:[[[0,1],[1,1]],[[0,0],[1,0]],[[.3,1],[.3,0]],[[.7,1],[.7,0]]],\u314E:[[[.3,1],[.7,1]],[[0,.76],[1,.76]],$c(.5,.29,.36,.29)]};var Xc={\u3132:"\u3131",\u3138:"\u3137",\u3143:"\u3142",\u3146:"\u3145",\u3149:"\u3148"},pv={\u3133:["\u3131","\u3145"],\u3135:["\u3134","\u3148"],\u3136:["\u3134","\u314E"],\u313A:["\u3139","\u3131"],\u313B:["\u3139","\u3141"],\u313C:["\u3139","\u3142"],\u3144:["\u3142","\u3145"]},Yc={\u314F:[[[.22,1],[.22,0]],[[.22,.52],[1,.52]]],\u3150:[[[.1,.97],[.1,.03]],[[.9,1],[.9,0]],[[.1,.52],[.9,.52]]],\u3151:[[[.22,1],[.22,0]],[[.22,.66],[1,.66]],[[.22,.38],[1,.38]]],\u3152:[[[.1,.97],[.1,.03]],[[.9,1],[.9,0]],[[.1,.64],[.9,.64]],[[.1,.4],[.9,.4]]],\u3153:[[[.84,1],[.84,0]],[[0,.52],[.84,.52]]],\u3154:[[[.95,1],[.95,0]],[[.48,.97],[.48,.03]],[[-.06,.52],[.48,.52]]],\u3155:[[[.84,1],[.84,0]],[[0,.66],[.84,.66]],[[0,.38],[.84,.38]]],\u3156:[[[.95,1],[.95,0]],[[.48,.97],[.48,.03]],[[-.06,.64],[.48,.64]],[[-.06,.4],[.48,.4]]],\u3163:[[[.5,1],[.5,0]]]},Zc={\u3157:[[[0,0],[1,0]],[[.5,0],[.5,1]]],\u315B:[[[0,0],[1,0]],[[.33,0],[.33,1]],[[.67,0],[.67,1]]],\u315C:[[[0,1],[1,1]],[[.5,1],[.5,0]]],\u3160:[[[0,1],[1,1]],[[.33,1],[.33,0]],[[.67,1],[.67,0]]],\u3161:[[[0,.5],[1,.5]]]},mv={\u3158:["\u3157","\u314F"],\u3159:["\u3157","\u3150"],\u315A:["\u3157","\u3163"],\u315D:["\u315C","\u3153"],\u315E:["\u315C","\u3154"],\u315F:["\u315C","\u3163"],\u3162:["\u3161","\u3163"]},gv=[..."\u3131\u3132\u3134\u3137\u3138\u3139\u3141\u3142\u3143\u3145\u3146\u3147\u3148\u3149\u314A\u314B\u314C\u314D\u314E"],xv=[..."\u314F\u3150\u3151\u3152\u3153\u3154\u3155\u3156\u3157\u3158\u3159\u315A\u315B\u315C\u315D\u315E\u315F\u3160\u3161\u3162\u3163"],vv=["","\u3131","\u3132","\u3133","\u3134","\u3135","\u3136","\u3137","\u3139","\u313A","\u313B","\u313C","\u313D","\u313E","\u313F","\u3140","\u3141","\u3142","\u3144","\u3145","\u3146","\u3147","\u3148","\u314A","\u314B","\u314C","\u314D","\u314E"];function zi(i,[t,e,n,s],r){let a=u=>t+(e-t)*u,o=u=>n+(s-n)*u;for(let u of i)u.o?r.push({o:[a(u.o[0]),o(u.o[1]),u.o[2]*(e-t),u.o[3]*(s-n)]}):u.closed?r.push({closed:u.closed.map(([c,l])=>[a(c),o(l)])}):r.push(u.map(([c,l])=>[a(c),o(l)]))}function Jo(i,t,e){let n=Xc[i]?[Xc[i],Xc[i]]:pv[i];if(n){let s=t[1]-t[0];zi(qc[n[0]],[t[0],t[0]+s*.43,t[2],t[3]],e),zi(qc[n[1]],[t[0]+s*.57,t[1],t[2],t[3]],e)}else zi(qc[i],t,e)}var Lf={0:[$c(.5,.5,.32,.5)],1:[[[.3,.82],[.55,1],[.55,0]]],2:[[[.14,.72],[.2,.94],[.5,1],[.82,.9],[.82,.62],[.14,0],[.86,0]]],4:[[[.68,0],[.68,1],[.1,.3],[.92,.3]]]};function _v(i){let t=[];if(Lf[i])return zi(Lf[i],[.1,.9,.04,.96],t),t;let e=i.charCodeAt(0)-44032;if(e<0||e>11171)return t;let n=gv[Math.floor(e/588)],s=xv[Math.floor(e%588/28)],r=vv[e%28],a=!!r;if(Yc[s]){let o="\u3150\u3152\u3154\u3156".includes(s);Jo(n,a?[.06,o?.48:.54,.5,.95]:[.06,o?.48:.54,.16,.86],t),zi(Yc[s],a?[o?.62:.68,.97,.4,1]:[o?.62:.68,.97,0,1],t)}else if(Zc[s]){let o="\u3131\u314B".includes(n)?.22:.2;Jo(n,a?[o,1-o,.66,1]:[o,1-o,.48,.98],t);let u=s==="\u3161"?[.36,.56]:a?[.4,.56]:[.08,.34];zi(Zc[s],[.02,.98,s==="\u3161"&&!a?.1:u[0],s==="\u3161"&&!a?.3:u[1]],t)}else{let[o,u]=mv[s];Jo(n,a?[.08,.52,.64,.98]:[.08,.52,.46,.92],t),zi(Zc[o],a?[0,.6,.42,.54]:[0,.6,.12,.32],t),zi(Yc[u],a?[.7,.98,.38,1]:[.7,.98,0,1],t)}return a&&Jo(r,"\u3131\u3134\u3137\u3139\u3141\u3142\u3147\u3145".includes(r)?[.2,.84,0,.28]:[.16,.88,0,.3],t),t}function yv(i,t,e=.06){let n=[];for(let s of i)if(s.o){let[r,a,o,u]=s.o,c=26,l=[];for(let f=0;f<=c;f++){let h=Math.PI*.5+.12+f/c*(Math.PI*2-.24);l.push([(r+Math.cos(h)*o)*t,(a+Math.sin(h)*u)*t])}n.push({p:l,closed:!1})}else s.closed?n.push({p:_i(s.closed.map(([r,a])=>[r*t,a*t]),e*t,4,!0),closed:!0}):n.push({p:_i(s.map(([r,a])=>[r*t,a*t]),e*t,4,!1),closed:!1});return n}function Ko(i,t,e="h",n=.16){let s=[...i],r=s.map(c=>c===" "?.4:1+n),a=r.reduce((c,l)=>c+l,0)-n,o=[],u=0;return s.forEach((c,l)=>{if(c!==" ")for(let f of yv(_v(c),t)){let h=e==="h"?(u-a/2)*t:-t/2,d=e==="h"?-t/2:(a/2-u-1)*t;o.push({p:f.p.map(([p,x])=>[p+h,x+d]),closed:f.closed,ch:l})}u+=r[l]}),o.width=e==="h"?a*t:t,o.height=e==="h"?t:a*t,o}var Sn={teal:"#18d9c4",aqua:"#62eaff",jade:"#2fe08c",ice:"#d9f4ff",cobalt:"#3a66ff",red:"#ff2f14",ruby:"#ff1536",amber:"#ff8a1e",gold:"#ffbe45",pink:"#ff3f7c",cream:"#ffe2b4",violet:"#8a5cff"},Jc=[{k:"box",side:-1,z:4.4,y:3.2,w:.86,h:3.5,t:"\uC804\uB2F9\uD3EC",f:"song",style:"full",bg:"#07453e",ink:"#f4ecd2",sub:"\uADC0\uAE08\uC18D",gain:1.3},{k:"neon",side:-1,z:1.3,y:5.1,w:1.5,h:1.62,t:["\uBE48\uBC29","\uC788\uC74C"],c:"red",size:.54,border:"cream",flick:1,hero:!0},{k:"box",side:-1,z:1.9,y:2.5,w:.66,h:1.7,t:"\uC0B0\uC18C",f:"doh",style:"split",bg:"#e9fbff",bg2:"#0a7f9a",ink:"#075a74",ink2:"#eaffff",sub:"\uCDA9\uC804",gain:1.5},{k:"box",side:-1,z:-1.1,y:2.45,w:.62,h:1.5,t:"\uC5F4\uC1E0",f:"jua",style:"dark",bg:"#14110b",ink:"#ffc27a",sub:"\uB3C4\uC7A5",gain:1.5},{k:"box",side:-1,z:-1.5,y:7.2,w:.9,h:3.9,t:"\uC758\uCCB4\uC218\uB9AC",f:"bhs",style:"dark",bg:"#041b20",ink:"#5cf0ff",gain:2.6},{k:"cross",side:-1,z:-3.4,y:2.75,w:.92,h:.92,c:"jade"},{k:"neon",side:-1,z:-4.1,y:4.5,w:1.16,h:4.9,t:"\uC740\uD558\uC7A5",c:"teal",size:.86,border:"jade",motif:"star",tail:"\uC5EC\uAD00"},{k:"box",side:-1,z:-6.3,y:2.5,w:.84,h:2.7,t:"\uC2EC\uC57C\uC758\uC6D0",f:"doh",style:"full",bg:"#0c5f63",ink:"#ecfffb",gain:1.5},{k:"box",side:-1,z:-7.4,y:6.3,w:.82,h:4.3,t:"\uC778\uACF5\uC7A5\uAE30",f:"bhs",style:"full",bg:"#cfeef2",ink:"#0b4f8a",gain:.95,sick:.4},{k:"open",side:-1,z:-9.2,y:2.9,w:.8,h:2.9,t:"\uB9CC\uD654\uBC29",c:"aqua",size:.66},{k:"box",side:-1,z:-10.3,y:6.9,w:1,h:3.6,t:"\uAFC8\uB300\uC5EC",f:"yeon",style:"dark",bg:"#0a0c26",ink:"#8fa2ff",gain:2.6},{k:"box",side:-1,z:-12,y:2.5,w:.76,h:1.9,t:"\uC138\uD0C1",f:"jua",style:"full",bg:"#1290a8",ink:"#f6ffff",gain:1.4},{k:"neon",side:-1,z:-13.2,y:4.9,w:1.05,h:3.9,t:"\uB2F9\uAD6C\uC7A5",c:"jade",size:.74,border:"teal",motif:"balls"},{k:"led",side:-1,z:-15.3,y:2.6,w:.5,h:3.3,t:"\uB9C9\uCC28 \uB04A\uAE40   \uCCAB\uCC28 \uBBF8\uC815   ",c:"amber",dir:"v"},{k:"box",side:-1,z:-16.4,y:6.4,w:1,h:5.2,t:"\uC911\uACE0\uC778\uD615",f:"bhs",style:"dark",bg:"#05201d",ink:"#3ff0b4",gain:2.4},{k:"box",side:-1,z:-18.3,y:2.9,w:.9,h:2.8,t:"\uC0AC\uC9C4\uAD00",f:"song",style:"full",bg:"#d9e7d8",ink:"#14403a",gain:.9},{k:"open",side:-1,z:-20.2,y:5.5,w:1,h:2.5,t:"\uC8FC\uC810",c:"pink",size:.86},{k:"box",side:-1,z:-22.4,y:3,w:1,h:4.8,t:"\uB2EC\uC774\uC8FC\uC0C1\uB2F4",f:"doh",style:"full",bg:"#9fc7d4",ink:"#0d2c4a",gain:1.1},{k:"box",side:-1,z:-25,y:7.2,w:1.1,h:4.6,t:"\uACF5\uAE30\uD31D\uB2C8\uB2E4",f:"doh",style:"dark",bg:"#04161c",ink:"#7af7ff",gain:2.2},{k:"open",side:-1,z:-26.6,y:2.8,w:.9,h:2.3,t:"\uC5EC\uAD00",c:"red",size:.78},{k:"box",side:-1,z:-28.8,y:4.2,w:.9,h:3.8,t:"\uC57C\uAC04\uC57D\uAD6D",f:"bhs",style:"full",bg:"#0b6b4f",ink:"#eafff2",gain:1.5},{k:"pole",side:1,z:3.1,y:2,w:.3,h:1.15},{k:"open",side:1,z:2.5,y:3.6,w:.84,h:2.9,t:"\uC774\uBC1C\uC18C",c:"red",size:.68},{k:"box",side:1,z:1,y:6.9,w:.95,h:3.5,t:"\uCCA0\uD559\uAD00",f:"song",style:"full",bg:"#6a0d10",ink:"#ffcf6a",gain:1.6},{k:"disc",side:1,z:.3,y:2.6,w:.96,h:.96,t:"\uC57D",f:"bhs",bg:"#c3121c",ink:"#fff3ea",gain:1.8},{k:"neon",side:1,z:-.9,y:4.2,w:1.06,h:2.9,t:"\uB2E4\uBC29",c:"amber",size:.8,border:"red",motif:"cup"},{k:"neon",side:1,z:-3,y:4.9,w:1.3,h:6.3,t:"\uAE30\uC5B5\uC0BD\uB2C8\uB2E4",c:"ruby",size:.92,border:"gold",hero:!0},{k:"box",side:1,z:-2.7,y:2.45,w:.66,h:1.75,t:"\uC678\uC0C1",f:"dok",style:"full",bg:"#e8c98c",ink:"#5a1208",sub:"\uC0AC\uC808",gain:.8},{k:"box",side:1,z:-5.1,y:2.6,w:.86,h:2.5,t:"\uC655\uB300\uD3EC",f:"dok",style:"full",bg:"#c96a10",ink:"#2a0a02",gain:1.25},{k:"led",side:1,z:-6,y:9.9,w:1.9,h:.66,t:"\uC624\uB298 \uBC24 \uC0B0\uC131\uBE44 \xB7 \uC6B0\uC0B0\uC744 \uCC59\uAE30\uC138\uC694      ",c:"red",dir:"h"},{k:"box",side:1,z:-7.9,y:2.5,w:.9,h:2.1,t:"\uAD6D\uC218",f:"dok",style:"full",bg:"#ffb65a",ink:"#5b1005",gain:1.5},{k:"bowl",side:1,z:-7.9,y:4.75,w:1,h:.95,c:"gold"},{k:"open",side:1,z:-9,y:6,w:1.1,h:3.7,t:"\uB178\uB798\uBC29",c:"pink",size:.88},{k:"box",side:1,z:-11.2,y:2.9,w:.7,h:1.7,t:"\uB9CC\uB450",f:"jua",style:"dark",bg:"#1a0704",ink:"#ff9a3a",gain:2.4},{k:"box",side:1,z:-12.3,y:5.5,w:1,h:4.4,t:"\uC804\uAE30\uCDA9\uC804",f:"bhs",style:"split",bg:"#f2b233",bg2:"#3a1503",ink:"#3a1503",ink2:"#ffc65a",gain:1.2,sub:"\uAE09\uC18D"},{k:"neon",side:1,z:-14.3,y:2.7,w:.94,h:3.6,t:"\uC2EC\uC57C\uBD84\uC2DD",c:"red",size:.7,border:"amber"},{k:"box",side:1,z:-16,y:7,w:.96,h:4.2,t:"\uC911\uB825\uC548\uB9C8",f:"bhs",style:"full",bg:"#8c1244",ink:"#ffe6ee",gain:1.3},{k:"box",side:1,z:-17.3,y:2.8,w:.9,h:2.8,t:"\uBBF8\uC6A9\uC2E4",f:"jua",style:"full",bg:"#f0c9c4",ink:"#8a1638",gain:.85},{k:"open",side:1,z:-19.4,y:5.2,w:.96,h:2.5,t:"\uB2F9\uAD6C",c:"gold",size:.84},{k:"box",side:1,z:-21.2,y:2.9,w:1,h:4.4,t:"\uBCF5\uC81C\uC0C1\uB2F4",f:"song",style:"dark",bg:"#1c0603",ink:"#ff7a2a",gain:2.4},{k:"neon",side:1,z:-23.8,y:6.2,w:1.1,h:4.2,t:"\uBCC4\uC7A5\uC5EC\uAD00",c:"ruby",size:.82,border:"pink"},{k:"box",side:1,z:-25.9,y:2.8,w:1,h:4.3,t:"\uAE30\uC5B5\uAE08\uACE0",f:"bhs",style:"full",bg:"#a3270c",ink:"#ffe2b4",gain:1.4},{k:"box",side:1,z:-28.6,y:4,w:.9,h:3.6,t:"\uC720\uC804\uC790",f:"doh",style:"dark",bg:"#140404",ink:"#ff4b5c",gain:2.4}],Df=[{x:2.12,z:-.35,ry:-.24,w:.42,h:1.16,t:"\uC601\uC5C5\uC885\uB8CC",f:"doh",style:"full",bg:"#c93312",ink:"#fff0d8",gain:1.9}],Nf=[{side:-1,z:3.6,y:2.62,w:4.6,h:.72,t:"\uB9CC\uBB3C \uC804\uB2F9\uD3EC",f:"song",style:"full",bg:"#0b3d38",ink:"#f1e6c6",gain:.9},{side:-1,z:-5,y:2.6,w:3.4,h:.7,t:"\uC740\uD558\uC7A5 \uC5EC\uAD00",f:"doh",style:"full",bg:"#0a5a62",ink:"#eaffff",gain:1.1},{side:-1,z:-10.6,y:2.66,w:3.6,h:.66,t:"\uC758\uCCB4 \uBD80\uD488 \xB7 \uC911\uACE0 \uB9E4\uC785",f:"bhs",style:"dark",bg:"#07181c",ink:"#7ce9ff",gain:1.5},{side:-1,z:-17.2,y:2.7,w:4,h:.7,t:"\uC99D\uBA85\uC0AC\uC9C4 \xB7 \uC601\uC815\uC0AC\uC9C4",f:"song",style:"full",bg:"#cfe0d2",ink:"#173f39",gain:.6},{side:-1,z:-24,y:2.7,w:4.4,h:.75,t:"\uC784\uB300 \uBB38\uC758",f:"bhs",style:"full",bg:"#c8d8dc",ink:"#9a1020",gain:.5},{side:1,z:3,y:2.62,w:3.2,h:.66,t:"\uBAA8\uBC94 \uC774\uBC1C\uC18C",f:"jua",style:"full",bg:"#e2ddd0",ink:"#a3181c",gain:.7},{side:1,z:-1.6,y:2.62,w:3.6,h:.72,t:"\uC0C8\uBCBD \uC57D\uAD6D",f:"bhs",style:"full",bg:"#b0121a",ink:"#fff1e6",gain:.8},{side:1,z:-10.6,y:2.56,w:4,h:.62,t:"\uD560\uBA38\uB2C8 \uAD6D\uC218",f:"dok",style:"full",bg:"#f2a548",ink:"#4a0f05",gain:1.1},{side:1,z:-18,y:2.66,w:4.2,h:.7,t:"\uC815\uB4E0 \uBBF8\uC6A9\uC2E4",f:"jua",style:"full",bg:"#e8b9b2",ink:"#7a1230",gain:.6},{side:1,z:-24.6,y:2.7,w:4.6,h:.74,t:"\uC810\uD3EC \uC815\uB9AC",f:"bhs",style:"full",bg:"#c9320f",ink:"#ffe9c0",gain:.8}];var Mv=i=>parseInt(i.slice(1),16),Ve=3,Gs=class{constructor(){this.p=[],this.n=[],this.uv=[],this.loc=[],this.aux=[],this.rect=[],this.i=[],this.v=0,this.m=new Dt}quad(t,e,n,s,r,a,o={}){let u=new k(...e),c=new k(...n),l=new k().crossVectors(u,c),f=new k(...t),h=a?a.uv:[0,0,0,0],d=o.uv||h;for(let[x,m]of[[0,0],[1,0],[1,1],[0,1]]){let g=f.clone().addScaledVector(u,(x-.5)*s).addScaledVector(c,(m-.5)*r);this.p.push(g.x,g.y,g.z),this.n.push(l.x,l.y,l.z),this.uv.push(x?d[2]:d[0],m?d[3]:d[1]),this.loc.push(x,m,s,r),this.aux.push(o.type||0,o.gain??1,o.flick||0,o.param||0),this.rect.push(h[0],h[1],h[2]-h[0],h[3]-h[1])}let p=this.v;return this.i.push(p,p+1,p+2,p,p+2,p+3),this.v+=4,l}disc(t,e,n,s,r,a={}){let o=new k(...e),u=new k(...n),c=new k().crossVectors(o,u),l=new k(...t),f=r.uv,h=36,d=this.v,p=(x,m)=>{let g=l.clone().addScaledVector(o,x*s).addScaledVector(u,m*s);this.p.push(g.x,g.y,g.z),this.n.push(c.x,c.y,c.z),this.uv.push(f[0]+(f[2]-f[0])*(x*.5+.5),f[1]+(f[3]-f[1])*(m*.5+.5)),this.loc.push(x*.5+.5,m*.5+.5,s*2,s*2),this.aux.push(a.type||0,a.gain??1,a.flick||0,0),this.rect.push(f[0],f[1],f[2]-f[0],f[3]-f[1]),this.v++};p(0,0);for(let x=0;x<=h;x++)p(Math.cos(x/h*6.28318),Math.sin(x/h*6.28318));for(let x=0;x<h;x++)this.i.push(d,d+1+x,d+2+x)}cylinder(t,e,n,s={}){let a=this.v;for(let o=0;o<=20;o++)for(let u of[0,1]){let c=o/20*Math.PI*2;this.p.push(t[0]+Math.cos(c)*e,t[1]+u*n,t[2]+Math.sin(c)*e),this.n.push(Math.cos(c),0,Math.sin(c)),this.uv.push(0,0),this.loc.push(o/20,u,e*6.28,n),this.aux.push(s.type||4,s.gain??1,0,0),this.rect.push(0,0,0,0),this.v++}for(let o=0;o<20;o++){let u=a+o*2;this.i.push(u,u+1,u+3,u,u+3,u+2)}}geometry(){let t=new he,e=(n,s,r)=>t.setAttribute(n,new ne(s,r));return e("position",this.p,3),e("normal",this.n,3),e("uv",this.uv,2),e("loc",this.loc,4),e("aux",this.aux,4),e("rect",this.rect,4),t.setIndex(this.i),t.computeBoundingSphere(),t}},Gt=bt(3882304,6,.55,.5,{g:.6}),yi=bt(1513499,0,.5,.3,{g:.5}),Lr=bt(7040882,6,.42,.65,{g:.5}),Nn=bt(789775,0,.45,0,{g:.1}),Sv=.62,bv=(i,t=0,e=1)=>bt(Mv(Sn[i]||i),0,.2,0,{e:Sv*e,g:t/255*1.0001});function ki(i,t,e,n,s={}){let r=s.r||.0095,a=bv(n,s.flick,s.k||1),o=0;for(let u of t){let c=u.p.map(([l,f])=>[l,f,e]);for(let l=1;l<c.length;l++)o+=Math.hypot(c[l][0]-c[l-1][0],c[l][1]-c[l-1][1]);if(!u.closed){let l=c[0],f=c[c.length-1];for(let h of[l,f])i.cyl([h[0],h[1],e-.055],[h[0],h[1],e+.004],r*1.25,r*1.25,6,Nn,{cap0:!1})}i.tube(c,r,s.seg||6,a,{closed:u.closed,caps:!1})}return o}var Ev=(i,t,e,n=0)=>({p:_i([[-i/2+n,t/2-n],[-i/2+n,-t/2+n],[i/2-n,-t/2+n],[i/2-n,t/2-n]],e,6,!0),closed:!0}),us=(i,t,e)=>i.map(n=>({...n,p:n.p.map(([s,r])=>[s+t,r+e])})),Kc=(i,t,e,n=22)=>({p:Array.from({length:n},(s,r)=>[i+Math.cos(r/n*6.2832)*e,t+Math.sin(r/n*6.2832)*e]),closed:!0}),jo={star:i=>[{p:Array.from({length:10},(t,e)=>{let n=Math.PI/2+e*Math.PI/5,s=e%2?i*.21:i*.5;return[Math.cos(n)*s,Math.sin(n)*s]}),closed:!0}],balls:i=>[Kc(-i*.3,-i*.12,i*.2),Kc(i*.3,-i*.12,i*.2),Kc(0,i*.24,i*.2)],cup:i=>[{p:_i([[-.34*i,.16*i],[-.26*i,-.3*i],[.18*i,-.3*i],[.26*i,.16*i]],.12*i,5),closed:!1},{p:[[-.4*i,.17*i],[.32*i,.17*i]],closed:!1},{p:_i([[.25*i,.08*i],[.46*i,.06*i],[.42*i,-.16*i],[.21*i,-.16*i]],.1*i,5),closed:!1}],steam:(i,t)=>[-.16,0,.16].map(e=>({p:Array.from({length:12},(n,s)=>[i*(e-.04+.05*Math.sin(s*.62+t)),i*(.27+s*.024)]),closed:!1}))};function Qo(i,t,e,n){let s=t.side*Ve,r=t.side*(Ve-.14),a=t.h>1.4?[t.y+t.h*.14,t.y+t.h*.86]:[t.y+t.h*.5];for(let u of a)i.box((s+r)/2,u,t.z,.2,.045,.045,Gt),i.box(s-t.side*.012,u,t.z,.024,.18,.16,Gt);if(t.h>2){let u=t.side*(Ve-.14-t.w*.75);i.cyl([s,t.y+t.h+.55,t.z],[u,t.y+t.h,t.z],.008,.008,4,Gt,{caps:!1})}let o=n()*.3;i.tube($o([s,t.y+t.h*.5+.9+o,t.z-.12],[t.side*(Ve-.2),t.y+t.h*.8,t.z-e/2-.01],.16,7),.009,4,Nn,{caps:!1})}function Uf(i,t,e){let n=[],s=[],r=we(1234),a=[1,0,0],o=[0,1,0],u=[-1,0,0],c=l=>{let f=l.side*(Ve-.14-l.w/2),h=l.y+l.h/2,d="s"+Jc.indexOf(l),p=l.z>-12?1:.72;if(l.k==="box"||l.k==="disc"){let m=l.z>-9?190:140,g=l.k==="disc"?{...l,style:"full",h:l.w}:l,_=Xo(e,d,g,m),S=ri(e,_,l.gain);l.k==="disc"?(i.cyl([f,h,l.z-.24/2],[f,h,l.z+.24/2],l.w/2+.02,l.w/2+.02,30,Lr,{caps:!1}),t.disc([f,h,l.z+.24/2],a,o,l.w/2,_,{gain:l.gain}),t.disc([f,h,l.z-.24/2],u,o,l.w/2,_,{gain:l.gain})):(i.box(f,h,l.z,l.w+.05,l.h+.05,.24,Lr,{ch:.014}),t.quad([f,h,l.z+.24/2+.002],a,o,l.w-.02,l.h-.02,_,{gain:l.gain,flick:l.flick}),t.quad([f,h,l.z-.24/2-.002],u,o,l.w-.02,l.h-.02,_,{gain:l.gain,flick:l.flick}),i.box(f,l.y+l.h+.045,l.z,l.w+.14,.02,.24+.12,Gt)),n.push({c:[f,h,l.z+.24/2+.01],ux:a,uy:o,w:l.w,h:l.h,rgb:S,flick:l.flick}),n.push({c:[f,h,l.z-.24/2-.01],ux:u,uy:o,w:l.w,h:l.h,rgb:S,flick:l.flick}),Qo(i,l,.24,r),s.push([f-l.w/2,l.y-.02,l.z+.24/2,f+l.w/2,l.z+.24/2]);return}if(l.k==="neon"||l.k==="open"){let m=Array.isArray(l.t),g=[],_=0,S=m?l.t:[l.t],y=[];if(m){let T=l.size*1.24;S.forEach((F,I)=>y.push(...us(Ko(F,l.size,"h",.12),0,((S.length-1)/2-I)*T)))}else{let T=Ko(l.t,l.size,"v",.13);_=-((l.motif?l.w*.72:0)-(l.tail?l.w*.62:0))/2,y.push(...us(T,0,_))}if(g.push({color:Sn[l.c],paths:y,c:l.c}),l.motif){let T=l.w*.62,F=l.h/2-l.w*.44;g.push({color:Sn[l.motif==="cup"?"cream":l.border||l.c],paths:us(jo[l.motif](T),0,F),c:l.motif==="cup"?"cream":l.motif==="star"?"gold":l.border||l.c}),l.motif==="cup"&&g.push({color:Sn.cream,paths:us(jo.steam(T,0),0,F),c:"cream",r:.006})}l.tail&&g.push({color:Sn[l.border],paths:us(Ko(l.tail,l.w*.3,"h",.2),0,-l.h/2+l.w*.33),c:"pink",r:.007}),l.border&&g.push({color:Sn[l.border],paths:[Ev(l.w,l.h,.09,.055)],c:l.border,r:.0075});let E=g.map(T=>({color:Sn[T.c]||T.color,paths:T.paths}));if(l.k==="neon"){let T=Tf(e,d,l.w,l.h,l.hero?190:130,E);i.box(f,h,l.z,l.w+.03,l.h+.03,.09,yi,{ch:.012}),t.quad([f,h,l.z+.09/2+.002],a,o,l.w,l.h,T,{gain:.9,flick:l.flick}),i.box(f-l.side*l.w*.2,l.y+l.h+.1,l.z-.02,.3,.16,.14,Gt,{ch:.01})}else{for(let I of[-1,1])i.box(f+I*l.w/2,h,l.z,.022,l.h,.022,Gt);for(let I of[-1,1])i.box(f,h+I*l.h/2,l.z,l.w,.022,.022,Gt);for(let I of[-.22,.22])i.box(f+I*l.w,h,l.z-.01,.012,l.h,.012,Gt);let F=Math.round(l.h/.55);for(let I=1;I<F;I++)i.box(f,l.y+I/F*l.h,l.z-.01,l.w,.01,.01,Gt)}let b=[0,0,0];for(let T of[1,-1])if(!(T<0&&l.k==="open")){i.push(f,h,l.z,T>0?0:Math.PI);for(let F of g){let I=(F.r||.0095)*p*(l.size>.8?1.25:1.05),M=ki(i,F.paths,.09/2+.055,F.c,{r:I,seg:l.hero?8:6,flick:l.flick,k:F.r?.75:1});T>0&&Ir(Sn[F.c]).forEach((P,R)=>{b[R]+=P*M*I*6.28*9})}i.pop()}let v=b.map(T=>T/(l.w*l.h)*.8);n.push({c:[f,h,l.z+.16],ux:a,uy:o,w:l.w,h:l.h,rgb:v,flick:l.flick}),n.push({c:[f,h,l.z-.16],ux:u,uy:o,w:l.w,h:l.h,rgb:v,flick:l.flick}),Qo(i,l,.09,r),s.push([f-l.w/2,l.y-.02,l.z+.09/2,f+l.w/2,l.z+.09/2]);return}if(l.k==="led"){let m=Af(e,d,l);i.box(f,h,l.z,l.w+.07,l.h+.07,.16,yi,{ch:.012});let g={type:1,gain:7,param:(l.dir==="v"?1:2)+.1*Object.keys(Sn).indexOf(l.c)};t.quad([f,h,l.z+.16/2+.002],a,o,l.w,l.h,m,g),t.quad([f,h,l.z-.16/2-.002],u,o,l.w,l.h,m,g);let _=Ir(Sn[l.c]).map(S=>S*.85);n.push({c:[f,h,l.z+.16/2+.01],ux:a,uy:o,w:l.w,h:l.h,rgb:_},{c:[f,h,l.z-.16/2-.01],ux:u,uy:o,w:l.w,h:l.h,rgb:_}),Qo(i,l,.16,r);return}if(l.k==="cross"){let x=l.w/2,m=l.w*.17,g=.14,_=y=>({p:_i([[-m*y,x*y],[m*y,x*y],[m*y,m*y],[x*y,m*y],[x*y,-m*y],[m*y,-m*y],[m*y,-x*y],[-m*y,-x*y],[-m*y,-m*y],[-x*y,-m*y],[-x*y,m*y],[-m*y,m*y]].reverse(),.025,3,!0),closed:!0});i.box(f,h,l.z,m*2.1,l.w*1.04,g,yi,{ch:.01}),i.box(f,h,l.z,l.w*1.04,m*2.1,g,yi,{ch:.01});for(let y of[1,-1])i.push(f,h,l.z,y>0?0:Math.PI),ki(i,[_(.94)],g/2+.03,l.c,{r:.011,flick:4}),ki(i,[_(.7)],g/2+.03,l.c,{r:.011,flick:5}),ki(i,[_(.45)],g/2+.03,l.c,{r:.011,flick:6}),i.pop();let S=Ir(Sn[l.c]).map(y=>y*1.9);n.push({c:[f,h,l.z+.16],ux:a,uy:o,w:l.w*.7,h:l.w*.7,rgb:S},{c:[f,h,l.z-.16],ux:u,uy:o,w:l.w*.7,h:l.w*.7,rgb:S}),Qo(i,l,g,r);return}if(l.k==="bowl"){let x=l.w;i.push(f,h,l.z),ki(i,[{p:_i([[-.46*x,.02*x],[-.3*x,-.32*x],[.3*x,-.32*x],[.46*x,.02*x]],.2*x,8),closed:!1},{p:[[-.5*x,.03*x],[.5*x,.03*x]],closed:!1}],.06,"gold",{r:.011}),ki(i,[{p:[[.06*x,.06*x],[.44*x,.42*x]],closed:!1},{p:[[0*x,.06*x],[.36*x,.46*x]],closed:!1}],.07,"red",{r:.008}),ki(i,us(jo.steam(x*.9,0),-.14*x,-.16*x),.06,"cream",{r:.007,flick:2}),ki(i,us(jo.steam(x*.9,2.6),-.14*x,-.16*x),.05,"cream",{r:.007,flick:3});for(let g of[-.3,0,.3])i.box(g*x,0,0,.014,l.h,.014,Gt);i.box(0,-.18*x,0,x,.014,.014,Gt),i.box(0,.26*x,0,x,.014,.014,Gt),i.pop();let m=Ir(Sn.gold).map(g=>g*.9);n.push({c:[f,h,l.z+.1],ux:a,uy:o,w:l.w,h:l.h,rgb:m},{c:[f,h,l.z-.1],ux:u,uy:o,w:l.w,h:l.h,rgb:m});return}if(l.k==="pole"){let x=l.side*(Ve-.3);t.cylinder([x,l.y,l.z],.115,l.h,{type:4,gain:2.6}),i.lathe(x,l.y+l.h,l.z,[[.14,0],[.145,.05],[.1,.12],[0,.17]],14,Lr),i.lathe(x,l.y-.17,l.z,[[0,0],[.1,.05],[.145,.12],[.14,.17]],14,Lr),i.box(l.side*(Ve-.12),l.y+l.h+.05,l.z,.28,.04,.05,Gt),i.box(l.side*(Ve-.12),l.y-.05,l.z,.28,.04,.05,Gt);let m=[1.5,.75,.8];for(let[g,_]of[[[1,0,0],1],[[-1,0,0],1],[[0,0,l.side],1]]){let S=new k().crossVectors(new k(...g),new k(0,1,0));n.push({c:[x+S.x*.13,l.y+l.h/2,l.z+S.z*.13],ux:g,uy:o,w:.2,h:l.h,rgb:m})}}};return Jc.forEach(c),Nf.forEach((l,f)=>{let h=Xo(e,"f"+f,l,l.z>-12?150:110),d=.2,p=l.side*(Ve-d/2);i.box(p,l.y+l.h/2,l.z,d,l.h+.06,l.w+.06,Lr,{ch:.014});let x=[0,0,l.side],m=[l.side*(Ve-d-.003),l.y+l.h/2,l.z];t.quad(m,x,o,l.w,l.h,h,{gain:l.gain}),n.push({c:[m[0]-l.side*.01,m[1],m[2]],ux:x,uy:o,w:l.w,h:l.h,rgb:ri(e,h,l.gain)}),i.box(l.side*(Ve-d/2-.03),l.y+l.h+.05,l.z,d+.1,.02,l.w+.16,Gt),s.push([l.side*(Ve-d-.06),l.y-.03,l.z-l.w/2,l.side*(Ve-d-.06),l.z+l.w/2])}),Df.forEach((l,f)=>{let h=Xo(e,"g"+f,l,230),d=Math.cos(l.ry),p=Math.sin(l.ry),x=.2,m=.16+l.h/2,g=ri(e,h,l.gain);i.push(l.x,0,l.z,l.ry),i.box(0,m,0,l.w+.05,l.h+.05,x,yi,{ch:.02});for(let _ of[-1,1])i.box(_*l.w*.42,.07,0,.035,.14,.34,Gt,{ch:.008}),i.box(_*l.w*.42,.015,0,.05,.03,.44,Gt,{ch:.008});i.pop(),i.tube([[l.x,.25,l.z-.1],[l.x+Math.sign(l.x)*.3,.02,l.z-.3],[l.x+Math.sign(l.x)*.85,.03,l.z-.55]],.008,4,Nn,{caps:!1});for(let _ of[1,-1]){let S=[l.x+p*_*(x/2+.003),m,l.z+d*_*(x/2+.003)],y=[d*_,0,-p*_];t.quad(S,y,o,l.w,l.h,h,{gain:l.gain}),n.push({c:[S[0]+p*_*.01,m,S[2]+d*_*.01],ux:y,uy:o,w:l.w,h:l.h,rgb:g})}}),{emit:n,tops:s}}var qt={FLAT:0,TILE:1,BRICK:2,CONCRETE:3,STUCCO:4,SHUTTER:5,RUST:6,CLOTH:7},Ws=-30,Dr=bt(724754,qt.FLAT,.07,0,{g:.25}),Xn=bt(9080206,qt.FLAT,.36,.7,{g:.55}),jc=bt(3811872,qt.FLAT,.4,.4,{g:.5}),Mi=bt(7828847,qt.CONCRETE,.62,0,{g:.7}),Ff=bt(9276290,qt.FLAT,.42,0,{g:.7}),Qc=bt(10848828,qt.FLAT,.42,.1,{g:.55}),qs=bt(8357514,qt.RUST,.34,.8,{g:.5}),tu=bt(11118748,qt.FLAT,.45,.05,{g:.8}),Of=bt(328966,qt.FLAT,.85,0,{g:.1}),wv=[{side:-1,a:18,b:7.2,fl:4,l:qt.BRICK,c:9066052,front:[["shutter",.4,3.4],["shutter",3.9,7],["door",7.6,8.7]],seed:1},{side:-1,a:7.2,b:.2,fl:5,l:qt.TILE,c:11118480,front:[["shutter",.5,3.5],["door",4,5],["shutter",5.3,6.7]],seed:22},{side:-1,a:.2,b:-7.2,fl:5,l:qt.STUCCO,c:7635837,front:[["wall",.2,1.9],["vend",2,4],["inn",4.4,6.2]],seed:3},{side:-1,a:-7.2,b:-14.2,fl:6,l:qt.CONCRETE,c:8750986,front:[["shutter",.5,3.5],["wall",3.7,4.5],["glass",4.6,6.7]],seed:14},{side:-1,a:-14.2,b:-21,fl:5,l:qt.TILE,c:9413269,front:[["glass",.5,3.6],["door",4.2,5.2]],seed:5},{side:-1,a:-21,b:-30,fl:6,l:qt.BRICK,c:6964796,front:[["shutter",.6,3.6],["shutter",4,7],["door",7.6,8.5]],seed:6},{side:1,a:18,b:6,fl:5,l:qt.CONCRETE,c:8354421,front:[["shutter",.6,3.8],["door",4.6,5.6],["shutter",6.2,9.4]],seed:7},{side:1,a:6,b:-1.2,fl:4,l:qt.BRICK,c:9719868,front:[["shutter",.3,3.2],["door",3.5,4.4],["glass",4.7,6.8]],seed:8},{side:1,a:-1.2,b:-7.4,fl:6,l:qt.TILE,c:8878706,front:[["door",.5,1.5],["shutter",1.8,4.6],["stair",4.9,6]],seed:29},{side:1,a:-7.4,b:-13.6,fl:4,l:qt.STUCCO,c:9402978,front:[["noodle",.9,4.9]],seed:10},{side:1,a:-13.6,b:-20.6,fl:6,l:qt.TILE,c:10127228,front:[["shutter",.5,3.3],["door",3.8,4.8],["glass",5,6.7]],seed:11},{side:1,a:-20.6,b:-30,fl:5,l:qt.CONCRETE,c:7827562,front:[["shutter",.5,3.5],["shutter",4,7],["door",7.6,8.6]],seed:12}],Hi=3.45,tl=2.85;function Bf(i){let t=new qn(26e4),e=new Gs,n=Uf(t,e,i),s=n.emit,r=n.tops,a=Rf(i),o=Cf(i),u=Pf(i),c=If(i),l=i.alloc("noren",260,90);i.paint(l,(M,P,R)=>{M.fillStyle="#7a1a10",M.fillRect(0,0,P,R),M.fillStyle="#f2dcb4",["\uAD6D","\uC218","\uB9CC","\uB450"].forEach((D,O)=>i.glyph(M,"dok",D,12+O*65,18,42,48,.5)),M.fillStyle="#2a0805";for(let D=1;D<4;D++)M.fillRect(D*65-2,12,4,R)});let f=[],h=[];for(let M of wv)d(M);return E(),b(),v(),T(),{geo:t,faces:e,emit:s,tops:r,wet:f,plumes:h,triangles:t.triangles};function d(M){let P=we(M.seed*7919),R=M.a-M.b,D=Hi+(M.fl-1)*tl,O=M.side<0,z=bt(M.c,M.l,M.l===qt.TILE?.3:.62,0,{g:.62,s:1}),L=bt(M.l===qt.BRICK?7236194:6251103,qt.CONCRETE,.6,0,{g:.8}),B=(j,it,Et)=>O?[-Ve+Et,it,M.a-j]:[Ve-Et,it,M.b+j],U=[0,0,O?-1:1],G=[0,1,0],Z=j=>O?j:R-j;t.push(O?-Ve:Ve,0,O?M.a:M.b,O?Math.PI/2:-Math.PI/2);let st=[],ut=M.front.map(([j,it,Et])=>{let Vt=Z(it),Nt=Z(Et);return{k:j,x0:Math.min(Vt,Nt),x1:Math.max(Vt,Nt)}});for(let j of ut){let it={shutter:2.45,door:2.2,inn:2.35,glass:2.4,stair:2.35,noodle:2.5}[j.k];it&&st.push({x0:j.x0,x1:j.x1,y0:0,y1:it,d:j.k==="noodle"||j.k==="stair"?0:.18,f:j})}let W=Math.max(2,Math.round(R/2.35)),nt=R/W,J=M.seed%4===1;for(let j=1;j<M.fl;j++)for(let it=0;it<W;it++){let Et=Hi+(j-1)*tl,Vt=J?nt-.24:1.15+.35*P(),Nt=J?1.5:1.2+.2*P(),Me=(it+.5)*nt;P()<.08||st.push({x0:Me-Vt/2,x1:Me+Vt/2,y0:Et+.88,y1:Et+.88+Nt,d:.13,win:!0,fl:j,i:it,cx:Me})}let rt=[...new Set([0,R,...st.flatMap(j=>[j.x0,j.x1])])].sort((j,it)=>j-it),at=[...new Set([0,D,...st.flatMap(j=>[j.y0,j.y1])])].sort((j,it)=>j-it);for(let j=0;j<at.length-1;j++){let it=-1;for(let Et=0;Et<rt.length;Et++){let Vt=Et<rt.length-1?(rt[Et]+rt[Et+1])/2:-1,Nt=(at[j]+at[j+1])/2,Me=Et===rt.length-1||st.some(fe=>Vt>fe.x0&&Vt<fe.x1&&Nt>fe.y0&&Nt<fe.y1);!Me&&it<0&&(it=Et),Me&&it>=0&&(t.quad([rt[it],at[j],0],[rt[Et],at[j],0],[rt[Et],at[j+1],0],[rt[it],at[j+1],0],z),it=-1)}}t.quad([0,0,-4],[0,0,0],[0,D,0],[0,D,-4],z),t.quad([R,0,0],[R,0,-4],[R,D,-4],[R,D,0],z),t.quad([0,D,0],[R,D,0],[R,D,-4],[0,D,-4],Mi),t.box(R/2,D+.3,-.1,R,.6,.2,z),t.box(R/2,D+.63,-.08,R+.06,.08,.34,L,{ch:.015});for(let j=1;j<M.fl;j++)(!J||j%2)&&t.box(R/2,Hi+(j-1)*tl+.12,.03,R,.16,.1,L,{skip:"-z"});t.box(.11,D/2,.02,.22,D,.12,L,{skip:"-z"});for(let j of st){let it=j.d,Et=L;it&&(t.quad([j.x0,j.y0,0],[j.x0,j.y0,-it],[j.x0,j.y1,-it],[j.x0,j.y1,0],Et),t.quad([j.x1,j.y0,-it],[j.x1,j.y0,0],[j.x1,j.y1,0],[j.x1,j.y1,-it],Et),t.quad([j.x0,j.y1,-it],[j.x1,j.y1,-it],[j.x1,j.y1,0],[j.x0,j.y1,0],Et),j.y0>0&&t.quad([j.x0,j.y0,0],[j.x1,j.y0,0],[j.x1,j.y0,-it],[j.x0,j.y0,-it],Et)),j.win?p(j,P,B,U,G,M):S(j,P,B,U,G,M)}let It=P()<.5?.45:R-.45;if(m(It,D,P),R>6.5&&m(R*(.45+.1*P()),D,P),g(R,P),M.fl>=5){let j=R*(P()<.5?.3:.68)+.1,it=3.2+P()*.6;t.box(j,(it+D+1)/2,.24,.44,D+1-it,.36,qs,{ch:.02});for(let Et=it+.5;Et<D+.8;Et+=1.15)t.box(j,Et,.24,.5,.05,.42,qs);t.box(j,it-.16,.34,.52,.34,.56,qs,{ch:.03})}for(let j=0;j<5;j++){let it=Hi-.02-j*.035-P()*.03,Et=[],Vt=Math.round(R/.9);for(let Nt=0;Nt<=Vt;Nt++)Et.push([Nt/Vt*R,it-(Nt%2?.05+P()*.09:0),.13+j*.012]);t.tube(ai(Et,3),.008+P()*.008,4,Nn,{caps:!1})}for(let j=0;j<3;j++){let it=P()*R,Et=Hi-.1,Vt=Hi+P()*(D-Hi);t.tube(ai([[it,Et,.13],[it+.1*(P()-.5),(Et+Vt)/2,.06],[it+.3*(P()-.5),Vt,.05]],5),.009,4,Nn,{caps:!1})}for(let j=0;j<3;j++){let it=.5+P()*(R-1),Et=3.3+P()*2.2;t.box(it,Et,.07,.22+P()*.2,.28+P()*.2,.14,P()<.5?Gt:tu,{ch:.012})}if(M.fl>=5&&M.a<8){let j=1+M.seed%2;for(let it=0;it<j;it++)_((it+.5+.25*P())*(R/j),Hi+tl*(M.fl-2.2+it*1.05)+.2,P,B,U,G)}if(P()<.8){let j=R*(.3+.4*P()),it=P()<.5?3104646:9407034;t.lathe(j,D+.5,-1.5,[[.8,0],[.86,.1],[.86,1.1],[.7,1.45],[.2,1.62],[0,1.64]],18,bt(it,0,.5,0,{g:.7}));for(let Et of[-.55,.55])t.box(j+Et,D+.25,-1,.07,.6,.07,Gt)}for(let j=0;j<3;j++){let it=P()*R,Et=1.2+P()*2.6;t.cyl([it,D+.5,-.5],[it,D+.5+Et,-.5],.015,.01,4,Gt);for(let Vt=0;Vt<4;Vt++)t.cyl([it-.35+Vt*.05,D+.4+Et-Vt*.13,-.5],[it+.35-Vt*.05,D+.4+Et-Vt*.13,-.5],.007,.007,3,Gt,{caps:!1})}t.pop()}function p(M,P,R,D,O,z){let L=M.x1-M.x0,B=M.y1-M.y0,U=(M.x0+M.x1)/2,G=(M.y0+M.y1)/2,Z=-M.d+.03,st=z.seed%3===0?jc:Xn,ut=.045;t.box(U,M.y0+ut/2,Z+.02,L,ut,.07,st,{skip:"-z"}),t.box(U,M.y1-ut/2,Z+.02,L,ut,.07,st,{skip:"-z"}),t.box(M.x0+ut/2,G,Z+.02,ut,B,.07,st,{skip:"-z"}),t.box(M.x1-ut/2,G,Z+.02,ut,B,.07,st,{skip:"-z"}),t.box(U+.02,G,Z+.03,.06,B,.05,st,{skip:"-z"}),t.box(U,M.y0-.03,.05,L+.14,.05,.16,Mi,{skip:"-z"});let W=P();if(W<.17){let J=P.int(0,a.length-1),rt=a[J],at=.5+.9*P(),It=R(U,G,Z);e.quad(It,D,O,L,B,rt,{type:2,gain:at,param:P()});let j=D[2]<0?1:-1;s.push({c:[It[0]+j*.16,It[1],It[2]],ux:D,uy:O,w:L*.9,h:B*.9,rgb:ri(i,rt,at)})}else W>.93?t.box(U,G,Z+.03,L*.98,B*.96,.03,bt(5523258,qt.RUST,.75,0,{g:.9})):t.quad([M.x0,M.y0,Z],[M.x1,M.y0,Z],[M.x1,M.y1,Z],[M.x0,M.y1,Z],Dr);if(M.fl<=2&&P()<.34){for(let rt=0;rt<=10;rt++)t.box(M.x0+rt/10*L,G,.1,.013,B+.1,.013,Xn);for(let rt of[M.y0-.04,G,M.y1+.04])t.box(U,rt,.1,L+.04,.02,.02,Xn);for(let rt of[M.x0,M.x1])for(let at of[M.y0-.04,M.y1+.04])t.box(rt,at,.1/2,.02,.02,.1,Xn)}if(P()<.42&&x(U+(P()-.5)*.5,M.y0-.52,.06,P),P()<.3){let J=M.y1+.16,rt=P.pick([3099206,5909026,3818576]),at=bt(rt,qt.CLOTH,.45,0,{g:.7});t.quad([M.x0-.1,J-.2,.55],[M.x1+.1,J-.2,.55],[M.x1+.1,J+.1,.02],[M.x0-.1,J+.1,.02],at),t.quad([M.x0-.1,J-.28,.55],[M.x1+.1,J-.28,.55],[M.x1+.1,J-.2,.55],[M.x0-.1,J-.2,.55],at),t.quad([M.x1+.1,J-.21,.55],[M.x0-.1,J-.21,.55],[M.x0-.1,J+.09,.02],[M.x1+.1,J+.09,.02],at)}}function x(M,P,R,D){t.box(M,P,R+.3/2,.82,.56,.3,tu,{ch:.02});let B=M-.12,U=R+.3+.002;t.cyl([B,P,U-.004],[B,P,U+.002],.215,.215,20,Of,{cap0:!1});for(let G of[.215,.15,.085])t.tube(F(B,P,U+.014,G,18),.005,4,Gt,{closed:!0});for(let G=0;G<4;G++){let Z=G*Math.PI/4;t.cyl([B-Math.cos(Z)*.215,P-Math.sin(Z)*.215,U+.016],[B+Math.cos(Z)*.215,P+Math.sin(Z)*.215,U+.016],.004,.004,3,Gt,{caps:!1})}for(let G=0;G<5;G++)t.box(M+.27,P-.16+G*.07,U,.16,.02,.008,Gt);for(let G of[-.3,.3])t.box(M+G,P-.56/2-.02,R+.3/2,.035,.035,.3+.1,Gt),t.cyl([M+G,P-.56/2-.02,R+.3],[M+G,P-.56/2-.3,R-.03],.012,.012,4,Gt,{caps:!1});t.tube(ai([[M+.4,P-.1,R+.1],[M+.52,P-.06,R+.06],[M+.56,P+.3,R-.02],[M+.5,P+.75,R-.04]],4),.018,5,bt(12170922,qt.CLOTH,.6,0,{g:.8}),{caps:!1}),f.push([M,P-.56/2,R+.3])}function m(M,P,R){let D=.05+R()*.02,O=D+.05;t.cyl([M,.25,O],[M,P+.1,O],D,D,9,Ff,{caps:!1}),t.tube(ai([[M,.3,O],[M,.16,O+.02],[M+.02,.1,O+.18]],4),D,9,Ff);for(let z=.8;z<P;z+=1.9)t.cyl([M,z,O],[M,z+.07,O],D+.012,D+.012,9,Gt)}function g(M,P){let R=2.95+P()*.2,D=.09;t.cyl([.3,R,D],[M-.3,R,D],.02,.02,6,Qc,{caps:!1});for(let O=0;O<3;O++){let z=.6+P()*(M-1.2);t.cyl([z,R,D],[z,R+2+P()*6,D],.017,.017,6,Qc,{caps:!1}),O<2&&(t.cyl([z+.35,R,D],[z+.35,1.5,D],.017,.017,6,Qc,{caps:!1}),t.box(z+.35,1.55,.12,.2,.24,.16,bt(12039336,0,.4,.1,{g:.7}),{ch:.02}))}}function _(M,P,R,D,O,z){let G=bt(10988198,qt.RUST,.36,.35,{g:.72});t.box(M,P,1.05/2,2.1,2.15,1.05,G,{ch:.16}),t.box(M,P-2.15/2-.05,1.05/2,2.1*.7,.12,1.05*.8,yi);for(let ut of[-1,1])for(let W of[.25,.75])t.box(M+ut*2.1*.5,P+(W-.5)*2.15,1.05*.5,.05,.08,1.05*.7,Gt);t.cyl([M-.15,P+.12,1.05-.02],[M-.15,P+.12,1.05+.06],.62,.58,30,yi,{cap0:!1,cap1:!1}),t.tube(F(M-.15,P+.12,1.05+.05,.6,30),.03,6,Xn,{closed:!0});let Z=R()<.5,st=D(M-.15,P+.12,1.05+.012);if(Z){let ut=a[R.pick([0,3,5])];e.disc(st,O,z,.57,ut,{type:2,gain:1.1});let W=O[2]<0?1:-1;s.push({c:[st[0]+W*.1,st[1],st[2]],ux:O,uy:z,w:.95,h:.95,rgb:ri(i,ut,1.1)})}else t.cyl([M-.15,P+.12,1.05],[M-.15,P+.12,1.05+.012],.57,.57,30,Dr,{cap0:!1});t.tube(ai([[M+2.1*.38,P-2.15*.5,1.05*.6],[M+2.1*.42,P-2.15*.9,1.05*.5],[M+2.1*.3,P-2.15*1.3,.1]],5),.045,7,Nn),t.tube(ai([[M+2.1*.28,P-2.15*.5,1.05*.5],[M+2.1*.3,P-2.15*.8,1.05*.4],[M+2.1*.1,P-2.15*1.2,.08]],5),.03,6,Nn),f.push([M-2.1*.4,P-2.15/2,1.05],[M+2.1*.35,P-2.15/2,1.05])}function S(M,P,R,D,O,z){let L=M.f,B=M.x1-M.x0,U=M.y1,G=(M.x0+M.x1)/2,Z=-M.d,st=D[2]<0?1:-1;if(L.k==="shutter"){let ut=P.pick([7306360,8088152,6122360,8815482]);t.quad([M.x0,.05,Z+.02],[M.x1,.05,Z+.02],[M.x1,U-.26,Z+.02],[M.x0,U-.26,Z+.02],bt(ut,qt.SHUTTER,.4,.5,{g:.8})),t.box(G,.06,Z+.05,B,.1,.06,Gt,{ch:.01}),t.box(G,U-.14,.02,B+.06,.3,.3,bt(ut,qt.RUST,.45,.5,{g:.8}),{ch:.02});for(let W of[M.x0+.03,M.x1-.03])t.box(W,U/2,Z+.06,.06,U,.09,Gt);t.box(G,.24,Z+.09,.22,.05,.05,Xn,{ch:.01});for(let W=0;W<2;W++)if(P()<.75){let nt=P.pick(o),J=.0031,rt=M.x0+.4+P()*(B-.8);e.quad(R(rt,1.2+P()*.7,Z+.032),D,O,nt.w*J,nt.h*J,nt,{type:3})}}else if(L.k==="door"){let ut=P.pick([4086613,5523516,5977392]);t.box(G,U/2,Z+.02,B-.08,U-.05,.05,bt(ut,qt.RUST,.42,.4,{g:.75}),{ch:.01});for(let J of[.26,.66])t.box(G,U*J,Z+.05,B*.62,U*.28,.02,bt(ut,qt.RUST,.42,.4,{g:.9}),{ch:.008});t.cyl([G+B*.34,1.02,Z+.05],[G+B*.34,1.02,Z+.11],.03,.035,10,Xn),t.box(G,.06,.16,B+.3,.14,.42,Mi,{ch:.02});let W=P()<.7,nt=U+.3;t.cyl([G,nt,.02],[G,nt,.14],.05,.05,8,Gt),t.lathe(G,nt-.13,.17,[[0,0],[.04,.01],[.052,.05],[.045,.1],[.03,.13]],10,W?bt(16756832,0,.3,0,{e:.42,g:0}):Dr);for(let J=0;J<4;J++){let rt=J/4*6.283;t.tube([[G+Math.cos(rt)*.05,nt,.17+Math.sin(rt)*.05],[G+Math.cos(rt)*.072,nt-.07,.17+Math.sin(rt)*.072],[G,nt-.16,.17]],.004,3,Gt,{caps:!1})}if(W){let J=R(G,nt-.2,.18);s.push({c:J,ux:[1,0,0],uy:[0,0,1],w:.16,h:.16,rgb:[7,3.3,1]},{c:R(G,nt-.07,.27),ux:D,uy:O,w:.13,h:.13,rgb:[6,2.8,.9]})}if(P()<.8){let J=o[P.int(0,2)],rt=.0026;e.quad(R(M.x0-.35,1.5+P()*.25,.006),D,O,J.w*rt,J.h*rt,J,{type:3})}}else if(L.k==="glass"){t.quad([M.x0,.5,Z+.03],[M.x1,.5,Z+.03],[M.x1,U,Z+.03],[M.x0,U,Z+.03],Dr),t.box(G,.25,Z+.05,B,.5,.08,bt(5001807,qt.TILE,.3,0,{g:.7}));let ut=Math.max(2,Math.round(B/.9));for(let W=0;W<=ut;W++)t.box(M.x0+W/ut*B,U/2,Z+.05,.05,U,.07,Xn);for(let W of[.5,2,U-.03])t.box(G,W,Z+.05,B,.05,.07,Xn);if(P()<.9){let W=o[2],nt=.0034;e.quad(R(M.x0+B*.3,1.45,Z+.036),D,O,W.w*nt,W.h*nt,W,{type:3})}}else if(L.k==="stair"){for(let W=0;W<9;W++)t.box(G,.1+W*.19,-.14-W*.28,B,.2,.28,Mi);t.quad([M.x0,0,0],[M.x0,0,-2.6],[M.x0,U,-2.6],[M.x0,U,0],bt(6117970,qt.TILE,.3,0,{g:.9})),t.quad([M.x1,0,-2.6],[M.x1,0,0],[M.x1,U,0],[M.x1,U,-2.6],bt(6117970,qt.TILE,.3,0,{g:.9})),t.quad([M.x0,U,-2.6],[M.x1,U,-2.6],[M.x1,U,0],[M.x0,U,0],Mi),t.quad([M.x0,0,-2.6],[M.x1,0,-2.6],[M.x1,U,-2.6],[M.x0,U,-2.6],Of);let ut=R(G,U-.06,-.9);e.quad(ut,[1,0,0],[0,0,1],.5,.08,a[4],{type:2,gain:4,flick:7}),s.push({c:[ut[0],ut[1]-.02,ut[2]],ux:[1,0,0],uy:[0,0,1],w:.5,h:.12,rgb:[2.2,3,2.5]})}else if(L.k==="inn"){let ut=a[0];for(let W of[.25,.75]){let nt=M.x0+B*W,J=R(nt,1.2,Z+.03);e.quad(J,D,O,B*.44,2,ut,{type:2,gain:.85,param:.3})}s.push({c:R(G,1.2,.03),ux:D,uy:O,w:B*.85,h:1.9,rgb:ri(i,ut,.85)});for(let W of[0,.5,1])t.box(M.x0+B*W,U/2,Z+.06,.07,U,.08,jc);for(let W of[.12,2.24])t.box(G,W,Z+.06,B,.08,.08,jc);for(let W of[.45,.55])t.cyl([M.x0+B*W,.85,Z+.13],[M.x0+B*W,1.55,Z+.13],.014,.014,6,Xn);t.box(G,.08,.3,B+.5,.16,.7,Mi,{ch:.02}),t.box(G,U+.12,.35,B+.6,.09,.8,bt(3950148,qt.CONCRETE,.5,0,{g:.8}),{ch:.015}),f.push([M.x0-.2,U+.07,.75],[G,U+.07,.75],[M.x1+.2,U+.07,.75])}else L.k==="noodle"&&y(M,P,R,D,O);L.k==="vend"||L.k}function y(M,P,R,D,O){let z=M.x1-M.x0,L=(M.x0+M.x1)/2,B=M.y1,U=2.5,G=bt(6964264,qt.FLAT,.5,0,{g:.6}),Z=bt(11111010,qt.STUCCO,.6,0,{g:.6});t.quad([M.x0,0,0],[M.x0,0,-U],[M.x0,B,-U],[M.x0,B,0],Z),t.quad([M.x1,0,-U],[M.x1,0,0],[M.x1,B,0],[M.x1,B,-U],Z),t.quad([M.x0,B,-U],[M.x1,B,-U],[M.x1,B,0],[M.x0,B,0],Z),t.quad([M.x0,.06,0],[M.x1,.06,0],[M.x1,.06,-U],[M.x0,.06,-U],Mi),t.quad([M.x0,0,-U],[M.x1,0,-U],[M.x1,B,-U],[M.x0,B,-U],Z),e.quad(R(L,1.55,-U+.03),D,O,z*.94,1.6,c,{type:0,gain:1.1}),s.push({c:R(L,1.5,-U+.1),ux:D,uy:O,w:z*.9,h:1.4,rgb:ri(i,c,1.1)}),t.box(L,.5,-.45,z-.1,.92,.5,G,{ch:.015}),t.box(L,.99,-.42,z,.06,.66,bt(9067572,0,.35,0,{g:.4}),{ch:.012});for(let J=0;J<4;J++){let rt=M.x0+.5+J*(z-1)/3;t.cyl([rt,B,-.55],[rt,1.98,-.55],.006,.006,3,Nn,{caps:!1}),t.lathe(rt,1.8,-.55,[[.17,0],[.1,.1],[.04,.17],[0,.19]],14,bt(7085330,0,.3,.2,{g:.3})),t.lathe(rt,1.77,-.55,[[0,0],[.05,.015],[.06,.05],[.03,.09]],10,bt(16761466,0,.3,0,{e:.8,g:0})),s.push({c:R(rt,1.775,-.55),ux:[1,0,0],uy:[0,0,1],w:.26,h:.26,rgb:[15,7.6,2.7]}),t.cyl([rt+.1,.42,.32],[rt+.1,.48,.32],.16,.17,14,bt(11020316,0,.35,0,{g:.4}));for(let at=0;at<4;at++){let It=at*1.57+.78;t.cyl([rt+.1+Math.cos(It)*.17,0,.32+Math.sin(It)*.17],[rt+.1+Math.cos(It)*.11,.43,.32+Math.sin(It)*.11],.012,.012,5,Gt)}}t.lathe(M.x0+z*.3,1.02,-.62,[[0,0],[.24,0],[.25,.3],[.27,.32],[.24,.32],[.23,.26],[0,.26]],18,Xn);for(let J=0;J<6;J++)t.lathe(M.x0+z*.55+J*.16,1.02,-.5-J%2*.14,[[0,0],[.035,0],[.075,.07],[.07,.07],[.03,.01]],10,bt(13619916,0,.2,0,{g:.2}));e.quad(R(L,B-.27,.02),D,O,z*.98,.5,l,{type:3,param:.5});let st=bt(11818268,qt.CLOTH,.42,0,{g:.5,e:.006}),ut=B+.1;for(let J of[1,-1]){let rt=[[M.x0-.25,ut-.18,1],[M.x1+.25,ut-.18,1],[M.x1+.25,ut+.14,.02],[M.x0-.25,ut+.14,.02]];J>0?t.quad(...rt,st):t.quad(...rt.map(([at,It,j])=>[at,It-.012,j]).reverse(),st)}for(let J=0;J<9;J++){let rt=M.x0-.25+(J+.5)*(z+.5)/9;t.box(rt,ut-.25,1,(z+.5)/9-.02,.14,.006,J%2?st:bt(13218956,qt.CLOTH,.5,0,{g:.6}))}for(let J of[M.x0-.2,M.x1+.2])t.cyl([J,ut-.18,.98],[J,ut-.5,.02],.012,.012,4,Gt);for(let J=0;J<7;J++)f.push([M.x0-.2+J*(z+.4)/6,ut-.32,1]);let W=R(M.x0+z*.3,1.4,-.5),nt=R(M.x0+z*.3,2.4,.75);h.push({p:W,v:nt,r:.3,k:1}),t.box(M.x0+.6,B+.75,.3,.5,.5,.6,qs,{ch:.03}),t.cyl([M.x0+.6,B+.9,.3],[M.x0+.6,B+5.4,.22],.15,.15,12,qs);for(let J=0;J<5;J++)t.cyl([M.x0+.6,B+1.3+J,.27],[M.x0+.6,B+1.38+J,.27],.17,.17,12,Gt)}function E(){t.cyl([2.42,0,-6.75],[2.42,9.6,-6.75],.17,.115,14,bt(8749690,qt.CONCRETE,.55,0,{g:.7}));for(let z=0;z<7;z++)t.cyl([2.42,.45+z*.2,-6.75],[2.42,.65+z*.2,-6.75],.178,.177,14,bt(z%2?1315599:10911504,0,.45,0,{g:.7}),{caps:!1});let D=o[1];e.quad([2.42-.02,2.2,-6.75+.178],[1,0,0],[0,1,0],.26,.36,D,{type:3}),e.quad([2.42,2.66,-6.75+.18],[1,0,0],[0,1,0],.27,.2,o[3],{type:3});for(let z=0;z<9;z++)t.cyl([2.42,2.9+z*.62,-6.75+(z%2?.14:-.14)],[2.42,2.9+z*.62,-6.75+(z%2?.34:-.34)],.012,.012,5,Gt);for(let z of[9.1,8.2]){t.box(2.42-.25,z,-6.75,1.7,.09,.09,Gt);for(let L=0;L<4;L++)t.lathe(2.42-.95+L*.47,z+.045,-6.75,[[.02,0],[.05,.03],[.03,.06],[.055,.09],[.03,.12],[.02,.17]],8,bt(9407104,0,.2,0,{g:.3}))}for(let[z,L]of[[-.42,.1],[.02,.45]]){t.lathe(2.42+z,6.9,-6.75+L,[[0,0],[.22,.02],[.25,.08],[.25,.72],[.22,.8],[.1,.84],[0,.86]],16,bt(7172722,qt.RUST,.42,.5,{g:.7}));for(let B=0;B<10;B++){let U=B/10*6.283;t.box(2.42+z+Math.cos(U)*.27,7.26,-6.75+L+Math.sin(U)*.27,.05,.5,.05,Gt)}t.lathe(2.42+z,7.74,-6.75+L,[[.04,0],[.06,.04],[.03,.08],[.05,.12],[.02,.2]],8,bt(6959908,0,.15,0,{g:.2}))}t.box(2.42-.1,5.6,-6.75+.26,.5,.7,.26,tu,{ch:.02}),t.box(2.42+.05,4.5,-6.75+.24,.34,.44,.2,Gt,{ch:.015});let O=we(311);for(let z=0;z<9;z++){let L=[2.28-O()*.16,5+O()*3,-6.55+O()*.14],B=.16+O()*.2,U=[];for(let G=0;G<34;G++){let Z=G*.39;U.push([L[0]+Math.cos(Z)*B*(.9+.1*Math.sin(G)),L[1]+Math.sin(Z)*B*1.15,L[2]+G*.002+.02*Math.sin(G*1.7)])}t.tube(U,.008,4,Nn,{caps:!1})}}function b(){let M=we(808),P=2.35,R=-6.75,D=(O,z,L,B,U=18)=>t.tube($o(O,z,L,U),B,5,Nn,{caps:!1});for(let O=0;O<16;O++){let z=O%2;D([P-M()*.5,z?9.5+M()*.4:5.2+M()*.8,R],[-3,z?10.4+M()*3.2:4.3+M()*1.4,R+(M()-.5)*(z?22:13)],z?.2:.2+M()*.3,.008+M()*.011)}for(let O=0;O<12;O++)D([P-M()*.5,7.8+M()*1.4,R],[3-M()*.5,7.2+M()*3.4,(O%2?9:-29)+M()*4],.5+M()*.8,.008+M()*.01,24);for(let O=0;O<20;O++){let z=9-M()*38,L=O%3,B=L?10.2+M()*4.5:4.9+M()*.9;!L&&z>1||D([-3,B,z],[3,B+(M()-.5)*(L?1.4:.6),z+(M()-.5)*6],L?.15+M()*.5:.2+M()*.3,.007+M()*.012)}for(let[O,z]of[[-12.6,10.6],[3.4,11.4]]){t.cyl([-3,z,O],[3,z+.15,O],.2,.2,12,qs,{caps:!1});for(let L=0;L<7;L++)t.cyl([-2.8+L*.93,z+.02*L,O],[-2.72+L*.93,z+.02*L,O],.235,.235,12,Gt);t.cyl([-3,z-.34,O+.1],[3,z-.2,O+.1],.07,.07,8,Gt,{caps:!1})}}function v(){let M=we(5150);for(let[L,B]of[[-2.72,-.45],[-2.7,-.92],[2.7,-14.1],[2.72,5.3],[-2.72,-15.9]])t.lathe(L,.02,B,[[.14,0],[.155,.03],[.155,.95],[.12,1.06],[.05,1.12],[.045,1.18]],16,bt(8225416,qt.RUST,.4,.35,{g:.7})),t.tube(I(L,1.16,B,.11,14),.012,5,Gt,{closed:!0}),t.tube(ai([[L,1.2,B],[L,1.45,B],[L+Math.sign(L)*.25,1.5,B]],4),.012,5,bt(10766362,0,.4,0),{caps:!1});let P=(L,B,U,G,Z)=>{t.push(L,B,U,G);let st=bt(Z,0,.42,0,{g:.6}),ut=.46,W=.34,nt=.28,J=.018;t.box(0,.02,0,ut,.03,W,st);for(let rt of[-1,1]){for(let at of[.05,.15,.25])t.box(0,at,rt*W/2,ut,.05,J,st),t.box(rt*ut/2,at,0,J,.05,W,st);for(let at of[-.45,-.15,.15,.45])t.box(at*ut,nt/2,rt*W/2,.03,nt,J*1.4,st);for(let at of[-.42,0,.42])t.box(rt*ut/2,nt/2,at*W,J*1.4,nt,.03,st)}t.pop()},R=1862213,D=1920908,O=11027226;for(let[L,B,U,G]of[[2.55,-7.95,4,.1],[2.1,-8.1,2,-.3],[2.62,1.9,3,.05],[-2.6,-8.9,4,.06],[-2.55,-9.45,2,.4],[2.6,-21.2,3,0],[-2.58,5.9,3,.1]])for(let Z=0;Z<U;Z++)P(L+(M()-.5)*.04,Z*.285,B+(M()-.5)*.04,G+(M()-.5)*.12,M.pick([R,R,D,O]));let z=(L,B,U)=>{let G=[];for(let Z=0;Z<=9;Z++){let st=Z/9;G.push([U*(.32*Math.sin(Math.min(1,st*1.12)*Math.PI*.94+.12)+.02)*(1+.12*Math.sin(Z*2.3+L*9)),U*st*.62])}t.push(L,0,B,M()*6,(M()-.5)*.3,(M()-.5)*.3),t.lathe(0,0,0,G,13,bt(M()<.3?9080714:855826,qt.CLOTH,.22,0,{g:.2})),t.pop()};for(let[L,B]of[[-2.5,1.2],[-2.2,1.55],[-2.62,1.75],[2.5,-5.9],[2.2,-5.6],[2.64,-5.4],[-2.55,-13.4],[-2.2,-13.7],[2.5,-20.3],[2.3,-24.4],[-2.5,-22.6]])z(L,B,.8+M()*.5);for(let[L,B]of[[-2.15,1],[-3.05,0]])t.box(-2.62,.98,L,.72,1.86,.82,bt(B?12043462:10103328,qt.FLAT,.34,.2,{g:.6}),{ch:.02}),B?(e.quad([-2.62+.364,1,L],[0,0,-1],[0,1,0],.76,1.76,u,{gain:1.7}),s.push({c:[-2.62+.4,1.25,L],ux:[0,0,-1],uy:[0,1,0],w:.74,h:1.2,rgb:ri(i,u,1.7).map(G=>G*1.25)})):t.quad([-2.62+.364,.15,L+.38],[-2.62+.364,.15,L-.38],[-2.62+.364,1.85,L-.38],[-2.62+.364,1.85,L+.38],Dr);t.push(-3,0,-10.9,Math.PI/2),x(0,.5,.08,M),x(0,1.16,.08,M),t.pop(),t.push(3,0,.9,-Math.PI/2),x(0,.45,.08,M),t.pop(),t.push(3,0,-16.9,-Math.PI/2),x(0,.5,.08,M),x(.95,.5,.08,M),t.pop();for(let[L,B,U]of[[1.95,4.1,11026460],[-1.95,-6.9,11026460]])t.lathe(L,0,B,[[.19,0],[.19,.03],[.12,.04],[.03,.62],[0,.64]],14,bt(U,0,.4,0,{g:.6})),t.lathe(L,0,B,[[.098,.2],[.072,.34]],14,bt(13684420,0,.3,0,{g:.5}));t.lathe(-2.3,0,-6.55,[[.12,0],[.15,.28],[.16,.29],[.14,.28],[.11,.05],[0,.05]],14,bt(2841996,0,.35,0,{g:.5}));for(let L of[-1.5,0,1.5])t.lathe(L,0,Ws+1.2,[[.11,0],[.11,.72],[.08,.8],[0,.82]],14,Mi);t.push(-2.15,0,3,.5),t.box(0,.42,0,.5,.5,.66,bt(12172728,0,.3,.1,{g:.6}),{ch:.06}),t.box(0,.7,0,.44,.07,.6,yi,{ch:.02});for(let L of[-1,1])for(let B of[-.22,0,.22])t.cyl([L*.22,.12,B],[L*.3,.12,B],.115,.115,14,Nn);t.cyl([.18,.74,-.24],[.18,1.15,-.24],.008,.008,4,Gt),t.pop(),h.push({p:[-1.25,0,-2.9],v:[-.75,3.4,-4.2],r:.36,k:1.5},{p:[1.3,0,-19.5],v:[1.6,3.4,-20.6],r:.4,k:1},{p:[-2.6,3,-12.5],v:[-1.4,4.6,-13.6],r:.28,k:.8})}function T(){for(let M=0;M<=14;M++)t.cyl([-3.2+M*.457,0,Ws],[-3.2+M*.457,1.08,Ws],.016,.016,5,Gt);for(let M of[1.08,.56,.1])t.cyl([-3.3,M,Ws],[3.3,M,Ws],.026,.026,7,Gt);t.box(0,-.4,Ws-.2,8,.9,.4,Mi)}function F(M,P,R,D,O){return Array.from({length:O},(z,L)=>[M+Math.cos(L/O*6.2832)*D,P+Math.sin(L/O*6.2832)*D,R])}function I(M,P,R,D,O){return Array.from({length:O},(z,L)=>[M+Math.cos(L/O*6.2832)*D,P,R+Math.sin(L/O*6.2832)*D])}}function ai(i,t=4){let e=[],n=i.length;for(let s=0;s<n-1;s++){let r=i[Math.max(0,s-1)],a=i[s],o=i[s+1],u=i[Math.min(n-1,s+2)];for(let c=0;c<t;c++){let l=c/t,f=l*l,h=f*l;e.push([0,1,2].map(d=>.5*(2*a[d]+(o[d]-r[d])*l+(2*r[d]-5*a[d]+4*o[d]-u[d])*f+(3*a[d]-r[d]-3*o[d]+u[d])*h)))}}return e.push(i[n-1]),e}var _e=`
float hash11(float p){ p = fract(p*.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
vec2  hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz)*p3.zy); }
vec3  hash31(float p){ vec3 p3 = fract(vec3(p)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xxy + p3.yzz)*p3.zyx); }
float hash13(vec3 p3){ p3 = fract(p3*.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash12(i), hash12(i + vec2(1,0)), f.x), mix(hash12(i + vec2(0,1)), hash12(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a*vnoise(p); p = p*2.03 + 17.1; a *= .5; } return s; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
`,Yn=`
vec3 enc(vec3 c){ c = max(c, 0.); return c/(1. + max(c.r, max(c.g, c.b))); }
vec3 dec(vec3 c){ return c/max(1. - max(c.r, max(c.g, c.b)), 1e-3); }
`,Si=`
uniform float uLin;
vec4 fin(vec3 c, vec3 p){ return uLin > .5 ? vec4(min(max(c, 0.), vec3(28.)), distance(p, cameraPosition)) : vec4(enc(c), 1.); }
// a mirror is focused at the distance of what it shows, not at its surface: alpha < 1 carries that distance
vec4 finMirror(vec3 c, vec3 p, float optical){ return uLin > .5 ? fin(c, p) : vec4(enc(c), .97*12./(12. + optical)); }
`,on=`
uniform highp sampler3D uV0, uV1, uV2, uV3, uVF;
uniform vec3 uVMin, uVInv;
uniform vec2 uVLog;      // log2 range of the fluence encoding
uniform vec3 uAmb;       // unbaked sky / city floor
vec3 volUvw(vec3 p){ return clamp((p - uVMin)*uVInv, vec3(.004), vec3(.996)); }
vec3 volFluence(vec3 uvw){ return exp2(textureLod(uV0, uvw, 0.).rgb*uVLog.y + uVLog.x); }
vec3 volFlux(vec3 uvw){ return textureLod(uVF, uvw, 0.).rgb*2. - 1.; } // mean light direction, length = directionality
struct Vol { vec3 A, bx, by, bz; };
Vol volFetch(vec3 p){
  vec3 q = volUvw(p); Vol v;
  v.A = volFluence(q) + uAmb*4.;
  v.bx = textureLod(uV1, q, 0.).rgb*2. - 1.; v.by = textureLod(uV2, q, 0.).rgb*2. - 1.; v.bz = textureLod(uV3, q, 0.).rgb*2. - 1.;
  return v;
}
// Irradiance from fluence + flux, non-linear L1 reconstruction (Geomerics), per channel.
vec3 volIrradiance(Vol v, vec3 n){
  vec3 r = clamp(sqrt(v.bx*v.bx + v.by*v.by + v.bz*v.bz), 1e-4, .97);
  vec3 q = clamp(.5 + .5*(v.bx*n.x + v.by*n.y + v.bz*n.z)/r, 0., 1.);
  vec3 p = 1. + 2.*r, a = (1. - r)/(1. + r);
  return v.A*.25*(a + (1. - a)*(p + 1.)*pow(q, p));
}
`,bn=`
#define NPL 4
uniform vec4 uPLp[NPL];  // xyz, source radius
uniform vec3 uPLc[NPL];
uniform vec3 uSpotP, uSpotD, uSpotC;
uniform vec2 uSpotA;     // cos outer, cos inner
uniform mat4 uSpotM;
uniform highp sampler2DShadow uSpotS;
float spotCone(vec3 p){ vec3 d = normalize(p - uSpotP); float c = dot(d, uSpotD); float k = smoothstep(uSpotA.x, uSpotA.y, c); return k*k; }
float spotVis(vec3 p){
  vec4 h = uSpotM*vec4(p, 1.); if (h.w <= 0.) return 0.;
  vec3 s = h.xyz/h.w*.5 + .5; if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) return 0.;
  return texture(uSpotS, vec3(s.xy, s.z - .0006));
}
vec3 pointDiffuse(vec3 p, vec3 n){
  vec3 e = vec3(0.);
  for (int i = 0; i < NPL; i++) { vec3 d = uPLp[i].xyz - p; float r2 = dot(d, d) + uPLp[i].w; float l = sqrt(r2); e += uPLc[i]*(max(dot(n, d)/l, 0.)*.85 + .15)/r2; }
  return e;
}
vec3 pointFluence(vec3 p){
  vec3 e = vec3(0.);
  for (int i = 0; i < NPL; i++) { vec3 d = uPLp[i].xyz - p; e += uPLc[i]/(dot(d, d) + uPLp[i].w); }
  return e;
}
`,Nr=`
uniform samplerCube uEnv;
uniform vec3 uEnvPos;
uniform float uEnvLod, uEnvA; // mip count, luminance of the fluence at the capture point
const vec3 BMIN = vec3(-3., 0., -46.), BMAX = vec3(3., 15., 18.);
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec3 envBox(vec3 p, vec3 r, float rough){
  vec3 inv = 1./(r + vec3(1e-5));
  vec3 t = max((BMAX - p)*inv, (BMIN - p)*inv);
  float d = clamp(min(t.x, min(t.y, t.z)), 0., 60.);
  return textureLod(uEnv, p + r*d - uEnvPos, sqrt(rough)*uEnvLod*.86).rgb;
}
vec2 envBRDF(float nv, float rough){ // Karis mobile fit
  vec4 r = rough*vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
  float a = min(r.x*r.x, exp2(-9.28*nv))*r.x + r.y;
  return vec2(-1.04, 1.04)*a + r.zw;
}
float ggx(float nh, float a){ float a2 = a*a, d = nh*nh*(a2 - 1.) + 1.; return a2/(3.14159*d*d); }
`;var Ur=(i,t,e)=>{let n=new mi(new Uint8Array([i,t,e,255]),1,1,1);return n.needsUpdate=!0,n},Tv=()=>{let i=new sn(1,1);return i.compareFunction=os,i.needsUpdate=!0,i},zt={uTime:{value:0},uRes:{value:new Pt(1,1)},uV0:{value:Ur(128,128,128)},uV1:{value:Ur(128,128,128)},uV2:{value:Ur(128,128,128)},uV3:{value:Ur(128,128,128)},uVF:{value:Ur(128,128,128)},uVMin:{value:new k(-4,0,-40)},uVInv:{value:new k(1/8,1/16,1/60)},uVLog:{value:new Pt(-9,16)},uAmb:{value:new k(.004,.006,.0075)},uEnv:{value:new ts},uEnvPos:{value:new k(0,2.4,-7)},uEnvLod:{value:6},uEnvA:{value:1},uPLp:{value:Array.from({length:4},()=>new Jt(0,-100,0,1))},uPLc:{value:Array.from({length:4},()=>new k)},uSpotP:{value:new k(0,100,0)},uSpotD:{value:new k(0,-1,0)},uSpotC:{value:new k},uSpotA:{value:new Pt(.9,.95)},uSpotM:{value:new Dt},uSpotS:{value:Tv()},uFlick:{value:new Float32Array(8).fill(1)},uTexA:{value:null},uTexN:{value:null},uAtlas:{value:null},uNoise:{value:null},uLin:{value:0}},ze=(i={})=>({...zt,...i}),Av=`
in vec4 color; in vec4 mat;
out vec3 vP, vN; out vec2 vUv; out vec4 vC; flat out vec4 vM; out float vThin;
uniform vec2 uRes; uniform float uLin;
#ifdef DEFORM
uniform float uTime;
#endif
void main(){
  vec3 p = position;
#ifdef DEFORM
  DEFORM
#endif
#ifdef USE_INSTANCING
  mat4 mm = modelMatrix*instanceMatrix;
#else
  mat4 mm = modelMatrix;
#endif
  vec4 w = mm*vec4(p, 1.);
  vP = w.xyz; vN = mat3(mm)*normal; vUv = uv; vC = color; vM = mat;
  gl_Position = projectionMatrix*viewMatrix*w; vThin = 1.;
  if (mat.w > .5) { // glass tubes never get thinner than a pixel, they get dimmer instead: no broken lines far away
    const float r = .009; float px = 2.*gl_Position.w/(projectionMatrix[1][1]*uRes.y*(uLin > .5 ? .5 : 1.)), ex = clamp(px*.60 - r, 0., .05);
    w.xyz += normalize(vN)*ex; vThin = mix(1., r/(r + ex), .7); gl_Position = projectionMatrix*viewMatrix*w;
  }
}`,Rv=`
precision highp float; precision highp sampler2DArray; precision highp sampler3D;
in vec3 vP, vN; in vec2 vUv; in vec4 vC; flat in vec4 vM; in float vThin;
layout(location = 0) out vec4 o;
uniform sampler2DArray uTexA, uTexN; uniform sampler2D uNoise;
uniform float uTime; uniform float uFlick[8]; uniform float uWet;
${_e}${Yn}${Si}${on}${bn}${Nr}
void main(){
  vec3 V = normalize(cameraPosition - vP), Ng = normalize(vN);
  vec3 alb = vC.rgb*vC.rgb*(vC.rgb*.305 + .682) + vC.rgb*.0125;   // sRGB -> linear fit
  if (vM.w > .5) {
    // glowing glass: white-hot core, coloured rim
    float nv = abs(dot(Ng, V)), e = vM.w/255.*16.;
    int f = int(vC.a*255. + .5);
    float k = f > 0 && f < 8 ? uFlick[f] : 1.;
    vec3 c = alb*mix(.62, 1.12, nv) + vec3(.16, .13, .12)*nv*nv*min(1., e*.14);
    vec3 dead = vec3(.012);
    o = fin(mix(dead, c*e*vThin, k), vP);
    return;
  }
  float layer = vM.x, rough = vM.y/255., metal = vM.z/255., grime = vC.a;
#ifdef LITE
  vec4 ta = texture(uTexA, vec3(vUv*.5, layer));
  vec3 N = Ng;
  alb *= ta.rgb*1.9;
#else
  vec4 ta = texture(uTexA, vec3(vUv*.5, layer)), tn = texture(uTexN, vec3(vUv*.5, layer));
  // tangent frame from derivatives
  vec3 dp1 = dFdx(vP), dp2 = dFdy(vP); vec2 du1 = dFdx(vUv), du2 = dFdy(vUv);
  vec3 p2 = cross(dp2, Ng), p1 = cross(Ng, dp1);
  vec3 T = p2*du1.x + p1*du2.x, B = p2*du1.y + p1*du2.y;
  float im = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20));
  vec2 nt = tn.xy*2. - 1.;
#ifdef CLOTH
  nt *= .45;
#elif defined(HULL)
  nt *= metal > .3 && metal < .8 ? .55 : .05;
#endif
  vec3 N = normalize(mat3(T*im, B*im, Ng)*vec3(nt*mix(1.25, .6, smoothstep(.006, .03, length(du1) + length(du2))), sqrt(max(1. - dot(nt, nt), .05))));
  alb *= ta.rgb*1.9;
  // rain runs: long vertical streaks that darken and polish the wall
  float vert = 1. - smoothstep(.3, .8, abs(Ng.y));
  float run = texture(uNoise, vec2(dot(vP.xz, vec2(1., 1.))*.42, vP.y*.05 + uTime*.006)).r;
  float soak = smoothstep(.46, .66, run)*vert;
#ifdef HULL
  soak = 0.;
#endif
  float dirt = texture(uNoise, vP.zy*.13 + vP.xx*.09).g;
  alb *= mix(1., .45 + .75*dirt, grime);
  alb *= mix(1., .55, uWet*(.45 + .55*soak));
  rough = clamp(rough*mix(.75, 1.25, tn.z), .05, 1.);
  rough = mix(rough, rough*mix(.74, .46, soak), uWet*(metal > .4 ? .5 : .85));
  float fw = length(fwidth(vUv)); rough = sqrt(rough*rough + .10*smoothstep(.004, .03, fw)); // unresolved relief becomes roughness
  // splash line: the lowest half metre is filthy and always wet
  float low = smoothstep(.9, .05, vP.y + dirt*.35);
#ifdef HULL
  low = 0.;
#endif
  alb *= 1. - .45*low; rough = mix(rough, .22, low*.6*uWet);
#endif
  Vol v = volFetch(vP + Ng*.16);
  vec3 E = volIrradiance(v, N);
  float nv = clamp(abs(dot(N, V)), .02, 1.);
  // dynamic lights
  vec3 Ed = pointDiffuse(vP, N);
  vec3 sl = uSpotP - vP; float sd2 = dot(sl, sl); vec3 sL = sl*inversesqrt(sd2);
  vec3 spot = vec3(0.);
  if (uSpotC.x > 0.) { float c = spotCone(vP); if (c > 0.) spot = uSpotC*c*spotVis(vP + Ng*.03)/(sd2 + 1.); }
#ifdef SHADE
  spot *= SHADE; // wet vinyl overhead diffuses the beam
#endif
  Ed += spot*max(dot(N, sL), 0.);
  vec3 col = alb*(1. - metal)*(E + Ed)*.3183;
#ifndef LITE
  vec3 F0 = mix(vec3(.045), alb, metal);
  vec2 ab = envBRDF(nv, rough);
  vec3 R = reflect(-V, N);
  float la = lum(v.A), occ = clamp(la/uEnvA, .02, 2.2);
  vec3 tint = mix(vec3(1.), v.A/max(la, 1e-4), .35);
  vec3 spec = envBox(vP, R, rough)*occ*tint;
  // dominant light lobe: a pipe next to a red sign gets a red line even where the cube map is blind
  vec3 D = vec3(lum(v.A*v.bx), lum(v.A*v.by), lum(v.A*v.bz))/max(la, 1e-5);
  float dl = length(D); D /= max(dl, 1e-4);
  float a = clamp(rough*rough + .12*(1. - dl), .02, 1.);
  vec3 Hh = normalize(D + V);
  spec += v.A*dl*ggx(max(dot(N, Hh), 0.), a)*max(dot(N, D), 0.)*.16;
  col += spec*(F0*ab.x + ab.y);
  if (uSpotC.x > 0.) { vec3 h2 = normalize(sL + V); col += spot*min(ggx(max(dot(N, h2), 0.), max(rough*rough, .03)), 6.)*max(dot(N, sL), 0.)*(F0 + .03)*.5; }
#ifdef HULL
  const int NS = NPL;
#else
  const int NS = 2;
#endif
  for (int i = 0; i < NS; i++) { vec3 d = uPLp[i].xyz - vP; float r2 = dot(d, d) + uPLp[i].w; vec3 l = d*inversesqrt(r2); vec3 h2 = normalize(l + V); col += uPLc[i]/r2*min(ggx(max(dot(N, h2), 0.), max(rough*rough, .04)), 5.)*max(dot(N, l), 0.)*(F0 + .02)*.5; }
#endif
  o = fin(col, vP);
}`;function bi(i={}){let t={};return i.lite&&(t.LITE=1),i.hull&&(t.HULL=1),i.cloth&&(t.CLOTH=1),i.shade&&(t.SHADE=i.shade.toFixed(3)),i.deform&&(t.DEFORM=i.deform),new ae({glslVersion:Ce,vertexShader:Av,fragmentShader:Rv,defines:t,side:i.side??_n,uniforms:ze({uWet:{value:i.wet??1},...i.uniforms||{}})})}var Cv=`
in vec4 loc, aux, rect;
out vec3 vP, vN; out vec2 vUv; out vec4 vL, vR; flat out vec4 vA;
void main(){ vec4 w = modelMatrix*vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix)*normal; vUv = uv; vL = loc; vA = aux; vR = rect; gl_Position = projectionMatrix*viewMatrix*w; }`,Pv=`
precision highp float; precision highp sampler3D;
in vec3 vP, vN; in vec2 vUv; in vec4 vL, vR; flat in vec4 vA;
layout(location = 0) out vec4 o;
uniform sampler2D uAtlas; uniform float uTime; uniform float uFlick[8];
${_e}${Yn}${Si}${on}${bn}${Nr}
vec3 ledColor(float i){ return i < 7.5 ? vec3(1., .035, .01) : vec3(1., .30, .03); }
void main(){
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
  int f = int(vA.z + .5); float fl = f > 0 && f < 8 ? uFlick[f] : 1.;
  vec3 em = vec3(0.), alb = vec3(.03);
  float rough = .18;
  if (vA.x < .5 || (vA.x > 1.5 && vA.x < 2.5)) {
    vec2 uv = vUv;
    if (vA.x > 1.5) { // window: a little parallax so the room sits behind the glass
      vec3 T = normalize(cross(vec3(0., 1., 0.), N)); vec2 off = vec2(dot(V, T), V.y)/max(dot(V, N), .25);
      uv -= clamp(off*.05, -.12, .12)*vR.zw; uv = clamp(uv, vR.xy + vR.zw*.01, vR.xy + vR.zw*.99); rough = .07;
    }
    em = texture(uAtlas, uv, -.35).rgb*vA.y*fl;
  } else if (vA.x < 1.5) {
    // LED strip: dots sampled at cell centres, text scrolls one column at a time
    bool vert = vA.w < 1.95; float pitch = vert ? vL.z/20. : vL.w/20.;
    vec2 cells = floor(vL.zw/pitch + .5), cell = floor(vL.xy*cells), q = fract(vL.xy*cells) - .5;
    vec2 tx = vec2(textureSize(uAtlas, 0)), span = vR.zw*tx;
    vec2 t;
    if (vert) t = vec2(cell.x, mod(span.y - 1. - (cells.y - 1. - cell.y) - floor(uTime*13.), span.y));
    else t = vec2(mod(cell.x + floor(uTime*17.), span.x), cell.y);
    float on = texelFetch(uAtlas, ivec2(vR.xy*tx + t + .5), 0).r;
    float w = fwidth(vL.x*cells.x) + fwidth(vL.y*cells.y);
    float d = smoothstep(.46, .22, length(q)), avg = .32;
    float dot_ = mix(d, avg, smoothstep(.5, 1.5, w));
    em = ledColor(floor(fract(vA.w)*10. + .5))*(on*vA.y + .012)*dot_;
  } else if (vA.x > 4.5) {
    vec2 tx = vec2(textureSize(uAtlas, 0)), n = floor(vR.zw*tx + .5), cell = floor(vL.xy*n), q = fract(vL.xy*n) - .5;
    float on = texelFetch(uAtlas, ivec2(vR.xy*tx + cell + .5), 0).r, w = fwidth(vL.x*n.x) + fwidth(vL.y*n.y);
    em = vec3(1., .045, .012)*(on*vA.y + .01)*mix(smoothstep(.48, .2, length(q)), .36, smoothstep(.5, 1.5, w));
  } else if (vA.x < 3.5) {
    alb = texture(uAtlas, vUv).rgb*.75; rough = .3; // paper under rain film
    if (vA.w > .2 && fract(vL.x*4.) > .965) discard; // slits of the curtain
  } else {
    // barber pole
    float s = fract(vL.x + vL.y*1.6 - uTime*.34); vec3 c = s < .24 ? vec3(1., .03, .03) : s < .5 ? vec3(.95, .9, .82) : s < .74 ? vec3(.03, .14, 1.) : vec3(.95, .9, .82);
    em = c*vA.y*(.55 + .45*sin(vL.y*3.14159)); rough = .06;
  }
  Vol v = volFetch(vP + N*.14);
  float nv = clamp(dot(N, V), .03, 1.);
  vec3 col = em + alb*(volIrradiance(v, N) + pointDiffuse(vP, N))*.3183;
  vec2 ab = envBRDF(nv, rough); vec3 R = reflect(-V, N);
  col += envBox(vP, R, rough)*clamp(lum(v.A)/uEnvA, .02, 2.)*(.045*ab.x + ab.y)*(vA.x > 1.5 && vA.x < 2.5 ? .8 : .5);
  o = fin(col, vP);
}`;function el(){return new ae({glslVersion:Ce,vertexShader:Cv,fragmentShader:Pv,uniforms:ze(),side:_n})}var Pe={x:1.1,y:16.2,z:-95,r:8.3,w:21.5,h:34.5,y0:-5},Iv="out vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position, 1.); gl_Position = p.xyww; gl_Position.z = p.w*.999999; }",Lv=`
vec3 skyColor(vec3 d){
  float y = d.y;
  vec3 zen = vec3(.0042, .0068, .0086), hor = vec3(.030, .043, .043);
  vec3 c = mix(hor, zen, smoothstep(-.05, .75, y));
  // low cloud lit from below by the districts
  vec2 q = d.xz/max(y + .12, .05);
  float n = fbm(q*.55 + 3.1) ;
  c *= .72 + .75*smoothstep(.32, .75, n);
  c += vec3(.020, .0075, .004)*exp(-6.*abs(y - .04))*(.5 + .5*sin(atan(d.x, d.z)*3. + 1.));
  return c;
}`,Dv=`precision highp float; in vec3 vD; layout(location = 0) out vec4 o; ${_e}${Yn}${Si}${Lv} void main(){ vec3 d = normalize(vD); o = fin(skyColor(d), cameraPosition + d*400.); }`,Nv=`
in vec4 info; out vec3 vP; out vec3 vN; flat out vec4 vI;
void main(){ vP = position; vN = normal; vI = info; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`,Uv=`
precision highp float; in vec3 vP; in vec3 vN; flat in vec4 vI; layout(location = 0) out vec4 o; uniform float uTime;
${_e}${Yn}${Si}
void main(){
  vec3 c = vec3(.0036, .0046, .0052);
  if (abs(vN.y) < .5) {
    vec2 g = (abs(vN.x) > .5 ? vP.zy : vP.xy), cs = vec2(vI.y, 3.3);
    vec2 q = g/cs, id = floor(q), f = fract(q), w = fwidth(q);
    float bay = floor(id.x/5.), fl = hash12(vec2(id.y*1.7, vI.x*91.)), h = hash12(id + vI.x*37.);
    float office = step(.90, fl), on = max(step(1. - vI.z, h), office*step(.25, h));
    vec2 b = smoothstep(vec2(.10, .22) - w, vec2(.10, .22) + w, f)*(1. - smoothstep(vec2(.90, .80) - w, vec2(.90, .80) + w, f));
    float m = mix(b.x*b.y, .46, smoothstep(.5, 1.4, max(w.x, w.y)));
    float k = hash12(id*1.31 + vI.x*11.);
    vec3 col = mix(vec3(1., .58, .25), vec3(.50, .86, 1.), step(.62, mix(k, fl, office*.9)));
    c += col*on*m*(.10 + .42*k*k);
    // service spines: thin vertical light lines that give the towers their scale
    float e = abs(fract(g.x/(cs.x*8.) + vI.x) - .5)*cs.x*8., ew = fwidth(g.x);
    c += mix(vec3(.9, .12, .05), vec3(.1, .75, .85), step(.5, fract(vI.x*7.3)))*smoothstep(.16 + ew, .05, e)*min(1., .22/max(ew, .05))*.5*step(.55, fract(vI.x*3.7));
    float band = smoothstep(.06, .0, abs(fract(vP.y/(cs.y*9.) + vI.x) - .5)); c *= 1. - .85*band;
  }
  o = fin(c, vP);
}`,Fv="out vec2 vL; out vec3 vP; void main(){ vL = position.xy; vP = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP, 1.); }",Ov=`
precision highp float; in vec2 vL; in vec3 vP; layout(location = 0) out vec4 o;
uniform sampler2D uMoon, uAtlas; uniform float uTime, uAd, uGlitch; uniform vec4 uB, uT1, uT2, uT3; // uB: r, cy, w, h
${_e}${Yn}${Si}
vec3 board(vec2 p){
  vec2 m = (p - vec2(0., uB.y))/(uB.x*2.) + .5;
  vec3 c = vec3(.006, .010, .016);
  // a few printed stars
  vec2 sc = floor(p/.155); float s = hash12(sc); c += vec3(.5, .6, .7)*step(.9965, s)*.9*(.6 + .4*sin(uTime*2. + s*900.));
  if (m.x > 0. && m.y > 0. && m.x < 1. && m.y < 1.) { vec3 t = texture(uMoon, m).rgb; c = max(c*(1. - step(.006, t.r)), t*1.0); }
  return c;
}
float line(vec2 p, vec4 reg, vec2 c, float hgt){
  float asp = reg.z*float(textureSize(uAtlas, 0).x)/(reg.w*float(textureSize(uAtlas, 0).y));
  vec2 q = (p - c)/vec2(hgt*asp, hgt) + .5; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 0.;
  return texture(uAtlas, reg.xy + q*reg.zw).r;
}
void main(){
  const float P = .155;                               // LED pitch in metres
  vec2 cell = floor(vL/P), q = fract(vL/P) - .5; vec2 c0 = (cell + .5)*P;
  vec2 mod_ = floor(vL/2.48);                         // cabinets
  float mh = hash12(mod_ + 7.3);
  // one cabinet loses sync now and then
  float sl = step(.985 - .05*uGlitch, hash12(vec2(floor(c0.y/.62), floor(uTime*9.))))*uGlitch;
  vec2 p = c0 + vec2(sl*(hash11(floor(uTime*9.)) - .5)*3., 0.);
  vec3 c = board(p)*vec3(1.0, .965, .86);
  // the sales line, revealed column by column
  float rv = smoothstep(0., .03, uAd*1.05 - (c0.x/uB.z + .5));
  float t1 = max(line(c0, uT1, vec2(0., 5.35), 3.3), line(c0, uT3, vec2(0., 2.05), 3.3)), t2 = line(c0, uT2, vec2(0., -.75), 1.15);
  c = mix(c, vec3(1.0, .93, .78)*1.25, t1*rv);
  c = mix(c, vec3(1.5, .20, .07), t2*rv*(.62 + .38*step(.5, fract(uTime*1.2))));
  float scan = .93 + .07*sin((c0.y*1.7 - uTime*5.5)); c *= scan;
  c *= .93 + .12*mh; if (mh > .982) c *= .10;
  float w = max(fwidth(vL.x), fwidth(vL.y))/P;
  float dot_ = mix(smoothstep(.52, .30, max(abs(q.x), abs(q.y)))*1.45, 1., smoothstep(.10, .30, w));
  vec2 sg = abs(fract(vL/2.48) - .5); float seam = smoothstep(.5 - .012 - w*.02, .5, max(sg.x, sg.y));
  c *= dot_*(1. - .30*seam);
  o = fin(c*2.15, vP);
}`;function zf(i){let t=new en,e=new Kt(new pr(1,3),new ae({glslVersion:Ce,vertexShader:Iv,fragmentShader:Dv,side:Fe,depthWrite:!1,uniforms:ze()}));e.frustumCulled=!1,e.renderOrder=1e6,t.add(e);let n=we(2077),s=[],r=[],a=[],o=[],u=[],c=(y,E,b,v,T,F,I,M)=>{let P=n(),R=s.length/3,D=y-v/2,O=y+v/2,z=E+T,L=b-F/2,B=b+F/2,U=(G,Z,st,ut,W)=>{let nt=s.length/3;s.push(...G,...Z,...st,...ut);for(let J=0;J<4;J++)r.push(...W),a.push(P,I,M,0);o.push(nt,nt+1,nt+2,nt,nt+2,nt+3)};return U([D,E,B],[O,E,B],[O,z,B],[D,z,B],[0,0,1]),U([O,E,B],[O,E,L],[O,z,L],[O,z,B],[1,0,0]),U([D,E,L],[D,E,B],[D,z,B],[D,z,L],[-1,0,0]),U([D,z,B],[O,z,B],[O,z,L],[D,z,L],[0,1,0]),U([D,E,L],[O,E,L],[O,E,B],[D,E,B],[0,-1,0]),R};c(Pe.x,-60,Pe.z-9,30,150,16,2.6,.1),c(Pe.x-9,90,Pe.z-9,9,40,12,2.6,.1),c(Pe.x+4,90,Pe.z-10,14,70,10,2.6,.12);let l=[[-17,-30,15,120,15],[15.5,-24,13,92,14],[-15,14,13,105,16],[17,16,14,130,14],[-24,-66,18,170,18],[25,-60,16,150,18],[12.5,-52,9,66,9],[-11.5,-50,8,52,8],[-40,-95,24,210,24],[44,-100,26,190,26]];for(let[y,E,b,v,T]of l)c(y,-50,E,b,v+50,T,2.2+n()*1.6,.1+n()*.12),c(y+(n()-.5)*b*.3,v,E,b*.6,v*.22,T*.6,2.4,.12),u.push([y,v*1.22+1,E,n()]);for(let y=0;y<46;y++){let E=(n()-.5)*1.9,b=120+n()*240,v=Math.sin(E)*b,T=-Math.cos(E)*b;if(Math.abs(v-Pe.x)<22&&T>-130)continue;let F=40+n()*n()*260,I=14+n()*26;c(v,-60,T,I,F+60,14+n()*20,2.6+n()*2,.1+n()*.14),F>110&&u.push([v,F+2,T,n()])}c(-1,57,-33,34,5,5,3,.5),c(0,78,9,36,6,6,3,.4),c(2,43,-62,48,4,5,3,.45);let f=new he;f.setAttribute("position",new ne(s,3)),f.setAttribute("normal",new ne(r,3)),f.setAttribute("info",new ne(a,4)),f.setIndex(o);let h=new Kt(f,new ae({glslVersion:Ce,vertexShader:Nv,fragmentShader:Uv,uniforms:ze()}));h.frustumCulled=!1,h.renderOrder=9e5,t.add(h);let d=i.alloc("ad1",210,100),p=i.alloc("ad3",410,100),x=i.alloc("ad2",620,56);i.paint(d,(y,E,b)=>{y.fillStyle="#000",y.fillRect(0,0,E,b),y.fillStyle="#fff",i.text(y,"bhs","\uB2EC\uB85C",E/2,b*.84,100)}),i.paint(p,(y,E,b)=>{y.fillStyle="#000",y.fillRect(0,0,E,b),y.fillStyle="#fff",i.text(y,"bhs","\uB5A0\uB098\uC138\uC694",E/2,b*.84,100)}),i.paint(x,(y,E,b)=>{y.fillStyle="#000",y.fillRect(0,0,E,b),y.fillStyle="#fff",i.text(y,"bhs","\uB9C8\uC9C0\uB9C9 \uBAA8\uC9D1 \xB7 \uB9C8\uAC10 \uD558\uB8E8 \uC804",E/2,b*.8,50)});let m=y=>new Jt(y.uv[0],y.uv[1],y.uv[2]-y.uv[0],y.uv[3]-y.uv[1]),g=new ae({glslVersion:Ce,vertexShader:Fv,fragmentShader:Ov,uniforms:ze({uMoon:{value:null},uAd:{value:0},uGlitch:{value:0},uB:{value:new Jt(Pe.r,Pe.y,Pe.w,Pe.h)},uT1:{value:m(d)},uT2:{value:m(x)},uT3:{value:m(p)}})}),_=new Wn(Pe.w,Pe.h);_.translate(0,Pe.y0+Pe.h/2,0);let S=new Kt(_,g);return S.position.set(Pe.x,0,Pe.z),S.renderOrder=8e5,t.add(S),{group:t,board:S,sky:e,towers:h,lights:u}}var eu=20,il=[-.15,0,-13],kf=(i,t,e)=>[ue(i[0],t[0],e),ue(i[1],t[1],e),ue(i[2],t[2],e)],nl=[{name:"puddle",t0:0,t1:5.2,hand:.35,look:{f0:.035,rip:1,rain:.9,exp:1.3,black:.0022},cam(i){let t=Dn(.16,.92,i),e=kf([.5,.235,7.3],[.34,.52,5.4],pn(0,1,i)*.5+i*.5),n=ue(-7.2,3.1,t);return{pos:e,yaw:ue(.3,.9,i),pitch:n,fov:ue(31,29,i),focus:ue(24,19.5,Dn(.2,.8,i)),ap:20,max:15}}},{name:"vacant",t0:5.2,t1:10,hand:.6,look:{f0:.07,rip:1,rain:1.1,exp:1.06,black:.0048},cam(i){let t=Dn(.12,.95,i);return{pos:kf([.35,1,3.9],[.2,1.25,2.6],i),yaw:ue(-1.5,.6,i),pitch:ue(57,19,t),fov:ue(56,50,i),roll:ue(-3.5,0,t),focus:ue(9,22,i),ap:9,max:5}}},{name:"eclipse",t0:10,t1:14.8,hand:.45,look:{f0:.06,rip:1,rain:.56,exp:1.1,black:.015},cam(i){return{pos:[ue(-.62,.52,i),ue(.93,.98,i),ue(-8.15,-8.45,i)],look:[ue(-.12,.05,i),1.66,il[2]],fov:ue(20.5,19,i),focus:4.7,ap:105,max:26}}},{name:"last light",t0:14.8,t1:20,hand:.25,look:{f0:.13,rip:.8,rain:.8,exp:1.14,steam:.34,fog:.82,black:.0062},cam(i){let t=Dn(-.1,1.06,i)*.82+i*.18;return{pos:[ue(-.22,-.36,t),ue(2,7.2,t**1.15),ue(-5,10.6,t)],yaw:ue(-.2,.7,t),pitch:ue(-1.4,-6,t),fov:ue(34,37,t),focus:ue(8.2,20,t),ap:18,max:9,black:ue(.0045,.0115,t)}}}];function nu(i){for(let t=0;t<nl.length;t++)if(i<nl[t].t1)return t;return nl.length-1}var Fr=Math.PI/180;function iu(i,t,e=nu(t)){let n=nl[e],s=(t-n.t0)/(n.t1-n.t0),r=n.cam(s,t-n.t0),a=n.hand,o=t*.9+e*40,u=(Mn(o*.55,1)*.7+Mn(o*1.7,2)*.3)*.02*a,c=(Mn(o*.62,3)*.7+Mn(o*1.9,4)*.3)*.016*a,l=(Mn(o*.5,5)+.35*Mn(o*2.1,6))*.24*a,f=(Mn(o*.57,7)+.35*Mn(o*2.3,8))*.2*a,h=Mn(o*.4,9)*.25*a;i.position.set(r.pos[0]+u,r.pos[1]+c,r.pos[2]);let d=r.yaw||0,p=r.pitch||0;if(r.look){let m=r.look[0]-r.pos[0],g=r.look[1]-r.pos[1],_=r.look[2]-r.pos[2];d=Math.atan2(-m,-_)/Fr,p=Math.atan2(g,Math.hypot(m,_))/Fr}let x=r.fov/35;return i.rotation.set((p+f*x)*Fr,(d+l*x)*Fr,((r.roll||0)+h)*Fr,"YXZ"),i.fov=r.fov,i.near=.08,i.far=700,i.updateProjectionMatrix(),i.updateMatrixWorld(!0),{i:e,u:s,t:t-n.t0,shot:n,...r}}var su=new URL("./assets/",import.meta.url);async function sl(i){let t=await fetch(new URL(i,su));if(!t.ok)throw new Error(i+" "+t.status);let e=await createImageBitmap(await t.blob(),{colorSpaceConversion:"none",premultiplyAlpha:"none"}),n=document.createElement("canvas");n.width=e.width,n.height=e.height;let s=n.getContext("2d",{willReadFrequently:!0});s.drawImage(e,0,0);let r=s.getImageData(0,0,n.width,n.height);return e.close(),{w:n.width,h:n.height,data:new Uint8Array(r.data.buffer)}}async function ru(i,t){let e=await sl(i),n=e.h/e.w,s=new Ki(e.data,e.w,e.w,n),r=e.w*4,a=new Uint8Array(r);for(let o=0;o<n;o++)for(let u=0;u<e.w/2;u++){let c=(o*e.w+u)*r,l=(o*e.w+e.w-1-u)*r;a.set(e.data.subarray(c,c+r)),e.data.copyWithin(c,l,l+r),e.data.set(a,l)}return s.format=an,s.wrapS=s.wrapT=pi,s.minFilter=Ke,s.magFilter=me,s.generateMipmaps=!0,s.anisotropy=t,s.needsUpdate=!0,s}async function au(i,{srgb:t=!1,repeat:e=!1,aniso:n=1}={}){let s=await sl(i),r=s.w*4,a=new Uint8Array(s.data.length);for(let u=0;u<s.h;u++)a.set(s.data.subarray(u*r,(u+1)*r),(s.h-1-u)*r);let o=new ji(a,s.w,s.h);return o.colorSpace=t?We:yn,o.wrapS=o.wrapT=e?pi:He,o.minFilter=Ke,o.magFilter=me,o.generateMipmaps=!0,o.anisotropy=n,o.needsUpdate=!0,o}var Hf=async i=>(await fetch(new URL(i,su))).json();async function Vf(i){let t=await fetch(new URL(i,su));if(!t.ok)throw new Error(i+" "+t.status);return new Uint8Array(await t.arrayBuffer())}var Ei={nx:36,ny:80,nz:200,cols:25,min:[-3.5,0,-36],size:[7,17,50],lo:-9,range:15,pad:2};async function Gf(){let{nx:i,ny:t,nz:e,cols:n,pad:s}=Ei,r=await sl("light.webp"),a=i+s*2,o=t+s*2,u=Math.ceil(e/n),c=[];for(let m=0;m<4;m++){let g=new Uint8Array(i*t*e*4);for(let S=0;S<e;S++)for(let y=0;y<t;y++){let E=S%n*a+s,v=(((m*u+Math.floor(S/n))*o+s+y)*r.w+E)*4;g.set(r.data.subarray(v,v+i*4),(S*t+y)*i*4)}let _=new mi(g,i,t,e);_.minFilter=_.magFilter=me,_.wrapS=_.wrapT=_.wrapR=He,_.unpackAlignment=1,_.needsUpdate=!0,c.push(_)}[zt.uV0.value,zt.uV1.value,zt.uV2.value,zt.uV3.value]=c;let l=i*t*e,f=new Uint8Array(l*4),[,h,d,p]=c.map(m=>m.image.data);for(let m=0;m<l*4;m+=4)f[m]=h[m]+h[m+1]*2+h[m+2]>>2,f[m+1]=d[m]+d[m+1]*2+d[m+2]>>2,f[m+2]=p[m]+p[m+1]*2+p[m+2]>>2,f[m+3]=255;let x=new mi(f,i,t,e);return x.minFilter=x.magFilter=me,x.wrapS=x.wrapT=x.wrapR=He,x.needsUpdate=!0,zt.uVF.value=x,zt.uVMin.value.set(...Ei.min),zt.uVInv.value.set(1/Ei.size[0],1/Ei.size[1],1/Ei.size[2]),zt.uVLog.value.set(Ei.lo,Ei.range),c}function Wf(i,t,e){let n=zt.uV0.value.image,{nx:s,ny:r,nz:a,min:o,size:u,lo:c,range:l}=Ei,f=(d,p)=>Math.max(0,Math.min(p-1,Math.floor(d*p))),h=((f((e-o[2])/u[2],a)*r+f((t-o[1])/u[1],r))*s+f((i-o[0])/u[0],s))*4;return[0,1,2].map(d=>2**(n.data[h+d]/255*l+c))}var ou=new he;ou.setAttribute("position",new ne([-1,-1,0,3,-1,0,-1,3,0],3));var Bv=new is,qf=new un,lu=new Kt(ou);lu.frustumCulled=!1;qf.add(lu);var zv="out vec2 vUv; void main(){ vUv = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }",cu=new Set;function Ae(i,t={},e={},n={}){let s=new ae({glslVersion:Ce,vertexShader:zv,uniforms:t,defines:e,depthTest:!1,depthWrite:!1,toneMapped:!1,...n,fragmentShader:`precision highp float; precision highp sampler3D; in vec2 vUv; layout(location = 0) out vec4 o;
${i}`});return s.u=s.uniforms,cu.add(s),s}function ge(i,t,e=null,n=!1){lu.material=t,i.setRenderTarget(e),n&&i.clear(),i.render(qf,Bv)}function Xf(){let i=new un;for(let t of cu){let e=new Kt(ou,t);e.frustumCulled=!1,i.add(e)}return i}var Yf=()=>cu.clear();function ye(i,t,e={}){let n=new qe(Math.max(1,Math.round(i)),Math.max(1,Math.round(t)),{type:e.type??Xe,format:e.format??an,minFilter:e.min??me,magFilter:e.mag??me,depthBuffer:!!e.depth,samples:e.samples||0,generateMipmaps:!!e.mips,colorSpace:yn,wrapS:e.wrap??He,wrapT:e.wrap??He});return e.depth==="tex"&&(n.depthTexture=new sn(n.width,n.height),n.depthTexture.type=rn,n.depthTexture.format=Pn,n.depthTexture.minFilter=n.depthTexture.magFilter=le),n}var kv=`
uniform float uTime;
${_e}
const float TILE = 2.2, N = 5.;
void main(){
  vec2 s = vec2(0.); float h = 0.;
  for (int l = 0; l < LAYERS; l++) {
    vec2 g = vUv*N + float(l)*vec2(.37, .71), id0 = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = id0 + vec2(i, j), w = mod(id, N);
      float per = 1.05 + .3*float(l), ph = hash12(w + float(l)*17.3), tt = uTime/per + ph, cyc = floor(tt), age = fract(tt)*per;
      vec2 rnd = hash22(w*1.7 + cyc*7.31 + float(l)*31.7);
      vec2 d = (g - id - .5 - (rnd - .5)*.95)*TILE/N; float r = length(d);
      float big = .45 + .9*hash12(w + cyc*3.1);
      float x = r - .27*age, wd = .010 + .022*age, k = 6.2832/(.016 + .020*age);
      float e = exp(-x*x/(wd*wd))*exp(-age*4.2)*smoothstep(0., .025, age)*big;
      s += d/max(r, 1e-3)*cos(x*k)*e;
      h += exp(-r*r/.00006)*smoothstep(.06, 0., age)*big; // the impact itself
    }
  }
  o = vec4(s*.27, h, 1.);
}`,Hv=`
uniform sampler2D uNoise;
float dip(vec2 p, vec2 c, vec2 r){ vec2 q = (p - c)/r; return exp(-dot(q, q)); }
float waterLevel(vec2 p){ // > 0 under water
  float n = (texture(uNoise, p*.105 + .13).b - .5)*.95 + (texture(uNoise, p*.31 + .4).g - .5)*.42;
  float h = n + .10*abs(p.x + .2) - .02;
  h -= .62*dip(p, vec2(.35, 4.1), vec2(1.55, 1.7)) + .42*dip(p, vec2(-.7, .2), vec2(.9, 1.9)) + .36*dip(p, vec2(.5, -4.6), vec2(.8, 2.2));
  h -= .44*dip(p, vec2(-.1, -10.2), vec2(1.1, 2.4)) + .36*dip(p, vec2(.6, -17.), vec2(1., 2.6)) + .3*dip(p, vec2(-1.2, -7.), vec2(.7, 1.3)) + .3*dip(p, vec2(-.3, 9.5), vec2(1.4, 1.5));
  return -.10 - h;
}`,Vv="out vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }",Gv=`
precision highp float; precision highp sampler2DArray; precision highp sampler3D;
in vec3 vP; layout(location = 0) out vec4 o;
uniform sampler2DArray uTexA, uTexN; uniform sampler2D uRefl, uRip;
uniform mat4 uReflVP; uniform vec3 uReflCam; uniform vec3 uReflRes; // w, h, radians per pixel
uniform float uTime, uRipK, uF0;
${_e}${Yn}${Si}${on}${bn}${Hv}
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec2 slopeOf(vec3 t, float k){ vec2 n = t.xy*2. - 1.; return n/sqrt(max(1. - dot(n, n), .08))*k; }
void main(){
  vec2 p = vP.xz; vec3 toC = cameraPosition - vP; float D = length(toC); vec3 V = toC/D;
  float wl = waterLevel(p);
  // materials: asphalt, concrete gutter along the walls, a manhole
  float gut = smoothstep(2.30, 2.34, abs(p.x) + .02*(texture(uNoise, p*.9).g - .5));
  vec3 a0 = texture(uTexA, vec3(p*.62, 8.)).rgb, n0 = texture(uTexN, vec3(p*.62, 8.)).rgb;
  vec3 a1 = texture(uTexA, vec3(p.yx*.5, 3.)).rgb, n1 = texture(uTexN, vec3(p.yx*.5, 3.)).rgb;
  vec3 a2 = texture(uTexA, vec3(p*.17 + .3, 8.)).rgb;
  vec3 alb = mix(a0*.115, a1*.17, gut)*(.7 + .6*a2.g);
  vec2 sl = mix(slopeOf(n0, .95), slopeOf(n1, .5).yx, gut); sl.y = -sl.y;
  float rough = mix(.155, .12, gut);
  float metal = 0.;
  // repair patch: smoother, newer bitumen
  vec2 pq = abs(p - vec2(-1.25, 2.6)) - vec2(.55, 1.5); float patchy = 1. - smoothstep(-.01, .01, max(pq.x, pq.y) + .03*(texture(uNoise, p*1.3).g - .5));
  alb *= mix(1., .55, patchy); sl *= mix(1., .55, patchy);
  // manhole cover
  vec2 mc = p - vec2(-1.25, -2.9); float mr = length(mc);
  if (mr < .40) {
    float rim = smoothstep(.325, .335, mr); vec2 g = fract(mc*14.) - .5; float stud = smoothstep(.34, .2, max(abs(g.x), abs(g.y)))*(1. - rim);
    alb = vec3(.05, .048, .045); metal = .55*(1. - smoothstep(.385, .40, mr)); rough = .09;
    sl = g*stud*(1. - stud)*3.2 + mc/max(mr, .01)*(smoothstep(.315, .325, mr) - smoothstep(.335, .345, mr))*.5; wl = mix(wl, -.02, .8);
  }
  // expansion joints and the drain line
  float dl = abs(p.x - 2.32*sign(p.x)); alb *= 1. - .6*smoothstep(.02, .0, dl)*gut;

  float pud = smoothstep(-.035, .035, wl), film = smoothstep(-.34, .02, wl);
  float edge = pud*(1. - pud)*4.;
  float fw = length(fwidth(p));                       // texture detail we can no longer resolve turns into roughness
  float res = 1. - smoothstep(.002, .02, fw);
  float sigma = exp(mix(log(rough*mix(1.30, .50, film)), log(.0030), pud));
  vec2 bump = sl*mix(.62, .22, film)*(1. - pud);
  sigma = sqrt(sigma*sigma + .018*(1. - pud)*(1. - pud)*(1. - res)*mix(1., .35, film));
  // rain rings
  vec3 r1 = texture(uRip, p/2.2).rgb, r2 = texture(uRip, mat2(.8, .6, -.6, .8)*p/2.95 + .37).rgb;
  vec2 rip = (r1.xy + mat2(.8, -.6, .6, .8)*r2.xy*.5)*uRipK;
  float ripA = mix(.06*film, .55, pud);
  bump += rip*ripA + edge*.05*vec2(dFdx(wl), dFdy(wl))/max(fw, 1e-4);
  sigma = sqrt(sigma*sigma + .0004*ripA*uRipK*smoothstep(.006, .03, fw));

  // reflected fan
  vec2 vh = normalize(V.xz + 1e-5), pe = vec2(-vh.y, vh.x);
  vec4 c0 = uReflVP*vec4(vP, 1.); vec2 u0 = c0.xy/c0.w*.5 + .5;
  float Dv = distance(vP, uReflCam);
  float far = max(textureLod(uRefl, u0, mix(4., 1.5, pud)).a - Dv, .02);
  float jit = ign(gl_FragCoord.xy) - .5;
  float att = far/(far + D);
  float stepA = 3.4/float(TAPS);
  float minor = 2.*sigma*max(V.y, .04)*att/uReflRes.z, major = 2.*sigma*stepA*att/uReflRes.z;
  float lod = clamp(log2(max(max(minor*1.1, major*.62), 1.)), 0., 7.);
  vec3 refl = vec3(0.); float ws = 0.;
  for (int i = 0; i < TAPS; i++) {
    float g = (float(i) + .5 + jit*.9)*stepA - 1.7, w = exp(-.5*g*g*1.25);
    vec2 s = bump + vh*sigma*g + pe*sigma*(fract(float(i)*.618 + jit) - .5)*.7;
    vec3 N = normalize(vec3(-s.x, 1., -s.y)); float nv = max(dot(N, V), .015);
    vec3 R = reflect(-V, N); R.y = max(abs(R.y), .004);
    vec4 h = uReflVP*vec4(vP + R*far, 1.); vec2 uv = h.xy/h.w*.5 + .5;
    vec3 c = min(textureLod(uRefl, clamp(uv, .002, .998), lod).rgb, vec3(16.));
    float F = mix(uF0, .5, metal) + mix(1. - uF0, .5, metal)*pow(max(1. - nv, 0.), 3.6); // a little more than water alone, oily street film
    refl += c*F*w; ws += w;
  }
  refl /= ws;
  // under trees of signs the film of water never closes completely
  refl *= mix(mix(.62, .95, film), 1., pud);

  Vol v = volFetch(vP + vec3(0., .1, 0.));
  vec3 N0 = normalize(vec3(-bump.x, 1., -bump.y));
  vec3 E = volIrradiance(v, N0) + pointDiffuse(vP, N0);
  vec3 sd = uSpotP - vP; float s2 = dot(sd, sd); vec3 sL = sd*inversesqrt(s2); vec3 spot = vec3(0.);
  if (uSpotC.x > 0.) { float c = spotCone(vP); if (c > 0.) { spot = uSpotC*c*spotVis(vP + vec3(0., .03, 0.))/(s2 + 1.); E += spot*max(dot(N0, sL), 0.)*1.3; } }
  alb *= mix(1., .55, film)*mix(1., .5, pud);
  vec3 col = alb*E*.3183 + refl;
  if (uSpotC.x > 0.) { vec3 hv = normalize(sL + V); float nh = max(dot(N0, hv), 0.), a2 = .02 + sigma*sigma*2., dd = nh*nh*(a2 - 1.) + 1.; col += spot*min(a2/(3.1416*dd*dd), 8.)*.045; }
  col += v.A*.25*(r1.z + r2.z)*.35*ripA*uRipK; // tiny crowns of the impacts
  o = finMirror(col, vP, 1./mix(1./D, 1./(D + far), pud*.96));
}`,Wv=`
uniform sampler2D t; uniform mat4 uInv; uniform vec3 uCam; uniform float uTime; uniform vec3 uMoonP;
${_e}${on}
void main(){
  vec4 c = texture(t, vUv); vec4 q = uInv*vec4(vUv*2. - 1., 1., 1.); vec3 rd = normalize(q.xyz/q.w - uCam);
  if (rd.y <= .0005) { o = c; return; }
  float t0 = -uCam.y/rd.y, t1 = min(c.a, 90.); vec3 acc = vec3(0.); float T = 1.;
  if (t1 > t0) {
    float j = ign(gl_FragCoord.xy);
    for (int i = 0; i < 9; i++) { float a = (float(i) + j)/9.; float s = t0 + (t1 - t0)*a*a, ds = (t1 - t0)*2.*a/9.; vec3 p = uCam + rd*s; float d = FOGD*(1. + 1.1*exp(-p.y*.9)); acc += T*volFluence(volUvw(p))*vec3(.74, .98, 1.02)*.0796*d*ds; T *= exp(-d*ds); }
  }
  vec3 md = normalize(uMoonP - uCam); float ca = max(dot(rd, md), 0.);
  acc += vec3(1., .95, .82)*(pow(ca, 140.)*.055 + pow(ca, 18.)*.012)*(1. - T);
  o = vec4(c.rgb*T + acc, c.a);
}`,rl=class{constructor(t){this.o=t,this.ripMat=Ae(kv,{uTime:zt.uTime},{LAYERS:t.rippleLayers}),this.ripRT=ye(t.ripple,t.ripple,{type:Xe,mips:!0,min:Ke,wrap:pi}),this.ripRT.texture.anisotropy=t.aniso,this.cam=new De,this.fog=Ae(Wv,{...ze(),t:{value:null},uInv:{value:new Dt},uCam:{value:new k},uMoonP:{value:new k}},{FOGD:t.fog.toFixed(5)}),this.mat=new ae({glslVersion:Ce,vertexShader:Vv,fragmentShader:Gv,defines:{TAPS:t.taps},uniforms:ze({uRefl:{value:null},uRip:{value:this.ripRT.texture},uReflVP:{value:new Dt},uReflCam:{value:new k},uReflRes:{value:new k},uRipK:{value:1},uF0:{value:.035}})});let e=new Wn(6.02,50,1,1);e.rotateX(-Math.PI/2),e.translate(0,0,-5),this.mesh=new Kt(e,this.mat),this.mesh.frustumCulled=!1}resize(t,e){this.w=Math.round(t),this.h=Math.round(e),this.raw?.dispose(),this.rt?.dispose(),this.raw=ye(t,e,{depth:!0}),this.rt=ye(t,e,{mips:!0,min:Ke}),this.mat.uniforms.uRefl.value=this.rt.texture,this.fog.u.t.value=this.raw.texture}render(t,e,n,s){ge(t,this.ripMat,this.ripRT);let r=this.cam,a=n.matrixWorld.elements,o=new k(-a[8],-a[9],-a[10]),u=new k(a[4],a[5],a[6]);r.position.set(n.position.x,-n.position.y,n.position.z),r.up.set(u.x,-u.y,u.z),r.lookAt(r.position.x+o.x,r.position.y-o.y,r.position.z+o.z),r.fov=n.fov*1.14,r.aspect=n.aspect,r.near=Math.max(.05,n.position.y*.7),r.far=n.far,r.updateProjectionMatrix(),r.updateMatrixWorld(!0),r.layers.mask=0,r.layers.enable(s),zt.uLin.value=1,t.setRenderTarget(this.raw),t.setClearColor(0,1),t.clear(),t.render(e,r),zt.uLin.value=0;let c=this.mat.uniforms.uReflVP.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);this.mat.uniforms.uReflCam.value.copy(r.position),this.mat.uniforms.uReflRes.value.set(this.w,this.h,2*Math.tan(r.fov*Math.PI/360)/this.h),this.fog.u.uInv.value.copy(c).invert(),this.fog.u.uCam.value.copy(r.position),ge(t,this.fog,this.rt)}};var ol="uniform float uNear, uFar; float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }",qv=`
const vec3 AIR = vec3(.68, .97, 1.05);
uniform sampler2D tDepth, uNoise; uniform mat4 uInv; uniform vec3 uCam, uFwd, uMoonP; uniform float uTime, uFog, uMist, uHalo, uSteam;
uniform vec4 uPl[NPLUME]; uniform vec4 uPv[NPLUME];
${ol}${_e}${on}${bn}
float n3(vec3 p){ float z = p.y*6.; float i = floor(z), f = z - i; f = f*f*(3. - 2.*f); vec2 q = p.xz;
  return mix(texture(uNoise, q + hash22(vec2(i, 3.1))).g, texture(uNoise, q + hash22(vec2(i + 1., 3.1))).g, f); }
float plume(vec3 p){
  float d = 0.;
  for (int i = 0; i < NPLUME; i++) {
    vec3 a = uPl[i].xyz, v = uPv[i].xyz - a; float h = clamp(dot(p - a, v)/dot(v, v), -.02, 1.); vec3 c = a + v*h; float r = uPl[i].w*(.55 + 2.6*h);
    vec3 q = p - c; float e = dot(q, q)/(r*r); if (e > 4.) continue;
    float n = n3(vec3(p.x*.20 + float(i)*.3, (p.y - uTime*.62)*.115, p.z*.20)) + .5*n3(vec3(p.x*.5, (p.y - uTime*.85)*.27, p.z*.5 + .3)) - .5*.5;
    d += uPv[i].w*exp(-e*1.9)*smoothstep(.40, .70, n + .10*(1. - h))*(1. - h)*smoothstep(-.02, .05, h)*2.1;
  }
  return d;
}
// Search light: march only the stretch of the view ray that is inside the cone, so a thin beam far
// away is as clean as a near one. Rain makes the air in it denser than plain haze.
vec3 beam(vec3 rd, float tmax, float j){
  if (uSpotC.x <= 0.) return vec3(0.);
  vec3 co = uCam - uSpotP; float c2 = uSpotA.x*uSpotA.x, dv = dot(rd, uSpotD), cv = dot(co, uSpotD);
  float a = dv*dv - c2, b = dv*cv - dot(rd, co)*c2, c = cv*cv - dot(co, co)*c2, h = b*b - a*c; if (h < 0.) return vec3(0.);
  h = sqrt(h); float t0 = (-b - h)/a, t1 = (-b + h)/a; if (t0 > t1) { float s = t0; t0 = t1; t1 = s; }
  float lim = 22.;
  if (a > 0.) { // looking along the beam: the valid part is outside the roots
    if (cv + dv*(t1 + .01) > 0.) { t0 = t1; t1 = tmax; } else { t1 = t0; t0 = 0.; }
  }
  if (cv + dv*(t0 + t1)*.5 < 0.) return vec3(0.);
  t0 = max(t0, .05); t1 = min(t1, tmax); if (t1 <= t0) return vec3(0.);
  vec3 s = vec3(0.); float ds = (t1 - t0)/float(BEAM);
  for (int i = 0; i < BEAM; i++) {
    float t = t0 + (float(i) + j)*ds; vec3 p = uCam + rd*t, sd = p - uSpotP; float s2 = dot(sd, sd); if (s2 > lim*lim || s2 < .02) continue;
    float mu = dot(sd, rd)/sqrt(s2), n = .55 + .9*texture(uNoise, vec2(p.x + p.z*.7, p.y*.35 + uTime*1.1)*.23).r;
    s += uSpotC*spotCone(p)*spotVis(p)/(s2 + .6)*n*(.30 + .70*pow(.5 - .5*mu, 2.) + 1.1*pow(max(-mu, 0.), 6.))*exp(-t*uFog*.8);
  }
  return s*ds*uFog*.105;
}
void main(){
  float z = texture(tDepth, vUv).r; vec4 q = uInv*vec4(vUv*2. - 1., 1., 1.); vec3 rd = normalize(q.xyz/q.w - uCam);
  float cz = dot(rd, uFwd), dist = min(linZ(z)/cz, 240.), L = min(dist, 62.);
  float j = ign(gl_FragCoord.xy);
  vec3 acc = vec3(0.); float T = 1.;
  for (int i = 0; i < STEPS; i++) {
    float a = (float(i) + j)/float(STEPS), s = L*(.25*a + .75*a*a), ds = L*(.25 + 1.5*a)/float(STEPS);
    vec3 p = uCam + rd*s; vec3 uvw = volUvw(p);
    vec3 A = volFluence(uvw) + uAmb*4.;
    vec3 f3 = volFlux(uvw);
    float fwdS = clamp(1. + 2.1*dot(f3, rd), .12, 3.2);              // g ~ 0.7, haze glows when a light is behind it
    float n = texture(uNoise, p.xz*.055 + vec2(uTime*.006, uTime*.011)).g + texture(uNoise, vec2(p.x + p.z, p.y*1.6)*.071 - uTime*.009).b;
    float d = uFog*(.35 + 1.3*smoothstep(.55, 1.45, n))*(.30 + .70*exp(-max(p.y - 4., 0.)*.055));
    d += uMist*exp(-p.y*1.6)*smoothstep(.7, 1.3, n);
    float st = plume(p)*uSteam*smoothstep(1.2, 3.6, s); vec3 Ls = A*fwdS*.0796*(1. + 2.2*st/(d + st + 1e-4)) + pointFluence(p)*.0796; d += st;
    float e = exp(-d*ds); acc += T*Ls*AIR*(1. - e); T *= e;
  }
  acc += beam(rd, dist, j);
  // the long way out to the billboard: one analytic slab
  float far = max(dist - L, 0.);
  if (far > 0.) { float d = uFog*.62*(.30 + .70*exp(-max(uCam.y + rd.y*(L + far*.5) - 4., 0.)*.022)); float e = exp(-d*far); vec3 hz = mix(vec3(.013, .0215, .0225), vec3(.006, .0098, .0115), smoothstep(-.02, .6, rd.y)); acc += T*hz*(1. - e); T *= e; }
  // aureole of the false moon in the droplets, grows with the depth of air in front of things
  float ca = max(dot(rd, normalize(uMoonP - uCam)), 0.); float od = 1. - exp(-dist*uFog*1.5);
  float an = acos(min(ca, .99999));
  acc += vec3(1., .955, .83)*uHalo*od*(.085*exp(-max(an - .085, 0.)*15.) + .030*exp(-max(an - .085, 0.)*4.5));
  o = vec4(acc, T);
}`,Xv=`
uniform sampler2D t, tDepth; uniform vec2 px; ${ol}
void main(){
  float z0 = linZ(texture(tDepth, vUv).r); vec4 a = vec4(0.); float w = 0.;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 u = vUv + (vec2(x, y) - 1.5)*px; float z = linZ(texture(tDepth, u).r); float k = exp(-abs(z - z0)/(z0*.06 + .05)); a += texture(t, u)*k; w += k; }
  o = a/max(w, 1e-4);
}`,Yv=`
uniform sampler2D tDepth; uniform vec2 uRes2; uniform vec2 uTan; ${ol}${_e}
vec3 vp(vec2 u){ float z = linZ(texture(tDepth, u).r); return vec3((u*2. - 1.)*uTan*z, -z); }
void main(){
  vec3 P = vp(vUv); float z = -P.z; if (z > 60.) { o = vec4(1.); return; }
  vec2 e = 1./uRes2;
  vec3 r = vp(vUv + vec2(e.x, 0.)), l = vp(vUv - vec2(e.x, 0.)), t = vp(vUv + vec2(0., e.y)), b = vp(vUv - vec2(0., e.y));
  vec3 dx = abs(r.z - P.z) < abs(P.z - l.z) ? r - P : P - l, dy = abs(t.z - P.z) < abs(P.z - b.z) ? t - P : P - b;
  vec3 N = normalize(cross(dx, dy));
  float R = .55, rp = min(R/(z*uTan.y*2.)*uRes2.y, uRes2.y*.16), a0 = ign(gl_FragCoord.xy)*6.2832, s = 0.;
  if (rp < 1.2) { o = vec4(1.); return; }
  for (int i = 0; i < AOS; i++) {
    float k = (float(i) + .5)/float(AOS), an = a0 + float(i)*2.39996; vec2 u = vUv + vec2(cos(an), sin(an))*sqrt(k)*rp*e;
    vec3 v = vp(u) - P; float d2 = dot(v, v); float c = max(dot(v, N) - .012*z*.12 - .008, 0.)/(sqrt(d2) + 1e-4);
    s += c*max(0., 1. - d2/(R*R));
  }
  o = vec4(clamp(1. - 2.5*s/float(AOS), 0., 1.));
}`,Zv=`
uniform sampler2D tScene, tDepth, tVol, tAO; uniform vec2 pxH; uniform vec4 uDof; uniform mat4 uInv; uniform vec3 uCam, uFwd; uniform float uTime, uRain;
${ol}${Yn}${_e}${on}
uniform sampler2D uNoise;
float coc(float z){ float c = uDof.x*(1./uDof.y - 1./max(z, .05)); return clamp(c, -uDof.z, uDof.z); }
void main(){
  float zr = texture(tDepth, vUv).r, z = linZ(zr);
  // bilateral upsample of the half-res air
  vec4 v = vec4(0.); float ao = 0., w = 0.;
  vec2 b = vUv/pxH - .5, f = fract(b); b = (floor(b) + .5)*pxH;
  for (int i = 0; i < 4; i++) { vec2 o2 = vec2(i & 1, i >> 1), u = b + o2*pxH; float zz = linZ(texture(tDepth, u).r); vec2 g = mix(1. - f, f, o2); float k = (g.x*g.y + .01)/(1e-3 + abs(zz - z)/z); v += texture(tVol, u)*k; ao += texture(tAO, u).r*k; w += k; }
  v /= w; ao /= w;
  vec4 sc = texture(tScene, vUv); vec3 c = dec(sc.rgb); float zo = sc.a < .985 ? 12.*(.97/max(sc.a, .02) - 1.) : z;
  float l = dot(c, vec3(.3, .6, .1)); c *= mix(ao, 1., smoothstep(.06, .6, l));
  c = c*v.a + v.rgb;
  // distant rain: three sheets of streaks, visible only where the air is lit
  vec4 q = uInv*vec4(vUv*2. - 1., 1., 1.); vec3 rd = normalize(q.xyz/q.w - uCam); float dist = z/dot(rd, uFwd);
  #if SHEETS > 0
  vec3 add = vec3(0.);
  for (int i = 0; i < SHEETS; i++) {
    float s = 9. + 8.5*float(i); if (dist < s) break; vec3 p = uCam + rd*s; if (abs(p.x) > 3.) continue;
    vec2 r = vec2((p.x + p.y*.05)*(5.2 - float(i)*.9) + float(i)*3.7 + p.z*.3, p.y*.085 + uTime*(1.02 - .1*float(i)) + float(i)*.37);
    float n = texture(uNoise, r*vec2(.5, 1.)).r, m = smoothstep(.60, .86, n);
    add += volFluence(volUvw(p))*m*.0135*exp(-s*.02);
  }
  c += add*uRain;
  #endif
  o = vec4(max(c, 0.), coc(zo));
}`,al=class{constructor(t,e){this.o=t;let n=e.map(r=>new Jt(...r.p,r.r)),s=e.map(r=>new Jt(...r.v,r.k));this.cu={tDepth:{value:null},uNear:{value:.08},uFar:{value:700},uInv:{value:new Dt},uCam:{value:new k},uFwd:{value:new k},uMoonP:{value:new k(Pe.x,Pe.y,Pe.z)}},this.look={uFog:{value:.011},uMist:{value:.03},uHalo:{value:1},uRain:{value:1},uSteam:{value:1}},this.march=Ae(qv,{...ze(),...this.cu,...this.look,uPl:{value:n},uPv:{value:s}},{STEPS:t.steps,NPLUME:e.length,BEAM:t.beam}),this.blur=Ae(Xv,{...this.cu,t:{value:null},px:{value:new Pt}}),this.ao=Ae(Yv,{...this.cu,uRes2:{value:new Pt},uTan:{value:new Pt}},{AOS:t.ao||1}),this.comp=Ae(Zv,{...ze(),...this.cu,...this.look,tScene:{value:null},tVol:{value:null},tAO:{value:null},pxH:{value:new Pt},uDof:{value:new Jt(0,10,0,0)}},{SHEETS:t.sheets})}resize(t,e){let n=this.o.volScale;this.w=Math.round(t*n),this.h=Math.round(e*n);for(let s of["a","b","c","d"])this[s]?.dispose();this.a=ye(this.w,this.h),this.b=ye(this.w,this.h),this.c=ye(this.w,this.h,{type:je}),this.d=ye(this.w,this.h,{type:je}),this.blur.u.px.value.set(1/this.w,1/this.h),this.comp.u.pxH.value.set(1/this.w,1/this.h),this.ao.u.uRes2.value.set(this.w,this.h)}setCamera(t,e){let n=this.cu;n.tDepth.value=e,n.uNear.value=t.near,n.uFar.value=t.far,n.uInv.value.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse).invert(),n.uCam.value.copy(t.position),t.getWorldDirection(n.uFwd.value);let s=Math.tan(t.fov*Math.PI/360);this.ao.u.uTan.value.set(s*t.aspect,s)}render(t,e,n){ge(t,this.march,this.a),this.blur.u.t.value=this.a.texture,ge(t,this.blur,this.b),this.o.ao?(ge(t,this.ao,this.c),this.blur.u.t.value=this.c.texture,ge(t,this.blur,this.d)):(t.setRenderTarget(this.d),t.setClearColor(16777215,1),t.clear(),t.setClearColor(0,1)),this.comp.u.tScene.value=e,this.comp.u.tVol.value=this.b.texture,this.comp.u.tAO.value=this.d.texture,ge(t,this.comp,n)}};var Zn=()=>({value:new Pt}),$v=`
uniform sampler2D t; uniform vec2 px; uniform float k;
void main(){
  vec4 a = texture(t, vUv + px*vec2(-.5, -.5)), b = texture(t, vUv + px*vec2(.5, -.5)), c = texture(t, vUv + px*vec2(-.5, .5)), d = texture(t, vUv + px*vec2(.5, .5));
  // Karis weights keep single hot pixels from turning into flickering discs
  vec4 w = 1./(1. + vec4(max(a.r, max(a.g, a.b)), max(b.r, max(b.g, b.b)), max(c.r, max(c.g, c.b)), max(d.r, max(d.g, d.b)))*.12);
  vec3 s = (a.rgb*w.x + b.rgb*w.y + c.rgb*w.z + d.rgb*w.w)/(w.x + w.y + w.z + w.w);
  float n = min(min(a.a, b.a), min(c.a, d.a)), f = max(max(a.a, b.a), max(c.a, d.a));
  o = vec4(s, (n < 0. ? n : f)*k);
}`,Jv="uniform sampler2D t; uniform vec2 px; void main(){ float m = 0.; for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) m = max(m, -textureLod(t, vUv + (vec2(x, y) - 1.5)*px, 0.).a); o = vec4(0., 0., 0., -m); }",Kv="uniform sampler2D t; uniform vec2 px; void main(){ float m = 0.; for (int y = -2; y <= 3; y++) for (int x = -2; x <= 3; x++) m = max(m, -textureLod(t, vUv + (vec2(x, y) - .5)*px, 0.).a); o = vec4(m); }",jv=`
uniform sampler2D t, tTile; uniform vec2 px; ${_e}
void main(){
  vec4 c0 = textureLod(t, vUv, 0.); float nearR = textureLod(tTile, vUv, 0.).r, R = max(abs(c0.a), nearR);
  if (R < .75) { o = vec4(c0.rgb, 0.); return; }
  vec3 s = c0.rgb; float w = 1., nearW = 0.; float a0 = ign(gl_FragCoord.xy)*6.2832*.35;
  for (int i = 0; i < TAPS; i++) {
    float r = sqrt((float(i) + .6)/float(TAPS))*R, an = float(i)*2.3999632 + a0;
    vec4 q = textureLod(t, vUv + vec2(cos(an)*.94, sin(an))*r*px, 0.);
    float cs = q.a > c0.a ? min(abs(q.a), abs(c0.a)*1.6 + .4) : abs(q.a);   // the background never spills over a sharper subject
    float m = smoothstep(r - 1., r + 1., cs + .35);
    s += mix(s/w, q.rgb, m); w += 1.;
    if (q.a < -1. && q.a < c0.a - .8) nearW += m;
  }
  o = vec4(s/w, clamp(nearW/float(TAPS)*1.7, 0., 1.));
}`,Qv=`
uniform sampler2D t, tC; uniform vec2 px;
void main(){
  float c = abs(textureLod(tC, vUv, 0.).a), k = clamp(c*.16, 0., 1.5); vec4 a = textureLod(t, vUv, 0.); if (k < .15) { o = a; return; }
  vec4 s = a*2.; float w = 2.;
  for (int i = 0; i < 8; i++) { float an = float(i)*.7854 + .39; vec2 d = vec2(cos(an), sin(an))*px*k*(i % 2 == 0 ? 1.1 : .8); s += textureLod(t, vUv + d, 0.); w += 1.; }
  o = s/w;
}`,t_=`
uniform sampler2D t, tB; uniform float k;
void main(){ vec4 a = texture(t, vUv), b = texture(tB, vUv); float c = abs(a.a)*k; o = vec4(mix(a.rgb, b.rgb, max(smoothstep(.55, 1.9, c), b.a)), 1.); }`,e_=`
uniform sampler2D t, tDepth, tVel; uniform mat4 uReproj; uniform float uShutter, uNear, uFar; uniform vec2 uRes; ${_e}
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
void main(){
  float d = texture(tDepth, vUv).r; vec4 q = uReproj*vec4(vUv*2. - 1., d*2. - 1., 1.); vec2 v = (vUv - (q.xy/q.w*.5 + .5))*uShutter;
  vec4 ob = texture(tVel, vUv); v = mix(v, ob.xy, ob.a);
  float l = length(v*uRes); if (l < .7) { o = texture(t, vUv); return; }
  v *= min(1., uRes.y*.05/l); float zc = linZ(d), j = ign(gl_FragCoord.xy) - .5; vec3 s = vec3(0.); float w = 0.;
  for (int i = 0; i < MTAPS; i++) { vec2 u = vUv + v*((float(i) + .5 + j*.9)/float(MTAPS) - .5); float k = step(zc*.93, linZ(texture(tDepth, u).r)) + .02; s += texture(t, u).rgb*k; w += k; }
  o = vec4(s/w, 1.);
}`,n_=`
uniform sampler2D t; uniform vec2 px; uniform float karis;
vec3 T(vec2 d){ return textureLod(t, vUv + d*px, 0.).rgb; }
float K(vec3 c){ return 1./(1. + karis*max(c.r, max(c.g, c.b))); }
void main(){
  vec3 a = T(vec2(-2, 2)), b = T(vec2(0, 2)), c = T(vec2(2, 2)), d = T(vec2(-2, 0)), e = T(vec2(0)), f = T(vec2(2, 0)), g = T(vec2(-2, -2)), h = T(vec2(0, -2)), i = T(vec2(2, -2));
  vec3 j = T(vec2(-1, 1)), k = T(vec2(1, 1)), l = T(vec2(-1, -1)), m = T(vec2(1, -1));
  vec3 q0 = (j + k + l + m)*.25, q1 = (a + b + d + e)*.25, q2 = (b + c + e + f)*.25, q3 = (d + e + g + h)*.25, q4 = (e + f + h + i)*.25;
  float w0 = .5*K(q0), w1 = .125*K(q1), w2 = .125*K(q2), w3 = .125*K(q3), w4 = .125*K(q4);
  o = vec4((q0*w0 + q1*w1 + q2*w2 + q3*w3 + q4*w4)/(w0 + w1 + w2 + w3 + w4), 1.);
}`,i_=`
uniform sampler2D t, tD; uniform vec2 px; uniform float k, r;
void main(){
  vec3 s = textureLod(t, vUv, 0.).rgb*4.; vec2 e = px*r;
  s += (textureLod(t, vUv + vec2(e.x, 0.), 0.).rgb + textureLod(t, vUv - vec2(e.x, 0.), 0.).rgb + textureLod(t, vUv + vec2(0., e.y), 0.).rgb + textureLod(t, vUv - vec2(0., e.y), 0.).rgb)*2.;
  s += textureLod(t, vUv + e, 0.).rgb + textureLod(t, vUv - e, 0.).rgb + textureLod(t, vUv + vec2(e.x, -e.y), 0.).rgb + textureLod(t, vUv + vec2(-e.x, e.y), 0.).rgb;
  o = vec4(textureLod(tD, vUv, 0.).rgb + s/16.*k, 1.);
}`,s_=`
uniform sampler2D t; uniform vec2 px; uniform float first;
void main(){ vec3 s = vec3(0.); float w = 0.;
  for (int i = -7; i <= 7; i++) { float x = float(i); float g = exp(-x*x*.055); vec3 c = textureLod(t, vUv + vec2(x*px.x, 0.), 0.).rgb; if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.3, 4.5, l)*min(1., 9./max(l, 1e-3)); } s += c*g; w += g; }
  o = vec4(s/w, 1.); }`,r_=`
uniform sampler2D t, tB1, tB2, tS; uniform vec2 uRes; uniform float uTime, uExp, uVig, uGrain, uBlack, uSharp; uniform vec3 uTint; uniform vec2 uCA;
${_e}
vec3 hable(vec3 x){ return ((x*(.15*x + .05) + .004)/(x*(.15*x + .5) + .06)) - .0666667; }
float gn(vec2 p){ return vnoise(p); }
void main(){
  vec2 p = vUv*2. - 1.; float r2 = p.x*p.x*.72 + p.y*p.y*.28;
  vec2 uv = vUv + p*(-.0105*(r2 - .62));                       // a hint of barrel from a wide prime
  vec2 ca = p*r2*uCA.x;
  vec3 c = vec3(texture(t, uv + ca).r, texture(t, uv).g, texture(t, uv - ca).b);
  if (uSharp > .01) { vec2 e = 1./vec2(textureSize(t, 0)); vec3 n = (texture(t, uv + vec2(e.x, 0.)).rgb + texture(t, uv - vec2(e.x, 0.)).rgb + texture(t, uv + vec2(0., e.y)).rgb + texture(t, uv - vec2(0., e.y)).rgb)*.25; vec3 d = c - n; c = max(c + d*uSharp/(1. + 3.*abs(d)), 0.); }
  vec3 b1 = texture(tB1, uv).rgb, b2 = texture(tB2, uv).rgb;
  // soften the corners like an old prime
  c = mix(c, b2, smoothstep(.55, 1.5, r2)*.20);
  c += b1*.060 + b2*.006;
  float hl = dot(b2, vec3(.5, .35, .15)); c += vec3(1., .22, .07)*max(hl - .22, 0.)*.050;   // halation in the red layer
  c += texture(tS, uv).rgb*vec3(.55, .8, 1.)*.055;
  c *= uExp*uTint;
  c *= 1. - uVig*smoothstep(.15, 1.55, r2 + p.y*p.y*.25);
  // print
  float l0 = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, vec3(l0), smoothstep(2.5, 14., l0)*.35);
  c = hable(c*1.9)/hable(vec3(11.2));
  float l = dot(c, vec3(.2126, .7152, .0722));
  c *= mix(vec3(.80, 1.005, 1.20), vec3(1.025, 1., .97), smoothstep(.012, .36, l));   // cool shadows, lamps stay warm
  c = max(c - uBlack, 0.)/(1. - uBlack); c = pow(c, vec3(.93));
  c = mix(c, c*c*(3. - 2.*c), .55);
  float lg = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(lg), c, 1.16), 0.);
  c *= mix(.84, 1., smoothstep(0., .36, lg));
  c = mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1./2.4)) - .055, step(.0031308, c));
  // grain: silver clumps sized to the frame, new pattern every 1/24 s
  float f24 = floor(uTime*24.); vec2 gp = gl_FragCoord.xy*(1080./uRes.y)/1.35 + vec2(hash12(vec2(f24, 2.3)), hash12(vec2(f24, 7.9)))*977.;
  float g = (gn(gp) + gn(gp*1.93 + 17.)*.62 + gn(gp*3.71 + 51.)*.38 - 1.)*1.35, ll = clamp(dot(c, vec3(.3, .6, .1)), 0., 1.);
  c += g*uGrain*mix(.42, 1., 4.*ll*(1. - ll));
  c += (hash12(gl_FragCoord.xy + f24) - .5)/255.;
  o = vec4(clamp(c, 0., 1.), 1.);
}`,ll=class{constructor(t){this.o=t;let e={value:null},n=Zn();this.pre=Ae($v,{t:{value:null},px:Zn(),k:{value:1}}),this.tile=Ae(Jv,{t:{value:null},px:Zn()}),this.tile2=Ae(Kv,{t:{value:null},px:Zn()}),this.gather=Ae(jv,{t:{value:null},tTile:{value:null},px:Zn()},{TAPS:t.dofTaps}),this.fill=Ae(Qv,{t:{value:null},tC:{value:null},px:Zn()}),this.dofc=Ae(t_,{t:{value:null},tB:{value:null},k:{value:1}}),this.mblur=Ae(e_,{t:{value:null},tDepth:{value:null},tVel:{value:null},uReproj:{value:new Dt},uShutter:{value:1},uNear:{value:.08},uFar:{value:700},uRes:Zn()},{MTAPS:t.mbTaps}),this.down=Ae(n_,{t:{value:null},px:Zn(),karis:{value:0}}),this.up=Ae(i_,{t:{value:null},tD:{value:null},px:Zn(),k:{value:1},r:{value:1}}),this.streak=Ae(s_,{t:{value:null},px:Zn(),first:{value:1}}),this.film=Ae(r_,{t:{value:null},tB1:{value:null},tB2:{value:null},tS:{value:null},uRes:Zn(),uTime:{value:0},uExp:{value:1.6},uVig:{value:.34},uGrain:{value:.05},uBlack:{value:.002},uSharp:{value:0},uTint:{value:new k(1,1,1)},uCA:{value:new Pt(.0022,0)}})}resize(t,e){this.w=t,this.h=e;for(let o of Object.keys(this.r||{}))[].concat(this.r[o]).forEach(u=>u.dispose());let n=[Math.round(t/2),Math.round(e/2)],s=this.r={};s.hdr=ye(t,e),s.hdr2=ye(t,e),s.hdr3=ye(t,e),s.ha=ye(...n),s.hb=ye(...n),s.hc=ye(...n),s.vel=ye(n[0],n[1],{min:le,mag:le}),s.t1=ye(n[0]/4,n[1]/4,{min:le,mag:le}),s.t2=ye(n[0]/8,n[1]/8),s.d=[],s.u=[];let r=n[0],a=n[1];for(let o=0;o<this.o.bloomLevels;o++)s.d.push(ye(r,a)),s.u.push(ye(r,a)),r=Math.max(2,Math.round(r/2)),a=Math.max(2,Math.round(a/2));s.s1=ye(s.d[1].width,s.d[1].height),s.s2=ye(s.d[1].width,s.d[1].height)}dof(t,e){let n=this.r,s=this.h/1080;if(e<.5){this.dofc.u.t.value=n.hdr.texture,this.dofc.u.tB.value=n.hdr.texture,this.dofc.u.k.value=0,ge(t,this.dofc,n.hdr2);return}let r=[1/n.ha.width,1/n.ha.height];this.pre.u.t.value=n.hdr.texture,this.pre.u.px.value.set(1/this.w,1/this.h),this.pre.u.k.value=s*.5,ge(t,this.pre,n.ha),this.tile.u.t.value=n.ha.texture,this.tile.u.px.value.set(...r),ge(t,this.tile,n.t1),this.tile2.u.t.value=n.t1.texture,this.tile2.u.px.value.set(1/n.t1.width,1/n.t1.height),ge(t,this.tile2,n.t2),this.gather.u.t.value=n.ha.texture,this.gather.u.tTile.value=n.t2.texture,this.gather.u.px.value.set(...r),ge(t,this.gather,n.hb),this.fill.u.t.value=n.hb.texture,this.fill.u.tC.value=n.ha.texture,this.fill.u.px.value.set(...r),ge(t,this.fill,n.hc),this.dofc.u.t.value=n.hdr.texture,this.dofc.u.tB.value=n.hc.texture,this.dofc.u.k.value=s,ge(t,this.dofc,n.hdr2)}motion(t,e,n,s,r,a){let o=this.r,u=this.mblur.u;u.t.value=o.hdr2.texture,u.tDepth.value=r,u.tVel.value=a,u.uNear.value=e.near,u.uFar.value=e.far,u.uRes.value.set(this.w,this.h),u.uReproj.value.copy(n).invert().premultiply(s),ge(t,this.mblur,o.hdr3),[o.hdr2,o.hdr3]=[o.hdr3,o.hdr2]}copy(t,e,n){this.cp||=Ae("uniform sampler2D t; void main(){ o = texture(t, vUv); }",{t:{value:null}}),this.cp.u.t.value=e.texture,ge(t,this.cp,n)}finish(t,e,n=null){let s=this.r,r=s.d.length,a=this.down.u,o=this.up.u,u=e;for(let d=0;d<r;d++)a.t.value=u.texture,a.px.value.set(1/u.width,1/u.height),a.karis.value=d?0:.5,ge(t,this.down,s.d[d]),u=s.d[d];let c=s.d[r-1];for(let d=r-2;d>=0;d--)o.t.value=c.texture,o.tD.value=s.d[d].texture,o.px.value.set(1/c.width,1/c.height),o.k.value=this.o.spread??.92,o.r.value=1,ge(t,this.up,s.u[d]),c=s.u[d];let l=this.streak.u;l.t.value=s.d[1].texture,l.px.value.set(2.2/s.s1.width,0),l.first.value=1,ge(t,this.streak,s.s1),l.t.value=s.s1.texture,l.px.value.set(9/s.s1.width,0),l.first.value=0,ge(t,this.streak,s.s2);let f=this.film.u;f.t.value=e.texture,f.tB1.value=s.u[0].texture,f.tB2.value=s.d[Math.min(2,r-1)].texture,f.tS.value=s.s2.texture;let h=t.getDrawingBufferSize(new Pt);f.uRes.value.copy(n?new Pt(n.width,n.height):h),f.uSharp.value=Math.min(this.o.msaa?.75:.3,Math.max(0,f.uRes.value.x/e.width-1)*.75),ge(t,this.film,n)}};var uu=`
uniform float uTime, uNear, uFar; uniform vec2 uRes; uniform vec4 uDof; uniform vec3 uFwd; uniform float uShut;
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
float cocPx(float z){ return min(abs(uDof.x*(1./uDof.y - 1./max(z, .05))), uDof.z*1.6)*uRes.y/1080.; }
vec3 lightAt(vec3 p, vec3 rd){
  vec3 q = volUvw(p); vec3 A = volFluence(q);
  vec3 f = volFlux(q);
  vec3 c = A*clamp(.55 + 2.4*dot(f, rd), .18, 3.4) + pointFluence(p)*.9;
  vec3 sd = p - uSpotP; float s2 = dot(sd, sd); if (uSpotC.x > 0.) { float k = spotCone(p); if (k > 0.) c += uSpotC*k*spotVis(p)/(s2 + 1.)*.35; }
  return c*.0796;
}`,Zf=`
precision highp float; in vec2 vQ; in vec3 vC; in float vZ; layout(location = 0) out vec4 o; uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear, uFar;
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
void main(){ float z = linZ(texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r); if (z < vZ) discard; float a = exp(-vQ.x*vQ.x*3.2)*smoothstep(1., .55, abs(vQ.y)); o = vec4(vC*a, 0.); }`,a_=`
precision highp sampler3D; precision highp sampler2DShadow;
out vec2 vQ; out vec3 vC; out float vZ;
uniform vec3 uBox, uOrg; uniform float uAmt; uniform vec4 uShel;
${_e}${on}${bn}${uu}
void main(){
  float id = float(gl_InstanceID); vec3 h = hash31(id*1.371 + .7), h2 = hash31(id*2.113 + 9.1);
  vec3 vel = vec3(-.55 + .5*(h2.x - .5), -(7.2 + 2.6*h2.y), .35*(h2.z - .5));
  vec3 p = mod(h*uBox + vel*uTime - uOrg, uBox) + uOrg;
  vec3 rd = normalize(p - cameraPosition); float z = dot(p - cameraPosition, uFwd);
  vec3 q = p - vel*uShut;
  vec4 a = projectionMatrix*viewMatrix*vec4(p, 1.), b = projectionMatrix*viewMatrix*vec4(q, 1.);
  vQ = position.xy; vZ = z; vC = vec3(0.);
  if (z < .25 || abs(p.x) > 2.96 || a.w < .1 || b.w < .1 || p.y < 0. || (p.y < uShel.y && distance(p.xz, uShel.xz) < uShel.w)) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 sa = a.xy/a.w*uRes*.5, sb = b.xy/b.w*uRes*.5, d = sb - sa; float L = max(length(d), 1e-3); d /= L; vec2 n = vec2(-d.y, d.x);
  float w0 = (.0015 + .0014*h2.z*h2.z)*projectionMatrix[1][1]*uRes.y*.5/z;     // true half width in pixels
  float c = cocPx(z), w = max(w0, .55) + c*.55, e = c*.55;
  vec2 s = mix(sa, sb, position.y*.5 + .5) + d*(position.y)*e + n*position.x*w;
  float cov = w0/w*L/(L + e*2.);
  // a drop is a tiny fisheye: it shows the brightest thing behind it
  vC = lightAt(p, rd)*cov*(3.2 + 9.*h2.x*h2.x*h2.x)*uAmt*smoothstep(.25, .9, z)*exp(-z*.022);
  gl_Position = vec4(s/(uRes*.5), 0., 1.);
}`,$f=`
precision highp sampler3D; precision highp sampler2DShadow;
out vec2 vQ; out vec3 vC; out float vZ; out float vAge; flat out vec2 vS;
uniform vec3 uArea; uniform vec2 uAreaC; uniform float uAmt; uniform mat4 uUmbM; // half width x, depth z, size
${_e}${on}${bn}${uu}
void main(){
  float id = float(gl_InstanceID), life = .22 + .16*hash11(id*.731), tt = uTime/life + hash11(id*1.917), cyc = floor(tt); vAge = fract(tt);
  vec3 r = hash31(id*3.17 + cyc*1.713);
#ifdef CANOPY
  float ph = r.x*6.2832, a = sqrt(r.y)*1.24, rr = .545*sin(a)/.958;                       // a point on the vinyl dome
  vec3 p = (uUmbM*vec4(cos(ph)*rr, .847 - .285*(1. - cos(a))/.713, sin(ph)*rr, 1.)).xyz; float big = .5 + .7*r.z*r.z;
#else
  vec3 p = vec3(uAreaC.x + (r.x*2. - 1.)*uArea.x, .0, uAreaC.y - r.y*r.y*uArea.y); p.x = clamp(p.x, -2.9, 2.9);
  float big = .45 + .9*r.z*r.z*r.z;
#endif
  vec3 rd = normalize(p - cameraPosition), rt = normalize(cross(rd, vec3(0., 1., 0.)));
  float z = dot(p - cameraPosition, uFwd); float S = (SIZE)*big; 
  float c = cocPx(z)/(projectionMatrix[1][1]*uRes.y*.5/max(z, .1));
  vec3 w = p + rt*position.x*(S + c) + vec3(0., 1., 0.)*((position.y*.5 + .5)*(S*1.25 + c*2.) - c);
  vQ = position.xy; vZ = z - .05; vS = vec2(hash11(id + cyc*.37)*6.28, c/S);
  vC = lightAt(p + vec3(0., .1, 0.), rd)*(.5 + 2.4*r.z*r.z)*uAmt*exp(-z*.03)/(1. + 9.*c*c/(S*S));
  gl_Position = z < .2 ? vec4(2., 2., 2., 1.) : projectionMatrix*viewMatrix*vec4(w, 1.);
}`,Jf=`
precision highp float; in vec2 vQ; in vec3 vC; in float vZ; in float vAge; flat in vec2 vS; layout(location = 0) out vec4 o; uniform sampler2D tDepth; uniform float uNear, uFar;
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
void main(){
  float z = linZ(texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r); if (z < vZ) discard;
  vec2 q = vec2(vQ.x, vQ.y*.5 + .5); float a = 0., s = .026, t = vAge;
  for (int i = 0; i < 6; i++) { // crown droplets on ballistic arcs, each a dot that stretches with speed
    float f = float(i), an = vS.x + f*1.0472 + sin(f*7.)*.3, k = fract(sin(f*12.9 + vS.x)*43.7), v = .45 + .5*k;
    vec2 c = vec2(cos(an)*t*v*.9, t*v*2.4*(1. - t*.95)*(.55 + .45*fract(f*.37 + vS.x))), vel = normalize(vec2(cos(an)*v*.9, v*2.4*(1. - 1.9*t)) + 1e-4);
    vec2 d = q - c; float al = dot(d, vel); d -= vel*al*.72; a += exp(-dot(d, d)/(s*s*(.5 + k)*(1.25 - t)))*(.5 + .7*k);
  }
  float h = .20*sin(min(t*3.6, 3.14)); vec2 j = q; a += exp(-j.x*j.x/(s*s*.8))*smoothstep(h + .02, h - .05, j.y)*step(0., j.y)*.5;  // centre jet
  float ring = abs(length(vec2(q.x, q.y*3.6)) - t*.8); a += exp(-ring*ring/(s*s*.6))*.22*(1. - t);
  vec2 e = vec2(vQ.x, vQ.y); a = mix(a, smoothstep(1., .6, length(e))*.55, smoothstep(.12, .7, vS.y)); // far out of focus: a soft disc
  o = vec4(vC*a*(1. - t*t), 0.);
}`,o_=`
precision highp sampler3D; precision highp sampler2DShadow;
in vec4 drip; // x, y, z, seed
out vec2 vQ; out vec3 vC; out float vZ;
${_e}${on}${bn}${uu}
void main(){
  float per = .55 + 1.5*hash11(drip.w*91.7), fall = sqrt(2.*drip.y/9.8), tt = uTime/per + drip.w*7., cyc = floor(tt), t = fract(tt)*per;
  // several drops of one drip can be in the air; this instance follows the youngest or the one before
  t += mod(float(gl_InstanceID), 2.)*per; 
  vec3 p = drip.xyz; float vy = 9.8*t; p.y -= .5*9.8*t*t; p.x += (hash11(cyc + drip.w*13.) - .5)*.04 - .05*t;
  vec3 rd = normalize(p - cameraPosition); float z = dot(p - cameraPosition, uFwd); vQ = position.xy; vZ = z; vC = vec3(0.);
  if (t > fall || z < .3) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 q = p + vec3(0., vy*uShut + .012, 0.); vec4 a = projectionMatrix*viewMatrix*vec4(p, 1.), b = projectionMatrix*viewMatrix*vec4(q, 1.);
  vec2 sa = a.xy/a.w*uRes*.5, sb = b.xy/b.w*uRes*.5, d = sb - sa; float L = max(length(d), 1e-3); d /= L; vec2 n = vec2(-d.y, d.x);
  float w0 = .0024*projectionMatrix[1][1]*uRes.y*.5/z, c = cocPx(z), w = max(w0, .6) + c*.55;
  vec2 s = mix(sa, sb, position.y*.5 + .5) + d*position.y*(c*.55 + .5) + n*position.x*w;
  vC = lightAt(p, rd)*(w0/w)*L/(L + c*1.1)*13.*exp(-z*.02); gl_Position = vec4(s/(uRes*.5), 0., 1.);
}`,Kf=()=>{let i=new gr;return i.setAttribute("position",new ne([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),i.setIndex([0,1,2,0,2,3]),i},cl=class{constructor(t,e){this.scene=new un;let n=this.u={tDepth:{value:null},uNear:{value:.08},uFar:{value:700},uRes:{value:new Pt},uDof:{value:new Jt(0,10,0,0)},uFwd:{value:new k},uShut:{value:1/46},uBox:{value:new k(7,9,20)},uOrg:{value:new k},uAmt:{value:1},uShel:{value:new Jt(0,2,-13,.53)},uArea:{value:new k(2.8,12,.05)},uAreaC:{value:new Pt},uUmbM:{value:new Dt}},s=(c,l,f,h=Kf())=>{let d=new ae({glslVersion:Ce,vertexShader:c,fragmentShader:l,uniforms:{...ze(),...n},transparent:!0,side:hn,depthTest:!1,depthWrite:!1,blending:rs,blendSrc:ei,blendDst:ei,blendEquation:xi});h.instanceCount=f;let p=new Kt(h,d);return p.frustumCulled=!1,this.scene.add(p),p};this.streaks=s(a_,Zf,t.drops),this.splashes=s(`#define SIZE uArea.z
`+$f,Jf,t.splashes),this.canopy=s(`#define CANOPY
#define SIZE .017
`+$f,Jf,Math.round(t.splashes*.11));let r=we(31),a=[];for(let[c,l,f,h,d]of e.tops){let p=Math.hypot(h-c,d-f),x=Math.max(1,Math.round(p/.42));for(let m=0;m<x;m++){let g=r();a.push(c+(h-c)*g,l,f+(d-f)*g,r())}}for(let[c,l,f]of e.wet)a.push(c,l,f,r());this.tip0=a.length/4;for(let c=0;c<16;c++)a.push(0,-1,0,r());let o=Kf(),u=new Float32Array(a.length*2);for(let c=0;c<a.length/4;c++)for(let l=0;l<2;l++)u.set(a.slice(c*4,c*4+4),(c*2+l)*4);this.dripA=new Ii(u,4),this.dripA.setUsage(yc),o.setAttribute("drip",this.dripA),this.drips=s(o_,Zf,u.length/4,o)}umbrella(t){let e=this._v||(this._v=new k),n=this.dripA.array;for(let s=0;s<16;s++){e.copy(t.tips[s%8]).applyMatrix4(t.umb.matrixWorld);for(let r=0;r<2;r++){let a=((this.tip0+s)*2+r)*4;n[a]=e.x,n[a+1]=e.y-.012,n[a+2]=e.z}}this.dripA.needsUpdate=!0,this.u.uUmbM.value.copy(t.umb.matrixWorld),e.set(0,.62,0).applyMatrix4(t.umb.matrixWorld),this.u.uShel.value.set(e.x,e.y,e.z,.53)}update(t,e,n,s,r){let a=this.u;a.tDepth.value=n,a.uNear.value=t.near,a.uFar.value=t.far,a.uRes.value.set(s,r),t.getWorldDirection(a.uFwd.value),a.uDof.value.set(e.ap,e.focus,e.max,0);let o=a.uFwd.value,u=t.position,c=a.uBox.value,l=e.i===2?11:20;c.set(6.4,e.i===2?5:11,l),a.uOrg.value.set(-3.2,u.y+o.y*l*.42-c.y*.5,u.z+o.z*l*.5-c.z*.5),a.uArea.value.set(2.8,e.i===3?30:13,e.i===3?.05:.026),a.uAreaC.value.set(0,u.z-(e.i===3?6:.7)),this.splashes.visible=e.i!==2,this.canopy.visible=e.i===2}};var l_=new Float64Array(1),$S=new Int32Array(l_.buffer);function jf(i,t=Math.PI/3,e=1e-4){e=Math.max(e,Number.EPSILON);let n=i.index?i.toNonIndexed():i,s=n.attributes.position,r=s.count,a;if(s.isBufferAttribute===!0&&s.itemSize===3&&s.normalized===!1)a=s.array;else{a=new Float64Array(r*3);for(let E=0;E<r;E++)a[3*E+0]=s.getX(E),a[3*E+1]=s.getY(E),a[3*E+2]=s.getZ(E)}let o=Math.cos(t),u=(1+1e-10)/e,c=r/3,l=new Float64Array(c*3);for(let E=0;E<c;E++){let b=9*E,v=a[b+0],T=a[b+1],F=a[b+2],I=a[b+3],M=a[b+4],P=a[b+5],R=a[b+6],D=a[b+7],O=a[b+8],z=R-I,L=D-M,B=O-P,U=v-I,G=T-M,Z=F-P,st=L*Z-B*G,ut=B*U-z*Z,W=z*G-L*U,nt=1/(Math.sqrt(st*st+ut*ut+W*W)||1);l[3*E+0]=st*nt,l[3*E+1]=ut*nt,l[3*E+2]=W*nt}let f=new Int32Array(r),h=new Float64Array(r*3),d=1;for(;d<r*2;)d<<=1;let p=d-1,x=new Int32Array(d),m=0;for(let E=0;E<r;E++){let b=3*E,v=Math.trunc(a[b+0]*u),T=Math.trunc(a[b+1]*u),F=Math.trunc(a[b+2]*u),I=(Math.imul(v,73856093)^Math.imul(T,19349663)^Math.imul(F,83492791))&p;for(;;){let M=x[I];if(M===0){let R=3*m;h[R+0]=v,h[R+1]=T,h[R+2]=F,x[I]=m+1,f[E]=m++;break}let P=3*(M-1);if(h[P+0]===v&&h[P+1]===T&&h[P+2]===F){f[E]=M-1;break}I=I+1&p}}let g=new Int32Array(m+1);for(let E=0;E<r;E++)g[f[E]+1]++;for(let E=0;E<m;E++)g[E+1]+=g[E];let _=new Int32Array(r),S=g.slice(0,m);for(let E=0;E<c;E++){let b=3*E;_[S[f[b+0]]++]=E,_[S[f[b+1]]++]=E,_[S[f[b+2]]++]=E}let y=new Float32Array(r*3);for(let E=0;E<c;E++){let b=3*E,v=l[b+0],T=l[b+1],F=l[b+2];for(let I=0;I<3;I++){let M=b+I,P=f[M],R=0,D=0,O=0;for(let L=g[P],B=g[P+1];L<B;L++){let U=3*_[L],G=l[U+0],Z=l[U+1],st=l[U+2];v*G+T*Z+F*st>o&&(R+=G,D+=Z,O+=st)}let z=1/(Math.sqrt(R*R+D*D+O*O)||1);y[3*M+0]=R*z,y[3*M+1]=D*z,y[3*M+2]=O*z}}return n.setAttribute("normal",new ee(y,3,!1)),n}var ln=(i,t)=>bt(i,0,.2,0,{e:t,g:0});function hu(i,t,e,n=.62){let s=t[0].p.length,r=[],a=t.map(h=>{let d=h.p.map(([x,m])=>[x,m,h.z]),p=h.p.slice().reverse().filter(([x])=>x>1e-4).map(([x,m])=>[-x,m,h.z]);return[...d,...p]}),o=a[0].length,u=(h,d,p,x)=>{r.push(...h,...d,...p,...h,...p,...x)};for(let h=0;h<a.length-1;h++)for(let d=0;d<o;d++){let p=(d+1)%o;u(a[h][d],a[h+1][d],a[h+1][p],a[h][p])}for(let[h,d]of[[a[0],1],[a[a.length-1],0]]){let p=[0,h.reduce((x,m)=>x+m[1],0)/o,h[0][2]];for(let x=0;x<o;x++){let m=h[x],g=h[(x+1)%o];d?r.push(...p,...m,...g):r.push(...p,...g,...m)}}let c=new he;c.setAttribute("position",new ne(r,3)),c=jf(c,n);let l=c.attributes.position,f=c.attributes.normal;for(let h=0;h<l.count;h+=3){let d=[];for(let p=0;p<3;p++){let x=h+p;d.push(i.vert(l.getX(x),l.getY(x),l.getZ(x),f.getX(x),f.getY(x),f.getZ(x),l.getX(x)*.9+l.getY(x)*.3,l.getZ(x)*.9,e))}i.tri(d[0],d[1],d[2])}return s}function c_(i){let t=new qn(4e4),e=new Gs,n=bt(12605988,0,.2,.12,{g:.35}),s=bt(1908514,0,.42,.35,{g:.6}),r=bt(3948612,6,.36,.6,{g:.55}),a=bt(789775,0,.35,.1,{g:.2}),o=bt(11119533,0,.16,.9,{g:.2}),u=bt(461068,0,.05,0,{g:.1}),c=(f,h,d,p)=>({z:f,p:[[0,d],[h*.74,d],[h*.92,d+.05],[h,d+.17],[h,d+.36],[h*.985,p-.14],[h*.93,p-.02],[h*.8,p+.005],[0,p+.03]]});hu(t,[c(-2.32,.82,.22,.5),c(-2.24,.9,.13,.575),c(-1.9,.945,.04,.63),c(-1,.965,0,.7),c(0,.975,0,.73),c(1,.97,0,.75),c(1.75,.955,.02,.77),c(2.16,.93,.08,.765),c(2.3,.88,.2,.7)],n);let l=(f,h,d,p,x)=>({z:f,p:[[0,p],[h,p],[ue(h,d,.5)+.012,(p+x)/2],[d+.03,x-.05],[d-.04,x],[0,x+.018]]});hu(t,[l(-1.16,.84,.82,.68,.7),l(-.34,.84,.63,.7,1.235),l(.1,.84,.64,.7,1.265),l(.72,.84,.63,.7,1.245),l(1.52,.84,.8,.7,.775)],u,.5),t.box(0,1.262,.2,1.2,.035,1.02,n,{ch:.015});for(let f of[-1,1]){let h=(d,p,x)=>t.cyl([d[0]*f,d[1],d[2]],[p[0]*f,p[1],p[2]],x,x,6,n,{caps:!1});h([.84,.7,-1.12],[.655,1.235,-.34],.026),h([.655,1.24,-.34],[.655,1.25,.72],.026),h([.655,1.245,.72],[.82,.77,1.5],.045),h([.86,.72,.18],[.67,1.24,.18],.024),t.box(f*.975,.44,0,.02,.035,3.5,a),t.box(f*.99,.8,-.78,.16,.1,.12,n,{ch:.02}),t.box(f*.962,.075,.1,.018,.022,2.4,ln(16747066,.16));for(let d of[-1.42,1.38]){let p=f*.9;t.lathe(p,-.05,d,[[.3,.02],[.385,0],[.43,.05],[.44,.17],[.4,.255],[.3,.275]],26,s),t.lathe(p,-.05,d,[[.3,.275],[.3,.02]],26,a),t.tube(Array.from({length:26},(x,m)=>[p+Math.cos(m/26*6.2832)*.292,.02,d+Math.sin(m/26*6.2832)*.292]),.012,6,ln(10476799,.5),{closed:!0}),t.cyl([p,-.02,d],[p,.2,d],.085,.085,12,s),t.cyl([p,-.03,d],[p,-.02,d],.05,.05,10,ln(12577023,.3));for(let x=0;x<7;x++){let m=x/7*6.2832;t.push(p+Math.cos(m)*.185,.08,d+Math.sin(m)*.185,-m,.5),t.box(0,0,0,.21,.012,.085,o),t.pop()}t.cyl([p,.19,d],[p,.2,d],.295,.295,20,ln(3964856,.1),{cap1:!1}),t.cyl([p,.215,d],[p,.262,d],.31,.3,22,s);for(let x=-3;x<=3;x++)t.box(p+x*.075,.268,d,.022,.014,.5-Math.abs(x)*.05,a);t.box(f*.99,.28,d,.06,.1,.62,n,{ch:.02})}for(let d of[.66,.4])t.box(f*d,.43,-2.305,.235,.135,.06,o,{ch:.012}),t.box(f*d,.43,-2.338,.2,.1,.012,ln(16771528,.95));t.box(f*.84,.43,-2.27,.09,.12,.05,ln(16742938,.22)),t.box(f*.62,.55,2.292,.46,.085,.035,ln(16716808,.62)),t.box(f*.62,.455,2.292,.46,.05,.03,ln(16734736,.14)),t.cyl([f*.46,.27,2.16],[f*.46,.27,2.36],.11,.125,18,o,{cap0:!1,cap1:!1}),t.cyl([f*.46,.27,2.2],[f*.46,.27,2.24],.1,.1,18,ln(16744504,.55),{cap0:!1}),t.box(f*.66,-.012,0,.07,.05,1.7,r,{ch:.01}),t.cyl([f*.52,-.03,-1],[f*.52,-.03,1],.02,.02,6,o),t.cyl([f*.94,.3,-2.05],[f*.985,.3,-2.05],.03,.03,8,ln(f<0?16718352:2162528,.6))}t.box(0,.43,-2.312,.52,.13,.03,a);for(let f=0;f<4;f++)t.box(0,.38+f*.033,-2.33,.5,.008,.012,o);t.box(0,.26,-2.31,1.66,.11,.12,s,{ch:.03}),t.box(0,.3,2.31,1.74,.11,.1,s,{ch:.03}),t.box(0,-.004,0,1.24,.03,3.1,r,{ch:.012});for(let f of[-1.28,1.16])t.box(0,-.035,f,.92,.05,.42,s,{ch:.02});for(let f=0;f<6;f++)t.box(0,-.065,1+f*.065,.8,.02,.02,o);t.cyl([0,-.03,-1.28],[0,-.13,-1.28],.15,.135,18,s),t.cyl([0,-.131,-1.28],[0,-.135,-1.28],.11,.11,18,ln(16773336,1));for(let f=0;f<7;f++)for(let h of[-1,1])t.box(h*.58,-.03,-.9+f*.3,.05,.02,.09,ln(16752688,.3));if(t.box(0,1.37,.05,.62,.17,.2,a,{ch:.03}),t.box(0,1.29,.05,.5,.05,.14,s),i){if(!i.regions.cap){let d=i.alloc("cap",200,56);i.paint(d,(x,m,g)=>{x.fillStyle="#ffb52e",x.fillRect(0,0,m,g),x.fillStyle="#2a0c00",i.text(x,"bhs","\uD0DD\uC2DC",m/2,g*.82,52,.5,.1)});let p=i.alloc("vac",52,24);i.paint(p,(x,m,g)=>{x.fillStyle="#000",x.fillRect(0,0,m,g),x.fillStyle="#fff",i.glyph(x,"doh","\uBE48",3,2,21,20,.2),i.glyph(x,"doh","\uCC28",28,2,21,20,.2);let _=x.getImageData(p.x,p.y,m,g);for(let S=0;S<_.data.length;S+=4){let y=_.data[S]>110?255:0;_.data[S]=_.data[S+1]=_.data[S+2]=y}x.putImageData(_,p.x,p.y)})}let f=i.regions.cap,h=i.regions.vac;for(let d of[1,-1])e.quad([0,1.372,.05+d*.102],[d,0,0],[0,1,0],.56,.13,f,{gain:3.2});t.box(0,-.05,-.02,1.16,.07,.62,a,{ch:.02}),e.quad([0,-.087,-.02],[1,0,0],[0,0,1],1.06,.5,h,{type:5,gain:11}),t.box(0,.6,2.32,.66,.27,.05,a,{ch:.015}),e.quad([0,.6,2.348],[1,0,0],[0,1,0],.6,.235,h,{type:5,gain:9})}return{body:t.geometry(),faces:e.geometry(),tris:t.triangles}}function u_(){let i=new qn(3e3),t=bt(2238251,0,.3,.4,{g:.3}),e=(n,s,r,a)=>({z:n,p:[[0,r],[s*.85,r],[s,r+.25],[s*.95,a-.05],[0,a]]});hu(i,[e(-2.3,.8,.2,.52),e(-1.1,.97,0,.72),e(-.3,.92,0,1.22),e(.8,.92,0,1.24),e(1.6,.96,.02,.8),e(2.3,.86,.2,.68)],t,.5);for(let n of[-1,1]){i.box(n*.6,.45,-2.34,.36,.14,.05,ln(16773336,1)),i.box(n*.58,.55,2.32,.5,.12,.05,ln(16717832,.7));for(let s of[-1.4,1.4])i.cyl([n*.9,-.05,s],[n*.9,0,s],.36,.36,10,ln(9425151,.28))}return i.geometry()}var Or=[[3,27],[4.4,16],[5.2,9.4],[5.9,4],[6.6,-1.1],[7.3,-5.3],[8,-8.3],[8.8,-10.5],[9.6,-11.9],[10.4,-13.1],[11,-14.6],[11.6,-17.8],[12.2,-23],[13,-33.5],[14,-50],[15,-68],[16.2,-90],[17.4,-112]];function Br(i,t){let e=0;for(;e<t.length-2&&i>t[e+1][0];)e++;let[n,s]=t[e],[r,a]=t[e+1],o=r-n,u=Pr((i-n)/o),c=h=>{let d=t[Math.max(0,h-1)],p=t[Math.min(t.length-1,h+1)];return(p[1]-d[1])/(p[0]-d[0])},l=u*u,f=l*u;return(2*f-3*l+1)*s+(f-2*l+u)*o*c(e)+(-2*f+3*l)*a+(f-l)*o*c(e+1)}function Qf(i){let t=Br(i,Or),e=(Br(i+.05,Or)-Br(i-.05,Or))/.1,n=(Br(i+.1,Or)-2*t+Br(i-.1,Or))/.01,s=pn(12,16.5,i),r=-.24+.16*Math.sin(i*.9)+s*s*9*(i>12?1:0)*.35,a=7.25+.1*Math.sin(i*1.7+1)+.05*Math.sin(i*4.1)-.25*pn(8,9.6,i)*(1-pn(10.6,12,i))+5.5*Dn(12.2,16.5,i);return{p:[r,a,t],v:e,pitch:Pr(n*.012,-.13,.13)+.012*Math.sin(i*2.3)+.05*pn(11.4,12.4,i)*(1-pn(13,15,i)),roll:.035*Math.sin(i*1.3+.6)-.1*pn(12.2,14,i),yaw:-.06*pn(12.5,15,i)+.02*Math.sin(i*.8)}}var h_=`uniform mat4 uNow, uPrev, uVPnow, uVPprev; uniform float uSh; out vec2 vV; out float vW;
void main(){ vec4 a = uVPnow*uNow*vec4(position, 1.), b = uVPprev*uPrev*vec4(position, 1.); vec2 v = (a.xy/max(a.w, .3) - b.xy/max(b.w, .3))*.5*uSh; float l = length(v); v *= (a.w < .6 || b.w < .6) ? 0. : min(1., .07/max(l, 1e-5)); vec2 n = (uVPnow*vec4(mat3(uNow)*normal, 0.)).xy; a.xy += v*sign(dot(n, v))*a.w; vV = v; vW = a.w; gl_Position = a; }`,f_=`precision highp float; in vec2 vV; in float vW; layout(location = 0) out vec4 o; uniform sampler2D tDepth; uniform float uNear, uFar; uniform vec2 uR;
void main(){ float z = texture(tDepth, gl_FragCoord.xy/uR).r; z = uNear*uFar/(uFar - z*(uFar - uNear)); if (z < vW - 1.2) discard; o = vec4(vV, 0., 1.); }`,ul=class{constructor(t,e,n,s,r){this.o=t;let a=c_(n);this.mat=bi({wet:.35,hull:!0}),this.fmat=el();let o=(m,g)=>{let _=new en;return _.add(new Kt(m,this.mat),new Kt(g,this.fmat)),_.matrixAutoUpdate=!1,_.children.forEach(S=>S.frustumCulled=!0),e.add(_),_};this.taxi=o(a.body,a.faces),this.tris=a.tris,this.second=o(a.body,a.faces),this.far=new or(u_(),this.mat,30),this.far.frustumCulled=!1,e.add(this.far);let u=we(606),c=[[-41,-1.6],[-50,1.4],[-70,3.2],[-60,25.5],[-78,31]];this.lanes=Array.from({length:28},(m,g)=>{let[_,S]=c[g%5];return{z:_,y:S+(u()-.5)*1.2,d:g%5%2?1:-1,v:11+u()*7,o:u()*170,s:1+.35*u()}}),this.cross=[{T:.9,x:.8,y:12.6,z:-60,d:-1,v:7.5,s:1.15},{T:4.15,x:.9,y:11.2,z:-56,d:1,v:8.5,s:1.1}],this.pos=new k,this.q=new cn,this.e=new In(0,0,0,"YXZ"),this.s=new k(1,1,1);let l=420,f=new he,h=new Float32Array(l*3),d=new Float32Array(l*4);for(let m=0;m<l;m++){let g=u.int(0,15),_=we(g*31+5),S=_()*3.14,y=34+_()*86,E=40+_()*150;h.set([y,S,E],m*3),d.set([u()*260,(g%2?1:-1)*(9+_()*9),u(),g],m*4)}f.setAttribute("position",new ee(h,3)),f.setAttribute("seed",new ee(d,4)),this.dots=new Ns(f,new ae({glslVersion:Ce,uniforms:ze(),depthWrite:!1,transparent:!0,blending:rs,blendSrc:ei,blendDst:ei,vertexShader:"in vec4 seed; uniform float uTime; uniform vec2 uRes; out vec3 vC; void main(){ float s = mod(seed.x + uTime*seed.y, 260.) - 130.; vec2 d = vec2(cos(position.y), sin(position.y)), n = vec2(-d.y, d.x); vec2 c = n*(position.z*(seed.w > 7.5 ? 1. : .5)); vec3 p = vec3(c.x + d.x*s, position.x + sin(seed.z*40.)*.8, -40. - abs(c.y) + d.y*s*.6); vec4 v = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*v; bool front = dot(vec3(d.x, 0., d.y)*sign(seed.y), p - cameraPosition) < 0.; vC = (front ? vec3(1., .86, .66)*1.1 : vec3(1., .10, .04)*.9)*exp(-length(v.xyz)*.0065); gl_PointSize = clamp(uRes.y*.55/-v.z, 1.3, 6.); }",fragmentShader:"precision highp float; in vec3 vC; layout(location = 0) out vec4 o; void main(){ vec2 q = gl_PointCoord*2. - 1.; float a = exp(-dot(q, q)*3.); o = vec4(vC*a*.62, 0.); }"})),this.dots.frustumCulled=!1,this.dots.renderOrder=2e6,e.add(this.dots);let p=new he;p.setAttribute("position",new ne(s.flatMap(m=>m.slice(0,3)),3)),p.setAttribute("ph",new ne(s.map(m=>m[3]),1)),this.beacons=new Ns(p,new ae({glslVersion:Ce,uniforms:ze(),depthWrite:!1,transparent:!0,blending:rs,blendSrc:ei,blendDst:ei,vertexShader:"in float ph; uniform float uTime; uniform vec2 uRes; out float k; void main(){ vec4 v = viewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*v; k = (.3 + .7*pow(.5 + .5*sin(uTime*2.4 + ph*6.28), 4.))*exp(v.z*.004); gl_PointSize = clamp(uRes.y*1.5/-v.z, 2., 14.); }",fragmentShader:"precision highp float; in float k; layout(location = 0) out vec4 o; void main(){ vec2 q = gl_PointCoord*2. - 1.; o = vec4(vec3(1., .05, .02)*exp(-dot(q, q)*4.)*k*.85, 0.); }"})),this.beacons.frustumCulled=!1,this.beacons.renderOrder=2e6,e.add(this.beacons),this.spot=new De(46,1,.5,46),this.shadow=new qe(t.shadow,t.shadow,{depthBuffer:!0});let x=new sn(t.shadow,t.shadow);x.type=rn,x.compareFunction=os,x.minFilter=x.magFilter=me,this.shadow.depthTexture=x,r.setRenderTarget(this.shadow),r.clear(),this.depthMat=new Ds({colorWrite:!1}),this.velMat=new ae({glslVersion:Ce,vertexShader:h_,fragmentShader:f_,uniforms:{uNow:{value:null},uPrev:{value:null},uVPnow:{value:new Dt},uVPprev:{value:new Dt},uSh:{value:.5},tDepth:{value:null},uNear:{value:.08},uFar:{value:700},uR:{value:new Pt}},side:hn})}place(t,e,n,s,r,a=1){return this.e.set(s,n,r),this.q.setFromEuler(this.e),this.s.setScalar(a),this.pos.set(...e),t.compose(this.pos,this.q,this.s),t}secondPose(t){let e=t-15.6,n=-47+12.2*e+.35*e*e;return{p:[.45+.12*Math.sin(t),9.5+.12*Math.sin(t*1.9),n],yaw:Math.PI,pitch:-.02,roll:.03*Math.sin(t*1.1)}}update(t){let e=Qf(t),n=t>3&&t<17.3;this.pose=e,this.taxi.visible=n,this.place(this.taxi.matrix,e.p,e.yaw,e.pitch,e.roll),this.taxi.matrixWorldNeedsUpdate=!0;let s=this.secondPose(t);this.second.visible=t>15,this.place(this.second.matrix,s.p,s.yaw,s.pitch,s.roll),this.second.matrixWorldNeedsUpdate=!0,this.T=t;let r=new Dt;this.lanes.forEach((m,g)=>{let _=((m.o+t*m.v)%170+170)%170-85;this.place(r,[_*m.d,m.y+.25*Math.sin(t+g),m.z],-m.d*Math.PI/2,0,0,m.s),this.far.setMatrixAt(g,r)}),this.cross.forEach((m,g)=>{let _=(t-m.T)*m.v;this.place(r,[m.x+_*m.d,Math.abs(_)<40?m.y+.2*Math.sin(t*1.3):-200,m.z],-m.d*Math.PI/2,0,.03*m.d,m.s),this.far.setMatrixAt(28+g,r)}),this.far.instanceMatrix.needsUpdate=!0;let a=zt.uPLp.value,o=zt.uPLc.value,u=n?1-pn(-32,-44,0)*0:0,c=u*(1-pn(13,14.6,t));a[0].set(e.p[0],e.p[1]-.55,e.p[2]+.1,.5),o[0].set(3.2,1.25,1.05).multiplyScalar(c),a[1].set(s.p[0],s.p[1]-.4,s.p[2]-2.6,.6),o[1].set(6.5,5.6,4.4).multiplyScalar(t>15?1:0);let l=new k,f=Dn(7.3,8.9,t)*(1-Dn(10.5,11.9,t)),h=new k(e.p[0]+.35*Math.sin(t*1.1),0,e.p[2]-9.5),d=new k(-.1,.9,-13-.25*Math.sin(t*.9));l.lerpVectors(h,d,f);let p=this.spot;p.position.set(e.p[0],e.p[1]-.2,e.p[2]-1.28),p.up.set(1,0,0),p.lookAt(l),p.updateMatrixWorld(!0),p.updateProjectionMatrix(),zt.uSpotP.value.copy(p.position),p.getWorldDirection(zt.uSpotD.value);let x=u*(1-pn(12.6,13.6,t))*pn(3,4.4,t);zt.uSpotC.value.set(1,.9,.74).multiplyScalar(1250*x),zt.uSpotA.value.set(Math.cos(.235),Math.cos(.09)),zt.uSpotM.value.multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse),zt.uSpotS.value=this.shadow.depthTexture,this.spotOn=x>.001}renderVelocity(t,e,n,s,r,a,o){t.setRenderTarget(e),t.setClearColor(0,0),t.clear(),t.setClearColor(0,1);let u=this.velMat.uniforms,c=Qf(this.T-o),l=this.secondPose(this.T-o),f=!1;this.vs||=new un,this.vs.matrixWorldAutoUpdate=!1,u.uVPnow.value.copy(n),u.uVPprev.value.copy(s),u.tDepth.value=r,u.uNear.value=a.near,u.uFar.value=a.far,u.uR.value.set(e.width,e.height),u.uSh.value=1;for(let[h,d]of[[this.taxi,c],[this.second,l]])!h.visible||Math.abs(h.matrix.elements[14]-a.position.z)>45||(f=!0,this.vm||=new Kt(this.taxi.children[0].geometry,this.velMat),this.vm.frustumCulled=!1,this.vs.children[0]||this.vs.add(this.vm),u.uNow.value=h.matrix,u.uPrev.value=this.place(this.pm||(this.pm=new Dt),d.p,d.yaw,d.pitch,d.roll),this.velMat.uniformsNeedUpdate=!0,t.render(this.vs,a));return f}renderShadow(t,e){if(!this.spotOn)return;let n=[this.taxi,this.second,this.far,this.dots,this.beacons],s=n.map(a=>a.visible);n.forEach(a=>a.visible=!1),this.spot.layers.mask=0,this.spot.layers.enable(3);let r=e.overrideMaterial;e.overrideMaterial=this.depthMat,t.setRenderTarget(this.shadow),t.clear(),t.render(e,this.spot),e.overrideMaterial=r,n.forEach((a,o)=>a.visible=s[o])}};var d_=[[6971730,7,.5,0],[1183502,0,.3,0],[9202776,0,.45,0],[1513757,7,.5,0],[855310,0,.18,0],[4143665,7,.45,0]];function p_(i){let t=new DataView(i.buffer,i.byteOffset,i.byteLength),e=0,n=()=>{let a=t.getUint32(e,!0);return e+=4,a},s=a=>a+3&-4,r=[];for(let a=n();a>0;a--){let o=n(),u=n(),c=new he,l=new Float32Array(o*3),f=new Int8Array(o*4),h=new Float32Array(o*2),d=new Uint8Array(o*4),p=new Uint8Array(o*4);for(let m=0;m<o*3;m++)l[m]=t.getInt16(e+m*2,!0)/16384+(m%3===1?1:0);e+=s(o*6);for(let m=0;m<o;m++){let g=t.getInt8(e+m*2)/127,_=t.getInt8(e+m*2+1)/127,S=1-Math.abs(g)-Math.abs(_);if(S<0){let E=g;g=(1-Math.abs(_))*(g>=0?1:-1),_=(1-Math.abs(E))*(_>=0?1:-1)}let y=Math.hypot(g,_,S);f.set([g/y*127,_/y*127,S/y*127,0],m*4)}e+=s(o*2);for(let m=0;m<o;m++){let[g,_,S,y]=d_[t.getUint8(e+m)];d.set([g>>16,g>>8&255,g&255,40],m*4),p.set([_,S*255,y*255,0],m*4),h.set([Math.atan2(l[m*3+2],l[m*3])*.2,l[m*3+1]],m*2)}e+=s(o);let x=new Uint16Array(u);for(let m=0;m<u;m++)x[m]=t.getUint16(e+m*2,!0);e+=s(u*2),c.setAttribute("position",new ee(l,3)),c.setAttribute("normal",new ee(f,4,!0)),c.setAttribute("uv",new ee(h,2)),c.setAttribute("color",new ee(d,4,!0)),c.setAttribute("mat",new ee(p,4)),c.setIndex(new ee(x,1)),r.push(c)}return r}function m_(){let i=new qn(16e3),t=we(77),e=bt(1511694,0,.26,0,{g:0}),n=(s,r,a)=>{let o=.095*a,u=.109*a,c=.112*a;return[Math.cos(s)*Math.sin(r)*o,1.655+Math.cos(r)*c,.008+Math.sin(s)*Math.sin(r)*u]};for(let s=0;s<340;s++){let r=-.35+t()*(Math.PI+.7),a=t()<.16,o=.15+t()*.9,u=[],c=(t()-.5)*.35,l=1.548-t()*t()*.034+(a?.03:0),f=1.012+t()*.018+(a?.06*t():0),h=(t()-.35)*.018;for(let d=0;d<=9;d++){let p=d/9,x=o+(1.62-o)*Math.min(1,p*1.5),m=n(r+c*p,x,f+(a?.05*p:.006*Math.sin(p*9+s)));if(p>.66){let g=(p-.66)/.34;m[1]=m[1]+(l-m[1])*g,m[0]*=1+h*8*g*g,m[2]=.008+(m[2]-.008)*(1+h*8*g*g)}u.push(m)}i.tube(u,d=>.00155*(1-.72*d*d)*(a?.6:1),3,e,{caps:!1})}return i.geometry()}var g_=.545,x_=.285,hs=.845,fu=1.28;function oi(i,t,e=[0,0,0]){let n=i*fu,s=Math.abs(Math.cos(t*4)),r=1-.062*(1-s)*i*i,a=g_*Math.sin(n)/Math.sin(fu)*r,o=hs-x_*(1-Math.cos(n))/(1-Math.cos(fu))+.022*(1-s)*i*i;return e[0]=Math.cos(t)*a,e[1]=o,e[2]=Math.sin(t)*a,e}function v_(){let i=new qn(2e4),t=bt(13225166,0,.2,.85,{g:.1}),e=bt(14146262,0,.35,0,{g:.1}),n=bt(1709586,0,.3,0,{g:.1});i.cyl([0,-.1,0],[0,hs+.045,0],.0055,.005,8,t),i.cyl([0,hs+.03,0],[0,hs+.075,0],.004,.002,6,t),i.tube(ai([[0,-.05,0],[0,-.16,0],[.004,-.215,0],[.032,-.248,0],[.064,-.226,0],[.068,-.195,0]],5),.0115,9,n);for(let s=0;s<8;s++){let r=s/8*Math.PI*2,a=[];for(let c=0;c<=12;c++){let l=oi(c/12,r);a.push([l[0],l[1]-.003,l[2]])}i.tube(a,.0024,5,t,{caps:!1});let o=oi(.52,r),u=oi(1,r);i.cyl([Math.cos(r)*.014,hs-.3,Math.sin(r)*.014],[o[0],o[1]-.006,o[2]],.0018,.0018,4,t,{caps:!1}),i.cyl([u[0],u[1],u[2]],[u[0]*1.03,u[1]-.008,u[2]*1.03],.0035,.0028,6,e)}return i.cyl([0,hs-.33,0],[0,hs-.27,0],.012,.012,10,e),i.tube(Array.from({length:96},(s,r)=>oi(1,r/96*Math.PI*2,[0,0,0])),.0021,4,e,{closed:!0}),i.geometry()}function __(){let e=[],n=[],s=[],r=[];for(let o=0;o<=14;o++)for(let u=0;u<=96;u++){let c=o/14,l=u/96*Math.PI*2,f=oi(c,l,[0,0,0]),h=oi(Math.min(1,c+.01),l,[0,0,0]),d=oi(Math.max(.002,c-.01),l,[0,0,0]),p=oi(Math.max(c,.02),l+.01,[0,0,0]),x=oi(Math.max(c,.02),l-.01,[0,0,0]),m=[h[0]-d[0],h[1]-d[1],h[2]-d[2]],g=[p[0]-x[0],p[1]-x[1],p[2]-x[2]],_=[g[1]*m[2]-g[2]*m[1],g[2]*m[0]-g[0]*m[2],g[0]*m[1]-g[1]*m[0]],S=Math.hypot(..._)||1;_=_.map(y=>y/S),_[1]<0&&(_=_.map(y=>-y)),e.push(...f),n.push(..._),s.push(l,c)}for(let o=0;o<14;o++)for(let u=0;u<96;u++){let c=o*97+u,l=c+96+1;r.push(c,c+1,l+1,c,l+1,l)}let a=new he;return a.setAttribute("position",new ne(e,3)),a.setAttribute("normal",new ne(n,3)),a.setAttribute("uv",new ne(s,2)),a.setIndex(r),a}var y_="out vec3 vP, vN; out vec2 vUv; void main(){ vec4 w = modelMatrix*vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix)*normal; vUv = uv; gl_Position = projectionMatrix*viewMatrix*w; }",M_=`
precision highp float; precision highp sampler3D; precision highp sampler2DShadow;
in vec3 vP, vN; in vec2 vUv; layout(location = 0) out vec4 o;
uniform sampler2D tBack, tDepth; uniform vec2 uRes; uniform float uTime, uNear, uFar, uDetail; uniform vec3 uFwd;
${_e}${on}${bn}${Nr}
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
// beads in a jittered grid; returns normal slope xy, mask, rim
vec4 beads(vec2 s, float cs, float seed, float keep){
  vec2 g = s/cs, id = floor(g); vec4 r = vec4(0.);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(i, j); float h = hash12(c + seed), per = 2.2 + 3.*hash12(c*1.7 + seed), t = uTime/per + h*9., cy = floor(t), a = fract(t);
    if (hash12(c + seed + cy*3.7) > keep) continue;
    vec2 o2 = hash22(c + seed*1.3 + cy); float R0 = (.20 + .26*o2.x*o2.y)*smoothstep(0., .06, a)*(1. - smoothstep(.9, 1., a));
    vec2 d = g - c - .5 - (o2 - .5)*.5; float l = length(d); if (l < R0) { float k = l/R0; r = vec4(d/R0, smoothstep(1., .78, k), k); }
  }
  return r;
}
void main(){
  vec2 suv = gl_FragCoord.xy/uRes; float z = dot(vP - cameraPosition, uFwd); if (linZ(texture(tDepth, suv).r) < z - .004) discard;
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN); float side = dot(N, V) < 0. ? -1. : 1.; N *= side; float nv = max(dot(N, V), .02);
  float phi = vUv.x, u = vUv.y, rr = .55*sin(u*1.28)/.958; vec2 s = vec2(phi*max(rr, .05), u*.62);
  vec4 b1 = beads(s, .0125, 3., .62), b2 = beads(s, .0270, 11., .34), b = b2.z > .1 ? b2 : b1;
  // water running down the gores
  float lane = phi*9. + .25*sin(u*9. + phi*5.) + .12*sin(u*23. + phi*11.), id = floor(lane), h = hash12(vec2(id, 5.)), x = fract(lane) - .5, head = fract(uTime*(.16 + .2*h) + h*7.);
  float riv = exp(-x*x*260.)*smoothstep(head - .42, head, u)*step(u, head)*step(.45, h)*smoothstep(.05, .2, u);
  vec3 T = normalize(vec3(-sin(phi), 0., cos(phi))), B = normalize(cross(N, T));
  vec2 sl = b.xy*b.z*uDetail + vec2(-x*26., 0.)*riv*uDetail;
  vec3 N2 = normalize(N - (T*sl.x + B*sl.y)*.9);
  mat3 vm = mat3(viewMatrix); vec2 off = (vm*(N2 - N)).xy;
  // wavy vinyl, then lenses
  vec2 wob = (vec2(vnoise(s*26.), vnoise(s*26. + 40.)) - .5)*.0045;
  vec3 bg = texture(tBack, suv + wob + off*vec2(.050, .085)).rgb;
  float lens = max(b.z, riv); bg *= mix(1., .55 + .75*clamp(1. - b.w*b.w, 0., 1.), b.z);
  vec3 Eb = pointFluence(vP)*.25; Vol v = volFetch(vP); vec3 E = v.A*.25 + Eb;
  vec3 sd = vP - uSpotP; float s2 = dot(sd, sd); vec3 sp = vec3(0.); if (uSpotC.x > 0.) { float c = spotCone(vP); if (c > 0.) sp = uSpotC*c/(s2 + 1.)*spotVis(vP); }
  float gz = max(1. - nv, 0.), F = .045 + .9*gz*gz*gz*gz;
  vec3 R = reflect(-V, N2); vec3 env = envBox(vP, R, mix(.10, .03, lens))*clamp(lum(v.A)/uEnvA, .05, 2.5);
  // thin milky film: it lights up when the search light finds it
  float rimL = smoothstep(.90, 1., u), ribL = smoothstep(.95, 1., abs(cos(phi*4.))), far = 1. - uDetail;
  float film = .020 + .05*gz*gz + .10*smoothstep(.93, 1., u) + .05*smoothstep(.985, 1., abs(cos(phi*4.)));
  // from a distance the vinyl reads only by the moon glowing through it: rim, ribs, a veil of beads
  vec3 glow = vec3(1., .95, .84)*(far*(.030 + .085*pow(gz, 1.5) + .16*rimL + .10*ribL*smoothstep(.1, .5, u)) + .018*lens + .010*rimL);
  vec3 L = normalize(-sd), Hh = normalize(L + V); float gl = pow(max(dot(N2, Hh), 0.), 90.);
  vec3 col = bg*(1. - F)*(1. - film*1.2) + env*F + (E*.9 + sp*.17)*film*.9 + sp*(gl*.10 + lens*.012) + E*lens*.05 + glow;
  o = vec4(col, 1.);
}`,hl=class{constructor(t,e){this.scene=t,this.late=e}async load(){let[t,e]=p_(await Vf("figure.bin")),n="float k = smoothstep(1., .42, p.y); p.x += (sin(uTime*1.25 + p.y*3.2)*.0062 + sin(uTime*2.9 + p.z*9. + p.x*5.)*.0032)*k; p.z += (sin(uTime*1.05 + p.x*6. + 1.)*.0060 + .012)*k*k; float ch = exp(-pow((p.y - 1.27)/.13, 2.)); p += normal*ch*.0030*sin(uTime*1.55); p.y += ch*.0014*sin(uTime*1.55);";this.cloth=bi({wet:.75,deform:n,hull:!0,cloth:!0,shade:.42}),this.skin=bi({wet:.5,hull:!0,cloth:!0,shade:.16}),this.metal=bi({wet:.3,hull:!0});let s=this.root=new en;s.position.set(il[0],0,il[2]),this.scene.add(s),this.body=new Kt(t,this.cloth),s.add(this.body),this.head=new en,this.head.position.set(0,1.5,0);let r=new Kt(e,this.skin);r.position.y=-1.5;let a=new Kt(m_(),this.skin);a.position.y=-1.5,this.head.add(r,a),s.add(this.head),this.umb=new en,this.umb.position.set(.128,1.252,-.226),this.umb.add(new Kt(v_(),this.metal)),s.add(this.umb);let o=new qn(4e3),u=bt(4860956,7,.34,0,{g:.5}),c=bt(1839371,0,.35,0,{g:.4}),l=bt(9204800,0,.25,.8,{g:.3});o.push(-.5,.012,.1,.42),o.box(0,.19,0,.56,.36,.17,u,{ch:.022});for(let h of[-.27,.27])for(let d of[.03,.35])o.box(h,d,0,.05,.05,.182,c,{ch:.01});o.box(0,.19,0,.566,.362,.012,c);for(let h of[-.16,.16])o.box(h,.19,0,.034,.368,.178,c),o.box(h,.3,.092,.042,.034,.008,l,{ch:.004});o.tube(ai([[-.07,.37,0],[-.062,.405,0],[0,.415,0],[.062,.405,0],[.07,.37,0]],4),.011,7,c),o.pop(),s.add(new Kt(o.geometry(),this.metal)),this.cu={tBack:{value:null},tDepth:{value:null},uRes:{value:new Pt},uNear:{value:.08},uFar:{value:700},uFwd:{value:new k},uDetail:{value:1}};let f=h=>{let d=new Kt(this.cg,new ae({glslVersion:Ce,vertexShader:y_,fragmentShader:M_,uniforms:{...ze(),...this.cu},side:h,depthTest:!1,depthWrite:!1}));d.matrixAutoUpdate=!1,d.frustumCulled=!1;let p=new un;return p.add(d),p.matrixWorldAutoUpdate=!0,d.userData.s=p,d};this.cg=__(),this.inner=f(Fe),this.outer=f(_n),this.tips=Array.from({length:8},(h,d)=>new k(...oi(1,d/8*Math.PI*2,[0,0,0])))}update(t){let e=Dn(9.5,11,t)*(1-Dn(12.2,14.4,t));this.up=e,this.head.rotation.set(.1-.36*e+.012*Math.sin(t*.8),.1*Math.sin(t*.31+1)*(1-e)+.05*e,-.02+.015*Math.sin(t*.57)),this.umb.rotation.set(.17+.25*e+.014*Math.sin(t*1.1)+.006*Math.sin(t*3.7),.02*Math.sin(t*.5),.115-.05*e+.012*Math.sin(t*.9+2),"YXZ"),this.umb.updateMatrix(),this.root.updateMatrixWorld(!0);for(let n of[this.inner,this.outer])n.matrix.copy(this.umb.matrixWorld),n.matrixWorldNeedsUpdate=!0}};var td=1/48,ed=1,nd=3,id={high:{msaa:4,refl:.5,ripple:768,rippleLayers:2,taps:13,aniso:8,fog:.011,steps:26,beam:12,volScale:.5,ao:12,sheets:3,dofTaps:56,mbTaps:12,bloomLevels:7,drops:9e3,splashes:1500,shadow:1024,env:256},mid:{msaa:4,refl:.45,ripple:512,rippleLayers:2,taps:9,aniso:4,fog:.011,steps:18,beam:8,volScale:.5,ao:8,sheets:2,dofTaps:32,mbTaps:8,bloomLevels:6,drops:6e3,splashes:800,shadow:1024,env:128},soft:{msaa:0,refl:.4,ripple:256,rippleLayers:1,taps:5,aniso:1,fog:.011,steps:9,beam:5,volScale:.34,ao:0,sheets:0,dofTaps:16,mbTaps:0,bloomLevels:5,drops:2200,splashes:260,shadow:512,env:64,lite:!0}},fl=class{constructor(t,e,n){this.canvas=t;let s=this.renderer=new Vo({canvas:t,antialias:!1,alpha:!1,powerPreference:"high-performance",stencil:!1,depth:!1});s.autoClear=!1,s.outputColorSpace=Ji,s.toneMapping=Ln,s.setPixelRatio(1),s.debug.checkShaderErrors=!!n;let r=s.getContext(),a=r.getExtension("WEBGL_debug_renderer_info");this.gpu=a?String(r.getParameter(a.UNMASKED_RENDERER_WEBGL)):"",this.tierName=e||(/swiftshader|llvmpipe|software|basic render/i.test(this.gpu)?"soft":"high"),this.scene=new un,this.camera=new De(35,16/9,.08,700),this.prevCam=new De(35,16/9,.08,700),this.vp=new Dt,this.vpPrev=new Dt}async load(){let t=id[this.tierName],e=this.scene,n=this.renderer,[s,r,a,o,u]=await Promise.all([Hf("glyphs.json"),ru("tex_albedo.webp",t.aniso),ru("tex_normal.webp",t.aniso),au("tex_noise.webp",{repeat:!0,aniso:Math.min(4,t.aniso)}),au("moon.webp",{srgb:!0,aniso:Math.min(4,t.aniso)}),Gf()]);zt.uTexA.value=r,zt.uTexN.value=a,zt.uNoise.value=o;let c=new qo(s,4096,3072),l=this.set=Bf(c),f=this.city=zf(c);this.traffic=new ul(t,e,c,f.lights,n);let h=new lr(c.canvas);h.colorSpace=We,h.anisotropy=t.aniso,h.generateMipmaps=!0,h.minFilter=Ke,zt.uAtlas.value=h,f.board.material.uniforms.uMoon.value=u,this.solid=bi(),this.solidLite=bi({lite:!0}),this.chunks=l.geo.chunks((x,m,g)=>(x<0?0:100)+Math.floor((g+40)/8)).map(x=>{let m=new Kt(x.geometry,this.solid);return m.userData.c=x.geometry.boundingSphere.center,e.add(m),m}),e.add(new Kt(l.faces.geometry(),el()),f.group),this.figure=new hl(e),await this.figure.load(),this.figure.update(0),this.build(this.tierName),await this.compile();let d=this.traffic,p=[d.taxi,d.second,d.far,d.dots,d.beacons];p.forEach(x=>x.visible=!1),this.captureEnv(t.env),p.forEach(x=>x.visible=!0),e.traverse(x=>{x!==this.ground.mesh&&x.layers.enable(ed)}),this.chunks.forEach(x=>x.layers.enable(nd)),this.figure.root.traverse(x=>x.layers.enable(nd))}async compile(){let t=this.renderer,e=this.camera,n=this.figure;await Promise.all([this.scene,this.rain.scene,n.inner.userData.s,n.outer.userData.s,Xf()].map(s=>t.compileAsync(s,e)))}build(t){Yf(),this.tierName=t;let e=this.tier=id[t];this.ground&&this.scene.remove(this.ground.mesh),this.ground=new rl(e),this.atmos=new al(e,this.set.plumes),this.post=new ll(e),this.rain=new cl(e,this.set),this.scene.add(this.ground.mesh),this.w&&this.resize(this.w,this.h)}captureEnv(t){let e=new cs(t,{type:Xe,generateMipmaps:!0,minFilter:Ke}),n=new Kt(new Wn(6,60).rotateX(-Math.PI/2).translate(0,0,-6),new ae({fragmentShader:"void main(){ gl_FragColor = vec4(.03, .028, .027, 1.); }"}));this.scene.add(n),this.ground.mesh.visible=!1;let s=new Ui(.1,400,e);s.position.copy(zt.uEnvPos.value);let r=this.renderer.autoClear;this.renderer.autoClear=!0,zt.uLin.value=1,zt.uTime.value=3,s.update(this.renderer,this.scene),zt.uLin.value=0,this.renderer.autoClear=r,this.scene.remove(n),this.ground.mesh.visible=!0,n.geometry.dispose(),n.material.dispose(),zt.uEnv.value=e.texture,zt.uEnvLod.value=Math.log2(t);let a=Wf(...zt.uEnvPos.value.toArray());zt.uEnvA.value=a[0]*.2126+a[1]*.7152+a[2]*.0722}resize(t,e){t=Math.max(160,Math.round(t/8)*8),e=Math.round(t*9/16),this.w=t,this.h=e;let n=this.tier;this.rt?.dispose(),this.rt=ye(t,e,{depth:"tex",samples:n.msaa}),this.ground.resize(t*n.refl,e*n.refl),this.atmos.resize(t,e),this.post.resize(t,e),zt.uRes.value.set(t,e)}output(t,e){this.renderer.setSize(t,e,!1)}pose(t){zt.uTime.value=t;let e=this.camera,n=iu(e,t);return n.L=n.shot.look,this.vp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),iu(this.prevCam,t-td,n.i),this.vpPrev.multiplyMatrices(this.prevCam.projectionMatrix,this.prevCam.matrixWorldInverse),this.flicker(t),this.traffic.update(t),this.figure.update(t),this.kickers(n),n}flicker(t){let e=zt.uFlick.value,n=[[2.31,2.36],[7.05,7.09],[16.05,16.1],[17.32,17.36],[17.41,17.44],[18.66,18.74],[18.84,18.88],[18.98,19.1],[19.18,19.36],[19.42,21]],s=.94+.06*Mn(t*31,3);for(let[o,u]of n)t>=o&&t<u&&(s=.02);t>18.6&&(s*=.72+.28*Cr(Math.floor(t*24))),e[1]=s;let r=Math.floor(t*1.7)%2;e[2]=r?1:.03,e[3]=r?.03:1;let a=t*.9%1;for(let o=0;o<3;o++)e[4+o]=.35+.75*Math.max(0,1-Math.abs((a*3.4-(2-o)+3.4)%3.4)*.85);e[7]=Cr(Math.floor(t*11))<.16?.1:.85+.15*Mn(t*23,9),zt.uPLp.value[2].set(-2.1,5.9,1.75,.35),zt.uPLc.value[2].set(1.9,.5,.3).multiplyScalar(s)}kickers(t){let e=zt.uPLp.value,n=zt.uPLc.value,s=t.i===2?1:0;n[3].set(.12,1,1.05).multiplyScalar(2.1*s),e[3].set(-1.9,2.15,-14,.12),s&&(n[1].set(1,.3,.08).multiplyScalar(2.7),e[1].set(1.75,2,-13.9,.12))}frame(t){this.draw(this.pose(t),t)}draw(t,e){let n=this.renderer,s=this.camera,r=this.tier,a=t.L||{},o=this.post,u=this.atmos.look,c=this.city.board.material.uniforms;c.uAd.value=t.i===3?Math.min(1,Math.max(0,t.u-.14)*2.6):0,c.uGlitch.value=t.i===3?1:.25;let l=this.ground.mat.uniforms;l.uF0.value=a.f0??.035,this.still||(l.uRipK.value=a.rip??1),this.rain.u.uAmt.value=u.uRain.value=a.rain??1,u.uSteam.value=a.steam??1,u.uFog.value=r.fog*(a.fog??1);for(let p of this.chunks)p.renderOrder=p.userData.c.distanceTo(s.position);this.traffic.renderShadow(n,this.scene);let f=s.rotation.x-s.fov*Math.PI/360-Math.abs(Math.sin(s.rotation.z))*.5;(this.ground.mesh.visible=f<.02)&&(r.lite&&this.chunks.forEach(p=>p.material=this.solidLite),this.ground.render(n,this.scene,s,ed),r.lite&&this.chunks.forEach(p=>p.material=this.solid)),n.setRenderTarget(this.rt),n.setClearColor(0,1),n.clear(),n.render(this.scene,s);let h=this.rt.depthTexture;this.atmos.setCamera(s,h),this.atmos.comp.u.uDof.value.set(t.ap,t.focus,t.max,0),this.atmos.render(n,this.rt.texture,o.r.hdr),o.dof(n,t.max),r.mbTaps&&t.shot&&(this.traffic.renderVelocity(n,o.r.vel,this.vp,this.vpPrev,h,s,td),o.motion(n,s,this.vp,this.vpPrev,h,o.r.vel.texture)),this.umbrella(s),this.rain.umbrella(this.figure),this.rain.update(s,t,h,this.w,this.h),n.setRenderTarget(o.r.hdr2),n.render(this.rain.scene,s);let d=o.film.u;d.uExp.value=1.6*(a.exp??1),d.uBlack.value=t.black??a.black??.002,d.uTime.value=e,o.finish(n,o.r.hdr2)}umbrella(t){let e=this.renderer,n=this.figure,s=this.post,r=n.cu;r.tDepth.value=this.rt.depthTexture,r.uNear.value=t.near,r.uFar.value=t.far,r.uRes.value.set(this.w,this.h),t.getWorldDirection(r.uFwd.value);let a=n.root.position.distanceTo(t.position);r.uDetail.value=1-Math.min(1,Math.max(0,(a-7)/9))*.85,r.tBack.value=s.r.hdr3.texture;for(let o of this.tier.lite&&a>8?[n.outer]:[n.inner,n.outer])s.copy(e,s.r.hdr2,s.r.hdr3),e.setRenderTarget(s.r.hdr2),e.render(o.userData.s,t)}time(t,e=2){let n=this.renderer.getContext(),s=new Uint8Array(4),r=()=>{this.renderer.setRenderTarget(null),n.readPixels(0,0,1,1,n.RGBA,n.UNSIGNED_BYTE,s)};this.frame(t),r();let a=performance.now();for(let o=1;o<=e;o++)this.frame(t+o*.02);return r(),(performance.now()-a)/e}seek(t){return this.frame(t),this.canvas.toDataURL("image/jpeg",.93)}quiet(){this.rain.scene.visible=!1,this.post.film.u.uGrain.value=0,zt.uFlick.value.fill(1),this.flicker=()=>{},this.ground.mat.uniforms.uRipK.value=0,this.still=!0}dump(t,e=1){return this._dbg||=Ae("uniform sampler2D t; uniform float k; void main(){ vec3 c = texture(t, vUv).rgb*k; o = vec4(pow(c/(1. + c), vec3(1./2.2)), 1.); }",{t:{value:null},k:{value:1}}),this._dbg.u.t.value=t,this._dbg.u.k.value=e,ge(this.renderer,this._dbg,null),this.canvas.toDataURL("image/jpeg",.93)}free(t,e,n,s={}){zt.uTime.value=s.T||2,this.traffic.update(zt.uTime.value),this.figure.update(zt.uTime.value);let r=this.camera;return r.position.set(...t),r.up.set(0,1,0),r.lookAt(...e),r.fov=n,r.updateProjectionMatrix(),r.updateMatrixWorld(!0),this.draw({i:0,u:0,ap:s.ap??0,focus:s.focus??10,max:s.max??0},zt.uTime.value),this.canvas.toDataURL("image/jpeg",.93)}};var zr=new URLSearchParams(location.search),rd=document.getElementById("stage"),dl=document.getElementById("c"),pu=document.getElementById("msg"),sd=()=>{window.__film.renderer.getContext().isContextLost()||(dl.classList.add("on"),pu.classList.add("off"),window.__ready=!0)},mu=i=>{pu.textContent=i,pu.classList.remove("off")};function du(i=2560){let t=Math.min(window.devicePixelRatio||1,2),e=Math.min(i,Math.max(320,Math.round(rd.clientWidth*t)));return[e,Math.round(e*9/16)]}async function S_(){let i=new fl(dl,zr.get("tier"),zr.has("still"));await i.load(),window.__film=i;let t=+zr.get("w")||0;if(zr.has("still")){i.output(t||1280,Math.round((t||1280)*9/16)),i.resize(t||1280),i.frame(0),sd();return}let[e]=du();i.output(...du());let n=t||1280,s=!1;if(!t)if(i.resize(640),i.frame(1),i.frame(10.8),i.tierName==="soft")i.resize(448),n=Math.max(384,Math.min(640,448*Math.sqrt(100/i.time(12,2))));else{let p=b=>(i.resize(b),Math.max(i.time(2.5,4),i.time(17,4))),x=p(640),m=p(1280);m>44&&(i.build("mid"),await i.compile(),i.resize(640),i.frame(1),i.frame(10.8),x=p(640),m=p(1280));let g=640*640,_=1280*1280,S=Math.max((m-x)/(_-g),.4*m/_),y=Math.max(0,m-S*_),E=b=>Math.sqrt(Math.max(0,(b-y)/S));n=E(14.2),n<880&&(n=Math.min(1120,E(27)),s=!0),n=Math.min(1920,e,Math.max(640,n))}i.resize(n);let r=+zr.get("t")||0,a=performance.now(),o=-1,u=0,c=0,l=!1;new ResizeObserver(()=>l=!0).observe(rd);let f=h=>{requestAnimationFrame(f);let d=(h-a)/1e3;a=h,d>0&&d<1&&(r+=d,c++>2&&(u+=d));let p=r%eu,x=nu(p);if(x!==o){let m=c>20?u/(c-3)*1e3:0,g=i.tierName==="soft"?135:s?37:18.6;!t&&m>g&&i.w>(i.tierName==="soft"?320:560)&&i.resize(i.w*Math.max(.78,Math.min(.92,Math.sqrt(g/m)))),o=x,u=0,c=0}l&&(l=!1,i.output(...du())),i.frame(p)};i.frame(r%eu),sd(),requestAnimationFrame(h=>{a=h,requestAnimationFrame(f)})}async function b_(){for(let i=0;i<40;i++){let t=document.createElement("canvas").getContext("webgl2");if(t&&(t.readPixels(0,0,1,1,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),await new Promise(e=>setTimeout(e,0)),!t.isContextLost()))return t.getExtension("WEBGL_lose_context")?.loseContext(),!0;await new Promise(e=>setTimeout(e,60))}return!1}dl.addEventListener("webglcontextlost",i=>{i.preventDefault(),mu("\uADF8\uB798\uD53D \uC7A5\uCE58\uB97C \uB2E4\uC2DC \uC5F0\uACB0\uD558\uB294 \uC911")});dl.addEventListener("webglcontextrestored",()=>location.reload());b_().then(i=>i?S_():mu("\uC774 \uC7A5\uBA74\uC744 \uBCF4\uB824\uBA74 WebGL2\uB97C \uC9C0\uC6D0\uD558\uB294 \uBE0C\uB77C\uC6B0\uC800\uAC00 \uD544\uC694\uD569\uB2C8\uB2E4")).catch(i=>{console.error(i),window.__error=String(i&&i.stack||i),mu("\uC7A5\uBA74\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4")});
