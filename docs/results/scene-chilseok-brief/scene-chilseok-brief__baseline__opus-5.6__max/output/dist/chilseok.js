(()=>{var zh=0,Kl=1,kh=2;var Or=1,Gh=2,ir=3,Ei=0,ln=1,re=2,Yi=0,as=1,ui=2,Ql=3,jl=4,Ci=5;var Cs=100,Vh=101,Hh=102,Wh=103,Xh=104,qh=200,ls=201,Yh=202,Zh=203,Rs=204,Ri=205,Jh=206,$h=207,Kh=208,Qh=209,jh=210,tu=211,eu=212,nu=213,iu=214,Bo=0,zo=1,ko=2,Ks=3,Go=4,Vo=5,Ho=6,Wo=7,tc=0,su=1,ru=2,Pi=0,ec=1,nc=2,ic=3,sc=4,rc=5,oc=6,ac=7;var lc=300,Zi=301,cs=302,Br=303,zr=304,Ss=1e3,Jn=1001,Xo=1002,en=1003,ga=1004;var cc=1005;var on=1006,ou=1007;var Ii=1008;var Dn=1009,hc=1010,uc=1011,sr=1012,xa=1013,di=1014,Hn=1015,Nn=1016,va=1017,_a=1018,Ps=1020,dc=35902,fc=35899,pc=1021,mc=1022,Wn=1023,bi=1026,Li=1027,ya=1028,Ma=1029,hs=1030,Sa=1031;var ba=1033,kr=33776,Gr=33777,Vr=33778,Hr=33779,wa=35840,Aa=35841,Ta=35842,Ea=35843,Ca=36196,Ra=37492,Pa=37496,Ia=37488,La=37489,Wr=37490,Da=37491,Na=37808,Ua=37809,Fa=37810,Oa=37811,Ba=37812,za=37813,ka=37814,Ga=37815,Va=37816,Ha=37817,Wa=37818,Xa=37819,qa=37820,Ya=37821,Za=36492,Ja=36494,$a=36495,Ka=36283,Qa=36284,Xr=36285,ja=36286;var _r=2300,qo=2301,Fo=2302,Wl=2303,Xl=2400,ql=2401,Yl=2402;var au=3200;var gc=0,lu=1,fi="",Mn="srgb",yr="srgb-linear",Mr="linear",Oe="srgb";var Oo=7680;var cu=519,hu=512,uu=513,du=514,xc=515,fu=516,pu=517,vc=518,_c=519,mu=35044,pi=35048;var yc="300 es",$n=2e3,Sr=2001;function Qd(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}var jd={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(jd.Float16Array=Float16Array);function tf(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function br(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function gu(){let n=br("canvas");return n.style.display="block",n}var ch={},Qs=null;function Mc(...n){let t="THREE."+n.shift();Qs?Qs("log",t,...n):console.log(t,...n)}function xu(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Qt(...n){n=xu(n);let t="THREE."+n.shift();if(Qs)Qs("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function Kt(...n){n=xu(n);let t="THREE."+n.shift();if(Qs)Qs("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function Si(...n){let t=n.join(" ");t in ch||(ch[t]=!0,Qt(...n))}function vu(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var _u={[Bo]:Bo,[ko]:Ho,[Go]:Go,[Ks]:Vo,[zo]:zo,[Ho]:ko,[Wo]:Wo,[Vo]:Ks},wi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},wn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var vl=Math.PI/180,Yo=180/Math.PI;function qr(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(wn[n&255]+wn[n>>8&255]+wn[n>>16&255]+wn[n>>24&255]+"-"+wn[t&255]+wn[t>>8&255]+"-"+wn[t>>16&15|64]+wn[t>>24&255]+"-"+wn[e&63|128]+wn[e>>8&255]+"-"+wn[e>>16&255]+wn[e>>24&255]+wn[i&255]+wn[i>>8&255]+wn[i>>16&255]+wn[i>>24&255]).toLowerCase()}function xe(n,t,e){return Math.max(t,Math.min(e,n))}function ef(n,t){return(n%t+t)%t}function _l(n,t,e){return(1-e)*n+e*t}function tl(n){return Math.pow(2,Math.floor(Math.log2(n)))}function Sc(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function nf(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=Sc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function sf(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=Sc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}var Cc=class Cc{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=xe(this.x,t.x,e.x),this.y=xe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=xe(this.x,t,e),this.y=xe(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(xe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(xe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Cc.prototype.isVector2=!0;var ie=Cc,an=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let c=i[s+0],l=i[s+1],h=i[s+2],d=i[s+3],f=r[o+0],p=r[o+1],g=r[o+2],_=r[o+3];if(d!==_||c!==f||l!==p||h!==g){let x=c*f+l*p+h*g+d*_;x<0&&(f=-f,p=-p,g=-g,_=-_,x=-x);let u=1-a;if(x<.9995){let v=Math.acos(x),b=Math.sin(v);u=Math.sin(u*v)/b,a=Math.sin(a*v)/b,c=c*u+f*a,l=l*u+p*a,h=h*u+g*a,d=d*u+_*a}else{c=c*u+f*a,l=l*u+p*a,h=h*u+g*a,d=d*u+_*a;let v=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=v,l*=v,h*=v,d*=v}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],c=i[s+1],l=i[s+2],h=i[s+3],d=r[o],f=r[o+1],p=r[o+2],g=r[o+3];return t[e]=a*g+h*d+c*p-l*f,t[e+1]=c*g+h*f+l*d-a*p,t[e+2]=l*g+h*p+a*f-c*d,t[e+3]=h*g-a*d-c*f-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),h=a(s/2),d=a(r/2),f=c(i/2),p=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*h*d+l*p*g,this._y=l*p*d-f*h*g,this._z=l*h*g+f*p*d,this._w=l*h*d-f*p*g;break;case"YXZ":this._x=f*h*d+l*p*g,this._y=l*p*d-f*h*g,this._z=l*h*g-f*p*d,this._w=l*h*d+f*p*g;break;case"ZXY":this._x=f*h*d-l*p*g,this._y=l*p*d+f*h*g,this._z=l*h*g+f*p*d,this._w=l*h*d-f*p*g;break;case"ZYX":this._x=f*h*d-l*p*g,this._y=l*p*d+f*h*g,this._z=l*h*g-f*p*d,this._w=l*h*d+f*p*g;break;case"YZX":this._x=f*h*d+l*p*g,this._y=l*p*d+f*h*g,this._z=l*h*g-f*p*d,this._w=l*h*d-f*p*g;break;case"XZY":this._x=f*h*d-l*p*g,this._y=l*p*d-f*h*g,this._z=l*h*g+f*p*d,this._w=l*h*d+f*p*g;break;default:Qt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],d=e[10],f=i+a+d;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(i>a&&i>d){let p=2*Math.sqrt(1+i-a-d);this._w=(h-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>d){let p=2*Math.sqrt(1+a-i-d);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-i-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(xe(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=i*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-i*l,this._z=r*h+o*l+i*c-s*a,this._w=o*h-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Rc=class Rc{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(hh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(hh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),h=2*(a*e-r*s),d=2*(r*i-o*e);return this.x=e+c*l+o*d-a*h,this.y=i+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=xe(this.x,t.x,e.x),this.y=xe(this.y,t.y,e.y),this.z=xe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=xe(this.x,t,e),this.y=xe(this.y,t,e),this.z=xe(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(xe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return yl.copy(this).projectOnVector(t),this.sub(yl)}reflect(t){return this.sub(yl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(xe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Rc.prototype.isVector3=!0;var B=Rc,yl=new B,hh=new an,Pc=class Pc{constructor(t,e,i,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l)}set(t,e,i,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=i,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],h=i[4],d=i[7],f=i[2],p=i[5],g=i[8],_=s[0],x=s[3],u=s[6],v=s[1],b=s[4],S=s[7],T=s[2],y=s[5],m=s[8];return r[0]=o*_+a*v+c*T,r[3]=o*x+a*b+c*y,r[6]=o*u+a*S+c*m,r[1]=l*_+h*v+d*T,r[4]=l*x+h*b+d*y,r[7]=l*u+h*S+d*m,r[2]=f*_+p*v+g*T,r[5]=f*x+p*b+g*y,r[8]=f*u+p*S+g*m,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-i*r*h+i*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=h*o-a*l,f=a*c-h*r,p=l*r-o*c,g=e*d+i*f+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/g;return t[0]=d*_,t[1]=(s*l-h*i)*_,t[2]=(a*i-s*o)*_,t[3]=f*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=p*_,t[7]=(i*c-l*e)*_,t[8]=(o*e-i*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return Si("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ml.makeScale(t,e)),this}rotate(t){return Si("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ml.makeRotation(-t)),this}translate(t,e){return Si("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ml.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Pc.prototype.isMatrix3=!0;var se=Pc,Ml=new se,uh=new se().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),dh=new se().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function rf(){let n={enabled:!0,workingColorSpace:yr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Oe&&(s.r=Wi(s.r),s.g=Wi(s.g),s.b=Wi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Oe&&(s.r=$s(s.r),s.g=$s(s.g),s.b=$s(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===fi?Mr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[yr]:{primaries:t,whitePoint:i,transfer:Mr,toXYZ:uh,fromXYZ:dh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Mn},outputColorSpaceConfig:{drawingBufferColorSpace:Mn}},[Mn]:{primaries:t,whitePoint:i,transfer:Oe,toXYZ:uh,fromXYZ:dh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Mn}}}),n}var ye=rf();function Wi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function $s(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Fs,Zo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Fs===void 0&&(Fs=br("canvas")),Fs.width=t.width,Fs.height=t.height;let s=Fs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Fs}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=br("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Wi(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Wi(e[i]/255)*255):e[i]=Wi(e[i]);return{data:e,width:t.width,height:t.height}}else return Qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},of=0,js=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:of++}),this.uuid=qr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Sl(s[o].image)):r.push(Sl(s[o]))}else r=Sl(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Sl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Zo.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Qt("Texture: Unable to serialize Texture."),{})}var af=0,bl=new B,In=class n extends wi{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Jn,s=Jn,r=on,o=Ii,a=Wn,c=Dn,l=n.DEFAULT_ANISOTROPY,h=fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:af++}),this.uuid=qr(),this.name="",this.source=new js(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ie(0,0),this.repeat=new ie(1,1),this.center=new ie(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new se,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(bl).x}get height(){return this.source.getSize(bl).y}get depth(){return this.source.getSize(bl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==lc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ss:t.x=t.x-Math.floor(t.x);break;case Jn:t.x=t.x<0?0:1;break;case Xo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ss:t.y=t.y-Math.floor(t.y);break;case Jn:t.y=t.y<0?0:1;break;case Xo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};In.DEFAULT_IMAGE=null;In.DEFAULT_MAPPING=lc;In.DEFAULT_ANISOTROPY=1;var Ic=class Ic{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=xe(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,c=t.elements,l=c[0],h=c[4],d=c[8],f=c[1],p=c[5],g=c[9],_=c[2],x=c[6],u=c[10];if(Math.abs(h-f)<.01&&Math.abs(d-_)<.01&&Math.abs(g-x)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+_)<.1&&Math.abs(g+x)<.1&&Math.abs(l+p+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(l+1)/2,S=(p+1)/2,T=(u+1)/2,y=(h+f)/4,m=(d+_)/4,M=(g+x)/4;return b>S&&b>T?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=y/i,r=m/i):S>T?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=y/s,r=M/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=m/r,s=M/r),this.set(i,s,r,e),this}let v=Math.sqrt((x-g)*(x-g)+(d-_)*(d-_)+(f-h)*(f-h));return Math.abs(v)<.001&&(v=1),this.x=(x-g)/v,this.y=(d-_)/v,this.z=(f-h)/v,this.w=Math.acos((l+p+u-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=xe(this.x,t.x,e.x),this.y=xe(this.y,t.y,e.y),this.z=xe(this.z,t.z,e.z),this.w=xe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=xe(this.x,t,e),this.y=xe(this.y,t,e),this.z=xe(this.z,t,e),this.w=xe(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(xe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Ic.prototype.isVector4=!0;var Be=Ic,Jo=class extends wi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:on,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Be(0,0,t,e),this.scissorTest=!1,this.viewport=new Be(0,0,t,e),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new In({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:on,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],c=a.images?a.images[0]:a.image;c.width=t,c.height=e,c.depth=i,a.isData3DTexture!==!0&&(a.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new js(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Tn=class extends Jo{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},wr=class extends In{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var $o=class extends In{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ma=class ma{constructor(t,e,i,s,r,o,a,c,l,h,d,f,p,g,_,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l,h,d,f,p,g,_,x)}set(t,e,i,s,r,o,a,c,l,h,d,f,p,g,_,x){let u=this.elements;return u[0]=t,u[4]=e,u[8]=i,u[12]=s,u[1]=r,u[5]=o,u[9]=a,u[13]=c,u[2]=l,u[6]=h,u[10]=d,u[14]=f,u[3]=p,u[7]=g,u[11]=_,u[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ma().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/Os.setFromMatrixColumn(t,0).length(),r=1/Os.setFromMatrixColumn(t,1).length(),o=1/Os.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let f=o*h,p=o*d,g=a*h,_=a*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=p+g*l,e[5]=f-_*l,e[9]=-a*c,e[2]=_-f*l,e[6]=g+p*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*h,p=c*d,g=l*h,_=l*d;e[0]=f+_*a,e[4]=g*a-p,e[8]=o*l,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=p*a-g,e[6]=_+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*h,p=c*d,g=l*h,_=l*d;e[0]=f-_*a,e[4]=-o*d,e[8]=g+p*a,e[1]=p+g*a,e[5]=o*h,e[9]=_-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*h,p=o*d,g=a*h,_=a*d;e[0]=c*h,e[4]=g*l-p,e[8]=f*l+_,e[1]=c*d,e[5]=_*l+f,e[9]=p*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,p=o*l,g=a*c,_=a*l;e[0]=c*h,e[4]=_-f*d,e[8]=g*d+p,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=p*d+g,e[10]=f-_*d}else if(t.order==="XZY"){let f=o*c,p=o*l,g=a*c,_=a*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=f*d+_,e[5]=o*h,e[9]=p*d-g,e[2]=g*d-p,e[6]=a*h,e[10]=_*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(lf,t,cf)}lookAt(t,e,i){let s=this.elements;return zn.subVectors(t,e),zn.lengthSq()===0&&(zn.z=1),zn.normalize(),Ki.crossVectors(i,zn),Ki.lengthSq()===0&&(Math.abs(i.z)===1?zn.x+=1e-4:zn.z+=1e-4,zn.normalize(),Ki.crossVectors(i,zn)),Ki.normalize(),ao.crossVectors(zn,Ki),s[0]=Ki.x,s[4]=ao.x,s[8]=zn.x,s[1]=Ki.y,s[5]=ao.y,s[9]=zn.y,s[2]=Ki.z,s[6]=ao.z,s[10]=zn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],h=i[1],d=i[5],f=i[9],p=i[13],g=i[2],_=i[6],x=i[10],u=i[14],v=i[3],b=i[7],S=i[11],T=i[15],y=s[0],m=s[4],M=s[8],E=s[12],C=s[1],D=s[5],U=s[9],I=s[13],F=s[2],k=s[6],G=s[10],V=s[14],H=s[3],z=s[7],P=s[11],J=s[15];return r[0]=o*y+a*C+c*F+l*H,r[4]=o*m+a*D+c*k+l*z,r[8]=o*M+a*U+c*G+l*P,r[12]=o*E+a*I+c*V+l*J,r[1]=h*y+d*C+f*F+p*H,r[5]=h*m+d*D+f*k+p*z,r[9]=h*M+d*U+f*G+p*P,r[13]=h*E+d*I+f*V+p*J,r[2]=g*y+_*C+x*F+u*H,r[6]=g*m+_*D+x*k+u*z,r[10]=g*M+_*U+x*G+u*P,r[14]=g*E+_*I+x*V+u*J,r[3]=v*y+b*C+S*F+T*H,r[7]=v*m+b*D+S*k+T*z,r[11]=v*M+b*U+S*G+T*P,r[15]=v*E+b*I+S*V+T*J,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],d=t[6],f=t[10],p=t[14],g=t[3],_=t[7],x=t[11],u=t[15],v=c*p-l*f,b=a*p-l*d,S=a*f-c*d,T=o*p-l*h,y=o*f-c*h,m=o*d-a*h;return e*(_*v-x*b+u*S)-i*(g*v-x*T+u*y)+s*(g*b-_*T+u*m)-r*(g*S-_*y+x*m)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],h=t[10];return e*(o*h-a*l)-i*(r*h-a*c)+s*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=t[9],f=t[10],p=t[11],g=t[12],_=t[13],x=t[14],u=t[15],v=e*a-i*o,b=e*c-s*o,S=e*l-r*o,T=i*c-s*a,y=i*l-r*a,m=s*l-r*c,M=h*_-d*g,E=h*x-f*g,C=h*u-p*g,D=d*x-f*_,U=d*u-p*_,I=f*u-p*x,F=v*I-b*U+S*D+T*C-y*E+m*M;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/F;return t[0]=(a*I-c*U+l*D)*k,t[1]=(s*U-i*I-r*D)*k,t[2]=(_*m-x*y+u*T)*k,t[3]=(f*y-d*m-p*T)*k,t[4]=(c*C-o*I-l*E)*k,t[5]=(e*I-s*C+r*E)*k,t[6]=(x*S-g*m-u*b)*k,t[7]=(h*m-f*S+p*b)*k,t[8]=(o*U-a*C+l*M)*k,t[9]=(i*C-e*U-r*M)*k,t[10]=(g*y-_*S+u*v)*k,t[11]=(d*S-h*y-p*v)*k,t[12]=(a*E-o*D-c*M)*k,t[13]=(e*D-i*E+s*M)*k,t[14]=(_*b-g*T-x*v)*k,t[15]=(h*T-d*b+f*v)*k,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+i,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,d=a+a,f=r*l,p=r*h,g=r*d,_=o*h,x=o*d,u=a*d,v=c*l,b=c*h,S=c*d,T=i.x,y=i.y,m=i.z;return s[0]=(1-(_+u))*T,s[1]=(p+S)*T,s[2]=(g-b)*T,s[3]=0,s[4]=(p-S)*y,s[5]=(1-(f+u))*y,s[6]=(x+v)*y,s[7]=0,s[8]=(g+b)*m,s[9]=(x-v)*m,s[10]=(1-(f+_))*m,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=Os.set(s[0],s[1],s[2]).length(),a=Os.set(s[4],s[5],s[6]).length(),c=Os.set(s[8],s[9],s[10]).length();r<0&&(o=-o),ri.copy(this);let l=1/o,h=1/a,d=1/c;return ri.elements[0]*=l,ri.elements[1]*=l,ri.elements[2]*=l,ri.elements[4]*=h,ri.elements[5]*=h,ri.elements[6]*=h,ri.elements[8]*=d,ri.elements[9]*=d,ri.elements[10]*=d,e.setFromRotationMatrix(ri),i.x=o,i.y=a,i.z=c,this}makePerspective(t,e,i,s,r,o,a=$n,c=!1){let l=this.elements,h=2*r/(e-t),d=2*r/(i-s),f=(e+t)/(e-t),p=(i+s)/(i-s),g,_;if(c)g=r/(o-r),_=o*r/(o-r);else if(a===$n)g=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===Sr)g=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=d,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=$n,c=!1){let l=this.elements,h=2/(e-t),d=2/(i-s),f=-(e+t)/(e-t),p=-(i+s)/(i-s),g,_;if(c)g=1/(o-r),_=o/(o-r);else if(a===$n)g=-2/(o-r),_=-(o+r)/(o-r);else if(a===Sr)g=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=d,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};ma.prototype.isMatrix4=!0;var ge=ma,Os=new B,ri=new ge,lf=new B(0,0,0),cf=new B(1,1,1),Ki=new B,ao=new B,zn=new B,fh=new ge,ph=new an,Kn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],f=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(xe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-xe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(xe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-xe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(xe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-xe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return fh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(fh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ph.setFromEuler(this),this.setFromQuaternion(ph,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Kn.DEFAULT_ORDER="XYZ";var Ar=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},hf=0,mh=new B,Bs=new an,zi=new ge,lo=new B,fr=new B,uf=new B,df=new an,gh=new B(1,0,0),xh=new B(0,1,0),vh=new B(0,0,1),_h={type:"added"},ff={type:"removed"},zs={type:"childadded",child:null},wl={type:"childremoved",child:null},Al=!0,Tl=!0,hi=class n extends wi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=qr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new B,e=new Kn,i=new an,s=new B(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ge},normalMatrix:{value:new se}}),this.matrix=new ge,this.matrixWorld=new ge,this.matrixAutoUpdate=Al,this.matrixWorldAutoUpdate=Tl,this.matrixWorldNeedsUpdate=!1,this.layers=new Ar,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Bs.setFromAxisAngle(t,e),this.quaternion.multiply(Bs),this}rotateOnWorldAxis(t,e){return Bs.setFromAxisAngle(t,e),this.quaternion.premultiply(Bs),this}rotateX(t){return this.rotateOnAxis(gh,t)}rotateY(t){return this.rotateOnAxis(xh,t)}rotateZ(t){return this.rotateOnAxis(vh,t)}translateOnAxis(t,e){return mh.copy(t).applyQuaternion(this.quaternion),this.position.add(mh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(gh,t)}translateY(t){return this.translateOnAxis(xh,t)}translateZ(t){return this.translateOnAxis(vh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(zi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?lo.copy(t):lo.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?zi.lookAt(fr,lo,this.up):zi.lookAt(lo,fr,this.up),this.quaternion.setFromRotationMatrix(zi),s&&(zi.extractRotation(s.matrixWorld),Bs.setFromRotationMatrix(zi),this.quaternion.premultiply(Bs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(_h),zs.child=t,this.dispatchEvent(zs),zs.child=null):Kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ff),wl.child=t,this.dispatchEvent(wl),wl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),zi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),zi.multiply(t.parent.matrixWorld)),t.applyMatrix4(zi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(_h),zs.child=t,this.dispatchEvent(zs),zs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,t,uf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,df,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),d=o(t.shapes),f=o(t.skeletons),p=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Si('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Al}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Si('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Al=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Si('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Si('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tl=t}};hi.DEFAULT_UP=new B(0,1,0);var ne=class extends hi{constructor(){super(),this.isGroup=!0,this.type="Group"}},pf={type:"move"},tr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ne,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ne,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ne,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let _ of t.hand.values()){let x=e.getJointPose(_,i),u=this._getHandJoint(l,_);x!==null&&(u.matrix.fromArray(x.transform.matrix),u.matrix.decompose(u.position,u.quaternion,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=x.radius),u.visible=x!==null}let h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],f=h.position.distanceTo(d.position),p=.02,g=.005;l.inputState.pinching&&f>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(pf)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new ne;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},yu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},oi={h:0,s:0,l:0},xs={h:0,s:0,l:0};function El(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var $t=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Mn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ye.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=ye.workingColorSpace){return this.r=t,this.g=e,this.b=i,ye.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=ye.workingColorSpace){if(t=ef(t,1),e=xe(e,0,1),i=xe(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=El(o,r,t+1/3),this.g=El(o,r,t),this.b=El(o,r,t-1/3)}return ye.colorSpaceToWorking(this,s),this}setStyle(t,e=Mn){function i(r){r!==void 0&&parseFloat(r)<1&&Qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Mn){let i=yu[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Wi(t.r),this.g=Wi(t.g),this.b=Wi(t.b),this}copyLinearToSRGB(t){return this.r=$s(t.r),this.g=$s(t.g),this.b=$s(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Mn){return ye.workingToColorSpace(An.copy(this),t),Math.round(xe(An.r*255,0,255))*65536+Math.round(xe(An.g*255,0,255))*256+Math.round(xe(An.b*255,0,255))}getHexString(t=Mn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ye.workingColorSpace){ye.workingToColorSpace(An.copy(this),e);let i=An.r,s=An.g,r=An.b,o=Math.max(i,s,r),a=Math.min(i,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case i:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-i)/d+2;break;case r:c=(i-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ye.workingColorSpace){return ye.workingToColorSpace(An.copy(this),e),t.r=An.r,t.g=An.g,t.b=An.b,t}getStyle(t=Mn){ye.workingToColorSpace(An.copy(this),t);let e=An.r,i=An.g,s=An.b;return t!==Mn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(oi),this.setHSL(oi.h+t,oi.s+e,oi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(oi),t.getHSL(xs),oi.s===0&&(oi.h=xs.h),xs.s===0&&(xs.h=oi.h);let i=_l(oi.h,xs.h,e),s=_l(oi.s,xs.s,e),r=_l(oi.l,xs.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},An=new $t;$t.NAMES=yu;var bs=class extends hi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Kn,this.environmentIntensity=1,this.environmentRotation=new Kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ai=new B,ki=new B,Cl=new B,Gi=new B,ks=new B,Gs=new B,yh=new B,Rl=new B,Pl=new B,Il=new B,Ll=new Be,Dl=new Be,Nl=new Be,Tr=class n{constructor(t=new B,e=new B,i=new B){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),ai.subVectors(t,e),s.cross(ai);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){ai.subVectors(s,e),ki.subVectors(i,e),Cl.subVectors(t,e);let o=ai.dot(ai),a=ai.dot(ki),c=ai.dot(Cl),l=ki.dot(ki),h=ki.dot(Cl),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;let f=1/d,p=(l*c-a*h)*f,g=(o*h-a*c)*f;return r.set(1-p-g,g,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Gi)===null?!1:Gi.x>=0&&Gi.y>=0&&Gi.x+Gi.y<=1}static getInterpolation(t,e,i,s,r,o,a,c){return this.getBarycoord(t,e,i,s,Gi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Gi.x),c.addScaledVector(o,Gi.y),c.addScaledVector(a,Gi.z),c)}static getInterpolatedAttribute(t,e,i,s,r,o){return Ll.setScalar(0),Dl.setScalar(0),Nl.setScalar(0),Ll.fromBufferAttribute(t,e),Dl.fromBufferAttribute(t,i),Nl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Ll,r.x),o.addScaledVector(Dl,r.y),o.addScaledVector(Nl,r.z),o}static isFrontFacing(t,e,i,s){return ai.subVectors(i,e),ki.subVectors(t,e),ai.cross(ki).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ai.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),ai.cross(ki).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,o,a;ks.subVectors(s,i),Gs.subVectors(r,i),Rl.subVectors(t,i);let c=ks.dot(Rl),l=Gs.dot(Rl);if(c<=0&&l<=0)return e.copy(i);Pl.subVectors(t,s);let h=ks.dot(Pl),d=Gs.dot(Pl);if(h>=0&&d<=h)return e.copy(s);let f=c*d-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),e.copy(i).addScaledVector(ks,o);Il.subVectors(t,r);let p=ks.dot(Il),g=Gs.dot(Il);if(g>=0&&p<=g)return e.copy(r);let _=p*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(i).addScaledVector(Gs,a);let x=h*g-p*d;if(x<=0&&d-h>=0&&p-g>=0)return yh.subVectors(r,s),a=(d-h)/(d-h+(p-g)),e.copy(s).addScaledVector(yh,a);let u=1/(x+_+f);return o=_*u,a=f*u,e.copy(i).addScaledVector(ks,o).addScaledVector(Gs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ai=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(li.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(li.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=li.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,li):li.fromBufferAttribute(r,o),li.applyMatrix4(t.matrixWorld),this.expandByPoint(li);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),co.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),co.copy(i.boundingBox)),co.applyMatrix4(t.matrixWorld),this.union(co)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,li),li.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(pr),ho.subVectors(this.max,pr),Vs.subVectors(t.a,pr),Hs.subVectors(t.b,pr),Ws.subVectors(t.c,pr),!Ul(mf,Vs,Hs,Ws,ho)))return!1;Qi.subVectors(Hs,Vs),ji.subVectors(Ws,Hs),vs.subVectors(Vs,Ws);let e=[0,-Qi.z,Qi.y,0,-ji.z,ji.y,0,-vs.z,vs.y,Qi.z,0,-Qi.x,ji.z,0,-ji.x,vs.z,0,-vs.x,-Qi.y,Qi.x,0,-ji.y,ji.x,0,-vs.y,vs.x,0];return Ul(e,Vs,Hs,Ws,ho)?(uo.crossVectors(Qi,ji),e=[uo.x,uo.y,uo.z],Ul(e,Vs,Hs,Ws,ho)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,li).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(li).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Vi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Vi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Vi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Vi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Vi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Vi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Vi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Vi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Vi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Vi=[new B,new B,new B,new B,new B,new B,new B,new B],li=new B,co=new Ai,Vs=new B,Hs=new B,Ws=new B,Qi=new B,ji=new B,vs=new B,pr=new B,ho=new B,uo=new B,_s=new B,mf=[1,0,0,0,1,0,0,0,1];function Ul(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){_s.fromArray(n,r);let a=s.x*Math.abs(_s.x)+s.y*Math.abs(_s.y)+s.z*Math.abs(_s.z),c=t.dot(_s),l=e.dot(_s),h=i.dot(_s);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var dn=new B,fo=new ie,gf=0,ue=class extends wi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:gf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=mu,this.updateRanges=[],this.gpuType=Hn,this.version=0,this._normalizationScale=t!==void 0?Sc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)fo.fromBufferAttribute(this,e),fo.applyMatrix3(t),this.setXY(e,fo.x,fo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)dn.fromBufferAttribute(this,e),dn.applyMatrix3(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)dn.fromBufferAttribute(this,e),dn.applyMatrix4(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)dn.fromBufferAttribute(this,e),dn.applyNormalMatrix(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)dn.fromBufferAttribute(this,e),dn.transformDirection(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):nf(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):sf(t,this.array)}};var Er=class extends ue{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Cr=class extends ue{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var rn=class extends ue{constructor(t,e,i){super(new Float32Array(t),e,i)}},xf=new Ai,mr=new B,Fl=new B,Xi=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):xf.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;mr.subVectors(t,this.center);let e=mr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(mr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Fl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(mr.copy(t.center).add(Fl)),this.expandByPoint(mr.copy(t.center).sub(Fl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},vf=0,Zn=new ge,Ol=new hi,Xs=new B,kn=new Ai,gr=new Ai,yi=new B,po=new B,mo=new B,Je=class n extends wi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:vf++}),this.uuid=qr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Qd(t)?Cr:Er)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new se().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Zn.makeRotationFromQuaternion(t),this.applyMatrix4(Zn),this}rotateX(t){return Zn.makeRotationX(t),this.applyMatrix4(Zn),this}rotateY(t){return Zn.makeRotationY(t),this.applyMatrix4(Zn),this}rotateZ(t){return Zn.makeRotationZ(t),this.applyMatrix4(Zn),this}translate(t,e,i){return Zn.makeTranslation(t,e,i),this.applyMatrix4(Zn),this}scale(t,e,i){return Zn.makeScale(t,e,i),this.applyMatrix4(Zn),this}lookAt(t){return Ol.lookAt(t),Ol.updateMatrix(),this.applyMatrix4(Ol.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xs).negate(),this.translate(Xs.x,Xs.y,Xs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new rn(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ai);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];kn.setFromBufferAttribute(r),this.morphTargetsRelative?(po.addVectors(this.boundingBox.min,kn.min),mo.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(po),this.boundingBox.expandByPoint(mo)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Xi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let i=this.boundingSphere.center;if(kn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];gr.setFromBufferAttribute(a),this.morphTargetsRelative?(po.addVectors(kn.min,gr.min),mo.addVectors(kn.max,gr.max),kn.expandByPoint(po),kn.expandByPoint(mo)):(kn.expandByPoint(gr.min),kn.expandByPoint(gr.max))}kn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)yi.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(yi));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)yi.fromBufferAttribute(a,l),c&&(Xs.fromBufferAttribute(t,l),yi.add(Xs)),s=Math.max(s,i.distanceToSquared(yi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new ue(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(i.count);for(let E=0;E<i.count;E++)a[E]=new B,c[E]=new B;let h=new B,d=new B,f=new B,p=new ie,g=new ie,_=new ie,x=new B,u=new B;function v(E,C,D){l[E]=l[C]=l[D]=1,h.fromBufferAttribute(i,E),d.fromBufferAttribute(i,C),f.fromBufferAttribute(i,D),p.fromBufferAttribute(r,E),g.fromBufferAttribute(r,C),_.fromBufferAttribute(r,D),d.sub(h),f.sub(h),g.sub(p),_.sub(p);let U=1/(g.x*_.y-_.x*g.y);isFinite(U)&&(x.copy(d).multiplyScalar(_.y).addScaledVector(f,-g.y).multiplyScalar(U),u.copy(f).multiplyScalar(g.x).addScaledVector(d,-_.x).multiplyScalar(U),a[E].add(x),a[C].add(x),a[D].add(x),c[E].add(u),c[C].add(u),c[D].add(u))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let E=0,C=b.length;E<C;++E){let D=b[E],U=D.start,I=D.count;for(let F=U,k=Math.min(t.count,U+I);F<k;F+=3)v(t.getX(F+0),t.getX(F+1),t.getX(F+2))}let S=new B,T=new B,y=new B,m=new B;function M(E){y.fromBufferAttribute(s,E),m.copy(y);let C=a[E];S.copy(C),S.sub(y.multiplyScalar(y.dot(C))).normalize(),S.lengthSq()===0&&(Math.abs(m.x)<.9?S.set(1,0,0):S.set(0,1,0),S.crossVectors(m,S).normalize()),T.crossVectors(m,C);let U=T.dot(c[E])<0?-1:1;o.setXYZW(E,S.x,S.y,S.z,U)}for(let E=0,C=i.count;E<C;++E)l[E]&&M(E);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ue(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new B,r=new B,o=new B,a=new B,c=new B,l=new B,h=new B,d=new B;if(t)for(let f=0,p=t.count;f<p;f+=3){let g=t.getX(f+0),_=t.getX(f+1),x=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,x),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,g),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,x),a.add(h),c.add(h),l.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(x,l.x,l.y,l.z)}else for(let f=0,p=e.count;f<p;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)yi.fromBufferAttribute(t,e),yi.normalize(),t.setXYZ(e,yi.x,yi.y,yi.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,d=a.normalized,f=new l.constructor(c.length*h),p=0,g=0;for(let _=0,x=c.length;_<x;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*h;for(let u=0;u<h;u++)f[g++]=l[p++]}return new ue(f,h,d)}if(this.index===null)return Qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,i);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){let f=l[h],p=t(f,i);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let c in i){let l=i[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,f=l.length;d<f;d++){let p=l[d];h.push(p.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],d=r[l];for(let f=0,p=d.length;f<p;f++)h.push(d[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Bl=new B,_f=new B,yf=new se,ci=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Bl.subVectors(i,e).cross(_f.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(Bl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||yf.getNormalMatrix(t),s=this.coplanarPoint(Bl).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Mf=0,es=class extends wi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Mf++}),this.uuid=qr(),this.name="",this.type="Material",this.blending=as,this.side=Ei,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rs,this.blendDst=Ri,this.blendEquation=Cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $t(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=cu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Oo,this.stencilZFail=Oo,this.stencilZPass=Oo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Qt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new $t().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ci().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ie().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ie().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Hi=new B,zl=new B,go=new B,xo=new B,Rr=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Hi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Hi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Hi.copy(this.origin).addScaledVector(this.direction,e),Hi.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){zl.copy(t).add(e).multiplyScalar(.5),go.copy(e).sub(t).normalize(),xo.copy(this.origin).sub(zl);let r=t.distanceTo(e)*.5,o=-this.direction.dot(go),a=xo.dot(this.direction),c=-xo.dot(go),l=xo.lengthSq(),h=Math.abs(1-o*o),d,f,p,g;if(h>0)if(d=o*c-a,f=o*a-c,g=r*h,d>=0)if(f>=-g)if(f<=g){let _=1/h;d*=_,f*=_,p=d*(d+o*f+2*a)+f*(o*d+f+2*c)+l}else f=r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*c)+l;else f=-r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*c)+l;else f<=-g?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-c),r),p=-d*d+f*(f+2*c)+l):f<=g?(d=0,f=Math.min(Math.max(-r,-c),r),p=f*(f+2*c)+l):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-c),r),p=-d*d+f*(f+2*c)+l);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(zl).addScaledVector(go,f),p}intersectSphere(t,e){if(t.radius<0)return null;Hi.subVectors(t.center,this.origin);let i=Hi.dot(this.direction),s=Hi.dot(Hi)-i*i,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return l>=0?(i=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(i=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-f.z)*d,c=(t.max.z-f.z)*d):(a=(t.max.z-f.z)*d,c=(t.min.z-f.z)*d),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Hi)!==null}intersectTriangle(t,e,i,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,d=t.x-o.x,f=t.y-o.y,p=t.z-o.z,g=e.x-o.x,_=e.y-o.y,x=e.z-o.z,u=i.x-o.x,v=i.y-o.y,b=i.z-o.z,S=Math.abs(c),T=Math.abs(l),y=Math.abs(h),m,M,E,C,D,U,I,F,k,G,V,H;if(S>=T&&S>=y?(E=c,U=d,k=g,H=u,c>=0?(m=l,M=h,C=f,D=p,I=_,F=x,G=v,V=b):(m=h,M=l,C=p,D=f,I=x,F=_,G=b,V=v)):T>=y?(E=l,U=f,k=_,H=v,l>=0?(m=h,M=c,C=p,D=d,I=x,F=g,G=b,V=u):(m=c,M=h,C=d,D=p,I=g,F=x,G=u,V=b)):(E=h,U=p,k=x,H=b,h>=0?(m=c,M=l,C=d,D=f,I=g,F=_,G=u,V=v):(m=l,M=c,C=f,D=d,I=_,F=g,G=v,V=u)),E===0)return null;let z=m/E,P=M/E,J=1/E,Q=C-z*U,mt=D-P*U,X=I-z*k,ot=F-P*k,ft=G-z*H,nt=V-P*H,ut=ft*ot-nt*X,ht=Q*nt-mt*ft,ce=X*mt-ot*Q;if(s){if(ut<0||ht<0||ce<0)return null}else if((ut<0||ht<0||ce<0)&&(ut>0||ht>0||ce>0))return null;let Dt=ut+ht+ce;if(Dt===0)return null;let de=J*(ut*U+ht*k+ce*H);return(Dt>0?de<0:de>0)?null:this.at(de/Dt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ko=class extends es{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $t(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kn,this.combine=tc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Mh=new ge,ys=new Rr,vo=new Xi,Sh=new B,_o=new B,yo=new B,Mo=new B,bh=new B,wh=new B,Ah=new B,So=new ie,bo=new ie,wo=new ie,kl=new Be,Ao=new Be,Th=new B,To=new B,Ot=class extends hi{constructor(t=new Je,e=new Ko){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;i.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(o&&c){Ao.setScalar(0);for(let l=0,h=o.length;l<h;l++){let d=c[l];d!==0&&(kl.fromBufferAttribute(o[l],e),a?Ao.addScaledVector(kl,d):Ao.addScaledVector(kl.sub(i),d))}i.add(Ao)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),vo.copy(i.boundingSphere),vo.applyMatrix4(r),ys.copy(t.ray).recast(t.near),!(vo.containsPoint(ys.origin)===!1&&(ys.intersectSphere(vo,Sh)===null||ys.origin.distanceToSquared(Sh)>(t.far-t.near)**2))&&(Mh.copy(r).invert(),ys.copy(t.ray).applyMatrix4(Mh),!(i.boundingBox!==null&&ys.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ys)))}_computeIntersections(t,e,i){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){let x=f[g],u=o[x.materialIndex],v=Math.max(x.start,p.start),b=Math.min(a.count,Math.min(x.start+x.count,p.start+p.count));for(let S=v,T=b;S<T;S+=3){let y=a.getX(S),m=a.getX(S+1),M=a.getX(S+2);s=Eo(this,u,t,i,l,h,d,y,m,M),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=x.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let x=g,u=_;x<u;x+=3){let v=a.getX(x),b=a.getX(x+1),S=a.getX(x+2);s=Eo(this,o,t,i,l,h,d,v,b,S),s&&(s.faceIndex=Math.floor(x/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){let x=f[g],u=o[x.materialIndex],v=Math.max(x.start,p.start),b=Math.min(c.count,Math.min(x.start+x.count,p.start+p.count));for(let S=v,T=b;S<T;S+=3){let y=S,m=S+1,M=S+2;s=Eo(this,u,t,i,l,h,d,y,m,M),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=x.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let x=g,u=_;x<u;x+=3){let v=x,b=x+1,S=x+2;s=Eo(this,o,t,i,l,h,d,v,b,S),s&&(s.faceIndex=Math.floor(x/3),e.push(s))}}}};function Sf(n,t,e,i,s,r,o,a){let c;if(t.side===ln?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===Ei,a),c===null)return null;To.copy(a),To.applyMatrix4(n.matrixWorld);let l=e.ray.origin.distanceTo(To);return l<e.near||l>e.far?null:{distance:l,point:To.clone(),object:n}}function Eo(n,t,e,i,s,r,o,a,c,l){n.getVertexAttribute("position",a,_o),n.getVertexAttribute("position",c,yo),n.getVertexAttribute("position",l,Mo);let h=Sf(n,t,e,i,_o,yo,Mo,Th);if(h){let d=new B;Tr.getBarycoord(Th,_o,yo,Mo,d),s&&(n.getVertexAttribute("uv",a,So),n.getVertexAttribute("uv",c,bo),n.getVertexAttribute("uv",l,wo),h.uv=new ie().addScaledVector(So,d.x).addScaledVector(bo,d.y).addScaledVector(wo,d.z)),r&&(n.getVertexAttribute("uv1",a,So),n.getVertexAttribute("uv1",c,bo),n.getVertexAttribute("uv1",l,wo),h.uv1=new ie().addScaledVector(So,d.x).addScaledVector(bo,d.y).addScaledVector(wo,d.z)),o&&(n.getVertexAttribute("normal",a,bh),n.getVertexAttribute("normal",c,wh),n.getVertexAttribute("normal",l,Ah),h.normal=new B().addScaledVector(bh,d.x).addScaledVector(wh,d.y).addScaledVector(Ah,d.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new B,materialIndex:0};Tr.getNormal(_o,yo,Mo,f.normal),h.face=f,h.barycoord=d}return h}var ws=class extends In{constructor(t=null,e=1,i=1,s,r,o,a,c,l=en,h=en,d,f){super(null,o,a,c,l,h,s,r,d,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var _n=class extends ue{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},qs=new ge,Eh=new ge,Co=[],Ch=new Ai,bf=new ge,xr=new Ot,vr=new Xi,Ti=class extends Ot{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new _n(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,bf)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ai),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,qs),Ch.copy(t.boundingBox).applyMatrix4(qs),this.boundingBox.union(Ch)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Xi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,qs),vr.copy(t.boundingSphere).applyMatrix4(qs),this.boundingSphere.union(vr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(xr.geometry=this.geometry,xr.material=this.material,xr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vr.copy(this.boundingSphere),vr.applyMatrix4(i),t.ray.intersectsSphere(vr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,qs),Eh.multiplyMatrices(i,qs),xr.matrixWorld=Eh,xr.raycast(t,Co);for(let o=0,a=Co.length;o<a;o++){let c=Co[o];c.instanceId=r,c.object=this,e.push(c)}Co.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new _n(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ws(new Float32Array(s*this.count),s,this.count,ya,Hn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<i.length;l++)o+=i[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(i,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ms=new Xi,wf=new ie(.5,.5),Ro=new B,As=class{constructor(t=new ci,e=new ci,i=new ci,s=new ci,r=new ci,o=new ci){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=$n,i=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],d=r[5],f=r[6],p=r[7],g=r[8],_=r[9],x=r[10],u=r[11],v=r[12],b=r[13],S=r[14],T=r[15];if(s[0].setComponents(l-o,p-h,u-g,T-v).normalize(),s[1].setComponents(l+o,p+h,u+g,T+v).normalize(),s[2].setComponents(l+a,p+d,u+_,T+b).normalize(),s[3].setComponents(l-a,p-d,u-_,T-b).normalize(),i)s[4].setComponents(c,f,x,S).normalize(),s[5].setComponents(l-c,p-f,u-x,T-S).normalize();else if(s[4].setComponents(l-c,p-f,u-x,T-S).normalize(),e===$n)s[5].setComponents(l+c,p+f,u+x,T+S).normalize();else if(e===Sr)s[5].setComponents(c,f,x,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ms.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ms.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ms)}intersectsSprite(t){Ms.center.set(0,0,0);let e=wf.distanceTo(t.center);return Ms.radius=.7071067811865476+e,Ms.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ms)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(Ro.x=s.normal.x>0?t.max.x:t.min.x,Ro.y=s.normal.y>0?t.max.y:t.min.y,Ro.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ro)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Rh=new ge,Qo=class n{constructor(){this.coordinateSystem=$n,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Rh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new As),i[s].setFromProjectionMatrix(Rh,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new As),e[s].copy(i[s]);return this._count=t._count,this}clone(){return new n().copy(this)}};var jo=class extends es{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new $t(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ph=new ge,Zl=new Rr,Po=new Xi,Io=new B,Ts=class extends hi{constructor(t=new Je,e=new jo){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Po.copy(i.boundingSphere),Po.applyMatrix4(s),Po.radius+=r,t.ray.intersectsSphere(Po)===!1)return;Ph.copy(s).invert(),Zl.copy(t.ray).applyMatrix4(Ph);let a=r/s.getMaxScaleOnAxis(),c=a*a,l=i.index,d=i.attributes.position;if(l!==null){let f=Math.max(0,o.start),p=Math.min(l.count,o.start+o.count);for(let g=f,_=p;g<_;g++){let x=l.getX(g);Io.fromBufferAttribute(d,x),Ih(Io,x,c,s,t,e,this)}}else{let f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let g=f,_=p;g<_;g++)Io.fromBufferAttribute(d,g),Ih(Io,g,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Ih(n,t,e,i,s,r,o){let a=Zl.distanceSqToPoint(n);if(a<e){let c=new B;Zl.closestPointToPoint(n,c),c.applyMatrix4(i);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Pr=class extends In{constructor(t=[],e=Zi,i,s,r,o,a,c,l,h){super(t,e,i,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ir=class extends In{constructor(t,e,i,s,r,o,a,c,l){super(t,e,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var qi=class extends In{constructor(t,e,i=di,s,r,o,a=en,c=en,l,h=bi,d=1){if(h!==bi&&h!==Li)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:d};super(f,s,r,o,a,c,h,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new js(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Lr=class extends qi{constructor(t,e=di,i=Zi,s,r,o=en,a=en,c,l=bi){let h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,i,s,r,o,a,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Dr=class extends In{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ns=class n extends Je{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],d=[],f=0,p=0;g("z","y","x",-1,-1,i,e,t,o,r,0),g("z","y","x",1,-1,i,e,-t,o,r,1),g("x","z","y",1,1,t,i,e,s,o,2),g("x","z","y",1,-1,t,i,-e,s,o,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new rn(l,3)),this.setAttribute("normal",new rn(h,3)),this.setAttribute("uv",new rn(d,2));function g(_,x,u,v,b,S,T,y,m,M,E){let C=S/m,D=T/M,U=S/2,I=T/2,F=y/2,k=m+1,G=M+1,V=0,H=0,z=new B;for(let P=0;P<G;P++){let J=P*D-I;for(let Q=0;Q<k;Q++){let mt=Q*C-U;z[_]=mt*v,z[x]=J*b,z[u]=F,l.push(z.x,z.y,z.z),z[_]=0,z[x]=0,z[u]=y>0?1:-1,h.push(z.x,z.y,z.z),d.push(Q/m),d.push(1-P/M),V+=1}}for(let P=0;P<M;P++)for(let J=0;J<m;J++){let Q=f+J+k*P,mt=f+J+k*(P+1),X=f+(J+1)+k*(P+1),ot=f+(J+1)+k*P;c.push(Q,mt,ot),c.push(mt,X,ot),H+=6}a.addGroup(p,H,E),p+=H,f+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Gn=class n extends Je{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],f=[],p=[],g=0,_=[],x=i/2,u=0;v(),o===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new rn(d,3)),this.setAttribute("normal",new rn(f,3)),this.setAttribute("uv",new rn(p,2));function v(){let S=new B,T=new B,y=0,m=(e-t)/i;for(let M=0;M<=r;M++){let E=[],C=M/r,D=C*(e-t)+t;for(let U=0;U<=s;U++){let I=U/s,F=I*c+a,k=Math.sin(F),G=Math.cos(F);T.x=D*k,T.y=-C*i+x,T.z=D*G,d.push(T.x,T.y,T.z),S.set(k,m,G).normalize(),f.push(S.x,S.y,S.z),p.push(I,1-C),E.push(g++)}_.push(E)}for(let M=0;M<s;M++)for(let E=0;E<r;E++){let C=_[E][M],D=_[E+1][M],U=_[E+1][M+1],I=_[E][M+1];(t>0||E!==0)&&(h.push(C,D,I),y+=3),(e>0||E!==r-1)&&(h.push(D,U,I),y+=3)}l.addGroup(u,y,0),u+=y}function b(S){let T=g,y=new ie,m=new B,M=0,E=S===!0?t:e,C=S===!0?1:-1;for(let U=1;U<=s;U++)d.push(0,x*C,0),f.push(0,C,0),p.push(.5,.5),g++;let D=g;for(let U=0;U<=s;U++){let F=U/s*c+a,k=Math.cos(F),G=Math.sin(F);m.x=E*G,m.y=x*C,m.z=E*k,d.push(m.x,m.y,m.z),f.push(0,C,0),y.x=k*.5+.5,y.y=G*.5*C+.5,p.push(y.x,y.y),g++}for(let U=0;U<s;U++){let I=T+U,F=D+U;S===!0?h.push(F,F+1,I):h.push(F+1,F,I),M+=3}l.addGroup(u,M,S===!0?1:2),u+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Nr=class n extends Gn{constructor(t=1,e=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new n(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var ta=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Qt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,r=i.length,o;e?o=e:o=t*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);let h=i[s],f=i[s+1]-h,p=(o-h)/f;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new ie:new B);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new B,s=[],r=[],o=[],a=new B,c=new ge;for(let p=0;p<=t;p++){let g=p/t;s[p]=this.getTangentAt(g,new B)}r[0]=new B,o[0]=new B;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,i.set(1,0,0)),d<=l&&(l=d,i.set(0,1,0)),f<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(xe(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(c.makeRotationAxis(a,g))}o[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(xe(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(p=-p);for(let g=1;g<=t;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],p*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function bc(){let n=0,t=0,e=0,i=0;function s(r,o,a,c){n=r,t=a,e=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,d){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,p=(a-o)/h-(c-o)/(h+d)+(c-a)/d;f*=h,p*=h,s(o,a,f,p)},calc:function(r){let o=r*r,a=o*r;return n+t*r+e*o+i*a}}}var Lh=new B,Dh=new B,Gl=new bc,Vl=new bc,Hl=new bc,Es=class extends ta{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new B){let i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Dh.subVectors(s[0],s[1]).add(s[0]),l=Dh);let d=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Lh.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Lh),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(l.distanceToSquared(d),p),_=Math.pow(d.distanceToSquared(f),p),x=Math.pow(f.distanceToSquared(h),p);_<1e-4&&(_=1),g<1e-4&&(g=_),x<1e-4&&(x=_),Gl.initNonuniformCatmullRom(l.x,d.x,f.x,h.x,g,_,x),Vl.initNonuniformCatmullRom(l.y,d.y,f.y,h.y,g,_,x),Hl.initNonuniformCatmullRom(l.z,d.z,f.z,h.z,g,_,x)}else this.curveType==="catmullrom"&&(Gl.initCatmullRom(l.x,d.x,f.x,h.x,this.tension),Vl.initCatmullRom(l.y,d.y,f.y,h.y,this.tension),Hl.initCatmullRom(l.z,d.z,f.z,h.z,this.tension));return i.set(Gl.calc(c),Vl.calc(c),Hl.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new B().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var Ln=class n extends Je{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(i),c=Math.floor(s),l=a+1,h=c+1,d=t/a,f=e/c,p=[],g=[],_=[],x=[];for(let u=0;u<h;u++){let v=u*f-o;for(let b=0;b<l;b++){let S=b*d-r;g.push(S,-v,0),_.push(0,0,1),x.push(b/a),x.push(1-u/c)}}for(let u=0;u<c;u++)for(let v=0;v<a;v++){let b=v+l*u,S=v+l*(u+1),T=v+1+l*(u+1),y=v+1+l*u;p.push(b,S,y),p.push(S,T,y)}this.setIndex(p),this.setAttribute("position",new rn(g,3)),this.setAttribute("normal",new rn(_,3)),this.setAttribute("uv",new rn(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var nn=class n extends Je{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let c=Math.min(o+a,Math.PI),l=0,h=[],d=new B,f=new B,p=[],g=[],_=[],x=[];for(let u=0;u<=i;u++){let v=[],b=u/i,S=o+b*a,T=t*Math.cos(S),y=Math.sqrt(t*t-T*T),m=0;u===0&&o===0?m=.5/e:u===i&&c===Math.PI&&(m=-.5/e);for(let M=0;M<=e;M++){let E=M/e,C=s+E*r;d.x=-y*Math.cos(C),d.y=T,d.z=y*Math.sin(C),g.push(d.x,d.y,d.z),f.copy(d).normalize(),_.push(f.x,f.y,f.z),x.push(E+m,1-b),v.push(l++)}h.push(v)}for(let u=0;u<i;u++)for(let v=0;v<e;v++){let b=h[u][v+1],S=h[u][v],T=h[u+1][v],y=h[u+1][v+1];(u!==0||o>0)&&p.push(b,S,y),(u!==i-1||c<Math.PI)&&p.push(S,T,y)}this.setIndex(p),this.setAttribute("position",new rn(g,3)),this.setAttribute("normal",new rn(_,3)),this.setAttribute("uv",new rn(x,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Qn=class n extends Je{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},i=Math.floor(i),s=Math.floor(s);let c=[],l=[],h=[],d=[],f=new B,p=new B,g=new B;for(let _=0;_<=i;_++){let x=o+_/i*a;for(let u=0;u<=s;u++){let v=u/s*r;p.x=(t+e*Math.cos(x))*Math.cos(v),p.y=(t+e*Math.cos(x))*Math.sin(v),p.z=e*Math.sin(x),l.push(p.x,p.y,p.z),f.x=t*Math.cos(v),f.y=t*Math.sin(v),g.subVectors(p,f).normalize(),h.push(g.x,g.y,g.z),d.push(u/s),d.push(_/i)}}for(let _=1;_<=i;_++)for(let x=1;x<=s;x++){let u=(s+1)*_+x-1,v=(s+1)*(_-1)+x-1,b=(s+1)*(_-1)+x,S=(s+1)*_+x;c.push(u,v,S),c.push(v,b,S)}this.setIndex(c),this.setAttribute("position",new rn(l,3)),this.setAttribute("normal",new rn(h,3)),this.setAttribute("uv",new rn(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Is(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(Nh(s))s.isRenderTargetTexture?(Qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Nh(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function En(n){let t={};for(let e=0;e<n.length;e++){let i=Is(n[e]);for(let s in i)t[s]=i[s]}return t}function Nh(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Af(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function wc(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ye.workingColorSpace}var Mu={clone:Is,merge:En},Tf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ef=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ee=class extends es{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Tf,this.fragmentShader=Ef,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Is(t.uniforms),this.uniformsGroups=Af(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new $t().setHex(s.value);break;case"v2":this.uniforms[i].value=new ie().fromArray(s.value);break;case"v3":this.uniforms[i].value=new B().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Be().fromArray(s.value);break;case"m3":this.uniforms[i].value=new se().fromArray(s.value);break;case"m4":this.uniforms[i].value=new ge().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ea=class extends Ee{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var na=class extends es{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=au,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ia=class extends es{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ys(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Lo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var is=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},sa=class extends is{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Xl,endingEnd:Xl}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ql:r=t,a=2*e-i;break;case Yl:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(c===void 0)switch(this.getSettings_().endingEnd){case ql:o=t,c=2*i-e;break;case Yl:o=1,c=i+s[1]-s[0];break;default:o=t-1,c=e}let l=(i-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,p=this._weightNext,g=(i-e)/(s-e),_=g*g,x=_*g,u=-f*x+2*f*_-f*g,v=(1+f)*x+(-1.5-2*f)*_+(-.5+f)*g+1,b=(-1-p)*x+(1.5+p)*_+.5*g,S=p*x-p*_;for(let T=0;T!==a;++T)r[T]=u*o[h+T]+v*o[l+T]+b*o[c+T]+S*o[d+T];return r}},ra=class extends is{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(i-e)/(s-e),d=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*d+o[c+f]*h;return r}},oa=class extends is{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},aa=class extends is{interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let g=(i-e)/(s-e),_=1-g;for(let x=0;x!==a;++x)r[x]=o[l+x]*_+o[c+x]*g;return r}let f=a*2,p=t-1;for(let g=0;g!==a;++g){let _=o[l+g],x=o[c+g],u=p*f+g*2,v=d[u],b=d[u+1],S=t*f+g*2,T=h[S],y=h[S+1],m=Rf(i,e,v,T,s);r[g]=Su(m,_,b,y,x)}return r}};function Su(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function Cf(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function Rf(n,t,e,i,s){let r=(n-t)/(s-t);for(let o=0;o<8;o++){let a=Su(r,t,e,i,s)-n;if(Math.abs(a)<1e-10)break;let c=Cf(r,t,e,i,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var Vn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ys(e,this.TimeBufferType),this.values=Ys(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Ys(t.times,Array),values:Ys(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),Lo(t.settings)&&(i.settings={inTangents:Ys(t.settings.inTangents,Array),outTangents:Ys(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new oa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ra(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new sa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new aa(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case _r:e=this.InterpolantFactoryMethodDiscrete;break;case qo:e=this.InterpolantFactoryMethodLinear;break;case Fo:e=this.InterpolantFactoryMethodSmooth;break;case Wl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Qt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return _r;case this.InterpolantFactoryMethodLinear:return qo;case this.InterpolantFactoryMethodSmooth:return Fo;case this.InterpolantFactoryMethodBezier:return Wl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t;Lo(this.settings)&&(Uh(this.settings.inTangents,t),Uh(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;Lo(this.settings)&&(Fh(this.settings.inTangents,t),Fh(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Kt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=i[a];if(typeof c=="number"&&isNaN(c)){Kt("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){Kt("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&tf(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){Kt("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Fo,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let d=a*i,f=d-i,p=d+i;for(let g=0;g!==i;++g){let _=e[d+g];if(_!==e[f+g]||_!==e[p+g]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let d=a*i,f=o*i;for(let p=0;p!==i;++p)e[f+p]=e[d+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,c=o*i,l=0;l!==i;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,Lo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Uh(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]+=t}function Fh(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}Vn.prototype.ValueTypeName="";Vn.prototype.TimeBufferType=Float32Array;Vn.prototype.ValueBufferType=Float32Array;Vn.prototype.DefaultInterpolation=qo;var ss=class extends Vn{constructor(t,e,i){super(t,e,i)}};ss.prototype.ValueTypeName="bool";ss.prototype.ValueBufferType=Array;ss.prototype.DefaultInterpolation=_r;ss.prototype.InterpolantFactoryMethodLinear=void 0;ss.prototype.InterpolantFactoryMethodSmooth=void 0;var la=class extends Vn{constructor(t,e,i,s){super(t,e,i,s)}};la.prototype.ValueTypeName="color";var ca=class extends Vn{constructor(t,e,i,s){super(t,e,i,s)}};ca.prototype.ValueTypeName="number";var ha=class extends is{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(i-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)an.slerpFlat(r,0,o,l-a,o,l,c);return r}},Ur=class extends Vn{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new ha(this.times,this.values,this.getValueSize(),t)}};Ur.prototype.ValueTypeName="quaternion";Ur.prototype.InterpolantFactoryMethodSmooth=void 0;var rs=class extends Vn{constructor(t,e,i){super(t,e,i)}};rs.prototype.ValueTypeName="string";rs.prototype.ValueBufferType=Array;rs.prototype.DefaultInterpolation=_r;rs.prototype.InterpolantFactoryMethodLinear=void 0;rs.prototype.InterpolantFactoryMethodSmooth=void 0;var ua=class extends Vn{constructor(t,e,i,s){super(t,e,i,s)}};ua.prototype.ValueTypeName="vector";var da=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=l.length;d<f;d+=2){let p=l[d],g=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},bu=new da,fa=class{constructor(t){this.manager=t!==void 0?t:bu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};fa.DEFAULT_MATERIAL_NAME="__DEFAULT";var Do=new B,No=new an,Mi=new B,Fr=class extends hi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ge,this.projectionMatrix=new ge,this.projectionMatrixInverse=new ge,this.coordinateSystem=$n,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Do,No,Mi),Mi.x===1&&Mi.y===1&&Mi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Do,No,Mi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let s=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(Do,No,Mi),Mi.x===1&&Mi.y===1&&Mi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Do,No,Mi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},ts=new B,Oh=new ie,Bh=new ie,Pn=class extends Fr{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Yo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(vl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Yo*2*Math.atan(Math.tan(vl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){ts.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ts.x,ts.y).multiplyScalar(-t/ts.z),ts.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ts.x,ts.y).multiplyScalar(-t/ts.z)}getViewSize(t,e){return this.getViewBounds(t,Oh,Bh),e.subVectors(Bh,Oh)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(vl*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var er=class extends Fr{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,o=i+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var os=class extends Je{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Zs=-90,Js=1,nr=class extends hi{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Pn(Zs,Js,t,e);s.layers=this.layers,this.add(s);let r=new Pn(Zs,Js,t,e);r.layers=this.layers,this.add(r);let o=new Pn(Zs,Js,t,e);o.layers=this.layers,this.add(o);let a=new Pn(Zs,Js,t,e);a.layers=this.layers,this.add(a);let c=new Pn(Zs,Js,t,e);c.layers=this.layers,this.add(c);let l=new Pn(Zs,Js,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===$n)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Sr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let x=!1;t.isWebGLRenderer===!0?x=t.state.buffers.depth.getReversed():x=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,s),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,3,s),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,s),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),i.texture.mipmapsAutoUpdate=_,t.setRenderTarget(i,5,s),x&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(d,f,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},pa=class extends Pn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Ac="\\[\\]\\.:\\/",Pf=new RegExp("["+Ac+"]","g"),Tc="[^"+Ac+"]",If="[^"+Ac.replace("\\.","")+"]",Lf=/((?:WC+[\/:])*)/.source.replace("WC",Tc),Df=/(WCOD+)?/.source.replace("WCOD",If),Nf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Tc),Uf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Tc),Ff=new RegExp("^"+Lf+Df+Nf+Uf+"$"),Of=["material","materials","bones","map"],Uo=["__proto__","constructor","prototype"],Jl=class{constructor(t,e,i){let s=i||Ze.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ze=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Pf,"")}static parseTrackName(t){let e=Ff.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Of.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=i(a.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Uo.includes(i)||Uo.includes(e.objectIndex)||Uo.includes(s)||Uo.includes(r)){Kt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){Kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;Kt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){Kt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ze.Composite=Jl;Ze.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ze.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ze.prototype.GetterByBindingType=[Ze.prototype._getValue_direct,Ze.prototype._getValue_array,Ze.prototype._getValue_arrayElement,Ze.prototype._getValue_toArray];Ze.prototype.SetterByBindingTypeAndVersioning=[[Ze.prototype._setValue_direct,Ze.prototype._setValue_direct_setNeedsUpdate,Ze.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_array,Ze.prototype._setValue_array_setNeedsUpdate,Ze.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_arrayElement,Ze.prototype._setValue_arrayElement_setNeedsUpdate,Ze.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_fromArray,Ze.prototype._setValue_fromArray_setNeedsUpdate,Ze.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Cv=new Float32Array(1);var Lc=class Lc{constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};Lc.prototype.isMatrix2=!0;var $l=Lc;function Ec(n,t,e,i){let s=Bf(i);switch(e){case pc:return n*t;case ya:return n*t/s.components*s.byteLength;case Ma:return n*t/s.components*s.byteLength;case hs:return n*t*2/s.components*s.byteLength;case Sa:return n*t*2/s.components*s.byteLength;case mc:return n*t*3/s.components*s.byteLength;case Wn:return n*t*4/s.components*s.byteLength;case ba:return n*t*4/s.components*s.byteLength;case kr:case Gr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Vr:case Hr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Aa:case Ea:return Math.max(n,16)*Math.max(t,8)/4;case wa:case Ta:return Math.max(n,8)*Math.max(t,8)/2;case Ca:case Ra:case Ia:case La:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Pa:case Wr:case Da:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Na:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ua:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Fa:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Oa:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Ba:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case za:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case ka:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Ga:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Va:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Ha:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Wa:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Xa:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case qa:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Ya:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Za:case Ja:case $a:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Ka:case Qa:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Xr:case ja:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Bf(n){switch(n){case Dn:case hc:return{byteLength:1,components:1};case sr:case uc:case Nn:return{byteLength:2,components:1};case va:case _a:return{byteLength:2,components:4};case di:case xa:case Hn:return{byteLength:4,components:1};case dc:case fc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Xu(){let n=null,t=!1,e=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function kf(n){let t=new WeakMap;function e(c,l){let h=c.array,d=c.usage,f=h.byteLength,p=n.createBuffer();n.bindBuffer(l,p),n.bufferData(l,h,d),c.onUploadCallback();let g;if(h instanceof Float32Array)g=n.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=n.HALF_FLOAT;else if(h instanceof Uint16Array)g=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=n.SHORT;else if(h instanceof Uint32Array)g=n.UNSIGNED_INT;else if(h instanceof Int32Array)g=n.INT;else if(h instanceof Int8Array)g=n.BYTE;else if(h instanceof Uint8Array)g=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:f}}function i(c,l,h){let d=l.array,f=l.updateRanges;if(n.bindBuffer(h,c),f.length===0)n.bufferSubData(h,0,d);else{f.sort(s);let p=0;for(let g=1;g<f.length;g++){let _=f[p],x=f[g];x.start<=_.start+_.count+1?_.count=Math.max(_.count,x.start+x.count-_.start):(++p,f[p]=x)}f.length=p+1;for(let g=0,_=f.length;g<_;g++){let x=f[g];n.bufferSubData(h,x.start*d.BYTES_PER_ELEMENT,d,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=t.get(c);l&&(n.deleteBuffer(l.buffer),t.delete(c))}function a(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let d=t.get(c);(!d||d.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=t.get(c);if(h===void 0)t.set(c,e(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,c,l),h.version=c.version}}return{get:r,remove:o,update:a}}var Gf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Vf=`#ifdef USE_ALPHAHASH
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
#endif`,Hf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Wf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,qf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Yf=`#ifdef USE_AOMAP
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
#endif`,Zf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Jf=`#ifdef USE_BATCHING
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
#endif`,$f=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Kf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Qf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,t0=`#ifdef USE_IRIDESCENCE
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
#endif`,e0=`#ifdef USE_BUMPMAP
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
#endif`,n0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,i0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,s0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,r0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,o0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,a0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,l0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,c0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,h0=`#define PI 3.141592653589793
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
} // validated`,u0=`vec3 transformedNormal = objectNormal;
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
#endif`,d0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,f0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,p0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,m0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,g0="gl_FragColor = linearToOutputTexel( gl_FragColor );",x0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,v0=`#ifdef USE_ENVMAP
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
#endif`,_0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,y0=`#ifdef USE_ENVMAP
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
#endif`,M0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,S0=`#ifdef USE_ENVMAP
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
#endif`,b0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,w0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,A0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,T0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,E0=`#ifdef USE_GRADIENTMAP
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
}`,C0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,R0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,P0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,I0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,L0=`#ifdef USE_ANISOTROPY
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
#endif`,D0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,N0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,U0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,F0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,O0=`PhysicalMaterial material;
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
#endif`,B0=`uniform sampler2D dfgLUT;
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
}`,z0=`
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
#endif`,k0=`#if defined( RE_IndirectDiffuse )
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
#endif`,G0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,V0=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,H0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,W0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,X0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,q0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Y0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Z0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,J0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,$0=`#if defined( USE_POINTS_UV )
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
#endif`,K0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Q0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,j0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,tp=`#if defined( USE_MORPHCOLORS )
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
#endif`,ep=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,np=`#ifdef USE_MORPHTARGETS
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
#endif`,ip=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,rp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,op=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ap=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,cp=`#ifdef USE_NORMALMAP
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
#endif`,hp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,up=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,dp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,fp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,pp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,mp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,gp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,xp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_p=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,yp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Sp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,bp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,wp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ap=`float getShadowMask() {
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
}`,Tp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ep=`#ifdef USE_SKINNING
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
#endif`,Cp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Rp=`#ifdef USE_SKINNING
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
#endif`,Pp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ip=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Lp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Dp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Np=`#ifdef USE_TRANSMISSION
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
#endif`,Up=`#ifdef USE_TRANSMISSION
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
#endif`,Fp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Op=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Bp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,zp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,kp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Gp=`uniform sampler2D t2D;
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
}`,Vp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Hp=`uniform float backgroundBlurriness;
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
}`,Wp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qp=`#include <common>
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
}`,Yp=`#if DEPTH_PACKING == 3200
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
}`,Zp=`#define DISTANCE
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
}`,Jp=`#define DISTANCE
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
}`,$p=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qp=`uniform float scale;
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
}`,jp=`uniform vec3 diffuse;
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
}`,tm=`#include <common>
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
}`,em=`uniform vec3 diffuse;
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
}`,nm=`#define LAMBERT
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
}`,im=`#define LAMBERT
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
}`,sm=`#define MATCAP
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
}`,rm=`#define MATCAP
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
}`,om=`#define NORMAL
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
}`,am=`#define NORMAL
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
}`,lm=`#define PHONG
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
}`,cm=`#define PHONG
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
}`,hm=`#define STANDARD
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
}`,um=`#define STANDARD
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
}`,dm=`#define TOON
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
}`,fm=`#define TOON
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
}`,pm=`uniform float size;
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
}`,mm=`uniform vec3 diffuse;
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
}`,gm=`#include <common>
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
}`,xm=`uniform vec3 color;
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
}`,vm=`uniform float rotation;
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
}`,_m=`uniform vec3 diffuse;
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
}`,fe={alphahash_fragment:Gf,alphahash_pars_fragment:Vf,alphamap_fragment:Hf,alphamap_pars_fragment:Wf,alphatest_fragment:Xf,alphatest_pars_fragment:qf,aomap_fragment:Yf,aomap_pars_fragment:Zf,batching_pars_vertex:Jf,batching_vertex:$f,begin_vertex:Kf,beginnormal_vertex:Qf,bsdfs:jf,iridescence_fragment:t0,bumpmap_pars_fragment:e0,clipping_planes_fragment:n0,clipping_planes_pars_fragment:i0,clipping_planes_pars_vertex:s0,clipping_planes_vertex:r0,color_fragment:o0,color_pars_fragment:a0,color_pars_vertex:l0,color_vertex:c0,common:h0,defaultnormal_vertex:u0,displacementmap_pars_vertex:d0,displacementmap_vertex:f0,emissivemap_fragment:p0,emissivemap_pars_fragment:m0,colorspace_fragment:g0,colorspace_pars_fragment:x0,envmap_fragment:v0,envmap_common_pars_fragment:_0,envmap_pars_fragment:y0,envmap_pars_vertex:M0,envmap_physical_pars_fragment:L0,envmap_vertex:S0,fog_vertex:b0,fog_pars_vertex:w0,fog_fragment:A0,fog_pars_fragment:T0,gradientmap_pars_fragment:E0,lightmap_pars_fragment:C0,lights_lambert_fragment:R0,lights_lambert_pars_fragment:P0,lights_pars_begin:I0,lights_toon_fragment:D0,lights_toon_pars_fragment:N0,lights_phong_fragment:U0,lights_phong_pars_fragment:F0,lights_physical_fragment:O0,lights_physical_pars_fragment:B0,lights_fragment_begin:z0,lights_fragment_maps:k0,lights_fragment_end:G0,lightprobes_pars_fragment:V0,logdepthbuf_fragment:H0,logdepthbuf_pars_fragment:W0,logdepthbuf_pars_vertex:X0,logdepthbuf_vertex:q0,map_fragment:Y0,map_pars_fragment:Z0,map_particle_fragment:J0,map_particle_pars_fragment:$0,metalnessmap_fragment:K0,metalnessmap_pars_fragment:Q0,morphinstance_vertex:j0,morphcolor_vertex:tp,morphnormal_vertex:ep,morphtarget_pars_vertex:np,morphtarget_vertex:ip,normal_fragment_begin:sp,normal_fragment_maps:rp,normal_pars_fragment:op,normal_pars_vertex:ap,normal_vertex:lp,normalmap_pars_fragment:cp,clearcoat_normal_fragment_begin:hp,clearcoat_normal_fragment_maps:up,clearcoat_pars_fragment:dp,iridescence_pars_fragment:fp,opaque_fragment:pp,packing:mp,premultiplied_alpha_fragment:gp,project_vertex:xp,dithering_fragment:vp,dithering_pars_fragment:_p,roughnessmap_fragment:yp,roughnessmap_pars_fragment:Mp,shadowmap_pars_fragment:Sp,shadowmap_pars_vertex:bp,shadowmap_vertex:wp,shadowmask_pars_fragment:Ap,skinbase_vertex:Tp,skinning_pars_vertex:Ep,skinning_vertex:Cp,skinnormal_vertex:Rp,specularmap_fragment:Pp,specularmap_pars_fragment:Ip,tonemapping_fragment:Lp,tonemapping_pars_fragment:Dp,transmission_fragment:Np,transmission_pars_fragment:Up,uv_pars_fragment:Fp,uv_pars_vertex:Op,uv_vertex:Bp,worldpos_vertex:zp,background_vert:kp,background_frag:Gp,backgroundCube_vert:Vp,backgroundCube_frag:Hp,cube_vert:Wp,cube_frag:Xp,depth_vert:qp,depth_frag:Yp,distance_vert:Zp,distance_frag:Jp,equirect_vert:$p,equirect_frag:Kp,linedashed_vert:Qp,linedashed_frag:jp,meshbasic_vert:tm,meshbasic_frag:em,meshlambert_vert:nm,meshlambert_frag:im,meshmatcap_vert:sm,meshmatcap_frag:rm,meshnormal_vert:om,meshnormal_frag:am,meshphong_vert:lm,meshphong_frag:cm,meshphysical_vert:hm,meshphysical_frag:um,meshtoon_vert:dm,meshtoon_frag:fm,points_vert:pm,points_frag:mm,shadow_vert:gm,shadow_frag:xm,sprite_vert:vm,sprite_frag:_m},Jr=class extends Tn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Pr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ns(5,5,5),r=new Ee({name:"CubemapFromEquirect",uniforms:Is(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:ln,blending:Yi});r.uniforms.tEquirect.value=e;let o=new Ot(s,r),a=e.minFilter;return e.minFilter===Ii&&(e.minFilter=on),new nr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}},il=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new nr(1,10,null),this._boxMesh=new Ot(new ns(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===Zi||t.mapping===cs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Au(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=wu(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Au(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=wu(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function sl(n,t,e){return new Jr(n,{minFilter:Ii,generateMipmaps:t,type:Nn,colorSpace:yr,depthBuffer:e})}function or(n,t,e){return new Ee({name:n,uniforms:t,vertexShader:fe.cube_vert,fragmentShader:e,side:ln,blending:Yi,depthTest:!1,depthWrite:!1})}function wu(n){return or(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Au(n){return or(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var ym=256,Tu=256,Mm=512,Uc=class{constructor(t){this._cubeMapGenerator=new il(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(tl(6/r),16),ym),a=Math.min(2*o,Tu),c=2/a,l=2/o,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);i!==null&&i.width!==o&&(i.dispose(),i=null),i===null&&(i=sl(o,!1,!1),i.texture.minFilter=on);let d=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Sm());let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(d.width/a),f.sourceSize.value=a,f.radius.value=o>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Zi||t.mapping===cs?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(tl(s),Tu),Mm);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=sl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Sm(){return or("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Rt={common:{diffuse:{value:new $t(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new se},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new se}},envmap:{envMap:{value:null},envMapRotation:{value:new se},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new se}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new se}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new se},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new se},normalScale:{value:new ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new se},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new se}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new se}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new se}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $t(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new $t(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0},uvTransform:{value:new se}},sprite:{diffuse:{value:new $t(16777215)},opacity:{value:1},center:{value:new ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new se},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0}}},Ni={basic:{uniforms:En([Rt.common,Rt.specularmap,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.fog]),vertexShader:fe.meshbasic_vert,fragmentShader:fe.meshbasic_frag},lambert:{uniforms:En([Rt.common,Rt.specularmap,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.fog,Rt.lights,{emissive:{value:new $t(0)},envMapIntensity:{value:1}}]),vertexShader:fe.meshlambert_vert,fragmentShader:fe.meshlambert_frag},phong:{uniforms:En([Rt.common,Rt.specularmap,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.fog,Rt.lights,{emissive:{value:new $t(0)},specular:{value:new $t(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:fe.meshphong_vert,fragmentShader:fe.meshphong_frag},standard:{uniforms:En([Rt.common,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.roughnessmap,Rt.metalnessmap,Rt.fog,Rt.lights,{emissive:{value:new $t(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag},toon:{uniforms:En([Rt.common,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.gradientmap,Rt.fog,Rt.lights,{emissive:{value:new $t(0)}}]),vertexShader:fe.meshtoon_vert,fragmentShader:fe.meshtoon_frag},matcap:{uniforms:En([Rt.common,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.fog,{matcap:{value:null}}]),vertexShader:fe.meshmatcap_vert,fragmentShader:fe.meshmatcap_frag},points:{uniforms:En([Rt.points,Rt.fog]),vertexShader:fe.points_vert,fragmentShader:fe.points_frag},dashed:{uniforms:En([Rt.common,Rt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fe.linedashed_vert,fragmentShader:fe.linedashed_frag},depth:{uniforms:En([Rt.common,Rt.displacementmap]),vertexShader:fe.depth_vert,fragmentShader:fe.depth_frag},normal:{uniforms:En([Rt.common,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,{opacity:{value:1}}]),vertexShader:fe.meshnormal_vert,fragmentShader:fe.meshnormal_frag},sprite:{uniforms:En([Rt.sprite,Rt.fog]),vertexShader:fe.sprite_vert,fragmentShader:fe.sprite_frag},background:{uniforms:{uvTransform:{value:new se},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fe.background_vert,fragmentShader:fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new se}},vertexShader:fe.backgroundCube_vert,fragmentShader:fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fe.cube_vert,fragmentShader:fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fe.equirect_vert,fragmentShader:fe.equirect_frag},distance:{uniforms:En([Rt.common,Rt.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fe.distance_vert,fragmentShader:fe.distance_frag},shadow:{uniforms:En([Rt.lights,Rt.fog,{color:{value:new $t(0)},opacity:{value:1}}]),vertexShader:fe.shadow_vert,fragmentShader:fe.shadow_frag}};Ni.physical={uniforms:En([Ni.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new se},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new se},clearcoatNormalScale:{value:new ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new se},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new se},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new se},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new se},sheen:{value:0},sheenColor:{value:new $t(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new se},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new se},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new se},transmissionSamplerSize:{value:new ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new se},attenuationDistance:{value:0},attenuationColor:{value:new $t(0)},specularColor:{value:new $t(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new se},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new se},anisotropyVector:{value:new ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new se}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag};var el={r:0,b:0,g:0},bm=new ge,qu=new se;qu.set(-1,0,0,0,1,0,0,0,1);function wm(n,t,e,i,s,r){let o=new $t(0),a=s===!0?0:1,c,l,h=null,d=0,f=null,p=new WeakMap,g=null;function _(T){let y=T.isScene===!0?T.background:null;if(y&&y.isTexture){let m=y.mapping;(m===Zi||m===cs||m===Br||m===zr)&&T.backgroundBlurriness>0&&y.isPMREMTexture===!1?y=x(T):y=t.get(y)}return y}function x(T){let y=T.background,m=p.get(T);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},p.set(T,m));let M=T.backgroundBlurriness;if(m.texture!==y||m.version!==y.pmremVersion||m.blurriness!==M){let E=y.image;if(!(E&&(y.isCubeTexture===!0?E.length===6&&E.includes(void 0)===!1:E.height>0)))return null;g===null&&(g=new Uc(n)),m.renderTarget=g.fromTexture(y,M,m.renderTarget),m.texture!==y&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),y.addEventListener("dispose",m.onTextureDispose),m.texture=y),m.version=y.pmremVersion,m.blurriness=M}return m.renderTarget.texture}function u(T){let y=!1,m=_(T);m===null?b(o,a):m&&m.isColor&&(b(m,1),y=!0);let M=n.xr.getEnvironmentBlendMode();M==="additive"?e.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||y)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function v(T,y){let m=_(y);m&&m.isCubeTexture?(l===void 0&&(l=new Ot(new ns(1,1,1),new Ee({name:"BackgroundCubeMaterial",uniforms:Is(Ni.backgroundCube.uniforms),vertexShader:Ni.backgroundCube.vertexShader,fragmentShader:Ni.backgroundCube.fragmentShader,side:ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(M,E,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=m,l.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(bm.makeRotationFromEuler(y.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(qu),l.material.toneMapped=ye.getTransfer(m.colorSpace)!==Oe,(h!==m||d!==m.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=m,d=m.version,f=n.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null)):m&&m.isTexture&&(c===void 0&&(c=new Ot(new Ln(2,2),new Ee({name:"BackgroundMaterial",uniforms:Is(Ni.background.uniforms),vertexShader:Ni.background.vertexShader,fragmentShader:Ni.background.fragmentShader,side:Ei,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=m,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=ye.getTransfer(m.colorSpace)!==Oe,m.matrixAutoUpdate===!0&&m.updateMatrix(),c.material.uniforms.uvTransform.value.copy(m.matrix),(h!==m||d!==m.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=m,d=m.version,f=n.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function b(T,y){T.getRGB(el,wc(n)),e.buffers.color.setClear(el.r,el.g,el.b,y,r)}function S(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return o},setClearColor:function(T,y=1){o.set(T),a=y,b(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(T){a=T,b(o,a)},render:u,addToRenderList:v,dispose:S}}function Am(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,o=!1;function a(D,U,I,F,k){let G=!1,V=d(D,F,I,U);r!==V&&(r=V,l(r.object)),G=p(D,F,I,k),G&&g(D,F,I,k),k!==null&&t.update(k,n.ELEMENT_ARRAY_BUFFER),(G||o)&&(o=!1,S(D,U,I,F),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function c(){return n.createVertexArray()}function l(D){return n.bindVertexArray(D)}function h(D){return n.deleteVertexArray(D)}function d(D,U,I,F){let k=F.wireframe===!0,G=i[U.id];G===void 0&&(G={},i[U.id]=G);let V=D.isInstancedMesh===!0?D.id:0,H=G[V];H===void 0&&(H={},G[V]=H);let z=H[I.id];z===void 0&&(z={},H[I.id]=z);let P=z[k];return P===void 0&&(P=f(c()),z[k]=P),P}function f(D){let U=[],I=[],F=[];for(let k=0;k<e;k++)U[k]=0,I[k]=0,F[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:I,attributeDivisors:F,object:D,attributes:{},index:null}}function p(D,U,I,F){let k=r.attributes,G=U.attributes,V=0,H=I.getAttributes();for(let z in H)if(H[z].location>=0){let J=k[z],Q=G[z];if(Q===void 0&&(z==="instanceMatrix"&&D.instanceMatrix&&(Q=D.instanceMatrix),z==="instanceColor"&&D.instanceColor&&(Q=D.instanceColor)),J===void 0||J.attribute!==Q||Q&&J.data!==Q.data)return!0;V++}return r.attributesNum!==V||r.index!==F}function g(D,U,I,F){let k={},G=U.attributes,V=0,H=I.getAttributes();for(let z in H)if(H[z].location>=0){let J=G[z];J===void 0&&(z==="instanceMatrix"&&D.instanceMatrix&&(J=D.instanceMatrix),z==="instanceColor"&&D.instanceColor&&(J=D.instanceColor));let Q={};Q.attribute=J,J&&J.data&&(Q.data=J.data),k[z]=Q,V++}r.attributes=k,r.attributesNum=V,r.index=F}function _(){let D=r.newAttributes;for(let U=0,I=D.length;U<I;U++)D[U]=0}function x(D){u(D,0)}function u(D,U){let I=r.newAttributes,F=r.enabledAttributes,k=r.attributeDivisors;I[D]=1,F[D]===0&&(n.enableVertexAttribArray(D),F[D]=1),k[D]!==U&&(n.vertexAttribDivisor(D,U),k[D]=U)}function v(){let D=r.newAttributes,U=r.enabledAttributes;for(let I=0,F=U.length;I<F;I++)U[I]!==D[I]&&(n.disableVertexAttribArray(I),U[I]=0)}function b(D,U,I,F,k,G,V){V===!0?n.vertexAttribIPointer(D,U,I,k,G):n.vertexAttribPointer(D,U,I,F,k,G)}function S(D,U,I,F){_();let k=F.attributes,G=I.getAttributes(),V=U.defaultAttributeValues;for(let H in G){let z=G[H];if(z.location>=0){let P=k[H];if(P===void 0&&(H==="instanceMatrix"&&D.instanceMatrix&&(P=D.instanceMatrix),H==="instanceColor"&&D.instanceColor&&(P=D.instanceColor)),P!==void 0){let J=P.normalized,Q=P.itemSize,mt=t.get(P);if(mt===void 0)continue;let X=mt.buffer,ot=mt.type,ft=mt.bytesPerElement,nt=ot===n.INT||ot===n.UNSIGNED_INT||P.gpuType===xa;if(P.isInterleavedBufferAttribute){let ut=P.data,ht=ut.isInterleavedBuffer===!0?ut.stride:ut.itemSize,ce=P.offset;if(ut.isInstancedInterleavedBuffer||ut.isInstancedBufferAttribute){for(let Dt=0;Dt<z.locationSize;Dt++)u(z.location+Dt,ut.meshPerAttribute);D.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let Dt=0;Dt<z.locationSize;Dt++)x(z.location+Dt);n.bindBuffer(n.ARRAY_BUFFER,X);for(let Dt=0;Dt<z.locationSize;Dt++)b(z.location+Dt,Q/z.locationSize,ot,J,ht*ft,(ce+Q/z.locationSize*Dt)*ft,nt)}else{if(P.isInstancedBufferAttribute){for(let ut=0;ut<z.locationSize;ut++)u(z.location+ut,P.meshPerAttribute);D.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=P.meshPerAttribute*P.count)}else for(let ut=0;ut<z.locationSize;ut++)x(z.location+ut);n.bindBuffer(n.ARRAY_BUFFER,X);for(let ut=0;ut<z.locationSize;ut++)b(z.location+ut,Q/z.locationSize,ot,J,Q*ft,Q/z.locationSize*ut*ft,nt)}}else if(V!==void 0){let J=V[H];if(J!==void 0)switch(J.length){case 2:n.vertexAttrib2fv(z.location,J);break;case 3:n.vertexAttrib3fv(z.location,J);break;case 4:n.vertexAttrib4fv(z.location,J);break;default:n.vertexAttrib1fv(z.location,J)}}}}v()}function T(){E();for(let D in i){let U=i[D];for(let I in U){let F=U[I];for(let k in F){let G=F[k];for(let V in G)h(G[V].object),delete G[V];delete F[k]}}delete i[D]}}function y(D){if(i[D.id]===void 0)return;let U=i[D.id];for(let I in U){let F=U[I];for(let k in F){let G=F[k];for(let V in G)h(G[V].object),delete G[V];delete F[k]}}delete i[D.id]}function m(D){for(let U in i){let I=i[U];for(let F in I){let k=I[F];if(k[D.id]===void 0)continue;let G=k[D.id];for(let V in G)h(G[V].object),delete G[V];delete k[D.id]}}}function M(D){for(let U in i){let I=i[U],F=D.isInstancedMesh===!0?D.id:0,k=I[F];if(k!==void 0){for(let G in k){let V=k[G];for(let H in V)h(V[H].object),delete V[H];delete k[G]}delete I[F],Object.keys(I).length===0&&delete i[U]}}}function E(){C(),o=!0,r!==s&&(r=s,l(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:E,resetDefaultState:C,dispose:T,releaseStatesOfGeometry:y,releaseStatesOfObject:M,releaseStatesOfProgram:m,initAttributes:_,enableAttribute:x,disableUnusedAttributes:v}}function Tm(n,t,e){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),e.update(l,i,1)}function o(c,l,h){h!==0&&(n.drawArraysInstanced(i,c,l,h),e.update(l,i,h))}function a(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,h);let f=0;for(let p=0;p<h;p++)f+=l[p];e.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Em(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let m=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(m){return!(m!==Wn&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(m){let M=m===Nn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(m!==Dn&&m!==Hn&&!M&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function c(m){if(m==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(Qt("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&Qt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&Qt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),x=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),y=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:x,maxAttributes:u,maxVertexUniforms:v,maxVaryings:b,maxFragmentUniforms:S,maxSamples:T,samples:y}}function Cm(n){let t=this,e=null,i=0,s=!1,r=!1,o=new ci,a=new se,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let p=d.length!==0||f||i!==0||s;return s=f,i=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,p){let g=d.clippingPlanes,_=d.clipIntersection,x=d.clipShadows,u=n.get(d);if(!s||g===null||g.length===0||r&&!x)r?h(null):l();else{let v=r?0:i,b=v*4,S=u.clippingState||null;c.value=S,S=h(g,f,b,p);for(let T=0;T!==b;++T)S[T]=e[T];u.clippingState=S,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(d,f,p,g){let _=d!==null?d.length:0,x=null;if(_!==0){if(x=c.value,g!==!0||x===null){let u=p+_*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(x===null||x.length<u)&&(x=new Float32Array(u));for(let b=0,S=p;b!==_;++b,S+=4)o.copy(d[b]).applyMatrix4(v,a),o.normal.toArray(x,S),x[S+3]=o.constant}c.value=x,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,x}}var Eu=256,Rm=3,Pm=20,Yu=256,Zu=16,Im=3,Lm=new B,Dm=new $t,rl=class n{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new il(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:o=256,position:a=Lm}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let d=c.autoClear,f=c.autoClearColor,p=c.autoClearDepth,g=c.autoClearStencil,_=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,_===null&&(t.background=c.getClearColor(Dm));let x=new nr(i,s,h);return x.position.copy(a),x.update(c,t),c.autoClear=d,c.autoClearColor=f,c.autoClearDepth=p,c.autoClearStencil=g,t.background=_,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Eu,tl(t))}_fromTexture(t,e){t.mapping===Zi||t.mapping===cs?this._setSize(t.image.length===0?Eu:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=sl(t,!1,!1),i=Math.log2(t)-Rm;for(let s=0;s<=i;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=sl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Nm(),this._integrationMaterial=Um());let e=this._cubeSize,i=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Zu);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-Im)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let c=a>0?Math.log2(e)+.5*Math.log2(6/(Yu*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Fm());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}};function Nm(){return or("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Yu}u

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
	`)}function Um(){return or("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Zu}},`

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
	`)}function Fm(){return or("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Pm}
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
	`)}function Om(n){let t=new WeakMap,e=new WeakMap,i=null;function s(f,p=!1){return f==null?null:p?o(f):r(f)}function r(f){if(f&&f.isTexture){let p=f.mapping;if(p===Br||p===zr)if(t.has(f)){let g=t.get(f).texture;return a(g,f.mapping)}else{let g=f.image;if(g&&g.height>0){let _=new Jr(g.height);return _.fromEquirectangularTexture(n,f),t.set(f,_),f.addEventListener("dispose",l),a(_.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let p=f.mapping,g=p===Br||p===zr,_=p===Zi||p===cs;if(g||_){let x=e.get(f),u=x!==void 0?x.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==u)return i===null&&(i=new rl(n)),x=g?i.fromEquirectangular(f,x):i.fromCubemap(f,x),x.texture.pmremVersion=f.pmremVersion,e.set(f,x),x.texture;if(x!==void 0)return x.texture;{let v=f.image;return g&&v&&v.height>0||_&&v&&c(v)?(i===null&&(i=new rl(n)),x=g?i.fromEquirectangular(f):i.fromCubemap(f),x.texture.pmremVersion=f.pmremVersion,e.set(f,x),f.addEventListener("dispose",h),x.texture):null}}}return f}function a(f,p){return p===Br?f.mapping=Zi:p===zr&&(f.mapping=cs),f}function c(f){let p=0,g=6;for(let _=0;_<g;_++)f[_]!==void 0&&p++;return p===g}function l(f){let p=f.target;p.removeEventListener("dispose",l);let g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function h(f){let p=f.target;p.removeEventListener("dispose",h);let g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function d(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function Bm(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&Si("WebGLRenderer: "+i+" extension not supported."),s}}}function zm(n,t,e,i){let s={},r=new WeakMap,o=new FinalizationRegistry(g=>delete s[g]);function a(g){c(g.target)}function c(g){g.index!==null&&t.remove(g.index);for(let x in g.attributes)t.remove(g.attributes[x]);g.removeEventListener("dispose",a),delete s[g.id],o.unregister(g);let _=r.get(g);_&&(t.remove(_),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function l(g,_){return s[_.id]!==void 0||(_.addEventListener("dispose",a),s[_.id]=new WeakRef(_),o.register(_,_.id,_),e.memory.geometries++),_}function h(g){let _=g.attributes;for(let x in _)t.update(_[x],n.ARRAY_BUFFER)}function d(g){let _=g.index,x=g.attributes.position,u=0;if(x===void 0)return;let v=_!==null?_.count:x.count-1,b=x.count>=65535?Cr:Er,S=new b(Math.ceil(v/3)*6,1),T=S.array;if(_!==null){let m=_.array;u=_.version;for(let M=0,E=0;M<v;M+=3){let C=m[M+0],D=m[M+1],U=m[M+2];T[E++]=C,T[E++]=D,T[E++]=D,T[E++]=U,T[E++]=U,T[E++]=C}}else{u=x.version;for(let m=0,M=0;m<v;m+=3){let E=m+0,C=m+1,D=m+2;T[M++]=E,T[M++]=C,T[M++]=C,T[M++]=D,T[M++]=D,T[M++]=E}}S.version=u;let y=r.get(g);y&&t.remove(y),r.set(g,S)}function f(g){let _=r.get(g);if(_){let x=g.index;x!==null&&_.version<x.version&&d(g)}else d(g);return r.get(g)}function p(){for(let g in s){let _=s[g].deref();_!==void 0&&c(_)}}return{get:l,update:h,getWireframeAttribute:f,dispose:p}}function km(n,t,e){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,f){n.drawElements(i,f,r,d*o),e.update(f,i,1)}function l(d,f,p){p!==0&&(n.drawElementsInstanced(i,f,r,d*o,p),e.update(f,i,p))}function h(d,f,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,d,0,p);let _=0;for(let x=0;x<p;x++)_+=f[x];e.update(_,i,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Gm(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:Kt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Vm(n,t,e){let i=new WeakMap,s=new Be;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,f=i.get(a);if(f===void 0||f.count!==d){let E=function(){m.dispose(),i.delete(a),a.removeEventListener("dispose",E)};f!==void 0&&f.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,x=a.morphAttributes.position||[],u=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],b=0;p===!0&&(b=1),g===!0&&(b=2),_===!0&&(b=3);let S=a.attributes.position.count*b,T=1;S>t.maxTextureSize&&(T=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);let y=new Float32Array(S*T*4*d),m=new wr(y,S,T,d);m.type=Hn,m.needsUpdate=!0;let M=b*4;for(let C=0;C<d;C++){let D=x[C],U=u[C],I=v[C],F=S*T*4*C;for(let k=0;k<D.count;k++){let G=k*M;p===!0&&(s.fromBufferAttribute(D,k),y[F+G+0]=s.x,y[F+G+1]=s.y,y[F+G+2]=s.z,y[F+G+3]=0),g===!0&&(s.fromBufferAttribute(U,k),y[F+G+4]=s.x,y[F+G+5]=s.y,y[F+G+6]=s.z,y[F+G+7]=0),_===!0&&(s.fromBufferAttribute(I,k),y[F+G+8]=s.x,y[F+G+9]=s.y,y[F+G+10]=s.z,y[F+G+11]=I.itemSize===4?s.w:1)}}f={count:d,texture:m,size:new ie(S,T)},i.set(a,f),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let p=0;for(let _=0;_<l.length;_++)p+=l[_];let g=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",g),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function Hm(n,t,e,i,s){let r=new WeakMap;function o(l){let h=s.render.frame,d=l.geometry,f=t.get(l,d);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let p=l.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return f}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var Wm={[ec]:"LINEAR_TONE_MAPPING",[nc]:"REINHARD_TONE_MAPPING",[ic]:"CINEON_TONE_MAPPING",[sc]:"ACES_FILMIC_TONE_MAPPING",[oc]:"AGX_TONE_MAPPING",[ac]:"NEUTRAL_TONE_MAPPING",[rc]:"CUSTOM_TONE_MAPPING"};function Xm(n,t,e,i,s,r){let o=new Tn(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new Je;h.setAttribute("position",new rn([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new rn([0,2,0,0,2,0],2));let d=new ea({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Ot(h,d),p=new er(-1,1,1,-1,0,1),g=null,_=null,x=!1,u,v=null,b=[],S=!1,T=performance.now();this.setSize=function(y,m){o.setSize(y,m),a!==null&&a.setSize(y,m),c!==null&&c.setSize(y,m);for(let M=0;M<b.length;M++){let E=b[M];E.setSize&&E.setSize(y,m)}},this.setEffects=function(y){b=y,S=b.length>0&&b[0].isRenderPass===!0;let m=o.width,M=o.height;b.length>0&&a===null&&(a=new Tn(m,M,{type:Nn,depthBuffer:!1,stencilBuffer:!1}),c=new Tn(m,M,{type:Nn,depthBuffer:!1,stencilBuffer:!1}));let E=s===!0&&b.some(C=>C.needsDepthTexture===!0);E!==(o.depthTexture!==null)&&(E===!0&&l===null&&(l=new qi(m,M),r===!0&&(l.format=Li,l.type=Ps)),o.dispose(),o.depthTexture=E?l:null,o.resolveDepthBuffer=E,o.storeMultisampledDepthBuffer=E);for(let C=0;C<b.length;C++){let D=b[C];D.setSize&&D.setSize(m,M),E&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(l)}},this.begin=function(y,m){if(x||y.toneMapping===Pi&&b.length===0)return!1;if(v=m,m!==null){let M=m.width,E=m.height;(o.width!==M||o.height!==E)&&this.setSize(M,E)}return S===!1&&y.setRenderTarget(o),u=y.toneMapping,y.toneMapping=Pi,!0},this.hasRenderPass=function(){return S},this.end=function(y){y.toneMapping=u,x=!0;let m=performance.now(),M=(m-T)/1e3;T=m;let E=o,C=a;for(let D=0;D<b.length;D++){let U=b[D];U.enabled!==!1&&(U.render(y,C,E,M),U.needsSwap!==!1&&(E=C,C=C===a?c:a))}if(g!==y.outputColorSpace||_!==y.toneMapping){g=y.outputColorSpace,_=y.toneMapping,d.defines={},ye.getTransfer(g)===Oe&&(d.defines.SRGB_TRANSFER="");let D=Wm[_];D&&(d.defines[D]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=E.texture,y.setRenderTarget(v),y.render(f,p),v=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}var Ju=new In,$u=new qi(1,1),Ku=new Lr(1),Qu=new wr,ju=new $o,td=new Pr,Cu=[],Ru=[],Pu=new Float32Array(16),Iu=new Float32Array(9),Lu=new Float32Array(4);function ar(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=Cu[s];if(r===void 0&&(r=new Float32Array(s),Cu[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function pn(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function mn(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function al(n,t){let e=Ru[t];e===void 0&&(e=new Int32Array(t),Ru[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function qm(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Ym(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pn(e,t))return;n.uniform2fv(this.addr,t),mn(e,t)}}function Zm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(pn(e,t))return;n.uniform3fv(this.addr,t),mn(e,t)}}function Jm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pn(e,t))return;n.uniform4fv(this.addr,t),mn(e,t)}}function $m(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(pn(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),mn(e,t)}else{if(pn(e,i))return;Lu.set(i),n.uniformMatrix2fv(this.addr,!1,Lu),mn(e,i)}}function Km(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(pn(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),mn(e,t)}else{if(pn(e,i))return;Iu.set(i),n.uniformMatrix3fv(this.addr,!1,Iu),mn(e,i)}}function Qm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(pn(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),mn(e,t)}else{if(pn(e,i))return;Pu.set(i),n.uniformMatrix4fv(this.addr,!1,Pu),mn(e,i)}}function jm(n,t){let e=this.cache;t=Number(t),e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function tg(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pn(e,t))return;n.uniform2iv(this.addr,t),mn(e,t)}}function eg(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pn(e,t))return;n.uniform3iv(this.addr,t),mn(e,t)}}function ng(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pn(e,t))return;n.uniform4iv(this.addr,t),mn(e,t)}}function ig(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function sg(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(pn(e,t))return;n.uniform2uiv(this.addr,t),mn(e,t)}}function rg(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(pn(e,t))return;n.uniform3uiv(this.addr,t),mn(e,t)}}function og(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(pn(e,t))return;n.uniform4uiv(this.addr,t),mn(e,t)}}function ll(n){return n.version===0&&(n.compareFunction=_c,n.needsUpdate=!0),n}function ag(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=ll($u):r=Ju,e.setTexture2D(t||r,s)}function lg(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||ju,s)}function cg(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=ll(Ku):r=td,e.setTextureCube(t||r,s)}function hg(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Qu,s)}function ug(n){switch(n){case 5126:return qm;case 35664:return Ym;case 35665:return Zm;case 35666:return Jm;case 35674:return $m;case 35675:return Km;case 35676:return Qm;case 5124:case 35670:return jm;case 35667:case 35671:return tg;case 35668:case 35672:return eg;case 35669:case 35673:return ng;case 5125:return ig;case 36294:return sg;case 36295:return rg;case 36296:return og;case 35678:case 36198:case 36298:case 36306:case 35682:return ag;case 35679:case 36299:case 36307:return lg;case 35680:case 36300:case 36308:case 36293:return cg;case 36289:case 36303:case 36311:case 36292:return hg}}function dg(n,t){n.uniform1fv(this.addr,t)}function fg(n,t){let e=ar(t,this.size,2);n.uniform2fv(this.addr,e)}function pg(n,t){let e=ar(t,this.size,3);n.uniform3fv(this.addr,e)}function mg(n,t){let e=ar(t,this.size,4);n.uniform4fv(this.addr,e)}function gg(n,t){let e=ar(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function xg(n,t){let e=ar(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function vg(n,t){let e=ar(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function _g(n,t){n.uniform1iv(this.addr,t)}function yg(n,t){n.uniform2iv(this.addr,t)}function Mg(n,t){n.uniform3iv(this.addr,t)}function Sg(n,t){n.uniform4iv(this.addr,t)}function bg(n,t){n.uniform1uiv(this.addr,t)}function wg(n,t){n.uniform2uiv(this.addr,t)}function Ag(n,t){n.uniform3uiv(this.addr,t)}function Tg(n,t){n.uniform4uiv(this.addr,t)}function Eg(n,t,e){let i=this.cache,s=t.length,r=al(e,s);pn(i,r)||(n.uniform1iv(this.addr,r),mn(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=ll($u):o=Ju;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function Cg(n,t,e){let i=this.cache,s=t.length,r=al(e,s);pn(i,r)||(n.uniform1iv(this.addr,r),mn(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||ju,r[o])}function Rg(n,t,e){let i=this.cache,s=t.length,r=al(e,s);pn(i,r)||(n.uniform1iv(this.addr,r),mn(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=ll(Ku):o=td;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function Pg(n,t,e){let i=this.cache,s=t.length,r=al(e,s);pn(i,r)||(n.uniform1iv(this.addr,r),mn(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Qu,r[o])}function Ig(n){switch(n){case 5126:return dg;case 35664:return fg;case 35665:return pg;case 35666:return mg;case 35674:return gg;case 35675:return xg;case 35676:return vg;case 5124:case 35670:return _g;case 35667:case 35671:return yg;case 35668:case 35672:return Mg;case 35669:case 35673:return Sg;case 5125:return bg;case 36294:return wg;case 36295:return Ag;case 36296:return Tg;case 35678:case 36198:case 36298:case 36306:case 35682:return Eg;case 35679:case 36299:case 36307:return Cg;case 35680:case 36300:case 36308:case 36293:return Rg;case 36289:case 36303:case 36311:case 36292:return Pg}}var Fc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=ug(e.type)}},Oc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ig(e.type)}},Bc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],i)}}},Dc=/(\w+)(\])?(\[|\.)?/g;function Du(n,t){n.seq.push(t),n.map[t.id]=t}function Lg(n,t,e){let i=n.name,s=i.length;for(Dc.lastIndex=0;;){let r=Dc.exec(i),o=Dc.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Du(e,l===void 0?new Fc(a,n,t):new Oc(a,n,t));break}else{let d=e.map[a];d===void 0&&(d=new Bc(a),Du(e,d)),e=d}}}var rr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);Lg(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&i.push(o)}return i}};function Nu(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Dg=37297,Ng=0;function Ug(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var Uu=new se;function Fg(n){ye._getMatrix(Uu,ye.workingColorSpace,n);let t=`mat3( ${Uu.elements.map(e=>e.toFixed(4))} )`;switch(ye.getTransfer(n)){case Mr:return[t,"LinearTransferOETF"];case Oe:return[t,"sRGBTransferOETF"];default:return Qt("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Fu(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Ug(n.getShaderSource(t),a)}else return r}function Og(n,t){let e=Fg(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Bg={[ec]:"Linear",[nc]:"Reinhard",[ic]:"Cineon",[sc]:"ACESFilmic",[oc]:"AgX",[ac]:"Neutral",[rc]:"Custom"};function zg(n,t){let e=Bg[t];return e===void 0?(Qt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var nl=new B;function kg(){ye.getLuminanceCoefficients(nl);let n=nl.x.toFixed(4),t=nl.y.toFixed(4),e=nl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Gg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Zr).join(`
`)}function Vg(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Hg(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function Zr(n){return n!==""}function Ou(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Bu(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Wg=/^[ \t]*#include +<([\w\d./]+)>/gm;function zc(n){return n.replace(Wg,Xg)}function Xg(n,t){let e=fe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return zc(e)}var qg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function zu(n){return n.replace(qg,Yg)}function Yg(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ku(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Zg={[Or]:"SHADOWMAP_TYPE_PCF",[ir]:"SHADOWMAP_TYPE_VSM"};function Jg(n){return Zg[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var $g={[cs]:"ENVMAP_MODE_REFRACTION"};function Kg(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":$g[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Qg={[tc]:"ENVMAP_BLENDING_MULTIPLY",[su]:"ENVMAP_BLENDING_MIX",[ru]:"ENVMAP_BLENDING_ADD"};function jg(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Qg[n.combine]||"ENVMAP_BLENDING_NONE"}function tx(n,t,e,i){let s=n.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=Jg(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Kg(e),d=jg(e),f=Gg(e),p=Vg(r),g=s.createProgram(),_,x,u=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(_=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Zr).join(`
`),_.length>0&&(_+=`
`),x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Zr).join(`
`),x.length>0&&(x+=`
`)):(_=[ku(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Zr).join(`
`),x=[ku(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Pi?"#define TONE_MAPPING":"",e.toneMapping!==Pi?fe.tonemapping_pars_fragment:"",e.toneMapping!==Pi?zg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",fe.colorspace_pars_fragment,Og("linearToOutputTexel",e.outputColorSpace),kg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Zr).join(`
`)),o=zc(o),o=Ou(o,e),o=Bu(o,e),a=zc(a),a=Ou(a,e),a=Bu(a,e),o=zu(o),a=zu(a),e.isRawShaderMaterial!==!0&&(u=`#version 300 es
`,_=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,x=["#define varying in",e.glslVersion===yc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===yc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let v=u+_+o,b=u+x+a,S=Nu(s,s.VERTEX_SHADER,v),T=Nu(s,s.FRAGMENT_SHADER,b);s.attachShader(g,S),s.attachShader(g,T),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function y(C){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(g)||"",U=s.getShaderInfoLog(S)||"",I=s.getShaderInfoLog(T)||"",F=D.trim(),k=U.trim(),G=I.trim(),V=!0,H=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,S,T);else{let z=Fu(s,S,"vertex"),P=Fu(s,T,"fragment");Kt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+F+`
`+z+`
`+P)}else F!==""?Qt("WebGLProgram: Program Info Log:",F):(k===""||G==="")&&(H=!1);H&&(C.diagnostics={runnable:V,programLog:F,vertexShader:{log:k,prefix:_},fragmentShader:{log:G,prefix:x}})}s.deleteShader(S),s.deleteShader(T),m=new rr(s,g),M=Hg(s,g)}let m;this.getUniforms=function(){return m===void 0&&y(this),m};let M;this.getAttributes=function(){return M===void 0&&y(this),M};let E=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(g,Dg)),E},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ng++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=T,this}var ex=0,kc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Gc(t),e.set(t,i)),i}},Gc=class{constructor(t){this.id=ex++,this.code=t,this.usedTimes=0}};function nx(n){return n===hs||n===Wr||n===Xr}function ix(n,t,e,i,s,r){let o=new Ar,a=new kc,c=new Set,l=[],h=new Map,d=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(m){return c.add(m),m===0?"uv":`uv${m}`}function g(m,M,E,C,D,U){let I=C.fog,F=D.geometry,k=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?C.environment:null,G=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,V=t.get(m.envMap||k,G),H=f[m.type],z=i.precision;m.precision!==null&&(z=i.getMaxPrecision(m.precision),z!==m.precision&&Qt("WebGLProgram.getParameters:",m.precision,"not supported, using",z,"instead."));let P=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,J=P!==void 0?P.length:0,Q=0;F.morphAttributes.position!==void 0&&(Q=1),F.morphAttributes.normal!==void 0&&(Q=2),F.morphAttributes.color!==void 0&&(Q=3);let mt,X,ot,ft;if(H){let At=Ni[H];mt=At.vertexShader,X=At.fragmentShader}else{mt=m.vertexShader,X=m.fragmentShader;let At=a.getVertexShaderStage(m),vt=a.getFragmentShaderStage(m);a.update(m,At,vt),ot=At.id,ft=vt.id}let nt=n.getRenderTarget(),ut=n.state.buffers.depth.getReversed(),ht=D.isInstancedMesh===!0,ce=D.isBatchedMesh===!0,Dt=!!m.map,de=!!m.matcap,ee=!!V,Ht=ee&&V.isPMREMTexture===!0,ze=!!m.aoMap,Me=!!m.lightMap,pe=!!m.bumpMap&&m.wireframe===!1,Xt=!!m.normalMap,Xe=!!m.displacementMap,Fe=!!m.emissiveMap,Se=!!m.metalnessMap,be=!!m.roughnessMap,yn=m.anisotropy>0,L=m.clearcoat>0,at=m.diffuseRoughness>0,gt=m.dispersion>0,Tt=m.retroreflectivity>0,it=m.iridescence>0,we=m.sheen>0,It=m.transmission>0,Wt=yn&&!!m.anisotropyMap,R=L&&!!m.clearcoatMap,w=L&&!!m.clearcoatNormalMap,q=L&&!!m.clearcoatRoughnessMap,ct=at&&!!m.diffuseRoughnessMap,tt=it&&!!m.iridescenceMap,yt=it&&!!m.iridescenceThicknessMap,Mt=we&&!!m.sheenColorMap,K=we&&!!m.sheenRoughnessMap,j=!!m.specularMap,xt=!!m.specularColorMap,Pt=!!m.specularIntensityMap,N=It&&!!m.transmissionMap,$=It&&!!m.thicknessMap,rt=!!m.gradientMap,dt=!!m.alphaMap,_t=m.alphaTest>0,St=!!m.alphaHash,qt=!!m.extensions,lt=Pi;m.toneMapped&&(nt===null||nt.isXRRenderTarget===!0)&&(lt=n.toneMapping);let jt=Ht?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Nt={shaderID:H,shaderType:m.type,shaderName:m.name,vertexShader:mt,fragmentShader:X,defines:m.defines,customVertexShaderID:ot,customFragmentShaderID:ft,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:z,batching:ce,batchingColor:ce&&D._colorsTexture!==null,instancing:ht,instancingColor:ht&&D.instanceColor!==null,instancingMorph:ht&&D.morphTexture!==null,outputColorSpace:nt===null?n.outputColorSpace:nt.isXRRenderTarget===!0?nt.texture.colorSpace:ye.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Dt,matcap:de,envMap:ee,envMapMode:ee&&V.mapping,envMapPMREM:Ht,envMapMaxLod:Ht?jt.length-1:null,envMapSize:Ht?jt[0].width:null,aoMap:ze,lightMap:Me,bumpMap:pe,normalMap:Xt,displacementMap:Xe,emissiveMap:Fe,normalMapObjectSpace:Xt&&m.normalMapType===lu,normalMapTangentSpace:Xt&&m.normalMapType===gc,packedNormalMap:Xt&&m.normalMapType===gc&&nx(m.normalMap.format),metalnessMap:Se,roughnessMap:be,anisotropy:yn,anisotropyMap:Wt,clearcoat:L,clearcoatMap:R,clearcoatNormalMap:w,clearcoatRoughnessMap:q,diffuseRoughness:at,diffuseRoughnessMap:ct,dispersion:gt,retroreflection:Tt,iridescence:it,iridescenceMap:tt,iridescenceThicknessMap:yt,sheen:we,sheenColorMap:Mt,sheenRoughnessMap:K,specularMap:j,specularColorMap:xt,specularIntensityMap:Pt,transmission:It,transmissionMap:N,thicknessMap:$,gradientMap:rt,opaque:m.transparent===!1&&m.blending===as&&m.alphaToCoverage===!1,alphaMap:dt,alphaTest:_t,alphaHash:St,combine:m.combine,mapUv:Dt&&p(m.map.channel),aoMapUv:ze&&p(m.aoMap.channel),lightMapUv:Me&&p(m.lightMap.channel),bumpMapUv:pe&&p(m.bumpMap.channel),normalMapUv:Xt&&p(m.normalMap.channel),displacementMapUv:Xe&&p(m.displacementMap.channel),emissiveMapUv:Fe&&p(m.emissiveMap.channel),metalnessMapUv:Se&&p(m.metalnessMap.channel),roughnessMapUv:be&&p(m.roughnessMap.channel),anisotropyMapUv:Wt&&p(m.anisotropyMap.channel),clearcoatMapUv:R&&p(m.clearcoatMap.channel),clearcoatNormalMapUv:w&&p(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&p(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ct&&p(m.diffuseRoughnessMap.channel),iridescenceMapUv:tt&&p(m.iridescenceMap.channel),iridescenceThicknessMapUv:yt&&p(m.iridescenceThicknessMap.channel),sheenColorMapUv:Mt&&p(m.sheenColorMap.channel),sheenRoughnessMapUv:K&&p(m.sheenRoughnessMap.channel),specularMapUv:j&&p(m.specularMap.channel),specularColorMapUv:xt&&p(m.specularColorMap.channel),specularIntensityMapUv:Pt&&p(m.specularIntensityMap.channel),transmissionMapUv:N&&p(m.transmissionMap.channel),thicknessMapUv:$&&p(m.thicknessMap.channel),alphaMapUv:dt&&p(m.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(Xt||yn),vertexNormals:!!F.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!F.attributes.uv&&(Dt||dt),fog:!!I,useFog:m.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||F.attributes.normal===void 0&&Xt===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ut,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:Q,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(At=>At.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&E.length>0,shadowMapType:n.shadowMap.type,toneMapping:lt,decodeVideoTexture:Dt&&m.map.isVideoTexture===!0&&ye.getTransfer(m.map.colorSpace)===Oe,decodeVideoTextureEmissive:Fe&&m.emissiveMap.isVideoTexture===!0&&ye.getTransfer(m.emissiveMap.colorSpace)===Oe,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===re,flipSided:m.side===ln,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:qt&&m.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(qt&&m.extensions.multiDraw===!0||ce)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Nt.vertexUv1s=c.has(1),Nt.vertexUv2s=c.has(2),Nt.vertexUv3s=c.has(3),c.clear(),Nt}function _(m){let M=[];if(m.shaderID?M.push(m.shaderID):(M.push(m.customVertexShaderID),M.push(m.customFragmentShaderID)),m.defines!==void 0)for(let E in m.defines)M.push(E),M.push(m.defines[E]);return m.isRawShaderMaterial===!1&&(x(M,m),u(M,m)),M.push(m.customProgramCacheKey),M.join()}function x(m,M){m.push(M.precision),m.push(M.outputColorSpace),m.push(M.envMapMode),m.push(M.envMapPMREM),m.push(M.envMapMaxLod),m.push(M.envMapSize),m.push(M.mapUv),m.push(M.alphaMapUv),m.push(M.lightMapUv),m.push(M.aoMapUv),m.push(M.bumpMapUv),m.push(M.normalMapUv),m.push(M.displacementMapUv),m.push(M.emissiveMapUv),m.push(M.metalnessMapUv),m.push(M.roughnessMapUv),m.push(M.anisotropyMapUv),m.push(M.clearcoatMapUv),m.push(M.clearcoatNormalMapUv),m.push(M.clearcoatRoughnessMapUv),m.push(M.diffuseRoughnessMapUv),m.push(M.iridescenceMapUv),m.push(M.iridescenceThicknessMapUv),m.push(M.sheenColorMapUv),m.push(M.sheenRoughnessMapUv),m.push(M.specularMapUv),m.push(M.specularColorMapUv),m.push(M.specularIntensityMapUv),m.push(M.transmissionMapUv),m.push(M.thicknessMapUv),m.push(M.combine),m.push(M.fogExp2),m.push(M.sizeAttenuation),m.push(M.morphTargetsCount),m.push(M.numSunLights),m.push(M.numDirLights),m.push(M.numPointLights),m.push(M.numSpotLights),m.push(M.numSpotLightMaps),m.push(M.numHemiLights),m.push(M.numRectAreaLights),m.push(M.numSunLightShadows),m.push(M.numDirLightShadows),m.push(M.numPointLightShadows),m.push(M.numSpotLightShadows),m.push(M.numSpotLightShadowsWithMaps),m.push(M.numLightProbeGrids),m.push(M.shadowMapType),m.push(M.toneMapping),m.push(M.numClippingPlanes),m.push(M.numClipIntersection),m.push(M.depthPacking)}function u(m,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.retroreflection&&o.enable(24),M.diffuseRoughness&&o.enable(25),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),m.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),M.hasPositionAttribute&&o.enable(23),m.push(o.mask)}function v(m){let M=f[m.type],E;if(M){let C=Ni[M];E=Mu.clone(C.uniforms)}else E=m.uniforms;return E}function b(m,M){let E=h.get(M);return E!==void 0?++E.usedTimes:(E=new tx(n,M,m,s),l.push(E),h.set(M,E)),E}function S(m){if(--m.usedTimes===0){let M=l.indexOf(m);l[M]=l[l.length-1],l.pop(),h.delete(m.cacheKey),m.destroy()}}function T(m){a.remove(m)}function y(){a.dispose()}return{getParameters:g,getProgramCacheKey:_,getUniforms:v,acquireProgram:b,releaseProgram:S,releaseShaderCache:T,programs:l,dispose:y}}function sx(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,c){n.get(o)[a]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function rx(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function Gu(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Vu(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(f){let p=0;return f.isInstancedMesh&&(p+=2),f.isSkinnedMesh&&(p+=1),p}function a(f,p,g,_,x,u){let v=n[t];return v===void 0?(v={id:f.id,object:f,geometry:p,material:g,materialVariant:o(f),groupOrder:_,renderOrder:f.renderOrder,z:x,group:u},n[t]=v):(v.id=f.id,v.object=f,v.geometry=p,v.material=g,v.materialVariant=o(f),v.groupOrder=_,v.renderOrder=f.renderOrder,v.z=x,v.group=u),t++,v}function c(f,p,g,_,x,u,v){v.reversedDepth===!0&&(x=-x);let b=a(f,p,g,_,x,u);g.transmission>0?i.push(b):g.transparent===!0?s.push(b):e.push(b)}function l(f,p,g,_,x,u){let v=a(f,p,g,_,x,u);g.transmission>0?i.unshift(v):g.transparent===!0?s.unshift(v):e.unshift(v)}function h(f,p){e.length>1&&e.sort(f||rx),i.length>1&&i.sort(p||Gu),s.length>1&&s.sort(p||Gu)}function d(){for(let f=t,p=n.length;f<p;f++){let g=n[f];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:c,unshift:l,finish:d,sort:h}}function ox(){let n=new WeakMap;function t(i,s){let r=n.get(i),o;return r===void 0?(o=new Vu,n.set(i,[o])):s>=r.length?(o=new Vu,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function ax(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new $t};break;case"SpotLight":e={position:new B,direction:new B,color:new $t,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new $t,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new $t,groundColor:new $t};break;case"RectAreaLight":e={color:new $t,position:new B,halfWidth:new B,halfHeight:new B};break}return n[t.id]=e,e}}}function lx(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var cx=0;function hx(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function ux(n){let t=new ax,e=lx(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new ge,o=new ge;function a(l){let h=0,d=0,f=0,p=0,g=0,_=0,x=0,u=0,v=0,b=0,S=0,T=0,y=0,m=0,M=0,E=0;l.sort(hx);for(let D=0,U=l.length;D<U;D++){let I=l[D],F=I.color,k=I.intensity,G=I.distance,V=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===hs?V=I.shadow.map.texture:V=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=F.r*k,d+=F.g*k,f+=F.b*k;else if(I.isSunLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let z=I.shadow,P=e.get(I);P.shadowIntensity=z.intensity,P.shadowBias=z.bias,P.shadowNormalBias=z.normalBias,P.shadowRadius=z.radius,P.shadowMapSize.copy(z.mapSize).multiply(z.getFrameExtents()),i.sunShadow[g]=P,i.sunShadowMap[g]=V;let J=z.getViewportCount();for(let Q=0;Q<J;Q++)i.sunShadowMatrix[_+Q]=z.getMatrix(Q),i.sunShadowCascade[_+Q]=z._cascadeData[Q];_+=J,g++}i.sun[p]=H,p++}else if(I.isDirectionalLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let z=I.shadow,P=e.get(I);P.shadowIntensity=z.intensity,P.shadowBias=z.bias,P.shadowNormalBias=z.normalBias,P.shadowRadius=z.radius,P.shadowMapSize=z.mapSize,i.directionalShadow[x]=P,i.directionalShadowMap[x]=V,i.directionalShadowMatrix[x]=I.shadow.matrix,T++}i.directional[x]=H,x++}else if(I.isSpotLight){let H=t.get(I);H.position.setFromMatrixPosition(I.matrixWorld),H.color.copy(F).multiplyScalar(k),H.distance=G,H.coneCos=Math.cos(I.angle),H.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),H.decay=I.decay,i.spot[v]=H;let z=I.shadow;if(I.map&&(i.spotLightMap[M]=I.map,M++,z.updateMatrices(I),I.castShadow&&E++),i.spotLightMatrix[v]=z.matrix,I.castShadow){let P=e.get(I);P.shadowIntensity=z.intensity,P.shadowBias=z.bias,P.shadowNormalBias=z.normalBias,P.shadowRadius=z.radius,P.shadowMapSize=z.mapSize,i.spotShadow[v]=P,i.spotShadowMap[v]=V,m++}v++}else if(I.isRectAreaLight){let H=t.get(I);H.color.copy(F).multiplyScalar(k),H.halfWidth.set(I.width*.5,0,0),H.halfHeight.set(0,I.height*.5,0),i.rectArea[b]=H,b++}else if(I.isPointLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),H.distance=I.distance,H.decay=I.decay,I.castShadow){let z=I.shadow,P=e.get(I);P.shadowIntensity=z.intensity,P.shadowBias=z.bias,P.shadowNormalBias=z.normalBias,P.shadowRadius=z.radius,P.shadowMapSize=z.mapSize,P.shadowCameraNear=z.camera.near,P.shadowCameraFar=z.camera.far,i.pointShadow[u]=P,i.pointShadowMap[u]=V,i.pointShadowMatrix[u]=I.shadow.matrix,y++}i.point[u]=H,u++}else if(I.isHemisphereLight){let H=t.get(I);H.skyColor.copy(I.color).multiplyScalar(k),H.groundColor.copy(I.groundColor).multiplyScalar(k),i.hemi[S]=H,S++}}b>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Rt.LTC_FLOAT_1,i.rectAreaLTC2=Rt.LTC_FLOAT_2):(i.rectAreaLTC1=Rt.LTC_HALF_1,i.rectAreaLTC2=Rt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=f;let C=i.hash;(C.sunLength!==p||C.directionalLength!==x||C.pointLength!==u||C.spotLength!==v||C.rectAreaLength!==b||C.hemiLength!==S||C.numSunShadows!==g||C.numDirectionalShadows!==T||C.numPointShadows!==y||C.numSpotShadows!==m||C.numSpotMaps!==M)&&(i.sun.length=p,i.directional.length=x,i.spot.length=v,i.rectArea.length=b,i.point.length=u,i.hemi.length=S,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=y,i.pointShadowMap.length=y,i.pointShadowMatrix.length=y,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+M-E,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=E,C.sunLength=p,C.directionalLength=x,C.pointLength=u,C.spotLength=v,C.rectAreaLength=b,C.hemiLength=S,C.numSunShadows=g,C.numDirectionalShadows=T,C.numPointShadows=y,C.numSpotShadows=m,C.numSpotMaps=M,i.version=cx++)}function c(l,h){let d=0,f=0,p=0,g=0,_=0,x=0,u=h.matrixWorldInverse;for(let v=0,b=l.length;v<b;v++){let S=l[v];if(S.isSunLight){let T=i.sun[d];T.direction.setFromMatrixPosition(S.matrixWorld),T.direction.transformDirection(u),d++}else if(S.isDirectionalLight){let T=i.directional[f];T.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(u),f++}else if(S.isSpotLight){let T=i.spot[g];T.position.setFromMatrixPosition(S.matrixWorld),T.position.applyMatrix4(u),T.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(u),g++}else if(S.isRectAreaLight){let T=i.rectArea[_];T.position.setFromMatrixPosition(S.matrixWorld),T.position.applyMatrix4(u),o.identity(),r.copy(S.matrixWorld),r.premultiply(u),o.extractRotation(r),T.halfWidth.set(S.width*.5,0,0),T.halfHeight.set(0,S.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),_++}else if(S.isPointLight){let T=i.point[p];T.position.setFromMatrixPosition(S.matrixWorld),T.position.applyMatrix4(u),p++}else if(S.isHemisphereLight){let T=i.hemi[x];T.direction.setFromMatrixPosition(S.matrixWorld),T.direction.transformDirection(u),x++}}}return{setup:a,setupView:c,state:i}}function Hu(n){let t=new ux(n),e=[],i=[],s=[];function r(d){h.camera=d,e.length=0,i.length=0,s.length=0}function o(d){d.isLightProbeGrid?s.push(d):e.push(d)}function a(d){i.push(d)}function c(){t.setup(e),s.sort((d,f)=>d.priority-f.priority||d.id-f.id)}function l(d){t.setupView(e,d)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function dx(n){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Hu(n),t.set(s,[a])):r>=o.length?(a=new Hu(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var fx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,px=`uniform sampler2D shadow_pass;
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
}`,mx=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],gx=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Wu=new ge,Yr=new B,Nc=new B;function xx(n,t,e){let i=new As,s=new ie,r=new ie,o=new Be,a=new na,c=new ia,l={},h=e.maxTextureSize,d={[Ei]:ln,[ln]:Ei,[re]:re},f=new Ee({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ie},radius:{value:4}},vertexShader:fx,fragmentShader:px}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let g=new Je;g.setAttribute("position",new ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Ot(g,f),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Or;let u=this.type;this.render=function(y,m,M){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||y.length===0)return;this.type===Gh&&(Qt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Or);let E=n.getRenderTarget(),C=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),U=n.state;U.setBlending(Yi),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let I=u!==this.type;I&&m.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(k=>k.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,k=y.length;F<k;F++){let G=y[F],V=G.shadow;if(V===void 0){Qt("WebGLShadowMap:",G,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let H=V.getFrameExtents();s.multiply(H),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/H.x),s.x=r.x*H.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/H.y),s.y=r.y*H.y,V.mapSize.y=r.y));let z=n.state.buffers.depth.getReversed();if(V.camera._reversedDepth=z,V.map===null||I===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===ir){if(G.isPointLight){Qt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Tn(s.x,s.y,{format:hs,type:Nn,minFilter:on,magFilter:on,generateMipmaps:!1}),V.map.texture.name=G.name+".shadowMap",V.map.depthTexture=new qi(s.x,s.y,Hn),V.map.depthTexture.name=G.name+".shadowMapDepth",V.map.depthTexture.format=bi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=en,V.map.depthTexture.magFilter=en}else G.isPointLight?(V.map=new Jr(s.x),V.map.depthTexture=new Lr(s.x,di)):(V.map=new Tn(s.x,s.y),V.map.depthTexture=new qi(s.x,s.y,di)),V.map.depthTexture.name=G.name+".shadowMap",V.map.depthTexture.format=bi,this.type===Or?(V.map.depthTexture.compareFunction=z?vc:xc,V.map.depthTexture.minFilter=on,V.map.depthTexture.magFilter=on):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=en,V.map.depthTexture.magFilter=en);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let P=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();G.isPointLight!==!0&&V.updateMatrices(G,M);let J=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:M.layers;for(let Q=0;Q<P;Q++){let mt=V.getCamera(Q);if(G.isPointLight){let X=V.camera,ot=V.matrix,ft=G.distance||X.far;ft!==X.far&&(X.far=ft,X.updateProjectionMatrix()),Yr.setFromMatrixPosition(G.matrixWorld),X.position.copy(Yr),Nc.copy(X.position),Nc.add(mx[Q]),X.up.copy(gx[Q]),X.lookAt(Nc),X.updateMatrixWorld(),ot.makeTranslation(-Yr.x,-Yr.y,-Yr.z),Wu.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Wu,X.coordinateSystem,X.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)n.setRenderTarget(V.map,Q),n.clear();else{Q===0&&(n.setRenderTarget(V.map),n.clear());let X=V.getViewport(Q);o.set(r.x*X.x,r.y*X.y,r.x*X.z,r.y*X.w),U.viewport(o)}i=V.getFrustum(Q),S(m,M,mt,G,J,this.type)}V.isPointLightShadow!==!0&&this.type===ir&&v(V,M),V.needsUpdate=!1}u=this.type,x.needsUpdate=!1,n.setRenderTarget(E,C,D)};function v(y,m){let M=t.update(_);f.defines.VSM_SAMPLES!==y.blurSamples&&(f.defines.VSM_SAMPLES=y.blurSamples,p.defines.VSM_SAMPLES=y.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),y.mapPass===null?y.mapPass=new Tn(s.x,s.y,{format:hs,type:Nn}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),f.uniforms.shadow_pass.value=y.map.depthTexture,f.uniforms.resolution.value.set(y.map.width,y.map.height),f.uniforms.radius.value=y.radius,n.setRenderTarget(y.mapPass),n.clear(),n.renderBufferDirect(m,null,M,f,_,null),p.uniforms.shadow_pass.value=y.mapPass.texture,p.uniforms.resolution.value.set(y.map.width,y.map.height),p.uniforms.radius.value=y.radius,n.setRenderTarget(y.map),n.clear(),n.renderBufferDirect(m,null,M,p,_,null)}function b(y,m,M,E){let C=null,D=M.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(D!==void 0)C=D;else if(C=M.isPointLight===!0?c:a,n.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let U=C.uuid,I=m.uuid,F=l[U];F===void 0&&(F={},l[U]=F);let k=F[I];k===void 0&&(k=C.clone(),F[I]=k,m.addEventListener("dispose",T)),C=k}if(C.visible=m.visible,C.wireframe=m.wireframe,E===ir?C.side=m.shadowSide!==null?m.shadowSide:m.side:C.side=m.shadowSide!==null?m.shadowSide:d[m.side],C.alphaMap=m.alphaMap,C.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,C.map=m.map,C.clipShadows=m.clipShadows,C.clippingPlanes=m.clippingPlanes,C.clipIntersection=m.clipIntersection,C.displacementMap=m.displacementMap,C.displacementScale=m.displacementScale,C.displacementBias=m.displacementBias,C.wireframeLinewidth=m.wireframeLinewidth,C.linewidth=m.linewidth,M.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let U=n.properties.get(C);U.light=M}return C}function S(y,m,M,E,C,D){if(y.visible===!1)return;if(y.layers.test(C)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&D===ir)&&(!y.frustumCulled||y.intersectsFrustum(i))){y.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,y.matrixWorld);let F=t.update(y),k=y.material;if(Array.isArray(k)){let G=F.groups;for(let V=0,H=G.length;V<H;V++){let z=G[V],P=k[z.materialIndex];if(P&&P.visible){let J=b(y,P,E,D);y.onBeforeShadow(n,y,m,M,F,J,z),n.renderBufferDirect(M,null,F,J,y,z),y.onAfterShadow(n,y,m,M,F,J,z)}}}else if(k.visible){let G=b(y,k,E,D);y.onBeforeShadow(n,y,m,M,F,G,null),n.renderBufferDirect(M,null,F,G,y,null),y.onAfterShadow(n,y,m,M,F,G,null)}}let I=y.children;for(let F=0,k=I.length;F<k;F++)S(I[F],m,M,E,C,D)}function T(y){y.target.removeEventListener("dispose",T);for(let M in l){let E=l[M],C=y.target.uuid;C in E&&(E[C].dispose(),delete E[C])}}}function vx(n,t){function e(){let N=!1,$=new Be,rt=null,dt=new Be(0,0,0,0);return{setMask:function(_t){rt!==_t&&!N&&(n.colorMask(_t,_t,_t,_t),rt=_t)},setLocked:function(_t){N=_t},setClear:function(_t,St,qt,lt,jt){jt===!0&&(_t*=lt,St*=lt,qt*=lt),$.set(_t,St,qt,lt),dt.equals($)===!1&&(n.clearColor(_t,St,qt,lt),dt.copy($))},reset:function(){N=!1,rt=null,dt.set(-1,0,0,0)}}}function i(){let N=!1,$=!1,rt=null,dt=null,_t=null;return{setReversed:function(St){if($!==St){let qt=t.get("EXT_clip_control");St?qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.ZERO_TO_ONE_EXT):qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.NEGATIVE_ONE_TO_ONE_EXT),$=St;let lt=_t;_t=null,this.setClear(lt)}},getReversed:function(){return $},setTest:function(St){St?ut(n.DEPTH_TEST):ht(n.DEPTH_TEST)},setMask:function(St){rt!==St&&!N&&(n.depthMask(St),rt=St)},setFunc:function(St){if($&&(St=_u[St]),dt!==St){switch(St){case Bo:n.depthFunc(n.NEVER);break;case zo:n.depthFunc(n.ALWAYS);break;case ko:n.depthFunc(n.LESS);break;case Ks:n.depthFunc(n.LEQUAL);break;case Go:n.depthFunc(n.EQUAL);break;case Vo:n.depthFunc(n.GEQUAL);break;case Ho:n.depthFunc(n.GREATER);break;case Wo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}dt=St}},setLocked:function(St){N=St},setClear:function(St){_t!==St&&(_t=St,$&&(St=1-St),n.clearDepth(St))},reset:function(){N=!1,rt=null,dt=null,_t=null,$=!1}}}function s(){let N=!1,$=null,rt=null,dt=null,_t=null,St=null,qt=null,lt=null,jt=null;return{setTest:function(Nt){N||(Nt?ut(n.STENCIL_TEST):ht(n.STENCIL_TEST))},setMask:function(Nt){$!==Nt&&!N&&(n.stencilMask(Nt),$=Nt)},setFunc:function(Nt,At,vt){(rt!==Nt||dt!==At||_t!==vt)&&(n.stencilFunc(Nt,At,vt),rt=Nt,dt=At,_t=vt)},setOp:function(Nt,At,vt){(St!==Nt||qt!==At||lt!==vt)&&(n.stencilOp(Nt,At,vt),St=Nt,qt=At,lt=vt)},setLocked:function(Nt){N=Nt},setClear:function(Nt){jt!==Nt&&(n.clearStencil(Nt),jt=Nt)},reset:function(){N=!1,$=null,rt=null,dt=null,_t=null,St=null,qt=null,lt=null,jt=null}}}let r=new e,o=new i,a=new s,c={},l=new WeakMap,h={},d={},f={},p=new WeakMap,g=[],_=null,x=!1,u=null,v=null,b=null,S=null,T=null,y=null,m=null,M=new $t(0,0,0),E=0,C=!1,D=null,U=null,I=null,F=null,k=null,G=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,H=0,z=n.getParameter(n.VERSION);z.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(z)[1]),V=H>=1):z.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),V=H>=2);let P=null,J={},Q=n.getParameter(n.SCISSOR_BOX),mt=n.getParameter(n.VIEWPORT),X=new Be().fromArray(Q),ot=new Be().fromArray(mt);function ft(N,$,rt,dt){let _t=new Uint8Array(4),St=n.createTexture();n.bindTexture(N,St),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let qt=0;qt<rt;qt++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D($,0,n.RGBA,1,1,dt,0,n.RGBA,n.UNSIGNED_BYTE,_t):n.texImage2D($+qt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,_t);return St}let nt={};nt[n.TEXTURE_2D]=ft(n.TEXTURE_2D,n.TEXTURE_2D,1),nt[n.TEXTURE_CUBE_MAP]=ft(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),nt[n.TEXTURE_2D_ARRAY]=ft(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),nt[n.TEXTURE_3D]=ft(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ut(n.DEPTH_TEST),o.setFunc(Ks),Xt(!1),Xe(Kl),ut(n.CULL_FACE),Me(Yi);function ut(N){h[N]!==!0&&(n.enable(N),h[N]=!0)}function ht(N){h[N]!==!1&&(n.disable(N),h[N]=!1)}function ce(N,$){return N===n.FRAMEBUFFER?f[n.DRAW_FRAMEBUFFER]===$&&f[n.READ_FRAMEBUFFER]===$?!1:(n.bindFramebuffer(n.FRAMEBUFFER,$),f[n.DRAW_FRAMEBUFFER]=$,f[n.READ_FRAMEBUFFER]=$,!0):f[N]===$?!1:(n.bindFramebuffer(N,$),f[N]=$,!0)}function Dt(N){return N===n.FRAMEBUFFER&&(N=n.DRAW_FRAMEBUFFER),f[N]||null}function de(N,$){let rt=g,dt=!1;if(N){rt=p.get($),rt===void 0&&(rt=[],p.set($,rt));let _t=N.textures;if(rt.length!==_t.length||rt[0]!==n.COLOR_ATTACHMENT0){for(let St=0,qt=_t.length;St<qt;St++)rt[St]=n.COLOR_ATTACHMENT0+St;rt.length=_t.length,dt=!0}}else rt[0]!==n.BACK&&(rt[0]=n.BACK,dt=!0);dt&&n.drawBuffers(rt)}function ee(N){return _!==N?(n.useProgram(N),_=N,!0):!1}let Ht={[Cs]:n.FUNC_ADD,[Vh]:n.FUNC_SUBTRACT,[Hh]:n.FUNC_REVERSE_SUBTRACT};Ht[Wh]=n.MIN,Ht[Xh]=n.MAX;let ze={[qh]:n.ZERO,[ls]:n.ONE,[Yh]:n.SRC_COLOR,[Rs]:n.SRC_ALPHA,[jh]:n.SRC_ALPHA_SATURATE,[Kh]:n.DST_COLOR,[Jh]:n.DST_ALPHA,[Zh]:n.ONE_MINUS_SRC_COLOR,[Ri]:n.ONE_MINUS_SRC_ALPHA,[Qh]:n.ONE_MINUS_DST_COLOR,[$h]:n.ONE_MINUS_DST_ALPHA,[tu]:n.CONSTANT_COLOR,[eu]:n.ONE_MINUS_CONSTANT_COLOR,[nu]:n.CONSTANT_ALPHA,[iu]:n.ONE_MINUS_CONSTANT_ALPHA};function Me(N,$,rt,dt,_t,St,qt,lt,jt,Nt){if(N===Yi){x===!0&&(ht(n.BLEND),x=!1);return}if(x===!1&&(ut(n.BLEND),x=!0),N!==Ci){if(N!==u||Nt!==C){if((v!==Cs||T!==Cs)&&(n.blendEquation(n.FUNC_ADD),v=Cs,T=Cs),Nt)switch(N){case as:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ui:n.blendFunc(n.ONE,n.ONE);break;case Ql:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case jl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Kt("WebGLState: Invalid blending: ",N);break}else switch(N){case as:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ui:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ql:Kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case jl:Kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Kt("WebGLState: Invalid blending: ",N);break}b=null,S=null,y=null,m=null,M.set(0,0,0),E=0,u=N,C=Nt}return}_t=_t||$,St=St||rt,qt=qt||dt,($!==v||_t!==T)&&(n.blendEquationSeparate(Ht[$],Ht[_t]),v=$,T=_t),(rt!==b||dt!==S||St!==y||qt!==m)&&(n.blendFuncSeparate(ze[rt],ze[dt],ze[St],ze[qt]),b=rt,S=dt,y=St,m=qt),(lt.equals(M)===!1||jt!==E)&&(n.blendColor(lt.r,lt.g,lt.b,jt),M.copy(lt),E=jt),u=N,C=!1}function pe(N,$){N.side===re?ht(n.CULL_FACE):ut(n.CULL_FACE);let rt=N.side===ln;$&&(rt=!rt),Xt(rt),N.blending===as&&N.transparent===!1?Me(Yi):Me(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let dt=N.stencilWrite;a.setTest(dt),dt&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Se(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ut(n.SAMPLE_ALPHA_TO_COVERAGE):ht(n.SAMPLE_ALPHA_TO_COVERAGE)}function Xt(N){D!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),D=N)}function Xe(N){N!==zh?(ut(n.CULL_FACE),N!==U&&(N===Kl?n.cullFace(n.BACK):N===kh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ht(n.CULL_FACE),U=N}function Fe(N){N!==I&&(V&&n.lineWidth(N),I=N)}function Se(N,$,rt){N?(ut(n.POLYGON_OFFSET_FILL),(F!==$||k!==rt)&&(F=$,k=rt,o.getReversed()&&($=-$,rt=-rt),n.polygonOffset($,rt))):ht(n.POLYGON_OFFSET_FILL)}function be(N){N?ut(n.SCISSOR_TEST):ht(n.SCISSOR_TEST)}function yn(N){N===void 0&&(N=n.TEXTURE0+G-1),P!==N&&(n.activeTexture(N),P=N)}function L(N,$,rt){rt===void 0&&(P===null?rt=n.TEXTURE0+G-1:rt=P);let dt=J[rt];dt===void 0&&(dt={type:void 0,texture:void 0},J[rt]=dt),(dt.type!==N||dt.texture!==$)&&(P!==rt&&(n.activeTexture(rt),P=rt),n.bindTexture(N,$||nt[N]),dt.type=N,dt.texture=$)}function at(){let N=J[P];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function gt(){try{n.compressedTexImage2D(...arguments)}catch(N){Kt("WebGLState:",N)}}function Tt(){try{n.compressedTexImage3D(...arguments)}catch(N){Kt("WebGLState:",N)}}function it(){try{n.texSubImage2D(...arguments)}catch(N){Kt("WebGLState:",N)}}function we(){try{n.texSubImage3D(...arguments)}catch(N){Kt("WebGLState:",N)}}function It(){try{n.compressedTexSubImage2D(...arguments)}catch(N){Kt("WebGLState:",N)}}function Wt(){try{n.compressedTexSubImage3D(...arguments)}catch(N){Kt("WebGLState:",N)}}function R(){try{n.texStorage2D(...arguments)}catch(N){Kt("WebGLState:",N)}}function w(){try{n.texStorage3D(...arguments)}catch(N){Kt("WebGLState:",N)}}function q(){try{n.texImage2D(...arguments)}catch(N){Kt("WebGLState:",N)}}function ct(){try{n.texImage3D(...arguments)}catch(N){Kt("WebGLState:",N)}}function tt(N){return d[N]!==void 0?d[N]:n.getParameter(N)}function yt(N,$){d[N]!==$&&(n.pixelStorei(N,$),d[N]=$)}function Mt(N){X.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),X.copy(N))}function K(N){ot.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),ot.copy(N))}function j(N,$){let rt=l.get($);rt===void 0&&(rt=new WeakMap,l.set($,rt));let dt=rt.get(N);dt===void 0&&(dt=n.getUniformBlockIndex($,N.name),n.uniformBlockBinding($,dt,dt),rt.set(N,dt))}function xt(N,$,rt){let _t=l.get($).get(N);c[_t]!==rt&&(n.bindBufferBase(n.UNIFORM_BUFFER,_t,rt),c[_t]=rt)}function Pt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},P=null,J={},f={},c={},p=new WeakMap,g=[],_=null,x=!1,u=null,v=null,b=null,S=null,T=null,y=null,m=null,M=new $t(0,0,0),E=0,C=!1,D=null,U=null,I=null,F=null,k=null,X.set(0,0,n.canvas.width,n.canvas.height),ot.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ut,disable:ht,bindFramebuffer:ce,getBoundFramebuffer:Dt,drawBuffers:de,useProgram:ee,setBlending:Me,setMaterial:pe,setFlipSided:Xt,setCullFace:Xe,setLineWidth:Fe,setPolygonOffset:Se,setScissorTest:be,activeTexture:yn,bindTexture:L,unbindTexture:at,compressedTexImage2D:gt,compressedTexImage3D:Tt,texImage2D:q,texImage3D:ct,pixelStorei:yt,getParameter:tt,updateUBOMapping:j,uniformBlockBinding:xt,texStorage2D:R,texStorage3D:w,texSubImage2D:it,texSubImage3D:we,compressedTexSubImage2D:It,compressedTexSubImage3D:Wt,scissor:Mt,viewport:K,reset:Pt}}function _x(n,t,e,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ie,h=new WeakMap,d=new Set,f,p=new WeakMap,g=new Set,_=new FinalizationRegistry(R=>g.delete(R)),x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function u(R,w){return x?new OffscreenCanvas(R,w):br("canvas")}function v(R,w,q){let ct=1,tt=Wt(R);if((tt.width>q||tt.height>q)&&(ct=q/Math.max(tt.width,tt.height)),ct<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let yt=Math.floor(ct*tt.width),Mt=Math.floor(ct*tt.height);f===void 0&&(f=u(yt,Mt));let K=w?u(yt,Mt):f;return K.width=yt,K.height=Mt,K.getContext("2d").drawImage(R,0,0,yt,Mt),Qt("WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+yt+"x"+Mt+")."),K}else return"data"in R&&Qt("WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),R;return R}function b(R){return R.type===Hn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function S(R){n.generateMipmap(R)}function T(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(R,w,q,ct,tt,yt=!1){if(R!==null){if(n[R]!==void 0)return n[R];Qt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Mt;ct&&(Mt=t.get("EXT_texture_norm16"),Mt||Qt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=w;if(w===n.RED&&(q===n.FLOAT&&(K=n.R32F),q===n.HALF_FLOAT&&(K=n.R16F),q===n.UNSIGNED_BYTE&&(K=n.R8),q===n.UNSIGNED_SHORT&&Mt&&(K=Mt.R16_EXT),q===n.SHORT&&Mt&&(K=Mt.R16_SNORM_EXT)),w===n.RED_INTEGER&&(q===n.UNSIGNED_BYTE&&(K=n.R8UI),q===n.UNSIGNED_SHORT&&(K=n.R16UI),q===n.UNSIGNED_INT&&(K=n.R32UI),q===n.BYTE&&(K=n.R8I),q===n.SHORT&&(K=n.R16I),q===n.INT&&(K=n.R32I)),w===n.RG&&(q===n.FLOAT&&(K=n.RG32F),q===n.HALF_FLOAT&&(K=n.RG16F),q===n.UNSIGNED_BYTE&&(K=n.RG8),q===n.UNSIGNED_SHORT&&Mt&&(K=Mt.RG16_EXT),q===n.SHORT&&Mt&&(K=Mt.RG16_SNORM_EXT)),w===n.RG_INTEGER&&(q===n.UNSIGNED_BYTE&&(K=n.RG8UI),q===n.UNSIGNED_SHORT&&(K=n.RG16UI),q===n.UNSIGNED_INT&&(K=n.RG32UI),q===n.BYTE&&(K=n.RG8I),q===n.SHORT&&(K=n.RG16I),q===n.INT&&(K=n.RG32I)),w===n.RGB_INTEGER&&(q===n.UNSIGNED_BYTE&&(K=n.RGB8UI),q===n.UNSIGNED_SHORT&&(K=n.RGB16UI),q===n.UNSIGNED_INT&&(K=n.RGB32UI),q===n.BYTE&&(K=n.RGB8I),q===n.SHORT&&(K=n.RGB16I),q===n.INT&&(K=n.RGB32I)),w===n.RGBA_INTEGER&&(q===n.UNSIGNED_BYTE&&(K=n.RGBA8UI),q===n.UNSIGNED_SHORT&&(K=n.RGBA16UI),q===n.UNSIGNED_INT&&(K=n.RGBA32UI),q===n.BYTE&&(K=n.RGBA8I),q===n.SHORT&&(K=n.RGBA16I),q===n.INT&&(K=n.RGBA32I)),w===n.RGB&&(q===n.UNSIGNED_SHORT&&Mt&&(K=Mt.RGB16_EXT),q===n.SHORT&&Mt&&(K=Mt.RGB16_SNORM_EXT),q===n.UNSIGNED_INT_5_9_9_9_REV&&(K=n.RGB9_E5),q===n.UNSIGNED_INT_10F_11F_11F_REV&&(K=n.R11F_G11F_B10F)),w===n.RGBA){let j=yt?Mr:ye.getTransfer(tt);q===n.FLOAT&&(K=n.RGBA32F),q===n.HALF_FLOAT&&(K=n.RGBA16F),q===n.UNSIGNED_BYTE&&(K=j===Oe?n.SRGB8_ALPHA8:n.RGBA8),q===n.UNSIGNED_SHORT&&Mt&&(K=Mt.RGBA16_EXT),q===n.SHORT&&Mt&&(K=Mt.RGBA16_SNORM_EXT),q===n.UNSIGNED_SHORT_4_4_4_4&&(K=n.RGBA4),q===n.UNSIGNED_SHORT_5_5_5_1&&(K=n.RGB5_A1)}return(K===n.R16F||K===n.R32F||K===n.RG16F||K===n.RG32F||K===n.RGBA16F||K===n.RGBA32F)&&t.get("EXT_color_buffer_float"),K}function m(R,w){let q;return R?w===null||w===di||w===Ps?q=n.DEPTH24_STENCIL8:w===Hn?q=n.DEPTH32F_STENCIL8:w===sr&&(q=n.DEPTH24_STENCIL8,Qt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===di||w===Ps?q=n.DEPTH_COMPONENT24:w===Hn?q=n.DEPTH_COMPONENT32F:w===sr&&(q=n.DEPTH_COMPONENT16),q}function M(R,w){return b(R)===!0||R.isFramebufferTexture&&R.minFilter!==en&&R.minFilter!==on?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function E(R){let w=new WeakRef(R);i.get(R).__ref=w,g.add(w),_.register(R,w,w)}function C(R){let w=i.get(R).__ref;w!==void 0&&(g.delete(w),_.unregister(w))}function D(R){I(R.target)}function U(R){F(R.target)}function I(R){R.removeEventListener("dispose",D),C(R),G(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&d.delete(R)}function F(R){R.removeEventListener("dispose",U),C(R),H(R)}function k(){for(let R of g){let w=R.deref();w!==void 0&&(w.isRenderTarget===!0?F(w):I(w))}g.clear(),d.clear()}function G(R){let w=i.get(R);if(w.__webglInit===void 0)return;let q=R.source,ct=p.get(q);if(ct){let tt=ct[w.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&V(R),Object.keys(ct).length===0&&p.delete(q)}i.remove(R)}function V(R){let w=i.get(R);n.deleteTexture(w.__webglTexture);let q=R.source,ct=p.get(q);delete ct[w.__cacheKey],o.memory.textures--}function H(R){let w=i.get(R);w.__depthDisposeCallback&&w.__depthDisposeCallback();let q=R.depthTexture;if(q&&q.renderTarget===R&&I(q),R.isWebGLCubeRenderTarget)for(let tt=0;tt<6;tt++){if(Array.isArray(w.__webglFramebuffer[tt]))for(let yt=0;yt<w.__webglFramebuffer[tt].length;yt++)n.deleteFramebuffer(w.__webglFramebuffer[tt][yt]);else n.deleteFramebuffer(w.__webglFramebuffer[tt]);w.__webglDepthbuffer&&n.deleteRenderbuffer(w.__webglDepthbuffer[tt])}else{if(Array.isArray(w.__webglFramebuffer))for(let tt=0;tt<w.__webglFramebuffer.length;tt++)n.deleteFramebuffer(w.__webglFramebuffer[tt]);else n.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&n.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&n.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let tt=0;tt<w.__webglColorRenderbuffer.length;tt++)w.__webglColorRenderbuffer[tt]&&n.deleteRenderbuffer(w.__webglColorRenderbuffer[tt]);w.__webglDepthRenderbuffer&&n.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let ct=R.textures;for(let tt=0,yt=ct.length;tt<yt;tt++){let Mt=i.get(ct[tt]);Mt.__webglTexture&&(n.deleteTexture(Mt.__webglTexture),o.memory.textures--),i.remove(ct[tt])}i.remove(R)}let z=0;function P(){z=0}function J(){return z}function Q(R){z=R}function mt(){let R=z;return R>=s.maxTextures&&Qt("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),z+=1,R}function X(R){let w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.mipmapsAutoUpdate),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function ot(R,w){let q=i.get(R);if(R.isVideoTexture&&we(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&q.__version!==R.version){let ct=R.image;if(ct===null)Qt("WebGLRenderer: Texture marked for update but no image data found.");else if(ct.complete===!1)Qt("WebGLRenderer: Texture marked for update but image is incomplete");else{Me(q,R,w);return}}else R.isExternalTexture&&(q.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,q.__webglTexture,n.TEXTURE0+w)}function ft(R,w){let q=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&q.__version!==R.version){Me(q,R,w);return}else R.isExternalTexture&&(q.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,q.__webglTexture,n.TEXTURE0+w)}function nt(R,w){let q=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&q.__version!==R.version){Me(q,R,w);return}e.bindTexture(n.TEXTURE_3D,q.__webglTexture,n.TEXTURE0+w)}function ut(R,w){let q=i.get(R);if(R.version>0&&q.__version!==R.version){pe(q,R,w);return}e.bindTexture(n.TEXTURE_CUBE_MAP,q.__webglTexture,n.TEXTURE0+w)}let ht={[Ss]:n.REPEAT,[Jn]:n.CLAMP_TO_EDGE,[Xo]:n.MIRRORED_REPEAT},ce={[en]:n.NEAREST,[ga]:n.NEAREST_MIPMAP_NEAREST,[cc]:n.NEAREST_MIPMAP_LINEAR,[on]:n.LINEAR,[ou]:n.LINEAR_MIPMAP_NEAREST,[Ii]:n.LINEAR_MIPMAP_LINEAR},Dt={[hu]:n.NEVER,[_c]:n.ALWAYS,[uu]:n.LESS,[xc]:n.LEQUAL,[du]:n.EQUAL,[vc]:n.GEQUAL,[fu]:n.GREATER,[pu]:n.NOTEQUAL};function de(R,w){let q=w.magFilter,ct=w.minFilter;if(w.type===Hn&&w.format!==bi&&w.format!==Li&&t.has("OES_texture_float_linear")===!1&&((q!==en||ct!==en&&ct!==ga)&&Si("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=en,ct=ct!==en&&ct!==on&&w.mipmaps.length>0?ga:en),n.texParameteri(R,n.TEXTURE_WRAP_S,ht[w.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,ht[w.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,ht[w.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,ce[q]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,ce[ct]),w.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,Dt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===en||w.minFilter!==cc&&w.minFilter!==Ii||w.type===Hn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||i.get(w).__currentAnisotropy){let tt=t.get("EXT_texture_filter_anisotropic");n.texParameterf(R,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),i.get(w).__currentAnisotropy=w.anisotropy}}}function ee(R,w){let q=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",D),E(w));let ct=w.source,tt=p.get(ct);tt===void 0&&(tt={},p.set(ct,tt));let yt=X(w);if(yt!==R.__cacheKey){tt[yt]===void 0&&(tt[yt]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,q=!0),tt[yt].usedTimes++;let Mt=tt[R.__cacheKey];Mt!==void 0&&(tt[R.__cacheKey].usedTimes--,Mt.usedTimes===0&&V(w)),R.__cacheKey=yt,R.__webglTexture=tt[yt].texture}return q}function Ht(R,w,q){return Math.floor(Math.floor(R/q)/w)}function ze(R,w,q,ct){let yt=R.updateRanges;if(yt.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,w.width,w.height,q,ct,w.data);else{yt.sort((Pt,N)=>Pt.start-N.start);let Mt=0;for(let Pt=1;Pt<yt.length;Pt++){let N=yt[Mt],$=yt[Pt],rt=N.start+N.count,dt=Ht($.start,w.width,4),_t=Ht(N.start,w.width,4);$.start<=rt+1&&dt===_t&&Ht($.start+$.count-1,w.width,4)===dt?N.count=Math.max(N.count,$.start+$.count-N.start):(++Mt,yt[Mt]=$)}yt.length=Mt+1;let K=e.getParameter(n.UNPACK_ROW_LENGTH),j=e.getParameter(n.UNPACK_SKIP_PIXELS),xt=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,w.width);for(let Pt=0,N=yt.length;Pt<N;Pt++){let $=yt[Pt],rt=Math.floor($.start/4),dt=Math.ceil($.count/4),_t=rt%w.width,St=Math.floor(rt/w.width),qt=dt,lt=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,_t),e.pixelStorei(n.UNPACK_SKIP_ROWS,St),e.texSubImage2D(n.TEXTURE_2D,0,_t,St,qt,lt,q,ct,w.data)}R.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,K),e.pixelStorei(n.UNPACK_SKIP_PIXELS,j),e.pixelStorei(n.UNPACK_SKIP_ROWS,xt)}}function Me(R,w,q){let ct=n.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(ct=n.TEXTURE_2D_ARRAY),w.isData3DTexture&&(ct=n.TEXTURE_3D);let tt=ee(R,w),yt=w.source;e.bindTexture(ct,R.__webglTexture,n.TEXTURE0+q);let Mt=i.get(yt);if(yt.version!==Mt.__version||tt===!0){if(e.activeTexture(n.TEXTURE0+q),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let lt=ye.getPrimaries(ye.workingColorSpace),jt=w.colorSpace===fi?null:ye.getPrimaries(w.colorSpace),Nt=w.colorSpace===fi||lt===jt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Nt)}e.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment);let j=v(w.image,!1,s.maxTextureSize);j=It(w,j);let xt=r.convert(w.format,w.colorSpace),Pt=r.convert(w.type),N=y(w.internalFormat,xt,Pt,w.normalized,w.colorSpace,w.isVideoTexture);de(ct,w);let $,rt=w.mipmaps,dt=w.isVideoTexture!==!0,_t=Mt.__version===void 0||tt===!0,St=yt.dataReady,qt=M(w,j);if(w.isDepthTexture)N=m(w.format===Li,w.type),_t&&(dt?e.texStorage2D(n.TEXTURE_2D,1,N,j.width,j.height):e.texImage2D(n.TEXTURE_2D,0,N,j.width,j.height,0,xt,Pt,null));else if(w.isDataTexture)if(rt.length>0){dt&&_t&&e.texStorage2D(n.TEXTURE_2D,qt,N,rt[0].width,rt[0].height);for(let lt=0,jt=rt.length;lt<jt;lt++)$=rt[lt],dt?St&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,$.width,$.height,xt,Pt,$.data):e.texImage2D(n.TEXTURE_2D,lt,N,$.width,$.height,0,xt,Pt,$.data);w.generateMipmaps=!1}else dt?(_t&&e.texStorage2D(n.TEXTURE_2D,qt,N,j.width,j.height),St&&ze(w,j,xt,Pt)):e.texImage2D(n.TEXTURE_2D,0,N,j.width,j.height,0,xt,Pt,j.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){dt&&_t&&e.texStorage3D(n.TEXTURE_2D_ARRAY,qt,N,rt[0].width,rt[0].height,j.depth);for(let lt=0,jt=rt.length;lt<jt;lt++)if($=rt[lt],w.format!==Wn)if(xt!==null)if(dt){if(St)if(w.layerUpdates.size>0){let Nt=Ec($.width,$.height,w.format,w.type);for(let At of w.layerUpdates){let vt=$.data.subarray(At*Nt/$.data.BYTES_PER_ELEMENT,(At+1)*Nt/$.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,At,$.width,$.height,1,xt,vt)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,0,$.width,$.height,j.depth,xt,$.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,lt,N,$.width,$.height,j.depth,0,$.data,0,0);else Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else dt?St&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,0,$.width,$.height,j.depth,xt,Pt,$.data):e.texImage3D(n.TEXTURE_2D_ARRAY,lt,N,$.width,$.height,j.depth,0,xt,Pt,$.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{dt&&_t&&e.texStorage2D(n.TEXTURE_2D,qt,N,rt[0].width,rt[0].height);for(let lt=0,jt=rt.length;lt<jt;lt++)$=rt[lt],w.format!==Wn?xt!==null?dt?St&&e.compressedTexSubImage2D(n.TEXTURE_2D,lt,0,0,$.width,$.height,xt,$.data):e.compressedTexImage2D(n.TEXTURE_2D,lt,N,$.width,$.height,0,$.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):dt?St&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,$.width,$.height,xt,Pt,$.data):e.texImage2D(n.TEXTURE_2D,lt,N,$.width,$.height,0,xt,Pt,$.data)}else if(w.isDataArrayTexture)if(dt){if(_t&&e.texStorage3D(n.TEXTURE_2D_ARRAY,qt,N,j.width,j.height,j.depth),St)if(w.layerUpdates.size>0){let lt=Ec(j.width,j.height,w.format,w.type);for(let jt of w.layerUpdates){let Nt=j.data.subarray(jt*lt/j.data.BYTES_PER_ELEMENT,(jt+1)*lt/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,jt,j.width,j.height,1,xt,Pt,Nt)}w.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,xt,Pt,j.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,N,j.width,j.height,j.depth,0,xt,Pt,j.data);else if(w.isData3DTexture)dt?(_t&&e.texStorage3D(n.TEXTURE_3D,qt,N,j.width,j.height,j.depth),St&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,xt,Pt,j.data)):e.texImage3D(n.TEXTURE_3D,0,N,j.width,j.height,j.depth,0,xt,Pt,j.data);else if(w.isFramebufferTexture){if(_t)if(dt)e.texStorage2D(n.TEXTURE_2D,qt,N,j.width,j.height);else{let lt=j.width,jt=j.height;for(let Nt=0;Nt<qt;Nt++)e.texImage2D(n.TEXTURE_2D,Nt,N,lt,jt,0,xt,Pt,null),lt>>=1,jt>>=1}}else if(w.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){let lt=n.canvas;if(lt.getAttribute("content")!=="drawable"&&lt.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==lt){lt.appendChild(j),d.add(w),lt.onpaint=vt=>{let Zt=vt.changedElements;for(let ve of d)Zt.includes(ve.image)&&(ve.needsUpdate=!0)},lt.requestPaint();return}let jt;try{jt=lt.getElementImageDefaultSize(j)}catch(vt){if(vt.name!=="InvalidStateError")throw vt;lt.requestPaint();return}let Nt=Math.ceil(jt.width),At=Math.ceil(jt.height);if(Nt===0||At===0)return;(_t||R.__width!==Nt||R.__height!==At)&&(e.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Nt,At,0,n.RGBA,n.UNSIGNED_BYTE,null),R.__width=Nt,R.__height=At),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,j,{width:Nt,height:At}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(rt.length>0){if(dt&&_t){let lt=Wt(rt[0]);e.texStorage2D(n.TEXTURE_2D,qt,N,lt.width,lt.height)}for(let lt=0,jt=rt.length;lt<jt;lt++)$=rt[lt],dt?St&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,xt,Pt,$):e.texImage2D(n.TEXTURE_2D,lt,N,xt,Pt,$);w.generateMipmaps=!1}else if(dt){if(_t){let lt=Wt(j);e.texStorage2D(n.TEXTURE_2D,qt,N,lt.width,lt.height)}St&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,xt,Pt,j)}else e.texImage2D(n.TEXTURE_2D,0,N,xt,Pt,j);b(w)&&w.mipmapsAutoUpdate===!0&&S(ct),Mt.__version=yt.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function pe(R,w,q){if(w.image.length!==6)return;let ct=ee(R,w),tt=w.source;e.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+q);let yt=i.get(tt);if(tt.version!==yt.__version||ct===!0){e.activeTexture(n.TEXTURE0+q);let Mt=ye.getPrimaries(ye.workingColorSpace),K=w.colorSpace===fi?null:ye.getPrimaries(w.colorSpace),j=w.colorSpace===fi||Mt===K?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let xt=w.isCompressedTexture||w.image[0].isCompressedTexture,Pt=w.image[0]&&w.image[0].isDataTexture,N=[];for(let At=0;At<6;At++)!xt&&!Pt?N[At]=v(w.image[At],!0,s.maxCubemapSize):N[At]=Pt?w.image[At].image:w.image[At],N[At]=It(w,N[At]);let $=N[0],rt=r.convert(w.format,w.colorSpace),dt=r.convert(w.type),_t=y(w.internalFormat,rt,dt,w.normalized,w.colorSpace),St=w.isVideoTexture!==!0,qt=yt.__version===void 0||ct===!0,lt=tt.dataReady,jt=M(w,$);de(n.TEXTURE_CUBE_MAP,w);let Nt;if(w.isDepthTexture){if(_t=m(w.format===Li,w.type),qt)if(St)e.texStorage2D(n.TEXTURE_CUBE_MAP,1,_t,$.width,$.height);else for(let At=0;At<6;At++)e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,0,_t,$.width,$.height,0,rt,dt,null)}else if(xt){St&&qt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,jt,_t,$.width,$.height);for(let At=0;At<6;At++){Nt=N[At].mipmaps;for(let vt=0;vt<Nt.length;vt++){let Zt=Nt[vt];w.format!==Wn?rt!==null?St?lt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt,0,0,Zt.width,Zt.height,rt,Zt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt,_t,Zt.width,Zt.height,0,Zt.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):St?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt,0,0,Zt.width,Zt.height,rt,dt,Zt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt,_t,Zt.width,Zt.height,0,rt,dt,Zt.data)}}}else{if(Nt=w.mipmaps,St&&qt){Nt.length>0&&jt++;let At=Wt(N[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,jt,_t,At.width,At.height)}for(let At=0;At<6;At++)if(Pt){St?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,0,0,0,N[At].width,N[At].height,rt,dt,N[At].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,0,_t,N[At].width,N[At].height,0,rt,dt,N[At].data);for(let vt=0;vt<Nt.length;vt++){let ve=Nt[vt].image[At].image;St?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt+1,0,0,ve.width,ve.height,rt,dt,ve.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt+1,_t,ve.width,ve.height,0,rt,dt,ve.data)}}else{St?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,0,0,0,rt,dt,N[At]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,0,_t,rt,dt,N[At]);for(let vt=0;vt<Nt.length;vt++){let Zt=Nt[vt];St?lt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt+1,0,0,rt,dt,Zt.image[At]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+At,vt+1,_t,rt,dt,Zt.image[At])}}}b(w)&&w.mipmapsAutoUpdate===!0&&S(n.TEXTURE_CUBE_MAP),yt.__version=tt.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function Xt(R,w,q,ct,tt,yt){let Mt=r.convert(q.format,q.colorSpace),K=r.convert(q.type),j=y(q.internalFormat,Mt,K,q.normalized,q.colorSpace),xt=i.get(w),Pt=i.get(q);if(Pt.__renderTarget=w,!xt.__hasExternalTextures){let N=Math.max(1,w.width>>yt),$=Math.max(1,w.height>>yt);tt===n.TEXTURE_3D||tt===n.TEXTURE_2D_ARRAY?e.texImage3D(tt,yt,j,N,$,w.depth,0,Mt,K,null):e.texImage2D(tt,yt,j,N,$,0,Mt,K,null)}e.bindFramebuffer(n.FRAMEBUFFER,R),it(w)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ct,tt,Pt.__webglTexture,0,Tt(w)):(tt===n.TEXTURE_2D||tt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ct,tt,Pt.__webglTexture,yt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Xe(R,w,q){if(n.bindRenderbuffer(n.RENDERBUFFER,R),w.depthBuffer){let ct=w.depthTexture,tt=ct&&ct.isDepthTexture?ct.type:null,yt=m(w.stencilBuffer,tt),Mt=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;it(w)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Tt(w),yt,w.width,w.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,Tt(w),yt,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,yt,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Mt,n.RENDERBUFFER,R)}else{let ct=w.textures;for(let tt=0;tt<ct.length;tt++){let yt=ct[tt],Mt=r.convert(yt.format,yt.colorSpace),K=r.convert(yt.type),j=y(yt.internalFormat,Mt,K,yt.normalized,yt.colorSpace);it(w)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Tt(w),j,w.width,w.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,Tt(w),j,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,j,w.width,w.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Fe(R,w,q){let ct=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let tt=i.get(w.depthTexture);tt.__renderTarget=w;let yt=ct?w.depthTexture.image[0]:w.depthTexture.image;(!tt.__webglTexture||yt.width!==w.width||yt.height!==w.height)&&(yt.width=w.width,yt.height=w.height,w.depthTexture.needsUpdate=!0),ct?ut(w.depthTexture,0):ot(w.depthTexture,0);let Mt=tt.__webglTexture,K=Tt(w),j=ct?n.TEXTURE_CUBE_MAP_POSITIVE_X+q:n.TEXTURE_2D,xt=w.depthTexture.format===Li?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(w.depthTexture.format===bi)it(w)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,xt,j,Mt,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,xt,j,Mt,0);else if(w.depthTexture.format===Li)it(w)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,xt,j,Mt,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,xt,j,Mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Se(R){let w=i.get(R),q=R.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==R.depthTexture){let ct=R.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),ct){let tt=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,ct.removeEventListener("dispose",tt)};ct.addEventListener("dispose",tt),w.__depthDisposeCallback=tt}w.__boundDepthTexture=ct}if(R.depthTexture&&!w.__autoAllocateDepthBuffer)if(q)for(let ct=0;ct<6;ct++)Fe(w.__webglFramebuffer[ct],R,ct);else R.texture.mipmaps.length>0?Fe(w.__webglFramebuffer[0],R,0):Fe(w.__webglFramebuffer,R,0);else if(q){w.__webglDepthbuffer=[];for(let ct=0;ct<6;ct++)if(e.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[ct]),w.__webglDepthbuffer[ct]===void 0)w.__webglDepthbuffer[ct]=n.createRenderbuffer(),Xe(w.__webglDepthbuffer[ct],R,!1);else{let tt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,yt=w.__webglDepthbuffer[ct];n.bindRenderbuffer(n.RENDERBUFFER,yt),n.framebufferRenderbuffer(n.FRAMEBUFFER,tt,n.RENDERBUFFER,yt)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=n.createRenderbuffer(),Xe(w.__webglDepthbuffer,R,!1);else{let tt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,yt=w.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,yt),n.framebufferRenderbuffer(n.FRAMEBUFFER,tt,n.RENDERBUFFER,yt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function be(R,w,q){let ct=i.get(R);w!==void 0&&Xt(ct.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),q!==void 0&&Se(R)}function yn(R){let w=R.texture,q=i.get(R),ct=i.get(w);R.addEventListener("dispose",U),E(R);let tt=R.textures,yt=R.isWebGLCubeRenderTarget===!0,Mt=tt.length>1;if(Mt||(ct.__webglTexture===void 0&&(ct.__webglTexture=n.createTexture()),ct.__version=w.version,o.memory.textures++),yt){q.__webglFramebuffer=[];for(let K=0;K<6;K++)if(w.mipmaps.length>0){q.__webglFramebuffer[K]=[];for(let j=0;j<w.mipmaps.length;j++)q.__webglFramebuffer[K][j]=n.createFramebuffer()}else q.__webglFramebuffer[K]=n.createFramebuffer()}else{if(w.mipmaps.length>0){q.__webglFramebuffer=[];for(let K=0;K<w.mipmaps.length;K++)q.__webglFramebuffer[K]=n.createFramebuffer()}else q.__webglFramebuffer=n.createFramebuffer();if(Mt)for(let K=0,j=tt.length;K<j;K++){let xt=i.get(tt[K]);xt.__webglTexture===void 0&&(xt.__webglTexture=n.createTexture(),o.memory.textures++)}if(R.samples>0&&it(R)===!1){q.__webglMultisampledFramebuffer=n.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let K=0;K<tt.length;K++){let j=tt[K];q.__webglColorRenderbuffer[K]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,q.__webglColorRenderbuffer[K]);let xt=r.convert(j.format,j.colorSpace),Pt=r.convert(j.type),N=y(j.internalFormat,xt,Pt,j.normalized,j.colorSpace,R.isXRRenderTarget===!0),$=Tt(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,$,N,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+K,n.RENDERBUFFER,q.__webglColorRenderbuffer[K])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(q.__webglDepthRenderbuffer=n.createRenderbuffer(),Xe(q.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(yt){e.bindTexture(n.TEXTURE_CUBE_MAP,ct.__webglTexture),de(n.TEXTURE_CUBE_MAP,w);for(let K=0;K<6;K++)if(w.mipmaps.length>0)for(let j=0;j<w.mipmaps.length;j++)Xt(q.__webglFramebuffer[K][j],R,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+K,j);else Xt(q.__webglFramebuffer[K],R,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);b(w)?S(n.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(Mt){for(let K=0,j=tt.length;K<j;K++){let xt=tt[K],Pt=i.get(xt),N=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(N=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(N,Pt.__webglTexture),de(N,xt),Xt(q.__webglFramebuffer,R,xt,n.COLOR_ATTACHMENT0+K,N,0),b(xt)&&S(N)}e.unbindTexture()}else{let K=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(K=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(K,ct.__webglTexture),de(K,w),w.mipmaps.length>0)for(let j=0;j<w.mipmaps.length;j++)Xt(q.__webglFramebuffer[j],R,w,n.COLOR_ATTACHMENT0,K,j);else Xt(q.__webglFramebuffer,R,w,n.COLOR_ATTACHMENT0,K,0);b(w)?S(K):w.mipmaps.length>0&&n.texParameteri(K,n.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&Se(R)}function L(R){let w=R.textures;for(let q=0,ct=w.length;q<ct;q++){let tt=w[q];if(b(tt)&&tt.mipmapsAutoUpdate===!0){let yt=T(R),Mt=i.get(tt).__webglTexture;e.bindTexture(yt,Mt),S(yt),e.unbindTexture()}}}let at=[];function gt(R){if(R.samples>0){if(it(R)===!1){let w=R.textures,q=R.width,ct=R.height,tt=n.COLOR_BUFFER_BIT,yt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Mt=i.get(R),K=w.length>1;if(K)for(let xt=0;xt<w.length;xt++)e.bindFramebuffer(n.FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Mt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer);for(let xt=0;xt<w.length;xt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(tt|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(tt|=n.STENCIL_BUFFER_BIT)),K){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Mt.__webglColorRenderbuffer[xt]);let Pt=i.get(w[xt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Pt,0)}n.blitFramebuffer(0,0,q,ct,0,0,q,ct,tt,n.NEAREST),c===!0&&(at.length=0,at.push(n.COLOR_ATTACHMENT0+xt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&at.push(yt),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,at))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),K)for(let xt=0;xt<w.length;xt++){e.bindFramebuffer(n.FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.RENDERBUFFER,Mt.__webglColorRenderbuffer[xt]);let Pt=i.get(w[xt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Mt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+xt,n.TEXTURE_2D,Pt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Mt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&c){let w=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[w])}}}function Tt(R){return Math.min(s.maxSamples,R.samples)}function it(R){let w=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function we(R){let w=o.render.frame;h.get(R)!==w&&(h.set(R,w),R.update())}function It(R,w){let q=R.colorSpace,ct=R.format,tt=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||q!==yr&&q!==fi&&(ye.getTransfer(q)===Oe?(ct!==Wn||tt!==Dn)&&Qt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Kt("WebGLTextures: Unsupported texture color space:",q)),w}function Wt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=mt,this.resetTextureUnits=P,this.getTextureUnits=J,this.setTextureUnits=Q,this.setTexture2D=ot,this.setTexture2DArray=ft,this.setTexture3D=nt,this.setTextureCube=ut,this.rebindTextures=be,this.setupRenderTarget=yn,this.updateRenderTargetMipmap=L,this.updateMultisampleRenderTarget=gt,this.setupDepthRenderbuffer=Se,this.setupFrameBufferTexture=Xt,this.useMultisampledRTT=it,this.dispose=k}function yx(n,t){function e(i,s=fi){let r,o=ye.getTransfer(s);if(i===Dn)return n.UNSIGNED_BYTE;if(i===va)return n.UNSIGNED_SHORT_4_4_4_4;if(i===_a)return n.UNSIGNED_SHORT_5_5_5_1;if(i===dc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===fc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===hc)return n.BYTE;if(i===uc)return n.SHORT;if(i===sr)return n.UNSIGNED_SHORT;if(i===xa)return n.INT;if(i===di)return n.UNSIGNED_INT;if(i===Hn)return n.FLOAT;if(i===Nn)return n.HALF_FLOAT;if(i===pc)return n.ALPHA;if(i===mc)return n.RGB;if(i===Wn)return n.RGBA;if(i===bi)return n.DEPTH_COMPONENT;if(i===Li)return n.DEPTH_STENCIL;if(i===ya)return n.RED;if(i===Ma)return n.RED_INTEGER;if(i===hs)return n.RG;if(i===Sa)return n.RG_INTEGER;if(i===ba)return n.RGBA_INTEGER;if(i===kr||i===Gr||i===Vr||i===Hr)if(o===Oe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===kr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===kr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Gr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Vr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===wa||i===Aa||i===Ta||i===Ea)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===wa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Aa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ta)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ea)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ca||i===Ra||i===Pa||i===Ia||i===La||i===Wr||i===Da)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Ca||i===Ra)return o===Oe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Pa)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Ia)return r.COMPRESSED_R11_EAC;if(i===La)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Wr)return r.COMPRESSED_RG11_EAC;if(i===Da)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Na||i===Ua||i===Fa||i===Oa||i===Ba||i===za||i===ka||i===Ga||i===Va||i===Ha||i===Wa||i===Xa||i===qa||i===Ya)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Na)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ua)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Fa)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Oa)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ba)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===za)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ka)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ga)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Va)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ha)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Wa)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Xa)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===qa)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Ya)return o===Oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Za||i===Ja||i===$a)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Za)return o===Oe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ja)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===$a)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ka||i===Qa||i===Xr||i===ja)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ka)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Qa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Xr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ja)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ps?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var Mx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Sx=`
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

}`,Vc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Dr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Ee({vertexShader:Mx,fragmentShader:Sx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ot(new Ln(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Hc=class extends wi{constructor(t,e){super();let i=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,f=null,p=null,g=null,_=typeof XRWebGLBinding<"u",x=new Vc,u={},v=e.getContextAttributes(),b=null,S=null,T=[],y=[],m=new ie,M=null,E=null,C=new Pn;C.viewport=new Be;let D=new Pn;D.viewport=new Be;let U=[C,D],I=new pa,F=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let ot=T[X];return ot===void 0&&(ot=new tr,T[X]=ot),ot.getTargetRaySpace()},this.getControllerGrip=function(X){let ot=T[X];return ot===void 0&&(ot=new tr,T[X]=ot),ot.getGripSpace()},this.getHand=function(X){let ot=T[X];return ot===void 0&&(ot=new tr,T[X]=ot),ot.getHandSpace()};function G(X){let ot=y.indexOf(X.inputSource);if(ot===-1)return;let ft=T[ot];ft!==void 0&&(ft.update(X.inputSource,X.frame,l||o),ft.dispatchEvent({type:X.type,data:X.inputSource}))}function V(){s.removeEventListener("select",G),s.removeEventListener("selectstart",G),s.removeEventListener("selectend",G),s.removeEventListener("squeeze",G),s.removeEventListener("squeezestart",G),s.removeEventListener("squeezeend",G),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",H);for(let X=0;X<T.length;X++){let ot=y[X];ot!==null&&(y[X]=null,T[X].disconnect(ot))}F=null,k=null,x.reset();for(let X in u)delete u[X];if(t.setRenderTarget(b),p=null,f=null,d=null,s=null,S=null,mt.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(m.width,m.height,!1),E!==null){let X=E.camera;X.fov=E.fov,X.zoom=E.zoom,X.updateProjectionMatrix(),E=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,i.isPresenting===!0&&Qt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,i.isPresenting===!0&&Qt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(b=t.getRenderTarget(),s.addEventListener("select",G),s.addEventListener("selectstart",G),s.addEventListener("selectend",G),s.addEventListener("squeeze",G),s.addEventListener("squeezestart",G),s.addEventListener("squeezeend",G),s.addEventListener("end",V),s.addEventListener("inputsourceschange",H),v.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(m),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let ft=null,nt=null,ut=null;v.depth&&(ut=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ft=v.stencil?Li:bi,nt=v.stencil?Ps:di);let ht={colorFormat:e.RGBA8,depthFormat:ut,scaleFactor:r};d=this.getBinding(),f=d.createProjectionLayer(ht),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),S=new Tn(f.textureWidth,f.textureHeight,{format:Wn,type:Dn,depthTexture:new qi(f.textureWidth,f.textureHeight,nt,void 0,void 0,void 0,void 0,void 0,void 0,ft),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let ft={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,ft),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new Tn(p.framebufferWidth,p.framebufferHeight,{format:Wn,type:Dn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),mt.setContext(s),mt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function H(X){for(let ot=0;ot<X.removed.length;ot++){let ft=X.removed[ot],nt=y.indexOf(ft);nt>=0&&(y[nt]=null,T[nt].disconnect(ft))}for(let ot=0;ot<X.added.length;ot++){let ft=X.added[ot],nt=y.indexOf(ft);if(nt===-1){for(let ht=0;ht<T.length;ht++)if(ht>=y.length){y.push(ft),nt=ht;break}else if(y[ht]===null){y[ht]=ft,nt=ht;break}if(nt===-1)break}let ut=T[nt];ut&&ut.connect(ft)}}function z(X,ot){ot===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(ot.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let ot=X.near,ft=X.far;x.texture!==null&&(x.depthNear>0&&(ot=x.depthNear),x.depthFar>0&&(ft=x.depthFar)),I.near=D.near=C.near=ot,I.far=D.far=C.far=ft,(F!==I.near||k!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),F=I.near,k=I.far),I.layers.mask=X.layers.mask|6,C.layers.mask=I.layers.mask&-5,D.layers.mask=I.layers.mask&-3;let nt=X.parent,ut=I.cameras;z(I,nt);for(let ht=0;ht<ut.length;ht++)z(ut[ht],nt);I.projectionMatrix.copy(C.projectionMatrix),I.projectionMatrixInverse.copy(C.projectionMatrixInverse),E===null&&X.isPerspectiveCamera&&(E={camera:X,fov:X.fov,zoom:X.zoom}),P(X,I,nt)};function P(X,ot,ft){ft===null?X.matrix.copy(ot.matrixWorld):(X.matrix.copy(ft.matrixWorld),X.matrix.invert(),X.matrix.multiply(ot.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(ot.projectionMatrix),X.projectionMatrixInverse.copy(ot.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Yo*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(f===null&&p===null))return c},this.setFoveation=function(X){c=X,f!==null&&(f.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(I)},this.getCameraTexture=function(X){return u[X]};let J=null;function Q(X,ot){if(h=ot.getViewerPose(l||o),g=ot,h!==null){let ft=h.views;p!==null&&(t.setRenderTargetFramebuffer(S,p.framebuffer),t.setRenderTarget(S));let nt=!1;ft.length!==I.cameras.length&&(I.cameras.length=0,nt=!0);for(let Dt=0;Dt<ft.length;Dt++){let de=ft[Dt],ee=null;if(p!==null)ee=p.getViewport(de);else{let ze=d.getViewSubImage(f,de);ee=ze.viewport,Dt===0&&(t.setRenderTargetTextures(S,ze.colorTexture,ze.depthStencilTexture),t.setRenderTarget(S))}let Ht=U[Dt];Ht===void 0&&(Ht=new Pn,Ht.layers.enable(Dt),Ht.viewport=new Be,U[Dt]=Ht),Ht.matrix.fromArray(de.transform.matrix),Ht.matrix.decompose(Ht.position,Ht.quaternion,Ht.scale),Ht.projectionMatrix.fromArray(de.projectionMatrix),Ht.projectionMatrixInverse.copy(Ht.projectionMatrix).invert(),Ht.viewport.set(ee.x,ee.y,ee.width,ee.height),Dt===0&&(I.matrix.copy(Ht.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),nt===!0&&I.cameras.push(Ht)}let ut=s.enabledFeatures;if(ut&&ut.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){d=i.getBinding();let Dt=d.getDepthInformation(ft[0]);Dt&&Dt.isValid&&Dt.texture&&x.init(Dt,s.renderState)}if(ut&&ut.includes("camera-access")&&_){t.state.unbindTexture(),d=i.getBinding();for(let Dt=0;Dt<ft.length;Dt++){let de=ft[Dt].camera;if(de){let ee=u[de];ee||(ee=new Dr,u[de]=ee);let Ht=d.getCameraImage(de);ee.sourceTexture=Ht}}}}for(let ft=0;ft<T.length;ft++){let nt=y[ft],ut=T[ft];nt!==null&&ut!==void 0&&ut.update(nt,ot,l||o)}J&&J(X,ot),ot.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ot}),g=null}let mt=new Xu;mt.setAnimationLoop(Q),this.setAnimationLoop=function(X){J=X},this.dispose=function(){}}},bx=new ge,ed=new se;ed.set(-1,0,0,0,1,0,0,0,1);function wx(n,t){function e(x,u){x.matrixAutoUpdate===!0&&x.updateMatrix(),u.value.copy(x.matrix)}function i(x,u){u.color.getRGB(x.fogColor.value,wc(n)),u.isFog?(x.fogNear.value=u.near,x.fogFar.value=u.far):u.isFogExp2&&(x.fogDensity.value=u.density)}function s(x,u,v,b,S){u.isNodeMaterial?u.uniformsNeedUpdate=!1:u.isMeshBasicMaterial?r(x,u):u.isMeshLambertMaterial?(r(x,u),u.envMap&&(x.envMapIntensity.value=u.envMapIntensity)):u.isMeshToonMaterial?(r(x,u),d(x,u)):u.isMeshPhongMaterial?(r(x,u),h(x,u),u.envMap&&(x.envMapIntensity.value=u.envMapIntensity)):u.isMeshStandardMaterial?(r(x,u),f(x,u),u.isMeshPhysicalMaterial&&p(x,u,S)):u.isMeshMatcapMaterial?(r(x,u),g(x,u)):u.isMeshDepthMaterial?r(x,u):u.isMeshDistanceMaterial?(r(x,u),_(x,u)):u.isMeshNormalMaterial?r(x,u):u.isLineBasicMaterial?(o(x,u),u.isLineDashedMaterial&&a(x,u)):u.isPointsMaterial?c(x,u,v,b):u.isSpriteMaterial?l(x,u):u.isShadowMaterial?(x.color.value.copy(u.color),x.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(x,u){x.opacity.value=u.opacity,u.color&&x.diffuse.value.copy(u.color),u.emissive&&x.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(x.map.value=u.map,e(u.map,x.mapTransform)),u.alphaMap&&(x.alphaMap.value=u.alphaMap,e(u.alphaMap,x.alphaMapTransform)),u.bumpMap&&(x.bumpMap.value=u.bumpMap,e(u.bumpMap,x.bumpMapTransform),x.bumpScale.value=u.bumpScale,u.side===ln&&(x.bumpScale.value*=-1)),u.normalMap&&(x.normalMap.value=u.normalMap,e(u.normalMap,x.normalMapTransform),x.normalScale.value.copy(u.normalScale),u.side===ln&&x.normalScale.value.negate()),u.displacementMap&&(x.displacementMap.value=u.displacementMap,e(u.displacementMap,x.displacementMapTransform),x.displacementScale.value=u.displacementScale,x.displacementBias.value=u.displacementBias),u.emissiveMap&&(x.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,x.emissiveMapTransform)),u.specularMap&&(x.specularMap.value=u.specularMap,e(u.specularMap,x.specularMapTransform)),u.alphaTest>0&&(x.alphaTest.value=u.alphaTest);let v=t.get(u),b=v.envMap,S=v.envMapRotation;b&&(x.envMap.value=b,x.envMapRotation.value.setFromMatrix4(bx.makeRotationFromEuler(S)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(ed),x.reflectivity.value=u.reflectivity,x.ior.value=u.ior,x.refractionRatio.value=u.refractionRatio),u.lightMap&&(x.lightMap.value=u.lightMap,x.lightMapIntensity.value=u.lightMapIntensity,e(u.lightMap,x.lightMapTransform)),u.aoMap&&(x.aoMap.value=u.aoMap,x.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,x.aoMapTransform))}function o(x,u){x.diffuse.value.copy(u.color),x.opacity.value=u.opacity,u.map&&(x.map.value=u.map,e(u.map,x.mapTransform))}function a(x,u){x.dashSize.value=u.dashSize,x.totalSize.value=u.dashSize+u.gapSize,x.scale.value=u.scale}function c(x,u,v,b){x.diffuse.value.copy(u.color),x.opacity.value=u.opacity,x.size.value=u.size*v,x.scale.value=b*.5,u.map&&(x.map.value=u.map,e(u.map,x.uvTransform)),u.alphaMap&&(x.alphaMap.value=u.alphaMap,e(u.alphaMap,x.alphaMapTransform)),u.alphaTest>0&&(x.alphaTest.value=u.alphaTest)}function l(x,u){x.diffuse.value.copy(u.color),x.opacity.value=u.opacity,x.rotation.value=u.rotation,u.map&&(x.map.value=u.map,e(u.map,x.mapTransform)),u.alphaMap&&(x.alphaMap.value=u.alphaMap,e(u.alphaMap,x.alphaMapTransform)),u.alphaTest>0&&(x.alphaTest.value=u.alphaTest)}function h(x,u){x.specular.value.copy(u.specular),x.shininess.value=Math.max(u.shininess,1e-4)}function d(x,u){u.gradientMap&&(x.gradientMap.value=u.gradientMap)}function f(x,u){x.metalness.value=u.metalness,u.metalnessMap&&(x.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,x.metalnessMapTransform)),x.roughness.value=u.roughness,u.roughnessMap&&(x.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,x.roughnessMapTransform)),u.envMap&&(x.envMapIntensity.value=u.envMapIntensity)}function p(x,u,v){x.ior.value=u.ior,u.diffuseRoughness>0&&(x.diffuseRoughness.value=u.diffuseRoughness,u.diffuseRoughnessMap&&(x.diffuseRoughnessMap.value=u.diffuseRoughnessMap,e(u.diffuseRoughnessMap,x.diffuseRoughnessMapTransform))),u.sheen>0&&(x.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),x.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(x.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,x.sheenColorMapTransform)),u.sheenRoughnessMap&&(x.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,x.sheenRoughnessMapTransform))),u.clearcoat>0&&(x.clearcoat.value=u.clearcoat,x.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(x.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,x.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(x.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===ln&&x.clearcoatNormalScale.value.negate())),u.dispersion>0&&(x.dispersion.value=u.dispersion),u.retroreflectivity>0&&(x.retroreflectivity.value=u.retroreflectivity),u.iridescence>0&&(x.iridescence.value=u.iridescence,x.iridescenceIOR.value=u.iridescenceIOR,x.iridescenceThicknessMinimum.value=u.iridescenceThicknessMinimum,x.iridescenceThicknessMaximum.value=u.iridescenceThicknessMaximum,u.iridescenceMap&&(x.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,x.iridescenceMapTransform)),u.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),u.transmission>0&&(x.transmission.value=u.transmission,x.transmissionSamplerMap.value=v.texture,x.transmissionSamplerSize.value.set(v.width,v.height),u.transmissionMap&&(x.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,x.transmissionMapTransform)),x.thickness.value=u.thickness,u.thicknessMap&&(x.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=u.attenuationDistance,x.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(x.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(x.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=u.specularIntensity,x.specularColor.value.copy(u.specularColor),u.specularColorMap&&(x.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,x.specularColorMapTransform)),u.specularIntensityMap&&(x.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,x.specularIntensityMapTransform))}function g(x,u){u.matcap&&(x.matcap.value=u.matcap)}function _(x,u){let v=t.get(u).light;x.referencePosition.value.setFromMatrixPosition(v.matrixWorld),x.nearDistance.value=v.shadow.camera.near,x.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Ax(n,t,e,i){let s={},r={};function o(v,b){let S=b.program;i.uniformBlockBinding(v,S,s[v.id])}function a(v,b){let S=s[v.id];S===void 0&&(g(v),S=c(v),s[v.id]=S,v.addEventListener("dispose",x));let T=b.program;i.updateUBOMapping(v,T);let y=t.render.frame;r[v.id]!==y&&(l(v),r[v.id]=y)}function c(v){let b=n.createBuffer(),S=v.__size,T=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,S,T),n.bindBuffer(n.UNIFORM_BUFFER,null),b}function l(v){let b=s[v.id],S=v.uniforms,T=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let y=0,m=S.length;y<m;y++){let M=S[y];if(Array.isArray(M))for(let E=0,C=M.length;E<C;E++)h(M[E],y,E,T);else h(M,y,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(v,b,S,T){if(f(v,b,S,T)===!0){let y=v.__offset,m=v.value;if(Array.isArray(m)){let M=0;for(let E=0;E<m.length;E++){let C=m[E],D=_(C,!0);d(C,v.__data,M),M+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else d(m,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,y,v.__data)}}function d(v,b,S){typeof v=="number"||typeof v=="boolean"?b[S]=v:v.isMatrix3?(b[S]=v.elements[0],b[S+1]=v.elements[1],b[S+2]=v.elements[2],b[S+3]=0,b[S+4]=v.elements[3],b[S+5]=v.elements[4],b[S+6]=v.elements[5],b[S+7]=0,b[S+8]=v.elements[6],b[S+9]=v.elements[7],b[S+10]=v.elements[8],b[S+11]=0):ArrayBuffer.isView(v)?b.set(v.subarray(0,b.length-S),S):v.toArray(b,S)}function f(v,b,S,T){let y=v.value,m=b+"_"+S;if(Array.isArray(y)){T[m]===void 0&&(T[m]=[]);let M=T[m],E=!1;for(let C=0;C<y.length;C++)p(y[C],M,C)===!0&&(E=!0);return E}return p(y,T,m)}function p(v,b,S){if(b[S]===void 0)return typeof v=="number"||typeof v=="boolean"?b[S]=v:ArrayBuffer.isView(v)?b[S]=v.slice():b[S]=v.clone(),!0;{let T=b[S];if(typeof v=="number"||typeof v=="boolean"){if(T!==v)return b[S]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(T.equals(v)===!1)return T.copy(v),!0}}return!1}function g(v){let b=v.uniforms,S=0,T=16;for(let m=0,M=b.length;m<M;m++){let E=Array.isArray(b[m])?b[m]:[b[m]];for(let C=0,D=E.length;C<D;C++){let U=E[C],I=Array.isArray(U.value)?U.value:[U.value],F=Array.isArray(b[m])||Array.isArray(U.value),k=S;for(let V=0,H=I.length;V<H;V++){let z=I[V],P=_(z,F),J=S%T,Q=J%P.boundary,mt=J+Q;S+=Q,mt!==0&&T-mt<P.storage&&(S+=T-mt),V===0&&(k=S),S+=P.storage}let G=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new G((S-k)/Float32Array.BYTES_PER_ELEMENT),U.__offset=k}}let y=S%T;return y>0&&(S+=T-y),v.__size=S,v.__cache={},this}function _(v,b){let S={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(S.boundary=4,S.storage=4):v.isVector2?(S.boundary=8,S.storage=8):v.isVector3||v.isColor?(S.boundary=16,S.storage=12):v.isVector4?(S.boundary=16,S.storage=16):v.isMatrix3?(S.boundary=16,S.storage=48):v.isMatrix4?(S.boundary=16,S.storage=64):v.isTexture?Qt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(S.boundary=16,S.storage=v.byteLength):Qt("WebGLRenderer: Unsupported uniform value type.",v),b===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function x(v){let b=v.target;b.removeEventListener("dispose",x),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function u(){for(let v in s)n.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:u}}var Tx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Di=null;function Ex(){return Di===null&&(Di=new ws(Tx,16,16,hs,Nn),Di.name="DFG_LUT",Di.minFilter=on,Di.magFilter=on,Di.wrapS=Jn,Di.wrapT=Jn,Di.generateMipmaps=!1,Di.needsUpdate=!0),Di}var ol=class{constructor(t={}){let{canvas:e=gu(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:p=Dn}=t;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=o;let _=p,x=new Set([ba,Sa,Ma]),u=new Set([Dn,di,sr,Ps,va,_a]),v=new Uint32Array(4),b=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[],intensity:[]},T=null,y=null,m=[],M=[],E=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Pi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,D=!1,U=null,I=null,F=null,k=null;this._outputColorSpace=Mn;let G=0,V=0,H=null,z=-1,P=null,J=new Be,Q=new Be,mt=null,X=new $t(0),ot=0,ft=e.width,nt=e.height,ut=1,ht=null,ce=null,Dt=new Be(0,0,ft,nt),de=new Be(0,0,ft,nt),ee=!1,Ht=new As,ze=new Qo,Me=!1,pe=!1,Xt=new ge,Xe=new B,Fe=new Be,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},be=!1;function yn(){return H===null?ut:1}let L=i;function at(A,O){return e.getContext(A,O)}let gt,Tt,it,we,It,Wt,R,w,q,ct,tt,yt,Mt,K,j,xt,Pt,N,$,rt,dt,_t,St;try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",jt,!1),e.addEventListener("webglcontextrestored",Nt,!1),e.addEventListener("webglcontextcreationerror",At,!1),L===null){let O="webgl2";if(L=at(O,A),L===null)throw at(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}qt()}catch(A){throw e.removeEventListener("webglcontextlost",jt,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",At,!1),Kt("WebGLRenderer: "+A.message),A}function qt(){gt=new Bm(L),gt.init(),dt=new yx(L,gt),Tt=new Em(L,gt,t,dt),it=new vx(L,gt),Tt.reversedDepthBuffer&&f&&it.buffers.depth.setReversed(!0),I=L.createFramebuffer(),F=L.createFramebuffer(),k=L.createFramebuffer(),we=new Gm(L),It=new sx,Wt=new _x(L,gt,it,It,Tt,dt,we),R=new Om(C),w=new kf(L),_t=new Am(L,w),q=new zm(L,w,we,_t),ct=new Hm(L,q,w,_t,we),N=new Vm(L,Tt,Wt),j=new Cm(It),tt=new ix(C,R,gt,Tt,_t,j),yt=new wx(C,It),Mt=new ox,K=new dx(gt),Pt=new wm(C,R,it,ct,g,c),xt=new xx(C,ct,Tt),St=new Ax(L,we,Tt,it),$=new Tm(L,gt,we),rt=new km(L,gt,we),we.programs=tt.programs,C.capabilities=Tt,C.extensions=gt,C.properties=It,C.renderLists=Mt,C.shadowMap=xt,C.state=it,C.info=we}_!==Dn&&(E=new Xm(_,e.width,e.height,a,s,r));let lt=new Hc(C,L);this.xr=lt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let A=gt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=gt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return ut},this.setPixelRatio=function(A){A===void 0||A===ut||(ut=A,this.setSize(ft,nt,!1))},this.getSize=function(A){return A.set(ft,nt)},this.setSize=function(A,O,Z=!0){if(lt.isPresenting){Qt("WebGLRenderer: Can't change size while VR device is presenting.");return}ft=A,nt=O,e.width=Math.floor(A*ut),e.height=Math.floor(O*ut),Z===!0&&(e.style.width=A+"px",e.style.height=O+"px"),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.getDrawingBufferSize=function(A){return A.set(ft*ut,nt*ut).floor()},this.setDrawingBufferSize=function(A,O,Z){ft=A,nt=O,ut=Z,e.width=Math.floor(A*Z),e.height=Math.floor(O*Z),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,A,O)},this.setEffects=function(A){if(_===Dn){Kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let O=0;O<A.length;O++)if(A[O].isOutputPass===!0){Qt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(J)},this.getViewport=function(A){return A.copy(Dt)},this.setViewport=function(A,O,Z,W){A.isVector4?Dt.set(A.x,A.y,A.z,A.w):Dt.set(A,O,Z,W),it.viewport(J.copy(Dt).multiplyScalar(yn()).round())},this.getScissor=function(A){return A.copy(de)},this.setScissor=function(A,O,Z,W){A.isVector4?de.set(A.x,A.y,A.z,A.w):de.set(A,O,Z,W),it.scissor(Q.copy(de).multiplyScalar(yn()).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(A){it.setScissorTest(ee=A)},this.setOpaqueSort=function(A){ht=A},this.setTransparentSort=function(A){ce=A},this.getClearColor=function(A){return A.copy(Pt.getClearColor())},this.setClearColor=function(){Pt.setClearColor(...arguments)},this.getClearAlpha=function(){return Pt.getClearAlpha()},this.setClearAlpha=function(){Pt.setClearAlpha(...arguments)},this.clear=function(A=!0,O=!0,Z=!0){let W=0;if(A){let Y=!1;if(H!==null){let wt=H.texture.format;Y=x.has(wt)}if(Y){let wt=H.texture.type,Lt=u.has(wt),bt=Pt.getClearColor(),Et=Pt.getClearAlpha(),Vt=bt.r,Jt=bt.g,me=bt.b;Lt?(v[0]=Vt,v[1]=Jt,v[2]=me,v[3]=Et,L.clearBufferuiv(L.COLOR,0,v)):(b[0]=Vt,b[1]=Jt,b[2]=me,b[3]=Et,L.clearBufferiv(L.COLOR,0,b))}else W|=L.COLOR_BUFFER_BIT}O&&(W|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(W|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&L.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),U=A},this.dispose=function(){e.removeEventListener("webglcontextlost",jt,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",At,!1),E!==null&&E.dispose(),Pt.dispose(),Mt.dispose(),K.dispose(),Wt.dispose(),It.dispose(),R.dispose(),ct.dispose(),q.dispose(),_t.dispose(),St.dispose(),tt.dispose(),lt.dispose(),lt.removeEventListener("sessionstart",je),lt.removeEventListener("sessionend",un),Ne.stop()};function jt(A){A.preventDefault(),Mc("WebGLRenderer: Context Lost."),D=!0}function Nt(){Mc("WebGLRenderer: Context Restored."),D=!1;let A=we.autoReset,O=xt.enabled,Z=xt.autoUpdate,W=xt.needsUpdate,Y=xt.type;qt(),we.autoReset=A,xt.enabled=O,xt.autoUpdate=Z,xt.needsUpdate=W,xt.type=Y}function At(A){Kt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function vt(A){let O=A.target;O.removeEventListener("dispose",vt),Zt(O)}function Zt(A){ve(A),It.remove(A)}function ve(A){let O=It.get(A).programs;O!==void 0&&(O.forEach(function(Z){tt.releaseProgram(Z)}),(A.isShaderMaterial||A.isNodeMaterial)&&tt.releaseShaderCache(A))}this.renderBufferDirect=function(A,O,Z,W,Y,wt){O===null&&(O=Se);let Lt=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,bt=te(A,O,Z,W,Y);it.setMaterial(W,Lt);let Et=Z.index,Vt=1;if(W.wireframe===!0){if(Et=q.getWireframeAttribute(Z),Et===void 0)return;Vt=2}let Jt=Z.drawRange,me=Z.attributes.position,kt=Jt.start*Vt,he=(Jt.start+Jt.count)*Vt;wt!==null&&(kt=Math.max(kt,wt.start*Vt),he=Math.min(he,(wt.start+wt.count)*Vt)),Et!==null?(kt=Math.max(kt,0),he=Math.min(he,Et.count)):me!=null&&(kt=Math.max(kt,0),he=Math.min(he,me.count));let Qe=he-kt;if(Qe<0||Qe===1/0)return;_t.setup(Y,W,bt,Z,Et);let We,ke=$;if(Et!==null&&(We=w.get(Et),ke=rt,ke.setIndex(We)),Y.isMesh)W.wireframe===!0?(it.setLineWidth(W.wireframeLinewidth*yn()),ke.setMode(L.LINES)):ke.setMode(L.TRIANGLES);else if(Y.isLine){let Sn=W.linewidth;Sn===void 0&&(Sn=1),it.setLineWidth(Sn*yn()),Y.isLineSegments?ke.setMode(L.LINES):Y.isLineLoop?ke.setMode(L.LINE_LOOP):ke.setMode(L.LINE_STRIP)}else Y.isPoints?ke.setMode(L.POINTS):Y.isSprite&&ke.setMode(L.TRIANGLES);if(Y.isBatchedMesh)if(gt.get("WEBGL_multi_draw"))ke.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let Sn=Y._multiDrawStarts,Gt=Y._multiDrawCounts,Rn=Y._multiDrawCount,Ue=Et?w.get(Et).bytesPerElement:1,ms=It.get(W).currentProgram.getUniforms();for(let bn=0;bn<Rn;bn++)ms.setValue(L,"_gl_DrawID",bn),ke.render(Sn[bn]/Ue,Gt[bn])}else if(Y.isInstancedMesh)ke.renderInstances(kt,Qe,Y.count);else if(Z.isInstancedBufferGeometry){let Sn=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Gt=Math.min(Z.instanceCount,Sn);ke.renderInstances(kt,Qe,Gt)}else ke.render(kt,Qe)};function qe(A,O,Z,W){U!==null&&A.isNodeMaterial&&U.setObject(W,A),Me===!0&&j.setState(A,Z,!1),A.transparent===!0&&A.side===re&&A.forceSinglePass===!1?(A.side=ln,A.needsUpdate=!0,Ft(A,O,W),A.side=Ei,A.needsUpdate=!0,Ft(A,O,W),A.side=re):Ft(A,O,W)}this.compile=function(A,O,Z=null){Z===null&&(Z=A),U!==null&&U.renderStart(A,O,Z),y=K.get(Z),y.init(O),M.push(y),Z.traverseVisible(function(Y){Y.isLight&&Y.layers.test(O.layers)&&(y.pushLight(Y),Y.castShadow&&y.pushShadow(Y))}),A!==Z&&A.traverseVisible(function(Y){Y.isLight&&Y.layers.test(O.layers)&&(y.pushLight(Y),Y.castShadow&&y.pushShadow(Y))}),y.setupLights(),U!==null&&U.updateLights(y.state.lightsArray),pe=this.localClippingEnabled,Me=j.init(this.clippingPlanes,pe),Me===!0&&j.setGlobalState(this.clippingPlanes,O),U!==null&&xt.render(y.state.shadowsArray,Z,O);let W=new Set;return A.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let wt=Y.material;if(wt)if(Array.isArray(wt))for(let Lt=0;Lt<wt.length;Lt++){let bt=wt[Lt];qe(bt,Z,O,Y),W.add(bt)}else qe(wt,Z,O,Y),W.add(wt)}),y=M.pop(),U!==null&&U.renderEnd(),W},this.compileAsync=function(A,O,Z=null){let W=this.compile(A,O,Z);return new Promise(Y=>{function wt(){if(W.forEach(function(Lt){let Et=It.get(Lt).currentProgram;(Et===void 0||Et.isReady())&&W.delete(Lt)}),W.size===0){Y(A);return}setTimeout(wt,10)}gt.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let Ae=null;function De(A){Ae&&Ae(A)}function je(){Ne.stop()}function un(){Ne.start()}let Ne=new Xu;Ne.setAnimationLoop(De),typeof self<"u"&&Ne.setContext(self),this.setAnimationLoop=function(A){Ae=A,lt.setAnimationLoop(A),A===null?Ne.stop():Ne.start()},lt.addEventListener("sessionstart",je),lt.addEventListener("sessionend",un),this.render=function(A,O){if(O!==void 0&&O.isCamera!==!0){Kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;U!==null&&U.renderStart(A,O);let Z=lt.enabled===!0&&lt.isPresenting===!0,W=E!==null&&(H===null||Z)&&E.begin(C,H);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(O),O=lt.getCamera()),A.isScene===!0&&A.onBeforeRender(C,A,O,H),y=K.get(A,M.length),y.init(O),y.state.textureUnits=Wt.getTextureUnits(),M.push(y),Xt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?ze.setFromArrayCamera(O):Ht.setFromProjectionMatrix(Xt,$n,O.reversedDepth),pe=this.localClippingEnabled,Me=j.init(this.clippingPlanes,pe),T=Mt.get(A,m.length),T.init(),m.push(T),this.info.render.frame++,lt.enabled===!0&&lt.isPresenting===!0){let Lt=C.xr.getDepthSensingMesh();Lt!==null&&gn(Lt,O,-1/0,C.sortObjects)}gn(A,O,0,C.sortObjects),T.finish(),U!==null&&U.updateLights(y.state.lightsArray),C.sortObjects===!0&&T.sort(ht,ce),be=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,be&&Pt.addToRenderList(T,A),this.info.autoReset===!0&&this.info.reset(),Me===!0&&j.beginShadows();let Y=y.state.shadowsArray;if(xt.render(Y,A,O),Me===!0&&j.endShadows(),(W&&E.hasRenderPass())===!1){let Lt=T.opaque,bt=T.transmissive;if(y.setupLights(),O.isArrayCamera){let Et=O.cameras;if(bt.length>0)for(let Vt=0,Jt=Et.length;Vt<Jt;Vt++){let me=Et[Vt];Bn(Lt,bt,A,me)}be&&Pt.render(A);for(let Vt=0,Jt=Et.length;Vt<Jt;Vt++){let me=Et[Vt];Yn(T,A,me,me.viewport)}}else bt.length>0&&Bn(Lt,bt,A,O),be&&Pt.render(A),Yn(T,A,O)}H!==null&&V===0&&(Wt.updateMultisampleRenderTarget(H),Wt.updateRenderTargetMipmap(H)),W&&E.end(C),A.isScene===!0&&A.onAfterRender(C,A,O),_t.resetDefaultState(),z=-1,P=null,M.pop(),M.length>0?(y=M[M.length-1],Wt.setTextureUnits(y.state.textureUnits),Me===!0&&j.setGlobalState(C.clippingPlanes,y.state.camera)):y=null,m.pop(),m.length>0?T=m[m.length-1]:T=null,U!==null&&U.renderEnd()};function gn(A,O,Z,W){if(A.visible===!1)return;if(A.layers.test(O.layers)){if(A.isGroup)Z=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(O);else if(A.isLight)y.pushLight(A),A.castShadow&&y.pushShadow(A);else if(A.isSprite){let Lt=O.isArrayCamera?ze:Ht;if(!A.frustumCulled||A.intersectsFrustum(Lt)){W&&Fe.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Xt);let bt=ct.update(A),Et=A.material;Et.visible&&T.push(A,bt,Et,Z,Fe.z,null,O)}}else if(A.isMesh||A.isLine||A.isPoints){let Lt=O.isArrayCamera?ze:Ht;if(!A.frustumCulled||A.intersectsFrustum(Lt)){let bt=ct.update(A),Et=A.material;if(W&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Fe.copy(A.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),Fe.copy(bt.boundingSphere.center)),Fe.applyMatrix4(A.matrixWorld).applyMatrix4(Xt)),Array.isArray(Et)){let Vt=bt.groups;for(let Jt=0,me=Vt.length;Jt<me;Jt++){let kt=Vt[Jt],he=Et[kt.materialIndex];he&&he.visible&&T.push(A,bt,he,Z,Fe.z,kt,O)}}else Et.visible&&T.push(A,bt,Et,Z,Fe.z,null,O)}}}let wt=A.children;for(let Lt=0,bt=wt.length;Lt<bt;Lt++)gn(wt[Lt],O,Z,W)}function Yn(A,O,Z,W){let{opaque:Y,transmissive:wt,transparent:Lt}=A;y.setupLightsView(Z),Me===!0&&j.setGlobalState(C.clippingPlanes,Z),W&&it.viewport(J.copy(W)),Y.length>0&&He(Y,O,Z),wt.length>0&&He(wt,O,Z),Lt.length>0&&He(Lt,O,Z),it.buffers.depth.setTest(!0),it.buffers.depth.setMask(!0),it.buffers.color.setMask(!0),it.setPolygonOffset(!1)}function Bn(A,O,Z,W){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[W.id]===void 0){let kt=gt.has("EXT_color_buffer_half_float")||gt.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[W.id]=new Tn(1,1,{generateMipmaps:!0,type:kt?Nn:Dn,minFilter:Ii,samples:Math.max(4,Tt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ye.workingColorSpace})}let wt=y.state.transmissionRenderTarget[W.id],Lt=W.viewport||J;wt.setSize(Lt.z*C.transmissionResolutionScale,Lt.w*C.transmissionResolutionScale);let bt=C.getRenderTarget(),Et=C.getActiveCubeFace(),Vt=C.getActiveMipmapLevel();C.setRenderTarget(wt),C.getClearColor(X),ot=C.getClearAlpha(),ot<1&&C.setClearColor(16777215,.5),C.clear(),be&&Pt.render(Z);let Jt=C.toneMapping;C.toneMapping=Pi;let me=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),y.setupLightsView(W),Me===!0&&j.setGlobalState(C.clippingPlanes,W),He(A,Z,W),Wt.updateMultisampleRenderTarget(wt),Wt.updateRenderTargetMipmap(wt),gt.has("WEBGL_multisampled_render_to_texture")===!1){let kt=!1;for(let he=0,Qe=O.length;he<Qe;he++){let We=O[he],{object:ke,geometry:Sn,material:Gt,group:Rn}=We;if(Gt.side===re&&ke.layers.test(W.layers)){let Ue=Gt.side;Gt.side=ln,Gt.needsUpdate=!0,Ut(ke,Z,W,Sn,Gt,Rn),Gt.side=Ue,Gt.needsUpdate=!0,kt=!0}}kt===!0&&(Wt.updateMultisampleRenderTarget(wt),Wt.updateRenderTargetMipmap(wt))}C.setRenderTarget(bt,Et,Vt),C.setClearColor(X,ot),me!==void 0&&(W.viewport=me),C.toneMapping=Jt}function He(A,O,Z){let W=O.isScene===!0?O.overrideMaterial:null;for(let Y=0,wt=A.length;Y<wt;Y++){let Lt=A[Y],{object:bt,geometry:Et,group:Vt}=Lt,Jt=Lt.material;Jt.allowOverride===!0&&W!==null&&(Jt=W),bt.layers.test(Z.layers)&&Ut(bt,O,Z,Et,Jt,Vt)}}function Ut(A,O,Z,W,Y,wt){U!==null&&Y.isNodeMaterial&&U.setObject(A,Y),A.onBeforeRender(C,O,Z,W,Y,wt),A.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),Y.onBeforeRender(C,O,Z,W,A,wt),Y.transparent===!0&&Y.side===re&&Y.forceSinglePass===!1?(Y.side=ln,Y.needsUpdate=!0,C.renderBufferDirect(Z,O,W,Y,A,wt),Y.side=Ei,Y.needsUpdate=!0,C.renderBufferDirect(Z,O,W,Y,A,wt),Y.side=re):C.renderBufferDirect(Z,O,W,Y,A,wt),A.onAfterRender(C,O,Z,W,Y,wt)}function Ct(A){let O=0;for(let Z of A)Z.texture!==null&&O++;return O}function Ft(A,O,Z){O.isScene!==!0&&(O=Se);let W=It.get(A),Y=y.state.lights,wt=y.state.shadowsArray,Lt=Y.state.version,bt=tt.getParameters(A,Y.state,wt,O,Z,y.state.lightProbeGridArray),Et=tt.getProgramCacheKey(bt),Vt=W.programs;W.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?O.environment:null,W.fog=O.fog;let Jt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;W.envMap=R.get(A.envMap||W.environment,Jt),W.envMapRotation=W.environment!==null&&A.envMap===null?O.environmentRotation:A.envMapRotation,Vt===void 0&&(A.addEventListener("dispose",vt),Vt=new Map,W.programs=Vt,W.programVariants=new Map);let me=Vt.get(Et);if(me!==void 0){if(W.currentProgram===me&&W.lightsStateVersion===Lt)return Te(A,bt),me}else bt.uniforms=tt.getUniforms(A),U!==null&&A.isNodeMaterial&&U.build(A,Z,bt),A.onBeforeCompile(bt,C),me=tt.acquireProgram(bt,Et),Vt.set(Et,me),W.uniforms=bt.uniforms;let kt=W.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(kt.clippingPlanes=j.uniform),Te(A,bt),W.needsLights=xn(A),W.lightsStateVersion=Lt,W.needsLights&&(kt.ambientLightColor.value=Y.state.ambient,kt.sunLights.value=Y.state.sun,kt.sunLightShadows.value=Y.state.sunShadow,kt.directionalLights.value=Y.state.directional,kt.directionalLightShadows.value=Y.state.directionalShadow,kt.spotLights.value=Y.state.spot,kt.spotLightShadows.value=Y.state.spotShadow,kt.rectAreaLights.value=Y.state.rectArea,kt.ltc_1.value=Y.state.rectAreaLTC1,kt.ltc_2.value=Y.state.rectAreaLTC2,kt.pointLights.value=Y.state.point,kt.pointLightShadows.value=Y.state.pointShadow,kt.hemisphereLights.value=Y.state.hemi,kt.sunShadowMatrix.value=Y.state.sunShadowMatrix,kt.sunShadowCascade.value=Y.state.sunShadowCascade,kt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,kt.spotLightMatrix.value=Y.state.spotLightMatrix,kt.spotLightMap.value=Y.state.spotLightMap,kt.pointShadowMatrix.value=Y.state.pointShadowMatrix),W.numLightProbeGrids=Ct(y.state.lightProbeGridArray),W.currentProgram=me,W.uniformsList=null,me}function oe(A,O,Z,W,Y){let wt=It.get(A),Lt=wt.currentProgram.id+","+W+","+Y,bt=wt.programVariants.get(Lt);return bt===void 0?(bt=Ft(A,O,Z),wt.programVariants.set(Lt,bt)):(wt.currentProgram=bt,wt.uniformsList=null,wt.outputColorSpace=W,wt.toneMapping=Y),bt}function zt(A){if(A.uniformsList===null){let O=A.currentProgram.getUniforms();A.uniformsList=rr.seqWithValue(O.seq,A.uniforms)}return A.uniformsList}function Te(A,O){let Z=It.get(A);Z.outputColorSpace=O.outputColorSpace,Z.batching=O.batching,Z.batchingColor=O.batchingColor,Z.instancing=O.instancing,Z.instancingColor=O.instancingColor,Z.instancingMorph=O.instancingMorph,Z.skinning=O.skinning,Z.morphTargets=O.morphTargets,Z.morphNormals=O.morphNormals,Z.morphColors=O.morphColors,Z.morphTargetsCount=O.morphTargetsCount,Z.numClippingPlanes=O.numClippingPlanes,Z.numIntersection=O.numClipIntersection,Z.vertexAlphas=O.vertexAlphas,Z.vertexTangents=O.vertexTangents,Z.toneMapping=O.toneMapping}function te(A,O,Z,W,Y){O.isScene!==!0&&(O=Se),Wt.resetTextureUnits();let wt=O.fog,Lt=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?O.environment:null,bt=H===null?C.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:ye.workingColorSpace,Et=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Vt=R.get(W.envMap||Lt,Et),Jt=W.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,me=!!Z.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),kt=!!Z.morphAttributes.position,he=!!Z.morphAttributes.normal,Qe=!!Z.morphAttributes.color,We=Pi;W.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(We=C.toneMapping);let ke=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Sn=ke!==void 0?ke.length:0,Gt=It.get(W),Rn=y.state.lights;if(Me===!0&&(pe===!0||A!==P)){let Ye=A===P&&W.id===z;j.setState(W,A,Ye)}let Ue=!1,ms=!1;W.version===Gt.__version?Gt.needsLights&&Gt.lightsStateVersion!==Rn.state.version||Y.isBatchedMesh&&Gt.batching===!1||!Y.isBatchedMesh&&Gt.batching===!0||Y.isBatchedMesh&&Gt.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Gt.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Gt.instancing===!1||!Y.isInstancedMesh&&Gt.instancing===!0||Y.isSkinnedMesh&&Gt.skinning===!1||!Y.isSkinnedMesh&&Gt.skinning===!0||Y.isInstancedMesh&&Gt.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Gt.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Gt.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Gt.instancingMorph===!1&&Y.morphTexture!==null||Gt.envMap!==Vt||W.fog===!0&&Gt.fog!==wt||Gt.numClippingPlanes!==void 0&&(Gt.numClippingPlanes!==j.numPlanes||Gt.numIntersection!==j.numIntersection)||Gt.vertexAlphas!==Jt||Gt.vertexTangents!==me||Gt.morphTargets!==kt||Gt.morphNormals!==he||Gt.morphColors!==Qe||Gt.morphTargetsCount!==Sn||Gt.numLightProbeGrids!==Ct(y.state.lightProbeGridArray)?Ue=!0:(Gt.outputColorSpace!==bt||Gt.toneMapping!==We)&&(ms=!0):(Ue=!0,Gt.__version=W.version);let bn=Gt.currentProgram;(Ue===!0||ms===!0)&&(bn=ms===!0?oe(W,O,Y,bt,We):Ft(W,O,Y),U&&W.isNodeMaterial&&U.onUpdateProgram(W,bn,Gt));let oo=!1,$i=!1,gs=!1,Re=bn.getUniforms(),vn=Gt.uniforms;if(it.useProgram(bn.program)&&(oo=!0,$i=!0,gs=!0),W.id!==z&&(z=W.id,$i=!0),oo||P!==A){it.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Re.setValue(L,"projectionMatrix",A.projectionMatrix),Re.setValue(L,"viewMatrix",A.matrixWorldInverse);let fn=Re.map.cameraPosition;fn!==void 0&&fn.setValue(L,Xe.setFromMatrixPosition(A.matrixWorld)),Tt.logarithmicDepthBuffer&&Re.setValue(L,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Re.setValue(L,"isOrthographic",A.isOrthographicCamera===!0),P!==A&&(P=A,$i=!0,gs=!0)}if(Gt.needsLights&&(Rn.state.sunShadowMap.length>0&&Re.setValue(L,"sunShadowMap",Rn.state.sunShadowMap,Wt),Rn.state.directionalShadowMap.length>0&&Re.setValue(L,"directionalShadowMap",Rn.state.directionalShadowMap,Wt),Rn.state.spotShadowMap.length>0&&Re.setValue(L,"spotShadowMap",Rn.state.spotShadowMap,Wt),Rn.state.pointShadowMap.length>0&&Re.setValue(L,"pointShadowMap",Rn.state.pointShadowMap,Wt)),Y.isSkinnedMesh){Re.setOptional(L,Y,"bindMatrix"),Re.setOptional(L,Y,"bindMatrixInverse");let Ye=Y.skeleton;Ye&&(Ye.boneTexture===null&&Ye.computeBoneTexture(),Re.setValue(L,"boneTexture",Ye.boneTexture,Wt))}Y.isBatchedMesh&&(Re.setOptional(L,Y,"batchingTexture"),Re.setValue(L,"batchingTexture",Y._matricesTexture,Wt),Re.setOptional(L,Y,"batchingIdTexture"),Re.setValue(L,"batchingIdTexture",Y._indirectTexture,Wt),Re.setOptional(L,Y,"batchingColorTexture"),Y._colorsTexture!==null&&Re.setValue(L,"batchingColorTexture",Y._colorsTexture,Wt));let si=Z.morphAttributes;if((si.position!==void 0||si.normal!==void 0||si.color!==void 0)&&N.update(Y,Z,bn),($i||Gt.receiveShadow!==Y.receiveShadow)&&(Gt.receiveShadow=Y.receiveShadow,Re.setValue(L,"receiveShadow",Y.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&O.environment!==null&&(vn.envMapIntensity.value=O.environmentIntensity),vn.dfgLUT!==void 0&&(vn.dfgLUT.value=Ex()),$i){if(Re.setValue(L,"toneMappingExposure",C.toneMappingExposure),Gt.needsLights&&tn(vn,gs),wt&&W.fog===!0&&yt.refreshFogUniforms(vn,wt),yt.refreshMaterialUniforms(vn,W,ut,nt,y.state.transmissionRenderTarget[A.id]),Gt.needsLights&&Gt.numLightProbeGrids>0){let Ye=S,fn=0;for(let _i of y.state.lightProbeGridArray)_i.texture!==null&&(Ye.textures[fn]=_i.texture,Ye.min[fn]=_i.boundingBox.min,Ye.max[fn]=_i.boundingBox.max,Ye.resolution[fn]=_i.resolution,Ye.intensity[fn]=_i.intensity,fn++);for(let _i in Ye)Ye[_i].length=fn;vn.probesSH.value=Ye.textures,vn.probesMin.value=Ye.min,vn.probesMax.value=Ye.max,vn.probesResolution.value=Ye.resolution,vn.probesIntensity.value=Ye.intensity}rr.upload(L,zt(Gt),vn,Wt)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(rr.upload(L,zt(Gt),vn,Wt),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Re.setValue(L,"center",Y.center),Re.setValue(L,"modelViewMatrix",Y.modelViewMatrix),Re.setValue(L,"normalMatrix",Y.normalMatrix),Re.setValue(L,"modelMatrix",Y.matrixWorld),W.uniformsGroups!==void 0){let Ye=W.uniformsGroups;for(let fn=0,_i=Ye.length;fn<_i;fn++){let lh=Ye[fn];St.update(lh,bn),St.bind(lh,bn)}}return bn}function tn(A,O){A.ambientLightColor.needsUpdate=O,A.sunLights.needsUpdate=O,A.sunLightShadows.needsUpdate=O,A.directionalLights.needsUpdate=O,A.directionalLightShadows.needsUpdate=O,A.pointLights.needsUpdate=O,A.pointLightShadows.needsUpdate=O,A.spotLights.needsUpdate=O,A.spotLightShadows.needsUpdate=O,A.rectAreaLights.needsUpdate=O,A.hemisphereLights.needsUpdate=O}function xn(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return H},this.setRenderTargetTextures=function(A,O,Z){let W=It.get(A);W.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),It.get(A.texture).__webglTexture=O,It.get(A.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:Z,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,O){let Z=It.get(A);Z.__webglFramebuffer=O,Z.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(A,O=0,Z=0){H=A,G=O,V=Z;let W=null,Y=!1,wt=!1;if(A){let bt=It.get(A);if(bt.__useDefaultFramebuffer!==void 0){it.bindFramebuffer(L.FRAMEBUFFER,bt.__webglFramebuffer),J.copy(A.viewport),Q.copy(A.scissor),mt=A.scissorTest,it.viewport(J),it.scissor(Q),it.setScissorTest(mt),z=-1;return}else if(bt.__webglFramebuffer===void 0)Wt.setupRenderTarget(A);else if(bt.__hasExternalTextures)Wt.rebindTextures(A,It.get(A.texture).__webglTexture,It.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Jt=A.depthTexture;if(bt.__boundDepthTexture!==Jt){if(Jt!==null&&It.has(Jt)&&(A.width!==Jt.image.width||A.height!==Jt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Wt.setupDepthRenderbuffer(A)}}let Et=A.texture;(Et.isData3DTexture||Et.isDataArrayTexture||Et.isCompressedArrayTexture)&&(wt=!0);let Vt=It.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Vt[O])?W=Vt[O][Z]:W=Vt[O],Y=!0):A.samples>0&&Wt.useMultisampledRTT(A)===!1?W=It.get(A).__webglMultisampledFramebuffer:Array.isArray(Vt)?W=Vt[Z]:W=Vt,J.copy(A.viewport),Q.copy(A.scissor),mt=A.scissorTest}else J.copy(Dt).multiplyScalar(ut).round(),Q.copy(de).multiplyScalar(ut).round(),mt=ee;if(Z!==0&&(W=I),it.bindFramebuffer(L.FRAMEBUFFER,W)&&it.drawBuffers(A,W),it.viewport(J),it.scissor(Q),it.setScissorTest(mt),Y){let bt=It.get(A.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+O,bt.__webglTexture,Z)}else if(wt){let bt=O;for(let Et=0;Et<A.textures.length;Et++){let Vt=It.get(A.textures[Et]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Et,Vt.__webglTexture,Z,bt)}}else if(A!==null&&Z!==0){let bt=It.get(A.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,bt.__webglTexture,Z)}z=-1};function ii(A){let O=It.get(A);return(O.__readFormat!==A.format||O.__readType!==A.type)&&(O.__readFormat=A.format,O.__readType=A.type,O.__formatReadable=Tt.textureFormatReadable(A.format),O.__typeReadable=Tt.textureTypeReadable(A.type)),O}this.readRenderTargetPixels=function(A,O,Z,W,Y,wt,Lt,bt=0){if(!(A&&A.isWebGLRenderTarget)){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Et=It.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Lt!==void 0&&(Et=Et[Lt]),Array.isArray(Et)&&(Et=Et[0]),Et){let Vt=it.getBoundFramebuffer(L.READ_FRAMEBUFFER);it.bindFramebuffer(L.READ_FRAMEBUFFER,Et);try{let Jt=A.textures[bt],me=Jt.format,kt=Jt.type;A.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+bt);let he=ii(Jt);if(he.__formatReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(he.__typeReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=A.width-W&&Z>=0&&Z<=A.height-Y&&L.readPixels(O,Z,W,Y,dt.convert(me),dt.convert(kt),wt)}finally{it.bindFramebuffer(L.READ_FRAMEBUFFER,Vt)}}},this.readRenderTargetPixelsAsync=async function(A,O,Z,W,Y,wt,Lt,bt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Et=It.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Lt!==void 0&&(Et=Et[Lt]),Array.isArray(Et)&&(Et=Et[0]),Et)if(O>=0&&O<=A.width-W&&Z>=0&&Z<=A.height-Y){let Vt=it.getBoundFramebuffer(L.READ_FRAMEBUFFER);it.bindFramebuffer(L.READ_FRAMEBUFFER,Et);let Jt=A.textures[bt],me=Jt.format,kt=Jt.type;A.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+bt);let he=ii(Jt);if(he.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(he.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Qe=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Qe),L.bufferData(L.PIXEL_PACK_BUFFER,wt.byteLength,L.STREAM_READ),L.readPixels(O,Z,W,Y,dt.convert(me),dt.convert(kt),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),it.bindFramebuffer(L.READ_FRAMEBUFFER,Vt);let We=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await vu(L,We,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Qe),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,wt),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(Qe),L.deleteSync(We),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,O=null,Z=0){let W=Math.pow(2,-Z),Y=Math.floor(A.image.width*W),wt=Math.floor(A.image.height*W),Lt=O!==null?O.x:0,bt=O!==null?O.y:0;Wt.setTexture2D(A,0),it.activeTexture(L.TEXTURE0),L.copyTexSubImage2D(L.TEXTURE_2D,Z,0,0,Lt,bt,Y,wt),it.unbindTexture()},this.copyTextureToTexture=function(A,O,Z=null,W=null,Y=0,wt=0){let Lt,bt,Et,Vt,Jt,me,kt,he,Qe,We=A.isCompressedTexture?A.mipmaps[wt]:A.image;if(Z!==null)Lt=Z.max.x-Z.min.x,bt=Z.max.y-Z.min.y,Et=Z.isBox3?Z.max.z-Z.min.z:1,Vt=Z.min.x,Jt=Z.min.y,me=Z.isBox3?Z.min.z:0;else{let Re=Math.pow(2,-Y);Lt=Math.floor(A.width*Re),bt=Math.floor(A.height*Re),A.isDataArrayTexture?Et=We.depth:A.isData3DTexture?Et=Math.floor(We.depth*Re):Et=1,Vt=0,Jt=0,me=0}W!==null?(kt=W.x,he=W.y,Qe=W.z):(kt=0,he=0,Qe=0);let ke=dt.convert(O.format),Sn=dt.convert(O.type),Gt;O.isData3DTexture?(Wt.setTexture3D(O,0),Gt=L.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Wt.setTexture2DArray(O,0),Gt=L.TEXTURE_2D_ARRAY):(Wt.setTexture2D(O,0),Gt=L.TEXTURE_2D),it.activeTexture(L.TEXTURE0),it.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,O.flipY),it.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),it.pixelStorei(L.UNPACK_ALIGNMENT,O.unpackAlignment);let Rn=it.getParameter(L.UNPACK_ROW_LENGTH),Ue=it.getParameter(L.UNPACK_IMAGE_HEIGHT),ms=it.getParameter(L.UNPACK_SKIP_PIXELS),bn=it.getParameter(L.UNPACK_SKIP_ROWS),oo=it.getParameter(L.UNPACK_SKIP_IMAGES);it.pixelStorei(L.UNPACK_ROW_LENGTH,We.width),it.pixelStorei(L.UNPACK_IMAGE_HEIGHT,We.height),it.pixelStorei(L.UNPACK_SKIP_PIXELS,Vt),it.pixelStorei(L.UNPACK_SKIP_ROWS,Jt),it.pixelStorei(L.UNPACK_SKIP_IMAGES,me);let $i=A.isDataArrayTexture||A.isData3DTexture,gs=O.isDataArrayTexture||O.isData3DTexture;if(A.isDepthTexture){let Re=It.get(A),vn=It.get(O),si=It.get(Re.__renderTarget),Ye=It.get(vn.__renderTarget);it.bindFramebuffer(L.READ_FRAMEBUFFER,si.__webglFramebuffer),it.bindFramebuffer(L.DRAW_FRAMEBUFFER,Ye.__webglFramebuffer);for(let fn=0;fn<Et;fn++)$i&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,It.get(A).__webglTexture,Y,me+fn),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,It.get(O).__webglTexture,wt,Qe+fn)),L.blitFramebuffer(Vt,Jt,Vt+Lt,Jt+bt,kt,he,kt+Lt,he+bt,L.DEPTH_BUFFER_BIT,L.NEAREST);it.bindFramebuffer(L.READ_FRAMEBUFFER,null),it.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(Y!==0||A.isRenderTargetTexture||It.has(A)){let Re=It.get(A),vn=It.get(O);it.bindFramebuffer(L.READ_FRAMEBUFFER,F),it.bindFramebuffer(L.DRAW_FRAMEBUFFER,k);for(let si=0;si<Et;si++)$i?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Re.__webglTexture,Y,me+si):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Re.__webglTexture,Y),gs?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,vn.__webglTexture,wt,Qe+si):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,vn.__webglTexture,wt),Y!==0?L.blitFramebuffer(Vt,Jt,Vt+Lt,Jt+bt,kt,he,kt+Lt,he+bt,L.COLOR_BUFFER_BIT,L.NEAREST):gs?L.copyTexSubImage3D(Gt,wt,kt,he,Qe+si,Vt,Jt,Lt,bt):L.copyTexSubImage2D(Gt,wt,kt,he,Vt,Jt,Lt,bt);it.bindFramebuffer(L.READ_FRAMEBUFFER,null),it.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else gs?A.isDataTexture||A.isData3DTexture?L.texSubImage3D(Gt,wt,kt,he,Qe,Lt,bt,Et,ke,Sn,We.data):O.isCompressedArrayTexture?L.compressedTexSubImage3D(Gt,wt,kt,he,Qe,We.width,We.height,Et,ke,We.data):L.texSubImage3D(Gt,wt,kt,he,Qe,Lt,bt,Et,ke,Sn,We):A.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,wt,kt,he,Lt,bt,ke,Sn,We.data):A.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,wt,kt,he,We.width,We.height,ke,We.data):L.texSubImage2D(L.TEXTURE_2D,wt,kt,he,Lt,bt,ke,Sn,We);it.pixelStorei(L.UNPACK_ROW_LENGTH,Rn),it.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Ue),it.pixelStorei(L.UNPACK_SKIP_PIXELS,ms),it.pixelStorei(L.UNPACK_SKIP_ROWS,bn),it.pixelStorei(L.UNPACK_SKIP_IMAGES,oo),wt===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&L.generateMipmap(Gt),it.unbindTexture()},this.initRenderTarget=function(A){It.get(A).__webglFramebuffer===void 0&&Wt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Wt.setTextureCube(A,0):A.isData3DTexture?Wt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Wt.setTexture2DArray(A,0):Wt.setTexture2D(A,0),it.unbindTexture()},this.resetState=function(){G=0,V=0,H=null,it.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ye._getDrawingBufferColorSpace(t),e.unpackColorSpace=ye._getUnpackColorSpace()}};var st=Math.PI*2,Bt=(n,t=0,e=1)=>n<t?t:n>e?e:n,et=(n,t,e)=>n+(t-n)*e,pt=(n,t,e)=>{let i=Bt((e-n)/(t-n));return i*i*(3-2*i)},mi=(n,t,e)=>{let i=Bt((e-n)/(t-n));return i*i*i*(i*(i*6-15)+10)},nd=n=>(n=Bt(n),n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2),qc=n=>1-Math.pow(1-Bt(n),3);function Ge(n){let t=n>>>0,e=()=>{t=t+1831565813|0;let i=Math.imul(t^t>>>15,1|t);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296};return e.range=(i,s)=>i+(s-i)*e(),e.pick=i=>i[Math.floor(e()*i.length)],e.gauss=()=>{let i=Math.max(1e-6,e());return Math.sqrt(-2*Math.log(i))*Math.cos(st*e())},e}var Wc=(()=>{let n=Ge(7071),t=Array.from({length:256},(e,i)=>i);for(let e=255;e>0;e--){let i=Math.floor(n()*(e+1));[t[e],t[i]]=[t[i],t[e]]}return Uint8Array.from([...t,...t])})(),Xc=n=>n*n*n*(n*(n*6-15)+10),us=(n,t,e,i)=>{n&=15;let s=n<8?t:e,r=n<4?e:n===12||n===14?t:i;return((n&1)===0?s:-s)+((n&2)===0?r:-r)};function jn(n,t=0,e=0,i=256,s=256,r=256){let o=Math.floor(n),a=Math.floor(t),c=Math.floor(e),l=(S,T)=>(S%T+T)%T&255,h=l(o,i),d=l(o+1,i),f=l(a,s),p=l(a+1,s),g=l(c,r),_=l(c+1,r);n-=o,t-=a,e-=c;let x=Xc(n),u=Xc(t),v=Xc(e),b=(S,T,y)=>Wc[Wc[Wc[S]+T]+y];return et(et(et(us(b(h,f,g),n,t,e),us(b(d,f,g),n-1,t,e),x),et(us(b(h,p,g),n,t-1,e),us(b(d,p,g),n-1,t-1,e),x),u),et(et(us(b(h,f,_),n,t,e-1),us(b(d,f,_),n-1,t,e-1),x),et(us(b(h,p,_),n,t-1,e-1),us(b(d,p,_),n-1,t-1,e-1),x),u),v)}function Yc(n,t=0,e=0,i=4){let s=0,r=.5,o=1;for(let a=0;a<i;a++)s+=r*jn(n*o,t*o,e*o),r*=.5,o*=2.03;return s}function lr(n,t,e,i=4,s=0){let r=0,o=.5,a=1;for(let c=0;c<i;c++){let l=e*a;r+=o*jn(n*l,t*l,s+c*7.31,l,l),o*=.5,a*=2}return r}function ti(n,t){let e=document.createElement("canvas");return e.width=n,e.height=t,[e,e.getContext("2d")]}function gi(n,{repeat:t=!1,aniso:e=4,colorSpace:i=fi,flipY:s=!0}={}){let r=new Ir(n);return r.colorSpace=i,r.wrapS=r.wrapT=t?Ss:Jn,r.minFilter=Ii,r.magFilter=on,r.generateMipmaps=!0,r.anisotropy=e,r.flipY=s,r.needsUpdate=!0,r}function id(n=256){let t=new Uint8Array(n*n*4),e=Ge(11);for(let s=0,r=0;s<n;s++)for(let o=0;o<n;o++,r+=4){let a=o/n,c=s/n,l=lr(a,c,4,5,1.7),h=lr(a,c,12,4,33.1),d=1-Math.abs(lr(a,c,6,4,71.3))*2.6;t[r]=Bt(.5+l*.95)*255,t[r+1]=Bt(.5+h*.95)*255,t[r+2]=Bt(d)*255,t[r+3]=e()*255}let i=new ws(t,n,n,Wn,Dn);return i.wrapS=i.wrapT=Ss,i.minFilter=Ii,i.magFilter=on,i.generateMipmaps=!0,i.anisotropy=4,i.needsUpdate=!0,i}function sd(n=1024){let[t,e]=ti(n,n);e.fillStyle="#000",e.fillRect(0,0,n,n),e.globalCompositeOperation="lighter",e.lineCap="round";let i=Ge(77),s=(o,a)=>.018*Math.sin(st*(o+a*2)+1.3)+.011*Math.sin(st*(o*2-a*3)+4.1)+.006*Math.sin(st*(o*3+a*5)+.4),r=(o,a,c,l,h,d)=>{let f=Math.max(10,Math.floor(c*60));for(let p=0;p<f;p++){let g=p/f,_=(p+1.15)/f,x=Math.sin(Math.PI*Math.min(1,(g+_)/2)),u=Math.pow(x,.7);e.lineWidth=Math.max(.4,l*(.25+.75*u));let v=h*u;e.strokeStyle=d===0?`rgba(255,0,0,${v})`:`rgba(0,255,0,${v})`;for(let b of[0,-1])for(let S of[-1,0,1])e.beginPath(),e.moveTo((o+g*c+b)*n,(a+s(o+g*c,a)+S)*n),e.lineTo((o+_*c+b)*n,(a+s(o+_*c,a)+S)*n),e.stroke()}};for(let o=0;o<46;o++)r(i(),i(),i.range(.35,.9),i.range(14,46),i.range(.05,.16),1);for(let o=0;o<150;o++)r(i(),i(),i.range(.2,.85),i.range(1,3.6),i.range(.25,.95),0);for(let o=0;o<2600;o++){let a=Math.pow(i(),6)*3.4+.55;e.fillStyle=`rgba(0,0,255,${i.range(.35,1)})`,e.beginPath(),e.arc(i()*n,i()*n,a,0,st),e.fill()}return gi(t,{repeat:!0,aniso:8})}function rd(n=1024){let[t,e]=ti(n,n),i=e.createImageData(n,n),s=Ge(5),r=256,o=new Float32Array(r*r);for(let a=0;a<r;a++)for(let c=0;c<r;c++)o[c+a*r]=lr(c/r,a/r,9,4,13)*46+lr(c/r,a/r,3,3,55)*22;for(let a=0,c=0;a<n;a++)for(let l=0;l<n;l++,c+=4){let d=128+o[(l*r/n|0)+(a*r/n|0)*r]+(s()-.5)*20;i.data[c]=i.data[c+1]=i.data[c+2]=d,i.data[c+3]=255}e.putImageData(i,0,0),e.lineCap="round";for(let a=0;a<620;a++){let c=s()<.62;e.strokeStyle=c?`rgba(255,255,255,${s.range(.05,.26)})`:`rgba(0,0,0,${s.range(.05,.2)})`,e.lineWidth=s.range(.5,1.9);let l=s()*st,h=s()*n,d=s()*n,f=Math.floor(s.range(6,26)),p=s.range(-.16,.16),g=[[h,d]];for(let _=0;_<f;_++)l+=p+(s()-.5)*.3,h+=Math.cos(l)*9,d+=Math.sin(l)*9,g.push([h,d]);for(let _ of[-n,0,n])for(let x of[-n,0,n])e.beginPath(),g.forEach(([u,v],b)=>b?e.lineTo(u+_,v+x):e.moveTo(u+_,v+x)),e.stroke()}return gi(t,{repeat:!0,aniso:1})}var Ce={uTime:{value:0},uLoop:{value:0},uNoise:{value:null},uFlow:{value:null},uRes:{value:new ie(1920,1080)},uKeyDir:{value:new B(.45,.7,.5).normalize()},uKeyCol:{value:new $t(1,.95,.86)},uAmbTop:{value:new $t(.17,.225,.4)},uAmbLow:{value:new $t(.095,.135,.29)},uGlow:{value:new $t(.62,.78,1)},uRimDir:{value:new B(0,.35,-1).normalize()},uRimCol:{value:new $t(.95,.86,.66)},uHazeCol:{value:new $t(.075,.13,.3)},uHaze:{value:new ie(.0085,.95)},uMistCol:{value:new $t(.05,.092,.225)},uMist:{value:new ie(-6.5,-1.6)}};function od(){Ce.uNoise.value=id(256),Ce.uFlow.value=sd(1024)}var ad=`
uniform float uTime, uLoop;
uniform sampler2D uNoise, uFlow;
uniform vec2 uRes;
uniform vec3 uKeyDir, uKeyCol, uAmbTop, uAmbLow, uGlow, uRimDir, uRimCol, uHazeCol, uMistCol;
uniform vec2 uHaze, uMist;
#define TAU 6.2831853
#define sq(x) ((x)*(x))   // pow(\uC74C\uC218, 2.0)\uC740 \uAE30\uAE30\uC5D0 \uB530\uB77C NaN\uC774 \uB418\uBBC0\uB85C \uC4F0\uC9C0 \uC54A\uB294\uB2E4

vec3 paintLight(vec3 alb, vec3 N, vec3 V, vec3 O, float ao, float rimK, float wash){
  float n1 = texture2D(uNoise, O.xy * 0.83 + O.z * 0.37).r - 0.5;
  float n2 = texture2D(uNoise, O.zy * 2.9 + O.x * 1.7).g - 0.5;
  float w = dot(N, uKeyDir) * 0.5 + 0.5;
  w += (n1 * 0.30 + n2 * 0.12) * wash;
  float lit = smoothstep(0.34, 0.66, w);
  float hi = smoothstep(0.70, 0.95, w);
  vec3 amb = mix(uAmbLow, uAmbTop, N.y * 0.5 + 0.5);
  float up = clamp(0.35 - N.y * 0.65, 0.0, 1.0);
  vec3 light = amb * (0.55 + 0.45 * ao) + uKeyCol * (lit * 0.52 + hi * 0.20) * ao + uGlow * up * up * 0.20 * ao;
  vec3 c = alb * light;
  // \uBB3C\uAC10\uC774 \uACE0\uC774\uB294 \uACF3\uC740 \uC870\uAE08 \uB354 \uC9C4\uD558\uAC8C
  c *= 1.0 + (n2 * 0.16 + n1 * 0.10) * wash;
  float fr = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.6);
  float rd = smoothstep(-0.35, 0.55, dot(N, uRimDir));
  c += uRimCol * fr * rd * rimK * (0.35 + 0.65 * dot(alb, vec3(0.333)));
  return c;
}

vec3 airHaze(vec3 c, vec3 P){
  float d = length(P - cameraPosition);
  float f = 1.0 - exp(-pow(d * uHaze.x, 1.35));
  c = mix(c, uHazeCol, f * uHaze.y);
  float n = texture2D(uNoise, P.xz * 0.045 + vec2(uLoop, 0.0)).r - 0.5;
  float m = smoothstep(uMist.x, uMist.y, P.y + n * 2.4);
  return mix(uMistCol, c, m);
}
`,Cx=n=>`
${n.vcol?"attribute vec3 color;":""}
varying vec3 vN, vP, vC, vO; varying vec2 vUv;
uniform float uTime, uLoop;
${n.vertHead||""}
void main(){
  vec3 p = position; vec3 n = normal; vec3 tint = vec3(1.0);
  vUv = uv; vO = position;
  ${n.vert||""}
  #ifdef USE_INSTANCING
    mat4 M = modelMatrix * instanceMatrix;
  #else
    mat4 M = modelMatrix;
  #endif
  vec4 wp = M * vec4(p, 1.0);
  vP = wp.xyz;
  vN = normalize(mat3(M) * n);
  vC = ${n.vcol?"color":"vec3(1.0)"} * tint;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Rx=n=>`
varying vec3 vN, vP, vC, vO; varying vec2 vUv;
uniform vec3 uColor; uniform float uRim, uWash;
${ad}
${n.fragHead||""}
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  vec3 alb = uColor * vC; vec3 emi = vec3(0.0);
  float ao = 1.0, alpha = 1.0, rimK = uRim;
  ${n.frag||""}
  vec3 c = paintLight(alb, N, V, vO, ao, rimK, uWash) + emi;
  c = airHaze(c, vP);
  gl_FragColor = vec4(c, alpha);
}`;function Yt(n={}){return new Ee({uniforms:{...Ce,uColor:{value:new $t(n.color??"#ffffff")},uRim:{value:n.rim??.6},uWash:{value:n.wash??1},...n.uniforms||{}},vertexShader:Cx(n),fragmentShader:Rx(n),side:n.side??Ei,transparent:!!n.transparent,depthWrite:n.depthWrite??!0,blending:n.blending??as,defines:n.defines||{}})}function cl(n={}){return new Ee({uniforms:{...Ce,uInk:{value:new $t(n.color??"#0c0f24")},uWidth:{value:n.width??.007},uPx:{value:new ie(n.minPx??.7,n.maxPx??3.6)},...n.uniforms||{}},vertexShader:`
      uniform float uTime, uLoop, uWidth; uniform vec2 uRes, uPx; uniform sampler2D uNoise;
      varying vec3 vP;
      ${n.vertHead||""}
      void main(){
        vec3 p = position; vec3 n = normal; vec3 tint = vec3(1.0);
        ${n.vert||""}
        #ifdef USE_INSTANCING
          mat4 M = modelMatrix * instanceMatrix;
        #else
          mat4 M = modelMatrix;
        #endif
        vec4 wp = M * vec4(p, 1.0);
        vec3 wn = normalize(mat3(M) * n);
        vP = wp.xyz;
        vec4 vp = viewMatrix * wp, clip = projectionMatrix * vp;
        vp.z -= uWidth * 0.9;                                                // \uC120\uC744 \uBA74\uBCF4\uB2E4 \uC870\uAE08 \uB4A4\uB85C \uBB3C\uB824, \uC811\uD78C \uC790\uB9AC\uC5D0\uC11C \uC810\uC73C\uB85C \uBE44\uC5B4\uC838 \uB098\uC624\uC9C0 \uC54A\uAC8C \uD55C\uB2E4
        vec4 bk = projectionMatrix * vp;
        clip.z = bk.z / bk.w * clip.w;
        vec2 nc = (projectionMatrix * viewMatrix * vec4(wn, 0.0)).xy;
        nc.x *= uRes.x / uRes.y;
        nc = normalize(nc + 1e-6);
        float press = 0.55 + 0.9 * texture2D(uNoise, position.xy * 1.3 + position.z * 0.9).r;
        float px = uWidth * press * projectionMatrix[1][1] * uRes.y * 0.5 / max(clip.w, 0.01);
        float s = uRes.y / 1080.0;
        px = clamp(px, uPx.x * s, uPx.y * s);
        clip.xy += nc * px * 2.0 / uRes * clip.w;
        gl_Position = clip;
      }`,fragmentShader:`
      varying vec3 vP; uniform vec3 uInk;
      ${ad}
      void main(){ gl_FragColor = vec4(airHaze(uInk, vP), 1.0); }`,side:ln})}var Px="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";function ld(n,t){let e=new er(-1,1,1,-1,0,1),i=new Ot(new Ln(2,2),null);i.frustumCulled=!1;let s=new bs;s.add(i);let r=(g,_,x=!0)=>{i.material=g,n.setRenderTarget(_),x&&n.clear(),n.render(s,e)},o=new Tn(4,4,{type:Nn,samples:t,depthBuffer:!0,stencilBuffer:!1}),a=6,c=[];for(let g=0;g<a;g++)c.push(new Tn(4,4,{type:Nn,depthBuffer:!1,minFilter:on,magFilter:on}));let l=(g,_,x={})=>new Ee({vertexShader:Px,fragmentShader:g,uniforms:_,depthTest:!1,depthWrite:!1,blending:Yi,...x}),h=l(`
    varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th;
    vec3 s(vec2 o){ vec3 c = min(texture2D(t, vUv+o*px).rgb, vec3(6.0)); float l = max(c.r,max(c.g,c.b)); return c*smoothstep(th, th+0.70, l); }
    void main(){ gl_FragColor = vec4((s(vec2(-.5,-.5))+s(vec2(.5,-.5))+s(vec2(-.5,.5))+s(vec2(.5,.5)))*0.25, 1.0); }`,{t:{value:null},px:{value:new ie},th:{value:.66}}),d=l(`
    varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    vec3 s(float x,float y){ return texture2D(t, vUv+vec2(x,y)*px).rgb; }
    void main(){ vec3 c = s(0.,0.)*0.25; c += (s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*0.125; c += (s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*0.0625; gl_FragColor = vec4(c,1.0); }`,{t:{value:null},px:{value:new ie}}),f=l(`
    varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float k;
    vec3 s(float x,float y){ return texture2D(t, vUv+vec2(x,y)*px).rgb; }
    void main(){ vec3 c = s(0.,0.)*4.0 + (s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))*2.0 + s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.); gl_FragColor = vec4(c/16.0*k,1.0); }`,{t:{value:null},px:{value:new ie},k:{value:1}},{blending:ui,transparent:!0}),p=l(`
    varying vec2 vUv; uniform sampler2D tScene, tBloom, uPaper, uNoise; uniform vec2 uRes; uniform float uBloom, uExp, uLoop;
    uniform float uSoft;
    #define T(q) texture2D(tScene, q).rgb
    float lum(vec3 c){ return sqrt(max(dot(c, vec3(0.30,0.59,0.11)), 0.0)); }
    vec3 along(vec2 uv){                                                      // \uACC4\uB2E8 \uC9C0\uC6C0 \uC5C6\uC774 \uADF8\uB9B4 \uB54C: \uBC1D\uAE30\uAC00 \uAEBE\uC774\uB294 \uACBD\uACC4\uB97C \uB530\uB77C \uCC0D\uC5B4 \uACE0\uB978\uB2E4
      vec2 p = 1.0/uRes; vec3 m = T(uv);
      vec2 g = vec2(lum(T(uv+vec2(p.x,0.0)))-lum(T(uv-vec2(p.x,0.0))), lum(T(uv+vec2(0.0,p.y)))-lum(T(uv-vec2(0.0,p.y))));
      float k = length(g);
      if (k < 0.05) return m;
      vec2 d = vec2(-g.y, g.x)/k*p;
      return m*0.28 + (T(uv+d*0.75)+T(uv-d*0.75))*0.22 + (T(uv+d*1.75)+T(uv-d*1.75))*0.14;
    }
    vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055, step(0.0031308,c)); }
    vec3 shoulder(vec3 c){ vec3 a = min(c,vec3(0.62)); vec3 b = max(c-0.62,vec3(0.0)); return a + 0.38*(1.0-exp(-b/0.38*0.86)); }
    float h12(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    void main(){
      vec2 sc = uRes/uRes.y;
      vec2 pc = vUv*sc;
      // \uBD93\uB05D\uCC98\uB7FC \uC544\uC8FC \uC870\uAE08 \uD754\uB4E4\uB9AC\uB294 \uC724\uACFD
      vec2 wob = vec2(texture2D(uNoise, pc*2.6).g, texture2D(uNoise, pc*2.6+0.37).g) - 0.5;
      vec2 uv = vUv + wob*vec2(1.0/sc.x,1.0)*0.0016;
      vec3 c = (uSoft > 0.5 ? along(uv) : T(uv)) + texture2D(tBloom, vUv).rgb*uBloom;
      c *= uExp;
      float v = length((vUv-0.5)*vec2(1.06,1.0));
      float pap = texture2D(uPaper, pc*1.02).r - 0.5;
      float blot = texture2D(uNoise, pc*0.55).r - 0.5;
      float vig = smoothstep(0.40,0.86, v + blot*0.10);
      c = mix(c, c*vec3(0.30,0.34,0.46), vig*0.72);
      c = shoulder(c);
      c = srgb(c);
      float lit = dot(c,vec3(0.3,0.5,0.2));
      // \uD55C\uC9C0 \uACB0: \uC5B4\uB450\uC6B4 \uACF3\uC5D4 \uC12C\uC720\uAC00 \uD76C\uBBF8\uD558\uAC8C, \uBC1D\uC740 \uACF3\uC5D4 \uBB3C\uAC10\uC774 \uAC70\uCE60\uAC8C
      c += pap*mix(0.040,0.085,smoothstep(0.05,0.6,lit));
      c = max(c, vec3(0.022,0.030,0.070));
      c += (h12(gl_FragCoord.xy) - 0.5)/255.0*1.6;
      gl_FragColor = vec4(c,1.0);
    }`,{tScene:{value:null},tBloom:{value:null},uPaper:{value:rd(1024)},uNoise:Ce.uNoise,uRes:Ce.uRes,uLoop:Ce.uLoop,uBloom:{value:.62},uExp:{value:1},uSoft:{value:0}});return{target:o,final:p,light(){o.samples=0,o.dispose(),p.uniforms.uSoft.value=1},setSize(g,_){o.setSize(g,_);let x=g,u=_;for(let v of c)x=Math.max(2,Math.round(x/2)),u=Math.max(2,Math.round(u/2)),v.setSize(x,u);Ce.uRes.value.set(g,_)},render(g,_){n.setRenderTarget(o),n.clear(),n.render(g,_);let x=n.autoClear;n.autoClear=!1,h.uniforms.t.value=o.texture,h.uniforms.px.value.set(1/o.width,1/o.height),r(h,c[0]);for(let u=1;u<a;u++)d.uniforms.t.value=c[u-1].texture,d.uniforms.px.value.set(1/c[u-1].width,1/c[u-1].height),r(d,c[u]);for(let u=a-1;u>0;u--)f.uniforms.t.value=c[u].texture,f.uniforms.px.value.set(1/c[u].width,1/c[u].height),f.uniforms.k.value=.86,r(f,c[u-1],!1);p.uniforms.tScene.value=o.texture,p.uniforms.tBloom.value=c[0].texture,r(p,null),n.autoClear=x}}}var Ui=420,$r=Math.PI/180,Kr=(n,t,e=1)=>{let i=n*$r,s=t*$r;return new B(Math.sin(i)*Math.cos(s)*e,Math.sin(s)*e,-Math.cos(i)*Math.cos(s)*e)},Ix=n=>.3*Math.sin(2.4*n)*Math.exp(-n)-.35*n*n,Lx=n=>.12+.11*n,Dx={az:-17.5,el:27},Nx={az:20,el:38},cd={az:20.5,el:13.2};function Ux(){let n=new Ee({side:ln,depthWrite:!1,depthTest:!1,uniforms:{...Ce,uStarUp:{value:0}},vertexShader:"varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0); gl_Position = p; }",fragmentShader:`
      #define sq(x) ((x)*(x))
      varying vec3 vD; uniform sampler2D uNoise, uFlow; uniform float uLoop;
      float ce(float e){ return 0.3*sin(2.4*e)*exp(-e) - 0.35*e*e; }
      void main(){
        vec3 d = normalize(vD);
        float el = asin(clamp(d.y,-1.0,1.0)), az = atan(d.x,-d.z);
        float b1 = texture2D(uNoise, vec2(az*0.42, el*0.62)).r;
        float b2 = texture2D(uNoise, vec2(az*1.5+0.3, el*1.9)).g;
        // \uCABD\uBB3C \uBC88\uC9D0: \uC9C0\uD3C9\uC120 \uCABD\uC740 \uC605\uC740 \uCABD\uBE5B, \uC704\uB85C \uAC08\uC218\uB85D \uAC10\uC0C9
        vec3 hor = vec3(0.0225,0.0560,0.1450), mid = vec3(0.0085,0.0205,0.0760), zen = vec3(0.0042,0.0088,0.0380);
        float e2 = el + (b1-0.5)*0.22 + (b2-0.5)*0.05;
        vec3 c = mix(hor, mid, smoothstep(-0.03,0.40,e2));
        c = mix(c, zen, smoothstep(0.30,1.05,e2));
        c *= 0.80 + 0.40*b1;

        // \uC740\uD558\uC218
        float w = 0.12 + 0.11*el;
        float warp = texture2D(uNoise, vec2(el*0.8+uLoop, az*0.7)).r - 0.5;
        float x = (az - ce(el) + warp*0.13)/w;
        float n1 = texture2D(uNoise, vec2(el*0.75+uLoop, x*0.21+0.13)).r;
        float n2 = texture2D(uNoise, vec2(el*2.4+uLoop*2.0, x*0.46+0.61)).g;
        vec3 f1 = texture2D(uFlow, vec2(el*1.25+uLoop, x*0.30+0.5)).rgb;
        vec3 f2 = texture2D(uFlow, vec2(el*2.2+uLoop*2.0, x*0.52+0.21)).rgb;
        float up = smoothstep(-0.02,0.06,el);
        float body = exp(-x*x*0.95), core = exp(-x*x*3.6);
        float dens = smoothstep(0.28,0.78, n1*0.68+n2*0.32);
        float rift = exp(-sq((x-0.10-(n1-0.5)*1.6)/0.20))*smoothstep(0.35,0.62,n2)*smoothstep(0.05,0.45,el);
        vec3 cool = vec3(0.060,0.135,0.330), lilac = vec3(0.115,0.100,0.260), warm = vec3(0.56,0.47,0.33);
        vec3 mw = mix(cool, lilac, smoothstep(0.42,0.70,n2)*0.55)*body*(0.30+0.95*dens);
        mw += warm*core*(0.05+0.50*dens*dens);
        mw *= 1.0 - 0.70*rift;
        // \uACB0 \uB530\uB77C \uADF8\uC740 \uAE08\uB2C8\xB7\uC740\uB2C8 \uC138\uD544
        mw += vec3(1.0,0.74,0.36)*f1.r*body*(0.11+0.30*dens);
        mw += vec3(0.60,0.78,1.0)*f2.r*body*0.10;
        mw += vec3(0.40,0.56,0.95)*f1.g*body*0.13;
        mw += vec3(1.0,0.92,0.76)*pow(f2.b,1.4)*body*(0.25+0.6*dens);
        c += mw*up;
        // \uAC15\uC774 \uD558\uB298\uB85C \uC774\uC5B4\uC9C0\uB294 \uC9C0\uD3C9\uC120\uC758 \uBE5B
        float hz = exp(-sq(az/0.26))*exp(-sq((el-0.015)/0.055));
        c += vec3(0.40,0.46,0.58)*hz*0.30;
        gl_FragColor = vec4(c,1.0);
      }`}),t=new Ot(new nn(Ui,48,32),n);return t.renderOrder=-100,t.frustumCulled=!1,t}function Fx(){let n=Ge(2024),t=5200,e=new Float32Array(t*3),i=new Float32Array(t*4),s=new Float32Array(t*3),r=[[1,.93,.78],[.8,.89,1],[1,.98,.94],[1,.8,.55]];for(let l=0;l<t;l++){let h,d;n()<.62?(d=Math.pow(n(),.8)*1.35,h=Ix(d)+n.gauss()*Lx(d)*.85):(d=Math.asin(n.range(0,1)),h=n.range(-1.9,1.9));let f=Kr(h/$r,d/$r,Ui*.96);e.set([f.x,f.y,f.z],l*3);let p=Math.pow(n(),7);i[l*4]=1.15+p*4.2+n()*.75,i[l*4+1]=.3+.45*n()+p*.8,i[l*4+2]=n(),i[l*4+3]=Math.floor(n.range(3,15)),s.set(n.pick(r),l*3)}let o=new Je;o.setAttribute("position",new ue(e,3)),o.setAttribute("aS",new ue(i,4)),o.setAttribute("aC",new ue(s,3));let a=new Ee({depthWrite:!1,depthTest:!1,blending:Ci,blendSrc:ls,blendDst:ls,uniforms:{...Ce},vertexShader:`
      attribute vec4 aS; attribute vec3 aC; varying vec4 vC; uniform vec2 uRes; uniform float uLoop;
      void main(){
        vec4 q = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0);
        gl_Position = q;
        float s = aS.x * uRes.y/1080.0;
        float tw = 0.72 + 0.28*sin(6.2831853*(aS.w*uLoop + aS.z));
        gl_PointSize = max(s*1.9, 1.6);
        vC = vec4(aC, aS.y*tw*min(1.0, s*s*0.6+0.35));
      }`,fragmentShader:"varying vec4 vC; void main(){ vec2 q = gl_PointCoord*2.0-1.0; float d = length(q); float a = smoothstep(1.0,0.0,d); a = a*a*1.7; gl_FragColor = vec4(vC.rgb*vC.a*a, 1.0); }"}),c=new Ts(o,a);return c.renderOrder=-98,c.frustumCulled=!1,c}var Ox=[{s:[[-16.2,30],[-17.5,27],[-18.4,24.2]],e:[[0,1],[1,2]],k:1,hero:1},{s:[[20,38],[22.4,35.4],[18.3,34.9]],e:[[0,1],[1,2],[2,0]],k:1,hero:0},{s:[[-14.5,9.6],[-12.3,8.9],[-11.6,11.2],[-13.9,12.1],[-9.6,13],[-7.9,15]],e:[[0,1],[1,2],[2,3],[3,0],[2,4],[4,5]]},{s:[[-13,47],[-9,49.4],[-4.4,50.2],[.4,49],[3.6,46.2],[-.6,45.6],[-4.8,46.4],[-9,45.6]],e:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]},{s:[[-27,13],[-28.6,15.2],[-26.3,16.4],[-29.4,18.4],[-25.6,19.4],[-30.6,20.6]],e:[[0,1],[0,2],[1,2],[2,3],[2,4],[3,5]]},{s:[[-28,33],[-26,35],[-29.3,36.2],[-27.3,38.4]],e:[[0,1],[1,2],[2,3]]},{s:[[40.5,15],[42.2,19],[44,23.2],[44.6,27.6],[44,32.4],[41.8,36.6]],e:[[0,1],[1,2],[2,3],[3,4],[4,5]]},{s:[[6.6,27.5],[9.4,29.4],[12.2,28.6],[11.6,25.6]],e:[[0,1],[1,2],[2,3]]},{s:[[-37,24],[-39,27.4],[-36.4,29.6],[-40,32]],e:[[0,1],[1,2],[2,3]]},{s:[[50,17],[52.4,20],[49.8,23.2],[53,26]],e:[[0,1],[1,2],[2,3]]}];function Bx(){let n=[],t=[],e=[],i=[],s=(c,l,h,d,f,p,g)=>{let _=n.length/3;for(let[x,u]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let v=c.clone().addScaledVector(l,x*d).addScaledVector(h,u*f);n.push(v.x,v.y,v.z),t.push(x,u),e.push(p,g)}i.push(_,_+1,_+2,_,_+2,_+3)};for(let c of Ox){let l=c.s.map(([d,f])=>Kr(d,f,Ui*.955)),h=c.hero===void 0?0:1;for(let[d,f]of c.e){let p=l[d],g=l[f],_=p.clone().add(g).multiplyScalar(.5),x=g.clone().sub(p),u=x.length();x.normalize();let v=x.clone().cross(_.clone().normalize()).normalize(),b=Ui*.0072;s(_,x,v,u/2-b,Ui*.00125,0,h)}l.forEach((d,f)=>{let p=d.clone().normalize(),g=new B(0,1,0).cross(p).normalize(),_=p.clone().cross(g);h&&f===(c.hero===1?1:0)||s(d,g,_,Ui*.0062,Ui*.0062,1,h)})}let r=new Je;r.setAttribute("position",new ue(Float32Array.from(n),3)),r.setAttribute("uv",new ue(Float32Array.from(t),2)),r.setAttribute("aK",new ue(Float32Array.from(e),2)),r.setIndex(i);let o=new Ee({side:re,depthWrite:!1,depthTest:!1,blending:Ci,blendSrc:Rs,blendDst:Ri,uniforms:{...Ce,uHero:{value:1},uOther:{value:1}},vertexShader:"attribute vec2 aK; varying vec2 vU, vK; void main(){ vU = uv; vK = aK; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0); }",fragmentShader:`
      varying vec2 vU, vK; uniform float uHero, uOther;
      void main(){
        float a;
        if (vK.x < 0.5) { a = smoothstep(1.0,0.25,abs(vU.y))*smoothstep(1.0,0.96,abs(vU.x))*0.36; }
        else { float d = length(vU); float w = fwidth(d)*1.1; a = (smoothstep(0.095+w,0.095,abs(d-0.74)))*0.95 + smoothstep(0.34,0.10,d)*0.75; }
        float k = mix(uOther*0.60, uHero, vK.y);
        gl_FragColor = vec4(vec3(0.86,0.60,0.25)*(1.0+0.35*vK.y), clamp(a*k,0.0,1.0));
      }`}),a=new Ot(r,o);return a.renderOrder=-97,a.frustumCulled=!1,a}function ud(n,t,e,i={},s=-96){let r=Math.tan(t*$r)*Ui*.95,o=new Ee({depthWrite:!1,depthTest:!1,blending:Ci,blendSrc:ls,blendDst:Ri,uniforms:{...Ce,...i},vertexShader:"varying vec2 vU; void main(){ vU = uv*2.0-1.0; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4((modelMatrix*vec4(position,1.0)).xyz,1.0); }",fragmentShader:`#define sq(x) ((x)*(x))
`+e}),a=new Ot(new Ln(2*r,2*r),o);return a.position.copy(n).multiplyScalar(Ui*.95),a.lookAt(0,0,0),a.renderOrder=s,a.frustumCulled=!1,a}function zx(){return ud(Kr(cd.az,cd.el),15,`
    varying vec2 vU; uniform sampler2D uNoise; uniform float uMoon, uLoop;
    void main(){
      vec2 p = vU*5.6; float d = length(p);
      float an = -0.62; vec2 q = mat2(cos(an),-sin(an),sin(an),cos(an))*p;
      float aa = fwidth(d);
      float disc = 1.0-smoothstep(1.0-aa,1.0+aa,d);
      // \uC0C1\uD604\uB2EC: \uC624\uB978\uCABD \uC808\uBC18\uC774 \uBC1D\uB2E4
      float term = q.x - 0.05*sqrt(max(0.0,1.0-q.y*q.y));
      float n = texture2D(uNoise, p*0.17+0.31).r, n2 = texture2D(uNoise, p*0.55+0.1).g;
      float lit = smoothstep(-0.05,0.10, term + (n2-0.5)*0.05);
      float mare = smoothstep(0.48,0.64,n)*0.26 + smoothstep(0.5,0.72,n2)*0.13;
      vec3 bright = vec3(0.98,0.80,0.50)*(0.98-mare)*(0.86+0.20*smoothstep(0.0,1.0,d));
      vec3 dark = vec3(0.022,0.040,0.105)*(1.0+0.8*(n-0.5));
      vec3 c = mix(dark, bright, lit)*disc;
      float rim = smoothstep(0.045,0.0,abs(d-0.985))*(1.0-lit)*0.20*disc;
      c += vec3(0.75,0.80,0.95)*rim;
      // \uD64D\uC6B4\uD0C1\uC6D4: \uB2EC \uB458\uB808\uB97C \uBB3C\uB4E4\uC5EC \uB2EC\uC744 \uB4DC\uB7EC\uB0B8\uB2E4
      float g = max(d-0.86,0.0);
      float side = 0.55+0.45*smoothstep(-1.2,1.0,q.x/max(d,0.4));
      float fall = 1.0-smoothstep(3.6,5.6,d);
      float halo = (exp(-g*1.6)*0.20 + exp(-g*0.55)*0.085)*side*fall;
      float ring = exp(-sq((d-2.55+(n-0.5)*0.5)/0.26))*0.018*fall;
      vec3 h = vec3(1.0,0.78,0.46)*halo + vec3(0.80,0.84,1.0)*ring;
      h *= 0.82+0.42*texture2D(uNoise, p*0.09+vec2(0.0,0.4)).r;
      gl_FragColor = vec4(c*uMoon + h*(1.0-disc)*uMoon, disc);
    }`,{uMoon:{value:1}},-95)}function hd(n,t,e){return ud(Kr(n.az,n.el),5.2,`
    varying vec2 vU; uniform float uLoop, uPow; uniform vec3 uTint; uniform float uSeed;
    void main(){
      float d = length(vU)*5.2;
      float an = atan(vU.y,vU.x);
      float tw = 0.90+0.10*sin(6.2831853*(uLoop*9.0+uSeed)) + 0.05*sin(6.2831853*(uLoop*23.0+uSeed*3.0));
      float core = exp(-sq(d/0.155))*2.2;
      float halo = exp(-d*2.3)*0.52 + exp(-d*0.95)*0.16;
      float rays = pow(abs(cos(an*2.0)),60.0)*exp(-d*1.25)*0.55 + pow(abs(sin(an*2.0)),90.0)*exp(-d*2.6)*0.30;
      float edge = 1.0-smoothstep(0.72,1.0,length(vU));
      vec3 c = vec3(1.0,0.97,0.90)*core + uTint*(halo+rays);
      gl_FragColor = vec4(c*tw*uPow*edge, 0.0);
    }`,{uPow:{value:1},uTint:{value:new $t(t)},uSeed:{value:e}},-96)}function dd(){let n=new ne,t=Ux(),e=Fx(),i=Bx(),s=zx(),r=hd(Dx,"#ffe2a8",.2),o=hd(Nx,"#cfe2ff",.7);return n.add(t,e,i,r,o,s),{group:n,moon:s,moonAt(a,c,l=1){s.position.copy(Kr(a,c)).multiplyScalar(Ui*.95),s.lookAt(0,0,0),s.scale.setScalar(l),s.updateMatrixWorld()},set({hero:a=1,other:c=1,moonPow:l=1,altairPow:h=1,vegaPow:d=1}){i.material.uniforms.uHero.value=a,i.material.uniforms.uOther.value=c,r.material.uniforms.uPow.value=h,o.material.uniforms.uPow.value=d,s.material.uniforms.uMoon.value=l}}}var cr=-4.6,kx=`
#define sq(x) ((x)*(x))
float cz(float z){ float D = -z; return 11.0*sin(D*0.036)*smoothstep(8.0,60.0,D) - 0.006*max(z,0.0)*max(z,0.0); }
float wz(float z){ float D = max(-z,0.0); return 7.4 + D*0.050 + max(z,0.0)*0.10; }
`,Zc=n=>{let t=-n,e=Bt((t-8)/52);return 11*Math.sin(t*.036)*e*e*(3-2*e)-.006*Math.max(n,0)**2},hl=n=>7.4+Math.max(-n,0)*.05+Math.max(n,0)*.1;function Gx(){let n=new Ln(1e3,1e3,1,1);n.rotateX(-Math.PI/2),n.translate(0,cr,0);let t=new Ee({uniforms:{...Ce,uPulse:{value:0},uShine:{value:1}},vertexShader:"varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`
      varying vec3 vP; uniform sampler2D uNoise, uFlow; uniform float uLoop, uPulse, uShine; uniform vec3 uHazeCol;
      ${kx}
      void main(){
        float z = vP.z, d = length(vP - cameraPosition);
        float far = smoothstep(30.0,170.0,d);
        float nb = texture2D(uNoise, vec2(z*0.016, vP.x*0.021)).r - 0.5;
        float nb2 = texture2D(uNoise, vec2(z*0.05 - uLoop, vP.x*0.06)).g - 0.5;
        float w = wz(z);
        float x = (vP.x - cz(z))/w + (nb*0.16 + nb2*0.05)*(1.0-far*0.6);
        float ax = abs(x);
        float river = 1.0 - smoothstep(0.80,1.04, ax);
        float s = -z*0.043;

        // \uBB3C\uACB0: \uB113\uC740 \uBD93\uC9C8 \uC704\uC5D0 \uAE08\uB2C8\xB7\uC740\uB2C8 \uC138\uD544
        vec3 f1 = texture2D(uFlow, vec2(s + uLoop*3.0, x*0.40+0.5)).rgb;
        vec3 f2 = texture2D(uFlow, vec2(s*1.9 + uLoop*5.0, x*0.71+0.13)).rgb;
        vec3 f3 = texture2D(uFlow, vec2(s*0.55 + uLoop*2.0, x*0.23+0.77)).rgb;
        float n1 = texture2D(uNoise, vec2(s*0.42 + uLoop, x*0.24+0.2)).r;
        float n2 = texture2D(uNoise, vec2(s*1.3 + uLoop*4.0, x*0.7)).g;
        float body = 1.0 - smoothstep(0.0,1.0,ax);
        float core = exp(-x*x*5.0);
        float back = smoothstep(-60.0,40.0,z);
        float dens = smoothstep(0.32,0.74, n1*0.7+n2*0.3);
        vec3 deep = vec3(0.014,0.040,0.130), azure = vec3(0.060,0.150,0.360), milk = vec3(0.46,0.50,0.52);
        vec3 r = mix(deep, azure, smoothstep(0.0,0.75,body)*(0.55+0.6*dens));
        r += milk*core*(0.10+0.24*dens)*uShine;
        r += vec3(0.30,0.46,0.82)*(f1.g*0.55+f3.g*0.55)*(0.25+body)*0.42;
        r += vec3(1.0,0.76,0.38)*f1.r*(0.18+0.75*body)*(0.40+0.6*dens)*(1.0-0.45*far);
        r += vec3(0.62,0.80,1.0)*f2.r*(0.10+0.42*body)*(1.0-0.6*far);
        float tw = texture2D(uNoise, vec2(vP.x*0.31 + uLoop*7.0, z*0.33 - uLoop*3.0)).a;
        r += vec3(1.0,0.94,0.80)*(pow(f1.b,1.2)*0.9 + pow(f2.b,1.2)*0.8)*(0.25+1.2*body)*(0.45+0.9*tw);
        r += vec3(1.0,0.80,0.45)*uPulse*core*0.35;

        // \uBB3C\uAC00\uC758 \uD770 \uD3EC\uB9D0 \uC120
        float shore = exp(-sq((ax-0.90-(n2-0.5)*0.10)/0.030)) + 0.6*exp(-sq((ax-0.80-(n1-0.5)*0.16)/0.018));
        r += vec3(0.62,0.74,0.92)*shore*0.30*(1.0-0.5*far);

        // \uAD6C\uB984\uBC14\uB2E4
        float c1 = texture2D(uNoise, vec2(vP.x*0.0065 + uLoop, z*0.030)).r;
        float c2 = texture2D(uNoise, vec2(vP.x*0.018 - uLoop, z*0.095)).g;
        float puff = c1*0.62 + c2*0.38;
        vec3 sea = mix(vec3(0.0048,0.0115,0.043), vec3(0.026,0.056,0.150), smoothstep(0.34,0.74,puff));
        float lit = exp(-max(ax-0.92,0.0)*w*0.20);
        sea += vec3(0.10,0.155,0.27)*lit*(0.15+0.95*puff);

        vec3 c = mix(sea, r, river);
        float az = atan(vP.x-cameraPosition.x, -(z-cameraPosition.z));
        vec3 hor = vec3(0.0225,0.0560,0.1450) + vec3(0.40,0.46,0.58)*0.26*exp(-sq(az/0.26));
        float hz = 1.0 - exp(-pow(d*0.0062,1.7));
        c = mix(c, hor, hz);
        gl_FragColor = vec4(c,1.0);
      }`});t.depthWrite=!1;let e=new Ot(n,t);return e.renderOrder=-80,e.frustumCulled=!1,e}function Vx(){let n=Ge(909),t=900,e=new Float32Array(t*3),i=new Float32Array(t*4);for(let a=0;a<t;a++){let c=n.range(-70,14),l=Zc(c)+n.gauss()*hl(c)*.5;e.set([l,n.range(0,1),c],a*3),i.set([n(),Math.floor(n.range(1,4)),Math.pow(n(),3)*1.6+.5,n()],a*4)}let s=new Je;s.setAttribute("position",new ue(e,3)),s.setAttribute("aM",new ue(i,4));let r=new Ee({transparent:!0,depthWrite:!1,blending:ui,uniforms:{...Ce,uMote:{value:1}},vertexShader:`
      attribute vec4 aM; varying vec3 vC; uniform float uLoop, uMote; uniform vec2 uRes;
      void main(){
        float life = fract(uLoop*aM.y + aM.x);
        vec3 q = position;
        q.y = ${cr.toFixed(2)} + 0.1 + life*(5.5 + 5.0*position.y);
        q.x += sin(6.2831*(life*1.5+aM.w))*0.7; q.z += life*3.0;
        vec4 v = viewMatrix*vec4(q,1.0);
        gl_Position = projectionMatrix*v;
        float a = smoothstep(0.0,0.12,life)*smoothstep(1.0,0.35,life);
        float s = aM.z*0.075*projectionMatrix[1][1]*uRes.y*0.5/max(-v.z,0.1);
        gl_PointSize = clamp(s, 1.5, 26.0*uRes.y/1080.0);
        float near = smoothstep(1.5,5.0,-v.z);
        float tw = 0.65+0.35*sin(6.2831*(uLoop*floor(6.0+aM.w*12.0)+aM.x));
        vC = mix(vec3(1.0,0.80,0.45), vec3(0.72,0.86,1.0), step(0.55,aM.w))*a*tw*near*uMote*min(1.0,s*0.4);
      }`,fragmentShader:"varying vec3 vC; void main(){ float d = length(gl_PointCoord*2.0-1.0); float a = smoothstep(1.0,0.0,d); gl_FragColor = vec4(vC*a*a*0.9,1.0); }"}),o=new Ts(s,r);return o.frustumCulled=!1,o.renderOrder=40,o}function fd(){let n=new ne,t=Gx(),e=Vx();return n.add(t,e),{group:n,water:t,motes:e}}var Un=1024,ds=512,Jc=2,Hx=3;function Wx(n,t,e,i,s,r,o,a,c){let l=Math.round(r*40),h=d=>{let f=c+s*d*r*st,p=i*Math.pow(1-d,.85)+i*.1;return[t+Math.cos(f)*p,e+Math.sin(f)*p*.9]};for(let d=0;d<l;d++){let f=d/l,p=(d+1.15)/l,[g,_]=h(f),[x,u]=h(Math.min(1,p));n.lineWidth=o*(.35+.95*Math.sin(Math.PI*Bt(f*.92+.1))),n.strokeStyle=`rgba(255,255,0,${a})`,n.beginPath(),n.moveTo(g,_),n.lineTo(x,u),n.stroke()}}function Xx(n,t,e,i,s,r,o){let a=(l,h)=>{n.beginPath();for(let p of t)n.moveTo(p.x+p.rx+h,p.y+l),n.ellipse(p.x,p.y+l,p.rx+h,p.ry+h,0,0,st);let d=t[0],f=t[t.length-1];n.moveTo(d.x,d.y+l),n.lineTo(f.x,f.y+l),n.lineTo(f.x+f.rx*.6,e+60),n.lineTo(d.x-d.rx*.6,e+60),n.closePath()},c=(l,h=1)=>`rgba(${Math.round(255*Bt(l))},0,0,${h})`;for(let l of t)n.beginPath(),n.ellipse(l.x,l.y,l.rx,l.ry,0,0,st),n.lineWidth=s*2*l.p,n.strokeStyle="rgba(255,255,0,1)",n.stroke();a(0,0),n.fillStyle=c(i),n.fill("nonzero"),n.save(),a(0,0),n.clip("nonzero");for(let l=1;l<=18;l++)a(l*l*.3+l*2,-l*.55),n.fillStyle=c(i*.1,.155),n.fill("nonzero");n.restore();for(let l of t)l.curl&&Wx(n,l.x+l.curl*l.rx*.1,l.y+l.ry*.04,l.rx*.52,l.curl,1.35,s*1.05,.95,l.curl>0?Math.PI*1.05:-Math.PI*.05)}function qx(n,t){let[e,i]=ti(Un,ds);i.lineCap="round";let s=ds*.8,r=Un/2,o=0;for(let l=0;l<t.rows;l++){let h=t.rows===1?1:l/(t.rows-1),d=Un*.405*et(t.top,1,Math.pow(h,.8)),f=et(t.h,t.h*.24,h)*ds,p=r+t.lean*(1-h)*Un*.1+n.range(-14,14),g=[],_=-1;for(;_<1;){let u=Math.pow(Math.max(0,1-Math.pow(Math.abs(_),2)),.75),v=d*(.085+.15*u)*n.range(.8,1.3)*et(1.18,.95,h),b=v*1.42/d,S=_+b*.5,T=Math.pow(Math.max(0,1-Math.pow(Math.abs(Math.min(1,S)),2)),.75);g.push({x:p+S*d,y:s-f*(.18+.82*T)+v*.72+n.range(-5,5),rx:v*1.1,ry:v*.92,p:n.range(.55,1.25),curl:0}),_+=b}let x=g.map((u,v)=>[u.rx,v]).sort((u,v)=>v[0]-u[0]);for(let[,u]of x.slice(0,2))n()<t.curl&&o<4&&(g[u].curl=n()<.5?-1:1,o++);Xx(i,g,s,et(.86,1,n()),2.5,n)}for(let l of[-1,1])for(let h=0;h<3;h++){let d=n.range(.13,.24)*Un*t.tail,f=s-26+h*15,p=r+l*Un*(.3+.035*h),g=i.createLinearGradient(p-l*d,0,p+l*d,0);g.addColorStop(0,"rgba(90,0,0,0)"),g.addColorStop(.4,"rgba(150,0,0,0.75)"),g.addColorStop(1,"rgba(210,0,0,0)"),i.fillStyle=g,i.beginPath(),i.ellipse(p,f,d,9-h*1.5,0,0,st),i.fill(),i.lineWidth=1.7,i.strokeStyle="rgba(255,255,0,0.55)",i.beginPath(),i.ellipse(p,f,d*.92,8-h*1.5,0,Math.PI*1.12,Math.PI*1.88),i.stroke()}i.globalCompositeOperation="destination-out";let a=s-t.h*ds*.42,c=i.createLinearGradient(0,a,0,s+30);c.addColorStop(0,"rgba(0,0,0,0)"),c.addColorStop(.55,"rgba(0,0,0,0.38)"),c.addColorStop(1,"rgba(0,0,0,1)"),i.fillStyle=c,i.fillRect(0,a,Un,ds);for(let l of[0,1]){let h=i.createLinearGradient(l?Un:0,0,l?Un*.9:Un*.1,0);h.addColorStop(0,"rgba(0,0,0,1)"),h.addColorStop(1,"rgba(0,0,0,0)"),i.fillStyle=h,i.fillRect(l?Un*.9:0,0,Un*.1,ds)}return e}function Yx(){let[n,t]=ti(Un*Jc,ds*Hx),e=Ge(314);return[{rows:4,h:.62,top:.46,lean:.4,curl:.9,tail:1},{rows:3,h:.44,top:.55,lean:-.7,curl:.8,tail:1.2},{rows:4,h:.7,top:.4,lean:-.2,curl:.8,tail:.9},{rows:2,h:.3,top:.62,lean:.8,curl:.7,tail:1.4},{rows:3,h:.54,top:.5,lean:.1,curl:1,tail:1},{rows:2,h:.22,top:.55,lean:-.8,curl:.35,tail:1.5}].forEach((s,r)=>t.drawImage(qx(e,s),r%Jc*Un,Math.floor(r/Jc)*ds)),n}function pd(n){let t=gi(Yx(),{aniso:4}),e=n.length,i=new os;i.instanceCount=e,i.setAttribute("position",new ue(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),i.setIndex([0,1,2,0,2,3]);let s=new _n(new Float32Array(e*4),4).setUsage(pi),r=new _n(new Float32Array(e*4),4).setUsage(pi),o=new _n(new Float32Array(e*3),3).setUsage(pi);i.setAttribute("iA",s),i.setAttribute("iB",r),i.setAttribute("iC",o);let a=new Ee({transparent:!0,depthWrite:!1,blending:Ci,blendSrc:ls,blendDst:Ri,uniforms:{...Ce,uTex:{value:t},uAll:{value:1}},vertexShader:`
      attribute vec4 iA, iB; attribute vec3 iC; varying vec2 vU; varying vec4 vB; varying float vG, vNear, vH; varying vec3 vP;
      void main(){
        vec2 q = position.xy;
        vec3 right = vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        vec3 up = normalize(mix(vec3(0.0,1.0,0.0), vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]), 0.35));
        vec3 w = iA.xyz + right*q.x*iA.w*0.5 + up*(q.y*0.5+0.24)*iA.w*0.5;
        vP = w;
        vec4 v = viewMatrix*vec4(w,1.0);
        gl_Position = projectionMatrix*v;
        vec2 uv = q*0.5+0.5; if (iB.y > 0.5) uv.x = 1.0-uv.x;
        float cx = mod(iB.x,2.0), cy = floor(iB.x/2.0);
        uv = clamp(uv, 0.004, 0.996);
        vU = vec2((uv.x+cx)/2.0, 1.0-(1.0-uv.y+cy)/3.0);
        vB = iB; vG = iC.x; vH = iC.z; vNear = smoothstep(iC.y, iC.y*2.6+0.01, -v.z);
      }`,fragmentShader:`
      varying vec2 vU; varying vec4 vB; varying float vG, vNear, vH; varying vec3 vP;
      uniform sampler2D uTex, uNoise; uniform float uAll; uniform vec3 uHazeCol;
      void main(){
        vec4 t = texture2D(uTex, vU);
        float a = t.a; if (a < 0.004) discard;
        vec2 k = t.rg/max(a,0.001);
        float n = texture2D(uNoise, vU*3.0).r-0.5;
        float s = clamp(k.r + n*0.25, 0.0, 1.0);
        vec3 lo = mix(vec3(0.0060,0.0140,0.0520), vec3(0.030,0.066,0.180), vB.w);
        vec3 hi = mix(vec3(0.030,0.060,0.150), vec3(0.50,0.57,0.66), vB.w);
        vec3 c = mix(lo, hi, s*s*(0.6+0.4*s));
        c *= vH > 0.0 ? mix(vec3(1.0), vec3(1.42,0.90,1.10), vH) : mix(vec3(1.0), vec3(0.62,1.16,1.00), -vH);
        c = mix(c, vec3(0.80,0.55,0.23)*(0.45+0.75*vB.w), clamp(k.g*vG,0.0,1.0));
        float d = length(vP-cameraPosition);
        c = mix(c, vec3(0.020,0.050,0.132), (1.0-exp(-pow(d*0.0080,1.5)))*0.85);
        float al = a*vB.z*vNear*uAll;
        gl_FragColor = vec4(c*al, al);
      }`}),c=new Ot(i,a);c.frustumCulled=!1,c.renderOrder=20;let l=n.map((p,g)=>g),h=new Float32Array(e),d=new B,f=new B;return{mesh:c,tex:t,update(p,g){g.getWorldDirection(d);let _=p/20,x=new Float32Array(e);for(let u=0;u<e;u++){let v=n[u];x[u]=v.x+(v.drift||0)*Math.sin(st*(_+(v.ph||0))),h[u]=f.set(x[u],v.y,v.z).sub(g.position).dot(d)}l.sort((u,v)=>h[v]-h[u]);for(let u=0;u<e;u++){let v=l[u],b=n[v];s.setXYZW(u,x[v],b.y+.06*(b.w||1)*.1*Math.sin(st*(_*2+(b.ph||0)*3)),b.z,b.w),r.setXYZW(u,b.k,b.flip?1:0,b.a??1,b.tone??.5),o.setXYZ(u,b.gold??.6,b.near??2.2,b.hue??0)}s.needsUpdate=r.needsUpdate=o.needsUpdate=!0}}}var Qr=4096,fs=640;function $c(n,t,e,i,s,r,o,a=1){n.beginPath();let c=56;for(let l=0;l<=c;l++){let h=l/c*2-1,d=Math.pow(1-Math.pow(Math.abs(h),1.75),1.22),f=.022*Math.sin(h*9+o)+.012*Math.sin(h*21+o*2.3),p=t+h*i*a+r*d*i*.35,g=e-s*(d*(a<1?1-(1-a)*.16:1)+f*(1-Math.abs(h)));l?n.lineTo(p,g):n.moveTo(p,g)}}function Zx(n,t,e,i,s,r,o,a){let c=[{cx:e,w:s*.62,h:r,b:0}];for(let l of[-1,1])for(let h=1;h<=3;h++)c.push({cx:e+l*s*(.24+.25*h)*t.range(.9,1.1),w:s*t.range(.34,.46)*(1-h*.07),h:r*(.8-h*.19)*t.range(.86,1.12),b:h});for(let l=0;l<3;l++)c.push({cx:e+t.range(-.42,.42)*s,w:s*t.range(.24,.36),h:r*t.range(.24,.44),b:4});c.sort((l,h)=>h.h-l.h);for(let l of c){let h=t.range(-.4,.4),d=t()*st,f=n.createLinearGradient(0,i-l.h,0,i);f.addColorStop(0,o[0]),f.addColorStop(.34,o[1]),f.addColorStop(.8,o[2]),f.addColorStop(1,o[2]),$c(n,l.cx,i,l.w,l.h,h,d),n.closePath(),n.fillStyle=f,n.fill(),n.save(),n.clip();for(let p=1;p<=4;p++)$c(n,l.cx,i+l.h*.05*p,l.w,l.h*(1-.02*p),h,d,1-.19*p),n.lineWidth=7,n.strokeStyle=`rgba(120,190,190,${.085-p*.012})`,n.stroke(),n.lineWidth=1.3,n.strokeStyle=`rgba(232,196,120,${a*(.3-p*.045)})`,n.stroke();n.restore(),$c(n,l.cx,i,l.w,l.h,h,d),n.lineWidth=2.6,n.strokeStyle=`rgba(238,200,122,${a})`,n.stroke()}}function Jx(n,t,e,i,s){let r=(a,c,l)=>{n.beginPath(),n.moveTo(t-c*.52,a-l),n.quadraticCurveTo(t,a-l*.8,t+c*.52,a-l),n.quadraticCurveTo(t+c*.66,a-l*.2,t+c*1.02,a-l*.16),n.quadraticCurveTo(t+c*.55,a+l*.1,t,a+l*.1),n.quadraticCurveTo(t-c*.55,a+l*.1,t-c*1.02,a-l*.16),n.quadraticCurveTo(t-c*.66,a-l*.2,t-c*.52,a-l),n.closePath(),n.fillStyle="#16264d",n.fill(),n.lineWidth=2.2,n.strokeStyle="rgba(240,204,128,0.95)",n.stroke(),n.lineWidth=.9,n.strokeStyle="rgba(240,204,128,0.40)";for(let h=-6;h<=6;h++)n.beginPath(),n.moveTo(t+h/6*c*.48,a-l*.93),n.quadraticCurveTo(t+h/6*c*.62,a-l*.32,t+h/6*c*.92,a-l*.03),n.stroke()},o=e;n.fillStyle="#22365f",n.fillRect(t-i*1,o-i*.16,i*2,i*.16),n.strokeStyle="rgba(240,204,128,0.6)",n.lineWidth=1.4,n.strokeRect(t-i*1,o-i*.16,i*2,i*.16),o-=i*.16;for(let a=0;a<s;a++){let c=i*(.84-a*.2),l=i*(.52-a*.12),h=n.createLinearGradient(0,o-l,0,o);h.addColorStop(0,"#c9793c"),h.addColorStop(1,"#ffd58c"),n.fillStyle=h,n.fillRect(t-c,o-l,c*2,l),n.fillStyle="#4a2130";let d=6-a;for(let f=0;f<=d;f++)n.fillRect(t-c+f/d*(c*2)-i*.022,o-l,i*.044,l);n.fillRect(t-c,o-l,c*2,l*.16),o-=l,r(o,c*1.12,i*(.46-a*.07)),o-=i*(.4-a*.07)}}function md(n,t){let[e,i]=ti(Qr,fs),s=Ge(n),r=fs+10;i.lineJoin="round";for(let a of t.peaks)Zx(i,s,a[0]*Qr,r,a[1]*Qr,a[2]*fs,t.pal,t.gold);for(let a of t.halls||[])Jx(i,a[0]*Qr,a[1]*fs,a[2],a[3]);i.globalCompositeOperation="destination-out";let o=i.createLinearGradient(0,fs*t.mist[0],0,fs*t.mist[1]);return o.addColorStop(0,"rgba(0,0,0,0)"),o.addColorStop(.5,"rgba(0,0,0,0.55)"),o.addColorStop(1,"rgba(0,0,0,1)"),i.fillStyle=o,i.fillRect(0,fs*t.mist[0],Qr,fs),gi(e,{aniso:4,colorSpace:Mn})}function gd(n,t,e,i,s,r){let o=new Gn(t,t,e,96,1,!0),a=new Ee({side:ln,transparent:!0,depthWrite:!1,uniforms:{...Ce,uTex:{value:n},uDim:{value:s}},vertexShader:"varying vec2 vU; varying vec3 vP; varying vec3 vD; void main(){ vU = uv; vD = position; vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`
      varying vec2 vU; varying vec3 vP; varying vec3 vD; uniform sampler2D uTex, uNoise; uniform float uDim, uLoop; uniform vec3 uHazeCol;
      void main(){
        float hz = length(vD.xz);
        float a = asin(clamp(vD.x/hz,-1.0,1.0));                      // -90\xB0..90\xB0, \uB4A4\uCABD\uC740 \uC800\uC808\uB85C \uAC70\uC6B8\uC0C1
        vec2 q = vec2(a/3.14159265+0.5, vU.y);
        vec4 t = texture2D(uTex, q);
        float n = texture2D(uNoise, vec2(q.x*6.0+uLoop, q.y*1.2)).r;
        float mist = smoothstep(0.02, 0.46, q.y + (n-0.5)*0.42);
        vec3 c = mix(vec3(0.030,0.066,0.165), t.rgb, 0.25+0.75*mist)*uDim;
        gl_FragColor = vec4(c, t.a*(0.30+0.70*mist));
      }`}),c=new Ot(o,a);return c.position.y=i+e/2,c.renderOrder=r,c.frustumCulled=!1,c}function xd(){let n=new ne,t=md(21,{pal:["#2f5a86","#1d3a68","#152a52"],gold:.42,mist:[.55,1],peaks:[[.05,.1,.6],[.17,.11,.78],[.285,.115,.92],[.385,.085,.66],[.605,.085,.6],[.7,.11,.84],[.82,.12,.74],[.94,.1,.62]]}),e=md(48,{pal:["#3f8a86","#20506a","#142c50"],gold:.72,mist:[.5,.99],peaks:[[.02,.1,.62],[.125,.1,.8],[.235,.095,.58],[.335,.07,.4],[.598,.05,.235],[.665,.075,.44],[.775,.1,.68],[.885,.11,.84],[.985,.09,.6]],halls:[[.598,.735,50,2],[.624,.775,34,1],[.576,.785,30,1]]});return n.add(gd(t,250,62,-9,.8,-78),gd(e,185,40,-7.5,.92,-77)),n}var Cn=class{constructor(t){this.attrs=t,this.data={};for(let e in t)this.data[e]=[];this.index=[]}get count(){return this.data.position.length/3}vert(t){for(let e in this.attrs){let i=t[e],s=this.attrs[e];if(s===1)this.data[e].push(i??0);else for(let r=0;r<s;r++)this.data[e].push(i?i[r]:0)}return this.count-1}tri(t,e,i){this.index.push(t,e,i)}quad(t,e,i,s){this.index.push(t,e,i,t,i,s)}add(t,e,i){let s=t.attributes.position,r=t.attributes.normal,o=t.attributes.uv,a=t.attributes.color,c=this.count,l=new B,h=new B;for(let d=0;d<s.count;d++){l.fromBufferAttribute(s,d),h.fromBufferAttribute(r,d),e&&(l.applyMatrix4(e),h.transformDirection(e));let f={position:[l.x,l.y,l.z],normal:[h.x,h.y,h.z],uv:o?[o.getX(d),o.getY(d)]:[0,0]};a&&(f.color=[a.getX(d),a.getY(d),a.getZ(d)]);let p=typeof i=="function"?i(f):i;this.vert({...f,...p})}if(t.index)for(let d=0;d<t.index.count;d++)this.index.push(c+t.index.getX(d));else for(let d=0;d<s.count;d++)this.index.push(c+d);return this}build(){let t=new Je;for(let e in this.attrs)t.setAttribute(e,new ue(Float32Array.from(this.data[e]),this.attrs[e]));return t.setIndex(this.index),t}},cn=class{constructor(t,e,{wrapU:i=!1,flip:s=!1}={}){this.nu=t,this.nv=e,this.wrapU=i,this.flip=s?-1:1;let r=t*e;this.P=new Float32Array(r*3),this.N=new Float32Array(r*3);let o=new Float32Array(r*2),a=[];for(let c=0;c<e;c++)for(let l=0;l<t;l++)if(o[(c*t+l)*2]=l/(t-1),o[(c*t+l)*2+1]=c/(e-1),l<t-1&&c<e-1){let h=c*t+l,d=h+1,f=h+t,p=f+1;s?a.push(h,d,f,d,p,f):a.push(h,f,d,d,f,p)}this.geo=new Je,this.geo.setAttribute("position",new ue(this.P,3).setUsage(pi)),this.geo.setAttribute("normal",new ue(this.N,3).setUsage(pi)),this.geo.setAttribute("uv",new ue(o,2)),this.geo.setIndex(a),this.tmp=[0,0,0]}update(t){let{nu:e,nv:i,P:s,N:r,wrapU:o,flip:a,tmp:c}=this;for(let l=0,h=0;l<i;l++)for(let d=0;d<e;d++,h+=3)t(d/(e-1),l/(i-1),c,d,l),s[h]=c[0],s[h+1]=c[1],s[h+2]=c[2];for(let l=0;l<i;l++)for(let h=0;h<e;h++){let d=o?h===0?e-2:h-1:Math.max(0,h-1),f=o?h===e-1?1:h+1:Math.min(e-1,h+1),p=Math.max(0,l-1),g=Math.min(i-1,l+1),_=(l*e+d)*3,x=(l*e+f)*3,u=(p*e+h)*3,v=(g*e+h)*3,b=s[x]-s[_],S=s[x+1]-s[_+1],T=s[x+2]-s[_+2],y=s[v]-s[u],m=s[v+1]-s[u+1],M=s[v+2]-s[u+2],E=m*T-M*S,C=M*b-y*T,D=y*S-m*b,U=Math.sqrt(E*E+C*C+D*D)||1,I=(l*e+h)*3;r[I]=E/U*a,r[I+1]=C/U*a,r[I+2]=D/U*a}this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.normal.needsUpdate=!0}};var jr=(n,t,e)=>Math.sqrt(n*n+t*t+e*e),Ls=(n,t,e,i,s,r,o)=>jr(n-i,t-s,e-r)-o;function Ve(n,t,e,i,s,r,o,a,c){let l=n-i,h=t-s,d=e-r,f=jr(l/o,h/a,d/c),p=jr(l/(o*o),h/(a*a),d/(c*c));return p<1e-9?-Math.min(o,a,c):f*(f-1)/p}function $e(n,t,e,i,s,r,o,a,c,l,h=l){let d=n-i,f=t-s,p=e-r,g=o-i,_=a-s,x=c-r,u=(d*g+f*_+p*x)/(g*g+_*_+x*x);return u=u<0?0:u>1?1:u,jr(d-g*u,f-_*u,p-x*u)-(l+(h-l)*u)}function ae(n,t,e){let i=Math.max(e-Math.abs(n-t),0)/e;return Math.min(n,t)-i*i*e*.25}var ei=(n,t,e)=>-ae(-n,-t,e);function Xn(n,t,e,i,s){let r=Math.ceil((e[0]-t[0])/i)+1,o=Math.ceil((e[1]-t[1])/i)+1,a=Math.ceil((e[2]-t[2])/i)+1,c=new Float32Array(r*o*a),l=(y,m,M)=>y+r*(m+o*M);for(let y=0,m=0;y<a;y++){let M=t[2]+y*i;for(let E=0;E<o;E++){let C=t[1]+E*i;for(let D=0;D<r;D++,m++)c[m]=n(t[0]+D*i,C,M)}}let h=new Int32Array(r*o*a).fill(-1),d=[],f=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],p=new Float32Array(8);for(let y=0;y<a-1;y++)for(let m=0;m<o-1;m++)for(let M=0;M<r-1;M++){let E=0;for(let F=0;F<8;F++)p[F]=c[l(M+(F&1),m+(F>>1&1),y+(F>>2&1))],p[F]<0&&(E|=1<<F);if(E===0||E===255)continue;let C=0,D=0,U=0,I=0;for(let[F,k]of f){let G=p[F],V=p[k];if(G<0==V<0)continue;let H=G/(G-V);C+=(F&1)+((k&1)-(F&1))*H,D+=(F>>1&1)+((k>>1&1)-(F>>1&1))*H,U+=(F>>2&1)+((k>>2&1)-(F>>2&1))*H,I++}h[l(M,m,y)]=d.length/3,d.push(t[0]+(M+C/I)*i,t[1]+(m+D/I)*i,t[2]+(y+U/I)*i)}let g=[],_=(y,m,M,E,C)=>{y<0||m<0||M<0||E<0||(C?g.push(y,M,m,y,E,M):g.push(y,m,M,y,M,E))};for(let y=1;y<a-1;y++)for(let m=1;m<o-1;m++)for(let M=1;M<r-1;M++){let E=c[l(M,m,y)]<0;E!==c[l(M+1,m,y)]<0&&_(h[l(M,m-1,y-1)],h[l(M,m,y-1)],h[l(M,m,y)],h[l(M,m-1,y)],!E),E!==c[l(M,m+1,y)]<0&&_(h[l(M-1,m,y-1)],h[l(M-1,m,y)],h[l(M,m,y)],h[l(M,m,y-1)],!E),E!==c[l(M,m,y+1)]<0&&_(h[l(M-1,m-1,y)],h[l(M,m-1,y)],h[l(M,m,y)],h[l(M-1,m,y)],!E)}let x=d.length/3,u=Float32Array.from(d),v=new Float32Array(x*3),b=new Float32Array(x*3),S=i*.35;for(let y=0;y<x;y++){let m=u[y*3],M=u[y*3+1],E=u[y*3+2],C=0,D=0,U=0;for(let F=0;F<2;F++){C=n(m+S,M,E)-n(m-S,M,E),D=n(m,M+S,E)-n(m,M-S,E),U=n(m,M,E+S)-n(m,M,E-S);let k=jr(C,D,U)||1;if(C/=k,D/=k,U/=k,F===0){let G=Math.max(-i,Math.min(i,n(m,M,E)));m-=C*G,M-=D*G,E-=U*G}}u[y*3]=m,u[y*3+1]=M,u[y*3+2]=E,v[y*3]=C,v[y*3+1]=D,v[y*3+2]=U;let I=s?s(m,M,E,C,D,U):[1,1,1];b[y*3]=I[0],b[y*3+1]=I[1],b[y*3+2]=I[2]}let T=new Je;return T.setAttribute("position",new ue(u,3)),T.setAttribute("normal",new ue(v,3)),T.setAttribute("color",new ue(b,3)),T.setIndex(g),T}var Kc={gam:"#0f1839",jjok:"#1b3163",byeok:"#3f73ab",ok:"#a9d6cc",so:"#f1e6cf",baek:"#fdf8ec",songhwa:"#f4d272",chija:"#eaa93c",dahong:"#d1303a",jaju:"#6e2048",yeonji:"#e0647a",seokrok:"#3f927c",seokcheong:"#2d6296",meok:"#11142a",geum:"#efca7c",eun:"#d3e0f0",hwangto:"#b57b3c",juhong:"#c8402b"},Pe=n=>{let t=new $t(n);return[t.r,t.g,t.b]};var hn=(n,t,e)=>[n[0]+(t[0]-n[0])*e,n[1]+(t[1]-n[1])*e,n[2]+(t[2]-n[2])*e],to=(n,t)=>[n[0]*t,n[1]*t,n[2]*t];var $x="#0b0d22",le=(n=0,t=0,e=0)=>new B(n,t,e);function _d(n){let t=n.length-1,e=n[0].length,i=new Array(e);return s=>{let r=Bt(s)*t,o=Math.min(t-1,Math.floor(r)),a=r-o,c=a*a,l=c*a,h=n[Math.max(0,o-1)],d=n[o],f=n[o+1],p=n[Math.min(t,o+2)];for(let g=0;g<e;g++)i[g]=.5*(2*d[g]+(f[g]-h[g])*a+(2*h[g]-5*d[g]+4*f[g]-p[g])*c+(3*d[g]-h[g]-3*f[g]+p[g])*l);return i}}function _e(n,t,e={}){let i=new ne,s=new Ot(n,t);if(s.frustumCulled=!1,i.add(s),e){let r=new Ot(n,cl({color:e.color??$x,width:e.width??.0065,minPx:e.minPx??.6,maxPx:e.maxPx??3.4}));r.frustumCulled=!1,i.add(r)}return i}var ul=null;function th(){if(ul)return ul;let[n,t]=ti(1024,256);t.fillStyle="#000",t.fillRect(0,0,1024,256),t.strokeStyle="#fff",t.fillStyle="#fff",t.lineCap="round",t.lineJoin="round",t.fillRect(0,10,1024,7),t.fillRect(0,24,1024,2.5),t.fillRect(0,239,1024,7),t.fillRect(0,229,1024,2.5);let e=(s,r,o)=>{for(let a=0;a<8;a++){let c=a/8*st;t.beginPath(),t.ellipse(s+Math.cos(c)*o*.62,r+Math.sin(c)*o*.62,o*.36,o*.21,c,0,st),t.fill()}t.fillStyle="#000",t.beginPath(),t.arc(s,r,o*.27,0,st),t.fill(),t.fillStyle="#fff",t.beginPath(),t.arc(s,r,o*.17,0,st),t.fill()},i=(s,r,o,a)=>{t.save(),t.translate(s,r),t.rotate(o),t.beginPath(),t.moveTo(0,0),t.quadraticCurveTo(a*.5,-a*.42,a,0),t.quadraticCurveTo(a*.5,a*.42,0,0),t.fill(),t.restore()};for(let s=0;s<4;s++){let r=128+s*256,o=s%2?1:-1;t.lineWidth=6,t.beginPath();for(let a=0;a<=40;a++){let c=a/40,l=r-128+c*256,h=128+o*44*Math.sin(c*st);a?t.lineTo(l,h):t.moveTo(l,h)}t.stroke(),e(r,128,56);for(let a of[-1,1]){let c=r+a*92,l=128+a*o*40;i(c,l,a*o*1+(a<0?Math.PI:0),40),i(c,l,-a*o*1.3+(a<0?Math.PI:0),36),t.lineWidth=5,t.beginPath(),t.arc(r+a*104,128-a*o*44,17,.4,5.2),t.stroke()}}return ul=gi(n,{repeat:!0,aniso:8}),ul}var eh=`
  uniform sampler2D uGold;
  vec3 gilt(vec3 alb, float m, vec3 N, vec3 V, inout vec3 emi){
    float g = pow(clamp(dot(reflect(-V,N), uKeyDir)*0.5+0.5,0.0,1.0), 5.0);
    emi += vec3(0.95,0.62,0.22)*m*(0.10+0.75*g);
    return mix(alb, vec3(0.86,0.58,0.22), m);
  }`,fl=`
  float neck(vec2 uv){
    float a = abs(fract(uv.x + 0.5) - 0.5)*6.2831853;
    float c = a < 0.36 ? mix(0.475, 0.330, a/0.36) : a < 0.80 ? mix(0.330, 0.172, (a - 0.36)/0.44) : a < 1.45 ? mix(0.172, 0.085, (a - 0.80)/0.65) : mix(0.085, 0.055, clamp((a - 1.45)/0.75, 0.0, 1.0));
    return smoothstep(0.004, -0.004, uv.y - c);
  }`;function pl(n,t=2.3){let e=_d(n);return(i,s,r=0,o=[0,0,0])=>{let[a,c,l,h]=e(s),d=Math.cos(i),f=Math.sin(i),p=Math.pow(Math.pow(Math.abs(f),t)+Math.pow(Math.abs(d),t),-1/t);return o[0]=f*p*(c+r),o[1]=a,o[2]=h+d*p*(l+r),o}}function Bi(n,t,e,i,s=.006,r=40,o=null,a=0){let c=_d(t),l=new cn(5,r,{}),h=[0,0,0],d=[0,0,0],f=[0,0,0],p=le(),g=le(),_=le(),x=le(),u=le(),v=le();return l.update((b,S,T)=>{let[m,M]=c(S);n(m,M,i,f),_.set(...f),[m,M]=c(Math.min(1,S+.004)),n(m,M,i,h),[m,M]=c(Math.max(0,S-.004)),n(m,M,i,d),x.set(h[0]-d[0],h[1]-d[1],h[2]-d[2]).normalize(),[m,M]=c(S),u.set(Math.sin(m),.12,Math.cos(m)).normalize(),v.crossVectors(u,x).normalize(),u.crossVectors(x,v).normalize();let E=(b-.5)*2,C=(o?o(S):1)*e,D=s*(1-E*E*E*E),U=E+a;T[0]=_.x+v.x*U*C*.5+u.x*D,T[1]=_.y+v.y*U*C*.5+u.y*D,T[2]=_.z+v.z*U*C*.5+u.z*D}),l.geo}var Ds=le(),vd=le();function no(n,t,e,i,s,r,o){Ds.copy(t).sub(n);let a=Ds.length()||1e-4,c=Math.min(a,(e+i)*.998);Ds.multiplyScalar(1/a),o.copy(n).addScaledVector(Ds,c);let l=(e*e-i*i+c*c)/(2*c),h=Math.sqrt(Math.max(0,e*e-l*l));vd.copy(s).addScaledVector(Ds,-s.dot(Ds)).normalize(),r.copy(n).addScaledVector(Ds,l).addScaledVector(vd,h)}var hr=class{constructor({color:t,cuff:e,r0:i=.072,r1:s=.046,sag:r=.08,cuffAt:o=.87,line:a={},fold:c=1,open:l=0}){this.sheet=new cn(29,44,{wrapU:!0}),this.o={r0:i,r1:s,sag:r,fold:c,open:l},this.mat=Yt({color:"#ffffff",side:re,rim:.55,uniforms:{uA:{value:le(...Pe(t))},uB:{value:le(...Pe(e??t))},uCut:{value:o}},fragHead:"uniform vec3 uA, uB; uniform float uCut;",frag:`
        float ce = smoothstep(uCut-0.004,uCut+0.004,vUv.y);
        alb = mix(uA, uB, ce);
        alb *= 1.0 - 0.45*exp(-sq((vUv.y-uCut)/0.006));
        if (!gl_FrontFacing) alb *= 0.30;
        ao = mix(0.62,1.0,smoothstep(0.0,0.16,vUv.y));
        float w = sin(vUv.y*34.0 + sin(vUv.x*6.2831)*2.2); alb *= 1.0 - 0.10*smoothstep(0.55,1.0,w)*smoothstep(0.25,0.55,vUv.y)*(1.0-ce);`}),this.group=_e(this.sheet.geo,this.mat,a),this.C=le(),this.T=le(),this.D=le(),this.B=le()}update(t,e,i,s){let{r0:r,r1:o,sag:a,fold:c,open:l}=this.o,h=this.C,d=this.T,f=this.D,p=this.B,g=.16,_=(t.x+i.x)/2,x=(t.y+i.y)/2,u=(t.z+i.z)/2,v=[[t.x*.3,t.y+.006,t.z],[t.x,t.y,t.z],[et(e.x,_,g),et(e.y,x,g),et(e.z,u,g)],[i.x,i.y,i.z]],b=[0,.17,.6,1],S=(M,E)=>{let C=M<b[1]?0:M<b[2]?1:2,D=b[C+1]-b[C],U=(M-b[C])/D,I=U*U,F=I*U,k=G=>G===0?(v[1][E]-v[0][E])/(b[1]-b[0]):G===3?(v[3][E]-v[2][E])/(b[3]-b[2]):.5*((v[G][E]-v[G-1][E])/(b[G]-b[G-1])+(v[G+1][E]-v[G][E])/(b[G+1]-b[G]));return(2*F-3*I+1)*v[C][E]+(F-2*I+U)*D*k(C)+(-2*F+3*I)*v[C+1][E]+(F-I)*D*k(C+1)},T=-1,y=0,m=0;this.sheet.update((M,E,C,D,U)=>{if(U!==T){T=U;let z=Math.min(1,E/.955),P=Math.max(0,z-.01),J=Math.min(1,z+.01);h.set(S(z,0),S(z,1),S(z,2)),d.set(S(J,0)-S(P,0),S(J,1)-S(P,1),S(J,2)-S(P,2)).normalize(),f.copy(s),f.z-=.42,f.x+=.2*Math.sign(t.x),f.addScaledVector(d,-f.dot(d)).normalize(),p.crossVectors(d,f).normalize();let Q=E>.955?(E-.955)/.045:0;y=et(r,o,Math.pow(z,.9))*(1-.55*Q),m=(a*Math.pow(Math.sin(Math.PI*Bt((z-.1)*1.03+.03)),1.15)+l*z*z)*(1-.55*Q),Q&&h.addScaledVector(d,-.03*Q)}let I=M*st,F=Math.cos(I),k=Math.sin(I),G=1+c*.035*Math.sin(E*17+I*2)*Math.sin(E*Math.PI),V=k>0?k*(y+m):k*y,H=1-.34*Math.max(0,k)*(m/(m+y));C[0]=h.x+p.x*F*y*H*G+f.x*V*G,C[1]=h.y+p.y*F*y*H*G+f.y*V*G,C[2]=h.z+p.z*F*y*H*G+f.z*V*G})}};function ml(){return Xn((t,e,i)=>{let s=Ve(t,e,i,0,0,.034,.025,.0125,.036);s=ae(s,$e(t,e,i,0,0,-.05,0,0,.02,.0165,.017),.02);let r=[-.0185,-.0065,.0058,.017],o=[.096,.107,.104,.09];for(let a=0;a<4;a++)s=ae(s,$e(t,e,i,r[a],.001,.058,r[a]*1.06,-.01,o[a],.0078,.0062),.0055);return s=ae(s,$e(t,e,i,.021,-.002,.018,.034,-.01,.06,.0092,.007),.012),s},[-.045,-.03,-.07],[.055,.03,.122],.0052)}var Qc="#fbe4d1",jc="#efcba8",Oi=768,dl=512,eo=.23,yd=.29,Md=-.155,Ke=(n,t)=>[(n/eo+.5)*Oi,(1-(t-Md)/yd)*Oi];function Fi(n,t,e,i,s,r){let[o,a,c,l]=t.map(([g,_])=>Ke(g,_)),h=40,d=g=>{let _=1-g;return[_*_*_*o[0]+3*_*_*g*a[0]+3*_*g*g*c[0]+g*g*g*l[0],_*_*_*o[1]+3*_*_*g*a[1]+3*_*g*g*c[1]+g*g*g*l[1]]};n.fillStyle=r;let f=[],p=[];for(let g=0;g<=h;g++){let _=g/h,[x,u]=d(_),[v,b]=d(Math.min(1,_+.01)),[S,T]=d(Math.max(0,_-.01)),y=v-S,m=b-T,M=Math.hypot(y,m)||1,E=(_<.5?et(e,i,pt(0,.5,_)):et(i,s,pt(.5,1,_)))*.5*(Oi/768);f.push([x-m/M*E,u+y/M*E]),p.push([x+m/M*E,u-y/M*E])}n.beginPath(),f.forEach((g,_)=>_?n.lineTo(...g):n.moveTo(...g)),p.reverse().forEach(g=>n.lineTo(...g)),n.closePath(),n.fill()}function Kx(n,t,e){let i=t==="f";n.fillStyle=i?Qc:jc,n.fillRect(0,0,Oi,Oi);let s="#17111f",r=i?.0372:.0385,o=i?-.0085:-.0045,a=i?.0218:.0205;for(let x of[-1,1]){let[u,v]=Ke(x*(i?.049:.051),-.049),b=(i?.03:.027)/eo*Oi,S=n.createRadialGradient(u,v,0,u,v,b),T=(i?.5:.24)*(.8+.5*(e.blush??0));S.addColorStop(0,`rgba(222,84,84,${T})`),S.addColorStop(.55,`rgba(226,96,92,${T*.5})`),S.addColorStop(1,"rgba(230,110,100,0)"),n.fillStyle=S,n.beginPath(),n.arc(u,v,b,0,st),n.fill()}let c=e.open,l=e.smile??0,h=e.sad??0;for(let x of[-1,1]){let u=S=>x*S,v=o+(i?.0305:.0275)+l*.003,b=h*.0055;if(i?Fi(n,[[u(r-.019),v-.0035+b],[u(r-.006),v+.005+b*.4],[u(r+.01),v+.0048],[u(r+.0235),v-.006-h*.002]],2.5,6.4,1.2,"rgba(30,22,34,0.88)"):Fi(n,[[u(r-.0215),v-.002+b],[u(r-.006),v+.0048+b*.4],[u(r+.01),v+.0058],[u(r+.0255),v-.0035-h*.002]],5,12.5,2.2,"rgba(24,18,28,0.94)"),c>.12){let S=(i?.0102:.0084)*c,T=0,y=[u(r-a),o-.0012],m=[u(r+a),o+.0026-h*.0016],M=[u(r-a*.45),o+S*1.42-T],E=[u(r+a*.42),o+S*1.55-T],C=[u(r-a*.42),o-S*(.86-l*.45)],D=[u(r+a*.48),o-S*(.8-l*.45)];n.save(),n.beginPath(),n.moveTo(...Ke(...y)),n.bezierCurveTo(...Ke(...M),...Ke(...E),...Ke(...m)),n.bezierCurveTo(...Ke(...D),...Ke(...C),...Ke(...y)),n.closePath(),n.fillStyle="#fbf3e6",n.fill(),n.clip();let U=u(r)+(e.gx??0)*.0058,I=o+.0012+(e.gy??0)*.0038,F=i?.0108:.0092,[k,G]=Ke(U,I),V=F/eo*Oi,H=n.createRadialGradient(k,G+V*.3,V*.1,k,G,V);if(H.addColorStop(0,"#5a3524"),H.addColorStop(.55,"#2c1814"),H.addColorStop(1,"#120b12"),n.fillStyle=H,n.beginPath(),n.arc(k,G,V,0,st),n.fill(),n.fillStyle="#0a0710",n.beginPath(),n.arc(k,G,V*.48,0,st),n.fill(),n.fillStyle="rgba(255,252,240,0.96)",n.beginPath(),n.arc(k+V*.34,G-V*.4,V*.24,0,st),n.fill(),n.fillStyle="rgba(200,220,255,0.60)",n.beginPath(),n.arc(k-V*.36,G+V*.36,V*.15,0,st),n.fill(),Fi(n,[[y[0],y[1]+.001],[M[0],M[1]-.001],[E[0],E[1]-.001],[m[0],m[1]]],6,12,5,"rgba(40,24,40,0.38)"),n.restore(),Fi(n,[[y[0]-x*.001,y[1]-4e-4],M,E,[m[0]+x*(i?.005:.0026),m[1]+(i?.0022:8e-4)]],3.4,i?9:7.6,1.6,s),Fi(n,[[u(r+a*.95),o+.001],[u(r+a*.4),D[1]-4e-4],[u(r-a*.2),C[1]-4e-4],[u(r-a*.6),C[1]+.001]],2.4,2.4,.8,"rgba(70,36,44,0.70)"),i&&Fi(n,[[u(r-a*.75),o+S*1.25+.0052],[u(r-a*.2),o+S*1.9+.0056],[u(r+a*.5),o+S*1.9+.005],[u(r+a*1.05),o+.0085]],.8,2,.8,"rgba(120,62,62,0.50)"),i){let[z,P]=Ke(u(r+a*1.05),o+.004),J=.012/eo*Oi,Q=n.createRadialGradient(z,P,0,z,P,J);Q.addColorStop(0,"rgba(206,64,70,0.34)"),Q.addColorStop(1,"rgba(206,64,70,0)"),n.fillStyle=Q,n.beginPath(),n.arc(z,P,J,0,st),n.fill()}}else{let S=et(-1,1,l),T=.0072;if(Fi(n,[[u(r-a),o-.001-S*.0028],[u(r-a*.4),o-.001+S*T],[u(r+a*.4),o-.001+S*T*1.05],[u(r+a*1.12),o-.0015-S*.0036]],3,i?7.8:7.4,2.2,s),i)for(let y of[.8,1.02])Fi(n,[[u(r+a*y),o-.0012-S*.0018],[u(r+a*(y+.1)),o-.0028],[u(r+a*(y+.18)),o-.004],[u(r+a*(y+.26)),o-.0046]],2.6,2,.6,s)}if(e.tear){let[S,T]=Ke(u(r+.004),o-.0125-.026*e.tear);n.fillStyle="rgba(235,246,255,0.92)",n.beginPath(),n.ellipse(S,T,5.2,8.4,0,0,st),n.fill(),n.fillStyle="rgba(255,255,255,1)",n.beginPath(),n.arc(S-1.5,T-2.5,1.9,0,st),n.fill()}}Fi(n,[[-.0082,-.0405],[-.0042,-.0442],[.0042,-.0442],[.0082,-.0405]],1,3.4,1,"rgba(158,86,66,0.55)");let d=i?-.0725:-.0755,f=(i?.0145:.018)*(1+l*.2),p=l*.0042-h*.0022,g=i?"#c5303a":"#b5605a",_=i?"#d4464c":"#c0746a";n.fillStyle=g,n.beginPath(),n.moveTo(...Ke(-f,d+p)),n.quadraticCurveTo(...Ke(-f*.45,d+.0062),...Ke(0,d+.0036)),n.quadraticCurveTo(...Ke(f*.45,d+.0062),...Ke(f,d+p)),n.quadraticCurveTo(...Ke(0,d-.0022-l*.0025),...Ke(-f,d+p)),n.fill(),n.fillStyle=_,n.beginPath(),n.moveTo(...Ke(-f*.86,d+p*.7)),n.quadraticCurveTo(...Ke(0,d-.0022-l*.0025),...Ke(f*.86,d+p*.7)),n.quadraticCurveTo(...Ke(0,d-.015-l*.001),...Ke(-f*.86,d+p*.7)),n.fill(),Fi(n,[[-f*1.08,d+p*1.1],[-f*.4,d-4e-4-l*.002],[f*.4,d-4e-4-l*.002],[f*1.08,d+p*1.1]],2,3,2,"rgba(92,20,30,0.85)"),n.fillStyle="rgba(255,214,206,0.50)";{let[x,u]=Ke(.003,d-.006);n.beginPath(),n.ellipse(x,u,7,2.2,0,0,st),n.fill()}}function gl(n){let t=n==="f",e=new ne,i=t?.0905:.0965,s=t?.0775:.0815,r=(u,v,b)=>{let S=Ve(u,v,b,0,.03,-.014,.098,.106,.108);return S=ae(S,Ve(u,v,b,0,-.038,.014,s,i,.084),.05),S=ae(S,Ls(Math.abs(u),v,b,.034,-.044,.048,t?.041:.039),.04),S=ae(S,Ls(u,v,b,0,t?-.1055:-.113,.052,t?.0225:.028),.05),S},o=(u,v,b)=>{let S=r(u,v,b);return S=ei(S,-Ls(Math.abs(u),v,b,.04,-.003,.124,.0265),.035),S=ae(S,$e(u,v,b,0,.006,.09,0,-.0345,t?.109:.1115,.0058,t?.0086:.0104),.022),S=ae(S,Ls(Math.abs(u),v,b,.0085,-.038,.0985,.0058),.012),S=ae(S,Ve(u,v,b,0,t?-.0745:-.0775,.0875,.017,.0115,.01),.02),S=ae(S,Ve(Math.abs(u),v,b,.0965,-.022,-.01,.0095,.029,.018),.012),S=ae(S,$e(u,v,b,0,-.08,-.02,0,-.19,-.029,t?.04:.048,t?.036:.043),.035),S},a=Pe(t?Qc:jc),c=Pe(t?"#f0b49c":"#dc9a76"),l=Xn(o,[-.12,-.235,-.135],[.12,.148,.135],.0076,(u,v,b,S,T)=>{let y=Bt((-v-.11)*16)*Bt((.075-b)*12+.2),m=Bt((Math.abs(u)-.092)*60)*.5;return to(hn(a,c,Bt(y*.55+m)),1-y*.36)}),[h,d]=ti(dl,dl);d.scale(dl/Oi,dl/Oi);let f=gi(h,{colorSpace:Mn,aniso:8}),p=Yt({vcol:!0,rim:.34,wash:.32,uniforms:{uFace:{value:f}},vertHead:"varying vec3 vS;",vert:"vS = mat3(modelMatrix) * vec3(p.x, (p.y + 0.020) * 0.55, p.z + 0.030);",fragHead:"uniform sampler2D uFace; varying vec3 vS;",frag:`
      vec2 q = vec2(vO.x/${eo.toFixed(3)}+0.5, (vO.y-(${Md.toFixed(3)}))/${yd.toFixed(3)});
      vec2 e2 = (q-vec2(0.5,0.53))/vec2(0.40,0.46);
      float fa = smoothstep(1.0,0.82,length(e2))*smoothstep(0.012,0.040,vO.z);
      N = normalize(mix(N, normalize(vS), 0.62*fa));                        // \uC5BC\uAD74 \uC74C\uC601\uC740 \uB465\uAE00\uAC8C \uB205\uC5EC \uCF54 \uBC11\uC774 \uC5BC\uB8E9\uC9C0\uC9C0 \uC54A\uAC8C \uD55C\uB2E4
      alb = mix(alb, texture2D(uFace, q).rgb*mix(vec3(1.0),vC/vec3(${(t?Pe(Qc):Pe(jc)).map(u=>u.toFixed(4)).join()}),0.6), fa);`});e.add(_e(l,p,{width:.0042,color:"#2a1420",maxPx:2.6}));let g=(u,v,b,S)=>Yt({color:"#ffffff",rim:.45,wash:.25,frag:`
      vec3 h = vO - vec3(${u.toFixed(3)},${v.toFixed(3)},${b.toFixed(3)});
      float ang = ${S?"atan(h.x,h.z)":"atan(h.y,abs(h.x))"};
      float rr = length(h);
      float st = texture2D(uNoise, vec2(ang*2.3, rr*0.9)).g*0.6 + texture2D(uNoise, vec2(ang*7.1, rr*1.3+0.4)).r*0.4;
      float ln = smoothstep(0.50,0.68,st);
      alb = mix(vec3(0.0085,0.0080,0.0170), vec3(0.040,0.040,0.085), ln);
      float sh = pow(clamp(1.0-abs(dot(normalize(cross(N,vec3(1.0,0.0,0.0))), normalize(V+uKeyDir))),0.0,1.0),6.0);
      emi += vec3(0.16,0.20,0.36)*sh*(0.20+0.8*ln)*0.40;`}),_=(u,v,b,S,T,y)=>{let m=Math.sqrt((u/S)**2+((v-y)/T)**2)-1;return Math.max(m*Math.min(S,T),.01-b-Math.max(0,-.03-v)*.25)};if(t){let u=(E,C,D)=>{let U=Math.abs(E),I=r(E,C,D)-.0115;I=ae(I,Ve(U,C,D,.05,.048,-.008,.06,.08,.088),.03),I+=.0075*Math.exp(-((E/.0042)**2))*Bt((C-.02)*20)*Bt((D+.06)*14),I=ei(I,-_(E,C,D,.0825,.105,-.046),.013),I=ei(I,-(C+.092-Math.max(0,D+.02)*.55),.016),I=ei(I,-Ve(U,C,D,.112,-.05,.004,.026,.042,.032),.01);let F=Ve(E,C,D,0,-.066,-.13,.054,.037,.036);return F=ae(F,Ve(E,C,D,0,-.04,-.108,.04,.03,.03),.03),ae(I,F,.016)};e.add(_e(Xn(u,[-.135,-.13,-.19],[.135,.165,.13],.0086),g(0,-.066,-.13,!1),{width:.004,color:"#05060f"}));let v=Yt({color:"#e8b455",rim:1.1,wash:.2,frag:"emi += vec3(0.55,0.34,0.10)*pow(clamp(dot(reflect(-V,N),uKeyDir),0.0,1.0),4.0) + vec3(0.05,0.03,0.008);"}),b=Yt({color:"#69c2a4",rim:1,wash:.2}),S=Yt({color:"#b3202e",rim:.5,wash:.4}),T=new Ot(new Gn(.0058,.005,.205,10),v);T.rotation.z=Math.PI/2+.05,T.position.set(0,-.064,-.146),e.add(T);for(let E of[-1,1]){let C=new Ot(new nn(E>0?.0145:.0088,14,10),E>0?b:v);C.position.set(E*.104,-.064+E*.005,-.146),e.add(C)}let y=new Ot(new Qn(.036,.0085,8,26),S);y.scale.set(1.25,.9,1),y.position.set(0,-.052,-.11),y.rotation.x=.2,e.add(y);let m=new Cn({position:3,normal:3,uv:2});for(let E=0;E<6;E++){let C=E/6*st;m.add(new nn(.0072,8,6),new ge().makeTranslation(Math.cos(C)*.0125,Math.sin(C)*.0125,0).multiply(new ge().makeScale(1,1,.55)))}let M=new ne;M.add(new Ot(m.build(),v),new Ot(new nn(.0078,10,8),Yt({color:"#d1303a",rim:1}))),M.position.set(0,.139,.05),M.rotation.x=-.85,e.add(M);for(let E of[-1,1]){let C=new Ot(new nn(.0068,10,8),(E>0,b));C.position.set(E*.024,.138,.04),e.add(C)}}else{let u=(S,T,y)=>{let m=Math.abs(S),M=r(S,T,y)-.0085;M=ei(M,-_(S,T,y,.085,.118,-.05),.012),M=ei(M,-(T+.088-Math.max(0,y+.03)*.8),.014),M=ei(M,-Ve(m,T,y,.112,-.034,-.002,.026,.044,.034),.01);let E=$e(S,T,y,0,.128,-.03,0,.158,-.034,.0215,.018);return E=ae(E,Ve(S,T,y,0,.183,-.037,.0265,.025,.025),.01),ae(M,E,.022)};e.add(_e(Xn(u,[-.125,-.11,-.145],[.125,.225,.125],.0084),g(0,.15,-.032,!0),{width:.004,color:"#05060f"}));let v=new cn(41,5,{wrapU:!0});v.update((S,T,y)=>{let m=S*st,M=Math.sin(m),E=Math.cos(m),C=et(.066,.034,T)+.01*E,D=[0,0,0],U=.05,I=.16;for(let k=0;k<16;k++){let G=(U+I)/2;r(M*G,C,E*G-.01)<0?U=G:I=G}let F=U+.0095+.0035*Math.sin(T*Math.PI);y[0]=M*F,y[1]=C,y[2]=E*F-.01}),e.add(_e(v.geo,Yt({color:Kc.so,side:re,rim:.4,frag:"alb *= 1.0-0.18*smoothstep(0.7,1.0,sin(vUv.y*18.0+sin(vUv.x*40.0)));"}),{width:.0035}));let b=new Ot(new Qn(.0205,.0052,8,20),Yt({color:"#e9dcc0",rim:.4}));b.rotation.x=Math.PI/2-.1,b.position.set(0,.16,-.035),e.add(b)}let x="";return{group:e,setFace(u){let v=[u.open,u.smile,u.sad,u.gx,u.gy,u.blush,u.tear].map(b=>Math.round((b??0)*24)).join();v!==x&&(x=v,Kx(d,n,u),f.needsUpdate=!0)}}}var sn=class{constructor({n:t=20,width:e=.045,color:i=Kc.jaju,color2:s=null,gold:r=0,goldRep:o=3,alpha:a=1,edge:c=.5,across:l=3,glow:h=0}){this.sheet=new cn(l,t,{}),this.w=e,this.mat=Yt({color:"#ffffff",side:re,transparent:a<1,depthWrite:a>=1,rim:.5,wash:.5,uniforms:{uA:{value:le(...Pe(i))},uB:{value:le(...Pe(s??i))},uGold:{value:th()},uAl:{value:a}},fragHead:"uniform vec3 uA, uB; uniform float uAl;"+eh,frag:`
        alb = mix(uA, uB, vUv.y);
        float ed = smoothstep(0.90,0.985,abs(vUv.x*2.0-1.0));
        ${r?`float gm = texture2D(uGold, vec2(vUv.y*${o.toFixed(1)}, vUv.x)).r*${r.toFixed(2)}; alb = gilt(alb, gm, N, V, emi);`:""}
        ${a<1?"float fold = 0.55+0.45*sin(vUv.x*9.0+vUv.y*14.0); alpha = uAl*(0.55+0.45*fold)*smoothstep(0.0,0.10,vUv.y)*smoothstep(0.0,0.10,1.0-vUv.y); alpha = mix(alpha, min(1.0,uAl*1.9), ed); emi += alb*"+h.toFixed(2)+"; alb = mix(alb, vec3(0.95,0.76,0.42), ed*0.7);":`alb *= 1.0-${c.toFixed(2)}*ed;`}
      `}),this.mesh=new Ot(this.sheet.geo,this.mat),this.mesh.frustumCulled=!1,a<1&&(this.mesh.renderOrder=30),this.c=[0,0,0],this.d=[0,0,0]}update(t,e,i=null){let s=-1,r=0,{c:o,d:a}=this;this.sheet.update((c,l,h,d,f)=>{f!==s&&(s=f,t(l,o),e(l,a),r=this.w*(i?i(l):1));let p=(c-.5)*r;h[0]=o[0]+a[0]*p,h[1]=o[1]+a[1]*p,h[2]=o[2]+a[2]*p})}};var Fn=(n,t,e)=>new B(n,t,e);function Qx({cx:n,cz:t,rx:e,rz:i,top:s,bottom:r,seed:o,taper:a=.12,dome:c=.25,nTh:l=150}){let p=[],g=[],_=[],x=[],u=Pe("#4f9a7e"),v=Pe("#2f6f6c"),b=Pe("#3a7fa0"),S=Pe("#1c3a70");for(let m=0;m<39;m++)for(let M=0;M<=l;M++){let E=M/l*st,C=Math.cos(E),D=Math.sin(E),U=jn(C*1.6+o,D*1.6,o*1.7),I=jn(C*4.2+o,D*4.2,o),F=1+.2*U+.07*I,k,G,V=0,H=0;if(m<9){let P=m/8;k=F*Math.pow(P,.8)*.985,G=s+c*(1-P*P)+.1*Yc(C*P*3+o,D*P*3,2.2,3)-.1*Math.pow(P,8)}else{H=(m-9+1)/30;let P=et(s-.1,r,H),J=jn(C*3.4+o*2,D*3.4,P*.16+o),Q=jn(C*8.5+o,D*8.5,P*.3+5);V=1-Math.abs(J)*3.4;let mt=(1-Math.abs(J)*2.6)*.18+(1-Math.abs(Q)*2.4)*.055,X=.05*Math.sin(P*2.1+U*6+o)*pt(0,.15,H);k=F*(1-a*Math.pow(H,.8))+(mt-.12)*pt(0,.12,H)+X+.02*pt(.12,0,H),G=P}p.push(n+C*e*k,G,t+D*i*k);let z;if(m<9)z=hn(u,v,Bt(.5+1.2*jn(C*m*.6+o,D*m*.6,7)));else{let P=Bt(H*1.5+.25*I);z=hn(hn(u,b,pt(0,.3,P)),S,pt(.25,1,P)),z=to(z,.62+.55*Bt(V))}if(g.push(...z),_.push(m<8?-1:H,V),m<38&&M<l){let P=m*(l+1)+M,J=P+1,Q=P+l+1,mt=Q+1;x.push(P,J,Q,J,mt,Q)}}let T=new Je;T.setAttribute("position",new ue(Float32Array.from(p),3)),T.setAttribute("color",new ue(Float32Array.from(g),3)),T.setAttribute("uv",new ue(Float32Array.from(_),2)),T.setIndex(x),T.computeVertexNormals();let y=T.attributes.normal;for(let m=0;m<39;m++){let M=m*(l+1),E=M+l,C=Fn(y.getX(M)+y.getX(E),y.getY(M)+y.getY(E),y.getZ(M)+y.getZ(E)).normalize();y.setXYZ(M,C.x,C.y,C.z),y.setXYZ(E,C.x,C.y,C.z)}return T}function io(n,t,e){let i=(t-n.cx)/n.rx,s=(e-n.cz)/n.rz,r=Math.hypot(i,s)||1e-5,o=i/r,a=s/r,c=1+.2*jn(o*1.6+n.seed,a*1.6,n.seed*1.7)+.07*jn(o*4.2+n.seed,a*4.2,n.seed),l=Math.pow(r/(c*.985),1/.8);return l>1?null:n.top+(n.dome??.25)*(1-l*l)+.1*Yc(o*l*3+n.seed,a*l*3,2.2,3)-.1*Math.pow(l,8)}function nh(n){let t=new ne,e=Yt({vcol:!0,rim:.55,wash:1.3,side:re,frag:`
      float k = vUv.x, rid = vUv.y;
      float n = texture2D(uNoise, vO.xz*0.30+vO.y*0.11).r, n2 = texture2D(uNoise, vec2(vO.x+vO.z, vO.y*0.35)*0.9).g;
      if (k >= 0.0) {
        float rr = rid + (n2-0.5)*0.22, w = fwidth(rr)*1.2 + 0.006;
        float ln = (smoothstep(w,0.0,abs(rr-0.74)) + 0.6*smoothstep(w,0.0,abs(rr-0.42)))*smoothstep(0.034,0.060,k);        // \uBC14\uC704 \uC8FC\uB984\uC744 \uB530\uB77C \uB123\uC740 \uAE08\uC120
        float cq = vO.y*0.75 + n*1.1, cw = fwidth(cq)*1.2 + 0.004;
        float con = smoothstep(cw,0.0,abs(fract(cq)-0.5))*0.45;                                // \uAC00\uB85C \uC900\uBC95
        alb = mix(alb, alb*1.7+vec3(0.02,0.045,0.05), smoothstep(0.55,1.0,rr)*0.55);
        alb = mix(alb, vec3(0.66,0.47,0.21), clamp((ln*0.62+con*0.5)*smoothstep(1.0,0.25,k),0.0,0.85));
        float lip = smoothstep(0.110+0.05*(n2-0.5),0.0,k);
        alb = mix(alb, vec3(0.30,0.55,0.40), lip*0.60);
      } else {
        float dots = smoothstep(0.60,0.68,texture2D(uNoise, vO.xz*0.62).g);
        alb = mix(alb*(0.86+0.34*n), alb*0.52, dots*0.55);                                      // \uD0DC\uC810
        alb = mix(alb, vec3(0.30,0.52,0.36), smoothstep(0.58,0.80,texture2D(uNoise, vO.xz*0.23+0.3).r)*0.40);
      }
      ao = k < 0.0 ? 1.0 : mix(1.0,0.72,smoothstep(0.0,0.6,k));`});for(let i of n){let s=Qx(i);t.add(new Ot(s,e),new Ot(s,cl({color:"#b98a45",width:.026,minPx:.7,maxPx:3})))}return t}function ih(n,t,e){let i=Ge(t),s=new Cn({position:3,normal:3,uv:2});for(let f=0;f<3;f++){let p=f*2.1,g=Math.cos(p),_=Math.sin(p),x=1-f*.18,u=.35+.2*f,v=null;for(let b=0;b<=4;b++){let S=b/4,T=.045*(1-S)+.002,y=u*S*S*.5,m=s.vert({position:[g*y-_*T,S*x,_*y+g*T],normal:[g*-.4,.8,_*-.4],uv:[0,S]}),M=s.vert({position:[g*y+_*T,S*x,_*y-g*T],normal:[g*-.4,.8,_*-.4],uv:[1,S]});v&&s.quad(v[0],v[1],M,m),v=[m,M]}}let r=Yt({side:re,rim:.2,wash:.5,vert:`
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x*1.7 + instanceMatrix[3].z*2.3;
        float sw = sin(6.2831853*(uLoop*7.0) + ph) * 0.16 + sin(6.2831853*(uLoop*13.0) + ph*1.7)*0.06;
        p.x += sw*uv.y*uv.y; p.z += sw*0.5*uv.y*uv.y;
      #endif`,frag:"N = normalize(mix(N, vec3(0.0,1.0,0.0), 0.75)); alb = mix(vec3(0.030,0.120,0.090), vec3(0.26,0.60,0.38), clamp(vUv.y,0.0,1.0)); alb = mix(alb, vec3(0.80,0.66,0.34), smoothstep(0.80,1.0,vUv.y)*0.55);"}),o=new Ti(s.build(),r,e),a=new ge,c=new an,l=new Kn,h=Fn(1,1,1),d=Fn(0,0,0);for(let f=0;f<e;f++){let p=i.pick(n),g=i()*st,_=Math.sqrt(i());d.set(p[0]+Math.cos(g)*_*p[2],0,p[3]+Math.sin(g)*_*p[4]);let x=io(p[1],d.x,d.z);d.y=(x??-50)-.02;let u=i.range(.14,.34)*(p[5]??1);a.compose(d,c.setFromEuler(l.set(i.range(-.2,.2),i()*st,i.range(-.2,.2))),h.set(u,u,u)),o.setMatrixAt(f,a)}return o.frustumCulled=!1,o}function sh(n,t){let e=Ge(t),i=new Cn({position:3,normal:3,uv:2}),s=i.vert({position:[0,0,0],normal:[0,1,0],uv:[0,0]}),r=[];for(let x=0;x<20;x++){let u=x/20*st,v=x%4,b=v===0?1:v===2?.46:.66;r.push(i.vert({position:[Math.cos(u)*b,.34*b,Math.sin(u)*b],normal:[-Math.cos(u)*.4,.9,-Math.sin(u)*.4],uv:[b,v===0?1:0]}))}for(let x=0;x<20;x++)i.tri(s,r[(x+1)%20],r[x]);let o=i.build(),a=Yt({side:re,rim:.2,wash:.3,vertHead:"attribute vec3 iC; varying vec3 vI;",vert:"vI = iC;",fragHead:"varying vec3 vI;",frag:"alb = mix(vI*1.15, vI*0.7, smoothstep(0.35,0.0,vUv.x)); alb = mix(alb, vec3(0.96,0.86,0.55), smoothstep(0.16,0.10,vUv.x)); emi += vI*0.03;"}),c=new Ti(o,a,n.length),l=new Float32Array(n.length*3),h=new ge,d=new an,f=new Kn,p=Fn(1,1,1),g=new Cn({position:3,normal:3,uv:2});n.forEach(([x,u,v],b)=>{let S=e.range(.24,.42),T=e.range(.055,.078);h.compose(Fn(x,u+S,v),d.setFromEuler(f.set(e.range(.2,.7),e()*st,e.range(-.4,.4))),p.set(T,T,T)),c.setMatrixAt(b,h),l.set(e()<.72?Pe("#8f7fe0"):Pe("#b9a6e6"),b*3);let y=.006,m=[0,0,1],M=g.vert({position:[x-y,u-.03,v],normal:m}),E=g.vert({position:[x+y,u-.03,v],normal:m}),C=g.vert({position:[x+y*.7,u+S,v],normal:m}),D=g.vert({position:[x-y*.7,u+S,v],normal:m});g.quad(M,E,C,D)}),o.setAttribute("iC",new _n(l,3)),c.frustumCulled=!1;let _=new ne;return _.add(c,new Ot(g.build(),Yt({color:"#2f6b57",side:re}))),_}function ur(n,t,e,i,s=14,r=9,o=0){let a=new Es(t.map(h=>Fn(...h))),c=a.computeFrenetFrames(s,!1),l=[];for(let h=0;h<=s;h++){let d=h/s,f=a.getPointAt(d),p=c.normals[h],g=c.binormals[h],_=et(e,i,Math.pow(d,.8))*(1+.1*Math.sin(d*19+o)),x=[];for(let u=0;u<=r;u++){let v=u/r*st,b=Math.cos(v),S=Math.sin(v),T=p.x*b+g.x*S,y=p.y*b+g.y*S,m=p.z*b+g.z*S;x.push(n.vert({position:[f.x+T*_,f.y+y*_,f.z+m*_],normal:[T,y,m],uv:[u/r,d*a.getLength()]}))}l.push(x)}for(let h=0;h<s;h++)for(let d=0;d<r;d++)n.quad(l[h][d],l[h][d+1],l[h+1][d+1],l[h+1][d]);return a}function Sd(n){let t=new ne,e=Ge(n.seed),i=n.s,s=new Cn({position:3,normal:3,uv:2}),r=_=>_.map(([x,u,v])=>[n.x+x*i*n.dir,n.y+u*i,n.z+v*i]);ur(s,r([[0,-.3,0],[-.1,.8,.05],[.42,1.75,.1],[.2,2.75,-.05],[.78,3.65,0],[1.15,4.25,.05]]),.3*i,.085*i,30,11,1);let o=[[[.36,1.95,.1],[1.05,2.15,.25],[1.75,2.02,.35],[2.45,2.22,.3]],[[.22,2.65,0],[-.55,2.95,-.12],[-1.25,2.92,-.05],[-1.75,3.12,0]],[[.4,3.1,0],[1.15,3.25,-.18],[1.95,3.18,-.1],[2.6,3.36,-.05]],[[.72,3.6,0],[.12,3.95,.12],[-.45,4.05,.15]],[[1.1,4.18,0],[1.6,4.35,.1],[2.1,4.38,.1]]],a=[];o.forEach((_,x)=>{let u=ur(s,r(_),(.115-x*.012)*i,.03*i,14,7,x);for(let v of x===3?[.55,1]:[.42,.72,1]){let b=u.getPointAt(v);a.push([b.x,b.y+.1*i,b.z,et(.82,.66,v)])}}),a.push([n.x+1.15*i*n.dir,n.y+4.4*i,n.z,.85]);let c=Yt({color:"#a2503a",rim:.55,wash:1.2,frag:`
      vec2 q = vec2(vUv.x*7.0, vUv.y*3.4); q.x += 0.5*mod(floor(q.y),2.0);
      vec2 f = abs(fract(q)-0.5); float cr = smoothstep(0.36,0.49,max(f.x,f.y) + (texture2D(uNoise,vUv*vec2(2.0,0.6)).g-0.5)*0.22);
      alb = mix(alb, vec3(0.105,0.040,0.055), cr*0.75);
      alb = mix(alb, vec3(0.70,0.36,0.24), smoothstep(0.55,0.75,texture2D(uNoise,vUv*vec2(3.0,1.1)+0.2).r)*0.35);`});t.add(_e(s.build(),c,{width:.018*i,maxPx:3}));let l=new Cn({position:3,normal:3,uv:2});for(let _=0;_<52;_++){let x=_*2.39996,u=et(.1,1.45,Math.pow((_+.5)/52,.85)),v=Fn(Math.cos(x)*Math.cos(u),Math.sin(u)*.85,Math.sin(x)*Math.cos(u)).normalize(),b=e.range(.82,1.08),S=Fn(-Math.sin(x),0,Math.cos(x)).multiplyScalar(.027),T=[v.x*.5,.8,v.z*.5],y=l.vert({position:[S.x,0,S.z],normal:T,uv:[0,0]}),m=l.vert({position:[-S.x,0,-S.z],normal:T,uv:[1,0]});l.tri(y,m,l.vert({position:[v.x*b,v.y*b,v.z*b],normal:T,uv:[.5,1]}))}let h=[];for(let[_,x,u,v]of a)for(let S=0;S<17;S++){let T=S*2.39996+e()*.5,y=Math.sqrt(S/17)*v*1.08*i;h.push([_+Math.cos(T)*y,x-.1*i*(y/(v*i))**2+e.range(-.03,.05)*i,u+Math.sin(T)*y*.8,e.range(.36,.48)*i,T,y/(v*i)])}let d=new Ti(l.build(),Yt({side:re,rim:.25,wash:.4,vert:`#ifdef USE_INSTANCING
 float ph = instanceMatrix[3].x*0.9+instanceMatrix[3].z; p.x += 0.05*uv.y*sin(6.2831853*uLoop*6.0+ph); 
#endif`,frag:"float h = clamp(vUv.y,0.0,1.0); alb = mix(vec3(0.010,0.040,0.050), vec3(0.13,0.36,0.27), h); alb = mix(alb, vec3(0.62,0.58,0.30), smoothstep(0.88,1.0,h)*0.45);"}),h.length),f=new ge,p=new an,g=new Kn;return h.forEach(([_,x,u,v,b,S],T)=>{f.compose(Fn(_,x,u),p.setFromEuler(g.set(Math.sin(b)*S*.7,b,-Math.cos(b)*S*.7,"YXZ")),Fn(v,v,v)),d.setMatrixAt(T,f)}),d.frustumCulled=!1,t.add(d),t}function bd(n){let t=new ne,e=Ge(n.seed),i=n.s,s=new Cn({position:3,normal:3,uv:2}),r=m=>m.map(([M,E,C])=>[n.x+M*i*n.dir,n.y+E*i,n.z+C*i]),o=[];[[[0,-.3,0],[.12,.7,.05],[.55,1.55,.15],[.62,2.25,.18]],[[0,-.2,0],[-.22,.6,-.08],[-.42,1.45,-.18],[-.95,2.2,-.1]],[[.05,.25,0],[.1,1.05,-.18],[-.05,1.95,-.25],[.18,2.75,-.12]]].forEach((m,M)=>{let E=ur(s,r(m),(.155-M*.02)*i,.055*i,18,9,M*2).getPointAt(1);for(let C=0;C<5;C++){let D=C/5*st+M,U=e.range(.7,1.15)*i,I=[E.x+Math.cos(D)*U,E.y+e.range(.18,.62)*i,E.z+Math.sin(D)*U*.85];ur(s,[[E.x,E.y-.05*i,E.z],[et(E.x,I[0],.5),et(E.y,I[1],.62),et(E.z,I[2],.45)],I],.042*i,.014*i,7,6,C),o.push(I,[et(E.x,I[0],.55),et(E.y,I[1],.72)+.12*i,et(E.z,I[2],.5)])}}),t.add(_e(s.build(),Yt({color:"#c7a483",rim:.6,wash:1.2,frag:"alb = mix(alb, vec3(0.42,0.24,0.18), smoothstep(0.52,0.66,texture2D(uNoise,vUv*vec2(1.0,0.45)).r)*0.7);"}),{width:.012*i,maxPx:2.6}));let c=new Cn({position:3,normal:3,uv:2}),l=18,h=c.vert({position:[0,0,0],normal:[0,1,0],uv:[0,0]}),d=[];for(let m=0;m<l;m++){let M=m/l*st,E=.66+.34*Math.sqrt(Math.abs(Math.sin(M*3)));d.push(c.vert({position:[Math.cos(M)*E,.3*E+.1*Math.sin(m*2.1),Math.sin(M)*E],normal:[Math.cos(M)*.4,.9,Math.sin(M)*.4],uv:[E,m/l]}))}for(let m=0;m<l;m++)c.tri(h,d[(m+1)%l],d[m]);let f=[];for(let m of o){let M=e.range(.32,.5)*i;for(let E=0;E<46;E++){let C=e()*st,D=Math.acos(e.range(-.55,1)),U=M*Math.pow(e(),.35),I=[Math.sin(D)*Math.cos(C),Math.cos(D)*1.15,Math.sin(D)*Math.sin(C)];f.push([m[0]+I[0]*U,m[1]+I[1]*U,m[2]+I[2]*U,I,e.range(.044,.076)*i,e()])}}let p=c.build(),g=new Float32Array(f.length*3),_=new Ti(p,Yt({side:re,rim:.15,wash:.5,vertHead:"attribute vec3 iC; varying vec3 vI;",vert:"vI = iC;",fragHead:"varying vec3 vI;",frag:"alb = vI*mix(0.62,1.12,vUv.x); emi += vI*0.05;"}),f.length),x=new ge,u=new an,v=Fn(0,1,0),b=Pe("#ee6f95"),S=Pe("#c23767"),T=Pe("#f9b9cc"),y=Pe("#4c8a62");return f.forEach(([m,M,E,C,D,U],I)=>{x.compose(Fn(m,M,E),u.setFromUnitVectors(v,Fn(...C).normalize()),Fn(D,D,D)),_.setMatrixAt(I,x);let F=U>.86?y:U<.4?hn(b,S,U*2):hn(b,T,(U-.4)*1.8);g.set(to(F,.62+.45*Bt(C[1]*.5+.5)),I*3)}),p.setAttribute("iC",new _n(g,3)),_.frustumCulled=!1,t.add(_),t}var qn=(n,t,e)=>new B(n,t,e);function jx(){let n=new ne,t=(p,g,_)=>{let x=Math.abs(_),u=Ve(p,g,_,-.1,.9,0,.72,.35,.325);return u=ae(u,Ve(p,g,_,.38,.97,0,.32,.35,.265),.16),u=ae(u,Ve(p,g,_,-.62,.97,0,.27,.31,.275),.14),u=ae(u,$e(p,g,_,.5,1.03,0,.93,1.22,0,.25,.18),.16),u=ae(u,$e(p,g,_,.62,.8,0,.9,1.06,0,.085,.08),.16),u=ae(u,Ve(p,g,_,1.02,1.285,0,.165,.155,.15),.08),u=ae(u,$e(p,g,_,1.08,1.235,0,1.34,1.01,0,.128,.098),.07),u=ae(u,Ve(p,g,_,1.38,.98,0,.08,.078,.108),.05),u=ae(u,$e(p,g,x,.4,.84,.165,.43,.42,.17,.135,.078),.09),u=ae(u,$e(p,g,x,.43,.42,.17,.42,.1,.17,.066,.062),.04),u=ae(u,$e(p,g,x,-.64,.86,.165,-.76,.47,.17,.18,.082),.1),u=ae(u,$e(p,g,x,-.76,.47,.17,-.68,.1,.17,.07,.062),.04),u=ae(u,$e(p,g,x,.42,.055,.17,.45,.04,.17,.07,.062),.02),u=ae(u,$e(p,g,x,-.68,.055,.17,-.65,.04,.17,.07,.062),.02),u=ae(u,$e(p,g,x,.945,1.335,.12,.9,1.3,.285,.04,.026),.035),u=ae(u,Ve(p,g,x,.915,1.3,.255,.03,.052,.08),.03),u},e=Pe("#cf8f4e"),i=Pe("#8f5629"),s=Pe("#eccd9c"),r=Pe("#2c2024"),o=Xn(t,[-1.02,-.04,-.4],[1.52,1.52,.4],.031,(p,g,_,x,u)=>{let v=hn(e,i,Bt(u*.35+.1+.5*jn(p*3,g*3,_*3)));return v=hn(v,s,Bt((-u-.25)*1.4)*Bt((g-.45)*5)),v=hn(v,s,pt(1.27,1.37,p)*.85),v=hn(v,Pe("#d98f86"),pt(1.415,1.45,p)*.6),hn(v,r,pt(.12,.095,g))});n.add(_e(o,Yt({vcol:!0,rim:.65,wash:1.2,frag:"float hr = texture2D(uNoise, vec2(vO.x*2.2, vO.y*9.0+vO.z*3.0)).g; alb *= 0.90+0.22*hr;"}),{width:.013}));let a=Yt({color:"#120d14",rim:1.4});for(let p of[-1,1]){let g=new Ot(new nn(.031,14,10),a);g.scale.set(1.15,.9,.7),g.position.set(1.15,1.265,p*.124),n.add(g);let _=new Ot(new nn(.007,8,6),Yt({color:"#ffffff",frag:"emi += vec3(0.5);"}));_.position.set(1.166,1.278,p*.146),n.add(_);let x=new Ot(new Qn(.031,.0065,6,14,Math.PI),Yt({color:"#5a321d"}));x.position.set(1.15,1.268,p*.132),x.rotation.set(0,p>0?0:Math.PI,.12*p),n.add(x);let u=new Ot(new nn(.0155,8,6),a);u.scale.set(.7,1,.8),u.position.set(1.444,.99,p*.05),n.add(u);let v=new Cn({position:3,normal:3,uv:2});ur(v,[[.98,1.385,p*.09],[.975,1.45,p*.185],[1.015,1.545,p*.235],[1.085,1.62,p*.215]],.042,.007,12,9),n.add(_e(v.build(),Yt({color:"#e9d8b4",rim:.6,frag:"alb = mix(alb, vec3(0.16,0.11,0.12), smoothstep(0.22,0.36,vUv.y));"}),{width:.008}))}let c=new Ot(new Qn(.066,.0095,8,24),Yt({color:"#7c4a2b",rim:.6}));c.position.set(1.44,.915,0),c.rotation.y=Math.PI/2,n.add(c);let l=new cn(49,3,{wrapU:!0});l.update((p,g,_)=>{let x=p*st,u=.42,v=.91,b=.735,S=1.085,T=Math.cos(x),y=Math.sin(x),m=.05,M=.5;for(let D=0;D<14;D++){let U=(m+M)/2;t(b-u*T*U,S+v*T*U,y*U)<0?m=U:M=U}let E=m+.012,C=(g-.5)*.04;_[0]=b-u*T*E+C*v,_[1]=S+v*T*E+C*u,_[2]=y*E}),n.add(_e(l.geo,Yt({color:"#b3323a",rim:.5,side:re}),{width:.006}));let h=_e(new Gn(.03,.052,.088,14),Yt({color:"#d8a848",rim:1,frag:"emi += vec3(0.16,0.10,0.03);"}),{width:.006});h.position.set(.862,.772,0),n.add(h);let d=new Ot(new Qn(.015,.005,6,14),Yt({color:"#b3323a",rim:.5}));d.position.set(.862,.824,0),n.add(d);let f=new sn({n:16,width:.055,color:"#a9682f",color2:"#4a2a1c",edge:.3});return n.add(f.mesh),{group:n,update(p){f.update((g,_)=>{let x=Math.sin(st*(p*.35-g*.35));_[0]=-.87-.11*Math.sin(g*2.2)-.03*g,_[1]=1.14-.76*g,_[2]=.18*g*g*x},(g,_)=>{_[0]=.4,_[1]=0,_[2]=.9},g=>g<.72?.55:.55+2.2*Math.sin((g-.72)/.28*2.7)),h.rotation.x=.16*Math.sin(st*p*.5),n.scale.y=n.scale.x*(1+.006*Math.sin(st*p*.25))}}}function tv(){let n=new ne,t=Yt({color:"#b27a4c",rim:.6,wash:1.1,frag:"alb *= 0.82+0.30*texture2D(uNoise, vec2(vO.x*0.9+vO.z*0.9, vO.y*5.0+vO.z*4.0)).g;"}),e=(h,d,f,p,g,_,x=0)=>{let u=_e(new ns(p,g,_),t,{width:.01});u.position.set(h,d,f),u.rotation.z=x,n.add(u)},i=(h,d,f,p,g)=>{let _=_e(new Gn(p,p,g,12),t,{width:.008});_.position.set(h,d,f),_.rotation.x=Math.PI/2,n.add(_)};for(let h of[-1,1])e(-.02,.6,h*.36,1.72,.075,.075,.13),e(-.62,.26,h*.36,.08,.54,.08),e(.56,.66,h*.36,.085,1.36,.085),e(.2,1.3,h*.3,.86,.05,.05,.06);e(-.62,.4,0,.055,.055,.7),e(.56,.32,0,.055,.055,.7),e(-.72,.535,0,.34,.035,.8,.13),i(.56,1.345,0,.04,.86),i(.8,.78,0,.062,.92),i(-.36,.7,0,.04,.8),i(-.18,1.265,0,.018,.7),e(.03,.8,0,.03,.2,.66),i(.26,.98,0,.014,.64),i(.26,.74,0,.014,.64);let s=(h,d,f,p,g)=>{let _=new cn(2,2);_.update((u,v,b)=>{b[0]=et(h,f,v),b[1]=et(d,p,v),b[2]=(u-.5)*.6});let x=new Ot(_.geo,Yt({color:"#fff6e0",side:re,transparent:!0,depthWrite:!1,rim:.2,wash:.1,frag:`float l = abs(fract(vUv.x*44.0)-0.5)*2.0; float w = fwidth(vUv.x*44.0);
        alpha = mix(smoothstep(0.42+w,0.42-w,l), 0.42, clamp(w*1.6-0.4,0.0,1.0))*${g.toFixed(2)}; emi += vec3(0.10,0.09,0.07);`}));x.renderOrder=25,n.add(x)};s(.8,.838,.03,.8,.95),s(.26,.98,.26,.74,.5);let r=new cn(11,60),o=new Es([qn(.03,.8,0),qn(-.18,.752,0),qn(-.36,.742,0),qn(-.42,.66,.02),qn(-.46,.34,.05),qn(-.66,.095,.14),qn(-1.1,.055,.36),qn(-1.75,.05,.62),qn(-2.4,.035,.74),qn(-2.95,-.03,.84),qn(-3.32,-.45,.92),qn(-3.5,-1.5,.9),qn(-3.7,-3.2,.95)]),a=o.getSpacedPoints(59),c=a.map((h,d)=>o.getTangentAt(d/59));n.add(new Ot(r.geo,Yt({color:"#eaf0f5",side:re,rim:.8,wash:.6,frag:`
      vec3 fl = texture2D(uFlow, vec2(vUv.y*2.4 - uLoop*2.0, vUv.x*0.45)).rgb;
      alb = mix(vec3(0.70,0.78,0.88), vec3(0.95,0.93,0.88), 0.5+0.5*sin(vUv.x*9.0+vUv.y*12.0));
      alb *= 0.62; emi += vec3(0.20,0.25,0.36)*(0.10+0.55*smoothstep(0.25,1.0,vUv.y)) + vec3(1.0,0.72,0.36)*fl.r*0.34 + vec3(1.0,0.95,0.85)*fl.b*0.45;
      alb *= 1.0-0.35*smoothstep(0.90,1.0,abs(vUv.x*2.0-1.0));`})));let l=_e(new nn(.03,12,8),Yt({color:"#e0b26a",rim:.8}),{width:.006});return l.scale.set(1,.7,3.6),l.position.set(-.14,.805,.08),n.add(l),{group:n,update(h){r.update((d,f,p)=>{let g=Math.min(59,Math.round(f*59)),_=a[g],x=c[g],u=(d-.5)*.58*(1+.25*pt(.3,.8,f)),v=pt(.12,.3,f);p[0]=_.x-x.z*u*v*.9,p[1]=_.y+.03*v*Math.sin(d*7+f*20+st*h*.4)+.012*v,p[2]=_.z+u+.03*v*Math.sin(f*16+st*h*.3)})}}}function wd(n,t,e,i){let s=new ne,r=new cn(33,17,{wrapU:!0});r.update((l,h,d)=>{let f=l*st,p=.15*(.8+.2*Math.sin(Math.PI*Bt(h*.92+.04)))*(1+.012*Math.cos(f*8));d[0]=Math.sin(f)*p,d[1]=.2-.4*h,d[2]=Math.cos(f)*p}),s.add(_e(r.geo,Yt({side:re,rim:.2,wash:.5,frag:`
      vec3 red = vec3(0.80,0.075,0.070), blue = vec3(0.050,0.150,0.52);
      alb = mix(red, blue, smoothstep(0.495,0.505,vUv.y));
      float gl = exp(-sq((vUv.y-0.55)/0.34));
      emi += mix(vec3(1.0,0.36,0.12), vec3(0.32,0.46,0.95), smoothstep(0.40,0.60,vUv.y))*gl*0.62*(0.94+0.06*sin(6.2831*uLoop*31.0));
      float rib = smoothstep(0.90,1.0,cos(vUv.x*6.2831*8.0)); alb *= 1.0-0.4*rib; emi *= 1.0-0.35*rib;`}),{width:.006}));let o=Yt({color:"#3a2218",rim:.5});for(let l of[.205,-.205]){let h=new Ot(new Gn(.128,.128,.022,20),o);h.position.y=l,s.add(h)}let a=new Ot(new Gn(.004,.004,.34,5),o);a.position.y=.38,s.add(a);let c=new sn({n:8,width:.05,color:"#c23a3a",color2:"#8c1f33",edge:.2,across:5});return c.update((l,h)=>{h[0]=0,h[1]=-.22-.2*l,h[2]=0},(l,h)=>{h[0]=1,h[1]=0,h[2]=0},l=>.4+.7*l),s.add(c.mesh),s.position.set(n,t,e),s.scale.setScalar(i),s}var rh={L:{cx:-13.9,cz:-.6,rx:4.7,rz:3.9,top:.05,bottom:-6.6,seed:3.1,dome:.16},Lb:{cx:-17.2,cz:-4.6,rx:3.2,rz:2.5,top:1.55,bottom:-6.6,seed:8.4,dome:.3},Lf:{cx:-11.4,cz:3.9,rx:1.9,rz:1.5,top:-1.55,bottom:-6.6,seed:5.2,dome:.3},Ls:{cx:-19.5,cz:2.4,rx:3,rz:2.6,top:-.7,bottom:-6.6,seed:12.4,dome:.4},R:{cx:14,cz:-.6,rx:4.8,rz:3.9,top:.05,bottom:-6.6,seed:21.7,dome:.16},Rb:{cx:17.4,cz:-4.9,rx:3.2,rz:2.5,top:1.9,bottom:-6.6,seed:27.4,dome:.3},Rf:{cx:11.6,cz:4,rx:1.7,rz:1.4,top:-1.9,bottom:-6.6,seed:24.2,dome:.3},Rs:{cx:19.8,cz:2.2,rx:3,rz:2.6,top:-.5,bottom:-6.6,seed:30.4,dome:.4}},so=(n,t)=>io(n<0?rh.L:rh.R,n,t)??0;function Ad(){let n=new ne,t=new ne,e=rh,i=(l,h)=>l.map(([d,f])=>[d,io(h,d,f)??0,f]);n.add(nh([e.L,e.Lb,e.Lf,e.Ls])),n.add(Sd({x:-16.6,y:io(e.Lb,-16.6,-4.1),z:-4.1,s:1.12,dir:1,seed:5}));let s=jx();s.group.position.set(-12.75,so(-12.75,-.75)-.02,-.75),s.group.rotation.y=.16,s.group.scale.setScalar(1.05),n.add(s.group),n.add(ih([[-13.6,e.L,3.8,-.6,3.2],[-11.2,e.L,1.7,1.7,.9,1.15],[-15.8,e.L,1.8,-2.2,1.2,1.2],[-17,e.Lb,2.4,-4.4,1.9],[-11.4,e.Lf,1.4,3.9,1.1]],17,900)),n.add(sh(i([[-10.9,1.55],[-11.3,1.95],[-11.7,1.7],[-12.4,2.2],[-10.7,-1.1],[-11.2,-1.7],[-13.9,1.9],[-14.6,1.4],[-12,2.4]],e.L),3));let r=wd(-14.05,3.36,-3.72,1.1);n.add(r),t.add(nh([e.R,e.Rb,e.Rf,e.Rs])),t.add(bd({x:14.75,y:so(14.75,-1.95),z:-1.95,s:1.42,dir:-1,seed:9}));let o=tv();o.group.position.set(12.85,so(12.85,-.55)-.02,-.55),o.group.rotation.y=.2,o.group.scale.setScalar(1.08),t.add(o.group),t.add(ih([[13.8,e.R,3.8,-.6,3.2],[11.3,e.R,1.7,1.7,.9,1.15],[15.8,e.R,1.8,-2.2,1.2,1.2],[17.2,e.Rb,2.4,-4.6,1.9],[11.6,e.Rf,1.3,4,1]],23,900)),t.add(sh(i([[11,1.6],[11.5,1.95],[11.9,1.62],[12.7,2.2],[10.8,-1.2],[14.1,1.9],[14.8,1.3],[12.2,2.4],[16.2,.8]],e.R),6));let a=wd(13.3,2.62,-1.6,1.1);t.add(a);let c=new ne;return c.add(n,t),{group:c,left:n,right:t,update(l){s.update(l),o.update(l),[r,a].forEach((h,d)=>{h.rotation.z=.06*Math.sin(st*(l*.3+d*.4)),h.rotation.x=.04*Math.sin(st*(l*.25+d*.7))})}}}function ev(){let n=Ge(515),t=300,e=new os;e.instanceCount=t;let i=[0,0,.1],s=[],r=22;for(let h=0;h<=r;h++){let d=h/r*st,f=-Math.cos(d)-.13*Math.exp(-(((d-Math.PI)/.22)**2)),p=.6*Math.sin(d)*(1-.16*Math.cos(d));i.push(p,.3*p*p+.16*f*f,f),h&&s.push(0,h,h+1)}e.setAttribute("position",new ue(Float32Array.from(i),3)),e.setIndex(s);let o=new Float32Array(t*4),a=new Float32Array(t*4);for(let h=0;h<t;h++)o.set([n(),n.range(1.2,6.4),n.range(-4.5,5.5),Math.floor(n.range(1,4))],h*4),a.set([n.range(.026,.05),n(),n.range(4,14),n()],h*4);e.setAttribute("iA",new _n(o,4)),e.setAttribute("iB",new _n(a,4));let c=new Ee({side:re,transparent:!0,depthWrite:!1,uniforms:{...Ce,uAmt:{value:1},uFace:{value:[new Be,new Be]}},vertexShader:`
      attribute vec4 iA, iB; uniform float uLoop, uAmt; uniform vec4 uFace[2]; varying vec3 vC; varying float vA; varying vec2 vQ;
      mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
      mat3 ry(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
      void main(){
        float T = 6.2831853; vQ = position.xz;
        float life = fract(iA.x + uLoop*iA.w);
        vec3 c = vec3(mix(15.0,-13.0,life), iA.y + 1.4*(1.0-life) - 0.6*sin(life*T*1.5+iB.w*T)*0.6, iA.z);
        c.y += 0.35*sin(T*(life*4.0+iB.y)); c.z += 0.6*sin(T*(life*3.0+iB.w));
        float a = T*(uLoop*floor(iB.z) + iB.y), b = T*(uLoop*floor(iB.z*0.6+2.0) + iB.w);
        vec3 q = ry(b)*rx(a)*(position*iB.x);
        vec3 nn = normalize(ry(b)*rx(a)*vec3(0.0,1.0,0.0));
        vec4 v = viewMatrix*vec4(c+q,1.0);
        gl_Position = projectionMatrix*v;
        float k = 0.55 + 0.45*abs(dot(nn, normalize(vec3(-0.2,0.8,0.5))));
        vC = mix(vec3(0.82,0.20,0.36), vec3(0.95,0.52,0.62), iB.w)*k;
        vA = smoothstep(0.0,0.08,life)*smoothstep(1.0,0.88,life)*step(iB.w*0.999, uAmt)*smoothstep(1.1,2.1,-v.z);
        vec3 e = (viewMatrix*vec4(c,1.0)).xyz;
        for (int i = 0; i < 2; i++) {                                       // \uB450 \uC0AC\uB78C\uC758 \uC5BC\uAD74 \uC55E\uC740 \uAC00\uB9AC\uC9C0 \uC54A\uB294\uB2E4
          vec3 h = (viewMatrix*vec4(uFace[i].xyz,1.0)).xyz;
          float d = length(e.xy*(h.z/min(e.z,-0.1)) - h.xy);                 // \uC5BC\uAD74 \uAE4A\uC774\uC5D0\uC11C \uC7B0 \uAC70\uB9AC
          vA *= 1.0 - uFace[i].w*smoothstep(-0.05,0.20,e.z-h.z)*smoothstep(0.54,0.36,d);
        }
      }`,fragmentShader:"varying vec3 vC; varying float vA; varying vec2 vQ; void main(){ if (vA < 0.01) discard; float r = clamp(vQ.y*0.5+0.5,0.0,1.0); vec3 c = mix(vC*vec3(1.10,1.35,1.25), vC*vec3(0.86,0.62,0.72), r) * (1.0-0.22*smoothstep(0.05,0.0,abs(vQ.x))); gl_FragColor = vec4(c, vA*0.95); }"}),l=new Ot(e,c);return l.frustumCulled=!1,l.renderOrder=28,l}function nv(){let n=Ge(77),t=460,e=new os;e.instanceCount=t,e.setAttribute("position",new ue(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]);let i=new Float32Array(t*4);for(let o=0;o<t;o++)i.set([n.range(-15,15),n(),n.range(-11,8.5),n()],o*4);e.setAttribute("iA",new _n(i,4));let s=new Ee({side:re,transparent:!0,depthWrite:!1,blending:ui,uniforms:{...Ce,uAmt:{value:0}},vertexShader:`
      attribute vec4 iA; uniform float uLoop, uAmt; uniform vec2 uRes; varying vec2 vQ; varying float vA;
      void main(){
        float life = fract(iA.y + uLoop*(9.0+floor(iA.w*4.0)));
        vec3 c = vec3(iA.x - life*0.5, mix(11.0,-4.6,life), iA.z);
        vec3 dir = normalize(vec3(0.035,1.0,0.0));
        vec4 a = viewMatrix*vec4(c,1.0), b = viewMatrix*vec4(c+dir*(0.55+0.65*iA.w),1.0);
        vec2 d = normalize((b.xy-a.xy)+1e-5); vec2 nn = vec2(-d.y,d.x);
        float w = max(0.0040, 0.95*(-a.z)/(projectionMatrix[1][1]*uRes.y*0.5));
        vec4 v = mix(a,b,position.y); v.xy += nn*position.x*w;
        gl_Position = projectionMatrix*v;
        vQ = position.xy;
        vA = uAmt*(0.35+0.65*iA.w)*smoothstep(0.0,0.06,life)*smoothstep(1.0,0.80,life)*smoothstep(1.8,4.8,-a.z);
      }`,fragmentShader:`
      varying vec2 vQ; varying float vA;
      void main(){                                                 // \uC544\uB798 \uB05D\uC774 \uBC1D\uACE0 \uC704\uB85C \uC2A4\uB7EC\uC9C0\uB294 \uC740\uC2E4 \uD55C \uAC00\uB2E5
        float y = clamp(vQ.y,0.0,1.0), a = clamp(1.0-vQ.x*vQ.x,0.0,1.0)*pow(1.0-y,1.7)*vA;
        gl_FragColor = vec4(vec3(0.56,0.72,1.0)*a*0.58 + vec3(1.0,0.90,0.72)*a*smoothstep(0.07,0.0,y)*0.55, 1.0);
      }`}),r=new Ot(e,s);return r.frustumCulled=!1,r.renderOrder=34,r}function Td(){let n=new ne,t=ev(),e=nv();return n.add(t,e),{group:n,face(i,s,r,o,a){t.material.uniforms.uFace.value[i].set(r,o,a,s?1:0)},petal(i){t.material.uniforms.uAmt.value=i,t.visible=i>0},rain(i){e.material.uniforms.uAmt.value=i,e.visible=i>.002}}}var Ed="data:font/woff2;base64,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";var Cd="data:font/woff2;base64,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";var Rd="data:font/woff2;base64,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";var Pd="data:font/woff2;base64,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";var Id="data:font/woff2;base64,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";var lv=[[Ed,"U+C6B0"],[Cd,"U+C6D4, U+C9C1"],[Rd,"U+C11D"],[Pd,"U+ACAC, U+B140"],[Id,"U+CE60"]];async function Ld({pitch:n,x:t,y:e,h:i}){await Promise.allSettled(lv.map(async([y,m])=>{let M=new FontFace("Song Myung",`url(${y}) format("woff2")`,{unicodeRange:m});document.fonts.add(await M.load())}));let s=512,r=1536,[o,a]=ti(s,r);a.textAlign="center",a.textBaseline="middle";let c=y=>`${y}px "Song Myung", "Nanum Myeongjo", AppleMyungjo, Batang, serif`;a.fillStyle="#f00",a.font=c(290),[..."\uCE60\uC6D4\uCE60\uC11D"].forEach((y,m)=>a.fillText(y,s*.56,165+m*292+(m>1?26:0)));let l=178,h=s*.56-l/2,d=r-226;a.fillStyle="#0f0";let f=Ge(12);a.beginPath();let p=(y,m)=>{for(let M=0;M<=y;M++){let[E,C]=m(M/y);a.lineTo(h+E*l+f.range(-2.4,2.4),d+C*l+f.range(-2.4,2.4))}};p(14,y=>[.05+.9*y,0]),p(14,y=>[1,.05+.9*y]),p(14,y=>[.95-.9*y,1]),p(14,y=>[0,.95-.9*y]),a.closePath(),a.fill(),a.globalCompositeOperation="lighter",a.fillStyle="#00f",a.font=c(80);let g=[["\uACAC",.735,.285],["\uC6B0",.735,.735],["\uC9C1",.275,.285],["\uB140",.275,.735]];for(let[y,m,M]of g)a.save(),a.translate(h+m*l,d+M*l),a.scale(.92,1.04),a.fillText(y,0,3),a.restore();let _=gi(o,{aniso:8}),x=390,u=i*x,v=u*s/r,b=n*Math.PI/180,S=new Ee({depthWrite:!1,depthTest:!1,blending:Ci,blendSrc:Rs,blendDst:Ri,uniforms:{...Ce,uTex:{value:_},uShow:{value:0},uGone:{value:0}},vertexShader:"varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*mat4(mat3(viewMatrix))*modelMatrix*vec4(position,1.0); }",fragmentShader:`
      varying vec2 vU; uniform sampler2D uTex, uNoise; uniform float uShow, uGone;
      void main(){
        vec3 t = texture2D(uTex, vU).rgb;
        float n = texture2D(uNoise, vU*vec2(0.9,2.7)).r, n2 = texture2D(uNoise, vU*vec2(3.0,9.0)).g;
        // \uC704\uC5D0\uC11C \uC544\uB798\uB85C, \uBA39\uC774 \uC2A4\uBBF8\uB4EF \uB098\uD0C0\uB09C\uB2E4
        float p = uShow*1.75 - (1.0-vU.y)*0.95 - (n-0.5)*0.55;
        float ink = smoothstep(0.0,0.34,p);
        float body = smoothstep(0.62-0.34*ink, 0.72-0.20*ink, t.r + (n2-0.5)*0.30*(1.0-ink)) * ink;
        vec3 gold = mix(vec3(0.72,0.47,0.17), vec3(1.0,0.80,0.46), smoothstep(0.30,0.72,n*0.6+n2*0.4));
        float sp = smoothstep(0.05,0.30,uShow*1.6-1.18);                                          // \uB099\uAD00\uC740 \uB9E8 \uB05D\uC5D0 \uCC0D\uD78C\uB2E4
        float seal = smoothstep(0.4,0.6,t.g)*sp*(1.0-0.28*smoothstep(0.55,0.70,n2));
        float carve = smoothstep(0.4,0.6,t.b);
        vec3 c = gold*1.02; float a = body*0.96;
        vec3 red = mix(vec3(0.62,0.055,0.040), vec3(0.95,0.83,0.66), carve*0.92);
        c = mix(c, red, step(0.02,seal)); a = max(a, seal*0.96);
        a *= 1.0-uGone;
        gl_FragColor = vec4(c, a);
      }`}),T=new Ot(new Ln(2*v,2*u),S);return T.position.set(t*x,Math.sin(b)*x+Math.cos(b)*e*x,-Math.cos(b)*x+Math.sin(b)*e*x),T.rotation.x=b,T.renderOrder=-90,T.frustumCulled=!1,{mesh:T,set(y,m){S.uniforms.uShow.value=y,S.uniforms.uGone.value=m,T.visible=y>0&&m<1}}}function Dd(){let n=new Ee({transparent:!0,depthWrite:!1,blending:ui,uniforms:{...Ce,uAge:{value:0},uAmt:{value:0}},vertexShader:`
      varying vec2 vQ;
      void main(){
        vQ = position.xy*2.0;
        vec4 c = viewMatrix*modelMatrix*vec4(0.0,0.0,0.0,1.0);
        c.xy += position.xy*1.5; c.z += 0.22;                     // \uB298 \uD654\uBA74\uC744 \uBC14\uB77C\uBCF4\uACE0, \uC190\uBCF4\uB2E4 \uC870\uAE08 \uC55E\uC5D0 \uB193\uC778\uB2E4
        gl_Position = projectionMatrix*c;
      }`,fragmentShader:`
      varying vec2 vQ; uniform float uAge, uAmt;
      void main(){
        float d = length(vQ), a = max(uAge,0.0);
        float pop = smoothstep(0.0,0.16,a)*exp(-a*2.1), stay = smoothstep(0.1,0.9,a);
        float core = exp(-d*d*900.0)*1.25 + exp(-d*22.0)*0.42;
        float ray = exp(-abs(vQ.x)*70.0)*exp(-abs(vQ.y)*5.5) + exp(-abs(vQ.y)*70.0)*exp(-abs(vQ.x)*7.5);
        vec3 c = vec3(1.0,0.86,0.58)*(core*(pop*1.05+stay*0.10) + ray*pop*0.62) + vec3(1.0,0.66,0.30)*exp(-d*5.5)*(pop*0.26+stay*0.10);
        for (int i = 0; i < 14; i++) {                            // \uD769\uC5B4\uC9C0\uBA70 \uB5A0\uC624\uB974\uB294 \uBCC4\uAC00\uB8E8
          float k = float(i), an = k*2.39996, sp = 0.16+0.26*fract(k*0.618), life = clamp(a/(1.1+0.9*fract(k*0.377)),0.0,1.0);
          vec2 p = vec2(cos(an),sin(an)*0.8)*sp*(1.0-pow(1.0-life,2.2)) + vec2(0.03*sin(a*3.0+k), 0.26*life*life);
          float r = length(vQ-p);
          c += mix(vec3(1.0,0.80,0.46), vec3(0.80,0.90,1.0), step(0.6,fract(k*0.27)))*exp(-r*r*9000.0)*smoothstep(0.0,0.10,life)*pow(1.0-life,1.3)*1.15;
        }
        gl_FragColor = vec4(c*uAmt*smoothstep(1.0,0.75,d), 1.0);
      }`}),t=new Ot(new Ln(1,1),n);return t.frustumCulled=!1,t.renderOrder=45,t.visible=!1,{mesh:t,set(e,i,s){n.uniforms.uAge.value=e,n.uniforms.uAmt.value=i,t.position.set(0,s,0),t.visible=e>0&&i>.002}}}var cv=[.0085,.011,.026],ro={uWave:{value:-10},uWaveAmp:{value:0},uStep:{value:[0,1,2,3].map(()=>new Be(0,0,0,0))}},oh=Pe("#f7f1e2");function Nd(n,t,e,i,s,r,o,a,c=.5){let l=Math.cos(i),h=-Math.sin(i),d=-h,f=l,p=6,g=[];for(let _=0;_<p;_++){let x=_/(p-1),u=r*(x<c?.62+.38*(x/c):Math.sqrt(Math.max(0,1-Math.pow((x-c)/(1-c),2.4)))+.03),v=[];for(let b of[-1,1])v.push(n.vert({position:[t+l*s*x+d*u*b,o-.004*x*x,e+h*s*x+f*u*b],normal:[d*b*.22,1,f*b*.22],uv:[b,x],color:a(x,b),aK:1}));g.push(v)}for(let _=0;_<p-1;_++)n.quad(g[_][0],g[_][1],g[_+1][1],g[_+1][0])}function hv(n){let t=new Cn({position:3,normal:3,uv:2,color:3,aW:1,aK:1}),e=n?1:1.14,r=Xn((u,v,b)=>{let S=Ve(u,v,b,0,0,0,.061*e,.057*e,.14);return S=ae(S,$e(u,v,b,0,.006,.055,0,.04,.148,.054*e,.041*e),.085),S=ae(S,Ls(u,v,b,0,.046,.16,.0425*e),.045),S=ae(S,Ve(u,v,b,0,.008,-.135,.036,.024,.085),.085),S},[-.1,-.09,-.245],[.1,.12,.235],.0138,(u,v,b,S,T)=>{let y=cv;if(n){let m=Bt((-T-.05)*2.4)*Bt((.075-b)*18)*Bt((b+.135)*16),M=Bt((Math.abs(u)-.03)*40)*Bt((.03-v)*40)*Bt((.06-b)*18)*Bt((b+.1)*18),E=Bt((Math.abs(u)-.026)*60)*Bt((v-.018)*60)*Bt(1.15-Math.abs(b-.012)/.052);y=hn(y,oh,Bt(Math.max(m,M,E)))}else y=[.007,.0078,.019];return y});t.add(r,null,u=>({uv:[u.position[0]*9,u.position[2]*9],aW:0,aK:0}));let o=new Nr(n?.0165:.021,n?.075:.092,6,1),a=new ge().makeRotationX(Math.PI/2+.16).setPosition(0,.04,.16+(n?.068:.08));t.add(o,a,{color:[.03,.035,.06],aW:0,aK:4});for(let u of[-1,1]){let v=new B(u*.8,.34,.5).normalize(),b=.0425*e-.0015;t.add(new nn(.0118,9,7),new ge().makeTranslation(v.x*b,.046+v.y*b,.16+v.z*b),S=>({color:n?[1,.84,.5]:[.86,.9,1],uv:[S.normal[0]*v.x+S.normal[1]*v.y+S.normal[2]*v.z,0],aW:0,aK:2}))}let c=u=>n?hn([.01,.045,.075],[.016,.105,.12],u):hn([.012,.016,.04],[.028,.03,.085],u),l=7;for(let u=0;u<l;u++){let v=(u-(l-1)/2)/((l-1)/2),b=Math.abs(v),S=n?et(.4,.2,Math.pow(b,.8)):et(.205,.185,b),T=Math.PI/2-v*(n?.2:.36);Nd(t,v*.016,-.165,T,S,n?.0175:.024,.012-b*.006,y=>c(y),.72)}let h=.04,d=.03,f=[.04,.06],p=[.135,.022],g=[.236,.082],_=[.312,.06],x=(u,v,b)=>{let S=n?[.012,.04,.075]:[.013,.017,.045];if(n){let T=Bt((u-.14)*8)*Bt((.86-u)*8)*(v>0?1:.35)*(b<7?1:0);return hn(S,oh,T*.92)}return hn(S,[.03,.035,.1],u*.7)};for(let u of[1,-1]){let v=t.count,b=(y,m,M,E,C,D,U,I)=>Nd(t,y,m,M,E,C,D,U,I),S=9;for(let y=S-1;y>=0;y--){let m=y/(S-1),M=[.2,.222,.23,.228,.22,.208,.196,.186,.18][y]*(n?.94:1.1);b(et(_[0],g[0],m),et(_[1],g[1]-.02,m),et(.02,1.36,Math.pow(m,.92)),M,n?.0175:.0195,d-.0012*(S-y),(E,C)=>x(E,C,y),.6)}let T=8;for(let y=0;y<T;y++){let m=y/(T-1);b(et(g[0]-.012,p[0]-.05,m),et(g[1]-.03,p[1]+.012,m),et(1.42,1.66,m),(n?.16:.176)*et(1.04,.94,m),.0205,d+.0014*y,M=>c(M),.7)}for(let y=0;y<2;y++){let E=y?10:8,C=d+.008+y*.004,D=y?.046:.084,U=[];for(let I=0;I<4;I++){let F=[];for(let k=0;k<25;k++){let G=k/24,V=I/3,H=G<.62?et(f[0],g[0],G/.62):et(g[0],_[0],(G-.62)/.38),z=G<.62?et(f[1],g[1],G/.62)+.01*Math.sin(G/.62*Math.PI):et(g[1],_[1],(G-.62)/.38),P=D*(1-.45*G)*V*(.86+.22*Math.sqrt(Math.abs(Math.sin(G*Math.PI*E)))*V),J=n?Bt(1.2-G*5.2)*(y?1:.7):0;F.push(t.vert({position:[H,C-.01*V*V-(V===0?.011:0),z+.004-P],normal:[0,1,V===0?.9:-.25],uv:[G*E,V],aK:3,color:hn(n?[.012,.026,.056]:[.012,.015,.038],oh,J)}))}U.push(F)}for(let I=0;I<3;I++)for(let F=0;F<24;F++)t.quad(U[I][F],U[I][F+1],U[I+1][F+1],U[I+1][F])}if(u<0)for(let y=v;y<t.count;y++)t.data.position[y*3]*=-1,t.data.normal[y*3]*=-1;for(let y=v;y<t.count;y++){let m=t.data.position[y*3];t.data.aW[y]=u*Math.max(1e-4,Math.abs(m)-h)}}return t.build()}var uv="attribute float aW, aK; attribute vec3 iF; varying float vK; varying vec2 vF;",dv=`
  vK = aK; vF = uv;
  if (aW != 0.0) {
    float sg = sign(aW), r = abs(aW), b1 = 0.175;
    float a1 = iF.x, a2 = iF.y;
    float t = smoothstep(b1-0.05, b1+0.05, r), yo = p.y - 0.030;
    vec2 pi = vec2(cos(a1)*r - sin(a1)*yo, sin(a1)*r + cos(a1)*yo);
    float a3 = a1 + a2*(1.0+0.6*smoothstep(b1,0.45,r));
    vec2 po = vec2(cos(a1)*b1, sin(a1)*b1) + vec2(cos(a3)*(r-b1) - sin(a3)*yo, sin(a3)*(r-b1) + cos(a3)*yo);
    vec2 q = mix(pi, po, t);
    p.x = sg*(0.040 + q.x); p.y = 0.030 + q.y;
    p.z -= iF.z*r*r*1.5;
    float an = mix(a1, a3, t); float nx = n.x*sg;
    n = vec3(sg*(cos(an)*nx - sin(an)*n.y), sin(an)*nx + cos(an)*n.y, n.z);
  }`;function fv(n){return Yt({vcol:!0,side:re,rim:.42,wash:.35,uniforms:ro,vertHead:uv,vert:dv,fragHead:"varying float vK; varying vec2 vF; uniform float uWave, uWaveAmp; uniform vec4 uStep[4];",frag:`
      float nv = abs(dot(N,V)), fr0 = sq(1.0-nv), ln = 0.0, sil = 0.0, wk = 0.0;
      vec3 line = ${n?"vec3(0.22,0.46,0.56)":"vec3(0.24,0.31,0.56)"};
      if (vK < 0.5 || vK > 3.5) {
        // \uBAB8\uD1B5: \uBE44\uB298\uCC98\uB7FC \uD3EC\uAC20 \uC794\uAE43. \uAC00\uAE4C\uC774\uC11C\uB9CC \uBCF4\uC774\uACE0 \uBA40\uC5B4\uC9C0\uBA74 \uC2A4\uB7EC\uC9C4\uB2E4
        vec2 q = vec2(atan(vO.x, vO.y-0.010)*2.7056, -vO.z*50.0 - 7.0*smoothstep(0.06,0.20,vO.z));
        float r0 = floor(q.y), f = q.y-r0;
        float xa = fract(q.x+0.5*mod(r0+1.0,2.0))-0.5, xb = fract(q.x+0.5*mod(r0,2.0))-0.5;
        float ra = length(vec2(xa, f+1.0)*vec2(1.92,0.72)), rb = length(vec2(xb, f)*vec2(1.92,0.72));
        float rho = ra < 1.0 ? ra : min(rb,1.0), cx = ra < 1.0 ? xa : xb;
        float px = max(fwidth(vO.z), max(fwidth(vO.x), fwidth(vO.y)))*55.0, fine = (1.0-smoothstep(0.06,0.34,px))*step(vK,0.5);
        ${n?"wk = clamp((vC.g-0.03)/0.80,0.0,1.0); wk = smoothstep(0.47,0.53, wk + (rho-0.62)*0.34*fine); alb = mix(vec3(0.0085,0.0110,0.0260), vec3(0.93,0.87,0.75), wk);":""}
        ln = max(smoothstep(0.90-0.14*min(px,1.0),1.0,rho), smoothstep(0.045,0.012,abs(cx))*smoothstep(0.92,0.62,rho)*0.55)*fine;
        alb *= mix(1.0, 0.80+0.30*rho, fine);
        alb = mix(alb, mix(line*0.62, vec3(0.26,0.32,0.46), wk), ln*mix(0.27,0.24,wk));
        sil = smoothstep(0.40,0.12,nv)*(1.0-0.55*wk);
      }
      float dk = 1.0 - smoothstep(0.10, 0.45, alb.g);            // \uAC80\uC740 \uAE43\uC778\uC9C0
      vec3 sheen = ${n?"vec3(0.020,0.100,0.130)":"vec3(0.030,0.045,0.130)"};
      alb += sheen*dk*(0.10 + 0.60*fr0);
      if (vK > 0.5 && vK < 1.5) {                                // \uAE43: \uAC00\uC7A5\uC790\uB9AC\uC640 \uAE43\uB300\uB97C \uC138\uD544\uB85C
        float e = smoothstep(0.80,0.95,abs(vF.x)) * smoothstep(0.02,0.25,vF.y);
        e = max(e, smoothstep(0.93,1.0,vF.y));
        float shaft = 1.0 - smoothstep(0.02,0.07+fwidth(vF.x),abs(vF.x));
        float barb = smoothstep(0.55,1.0,sin((vF.y*34.0 + abs(vF.x)*9.0)))*0.12;
        alb = mix(alb, mix(line, vec3(0.10,0.13,0.24), 1.0-dk), (e*0.62 + shaft*0.26 + barb*dk)*mix(0.40,1.0,dk));
        ln = max(e, shaft*0.55);
      } else if (vK > 2.5 && vK < 3.5) {                         // \uB36E\uAE43
        ${n?"float wc = smoothstep(0.42,0.56,(vC.g-0.03)/0.80); alb = mix(vec3(0.012,0.026,0.056), vec3(0.93,0.87,0.75), wc); dk = 1.0-wc;":""}
        float u0 = abs(fract(vF.x)-0.5)*2.0, uw = fwidth(vF.x)*2.0;                               // 0 \uAE43\uB300, 1 \uAE43\uACFC \uAE43 \uC0AC\uC774
        float sc = max(smoothstep(0.88-uw,1.0,u0)*smoothstep(0.25,0.7,vF.y), smoothstep(0.90,1.0,vF.y));
        sc = max(sc, smoothstep(0.10+uw,0.03,u0)*0.45*smoothstep(0.15,0.4,vF.y))*(1.0-smoothstep(0.5,1.4,uw));
        alb *= mix(1.25, 0.80, u0*smoothstep(0.2,0.8,vF.y));
        alb = mix(alb, ${n?"vec3(0.20,0.38,0.48)":"vec3(0.20,0.24,0.46)"}, sc*0.55*dk);
        ln = sc*0.7;
      } else if (vK > 1.5 && vK < 2.5) {                         // \uB208
        float pu = smoothstep(0.66,0.74,vF.x);
        alb = mix(vC*0.55, vec3(0.004), pu); emi = vC*0.34*(1.0-pu) + vec3(0.9)*smoothstep(0.985,0.995,dot(N,normalize(V+vec3(0.1,0.5,0.2))))*pu;
      }
      emi += vec3(0.70,0.47,0.19)*sil*0.50;                                       // \uAC80\uC740 \uB4F1\uC744 \uAC00\uB974\uB294 \uAE08\uB2C8 \uC724\uACFD
      float wv = exp(-sq((abs(vP.x)-uWave)/1.25))*uWaveAmp*exp(-sq(sq(vP.z/1.7)));   // \uB2E4\uB9AC\uAC00 \uB2E4 \uC774\uC5B4\uC9C0\uB294 \uC21C\uAC04 \uBC88\uC9C0\uB294 \uAE08\uBE5B
      for (int i = 0; i < 4; i++) { float d = length(vP.xz-uStep[i].xy)-uStep[i].z; wv += uStep[i].w*(exp(-d*d*60.0)*0.75 + exp(-sq(d+uStep[i].z)*26.0)*0.55); }   // \uBC1C \uB514\uB518 \uC790\uB9AC\uC758 \uC794\uBB3C\uACB0
      emi += vec3(1.0,0.66,0.25)*wv*(ln*0.62 + sil*1.6 + fr0*0.42*step(vK,0.5) + (1.0-dk)*0.26 + 0.030);
    `})}var xi={L:9,H:2.35},vi=n=>xi.H*(1-Math.pow(Math.min(1,Math.abs(n)/xi.L),2.15)),pv=n=>(vi(n+.02)-vi(n-.02))/.04,mv=2.7,Ud=9.6;function Fd(){let n=Ge(4242),t=[],e=(P,J,Q,mt,X)=>{for(let ot=0;ot<Q;ot++){let ft=(ot-(Q-1)/2)*mt+X,nt=P<0?-1:1,ut=Math.abs(ft)>(Q-1)/2*mt*.75;t.push({x:P+n.range(-.05,.05),z:ft+n.range(-.04,.04),layer:J,side:nt,edge:ut})}},i=0;for(let P=-xi.L+.1;P<=xi.L;P+=.365,i++)e(P,0,4,.6,i%2?.15:-.15);for(let P=-xi.L+.2;P<=xi.L;P+=.47,i++)e(P,1,3,.66,i%2?.2:-.2);for(let P=-xi.L+.1;P<=xi.L;P+=.56,i++)Math.abs(P)>3.4&&e(P,2,3,.62,i%2?.15:-.15);for(let P=-xi.L+.1;P<=xi.L;P+=.6,i++)Math.abs(P)>6.2&&e(P,3,2,.7,i%2?.2:-.2);let s=(P,J,Q)=>new B(P,J,Q);for(let P of t){P.magpie=n()<.55;let J=P.side,Q=pv(P.x);P.size=n.range(1.24,1.42)*(P.magpie?1:1.03);let mt=[0,.17,.36,.58][P.layer];P.slot=s(P.x,vi(P.x)-.1*P.size-mt+(P.layer?n.range(-.05,.05):0),P.z),P.yaw=(J<0?Math.PI/2:-Math.PI/2)+n.range(-.2,.2)*(P.layer?2:1)+(P.edge?-J*Math.sign(P.z)*-.16:0),P.pitch=-J*Q*.85+.1+n.range(-.05,.05),P.pitch=Math.atan(-J*Q)+.09+n.range(-.05,.05);let X=1-Math.abs(P.x)/xi.L;P.land=et(mv,Ud,Math.pow(X,.82))+n.range(-.3,.18)-P.layer*.28,Math.abs(P.x)<.3&&P.layer===0&&(P.land=Ud+n.range(-.12,.15)),P.dur=Math.max(1.1,Math.min(n.range(4,5.4),P.land-.45)),P.ph=n(),P.freq=n.range(2.3,3.1);let ot=n()<.42,ft=ut=>n.gauss()*ut,nt=[];ot?(nt.push(s(J*n.range(6,15)+ft(1.5),n.range(5,9),n.range(31,38))),nt.push(s(J*n.range(5,11)+ft(1.2),n.range(4.5,8),n.range(12,17))),nt.push(s(et(P.x,J*7,.5)+ft(1),n.range(4.2,6.8),n.range(4,7)))):(nt.push(s(J*n.range(30,40),n.range(10,17),n.range(-44,-26))),nt.push(s(J*n.range(17,24)+ft(1.5),n.range(7,12),n.range(-22,-10))),nt.push(s(et(P.x,J*11,.62)+ft(1.1),n.range(4.6,7.8),n.range(-9,1)))),nt.push(P.slot.clone().add(s(J*n.range(1.5,2.4),n.range(.8,1.5)-(P.layer?.9:0),ft(.35)))),nt.push(P.slot.clone()),P.path=nt,P.far=ot?[s(nt[0].x*1.6,nt[0].y+4,-34),s(nt[1].x*1.2,nt[1].y+.5,-15-n()*4),s(nt[2].x,nt[2].y-.8,-5.5+ft(.8)),nt[3],nt[4]]:nt}let r=[];for(let P=0;P<46;P++){let J=n()<.5?-1:1;r.push({free:!0,magpie:n()<.55,size:n.range(1.15,1.45),ph:n(),freq:n.range(2.2,3),side:J,cx:n.range(-2.5,2.5),cy:n.range(2.4,5.4),cz:n.range(-4.5,-1),rx:n.range(8,14),rz:n.range(5,11),ry:n.range(.4,1.4),laps:n()<.6?2:3,dir:J,join:n.range(4.6,9.5),from:s(J*n.range(30,42),n.range(9,16),n.range(-40,-20)),k:P/46+n.range(-.006,.006),g:[Bt(n.gauss(),-1.8,1.8),Bt(n.gauss(),-1.8,1.8),Bt(n.gauss(),-1.8,1.8)],u:P*.618034%1})}let o=[...t,...r],a=o.filter(P=>P.magpie),c=o.filter(P=>!P.magpie),l=new ne,h=(P,J)=>{let Q=hv(J),mt=new _n(new Float32Array(P.length*3),3).setUsage(pi);Q.setAttribute("iF",mt);let X=new Ti(Q,fv(J),P.length);return X.instanceMatrix.setUsage(pi),X.frustumCulled=!1,l.add(X),{arr:P,mesh:X,iF:mt}},d=[h(a,!0),h(c,!1)],f=(P,J,Q)=>{let mt=P.length-1,X=Bt(J)*mt,ot=Math.min(mt-1,Math.floor(X)),ft=X-ot,nt=P[Math.max(0,ot-1)],ut=P[ot],ht=P[ot+1],ce=P[Math.min(mt,ot+2)],Dt=ft*ft,de=Dt*ft;for(let ee of["x","y","z"])Q[ee]=.5*(2*ut[ee]+(ht[ee]-nt[ee])*ft+(2*nt[ee]-5*ut[ee]+4*ht[ee]-ce[ee])*Dt+(3*ut[ee]-nt[ee]-3*ht[ee]+ce[ee])*de);return Q},p=(P,J)=>{let Q=(J-(P.land-P.dur))/P.dur;return Q>=1?1:Q<=0?Q*0:1-Math.pow(1-Q,1.45)},g=new B,_=new B,x=new B,u=new B,v=new B,b=new an,S=new an,T=new ge,y=new B,m=new B,M=new an,E=new an,C=new an,D=new B(1,0,0),U=new B(0,1,0),I=new B(0,0,1),F=(P,J,Q,mt)=>mt.copy(M.setFromAxisAngle(U,P)).multiply(E.setFromAxisAngle(D,-J)).multiply(C.setFromAxisAngle(I,Q)),k={1:{P:[s(-27,6.4,-9.5),s(-16,4,-5.2),s(-7.5,3,-3.4),s(3,3.3,-2.2)],w:[1.1,.5,1.25],t0:3.9,lead:1,span:2.9,dur:2.5},2:{P:[s(35,8.6,-9.5),s(22,5.3,-8),s(12,3.7,-6.6),s(1,3.2,-4.4)],w:[1.4,.55,1.3],t0:5.9,lead:1.4,span:3.1,dur:2.7}},G=(P,J,Q,mt)=>{let X=k[Q];if(X){let nt=(J-X.t0+X.lead-P.u*X.span)/X.dur+.25;return nt>1?mt.copy(X.P[3]).addScaledVector(u.copy(X.P[3]).sub(X.P[2]),(nt-1)*3):nt<0?mt.copy(X.P[0]).addScaledVector(u.copy(X.P[1]).sub(X.P[0]),nt*3):f(X.P,nt,mt),mt.x+=P.g[0]*X.w[0],mt.y+=P.g[1]*X.w[1]+.12*Math.sin(J*2.1+P.ph*20),mt.z+=P.g[2]*X.w[2],mt}if(Q>=5){let nt=st*(P.k+3*(J/20)),ut=4.5+P.g[0]*.42,ht=Q===6?9.5:6.35-1.1*pt(18.9,19.9,J);return mt.set(Math.cos(nt)*ut,ht+Math.sin(nt)*ut*.26+P.g[1]*.26+.14*Math.sin(nt*3+P.ph*9),-.6+Math.sin(nt)*ut),mt}let ot=st*(P.ph+P.dir*P.laps*(J/20)),ft=pt(P.join-4,P.join,J);if(mt.set(P.cx+Math.cos(ot)*P.rx,P.cy+Math.sin(ot*2+P.ph*9)*P.ry,P.cz+Math.sin(ot)*P.rz),Q===3){let nt=mt.z+2.5;mt.z=-2.5-Math.sqrt(nt*nt+2.5)}return ft<1?mt.lerp(u.copy(P.from),Math.pow(1-ft,1.3)):mt},V=[],H=(P,J)=>{for(let[Q,mt,X,ot,ft]of V){let nt=P.x-Q,ut=P.z-ot,ht=P.y<mt?P.y-mt:P.y>X?P.y-X:0,ce=Math.sqrt(nt*nt+ht*ht+ut*ut)+1e-4;if(ce<ft){let Dt=(ft-ce)/ce*J;P.x+=nt*Dt,P.y+=ht*Dt+(ft-ce)*.35*J,P.z+=ut*Dt}}return P};function z(P,J=[],Q=0,mt=[]){V=mt;let X=Q===4?.42:Q===6?.6:1;ro.uStep.value.forEach((ot,ft)=>{let nt=J[ft];nt?ot.set(nt.x,nt.z,.1+.85*nt.q,nt.glow*Math.pow(1-nt.q,1.5)):ot.set(0,0,0,0)});for(let{arr:ot,mesh:ft,iF:nt}of d){for(let ut=0;ut<ot.length;ut++){let ht=ot[ut],ce=1,Dt,de,ee=0,Ht=0,ze=1,Me=st*(ht.freq*(ht.free?1:X)*P+ht.ph*7);if(ht.free){H(G(ht,P,Q,g),1),H(G(ht,P+.05,Q,_),1),H(G(ht,P+.35,Q,x),1),x.sub(_),v.copy(_).sub(g);let pe=Math.atan2(v.x,v.z),Xt=Math.atan2(x.x,x.z),Xe=Math.atan2(Math.sin(Xt-pe),Math.cos(Xt-pe));F(pe,Math.atan2(v.y,Math.hypot(v.x,v.z)),Bt(-Xe*1.6,-.9,.9),b),Q===0&&(ze=pt(0,.6,P-Math.max(1.7,ht.join-4))),ce=.35+.65*pt(-.35,.35,Math.sin(st*(P*.31+ht.ph*5))),Dt=.16+ce*.72*Math.sin(Me),de=-.05+ce*.42*Math.sin(Me-1),g.y-=.03*ce*Math.sin(Me)}else{let pe=p(ht,P);ze=pt(0,.35,P-(ht.land-ht.dur));let Xt=pt(ht.land-.55,ht.land+.25,P);if(P<ht.land+.3){let L=1-Xt,at=Q===1||Q===2?ht.far:ht.path;H(f(at,pe,g),L),H(f(at,Math.min(1,p(ht,P+.05)+1e-4),_),L),H(f(at,Math.min(1,p(ht,P+.4)+2e-4),x),L),x.sub(_),v.copy(_).sub(g),pe>=.999&&v.set(-ht.side,0,0);let gt=Math.atan2(v.x,v.z),Tt=Math.atan2(x.x,x.z),it=Math.atan2(Math.sin(Tt-gt),Math.cos(Tt-gt));F(gt,Math.atan2(v.y,Math.hypot(v.x,v.z))+.55*pt(ht.land-1,ht.land-.35,P)*(1-Xt),Bt(-it*1.4,-.9,.9)*(1-Xt),b),F(ht.yaw,ht.pitch,0,S),b.slerp(S,Xt)}else g.copy(ht.slot),F(ht.yaw,ht.pitch,.05*Math.sin(st*(P*.23+ht.ph)),b);let Xe=.4+.6*pt(-.3,.3,Math.sin(st*(P*.35+ht.ph*5))),Fe=Math.max(Xe,pt(ht.land-1.3,ht.land-.6,P)),Se=ht.edge||ht.layer?.17+.15*pt(.2,.9,Math.sin(st*(P*.19+ht.ph*3))):.035+.05*pt(.55,1,Math.sin(st*(P*.23+ht.ph*3))),be=et(Fe,Se*(.4+.6*X),Xt);if(Dt=et(.16,ht.layer?.02:.045,Xt)+be*.8*Math.sin(Me),de=et(-.05,ht.layer?-.16:-.1,Xt)+be*.45*Math.sin(Me-1),ee=et(0,.1,Xt),g.y+=-.028*be*Math.sin(Me)+Xt*.012*Math.sin(st*(P*.5+ht.ph)),Xt>.9)for(let L of J){let at=ht.slot.x-L.x,gt=ht.slot.z-L.z,Tt=at*at+gt*gt;Tt<1.6&&(Ht=Math.max(Ht,L.w*Math.exp(-Tt/.14)))}g.y-=Ht*.075}y.set(ht.size*(1+.06*Ht),ht.size*(1-.16*Ht),ht.size).multiplyScalar(ze),T.compose(g,b,y),ft.setMatrixAt(ut,T),nt.setXYZ(ut,Dt,de,ee)}ft.instanceMatrix.needsUpdate=!0,nt.needsUpdate=!0}}return{group:l,update:z,count:o.length}}var Ji=.84,gv=[[1.394,.038,.038,-.022],[1.366,.062,.055,-.01],[1.34,.108,.066,-.009],[1.308,.146,.078,-.005],[1.262,.157,.092,.002],[1.205,.146,.105,.009],[1.152,.143,.111,.009],[1.106,.158,.124,.006],[1.098,.15,.116,.006]],Od=n=>.55*Math.sin(13*n+.9*Math.sin(2*n+1))+.3*Math.sin(8*n+2.1+.6*Math.sin(3*n))+.15*Math.sin(21*n+.7);function Bd(){let n=new ne,t=new ne,e=new ne;t.position.y=Ji,e.position.y=-Ji,t.add(e),n.add(t);let i=pl(gv,2.25),s=new cn(57,30,{wrapU:!0});s.update((L,at,gt)=>{i(L*st,at,0,gt),at>.8&&(gt[1]+=.01*(1-Math.cos(L*st))*pt(.8,1,at)*.5)});let r="#f0cf6e",o="#7a2350";e.add(_e(s.geo,Yt({color:r,side:re,rim:.5,fragHead:fl,frag:`
      ao = mix(0.70,1.0,smoothstep(1.375,1.30,vO.y));
      float arm = smoothstep(0.128,0.142,abs(vO.x))*smoothstep(1.31,1.27,vO.y)*smoothstep(1.13,1.17,vO.y);
      alb = mix(alb, vec3(${Pe(o).map(L=>L.toFixed(4)).join()}), arm*0.92);           // \uACC1\uB9C8\uAE30
      float front = step(0.0, vO.z);
      float seam = exp(-sq((vO.x + 0.036)/0.0022))*front*smoothstep(1.215,1.20,vO.y);
      alb *= 1.0 - 0.45*seam;
      alb = mix(alb, vec3(0.93,0.735,0.60)*0.86, neck(vUv));
      if (!gl_FrontFacing) alb *= 0.35;`})));let a=()=>Yt({color:o,side:re,rim:.45,wash:.5}),c=()=>Yt({color:"#fffaf0",side:re,rim:.3,wash:.2}),l=[[Math.PI,.055],[2.2,.06],[1.45,.085],[.8,.17],[.36,.33],[.02,.485],[-.27,.615]],h=[[-Math.PI,.055],[-2.2,.06],[-1.45,.085],[-.86,.16],[-.5,.265],[-.2,.375],[.05,.47]],d=L=>.72+.34*pt(.3,.75,L);e.add(_e(Bi(i,h,.036,.0035,.004,44,d),a(),{width:.003})),e.add(_e(Bi(i,l,.038,.0075,.005,44,d),a(),{width:.003}));let f=l.slice(0,6),p=h.slice(0,6);e.add(new Ot(Bi(i,p,.0165,.0085,.003,44,null,1.15),c())),e.add(new Ot(Bi(i,f,.0165,.0135,.003,44,null,-1.15),c()));let g=169,_=30,x=new cn(g,_,{wrapU:!0}),u=new Float32Array(g*_);for(let L=0;L<_;L++)for(let at=0;at<g;at++)u[L*g+at]=Od(at/(g-1)*st);x.geo.setAttribute("aF",new ue(u,1));let v=Yt({color:"#cf2f3b",side:re,rim:.62,wash:1.15,uniforms:{uGold:{value:th()}},vertHead:"attribute float aF; varying float vF;",vert:"vF = aF;",fragHead:"varying float vF;"+eh,frag:`
      float v = vUv.y;
      alb = mix(vec3(0.66,0.050,0.075), vec3(0.50,0.022,0.060), smoothstep(0.15,0.95,v));
      alb = mix(alb, vec3(0.80,0.13,0.13), smoothstep(0.35,0.95,vF)*0.55);
      float val = smoothstep(-0.52,-0.88,vF);
      alb *= 1.0 - val*mix(0.30,0.62,smoothstep(0.0,0.35,v));
      ao = mix(0.55,1.0,smoothstep(0.0,0.10,v))*(1.0-0.25*val);
      vec2 g = vec2(vUv.x*11.0, (v-0.845)/0.098);
      float band = step(0.0,g.y)*step(g.y,1.0);
      float gm = texture2D(uGold, vec2(g.x,1.0-g.y)).r*band;
      alb = mix(alb, alb*0.72, band*0.6);
      alb = gilt(alb, gm*(0.86-0.4*val), N, V, emi);
      alb = mix(alb, vec3(0.90,0.84,0.74), smoothstep(0.984,0.990,v));       // \uC18D\uCE58\uB9C8 \uC790\uB77D
      if (!gl_FrontFacing) alb *= 0.22;`});n.add(_e(x.geo,v,{width:.0075}));let b=L=>et(1.17,.012,L),S=L=>(1-Math.pow(1-L,2.35))*pt(-.02,.17,L),T=L=>[et(.126,.44,S(L)),et(.106,.425,S(L))],y=L=>Bt((1.17-L)/(1.17-.012)),m=Xn((L,at,gt)=>{let Tt=Ve(L,at,gt,0,.026,0,.036,.03,.092);return Tt=ae(Tt,$e(L,at,gt,0,.028,.07,0,.056,.112,.016,.007),.03),Tt=ae(Tt,$e(L,at,gt,0,.04,-.048,0,.215,-.085,.029,.036),.03),ei(Tt,-(at-.004),.008)},[-.05,-.012,-.135],[.05,.255,.135],.0075),M=Yt({color:"#ffffff",rim:.45,wash:.5,frag:`
      float ed = mix(0.031, 0.054, smoothstep(-0.015,-0.078,vO.z));
      float s1 = ed - vO.y, s2 = vO.z - 0.040 + (vO.y-0.04)*0.25, sd = max(s1, s2), aw = fwidth(sd)+0.0006;
      float on = smoothstep(-aw,aw,sd);
      alb = mix(vec3(0.90,0.80,0.66), vec3(0.60,0.045,0.070), on);
      float cap = max(smoothstep(0.083-aw,0.083+aw, vO.z - 0.35*abs(vO.x)), smoothstep(0.074-aw,0.074+aw, -vO.z - 0.35*abs(vO.x)*step(0.0,on-0.5)));
      alb = mix(alb, vec3(0.030,0.200,0.215), cap*on);
      float gl = max(smoothstep(0.0024+aw,0.0024-aw*0.2,abs(sd-0.0030)), on*smoothstep(0.0020+aw,0.0020-aw*0.2,abs(vO.z-0.35*abs(vO.x)-0.080)));
      alb = mix(alb, vec3(0.80,0.56,0.24), gl*0.95); emi += vec3(0.30,0.19,0.06)*gl*0.5;
      alb = mix(alb, vec3(0.82,0.72,0.56), smoothstep(0.0075+aw,0.0075-aw,vO.y));`}),E=[0,1].map(()=>{let L=_e(m,M,{width:.004});return n.add(L),L}),C=()=>new hr({color:r,cuff:o,r0:.069,r1:.044,sag:.092,cuffAt:.83}),D=C(),U=C();e.add(D.group,U.group);let I=ml(),F=()=>Yt({color:"#fbdfc9",rim:.35,wash:.3}),k=L=>{let at=_e(I,F(),{width:.0032,color:"#2a1420"}),gt=new ne;return at.scale.set(L*.86,.86,.86),gt.add(at),e.add(gt),gt},G=k(-1),V=k(1),H=new ne;H.position.set(0,1.408,-.022);let z=gl("f");z.group.position.set(0,.118,.024),H.add(z.group),e.add(H);let P=new sn({n:22,width:.047,color:"#7a2350",color2:"#8a2a5c",gold:0}),J=new sn({n:22,width:.047,color:"#7a2350",color2:"#8a2a5c",gold:0}),Q=new sn({n:22,width:.043,color:"#7a2350",edge:.5});n.add(P.mesh,J.mesh),e.add(Q.mesh);let mt=[0,0,0];i(-.255,.6,.014,mt),Q.update((L,at)=>{let gt=L*st,Tt=.047*(1-Math.cos(gt)),it=.016*Math.sin(gt)*(.4+.6*Math.sin(gt*.5));at[0]=mt[0]+Tt*.98,at[1]=mt[1]+.006+it-Tt*.1,at[2]=mt[2]+.006+.01*Math.sin(gt*.5)-Tt*Tt*1.1},(L,at)=>{at[0]=-.1,at[1]=.86,at[2]=.5});let X=_e(new nn(.0165,14,10),a(),{width:.003});X.scale.set(1,1.25,.7),X.position.set(mt[0],mt[1],mt[2]+.004),e.add(X);let ot=new ne,ft=new Ot(new Qn(.0135,.0062,8,20),Yt({color:"#7fd0b4",rim:1.1,wash:.2}));ot.add(ft),n.add(ot);let nt=new cn(17,14,{wrapU:!0});n.add(_e(nt.geo,Yt({rim:.55,wash:.4,frag:`
      float cap = 1.0 - smoothstep(0.205,0.225,vUv.y);
      alb = mix(vec3(0.040,0.190,0.520), vec3(0.014,0.070,0.270), vUv.y);
      alb *= 0.72 + 0.60*smoothstep(-0.2,0.8,sin(vUv.x*6.2831853*9.0));
      alb = mix(alb, vec3(0.80,0.55,0.20)*(0.75+0.25*step(0.5,fract(vUv.y*22.0))), cap); emi += vec3(0.16,0.10,0.03)*cap;`}),{width:.0026,maxPx:2.4}));let ut=new sn({n:26,width:.078,color:"#a81e30",color2:"#8c1530",gold:.95,goldRep:5});n.add(ut.mesh);let ht=new sn({n:54,width:.26,color:"#d8f0e6",color2:"#f3c9d2",alpha:.42,across:9,glow:.1}),ce=new sn({n:54,width:.26,color:"#d8f0e6",color2:"#f3c9d2",alpha:.42,across:9,glow:.1});n.add(ht.mesh,ce.mesh);let Dt=le(.128,1.246,-.004),de=le(-.128,1.246,-.004),ee=le(),Ht=le(),ze=le(),Me=le(),pe=le(),Xt=le(),Xe=le(),Fe=le(),Se=new B,be=[{x:0,z:0,w:1},{x:0,z:0,w:1}];function yn(L){let{t:at,walk:gt=0,phase:Tt=0,lean:it=0}=L,[we,It]=L.flow||[0,0],Wt=Math.cos(it),R=Math.sin(it),w=(Ut,Ct)=>{let Ft=Ut.y-Ji;return Ct.set(Ut.x,Ji+Ft*Wt-Ut.z*R,Ft*R+Ut.z*Wt)},q=(Ut,Ct)=>{let Ft=Ut.y-Ji;return Ct.set(Ut.x,Ji+Ft*Wt+Ut.z*R,-Ft*R+Ut.z*Wt)};t.rotation.x=it,n.position.y=(L.y??0)+gt*.014*Math.abs(Math.cos(st*Tt))-.004;let[ct,tt,yt]=L.head||[0,0,0];H.rotation.set(-tt-it*.55,ct,yt,"YXZ"),z.setFace(L.face);let Mt=L.press??9,K=Ut=>Ut>Mt-.1?Mt-.1+.1*Math.tanh((Ut-Mt+.1)/.1):Ut,j=st*Tt,xt=Math.max(0,Math.cos(j-.35)),Pt=Math.max(0,-Math.cos(j-.35)),N=L.hike??0;x.update((Ut,Ct,Ft)=>{let oe=Ut*st,zt=Od(oe),[Te,te]=T(Ct),xn=1+et(.022,.082,pt(0,.5,Ct))*zt*(.45+.55*pt(0,.15,Ct))+.02*Ct*Math.sin(3*oe+st*at*.55),ii=Math.sin(oe),A=Math.cos(oe),O=ii*Te*xn,Z=A*te*xn+(A<0?.016*pt(.12,.03,Ct):0),W=b(Ct),Y=Math.pow(Math.max(0,-A),1.3);Z-=Y*.3*Math.pow(Ct,3.2),O*=1+.1*Y*Ct*Ct;let wt=(.095+.05*N)*gt*Ct*(1.15-.4*Ct),Lt=oe>Math.PI?oe-st:oe;Z+=wt*(xt*Math.exp(-(Lt-.5)*(Lt-.5)/.22)+Pt*Math.exp(-(Lt+.5)*(Lt+.5)/.22));let bt=Math.pow(Ct,1.8),Et=.018*Ct*Ct*Math.sin(st*at*.8-Ct*3.2+oe*2);if(O+=we*bt+Et*A+.016*gt*Ct*Math.sin(j),Z+=It*bt*(A>0?.55:1)+Et*ii,W+=.016*Math.pow(Ct,6)*(.4+Math.sin(3*oe+st*at*.6)+gt*1.6*Math.max(0,A)*Math.abs(Math.sin(j))),N){let Vt=Math.pow(Math.max(0,.5+.5*A),1.6);W+=N*Vt*.15*Math.pow(Ct,2.2),Z-=N*Vt*.03*Ct*Ct}if(L.ground&&(W+=L.ground(Z)*Ct*Ct),Z=K(Z),W>Ji){let Vt=W-Ji,Jt=pt(0,.22,Vt),me=it*Jt,kt=Math.cos(me),he=Math.sin(me),Qe=Ji+Vt*kt-Z*he;Z=Vt*he+Z*kt,W=Qe}Ft[0]=O,Ft[1]=W,Ft[2]=Z});let $=(Ut,Ct)=>{let[Ft,oe]=T(y(Ut)),zt=Bt(1-(Ct/Ft)**2,.05);return K(oe*1.075*Math.sqrt(zt))};E.forEach((Ut,Ct)=>{let Ft=Tt+Ct*.5,oe=Ft-Math.floor(Ft),zt=oe<.6,Te=zt?.3225*(.5-oe/.6)*2:.3225*(-1+2*pt(0,1,(oe-.6)/.4));Ut.position.set((Ct?-1:1)*.075,(zt?0:.045*Math.sin(Math.PI*(oe-.6)/.4))*gt,K(.25-gt*(.05+.045*N)+Te*gt*.8)-(L.press?.06:0)),L.ground&&(Ut.position.y+=L.ground(Ut.position.z)),Ut.rotation.x=zt?0:-.25*gt,be[Ct].z=Ut.position.z-.05,be[Ct].x=Ut.position.x,be[Ct].w=zt?pt(0,.08,oe)*pt(.6,.5,oe):0,be[Ct].q=zt?oe/.6:1,be[Ct].glow=gt,gt<.05&&(be[Ct].w=1)});let rt=(Ut,Ct,Ft,oe,zt,Te,te)=>{q(Ct,ze),pe.copy(Te),no(Ut,ze,.238,.236,pe,ee,Ht),Me.set(0,-Wt,R),Ft.update(Ut,ee,Ht,Me),Xt.copy(Ht).sub(ee).normalize(),L.handDir&&Xt.lerp(L.handDir[te],L.handDir.k).normalize(),Xe.copy(zt).addScaledVector(Xt,-zt.dot(Xt)).normalize(),Fe.crossVectors(Xe,Xt),oe.matrixAutoUpdate=!1,oe.matrix.makeBasis(Fe,Xe,Xt).setPosition(Ht.x+Xt.x*.01,Ht.y+Xt.y*.01,Ht.z+Xt.z*.01)};rt(Dt,L.hl,D,G,L.upL,L.polL,0),rt(de,L.hr,U,V,L.upR,L.polR,1),w(Se.set(mt[0],mt[1]-.01,mt[2]+.008),Se);let dt=Se.x,_t=Se.y,St=Se.z,qt=(Ut,Ct,Ft,oe)=>Ut.update((zt,Te)=>{let te=_t-Ct*zt,tn=Math.sin(st*(at*.62-zt*.9)+Ft)*zt,xn=dt+oe*zt+.02*tn+we*.9*zt*zt;Te[0]=xn,Te[1]=te+.12*zt*zt*Math.max(0,Math.abs(It))*1.2,Te[2]=Math.max(St,$(te,xn)+It*Math.pow(y(te),1.8)*.55+.014)+.006*tn+gt*.02*zt*Math.abs(Math.sin(j))},(zt,Te)=>{let te=.35*Math.sin(st*(at*.5-zt*.7)+Ft)*zt;Te[0]=Math.cos(te),Te[1]=0,Te[2]=-Math.sin(te)-.1},zt=>.62+.38*pt(0,.25,zt));qt(P,.6,.3,.05),qt(J,.52,1.9,-.03);let lt=_t-.15,jt=dt+.07;ot.position.set(jt,lt,Math.max(St,$(lt,jt)+.018));let Nt=-1,At=0,vt=0,Zt=0,ve=0;nt.update((Ut,Ct,Ft,oe,zt)=>{zt!==Nt&&(Nt=zt,vt=lt-.016-.16*Ct,At=jt+.012*Ct*Math.sin(st*at*.7)+we*Ct*Ct,ve=Ct<.21?.0046+.005*Math.sin(Ct/.21*2.6):et(.0086,.015,pt(.21,.95,Ct)),Zt=Math.max(St,$(vt,jt)+.008+ve)+It*.25*Ct);let Te=Ut*st;Ft[0]=At+Math.sin(Te)*ve,Ft[1]=vt,Ft[2]=Zt+Math.cos(Te)*ve}),H.updateMatrix(),z.group.updateMatrix(),Se.set(0,-.07,-.172).applyMatrix4(z.group.matrix).applyMatrix4(H.matrix),w(Se,Se);let qe=Se.x,Ae=Se.y,De=Se.z,je=.82;ut.update((Ut,Ct)=>{let Ft=Ae-je*Ut,oe=Math.sin(st*(at*.55-Ut*.8))*Ut,zt=-(Ft>1.15?.118+.03*pt(1.3,1.15,Ft):T(y(Ft))[1]*1.08+.3*Math.pow(y(Ft),3.2))-.012;Ct[0]=qe+.03*oe+we*1.4*Ut*Ut,Ct[1]=Ft-It*.3*Ut*Ut,Ct[2]=Math.min(et(De,zt,pt(0,.35,Ut)),zt)+It*1.5*Ut*Ut+.012*oe-.004},(Ut,Ct)=>{let Ft=.4*Math.sin(st*(at*.45-Ut*.6))*Ut+(L.twist??0)*(.7+.3*pt(.02,.3,Ut));Ct[0]=Math.cos(Ft),Ct[1]=0,Ct[2]=Math.sin(Ft)},Ut=>.55+.45*pt(0,.12,Ut));let un=L.lift??.3,Ne=L.spread??1;w(Se.set(0,1.205,-.045),Se);let gn=Se.x,Yn=Se.y,Bn=Se.z,He=(Ut,Ct)=>Ut.update((Ft,oe)=>{let zt=1.95*Ft,Te=st*(at*.36-Ft*.95)+Ct*1.1,te=st*(at*.27-Ft*.7)+Ct*2.3;oe[0]=gn+Ct*(.04+Ne*(.31*Math.pow(Ft,.9)+.12*Ft*Math.sin(te)))+we*2.6*Ft*Ft,oe[1]=Yn-.05*pt(0,.1,Ft)-.54*Ft*(1-un)+un*.62*Math.pow(Ft,1.25)+.17*Ft*Math.sin(Te),oe[2]=Bn-.1*pt(0,.1,Ft)-zt*(.42+.3*un)+It*1.7*Ft+.12*Ft*Math.cos(te)},(Ft,oe)=>{let zt=.85+.75*Math.sin(st*(Ft*.95-at*.31)+Ct),Te=pt(0,.3,Ft);oe[0]=Ct*Math.cos(zt)*.55*Te,oe[1]=Math.sin(zt)*et(.9,1,Te),oe[2]=-Math.cos(zt)*.35*Te},Ft=>.22+.78*pt(.02,.42,Ft));He(ht,1),He(ce,-1)}return{root:n,update:yn,feet:be}}var ps=.92,xv=[[1.486,.046,.046,-.025],[1.456,.07,.063,-.014],[1.428,.124,.077,-.012],[1.394,.172,.09,-.008],[1.34,.188,.107,0],[1.265,.181,.118,.006],[1.185,.171,.117,.006],[1.11,.163,.113,.004],[1.06,.166,.117,.002]],zd="#cfe0cf",ah="#2b4c8c";function kd(){let n=new ne,t=new ne,e=new ne;t.position.y=ps,e.position.y=-ps,t.add(e),n.add(t);let i=pl(xv,2.35),s=new cn(57,30,{wrapU:!0});s.update((at,gt,Tt)=>i(at*st,gt,0,Tt));let r=(at="",gt={})=>Yt({color:zd,side:re,rim:.55,wash:1,fragHead:fl,...gt,frag:at+"if (!gl_FrontFacing) alb *= 0.34;"});e.add(_e(s.geo,r(`
    ao = mix(0.68,1.0,smoothstep(1.465,1.38,vO.y));
    float seam = exp(-sq((vO.x + 0.044)/0.0022))*step(0.0,vO.z)*smoothstep(1.285,1.27,vO.y);
    alb *= 1.0 - 0.42*seam;
    alb = mix(alb, vec3(0.80,0.55,0.36)*0.88, neck(vUv));
    float cr = sin(vO.y*70.0 + vO.x*26.0*sign(vO.x) + 2.0*sin(vO.x*20.0)); alb *= 1.0 - 0.09*smoothstep(0.6,1.0,cr)*smoothstep(1.28,1.12,vO.y);`)));let o=()=>Yt({color:"#b5cdb9",side:re,rim:.4,wash:.5}),a=()=>Yt({color:ah,side:re,rim:.5,wash:.5}),c=()=>Yt({color:"#fffaf0",side:re,rim:.3,wash:.2}),l=[[Math.PI,.055],[2.2,.06],[1.45,.085],[.8,.175],[.36,.33],[.02,.475],[-.28,.6]],h=[[-Math.PI,.055],[-2.2,.06],[-1.45,.085],[-.86,.165],[-.5,.265],[-.2,.375],[.05,.47]],d=at=>.74+.3*pt(.3,.75,at);e.add(_e(Bi(i,h,.044,.0035,.004,44,d),o(),{width:.003})),e.add(_e(Bi(i,l,.046,.0075,.005,44,d),o(),{width:.003})),e.add(new Ot(Bi(i,h.slice(0,6),.02,.0085,.003,44,null,1.15),c())),e.add(new Ot(Bi(i,l.slice(0,6),.02,.0135,.003,44,null,-1.15),c()));let f=97,p=22,g=new cn(f,p,{wrapU:!0}),_=at=>.6*Math.sin(9*at+.8*Math.sin(2*at))+.4*Math.sin(5*at+1.7);n.add(_e(g.geo,r(`
    float th = vUv.x*6.2831853;
    float f = 0.6*sin(9.0*th+0.8*sin(2.0*th)) + 0.4*sin(5.0*th+1.7);
    alb *= 1.0 - 0.36*smoothstep(-0.42,-0.92,f)*smoothstep(0.02,0.3,vUv.y);
    float fd = abs(f+0.80)/(fwidth(f)+0.030);                                                    // \uC790\uB77D\uC744 \uB530\uB77C \uB0B4\uB824 \uADF8\uC740 \uC637\uC8FC\uB984
    alb = mix(alb, alb*vec3(0.40,0.47,0.56), smoothstep(1.0,0.2,fd)*smoothstep(0.03,0.35,vUv.y)*smoothstep(1.0,0.75,vUv.y)*0.62);
    float dx = vUv.x > 0.5 ? vUv.x-1.0 : vUv.x;
    alb *= 1.0 - 0.45*exp(-sq((dx+0.050)/0.0028));
    ao = mix(0.62,1.0,smoothstep(0.0,0.10,vUv.y));
    alb = mix(alb, alb*0.80, smoothstep(0.965,0.975,vUv.y));`),{width:.007}));let x=new cn(49,5,{wrapU:!0});x.update((at,gt,Tt)=>{i(at*st,.985,.006+.007*Math.sin(gt*Math.PI),Tt),Tt[1]=1.092-.03*gt+.004*Math.cos(at*st)}),e.add(_e(x.geo,a(),{width:.0032}));let u=[0,0,0];i(-.14,.97,.02,u);let v=_e(new nn(.019,14,10),a(),{width:.003});v.scale.set(1.25,1,.75),v.position.set(u[0],1.078,u[2]),e.add(v);let b=new sn({n:18,width:.02,color:ah,edge:.3}),S=new sn({n:18,width:.02,color:ah,edge:.3}),T=new sn({n:8,width:.04,color:"#3a62ab",color2:"#24447f",edge:.2,across:7}),y=new sn({n:8,width:.04,color:"#3a62ab",color2:"#24447f",edge:.2,across:7});n.add(b.mesh,S.mesh,T.mesh,y.mesh);let m=[0,0,0];i(-.27,.585,.014,m);let M=new sn({n:14,width:.046,color:"#bfd3c0",color2:"#adc6b0",edge:.45}),E=new sn({n:14,width:.046,color:"#bfd3c0",color2:"#adc6b0",edge:.45}),C=new sn({n:20,width:.04,color:"#bfd3c0",edge:.45});n.add(M.mesh,E.mesh),e.add(C.mesh),C.update((at,gt)=>{let Tt=at*st,it=.05*(1-Math.cos(Tt));gt[0]=m[0]+it,gt[1]=m[1]+.003+.012*Math.sin(Tt)+it*.1,gt[2]=m[2]+.006-it*it*1.1},(at,gt)=>{gt[0]=-.1,gt[1]=.86,gt[2]=.5});let D=_e(new nn(.0165,12,9),o(),{width:.003});D.scale.set(1,1.2,.7),D.position.set(m[0],m[1],m[2]+.004),e.add(D);let U=()=>Yt({color:"#f0e6d2",side:re,rim:.5,wash:.9,frag:`
      float tie = exp(-sq((vUv.y-0.905)/0.014)) + exp(-sq((vUv.y-0.60)/0.010));
      alb = mix(alb, vec3(0.045,0.085,0.24), clamp(tie*1.4,0.0,1.0));
      alb *= 1.0 - 0.16*smoothstep(0.5,1.0,sin(vUv.x*6.2831*5.0+sin(vUv.y*14.0)*1.5));
      ao = mix(0.55,1.0,smoothstep(0.30,0.55,vUv.y));`}),I=[0,1].map(()=>{let at=new cn(21,24,{wrapU:!0});return n.add(_e(at.geo,U(),{width:.0055})),at}),F=Xn((at,gt,Tt)=>{let it=Ve(at,gt,Tt,0,.034,.045,.046,.04,.118);return it=ae(it,Ve(at,gt,Tt,0,.06,-.03,.038,.05,.05),.04),it=ae(it,$e(at,gt,Tt,0,.03,.12,0,.046,.16,.022,.012),.03),ei(it,-(gt-.006),.01)},[-.06,-.01,-.1],[.06,.125,.19],.0095,(at,gt,Tt)=>gt<.026||Tt>.108||Math.abs(at)>.031&&gt<.044?Pe("#c79a56"):Pe("#f3ead8")),k=[0,1].map(()=>{let at=_e(F,Yt({vcol:!0,rim:.4,frag:"alb *= 0.88+0.24*step(0.5,fract(vO.z*46.0+vO.x*18.0))*step(vO.y,0.03);"}),{width:.0045});return n.add(at),at}),G=()=>new hr({color:zd,cuff:"#f3ead6",r0:.08,r1:.056,sag:.105,cuffAt:.925,open:.02}),V=G(),H=G();e.add(V.group,H.group);let z=ml(),P=at=>{let gt=_e(z,Yt({color:"#ecc49e",rim:.35,wash:.3}),{width:.0035,color:"#2a1420"}),Tt=new ne;return gt.scale.set(at,1,1),Tt.add(gt),e.add(Tt),Tt.matrixAutoUpdate=!1,Tt},J=P(-1),Q=P(1),mt=new ne;mt.position.set(0,1.498,-.026);let X=gl("m");X.group.position.set(0,.124,.026),mt.add(X.group),e.add(mt);let ot=new sn({n:16,width:.03,color:"#f1e6cf",edge:.35}),ft=new sn({n:16,width:.03,color:"#e8dabd",edge:.35});n.add(ot.mesh,ft.mesh);let nt=le(.152,1.322,-.006),ut=le(-.152,1.322,-.006),ht=le(),ce=le(),Dt=le(),de=le(),ee=le(),Ht=le(),ze=le(),Me=le(),pe=new B,Xt=[{x:0,z:0,w:1},{x:0,z:0,w:1}],Xe=[le(.085,.9,0),le(-.085,.9,0)],Fe=le(),Se=le(),be=le(),yn=(at,gt,Tt)=>{let it=at-Math.floor(at);if(it<.6){let It=it/.6;return[gt*(.5-It),0,It<.18?-.32*(1-It/.18):It>.72?.75*((It-.72)/.28)**1.4:0]}let we=(it-.6)/.4;return[gt*(-.5+pt(0,1,we)),Tt*Math.sin(Math.PI*Math.pow(we,.8)),et(.75,-.32,pt(0,.85,we))]};function L(at){let{t:gt,walk:Tt=0,phase:it=0,lean:we=0}=at,[It,Wt]=at.flow||[0,0],R=Math.cos(we),w=Math.sin(we),q=(vt,Zt)=>{let ve=vt.y-ps;return Zt.set(vt.x,ps+ve*R-vt.z*w,ve*w+vt.z*R)},ct=(vt,Zt)=>{let ve=vt.y-ps;return Zt.set(vt.x,ps+ve*R+vt.z*w,-ve*w+vt.z*R)};t.rotation.x=we,n.position.y=(at.y??0)-Tt*.03*(.5+.5*Math.cos(st*it*2))-.006;let[tt,yt,Mt]=at.head||[0,0,0];mt.rotation.set(-yt-we*.55,tt,Mt,"YXZ"),X.setFace(at.face);let K=at.press??9,j=(at.stride??.72)*Tt,xt=[];for(let vt=0;vt<2;vt++){let[Zt,ve,qe]=yn(it+vt*.5,j,.15*Tt),Ae=at.ground?at.ground(Zt):0,De=vt?-1:1,je=it+vt*.5,un=je-Math.floor(je);Xt[vt].x=De*.078,Xt[vt].z=Zt+.03,Xt[vt].w=Tt<.05?1:un<.6?pt(0,.08,un)*pt(.6,.5,un):0,Xt[vt].q=un<.6?un/.6:1,Xt[vt].glow=Tt,Se.set(De*.078,.095+ve+Ae+Math.max(0,qe)*.1*Tt,Zt-.03+(Tt<.05?De*.035:0)),no(Xe[vt],Se,.425,.415,le(De*.1,0,1),Fe,be),xt.push([Fe.x,Fe.y,Fe.z,be.x,be.y,be.z,Xe[vt].x,Xe[vt].y,Xe[vt].z]);let Ne=Xe[vt],gn=2*Fe.x-.5*(Ne.x+be.x),Yn=2*Fe.y-.5*(Ne.y+be.y),Bn=2*Fe.z-.5*(Ne.z+be.z),He=be.x,Ut=be.y,Ct=be.z;I[vt].update((oe,zt,Te)=>{let te=1-zt,tn=oe*st,xn=te*te*Ne.x+2*te*zt*gn+zt*zt*He,ii=te*te*Ne.y+2*te*zt*Yn+zt*zt*Ut,A=te*te*Ne.z+2*te*zt*Bn+zt*zt*Ct,O=zt<.6?et(.115,.108,zt/.6):zt<.9?et(.1,.068,pt(.6,.9,zt)):et(.066,.046,pt(.9,1,zt));O*=1+.045*Math.sin(5*tn+zt*8)*pt(1,.7,zt),Te[0]=xn+Math.sin(tn)*O,Te[1]=ii-Math.cos(tn)*O*.25*(Ct-Ne.z>0?1:-1)*Math.min(1,Math.abs(Ct-Ne.z)*1.6),Te[2]=A+Math.cos(tn)*O});let Ft=k[vt];Ft.position.set(He,Ut-.078,Ct-.012),Ft.rotation.set(qe,De*.1,0)}g.update((vt,Zt,ve)=>{let qe=vt*st,Ae=qe>Math.PI?qe-st:qe,De=_(qe),je=Math.sin(qe),un=Math.cos(qe),Ne=1-Math.pow(1-Zt,1.5),gn=i(qe,1,0,ve),Yn=1+(.02+.055*Zt)*De,Bn=et(gn[0],je*.3,Ne)*Yn,He=et(gn[2],un*.245,Ne)*Yn,Ut=et(1.066,.405,Zt),Ct=(te,tn)=>Math.max(0,xt[te][2]+.03)*Math.exp(-(Ae-tn*.55)*(Ae-tn*.55)/.3),Ft=(te,tn)=>Math.min(0,xt[te][2]-.02)*Math.exp(-(Math.abs(Ae)-2.64)*(Math.abs(Ae)-2.64)/.5)*(Math.sign(Ae)===tn?1:.3);He+=(Ct(0,1)+Ct(1,-1))*Zt*.95+(Ft(0,1)+Ft(1,-1))*Zt*.9;for(let te of xt){let tn=Ut>te[1],xn=Bt(tn?(te[7]-Ut)/(te[7]-te[1]):(te[1]-Ut)/(te[1]-te[4])),ii=tn?et(te[6],te[0],xn):et(te[0],te[3],xn),A=tn?et(te[8],te[2],xn):et(te[2],te[5],xn),O=.128-.018*(tn?0:xn),Z=pt(O*2,O*.95,Math.abs(Bn-ii))*pt(.02,.2,Zt);if(un>0){let W=A+O+.012;W>He&&(He=et(He,W,Z))}else{let W=A-O-.012;W<He&&(He=et(He,W,Z))}}He>K-.08&&(He=K-.08+.08*Math.tanh((He-K+.08)/.08));let oe=Math.pow(Zt,1.7),zt=.022*Zt*Zt*Math.sin(st*gt*.85-Zt*3+qe*2);Bn+=It*oe+zt*un,He+=Wt*oe*(un>0?.45:1.15)+zt*je,Ut+=Math.max(0,-un)*Math.abs(Wt)*.35*oe;let Te=Ut-ps;if(Te>0){let te=we*pt(0,.16,Te),tn=Math.cos(te),xn=Math.sin(te),ii=ps+Te*tn-He*xn;He=Te*xn+He*tn,Ut=ii}ve[0]=Bn,ve[1]=Ut,ve[2]=He});let Pt=(vt,Zt,ve,qe,Ae,De,je)=>{ct(Zt,Dt),ee.copy(De),no(vt,Dt,.272,.262,ee,ht,ce),de.set(0,-R,w),ve.update(vt,ht,ce,de),Ht.copy(ce).sub(ht).normalize(),at.handDir&&Ht.lerp(at.handDir[je],at.handDir.k).normalize(),ze.copy(Ae).addScaledVector(Ht,-Ae.dot(Ht)).normalize(),Me.crossVectors(ze,Ht),qe.matrix.makeBasis(Me,ze,Ht).setPosition(ce.x+Ht.x*.012,ce.y+Ht.y*.012,ce.z+Ht.z*.012)};Pt(nt,at.hl,V,J,at.upL,at.polL,0),Pt(ut,at.hr,H,Q,at.upR,at.polR,1);let N=st*it,$=vt=>Math.min(K-.005,(vt>1.06?.122:et(.122,.262,1-Math.pow(1-Bt((1.066-vt)/.61),1.5)))+.01),rt=(vt,Zt,ve,qe,Ae,De,je,un)=>vt.update((Ne,gn)=>{let Yn=ve-Ae*Ne,Bn=Math.sin(st*(gt*.6-Ne*.8)+De)*Ne;gn[0]=Zt+je*Ne+.018*Bn+It*.8*Ne*Ne,gn[1]=Yn,gn[2]=Math.max(qe,$(Yn)+Wt*.3*Ne+Tt*.055*Ne*Math.abs(Math.sin(N)))+.006*Bn},(Ne,gn)=>{gn[0]=1,gn[1]=0,gn[2]=-.1},un);q(pe.set(m[0],m[1]-.01,m[2]+.008),pe);let dt=pe.x,_t=pe.y,St=pe.z;rt(M,dt,_t,St,.34,.4,.03,vt=>.6+.4*pt(0,.25,vt)),rt(E,dt,_t,St,.28,2,-.024,vt=>.6+.4*pt(0,.25,vt)),q(pe.set(u[0],1.07,u[2]),pe),dt=pe.x,_t=pe.y,St=pe.z,rt(b,dt,_t,St,.36,.9,.03),rt(S,dt,_t,St,.31,2.6,-.02);let qt=(vt,Zt,ve,qe)=>vt.update((Ae,De)=>{let je=_t-ve-.105*Ae;De[0]=dt+Zt+.018*Math.sin(st*(gt*.6-.8)+qe)+It*.8,De[1]=je,De[2]=Math.max(St,$(je)+Wt*.3+Tt*.055*Math.abs(Math.sin(N)))+.004},(Ae,De)=>{De[0]=1,De[1]=0,De[2]=0},Ae=>.45+.6*Ae);qt(T,.03,.36,.9),qt(y,-.02,.31,2.6),mt.updateMatrix(),X.group.updateMatrix(),pe.set(0,.022,-.128).applyMatrix4(X.group.matrix).applyMatrix4(mt.matrix),q(pe,pe);let lt=pe.x,jt=pe.y,Nt=pe.z,At=(vt,Zt,ve,qe)=>vt.update((Ae,De)=>{let je=Math.sin(st*(gt*.85-Ae*.9)+qe)*Ae;De[0]=lt+Zt*.045*Ae+.04*je+It*1.6*Ae,De[1]=jt-ve*Ae*(1-.45*Bt(Math.abs(Wt)*3))+.03*je,De[2]=Nt-.012-.035*Ae+Wt*1.25*Ae},(Ae,De)=>{let je=.5*Math.sin(st*(gt*.6-Ae*.8)+qe)*Ae;De[0]=Math.cos(je)*.55,De[1]=.8,De[2]=Math.sin(je)*.4});At(ot,1,.34,.2),At(ft,-1,.28,1.7)}return{root:n,update:L,feet:Xt}}var Ns=20,Ie=[0,3.9,5.9,7.7,10.5,11.9,13.5,16.3,Ns],vv=9.62,_v=14.45,On=(n,t,e)=>new B(n,t,e),ni=(n,t,e)=>Bt((n-t)/(e-t)),Le=(n,t,e)=>n.map((i,s)=>et(i,t[s],e)),Gd=(n,t,e)=>{let i=t*Math.PI/180,s=e*Math.PI/180;return[n[0]+Math.sin(i)*Math.cos(s)*10,n[1]+Math.sin(s)*10,n[2]-Math.cos(i)*Math.cos(s)*10]},yv=(n,t)=>[t*(Math.sin(st*n*.15)+.5*Math.sin(st*n*.35+1)),t*.7*(Math.sin(st*n*.2+2)+.4*Math.sin(st*n*.45)),0],Mv=[-10.15,.55],Sv=[10.35,.55];function bv(n){if(n<Ie[3]+.6)return Mv;if(n<Ie[4]){let i=ni(n,8.3,10.5);return[et(-10.15,-6.7,i*i*.5+i*.5),et(.55,.05,pt(0,.6,i))]}if(n<Ie[6]){let i=ni(n,10.5,13.5);return[et(-6,-1.95,i*.72+i*i*.28),0]}let t=qc(ni(n,13.35,14.55)),e=mi(15.15,16,n);return[et(-1.28,-.345,t)+.163*e,0]}function qd(n){if(n<Ie[3]+.6)return Sv;if(n<Ie[4]){let i=ni(n,8.3,10.5);return[et(10.35,6.8,i*i*.5+i*.5),et(.55,.05,pt(0,.6,i))]}if(n<Ie[6]){let i=ni(n,10.5,13.5);return[et(6.1,1.85,i*.7+i*i*.3),0]}let t=qc(ni(n,13.35,14.55)),e=mi(15.15,16,n);return[et(1.22,.345,t)-.163*e,0]}var Yd=(n,t)=>{let e=vi(n)-.045,i=so(n,t);return Math.abs(n)>9.4?i:Math.abs(n)<8.9?Math.max(e,Math.abs(n)>8.4?i*pt(8.4,8.9,Math.abs(n)):-9):et(Math.max(e,0),i,pt(8.9,9.4,Math.abs(n)))};function Zd(n,t,e,i){let[s,r]=n(t),o=.05,a=Ie.slice().reverse().find(f=>t>=f)??0,c=Math.max(a,t-o),[l]=n(c),[h]=n(c+o),d=Math.abs(h-l)/o;return{x:s,z:r,v:d,walk:pt(.05,.75,d),phase:Math.abs(s)/i*-1+20,yaw:e*Math.PI/2}}var Jd=n=>[.035*Math.sin(st*n*.2),.075+.035*Math.sin(st*n*.3+1)],$d=(n,t,e)=>[t*Math.cos(n)-e*Math.sin(n),t*Math.sin(n)+e*Math.cos(n)],dr=(n,t)=>{let e=1;for(let i of t)e=Math.min(e,1-pt(.1,.03,Math.abs(n-i)));return e},xl=(n,t,e)=>e>0?Object.assign([On(...n),On(...t)],{k:e}):null;function wv(n){let t=Zd(bv,n,1,1.32),e=t.walk,i=Math.sin(st*t.phase),s=Math.abs(t.x),r=mi(15.1,16,n),o=mi(13.75,14.5,n),a=pt(12.6,13.3,n),c,l,h=[.55,-.35,-.9],d=[-.55,-.35,-.9],f=null,p,g,_=.075*e;if(n<Ie[3]){let v=pt(4.55,5.1,n),b=mi(4.95,5.75,n);c=Le([.03,1.01,.225],[.06,1.125,.215],b),l=Le([-.032,.992,.238],[-.17,1.27,.455],b),h=[.9,-.75,-.35],d=Le([-.9,-.75,-.35],[-.5,-1,-.2],b),f=xl([-.95,.12,.3],Le([.95,.1,.3],[.05,.1,1],b),.8),p=[et(.02,-.12,v),et(-.22,.3,v),0],_+=.045*b,g={open:et(.6,1,v)*dr(n,[4.42]),smile:.05+.4*b,sad:.9*(1-v),gx:-.2,gy:et(-.6,.6,v),blush:0}}else if(n<Ie[6])c=Le([.235,.905-.02*i*e,.075-.22*i*e],[.15,1.12,.38],a*.9),l=Le([-.235,.905+.02*i*e,.075+.22*i*e],[-.15,1.14,.4],a*.9),p=[-.1,.02,0],g={open:dr(n,[12.6]),smile:.6,sad:.1,gx:.2,gy:0,blush:.3};else{let v=[.15,1.12,.36],b=[.07,et(1.075,1.195,r),Math.max(.105,s-.075)];c=Le(v,b,o),l=Le([-v[0],v[1]+.015,v[2]],[-b[0],b[1],b[2]],o),h=Le(h,[1,-.85,.05],o),d=Le(d,[-1,-.85,.05],o),f=xl([-.1,et(.05,.45,r),1],[.1,et(.05,.45,r),1],.85*o);let S=pt(15.6,15.8,n);p=[et(-.12,-.36,pt(13.9,15.2,n)),et(0,-.14,o)-.16*r,.06*r],_+=.04*o+.055*r,g={open:dr(n,[14.05,14.95])*(1-S),smile:et(.45,1,pt(14.4,15.4,n)),sad:.45*(1-r)*o,gx:.75*o,gy:-.35*o,blush:.4+.6*r}}let[x,u]=$d(t.yaw,...Jd(n));return{t:n,x:t.x,z:t.z,y:Yd(t.x,t.z),yaw:t.yaw,walk:e,phase:t.phase,stride:.8,flow:[x,u-.115*t.v],lean:_,head:p,face:g,hl:On(...c),hr:On(...l),upL:On(1-o,-o,.2),upR:On(-(1-o),-o,.2),polL:On(...h),polR:On(...d),handDir:f,press:n>=Ie[6]?s*.94:void 0,ground:v=>Math.abs(t.x)<8.9?vi(t.x+v)-vi(t.x):0}}function Av(n){let t=Zd(qd,n,-1,.86),e=t.walk,i=Math.sin(st*t.phase),s=Math.abs(t.x),r=mi(15.1,16,n),o=mi(13.8,14.5,n),a,c,l=[.2,1,.5],h=[.8,-.75,-.35],d=null,f,p,g=.06*e;if(n<Ie[3]){let u=pt(6.2,6.8,n);a=Le([.036,1.045,.215],[.05,1.148,.205],u),c=Le([-.036,1.032,.208],[-.05,1.14,.198],u),d=xl(Le([-.85,-.1,.45],[-.62,.8,.3],u),Le([.85,-.1,.4],[.62,.8,.24],u),.85),l=Le([.2,1,.5],[.15,.4,1],u),h=[.9,-.85,-.2],f=[et(.1,.2,u),et(-.22,.27,u),.04*u],p={open:et(.5,1,u)*dr(n,[6.05]),smile:.55*pt(6.5,7.2,n),sad:.9*(1-u),gx:-.55*u,gy:et(-.7,.7,u),blush:0}}else if(n<Ie[6]){let u=pt(12.2,13.1,n);a=Le([.17,.95,.262],[.105,1.115,.39],u),c=Le([-.18,.945+.012*i,.268],[-.11,1.075,.37],u),f=[.1,.03,0],p={open:dr(n,[12.9]),smile:.65,sad:.1,gx:-.2,gy:.1,blush:.5}}else{let u=[.064,et(1.098,1.215,r),Math.max(.1,s-.066)];a=Le([.095,1.12,.345],u,o),c=Le([-.095,1.1,.335],[-u[0],u[1],u[2]],o),l=[.2,1,.5*(1-o)],h=Le(h,[1,-.85,.05],o),d=xl([-.1,et(-.05,.4,r),1],[.1,et(-.05,.4,r),1],.85*o);let v=pt(15.4,15.6,n);f=[et(.12,.34,pt(13.9,15.2,n)),et(.02,.15,o)-.02*r,-.05*r],g+=.025*o+.055*r,p={open:dr(n,[14.25])*(1-v),smile:et(.4,1,pt(14.5,15.3,n)),sad:.5*(1-r)*o,gx:-.75*o,gy:.35*o,blush:.5+.5*r,tear:n>14.7?.15+.85*pt(14.7,16,n):0}}let[_,x]=$d(t.yaw,...Jd(n));return{t:n,x:t.x,z:t.z,y:Yd(t.x,t.z),yaw:t.yaw,walk:e,phase:t.phase,flow:[_,x-.105*t.v],lean:g,head:f,face:p,hl:On(...a),hr:On(...c),upL:On(...l),upR:On(-l[0],l[1],l[2]),polL:On(...h),polR:On(-h[0],h[1],h[2]),handDir:d,lift:n<Ie[3]?.42:n<Ie[6]?.5:et(.44,.8,pt(13.8,15.6,n)),spread:n>=Ie[6]?1.25:1,hike:n>=Ie[4]&&n<Ie[5]?1:n>=Ie[5]&&n<Ie[6]?.35:0,twist:n>=Ie[4]?1.05:.2,press:n>=Ie[6]?s*.98:void 0,ground:u=>Math.abs(t.x)<8.9?vi(t.x-u)-vi(t.x):0}}var Vd=[0,3.4,27.5],Hd=31,Wd=39,Xd=[{cam(n){let t=mi(1.25,3.45,n),e=Le(Vd,[0,3.7,26.6],pt(1.1,4,n));return{p:e,l:Gd(e,0,et(Hd,-3.6,t)),f:Wd}},moon:[20.5,13.2,1],key:[-.25,.62,.74],rim:[.2,.4,-1],stars:1},{cam(n){let t=ni(n,Ie[1],Ie[2]);return{p:Le([-8.3,1.42,5.35],[-8.05,1.5,4.85],t),l:Le([-11,1.42,-.4],[-10.5,1.55,-.4],t),f:33}},moon:[-22,14,1],key:[.35,.62,.7],rim:[.6,.45,-.7],stars:.6},{cam(n){let t=ni(n,Ie[2],Ie[3]);return{p:Le([8.05,1.42,2.35],[8.3,1.4,2.1],t),l:Le([10.75,1.4,-.1],[10.72,1.48,-.1],t),f:33}},moon:[20.5,13.2,1],key:[-.62,.55,.56],rim:[.6,.45,-.7],stars:.6},{cam(n){let t=pt(0,1,ni(n,Ie[3],Ie[4]));return{p:Le([-6.8,.2,11.8],[.9,4.5,8.4],t),l:Le([-1.2,2.5,-1],[.1,2.15,0],t),f:et(46,40,t)}},moon:[20.5,13.2,1],key:[-.2,.7,.68],rim:[0,.4,-1],stars:.8},{cam(n){let t=5.2+(qd(n)[0]-5.2)*.78,e=vi(t);return{p:[t-.78,e+.44,1.38],l:[t-.36,e+.15,0],f:36}},moon:[-10,9,1],key:[-.45,.62,.64],rim:[.2,.5,-1],stars:.2},{cam(n){let t=pt(0,1,ni(n,Ie[5],Ie[6]));return{p:Le([-.4,1.25,12.6],[0,2.05,8.8],t),l:Le([0,3.05,0],[0,3.15,0],t),f:34}},moon:[19.5,12.8,1],key:[0,.62,.78],rim:[0,.4,-1],stars:.12},{cam(n){let t=pt(0,1,ni(n,Ie[6],Ie[7]));return{p:Le([-.95,3.52,3.75],[.45,3.66,2.75],t),l:Le([0,3.52,0],[0,3.7,0],t),f:et(31,28,t)}},moon:[19,15,1],key:[-.15,.55,.82],rim:[.1,.4,-1],stars:.15},{cam(n){let t=nd(ni(n,Ie[7],18.45)),e=mi(18.25,Ns,n),i=Le([.75,3.95,5.2],Vd,t);return{p:i,l:Gd(i,et(-8.2,0,t),et(et(-5.2,-2.4,t),Hd,e)),f:et(34,Wd,t)}},moon:[20.5,13.2,1],key:[-.15,.62,.77],rim:[.1,.4,-1],stars:n=>et(.2,1,pt(17,18.6,n))}];function Kd(n){let t=0;for(;t<Xd.length-1&&n>=Ie[t+1];)t++;let e=Xd[t],i=e.cam(n),s=yv(n,t===0||t===7?0:t===6||t===4?.012:.03);i.p=i.p.map((c,l)=>c+s[l]);let r=n-vv,o=n-_v,a=o>0?[o*3.4,.75*pt(0,.25,o)*pt(4.2,1.5,o)]:r>0&&r<2.4?[r*8.5-.8,(t===4?.26:1)*pt(0,.12,r)*pt(2.4,.8,r)]:[-10,0];return{shot:t,cam:i,glint:[o,t>=6?pt(17.6,16.6,n):0,vi(0)+1.115+.115*mi(15.1,16,n)],moon:e.moon,key:e.key,rim:e.rim,stars:typeof e.stars=="function"?e.stars(n):e.stars,g:wv(n),j:Av(n),wave:a,cast:[t!==2&&t!==4,t!==1],keep:t===1?[[-10.15,.2,1.8,.55,1.25],[-12.6,.8,1.2,-.7,1.35]]:t===2?[[10.35,.2,1.7,.55,1.4]]:[],petal:t===0||n>18.9?.35:1,rain:pt(14.9,16.4,n)*pt(19.3,18,n),hero:1+.9*pt(16.4,18.4,n)+(n<2.4?.9*pt(2.4,.4,n):0),title:[pt(.1,1.35,n),pt(3,3.6,n)]}}var Us=document.getElementById("stage");function Tv(){let n=Ge(99),t=[],e=()=>Math.floor(n()*6),i=s=>Bt(n.gauss()*.45+s*.012,-1,1);for(let s=0;s<84;s++){let r=-9-Math.pow(n(),1.4)*165,o=n()<.5?-1:1,a=hl(r)*1.04+Math.pow(n(),1.3)*(22-r*.45);t.push({x:Zc(r)+o*a,y:cr-.3+n()*.7,z:r,w:n.range(9,17)*(1-r*.008),k:e(),flip:n()<.5,a:n.range(.8,1),tone:Math.max(.06,.62-(a-hl(r))*.022),gold:.62,drift:n.range(.4,1.6),ph:n(),hue:i(o*a)})}for(let s of[-1,1]){let r=[[10.6,6.2,8.5,.62],[14.6,6.8,10,.5],[18.8,6,10,.4],[9.6,-5.4,8,.66],[13.4,-6.4,10,.5],[22.5,4.2,11,.3],[23.5,-4.8,12,.3],[8.9,3.2,5,.72],[9,-1.6,4.6,.72]];for(let[o,a,c,l]of r)t.push({x:s*(o+n.range(-.4,.4)),y:cr+n.range(0,.5),z:a,w:c,k:e(),flip:n()<.5,a:.96,tone:l,gold:.7,drift:n.range(.2,.6),ph:n(),hue:i(s*o)});for(let o=0;o<26;o++)t.push({x:s*n.range(25,90),y:cr+n.range(-.4,.8),z:n.range(-60,44),w:n.range(13,24),k:e(),flip:n()<.5,a:n.range(.8,1),tone:n.range(.08,.26),gold:.5,drift:n.range(.5,2),ph:n(),hue:i(s*30)})}return t}async function Ev(){let n=new ol({antialias:!1,powerPreference:"high-performance",alpha:!1,stencil:!1});n.setClearColor(new $t("#0a1130"),1),n.setPixelRatio(1);let t=n.domElement;t.setAttribute("role","img"),t.setAttribute("aria-label","\uCE60\uC11D \uBC24, \uAE4C\uCE58\uC640 \uAE4C\uB9C8\uADC0\uAC00 \uC740\uD558\uC218 \uC704\uC5D0 \uB193\uC740 \uB2E4\uB9AC\uC5D0\uC11C \uACAC\uC6B0\uC640 \uC9C1\uB140\uAC00 \uB9CC\uB098\uB294 \uC7A5\uBA74"),Us.appendChild(t),od();let e=ld(n,4),i=new bs,s=new Pn(39,16/9,.12,1e3),r=dd(),o=fd(),a=pd(Tv()),c=Ad(),l=Fd(),h=Td(),d=Dd(),f=Bd(),p=kd(),g=await Ld({pitch:31,x:.462,y:.04,h:.262});i.add(r.group,g.mesh,o.group,xd(),a.mesh,c.group,l.group,f.root,p.root,h.group,d.mesh);let _=new B,x=[],u=null;function v(H){let z=Kd(H);Ce.uTime.value=H,Ce.uLoop.value=H/Ns;let P=u||z.cam;s.position.set(...P.p),s.lookAt(_.set(...P.l)),s.fov=P.f,s.updateProjectionMatrix(),s.updateMatrixWorld(),Ce.uKeyDir.value.set(...z.key).normalize(),Ce.uRimDir.value.set(...z.rim).normalize(),r.moonAt(...z.moon),r.set({hero:1,other:z.stars,altairPow:z.hero,vegaPow:z.hero}),g.set(...z.title),x.length=0,[[p,z.g,1,z.cast[0],1.62],[f,z.j,-1,z.cast[1],1.53]].forEach(([J,Q,mt,X,ot],ft)=>{if(J.root.visible=X,h.face(ft,X,Q.x+mt*.7*Math.sin(Q.lean),Q.y+ot,Q.z),!!X&&(J.root.position.set(Q.x,0,Q.z),J.root.rotation.y=Q.yaw,J.update(Q),Math.abs(Q.x)<9))for(let nt of J.feet)x.push({x:Q.x+mt*nt.z,z:Q.z-mt*nt.x,w:nt.w,q:nt.q,glow:nt.glow})}),ro.uWave.value=z.wave[0],ro.uWaveAmp.value=z.wave[1],l.update(H,x,z.shot,[...z.keep,[P.p[0],P.p[1],P.p[1],P.p[2],2.3]]),c.update(H),h.petal(z.petal),h.rain(z.rain),d.set(...z.glint),a.update(H,s),e.render(i,s)}let b=1,S=0,T=0,y=!0;function m(){y=!1,S=Us.clientWidth,T=Us.clientHeight;let H=Math.min(window.devicePixelRatio||1,2),z=Math.max(270,Math.round(Math.min(H*T,1440)*b)),P=Math.round(z*16/9);n.setSize(P,z,!1),e.setSize(P,z)}m(),new ResizeObserver(()=>{y||(y=Us.clientWidth!==S||Us.clientHeight!==T)}).observe(Us);let M={from:1/0,n:0,before:0,done:!1},E=H=>{M.from=H,M.n=0};function C(H){if(M.done||H<M.from||(M.n++,H-M.from<900))return;let z=(H-M.from)/M.n;E(H+100),M.before&&z>M.before*.93?(b=Math.min(1,b/.8),y=M.done=!0):z>23&&z<90&&b>.45?(M.before=z,b*=.8,y=!0):M.before=0}n.setRenderTarget(e.target),await n.compileAsync(i,s),n.setRenderTarget(null);let D=n.getContext(),U=new Uint8Array(4),I=H=>{let z=performance.now();return v(H),D.readPixels(0,0,1,1,D.RGBA,D.UNSIGNED_BYTE,U),performance.now()-z};I(0),Math.min(I(3.6),I(0))>90&&(e.light(),b=.75,m());for(let H of[4.5,6.8,9.2,11,13,16])v(H);I(18.4);let F=null,k=0,G=null;document.addEventListener("visibilitychange",()=>{document.hidden?k=performance.now():k&&F!==null&&(F+=performance.now()-k,k=0,E(performance.now()+300))});function V(H){requestAnimationFrame(V),G===null&&(F===null&&(F=H,E(H+500),t.classList.add("on"),document.getElementById("wait")?.remove()),y&&m(),v(((H-F)/1e3%Ns+Ns)%Ns),C(H))}requestAnimationFrame(V),window.__time=()=>Ce.uTime.value,window.__seek=(H,z)=>{G=H,u=z||null,y&&m(),v(H)},window.__play=()=>{G=null,u=null,F=null},window.__ready=!0}Ev().catch(n=>{console.error(n);let t=document.createElement("p");t.setAttribute("role","alert"),t.textContent="\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 3D \uC7A5\uBA74\uC744 \uADF8\uB9B4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. WebGL 2\uB97C \uC9C0\uC6D0\uD558\uB294 \uCD5C\uC2E0 \uBE0C\uB77C\uC6B0\uC800\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694.",Us.replaceChildren(t)});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
