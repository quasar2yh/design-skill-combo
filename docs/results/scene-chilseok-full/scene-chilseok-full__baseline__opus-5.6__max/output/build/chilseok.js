(()=>{var ah=0,Ml=1,oh=2;var Qs=1,lh=2,ps=3,Si=0,Je=1,We=2,ki=0,ms=1,Sl=2,bl=3,wl=4,gs=5;var Cn=100,ch=101,hh=102,uh=103,dh=104,fh=200,bi=201,ph=202,mh=203,Tl=204,xs=205,gh=206,xh=207,vh=208,_h=209,yh=210,Mh=211,Sh=212,bh=213,wh=214,jr=0,ta=1,ea=2,gi=3,na=4,ia=5,sa=6,ra=7,El=0,Th=1,Eh=2,Xn=0,Al=1,Rl=2,Cl=3,Pl=4,Il=5,Ll=6,Nl=7;var Dl=300,oi=301,wi=302,js=303,tr=304,Di=1e3,On=1001,aa=1002,fe=1003,Ra=1004;var Ul=1005;var Ee=1006,Ah=1007;var rn=1008;var $e=1009,Fl=1010,Ol=1011,vs=1012,Ca=1013,Pn=1014,_n=1015,an=1016,Pa=1017,Ia=1018,Hi=1020,Bl=35902,zl=35899,kl=1021,Hl=1022,Oe=1023,zn=1026,qn=1027,Vl=1028,La=1029,Ti=1030,Na=1031;var Da=1033,er=33776,nr=33777,ir=33778,sr=33779,Ua=35840,Fa=35841,Oa=35842,Ba=35843,za=36196,ka=37492,Ha=37496,Va=37488,Ga=37489,rr=37490,Wa=37491,Xa=37808,qa=37809,Ya=37810,Za=37811,Ja=37812,$a=37813,Ka=37814,Qa=37815,ja=37816,to=37817,eo=37818,no=37819,io=37820,so=37821,ro=36492,ao=36494,oo=36495,lo=36283,co=36284,ar=36285,ho=36286;var Os=2300,oa=2301,Kr=2302,ml=2303,gl=2400,xl=2401,vl=2402;var Rh=3200;var Gl=0,Ch=1,on="",nn="srgb",Ui="srgb-linear",Bs="linear",ee="srgb";var Qr=7680;var Ph=519,Ih=512,Lh=513,Nh=514,Wl=515,Dh=516,Uh=517,Xl=518,ql=519,Fh=35044,or=35048;var Se="300 es",xn=2e3,zs=2001;function ju(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var td={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(td.Float16Array=Float16Array);function ed(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ks(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Oh(){let i=ks("canvas");return i.style.display="block",i}var Uc={},ls=null;function Yl(...i){let t="THREE."+i.shift();ls?ls("log",t,...i):console.log(t,...i)}function Bh(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ft(...i){i=Bh(i);let t="THREE."+i.shift();if(ls)ls("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Ut(...i){i=Bh(i);let t="THREE."+i.shift();if(ls)ls("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Bn(...i){let t=i.join(" ");t in Uc||(Uc[t]=!0,Ft(...i))}function zh(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var kh={[jr]:jr,[ea]:sa,[na]:na,[gi]:ia,[ta]:ta,[sa]:ea,[ra]:ra,[ia]:gi},kn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Fc=1234567,Us=Math.PI/180,cs=180/Math.PI;function _s(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]+"-"+ke[t&255]+ke[t>>8&255]+"-"+ke[t>>16&15|64]+ke[t>>24&255]+"-"+ke[e&63|128]+ke[e>>8&255]+"-"+ke[e>>16&255]+ke[e>>24&255]+ke[n&255]+ke[n>>8&255]+ke[n>>16&255]+ke[n>>24&255]).toLowerCase()}function Wt(i,t,e){return Math.max(t,Math.min(e,i))}function Zl(i,t){return(i%t+t)%t}function nd(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function id(i,t,e){return i!==t?(e-i)/(t-i):0}function Fs(i,t,e){return(1-e)*i+e*t}function sd(i,t,e,n){return Fs(i,t,1-Math.exp(-e*n))}function rd(i,t=1){return t-Math.abs(Zl(i,t*2)-t)}function ad(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function od(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function ld(i,t){return i+Math.floor(Math.random()*(t-i+1))}function cd(i,t){return i+Math.random()*(t-i)}function hd(i){return i*(.5-Math.random())}function ud(i){i!==void 0&&(Fc=i);let t=Fc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function dd(i){return i*Us}function fd(i){return i*cs}function pd(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function md(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function lr(i){return Math.pow(2,Math.floor(Math.log2(i)))}function gd(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),d=r((t-n)/2),u=a((t-n)/2),f=r((n-t)/2),m=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*d,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*m,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*m,o*c);break;case"ZYZ":i.set(l*m,l*f,o*h,o*c);break;default:Ft("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Jl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hh(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Jl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Vh(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Jl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var ln={DEG2RAD:Us,RAD2DEG:cs,generateUUID:_s,clamp:Wt,euclideanModulo:Zl,mapLinear:nd,inverseLerp:id,lerp:Fs,damp:sd,pingpong:rd,smoothstep:ad,smootherstep:od,randInt:ld,randFloat:cd,randFloatSpread:hd,seededRandom:ud,degToRad:dd,radToDeg:fd,isPowerOfTwo:pd,ceilPowerOfTwo:md,floorPowerOfTwo:lr,setQuaternionFromProperEuler:gd,normalize:Vh,denormalize:Hh},zt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Wt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],f=r[a+1],m=r[a+2],v=r[a+3];if(d!==v||l!==u||c!==f||h!==m){let g=l*u+c*f+h*m+d*v;g<0&&(u=-u,f=-f,m=-m,v=-v,g=-g);let p=1-o;if(g<.9995){let y=Math.acos(g),E=Math.sin(y);p=Math.sin(p*y)/E,o=Math.sin(o*y)/E,l=l*p+u*o,c=c*p+f*o,h=h*p+m*o,d=d*p+v*o}else{l=l*p+u*o,c=c*p+f*o,h=h*p+m*o,d=d*p+v*o;let y=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=y,c*=y,h*=y,d*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],f=r[a+2],m=r[a+3];return t[e]=o*m+h*d+l*f-c*u,t[e+1]=l*m+h*u+c*d-o*f,t[e+2]=c*m+h*f+o*u-l*d,t[e+3]=h*m-o*d-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),f=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*f*m,this._y=c*f*d-u*h*m,this._z=c*h*m+u*f*d,this._w=c*h*d-u*f*m;break;case"YXZ":this._x=u*h*d+c*f*m,this._y=c*f*d-u*h*m,this._z=c*h*m-u*f*d,this._w=c*h*d+u*f*m;break;case"ZXY":this._x=u*h*d-c*f*m,this._y=c*f*d+u*h*m,this._z=c*h*m+u*f*d,this._w=c*h*d-u*f*m;break;case"ZYX":this._x=u*h*d-c*f*m,this._y=c*f*d+u*h*m,this._z=c*h*m-u*f*d,this._w=c*h*d+u*f*m;break;case"YZX":this._x=u*h*d+c*f*m,this._y=c*f*d+u*h*m,this._z=c*h*m-u*f*d,this._w=c*h*d-u*f*m;break;case"XZY":this._x=u*h*d-c*f*m,this._y=c*f*d-u*h*m,this._z=c*h*m+u*f*d,this._w=c*h*d+u*f*m;break;default:Ft("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=n+o+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>d){let f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>d){let f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Wt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Oc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Oc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Zo.copy(this).projectOnVector(t),this.sub(Zo)}reflect(t){return this.sub(Zo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Wt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Zo=new k,Oc=new vn,Lt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],m=n[8],v=s[0],g=s[3],p=s[6],y=s[1],E=s[4],M=s[7],b=s[2],S=s[5],x=s[8];return r[0]=a*v+o*y+l*b,r[3]=a*g+o*E+l*S,r[6]=a*p+o*M+l*x,r[1]=c*v+h*y+d*b,r[4]=c*g+h*E+d*S,r[7]=c*p+h*M+d*x,r[2]=u*v+f*y+m*b,r[5]=u*g+f*E+m*S,r[8]=u*p+f*M+m*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,u=o*l-h*r,f=c*r-a*l,m=e*d+n*u+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return t[0]=d*v,t[1]=(s*c-h*n)*v,t[2]=(o*n-s*a)*v,t[3]=u*v,t[4]=(h*e-s*l)*v,t[5]=(s*r-o*e)*v,t[6]=f*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Bn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Jo.makeScale(t,e)),this}rotate(t){return Bn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Jo.makeRotation(-t)),this}translate(t,e){return Bn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Jo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Jo=new Lt,Bc=new Lt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zc=new Lt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function xd(){let i={enabled:!0,workingColorSpace:Ui,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ee&&(s.r=si(s.r),s.g=si(s.g),s.b=si(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ee&&(s.r=os(s.r),s.g=os(s.g),s.b=os(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===on?Bs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ui]:{primaries:t,whitePoint:n,transfer:Bs,toXYZ:Bc,fromXYZ:zc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:t,whitePoint:n,transfer:ee,toXYZ:Bc,fromXYZ:zc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),i}var Yt=xd();function si(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function os(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Zi,la=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Zi===void 0&&(Zi=ks("canvas")),Zi.width=t.width,Zi.height=t.height;let s=Zi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Zi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ks("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=si(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(si(e[n]/255)*255):e[n]=si(e[n]);return{data:e,width:t.width,height:t.height}}else return Ft("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},vd=0,hs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:vd++}),this.uuid=_s(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($o(s[a].image)):r.push($o(s[a]))}else r=$o(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function $o(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?la.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ft("Texture: Unable to serialize Texture."),{})}var _d=0,Ko=new k,Ze=class i extends kn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=On,s=On,r=Ee,a=rn,o=Oe,l=$e,c=i.DEFAULT_ANISOTROPY,h=on){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=_s(),this.name="",this.source=new hs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new zt(0,0),this.repeat=new zt(1,1),this.center=new zt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Lt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ko).x}get height(){return this.source.getSize(Ko).y}get depth(){return this.source.getSize(Ko).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ft(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ft(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Dl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Di:t.x=t.x-Math.floor(t.x);break;case On:t.x=t.x<0?0:1;break;case aa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Di:t.y=t.y-Math.floor(t.y);break;case On:t.y=t.y<0?0:1;break;case aa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ze.DEFAULT_IMAGE=null;Ze.DEFAULT_MAPPING=Dl;Ze.DEFAULT_ANISOTROPY=1;var Kt=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Wt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],m=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let E=(c+1)/2,M=(f+1)/2,b=(p+1)/2,S=(h+u)/4,x=(d+v)/4,_=(m+g)/4;return E>M&&E>b?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=S/n,r=x/n):M>b?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=S/s,r=_/s):b<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),n=x/r,s=_/r),this.set(n,s,r,e),this}let y=Math.sqrt((g-m)*(g-m)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(d-v)/y,this.z=(u-h)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this.w=Wt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this.w=Wt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ca=class extends kn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ee,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Kt(0,0,t,e),this.scissorTest=!1,this.viewport=new Kt(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Ze({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ee,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new hs(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ne=class extends ca{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Hs=class extends Ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=fe,this.minFilter=fe,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ha=class extends Ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=fe,this.minFilter=fe,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var oe=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,l,c,h,d,u,f,m,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,d,u,f,m,v,g)}set(t,e,n,s,r,a,o,l,c,h,d,u,f,m,v,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=d,p[14]=u,p[3]=f,p[7]=m,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Ji.setFromMatrixColumn(t,0).length(),r=1/Ji.setFromMatrixColumn(t,1).length(),a=1/Ji.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=a*h,f=a*d,m=o*h,v=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=f+m*c,e[5]=u-v*c,e[9]=-o*l,e[2]=v-u*c,e[6]=m+f*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,f=l*d,m=c*h,v=c*d;e[0]=u+v*o,e[4]=m*o-f,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=f*o-m,e[6]=v+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,f=l*d,m=c*h,v=c*d;e[0]=u-v*o,e[4]=-a*d,e[8]=m+f*o,e[1]=f+m*o,e[5]=a*h,e[9]=v-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,f=a*d,m=o*h,v=o*d;e[0]=l*h,e[4]=m*c-f,e[8]=u*c+v,e[1]=l*d,e[5]=v*c+u,e[9]=f*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,f=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=v-u*d,e[8]=m*d+f,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*d+m,e[10]=u-v*d}else if(t.order==="XZY"){let u=a*l,f=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+v,e[5]=a*h,e[9]=f*d-m,e[2]=m*d-f,e[6]=o*h,e[10]=v*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(yd,t,Md)}lookAt(t,e,n){let s=this.elements;return tn.subVectors(t,e),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),di.crossVectors(n,tn),di.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),di.crossVectors(n,tn)),di.normalize(),Er.crossVectors(tn,di),s[0]=di.x,s[4]=Er.x,s[8]=tn.x,s[1]=di.y,s[5]=Er.y,s[9]=tn.y,s[2]=di.z,s[6]=Er.z,s[10]=tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],m=n[2],v=n[6],g=n[10],p=n[14],y=n[3],E=n[7],M=n[11],b=n[15],S=s[0],x=s[4],_=s[8],P=s[12],A=s[1],I=s[5],F=s[9],N=s[13],D=s[2],C=s[6],B=s[10],U=s[14],H=s[3],V=s[7],G=s[11],j=s[15];return r[0]=a*S+o*A+l*D+c*H,r[4]=a*x+o*I+l*C+c*V,r[8]=a*_+o*F+l*B+c*G,r[12]=a*P+o*N+l*U+c*j,r[1]=h*S+d*A+u*D+f*H,r[5]=h*x+d*I+u*C+f*V,r[9]=h*_+d*F+u*B+f*G,r[13]=h*P+d*N+u*U+f*j,r[2]=m*S+v*A+g*D+p*H,r[6]=m*x+v*I+g*C+p*V,r[10]=m*_+v*F+g*B+p*G,r[14]=m*P+v*N+g*U+p*j,r[3]=y*S+E*A+M*D+b*H,r[7]=y*x+E*I+M*C+b*V,r[11]=y*_+E*F+M*B+b*G,r[15]=y*P+E*N+M*U+b*j,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],f=t[14],m=t[3],v=t[7],g=t[11],p=t[15],y=l*f-c*u,E=o*f-c*d,M=o*u-l*d,b=a*f-c*h,S=a*u-l*h,x=a*d-o*h;return e*(v*y-g*E+p*M)-n*(m*y-g*b+p*S)+s*(m*E-v*b+p*x)-r*(m*M-v*S+g*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],f=t[11],m=t[12],v=t[13],g=t[14],p=t[15],y=e*o-n*a,E=e*l-s*a,M=e*c-r*a,b=n*l-s*o,S=n*c-r*o,x=s*c-r*l,_=h*v-d*m,P=h*g-u*m,A=h*p-f*m,I=d*g-u*v,F=d*p-f*v,N=u*p-f*g,D=y*N-E*F+M*I+b*A-S*P+x*_;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/D;return t[0]=(o*N-l*F+c*I)*C,t[1]=(s*F-n*N-r*I)*C,t[2]=(v*x-g*S+p*b)*C,t[3]=(u*S-d*x-f*b)*C,t[4]=(l*A-a*N-c*P)*C,t[5]=(e*N-s*A+r*P)*C,t[6]=(g*M-m*x-p*E)*C,t[7]=(h*x-u*M+f*E)*C,t[8]=(a*F-o*A+c*_)*C,t[9]=(n*A-e*F-r*_)*C,t[10]=(m*S-v*M+p*y)*C,t[11]=(d*M-h*S-f*y)*C,t[12]=(o*P-a*I-l*_)*C,t[13]=(e*I-n*P+s*_)*C,t[14]=(v*E-m*b-g*y)*C,t[15]=(h*b-d*E+u*y)*C,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,u=r*c,f=r*h,m=r*d,v=a*h,g=a*d,p=o*d,y=l*c,E=l*h,M=l*d,b=n.x,S=n.y,x=n.z;return s[0]=(1-(v+p))*b,s[1]=(f+M)*b,s[2]=(m-E)*b,s[3]=0,s[4]=(f-M)*S,s[5]=(1-(u+p))*S,s[6]=(g+y)*S,s[7]=0,s[8]=(m+E)*x,s[9]=(g-y)*x,s[10]=(1-(u+v))*x,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Ji.set(s[0],s[1],s[2]).length(),o=Ji.set(s[4],s[5],s[6]).length(),l=Ji.set(s[8],s[9],s[10]).length();r<0&&(a=-a),wn.copy(this);let c=1/a,h=1/o,d=1/l;return wn.elements[0]*=c,wn.elements[1]*=c,wn.elements[2]*=c,wn.elements[4]*=h,wn.elements[5]*=h,wn.elements[6]*=h,wn.elements[8]*=d,wn.elements[9]*=d,wn.elements[10]*=d,e.setFromRotationMatrix(wn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=xn,l=!1){let c=this.elements,h=2*r/(e-t),d=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s),m,v;if(l)m=r/(a-r),v=a*r/(a-r);else if(o===xn)m=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===zs)m=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=xn,l=!1){let c=this.elements,h=2/(e-t),d=2/(n-s),u=-(e+t)/(e-t),f=-(n+s)/(n-s),m,v;if(l)m=1/(a-r),v=a/(a-r);else if(o===xn)m=-2/(a-r),v=-(a+r)/(a-r);else if(o===zs)m=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ji=new k,wn=new oe,yd=new k(0,0,0),Md=new k(1,1,1),di=new k,Er=new k,tn=new k,kc=new oe,Hc=new vn,xi=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Wt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Wt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Wt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Wt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Wt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Wt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ft("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return kc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(kc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Hc.setFromEuler(this),this.setFromQuaternion(Hc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};xi.DEFAULT_ORDER="XYZ";var Vs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Sd=0,Vc=new k,$i=new vn,jn=new oe,Ar=new k,Is=new k,bd=new k,wd=new vn,Gc=new k(1,0,0),Wc=new k(0,1,0),Xc=new k(0,0,1),qc={type:"added"},Td={type:"removed"},Ki={type:"childadded",child:null},Qo={type:"childremoved",child:null},jo=!0,tl=!0,Hn=class i extends kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sd++}),this.uuid=_s(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new k,e=new xi,n=new vn,s=new k(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new oe},normalMatrix:{value:new Lt}}),this.matrix=new oe,this.matrixWorld=new oe,this.matrixAutoUpdate=jo,this.matrixWorldAutoUpdate=tl,this.matrixWorldNeedsUpdate=!1,this.layers=new Vs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return $i.setFromAxisAngle(t,e),this.quaternion.multiply($i),this}rotateOnWorldAxis(t,e){return $i.setFromAxisAngle(t,e),this.quaternion.premultiply($i),this}rotateX(t){return this.rotateOnAxis(Gc,t)}rotateY(t){return this.rotateOnAxis(Wc,t)}rotateZ(t){return this.rotateOnAxis(Xc,t)}translateOnAxis(t,e){return Vc.copy(t).applyQuaternion(this.quaternion),this.position.add(Vc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gc,t)}translateY(t){return this.translateOnAxis(Wc,t)}translateZ(t){return this.translateOnAxis(Xc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(jn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ar.copy(t):Ar.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Is.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?jn.lookAt(Is,Ar,this.up):jn.lookAt(Ar,Is,this.up),this.quaternion.setFromRotationMatrix(jn),s&&(jn.extractRotation(s.matrixWorld),$i.setFromRotationMatrix(jn),this.quaternion.premultiply($i.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ut("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(qc),Ki.child=t,this.dispatchEvent(Ki),Ki.child=null):Ut("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Td),Qo.child=t,this.dispatchEvent(Qo),Qo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),jn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),jn.multiply(t.parent.matrixWorld)),t.applyMatrix4(jn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(qc),Ki.child=t,this.dispatchEvent(Ki),Ki.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Is,t,bd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Is,wd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),u=a(t.skeletons),f=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Bn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),jo}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Bn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),jo=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Bn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),tl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Bn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),tl=t}};Hn.DEFAULT_UP=new k(0,1,0);var Le=class extends Hn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ed={type:"move"},us=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Le,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Le,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Le,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let v of t.hand.values()){let g=e.getJointPose(v,n),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,m=.005;c.inputState.pinching&&u>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ed)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Le;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Gh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Tn={h:0,s:0,l:0},Ci={h:0,s:0,l:0};function el(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Zt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Yt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Yt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Yt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Yt.workingColorSpace){if(t=Zl(t,1),e=Wt(e,0,1),n=Wt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=el(a,r,t+1/3),this.g=el(a,r,t),this.b=el(a,r,t-1/3)}return Yt.colorSpaceToWorking(this,s),this}setStyle(t,e=nn){function n(r){r!==void 0&&parseFloat(r)<1&&Ft("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ft("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ft("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=nn){let n=Gh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ft("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=si(t.r),this.g=si(t.g),this.b=si(t.b),this}copyLinearToSRGB(t){return this.r=os(t.r),this.g=os(t.g),this.b=os(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=nn){return Yt.workingToColorSpace(He.copy(this),t),Math.round(Wt(He.r*255,0,255))*65536+Math.round(Wt(He.g*255,0,255))*256+Math.round(Wt(He.b*255,0,255))}getHexString(t=nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Yt.workingColorSpace){Yt.workingToColorSpace(He.copy(this),e);let n=He.r,s=He.g,r=He.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Yt.workingColorSpace){return Yt.workingToColorSpace(He.copy(this),e),t.r=He.r,t.g=He.g,t.b=He.b,t}getStyle(t=nn){Yt.workingToColorSpace(He.copy(this),t);let e=He.r,n=He.g,s=He.b;return t!==nn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Tn),this.setHSL(Tn.h+t,Tn.s+e,Tn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Tn),t.getHSL(Ci),Tn.s===0&&(Tn.h=Ci.h),Ci.s===0&&(Ci.h=Tn.h);let n=Fs(Tn.h,Ci.h,e),s=Fs(Tn.s,Ci.s,e),r=Fs(Tn.l,Ci.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},He=new Zt;Zt.NAMES=Gh;var ri=class extends Hn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new xi,this.environmentIntensity=1,this.environmentRotation=new xi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},En=new k,ti=new k,nl=new k,ei=new k,Qi=new k,ji=new k,Yc=new k,il=new k,sl=new k,rl=new k,al=new Kt,ol=new Kt,ll=new Kt,Gs=class i{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),En.subVectors(t,e),s.cross(En);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){En.subVectors(s,e),ti.subVectors(n,e),nl.subVectors(t,e);let a=En.dot(En),o=En.dot(ti),l=En.dot(nl),c=ti.dot(ti),h=ti.dot(nl),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-o*h)*u,m=(a*h-o*l)*u;return r.set(1-f-m,m,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ei)===null?!1:ei.x>=0&&ei.y>=0&&ei.x+ei.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,ei)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ei.x),l.addScaledVector(a,ei.y),l.addScaledVector(o,ei.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return al.setScalar(0),ol.setScalar(0),ll.setScalar(0),al.fromBufferAttribute(t,e),ol.fromBufferAttribute(t,n),ll.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(al,r.x),a.addScaledVector(ol,r.y),a.addScaledVector(ll,r.z),a}static isFrontFacing(t,e,n,s){return En.subVectors(n,e),ti.subVectors(t,e),En.cross(ti).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return En.subVectors(this.c,this.b),ti.subVectors(this.a,this.b),En.cross(ti).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Qi.subVectors(s,n),ji.subVectors(r,n),il.subVectors(t,n);let l=Qi.dot(il),c=ji.dot(il);if(l<=0&&c<=0)return e.copy(n);sl.subVectors(t,s);let h=Qi.dot(sl),d=ji.dot(sl);if(h>=0&&d<=h)return e.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(Qi,a);rl.subVectors(t,r);let f=Qi.dot(rl),m=ji.dot(rl);if(m>=0&&f<=m)return e.copy(r);let v=f*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(ji,o);let g=h*m-f*d;if(g<=0&&d-h>=0&&f-m>=0)return Yc.subVectors(r,s),o=(d-h)/(d-h+(f-m)),e.copy(s).addScaledVector(Yc,o);let p=1/(g+v+u);return a=v*p,o=u*p,e.copy(n).addScaledVector(Qi,a).addScaledVector(ji,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},vi=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(An.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(An.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=An.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,An):An.fromBufferAttribute(r,a),An.applyMatrix4(t.matrixWorld),this.expandByPoint(An);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Rr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Rr.copy(n.boundingBox)),Rr.applyMatrix4(t.matrixWorld),this.union(Rr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,An),An.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Ls),Cr.subVectors(this.max,Ls),ts.subVectors(t.a,Ls),es.subVectors(t.b,Ls),ns.subVectors(t.c,Ls),!cl(Ad,ts,es,ns,Cr)))return!1;fi.subVectors(es,ts),pi.subVectors(ns,es),Pi.subVectors(ts,ns);let e=[0,-fi.z,fi.y,0,-pi.z,pi.y,0,-Pi.z,Pi.y,fi.z,0,-fi.x,pi.z,0,-pi.x,Pi.z,0,-Pi.x,-fi.y,fi.x,0,-pi.y,pi.x,0,-Pi.y,Pi.x,0];return cl(e,ts,es,ns,Cr)?(Pr.crossVectors(fi,pi),e=[Pr.x,Pr.y,Pr.z],cl(e,ts,es,ns,Cr)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,An).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(An).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ni),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ni=[new k,new k,new k,new k,new k,new k,new k,new k],An=new k,Rr=new vi,ts=new k,es=new k,ns=new k,fi=new k,pi=new k,Pi=new k,Ls=new k,Cr=new k,Pr=new k,Ii=new k,Ad=[1,0,0,0,1,0,0,0,1];function cl(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ii.fromArray(i,r);let o=s.x*Math.abs(Ii.x)+s.y*Math.abs(Ii.y)+s.z*Math.abs(Ii.z),l=t.dot(Ii),c=e.dot(Ii),h=n.dot(Ii);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Me=new k,Ir=new zt,Rd=0,se=class extends kn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Fh,this.updateRanges=[],this.gpuType=_n,this.version=0,this._normalizationScale=t!==void 0?Jl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ir.fromBufferAttribute(this,e),Ir.applyMatrix3(t),this.setXY(e,Ir.x,Ir.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix3(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix4(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyNormalMatrix(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.transformDirection(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hh(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Vh(t,this.array)}};var Ws=class extends se{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Xs=class extends se{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ye=class extends se{constructor(t,e,n){super(new Float32Array(t),e,n)}},Cd=new vi,Ns=new k,hl=new k,Ke=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Cd.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ns.subVectors(t,this.center);let e=Ns.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ns,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(hl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ns.copy(t.center).add(hl)),this.expandByPoint(Ns.copy(t.center).sub(hl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Pd=0,gn=new oe,ul=new Hn,is=new k,en=new vi,Ds=new vi,Un=new k,Lr=new k,Nr=new k,Ge=class i extends kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pd++}),this.uuid=_s(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ju(t)?Xs:Ws)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Lt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return gn.makeRotationFromQuaternion(t),this.applyMatrix4(gn),this}rotateX(t){return gn.makeRotationX(t),this.applyMatrix4(gn),this}rotateY(t){return gn.makeRotationY(t),this.applyMatrix4(gn),this}rotateZ(t){return gn.makeRotationZ(t),this.applyMatrix4(gn),this}translate(t,e,n){return gn.makeTranslation(t,e,n),this.applyMatrix4(gn),this}scale(t,e,n){return gn.makeScale(t,e,n),this.applyMatrix4(gn),this}lookAt(t){return ul.lookAt(t),ul.updateMatrix(),this.applyMatrix4(ul.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(is).negate(),this.translate(is.x,is.y,is.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ye(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ft("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ut("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(Lr.addVectors(this.boundingBox.min,en.min),Nr.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Lr),this.boundingBox.expandByPoint(Nr)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ut('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ke);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ut("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){let n=this.boundingSphere.center;if(en.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ds.setFromBufferAttribute(o),this.morphTargetsRelative?(Lr.addVectors(en.min,Ds.min),Nr.addVectors(en.max,Ds.max),en.expandByPoint(Lr),en.expandByPoint(Nr)):(en.expandByPoint(Ds.min),en.expandByPoint(Ds.max))}en.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Un.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Un));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Un.fromBufferAttribute(o,c),l&&(is.fromBufferAttribute(t,c),Un.add(is)),s=Math.max(s,n.distanceToSquared(Un))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ut('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ut("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new se(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let P=0;P<n.count;P++)o[P]=new k,l[P]=new k;let h=new k,d=new k,u=new k,f=new zt,m=new zt,v=new zt,g=new k,p=new k;function y(P,A,I){c[P]=c[A]=c[I]=1,h.fromBufferAttribute(n,P),d.fromBufferAttribute(n,A),u.fromBufferAttribute(n,I),f.fromBufferAttribute(r,P),m.fromBufferAttribute(r,A),v.fromBufferAttribute(r,I),d.sub(h),u.sub(h),m.sub(f),v.sub(f);let F=1/(m.x*v.y-v.x*m.y);isFinite(F)&&(g.copy(d).multiplyScalar(v.y).addScaledVector(u,-m.y).multiplyScalar(F),p.copy(u).multiplyScalar(m.x).addScaledVector(d,-v.x).multiplyScalar(F),o[P].add(g),o[A].add(g),o[I].add(g),l[P].add(p),l[A].add(p),l[I].add(p))}let E=this.groups;E.length===0&&(E=[{start:0,count:t.count}]);for(let P=0,A=E.length;P<A;++P){let I=E[P],F=I.start,N=I.count;for(let D=F,C=Math.min(t.count,F+N);D<C;D+=3)y(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let M=new k,b=new k,S=new k,x=new k;function _(P){S.fromBufferAttribute(s,P),x.copy(S);let A=o[P];M.copy(A),M.sub(S.multiplyScalar(S.dot(A))).normalize(),M.lengthSq()===0&&(Math.abs(x.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(x,M).normalize()),b.crossVectors(x,A);let F=b.dot(l[P])<0?-1:1;a.setXYZW(P,M.x,M.y,M.z,F)}for(let P=0,A=n.count;P<A;++P)c[P]&&_(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new se(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new k,r=new k,a=new k,o=new k,l=new k,c=new k,h=new k,d=new k;if(t)for(let u=0,f=t.count;u<f;u+=3){let m=t.getX(u+0),v=t.getX(u+1),g=t.getX(u+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,g),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Un.fromBufferAttribute(t,e),Un.normalize(),t.setXYZ(e,Un.x,Un.y,Un.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),f=0,m=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*h;for(let p=0;p<h;p++)u[m++]=c[f++]}return new se(u,h,d)}if(this.index===null)return Ft("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=t(u,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var dl=new k,Id=new k,Ld=new Lt,Rn=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=dl.subVectors(n,e).cross(Id.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(dl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Ld.getNormalMatrix(t),s=this.coplanarPoint(dl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Nd=0,Fi=class extends kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Nd++}),this.uuid=_s(),this.name="",this.type="Material",this.blending=ms,this.side=Si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Tl,this.blendDst=xs,this.blendEquation=Cn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Zt(0,0,0),this.blendAlpha=0,this.depthFunc=gi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ph,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qr,this.stencilZFail=Qr,this.stencilZPass=Qr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ft(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ft(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Zt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Rn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new zt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new zt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var ii=new k,fl=new k,Dr=new k,Ur=new k,ua=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ii)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ii.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ii.copy(this.origin).addScaledVector(this.direction,e),ii.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){fl.copy(t).add(e).multiplyScalar(.5),Dr.copy(e).sub(t).normalize(),Ur.copy(this.origin).sub(fl);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Dr),o=Ur.dot(this.direction),l=-Ur.dot(Dr),c=Ur.lengthSq(),h=Math.abs(1-a*a),d,u,f,m;if(h>0)if(d=a*l-o,u=a*o-l,m=r*h,d>=0)if(u>=-m)if(u<=m){let v=1/h;d*=v,u*=v,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-m?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=m?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(fl).addScaledVector(Dr,u),f}intersectSphere(t,e){if(t.radius<0)return null;ii.subVectors(t.center,this.origin);let n=ii.dot(this.direction),s=ii.dot(ii)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(o=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ii)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=t.x-a.x,u=t.y-a.y,f=t.z-a.z,m=e.x-a.x,v=e.y-a.y,g=e.z-a.z,p=n.x-a.x,y=n.y-a.y,E=n.z-a.z,M=Math.abs(l),b=Math.abs(c),S=Math.abs(h),x,_,P,A,I,F,N,D,C,B,U,H;if(M>=b&&M>=S?(P=l,F=d,C=m,H=p,l>=0?(x=c,_=h,A=u,I=f,N=v,D=g,B=y,U=E):(x=h,_=c,A=f,I=u,N=g,D=v,B=E,U=y)):b>=S?(P=c,F=u,C=v,H=y,c>=0?(x=h,_=l,A=f,I=d,N=g,D=m,B=E,U=p):(x=l,_=h,A=d,I=f,N=m,D=g,B=p,U=E)):(P=h,F=f,C=g,H=E,h>=0?(x=l,_=c,A=d,I=u,N=m,D=v,B=p,U=y):(x=c,_=l,A=u,I=d,N=v,D=m,B=y,U=p)),P===0)return null;let V=x/P,G=_/P,j=1/P,it=A-V*F,Tt=I-G*F,Y=N-V*C,at=D-G*C,pt=B-V*H,Et=U-G*H,st=pt*at-Et*Y,It=it*Et-Tt*pt,ne=Y*Tt-at*it;if(s){if(st<0||It<0||ne<0)return null}else if((st<0||It<0||ne<0)&&(st>0||It>0||ne>0))return null;let Ct=st+It+ne;if(Ct===0)return null;let Jt=j*(st*F+It*C+ne*H);return(Ct>0?Jt<0:Jt>0)?null:this.at(Jt/Ct,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},da=class extends Fi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Zt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.combine=El,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Zc=new oe,Li=new ua,Fr=new Ke,Jc=new k,Or=new k,Br=new k,zr=new k,$c=new k,Kc=new k,Qc=new k,kr=new zt,Hr=new zt,Vr=new zt,pl=new Kt,Gr=new Kt,jc=new k,Wr=new k,jt=class extends Hn{constructor(t=new Ge,e=new da){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){Gr.setScalar(0);for(let c=0,h=a.length;c<h;c++){let d=l[c];d!==0&&(pl.fromBufferAttribute(a[c],e),o?Gr.addScaledVector(pl,d):Gr.addScaledVector(pl.sub(n),d))}n.add(Gr)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fr.copy(n.boundingSphere),Fr.applyMatrix4(r),Li.copy(t.ray).recast(t.near),!(Fr.containsPoint(Li.origin)===!1&&(Li.intersectSphere(Fr,Jc)===null||Li.origin.distanceToSquared(Jc)>(t.far-t.near)**2))&&(Zc.copy(r).invert(),Li.copy(t.ray).applyMatrix4(Zc),!(n.boundingBox!==null&&Li.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Li)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=u.length;m<v;m++){let g=u[m],p=a[g.materialIndex],y=Math.max(g.start,f.start),E=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let M=y,b=E;M<b;M+=3){let S=o.getX(M),x=o.getX(M+1),_=o.getX(M+2);s=Xr(this,p,t,n,c,h,d,S,x,_),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){let y=o.getX(g),E=o.getX(g+1),M=o.getX(g+2);s=Xr(this,a,t,n,c,h,d,y,E,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=u.length;m<v;m++){let g=u[m],p=a[g.materialIndex],y=Math.max(g.start,f.start),E=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let M=y,b=E;M<b;M+=3){let S=M,x=M+1,_=M+2;s=Xr(this,p,t,n,c,h,d,S,x,_),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){let y=g,E=g+1,M=g+2;s=Xr(this,a,t,n,c,h,d,y,E,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function Dd(i,t,e,n,s,r,a,o){let l;if(t.side===Je?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Si,o),l===null)return null;Wr.copy(o),Wr.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Wr);return c<e.near||c>e.far?null:{distance:c,point:Wr.clone(),object:i}}function Xr(i,t,e,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,Or),i.getVertexAttribute("position",l,Br),i.getVertexAttribute("position",c,zr);let h=Dd(i,t,e,n,Or,Br,zr,jc);if(h){let d=new k;Gs.getBarycoord(jc,Or,Br,zr,d),s&&(i.getVertexAttribute("uv",o,kr),i.getVertexAttribute("uv",l,Hr),i.getVertexAttribute("uv",c,Vr),h.uv=new zt().addScaledVector(kr,d.x).addScaledVector(Hr,d.y).addScaledVector(Vr,d.z)),r&&(i.getVertexAttribute("uv1",o,kr),i.getVertexAttribute("uv1",l,Hr),i.getVertexAttribute("uv1",c,Vr),h.uv1=new zt().addScaledVector(kr,d.x).addScaledVector(Hr,d.y).addScaledVector(Vr,d.z)),a&&(i.getVertexAttribute("normal",o,$c),i.getVertexAttribute("normal",l,Kc),i.getVertexAttribute("normal",c,Qc),h.normal=new k().addScaledVector($c,d.x).addScaledVector(Kc,d.y).addScaledVector(Qc,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new k,materialIndex:0};Gs.getNormal(Or,Br,zr,u.normal),h.face=u,h.barycoord=d}return h}var Vn=class extends Ze{constructor(t=null,e=1,n=1,s,r,a,o,l,c=fe,h=fe,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Fe=class extends se{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var Ni=new Ke,Ud=new zt(.5,.5),qr=new k,Oi=class{constructor(t=new Rn,e=new Rn,n=new Rn,s=new Rn,r=new Rn,a=new Rn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=xn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],m=r[8],v=r[9],g=r[10],p=r[11],y=r[12],E=r[13],M=r[14],b=r[15];if(s[0].setComponents(c-a,f-h,p-m,b-y).normalize(),s[1].setComponents(c+a,f+h,p+m,b+y).normalize(),s[2].setComponents(c+o,f+d,p+v,b+E).normalize(),s[3].setComponents(c-o,f-d,p-v,b-E).normalize(),n)s[4].setComponents(l,u,g,M).normalize(),s[5].setComponents(c-l,f-u,p-g,b-M).normalize();else if(s[4].setComponents(c-l,f-u,p-g,b-M).normalize(),e===xn)s[5].setComponents(c+l,f+u,p+g,b+M).normalize();else if(e===zs)s[5].setComponents(l,u,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ni.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ni.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ni)}intersectsSprite(t){Ni.center.set(0,0,0);let e=Ud.distanceTo(t.center);return Ni.radius=.7071067811865476+e,Ni.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ni)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(qr.x=s.normal.x>0?t.max.x:t.min.x,qr.y=s.normal.y>0?t.max.y:t.min.y,qr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(qr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},th=new oe,fa=class i{constructor(){this.coordinateSystem=xn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];th.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Oi),n[s].setFromProjectionMatrix(th,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Oi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var qs=class extends Ze{constructor(t=[],e=oi,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ys=class extends Ze{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ai=class extends Ze{constructor(t,e,n=Pn,s,r,a,o=fe,l=fe,c,h=zn,d=1){if(h!==zn&&h!==qn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new hs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Zs=class extends ai{constructor(t,e=Pn,n=oi,s,r,a=fe,o=fe,l,c=zn){let h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Js=class extends Ze{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ds=class i extends Ge{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,f=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,s,a,2),m("x","z","y",1,-1,t,n,-e,s,a,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ye(c,3)),this.setAttribute("normal",new Ye(h,3)),this.setAttribute("uv",new Ye(d,2));function m(v,g,p,y,E,M,b,S,x,_,P){let A=M/x,I=b/_,F=M/2,N=b/2,D=S/2,C=x+1,B=_+1,U=0,H=0,V=new k;for(let G=0;G<B;G++){let j=G*I-N;for(let it=0;it<C;it++){let Tt=it*A-F;V[v]=Tt*y,V[g]=j*E,V[p]=D,c.push(V.x,V.y,V.z),V[v]=0,V[g]=0,V[p]=S>0?1:-1,h.push(V.x,V.y,V.z),d.push(it/x),d.push(1-G/_),U+=1}}for(let G=0;G<_;G++)for(let j=0;j<x;j++){let it=u+j+C*G,Tt=u+j+C*(G+1),Y=u+(j+1)+C*(G+1),at=u+(j+1)+C*G;l.push(it,Tt,at),l.push(Tt,Y,at),H+=6}o.addGroup(f,H,P),f+=H,u+=U}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Bi=class i extends Ge{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=t/o,u=e/l,f=[],m=[],v=[],g=[];for(let p=0;p<h;p++){let y=p*u-a;for(let E=0;E<c;E++){let M=E*d-r;m.push(M,-y,0),v.push(0,0,1),g.push(E/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){let E=y+c*p,M=y+c*(p+1),b=y+1+c*(p+1),S=y+1+c*p;f.push(E,M,S),f.push(M,b,S)}this.setIndex(f),this.setAttribute("position",new Ye(m,3)),this.setAttribute("normal",new Ye(v,3)),this.setAttribute("uv",new Ye(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var $s=class i extends Ge{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new k,u=new k,f=[],m=[],v=[],g=[];for(let p=0;p<=n;p++){let y=[],E=p/n,M=a+E*o,b=t*Math.cos(M),S=Math.sqrt(t*t-b*b),x=0;p===0&&a===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let _=0;_<=e;_++){let P=_/e,A=s+P*r;d.x=-S*Math.cos(A),d.y=b,d.z=S*Math.sin(A),m.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),g.push(P+x,1-E),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){let E=h[p][y+1],M=h[p][y],b=h[p+1][y],S=h[p+1][y+1];(p!==0||a>0)&&f.push(E,M,S),(p!==n-1||l<Math.PI)&&f.push(M,b,S)}this.setIndex(f),this.setAttribute("position",new Ye(m,3)),this.setAttribute("normal",new Ye(v,3)),this.setAttribute("uv",new Ye(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Vi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(eh(s))s.isRenderTargetTexture?(Ft("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(eh(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Xe(i){let t={};for(let e=0;e<i.length;e++){let n=Vi(i[e]);for(let s in n)t[s]=n[s]}return t}function eh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Fd(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function $l(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Yt.workingColorSpace}var Wh={clone:Vi,merge:Xe},Od=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Bd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Gn=class extends Fi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Od,this.fragmentShader=Bd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Vi(t.uniforms),this.uniformsGroups=Fd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Zt().setHex(s.value);break;case"v2":this.uniforms[n].value=new zt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new k().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Kt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Lt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new oe().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},_e=class extends Gn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var pa=class extends Fi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Rh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ma=class extends Fi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ss(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Yr(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var _i=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ga=class extends _i{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:gl,endingEnd:gl}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case xl:r=t,o=2*e-n;break;case vl:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case xl:a=t,l=2*n-e;break;case vl:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,m=(n-e)/(s-e),v=m*m,g=v*m,p=-u*g+2*u*v-u*m,y=(1+u)*g+(-1.5-2*u)*v+(-.5+u)*m+1,E=(-1-f)*g+(1.5+f)*v+.5*m,M=f*g-f*v;for(let b=0;b!==o;++b)r[b]=p*a[h+b]+y*a[c+b]+E*a[l+b]+M*a[d+b];return r}},xa=class extends _i{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),d=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*d+a[l+u]*h;return r}},va=class extends _i{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},_a=class extends _i{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let m=(n-e)/(s-e),v=1-m;for(let g=0;g!==o;++g)r[g]=a[c+g]*v+a[l+g]*m;return r}let u=o*2,f=t-1;for(let m=0;m!==o;++m){let v=a[c+m],g=a[l+m],p=f*u+m*2,y=d[p],E=d[p+1],M=t*u+m*2,b=h[M],S=h[M+1],x=kd(n,e,y,b,s);r[m]=Xh(x,v,E,S,g)}return r}};function Xh(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function zd(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function kd(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=Xh(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=zd(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var sn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ss(e,this.TimeBufferType),this.values=ss(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ss(t.times,Array),values:ss(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Yr(t.settings)&&(n.settings={inTangents:ss(t.settings.inTangents,Array),outTangents:ss(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new va(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new xa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ga(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new _a(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Os:e=this.InterpolantFactoryMethodDiscrete;break;case oa:e=this.InterpolantFactoryMethodLinear;break;case Kr:e=this.InterpolantFactoryMethodSmooth;break;case ml:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ft("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Os;case this.InterpolantFactoryMethodLinear:return oa;case this.InterpolantFactoryMethodSmooth:return Kr;case this.InterpolantFactoryMethodBezier:return ml}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Yr(this.settings)&&(nh(this.settings.inTangents,t),nh(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Yr(this.settings)&&(ih(this.settings.inTangents,t),ih(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ut("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ut("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Ut("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Ut("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&ed(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Ut("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Kr,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let d=o*n,u=d-n,f=d+n;for(let m=0;m!==n;++m){let v=e[d+m];if(v!==e[u+m]||v!==e[f+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let d=o*n,u=a*n;for(let f=0;f!==n;++f)e[u+f]=e[d+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Yr(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function nh(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function ih(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}sn.prototype.ValueTypeName="";sn.prototype.TimeBufferType=Float32Array;sn.prototype.ValueBufferType=Float32Array;sn.prototype.DefaultInterpolation=oa;var yi=class extends sn{constructor(t,e,n){super(t,e,n)}};yi.prototype.ValueTypeName="bool";yi.prototype.ValueBufferType=Array;yi.prototype.DefaultInterpolation=Os;yi.prototype.InterpolantFactoryMethodLinear=void 0;yi.prototype.InterpolantFactoryMethodSmooth=void 0;var ya=class extends sn{constructor(t,e,n,s){super(t,e,n,s)}};ya.prototype.ValueTypeName="color";var Ma=class extends sn{constructor(t,e,n,s){super(t,e,n,s)}};Ma.prototype.ValueTypeName="number";var Sa=class extends _i{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)vn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ks=class extends sn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Sa(this.times,this.values,this.getValueSize(),t)}};Ks.prototype.ValueTypeName="quaternion";Ks.prototype.InterpolantFactoryMethodSmooth=void 0;var Mi=class extends sn{constructor(t,e,n){super(t,e,n)}};Mi.prototype.ValueTypeName="string";Mi.prototype.ValueBufferType=Array;Mi.prototype.DefaultInterpolation=Os;Mi.prototype.InterpolantFactoryMethodLinear=void 0;Mi.prototype.InterpolantFactoryMethodSmooth=void 0;var ba=class extends sn{constructor(t,e,n,s){super(t,e,n,s)}};ba.prototype.ValueTypeName="vector";var wa=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],m=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},qh=new wa,Ta=class{constructor(t){this.manager=t!==void 0?t:qh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Ta.DEFAULT_MATERIAL_NAME="__DEFAULT";var Zr=new k,Jr=new vn,Fn=new k,zi=class extends Hn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new oe,this.projectionMatrix=new oe,this.projectionMatrixInverse=new oe,this.coordinateSystem=xn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Zr,Jr,Fn),Fn.x===1&&Fn.y===1&&Fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zr,Jr,Fn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Zr,Jr,Fn),Fn.x===1&&Fn.y===1&&Fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zr,Jr,Fn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},mi=new k,sh=new zt,rh=new zt,Ve=class extends zi{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=cs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Us*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return cs*2*Math.atan(Math.tan(Us*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){mi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(mi.x,mi.y).multiplyScalar(-t/mi.z),mi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(mi.x,mi.y).multiplyScalar(-t/mi.z)}getViewSize(t,e){return this.getViewBounds(t,sh,rh),e.subVectors(rh,sh)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Us*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Ea=class extends zi{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Wn=class extends Ge{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var rs=-90,as=1,fs=class extends Hn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ve(rs,as,t,e);s.layers=this.layers,this.add(s);let r=new Ve(rs,as,t,e);r.layers=this.layers,this.add(r);let a=new Ve(rs,as,t,e);a.layers=this.layers,this.add(a);let o=new Ve(rs,as,t,e);o.layers=this.layers,this.add(o);let l=new Ve(rs,as,t,e);l.layers=this.layers,this.add(l);let c=new Ve(rs,as,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===xn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===zs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Aa=class extends Ve{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Kl="\\[\\]\\.:\\/",Hd=new RegExp("["+Kl+"]","g"),Ql="[^"+Kl+"]",Vd="[^"+Kl.replace("\\.","")+"]",Gd=/((?:WC+[\/:])*)/.source.replace("WC",Ql),Wd=/(WCOD+)?/.source.replace("WCOD",Vd),Xd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ql),qd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ql),Yd=new RegExp("^"+Gd+Wd+Xd+qd+"$"),Zd=["material","materials","bones","map"],$r=["__proto__","constructor","prototype"],_l=class{constructor(t,e,n){let s=n||de.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},de=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Hd,"")}static parseTrackName(t){let e=Yd.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Zd.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ft("PropertyBinding: No target node found for track: "+this.path+".");return}if($r.includes(n)||$r.includes(e.objectIndex)||$r.includes(s)||$r.includes(r)){Ut("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ut("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ut("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ut("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Ut("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Ut("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Ut("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Ut("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};de.Composite=_l;de.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};de.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};de.prototype.GetterByBindingType=[de.prototype._getValue_direct,de.prototype._getValue_array,de.prototype._getValue_arrayElement,de.prototype._getValue_toArray];de.prototype.SetterByBindingTypeAndVersioning=[[de.prototype._setValue_direct,de.prototype._setValue_direct_setNeedsUpdate,de.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[de.prototype._setValue_array,de.prototype._setValue_array_setNeedsUpdate,de.prototype._setValue_array_setMatrixWorldNeedsUpdate],[de.prototype._setValue_arrayElement,de.prototype._setValue_arrayElement_setNeedsUpdate,de.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[de.prototype._setValue_fromArray,de.prototype._setValue_fromArray_setNeedsUpdate,de.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var yx=new Float32Array(1);var yl=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function jl(i,t,e,n){let s=Jd(n);switch(e){case kl:return i*t;case Vl:return i*t/s.components*s.byteLength;case La:return i*t/s.components*s.byteLength;case Ti:return i*t*2/s.components*s.byteLength;case Na:return i*t*2/s.components*s.byteLength;case Hl:return i*t*3/s.components*s.byteLength;case Oe:return i*t*4/s.components*s.byteLength;case Da:return i*t*4/s.components*s.byteLength;case er:case nr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ir:case sr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Fa:case Ba:return Math.max(i,16)*Math.max(t,8)/4;case Ua:case Oa:return Math.max(i,8)*Math.max(t,8)/2;case za:case ka:case Va:case Ga:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ha:case rr:case Wa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Xa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case qa:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ya:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Za:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Ja:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case $a:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Ka:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Qa:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ja:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case to:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case eo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case no:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case io:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case so:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ro:case ao:case oo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case lo:case co:return Math.ceil(i/4)*Math.ceil(t/4)*8;case ar:case ho:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Jd(i){switch(i){case $e:case Fl:return{byteLength:1,components:1};case vs:case Ol:case an:return{byteLength:2,components:1};case Pa:case Ia:return{byteLength:2,components:4};case Pn:case Ca:case _n:return{byteLength:4,components:1};case Bl:case zl:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ft("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function pu(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Kd(i){let t=new WeakMap;function e(l,c){let h=l.array,d=l.usage,u=h.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,h,d),l.onUploadCallback();let m;if(h instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=i.HALF_FLOAT;else if(h instanceof Uint16Array)m=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=i.SHORT;else if(h instanceof Uint32Array)m=i.UNSIGNED_INT;else if(h instanceof Int32Array)m=i.INT;else if(h instanceof Int8Array)m=i.BYTE;else if(h instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){let d=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,d);else{u.sort(s);let f=0;for(let m=1;m<u.length;m++){let v=u[f],g=u[m];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++f,u[f]=g)}u.length=f+1;for(let m=0,v=u.length;m<v;m++){let g=u[m];i.bufferSubData(h,g.start*d.BYTES_PER_ELEMENT,d,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let d=t.get(l);(!d||d.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Qd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jd=`#ifdef USE_ALPHAHASH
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
#endif`,tf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ef=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,sf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,rf=`#ifdef USE_AOMAP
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
#endif`,af=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,of=`#ifdef USE_BATCHING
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
#endif`,lf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,uf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,df=`#ifdef USE_IRIDESCENCE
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
#endif`,ff=`#ifdef USE_BUMPMAP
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
#endif`,pf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,mf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_f=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,yf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Mf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Sf=`#define PI 3.141592653589793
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
} // validated`,bf=`vec3 transformedNormal = objectNormal;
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
#endif`,wf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Tf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ef=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Af=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Rf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Cf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Pf=`#ifdef USE_ENVMAP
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
#endif`,If=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Lf=`#ifdef USE_ENVMAP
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
#endif`,Nf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Df=`#ifdef USE_ENVMAP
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
#endif`,Uf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ff=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Of=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Bf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,zf=`#ifdef USE_GRADIENTMAP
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
}`,kf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Hf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Vf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gf=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Wf=`#ifdef USE_ANISOTROPY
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
#endif`,Xf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,qf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Yf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Zf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jf=`PhysicalMaterial material;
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
#endif`,$f=`uniform sampler2D dfgLUT;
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
}`,Kf=`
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
#endif`,Qf=`#if defined( RE_IndirectDiffuse )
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
#endif`,jf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,tp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,ep=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,np=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ip=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,rp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ap=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,op=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,lp=`#if defined( USE_POINTS_UV )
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
#endif`,cp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,up=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,dp=`#if defined( USE_MORPHCOLORS )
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
#endif`,fp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pp=`#ifdef USE_MORPHTARGETS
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
#endif`,mp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,xp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,vp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_p=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Mp=`#ifdef USE_NORMALMAP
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
#endif`,Sp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,bp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ep=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ap=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Rp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Cp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ip=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Lp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Np=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Dp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Up=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Op=`float getShadowMask() {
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
}`,Bp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zp=`#ifdef USE_SKINNING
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
#endif`,kp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Hp=`#ifdef USE_SKINNING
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
#endif`,Vp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Wp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Xp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qp=`#ifdef USE_TRANSMISSION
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
#endif`,Yp=`#ifdef USE_TRANSMISSION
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
#endif`,Zp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$p=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Kp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Qp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jp=`uniform sampler2D t2D;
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
}`,t0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,e0=`uniform float backgroundBlurriness;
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
}`,n0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,i0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s0=`#include <common>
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
}`,r0=`#if DEPTH_PACKING == 3200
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
}`,a0=`#define DISTANCE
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
}`,o0=`#define DISTANCE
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
}`,l0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,c0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,h0=`uniform float scale;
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
}`,u0=`uniform vec3 diffuse;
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
}`,d0=`#include <common>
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
}`,f0=`uniform vec3 diffuse;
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
}`,p0=`#define LAMBERT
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
}`,m0=`#define LAMBERT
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
}`,g0=`#define MATCAP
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
}`,x0=`#define MATCAP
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
}`,v0=`#define NORMAL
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
}`,_0=`#define NORMAL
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
}`,y0=`#define PHONG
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
}`,M0=`#define PHONG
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
}`,S0=`#define STANDARD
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
}`,b0=`#define STANDARD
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
}`,w0=`#define TOON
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
}`,T0=`#define TOON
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
}`,E0=`uniform float size;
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
}`,A0=`uniform vec3 diffuse;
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
}`,R0=`#include <common>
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
}`,C0=`uniform vec3 color;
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
}`,P0=`uniform float rotation;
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
}`,I0=`uniform vec3 diffuse;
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
}`,Vt={alphahash_fragment:Qd,alphahash_pars_fragment:jd,alphamap_fragment:tf,alphamap_pars_fragment:ef,alphatest_fragment:nf,alphatest_pars_fragment:sf,aomap_fragment:rf,aomap_pars_fragment:af,batching_pars_vertex:of,batching_vertex:lf,begin_vertex:cf,beginnormal_vertex:hf,bsdfs:uf,iridescence_fragment:df,bumpmap_pars_fragment:ff,clipping_planes_fragment:pf,clipping_planes_pars_fragment:mf,clipping_planes_pars_vertex:gf,clipping_planes_vertex:xf,color_fragment:vf,color_pars_fragment:_f,color_pars_vertex:yf,color_vertex:Mf,common:Sf,defaultnormal_vertex:bf,displacementmap_pars_vertex:wf,displacementmap_vertex:Tf,emissivemap_fragment:Ef,emissivemap_pars_fragment:Af,colorspace_fragment:Rf,colorspace_pars_fragment:Cf,envmap_fragment:Pf,envmap_common_pars_fragment:If,envmap_pars_fragment:Lf,envmap_pars_vertex:Nf,envmap_physical_pars_fragment:Wf,envmap_vertex:Df,fog_vertex:Uf,fog_pars_vertex:Ff,fog_fragment:Of,fog_pars_fragment:Bf,gradientmap_pars_fragment:zf,lightmap_pars_fragment:kf,lights_lambert_fragment:Hf,lights_lambert_pars_fragment:Vf,lights_pars_begin:Gf,lights_toon_fragment:Xf,lights_toon_pars_fragment:qf,lights_phong_fragment:Yf,lights_phong_pars_fragment:Zf,lights_physical_fragment:Jf,lights_physical_pars_fragment:$f,lights_fragment_begin:Kf,lights_fragment_maps:Qf,lights_fragment_end:jf,lightprobes_pars_fragment:tp,logdepthbuf_fragment:ep,logdepthbuf_pars_fragment:np,logdepthbuf_pars_vertex:ip,logdepthbuf_vertex:sp,map_fragment:rp,map_pars_fragment:ap,map_particle_fragment:op,map_particle_pars_fragment:lp,metalnessmap_fragment:cp,metalnessmap_pars_fragment:hp,morphinstance_vertex:up,morphcolor_vertex:dp,morphnormal_vertex:fp,morphtarget_pars_vertex:pp,morphtarget_vertex:mp,normal_fragment_begin:gp,normal_fragment_maps:xp,normal_pars_fragment:vp,normal_pars_vertex:_p,normal_vertex:yp,normalmap_pars_fragment:Mp,clearcoat_normal_fragment_begin:Sp,clearcoat_normal_fragment_maps:bp,clearcoat_pars_fragment:wp,iridescence_pars_fragment:Tp,opaque_fragment:Ep,packing:Ap,premultiplied_alpha_fragment:Rp,project_vertex:Cp,dithering_fragment:Pp,dithering_pars_fragment:Ip,roughnessmap_fragment:Lp,roughnessmap_pars_fragment:Np,shadowmap_pars_fragment:Dp,shadowmap_pars_vertex:Up,shadowmap_vertex:Fp,shadowmask_pars_fragment:Op,skinbase_vertex:Bp,skinning_pars_vertex:zp,skinning_vertex:kp,skinnormal_vertex:Hp,specularmap_fragment:Vp,specularmap_pars_fragment:Gp,tonemapping_fragment:Wp,tonemapping_pars_fragment:Xp,transmission_fragment:qp,transmission_pars_fragment:Yp,uv_pars_fragment:Zp,uv_pars_vertex:Jp,uv_vertex:$p,worldpos_vertex:Kp,background_vert:Qp,background_frag:jp,backgroundCube_vert:t0,backgroundCube_frag:e0,cube_vert:n0,cube_frag:i0,depth_vert:s0,depth_frag:r0,distance_vert:a0,distance_frag:o0,equirect_vert:l0,equirect_frag:c0,linedashed_vert:h0,linedashed_frag:u0,meshbasic_vert:d0,meshbasic_frag:f0,meshlambert_vert:p0,meshlambert_frag:m0,meshmatcap_vert:g0,meshmatcap_frag:x0,meshnormal_vert:v0,meshnormal_frag:_0,meshphong_vert:y0,meshphong_frag:M0,meshphysical_vert:S0,meshphysical_frag:b0,meshtoon_vert:w0,meshtoon_frag:T0,points_vert:E0,points_frag:A0,shadow_vert:R0,shadow_frag:C0,sprite_vert:P0,sprite_frag:I0},ur=class extends Ne{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new qs(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ds(5,5,5),r=new Gn({name:"CubemapFromEquirect",uniforms:Vi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Je,blending:ki});r.uniforms.tEquirect.value=e;let a=new jt(s,r),o=e.minFilter;return e.minFilter===rn&&(e.minFilter=Ee),new fs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},po=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new fs(1,10,null),this._boxMesh=new jt(new ds(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===oi||t.mapping===wi?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zh(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Yh(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Yh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function mo(i,t,e){return new ur(i,{minFilter:rn,generateMipmaps:t,type:an,colorSpace:Ui,depthBuffer:e})}function Ms(i,t,e){return new Gn({name:i,uniforms:t,vertexShader:Vt.cube_vert,fragmentShader:e,side:Je,blending:ki,depthTest:!1,depthWrite:!1})}function Yh(i){return Ms(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Zh(i){return Ms(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var L0=256,Jh=256,N0=512,nc=class{constructor(t){this._cubeMapGenerator=new po(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(lr(6/r),16),L0),o=Math.min(2*a,Jh),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=mo(a,!1,!1),n.texture.minFilter=Ee);let d=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=D0());let u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===oi||t.mapping===wi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(lr(s),Jh),N0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=mo(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function D0(){return Ms("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var xt={common:{diffuse:{value:new Zt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Lt}},envmap:{envMap:{value:null},envMapRotation:{value:new Lt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Lt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Lt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Lt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Lt},normalScale:{value:new zt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Lt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Lt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Lt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Lt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Zt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Zt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0},uvTransform:{value:new Lt}},sprite:{diffuse:{value:new Zt(16777215)},opacity:{value:1},center:{value:new zt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}}},Zn={basic:{uniforms:Xe([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:Xe([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new Zt(0)},envMapIntensity:{value:1}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:Xe([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new Zt(0)},specular:{value:new Zt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:Xe([xt.common,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.roughnessmap,xt.metalnessmap,xt.fog,xt.lights,{emissive:{value:new Zt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:Xe([xt.common,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.gradientmap,xt.fog,xt.lights,{emissive:{value:new Zt(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:Xe([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:Xe([xt.points,xt.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:Xe([xt.common,xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:Xe([xt.common,xt.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:Xe([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:Xe([xt.sprite,xt.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Lt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Lt}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distance:{uniforms:Xe([xt.common,xt.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distance_vert,fragmentShader:Vt.distance_frag},shadow:{uniforms:Xe([xt.lights,xt.fog,{color:{value:new Zt(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};Zn.physical={uniforms:Xe([Zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Lt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Lt},clearcoatNormalScale:{value:new zt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Lt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Lt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Lt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Lt},sheen:{value:0},sheenColor:{value:new Zt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Lt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Lt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Lt},transmissionSamplerSize:{value:new zt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Lt},attenuationDistance:{value:0},attenuationColor:{value:new Zt(0)},specularColor:{value:new Zt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Lt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Lt},anisotropyVector:{value:new zt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Lt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};var uo={r:0,b:0,g:0},U0=new oe,mu=new Lt;mu.set(-1,0,0,0,1,0,0,0,1);function F0(i,t,e,n,s,r){let a=new Zt(0),o=s===!0?0:1,l,c,h=null,d=0,u=null,f=new WeakMap,m=null;function v(b){let S=b.isScene===!0?b.background:null;if(S&&S.isTexture){let x=S.mapping;(x===oi||x===wi||x===js||x===tr)&&b.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=g(b):S=t.get(S)}return S}function g(b){let S=b.background,x=f.get(b);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},f.set(b,x));let _=b.backgroundBlurriness;if(x.texture!==S||x.version!==S.pmremVersion||x.blurriness!==_){let P=S.image;if(!(P&&(S.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;m===null&&(m=new nc(i)),x.renderTarget=m.fromTexture(S,_,x.renderTarget),x.texture!==S&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),S.addEventListener("dispose",x.onTextureDispose),x.texture=S),x.version=S.pmremVersion,x.blurriness=_}return x.renderTarget.texture}function p(b){let S=!1,x=v(b);x===null?E(a,o):x&&x.isColor&&(E(x,1),S=!0);let _=i.xr.getEnvironmentBlendMode();_==="additive"?e.buffers.color.setClear(0,0,0,1,r):_==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(b,S){let x=v(S);x&&x.isCubeTexture?(c===void 0&&(c=new jt(new ds(1,1,1),new Gn({name:"BackgroundCubeMaterial",uniforms:Vi(Zn.backgroundCube.uniforms),vertexShader:Zn.backgroundCube.vertexShader,fragmentShader:Zn.backgroundCube.fragmentShader,side:Je,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(_,P,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(U0.makeRotationFromEuler(S.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(mu),c.material.toneMapped=Yt.getTransfer(x.colorSpace)!==ee,(h!==x||d!==x.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new jt(new Bi(2,2),new Gn({name:"BackgroundMaterial",uniforms:Vi(Zn.background.uniforms),vertexShader:Zn.background.vertexShader,fragmentShader:Zn.background.fragmentShader,side:Si,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=Yt.getTransfer(x.colorSpace)!==ee,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||d!==x.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function E(b,S){b.getRGB(uo,$l(i)),e.buffers.color.setClear(uo.r,uo.g,uo.b,S,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return a},setClearColor:function(b,S=1){a.set(b),o=S,E(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,E(a,o)},render:p,addToRenderList:y,dispose:M}}function O0(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(I,F,N,D,C){let B=!1,U=d(I,D,N,F);r!==U&&(r=U,c(r.object)),B=f(I,D,N,C),B&&m(I,D,N,C),C!==null&&t.update(C,i.ELEMENT_ARRAY_BUFFER),(B||a)&&(a=!1,M(I,F,N,D),C!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(C).buffer))}function l(){return i.createVertexArray()}function c(I){return i.bindVertexArray(I)}function h(I){return i.deleteVertexArray(I)}function d(I,F,N,D){let C=D.wireframe===!0,B=n[F.id];B===void 0&&(B={},n[F.id]=B);let U=I.isInstancedMesh===!0?I.id:0,H=B[U];H===void 0&&(H={},B[U]=H);let V=H[N.id];V===void 0&&(V={},H[N.id]=V);let G=V[C];return G===void 0&&(G=u(l()),V[C]=G),G}function u(I){let F=[],N=[],D=[];for(let C=0;C<e;C++)F[C]=0,N[C]=0,D[C]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:N,attributeDivisors:D,object:I,attributes:{},index:null}}function f(I,F,N,D){let C=r.attributes,B=F.attributes,U=0,H=N.getAttributes();for(let V in H)if(H[V].location>=0){let j=C[V],it=B[V];if(it===void 0&&(V==="instanceMatrix"&&I.instanceMatrix&&(it=I.instanceMatrix),V==="instanceColor"&&I.instanceColor&&(it=I.instanceColor)),j===void 0||j.attribute!==it||it&&j.data!==it.data)return!0;U++}return r.attributesNum!==U||r.index!==D}function m(I,F,N,D){let C={},B=F.attributes,U=0,H=N.getAttributes();for(let V in H)if(H[V].location>=0){let j=B[V];j===void 0&&(V==="instanceMatrix"&&I.instanceMatrix&&(j=I.instanceMatrix),V==="instanceColor"&&I.instanceColor&&(j=I.instanceColor));let it={};it.attribute=j,j&&j.data&&(it.data=j.data),C[V]=it,U++}r.attributes=C,r.attributesNum=U,r.index=D}function v(){let I=r.newAttributes;for(let F=0,N=I.length;F<N;F++)I[F]=0}function g(I){p(I,0)}function p(I,F){let N=r.newAttributes,D=r.enabledAttributes,C=r.attributeDivisors;N[I]=1,D[I]===0&&(i.enableVertexAttribArray(I),D[I]=1),C[I]!==F&&(i.vertexAttribDivisor(I,F),C[I]=F)}function y(){let I=r.newAttributes,F=r.enabledAttributes;for(let N=0,D=F.length;N<D;N++)F[N]!==I[N]&&(i.disableVertexAttribArray(N),F[N]=0)}function E(I,F,N,D,C,B,U){U===!0?i.vertexAttribIPointer(I,F,N,C,B):i.vertexAttribPointer(I,F,N,D,C,B)}function M(I,F,N,D){v();let C=D.attributes,B=N.getAttributes(),U=F.defaultAttributeValues;for(let H in B){let V=B[H];if(V.location>=0){let G=C[H];if(G===void 0&&(H==="instanceMatrix"&&I.instanceMatrix&&(G=I.instanceMatrix),H==="instanceColor"&&I.instanceColor&&(G=I.instanceColor)),G!==void 0){let j=G.normalized,it=G.itemSize,Tt=t.get(G);if(Tt===void 0)continue;let Y=Tt.buffer,at=Tt.type,pt=Tt.bytesPerElement,Et=at===i.INT||at===i.UNSIGNED_INT||G.gpuType===Ca;if(G.isInterleavedBufferAttribute){let st=G.data,It=st.isInterleavedBuffer===!0?st.stride:st.itemSize,ne=G.offset;if(st.isInstancedInterleavedBuffer||st.isInstancedBufferAttribute){for(let Ct=0;Ct<V.locationSize;Ct++)p(V.location+Ct,st.meshPerAttribute);I.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let Ct=0;Ct<V.locationSize;Ct++)g(V.location+Ct);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let Ct=0;Ct<V.locationSize;Ct++)E(V.location+Ct,it/V.locationSize,at,j,It*pt,(ne+it/V.locationSize*Ct)*pt,Et)}else{if(G.isInstancedBufferAttribute){for(let st=0;st<V.locationSize;st++)p(V.location+st,G.meshPerAttribute);I.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let st=0;st<V.locationSize;st++)g(V.location+st);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let st=0;st<V.locationSize;st++)E(V.location+st,it/V.locationSize,at,j,it*pt,it/V.locationSize*st*pt,Et)}}else if(U!==void 0){let j=U[H];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv(V.location,j);break;case 3:i.vertexAttrib3fv(V.location,j);break;case 4:i.vertexAttrib4fv(V.location,j);break;default:i.vertexAttrib1fv(V.location,j)}}}}y()}function b(){P();for(let I in n){let F=n[I];for(let N in F){let D=F[N];for(let C in D){let B=D[C];for(let U in B)h(B[U].object),delete B[U];delete D[C]}}delete n[I]}}function S(I){if(n[I.id]===void 0)return;let F=n[I.id];for(let N in F){let D=F[N];for(let C in D){let B=D[C];for(let U in B)h(B[U].object),delete B[U];delete D[C]}}delete n[I.id]}function x(I){for(let F in n){let N=n[F];for(let D in N){let C=N[D];if(C[I.id]===void 0)continue;let B=C[I.id];for(let U in B)h(B[U].object),delete B[U];delete C[I.id]}}}function _(I){for(let F in n){let N=n[F],D=I.isInstancedMesh===!0?I.id:0,C=N[D];if(C!==void 0){for(let B in C){let U=C[B];for(let H in U)h(U[H].object),delete U[H];delete C[B]}delete N[D],Object.keys(N).length===0&&delete n[F]}}}function P(){A(),a=!0,r!==s&&(r=s,c(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:A,dispose:b,releaseStatesOfGeometry:S,releaseStatesOfObject:_,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:g,disableUnusedAttributes:y}}function B0(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function z0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==Oe&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let _=x===an&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==$e&&x!==_n&&!_&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ft("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&Ft("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&Ft("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:y,maxVaryings:E,maxFragmentUniforms:M,maxSamples:b,samples:S}}function k0(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Rn,o=new Lt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){let m=d.clippingPlanes,v=d.clipIntersection,g=d.clipShadows,p=i.get(d);if(!s||m===null||m.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,E=y*4,M=p.clippingState||null;l.value=M,M=h(m,u,E,f);for(let b=0;b!==E;++b)M[b]=e[b];p.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,m){let v=d!==null?d.length:0,g=null;if(v!==0){if(g=l.value,m!==!0||g===null){let p=f+v*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<p)&&(g=new Float32Array(p));for(let E=0,M=f;E!==v;++E,M+=4)a.copy(d[E]).applyMatrix4(y,o),a.normal.toArray(g,M),g[M+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}var $h=256,H0=3,V0=20,gu=256,xu=16,G0=3,W0=new k,X0=new Zt,go=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new po(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=W0}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,m=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor(X0));let g=new fs(n,s,h);return g.position.copy(o),g.update(l,t),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=m,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max($h,lr(t))}_fromTexture(t,e){t.mapping===oi||t.mapping===wi?this._setSize(t.image.length===0?$h:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=mo(t,!1,!1),n=Math.log2(t)-H0;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=mo(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=q0(),this._integrationMaterial=Y0());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/xu);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-G0)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(gu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Z0());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function q0(){return Ms("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${gu}u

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
	`)}function Y0(){return Ms("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:xu}},`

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
	`)}function Z0(){return Ms("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${V0}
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
	`)}function J0(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===js||f===tr)if(t.has(u)){let m=t.get(u).texture;return o(m,u.mapping)}else{let m=u.image;if(m&&m.height>0){let v=new ur(m.height);return v.fromEquirectangularTexture(i,u),t.set(u,v),u.addEventListener("dispose",c),o(v.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,m=f===js||f===tr,v=f===oi||f===wi;if(m||v){let g=e.get(u),p=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==p)return n===null&&(n=new go(i)),g=m?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let y=u.image;return m&&y&&y.height>0||v&&y&&l(y)?(n===null&&(n=new go(i)),g=m?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function o(u,f){return f===js?u.mapping=oi:f===tr&&(u.mapping=wi),u}function l(u){let f=0,m=6;for(let v=0;v<m;v++)u[v]!==void 0&&f++;return f===m}function c(u){let f=u.target;f.removeEventListener("dispose",c);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function $0(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Bn("WebGLRenderer: "+n+" extension not supported."),s}}}function K0(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(m=>delete s[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",o),delete s[m.id],a.unregister(m);let v=r.get(m);v&&(t.remove(v),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),e.memory.geometries++),v}function h(m){let v=m.attributes;for(let g in v)t.update(v[g],i.ARRAY_BUFFER)}function d(m){let v=m.index,g=m.attributes.position,p=0;if(g===void 0)return;let y=v!==null?v.count:g.count-1,E=g.count>=65535?Xs:Ws,M=new E(Math.ceil(y/3)*6,1),b=M.array;if(v!==null){let x=v.array;p=v.version;for(let _=0,P=0;_<y;_+=3){let A=x[_+0],I=x[_+1],F=x[_+2];b[P++]=A,b[P++]=I,b[P++]=I,b[P++]=F,b[P++]=F,b[P++]=A}}else{p=g.version;for(let x=0,_=0;x<y;x+=3){let P=x+0,A=x+1,I=x+2;b[_++]=P,b[_++]=A,b[_++]=A,b[_++]=I,b[_++]=I,b[_++]=P}}M.version=p;let S=r.get(m);S&&t.remove(S),r.set(m,M)}function u(m){let v=r.get(m);if(v){let g=m.index;g!==null&&v.version<g.version&&d(m)}else d(m);return r.get(m)}function f(){for(let m in s){let v=s[m].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function Q0(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),e.update(u,n,1)}function c(d,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,d*a,f),e.update(u,n,f))}function h(d,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let v=0;for(let g=0;g<f;g++)v+=u[g];e.update(v,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function j0(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Ut("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function tm(i,t,e){let n=new WeakMap,s=new Kt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==d){let P=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",P)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],E=0;f===!0&&(E=1),m===!0&&(E=2),v===!0&&(E=3);let M=o.attributes.position.count*E,b=1;M>t.maxTextureSize&&(b=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let S=new Float32Array(M*b*4*d),x=new Hs(S,M,b,d);x.type=_n,x.needsUpdate=!0;let _=E*4;for(let A=0;A<d;A++){let I=g[A],F=p[A],N=y[A],D=M*b*4*A;for(let C=0;C<I.count;C++){let B=C*_;f===!0&&(s.fromBufferAttribute(I,C),S[D+B+0]=s.x,S[D+B+1]=s.y,S[D+B+2]=s.z,S[D+B+3]=0),m===!0&&(s.fromBufferAttribute(F,C),S[D+B+4]=s.x,S[D+B+5]=s.y,S[D+B+6]=s.z,S[D+B+7]=0),v===!0&&(s.fromBufferAttribute(N,C),S[D+B+8]=s.x,S[D+B+9]=s.y,S[D+B+10]=s.z,S[D+B+11]=N.itemSize===4?s.w:1)}}u={count:d,texture:x,size:new zt(M,b)},n.set(o,u),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",m),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function em(i,t,e,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,u=t.get(c,d);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var nm={[Al]:"LINEAR_TONE_MAPPING",[Rl]:"REINHARD_TONE_MAPPING",[Cl]:"CINEON_TONE_MAPPING",[Pl]:"ACES_FILMIC_TONE_MAPPING",[Ll]:"AGX_TONE_MAPPING",[Nl]:"NEUTRAL_TONE_MAPPING",[Il]:"CUSTOM_TONE_MAPPING"};function im(i,t,e,n,s,r){let a=new Ne(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ge;h.setAttribute("position",new Ye([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ye([0,2,0,0,2,0],2));let d=new _e({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new jt(h,d),f=new Ea(-1,1,1,-1,0,1),m=null,v=null,g=!1,p,y=null,E=[],M=!1,b=performance.now();this.setSize=function(S,x){a.setSize(S,x),o!==null&&o.setSize(S,x),l!==null&&l.setSize(S,x);for(let _=0;_<E.length;_++){let P=E[_];P.setSize&&P.setSize(S,x)}},this.setEffects=function(S){E=S,M=E.length>0&&E[0].isRenderPass===!0;let x=a.width,_=a.height;E.length>0&&o===null&&(o=new Ne(x,_,{type:an,depthBuffer:!1,stencilBuffer:!1}),l=new Ne(x,_,{type:an,depthBuffer:!1,stencilBuffer:!1}));let P=s===!0&&E.some(A=>A.needsDepthTexture===!0);P!==(a.depthTexture!==null)&&(P===!0&&c===null&&(c=new ai(x,_),r===!0&&(c.format=qn,c.type=Hi)),a.dispose(),a.depthTexture=P?c:null,a.resolveDepthBuffer=P,a.storeMultisampledDepthBuffer=P);for(let A=0;A<E.length;A++){let I=E[A];I.setSize&&I.setSize(x,_),P&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(c)}},this.begin=function(S,x){if(g||S.toneMapping===Xn&&E.length===0)return!1;if(y=x,x!==null){let _=x.width,P=x.height;(a.width!==_||a.height!==P)&&this.setSize(_,P)}return M===!1&&S.setRenderTarget(a),p=S.toneMapping,S.toneMapping=Xn,!0},this.hasRenderPass=function(){return M},this.end=function(S){S.toneMapping=p,g=!0;let x=performance.now(),_=(x-b)/1e3;b=x;let P=a,A=o;for(let I=0;I<E.length;I++){let F=E[I];F.enabled!==!1&&(F.render(S,A,P,_),F.needsSwap!==!1&&(P=A,A=A===o?l:o))}if(m!==S.outputColorSpace||v!==S.toneMapping){m=S.outputColorSpace,v=S.toneMapping,d.defines={},Yt.getTransfer(m)===ee&&(d.defines.SRGB_TRANSFER="");let I=nm[v];I&&(d.defines[I]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=P.texture,S.setRenderTarget(y),S.render(u,f),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var vu=new Ze,_u=new ai(1,1),yu=new Zs(1),Mu=new Hs,Su=new ha,bu=new qs,Kh=[],Qh=[],jh=new Float32Array(16),tu=new Float32Array(9),eu=new Float32Array(4);function Ss(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Kh[s];if(r===void 0&&(r=new Float32Array(s),Kh[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Ae(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Re(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function vo(i,t){let e=Qh[t];e===void 0&&(e=new Int32Array(t),Qh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function sm(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function rm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2fv(this.addr,t),Re(e,t)}}function am(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ae(e,t))return;i.uniform3fv(this.addr,t),Re(e,t)}}function om(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4fv(this.addr,t),Re(e,t)}}function lm(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Re(e,t)}else{if(Ae(e,n))return;eu.set(n),i.uniformMatrix2fv(this.addr,!1,eu),Re(e,n)}}function cm(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Re(e,t)}else{if(Ae(e,n))return;tu.set(n),i.uniformMatrix3fv(this.addr,!1,tu),Re(e,n)}}function hm(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Re(e,t)}else{if(Ae(e,n))return;jh.set(n),i.uniformMatrix4fv(this.addr,!1,jh),Re(e,n)}}function um(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function dm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2iv(this.addr,t),Re(e,t)}}function fm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;i.uniform3iv(this.addr,t),Re(e,t)}}function pm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4iv(this.addr,t),Re(e,t)}}function mm(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function gm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;i.uniform2uiv(this.addr,t),Re(e,t)}}function xm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;i.uniform3uiv(this.addr,t),Re(e,t)}}function vm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;i.uniform4uiv(this.addr,t),Re(e,t)}}function _o(i){return i.version===0&&(i.compareFunction=ql,i.needsUpdate=!0),i}function _m(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=_o(_u):r=vu,e.setTexture2D(t||r,s)}function ym(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Su,s)}function Mm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=_o(yu):r=bu,e.setTextureCube(t||r,s)}function Sm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Mu,s)}function bm(i){switch(i){case 5126:return sm;case 35664:return rm;case 35665:return am;case 35666:return om;case 35674:return lm;case 35675:return cm;case 35676:return hm;case 5124:case 35670:return um;case 35667:case 35671:return dm;case 35668:case 35672:return fm;case 35669:case 35673:return pm;case 5125:return mm;case 36294:return gm;case 36295:return xm;case 36296:return vm;case 35678:case 36198:case 36298:case 36306:case 35682:return _m;case 35679:case 36299:case 36307:return ym;case 35680:case 36300:case 36308:case 36293:return Mm;case 36289:case 36303:case 36311:case 36292:return Sm}}function wm(i,t){i.uniform1fv(this.addr,t)}function Tm(i,t){let e=Ss(t,this.size,2);i.uniform2fv(this.addr,e)}function Em(i,t){let e=Ss(t,this.size,3);i.uniform3fv(this.addr,e)}function Am(i,t){let e=Ss(t,this.size,4);i.uniform4fv(this.addr,e)}function Rm(i,t){let e=Ss(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Cm(i,t){let e=Ss(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Pm(i,t){let e=Ss(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Im(i,t){i.uniform1iv(this.addr,t)}function Lm(i,t){i.uniform2iv(this.addr,t)}function Nm(i,t){i.uniform3iv(this.addr,t)}function Dm(i,t){i.uniform4iv(this.addr,t)}function Um(i,t){i.uniform1uiv(this.addr,t)}function Fm(i,t){i.uniform2uiv(this.addr,t)}function Om(i,t){i.uniform3uiv(this.addr,t)}function Bm(i,t){i.uniform4uiv(this.addr,t)}function zm(i,t,e){let n=this.cache,s=t.length,r=vo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=_o(_u):a=vu;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function km(i,t,e){let n=this.cache,s=t.length,r=vo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Su,r[a])}function Hm(i,t,e){let n=this.cache,s=t.length,r=vo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=_o(yu):a=bu;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Vm(i,t,e){let n=this.cache,s=t.length,r=vo(e,s);Ae(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Mu,r[a])}function Gm(i){switch(i){case 5126:return wm;case 35664:return Tm;case 35665:return Em;case 35666:return Am;case 35674:return Rm;case 35675:return Cm;case 35676:return Pm;case 5124:case 35670:return Im;case 35667:case 35671:return Lm;case 35668:case 35672:return Nm;case 35669:case 35673:return Dm;case 5125:return Um;case 36294:return Fm;case 36295:return Om;case 36296:return Bm;case 35678:case 36198:case 36298:case 36306:case 35682:return zm;case 35679:case 36299:case 36307:return km;case 35680:case 36300:case 36308:case 36293:return Hm;case 36289:case 36303:case 36311:case 36292:return Vm}}var ic=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=bm(e.type)}},sc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Gm(e.type)}},rc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},tc=/(\w+)(\])?(\[|\.)?/g;function nu(i,t){i.seq.push(t),i.map[t.id]=t}function Wm(i,t,e){let n=i.name,s=n.length;for(tc.lastIndex=0;;){let r=tc.exec(n),a=tc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){nu(e,c===void 0?new ic(o,i,t):new sc(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new rc(o),nu(e,d)),e=d}}}var ys=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Wm(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function iu(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Xm=37297,qm=0;function Ym(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var su=new Lt;function Zm(i){Yt._getMatrix(su,Yt.workingColorSpace,i);let t=`mat3( ${su.elements.map(e=>e.toFixed(4))} )`;switch(Yt.getTransfer(i)){case Bs:return[t,"LinearTransferOETF"];case ee:return[t,"sRGBTransferOETF"];default:return Ft("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function ru(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Ym(i.getShaderSource(t),o)}else return r}function Jm(i,t){let e=Zm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var $m={[Al]:"Linear",[Rl]:"Reinhard",[Cl]:"Cineon",[Pl]:"ACESFilmic",[Ll]:"AgX",[Nl]:"Neutral",[Il]:"Custom"};function Km(i,t){let e=$m[t];return e===void 0?(Ft("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var fo=new k;function Qm(){Yt.getLuminanceCoefficients(fo);let i=fo.x.toFixed(4),t=fo.y.toFixed(4),e=fo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function jm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(hr).join(`
`)}function tg(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function eg(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function hr(i){return i!==""}function au(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ou(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ng=/^[ \t]*#include +<([\w\d./]+)>/gm;function ac(i){return i.replace(ng,ig)}function ig(i,t){let e=Vt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return ac(e)}var sg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function lu(i){return i.replace(sg,rg)}function rg(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function cu(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var ag={[Qs]:"SHADOWMAP_TYPE_PCF",[ps]:"SHADOWMAP_TYPE_VSM"};function og(i){return ag[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var lg={[wi]:"ENVMAP_MODE_REFRACTION"};function cg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":lg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var hg={[El]:"ENVMAP_BLENDING_MULTIPLY",[Th]:"ENVMAP_BLENDING_MIX",[Eh]:"ENVMAP_BLENDING_ADD"};function ug(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":hg[i.combine]||"ENVMAP_BLENDING_NONE"}function dg(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=og(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=cg(e),d=ug(e),u=jm(e),f=tg(r),m=s.createProgram(),v,g,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(hr).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(hr).join(`
`),g.length>0&&(g+=`
`)):(v=[cu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(hr).join(`
`),g=[cu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Xn?"#define TONE_MAPPING":"",e.toneMapping!==Xn?Vt.tonemapping_pars_fragment:"",e.toneMapping!==Xn?Km("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,Jm("linearToOutputTexel",e.outputColorSpace),Qm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(hr).join(`
`)),a=ac(a),a=au(a,e),a=ou(a,e),o=ac(o),o=au(o,e),o=ou(o,e),a=lu(a),o=lu(o),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",e.glslVersion===Se?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Se?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=p+v+a,E=p+g+o,M=iu(s,s.VERTEX_SHADER,y),b=iu(s,s.FRAGMENT_SHADER,E);s.attachShader(m,M),s.attachShader(m,b),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function S(A){if(i.debug.checkShaderErrors){let I=s.getProgramInfoLog(m)||"",F=s.getShaderInfoLog(M)||"",N=s.getShaderInfoLog(b)||"",D=I.trim(),C=F.trim(),B=N.trim(),U=!0,H=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(U=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,M,b);else{let V=ru(s,M,"vertex"),G=ru(s,b,"fragment");Ut("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+D+`
`+V+`
`+G)}else D!==""?Ft("WebGLProgram: Program Info Log:",D):(C===""||B==="")&&(H=!1);H&&(A.diagnostics={runnable:U,programLog:D,vertexShader:{log:C,prefix:v},fragmentShader:{log:B,prefix:g}})}s.deleteShader(M),s.deleteShader(b),x=new ys(s,m),_=eg(s,m)}let x;this.getUniforms=function(){return x===void 0&&S(this),x};let _;this.getAttributes=function(){return _===void 0&&S(this),_};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(m,Xm)),P},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=qm++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=M,this.fragmentShader=b,this}var fg=0,oc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new lc(t),e.set(t,n)),n}},lc=class{constructor(t){this.id=fg++,this.code=t,this.usedTimes=0}};function pg(i){return i===Ti||i===rr||i===ar}function mg(i,t,e,n,s,r){let a=new Vs,o=new oc,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return l.add(x),x===0?"uv":`uv${x}`}function m(x,_,P,A,I,F){let N=A.fog,D=I.geometry,C=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?A.environment:null,B=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,U=t.get(x.envMap||C,B),H=u[x.type],V=n.precision;x.precision!==null&&(V=n.getMaxPrecision(x.precision),V!==x.precision&&Ft("WebGLProgram.getParameters:",x.precision,"not supported, using",V,"instead."));let G=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,j=G!==void 0?G.length:0,it=0;D.morphAttributes.position!==void 0&&(it=1),D.morphAttributes.normal!==void 0&&(it=2),D.morphAttributes.color!==void 0&&(it=3);let Tt,Y,at,pt;if(H){let gt=Zn[H];Tt=gt.vertexShader,Y=gt.fragmentShader}else{Tt=x.vertexShader,Y=x.fragmentShader;let gt=o.getVertexShaderStage(x),Ht=o.getFragmentShaderStage(x);o.update(x,gt,Ht),at=gt.id,pt=Ht.id}let Et=i.getRenderTarget(),st=i.state.buffers.depth.getReversed(),It=I.isInstancedMesh===!0,ne=I.isBatchedMesh===!0,Ct=!!x.map,Jt=!!x.matcap,ie=!!U,Xt=ie&&U.isPMREMTexture===!0,De=!!x.aoMap,xe=!!x.lightMap,dn=!!x.bumpMap&&x.wireframe===!1,pe=!!x.normalMap,Mn=!!x.displacementMap,Ue=!!x.emissiveMap,je=!!x.metalnessMap,fn=!!x.roughnessMap,pn=x.anisotropy>0,z=x.clearcoat>0,mn=x.diffuseRoughness>0,me=x.dispersion>0,ge=x.retroreflectivity>0,ct=x.iridescence>0,we=x.sheen>0,Nt=x.transmission>0,Bt=pn&&!!x.anisotropyMap,R=z&&!!x.clearcoatMap,w=z&&!!x.clearcoatNormalMap,W=z&&!!x.clearcoatRoughnessMap,tt=mn&&!!x.diffuseRoughnessMap,Q=ct&&!!x.iridescenceMap,ot=ct&&!!x.iridescenceThicknessMap,ht=we&&!!x.sheenColorMap,$=we&&!!x.sheenRoughnessMap,K=!!x.specularMap,lt=!!x.specularColorMap,St=!!x.specularIntensityMap,L=Nt&&!!x.transmissionMap,J=Nt&&!!x.thicknessMap,et=!!x.gradientMap,rt=!!x.alphaMap,ft=x.alphaTest>0,mt=!!x.alphaHash,Dt=!!x.extensions,nt=Xn;x.toneMapped&&(Et===null||Et.isXRRenderTarget===!0)&&(nt=i.toneMapping);let kt=Xt?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,Rt={shaderID:H,shaderType:x.type,shaderName:x.name,vertexShader:Tt,fragmentShader:Y,defines:x.defines,customVertexShaderID:at,customFragmentShaderID:pt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:V,batching:ne,batchingColor:ne&&I._colorsTexture!==null,instancing:It,instancingColor:It&&I.instanceColor!==null,instancingMorph:It&&I.morphTexture!==null,outputColorSpace:Et===null?i.outputColorSpace:Et.isXRRenderTarget===!0?Et.texture.colorSpace:Yt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Ct,matcap:Jt,envMap:ie,envMapMode:ie&&U.mapping,envMapPMREM:Xt,envMapMaxLod:Xt?kt.length-1:null,envMapSize:Xt?kt[0].width:null,aoMap:De,lightMap:xe,bumpMap:dn,normalMap:pe,displacementMap:Mn,emissiveMap:Ue,normalMapObjectSpace:pe&&x.normalMapType===Ch,normalMapTangentSpace:pe&&x.normalMapType===Gl,packedNormalMap:pe&&x.normalMapType===Gl&&pg(x.normalMap.format),metalnessMap:je,roughnessMap:fn,anisotropy:pn,anisotropyMap:Bt,clearcoat:z,clearcoatMap:R,clearcoatNormalMap:w,clearcoatRoughnessMap:W,diffuseRoughness:mn,diffuseRoughnessMap:tt,dispersion:me,retroreflection:ge,iridescence:ct,iridescenceMap:Q,iridescenceThicknessMap:ot,sheen:we,sheenColorMap:ht,sheenRoughnessMap:$,specularMap:K,specularColorMap:lt,specularIntensityMap:St,transmission:Nt,transmissionMap:L,thicknessMap:J,gradientMap:et,opaque:x.transparent===!1&&x.blending===ms&&x.alphaToCoverage===!1,alphaMap:rt,alphaTest:ft,alphaHash:mt,combine:x.combine,mapUv:Ct&&f(x.map.channel),aoMapUv:De&&f(x.aoMap.channel),lightMapUv:xe&&f(x.lightMap.channel),bumpMapUv:dn&&f(x.bumpMap.channel),normalMapUv:pe&&f(x.normalMap.channel),displacementMapUv:Mn&&f(x.displacementMap.channel),emissiveMapUv:Ue&&f(x.emissiveMap.channel),metalnessMapUv:je&&f(x.metalnessMap.channel),roughnessMapUv:fn&&f(x.roughnessMap.channel),anisotropyMapUv:Bt&&f(x.anisotropyMap.channel),clearcoatMapUv:R&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:w&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:tt&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:ot&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:ht&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:$&&f(x.sheenRoughnessMap.channel),specularMapUv:K&&f(x.specularMap.channel),specularColorMapUv:lt&&f(x.specularColorMap.channel),specularIntensityMapUv:St&&f(x.specularIntensityMap.channel),transmissionMapUv:L&&f(x.transmissionMap.channel),thicknessMapUv:J&&f(x.thicknessMap.channel),alphaMapUv:rt&&f(x.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(pe||pn),vertexNormals:!!D.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!D.attributes.uv&&(Ct||rt),fog:!!N,useFog:x.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||D.attributes.normal===void 0&&pe===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:st,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:it,numSunLights:_.sun.length,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numSunLightShadows:_.sunShadowMap.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(gt=>gt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:nt,decodeVideoTexture:Ct&&x.map.isVideoTexture===!0&&Yt.getTransfer(x.map.colorSpace)===ee,decodeVideoTextureEmissive:Ue&&x.emissiveMap.isVideoTexture===!0&&Yt.getTransfer(x.emissiveMap.colorSpace)===ee,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===We,flipSided:x.side===Je,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Dt&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Dt&&x.extensions.multiDraw===!0||ne)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Rt.vertexUv1s=l.has(1),Rt.vertexUv2s=l.has(2),Rt.vertexUv3s=l.has(3),l.clear(),Rt}function v(x){let _=[];if(x.shaderID?_.push(x.shaderID):(_.push(x.customVertexShaderID),_.push(x.customFragmentShaderID)),x.defines!==void 0)for(let P in x.defines)_.push(P),_.push(x.defines[P]);return x.isRawShaderMaterial===!1&&(g(_,x),p(_,x)),_.push(x.customProgramCacheKey),_.join()}function g(x,_){x.push(_.precision),x.push(_.outputColorSpace),x.push(_.envMapMode),x.push(_.envMapPMREM),x.push(_.envMapMaxLod),x.push(_.envMapSize),x.push(_.mapUv),x.push(_.alphaMapUv),x.push(_.lightMapUv),x.push(_.aoMapUv),x.push(_.bumpMapUv),x.push(_.normalMapUv),x.push(_.displacementMapUv),x.push(_.emissiveMapUv),x.push(_.metalnessMapUv),x.push(_.roughnessMapUv),x.push(_.anisotropyMapUv),x.push(_.clearcoatMapUv),x.push(_.clearcoatNormalMapUv),x.push(_.clearcoatRoughnessMapUv),x.push(_.diffuseRoughnessMapUv),x.push(_.iridescenceMapUv),x.push(_.iridescenceThicknessMapUv),x.push(_.sheenColorMapUv),x.push(_.sheenRoughnessMapUv),x.push(_.specularMapUv),x.push(_.specularColorMapUv),x.push(_.specularIntensityMapUv),x.push(_.transmissionMapUv),x.push(_.thicknessMapUv),x.push(_.combine),x.push(_.fogExp2),x.push(_.sizeAttenuation),x.push(_.morphTargetsCount),x.push(_.numSunLights),x.push(_.numDirLights),x.push(_.numPointLights),x.push(_.numSpotLights),x.push(_.numSpotLightMaps),x.push(_.numHemiLights),x.push(_.numRectAreaLights),x.push(_.numSunLightShadows),x.push(_.numDirLightShadows),x.push(_.numPointLightShadows),x.push(_.numSpotLightShadows),x.push(_.numSpotLightShadowsWithMaps),x.push(_.numLightProbeGrids),x.push(_.shadowMapType),x.push(_.toneMapping),x.push(_.numClippingPlanes),x.push(_.numClipIntersection),x.push(_.depthPacking)}function p(x,_){a.disableAll(),_.instancing&&a.enable(0),_.instancingColor&&a.enable(1),_.instancingMorph&&a.enable(2),_.matcap&&a.enable(3),_.envMap&&a.enable(4),_.normalMapObjectSpace&&a.enable(5),_.normalMapTangentSpace&&a.enable(6),_.clearcoat&&a.enable(7),_.iridescence&&a.enable(8),_.alphaTest&&a.enable(9),_.vertexColors&&a.enable(10),_.vertexAlphas&&a.enable(11),_.vertexUv1s&&a.enable(12),_.vertexUv2s&&a.enable(13),_.vertexUv3s&&a.enable(14),_.vertexTangents&&a.enable(15),_.anisotropy&&a.enable(16),_.alphaHash&&a.enable(17),_.batching&&a.enable(18),_.dispersion&&a.enable(19),_.retroreflection&&a.enable(24),_.diffuseRoughness&&a.enable(25),_.batchingColor&&a.enable(20),_.gradientMap&&a.enable(21),_.packedNormalMap&&a.enable(22),_.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reversedDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),_.numLightProbeGrids>0&&a.enable(22),_.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function y(x){let _=u[x.type],P;if(_){let A=Zn[_];P=Wh.clone(A.uniforms)}else P=x.uniforms;return P}function E(x,_){let P=h.get(_);return P!==void 0?++P.usedTimes:(P=new dg(i,_,x,s),c.push(P),h.set(_,P)),P}function M(x){if(--x.usedTimes===0){let _=c.indexOf(x);c[_]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function b(x){o.remove(x)}function S(){o.dispose()}return{getParameters:m,getProgramCacheKey:v,getUniforms:y,acquireProgram:E,releaseProgram:M,releaseShaderCache:b,programs:c,dispose:S}}function gg(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function xg(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function hu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function uu(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,m,v,g,p){let y=i[t];return y===void 0?(y={id:u.id,object:u,geometry:f,material:m,materialVariant:a(u),groupOrder:v,renderOrder:u.renderOrder,z:g,group:p},i[t]=y):(y.id=u.id,y.object=u,y.geometry=f,y.material=m,y.materialVariant=a(u),y.groupOrder=v,y.renderOrder=u.renderOrder,y.z=g,y.group=p),t++,y}function l(u,f,m,v,g,p,y){y.reversedDepth===!0&&(g=-g);let E=o(u,f,m,v,g,p);m.transmission>0?n.push(E):m.transparent===!0?s.push(E):e.push(E)}function c(u,f,m,v,g,p){let y=o(u,f,m,v,g,p);m.transmission>0?n.unshift(y):m.transparent===!0?s.unshift(y):e.unshift(y)}function h(u,f){e.length>1&&e.sort(u||xg),n.length>1&&n.sort(f||hu),s.length>1&&s.sort(f||hu)}function d(){for(let u=t,f=i.length;u<f;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function vg(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new uu,i.set(n,[a])):s>=r.length?(a=new uu,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function _g(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new k,color:new Zt};break;case"SpotLight":e={position:new k,direction:new k,color:new Zt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new Zt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new Zt,groundColor:new Zt};break;case"RectAreaLight":e={color:new Zt,position:new k,halfWidth:new k,halfHeight:new k};break}return i[t.id]=e,e}}}function yg(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Mg=0;function Sg(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function bg(i){let t=new _g,e=yg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new k,r=new oe,a=new oe;function o(c){let h=0,d=0,u=0,f=0,m=0,v=0,g=0,p=0,y=0,E=0,M=0,b=0,S=0,x=0,_=0,P=0;c.sort(Sg);for(let I=0,F=c.length;I<F;I++){let N=c[I],D=N.color,C=N.intensity,B=N.distance,U=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Ti?U=N.shadow.map.texture:U=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=D.r*C,d+=D.g*C,u+=D.b*C;else if(N.isSunLight){let H=t.get(N);if(H.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,G=e.get(N);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[m]=G,n.sunShadowMap[m]=U;let j=V.getViewportCount();for(let it=0;it<j;it++)n.sunShadowMatrix[v+it]=V.getMatrix(it),n.sunShadowCascade[v+it]=V._cascadeData[it];v+=j,m++}n.sun[f]=H,f++}else if(N.isDirectionalLight){let H=t.get(N);if(H.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,G=e.get(N);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize=V.mapSize,n.directionalShadow[g]=G,n.directionalShadowMap[g]=U,n.directionalShadowMatrix[g]=N.shadow.matrix,b++}n.directional[g]=H,g++}else if(N.isSpotLight){let H=t.get(N);H.position.setFromMatrixPosition(N.matrixWorld),H.color.copy(D).multiplyScalar(C),H.distance=B,H.coneCos=Math.cos(N.angle),H.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),H.decay=N.decay,n.spot[y]=H;let V=N.shadow;if(N.map&&(n.spotLightMap[_]=N.map,_++,V.updateMatrices(N),N.castShadow&&P++),n.spotLightMatrix[y]=V.matrix,N.castShadow){let G=e.get(N);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize=V.mapSize,n.spotShadow[y]=G,n.spotShadowMap[y]=U,x++}y++}else if(N.isRectAreaLight){let H=t.get(N);H.color.copy(D).multiplyScalar(C),H.halfWidth.set(N.width*.5,0,0),H.halfHeight.set(0,N.height*.5,0),n.rectArea[E]=H,E++}else if(N.isPointLight){let H=t.get(N);if(H.color.copy(N.color).multiplyScalar(N.intensity),H.distance=N.distance,H.decay=N.decay,N.castShadow){let V=N.shadow,G=e.get(N);G.shadowIntensity=V.intensity,G.shadowBias=V.bias,G.shadowNormalBias=V.normalBias,G.shadowRadius=V.radius,G.shadowMapSize=V.mapSize,G.shadowCameraNear=V.camera.near,G.shadowCameraFar=V.camera.far,n.pointShadow[p]=G,n.pointShadowMap[p]=U,n.pointShadowMatrix[p]=N.shadow.matrix,S++}n.point[p]=H,p++}else if(N.isHemisphereLight){let H=t.get(N);H.skyColor.copy(N.color).multiplyScalar(C),H.groundColor.copy(N.groundColor).multiplyScalar(C),n.hemi[M]=H,M++}}E>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xt.LTC_FLOAT_1,n.rectAreaLTC2=xt.LTC_FLOAT_2):(n.rectAreaLTC1=xt.LTC_HALF_1,n.rectAreaLTC2=xt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let A=n.hash;(A.sunLength!==f||A.directionalLength!==g||A.pointLength!==p||A.spotLength!==y||A.rectAreaLength!==E||A.hemiLength!==M||A.numSunShadows!==m||A.numDirectionalShadows!==b||A.numPointShadows!==S||A.numSpotShadows!==x||A.numSpotMaps!==_)&&(n.sun.length=f,n.directional.length=g,n.spot.length=y,n.rectArea.length=E,n.point.length=p,n.hemi.length=M,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+_-P,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=P,A.sunLength=f,A.directionalLength=g,A.pointLength=p,A.spotLength=y,A.rectAreaLength=E,A.hemiLength=M,A.numSunShadows=m,A.numDirectionalShadows=b,A.numPointShadows=S,A.numSpotShadows=x,A.numSpotMaps=_,n.version=Mg++)}function l(c,h){let d=0,u=0,f=0,m=0,v=0,g=0,p=h.matrixWorldInverse;for(let y=0,E=c.length;y<E;y++){let M=c[y];if(M.isSunLight){let b=n.sun[d];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(p),d++}else if(M.isDirectionalLight){let b=n.directional[u];b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),u++}else if(M.isSpotLight){let b=n.spot[m];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),m++}else if(M.isRectAreaLight){let b=n.rectArea[v];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(p),a.identity(),r.copy(M.matrixWorld),r.premultiply(p),a.extractRotation(r),b.halfWidth.set(M.width*.5,0,0),b.halfHeight.set(0,M.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),v++}else if(M.isPointLight){let b=n.point[f];b.position.setFromMatrixPosition(M.matrixWorld),b.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){let b=n.hemi[g];b.direction.setFromMatrixPosition(M.matrixWorld),b.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:n}}function du(i){let t=new bg(i),e=[],n=[],s=[];function r(d){h.camera=d,e.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):e.push(d)}function o(d){n.push(d)}function l(){t.setup(e),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){t.setupView(e,d)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function wg(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new du(i),t.set(s,[o])):r>=a.length?(o=new du(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Tg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Eg=`uniform sampler2D shadow_pass;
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
}`,Ag=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],Rg=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],fu=new oe,cr=new k,ec=new k;function Cg(i,t,e){let n=new Oi,s=new zt,r=new zt,a=new Kt,o=new pa,l=new ma,c={},h=e.maxTextureSize,d={[Si]:Je,[Je]:Si,[We]:We},u=new Gn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new zt},radius:{value:4}},vertexShader:Tg,fragmentShader:Eg}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let m=new Ge;m.setAttribute("position",new se(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new jt(m,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qs;let p=this.type;this.render=function(S,x,_){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;this.type===lh&&(Ft("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Qs);let P=i.getRenderTarget(),A=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),F=i.state;F.setBlending(ki),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let N=p!==this.type;N&&x.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(C=>C.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,C=S.length;D<C;D++){let B=S[D],U=B.shadow;if(U===void 0){Ft("WebGLShadowMap:",B,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);let H=U.getFrameExtents();s.multiply(H),r.copy(U.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/H.x),s.x=r.x*H.x,U.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/H.y),s.y=r.y*H.y,U.mapSize.y=r.y));let V=i.state.buffers.depth.getReversed();if(U.camera._reversedDepth=V,U.map===null||N===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===ps){if(B.isPointLight){Ft("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new Ne(s.x,s.y,{format:Ti,type:an,minFilter:Ee,magFilter:Ee,generateMipmaps:!1}),U.map.texture.name=B.name+".shadowMap",U.map.depthTexture=new ai(s.x,s.y,_n),U.map.depthTexture.name=B.name+".shadowMapDepth",U.map.depthTexture.format=zn,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=fe,U.map.depthTexture.magFilter=fe}else B.isPointLight?(U.map=new ur(s.x),U.map.depthTexture=new Zs(s.x,Pn)):(U.map=new Ne(s.x,s.y),U.map.depthTexture=new ai(s.x,s.y,Pn)),U.map.depthTexture.name=B.name+".shadowMap",U.map.depthTexture.format=zn,this.type===Qs?(U.map.depthTexture.compareFunction=V?Xl:Wl,U.map.depthTexture.minFilter=Ee,U.map.depthTexture.magFilter=Ee):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=fe,U.map.depthTexture.magFilter=fe);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==s.x||U.map.height!==s.y)&&U.map.setSize(s.x,s.y);let G=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();B.isPointLight!==!0&&U.updateMatrices(B,_);let j=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:_.layers;for(let it=0;it<G;it++){let Tt=U.getCamera(it);if(B.isPointLight){let Y=U.camera,at=U.matrix,pt=B.distance||Y.far;pt!==Y.far&&(Y.far=pt,Y.updateProjectionMatrix()),cr.setFromMatrixPosition(B.matrixWorld),Y.position.copy(cr),ec.copy(Y.position),ec.add(Ag[it]),Y.up.copy(Rg[it]),Y.lookAt(ec),Y.updateMatrixWorld(),at.makeTranslation(-cr.x,-cr.y,-cr.z),fu.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),U._frustum.setFromProjectionMatrix(fu,Y.coordinateSystem,Y.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)i.setRenderTarget(U.map,it),i.clear();else{it===0&&(i.setRenderTarget(U.map),i.clear());let Y=U.getViewport(it);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),F.viewport(a)}n=U.getFrustum(it),M(x,_,Tt,B,j,this.type)}U.isPointLightShadow!==!0&&this.type===ps&&y(U,_),U.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(P,A,I)};function y(S,x){let _=t.update(v);u.defines.VSM_SAMPLES!==S.blurSamples&&(u.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null?S.mapPass=new Ne(s.x,s.y,{format:Ti,type:an}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),u.uniforms.shadow_pass.value=S.map.depthTexture,u.uniforms.resolution.value.set(S.map.width,S.map.height),u.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(x,null,_,u,v,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value.set(S.map.width,S.map.height),f.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(x,null,_,f,v,null)}function E(S,x,_,P){let A=null,I=_.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(I!==void 0)A=I;else if(A=_.isPointLight===!0?l:o,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let F=A.uuid,N=x.uuid,D=c[F];D===void 0&&(D={},c[F]=D);let C=D[N];C===void 0&&(C=A.clone(),D[N]=C,x.addEventListener("dispose",b)),A=C}if(A.visible=x.visible,A.wireframe=x.wireframe,P===ps?A.side=x.shadowSide!==null?x.shadowSide:x.side:A.side=x.shadowSide!==null?x.shadowSide:d[x.side],A.alphaMap=x.alphaMap,A.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,A.map=x.map,A.clipShadows=x.clipShadows,A.clippingPlanes=x.clippingPlanes,A.clipIntersection=x.clipIntersection,A.displacementMap=x.displacementMap,A.displacementScale=x.displacementScale,A.displacementBias=x.displacementBias,A.wireframeLinewidth=x.wireframeLinewidth,A.linewidth=x.linewidth,_.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let F=i.properties.get(A);F.light=_}return A}function M(S,x,_,P,A,I){if(S.visible===!1)return;if(S.layers.test(A)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&I===ps)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,S.matrixWorld);let D=t.update(S),C=S.material;if(Array.isArray(C)){let B=D.groups;for(let U=0,H=B.length;U<H;U++){let V=B[U],G=C[V.materialIndex];if(G&&G.visible){let j=E(S,G,P,I);S.onBeforeShadow(i,S,x,_,D,j,V),i.renderBufferDirect(_,null,D,j,S,V),S.onAfterShadow(i,S,x,_,D,j,V)}}}else if(C.visible){let B=E(S,C,P,I);S.onBeforeShadow(i,S,x,_,D,B,null),i.renderBufferDirect(_,null,D,B,S,null),S.onAfterShadow(i,S,x,_,D,B,null)}}let N=S.children;for(let D=0,C=N.length;D<C;D++)M(N[D],x,_,P,A,I)}function b(S){S.target.removeEventListener("dispose",b);for(let _ in c){let P=c[_],A=S.target.uuid;A in P&&(P[A].dispose(),delete P[A])}}}function Pg(i,t){function e(){let L=!1,J=new Kt,et=null,rt=new Kt(0,0,0,0);return{setMask:function(ft){et!==ft&&!L&&(i.colorMask(ft,ft,ft,ft),et=ft)},setLocked:function(ft){L=ft},setClear:function(ft,mt,Dt,nt,kt){kt===!0&&(ft*=nt,mt*=nt,Dt*=nt),J.set(ft,mt,Dt,nt),rt.equals(J)===!1&&(i.clearColor(ft,mt,Dt,nt),rt.copy(J))},reset:function(){L=!1,et=null,rt.set(-1,0,0,0)}}}function n(){let L=!1,J=!1,et=null,rt=null,ft=null;return{setReversed:function(mt){if(J!==mt){let Dt=t.get("EXT_clip_control");mt?Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.ZERO_TO_ONE_EXT):Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.NEGATIVE_ONE_TO_ONE_EXT),J=mt;let nt=ft;ft=null,this.setClear(nt)}},getReversed:function(){return J},setTest:function(mt){mt?st(i.DEPTH_TEST):It(i.DEPTH_TEST)},setMask:function(mt){et!==mt&&!L&&(i.depthMask(mt),et=mt)},setFunc:function(mt){if(J&&(mt=kh[mt]),rt!==mt){switch(mt){case jr:i.depthFunc(i.NEVER);break;case ta:i.depthFunc(i.ALWAYS);break;case ea:i.depthFunc(i.LESS);break;case gi:i.depthFunc(i.LEQUAL);break;case na:i.depthFunc(i.EQUAL);break;case ia:i.depthFunc(i.GEQUAL);break;case sa:i.depthFunc(i.GREATER);break;case ra:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}rt=mt}},setLocked:function(mt){L=mt},setClear:function(mt){ft!==mt&&(ft=mt,J&&(mt=1-mt),i.clearDepth(mt))},reset:function(){L=!1,et=null,rt=null,ft=null,J=!1}}}function s(){let L=!1,J=null,et=null,rt=null,ft=null,mt=null,Dt=null,nt=null,kt=null;return{setTest:function(Rt){L||(Rt?st(i.STENCIL_TEST):It(i.STENCIL_TEST))},setMask:function(Rt){J!==Rt&&!L&&(i.stencilMask(Rt),J=Rt)},setFunc:function(Rt,gt,Ht){(et!==Rt||rt!==gt||ft!==Ht)&&(i.stencilFunc(Rt,gt,Ht),et=Rt,rt=gt,ft=Ht)},setOp:function(Rt,gt,Ht){(mt!==Rt||Dt!==gt||nt!==Ht)&&(i.stencilOp(Rt,gt,Ht),mt=Rt,Dt=gt,nt=Ht)},setLocked:function(Rt){L=Rt},setClear:function(Rt){kt!==Rt&&(i.clearStencil(Rt),kt=Rt)},reset:function(){L=!1,J=null,et=null,rt=null,ft=null,mt=null,Dt=null,nt=null,kt=null}}}let r=new e,a=new n,o=new s,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,m=[],v=null,g=!1,p=null,y=null,E=null,M=null,b=null,S=null,x=null,_=new Zt(0,0,0),P=0,A=!1,I=null,F=null,N=null,D=null,C=null,B=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,H=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(V)[1]),U=H>=1):V.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),U=H>=2);let G=null,j={},it=i.getParameter(i.SCISSOR_BOX),Tt=i.getParameter(i.VIEWPORT),Y=new Kt().fromArray(it),at=new Kt().fromArray(Tt);function pt(L,J,et,rt){let ft=new Uint8Array(4),mt=i.createTexture();i.bindTexture(L,mt),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Dt=0;Dt<et;Dt++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,rt,0,i.RGBA,i.UNSIGNED_BYTE,ft):i.texImage2D(J+Dt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ft);return mt}let Et={};Et[i.TEXTURE_2D]=pt(i.TEXTURE_2D,i.TEXTURE_2D,1),Et[i.TEXTURE_CUBE_MAP]=pt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Et[i.TEXTURE_2D_ARRAY]=pt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Et[i.TEXTURE_3D]=pt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),st(i.DEPTH_TEST),a.setFunc(gi),pe(!1),Mn(Ml),st(i.CULL_FACE),xe(ki);function st(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function It(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function ne(L,J){return L===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===J&&u[i.READ_FRAMEBUFFER]===J?!1:(i.bindFramebuffer(i.FRAMEBUFFER,J),u[i.DRAW_FRAMEBUFFER]=J,u[i.READ_FRAMEBUFFER]=J,!0):u[L]===J?!1:(i.bindFramebuffer(L,J),u[L]=J,!0)}function Ct(L){return L===i.FRAMEBUFFER&&(L=i.DRAW_FRAMEBUFFER),u[L]||null}function Jt(L,J){let et=m,rt=!1;if(L){et=f.get(J),et===void 0&&(et=[],f.set(J,et));let ft=L.textures;if(et.length!==ft.length||et[0]!==i.COLOR_ATTACHMENT0){for(let mt=0,Dt=ft.length;mt<Dt;mt++)et[mt]=i.COLOR_ATTACHMENT0+mt;et.length=ft.length,rt=!0}}else et[0]!==i.BACK&&(et[0]=i.BACK,rt=!0);rt&&i.drawBuffers(et)}function ie(L){return v!==L?(i.useProgram(L),v=L,!0):!1}let Xt={[Cn]:i.FUNC_ADD,[ch]:i.FUNC_SUBTRACT,[hh]:i.FUNC_REVERSE_SUBTRACT};Xt[uh]=i.MIN,Xt[dh]=i.MAX;let De={[fh]:i.ZERO,[bi]:i.ONE,[ph]:i.SRC_COLOR,[Tl]:i.SRC_ALPHA,[yh]:i.SRC_ALPHA_SATURATE,[vh]:i.DST_COLOR,[gh]:i.DST_ALPHA,[mh]:i.ONE_MINUS_SRC_COLOR,[xs]:i.ONE_MINUS_SRC_ALPHA,[_h]:i.ONE_MINUS_DST_COLOR,[xh]:i.ONE_MINUS_DST_ALPHA,[Mh]:i.CONSTANT_COLOR,[Sh]:i.ONE_MINUS_CONSTANT_COLOR,[bh]:i.CONSTANT_ALPHA,[wh]:i.ONE_MINUS_CONSTANT_ALPHA};function xe(L,J,et,rt,ft,mt,Dt,nt,kt,Rt){if(L===ki){g===!0&&(It(i.BLEND),g=!1);return}if(g===!1&&(st(i.BLEND),g=!0),L!==gs){if(L!==p||Rt!==A){if((y!==Cn||b!==Cn)&&(i.blendEquation(i.FUNC_ADD),y=Cn,b=Cn),Rt)switch(L){case ms:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Sl:i.blendFunc(i.ONE,i.ONE);break;case bl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case wl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ut("WebGLState: Invalid blending: ",L);break}else switch(L){case ms:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Sl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case bl:Ut("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case wl:Ut("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ut("WebGLState: Invalid blending: ",L);break}E=null,M=null,S=null,x=null,_.set(0,0,0),P=0,p=L,A=Rt}return}ft=ft||J,mt=mt||et,Dt=Dt||rt,(J!==y||ft!==b)&&(i.blendEquationSeparate(Xt[J],Xt[ft]),y=J,b=ft),(et!==E||rt!==M||mt!==S||Dt!==x)&&(i.blendFuncSeparate(De[et],De[rt],De[mt],De[Dt]),E=et,M=rt,S=mt,x=Dt),(nt.equals(_)===!1||kt!==P)&&(i.blendColor(nt.r,nt.g,nt.b,kt),_.copy(nt),P=kt),p=L,A=!1}function dn(L,J){L.side===We?It(i.CULL_FACE):st(i.CULL_FACE);let et=L.side===Je;J&&(et=!et),pe(et),L.blending===ms&&L.transparent===!1?xe(ki):xe(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let rt=L.stencilWrite;o.setTest(rt),rt&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),je(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?st(i.SAMPLE_ALPHA_TO_COVERAGE):It(i.SAMPLE_ALPHA_TO_COVERAGE)}function pe(L){I!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),I=L)}function Mn(L){L!==ah?(st(i.CULL_FACE),L!==F&&(L===Ml?i.cullFace(i.BACK):L===oh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):It(i.CULL_FACE),F=L}function Ue(L){L!==N&&(U&&i.lineWidth(L),N=L)}function je(L,J,et){L?(st(i.POLYGON_OFFSET_FILL),(D!==J||C!==et)&&(D=J,C=et,a.getReversed()&&(J=-J,et=-et),i.polygonOffset(J,et))):It(i.POLYGON_OFFSET_FILL)}function fn(L){L?st(i.SCISSOR_TEST):It(i.SCISSOR_TEST)}function pn(L){L===void 0&&(L=i.TEXTURE0+B-1),G!==L&&(i.activeTexture(L),G=L)}function z(L,J,et){et===void 0&&(G===null?et=i.TEXTURE0+B-1:et=G);let rt=j[et];rt===void 0&&(rt={type:void 0,texture:void 0},j[et]=rt),(rt.type!==L||rt.texture!==J)&&(G!==et&&(i.activeTexture(et),G=et),i.bindTexture(L,J||Et[L]),rt.type=L,rt.texture=J)}function mn(){let L=j[G];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function me(){try{i.compressedTexImage2D(...arguments)}catch(L){Ut("WebGLState:",L)}}function ge(){try{i.compressedTexImage3D(...arguments)}catch(L){Ut("WebGLState:",L)}}function ct(){try{i.texSubImage2D(...arguments)}catch(L){Ut("WebGLState:",L)}}function we(){try{i.texSubImage3D(...arguments)}catch(L){Ut("WebGLState:",L)}}function Nt(){try{i.compressedTexSubImage2D(...arguments)}catch(L){Ut("WebGLState:",L)}}function Bt(){try{i.compressedTexSubImage3D(...arguments)}catch(L){Ut("WebGLState:",L)}}function R(){try{i.texStorage2D(...arguments)}catch(L){Ut("WebGLState:",L)}}function w(){try{i.texStorage3D(...arguments)}catch(L){Ut("WebGLState:",L)}}function W(){try{i.texImage2D(...arguments)}catch(L){Ut("WebGLState:",L)}}function tt(){try{i.texImage3D(...arguments)}catch(L){Ut("WebGLState:",L)}}function Q(L){return d[L]!==void 0?d[L]:i.getParameter(L)}function ot(L,J){d[L]!==J&&(i.pixelStorei(L,J),d[L]=J)}function ht(L){Y.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),Y.copy(L))}function $(L){at.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),at.copy(L))}function K(L,J){let et=c.get(J);et===void 0&&(et=new WeakMap,c.set(J,et));let rt=et.get(L);rt===void 0&&(rt=i.getUniformBlockIndex(J,L.name),i.uniformBlockBinding(J,rt,rt),et.set(L,rt))}function lt(L,J,et){let ft=c.get(J).get(L);l[ft]!==et&&(i.bindBufferBase(i.UNIFORM_BUFFER,ft,et),l[ft]=et)}function St(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},G=null,j={},u={},l={},f=new WeakMap,m=[],v=null,g=!1,p=null,y=null,E=null,M=null,b=null,S=null,x=null,_=new Zt(0,0,0),P=0,A=!1,I=null,F=null,N=null,D=null,C=null,Y.set(0,0,i.canvas.width,i.canvas.height),at.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:st,disable:It,bindFramebuffer:ne,getBoundFramebuffer:Ct,drawBuffers:Jt,useProgram:ie,setBlending:xe,setMaterial:dn,setFlipSided:pe,setCullFace:Mn,setLineWidth:Ue,setPolygonOffset:je,setScissorTest:fn,activeTexture:pn,bindTexture:z,unbindTexture:mn,compressedTexImage2D:me,compressedTexImage3D:ge,texImage2D:W,texImage3D:tt,pixelStorei:ot,getParameter:Q,updateUBOMapping:K,uniformBlockBinding:lt,texStorage2D:R,texStorage3D:w,texSubImage2D:ct,texSubImage3D:we,compressedTexSubImage2D:Nt,compressedTexSubImage3D:Bt,scissor:ht,viewport:$,reset:St}}function Ig(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new zt,h=new WeakMap,d=new Set,u,f=new WeakMap,m=new Set,v=new FinalizationRegistry(R=>m.delete(R)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,w){return g?new OffscreenCanvas(R,w):ks("canvas")}function y(R,w,W){let tt=1,Q=Bt(R);if((Q.width>W||Q.height>W)&&(tt=W/Math.max(Q.width,Q.height)),tt<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ot=Math.floor(tt*Q.width),ht=Math.floor(tt*Q.height);u===void 0&&(u=p(ot,ht));let $=w?p(ot,ht):u;return $.width=ot,$.height=ht,$.getContext("2d").drawImage(R,0,0,ot,ht),Ft("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ot+"x"+ht+")."),$}else return"data"in R&&Ft("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),R;return R}function E(R){return R.type===_n&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function M(R){i.generateMipmap(R)}function b(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(R,w,W,tt,Q,ot=!1){if(R!==null){if(i[R]!==void 0)return i[R];Ft("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ht;tt&&(ht=t.get("EXT_texture_norm16"),ht||Ft("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=w;if(w===i.RED&&(W===i.FLOAT&&($=i.R32F),W===i.HALF_FLOAT&&($=i.R16F),W===i.UNSIGNED_BYTE&&($=i.R8),W===i.UNSIGNED_SHORT&&ht&&($=ht.R16_EXT),W===i.SHORT&&ht&&($=ht.R16_SNORM_EXT)),w===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.R8UI),W===i.UNSIGNED_SHORT&&($=i.R16UI),W===i.UNSIGNED_INT&&($=i.R32UI),W===i.BYTE&&($=i.R8I),W===i.SHORT&&($=i.R16I),W===i.INT&&($=i.R32I)),w===i.RG&&(W===i.FLOAT&&($=i.RG32F),W===i.HALF_FLOAT&&($=i.RG16F),W===i.UNSIGNED_BYTE&&($=i.RG8),W===i.UNSIGNED_SHORT&&ht&&($=ht.RG16_EXT),W===i.SHORT&&ht&&($=ht.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.RG8UI),W===i.UNSIGNED_SHORT&&($=i.RG16UI),W===i.UNSIGNED_INT&&($=i.RG32UI),W===i.BYTE&&($=i.RG8I),W===i.SHORT&&($=i.RG16I),W===i.INT&&($=i.RG32I)),w===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.RGB8UI),W===i.UNSIGNED_SHORT&&($=i.RGB16UI),W===i.UNSIGNED_INT&&($=i.RGB32UI),W===i.BYTE&&($=i.RGB8I),W===i.SHORT&&($=i.RGB16I),W===i.INT&&($=i.RGB32I)),w===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.RGBA8UI),W===i.UNSIGNED_SHORT&&($=i.RGBA16UI),W===i.UNSIGNED_INT&&($=i.RGBA32UI),W===i.BYTE&&($=i.RGBA8I),W===i.SHORT&&($=i.RGBA16I),W===i.INT&&($=i.RGBA32I)),w===i.RGB&&(W===i.UNSIGNED_SHORT&&ht&&($=ht.RGB16_EXT),W===i.SHORT&&ht&&($=ht.RGB16_SNORM_EXT),W===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),w===i.RGBA){let K=ot?Bs:Yt.getTransfer(Q);W===i.FLOAT&&($=i.RGBA32F),W===i.HALF_FLOAT&&($=i.RGBA16F),W===i.UNSIGNED_BYTE&&($=K===ee?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT&&ht&&($=ht.RGBA16_EXT),W===i.SHORT&&ht&&($=ht.RGBA16_SNORM_EXT),W===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function x(R,w){let W;return R?w===null||w===Pn||w===Hi?W=i.DEPTH24_STENCIL8:w===_n?W=i.DEPTH32F_STENCIL8:w===vs&&(W=i.DEPTH24_STENCIL8,Ft("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Pn||w===Hi?W=i.DEPTH_COMPONENT24:w===_n?W=i.DEPTH_COMPONENT32F:w===vs&&(W=i.DEPTH_COMPONENT16),W}function _(R,w){return E(R)===!0||R.isFramebufferTexture&&R.minFilter!==fe&&R.minFilter!==Ee?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function P(R){let w=new WeakRef(R);n.get(R).__ref=w,m.add(w),v.register(R,w,w)}function A(R){let w=n.get(R).__ref;w!==void 0&&(m.delete(w),v.unregister(w))}function I(R){N(R.target)}function F(R){D(R.target)}function N(R){R.removeEventListener("dispose",I),A(R),B(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&d.delete(R)}function D(R){R.removeEventListener("dispose",F),A(R),H(R)}function C(){for(let R of m){let w=R.deref();w!==void 0&&(w.isRenderTarget===!0?D(w):N(w))}m.clear(),d.clear()}function B(R){let w=n.get(R);if(w.__webglInit===void 0)return;let W=R.source,tt=f.get(W);if(tt){let Q=tt[w.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&U(R),Object.keys(tt).length===0&&f.delete(W)}n.remove(R)}function U(R){let w=n.get(R);i.deleteTexture(w.__webglTexture);let W=R.source,tt=f.get(W);delete tt[w.__cacheKey],a.memory.textures--}function H(R){let w=n.get(R);w.__depthDisposeCallback&&w.__depthDisposeCallback();let W=R.depthTexture;if(W&&W.renderTarget===R&&N(W),R.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(w.__webglFramebuffer[Q]))for(let ot=0;ot<w.__webglFramebuffer[Q].length;ot++)i.deleteFramebuffer(w.__webglFramebuffer[Q][ot]);else i.deleteFramebuffer(w.__webglFramebuffer[Q]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[Q])}else{if(Array.isArray(w.__webglFramebuffer))for(let Q=0;Q<w.__webglFramebuffer.length;Q++)i.deleteFramebuffer(w.__webglFramebuffer[Q]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let Q=0;Q<w.__webglColorRenderbuffer.length;Q++)w.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[Q]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let tt=R.textures;for(let Q=0,ot=tt.length;Q<ot;Q++){let ht=n.get(tt[Q]);ht.__webglTexture&&(i.deleteTexture(ht.__webglTexture),a.memory.textures--),n.remove(tt[Q])}n.remove(R)}let V=0;function G(){V=0}function j(){return V}function it(R){V=R}function Tt(){let R=V;return R>=s.maxTextures&&Ft("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),V+=1,R}function Y(R){let w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.mipmapsAutoUpdate),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function at(R,w){let W=n.get(R);if(R.isVideoTexture&&we(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&W.__version!==R.version){let tt=R.image;if(tt===null)Ft("WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)Ft("WebGLRenderer: Texture marked for update but image is incomplete");else{xe(W,R,w);return}}else R.isExternalTexture&&(W.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+w)}function pt(R,w){let W=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&W.__version!==R.version){xe(W,R,w);return}else R.isExternalTexture&&(W.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+w)}function Et(R,w){let W=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&W.__version!==R.version){xe(W,R,w);return}e.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+w)}function st(R,w){let W=n.get(R);if(R.version>0&&W.__version!==R.version){dn(W,R,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+w)}let It={[Di]:i.REPEAT,[On]:i.CLAMP_TO_EDGE,[aa]:i.MIRRORED_REPEAT},ne={[fe]:i.NEAREST,[Ra]:i.NEAREST_MIPMAP_NEAREST,[Ul]:i.NEAREST_MIPMAP_LINEAR,[Ee]:i.LINEAR,[Ah]:i.LINEAR_MIPMAP_NEAREST,[rn]:i.LINEAR_MIPMAP_LINEAR},Ct={[Ih]:i.NEVER,[ql]:i.ALWAYS,[Lh]:i.LESS,[Wl]:i.LEQUAL,[Nh]:i.EQUAL,[Xl]:i.GEQUAL,[Dh]:i.GREATER,[Uh]:i.NOTEQUAL};function Jt(R,w){let W=w.magFilter,tt=w.minFilter;if(w.type===_n&&w.format!==zn&&w.format!==qn&&t.has("OES_texture_float_linear")===!1&&((W!==fe||tt!==fe&&tt!==Ra)&&Bn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),W=fe,tt=tt!==fe&&tt!==Ee&&w.mipmaps.length>0?Ra:fe),i.texParameteri(R,i.TEXTURE_WRAP_S,It[w.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,It[w.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,It[w.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ne[W]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ne[tt]),w.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Ct[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===fe||w.minFilter!==Ul&&w.minFilter!==rn||w.type===_n&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let Q=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function ie(R,w){let W=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",I),P(w));let tt=w.source,Q=f.get(tt);Q===void 0&&(Q={},f.set(tt,Q));let ot=Y(w);if(ot!==R.__cacheKey){Q[ot]===void 0&&(Q[ot]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,W=!0),Q[ot].usedTimes++;let ht=Q[R.__cacheKey];ht!==void 0&&(Q[R.__cacheKey].usedTimes--,ht.usedTimes===0&&U(w)),R.__cacheKey=ot,R.__webglTexture=Q[ot].texture}return W}function Xt(R,w,W){return Math.floor(Math.floor(R/W)/w)}function De(R,w,W,tt){let ot=R.updateRanges;if(ot.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,W,tt,w.data);else{ot.sort((St,L)=>St.start-L.start);let ht=0;for(let St=1;St<ot.length;St++){let L=ot[ht],J=ot[St],et=L.start+L.count,rt=Xt(J.start,w.width,4),ft=Xt(L.start,w.width,4);J.start<=et+1&&rt===ft&&Xt(J.start+J.count-1,w.width,4)===rt?L.count=Math.max(L.count,J.start+J.count-L.start):(++ht,ot[ht]=J)}ot.length=ht+1;let $=e.getParameter(i.UNPACK_ROW_LENGTH),K=e.getParameter(i.UNPACK_SKIP_PIXELS),lt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let St=0,L=ot.length;St<L;St++){let J=ot[St],et=Math.floor(J.start/4),rt=Math.ceil(J.count/4),ft=et%w.width,mt=Math.floor(et/w.width),Dt=rt,nt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,ft),e.pixelStorei(i.UNPACK_SKIP_ROWS,mt),e.texSubImage2D(i.TEXTURE_2D,0,ft,mt,Dt,nt,W,tt,w.data)}R.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,$),e.pixelStorei(i.UNPACK_SKIP_PIXELS,K),e.pixelStorei(i.UNPACK_SKIP_ROWS,lt)}}function xe(R,w,W){let tt=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(tt=i.TEXTURE_3D);let Q=ie(R,w),ot=w.source;e.bindTexture(tt,R.__webglTexture,i.TEXTURE0+W);let ht=n.get(ot);if(ot.version!==ht.__version||Q===!0){if(e.activeTexture(i.TEXTURE0+W),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let nt=Yt.getPrimaries(Yt.workingColorSpace),kt=w.colorSpace===on?null:Yt.getPrimaries(w.colorSpace),Rt=w.colorSpace===on||nt===kt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Rt)}e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let K=y(w.image,!1,s.maxTextureSize);K=Nt(w,K);let lt=r.convert(w.format,w.colorSpace),St=r.convert(w.type),L=S(w.internalFormat,lt,St,w.normalized,w.colorSpace,w.isVideoTexture);Jt(tt,w);let J,et=w.mipmaps,rt=w.isVideoTexture!==!0,ft=ht.__version===void 0||Q===!0,mt=ot.dataReady,Dt=_(w,K);if(w.isDepthTexture)L=x(w.format===qn,w.type),ft&&(rt?e.texStorage2D(i.TEXTURE_2D,1,L,K.width,K.height):e.texImage2D(i.TEXTURE_2D,0,L,K.width,K.height,0,lt,St,null));else if(w.isDataTexture)if(et.length>0){rt&&ft&&e.texStorage2D(i.TEXTURE_2D,Dt,L,et[0].width,et[0].height);for(let nt=0,kt=et.length;nt<kt;nt++)J=et[nt],rt?mt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,J.width,J.height,lt,St,J.data):e.texImage2D(i.TEXTURE_2D,nt,L,J.width,J.height,0,lt,St,J.data);w.generateMipmaps=!1}else rt?(ft&&e.texStorage2D(i.TEXTURE_2D,Dt,L,K.width,K.height),mt&&De(w,K,lt,St)):e.texImage2D(i.TEXTURE_2D,0,L,K.width,K.height,0,lt,St,K.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){rt&&ft&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Dt,L,et[0].width,et[0].height,K.depth);for(let nt=0,kt=et.length;nt<kt;nt++)if(J=et[nt],w.format!==Oe)if(lt!==null)if(rt){if(mt)if(w.layerUpdates.size>0){let Rt=jl(J.width,J.height,w.format,w.type);for(let gt of w.layerUpdates){let Ht=J.data.subarray(gt*Rt/J.data.BYTES_PER_ELEMENT,(gt+1)*Rt/J.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,gt,J.width,J.height,1,lt,Ht)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,J.width,J.height,K.depth,lt,J.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,nt,L,J.width,J.height,K.depth,0,J.data,0,0);else Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?mt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,J.width,J.height,K.depth,lt,St,J.data):e.texImage3D(i.TEXTURE_2D_ARRAY,nt,L,J.width,J.height,K.depth,0,lt,St,J.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{rt&&ft&&e.texStorage2D(i.TEXTURE_2D,Dt,L,et[0].width,et[0].height);for(let nt=0,kt=et.length;nt<kt;nt++)J=et[nt],w.format!==Oe?lt!==null?rt?mt&&e.compressedTexSubImage2D(i.TEXTURE_2D,nt,0,0,J.width,J.height,lt,J.data):e.compressedTexImage2D(i.TEXTURE_2D,nt,L,J.width,J.height,0,J.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?mt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,J.width,J.height,lt,St,J.data):e.texImage2D(i.TEXTURE_2D,nt,L,J.width,J.height,0,lt,St,J.data)}else if(w.isDataArrayTexture)if(rt){if(ft&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Dt,L,K.width,K.height,K.depth),mt)if(w.layerUpdates.size>0){let nt=jl(K.width,K.height,w.format,w.type);for(let kt of w.layerUpdates){let Rt=K.data.subarray(kt*nt/K.data.BYTES_PER_ELEMENT,(kt+1)*nt/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,kt,K.width,K.height,1,lt,St,Rt)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,lt,St,K.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,L,K.width,K.height,K.depth,0,lt,St,K.data);else if(w.isData3DTexture)rt?(ft&&e.texStorage3D(i.TEXTURE_3D,Dt,L,K.width,K.height,K.depth),mt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,lt,St,K.data)):e.texImage3D(i.TEXTURE_3D,0,L,K.width,K.height,K.depth,0,lt,St,K.data);else if(w.isFramebufferTexture){if(ft)if(rt)e.texStorage2D(i.TEXTURE_2D,Dt,L,K.width,K.height);else{let nt=K.width,kt=K.height;for(let Rt=0;Rt<Dt;Rt++)e.texImage2D(i.TEXTURE_2D,Rt,L,nt,kt,0,lt,St,null),nt>>=1,kt>>=1}}else if(w.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let nt=i.canvas;if(nt.getAttribute("content")!=="drawable"&&nt.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==nt){nt.appendChild(K),d.add(w),nt.onpaint=Ht=>{let ye=Ht.changedElements;for(let Sn of d)ye.includes(Sn.image)&&(Sn.needsUpdate=!0)},nt.requestPaint();return}let kt;try{kt=nt.getElementImageDefaultSize(K)}catch(Ht){if(Ht.name!=="InvalidStateError")throw Ht;nt.requestPaint();return}let Rt=Math.ceil(kt.width),gt=Math.ceil(kt.height);if(Rt===0||gt===0)return;(ft||R.__width!==Rt||R.__height!==gt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Rt,gt,0,i.RGBA,i.UNSIGNED_BYTE,null),R.__width=Rt,R.__height=gt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,K,{width:Rt,height:gt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(et.length>0){if(rt&&ft){let nt=Bt(et[0]);e.texStorage2D(i.TEXTURE_2D,Dt,L,nt.width,nt.height)}for(let nt=0,kt=et.length;nt<kt;nt++)J=et[nt],rt?mt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,lt,St,J):e.texImage2D(i.TEXTURE_2D,nt,L,lt,St,J);w.generateMipmaps=!1}else if(rt){if(ft){let nt=Bt(K);e.texStorage2D(i.TEXTURE_2D,Dt,L,nt.width,nt.height)}mt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,lt,St,K)}else e.texImage2D(i.TEXTURE_2D,0,L,lt,St,K);E(w)&&w.mipmapsAutoUpdate===!0&&M(tt),ht.__version=ot.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function dn(R,w,W){if(w.image.length!==6)return;let tt=ie(R,w),Q=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+W);let ot=n.get(Q);if(Q.version!==ot.__version||tt===!0){e.activeTexture(i.TEXTURE0+W);let ht=Yt.getPrimaries(Yt.workingColorSpace),$=w.colorSpace===on?null:Yt.getPrimaries(w.colorSpace),K=w.colorSpace===on||ht===$?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let lt=w.isCompressedTexture||w.image[0].isCompressedTexture,St=w.image[0]&&w.image[0].isDataTexture,L=[];for(let gt=0;gt<6;gt++)!lt&&!St?L[gt]=y(w.image[gt],!0,s.maxCubemapSize):L[gt]=St?w.image[gt].image:w.image[gt],L[gt]=Nt(w,L[gt]);let J=L[0],et=r.convert(w.format,w.colorSpace),rt=r.convert(w.type),ft=S(w.internalFormat,et,rt,w.normalized,w.colorSpace),mt=w.isVideoTexture!==!0,Dt=ot.__version===void 0||tt===!0,nt=Q.dataReady,kt=_(w,J);Jt(i.TEXTURE_CUBE_MAP,w);let Rt;if(w.isDepthTexture){if(ft=x(w.format===qn,w.type),Dt)if(mt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,ft,J.width,J.height);else for(let gt=0;gt<6;gt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,ft,J.width,J.height,0,et,rt,null)}else if(lt){mt&&Dt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,kt,ft,J.width,J.height);for(let gt=0;gt<6;gt++){Rt=L[gt].mipmaps;for(let Ht=0;Ht<Rt.length;Ht++){let ye=Rt[Ht];w.format!==Oe?et!==null?mt?nt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,0,0,ye.width,ye.height,et,ye.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,ft,ye.width,ye.height,0,ye.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,0,0,ye.width,ye.height,et,rt,ye.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht,ft,ye.width,ye.height,0,et,rt,ye.data)}}}else{if(Rt=w.mipmaps,mt&&Dt){Rt.length>0&&kt++;let gt=Bt(L[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,kt,ft,gt.width,gt.height)}for(let gt=0;gt<6;gt++)if(St){mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,L[gt].width,L[gt].height,et,rt,L[gt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,ft,L[gt].width,L[gt].height,0,et,rt,L[gt].data);for(let Ht=0;Ht<Rt.length;Ht++){let Sn=Rt[Ht].image[gt].image;mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,0,0,Sn.width,Sn.height,et,rt,Sn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,ft,Sn.width,Sn.height,0,et,rt,Sn.data)}}else{mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,0,0,et,rt,L[gt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0,ft,et,rt,L[gt]);for(let Ht=0;Ht<Rt.length;Ht++){let ye=Rt[Ht];mt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,0,0,et,rt,ye.image[gt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Ht+1,ft,et,rt,ye.image[gt])}}}E(w)&&w.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),ot.__version=Q.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function pe(R,w,W,tt,Q,ot){let ht=r.convert(W.format,W.colorSpace),$=r.convert(W.type),K=S(W.internalFormat,ht,$,W.normalized,W.colorSpace),lt=n.get(w),St=n.get(W);if(St.__renderTarget=w,!lt.__hasExternalTextures){let L=Math.max(1,w.width>>ot),J=Math.max(1,w.height>>ot);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,ot,K,L,J,w.depth,0,ht,$,null):e.texImage2D(Q,ot,K,L,J,0,ht,$,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),ct(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,Q,St.__webglTexture,0,ge(w)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,Q,St.__webglTexture,ot),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Mn(R,w,W){if(i.bindRenderbuffer(i.RENDERBUFFER,R),w.depthBuffer){let tt=w.depthTexture,Q=tt&&tt.isDepthTexture?tt.type:null,ot=x(w.stencilBuffer,Q),ht=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ct(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge(w),ot,w.width,w.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,ge(w),ot,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,ot,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ht,i.RENDERBUFFER,R)}else{let tt=w.textures;for(let Q=0;Q<tt.length;Q++){let ot=tt[Q],ht=r.convert(ot.format,ot.colorSpace),$=r.convert(ot.type),K=S(ot.internalFormat,ht,$,ot.normalized,ot.colorSpace);ct(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge(w),K,w.width,w.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,ge(w),K,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,K,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ue(R,w,W){let tt=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=n.get(w.depthTexture);Q.__renderTarget=w;let ot=tt?w.depthTexture.image[0]:w.depthTexture.image;(!Q.__webglTexture||ot.width!==w.width||ot.height!==w.height)&&(ot.width=w.width,ot.height=w.height,w.depthTexture.needsUpdate=!0),tt?st(w.depthTexture,0):at(w.depthTexture,0);let ht=Q.__webglTexture,$=ge(w),K=tt?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,lt=w.depthTexture.format===qn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===zn)ct(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,lt,K,ht,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,lt,K,ht,0);else if(w.depthTexture.format===qn)ct(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,lt,K,ht,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,lt,K,ht,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function je(R){let w=n.get(R),W=R.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==R.depthTexture){let tt=R.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),tt){let Q=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,tt.removeEventListener("dispose",Q)};tt.addEventListener("dispose",Q),w.__depthDisposeCallback=Q}w.__boundDepthTexture=tt}if(R.depthTexture&&!w.__autoAllocateDepthBuffer)if(W)for(let tt=0;tt<6;tt++)Ue(w.__webglFramebuffer[tt],R,tt);else R.texture.mipmaps.length>0?Ue(w.__webglFramebuffer[0],R,0):Ue(w.__webglFramebuffer,R,0);else if(W){w.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[tt]),w.__webglDepthbuffer[tt]===void 0)w.__webglDepthbuffer[tt]=i.createRenderbuffer(),Mn(w.__webglDepthbuffer[tt],R,!1);else{let Q=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ot=w.__webglDepthbuffer[tt];i.bindRenderbuffer(i.RENDERBUFFER,ot),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ot)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),Mn(w.__webglDepthbuffer,R,!1);else{let Q=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ot=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ot),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ot)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function fn(R,w,W){let tt=n.get(R);w!==void 0&&pe(tt.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&je(R)}function pn(R){let w=R.texture,W=n.get(R),tt=n.get(w);R.addEventListener("dispose",F),P(R);let Q=R.textures,ot=R.isWebGLCubeRenderTarget===!0,ht=Q.length>1;if(ht||(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=w.version,a.memory.textures++),ot){W.__webglFramebuffer=[];for(let $=0;$<6;$++)if(w.mipmaps.length>0){W.__webglFramebuffer[$]=[];for(let K=0;K<w.mipmaps.length;K++)W.__webglFramebuffer[$][K]=i.createFramebuffer()}else W.__webglFramebuffer[$]=i.createFramebuffer()}else{if(w.mipmaps.length>0){W.__webglFramebuffer=[];for(let $=0;$<w.mipmaps.length;$++)W.__webglFramebuffer[$]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(ht)for(let $=0,K=Q.length;$<K;$++){let lt=n.get(Q[$]);lt.__webglTexture===void 0&&(lt.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&ct(R)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let $=0;$<Q.length;$++){let K=Q[$];W.__webglColorRenderbuffer[$]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[$]);let lt=r.convert(K.format,K.colorSpace),St=r.convert(K.type),L=S(K.internalFormat,lt,St,K.normalized,K.colorSpace,R.isXRRenderTarget===!0),J=ge(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,J,L,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,W.__webglColorRenderbuffer[$])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),Mn(W.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ot){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),Jt(i.TEXTURE_CUBE_MAP,w);for(let $=0;$<6;$++)if(w.mipmaps.length>0)for(let K=0;K<w.mipmaps.length;K++)pe(W.__webglFramebuffer[$][K],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,K);else pe(W.__webglFramebuffer[$],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);E(w)?M(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(ht){for(let $=0,K=Q.length;$<K;$++){let lt=Q[$],St=n.get(lt),L=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(L=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(L,St.__webglTexture),Jt(L,lt),pe(W.__webglFramebuffer,R,lt,i.COLOR_ATTACHMENT0+$,L,0),E(lt)&&M(L)}e.unbindTexture()}else{let $=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&($=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture($,tt.__webglTexture),Jt($,w),w.mipmaps.length>0)for(let K=0;K<w.mipmaps.length;K++)pe(W.__webglFramebuffer[K],R,w,i.COLOR_ATTACHMENT0,$,K);else pe(W.__webglFramebuffer,R,w,i.COLOR_ATTACHMENT0,$,0);E(w)?M($):w.mipmaps.length>0&&i.texParameteri($,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&je(R)}function z(R){let w=R.textures;for(let W=0,tt=w.length;W<tt;W++){let Q=w[W];if(E(Q)&&Q.mipmapsAutoUpdate===!0){let ot=b(R),ht=n.get(Q).__webglTexture;e.bindTexture(ot,ht),M(ot),e.unbindTexture()}}}let mn=[];function me(R){if(R.samples>0){if(ct(R)===!1){let w=R.textures,W=R.width,tt=R.height,Q=i.COLOR_BUFFER_BIT,ot=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ht=n.get(R),$=w.length>1;if($)for(let lt=0;lt<w.length;lt++)e.bindFramebuffer(i.FRAMEBUFFER,ht.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,ht.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,ht.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ht.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ht.__webglFramebuffer);for(let lt=0;lt<w.length;lt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),$){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ht.__webglColorRenderbuffer[lt]);let St=n.get(w[lt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,St,0)}i.blitFramebuffer(0,0,W,tt,0,0,W,tt,Q,i.NEAREST),l===!0&&(mn.length=0,mn.push(i.COLOR_ATTACHMENT0+lt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&mn.push(ot),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,mn))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),$)for(let lt=0;lt<w.length;lt++){e.bindFramebuffer(i.FRAMEBUFFER,ht.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,ht.__webglColorRenderbuffer[lt]);let St=n.get(w[lt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,ht.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,St,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ht.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let w=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function ge(R){return Math.min(s.maxSamples,R.samples)}function ct(R){let w=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function we(R){let w=a.render.frame;h.get(R)!==w&&(h.set(R,w),R.update())}function Nt(R,w){let W=R.colorSpace,tt=R.format,Q=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||W!==Ui&&W!==on&&(Yt.getTransfer(W)===ee?(tt!==Oe||Q!==$e)&&Ft("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ut("WebGLTextures: Unsupported texture color space:",W)),w}function Bt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Tt,this.resetTextureUnits=G,this.getTextureUnits=j,this.setTextureUnits=it,this.setTexture2D=at,this.setTexture2DArray=pt,this.setTexture3D=Et,this.setTextureCube=st,this.rebindTextures=fn,this.setupRenderTarget=pn,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=me,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=ct,this.dispose=C}function Lg(i,t){function e(n,s=on){let r,a=Yt.getTransfer(s);if(n===$e)return i.UNSIGNED_BYTE;if(n===Pa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ia)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Bl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===zl)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Fl)return i.BYTE;if(n===Ol)return i.SHORT;if(n===vs)return i.UNSIGNED_SHORT;if(n===Ca)return i.INT;if(n===Pn)return i.UNSIGNED_INT;if(n===_n)return i.FLOAT;if(n===an)return i.HALF_FLOAT;if(n===kl)return i.ALPHA;if(n===Hl)return i.RGB;if(n===Oe)return i.RGBA;if(n===zn)return i.DEPTH_COMPONENT;if(n===qn)return i.DEPTH_STENCIL;if(n===Vl)return i.RED;if(n===La)return i.RED_INTEGER;if(n===Ti)return i.RG;if(n===Na)return i.RG_INTEGER;if(n===Da)return i.RGBA_INTEGER;if(n===er||n===nr||n===ir||n===sr)if(a===ee)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===er)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===nr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ir)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===er)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===nr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ir)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===sr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ua||n===Fa||n===Oa||n===Ba)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ua)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Fa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Oa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ba)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===za||n===ka||n===Ha||n===Va||n===Ga||n===rr||n===Wa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===za||n===ka)return a===ee?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ha)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Va)return r.COMPRESSED_R11_EAC;if(n===Ga)return r.COMPRESSED_SIGNED_R11_EAC;if(n===rr)return r.COMPRESSED_RG11_EAC;if(n===Wa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Xa||n===qa||n===Ya||n===Za||n===Ja||n===$a||n===Ka||n===Qa||n===ja||n===to||n===eo||n===no||n===io||n===so)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Xa)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===qa)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ya)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Za)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ja)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===$a)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ka)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Qa)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ja)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===to)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===eo)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===no)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===io)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===so)return a===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ro||n===ao||n===oo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ro)return a===ee?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ao)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===oo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===lo||n===co||n===ar||n===ho)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===lo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===co)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ar)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ho)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Hi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Ng=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Dg=`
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

}`,cc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Js(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Gn({vertexShader:Ng,fragmentShader:Dg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new jt(new Bi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},hc=class extends kn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,m=null,v=typeof XRWebGLBinding<"u",g=new cc,p={},y=e.getContextAttributes(),E=null,M=null,b=[],S=[],x=new zt,_=null,P=null,A=new Ve;A.viewport=new Kt;let I=new Ve;I.viewport=new Kt;let F=[A,I],N=new Aa,D=null,C=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let at=b[Y];return at===void 0&&(at=new us,b[Y]=at),at.getTargetRaySpace()},this.getControllerGrip=function(Y){let at=b[Y];return at===void 0&&(at=new us,b[Y]=at),at.getGripSpace()},this.getHand=function(Y){let at=b[Y];return at===void 0&&(at=new us,b[Y]=at),at.getHandSpace()};function B(Y){let at=S.indexOf(Y.inputSource);if(at===-1)return;let pt=b[at];pt!==void 0&&(pt.update(Y.inputSource,Y.frame,c||a),pt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function U(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",H);for(let Y=0;Y<b.length;Y++){let at=S[Y];at!==null&&(S[Y]=null,b[Y].disconnect(at))}D=null,C=null,g.reset();for(let Y in p)delete p[Y];if(t.setRenderTarget(E),f=null,u=null,d=null,s=null,M=null,Tt.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(x.width,x.height,!1),P!==null){let Y=P.camera;Y.fov=P.fov,Y.zoom=P.zoom,Y.updateProjectionMatrix(),P=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&Ft("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&Ft("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(E=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",U),s.addEventListener("inputsourceschange",H),y.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let pt=null,Et=null,st=null;y.depth&&(st=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,pt=y.stencil?qn:zn,Et=y.stencil?Hi:Pn);let It={colorFormat:e.RGBA8,depthFormat:st,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(It),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new Ne(u.textureWidth,u.textureHeight,{format:Oe,type:$e,depthTexture:new ai(u.textureWidth,u.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,pt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let pt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,pt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Ne(f.framebufferWidth,f.framebufferHeight,{format:Oe,type:$e,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Tt.setContext(s),Tt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function H(Y){for(let at=0;at<Y.removed.length;at++){let pt=Y.removed[at],Et=S.indexOf(pt);Et>=0&&(S[Et]=null,b[Et].disconnect(pt))}for(let at=0;at<Y.added.length;at++){let pt=Y.added[at],Et=S.indexOf(pt);if(Et===-1){for(let It=0;It<b.length;It++)if(It>=S.length){S.push(pt),Et=It;break}else if(S[It]===null){S[It]=pt,Et=It;break}if(Et===-1)break}let st=b[Et];st&&st.connect(pt)}}function V(Y,at){at===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(at.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let at=Y.near,pt=Y.far;g.texture!==null&&(g.depthNear>0&&(at=g.depthNear),g.depthFar>0&&(pt=g.depthFar)),N.near=I.near=A.near=at,N.far=I.far=A.far=pt,(D!==N.near||C!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),D=N.near,C=N.far),N.layers.mask=Y.layers.mask|6,A.layers.mask=N.layers.mask&-5,I.layers.mask=N.layers.mask&-3;let Et=Y.parent,st=N.cameras;V(N,Et);for(let It=0;It<st.length;It++)V(st[It],Et);N.projectionMatrix.copy(A.projectionMatrix),N.projectionMatrixInverse.copy(A.projectionMatrixInverse),P===null&&Y.isPerspectiveCamera&&(P={camera:Y,fov:Y.fov,zoom:Y.zoom}),G(Y,N,Et)};function G(Y,at,pt){pt===null?Y.matrix.copy(at.matrixWorld):(Y.matrix.copy(pt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(at.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(at.projectionMatrix),Y.projectionMatrixInverse.copy(at.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=cs*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(Y){l=Y,u!==null&&(u.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function(Y){return p[Y]};let j=null;function it(Y,at){if(h=at.getViewerPose(c||a),m=at,h!==null){let pt=h.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Et=!1;pt.length!==N.cameras.length&&(N.cameras.length=0,Et=!0);for(let Ct=0;Ct<pt.length;Ct++){let Jt=pt[Ct],ie=null;if(f!==null)ie=f.getViewport(Jt);else{let De=d.getViewSubImage(u,Jt);ie=De.viewport,Ct===0&&(t.setRenderTargetTextures(M,De.colorTexture,De.depthStencilTexture),t.setRenderTarget(M))}let Xt=F[Ct];Xt===void 0&&(Xt=new Ve,Xt.layers.enable(Ct),Xt.viewport=new Kt,F[Ct]=Xt),Xt.matrix.fromArray(Jt.transform.matrix),Xt.matrix.decompose(Xt.position,Xt.quaternion,Xt.scale),Xt.projectionMatrix.fromArray(Jt.projectionMatrix),Xt.projectionMatrixInverse.copy(Xt.projectionMatrix).invert(),Xt.viewport.set(ie.x,ie.y,ie.width,ie.height),Ct===0&&(N.matrix.copy(Xt.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Et===!0&&N.cameras.push(Xt)}let st=s.enabledFeatures;if(st&&st.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=n.getBinding();let Ct=d.getDepthInformation(pt[0]);Ct&&Ct.isValid&&Ct.texture&&g.init(Ct,s.renderState)}if(st&&st.includes("camera-access")&&v){t.state.unbindTexture(),d=n.getBinding();for(let Ct=0;Ct<pt.length;Ct++){let Jt=pt[Ct].camera;if(Jt){let ie=p[Jt];ie||(ie=new Js,p[Jt]=ie);let Xt=d.getCameraImage(Jt);ie.sourceTexture=Xt}}}}for(let pt=0;pt<b.length;pt++){let Et=S[pt],st=b[pt];Et!==null&&st!==void 0&&st.update(Et,at,c||a)}j&&j(Y,at),at.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:at}),m=null}let Tt=new pu;Tt.setAnimationLoop(it),this.setAnimationLoop=function(Y){j=Y},this.dispose=function(){}}},Ug=new oe,wu=new Lt;wu.set(-1,0,0,0,1,0,0,0,1);function Fg(i,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,$l(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,y,E,M){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),d(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),u(g,p),p.isMeshPhysicalMaterial&&f(g,p,M)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,y,E):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Je&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Je&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let y=t.get(p),E=y.envMap,M=y.envMapRotation;E&&(g.envMap.value=E,g.envMapRotation.value.setFromMatrix4(Ug.makeRotationFromEuler(M)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(wu),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,y,E){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*y,g.scale.value=E*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function d(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function u(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,y){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Je&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let y=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Og(i,t,e,n){let s={},r={};function a(y,E){let M=E.program;n.uniformBlockBinding(y,M,s[y.id])}function o(y,E){let M=s[y.id];M===void 0&&(m(y),M=l(y),s[y.id]=M,y.addEventListener("dispose",g));let b=E.program;n.updateUBOMapping(y,b);let S=t.render.frame;r[y.id]!==S&&(c(y),r[y.id]=S)}function l(y){let E=i.createBuffer(),M=y.__size,b=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,M,b),i.bindBuffer(i.UNIFORM_BUFFER,null),E}function c(y){let E=s[y.id],M=y.uniforms,b=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let S=0,x=M.length;S<x;S++){let _=M[S];if(Array.isArray(_))for(let P=0,A=_.length;P<A;P++)h(_[P],S,P,b);else h(_,S,0,b)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,E,M,b){if(u(y,E,M,b)===!0){let S=y.__offset,x=y.value;if(Array.isArray(x)){let _=0;for(let P=0;P<x.length;P++){let A=x[P],I=v(A,!0);d(A,y.__data,_),_+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else d(x,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,S,y.__data)}}function d(y,E,M){typeof y=="number"||typeof y=="boolean"?E[M]=y:y.isMatrix3?(E[M]=y.elements[0],E[M+1]=y.elements[1],E[M+2]=y.elements[2],E[M+3]=0,E[M+4]=y.elements[3],E[M+5]=y.elements[4],E[M+6]=y.elements[5],E[M+7]=0,E[M+8]=y.elements[6],E[M+9]=y.elements[7],E[M+10]=y.elements[8],E[M+11]=0):ArrayBuffer.isView(y)?E.set(y.subarray(0,E.length-M),M):y.toArray(E,M)}function u(y,E,M,b){let S=y.value,x=E+"_"+M;if(Array.isArray(S)){b[x]===void 0&&(b[x]=[]);let _=b[x],P=!1;for(let A=0;A<S.length;A++)f(S[A],_,A)===!0&&(P=!0);return P}return f(S,b,x)}function f(y,E,M){if(E[M]===void 0)return typeof y=="number"||typeof y=="boolean"?E[M]=y:ArrayBuffer.isView(y)?E[M]=y.slice():E[M]=y.clone(),!0;{let b=E[M];if(typeof y=="number"||typeof y=="boolean"){if(b!==y)return E[M]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(b.equals(y)===!1)return b.copy(y),!0}}return!1}function m(y){let E=y.uniforms,M=0,b=16;for(let x=0,_=E.length;x<_;x++){let P=Array.isArray(E[x])?E[x]:[E[x]];for(let A=0,I=P.length;A<I;A++){let F=P[A],N=Array.isArray(F.value)?F.value:[F.value],D=Array.isArray(E[x])||Array.isArray(F.value),C=M;for(let U=0,H=N.length;U<H;U++){let V=N[U],G=v(V,D),j=M%b,it=j%G.boundary,Tt=j+it;M+=it,Tt!==0&&b-Tt<G.storage&&(M+=b-Tt),U===0&&(C=M),M+=G.storage}let B=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new B((M-C)/Float32Array.BYTES_PER_ELEMENT),F.__offset=C}}let S=M%b;return S>0&&(M+=b-S),y.__size=M,y.__cache={},this}function v(y,E){let M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=16,M.storage=48):y.isMatrix4?(M.boundary=16,M.storage=64):y.isTexture?Ft("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):Ft("WebGLRenderer: Unsupported uniform value type.",y),E===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function g(y){let E=y.target;E.removeEventListener("dispose",g),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function p(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:p}}var Bg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Yn=null;function zg(){return Yn===null&&(Yn=new Vn(Bg,16,16,Ti,an),Yn.name="DFG_LUT",Yn.minFilter=Ee,Yn.magFilter=Ee,Yn.wrapS=On,Yn.wrapT=On,Yn.generateMipmaps=!1,Yn.needsUpdate=!0),Yn}var xo=class{constructor(t={}){let{canvas:e=Oh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=$e}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let v=f,g=new Set([Da,Na,La]),p=new Set([$e,Pn,vs,Hi,Pa,Ia]),y=new Uint32Array(4),E=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,S=null,x=[],_=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Xn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,I=!1,F=null,N=null,D=null,C=null;this._outputColorSpace=nn;let B=0,U=0,H=null,V=-1,G=null,j=new Kt,it=new Kt,Tt=null,Y=new Zt(0),at=0,pt=e.width,Et=e.height,st=1,It=null,ne=null,Ct=new Kt(0,0,pt,Et),Jt=new Kt(0,0,pt,Et),ie=!1,Xt=new Oi,De=new fa,xe=!1,dn=!1,pe=new oe,Mn=new k,Ue=new Kt,je={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fn=!1;function pn(){return H===null?st:1}let z=n;function mn(T,O){return e.getContext(T,O)}let me,ge,ct,we,Nt,Bt,R,w,W,tt,Q,ot,ht,$,K,lt,St,L,J,et,rt,ft,mt;try{let T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",kt,!1),e.addEventListener("webglcontextrestored",Rt,!1),e.addEventListener("webglcontextcreationerror",gt,!1),z===null){let O="webgl2";if(z=mn(O,T),z===null)throw mn(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Dt()}catch(T){throw e.removeEventListener("webglcontextlost",kt,!1),e.removeEventListener("webglcontextrestored",Rt,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),Ut("WebGLRenderer: "+T.message),T}function Dt(){me=new $0(z),me.init(),rt=new Lg(z,me),ge=new z0(z,me,t,rt),ct=new Pg(z,me),ge.reversedDepthBuffer&&u&&ct.buffers.depth.setReversed(!0),N=z.createFramebuffer(),D=z.createFramebuffer(),C=z.createFramebuffer(),we=new j0(z),Nt=new gg,Bt=new Ig(z,me,ct,Nt,ge,rt,we),R=new J0(A),w=new Kd(z),ft=new O0(z,w),W=new K0(z,w,we,ft),tt=new em(z,W,w,ft,we),L=new tm(z,ge,Bt),K=new k0(Nt),Q=new mg(A,R,me,ge,ft,K),ot=new Fg(A,Nt),ht=new vg,$=new wg(me),St=new F0(A,R,ct,tt,m,l),lt=new Cg(A,tt,ge),mt=new Og(z,we,ge,ct),J=new B0(z,me,we),et=new Q0(z,me,we),we.programs=Q.programs,A.capabilities=ge,A.extensions=me,A.properties=Nt,A.renderLists=ht,A.shadowMap=lt,A.state=ct,A.info=we}v!==$e&&(P=new im(v,e.width,e.height,o,s,r));let nt=new hc(A,z);this.xr=nt,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let T=me.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=me.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return st},this.setPixelRatio=function(T){T===void 0||T===st||(st=T,this.setSize(pt,Et,!1))},this.getSize=function(T){return T.set(pt,Et)},this.setSize=function(T,O,Z=!0){if(nt.isPresenting){Ft("WebGLRenderer: Can't change size while VR device is presenting.");return}pt=T,Et=O,e.width=Math.floor(T*st),e.height=Math.floor(O*st),Z===!0&&(e.style.width=T+"px",e.style.height=O+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(pt*st,Et*st).floor()},this.setDrawingBufferSize=function(T,O,Z){pt=T,Et=O,st=Z,e.width=Math.floor(T*Z),e.height=Math.floor(O*Z),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.setEffects=function(T){if(v===$e){Ut("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let O=0;O<T.length;O++)if(T[O].isOutputPass===!0){Ft("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(j)},this.getViewport=function(T){return T.copy(Ct)},this.setViewport=function(T,O,Z,X){T.isVector4?Ct.set(T.x,T.y,T.z,T.w):Ct.set(T,O,Z,X),ct.viewport(j.copy(Ct).multiplyScalar(pn()).round())},this.getScissor=function(T){return T.copy(Jt)},this.setScissor=function(T,O,Z,X){T.isVector4?Jt.set(T.x,T.y,T.z,T.w):Jt.set(T,O,Z,X),ct.scissor(it.copy(Jt).multiplyScalar(pn()).round())},this.getScissorTest=function(){return ie},this.setScissorTest=function(T){ct.setScissorTest(ie=T)},this.setOpaqueSort=function(T){It=T},this.setTransparentSort=function(T){ne=T},this.getClearColor=function(T){return T.copy(St.getClearColor())},this.setClearColor=function(){St.setClearColor(...arguments)},this.getClearAlpha=function(){return St.getClearAlpha()},this.setClearAlpha=function(){St.setClearAlpha(...arguments)},this.clear=function(T=!0,O=!0,Z=!0){let X=0;if(T){let q=!1;if(H!==null){let ut=H.texture.format;q=g.has(ut)}if(q){let ut=H.texture.type,bt=p.has(ut),dt=St.getClearColor(),vt=St.getClearAlpha(),Pt=dt.r,Ot=dt.g,qt=dt.b;bt?(y[0]=Pt,y[1]=Ot,y[2]=qt,y[3]=vt,z.clearBufferuiv(z.COLOR,0,y)):(E[0]=Pt,E[1]=Ot,E[2]=qt,E[3]=vt,z.clearBufferiv(z.COLOR,0,E))}else X|=z.COLOR_BUFFER_BIT}O&&(X|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(X|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&z.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),F=T},this.dispose=function(){e.removeEventListener("webglcontextlost",kt,!1),e.removeEventListener("webglcontextrestored",Rt,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),P!==null&&P.dispose(),St.dispose(),ht.dispose(),$.dispose(),Bt.dispose(),Nt.dispose(),R.dispose(),tt.dispose(),W.dispose(),ft.dispose(),mt.dispose(),Q.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Tc),nt.removeEventListener("sessionend",Ec),Ei.stop()};function kt(T){T.preventDefault(),Yl("WebGLRenderer: Context Lost."),I=!0}function Rt(){Yl("WebGLRenderer: Context Restored."),I=!1;let T=we.autoReset,O=lt.enabled,Z=lt.autoUpdate,X=lt.needsUpdate,q=lt.type;Dt(),we.autoReset=T,lt.enabled=O,lt.autoUpdate=Z,lt.needsUpdate=X,lt.type=q}function gt(T){Ut("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ht(T){let O=T.target;O.removeEventListener("dispose",Ht),ye(O)}function ye(T){Sn(T),Nt.remove(T)}function Sn(T){let O=Nt.get(T).programs;O!==void 0&&(O.forEach(function(Z){Q.releaseProgram(Z)}),(T.isShaderMaterial||T.isNodeMaterial)&&Q.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,Z,X,q,ut){O===null&&(O=je);let bt=q.isMesh&&q.matrixWorld.determinantAffine()<0,dt=$u(T,O,Z,X,q);ct.setMaterial(X,bt);let vt=Z.index,Pt=1;if(X.wireframe===!0){if(vt=W.getWireframeAttribute(Z),vt===void 0)return;Pt=2}let Ot=Z.drawRange,qt=Z.attributes.position,At=Ot.start*Pt,Gt=(Ot.start+Ot.count)*Pt;ut!==null&&(At=Math.max(At,ut.start*Pt),Gt=Math.min(Gt,(ut.start+ut.count)*Pt)),vt!==null?(At=Math.max(At,0),Gt=Math.min(Gt,vt.count)):qt!=null&&(At=Math.max(At,0),Gt=Math.min(Gt,qt.count));let ve=Gt-At;if(ve<0||ve===1/0)return;ft.setup(q,X,dt,Z,vt);let ce,ae=J;if(vt!==null&&(ce=w.get(vt),ae=et,ae.setIndex(ce)),q.isMesh)X.wireframe===!0?(ct.setLineWidth(X.wireframeLinewidth*pn()),ae.setMode(z.LINES)):ae.setMode(z.TRIANGLES);else if(q.isLine){let Be=X.linewidth;Be===void 0&&(Be=1),ct.setLineWidth(Be*pn()),q.isLineSegments?ae.setMode(z.LINES):q.isLineLoop?ae.setMode(z.LINE_LOOP):ae.setMode(z.LINE_STRIP)}else q.isPoints?ae.setMode(z.POINTS):q.isSprite&&ae.setMode(z.TRIANGLES);if(q.isBatchedMesh)if(me.get("WEBGL_multi_draw"))ae.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let Be=q._multiDrawStarts,wt=q._multiDrawCounts,qe=q._multiDrawCount,te=vt?w.get(vt).bytesPerElement:1,Ai=Nt.get(X).currentProgram.getUniforms();for(let ze=0;ze<qe;ze++)Ai.setValue(z,"_gl_DrawID",ze),ae.render(Be[ze]/te,wt[ze])}else if(q.isInstancedMesh)ae.renderInstances(At,ve,q.count);else if(Z.isInstancedBufferGeometry){let Be=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,wt=Math.min(Z.instanceCount,Be);ae.renderInstances(At,ve,wt)}else ae.render(At,ve)};function wc(T,O,Z,X){F!==null&&T.isNodeMaterial&&F.setObject(X,T),xe===!0&&K.setState(T,Z,!1),T.transparent===!0&&T.side===We&&T.forceSinglePass===!1?(T.side=Je,T.needsUpdate=!0,Ps(T,O,X),T.side=Si,T.needsUpdate=!0,Ps(T,O,X),T.side=We):Ps(T,O,X)}this.compile=function(T,O,Z=null){Z===null&&(Z=T),F!==null&&F.renderStart(T,O,Z),S=$.get(Z),S.init(O),_.push(S),Z.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(S.pushLight(q),q.castShadow&&S.pushShadow(q))}),T!==Z&&T.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(S.pushLight(q),q.castShadow&&S.pushShadow(q))}),S.setupLights(),F!==null&&F.updateLights(S.state.lightsArray),dn=this.localClippingEnabled,xe=K.init(this.clippingPlanes,dn),xe===!0&&K.setGlobalState(this.clippingPlanes,O),F!==null&&lt.render(S.state.shadowsArray,Z,O);let X=new Set;return T.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let ut=q.material;if(ut)if(Array.isArray(ut))for(let bt=0;bt<ut.length;bt++){let dt=ut[bt];wc(dt,Z,O,q),X.add(dt)}else wc(ut,Z,O,q),X.add(ut)}),S=_.pop(),F!==null&&F.renderEnd(),X},this.compileAsync=function(T,O,Z=null){let X=this.compile(T,O,Z);return new Promise(q=>{function ut(){if(X.forEach(function(bt){let vt=Nt.get(bt).currentProgram;(vt===void 0||vt.isReady())&&X.delete(bt)}),X.size===0){q(T);return}setTimeout(ut,10)}me.get("KHR_parallel_shader_compile")!==null?ut():setTimeout(ut,10)})};let qo=null;function Zu(T){qo&&qo(T)}function Tc(){Ei.stop()}function Ec(){Ei.start()}let Ei=new pu;Ei.setAnimationLoop(Zu),typeof self<"u"&&Ei.setContext(self),this.setAnimationLoop=function(T){qo=T,nt.setAnimationLoop(T),T===null?Ei.stop():Ei.start()},nt.addEventListener("sessionstart",Tc),nt.addEventListener("sessionend",Ec),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){Ut("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;F!==null&&F.renderStart(T,O);let Z=nt.enabled===!0&&nt.isPresenting===!0,X=P!==null&&(H===null||Z)&&P.begin(A,H);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(O),O=nt.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,O,H),S=$.get(T,_.length),S.init(O),S.state.textureUnits=Bt.getTextureUnits(),_.push(S),pe.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?De.setFromArrayCamera(O):Xt.setFromProjectionMatrix(pe,xn,O.reversedDepth),dn=this.localClippingEnabled,xe=K.init(this.clippingPlanes,dn),b=ht.get(T,x.length),b.init(),x.push(b),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let bt=A.xr.getDepthSensingMesh();bt!==null&&Yo(bt,O,-1/0,A.sortObjects)}Yo(T,O,0,A.sortObjects),b.finish(),F!==null&&F.updateLights(S.state.lightsArray),A.sortObjects===!0&&b.sort(It,ne),fn=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,fn&&St.addToRenderList(b,T),this.info.autoReset===!0&&this.info.reset(),xe===!0&&K.beginShadows();let q=S.state.shadowsArray;if(lt.render(q,T,O),xe===!0&&K.endShadows(),(X&&P.hasRenderPass())===!1){let bt=b.opaque,dt=b.transmissive;if(S.setupLights(),O.isArrayCamera){let vt=O.cameras;if(dt.length>0)for(let Pt=0,Ot=vt.length;Pt<Ot;Pt++){let qt=vt[Pt];Rc(bt,dt,T,qt)}fn&&St.render(T);for(let Pt=0,Ot=vt.length;Pt<Ot;Pt++){let qt=vt[Pt];Ac(b,T,qt,qt.viewport)}}else dt.length>0&&Rc(bt,dt,T,O),fn&&St.render(T),Ac(b,T,O)}H!==null&&U===0&&(Bt.updateMultisampleRenderTarget(H),Bt.updateRenderTargetMipmap(H)),X&&P.end(A),T.isScene===!0&&T.onAfterRender(A,T,O),ft.resetDefaultState(),V=-1,G=null,_.pop(),_.length>0?(S=_[_.length-1],Bt.setTextureUnits(S.state.textureUnits),xe===!0&&K.setGlobalState(A.clippingPlanes,S.state.camera)):S=null,x.pop(),x.length>0?b=x[x.length-1]:b=null,F!==null&&F.renderEnd()};function Yo(T,O,Z,X){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)Z=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)S.pushLight(T),T.castShadow&&S.pushShadow(T);else if(T.isSprite){let bt=O.isArrayCamera?De:Xt;if(!T.frustumCulled||T.intersectsFrustum(bt)){X&&Ue.setFromMatrixPosition(T.matrixWorld).applyMatrix4(pe);let dt=tt.update(T),vt=T.material;vt.visible&&b.push(T,dt,vt,Z,Ue.z,null,O)}}else if(T.isMesh||T.isLine||T.isPoints){let bt=O.isArrayCamera?De:Xt;if(!T.frustumCulled||T.intersectsFrustum(bt)){let dt=tt.update(T),vt=T.material;if(X&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Ue.copy(T.boundingSphere.center)):(dt.boundingSphere===null&&dt.computeBoundingSphere(),Ue.copy(dt.boundingSphere.center)),Ue.applyMatrix4(T.matrixWorld).applyMatrix4(pe)),Array.isArray(vt)){let Pt=dt.groups;for(let Ot=0,qt=Pt.length;Ot<qt;Ot++){let At=Pt[Ot],Gt=vt[At.materialIndex];Gt&&Gt.visible&&b.push(T,dt,Gt,Z,Ue.z,At,O)}}else vt.visible&&b.push(T,dt,vt,Z,Ue.z,null,O)}}}let ut=T.children;for(let bt=0,dt=ut.length;bt<dt;bt++)Yo(ut[bt],O,Z,X)}function Ac(T,O,Z,X){let{opaque:q,transmissive:ut,transparent:bt}=T;S.setupLightsView(Z),xe===!0&&K.setGlobalState(A.clippingPlanes,Z),X&&ct.viewport(j.copy(X)),q.length>0&&wr(q,O,Z),ut.length>0&&wr(ut,O,Z),bt.length>0&&wr(bt,O,Z),ct.buffers.depth.setTest(!0),ct.buffers.depth.setMask(!0),ct.buffers.color.setMask(!0),ct.setPolygonOffset(!1)}function Rc(T,O,Z,X){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[X.id]===void 0){let At=me.has("EXT_color_buffer_half_float")||me.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[X.id]=new Ne(1,1,{generateMipmaps:!0,type:At?an:$e,minFilter:rn,samples:Math.max(4,ge.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Yt.workingColorSpace})}let ut=S.state.transmissionRenderTarget[X.id],bt=X.viewport||j;ut.setSize(bt.z*A.transmissionResolutionScale,bt.w*A.transmissionResolutionScale);let dt=A.getRenderTarget(),vt=A.getActiveCubeFace(),Pt=A.getActiveMipmapLevel();A.setRenderTarget(ut),A.getClearColor(Y),at=A.getClearAlpha(),at<1&&A.setClearColor(16777215,.5),A.clear(),fn&&St.render(Z);let Ot=A.toneMapping;A.toneMapping=Xn;let qt=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),S.setupLightsView(X),xe===!0&&K.setGlobalState(A.clippingPlanes,X),wr(T,Z,X),Bt.updateMultisampleRenderTarget(ut),Bt.updateRenderTargetMipmap(ut),me.has("WEBGL_multisampled_render_to_texture")===!1){let At=!1;for(let Gt=0,ve=O.length;Gt<ve;Gt++){let ce=O[Gt],{object:ae,geometry:Be,material:wt,group:qe}=ce;if(wt.side===We&&ae.layers.test(X.layers)){let te=wt.side;wt.side=Je,wt.needsUpdate=!0,Cc(ae,Z,X,Be,wt,qe),wt.side=te,wt.needsUpdate=!0,At=!0}}At===!0&&(Bt.updateMultisampleRenderTarget(ut),Bt.updateRenderTargetMipmap(ut))}A.setRenderTarget(dt,vt,Pt),A.setClearColor(Y,at),qt!==void 0&&(X.viewport=qt),A.toneMapping=Ot}function wr(T,O,Z){let X=O.isScene===!0?O.overrideMaterial:null;for(let q=0,ut=T.length;q<ut;q++){let bt=T[q],{object:dt,geometry:vt,group:Pt}=bt,Ot=bt.material;Ot.allowOverride===!0&&X!==null&&(Ot=X),dt.layers.test(Z.layers)&&Cc(dt,O,Z,vt,Ot,Pt)}}function Cc(T,O,Z,X,q,ut){F!==null&&q.isNodeMaterial&&F.setObject(T,q),T.onBeforeRender(A,O,Z,X,q,ut),T.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),q.onBeforeRender(A,O,Z,X,T,ut),q.transparent===!0&&q.side===We&&q.forceSinglePass===!1?(q.side=Je,q.needsUpdate=!0,A.renderBufferDirect(Z,O,X,q,T,ut),q.side=Si,q.needsUpdate=!0,A.renderBufferDirect(Z,O,X,q,T,ut),q.side=We):A.renderBufferDirect(Z,O,X,q,T,ut),T.onAfterRender(A,O,Z,X,q,ut)}function Pc(T){let O=0;for(let Z of T)Z.texture!==null&&O++;return O}function Ps(T,O,Z){O.isScene!==!0&&(O=je);let X=Nt.get(T),q=S.state.lights,ut=S.state.shadowsArray,bt=q.state.version,dt=Q.getParameters(T,q.state,ut,O,Z,S.state.lightProbeGridArray),vt=Q.getProgramCacheKey(dt),Pt=X.programs;X.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?O.environment:null,X.fog=O.fog;let Ot=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;X.envMap=R.get(T.envMap||X.environment,Ot),X.envMapRotation=X.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,Pt===void 0&&(T.addEventListener("dispose",Ht),Pt=new Map,X.programs=Pt,X.programVariants=new Map);let qt=Pt.get(vt);if(qt!==void 0){if(X.currentProgram===qt&&X.lightsStateVersion===bt)return Lc(T,dt),qt}else dt.uniforms=Q.getUniforms(T),F!==null&&T.isNodeMaterial&&F.build(T,Z,dt),T.onBeforeCompile(dt,A),qt=Q.acquireProgram(dt,vt),Pt.set(vt,qt),X.uniforms=dt.uniforms;let At=X.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(At.clippingPlanes=K.uniform),Lc(T,dt),X.needsLights=Qu(T),X.lightsStateVersion=bt,X.needsLights&&(At.ambientLightColor.value=q.state.ambient,At.sunLights.value=q.state.sun,At.sunLightShadows.value=q.state.sunShadow,At.directionalLights.value=q.state.directional,At.directionalLightShadows.value=q.state.directionalShadow,At.spotLights.value=q.state.spot,At.spotLightShadows.value=q.state.spotShadow,At.rectAreaLights.value=q.state.rectArea,At.ltc_1.value=q.state.rectAreaLTC1,At.ltc_2.value=q.state.rectAreaLTC2,At.pointLights.value=q.state.point,At.pointLightShadows.value=q.state.pointShadow,At.hemisphereLights.value=q.state.hemi,At.sunShadowMatrix.value=q.state.sunShadowMatrix,At.sunShadowCascade.value=q.state.sunShadowCascade,At.directionalShadowMatrix.value=q.state.directionalShadowMatrix,At.spotLightMatrix.value=q.state.spotLightMatrix,At.spotLightMap.value=q.state.spotLightMap,At.pointShadowMatrix.value=q.state.pointShadowMatrix),X.numLightProbeGrids=Pc(S.state.lightProbeGridArray),X.currentProgram=qt,X.uniformsList=null,qt}function Ju(T,O,Z,X,q){let ut=Nt.get(T),bt=ut.currentProgram.id+","+X+","+q,dt=ut.programVariants.get(bt);return dt===void 0?(dt=Ps(T,O,Z),ut.programVariants.set(bt,dt)):(ut.currentProgram=dt,ut.uniformsList=null,ut.outputColorSpace=X,ut.toneMapping=q),dt}function Ic(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=ys.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function Lc(T,O){let Z=Nt.get(T);Z.outputColorSpace=O.outputColorSpace,Z.batching=O.batching,Z.batchingColor=O.batchingColor,Z.instancing=O.instancing,Z.instancingColor=O.instancingColor,Z.instancingMorph=O.instancingMorph,Z.skinning=O.skinning,Z.morphTargets=O.morphTargets,Z.morphNormals=O.morphNormals,Z.morphColors=O.morphColors,Z.morphTargetsCount=O.morphTargetsCount,Z.numClippingPlanes=O.numClippingPlanes,Z.numIntersection=O.numClipIntersection,Z.vertexAlphas=O.vertexAlphas,Z.vertexTangents=O.vertexTangents,Z.toneMapping=O.toneMapping}function $u(T,O,Z,X,q){O.isScene!==!0&&(O=je),Bt.resetTextureUnits();let ut=O.fog,bt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?O.environment:null,dt=H===null?A.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:Yt.workingColorSpace,vt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Pt=R.get(X.envMap||bt,vt),Ot=X.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,qt=!!Z.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),At=!!Z.morphAttributes.position,Gt=!!Z.morphAttributes.normal,ve=!!Z.morphAttributes.color,ce=Xn;X.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(ce=A.toneMapping);let ae=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Be=ae!==void 0?ae.length:0,wt=Nt.get(X),qe=S.state.lights;if(xe===!0&&(dn===!0||T!==G)){let ue=T===G&&X.id===V;K.setState(X,T,ue)}let te=!1,Ai=!1;X.version===wt.__version?wt.needsLights&&wt.lightsStateVersion!==qe.state.version||q.isBatchedMesh&&wt.batching===!1||!q.isBatchedMesh&&wt.batching===!0||q.isBatchedMesh&&wt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&wt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&wt.instancing===!1||!q.isInstancedMesh&&wt.instancing===!0||q.isSkinnedMesh&&wt.skinning===!1||!q.isSkinnedMesh&&wt.skinning===!0||q.isInstancedMesh&&wt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&wt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&wt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&wt.instancingMorph===!1&&q.morphTexture!==null||wt.envMap!==Pt||X.fog===!0&&wt.fog!==ut||wt.numClippingPlanes!==void 0&&(wt.numClippingPlanes!==K.numPlanes||wt.numIntersection!==K.numIntersection)||wt.vertexAlphas!==Ot||wt.vertexTangents!==qt||wt.morphTargets!==At||wt.morphNormals!==Gt||wt.morphColors!==ve||wt.morphTargetsCount!==Be||wt.numLightProbeGrids!==Pc(S.state.lightProbeGridArray)?te=!0:(wt.outputColorSpace!==dt||wt.toneMapping!==ce)&&(Ai=!0):(te=!0,wt.__version=X.version);let ze=wt.currentProgram;(te===!0||Ai===!0)&&(ze=Ai===!0?Ju(X,O,q,dt,ce):Ps(X,O,q),F&&X.isNodeMaterial&&F.onUpdateProgram(X,ze,wt));let Tr=!1,ui=!1,Ri=!1,$t=ze.getUniforms(),Ie=wt.uniforms;if(ct.useProgram(ze.program)&&(Tr=!0,ui=!0,Ri=!0),X.id!==V&&(V=X.id,ui=!0),Tr||G!==T){ct.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),$t.setValue(z,"projectionMatrix",T.projectionMatrix),$t.setValue(z,"viewMatrix",T.matrixWorldInverse);let Te=$t.map.cameraPosition;Te!==void 0&&Te.setValue(z,Mn.setFromMatrixPosition(T.matrixWorld)),ge.logarithmicDepthBuffer&&$t.setValue(z,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&$t.setValue(z,"isOrthographic",T.isOrthographicCamera===!0),G!==T&&(G=T,ui=!0,Ri=!0)}if(wt.needsLights&&(qe.state.sunShadowMap.length>0&&$t.setValue(z,"sunShadowMap",qe.state.sunShadowMap,Bt),qe.state.directionalShadowMap.length>0&&$t.setValue(z,"directionalShadowMap",qe.state.directionalShadowMap,Bt),qe.state.spotShadowMap.length>0&&$t.setValue(z,"spotShadowMap",qe.state.spotShadowMap,Bt),qe.state.pointShadowMap.length>0&&$t.setValue(z,"pointShadowMap",qe.state.pointShadowMap,Bt)),q.isSkinnedMesh){$t.setOptional(z,q,"bindMatrix"),$t.setOptional(z,q,"bindMatrixInverse");let ue=q.skeleton;ue&&(ue.boneTexture===null&&ue.computeBoneTexture(),$t.setValue(z,"boneTexture",ue.boneTexture,Bt))}q.isBatchedMesh&&($t.setOptional(z,q,"batchingTexture"),$t.setValue(z,"batchingTexture",q._matricesTexture,Bt),$t.setOptional(z,q,"batchingIdTexture"),$t.setValue(z,"batchingIdTexture",q._indirectTexture,Bt),$t.setOptional(z,q,"batchingColorTexture"),q._colorsTexture!==null&&$t.setValue(z,"batchingColorTexture",q._colorsTexture,Bt));let bn=Z.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&L.update(q,Z,ze),(ui||wt.receiveShadow!==q.receiveShadow)&&(wt.receiveShadow=q.receiveShadow,$t.setValue(z,"receiveShadow",q.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&O.environment!==null&&(Ie.envMapIntensity.value=O.environmentIntensity),Ie.dfgLUT!==void 0&&(Ie.dfgLUT.value=zg()),ui){if($t.setValue(z,"toneMappingExposure",A.toneMappingExposure),wt.needsLights&&Ku(Ie,Ri),ut&&X.fog===!0&&ot.refreshFogUniforms(Ie,ut),ot.refreshMaterialUniforms(Ie,X,st,Et,S.state.transmissionRenderTarget[T.id]),wt.needsLights&&wt.numLightProbeGrids>0){let ue=M,Te=0;for(let Dn of S.state.lightProbeGridArray)Dn.texture!==null&&(ue.textures[Te]=Dn.texture,ue.min[Te]=Dn.boundingBox.min,ue.max[Te]=Dn.boundingBox.max,ue.resolution[Te]=Dn.resolution,ue.intensity[Te]=Dn.intensity,Te++);for(let Dn in ue)ue[Dn].length=Te;Ie.probesSH.value=ue.textures,Ie.probesMin.value=ue.min,Ie.probesMax.value=ue.max,Ie.probesResolution.value=ue.resolution,Ie.probesIntensity.value=ue.intensity}ys.upload(z,Ic(wt),Ie,Bt)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(ys.upload(z,Ic(wt),Ie,Bt),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&$t.setValue(z,"center",q.center),$t.setValue(z,"modelViewMatrix",q.modelViewMatrix),$t.setValue(z,"normalMatrix",q.normalMatrix),$t.setValue(z,"modelMatrix",q.matrixWorld),X.uniformsGroups!==void 0){let ue=X.uniformsGroups;for(let Te=0,Dn=ue.length;Te<Dn;Te++){let Dc=ue[Te];mt.update(Dc,ze),mt.bind(Dc,ze)}}return ze}function Ku(T,O){T.ambientLightColor.needsUpdate=O,T.sunLights.needsUpdate=O,T.sunLightShadows.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function Qu(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return H},this.setRenderTargetTextures=function(T,O,Z){let X=Nt.get(T);X.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Nt.get(T.texture).__webglTexture=O,Nt.get(T.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:Z,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,O){let Z=Nt.get(T);Z.__webglFramebuffer=O,Z.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,Z=0){H=T,B=O,U=Z;let X=null,q=!1,ut=!1;if(T){let dt=Nt.get(T);if(dt.__useDefaultFramebuffer!==void 0){ct.bindFramebuffer(z.FRAMEBUFFER,dt.__webglFramebuffer),j.copy(T.viewport),it.copy(T.scissor),Tt=T.scissorTest,ct.viewport(j),ct.scissor(it),ct.setScissorTest(Tt),V=-1;return}else if(dt.__webglFramebuffer===void 0)Bt.setupRenderTarget(T);else if(dt.__hasExternalTextures)Bt.rebindTextures(T,Nt.get(T.texture).__webglTexture,Nt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Ot=T.depthTexture;if(dt.__boundDepthTexture!==Ot){if(Ot!==null&&Nt.has(Ot)&&(T.width!==Ot.image.width||T.height!==Ot.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Bt.setupDepthRenderbuffer(T)}}let vt=T.texture;(vt.isData3DTexture||vt.isDataArrayTexture||vt.isCompressedArrayTexture)&&(ut=!0);let Pt=Nt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Pt[O])?X=Pt[O][Z]:X=Pt[O],q=!0):T.samples>0&&Bt.useMultisampledRTT(T)===!1?X=Nt.get(T).__webglMultisampledFramebuffer:Array.isArray(Pt)?X=Pt[Z]:X=Pt,j.copy(T.viewport),it.copy(T.scissor),Tt=T.scissorTest}else j.copy(Ct).multiplyScalar(st).round(),it.copy(Jt).multiplyScalar(st).round(),Tt=ie;if(Z!==0&&(X=N),ct.bindFramebuffer(z.FRAMEBUFFER,X)&&ct.drawBuffers(T,X),ct.viewport(j),ct.scissor(it),ct.setScissorTest(Tt),q){let dt=Nt.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+O,dt.__webglTexture,Z)}else if(ut){let dt=O;for(let vt=0;vt<T.textures.length;vt++){let Pt=Nt.get(T.textures[vt]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+vt,Pt.__webglTexture,Z,dt)}}else if(T!==null&&Z!==0){let dt=Nt.get(T.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,dt.__webglTexture,Z)}V=-1};function Nc(T){let O=Nt.get(T);return(O.__readFormat!==T.format||O.__readType!==T.type)&&(O.__readFormat=T.format,O.__readType=T.type,O.__formatReadable=ge.textureFormatReadable(T.format),O.__typeReadable=ge.textureTypeReadable(T.type)),O}this.readRenderTargetPixels=function(T,O,Z,X,q,ut,bt,dt=0){if(!(T&&T.isWebGLRenderTarget)){Ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let vt=Nt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&bt!==void 0&&(vt=vt[bt]),Array.isArray(vt)&&(vt=vt[0]),vt){let Pt=ct.getBoundFramebuffer(z.READ_FRAMEBUFFER);ct.bindFramebuffer(z.READ_FRAMEBUFFER,vt);try{let Ot=T.textures[dt],qt=Ot.format,At=Ot.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+dt);let Gt=Nc(Ot);if(Gt.__formatReadable===!1){Ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Gt.__typeReadable===!1){Ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-X&&Z>=0&&Z<=T.height-q&&z.readPixels(O,Z,X,q,rt.convert(qt),rt.convert(At),ut)}finally{ct.bindFramebuffer(z.READ_FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(T,O,Z,X,q,ut,bt,dt=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let vt=Nt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&bt!==void 0&&(vt=vt[bt]),Array.isArray(vt)&&(vt=vt[0]),vt)if(O>=0&&O<=T.width-X&&Z>=0&&Z<=T.height-q){let Pt=ct.getBoundFramebuffer(z.READ_FRAMEBUFFER);ct.bindFramebuffer(z.READ_FRAMEBUFFER,vt);let Ot=T.textures[dt],qt=Ot.format,At=Ot.type;T.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+dt);let Gt=Nc(Ot);if(Gt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Gt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ve=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,ve),z.bufferData(z.PIXEL_PACK_BUFFER,ut.byteLength,z.STREAM_READ),z.readPixels(O,Z,X,q,rt.convert(qt),rt.convert(At),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),ct.bindFramebuffer(z.READ_FRAMEBUFFER,Pt);let ce=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await zh(z,ce,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,ve),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,ut),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(ve),z.deleteSync(ce),ut}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,O=null,Z=0){let X=Math.pow(2,-Z),q=Math.floor(T.image.width*X),ut=Math.floor(T.image.height*X),bt=O!==null?O.x:0,dt=O!==null?O.y:0;Bt.setTexture2D(T,0),ct.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,Z,0,0,bt,dt,q,ut),ct.unbindTexture()},this.copyTextureToTexture=function(T,O,Z=null,X=null,q=0,ut=0){let bt,dt,vt,Pt,Ot,qt,At,Gt,ve,ce=T.isCompressedTexture?T.mipmaps[ut]:T.image;if(Z!==null)bt=Z.max.x-Z.min.x,dt=Z.max.y-Z.min.y,vt=Z.isBox3?Z.max.z-Z.min.z:1,Pt=Z.min.x,Ot=Z.min.y,qt=Z.isBox3?Z.min.z:0;else{let $t=Math.pow(2,-q);bt=Math.floor(T.width*$t),dt=Math.floor(T.height*$t),T.isDataArrayTexture?vt=ce.depth:T.isData3DTexture?vt=Math.floor(ce.depth*$t):vt=1,Pt=0,Ot=0,qt=0}X!==null?(At=X.x,Gt=X.y,ve=X.z):(At=0,Gt=0,ve=0);let ae=rt.convert(O.format),Be=rt.convert(O.type),wt;O.isData3DTexture?(Bt.setTexture3D(O,0),wt=z.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Bt.setTexture2DArray(O,0),wt=z.TEXTURE_2D_ARRAY):(Bt.setTexture2D(O,0),wt=z.TEXTURE_2D),ct.activeTexture(z.TEXTURE0),ct.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,O.flipY),ct.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ct.pixelStorei(z.UNPACK_ALIGNMENT,O.unpackAlignment);let qe=ct.getParameter(z.UNPACK_ROW_LENGTH),te=ct.getParameter(z.UNPACK_IMAGE_HEIGHT),Ai=ct.getParameter(z.UNPACK_SKIP_PIXELS),ze=ct.getParameter(z.UNPACK_SKIP_ROWS),Tr=ct.getParameter(z.UNPACK_SKIP_IMAGES);ct.pixelStorei(z.UNPACK_ROW_LENGTH,ce.width),ct.pixelStorei(z.UNPACK_IMAGE_HEIGHT,ce.height),ct.pixelStorei(z.UNPACK_SKIP_PIXELS,Pt),ct.pixelStorei(z.UNPACK_SKIP_ROWS,Ot),ct.pixelStorei(z.UNPACK_SKIP_IMAGES,qt);let ui=T.isDataArrayTexture||T.isData3DTexture,Ri=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let $t=Nt.get(T),Ie=Nt.get(O),bn=Nt.get($t.__renderTarget),ue=Nt.get(Ie.__renderTarget);ct.bindFramebuffer(z.READ_FRAMEBUFFER,bn.__webglFramebuffer),ct.bindFramebuffer(z.DRAW_FRAMEBUFFER,ue.__webglFramebuffer);for(let Te=0;Te<vt;Te++)ui&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Nt.get(T).__webglTexture,q,qt+Te),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Nt.get(O).__webglTexture,ut,ve+Te)),z.blitFramebuffer(Pt,Ot,Pt+bt,Ot+dt,At,Gt,At+bt,Gt+dt,z.DEPTH_BUFFER_BIT,z.NEAREST);ct.bindFramebuffer(z.READ_FRAMEBUFFER,null),ct.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(q!==0||T.isRenderTargetTexture||Nt.has(T)){let $t=Nt.get(T),Ie=Nt.get(O);ct.bindFramebuffer(z.READ_FRAMEBUFFER,D),ct.bindFramebuffer(z.DRAW_FRAMEBUFFER,C);for(let bn=0;bn<vt;bn++)ui?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,$t.__webglTexture,q,qt+bn):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,$t.__webglTexture,q),Ri?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Ie.__webglTexture,ut,ve+bn):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Ie.__webglTexture,ut),q!==0?z.blitFramebuffer(Pt,Ot,Pt+bt,Ot+dt,At,Gt,At+bt,Gt+dt,z.COLOR_BUFFER_BIT,z.NEAREST):Ri?z.copyTexSubImage3D(wt,ut,At,Gt,ve+bn,Pt,Ot,bt,dt):z.copyTexSubImage2D(wt,ut,At,Gt,Pt,Ot,bt,dt);ct.bindFramebuffer(z.READ_FRAMEBUFFER,null),ct.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Ri?T.isDataTexture||T.isData3DTexture?z.texSubImage3D(wt,ut,At,Gt,ve,bt,dt,vt,ae,Be,ce.data):O.isCompressedArrayTexture?z.compressedTexSubImage3D(wt,ut,At,Gt,ve,ce.width,ce.height,vt,ae,ce.data):z.texSubImage3D(wt,ut,At,Gt,ve,bt,dt,vt,ae,Be,ce):T.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,ut,At,Gt,bt,dt,ae,Be,ce.data):T.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,ut,At,Gt,ce.width,ce.height,ae,ce.data):z.texSubImage2D(z.TEXTURE_2D,ut,At,Gt,bt,dt,ae,Be,ce);ct.pixelStorei(z.UNPACK_ROW_LENGTH,qe),ct.pixelStorei(z.UNPACK_IMAGE_HEIGHT,te),ct.pixelStorei(z.UNPACK_SKIP_PIXELS,Ai),ct.pixelStorei(z.UNPACK_SKIP_ROWS,ze),ct.pixelStorei(z.UNPACK_SKIP_IMAGES,Tr),ut===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&z.generateMipmap(wt),ct.unbindTexture()},this.initRenderTarget=function(T){Nt.get(T).__webglFramebuffer===void 0&&Bt.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Bt.setTextureCube(T,0):T.isData3DTexture?Bt.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Bt.setTexture2DArray(T,0):Bt.setTexture2D(T,0),ct.unbindTexture()},this.resetState=function(){B=0,U=0,H=null,ct.reset(),ft.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Yt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Yt._getUnpackColorSpace()}};var re=`
precision highp float;
precision highp int;
precision highp sampler2D;
`,bs=`
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
`,Tu=`
${re}
in vec3 position;
out vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }
`;var _t=Math.PI*2,Qt=(i,t=0,e=1)=>i<t?t:i>e?e:i,yt=(i,t,e)=>i+(t-i)*e,Mt=(i,t,e)=>{let n=Qt((e-i)/(t-i));return n*n*(3-2*n)},dr=(i,t,e)=>{let n=Qt((e-i)/(t-i));return n*n*n*(n*(6*n-15)+10)};function be(i){let t=i>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function he(i){let t=0;for(;t===0;)t=i();return Math.sqrt(-2*Math.log(t))*Math.cos(_t*i())}function le(i){let t=i.length;return e=>{if(e<=i[0][0])return i[0][1];if(e>=i[t-1][0])return i[t-1][1];let n=0;for(;e>i[n+1][0];)n++;let s=i[Math.max(0,n-1)],r=i[n],a=i[n+1],o=i[Math.min(t-1,n+2)],l=a[0]-r[0],c=(e-r[0])/l,h=n===0?(a[1]-r[1])/l:(a[1]-s[1])/(a[0]-s[0]),d=n+2>=t?(a[1]-r[1])/l:(o[1]-r[1])/(o[0]-r[0]),u=c*c,f=u*c;return(2*f-3*u+1)*r[1]+(f-2*u+c)*l*h+(-2*f+3*u)*a[1]+(f-u)*l*d}}function kg(i,t,e){let n=be(e),s=new Float32Array(t*t),r=new Float32Array(t*t);for(let l=0;l<s.length;l++){let c=n()*_t;s[l]=Math.cos(c),r[l]=Math.sin(c)}let a=new Float32Array(i*i),o=t/i;for(let l=0;l<i;l++){let c=l*o,h=Math.floor(c),d=c-h,u=(h+1)%t,f=d*d*d*(d*(d*6-15)+10);for(let m=0;m<i;m++){let v=m*o,g=Math.floor(v),p=v-g,y=(g+1)%t,E=p*p*p*(p*(p*6-15)+10),M=h*t+g,b=h*t+y,S=u*t+g,x=u*t+y,_=s[M]*p+r[M]*d,P=s[b]*(p-1)+r[b]*d,A=s[S]*p+r[S]*(d-1),I=s[x]*(p-1)+r[x]*(d-1),F=_+(P-_)*E,N=A+(I-A)*E;a[l*i+m]=F+(N-F)*f}}return a}function fr(i,t,e,n,s=.5,r=a=>a){let a=new Float32Array(i*i),o=1,l=t;for(let d=0;d<e;d++){let u=kg(i,l,n+d*17);for(let f=0;f<a.length;f++)a[f]+=o*r(u[f]);o*=s,l*=2}let c=1/0,h=-1/0;for(let d of a)d<c&&(c=d),d>h&&(h=d);for(let d=0;d<a.length;d++)a[d]=(a[d]-c)/(h-c);return a}function Eu(i=512){let t=fr(i,4,6,11),e=fr(i,16,4,71,.6),n=fr(i,5,5,131,.55,o=>1-Math.abs(o)*2.4),s=be(5),r=new Uint8Array(i*i*4);for(let o=0;o<i*i;o++)r[o*4]=t[o]*255,r[o*4+1]=e[o]*255,r[o*4+2]=n[o]*255,r[o*4+3]=s()*255;let a=new Vn(r,i,i,Oe);return a.wrapS=a.wrapT=Di,a.magFilter=Ee,a.minFilter=rn,a.generateMipmaps=!0,a.needsUpdate=!0,a}function Au(i=1024){let t=document.createElement("canvas");t.width=t.height=i;let e=t.getContext("2d",{willReadFrequently:!0}),n=be(77);e.fillStyle="#000",e.fillRect(0,0,i,i),e.globalCompositeOperation="lighter",e.lineCap="round";let s=(h,d,u,f,m,v,g,p,y)=>{for(let E=0;E<h;E++){let M=n()*i,b=n()*i,S=n()*_t,x=d+(u-d)*n()*n(),_=(n()-.5)*y,P=(n()-.5)*y;e.lineWidth=f+(m-f)*n(),e.strokeStyle=v,e.globalAlpha=g+(p-g)*n();let A=Math.cos(S)*x,I=Math.sin(S)*x;for(let F=-1;F<=1;F++)for(let N=-1;N<=1;N++){let D=M+F*i,C=b+N*i;D<-x||D>i+x||C<-x||C>i+x||(e.beginPath(),e.moveTo(D,C),e.bezierCurveTo(D+A*.33-I*_,C+I*.33+A*_,D+A*.66+I*P,C+I*.66-A*P,D+A,C+I),e.stroke())}}};s(420,30,120,.7,1.8,"#f00",.08,.3,.55),s(2600,10,44,.5,1.3,"#f00",.1,.3,.7),s(300,40,150,.7,2.2,"#0f0",.1,.36,.5),s(3200,10,52,.5,1.4,"#0f0",.1,.36,.7);let r=e.getImageData(0,0,i,i),a=r.data,o=fr(i,64,3,311,.8),l=fr(i,6,4,411,.6);for(let h=0;h<i*i;h++){let d=h/i|0,u=.5+.5*Math.sin(d/i*_t*128);a[h*4+2]=255*(o[h]*.55+l[h]*.33+u*.07+n()*.05),a[h*4+3]=255}let c=new Vn(new Uint8Array(a.buffer),i,i,Oe);return c.wrapS=c.wrapT=Di,c.magFilter=Ee,c.minFilter=rn,c.generateMipmaps=!0,c.needsUpdate=!0,c}function Ru(i=64){let e=i*4,n=new Uint8Array(e*e*4),s=be(909);for(let a=0;a<16;a++){let o=[],l=(f,m,v,g)=>{let p=[];for(let y=0;y<6;y++)p.push([g*(s()-.5)*2/(y*.7+1),s()*_t]);o.push({cx:f,cy:m,rad:v,h:p})};if(a<8)l(0,0,.66,.06+.035*a);else if(a<12){l(.05,0,.5,.16);for(let f=0;f<a-6;f++){let m=s()*_t,v=.62+.22*s();l(Math.cos(m)*v,Math.sin(m)*v,.05+.08*s(),.1)}}else a<14&&(l(.28,0,.4,.14),l(-.08,0,.26,.1),l(-.38,0,.14,.1),l(-.62,0,.07,.05));let c=a%4*i,h=(a/4|0)*i,d=s()*9,u=s()*9;for(let f=0;f<i;f++)for(let m=0;m<i;m++){let v=((m+.5)/i*2-1)*1.12,g=((f+.5)/i*2-1)*1.12,p=-1;for(let S of o){let x=v-S.cx,_=g-S.cy,P=Math.atan2(_,x),A=S.rad;for(let I=0;I<6;I++)A+=S.rad*S.h[I][0]*Math.cos((I+2)*P+S.h[I][1]);p=Math.max(p,A-Math.hypot(x,_))}if(a===14){let S=Math.atan2(g,v),x=Math.hypot(v,g),_=Math.abs((S/(_t/8)%1+1.5)%1-.5)*(_t/8),P=Math.round((S+_t)/(_t/8))%2===0,A=P?.96:.56;p=Math.max(.25-x,(1-x/A)*(P?.085:.06)+.012-Math.sin(_)*x)}a===15&&(p=.7-Math.hypot(v,g));let E=Math.max(0,Math.min(1,p/(a===15?.7:.045)+.5)),M=.5+.25*Math.sin(v*7+d)*Math.cos(g*6+u)+.25*Math.sin((v+g)*11+u),b=((h+f)*e+c+m)*4;n[b]=E*255,n[b+1]=M*255,n[b+2]=0,n[b+3]=255}}let r=new Vn(n,e,e,Oe);return r.magFilter=Ee,r.minFilter=rn,r.generateMipmaps=!0,r.needsUpdate=!0,r}var pr=new Ge;pr.setAttribute("position",new se(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));function yo(i,t,e={}){return new _e({glslVersion:Se,vertexShader:Tu,fragmentShader:re+i,uniforms:t,depthTest:!1,depthWrite:!1,...e})}var Hg=`
uniform sampler2D tColor, tInfo, tNoise, tPaper;
uniform vec2 uRes;
uniform float uPxM, uLine, uBoil, uWobble, uInkAmt;
uniform vec3 uInk;
in vec2 vUv;
out vec4 o;
const int K = 12;
const vec2 TAP[12] = vec2[12](
  vec2(1.,0.), vec2(-1.,0.), vec2(.5,.866), vec2(-.5,-.866), vec2(-.5,.866), vec2(.5,-.866),
  vec2(.5,.289), vec2(-.5,-.289), vec2(0.,.577), vec2(0.,-.577), vec2(-.5,.289), vec2(.5,-.289));
vec3 nrm(vec2 e){ return vec3(e, sqrt(max(0., 1. - dot(e, e)))); }
void main(){
  vec2 px = 1. / uRes;
  float k = uRes.y / 1080.;
  vec2 q = gl_FragCoord.xy / uRes.y;
  vec4 w = texture(tNoise, q * 1.9 + uBoil);
  vec4 w2 = texture(tNoise, q * .63 + uBoil * 1.7);
  vec2 uv = vUv + ((w.rg - .5) * 1.0 + (w2.rg - .5) * 1.2) * px * uWobble * k;
  vec4 c = texture(tColor, uv);
  vec4 a = texture(tInfo, uv);
  // \uAC00\uC7A5 \uAC00\uAE4C\uC6B4 \uBB3C\uCCB4\uC758 \uAC70\uB9AC\uB85C \uBD93 \uAD75\uAE30\uB97C \uC815\uD55C\uB2E4
  float za = a.a, near = za, who = a.b;
  float R0 = 4.2 * k;
  for (int i = 0; i < 4; i++) { vec4 d = texture(tInfo, uv + TAP[i + 2] * px * R0); if (d.a < near) { near = d.a; who = d.b; } }
  float thin = step(299.5, who);                          // 300\uBC88\uBD80\uD130\uB294 \uAC00\uB294 \uC120\uC73C\uB85C \uADF8\uB9B4 \uBB3C\uCCB4(\uB760, \uAE43)
  float press = .55 + .95 * smoothstep(.25, .75, mix(w2.b, w.r, .45));
  float wid = clamp(uLine * uPxM / near * mix(1., .46, thin), 0., 4.6 * k) * press;
  if (wid > .28) {
    float ida = floor(a.b), nwa = fract(a.b);
    vec3 na = nrm(a.rg);
    float qa = 1. / za;
    float sum = 0., soft = 0.; vec2 dir = vec2(0.);
    float R = max(wid, .8);
    for (int i = 0; i < K; i += 2) {
      vec2 off = TAP[i] * R;
      vec4 b = texture(tInfo, uv + off * px), d = texture(tInfo, uv - off * px);
      float zb = b.a, zd = d.a;
      float eb = step(.5, abs(floor(b.b) - ida)), ed = step(.5, abs(floor(d.b) - ida));
      float cz = abs(1. / zb + 1. / zd - 2. * qa) * za;
      float ez = smoothstep(.035, .09, cz);
      eb = max(eb, ez * step(za, zb)); ed = max(ed, ez * step(za, zd));
      float n1 = (1. - eb) * smoothstep(.16, .62, 1. - dot(na, nrm(b.rg))) * nwa;
      float n2 = (1. - ed) * smoothstep(.16, .62, 1. - dot(na, nrm(d.rg))) * nwa;
      sum += eb + ed; soft += n1 + n2;
      dir += off * (eb * sign(zb - za) - ed * sign(zd - za));
    }
    sum /= float(K); soft /= float(K);
    float side = length(dir) > .001 ? dot(normalize(dir), vec2(.5, -.866)) : 0.;
    float lo = .20 - .09 * side;
    float line = smoothstep(lo, lo + .20, sum);
    line = max(line, smoothstep(.16, .5, soft) * .72);
    line *= smoothstep(.28, .95, wid / k);
    // \uB9C8\uB978 \uBD93: \uC885\uC774\uACB0 \uC0AC\uC774\uB85C \uBA39\uC774 \uB04A\uAE34\uB2E4
    float dry = texture(tPaper, q * 1.05).b;
    line *= mix(1., smoothstep(.30, .56, dry + (press - .7) * .35), .42);
    c.rgb = mix(c.rgb, uInk, line * uInkAmt);
    c.a *= 1. - line;
  }
  o = c;
}`,Vg=`
uniform sampler2D tA, tB, tNoise;
uniform float uMix, uFirst;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 o;
vec3 src(vec2 uv){
  vec4 a = texture(tA, uv);
  if (uFirst < .5) return a.rgb;
  vec3 c = a.rgb * min(a.a, 1.5);
  if (uMix > 0.) { vec4 b = texture(tB, uv); c = mix(c, b.rgb * min(b.a, 1.5), uMix); }
  return c;
}
void main(){
  vec3 s = src(vUv) * 4.;
  s += src(vUv + uTexel * vec2(1., 1.)); s += src(vUv + uTexel * vec2(-1., 1.));
  s += src(vUv + uTexel * vec2(1., -1.)); s += src(vUv + uTexel * vec2(-1., -1.));
  o = vec4(s / 8., 1.);
}`,Gg=`
uniform sampler2D tA;
uniform vec2 uTexel;
uniform float uGain;
in vec2 vUv;
out vec4 o;
void main(){
  vec3 s = vec3(0.);
  s += texture(tA, vUv + uTexel * vec2(-2., 0.)).rgb + texture(tA, vUv + uTexel * vec2(2., 0.)).rgb;
  s += texture(tA, vUv + uTexel * vec2(0., -2.)).rgb + texture(tA, vUv + uTexel * vec2(0., 2.)).rgb;
  s += 2. * (texture(tA, vUv + uTexel * vec2(1., 1.)).rgb + texture(tA, vUv + uTexel * vec2(-1., 1.)).rgb
           + texture(tA, vUv + uTexel * vec2(1., -1.)).rgb + texture(tA, vUv + uTexel * vec2(-1., -1.)).rgb);
  o = vec4(s / 12. * uGain, 1.);
}`,Wg=`
uniform sampler2D tA, tB, tBloom, tNoise, tPaper;
uniform vec2 uRes, uSrc;
uniform float uMix, uTime, uBloom;
in vec2 vUv;
out vec4 o;
${bs}
float mixAt(vec2 q){
  if (uMix <= 0.) return 0.;
  if (uMix >= 1.) return 1.;
  // \uC816\uC740 \uC885\uC774\uC5D0 \uBA39\uC774 \uC2A4\uBBF8\uB4EF \uACB9\uCCD0\uC9C0\uB294 \uB514\uC878\uBE0C. \uD55C\uAC00\uC6B4\uB370\uC5D0\uC11C \uC815\uD655\uD788 \uBC18\uBC18\uC774 \uB41C\uB2E4.
  float n = texture(tNoise, q * .55).r * .6 + texture(tNoise, q * 1.6).b * .4;
  n = clamp((n - .5) * 1.5 + .5, 0., 1.);
  float m = smoothstep(0., 1., clamp((uMix - n * .45) / .55, 0., 1.));
  return mix(uMix, m, .5);
}
vec3 pic(vec2 uv, float m){
  vec3 c = texture(tA, uv).rgb;
  if (m > 0.) c = mix(c, texture(tB, uv).rgb, m);
  return c;
}
float luma(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
  vec2 q = gl_FragCoord.xy / uRes.y;
  float m = mixAt(q);
  vec2 px = 1. / uSrc;
  // \uAC00\uC7A5\uC790\uB9AC \uACC4\uB2E8\uC744 \uB20C\uB7EC \uC8FC\uB294 \uAC00\uBCBC\uC6B4 FXAA
  vec3 c = pic(vUv, m);
  float lM = luma(c);
  float lNW = luma(pic(vUv + px * vec2(-.75, .75), m)), lNE = luma(pic(vUv + px * vec2(.75, .75), m));
  float lSW = luma(pic(vUv + px * vec2(-.75, -.75), m)), lSE = luma(pic(vUv + px * vec2(.75, -.75), m));
  float lo = min(lM, min(min(lNW, lNE), min(lSW, lSE))), hi = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (hi - lo > max(.035, hi * .12)) {
    vec2 d = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
    float r = 1. / (min(abs(d.x), abs(d.y)) + max((lNW + lNE + lSW + lSE) * .03, .008));
    d = clamp(d * r, -6., 6.) * px;
    vec3 a = .5 * (pic(vUv + d * (1. / 3. - .5), m) + pic(vUv + d * (2. / 3. - .5), m));
    vec3 b = a * .5 + .25 * (pic(vUv - d * .5, m) + pic(vUv + d * .5, m));
    float lB = luma(b);
    c = (lB < lo || lB > hi) ? a : b;
  }
  // \uBC88\uC9D0: \uD638\uBD84\uACFC \uB4F1\uBD88 \uB458\uB808\uB85C \uBB3C\uAE30\uAC00 \uBC30\uC5B4\uB09C\uB2E4
  vec3 bl = texture(tBloom, vUv).rgb * uBloom;
  c = c + bl * (1. - c * .75);

  // \uD55C\uC9C0
  vec2 pu = gl_FragCoord.xy / uRes.y * (1080. / 1024.);
  vec4 P = texture(tPaper, pu), P2 = texture(tPaper, pu + vec2(.0011, -.0011));
  vec4 N = texture(tNoise, q * .42 + .37);
  float L = luma(c);
  float grain = (P.b - .5) * 1.05 + (N.r - .5) * .36;
  c = pow(max(c, 0.), vec3(1. + grain * .34));                   // \uACB0\uC744 \uB530\uB77C \uC548\uB8CC\uAC00 \uACE0\uC774\uB294 \uC815\uB3C4
  vec3 paper = vec3(.93, .89, .80);
  c += (paper - c) * P.g * mix(.10, .13, smoothstep(.0, .5, L));   // \uBB3C\uC774 \uB35C \uB4E0 \uBC1D\uC740 \uC62C
  c *= 1. - P.r * mix(.10, .17, L);                                // \uC5B4\uB450\uC6B4 \uC62C
  c += (P.b - P2.b) * .055;                                        // \uC885\uC774 \uC694\uCCA0
  c = mix(c, paper * luma(c) * 1.07, .05);

  // \uAC00\uC7A5\uC790\uB9AC\uB85C \uAC08\uC218\uB85D \uBA39\uC774 \uC9D9\uAC8C \uACE0\uC778\uB2E4
  vec2 e = vUv * 2. - 1.;
  float v = dot(e * vec2(.86, .94), e * vec2(.86, .94));
  c *= 1. - .30 * smoothstep(.55, 1.75, v + (N.r - .5) * .55);
  c += (hash21(gl_FragCoord.xy + fract(uTime) * 61.) - .5) / 255.;
  o = vec4(c, 1.);
}`,Mo=class{constructor(t,e){let n=this.renderer=new xo({canvas:t,context:e,antialias:!1,alpha:!1,depth:!1,stencil:!1});n.autoClear=!1,n.outputColorSpace=Ui,n.sortObjects=!0,n.setPixelRatio(1),this.noise=Eu(),this.paper=Au(),this.scene=new ri,this.cam=new zi,this.quad=new jt(pr,null),this.quad.frustumCulled=!1,this.scene.add(this.quad),this.samples=4,this.common={tNoise:{value:this.noise},tPaper:{value:this.paper},tInfo:{value:null},uRes:{value:new zt(1,1)},uTime:{value:0},uBoil:{value:0},uPxM:{value:1}},this.paintMat=yo(Hg,{tColor:{value:null},tInfo:this.common.tInfo,tNoise:this.common.tNoise,tPaper:this.common.tPaper,uRes:this.common.uRes,uPxM:this.common.uPxM,uBoil:this.common.uBoil,uLine:{value:.0085},uWobble:{value:1.6},uInkAmt:{value:.94},uInk:{value:new Zt(.035,.04,.062)}}),this.downMat=yo(Vg,{tA:{value:null},tB:{value:null},tNoise:this.common.tNoise,uMix:{value:0},uFirst:{value:0},uTexel:{value:new zt}}),this.upMat=yo(Gg,{tA:{value:null},uTexel:{value:new zt},uGain:{value:1}},{blending:gs,blendEquation:Cn,blendSrc:bi,blendDst:bi,transparent:!0}),this.finalMat=yo(Wg,{tA:{value:null},tB:{value:null},tBloom:{value:null},tNoise:this.common.tNoise,tPaper:this.common.tPaper,uRes:{value:new zt},uSrc:this.common.uRes,uMix:{value:0},uTime:this.common.uTime,uBloom:{value:.9}})}setSize(t,e,n,s){if(this.renderer.setSize(t,e,!1),this.finalMat.uniforms.uRes.value.set(t,e),this.w===n&&this.h===s&&this.gbuf&&this.gbuf.samples===this.samples)return;this.w=n,this.h=s,this.common.uRes.value.set(n,s);for(let c of[this.gbuf,this.glight,this.a,this.b,...this.mips||[]])c&&c.dispose();let r={type:an,format:Oe,generateMipmaps:!1,colorSpace:on},a=c=>{let h=new Ne(n,s,{...r,count:2,samples:c,depthBuffer:!0,resolveDepthBuffer:!1});return h.textures[0].type=$e,h.textures[1].minFilter=h.textures[1].magFilter=fe,h};this.gbuf=a(this.samples),this.glight=a(0),this.a=new Ne(n,s,{...r,depthBuffer:!1}),this.b=new Ne(n,s,{...r,depthBuffer:!1}),this.mips=[];let o=n,l=s;for(let c=0;c<6;c++)o=Math.max(2,o>>1),l=Math.max(2,l>>1),this.mips.push(new Ne(o,l,{...r,depthBuffer:!1}))}pass(t,e){this.quad.material=t,this.renderer.setRenderTarget(e),this.renderer.render(this.scene,this.cam)}paint(t,e,n,s,r=!1){let a=this.renderer,o=r?this.glight:this.gbuf;this.paintMat.uniforms.tColor.value=o.textures[0],this.common.tInfo.value=o.textures[1],this.common.uPxM.value=this.h/(2*Math.tan(ln.degToRad(n.fov)/2)),a.setRenderTarget(o),a.clear(!0,!0,!1),a.render(t,n),this.pass(this.paintMat,s),a.render(e,n)}present(t){let e=this.downMat.uniforms,n=this.upMat.uniforms,s=this.finalMat.uniforms;e.tB.value=this.b.texture,e.uMix.value=t;let r=this.a;for(let a=0;a<this.mips.length;a++)e.tA.value=r.texture,e.uFirst.value=a===0?1:0,e.uTexel.value.set(1/r.width,1/r.height),this.pass(this.downMat,this.mips[a]),r=this.mips[a];for(let a=this.mips.length-1;a>0;a--)n.tA.value=this.mips[a].texture,n.uTexel.value.set(.5/this.mips[a].width,.5/this.mips[a].height),n.uGain.value=.82,this.pass(this.upMat,this.mips[a-1]);s.tA.value=this.a.texture,s.tB.value=this.b.texture,s.tBloom.value=this.mips[0].texture,s.uMix.value=t,this.pass(this.finalMat,null)}};var In=[{id:1,from:0,to:5,lens:20,size:"\uC775\uC2A4\uD2B8\uB9BC \uC640\uC774\uB4DC",move:"\uACE0\uC815 \xB7 \uD0C0\uC784\uB7A9\uC2A4",out:"\uB514\uC878\uBE0C"},{id:2,from:5,to:10,lens:35,size:"\uC640\uC774\uB4DC",move:"\uC67C\uCABD\uC73C\uB85C \uB290\uB9B0 \uC544\uD06C",out:"\uCEF7"},{id:3,from:10,to:12,lens:50,size:"\uBBF8\uB514\uC5C4 \xB7 \uC606\uBAA8\uC2B5",move:"\uACE0\uC815",out:"\uCEF7(\uAD50\uCC28 \uD3B8\uC9D1)"},{id:4,from:12,to:14,lens:50,size:"\uBBF8\uB514\uC5C4 \xB7 \uC606\uBAA8\uC2B5",move:"\uACE0\uC815",out:"\uCEF7"},{id:5,from:14,to:18,lens:40,size:"\uBBF8\uB514\uC5C4 \uD22C\uC0F7",move:"4\uCD08\uC5D0 \uD55C \uBC14\uD034",out:"\uCEF7"},{id:6,from:18,to:20,lens:24,size:"\uC640\uC774\uB4DC",move:"\uD06C\uB808\uC778 \uC5C5",out:"\uBC18\uBCF5"}],So={at:5,half:.4},Ln=.5;function mr(i){for(let t=In.length-1;t>=0;t--)if(i>=In[t].from)return In[t];return In[0]}var uc=[0,0,0],Cu={2:{KeyDir:[.25,.9,.35],KeyCol:[1,1.05,1.15],Shade:[.6,.68,.85],WarmCol:uc,CoolDir:[0,1,0],CoolCol:[.1,.14,.2],Under:[.5,.6,.8]},3:{KeyDir:[-.55,.62,.62],KeyCol:[1.06,.98,.86],Shade:[.52,.52,.62],WarmDir:[-1,.2,-.1],WarmCol:[.55,.34,.14],CoolDir:[1,.4,-.3],CoolCol:[.1,.14,.22],Under:[.1,.14,.22],LampCol:[.95,.58,.24],LampR:1.5},4:{KeyDir:[.45,.62,.66],KeyCol:[.96,1.02,1.12],Shade:[.55,.62,.8],WarmCol:uc,CoolDir:[1,.5,-.2],CoolCol:[.38,.48,.62],Under:[.1,.14,.22]},5:{KeyDir:[-.28,.62,.66],KeyCol:[1,.985,.98],Shade:[.56,.6,.77],WarmDir:[-1,.25,0],WarmCol:[.8,.52,.24],CoolDir:[1,.35,0],CoolCol:[.46,.6,.8],Under:[.16,.2,.3],RimW:.45},6:{KeyDir:[.2,.85,.45],KeyCol:[.96,1,1.1],Shade:[.58,.64,.8],WarmDir:[-1,.2,0],WarmCol:[.3,.19,.08],CoolDir:[1,.5,0],CoolCol:[.22,.3,.42],Under:[.4,.5,.7]}},Pu={WarmDir:[-1,.2,0],LampCol:uc,LampR:1.5,RimW:.52},bo={lantern:{color:[.66,.41,.2],amount:.92,size:.3},moon:{color:[.47,.56,.72],amount:.62,size:.3},lanternFar:{color:[.62,.39,.2],amount:.86,size:.34}};var Jn=(i=0,t=0,e=0)=>({value:new k(i,t,e)}),Gi={uKeyDir:Jn(.3,.8,.5),uKeyCol:Jn(1,1,1),uShade:Jn(.5,.56,.72),uWarmDir:Jn(-1,.25,0),uWarmCol:Jn(),uCoolDir:Jn(1,.35,0),uCoolCol:Jn(),uUnder:Jn(),uLamp:Jn(),uLampCol:Jn(),uLampR:{value:3},uRimW:{value:.52}},wo=`
uniform vec3 uKeyDir, uKeyCol, uShade, uWarmDir, uWarmCol, uCoolDir, uCoolCol, uUnder, uLamp, uLampCol;
uniform float uLampR, uRimW;
// grain: \uC885\uC774\uACB0\uB9CC \uD55C \uC794\uACB0, wash: \uCC9C \uC704\uB85C \uD06C\uAC8C \uBC88\uC9C0\uB294 \uBB3C\uB9DB
vec3 inkShade(vec3 base, vec3 n, vec3 v, vec3 wp, float grain, float wash, float rimAmt, out vec3 edge){
  float j = (grain - .5) * .07 + (wash - .5) * .22;
  float nl = dot(n, uKeyDir) - .10 + j;
  float lit = smoothstep(-.05, .06, nl);
  float deep = smoothstep(-.04, .08, -nl - .42);
  vec3 sh = base * uShade;
  vec3 c = mix(sh, base * uKeyCol, lit);
  c = mix(c, sh * vec3(.72, .74, .80), deep * .75);
  c *= 1. - .12 * exp(-pow((nl + .05) / .05, 2.));       // \uACBD\uACC4\uC5D0 \uACE0\uC778 \uBB3C\uC790\uAD6D
  c *= .94 + .12 * grain;
  vec3 L = uLamp - wp; float dl = length(L);
  float lamp = smoothstep(-.02, .10, dot(n, L / dl) + .05 + j) * exp(-dl / uLampR);
  c += base * uLampCol * lamp;
  c += base * uUnder * smoothstep(.0, .5, -n.y + j);
  float fr = 1. - max(dot(n, v), 0.);
  // \uC724\uACFD \uBE5B: \uC11C\uCABD \uB4F1\uBD88\uC740 \uB530\uB73B\uD558\uAC8C, \uB3D9\uCABD \uB2EC\uC740 \uCC28\uAC11\uAC8C
  float w = smoothstep(uRimW, uRimW + .14, fr + j * .6) * rimAmt;
  edge = uWarmCol * w * smoothstep(.05, .45, dot(n, uWarmDir)) + uCoolCol * w * smoothstep(.05, .45, dot(n, uCoolDir));
  return c;
}
`;var ws=ln.degToRad(31),Xg=new k(0,Math.sin(ws),-Math.cos(ws)),qg=`
${re}
in vec3 position;
uniform vec2 uTan; uniform mat3 uCamR;
out vec3 vRay;
void main(){
  vRay = uCamR * vec3(position.xy * uTan, -1.);
  gl_Position = vec4(position.xy, 1., 1.);
}`,Yg=`
${re}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vRay;
uniform sampler2D tNoise;
uniform mat3 uCel;
uniform vec3 uPole, uAxis, uTop, uMid, uLow, uHaze, uCloudLit, uCloudInk, uGlowDir, uGlowCol, uMoonDir;
uniform vec3 uEye;
uniform float uPix, uFlow, uRiver, uPart;
uniform float uStretch, uMilk, uSmear, uTau, uCloud, uCloudLift, uGlowAmt, uGlowSize, uMoon, uMoonR;
${bs}
const float PI = 3.14159265;

// \uC740\uD558\uC218\uC758 \uC816\uC740 \uBD93\uC790\uAD6D. c: \uC740\uD558 \uC88C\uD45C
float milk(vec3 c){
  float lat = c.z, lon = atan(c.y, c.x);
  float big = texture(tNoise, vec2(lon * .31, lat * .5) + .13).r;
  float mid = texture(tNoise, vec2(lon * .80, lat * 1.5) + vec2(.4, .1)).r;
  float bristle = texture(tNoise, vec2(lon * .42, lat * 3.9) + vec2(.2, .7)).g;
  float stain = texture(tNoise, vec2(lon * .9, lat * 1.3) + vec2(.7, .3)).b;
  float off = (texture(tNoise, vec2(lon * .17, .31)).r - .5) * .20;
  float w = mix(.11, .27, big);
  float b = exp(-pow(abs(lat - off) / w, 1.8));
  b *= .34 + 1.15 * smoothstep(.34, .70, mid);
  b -= (1. - smoothstep(.0, .9, b)) * (bristle - .34) * .62;
  float lane = (big - .5) * .20 + off * .7;
  b -= .62 * exp(-pow((lat - lane) / .042, 2.)) * smoothstep(.46, .70, stain);
  return clamp(b, 0., 1.3);
}

// \uB2E4\uB9AC \uC544\uB798\uB97C \uD750\uB974\uB294 \uC740\uD558\uC218. \uBB3C\uAC00\uB85C \uAC08\uC218\uB85D \uB113\uC5B4\uC838 \uC9C0\uD3C9\uC120\uC5D0\uC11C \uD558\uB298\uC758 \uC740\uD558\uC218\uC640 \uC774\uC5B4\uC9C4\uB2E4
vec2 river(vec3 P){
  float w = 8.2 + .27 * abs(P.z);
  float q = P.x / w, z = P.z * .0125 + uFlow * .030;
  float big = texture(tNoise, vec2(q * .30 + .2, z * .55)).r;
  float bristle = texture(tNoise, vec2(q * 1.9, z * .42)).g;
  float mid = texture(tNoise, vec2(q * .62 + .5, z * 1.15)).r;
  float edge = abs(q + (big - .5) * .55);
  float b = exp(-pow(edge * 1.12, 2.6)) * (.46 + .95 * smoothstep(.36, .68, mid));
  b -= (1. - smoothstep(.0, .9, b)) * (bristle - .36) * .70;
  // \uBD93\uC73C\uB85C \uADF8\uC740 \uBB3C\uACB0 \uC120
  float f = textureLod(tNoise, vec2(q * .40 + .1, z * .33), 3.2).r * 11., fw = fwidth(f);
  float iso = abs(fract(f) - .5);
  float ln = smoothstep(.5 * fw + .05, .05, .5 - iso) * smoothstep(.35, .12, fw) * smoothstep(.95, .35, edge);
  return vec2(clamp(b, 0., 1.3), ln * smoothstep(.42, .60, bristle));
}

// \uC9C0\uB098\uC628 \uC790\uB9AC\uC5D0 \uB0A8\uB294 \uC605\uC740 \uBC14\uB9BC(milk\uB97C \uC904\uC778 \uAC83)
float trace(vec3 c){
  float lat = c.z, lon = atan(c.y, c.x);
  float mid = texture(tNoise, vec2(lon * .80, lat * 1.5) + vec2(.4, .1)).r, bristle = texture(tNoise, vec2(lon * .42, lat * 3.9) + vec2(.2, .7)).g;
  float b = exp(-pow(abs(lat) / .19, 1.8)) * (.34 + 1.15 * smoothstep(.34, .70, mid));
  return clamp(b - (1. - smoothstep(0., .9, b)) * (bristle - .34) * .62, 0., 1.3);
}

const float CH[4] = float[4](.100, .010, -.085, -.190);
const float CN[4] = float[4](33., 37., 40., 42.);       // \uD55C \uBC14\uD034\uB97C \uB3C4\uB294 \uAD6C\uB984 \uC1A1\uC774 \uC218(\uC815\uC218\uB77C\uC57C \uB0A8\uCABD \uD558\uB298\uC5D0\uC11C \uC774\uC74C\uC0C8\uAC00 \uC5C6\uB2E4)
const float CV[4] = float[4](.34, .60, .95, 1.40);
const float CO[4] = float[4](.42, .68, .88, .97);
// \uBA39\uAD6C\uB984 \uD55C \uACB9. x: \uBC1D\uAE30, y: \uBA39\uC120, z: \uB36E\uC784. \uAC00\uC7A5\uC790\uB9AC\uB294 \uBB49\uAC8C\uBB49\uAC8C \uACB9\uCE5C \uBD80\uCC44\uAF34\uC774\uB2E4
vec3 cloudLayer(float az, float el, float h, float N, float sp, float seed, float lw){
  float s = 6.2831853 / N, X = az / s + uTau * sp + seed * 17.3;
  float und = (texture(tNoise, vec2(X / N, seed * .37)).r - .5) * 3.2;
  float Y = (el - h) / s - und;
  if (Y > 1.4) return vec3(0.);
  float sd = -Y + .06, rim = 0.;
  for (int j = -1; j <= 1; j++) {
    float k = floor(X) + float(j);
    vec2 r = hash22(vec2(mod(k, N), seed * 7.1));
    float rad = .56 + .30 * r.y + .05 * sin(uTau * (.8 + r.x) + r.x * 6.28);
    vec2 d = vec2(X - (k + .5 + (r.x - .5) * .5), Y - (r.y - .7) * .30);
    float th = atan(d.x, d.y);
    float lobe = abs(sin(th * (2.3 + 1.2 * r.x) + r.y * 9. + uTau * .25 * (r.x - .5)));
    float e = rad * (.84 + .17 * lobe) - length(d);
    if (e > sd) { sd = e; rim = smoothstep(.9, .1, abs(th + .25)) * step(.35, r.x); }
  }
  float n = texture(tNoise, vec2(X * 5. / N, Y * .13 + seed)).g;
  sd += (n - .5) * .09;
  float wl = lw / s * (.40 + 1.35 * smoothstep(.35, .7, texture(tNoise, vec2(X * 3. / N, seed * .7)).b));
  float cover = smoothstep(-wl * .5, wl * .5, sd);
  float line = smoothstep(wl, wl * .35, abs(sd));
  line = max(line, .6 * smoothstep(wl * .55, wl * .1, abs(sd - .13 - .05 * n)) * rim * smoothstep(.42, .55, n));
  float lit = exp(-max(sd, 0.) * 2.9) * (.58 + .84 * n);
  return vec3(lit, clamp(line, 0., 1.), cover);
}

vec3 turnBack(vec3 v, float t){ float c = cos(t), s = sin(t); return v * c + cross(uPole, v) * s + uPole * dot(uPole, v) * (1. - c); }

void main(){
  vec3 v = normalize(vRay);
  // \uD558\uB298 \uC138\uD2B8\uB97C \uC2DC\uC120 \uBC29\uD5A5\uC73C\uB85C \uBB3C\uB9B0 \uB9CC\uD07C \uB418\uB3CC\uB9B0\uB2E4(\uC20F 6\uC758 24mm \uD654\uBA74\uC774 \uC20F 1\uC758 20mm \uD654\uBA74\uACFC \uAC19\uC544\uC9C4\uB2E4)
  vec3 d = normalize(v + uAxis * dot(uAxis, v) * (1. / uStretch - 1.));
  float el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z);
  vec2 st = d.xz / (1.08 + d.y);
  float n = texture(tNoise, st * .33).r, m = texture(tNoise, st * .95 + .3).r, g = texture(tNoise, st * 2.7).g;
  float brush = texture(tNoise, vec2(az * .1591549 + el * .05, el * 1.6)).b;
  float e = el + (n - .5) * .42 + (brush - .5) * .12;
  vec3 c = mix(uLow, uMid, smoothstep(-.06, .46, e));
  c = mix(c, uTop, smoothstep(.34, 1.02, e));
  c = mix(c, uHaze, smoothstep(.20, -.16, e) * .55);
  c *= .80 + .40 * mix(m, brush, .35);
  c *= 1. - .16 * smoothstep(.62, .40, texture(tNoise, st * .6 + .7).b) ;

  // \uC740\uD558\uC218 \uBC14\uB9BC. \uBCC4 \uADA4\uC801\uACFC \uAC19\uC740 \uC911\uC2EC\uC73C\uB85C \uC4F8\uB9B0\uB2E4
  vec3 cc = uCel * d;
  float b = milk(cc);
  if (uSmear > 0.) { // \uBCC4\uC774 \uB3C4\uB294 \uB9CC\uD07C \uBC14\uB9BC\uB3C4 \uC4F8\uB9B0\uB2E4
    for (int i = 1; i <= 3; i++) b = max(b, trace(uCel * turnBack(d, uSmear * float(i) / 3.)) * (1. - .22 * float(i)) * smoothstep(0., .16, uSmear));
  }
  b *= uMilk * (.84 + .32 * g);
  c = mix(c, vec3(.37, .44, .57), clamp(b, 0., 1.) * .60);
  c += vec3(.15, .155, .16) * pow(clamp(b, 0., 1.3), 2.4);
  float glow = b * .035;

  // \uBC1C\uBC11\uC758 \uC740\uD558\uC218
  if (uRiver > 0. && d.y < .02) {
    float s = (-6.5 - uEye.y) / min(d.y, -.004);
    vec3 P = uEye + d * s;
    vec2 rv = river(P) * uRiver;
    float far = smoothstep(.015, -.05, d.y);
    c = mix(c, vec3(.37, .44, .57), clamp(rv.x, 0., 1.) * .66 * far);
    c += vec3(.15, .155, .16) * pow(rv.x, 2.2) * far;
    c = mix(c, vec3(.74, .78, .82), rv.y * .42 * far);
    glow = mix(glow, rv.x * .035, far);
  }

  // \uB4F1\uBD88\uC774\uB098 \uB2EC\uC774 \uBB3C\uB4E4\uC774\uB294 \uBC14\uB9BC
  float gd = acos(clamp(dot(d, uGlowDir), -1., 1.));
  float ga = exp(-pow(gd / uGlowSize, 1.25) * (1.15 - .5 * n)) * uGlowAmt;
  c = mix(c, uGlowCol * (.80 + .4 * m), clamp(ga, 0., 1.));

  // \uC0C1\uD604\uB2EC. \uCE60\uC11D\uC740 \uC74C\uB825 \uC774\uB808\uB77C \uBC18\uB2EC\uC774\uB2E4
  float thin = 1.;                         // \uB2EC \uC55E\uC744 \uC9C0\uB098\uB294 \uAD6C\uB984\uC740 \uB2EC\uBE5B\uC5D0 \uBE44\uCCD0 \uC5F7\uC5B4\uC9C4\uB2E4
  if (uMoon > 0.) {
    vec3 mx = normalize(cross(vec3(0., 1., 0.), uMoonDir)), my = cross(uMoonDir, mx);
    vec2 p = vec2(-dot(d, mx), dot(d, my)) / uMoonR;
    if (dot(d, uMoonDir) > .6) {
      float ca = .906, sa = -.423; p = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
      float r = length(p); thin = 1. - .80 * uMoon * smoothstep(1.35, .95, r);
      float ng = texture(tNoise, p * .11 + .3).r, nf = texture(tNoise, p * .33).g;
      float halo = exp(-max(r - 1., 0.) * .75) * .42 + .35 * smoothstep(.16, 0., abs(r - 2.25 - (ng - .5) * .3));
      c = mix(c, vec3(.66, .74, .86), halo * uMoon * (.7 + .5 * nf) * .8);
      float disc = smoothstep(1.02, .985, r + (nf - .5) * .035);
      float term = p.x + (ng - .5) * .28 + .05;
      float lit = smoothstep(-.04, .05, term);
      vec3 mc = mix(vec3(.25, .32, .47), vec3(.87, .905, .93) - vec3(.19, .165, .12) * smoothstep(.46, .66, ng) - .10 * smoothstep(.45, .75, nf), lit);
      c = mix(c, mc, disc * uMoon);
      float ring = smoothstep(.030, .008, abs(r - 1.0 + (ng - .5) * .03)) * smoothstep(.25, .6, nf + .25);
      c = mix(c, vec3(.05, .06, .10), ring * .8 * uMoon);
      glow += disc * lit * .13 * uMoon + halo * .06 * uMoon;
    }
  }

  // \uC544\uB798\uB85C \uD750\uB974\uB294 \uAD6C\uB984. \uBA40\uB9AC\uC11C \uAC00\uAE4C\uC774 \uB124 \uACB9
  float open = 1.;
  if (uCloud > 0. && el < .44 + uCloudLift) {
    // \uC740\uD558\uC218\uAC00 \uD750\uB974\uB294 \uB0A8\uBD81\uC73C\uB85C\uB294 \uAD6C\uB984\uC774 \uBB3C\uAC00\uCC98\uB7FC \uAC08\uB77C\uC9C4\uB2E4
    float na = min(abs(az), PI - abs(az));
    for (int i = 0; i < 4; i++) {
      float f = float(i);
      float E = el - uCloudLift + uPart * exp(-pow(na / (.36 + .13 * f), 2.)) * (.16 + .17 * f + .10 * n);
      vec3 L = cloudLayer(az, E, CH[i], CN[i], CV[i], f + 1., (2.3 + .75 * f) * uPix);
      float op = CO[i] * uCloud * thin;
      vec3 body = mix(mix(c, uCloudInk, .28 + .16 * f), uCloudLit * (.70 + .10 * f), L.x);
      c = mix(c, body, L.z * op);
      c = mix(c, uCloudInk * .8, L.y * (.30 + .18 * f) * uCloud * thin);
      open *= 1. - L.z * op;
    }
    glow *= open;
  }
  c += (hash21(gl_FragCoord.xy) - .5) / 160.;
  gColor = vec4(c, glow);
  gInfo = vec4(0., 0., 0., 10000. + 10000. * open); // \uAD6C\uB984 \uB4A4\uC758 \uBCC4\uC744 \uAC00\uB9AC\uB294 \uAC12
}`,Lu=`
uniform mat4 projectionMatrix, viewMatrix;
uniform mat3 uB;
uniform vec3 uPole, uAxis;
uniform float uPhi, uTrail, uStretch, uGather, uStarAmt, uTime, uMag;
uniform vec2 uRes;
vec3 rot(vec3 v, vec3 a, float t){ float c = cos(t), s = sin(t); return v * c + cross(a, v) * s + a * dot(a, v) * (1. - c); }
float late(float seed){ return uGather * (.35 + 1.1 * fract(seed * 3.7)); }
vec3 place(vec3 c, float seed, float phi){
  float g = late(seed);
  vec3 d = rot(uB * c, -uPole, phi - g * .55);
  vec3 away = normalize(vec3(sin(seed * 91.), cos(seed * 57.), sin(seed * 23. + 1.)));
  d = normalize(d + away * g * .28);
  d += uAxis * dot(uAxis, d) * (uStretch - 1.);
  return mat3(viewMatrix) * d;
}
vec2 toPx(vec3 v){ vec4 c = projectionMatrix * vec4(v, 1.); return c.xy / c.w * uRes * .5; }
// \uAE5C\uBE61\uC784\uC758 \uC8FC\uAE30\uB97C 20\uCD08\uC758 \uC57D\uC218\uB85C \uB9DE\uCDB0 \uBC18\uBCF5\uD574\uB3C4 \uB04A\uAE30\uC9C0 \uC54A\uB294\uB2E4
float twinkle(float seed){ return .80 + .20 * sin(uTime * .3141593 * floor(5. + 10. * fract(seed * 5.3)) + seed * 40.); }
`,Zg=`
${re}
in vec2 position;
in vec4 iStar, iTint; in vec2 iKind;
${Lu}
uniform vec2 uSoul[2]; uniform float uSoulW, uSoulA, uPan; uniform mat4 uPrevView;
out vec2 vP, vT; out vec3 vCol; out float vA, vW, vSoul, vRun;
void main(){
  float seed = iTint.a;
  bool soul = iKind.x > 1.5;                 // \uACAC\uC6B0\uC131\uACFC \uC9C1\uB140\uC131
  vec3 v = place(iStar.xyz, seed, uPhi);
  if (v.z > -.1) { gl_Position = vec4(0., 0., 2., 1.); return; }
  float k = uRes.y / 1080.;
  float w = iStar.w * k * uMag; if (soul) w *= 1. + 1.5 * sin(3.14159 * min(uSoulW * 1.05, 1.)) + .5 * uSoulW;
  float ww = max(w, .9);
  float a = seed * 50., c = cos(a), s = sin(a);
  if (iKind.y > 13.5) { c = 1.; s = 0.; }
  float grow = soul ? 3.2 : 1.; vSoul = soul ? 1. : 0.;
  vec2 q = position * (ww * 1.55 + .6) * grow;
  vec2 at = toPx(v);
  if (soul) { // \uC20F 6: \uB2E4\uB9AC \uC704\uC758 \uB450 \uC0AC\uB78C\uC774 \uBE5B\uC774 \uB418\uC5B4 \uC740\uD558\uC218 \uC591\uCABD \uC81C\uC790\uB9AC\uB85C \uB3CC\uC544\uAC04\uB2E4
    vec2 from = iKind.x > 2.5 ? uSoul[1] : uSoul[0], d = at - from;
    at = mix(at, from, uSoulW) + vec2(-d.y, d.x) * (iKind.x > 2.5 ? -.22 : .22) * sin(3.14159 * uSoulW);
  }
  vP = position * (ww * 1.55 + .6) / (ww * 1.55) * grow;
  vec2 off = mat2(c, s, -s, c) * q; vRun = 0.;
  float thin = 1.;
  if (uPan > 0.) { // \uCE74\uBA54\uB77C\uAC00 \uBE60\uB974\uAC8C \uB3CC \uB54C \uBCC4\uC740 \uBD93\uC5D0 \uC4F8\uB9B0 \uC9E7\uC740 \uD68D\uC774 \uB41C\uB2E4
    vec2 run = toPx(mat3(uPrevView) * transpose(mat3(viewMatrix)) * v) - at; float L = length(run);
    if (L > .5 && L < 400. * k) { vec2 e = run / L, n = vec2(-e.y, e.x); float half_ = L * .5; at += run * .5; off = e * position.x * (half_ + q.x / position.x) + n * q.y; vRun = half_ / (ww * 1.55); vP.x = position.x * (vRun + abs(vP.x)); thin = mix(1., clamp(2.2 * ww / (ww + half_), 0., 1.), .75); }
  }
  gl_Position = vec4((at + off) / (uRes * .5), 0., 1.);
  vT = vec2(mod(iKind.y, 4.), floor(iKind.y / 4.));
  vCol = iTint.rgb; vW = ww;
  vA = uStarAmt * twinkle(seed) * min(1., pow(w / .9, 1.5)) * (1. - .5 * clamp(late(seed), 0., 1.));
  if (soul) vA = uStarAmt * twinkle(seed) * uSoulA;
  vA *= thin;
}`,Jg=`
${re}
in vec2 vP, vT; in vec3 vCol; in float vA, vW, vSoul, vRun;
uniform sampler2D tSplat, tInfo;
out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < 9000.) discard;
  vec2 uv = (clamp(vP, -.96, .96) * .5 + .5 + vT) / 4.;
  vec4 t = texture(tSplat, uv);
  float soft = 1. - smoothstep(.55, 1., length(vP));
  if (vRun > 0.) { float e = abs(vP.x) / (vRun + 1.); soft = (1. - smoothstep(.35, 1., abs(vP.y) * (1. + 1.4 * e * e))) * (1. - smoothstep(.45, 1., e)); } // \uC591 \uB05D\uC774 \uAC00\uB298\uC5B4\uC9C0\uB294 \uC9E7\uC740 \uD68D
  float a = mix(soft, t.r, smoothstep(2., 3.6, vW) * step(vRun, 0.)) * vA * (z - 10000.) / 10000.;
  vec3 c = vCol * (.86 + .28 * t.g * smoothstep(1.5, 4., vW));
  float halo = vSoul * exp(-dot(vP, vP) * 5.) * vA * .55;    // \uB450 \uC0AC\uB78C\uC758 \uBE5B\uC740 \uB458\uB808\uAC00 \uC740\uC740\uD788 \uBC88\uC9C4\uB2E4
  o = vec4(c * a + vCol * halo, a * .9 + halo * .2);
}`,$g=`
${re}
in vec2 position;
in vec4 iStar, iTint; in vec2 iKind;
${Lu}
uniform float uSoulHide;
out vec2 vP; out float vLen, vSeed, vA, vAA; out vec3 vCol;
void main(){
  float seed = iTint.a, u = position.x;
  float len = uTrail * mix(.45, 1., min(iKind.x, 1.)) * (iKind.x > 1.5 ? 1. - uSoulHide : 1.);
  float phi = uPhi - len * (1. - u);
  vec3 v = place(iStar.xyz, seed, phi), v2 = place(iStar.xyz, seed, phi + .004);
  if (v.z > -.12 || v2.z > -.12) { gl_Position = vec4(0., 0., 2., 1.); return; }
  float k = uRes.y / 1080.;
  vec2 a = toPx(v), t = toPx(v2) - a; float tl = max(length(t), 1e-5); t /= tl;
  // \uBD93\uC774 \uB20C\uB838\uB2E4 \uB4E4\uB9AC\uB294 \uAD75\uAE30 \uBCC0\uD654: \uAF2C\uB9AC\uB294 \uAC00\uB298\uACE0 \uBA38\uB9AC\uB85C \uAC08\uC218\uB85D \uB3C4\uD1B0\uD558\uB2E4
  float w = iStar.w * k * uMag * mix(.16, .62, smoothstep(0., .9, u)) * (.85 + .3 * sin(u * 9. + seed * 30.));
  float px = len * tl / .004, ww = max(w, .7);
  gl_Position = vec4((a + vec2(-t.y, t.x) * position.y * (ww + .8)) / (uRes * .5), 0., 1.);
  vP = vec2(u, position.y * (ww + .8) / ww); vAA = 1. / ww;
  vLen = px / k; vSeed = seed; vCol = iTint.rgb;
  vA = uStarAmt * min(1., w / .7) * smoothstep(3., 26., px / k) * (.10 + .62 * min(iKind.x * iKind.x, 1.)) * (iKind.y < 0. ? .58 : 1.) * mix(.22, 1., pow(u, 1.25)) * (1. - .6 * clamp(late(seed), 0., 1.));
}`,Kg=`
${re}
in vec2 vP; in float vLen, vSeed, vA, vAA; in vec3 vCol;
uniform sampler2D tNoise, tInfo;
out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < 9000.) discard;
  float a = smoothstep(1. + vAA * .6, 1. - vAA * .6, abs(vP.y));
  // \uB9C8\uB978 \uBD93\uC774 \uC9C0\uB098\uAC04 \uACB0
  float dry = texture(tNoise, vec2(vP.x * vLen * .0016 + vSeed * 9., vP.y * .05 + vSeed * 5.)).g;
  float dry2 = texture(tNoise, vec2(vP.x * vLen * .0005 + vSeed * 3., vP.y * .16 + vSeed * 7.)).b;
  a *= smoothstep(.20, .58, dry * .6 + dry2 * .5 + .10 * vP.x) * vA * (z - 10000.) / 10000.;
  o = vec4(vCol * a, a * .96);
}`,Iu=[[[.96,.94,.87],.46],[[.8,.86,.95],.32],[[.96,.86,.64],.155],[[.86,.42,.33],.022],[[.42,.63,.86],.027],[[.93,.74,.3],.016]];function dc(i){let t=i();for(let[e,n]of Iu)if((t-=n)<=0)return e;return Iu[0][0]}var Nu=new Ke(new k,1e5);function gr(i,t){let e=new Wn;e.setAttribute("position",new se(new Float32Array([-1,-1,1,-1,-1,1,1,1]),2)),e.setIndex([0,1,2,2,1,3]);for(let n in i)e.setAttribute(n,i[n]);return e.instanceCount=t,e.boundingSphere=Nu,e}function Qg(i,t,e){let n=new Wn,s=[],r=[];for(let a=0;a<=i;a++)s.push(a/i,-1,a/i,1);for(let a=0;a<i;a++){let o=a*2;r.push(o,o+2,o+1,o+1,o+2,o+3)}n.setAttribute("position",new se(new Float32Array(s),2)),n.setIndex(r);for(let a in t)n.setAttribute(a,t[a]);return n.instanceCount=e,n.boundingSphere=Nu,n}var Wi={depthTest:!1,depthWrite:!1,transparent:!0,side:We,blending:gs,blendEquation:Cn,blendSrc:bi,blendDst:xs,blendSrcAlpha:bi,blendDstAlpha:xs};function jg(i){let t=be(20270707),e=13500,n=3600,s=e+n+i.length,r=new Float32Array(s*4),a=new Float32Array(s*4),o=new Float32Array(s*2),l=[];for(let u=0;u<110;u++)l.push([(t()*2-1)*Math.PI,he(t)*.065,.015+.06*t()]);for(let u=0;u<s;u++){let f=i[u-e-n],m,v;if(u<e)if(t()<.5){let E=l[t()*l.length|0];m=E[0]+he(t)*E[2]*1.9,v=E[1]+he(t)*E[2]}else m=(t()*2-1)*Math.PI,v=he(t)*.118;else m=(t()*2-1)*Math.PI,v=Math.asin(t()*2-1);let g=Math.cos(v);r[u*4]=Math.cos(m)*g,r[u*4+1]=Math.sin(m)*g,r[u*4+2]=Math.sin(v),r[u*4+3]=.72+Math.pow(t(),u<e?7.5:8)*5.2+.9*t()*t();let p=dc(t),y=.6+.4*t();a[u*4]=p[0]*y,a[u*4+1]=p[1]*y,a[u*4+2]=p[2]*y,a[u*4+3]=t(),o[u*2]=t(),o[u*2+1]=Math.floor(t()*14),f&&(r[u*4]=f.dir.x,r[u*4+1]=f.dir.y,r[u*4+2]=f.dir.z,r[u*4+3]=f.size,a.set(f.tint,u*4),a[u*4+3]=.1+.07*(u%11),o[u*2]=f.soul?1+f.soul:1,o[u*2+1]=f.tile??2)}let c=(u,f)=>{let m=new Float32Array(u.length*4),v=new Float32Array(u.length*4),g=new Float32Array(u.length*2);return u.forEach((p,y)=>{m.set(r.subarray(p*4,p*4+4),y*4),v.set(a.subarray(p*4,p*4+4),y*4),g.set(o.subarray(p*2,p*2+2),y*2),f&&p<e&&(g[y*2+1]=-1)}),{iStar:new Fe(m,4),iTint:new Fe(v,4),iKind:new Fe(g,2)}},h=[...Array(s).keys()],d=h.filter(u=>u>=e+n||(u>=e?o[u*2]>.28:o[u*2]>.8));return{N:s,grains:c(h),nTrail:d.length,trails:c(d,!0)}}function tx(i,t,e,n){let s=new k().crossVectors(i,n).normalize(),r=new k().crossVectors(s,i),a=s.multiplyScalar(Math.cos(t)).addScaledVector(r,Math.sin(t)),o=i.clone().multiplyScalar(Math.cos(e)).addScaledVector(a,Math.sin(e)),l=i.clone().multiplyScalar(-Math.sin(e)).addScaledVector(a,Math.cos(e)),c=new k().crossVectors(l,o);return new oe().makeBasis(o,c,l)}var To=class{constructor(t,e){let n=t.common,s=new vn().setFromAxisAngle(new k(1,0,0),ws);this.pole=new k(-.2*.9,.4*.50625,-1).normalize().applyQuaternion(s);let r=new k(0,1,0).applyQuaternion(s);this.turning=tx(this.pole,ln.degToRad(-52),ln.degToRad(25),r);let a=ln.degToRad(17),o=new k(Math.sin(a),Math.cos(a),0),l=new k(0,0,-1);this.river=new oe().makeBasis(o,l,new k().crossVectors(o,l));let c=(M,b,S)=>({value:new k(M,b,S)});this.u={tNoise:n.tNoise,uTan:{value:new zt},uCamR:{value:new Lt},uCel:{value:new Lt},uPole:{value:this.pole},uAxis:{value:Xg},uStretch:{value:1},uMilk:{value:1},uSmear:{value:0},uTau:{value:0},uTop:c(.05,.07,.155),uMid:c(.085,.125,.262),uLow:c(.165,.225,.395),uHaze:c(.4,.48,.62),uEye:{value:new k},uPix:{value:.001},uFlow:n.uTime,uRiver:{value:0},uPart:{value:0},uCloud:{value:1},uCloudLift:{value:0},uCloudLit:c(.66,.73,.82),uCloudInk:c(.06,.08,.15),uGlowDir:c(0,0,-1),uGlowCol:c(0,0,0),uGlowAmt:{value:0},uGlowSize:{value:.5},uMoonDir:c(0,.4,-1),uMoon:{value:0},uMoonR:{value:.05}},this.dome=new jt(e,new _e({glslVersion:Se,vertexShader:qg,fragmentShader:Yg,uniforms:this.u,depthTest:!0,depthWrite:!1,depthFunc:gi})),this.dome.frustumCulled=!1,this.dome.renderOrder=100,this.dome.onBeforeRender=(M,b,S)=>{let x=S.projectionMatrix.elements;this.u.uTan.value.set(1/x[0],1/x[5]),this.u.uCamR.value.setFromMatrix4(S.matrixWorld),this.u.uEye.value.setFromMatrixPosition(S.matrixWorld),this.u.uPix.value=1080/(n.uRes.value.y*n.uPxM.value)*(n.uRes.value.y/1080)};let h=this.turning.clone().transpose(),d=r.clone(),u=new k().crossVectors(this.pole,d).normalize(),f=new k().crossVectors(u,this.pole),m=(M,b)=>{let S=ln.degToRad(b),x=ln.degToRad(M);return this.pole.clone().multiplyScalar(Math.cos(x)).addScaledVector(u,Math.sin(x)*Math.cos(S)).addScaledVector(f,Math.sin(x)*Math.sin(S)).applyMatrix4(h).normalize()},v=[.97,.95,.88],g=[{dir:m(0,0),size:17,tint:v,tile:14}],p=[[28.2,0],[33.6,-.5],[36.3,12.5],[33,17.9],[34,27.6],[35.1,35.1],[40.7,41]];for(let[M,b]of p)g.push({dir:m(M*.74,196-b),size:5.4,tint:v,tile:1});this.heroes={altair:m(41,-33),vega:m(13,-20)},g.push({dir:this.heroes.altair,size:9.5,tint:[.98,.8,.42],tile:3,soul:1},{dir:this.heroes.vega,size:9.5,tint:[.99,.84,.83],tile:3,soul:2});let y=jg(g);this.su={tNoise:n.tNoise,tInfo:n.tInfo,tSplat:{value:t.splats||=Ru()},uRes:n.uRes,uTime:n.uTime,uB:{value:new Lt},uPole:{value:this.pole},uAxis:this.u.uAxis,uStretch:this.u.uStretch,uPhi:{value:0},uTrail:{value:0},uGather:{value:0},uStarAmt:{value:1},uMag:{value:1},uSoul:{value:[new zt,new zt]},uSoulW:{value:0},uSoulA:{value:1},uSoulHide:{value:0},uPan:{value:0},uPrevView:{value:new oe}};let E=(M,b)=>new _e({glslVersion:Se,vertexShader:M,fragmentShader:b,uniforms:this.su,...Wi});this.grains=new jt(gr(y.grains,y.N),E(Zg,Jg)),this.trails=new jt(Qg(22,y.trails,y.nTrail),E($g,Kg)),this.trails.renderOrder=-11,this.grains.renderOrder=-10;for(let M of[this.trails,this.grains])M.frustumCulled=!1}turn(t){let r=Math.max(t,0),a=Qt(r/1.7),o=(13.5-3.2)*(1.7*(a*a*a-.5*a*a*a*a)+Math.max(0,r-1.7));return ln.degToRad(3.2*t+o)}setTurning(t){let e=this.turn(t),n=.004;this.trails.visible=!0;let s=new oe().makeRotationAxis(this.pole.clone().negate(),e).multiply(this.turning);this.u.uCel.value.setFromMatrix4(s.clone().transpose()),this.su.uB.value.setFromMatrix4(this.turning),this.su.uPhi.value=e;let r=t<0?Math.pow(-t/2,1.6):0;this.su.uGather.value=r,this.su.uTrail.value=n+(t>0?e:r*.34),this.u.uTau.value=t,this.u.uSmear.value=Math.max(0,e),this.su.uMag.value=1,this.su.uStarAmt.value=1,this.u.uRiver.value=0,this.u.uPart.value=0,this.u.uCloudLift.value=0,this.u.uStretch.value=1,this.su.uSoulW.value=0,this.su.uSoulA.value=1,this.su.uSoulHide.value=0}setRiver(t){t*=.22,this.trails.visible=!1,this.u.uCel.value.setFromMatrix4(this.river.clone().transpose()),this.su.uB.value.setFromMatrix4(this.river),this.su.uPhi.value=0,this.su.uTrail.value=0,this.su.uGather.value=0,this.u.uTau.value=t,this.su.uSoulW.value=0,this.su.uSoulA.value=0,this.u.uSmear.value=0,this.u.uStretch.value=1,this.u.uRiver.value=1,this.u.uPart.value=1,this.u.uCloudLift.value=-.1}};var fc=170,ex=-125,nx=`
${re}
in vec2 position;
in vec4 iStar, iTint; in vec2 iKind;
uniform mat4 projectionMatrix, viewMatrix;
uniform float uTime, uAmt, uSpeed, uLift, uSide;
uniform vec2 uRes; uniform float uPxM, uPan; uniform mat4 uPrevView;
out vec2 vP, vT; out vec3 vCol; out float vA, vW, vZ, vRun;
void main(){
  float seed = iTint.a;
  float z = mod(iStar.z + uTime * uSpeed * (.6 + .8 * fract(seed * 7.7)), ${fc.toFixed(1)});
  float wz = ${ex.toFixed(1)} + z;
  float w = 8.2 + .27 * abs(wz);
  vec3 p = vec3(iStar.x * w, -6.3 + iStar.y + .35 * sin(uTime * .7 + seed * 50.), wz);
  p.x += .6 * sin(wz * .09 + uTime * .25 + seed * 6.);
  vec4 mv = viewMatrix * vec4(p, 1.);
  if (mv.z > -.6) { gl_Position = vec4(0., 0., 2., 1.); return; }
  float k = uRes.y / 1080.;
  float wpx = iStar.w * uPxM / -mv.z;
  float cap = 9. * k; wpx = wpx > cap ? cap + (wpx - cap) * .25 : wpx;
  float ww = max(wpx, .8);
  float a = seed * 50., c = cos(a), s = sin(a);
  vec4 clip = projectionMatrix * mv;
  float pad = ww * 1.55 + .6;
  vP = position * pad / (ww * 1.55); vRun = 0.;
  vec2 off = mat2(c, s, -s, c) * position * pad; float thin = 1.;
  if (uPan > 0.) {
    vec4 was = projectionMatrix * uPrevView * vec4(p, 1.);
    vec2 run = (was.xy / was.w - clip.xy / clip.w) * uRes * .5; float L = length(run);
    if (was.w > .5 && L > .5 && L < 400. * k) { vec2 e = run / L, n = vec2(-e.y, e.x); float h = L * .5; off = run * .5 + e * position.x * (h + pad) + n * position.y * pad; vRun = h / (ww * 1.55); vP.x = position.x * (vRun + abs(vP.x)); thin = mix(1., clamp(2.2 * ww / (ww + h), 0., 1.), .75); }
  }
  clip.xy += off / (uRes * .5) * clip.w;
  gl_Position = clip; vT = vec2(mod(iKind.y, 4.), floor(iKind.y / 4.));
  vCol = iTint.rgb; vW = ww; vZ = -mv.z;
  float ends = smoothstep(0., 22., z) * smoothstep(0., 12., ${fc.toFixed(1)} - z);
  vA = uAmt * ends * min(1., wpx / .8) * (.74 + .26 * sin(uTime * (1.3 + 3. * fract(seed * 5.3)) + seed * 40.)) * thin;
}`,ix=`
${re}
in vec2 vP, vT; in vec3 vCol; in float vA, vW, vZ, vRun;
uniform sampler2D tSplat, tInfo;
out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < vZ) discard;
  vec2 uv = (clamp(vP, -.96, .96) * .5 + .5 + vT) / 4.;
  vec4 t = texture(tSplat, uv);
  float soft = 1. - smoothstep(.55, 1., length(vP));
  if (vRun > 0.) { float e = abs(vP.x) / (vRun + 1.); soft = (1. - smoothstep(.35, 1., abs(vP.y) * (1. + 1.4 * e * e))) * (1. - smoothstep(.45, 1., e)); } // \uC591 \uB05D\uC774 \uAC00\uB298\uC5B4\uC9C0\uB294 \uC9E7\uC740 \uD68D
  float open = z > 9000. ? (z - 10000.) / 10000. : 1.;           // \uC55E\uCABD \uAD6C\uB984\uC5D0 \uAC00\uB9B0\uB2E4
  float a = mix(soft, t.r, smoothstep(2., 3.6, vW) * step(vRun, 0.)) * vA * mix(.12, 1., open);
  vec3 c = vCol * (.86 + .28 * t.g * smoothstep(1.5, 4., vW));
  o = vec4(c * a, a * .9);
}`,Eo=class{constructor(t,e,n){let s=be(808),r=9e3,a=new Float32Array(r*4),o=new Float32Array(r*4),l=new Float32Array(r*2);for(let d=0;d<r;d++){a[d*4]=he(s)*.4,a[d*4+1]=he(s)*.55+Math.pow(s(),6)*6,a[d*4+2]=s()*fc,a[d*4+3]=.022+.03*s()*s()+Math.pow(s(),9)*.13;let u=dc(s),f=.6+.4*s();o[d*4]=u[0]*f,o[d*4+1]=u[1]*f,o[d*4+2]=u[2]*f,o[d*4+3]=s(),l[d*2]=s(),l[d*2+1]=Math.floor(s()*14)}let c=(d,u)=>new Fe(d,u),h=t.common;this.u={uPan:n.uPan,uPrevView:n.uPrevView,uTime:h.uTime,uRes:h.uRes,uPxM:h.uPxM,tInfo:h.tInfo,tSplat:{value:e},uAmt:{value:1},uSpeed:{value:2.2}},this.mesh=new jt(gr({iStar:c(a,4),iTint:c(o,4),iKind:c(l,2)},r),new _e({glslVersion:Se,vertexShader:nx,fragmentShader:ix,uniforms:this.u,...Wi})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=-5}};var Ce=20,Uu=3.6,xr=2.3,Nn=i=>Uu*.5*(1+Math.cos(Math.PI*Math.min(1,Math.abs(i)/Ce))),pc=i=>Math.abs(i)>=Ce?0:-Uu*.5*Math.PI/Ce*Math.sin(Math.PI*i/Ce),Du=i=>.42+1.25*Math.pow(Math.min(1,Math.abs(i)/Ce),1.7);function Fu(){let i=be(77777),t=[],e=(s,r,a,o)=>{let l=s<0?1:-1,c=(i()<.86?l:-l)>0?0:Math.PI;t.push({x:s,y:Nn(s)+r,z:a,yaw:c+he(i)*.2,layer:o,seed:i(),crow:i()<(o===3?.35:.45)})},n=(s,r,a,o,l,c,h)=>{for(let d=0,u=-Ce;u<=Ce;u+=s,d++)for(let f=0;f<r;f++){let m=((f+.5+(d%2?.25:-.25))/r-.5)*a;e(u+he(i)*c,o+he(i)*h,m+he(i)*.022,l)}};n(.245,12,xr,-.055,0,.03,.01),n(.3,9,xr*.94,-.19,1,.05,.025);for(let s of[-1,1])for(let r=-Ce;r<=Ce;r+=.27){let a=Du(r),o=Math.round((a-.2)/.155);for(let l=0;l<o;l++)e(r+he(i)*.07,-.3-l*.155+he(i)*.03,s*(xr*.5-.08-.1*l/(o||1)-.12*i()),2)}for(let s=-Ce;s<=Ce;s+=.11)e(s+he(i)*.06,-Du(s)+.05+he(i)*.06,(i()-.5)*xr*.8,2);for(let s of[-1,1])for(let r=-Ce+.3;r<Ce;r+=.46+.16*i())e(r,.02+.03*i(),s*(xr*.5+.03+.05*i()),3);return t}var sx=`
${re}
in vec3 position; in vec4 iPuff; in vec2 iSeed;
uniform mat4 viewMatrix, projectionMatrix; uniform float uTime;
out vec3 vN, vW; out float vZ, vLow; flat out float vId;
void main(){
  float s = iSeed.x;
  float r = iPuff.w * (1. + .035 * sin(uTime * (.7 + s) + s * 40.));
  vec3 o = iPuff.xyz + vec3(.16 * sin(uTime * .31 + s * 30.), .07 * sin(uTime * .8 + s * 50.), 0.) * iPuff.w;
  // \uAC00\uC7A5\uC790\uB9AC\uAC00 \uBD80\uCC44\uAF34\uB85C \uACB9\uCE58\uAC8C \uACF5 \uD45C\uBA74\uC5D0 \uC794\uAD6C\uB989\uC744 \uB454\uB2E4
  vec3 n = normalize(position);
  float lobe = abs(sin(n.x * 4.1 + s * 17.)) * abs(cos(n.y * 3.7 + s * 29.)) * .5 + .5 * abs(sin(n.z * 4.6 + n.y * 2. + s * 11.));
  vec3 w = o + n * r * (.90 + .13 * lobe) * vec3(1.12, .86, 1.);
  vec4 mv = viewMatrix * vec4(w, 1.);
  gl_Position = projectionMatrix * mv;
  vN = normalize(n * vec3(.9, 1.15, 1.)); vW = w; vZ = -mv.z; vId = 120. + iSeed.y; vLow = n.y;
}`,rx=`
${re}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vN, vW; in float vZ, vLow; flat in float vId;
uniform mat4 viewMatrix; uniform vec3 uEye, uLit, uInk, uMist, uTint; uniform vec3 uTintAt; uniform sampler2D tNoise;
void main(){
  vec3 v = normalize(uEye - vW), n = normalize(vN);
  float g = texture(tNoise, gl_FragCoord.xy / 700.).g, big = texture(tNoise, vW.xy * .023 + vW.z * .015).r;
  float edge = 1. - max(dot(n, v), 0.);
  float lit = smoothstep(.12, .95, edge + (g - .5) * .10 + (big - .5) * .25) * smoothstep(-.55, .55, n.y + (big - .5) * .5);
  vec3 c = mix(uInk, uLit, clamp(lit * 1.05 + .12 * big, 0., 1.));
  c = mix(c, uMist, smoothstep(.25, -.75, vLow) * .85);
  c = mix(c, uMist * .82, smoothstep(-2.5, -11., vW.y) * .8);
  c += uTint * exp(-length(vW - uTintAt) * .42) * (.35 + .65 * lit);
  c *= .92 + .16 * g;
  gColor = vec4(c, 0.);
  vec3 vn = normalize(mat3(viewMatrix) * n);
  gInfo = vec4(vn.xy, vId, vZ);
}`,Ao=class{constructor(t){let e=be(6161),n=[],s=[],r=(c,h,d,u,f)=>{n.push(c,h,d,u),s.push(e(),f)};for(let c of[-1,1]){for(let h=0;h<26;h++){let d=e(),u=c*(Ce-.6+7.5*d),f=-2.4+he(e)*2-1.2*d;r(u,-1.55-.5*e()+.9*d-Math.abs(f)*.05,f,.85+1*e()+.9*d,c>0?1:2)}for(let h=0;h<9;h++)r(c*(Ce+1.2+6*e()),-2.15-.5*e(),2.2+1.3*e(),.7+.6*e(),c>0?3:4);for(let h=0;h<12;h++)r(c*(Ce+3+11*e()),-3.4+2.6*e(),-7+he(e)*3,1.8+1.8*e(),c>0?5:6);r(c*(Ce-1),-.98,-.12,.96,c>0?1:2);for(let h=0;h<46;h++){let d=Math.pow(e(),.8),u=2.5+6*d;r(c*(Ce+3.4+(e()-.42)*u*1.7),-3.2-10*d,-1+he(e)*(1.5+2*d),1.5+1.5*e()+1.5*d,(c>0?7:8)+2*(h%3))}}this.count=n.length/4;let a=new $s(1,22,15),o=new Wn;o.setAttribute("position",a.attributes.position),a.index&&o.setIndex(a.index),o.setAttribute("iPuff",new Fe(new Float32Array(n),4)),o.setAttribute("iSeed",new Fe(new Float32Array(s),2)),o.instanceCount=this.count,o.boundingSphere=new Ke(new k,1e4);let l=(c,h,d)=>({value:new k(c,h,d)});this.u={uTime:t.common.uTime,tNoise:t.common.tNoise,uEye:l(0,0,0),uLit:l(.66,.73,.82),uInk:l(.17,.225,.36),uMist:l(.22,.29,.44),uTint:l(0,0,0),uTintAt:l(0,0,0)},this.mesh=new jt(o,new _e({glslVersion:Se,vertexShader:sx,fragmentShader:rx,uniforms:this.u})),this.mesh.frustumCulled=!1,this.mesh.onBeforeRender=(c,h,d)=>this.u.uEye.value.setFromMatrixPosition(d.matrixWorld)}};var Ts=.27,Ro=class{constructor(){this.p=[],this.n=[],this.a=[],this.i=[]}v(t,e,n){return this.p.push(...t),this.n.push(...e),this.a.push(...n),this.p.length/3-1}quad(t,e,n,s){this.i.push(t,e,n,n,e,s)}body(t,e){let n=[];t.forEach(([s,r,a,o],l)=>{let c=t[Math.max(0,l-1)],h=t[Math.min(t.length-1,l+1)],d=-(h[2]+h[3]-(c[2]+c[3]))*.5/(h[0]-c[0]||1e-4),u=[];for(let f=0;f<=e;f++){let m=f/e*_t,v=Math.cos(m),g=Math.sin(m),p=d,y=v/(a||.001)*Math.max(a,o),E=g/(o||.001)*Math.max(a,o),M=Math.hypot(p,y,E),b=r+a*v,S=o*g,x=s<.052&&s>-.075&&v<-.05?1:0;u.push(this.v([s,b,S],[p/M,y/M,E/M],[0,0,s>.132?2:x,0]))}n.push(u)});for(let s=0;s<n.length-1;s++)for(let r=0;r<e;r++)this.quad(n[s][r],n[s+1][r],n[s][r+1],n[s+1][r+1])}feather(t,e,n,s,r,a,o,l,c=1){let h=Math.cos(s),d=Math.sin(s),u=[[0,.55],[.55,1],[.88,.8],[1,.14]],f=null;for(let[m,v]of u){let g=e*Ts+h*r*m,p=n+d*r*m,y=a*.5*v,E=typeof l=="function"?l(m):l,M=S=>this.v([p+h*y*S,o,(g-d*y*S)/Ts],[0,1,0],[c,t,E,S]),b=[M(-1),M(1)];f&&this.quad(f[0],b[0],f[1],b[1]),f=b}}build(){let t=new Wn;return t.setAttribute("position",new se(new Float32Array(this.p),3)),t.setAttribute("normal",new se(new Float32Array(this.n),3)),t.setAttribute("aPart",new se(new Float32Array(this.a),4)),t.setIndex(this.i),t}},Xi=[[.176,.024,.0015,.0015],[.158,.03,.0075,.006],[.138,.035,.0135,.0105],[.128,.039,.0225,.0195],[.106,.043,.0315,.0285],[.08,.034,.0335,.0315],[.05,.014,.041,.04],[.012,0,.0475,.0465],[-.03,0,.043,.042],[-.066,.008,.029,.029],[-.095,.014,.014,.017],[-.11,.016,.006,.012]];function ax(){let i=new Ro;i.body(Xi,10);let t=Math.PI/180;for(let e of[-1,1]){for(let n=0;n<6;n++)i.feather(e,.05+n*.082,.02,(88-n*2)*t,.098+n*.002,.034,5e-4*n,0);for(let n=0;n<7;n++)i.feather(e,.5+n*.052,.014-n*.002,(76-n*11.5)*t,.108+n*.006,.027,.003+6e-4*n,s=>s>.1&&s<.9?1:0);for(let n=0;n<8;n++)i.feather(e,.02+n*.082,.004,(84-n*5)*t,.056,.032,.007,n<3?1:0);for(let n=0;n<5;n++)i.feather(e,0+n*.15,-.006,30*t,.052,.026,.01,n<1?1:0)}for(let[e,n,s]of[[0,-2,.155],[1,2,.155],[2,-1,.198],[3,1,.198],[4,0,.235]])i.feather(0,n*.0075/Ts,0,(90-n*3.2)*t,s,.03,.001*e,0,2);return i.build()}function ox(){let i=new Ro;i.body([Xi[0],Xi[3],Xi[4],Xi[7],Xi[9],Xi[11]],4);for(let o of[-1,1]){let l=(p,y,E,M=0)=>i.v([p,0,y],[0,1,0],[1,o,E,M]),c=l(-.012,0,0),h=l(.045,0,1),d=l(.112,.02,0),u=l(-.018,.46,0),f=l(.045,.46,0),m=l(.128,.46,0);i.quad(c,u,h,f),i.quad(h,f,d,m);let v=[[-.004,1.06],[.03,1.07],[.062,1],[.092,.88],[.116,.72]],g=[[-.01,.74],[.014,.76],[.045,.72],[.078,.66],[.108,.58]].map(([p,y])=>l(p,y,1));i.quad(u,g[0],f,g[2]),i.i.push(g[0],g[1],g[2]),i.quad(f,g[2],m,g[4]),i.i.push(g[2],g[3],g[4]),v.forEach(([p,y],E)=>{let M=l(p,y,1,1),b=g[Math.max(0,E-1)],S=g[E];E?i.i.push(b,M,S):i.i.push(u,M,S)})}let t=(o,l)=>i.v([o,0,l/Ts],[0,1,0],[2,0,0,0]),e=t(0,-.012),n=t(0,.012),s=t(.15,-.03),r=t(.15,.03),a=t(.235,0);return i.quad(e,s,n,r),i.i.push(s,a,r),i.build()}var lx=`
${re}
in vec3 position, normal; in vec4 aPart;
in vec4 iPos, iFwd, iAnim;
uniform mat4 viewMatrix, projectionMatrix;
uniform float uTime, uCalm;
uniform vec4 uFeet[4];
out vec3 vN, vW; out vec4 vT; flat out vec2 vId; out float vZ, vShade, vWhite; uniform float uNear;
const float TAU = 6.2831853;
void main(){
  float seed = iAnim.x, fold = iAnim.y, crow = iPos.w;
  float hz = mix(5.6, 4.1, crow) + seed * 1.3;
  // \uB0A0\uAC2F\uC9D3 \uC0AC\uC774\uC0AC\uC774 \uBBF8\uB044\uB7EC\uC9C0\uB4EF \uB09C\uB2E4
  float glide = .42 + .58 * smoothstep(-.5, .15, sin(uTime * 1.9 + seed * 61.));
  float flap = iAnim.z * mix(1., glide, step(.99, iAnim.z));
  // \uC549\uC740 \uC0C8\uB3C4 \uAC00\uB054 \uB0A0\uAC1C\uB97C \uACE0\uCCD0 \uD3B8\uB2E4
  float shrug = smoothstep(.93, 1., sin(uTime * (.9 + seed) + seed * 113.)) * step(.2, fold) * uCalm;
  flap = flap * mix(1., uCalm, step(.2, fold)) + shrug * .35;
  float ph = uTime * hz * TAU * mix(1., .62, step(.2, fold)) + seed * 97.;
  float span = mix(${Ts.toFixed(3)}, .375, crow), chord = mix(1., 1.28, crow), body = mix(1., 1.13, crow);
  vec3 p, n = normal;
  float kind = aPart.x, tip = 0.;
  if (kind < .5) p = position * body;
  else if (kind < 1.5) {
    float s = position.z * span, sw = .47 * span, side = aPart.y;
    float a1 = flap * (.72 * sin(ph) + .10) + .10 + shrug * .5 + fold * .10;
    float a2 = a1 + flap * .74 * sin(ph - 1.15) - .05 - fold * .22;
    float y1 = mix(.02, .92, fold), y2 = mix(.20, 1.62, fold);
    vec3 d1 = vec3(-sin(y1) * cos(a1), sin(a1), cos(y1) * cos(a1));
    vec3 d2 = vec3(-sin(y2) * cos(a2), sin(a2), cos(y2) * cos(a2));
    float bend = smoothstep(sw * .8, sw * 1.2, s);
    float yy = mix(y1, y2, bend);
    vec3 back = vec3(-cos(yy), -.10, -sin(yy));
    p = vec3(.040, .030, .024) * body + d1 * min(s, sw) + d2 * max(s - sw, 0.);
    p += back * position.x * chord * mix(1., .80, fold) + vec3(0., position.y, 0.);
    n = normalize(cross(mix(d1, d2, bend), back)); n *= sign(n.y + 1e-4);
    p.z *= side; n.z *= side;
    tip = smoothstep(.62, 1.05, position.z);
  } else {
    float L = mix(1., .60, crow), W = mix(1., 1.9, crow), open = 1. + .35 * flap;
    float c = position.x * L;
    p = vec3(-.088 * body - c, .016 + position.y - c * .05 + c * flap * .10 * sin(ph + .7), position.z * ${Ts.toFixed(3)} * W * open * (1. + c * 1.5));
    n = vec3(0., 1., 0.);
  }
  p *= iAnim.w;
  vec3 f = normalize(iFwd.xyz), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f);
  float cr = cos(iFwd.w), sr = sin(iFwd.w);
  vec3 r2 = r * cr + u * sr, u2 = u * cr - r * sr;
  mat3 B = mat3(f, u2, r2);
  vec3 o = iPos.xyz;
  // \uB5A0\uC11C \uBC84\uD2F0\uB294 \uBAB8\uC758 \uC794\uBB3C\uACB0, \uBC1C\uC774 \uB2FF\uC73C\uBA74 \uC0B4\uC9DD \uAC00\uB77C\uC549\uB294 \uB4F1
  float still = step(.2, fold) * uCalm;
  o.y += still * (.010 * sin(uTime * (1.7 + seed * 1.6) + seed * 77.) + .010 * sin(uTime * 1.3 + o.x * 1.7));
  float press = 0.; vShade = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 q = o.xz - uFeet[i].xz; float d2 = dot(q, q);
    press += uFeet[i].w * exp(-d2 * 16.); vShade += uFeet[i].w * exp(-d2 * 9.);
  }
  o.y -= .034 * press;
  vec3 w = o + B * p;
  vec4 mv = viewMatrix * vec4(w, 1.);
  gl_Position = projectionMatrix * mv;
  vN = B * n; vW = w; vZ = -mv.z;
  vT = vec4(aPart.z, aPart.w, tip, crow);
  // \uBB34\uB9AC\uAC00 \uBAB8\uC744 \uD2C0 \uB54C \uD770 \uB0A0\uAC1C \uB05D\uC774 \uBB3C\uACB0\uCC98\uB7FC \uCC28\uB840\uB85C \uBC88\uCA4D\uC778\uB2E4
  float flash = pow(max(0., sin(o.x * .30 - o.y * .22 + o.z * .12 + uTime * 4.4 + seed * 1.5)), 7.) * (.35 + .65 * step(0., sin(ph + 1.)));
  vWhite = mix(1., mix(.25, 1., uNear), step(.2, fold));
  vId = vec2(300. + floor(seed * 84.) * 2. + step(.5, kind) * step(kind, 1.5), flash * (1. - step(.2, fold)));
  if (kind < .5) vT.y = position.x * 10. ;
}`,cx=`
${re}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vN, vW; in vec4 vT; flat in vec2 vId; in float vZ, vShade, vWhite;
uniform mat4 viewMatrix;
uniform vec3 uEye;
uniform float uNear;
uniform sampler2D tNoise;
${wo}
void main(){
  vec3 v = normalize(uEye - vW), n = normalize(vN);
  if (dot(n, v) < 0.) n = -n;
  float g = texture(tNoise, gl_FragCoord.xy / 640.).g;
  float white = step(.5, vT.x) * step(vT.x, 1.5) * (1. - step(.5, vT.w));
  float beak = step(1.5, vT.x);
  vec3 ink = mix(vec3(.088, .108, .165), vec3(.078, .084, .124), vT.w);
  vec3 base = mix(ink, mix(vec3(.60, .61, .62), vec3(.90, .90, .86), uNear), white * vWhite);
  base = mix(base, vec3(.20, .20, .24), beak);
  // \uAE43 \uC0AC\uC774\uB97C \uBE44\uC6CC \uB454 \uC605\uC740 \uD2C8
  float gap = smoothstep(.70, .96, abs(vT.y)) * uNear * step(.5, 1. - beak);
  float isBody = 1. - step(.5, mod(vId.x, 2.));
  gap *= 1. - isBody;
  base = mix(base, mix(vec3(.26, .31, .42), vec3(.52, .55, .60), white), gap * .75);
  vec3 edge, c = inkShade(base, n, v, vW, g, g, .45, edge);
  c += edge;
  // \uAC80\uC740 \uAE43\uC758 \uD478\uB978 \uC724\uAE30
  vec3 h = normalize(uKeyDir + v);
  c += (1. - white) * vec3(.040, .068, .118) * uKeyCol * smoothstep(.84, .93, dot(n, h) + (g - .5) * .3);
  // \uB0A0\uAC1C \uB05D\uC5D0\uC11C \uBC88\uCA4D\uC774\uB294 \uD770 \uBE5B
  float tip = vT.z * (1.15 * vId.y + .05);
  c = mix(c, vec3(.96, .97, .98), clamp(tip * 1.6, 0., .9));
  c *= 1. - .45 * clamp(vShade, 0., 1.);
  gColor = vec4(c, clamp(tip * 1.5, 0., 1.));
  vec3 vn = normalize(mat3(viewMatrix) * n);
  gInfo = vec4(vn.xy, vId.x, vZ);
}`,mc=i=>{let t=new Fe(new Float32Array(i*4),4);return t.setUsage(or),t},Co=class{constructor(t,e){this.slots=e,this.free=170;let n=e.length+this.free;this.u={...Gi,uTime:t.common.uTime,tNoise:t.common.tNoise,uCalm:{value:1},uFeet:{value:[new Kt,new Kt,new Kt,new Kt]},uEye:{value:new k}};let s=(a,o,l)=>{let c={pos:mc(o),fwd:mc(o),anim:mc(o),cap:o};return a.setAttribute("iPos",c.pos),a.setAttribute("iFwd",c.fwd),a.setAttribute("iAnim",c.anim),a.boundingSphere=new Ke(new k,1e5),a.instanceCount=0,c.mesh=new jt(a,new _e({glslVersion:Se,vertexShader:lx,fragmentShader:cx,side:We,uniforms:{...this.u,uNear:{value:l}}})),c.mesh.frustumCulled=!1,c.mesh.onBeforeRender=(h,d,u)=>{this.u.uEye.value.setFromMatrixPosition(u.matrixWorld)},c};this.far=s(ox(),n,0),this.near=s(ax(),1500,1),this.meshes=[this.far.mesh,this.near.mesh];let r=be(313);this.size=e.map(a=>.94+.16*a.seed),this.loops=Array.from({length:this.free},()=>({a:r()*_t,sp:(.22+.2*r())*(r()<.5?-1:1),R:9+15*r(),h:2+9*r()*r()-3*r(),e:.35+.4*r(),cx:(r()-.5)*16,w:.8+r(),seed:r(),crow:r()<.45?1:0})),this.key=""}write(t,e,n,s,r,a,o,l,c,h,d,u,f,m){let v=e*4,g=t.pos.array,p=t.fwd.array,y=t.anim.array;g[v]=n,g[v+1]=s,g[v+2]=r,g[v+3]=a,p[v]=o,p[v+1]=l,p[v+2]=c,p[v+3]=h,y[v]=d,y[v+1]=u,y[v+2]=f,y[v+3]=m}commit(t,e){t.mesh.geometry.instanceCount=e,t.mesh.visible=e>0;for(let n of[t.pos,t.fwd,t.anim])n.clearUpdateRanges(),n.addUpdateRange(0,e*4),n.needsUpdate=!0}strays(t,e,n=1,s=1){let r=Math.floor(this.free*n);for(let a=0;a<r;a++){let o=this.loops[a],l=o.a+o.sp*e,c=Math.cos(l),h=Math.sin(l),d=Math.sign(o.sp),u=o.cx+c*o.R,f=h*o.R*o.e,m=2.5+o.h+Math.sin(e*o.w+o.a*3)*.7;this.write(this.far,t++,u,m,f,o.crow,-h*d,.06*Math.cos(e*o.w+o.a*3),c*o.e*d,-.35*d,o.seed,0,1,(1+.2*o.seed)*s)}return t}flyby(t,e,n){let s=this.pass||=(()=>{let o=be(5150);return Array.from({length:20},(l,c)=>({t0:n+.06+c*.027+.04*o(),x:(o()-.5)*7.4,d:4.2+5.5*o(),vx:(o()-.5)*5.5,vy:9.5+4*o(),vz:2.2*(o()-.2),seed:o(),crow:o()<.45?1:0}))})(),r=t.matrixWorld.elements,a=0;for(let o of s){let l=e-o.t0;if(l<0||l>1.15)continue;let c=o.x+o.vx*l,h=-.62*o.d-.6+o.vy*l,d=-o.d+o.vz*l,u=v=>r[v]*c+r[4+v]*h+r[8+v]*d+r[12+v],f=v=>r[v]*o.vx+r[4+v]*o.vy+r[8+v]*(o.vz-3.5),m=Math.hypot(f(0),f(1),f(2));this.write(this.near,a++,u(0),u(1),u(2),o.crow,f(0)/m,f(1)/m*.8,f(2)/m,(o.seed-.5)*1.6,o.seed,0,1.15,1.15*Mt(19.86,19.62,e))}this.commit(this.near,a)}setFlock(t,e,n,{strays:s=1,size:r=1,vanish:a=null}={}){this.key="";let o=t.n;for(let l=0;l<o;l++){let c=t.settle[l],h=this.slots[l],d=this.size[l]*r;a&&(d*=a(l));let u=h.layer===3?.34:.03;this.write(this.far,l,yt(t.qx[l],t.px[l],e),yt(t.qy[l],t.py[l],e),yt(t.qz[l],t.pz[l],e),h.crow?1:0,yt(t.ex[l],t.fx[l],e),yt(t.ey[l],t.fy[l],e),yt(t.ez[l],t.fz[l],e),t.roll[l],h.seed,c*(h.layer===3?.34:.76),yt(1,u,Mt(.3,1,c)),d)}this.commit(this.far,this.strays(o,n,s,a?.9:1)),this.commit(this.near,0)}setDeck(t,e,n,s=.4,r=99){let a=t+":"+e,o=this.slots;if(this.key!==a){this.key=a;let l=0,c=0;for(let h=0;h<o.length;h++){let d=o[h],u=Math.abs(d.x-t),f=u<e&&(d.layer===0||d.layer===3)&&l<this.near.cap;if(u>r)continue;let m=d.layer===3?.34:.03,v=d.layer===3?.3+.1*d.seed:.7+.16*d.seed;this.write(f?this.near:this.far,f?l++:c++,d.x,d.y,d.z,d.crow?1:0,Math.cos(d.yaw),.05*(d.seed-.3),-Math.sin(d.yaw),(d.seed-.5)*.2,d.seed,v,m,this.size[h])}this.base=c,this.commit(this.near,l)}this.commit(this.far,this.strays(this.base,n,s))}};var $n=1/60,Es=1.7,vr=96,gc=40,_r=56,Ou=-72,Bu=-18,zu=-48,yr=[[1,46,19,-20],[2,37,18,-15],[3,27,14.5,-8],[4,16.5,10,-.5],[5,5.5,8.6,4.5],[6,-6,11,3],[7,-16.5,12.8,-3],[8,-25,9.5,-5],[9,-31,6,-3],[10,-36,4,0]];function hx(i,t){let e=Qt(i,1,9.999)-1,n=Math.floor(e),s=e-n,r=yr.length,a=yr[Math.max(0,n-1)],o=yr[n],l=yr[n+1],c=yr[Math.min(r-1,n+2)];for(let h=0;h<3;h++){let d=a[h+1],u=o[h+1],f=l[h+1],m=c[h+1];t[h]=.5*(2*u+(f-d)*s+(2*d-5*u+4*f-m)*s*s+(3*u-d-3*f+m)*s*s*s)}}var Po=class{constructor(t){let e=this.n=t.length;this.slots=t;for(let s of["px","py","pz","vx","vy","vz","qx","qy","qz","wx","wy","wz","sx","sy","sz","fx","fy","fz","ex","ey","ez","lag","arr","ang","rad","strand","rel","roll","hx","hz","settle","turnX","turnY","turnZ"])this[s]=new Float32Array(e);this.head=new Int32Array(vr*gc*_r+1),this.cell=new Int32Array(e),this.order=new Int32Array(e);let n=be(4242);for(let s=0;s<e;s++){let r=t[s];this.sx[s]=r.x,this.sy[s]=r.y,this.sz[s]=r.z,this.hx[s]=Math.cos(r.yaw),this.hz[s]=-Math.sin(r.yaw);let a=(20-r.x)/40;this.lag[s]=(1-a)*2.9+he(n)*.16,this.arr[s]=7.7+a*1.55+.22*n()+r.layer*.05,this.strand[s]=Math.floor(n()*3),this.ang[s]=n()*_t,this.rad[s]=Math.sqrt(n()),this.turnX[s]=he(n),this.turnY[s]=he(n),this.turnZ[s]=he(n),this.rel[s]=18.14+Math.pow(Math.abs(r.x)/20,.85)*.5+.17*n()+.03*r.layer}this.mode="",this.time=-1}guide(t,e,n){let s=e-this.lag[t];hx(s,n);let r=this.strand[t],a=s*1.55+r*_t/3,o=2.5+.9*Math.sin(s*1.9+r*2.1),l=(1.15+.75*Math.sin(s*2.7+r*1.7))*1.5,c=this.ang[t]+s*.6,h=this.rad[t]*l;n[0]+=Math.cos(c*1.3)*h*.8,n[1]+=Math.sin(a)*o*.72+Math.sin(c)*h*.72,n[2]+=Math.cos(a)*o*1.15+Math.cos(c)*h*1.1}start(t){let e=[0,0,0],n=[0,0,0];if(this.mode=t,this.steps=0,t==="gather"){this.time=3.4;for(let s=0;s<this.n;s++)this.guide(s,this.time,e),this.guide(s,this.time+.05,n),this.px[s]=e[0],this.py[s]=e[1],this.pz[s]=e[2],this.vx[s]=(n[0]-e[0])*20,this.vy[s]=(n[1]-e[1])*20,this.vz[s]=(n[2]-e[2])*20,this.fx[s]=this.vx[s],this.fy[s]=this.vy[s],this.fz[s]=this.vz[s],this.settle[s]=0,this.roll[s]=0}else{this.time=18;for(let s=0;s<this.n;s++)this.px[s]=this.sx[s],this.py[s]=this.sy[s],this.pz[s]=this.sz[s],this.vx[s]=this.vy[s]=this.vz[s]=0,this.fx[s]=this.hx[s],this.fy[s]=0,this.fz[s]=this.hz[s],this.settle[s]=1,this.roll[s]=0}for(let s=0;s<this.n;s++)this.normalizeF(s),this.qx[s]=this.px[s],this.qy[s]=this.py[s],this.qz[s]=this.pz[s],this.ex[s]=this.fx[s],this.ey[s]=this.fy[s],this.ez[s]=this.fz[s];this.ax=this.ax||new Float32Array(this.n),this.ay=this.ay||new Float32Array(this.n),this.az=this.az||new Float32Array(this.n),this.ax.fill(0),this.ay.fill(0),this.az.fill(0)}normalizeF(t){let e=Math.hypot(this.fx[t],this.fy[t],this.fz[t])||1;this.fx[t]/=e,this.fy[t]/=e,this.fz[t]/=e}grid(){let{n:t,px:e,py:n,pz:s,cell:r,head:a,order:o}=this;a.fill(0);for(let c=0;c<t;c++){let h=Qt((e[c]-Ou)/Es|0,1,vr-2),d=Qt((n[c]-Bu)/Es|0,1,gc-2),u=Qt((s[c]-zu)/Es|0,1,_r-2),f=(d*_r+u)*vr+h;r[c]=f,a[f]++}let l=0;for(let c=0;c<a.length;c++)l+=a[c],a[c]=l;for(let c=t-1;c>=0;c--)o[--a[r[c]]]=c}rules(t,e,n,s){let{n:r,px:a,py:o,pz:l,vx:c,vy:h,vz:d,head:u,order:f,ax:m,ay:v,az:g,settle:p}=this;for(let y=t;y<r;y+=2){if(p[y]>=.98){m[y]=v[y]=g[y]=0;continue}let E=a[y],M=o[y],b=l[y],S=(E-Ou)/Es,x=(M-Bu)/Es,_=(b-zu)/Es,P=Qt(Math.floor(S-.5),0,vr-2),A=Qt(Math.floor(x-.5),0,gc-2),I=Qt(Math.floor(_-.5),0,_r-2),F=0,N=0,D=0,C=0,B=0,U=0,H=0,V=0,G=0,j=0;for(let it=A;it<=A+1&&j<14;it++)for(let Tt=I;Tt<=I+1&&j<14;Tt++){let Y=(it*_r+Tt)*vr,at=u[Y+P],pt=u[Y+P+2];for(let Et=at;Et<pt;Et++){let st=f[Et];if(st===y)continue;let It=a[st]-E,ne=o[st]-M,Ct=l[st]-b,Jt=It*It+ne*ne+Ct*Ct;if(!(Jt>1.45)){if(Jt<.55){let ie=(.55-Jt)/(Jt+.03);F-=It*ie,N-=ne*ie,D-=Ct*ie}if(C+=c[st],B+=h[st],U+=d[st],H+=It,V+=ne,G+=Ct,++j>=14)break}}}if(j){let it=1/j;m[y]=F*e+(C*it-c[y])*n+H*it*s,v[y]=N*e+(B*it-h[y])*n+V*it*s,g[y]=D*e+(U*it-d[y])*n+G*it*s;let Tt=Math.hypot(m[y],v[y],g[y]);if(Tt>34){let Y=34/Tt;m[y]*=Y,v[y]*=Y,g[y]*=Y}}else m[y]=v[y]=g[y]=0}}step(){let{n:t,px:e,py:n,pz:s,vx:r,vy:a,vz:o,fx:l,fy:c,fz:h,ax:d,ay:u,az:f,sx:m,sy:v,sz:g,arr:p,settle:y,roll:E}=this;this.qx.set(e),this.qy.set(n),this.qz.set(s),this.ex.set(l),this.ey.set(c),this.ez.set(h),(this.eroll||=new Float32Array(t)).set(E);let M=this.time,b=this.mode==="gather";this.grid(),b?this.rules(this.steps&1,7.5,2.6,1.7):this.rules(this.steps&1,6,2.2,.4);let S=[0,0,0],x=[0,0,0];for(let _=0;_<t;_++){let P,A,I;if(b){let G=p[_]-M,j=Mt(1.75,1.1,G);if(P=d[_],A=u[_],I=f[_],j<1){this.guide(_,M,S),this.guide(_,M+.04,x);let Y=2.6,at=2.4;P+=(S[0]-e[_])*Y+((x[0]-S[0])*25-r[_])*at,A+=(S[1]-n[_])*Y+((x[1]-S[1])*25-a[_])*at,I+=(S[2]-s[_])*Y+((x[2]-S[2])*25-o[_])*at,P*=1-j,A*=1-j,I*=1-j}else{let Y=Mt(.25,.9,G)*.35;P*=Y,A*=Y,I*=Y}if(j>0){let Y=Math.max(G,.16),at=6/(Y*Y),pt=4/Y;P+=j*((m[_]-e[_])*at-r[_]*pt),A+=j*((v[_]+.25*Qt(G)-n[_])*at-a[_]*pt),I+=j*((g[_]-s[_])*at-o[_]*pt)}let it=Math.hypot(m[_]-e[_],v[_]-n[_],g[_]-s[_]),Tt=G<.35&&it<.5?1:0;y[_]+=(Tt-y[_])*(Tt?.1:.2)}else{let G=M-this.rel[_];if(G<0)P=A=I=0,r[_]=a[_]=o[_]=0;else{let j=Math.sign(m[_])||1,it=Math.min(1,Math.abs(m[_])/6),Tt=Mt(.34,0,G),Y=this.ang[_]<2.1?1:0,at=Math.sin(e[_]*.45+s[_]*.3+M*3.2),pt=j*(3+4.6*it)*(1-.45*Y)+this.turnX[_]*3.6-s[_]*.1,Et=15.5+this.turnY[_]*4.2+3.4*at-2.5*Y,st=Y?11+this.turnZ[_]*3.5:-3.5+this.turnZ[_]*4.6+e[_]*.08;P=(pt-r[_])*3.4+d[_]*.7+this.turnX[_]*14*Tt,A=(Et-a[_])*3+u[_]*.7+24*Tt,I=(st-o[_])*2.8+f[_]*.7+this.turnZ[_]*18*Tt,y[_]+=(0-y[_])*.16}}r[_]+=P*$n,a[_]+=A*$n,o[_]+=I*$n;let F=Math.hypot(r[_],a[_],o[_]),N=b?19:25;if(F>N){let G=N/F;r[_]*=G,a[_]*=G,o[_]*=G}e[_]+=r[_]*$n,n[_]+=a[_]*$n,s[_]+=o[_]*$n;let D=Mt(1.2,5,F)*(1-y[_]),C=yt(this.hx[_],r[_]/(F||1),D),B=yt(0,a[_]/(F||1)*.8,D),U=yt(this.hz[_],o[_]/(F||1),D),H=.16,V=(P*-h[_]+I*l[_])*D;E[_]+=(Qt(V*.035,-1,1)-E[_])*.1,l[_]+=(C-l[_])*H,c[_]+=(B-c[_])*H,h[_]+=(U-h[_])*H,this.normalizeF(_)}this.time+=$n,this.steps++}seek(t,e){if((this.mode!==t||e<this.time-$n*1.5)&&this.start(t),this.idle)return 1;let n=0;for(;this.time<e&&n++<480;)this.step();return Qt((e-(this.time-$n))/$n)}};var ux=`
${re}
in vec2 position; in vec4 iDrop, iLook;
uniform mat4 viewMatrix, projectionMatrix;
uniform float uTime, uStart, uAmt, uGround, uPxM, uSpread, uSpan; uniform vec2 uRes; uniform vec3 uCenter;
out vec2 vP; out float vA, vL, vZ, vBead, vW; out vec3 vCol;
void main(){
  float fall = iLook.x, len = iLook.y, seed = iLook.z, born = uStart + iDrop.w;
  float age = uTime - born;
  float span = uSpan;
  float y = span - mod(age * fall, span), run = floor(age * fall / span);
  vec3 o = uCenter + vec3((iDrop.x + fract(run * .37 + seed) * .8) * uSpread, uGround + y, iDrop.z * uSpread);
  len *= mix(1., uSpread, .5);
  vec3 dir = normalize(vec3(.085, -1., .02));
  vec4 a = viewMatrix * vec4(o, 1.), b = viewMatrix * vec4(o - dir * len, 1.);
  if (age < 0. || a.z > -.35 || b.z > -.35) { gl_Position = vec4(0., 0., 2., 1.); return; }
  vec4 A = projectionMatrix * a, B = projectionMatrix * b;
  vec2 pa = A.xy / A.w * uRes * .5, pb = B.xy / B.w * uRes * .5, d = pb - pa; float L = max(length(d), .001); d /= L;
  float k = uRes.y / 1080., z = -a.z;
  float line = clamp(.0016 * uPxM / z, .55 * k, 2.2 * k), bead = clamp(.0052 * uPxM / z, 1.0 * k, 6.5 * k) * (.7 + .6 * fract(seed * 9.1));
  float w = bead * 2.4 + 1.;
  float u = position.y * .5 + .5;
  vec2 p = pa + d * mix(-w, L, u) + vec2(-d.y, d.x) * position.x * w;
  gl_Position = vec4(p / (uRes * .5), 0., 1.);
  vP = vec2(position.x * w, mix(-w, L, u)); vL = L; vZ = z; vBead = bead; vW = line;
  float near = smoothstep(.5, 1.5, z);
  vA = uAmt * near * smoothstep(0., .5, y) * (.55 + .45 * fract(seed * 5.7));
  // \uC11C\uCABD(\uB4F1\uBD88)\uC740 \uB530\uB73B\uD558\uAC8C, \uB3D9\uCABD(\uB2EC)\uC740 \uCC28\uAC11\uAC8C
  float side = smoothstep(-1.6, 1.6, o.x - uCenter.x + (fract(seed * 3.3) - .5) * 1.6);
  vCol = mix(vec3(1., .80, .50), vec3(.84, .92, 1.), side);
}`,dx=`
${re}
in vec2 vP; in float vA, vL, vZ, vBead, vW; in vec3 vCol;
uniform sampler2D tInfo; out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < vZ) discard;
  float t = clamp(vP.y / vL, 0., 1.);
  float ln = smoothstep(vW + .6, vW - .4, abs(vP.x)) * step(0., vP.y) * step(vP.y, vL) * pow(1. - t, 1.4) * .50;
  float r = length(vP * vec2(1., .82)) / vBead;
  float bead = smoothstep(1.15, .7, r), halo = exp(-r * r * .9) * .35;
  float a = clamp(max(ln, bead), 0., 1.) * vA;
  vec3 c = mix(vec3(.80, .86, .94), vCol, clamp(bead + .3, 0., 1.));
  o = vec4(c * (a + halo * vA * .5), a * .8);
}`,Io=class{constructor(t){let e=be(1616),n=1500,s=new Float32Array(n*4),r=new Float32Array(n*4);for(let o=0;o<n;o++){let l=e()*Math.PI*2,c=.5+6.5*Math.sqrt(e());s.set([Math.cos(l)*c,0,Math.sin(l)*c,1.35*Math.pow(e(),.62)],o*4),r.set([6.4+2.2*e(),.13+.17*e(),e(),0],o*4)}let a=t.common;this.u={uTime:a.uTime,uRes:a.uRes,uPxM:a.uPxM,tInfo:a.tInfo,uStart:{value:15.28},uAmt:{value:1},uGround:{value:0},uSpread:{value:1},uSpan:{value:7.5},uCenter:{value:new k}},this.mesh=new jt(gr({iDrop:new Fe(s,4),iLook:new Fe(r,4)},n),new _e({glslVersion:Se,vertexShader:ux,fragmentShader:dx,uniforms:this.u,...Wi})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=20}};var fx=`
${re}
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uAt; uniform float uSize;
out vec2 vP; out float vZ;
void main(){ vec4 mv = viewMatrix * vec4(uAt, 1.); mv.xy += position.xy * uSize; vZ = -mv.z; vP = position.xy; gl_Position = projectionMatrix * mv; }`,px=`
${re}
in vec2 vP; in float vZ; uniform sampler2D tNoise, tInfo; uniform vec3 uCol; uniform float uAmt, uBack; out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  float r = length(vP); if (r > 1.) discard;
  float n = texture(tNoise, gl_FragCoord.xy / 900.).r, n2 = texture(tNoise, vP * .17 + .5).b;
  float a = pow(1. - smoothstep(.0, 1., r + (n2 - .5) * .22 * r), 2.2) * (.75 + .5 * n) * uAmt;
  a *= smoothstep(.02, uBack, z - vZ); // \uBD88\uBE5B\uC740 \uB4F1 \uB4A4\uB85C\uB9CC \uBC88\uC838 \uB4F1\uB871\uC758 \uC0C9\uC744 \uB36E\uC9C0 \uC54A\uB294\uB2E4
  o = vec4(uCol * a, a * .25);
}`,Lo=class{constructor(t,e=.5){let n=t.common;this.u={tNoise:n.tNoise,tInfo:n.tInfo,uAt:{value:new k},uSize:{value:1},uCol:{value:new k(1,.62,.28)},uAmt:{value:1},uBack:{value:e}},this.mesh=new jt(new Bi(2,2),new _e({glslVersion:Se,vertexShader:fx,fragmentShader:px,uniforms:this.u,...Wi})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}};var mx=`
${re}
in vec3 position, normal; in vec2 uv;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vN, vW, vL; out vec2 vUv; out float vZ;
#ifdef TINTED
in vec4 tint; out vec4 vTint;
uniform vec4 uBend; uniform float uBreath;   // \uBAA9\uC744 \uAD7D\uD788\uB294 \uCD95\uACFC \uAC01\uB3C4, \uC228
#endif
void main(){
  vec3 P = position, N = normal;
#ifdef TINTED
  vTint = tint;
  P.yz += N.yz * .010 * uBreath * smoothstep(.55, -.1, abs(P.x + .1)) * smoothstep(.45, .8, P.y);
  float k = smoothstep(.58, 1.02, P.x + (P.y - 1.1) * .35), cz = cos(uBend.z * k), sz = sin(uBend.z * k), cy = cos(uBend.w * k), sy = sin(uBend.w * k);
  vec2 q = P.xy - uBend.xy; q = vec2(cz * q.x - sz * q.y, sz * q.x + cz * q.y); N.xy = vec2(cz * N.x - sz * N.y, sz * N.x + cz * N.y);
  P = vec3(uBend.x + cy * q.x + sy * P.z, uBend.y + q.y, -sy * q.x + cy * P.z); N = vec3(cy * N.x + sy * N.z, N.y, -sy * N.x + cy * N.z);
#endif
  vec4 w = modelMatrix * vec4(P, 1.), mv = viewMatrix * w;
  gl_Position = projectionMatrix * mv;
  vN = mat3(modelMatrix) * N; vW = w.xyz; vL = position; vUv = uv; vZ = -mv.z;
}`,gx=`
${re}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vN, vW, vL; in vec2 vUv; in float vZ;
#ifdef TINTED
in vec4 vTint;
#endif
uniform mat4 viewMatrix;
uniform vec3 uEye, uColA, uColB, uTrim;
uniform vec4 uGrad, uFold, uTrimAt;   // uGrad: \uC2DC\uC791, \uB05D, \uBB3C\uB9DB / uFold: \uC8FC\uB984 \uC218, \uC138\uAE30, \uC2DC\uC791, \uB05D / uTrimAt: v \uC2DC\uC791, v \uB05D, u \uC911\uC2EC, u \uD3ED
uniform float uPale, uSoft, uId, uCrease, uRim, uGlow, uInkFade, uFaceOn, uSheen;
uniform vec4 uFaceBox;
uniform sampler2D tNoise, tFace;
${bs}
${wo}
void main(){
  vec3 v = normalize(uEye - vW), n = normalize(vN);
  if (dot(n, v) < 0.) n = -n;
  vec2 q = gl_FragCoord.xy / 640.;
  float g = texture(tNoise, q).g, big = texture(tNoise, vUv * vec2(1.3, .9) + uId * .137).r;
  // \uB5A0\uB09C \uC790\uB9AC\uAC00 \uBA39\uBB3C\uCC98\uB7FC \uD480\uB9B0\uB2E4
  if (uInkFade > 0. && texture(tNoise, vW.xy * .42 + vW.z * .3).r * .75 + g * .25 < uInkFade) discard;
  float t = smoothstep(uGrad.x, uGrad.y, vUv.y + (big - .5) * uGrad.z);
  vec3 base = mix(uColA, uColB, t);
#ifdef TINTED
  base = vTint.rgb;
#endif
  base *= .93 + .14 * big;
  if (uTrimAt.y > uTrimAt.x) {
    float tr = step(uTrimAt.x, vUv.y) * step(vUv.y, uTrimAt.y);
    base = mix(base, uTrim, tr);
  }
  if (uTrimAt.w > 0.) { float du = abs(fract(vUv.x - uTrimAt.z + .5) - .5); base = mix(base, uTrim, step(du, uTrimAt.w)); }
  // \uC758\uC2B5\uC120: \uB05D\uC774 \uAC00\uB298\uC5B4\uC9C0\uB294 \uBD93 \uC8FC\uB984
  float ink = 0.;
  if (uFold.y > 0.) {
    float x = vUv.x * uFold.x + (texture(tNoise, vec2(vUv.y * .22, uId * .31)).r - .5) * .9;
    float k = floor(x), h = hash11(k + uId * 3.1), h2 = hash11(k * 1.7 + uId);
    float v0 = mix(uFold.z, uFold.w, h * .55), v1 = mix(v0, uFold.w, .45 + .55 * h2);
    float taper = smoothstep(v0, mix(v0, v1, .35), vUv.y) * smoothstep(v1, mix(v0, v1, .55), vUv.y);
    float d = abs(fract(x) - .5) / max(fwidth(x), 1e-4);
    float w = (1.9 - .6 * step(.6, h)) * taper * clamp(3.2 / vZ, .25, 1.3);
    ink = smoothstep(w + .5, w - .5, d) * taper * uFold.y * step(.12, h2) * smoothstep(.45, .12, fwidth(x));
  }
  if (uFaceOn > 0. && vL.x > 0.) {
    vec4 f = texture(tFace, (vL.zy - uFaceBox.xy) / uFaceBox.zw);
    base = mix(base, f.rgb / max(f.a, .001), f.a);
  }
  vec3 edge, c = inkShade(base, n, v, vW, g, big, uRim, edge);
  c = mix(c, base * mix(uShade, uKeyCol, .80) + base * uLampCol * .35 * exp(-length(uLamp - vW) / uLampR), uSoft) + edge; // \uC5BC\uAD74\uC740 \uADF8\uB298\uC774 \uC838\uB3C4 \uD45C\uC815\uC774 \uC77D\uD788\uAC8C
  if (uSheen > 0.) { vec3 h = normalize(uKeyDir + v); c += uSheen * uKeyCol * smoothstep(.90, .97, dot(n, h) + (texture(tNoise, vec2(vUv.x * 2.4, vUv.y * .2)).g - .5) * .28); }
  // \uBA38\uB9AC\uCE74\uB77D\uC758 \uACB0\uC740 \uBA39 \uC0AC\uC774\uB85C \uBE44\uCE58\uB294 \uC605\uC740 \uC120\uC774\uB2E4
  c = mix(c, mix(vec3(.045, .048, .07), c + vec3(.085, .095, .125), uPale), ink * .82);
#ifdef LANTERN
  // \uBE44\uB2E8 \uC548\uCABD\uC758 \uCD1B\uBD88: \uAC00\uC6B4\uB370\uAC00 \uBC1D\uACE0 \uAC00\uC7A5\uC790\uB9AC\uB85C \uC0C9\uC774 \uC9D9\uC5B4\uC9C4\uB2E4
  float core = pow(max(dot(n, v), 0.), 1.6) * (1. - .55 * pow(abs(vUv.y - .5) * 2., 2.)) * mix(1., .40, t);
  c = base * (.62 + .25 * uGlow) + vec3(1., .74, .34) * core * uGlow * 1.05;
  c = mix(c, vec3(.12, .05, .05), ink * .5);
#endif
  gColor = vec4(c, uGlow * .55);
  vec3 vn = normalize(mat3(viewMatrix) * n);
  gInfo = vec4(vn.xy, uId + uCrease * .875, vZ);
}`,xc=(i,t=[1,1,1])=>({value:new k(...i||t)}),No=(i,t=[0,0,0,0])=>({value:new Kt(...i||t)}),Do=class{constructor(t){this.shared={...Gi,tNoise:{value:t.noise},uEye:{value:new k},uInkFade:{value:0}},this.next=1,this.nextThin=480,this.blank=new Vn(new Uint8Array(4),1,1),this.blank.needsUpdate=!0}ink(t){let e=t.id??(t.thin?this.nextThin++:this.next++);return new _e({defines:{...t.tinted&&{TINTED:1},...t.lantern&&{LANTERN:1}},glslVersion:Se,vertexShader:mx,fragmentShader:gx,side:t.side??We,uniforms:{...this.shared,...t.tinted&&{uBend:{value:new Kt(...t.bend,0,0)},uBreath:{value:0}},uId:{value:e},uColA:xc(t.color),uColB:xc(t.to||t.color),uTrim:xc(t.trim),uGrad:No(t.grad,[0,1,.3,0]),uFold:No(t.fold),uTrimAt:No(t.trimAt),uCrease:{value:t.crease??.5},uRim:{value:t.rim??1},uGlow:{value:t.glow??0},uSheen:{value:t.sheen??0},uSoft:{value:t.soft??0},uPale:{value:t.pale?1:0},uFaceOn:{value:t.face?1:0},tFace:{value:t.face||this.blank},uFaceBox:No(t.faceBox,[0,0,1,1])}})}},Pe=class extends jt{constructor(t,e,n,s=!0){super(new Ge,n),this.rows=t,this.cols=e,this.closed=s;let r=this.w=e+1,a=t*r,o=[];this.P=new Float32Array(a*3),this.N=new Float32Array(a*3);let l=new Float32Array(a*2);for(let d=0;d<t;d++)for(let u=0;u<r;u++)if(l[(d*r+u)*2]=u/e,l[(d*r+u)*2+1]=d/(t-1),d<t-1&&u<e){let f=d*r+u;o.push(f,f+1,f+r,f+r,f+1,f+r+1)}let c=this.geometry,h=(d,u)=>{let f=new se(d,u);return f.setUsage(or),f};c.setAttribute("position",h(this.P,3)),c.setAttribute("normal",h(this.N,3)),c.setAttribute("uv",new se(l,2)),c.setIndex(o),c.boundingSphere=new Ke(new k,1e4),this.frustumCulled=!1}shape(t){let{rows:e,cols:n,w:s,P:r}=this,a=[0,0,0];for(let o=0;o<e;o++)for(let l=0;l<=n;l++){let c=(o*s+l)*3;if(this.closed&&l===n){let h=o*s*3;r[c]=r[h],r[c+1]=r[h+1],r[c+2]=r[h+2];continue}t(o/(e-1),l/n,a,o,l),r[c]=a[0],r[c+1]=a[1],r[c+2]=a[2]}return this.normals(),this}normals(){let{rows:t,cols:e,w:n,P:s,N:r,closed:a}=this;for(let o=0;o<t;o++)for(let l=0;l<=e;l++){let c=Math.max(0,o-1),h=Math.min(t-1,o+1),d=l===0?a?e-1:0:l-1,u=l===e?a?1:e:l+1,f=(c*n+l)*3,m=(h*n+l)*3,v=(o*n+d)*3,g=(o*n+u)*3,p=(o*n+l)*3,y=s[m]-s[f],E=s[m+1]-s[f+1],M=s[m+2]-s[f+2],b=s[g]-s[v],S=s[g+1]-s[v+1],x=s[g+2]-s[v+2],_=E*x-M*S,P=M*b-y*x,A=y*S-E*b,I=Math.hypot(_,P,A)||1;r[p]=_/I,r[p+1]=P/I,r[p+2]=A/I}this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.normal.needsUpdate=!0}},hn=(i,t,e=1)=>[i[0]+t[0]*e,i[1]+t[1]*e,i[2]+t[2]*e],Uo=(i,t)=>[i[0]-t[0],i[1]-t[1],i[2]-t[2]],Kn=(i,t,e)=>[i[0]+(t[0]-i[0])*e,i[1]+(t[1]-i[1])*e,i[2]+(t[2]-i[2])*e],vc=(i,t)=>i[0]*t[0]+i[1]*t[1]+i[2]*t[2],Mr=(i,t)=>[i[1]*t[2]-i[2]*t[1],i[2]*t[0]-i[0]*t[2],i[0]*t[1]-i[1]*t[0]],ku=i=>Math.hypot(i[0],i[1],i[2]),cn=i=>{let t=ku(i)||1;return[i[0]/t,i[1]/t,i[2]/t]};function _c(i,t,e,n,s){let r=Uo(t,i),a=Math.min(ku(r),(e+n)*.999),o=cn(r),l=(e*e-n*n+a*a)/(2*a),c=Math.sqrt(Math.max(0,e*e-l*l)),h=Uo(s,[o[0]*vc(s,o),o[1]*vc(s,o),o[2]*vc(s,o)]);return h=cn(h),[i[0]+o[0]*l+h[0]*c,i[1]+o[1]*l+h[1]*c,i[2]+o[2]*l+h[2]*c]}function Sr(i,t,e,n,s,r){let a=[],o=i.bend??.16;for(let l=0;l<i.rows;l++){let c=Math.pow(l/(i.rows-1),i.skew||1),h,d;if(c<.5-o)h=Kn(t,e,c*2),d=cn(Uo(e,t));else if(c>.5+o)h=Kn(e,n,c*2-1),d=cn(Uo(n,e));else{let m=(c-.5+o)/(2*o),v=1-m,g=Kn(t,e,1-2*o),p=Kn(e,n,2*o);h=[0,1,2].map(y=>v*v*g[y]+2*v*m*e[y]+m*m*p[y]),d=cn([0,1,2].map(y=>v*(e[y]-g[y])+m*(p[y]-e[y])))}let u=cn(Mr(s,d)),f=Mr(d,u);a.push([h,u,f,r(c)])}return i.shape((l,c,h,d)=>{let[u,f,m,v]=a[d],g=c*_t,p=Math.cos(g),y=Math.sin(g);for(let E=0;E<3;E++)h[E]=u[E]+f[E]*p*v[0]+m[E]*y*v[1];if(v[2]){let E=Math.max(0,-(f[1]*p+m[1]*y));h[1]-=v[2]*Math.pow(E,1.4),v[3]&&(h[0]+=v[3]*E)}}),a}var xx=i=>({f:le([[-.12,.046],[-.11,.0625],[-.092,.0715],[-.062,.0752],[-.025,.0775],[.01,.079],[.045,.081],[.075,.074],[.1,.056],[.116,.033],[.124,.006]]),b:le([[-.12,-.04],[-.11,-.028],[-.094,-.004],[-.074,.03],[-.05,.06],[-.02,.084],[.02,.096],[.06,.096],[.09,.078],[.112,.046],[.124,.006]]),w:le([[-.12,.01],[-.11,.0255-.0035*i],[-.092,.042-.0055*i],[-.062,.056-.0035*i],[-.03,.0655-.001*i],[0,.0705],[.03,.0722],[.06,.0708],[.085,.061],[.108,.039],[.124,.006]]),soft:i}),un=(i,t,e)=>Math.exp(-(((i-t)/e)**2));function yc(i,t,e,n=0){let s=Math.cos(e),r=Math.sin(e),a=.92,o=Math.sign(s)*Math.pow(Math.abs(s),a),c=Math.sign(r)*Math.pow(Math.abs(r),a)*(i.w(t)+n),h=i.f(t),d=i.b(t),u=(h-d)*.5+o*((h+d)*.5+n);if(s>0&&!n){let f=1-.28*i.soft;u+=(.0185*f*un(t,-.024,.0125)+.012*f*un(t,-.006,.02))*un(c,0,.0105-.001*i.soft),u+=.005*un(t,-.0515,.0052)*un(c,0,.014)+.0052*un(t,-.062,.0055)*un(c,0,.012),u-=.0052*un(t,.008,.016)*(un(c,.03,.016)+un(c,-.03,.016)),u+=.005*un(t,-.094,.014)*un(c,0,.02)}return[u,t,c]}var As=[-.09,-.125,.18,.18],br=512;function Hu(i,t=!1){let e=document.createElement("canvas");e.width=e.height=br;let n=e.getContext("2d"),s=m=>(m-As[0])/As[2]*br,r=m=>br-(m-As[1])/As[3]*br,a=br/As[2],o=(m,v,g,p=1)=>{n.fillStyle=g,n.globalAlpha=p;let y=46;for(let E=0;E<=y;E++){let M=E/y*(m.length-1),b=Math.min(m.length-2,Math.floor(M)),S=M-b,x=m[Math.max(0,b-1)],_=m[b],P=m[b+1],A=m[Math.min(m.length-1,b+2)],I=F=>.5*(2*_[F]+(P[F]-x[F])*S+(2*x[F]-5*_[F]+4*P[F]-A[F])*S*S+(3*_[F]-x[F]-3*P[F]+A[F])*S*S*S);n.beginPath(),n.arc(s(I(0)),r(I(1)),Math.max(.35,v*a*.5*I(2)),0,_t),n.fill()}n.globalAlpha=1},l=(m,v,g,p,y)=>{let E=n.createRadialGradient(s(m),r(v),0,s(m),r(v),g*a);E.addColorStop(0,p.replace("A",y)),E.addColorStop(.55,p.replace("A",y*.55)),E.addColorStop(1,p.replace("A",0)),n.fillStyle=E,n.fillRect(s(m)-g*a,r(v)-g*a,2*g*a,2*g*a)},c=i==="her",h="#14141c";for(let m of[-1,1]){l(m*.04,-.03,.027,c?"rgba(226,120,112,A)":"rgba(196,104,72,A)",c?.5:.3),l(m*.032,.01,.022,"rgba(170,92,80,A)",c?.2:.16),c?o([[m*.0155,.0315,.25],[m*.026,.0365,1],[m*.038,.0355,.9],[m*.05,.0275,.15]],.0036,h,.85):o([[m*.0135,.0325,.7],[m*.024,.0365,1.1],[m*.039,.0355,.9],[m*.052,.0265,.2]],.006,h,.92);let v=.006,g=c?1.06:.92,p=m*.0345;t?(o([[p-m*.0145,v+6e-4,.4],[p-m*.007,v-.0044,1],[p+m*.001,v-.006,1.25],[p+m*.011,v-.0036,1.05],[p+m*.019,v+.0016,.25]],.0042,h),o([[p-m*.012,v+.0076,.2],[p,v+.0098,.7],[p+m*.013,v+.0062,.2]],.0015,h,.4)):(n.fillStyle="rgba(250,246,238,.95)",n.beginPath(),n.ellipse(s(p),r(v-6e-4),.0128*a,.006*a*g,0,0,_t),n.fill(),n.fillStyle=h,n.beginPath(),n.ellipse(s(p-m*6e-4),r(v+2e-4),.0064*a,.0071*a*g,0,0,_t),n.fill(),n.fillStyle="rgba(255,255,255,.95)",n.beginPath(),n.arc(s(p+.0018),r(v+.003),.0014*a,0,_t),n.fill(),o([[p-m*.015,v-.0026,.5],[p-m*.0085,v+.0046,1],[p+m*.001,v+.0072,1.3],[p+m*.011,v+.004,1.35],[p+m*.019,v+(c?.0044:4e-4),.3]],.004,h),o([[p-m*.008,v-.006,.2],[p+m*.001,v-.0076,.8],[p+m*.011,v-.0044,.2]],.0018,h,.55),o([[p-m*.012,v+.0098,.2],[p,v+.0132,.8],[p+m*.013,v+.0088,.2]],.0015,h,.45)),o([[m*.0086,-.029,.3],[m*.008,-.0322,1],[m*.0046,-.033,.4]],.0016,"#8a5346",.55)}let d=c?"#b23a3c":"#a8594a",u=c?.012:.0155;n.fillStyle=d,n.globalAlpha=c?.95:.7,n.beginPath(),n.moveTo(s(-u),r(-.056)),n.quadraticCurveTo(s(-u*.45),r(-.0485),s(0),r(-.052)),n.quadraticCurveTo(s(u*.45),r(-.0485),s(u),r(-.056)),n.quadraticCurveTo(s(0),r(c?-.07:-.067),s(-u),r(-.056)),n.fill(),n.globalAlpha=1,o([[-u*1.12,-.0552,.3],[-u*.4,-.0566,1],[0,-.0558,.8],[u*.4,-.0566,1],[u*1.12,-.0552,.3]],.0015,"#4a1c20",.9),c&&(n.fillStyle="#b8383a",n.beginPath(),n.ellipse(s(0),r(.0475),.0034*a,.005*a,0,0,_t),n.fill());let f=new Ys(e);return f.premultiplyAlpha=!0,f.generateMipmaps=!0,f.minFilter=rn,f.anisotropy=4,f.colorSpace=on,f}var Fo=class extends Le{constructor(t,e){super();let n=e==="her",s=xx(n?1:0);this.open=Hu(e),this.shut=Hu(e,!0);let r=n?[.965,.865,.79]:[.905,.745,.61];this.skinMat=t.ink({color:r,face:this.open,faceBox:As,crease:0,rim:.8,soft:.72});let a=new Pe(44,56,this.skinMat);a.shape((u,f,m)=>{let v=-.12+.244*(.5-.5*Math.cos(u*Math.PI)),g=yc(s,v,f*_t);m[0]=g[0],m[1]=g[1],m[2]=g[2]}),this.add(a);let o=t.ink({color:[.07,.074,.105],to:[.115,.125,.17],grad:[.1,.9,.3,0],crease:.2,sheen:.1,fold:[34,.9,0,1],pale:!0});this.hairMat=o;let l=n?le([[0,.074],[.35,.068],[.85,.05],[1.2,.026],[1.45,-.012],[1.75,-.05],[2.2,-.078],[Math.PI,-.088]]):le([[0,.066],[.45,.061],[.9,.044],[1.15,.016],[1.34,-.02],[1.48,-.012],[1.66,.002],[1.95,-.014],[2.4,-.038],[Math.PI,-.052]]),c=n?le([[0,.006],[.8,.013],[1.5,.018],[2.4,.016],[Math.PI,.016]]):le([[0,.006],[1.4,.007],[Math.PI,.01]]),h=new Pe(20,48,o);h.shape((u,f,m)=>{let v=f*_t,g=Math.abs(v>Math.PI?v-_t:v),p=l(g),y=yt(p,.1245,Math.sin(u*Math.PI/2)),E=n?.006*un(Math.sin(v),0,.1)*(Math.cos(v)>0?1:0)*Mt(0,.3,u)*(1-u):0,M=yc(s,y,v,c(g)*Mt(-.02,.22,u)*(1-.35*u)+.0025-E);m[0]=M[0],m[1]=M[1]+.004*u+.006*Mt(.8,1,u),m[2]=M[2]}),this.add(h);let d=(u,f,m,v,g,p,y,E=9,M=12)=>{let b=new Pe(E,M,u);return b.shape((S,x,_)=>{let P=S*Math.PI,A=x*_t;_[0]=Math.sin(P)*Math.cos(A)*g,_[1]=-Math.cos(P)*p,_[2]=Math.sin(P)*Math.sin(A)*y}),b.position.set(f,m,v),this.add(b),b};if(this.ball=d,n){let u=t.ink({color:[.9,.7,.3],to:[.98,.84,.5],crease:.2}),f=t.ink({color:[.72,.2,.2],crease:.2});for(let v of[-1,1]){let g=new Pe(34,10,o);g.shape((p,y,E)=>{let M=p*_t,b=y*_t,S=.0135+.0035*Math.sin(M*.5)**2,x=-Math.cos(M),_=Math.sin(M),P=-.02-.012*(1+x),A=.166+x*.053,I=Math.sin(b)*S,F=_*.03+_*Math.cos(b)*S,N=v*.72,D=Math.cos(N),C=Math.sin(N);E[0]=P+I*D+F*C,E[1]=A+x*Math.cos(b)*S,E[2]=v*(.034+.016*(1+x))-I*C+F*D}),this.add(g),d(u,-.018,.121,v*.03,.019,.009,.019)}d(o,-.06,.09,0,.04,.036,.046),d(u,.03,.126,0,.007,.01,.016),d(f,.036,.127,0,.005,.005,.005);let m=new Pe(5,8,u);m.shape((v,g,p)=>{let y=g*_t,E=.0036;p[0]=-.062+Math.cos(y)*E,p[1]=.108+Math.sin(y)*E,p[2]=(v-.5)*.17}),this.add(m);for(let v of[-1,1])d(u,-.062,.108,v*.088,.008,.008,.008),d(f,-.062,.094,v*.088,.0042,.007,.0042)}else{let u=t.ink({color:r,crease:0,soft:.6});for(let p of[-1,1])d(u,-.006,-.01,p*.0735,.013,.022,.0075).rotation.z=.15;let f=new Pe(12,16,o),m=le([[0,.03],[.16,.0185],[.34,.0165],[.62,.025],[.85,.0215],[1,.002]]);f.shape((p,y,E)=>{let M=y*_t,b=m(p);E[0]=Math.cos(M)*b-.012-p*.01,E[1]=.12+p*.066,E[2]=Math.sin(M)*b}),this.add(f);let v=new Pe(5,44,t.ink({color:[.2,.36,.58],crease:.2}));v.shape((p,y,E)=>{let M=y*_t,b=.5-.5*Math.cos(M),S=yt(.05,-.008,b)+(p-.5)*.024,x=yc(s,S,M,.0115+.003*Math.sin(p*Math.PI));E[0]=x[0],E[1]=x[1],E[2]=x[2]}),this.add(v);let g=new Pe(6,12,t.ink({color:[.92,.88,.78]}));g.shape((p,y,E)=>{let M=y*_t,b=.0205+.002*Math.sin(p*Math.PI);E[0]=Math.cos(M)*b-.0145,E[1]=.131+p*.011,E[2]=Math.sin(M)*b}),this.add(g)}}blink(t){this.skinMat.uniforms.tFace.value=t?this.shut:this.open}};var Mc=i=>{let t=le(i.map(n=>[n[0],n[1]])),e=le(i.map(n=>[n[0],n[2]]));return n=>[t(n),e(n)]},Vu=(i,t,e)=>{let n=Qt(.5+.5*(i-t)/e);return yt(t,i,n)+e*n*(1-n)};function Rs(i,t,e,n){let s=i.rows,r=[],a=[];for(let o=0;o<s;o++)r.push(t(o/(s-1)));for(let o=0;o<s;o++){let l=o/(s-1),c=r[Math.max(0,o-1)],h=r[Math.min(s-1,o+1)],d=cn([h[0]-c[0],h[1]-c[1],h[2]-c[2]]),u=e(l,r[o],d);if(n){let f=Mr(d,u),m=n(l),v=Math.cos(m),g=Math.sin(m);u=[u[0]*v+f[0]*g,u[1]*v+f[1]*g,u[2]*v+f[2]*g]}a.push(u)}i.shape((o,l,c,h)=>{let d=(l-.5)*2,u=r[h],f=a[h];c[0]=u[0]+f[0]*d,c[1]=u[1]+f[1]*d,c[2]=u[2]+f[2]*d})}var vx=(i,t)=>{let e=i.length-1,n=Qt(t,0,.99999)*e,s=Math.floor(n),r=n-s,a=i[Math.max(0,s-1)],o=i[s],l=i[s+1],c=i[Math.min(e,s+2)];return[0,1,2].map(h=>.5*(2*o[h]+(l[h]-a[h])*r+(2*a[h]-5*o[h]+4*l[h]-c[h])*r*r+(3*o[h]-a[h]-3*l[h]+c[h])*r*r*r))},Oo=class extends Le{constructor(t,e,n){super(),Object.assign(this,n),this.W=t,this.head=new Fo(t,e),this.head.scale.setScalar(this.headScale),this.add(this.head)}part(t,e,n,s=!0){let r=new Pe(t,e,this.W.ink(n),s);return this.add(r),r}hand(t,e=1){let n=new Le,s=this.W.ink({soft:.45,...t}),r=[],a=(o,l)=>{let c=new Pe(o,l,s);return n.add(c),c};a(9,12).shape((o,l,c)=>{let h=o*Math.PI,d=l*_t,u=Math.sin(h);c[0]=.04-Math.cos(h)*.047,c[1]=u*Math.cos(d)*.016,c[2]=u*Math.sin(d)*.0315});for(let o=0;o<5;o++)r.push(a(11,8));return n.scale.setScalar(e),n.curl=o=>{n.at!==void 0&&Math.abs(n.at-o)<.01||(n.at=o,r.forEach((l,c)=>{let h=c===4,d=h?.06:.072-Math.abs(c-1.3)*.007,u=h?.01:.0087,f=h?-.026:(c-1.5)*.0152,m=h?-.55+.25*o:0;l.shape((v,g,p)=>{let y=v*d,E=(h?.35+.5*o:.28+1.75*o)*v,M=u*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,v-.8)/.2,2)))*(v<.04?v/.04:1),b=g*_t,S=(h?.35+.5*o:.28+1.75*o)/d,x=Math.sin(S*y)/S,_=-(1-Math.cos(S*y))/S,P=Math.sin(E),A=Math.cos(E),I=x+P*Math.cos(b)*M,F=Math.sin(b)*M;p[0]=(h?.03:.074)+I*Math.cos(m)-F*Math.sin(m)*0,p[1]=_+A*Math.cos(b)*M,p[2]=f+F+I*Math.sin(m)})}))},n.curl(.18),this.add(n),n}bones(t,e){let{walk:n}=e,s={},r=this.hip,a=n.s(t),o=s.go=n.go(t),l=s.ph=n.phase(t),c=e.slope||0,h=Math.cos(_t*t/Ln),d=-.011*o-.015*h*o+.0035*Math.sin(t*2.1)*(1-o),u=.012*Math.sin(l)*o,f=.11*Math.cos(l)*o,m=-.1*Math.cos(l)*o,v=(e.lean||0)+.045*o;s.spine=g=>{let p=(g-r)/(this.sh-r);return[Math.tan(v)*(g-r)*(.6+.4*Qt(p)),g+d,u*(1-.7*Qt(p))]},s.yaw=g=>yt(f,m,Qt((g-r)/(this.sh-r))),s.slope=c;for(let g of[1,-1]){let p=s.spine(r),y=[p[0]+g*this.hw*Math.sin(f),p[1],p[2]+g*this.hw*Math.cos(f)],E=n.foot(g,t),M=E.x-a,b=E.pitch,S=b>=0?[-.072,.034]:[.085,-.123],x=Math.cos(b),_=Math.sin(b),P=[M+S[0]+x*S[1]-_*.072,c*M+E.lift+_*S[1]+x*.072,g*this.fw],A=_c(y,P,this.thigh,this.shin,[1,0,g*.08]);s[g]={hip:y,knee:A,ank:P,foot:E,x:M,th:b}}for(let g of[1,-1]){let p=s.spine(this.sh),y=this.sw,E=[p[0]+g*y*Math.sin(m),p[1],p[2]+g*y*Math.cos(m)],M=-g*Math.cos(l)*o*(e.swing??1),b=.05+M*(M>0?.42:.5),S=b+.24+.24*Math.max(0,M),x=this.armOut,_=hn(E,[Math.sin(b)*this.ua,-Math.cos(b)*this.ua,g*x],1),P=hn(_,[Math.sin(S)*this.fa,-Math.cos(S)*this.fa,g*x*.25],1),A=e.reach||0;if(A>0){let I=e.hands[g],F=Kn(P,I,A);F[1]+=.05*Math.sin(Math.PI*A),_=_c(E,F,this.ua,this.fa,[-.25,-1,g*.45]),P=F}s[g].sh=E,s[g].el=_,s[g].wr=P}return s}setHand(t,e,n,s){let r=cn([e[n].wr[0]-e[n].el[0],e[n].wr[1]-e[n].el[1],e[n].wr[2]-e[n].el[2]]),a=Mt(.5,1,s.reach||0),o=cn(Kn(r,s.palm?.[n]||r,a)),l=new k(...o),c=new k(0,1,0),h=new k(0,0,1).addScaledVector(l,-l.z).normalize(),d=new k(0,0,n).addScaledVector(l,-l.z*n).normalize(),u=new k().crossVectors(h,l).normalize().multiplyScalar(s.flip?-1:1),f=d.lerp(u,a).normalize(),m=new k().crossVectors(l,f).normalize();f.crossVectors(m,l),t.matrixAutoUpdate=!1;let v=t.scale.x;t.matrix.makeBasis(l.multiplyScalar(v),f.multiplyScalar(v),m.multiplyScalar(v*(n>0?1:-1))),t.matrix.setPosition(...e[n].wr),t.curl(yt(.34,.62,a))}trim(t,...e){for(let n of e.flat())n.visible=!t}setHead(t,e,n){let s=t.spine(this.neckTop),r=this.head;r.position.set(s[0]+this.chinOut,s[1]+this.headUp,s[2]),r.rotation.set((n.tilt||0)+.012*Math.sin(t.ph)*t.go,(n.turn||0)+.03*Math.cos(t.ph)*t.go,-(n.nod||0)-.02*t.go*Math.cos(_t*e/Ln),"YZX")}torsoAt(t,e,n,s=0){let r=this.torso(e),a=t.spine(e),o=t.yaw(e),l=Math.cos(n)*(r[0]+s),c=Math.sin(n)*(r[1]+s);return[a[0]+l*Math.cos(o)+c*Math.sin(o),a[1],a[2]+c*Math.cos(o)-l*Math.sin(o)]}fillTorso(t,e,n,s,r=0,a=0,o=_t){t.shape((l,c,h)=>{let d=yt(a,o,c),u=yt(n,typeof s=="function"?s(Math.abs(d>Math.PI?d-_t:d)):s,l),f=this.torsoAt(e,u,d,typeof r=="function"?r(l,c):r);h[0]=f[0],h[1]=f[1],h[2]=f[2]})}press(t,e,n,s,r){let a=-1;for(let o of[1,-1]){let l=t[o],c=e>l.knee[1]?[l.hip,l.knee]:[l.knee,l.ank],h=Qt((c[0][1]-e)/Math.max(.001,c[0][1]-c[1][1])),d=yt(c[0][0],c[1][0],h),u=yt(c[0][2],c[1][2],h);a=Math.max(a,d*n+u*s+r)}return a}collar(t,e,n,s,r){let a=le(n.map((l,c)=>[c/(n.length-1),l[0]])),o=le(n.map((l,c)=>[c/(n.length-1),l[1]]));t.shape((l,c,h)=>{let d=c-.5,u=a(l),f=o(l),m=a(Math.min(1,l+.02))-a(Math.max(0,l-.02)),v=o(Math.min(1,l+.02))-o(Math.max(0,l-.02)),g=this.torso(f)[0],p=Math.hypot(m*g,v)||1,y=this.torsoAt(e,f+m*g/p*d*s,u-v/p*d*s/g,r);h[0]=y[0],h[1]=y[1],h[2]=y[2]})}},Bo=class extends Oo{constructor(t){super(t,"him",{hip:.9,hw:.088,fw:.082,thigh:.425,shin:.425,sh:1.392,sw:.176,ua:.275,fa:.245,armOut:.055,neckTop:1.488,headUp:.116,chinOut:.02,headScale:1.13,torso:Mc([[.78,.132,.17],[.9,.12,.16],[1.01,.113,.152],[1.12,.119,.16],[1.24,.128,.174],[1.33,.124,.182],[1.39,.108,.174],[1.435,.08,.124],[1.465,.06,.072],[1.53,.05,.054]])});let e=[.8,.58,.29],n=[.69,.46,.21],s=[.215,.375,.6],r=[.13,.235,.43],a=[.945,.915,.835],o=[.905,.745,.61];this.legs=[1,-1].map(()=>this.part(15,14,{color:[.87,.735,.5],to:[.79,.61,.35],fold:[7,.55,.15,.98],crease:.4})),this.socks=[1,-1].map(()=>this.part(5,10,{color:a,crease:.2})),this.feet=[1,-1].map(()=>{let c=this.part(12,12,{color:[.7,.56,.34],to:[.6,.46,.26],crease:.3});return this.shoe(c),c}),this.neck=this.part(9,24,{color:o,crease:0,rim:.5,soft:.55}),this.coat=this.part(16,28,{color:n,to:e,crease:.4}),this.sleeves=[1,-1].map(()=>this.part(22,18,{color:e,to:n,grad:[.2,1,.4,0],fold:[8,.7,.25,.98],crease:.45,trim:a,trimAt:[.955,1.01,0,0]})),this.hands=[1,-1].map(()=>this.hand({color:o,crease:.15},1.14)),this.vest=this.part(16,30,{color:r,to:s,grad:[0,.9,.4,0],crease:.4,trim:[.1,.155,.285],trimAt:[0,0,0,.014]},!1);let l={color:s,to:r,grad:[.25,1.05,.5,0],fold:[6,.75,.05,1],crease:.35};this.flaps=[[.13,1.46],[1.62,3.06],[3.22,4.66],[4.82,6.15]].map(c=>{let h=this.part(13,9,l,!1);return h.a=c,h}),this.sash=this.part(6,28,{color:a,to:[.86,.8,.66],fold:[9,.4,0,1],crease:.3}),this.tails=[0,1].map(()=>this.part(15,2,{thin:!0,color:a,to:[.88,.82,.7],crease:.1},!1)),this.collarR=this.part(20,2,{thin:!0,color:[.58,.37,.16],crease:0},!1),this.collarL=this.part(20,2,{thin:!0,color:[.58,.37,.16],crease:0},!1),this.rimR=this.part(20,2,{thin:!0,color:a,crease:0},!1),this.rimL=this.part(20,2,{thin:!0,color:a,crease:0},!1),this.bandTails=[0,1].map(()=>this.part(13,2,{thin:!0,color:[.2,.36,.58],to:[.14,.26,.46],crease:0},!1))}shoe(t){let e=le([[0,.03],[.2,.044],[.45,.046],[.7,.034],[.9,.026],[1,.01]]),n=le([[0,.014],[.15,.031],[.4,.032],[.7,.042],[.9,.034],[1,.008]]);t.shape((s,r,a)=>{let o=r*_t,l=Math.cos(o),c=Math.sin(o);a[0]=yt(-.05,.205,s)*.95,a[1]=-.07+(l>0?e(s)*l:0)+.002,a[2]=c*n(s)})}update(t,e){let n=this.B=this.bones(t,e),s=e.wind??.25,r=t*(e.airy??1);this.fillTorso(this.coat,n,.8,u=>yt(1.372,1.474,Mt(0,.85,u)),(u,f)=>.002+.012*Mt(.35,0,u)),this.fillTorso(this.neck,n,1.335,1.545,-.0035),this.fillTorso(this.vest,n,.985,1.462,(u,f)=>.0175+.003*Math.sin(f*40+u*7)*(1-u),.3,_t-.3),this.fillTorso(this.sash,n,1,1.062,u=>.021+.006*Math.sin(u*Math.PI));let a=[[Math.PI,1.468],[2.2,1.462],[1.25,1.452],[.55,1.385],[.05,1.27],[-.35,1.17]],o=u=>a.map(([f,m])=>[f*u,m]),l=u=>u.map(([f,m])=>[f*.985,m+.013]),c=u=>[...u.slice(0,4),[.1,1.285]].map(([f,m],v)=>v<4?[f,m]:[-.1,m]);this.collar(this.collarR,n,c(o(-1)),.04,.0075),this.collar(this.collarL,n,o(1),.04,.0095),this.collar(this.rimR,n,c(l(o(-1))),.016,.01),this.collar(this.rimL,n,l(o(1)).slice(0,5),.016,.012),[1,-1].forEach((u,f)=>{let m=n[u];Sr(this.legs[f],hn(m.hip,[0,.03,0]),m.knee,hn(m.ank,[-.004,.03,0]),[0,0,1],p=>{let y=yt(.092,.104,Mt(0,.3,p))*yt(1,.9,Mt(.4,.62,p))*yt(1,.52,Mt(.72,1,p))+.005*Math.sin(p*15+u);return[y,y*.94,.012*Math.sin(p*Math.PI),0]}),Sr(this.socks[f],hn(m.ank,[-.004,.05,0]),hn(m.ank,[0,.01,0]),hn(m.ank,[.006,-.03,0]),[0,0,1],p=>[.048-.006*p,.043-.004*p,0]);let v=this.feet[f];v.position.set(...m.ank),v.rotation.z=m.th+Math.atan(n.slope);let g=-n.go*.05*Math.sin(n.ph)*u;Sr(this.sleeves[f],hn(m.sh,[.002,.026,-u*.04]),m.el,m.wr,[0,0,1],p=>{let y=(yt(.086,.088,p)-.004*Math.sin(p*Math.PI))*Math.sqrt(1-Math.pow(1-Qt(p/.17),2));return[y*yt(1,.86,p),y*yt(.9,.62,p),.052*Math.pow(p,1.5)+.02*Math.sin(p*Math.PI),g*p*.6]}),this.setHand(this.hands[f],n,u,e)}),this.trim(e.far,this.tails,this.collarR,this.collarL,this.rimR,this.rimL,this.bandTails);let h=n.spine(1.01);for(let u of this.flaps){let[f,m]=u.a,v=(f+m)/2,g=Math.cos(v)<0;u.shape((p,y,E)=>{let M=.16*(1-Mt(.12,.55,p)),b=yt(f-M,m+M,y),S=1.012-.475*p,x=Math.cos(b),_=Math.sin(b),P=yt(.128,.15,Mt(0,.3,p))+.048*p,A=yt(.166,.196,Mt(0,.3,p))+.04*p,I=1/Math.hypot(x/P,_/A),F=Vu(I,this.press(n,S,x,_,.1+.022*p),.045),N=Math.abs(y-.5)*2,D=Math.sin(p*5.2-r*8.5+b*2.1)*(.01+.03*s)*p+Math.sin(p*3.1-r*5.3+b*5)*.012*p*n.go,C=-(.055*n.go+.16*s)*p*p*(g?1:.55),B=F+D+.01*p*N*N;E[0]=h[0]+x*B+C,E[1]=S+(n.spine(1)[1]-1)+.03*s*p*(g?1:.2)+.01*Math.sin(b*7+1)*p,E[2]=h[2]+_*B+.012*Math.sin(r*4.1+p*3)*p*s})}this.tails.forEach((u,f)=>{let m=this.torsoAt(n,1.03,.62+f*.16,.03);Rs(u,v=>[m[0]+.03*v-.11*s*v*v+.035*Math.sin(n.ph+f-v*1.5)*v*n.go+.02*s*Math.sin(v*6-r*7+f*2)*v,m[1]-(.34-f*.07)*v,m[2]+.03*v+f*.016+.016*Math.sin(v*5-r*6+f)*v],v=>[.008,.004,.019*(1+.25*v)])}),this.setHead(n,t,e),this.head.updateMatrix();let d=new k(-.098,.002,0).applyMatrix4(this.head.matrix);return this.bandTails.forEach((u,f)=>Rs(u,m=>[d.x-.012-(.07+.19*(s+.3*n.go))*m+.01*Math.sin(m*7-r*8+f*2.2),d.y-(.19-.1*s)*m+.016*Math.sin(m*8-r*9+f*2)*m,d.z+(f-.5)*.03*(1+m)+.02*Math.sin(m*6-r*7.3+f)*m],m=>[.003,.0085*(1-.1*m),.006])),n}},zo=class extends Oo{constructor(t){super(t,"her",{hip:.84,hw:.078,fw:.06,thigh:.395,shin:.395,sh:1.288,sw:.146,ua:.255,fa:.228,armOut:.06,neckTop:1.378,headUp:.108,chinOut:.016,headScale:1.1,torso:Mc([[.95,.108,.134],[1.03,.104,.128],[1.09,.108,.132],[1.17,.117,.141],[1.24,.11,.149],[1.29,.092,.144],[1.328,.068,.103],[1.353,.049,.06],[1.42,.041,.044]])});let e=[.965,.945,.915],n=[.955,.8,.79],s=[.885,.61,.62],r=[.76,.29,.32],a=[.965,.865,.79];this.skirt=this.part(26,76,{color:[.98,.905,.885],to:s,grad:[.18,1.12,.35,0],fold:[26,.8,.04,1],crease:.3}),this.under=this.part(7,40,{color:e,crease:.2}),this.shoes=[1,-1].map(()=>{let o=this.part(10,12,{color:[.8,.33,.34],to:e,grad:[.5,.6,0,0],crease:.2});return this.shoe(o),o}),this.neck=this.part(9,24,{color:a,crease:0,rim:.5,soft:.55}),this.coat=this.part(14,28,{color:e,crease:.4,fold:[10,.25,.1,.8]}),this.belt=this.part(6,30,{color:r,to:[.86,.42,.42],fold:[8,.4,0,1],crease:.2}),this.sleeves=[1,-1].map(()=>this.part(26,20,{color:e,to:[.975,.91,.895],grad:[.3,1,.3,0],fold:[8,.75,.22,.9],crease:.4,trim:[.93,.66,.67],trimAt:[.9,1.01,0,0]})),this.hands=[1,-1].map(()=>this.hand({color:a,crease:.15},1.02)),this.collarR=this.part(20,2,{thin:!0,color:[.93,.66,.67],crease:0},!1),this.collarL=this.part(20,2,{thin:!0,color:[.93,.66,.67],crease:0},!1),this.rimR=this.part(20,2,{thin:!0,color:[.99,.98,.95],crease:0},!1),this.rimL=this.part(20,2,{thin:!0,color:[.99,.98,.95],crease:0},!1),this.goreum=[0,1].map(()=>this.part(20,2,{thin:!0,color:r,to:[.9,.5,.52],crease:0},!1)),this.knot=this.part(8,10,{color:r,crease:.1}),this.sashes=[0,1].map(()=>this.part(26,3,{thin:!0,color:[.86,.42,.43],to:[.95,.72,.71],crease:.1},!1)),this.scarf=this.part(110,3,{thin:!0,color:[.985,.93,.905],to:[.965,.8,.8],grad:[-.2,1.2,.9,0],fold:[2,.5,0,1],crease:0},!1),this.plait=this.part(18,12,{thin:!0,color:[.075,.08,.112],to:[.1,.11,.155],fold:[6,.8,0,.95],crease:.3,sheen:.1}),this.ribbonHair=[0,1].map(()=>this.part(13,2,{thin:!0,color:[.74,.2,.22],crease:0},!1))}shoe(t){let e=le([[0,.026],[.25,.038],[.5,.036],[.75,.03],[.95,.03],[1,.022]]),n=le([[0,.012],[.2,.026],[.45,.027],[.7,.032],[.9,.018],[1,.005]]);t.shape((s,r,a)=>{let o=r*_t,l=Math.cos(o),c=Math.sin(o);a[0]=yt(-.045,.17,s),a[1]=-.069+(l>0?e(s)*l:0)+.02*Math.pow(s,6),a[2]=c*n(s)})}update(t,e){let n=this.B=this.bones(t,e),s=e.wind??.3,r=t*(e.airy??1),a=s*(.82+.18*Math.sin(r*2.3)+.1*Math.sin(r*5.1)),o=Mc([[0,.114,.138],[.12,.134,.156],[.3,.182,.2],[.55,.238,.252],[.8,.292,.3],[1,.326,.33]]),l=1.105,c=.03,h=n.spine(1)[1]-1;this.skirt.shape((C,B,U)=>{let H=B*_t,V=Math.cos(H),G=Math.sin(H),j=yt(l,c,C),it=o(C),Tt=n.spine(Math.max(j,.84)),Y=1/Math.hypot(V/it[0],G/it[1]),at=j<.8?this.press(n,j,V,G,.085+.075*C):0,pt=Vu(Y,at,.07),Et=Math.cos(H*19+1.3*Math.sin(H*3+1)+.5*Math.sin(C*4+H*2));pt+=Et*(.003+.016*C*C)+.012*C*Math.sin(H*5-r*3.1);let st=.5-.5*V,It=Math.sin(C*4.6-r*7+H*2)*.04*a*C*C*(.35+st)+Math.sin(C*7.5-r*10+H*5)*.012*a*C*C;pt+=It;let ne=-(.05*n.go+.34*a)*Math.pow(C,2.1)*(.1+.95*st);U[0]=Tt[0]*(1-.6*C)+V*pt+ne,U[1]=j+h*(1-C)+(.1*a*st*st+.012*(.5+.5*Et))*C*C*C+n.slope*(V*pt+ne)*C,U[2]=Tt[2]*(1-C)+G*pt+.03*a*C*C*Math.sin(r*3.7+C*2)}),this.under.shape((C,B,U)=>{let H=B*_t,V=Math.cos(H),G=Math.sin(H),j=yt(.3,.055,C),it=Math.max(.15,this.press(n,j,V,G,.075+.03*C))+.006*Math.cos(H*15);U[0]=V*it-.1*a*C*(.5-.5*V),U[1]=j+n.slope*V*it,U[2]=G*it}),this.fillTorso(this.coat,n,1.075,C=>yt(1.272,1.36,Mt(0,.85,C)),(C,B)=>.006+.01*Mt(.25,0,C)),this.fillTorso(this.neck,n,1.235,1.425,-.0015),this.fillTorso(this.belt,n,1.07,1.118,C=>.013+.007*Math.sin(C*Math.PI));let d=[[Math.PI,1.358],[2.2,1.353],[1.2,1.34],[.55,1.29],[.08,1.215],[-.3,1.14]],u=C=>d.map(([B,U])=>[B*C,U]),f=C=>C.map(([B,U])=>[B*.985,U+.011]),m=C=>[...C.slice(0,4),[-.12,1.232]];this.collar(this.collarR,n,m(u(-1)),.034,.01),this.collar(this.collarL,n,u(1),.034,.012),this.collar(this.rimR,n,m(f(u(-1))),.014,.0125),this.collar(this.rimL,n,f(u(1)).slice(0,5),.014,.0145),[1,-1].forEach((C,B)=>{let U=n[C],H=this.shoes[B];H.position.set(...U.ank),H.rotation.z=U.th+Math.atan(n.slope);let V=Mt(0,1,e.reach||0);Sr(this.sleeves[B],hn(U.sh,[.002,.024,-C*.036]),U.el,hn(U.wr,[0,0,0]),[0,0,1],G=>{let j=Mt(.25,1,G),it=Math.sin(G*5-r*8+C)*.05*a*j,Tt=Math.sqrt(1-Math.pow(1-Qt(G/.16),2));return[yt(.071,.064,G)*Tt,yt(.068,.044,G)*Tt,.03*G+yt(.235,.17,V)*j*j,-(.02*n.go+.3*a)*j*j*(1-.4*V)+it]}),this.setHand(this.hands[B],n,C,e)}),this.trim(e.far,this.goreum,this.knot,this.ribbonHair,this.collarR,this.collarL,this.rimR,this.rimL);let v=this.torsoAt(n,1.165,-.14,.02);this.knot.shape((C,B,U)=>{let H=C*Math.PI,V=B*_t,G=Math.sin(H);U[0]=v[0]+.004+G*Math.cos(V)*.014,U[1]=v[1]-Math.cos(H)*.017,U[2]=v[2]+G*Math.sin(V)*.021}),this.goreum.forEach((C,B)=>{let U=B?.5:.62;Rs(C,H=>[v[0]+.02+.13*Math.sin(H*1.9)-.44*a*H*H+.04*a*Math.sin(H*7-r*9+B*1.7)*H,v[1]-U*H*(1-.3*a*H)+.03*a*Math.sin(H*6-r*8+B)*H,v[2]+(B-.5)*.055*(.4+H)+.035*Math.sin(H*5-r*6.4+B*2)*H*(.25+a)],H=>[0,0,.018+.006*H],H=>1.1*H*Math.sin(H*5-r*4+B*2)+.5*a*H)}),this.sashes.forEach((C,B)=>{let U=B?-1:1,H=this.torsoAt(n,1.09,Math.PI+U*.22,.022),V=1.05+.22*B;Rs(C,G=>{let j=Qt(.16+a*1.05),it=Math.pow(G,1.15);return[H[0]-V*(.05+j*.92)*it-.06*Math.sin(G*3),H[1]-V*(1-j)*.86*it-.2*j*G*G+(.03+.1*a)*Math.sin(G*8-r*8.2+B*1.9)*G,H[2]+U*.05*G+(.02+.085*a)*Math.sin(G*6.3-r*6.9+B*2.6)*G]},G=>[0,.026*(.8+.5*G)*Mt(1.03,.9,G)+.003,0],G=>.85*Math.sin(G*7.5-r*3.6+B*2))});let g=Kn(n[1].el,n[1].wr,.3),p=Kn(n[-1].el,n[-1].wr,.3),y=Qt(a*1.15),E=(C,B)=>Kn(C,B,y),M=(C,B,U,H)=>[C[0]-.04-(.1+1.02*y)*U,C[1]+.02-(1-.82*y)*.7*U+(.05+.17*y)*Math.sin(U*4.6-r*5.6+H)*U,C[2]+B*(.07+.1*U)+(.03+.12*y)*Math.sin(U*3.7-r*4.7+H*2)*U],b=(C,B)=>[E([-.2,.95,C*.245],[-.23,1.12+.02*Math.sin(r*3.6+B),C*.32]),E([-.285,.8,C*.165],[-.53-.03*C,1.34+.03*Math.sin(r*3.1+B),C*.33])],S=b(1,0),x=b(-1,2),_=[M(g,1,1.45,0),M(g,1,1.12,0),M(g,1,.78,0),M(g,1,.42,0),M(g,1,.12,0),hn(g,[.02,.046,.046]),S[0],S[1],E([-.315,.745,0],[-.46,1.74+.05*Math.sin(r*2.7+1),0]),x[1],x[0],hn(p,[.02,.046,-.046]),M(p,-1,.12,2.1),M(p,-1,.42,2.1),M(p,-1,.78,2.1),M(p,-1,1.12,2.1),M(p,-1,1.45,2.1)];Rs(this.scarf,C=>vx(_,C),(C,B,U)=>{let H=Math.abs(C-.5)*2,V=yt(.05,.04,H)*Mt(1.02,.86,H)+.004,G=Mt(.34,.16,H)*y,j=cn(Mr(U,cn([B[0]+.02,.5*(B[1]-1.25),B[2]]))),it=j[1]<0||j[1]===0&&j[0]<0?-1:1,Tt=cn([j[0]*it*G,yt(1,j[1]*it,G),j[2]*it*G]);return[Tt[0]*V,Tt[1]*V,Tt[2]*V]},C=>{let B=Math.abs(C-.5)*2;return(.15+.65*B)*Math.sin(C*21-r*2.6)+.3*(1-B)}),this.setHead(n,t,e),this.head.updateMatrix();let P=new k(-.072,-.052,0).applyMatrix4(this.head.matrix),A=n.spine(1.2)[0],I=le([[0,.046],[.15,.05],[.45,.038],[.74,.024],[.8,.018],[.92,.022],[1,.004]]),F=C=>[yt(P.x,A-.15,Mt(0,.35,C))-(.05*n.go+.46*a)*C*C+.018*Math.sin(C*5-r*6)*C*(.3+a),P.y-.66*C*(1-.3*a*C),P.z+.024*Math.sin(C*4-r*4.4)*C+.01*Math.sin(n.ph)*C*n.go],N=[];for(let C=0;C<18;C++)N.push([F(C/17),I(C/17)]);this.plait.shape((C,B,U,H)=>{let[V,G]=N[H],j=B*_t;U[0]=V[0]+Math.cos(j)*G*.66,U[1]=V[1]+Math.cos(j)*G*.35*a,U[2]=V[2]+Math.sin(j)*G});let D=F(.78);return this.ribbonHair.forEach((C,B)=>Rs(C,U=>[D[0]-.018-(.03+.32*a)*U,D[1]-.24*U*(1-.6*a)+.03*a*Math.sin(U*7-r*9+B*2)*U,D[2]+(B-.5)*.045*(.3+U)+.02*Math.sin(U*6-r*7+B)*U],U=>[.004,.006,.014+.004*U])),n}};var Qn=(i,t)=>(e,n,s)=>{let r=(e-i[0])/t[0],a=(n-i[1])/t[1],o=(s-i[2])/t[2],l=Math.sqrt(r*r+a*a+o*o),c=(e-i[0])/(t[0]*t[0]),h=(n-i[1])/(t[1]*t[1]),d=(s-i[2])/(t[2]*t[2]),u=Math.sqrt(c*c+h*h+d*d);return u<1e-6?-Math.min(t[0],t[1],t[2]):l*(l-1)/u},yn=(i,t,e,n)=>{let s=t[0]-i[0],r=t[1]-i[1],a=t[2]-i[2],o=s*s+r*r+a*a;return(l,c,h)=>{let d=l-i[0],u=c-i[1],f=h-i[2],m=(d*s+u*r+f*a)/o;return m=m<0?0:m>1?1:m,Math.hypot(d-s*m,u-r*m,f-a*m)-(e+(n-e)*m)}},Gu=(i,t,e)=>{let n=Math.max(e-Math.abs(i-t),0)/e;return Math.min(i,t)-n*n*e*.25};function Wu(i,t,e,n){let s=Math.ceil((e[0]-t[0])/n)+1,r=Math.ceil((e[1]-t[1])/n)+1,a=Math.ceil(e[2]/n)+1,o=a*2+1,l=-a*n,c=new Float32Array(s*r*o),h=(E,M,b)=>(b*r+M)*s+E;for(let E=a;E<o;E++)for(let M=0;M<r;M++)for(let b=0;b<s;b++){let S=i(t[0]+b*n,t[1]+M*n,l+E*n);c[h(b,M,E)]=S,c[h(b,M,2*a-E)]=S}let d=[],u=[],f=new Int32Array(s*r*o).fill(-1),m=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Float64Array(8);for(let E=0;E<o-1;E++)for(let M=0;M<r-1;M++)for(let b=0;b<s-1;b++){let S=0;for(let I=0;I<8;I++)v[I]=c[h(b+(I&1),M+(I>>1&1),E+(I>>2))],v[I]<0&&(S|=1<<I);if(S===0||S===255)continue;let x=0,_=0,P=0,A=0;for(let[I,F]of m){if(v[I]<0==v[F]<0)continue;let N=v[I]/(v[I]-v[F]);x+=(I&1)+N*((F&1)-(I&1)),_+=(I>>1&1)+N*((F>>1&1)-(I>>1&1)),P+=(I>>2)+N*((F>>2)-(I>>2)),A++}f[h(b,M,E)]=d.length/3,d.push(t[0]+(b+x/A)*n,t[1]+(M+_/A)*n,l+(E+P/A)*n)}let g=(E,M,b,S,x)=>{E<0||M<0||b<0||S<0||(x?u.push(E,b,M,M,b,S):u.push(E,M,b,b,M,S))};for(let E=1;E<o-1;E++)for(let M=1;M<r-1;M++)for(let b=1;b<s-1;b++){let S=c[h(b,M,E)]<0;S!==c[h(b+1,M,E)]<0&&g(f[h(b,M-1,E-1)],f[h(b,M,E-1)],f[h(b,M-1,E)],f[h(b,M,E)],!S),S!==c[h(b,M+1,E)]<0&&g(f[h(b-1,M,E-1)],f[h(b,M,E-1)],f[h(b-1,M,E)],f[h(b,M,E)],S),S!==c[h(b,M,E+1)]<0&&g(f[h(b-1,M-1,E)],f[h(b,M-1,E)],f[h(b-1,M,E)],f[h(b,M,E)],!S)}let p=new Float32Array(d.length),y=n*.6;for(let E=0;E<d.length;E+=3){let M=d[E],b=d[E+1],S=d[E+2],x=i(M+y,b,S)-i(M-y,b,S),_=i(M,b+y,S)-i(M,b-y,S),P=i(M,b,S+y)-i(M,b,S-y),A=Math.hypot(x,_,P)||1;p[E]=x/A,p[E+1]=_/A,p[E+2]=P/A}return{position:new Float32Array(d),normal:p,index:u}}var li=[.62,1.1],ko=class extends Le{constructor(t){super();let e=[[Qn([.05,.93,0],[.56,.34,.25]),.14],[Qn([-.16,.86,0],[.56,.32,.265]),.14],[Qn([-.6,.99,0],[.32,.31,.225]),.14],[Qn([.43,.95,0],[.3,.37,.225]),.14],[yn([-.8,1.2,0],[.34,1.235,0],.075,.1),.12],[Qn([.36,1.27,0],[.24,.1,.1]),.1],[yn([.56,1.05,0],[1,1.27,0],.235,.135),.14],[Qn([.76,.86,0],[.19,.2,.045]),.1],[yn([1.09,1.33,0],[1.34,1.05,0],.13,.082),.07],[yn([1.1,1.17,0],[1.32,.985,0],.092,.062),.08],[Qn([1.375,1.01,0],[.078,.076,.094]),.05],[Qn([1.155,1.365,.08],[.066,.045,.04]),.05],[Qn([1.06,1.42,0],[.06,.045,.075]),.06],[yn([.42,.8,.135],[.45,.43,.135],.115,.064),.09],[yn([.45,.43,.135],[.43,.13,.135],.056,.042),.04],[yn([.43,.1,.135],[.465,.035,.135],.05,.06),.03],[yn([-.62,.9,.12],[-.5,.6,.145],.185,.095),.1],[yn([-.5,.6,.145],[-.73,.43,.14],.085,.052),.05],[yn([-.73,.43,.14],[-.68,.13,.14],.046,.042),.04],[yn([-.68,.1,.14],[-.645,.035,.14],.05,.06),.03]],n=(M,b,S)=>{let x=Math.abs(S),_=1e3;for(let[P,A]of e)_=Gu(_,P(M,b,x),A);return _},s=Wu(n,[-1.02,-.05,-.36],[1.52,1.5,.33],.027),r=s.position.length/3,a=new Float32Array(r*2),o=new Float32Array(r*4);for(let M=0;M<r;M++){let b=s.position[M*3],S=s.position[M*3+1],x=Math.abs(s.position[M*3+2]);a[M*2]=b*.6,a[M*2+1]=S*.7;let _=b>1.1?Mt(1.285,1.345,b+(1.1-S)*.3):0,P=Mt(.105,.085,S),A=Mt(.74,.56,S)*(S>.45?1:0),I=Mt(.5,.3,S),F=[.735,.485,.245],N=(D,C)=>{for(let B=0;B<3;B++)F[B]=yt(F[B],D[B],C)};N([.865,.67,.43],A*.8),N([.6,.375,.185],Mt(1.12,1.32,S)*(b<.9?.65:.1)),N([.86,.7,.5],I*.5),N([.885,.735,.61],_),N([.2,.17,.17],P),b>1.1&&x<.1&&N([.865,.67,.43],Mt(.05,.1,x)*.35),o.set([...F,1],M*4)}let l=new Ge;l.setAttribute("position",new se(s.position,3)),l.setAttribute("normal",new se(s.normal,3)),l.setAttribute("uv",new se(a,2)),l.setAttribute("tint",new se(o,4)),l.setIndex(s.index),this.hide=t.ink({color:[.72,.47,.23],crease:.55,tinted:!0,bend:li});let c=new jt(l,this.hide);c.frustumCulled=!1,this.add(c);let h=this.face=new Le;h.position.set(li[0],li[1],0),this.add(h);let d=(M,b,S,x)=>{let _=new Pe(M,b,t.ink(S));return _.shape(x),_.position.set(-li[0],-li[1],0),h.add(_),_},u={color:[.52,.42,.34],to:[.9,.84,.72],grad:[.1,.8,.2,0],crease:.2},f={color:[.735,.485,.245],to:[.9,.72,.56],grad:[.2,.9,.1,0],crease:.2},m={color:[.07,.06,.075],crease:0,rim:0};for(let M of[-1,1]){let b=P=>[1.06+.105*Math.sin(P*1.5),1.42+.17*Math.pow(P,1.7),M*(.075+.15*Math.sin(P*1.9))],S=le([[0,.034],[.5,.027],[.85,.014],[1,.002]]);d(12,10,u,(P,A,I)=>{let F=b(P),N=A*_t,D=S(P);I[0]=F[0]+Math.cos(N)*D,I[1]=F[1]+Math.sin(N)*D*.9,I[2]=F[2]+Math.sin(N)*D*.5*M});let x=le([[0,.02],[.3,.052],[.62,.05],[.88,.024],[1,.002]]);d(14,12,f,(P,A,I)=>{let F=A*_t,N=x(P);I[0]=1.03-.15*P+Math.cos(F)*N*.45,I[1]=1.365-.045*P-.05*P*P+Math.sin(F)*N*.95,I[2]=M*(.095+.165*P)+Math.cos(F)*N*.5*M});let _=(P,A,I)=>d(8,10,P,(F,N,D)=>{let C=F*Math.PI,B=N*_t;D[0]=A[0]+Math.sin(C)*Math.cos(B)*I[0],D[1]=A[1]-Math.cos(C)*I[1],D[2]=M*(A[2]+Math.sin(C)*Math.sin(B)*I[2])});_({color:[.955,.865,.72],crease:0,rim:0,thin:!0},[1.176,1.268,.096],[.046,.034,.016]),_({...m,thin:!0},[1.18,1.267,.104],[.032,.027,.0155]),_({color:[.98,.97,.92],crease:0,rim:0,thin:!0},[1.19,1.279,.117],[.0085,.0085,.005]),_({...m,thin:!0},[1.425,1.035,.052],[.017,.016,.016])}d(6,26,{color:[.64,.46,.27],crease:0,thin:!0},(M,b,S)=>{let x=b*_t,_=M*_t,P=.007,A=.062+Math.cos(_)*P;S[0]=1.44+Math.cos(x)*A*.55+.01,S[1]=.985+Math.cos(x)*.02+Math.sin(_)*P,S[2]=Math.sin(x)*A});let v=[.8,1.165],g=[-.42,.907],p=(M,b)=>{let S=.05;for(let x=0;x<60;x++){let _=n(v[0]+b*.907+g[0]*Math.cos(M)*S,v[1]+b*.42+g[1]*Math.cos(M)*S,Math.sin(M)*S);if(_>-5e-4)break;S+=Math.max(.002,-_*.7)}return S};this.strap=d(5,40,{color:[.7,.22,.19],crease:.2},(M,b,S)=>{let x=b*_t,_=(M-.5)*.05,P=p(x,_)+.01+.006*Math.sin(M*Math.PI);S[0]=v[0]+_*.907+g[0]*Math.cos(x)*P,S[1]=v[1]+_*.42+g[1]*Math.cos(x)*P,S[2]=Math.sin(x)*P}),this.bell=new Le,this.bell.position.set(.968-li[0],.935-li[1],0),h.add(this.bell);let y=le([[0,.006],[.12,.03],[.6,.04],[.92,.052],[1,.05]]),E=new Pe(10,14,t.ink({color:[.86,.64,.24],to:[.7,.46,.16],crease:.2,sheen:.25}));E.shape((M,b,S)=>{let x=b*_t,_=y(M);S[0]=Math.cos(x)*_,S[1]=-.105*M,S[2]=Math.sin(x)*_*.8}),this.bell.add(E),this.tail=new Pe(18,8,t.ink({color:[.68,.43,.21],to:[.14,.11,.12],grad:[.6,.8,.1,0],crease:.2,fold:[4,.6,.6,1]})),this.add(this.tail)}update(t){let e=-.06+.035*Math.sin(t*1.6),n=.1+.03*Math.sin(t*.9+1);this.hide.uniforms.uBend.value.set(li[0],li[1],e,n),this.hide.uniforms.uBreath.value=Math.sin(t*2),this.face.rotation.set(0,n,e,"YZX"),this.bell.rotation.z=.1*Math.sin(t*3.3),this.bell.rotation.x=.08*Math.sin(t*2.6+1);let s=le([[0,.036],[.3,.02],[.62,.016],[.78,.04],[.92,.034],[1,.004]]),r=Math.sin(t*2.4);this.tail.shape((a,o,l)=>{let c=o*_t,h=s(a),d=a*a;l[0]=-.875-.095*Math.sin(a*2.4)+Math.cos(c)*h,l[1]=1.165+.02*Math.sin(a*9)*(1-a)-.72*a,l[2]=.17*r*d+.05*Math.sin(t*2.4-a*3)*a+Math.sin(c)*h})}},Ho=class extends Le{constructor(t){super();let e={color:[.3,.2,.15],crease:.2},n=(l,c,h,d,u=this)=>{let f=new Pe(l,c,t.ink(h));return f.shape(d),u.add(f),f},s=le([[0,0],[.62,0],[.8,.05],[.92,.17],[1,.33]]),r=le([[0,-.3],[.62,1.85],[.8,2.22],[.92,2.34],[1,2.3]]);n(26,8,e,(l,c,h)=>{let d=c*_t,u=.022-.01*l;h[0]=s(l)+Math.cos(d)*u,h[1]=r(l)+Math.cos(d)*u*Mt(.7,1,l),h[2]=Math.sin(d)*u});let a=this.swing=new Le;a.position.set(.325,2.295,0),this.add(a),n(3,6,{...e,thin:!0},(l,c,h)=>{let d=c*_t;h[0]=Math.cos(d)*.004,h[1]=-.11*l,h[2]=Math.sin(d)*.004},a);let o=le([[0,.098],[.12,.122],[.5,.13],[.88,.122],[1,.098]]);this.silk=n(18,24,{color:[.86,.27,.2],to:[.22,.4,.66],grad:[.49,.51,0,0],crease:0,lantern:!0,fold:[12,.5,0,1],rim:0},(l,c,h)=>{let d=c*_t,u=o(l);h[0]=Math.cos(d)*u,h[1]=-.135-.34*l,h[2]=Math.sin(d)*u},a);for(let[l,c]of[[-.118,.106],[-.305,.134],[-.486,.106]])n(5,24,l===-.305?{color:[.93,.76,.36],crease:0}:e,(h,d,u)=>{let f=d*_t,m=h*_t,v=l===-.305?.006:.014;u[0]=Math.cos(f)*(c+Math.cos(m)*v*.6),u[1]=l+Math.sin(m)*v,u[2]=Math.sin(f)*(c+Math.cos(m)*v*.6)},a);this.tassel=n(10,10,{color:[.74,.2,.17],to:[.56,.13,.13],fold:[5,.8,.2,1],crease:.2},(l,c,h)=>{let d=c*_t,u=l<.2?.014:yt(.012,.024,l);h[0]=Math.cos(d)*u,h[1]=-.5-.2*l,h[2]=Math.sin(d)*u},a)}update(t){this.swing.rotation.set(.05*Math.sin(t*1.9),0,.075*Math.sin(t*2.3+.6)),this.silk.material.uniforms.uGlow.value=.62+.05*Math.sin(t*9.1)+.04*Math.sin(t*14.7)}lampAt(t){return this.updateMatrixWorld(),t.set(0,-.3,0).applyMatrix4(this.swing.matrixWorld)}};var Sc=Ln*2,Xu=Sc*.38,ci=class{constructor({dir:t,x:e,lead:n=1,reach:s=.27,stop:r=1/0,rest:a=0}){Object.assign(this,{dir:t,x:e,lead:n,reach:s,stop:r,rest:a})}s(t){return this.x(t)*this.dir}plant(t){let e=t*Ln,n=(t&1)===0?this.lead:-this.lead;return e>=this.stop-1e-6?this.s(this.stop+1)+n*this.lead*this.rest:this.s(e)+this.reach*Math.min(1,(this.s(e+.1)-this.s(e))/.1/.95)}foot(t,e){let n=Math.floor(e/Ln+1e-6);((n&1)===0?this.lead:-this.lead)!==t&&n--;let s=Math.ceil(this.stop/Ln-1e-6)+1,r=n*Ln,a=this.plant(n),o=n+2>s&&n*Ln>=this.stop-Ln,l=e-r,c=l-(Sc-Xu),h=.34*(1-Mt(0,.09,l));if(o)return{x:a,lift:0,pitch:h*.5,load:1};let d=this.plant(n+2),u=Qt(Math.abs(d-a)/.5);if(c<0)return{x:a,lift:0,pitch:(h-.95*Math.pow(Mt(.22,0,-c),1.6))*u,load:Mt(0,.07,l)*Mt(0,.1,-c)};let f=c/Xu,m=f*f*(3-2*f);return{x:yt(a,d,m),lift:(.085*Math.sin(Math.PI*Math.pow(f,.8))+.012*Math.sin(Math.PI*f))*u,pitch:yt(-.95,.34,Mt(.05,.85,f))*u,load:0}}go(t){return Qt((this.s(t+.08)-this.s(t-.08))/.16/.9)}phase(t){return _t*t/Sc+(this.lead>0?0:Math.PI)}};var hi=ln.degToRad,Vo=-17.6,Go=17.6,Cs=.345,bc=(i,t)=>{let e=hi(i),n=hi(t);return new k(Math.sin(e)*Math.cos(n),Math.sin(n),-Math.cos(e)*Math.cos(n))},Wo=class{constructor(t){this.stage=t,this.shapes=new ri,this.washes=new ri,this.camera=new Ve(50,16/9,.1,4e3),this.camera.filmGauge=36,this.sky=new To(t,pr),this.river=new Eo(t,t.splats,this.sky.su),this.banks=new Ao(t),this.rain=new Io(t),this.lampGlow=new Lo(t),this.slots=Fu(),this.flock=new Po(this.slots),this.birds=new Co(t,this.slots),this.wardrobe=new Do(t),this.he=new Bo(this.wardrobe),this.she=new zo(this.wardrobe),this.ox=new ko(this.wardrobe),this.ox.position.set(-20.15,Nn(-19.9)+.01,-.42),this.ox.rotation.y=-.06,this.lantern=new Ho(this.wardrobe),this.lantern.position.set(-19.25,Nn(-19.2)-.05,-1.02),this.shapes.add(this.sky.dome,this.banks.mesh,...this.birds.meshes,this.he,this.she,this.ox,this.lantern),this.washes.add(this.sky.trails,this.sky.grains,this.river.mesh,this.rain.mesh,this.lampGlow.mesh),this.walkHe=new ci({dir:1,x:n=>Vo-.95+(n-10),lead:1}),this.walkShe=new ci({dir:-1,x:n=>Go+.95-.94*(n-12),lead:-1,reach:.25});let e=n=>{let s=Qt(n-14);return-.84+(.84-Cs)*(1.5*s-.5*s*s*s)+Math.min(0,n-14)*.74};this.meetHe=new ci({dir:1,x:e,lead:1,stop:14.5,rest:.03}),this.meetShe=new ci({dir:-1,x:n=>-e(n),lead:-1,reach:.25,stop:14.5,rest:.03}),this.waitHe=new ci({dir:1,x:()=>-18.5,stop:0,rest:.04}),this.waitShe=new ci({dir:-1,x:()=>18.95,lead:-1,stop:0,rest:.03}),this.soul=new k,this.shutter=new Ve}compile(){let{stage:t,camera:e}=this,n=new ri;for(let s of[t.paintMat,t.downMat,t.upMat,t.finalMat])n.add(new jt(pr,s));return Promise.all([this.shapes,this.washes,n].map(s=>t.renderer.compileAsync(s,e)))}warm(){this.flock.idle=!0;for(let t of[.5,5,11,13,16.5,18.05,18.7])this.render(t);this.flock.idle=!1,this.flock.mode=""}dress(t,e){let n=(o,l)=>{o.visible=!!e[l]};n(this.river.mesh,"river"),n(this.banks.mesh,"banks"),n(this.rain.mesh,"rain"),n(this.ox,"ox"),n(this.lantern,"ox"),n(this.lampGlow.mesh,"ox"),n(this.he,"he"),n(this.she,"she");for(let o of this.birds.meshes)n(o,"birds");let s=this.sky.u,r=this.birds.u,a=this.rain.u;s.uGlowAmt.value=0,s.uMoon.value=0,this.sky.su.uPan.value=0,this.river.u.uAmt.value=1,this.banks.u.uTint.value.set(0,0,0),this.wardrobe.shared.uInkFade.value=0,this.he.head.blink(!1),this.she.head.blink(!1),r.uCalm.value=1;for(let o of r.uFeet.value)o.set(0,0,0,0);if(a.uAmt.value=1,a.uGround.value=0,a.uSpread.value=1,a.uSpan.value=7.5,e.ox){this.ox.update(t),this.lantern.update(t);let o=this.lampGlow.u,{size:l=1.5,amount:c=.55}=e.lamp||{};this.lantern.lampAt(o.uAt.value),o.uSize.value=l,o.uAmt.value=c*(.94+.06*Math.sin(t*9.1))}}look(t){let e={...Pu,...Cu[t]};for(let n in e){let s=Gi["u"+n];Array.isArray(e[n])?(s.value.set(...e[n]),n.endsWith("Dir")&&s.value.normalize()):s.value=e[n]}}wash(t,{color:e,amount:n,size:s}){let r=this.sky.u;r.uGlowDir.value.copy(t).normalize(),r.uGlowCol.value.set(...e),r.uGlowAmt.value=n,r.uGlowSize.value=s}moon(t,e){let n=this.sky.u;n.uMoonDir.value.copy(t),n.uMoonR.value=hi(e),n.uMoon.value=1}place(t,e,n){t.position.set(e,Nn(e),0),t.rotation.y=n}tread(t,...e){e.forEach((n,s)=>[1,-1].forEach((r,a)=>{let o=n.foot(r,t),l=o.x*n.dir;this.birds.u.uFeet.value[s*2+a].set(l,Nn(l),r*n.dir*.07,o.load)}))}shot1(t,e){e.position.set(0,0,0),e.rotation.set(ws,0,0),this.sky.setTurning(t),this.dress(t,{}),t>1&&t<So.at-So.half&&this.flock.seek("gather",yt(3.4,4.6,Qt((t-1)/3)))}shot2(t,e){let n=(t-5)/5,s=Mt(0,1,n),r=hi(yt(17,-13,Mt(-.15,1.1,n))),a=yt(41,45,s);e.position.set(Math.sin(r)*a,yt(4.2,7.2,s),Math.cos(r)*a),e.lookAt(yt(3.5,0,Mt(0,.8,n)),yt(7.4,4.6,Mt(.1,.95,n)),0),this.sky.setRiver(t),this.sky.u.uCloudLift.value=-.13,this.dress(t,{river:1,banks:1,birds:1,he:1,she:1,ox:1,lamp:{size:3.2,amount:yt(.3,.66,Mt(7.6,9.4,t))}}),this.look(2),this.birds.setFlock(this.flock,this.flock.seek("gather",t),t,{size:1.15}),this.place(this.he,-18.5,0),this.he.position.z=.15,this.place(this.she,18.95,Math.PI),this.he.update(t,{walk:this.waitHe,wind:.25,nod:-.1,far:!0}),this.she.update(t,{walk:this.waitShe,wind:.75,nod:-.1,far:!0})}shot3(t,e){e.position.set(Vo,Nn(Vo)+.95,5.8),e.rotation.set(hi(-1.5),0,0),this.sky.setRiver(t),this.dress(t,{river:1,banks:1,birds:1,he:1,ox:1}),this.look(3);let n=this.lantern.lampAt(Gi.uLamp.value);this.wash(n.clone().sub(e.position),bo.lantern),this.banks.u.uTint.value.set(.3,.17,.06),this.banks.u.uTintAt.value.copy(n),this.birds.setDeck(Vo,3.5,t,.4,3.6);let s=this.walkHe.x(t);this.place(this.he,s,0),this.tread(t,this.walkHe),this.he.update(t,{walk:this.walkHe,slope:pc(s),wind:.22,nod:.02})}shot4(t,e){e.position.set(Go,Nn(Go)+.95,5.8),e.rotation.set(hi(-1.5),0,0),this.sky.setRiver(t),this.dress(t,{river:1,banks:1,birds:1,she:1}),this.look(4);let n=bc(11.5,5);this.moon(n,3.3),this.wash(n,bo.moon),this.birds.setDeck(Go,3.5,t,.4,3.6);let s=this.walkShe.x(t);this.place(this.she,s,Math.PI),this.tread(t,this.walkShe),this.she.update(t,{walk:this.walkShe,slope:-pc(s),wind:.85,nod:.03})}orbit(t,e){let n=(e-14)/4,s=Nn(0),r=hi(-26)+_t*(n-.03*Math.sin(_t*n)),a=yt(3.35,2.84,Mt(0,.3,n))+.16*Mt(.72,1,n);t.position.set(-Math.sin(r)*a,s+1.3+.05*Math.sin(r),Math.cos(r)*a),t.lookAt(0,s+1.215,0),t.updateMatrixWorld()}shot5(t,e){this.orbit(e,t),this.sky.setRiver(t),this.sky.u.uCloudLift.value=-.2,this.dress(t,{river:1,banks:1,birds:1,he:1,she:1,rain:1,ox:1,lamp:{size:3.2,amount:.7}}),this.look(5),this.moon(bc(97,8.5),4.2),this.wash(bc(-91,2),bo.lanternFar),this.orbit(this.shutter,t-1/150),this.sky.su.uPan.value=1,this.sky.su.uPrevView.value.copy(this.shutter.matrixWorldInverse);let n=Mt(14.5,15.15,t)*(1-Mt(15.95,16.7,t)),s=Mt(15.95,17.2,t);this.birds.setDeck(0,5,t,.25),this.birds.u.uCalm.value=yt(1,.08,n),this.rain.u.uGround.value=Nn(0)-1.2,this.place(this.he,this.meetHe.x(t),0),this.place(this.she,this.meetShe.x(t),Math.PI),this.tread(t,this.meetHe,this.meetShe);let r=dr(14.32,14.96,t),a=Mt(16.05,16.6,t)*(1-Mt(16.9,17.5,t)),o=dr(16.5,17.5,t);this.hold(t,{reach:r,windHe:yt(.22,.03,Mt(14.3,15.1,t))+.07*s,windShe:yt(.7,.04,Mt(14.15,15.2,t))+.1*s,he:{lean:.05*r+.075*o,nod:.06+.07*r+.2*o,tilt:.05*o},she:{lean:.03*r+.07*o,nod:.02-.12*r-.2*a+.22*o,tilt:-.05*o}}),this.he.head.blink(t>17.05),this.she.head.blink(t>16.62&&t<16.72||t>17.2)}hold(t,{reach:e,windHe:n,windShe:s,he:r,she:a,far:o=!1}){let l=Cs-.082,c=.006*Math.sin(t*2.4),h={1:[1,.05,-.12],"-1":[1,.05,.12]},d=u=>({1:[l,u+c,.088],"-1":[l,u+c,-.088]});this.he.update(t,{walk:this.meetHe,reach:e,palm:h,far:o,hands:d(1.075),wind:n,...r}),this.she.update(t,{walk:this.meetShe,reach:e,palm:h,far:o,hands:d(1.105),flip:!0,wind:s,...a})}shot6(t,e){let n=dr(18.05,19.9,t),s=1-Mt(18.5,19.5,t);e.position.set(yt(1.4,0,n),yt(6,14.5,n),yt(25.5,27,n)),e.rotation.set(yt(hi(-5.5),ws,n),hi(3)*(1-n),0,"YXZ"),e.updateMatrixWorld(),this.sky.setTurning(t-20);let r=this.sky.u,a=1-Mt(18,19.7,t);r.uStretch.value=yt(1,In[5].lens/In[0].lens,Mt(0,1,n)),r.uRiver.value=s,r.uPart.value=a,r.uCloudLift.value=-.1*a,this.dress(t,{river:s>0,banks:t<19.6,ox:t<19.6,he:t<18.9,she:t<18.9,birds:t<19.85,rain:t<19.2,lamp:{size:3.5,amount:.7*s}}),this.look(6),this.river.u.uAmt.value=s;let o=d=>{let u=this.slots[d].seed*.55;return 1-Mt(18.95+u,19.25+u,t)};this.birds.setFlock(this.flock,this.flock.seek("scatter",t),t,{size:1.08,vanish:o}),this.birds.flyby(e,t,18.34);let l=this.rain.u;l.uGround.value=-6,l.uSpread.value=3.6,l.uSpan.value=24,l.uAmt.value=1-Mt(18.3,19.2,t),t<18.9&&(this.wardrobe.shared.uInkFade.value=Mt(18.28,18.82,t),this.place(this.he,-Cs,0),this.place(this.she,Cs,Math.PI),this.he.head.blink(!0),this.she.head.blink(!0),this.hold(t,{far:!0,reach:1,windHe:.2,windShe:.2,he:{lean:.125,nod:.33,tilt:.05},she:{lean:.1,nod:.12,tilt:-.05}}));let c=this.sky.su,h=this.stage.common.uRes.value;[-Cs,Cs].forEach((d,u)=>{let f=this.soul.set(d,Nn(0)+1.25,0).project(e);c.uSoul.value[u].set(f.x*h.x/2,f.y*h.y/2)}),c.uSoulW.value=1-dr(18.5,20,t),c.uSoulA.value=Mt(18.3,18.7,t),c.uSoulHide.value=1-Mt(19.6,20,t)}draw(t,e,n,s){let r=this.camera;r.setFocalLength(t.lens),this["shot"+t.id](e,r),r.updateMatrixWorld(),this.wardrobe.shared.uEye.value.copy(r.position),this.stage.paint(this.shapes,this.washes,r,n,s)}render(t){let{stage:e}=this,n=mr(t),{at:s,half:r}=So;e.common.uTime.value=t,e.common.uBoil.value=.011*(Math.sin(Math.floor(t*7)*12.9898)*43758.5453%1);let a=Qt((t-s+r)/(2*r));a>0&&a<1?(this.draw(In[0],t,e.a,!0),this.draw(In[1],t,e.b,!0),e.present(a)):(this.draw(n,t,e.a,n.id===1),e.present(0))}};var Yi=document.getElementById("stage"),qu=document.getElementById("note"),Xo=document.getElementById("slate"),Yu=i=>{qu.textContent=i,qu.style.display="grid",Yi.style.display="none"};async function _x(){let i=Yi.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!i)return Yu("\uC774 \uC7A5\uBA74\uC740 WebGL 2\uAC00 \uCF1C\uC9C4 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uCD5C\uC2E0 \uD06C\uB86C, \uC5E3\uC9C0, \uD30C\uC774\uC5B4\uD3ED\uC2A4, \uC0AC\uD30C\uB9AC\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694.");let t=new Mo(Yi,i),e=new Wo(t);await e.compile();let n=[[1,4],[.86,4],[.74,2],[.62,0],[.5,0],[.38,0]],s=0,r=0,a=null,o=0,l=0;function c(){let D=Math.min(innerWidth,innerHeight*16/9),C=D*9/16,B=Math.min(devicePixelRatio||1,2);Yi.style.width=`${D}px`,Yi.style.height=`${C}px`;let U=Math.max(180,Math.min(1440,Math.round(C*B))),H=Math.max(160,Math.round(Math.min(U,1080)*n[s][0]));t.samples=n[s][1],t.setSize(Math.round(U*16/9),U,Math.round(H*16/9),H)}let h=0;addEventListener("resize",()=>{cancelAnimationFrame(h),h=requestAnimationFrame(()=>{c(),a!==null&&e.render(a)})}),c(),e.warm();let d=()=>a??((performance.now()-r)/1e3%20+20)%20,u=(D=0)=>{a=null,r=performance.now()-D*1e3},f=D=>{a=(D%20+20)%20,e.render(a)};document.addEventListener("visibilitychange",()=>{document.hidden?l=performance.now():l&&(r+=performance.now()-l,l=0,o=0)});let m=n.length-1,v=[],g=18.9,p=20,y=0,E=0,M=0,b=null,S=!1,x=D=>{s=D,b=null,p=14,y=E=0,v.length=0,c()};function _(D,C){if(S||D>1500)return;if(b!==null&&C)return x(b);if(p>0){p--;return}if(y=D>110?y+1:0,y>3){y=0,s<m&&x(m);return}if(D>250||v.push(D)<40)return;let B=v.reduce((U,H)=>U+H,0)/v.length;v.length=0,B>g?(E=0,s<m&&b===null&&(M=Math.max(M,s+1),B>g*1.5?x(s+1):b=s+1)):B<g*.94&&s>M&&b===null&&++E>1&&(b=Math.max(M,s-2))}let P=0,A=0;function I(D){if(requestAnimationFrame(I),a!==null){o=0;return}o&&D-o>1500&&(r+=D-o-16);let C=d(),B=mr(C).id;_(o?D-o:16,B!==P),P=B,o=D,e.render(C),!Xo.hidden&&D-A>90&&(A=D,N(C))}e.render(0);let F=[];requestAnimationFrame(function D(C){if(F.push(C)<9)return requestAnimationFrame(D);g=Math.max(g,1.13*Math.min(...F.slice(1).map((B,U)=>B-F[U]))),a===null&&u(0),requestAnimationFrame(I)});let N=D=>{let C=mr(D);Xo.textContent=`\uC20F ${C.id}  ${D.toFixed(2)}\uCD08 / ${20}\uCD08  ${C.lens}mm  ${C.size}  ${C.move}`};addEventListener("keydown",D=>{if(D.ctrlKey||D.metaKey||D.altKey)return;let C=d(),B=U=>{a===null?r=performance.now()-U*1e3:f(U),N(U)};D.code==="Space"?(D.preventDefault(),a===null?f(C):u(C),N(C)):D.key==="ArrowRight"||D.key==="ArrowLeft"?(a===null&&(a=C),f(a+(D.key==="ArrowRight"?.1:-.1)),N(a)):D.key>="1"&&D.key<="6"?B(In[D.key-1].from):D.code==="KeyI"&&(Xo.hidden=!Xo.hidden,N(C))}),window.chilseok={stage:t,director:e,seek:f,play:u,get time(){return d()},get quality(){return s},set quality(D){S=!0,s=D,c()},ready:!0}}Yi.addEventListener("webglcontextlost",i=>i.preventDefault());Yi.addEventListener("webglcontextrestored",()=>location.reload());_x().catch(i=>{console.error(i),Yu("\uC7A5\uBA74\uC744 \uC5EC\uB294 \uC911\uC5D0 \uBB38\uC81C\uAC00 \uC0DD\uACBC\uC2B5\uB2C8\uB2E4. \uC0C8\uB85C \uACE0\uCE68\uD574\uB3C4 \uAC19\uB2E4\uBA74 \uBE0C\uB77C\uC6B0\uC800\uC758 \uD558\uB4DC\uC6E8\uC5B4 \uAC00\uC18D \uC124\uC815\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.")});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
