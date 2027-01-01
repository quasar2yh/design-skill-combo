var Lh=0,qc=1,Nh=2;var Rr=1,Fh=2,Ws=3,ri=0,cn=1,kt=2,_i=0,qs=1,ai=2,Xc=3,Kc=4,so=5;var yi=100,Uh=101,Oh=102,Bh=103,zh=104,kh=200,ro=201,Gh=202,Vh=203,jc=204,Cr=205,Hh=206,Wh=207,qh=208,Xh=209,Kh=210,jh=211,Yh=212,Jh=213,Zh=214,Ca=0,Ns=1,Pa=2,Fs=3,Ia=4,Da=5,La=6,Na=7,Yc=0,$h=1,Qh=2,oi=0,Jc=1,Zc=2,$c=3,Qc=4,el=5,tl=6,nl=7;var il=300,Mi=301,Hi=302,Pr=303,Ir=304,Xn=1e3,Nn=1001,Fa=1002,Rt=1003,ao=1004;var sl=1005;var Ct=1006,eu=1007;var Kn=1008;var Jt=1009,rl=1010,al=1011,Xs=1012,oo=1013,Dn=1014,ln=1015,Zt=1016,co=1017,lo=1018,hs=1020,ol=35902,cl=35899,ll=1021,hl=1022,nn=1023,ei=1026,ci=1027,Si=1028,ho=1029,Wi=1030,uo=1031;var fo=1033,Dr=33776,Lr=33777,Nr=33778,Fr=33779,po=35840,mo=35841,go=35842,vo=35843,xo=36196,bo=37492,_o=37496,yo=37488,Mo=37489,Ur=37490,So=37491,wo=37808,Ao=37809,To=37810,Eo=37811,Ro=37812,Co=37813,Po=37814,Io=37815,Do=37816,Lo=37817,No=37818,Fo=37819,Uo=37820,Oo=37821,Bo=36492,zo=36494,ko=36495,Go=36283,Vo=36284,Or=36285,Ho=36286;var dr=2300,Ua=2301,Ea=2302,zc=2303,kc=2400,Gc=2401,Vc=2402;var tu=3200;var ul=0,nu=1,wi="",Rn="srgb",is="srgb-linear",pr="linear",Et="srgb";var Ra=7680;var iu=519,su=512,ru=513,au=514,Br=515,ou=516,cu=517,fl=518,dl=519,lu=35044;var pl="300 es",Fn=2e3,mr=2001;function kf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var Gf={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Gf.Float16Array=Float16Array);function Vf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function gr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function hu(){let i=gr("canvas");return i.style.display="block",i}var rh={},Us=null;function ml(...i){let e="THREE."+i.shift();Us?Us("log",e,...i):console.log(e,...i)}function uu(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ze(...i){i=uu(i);let e="THREE."+i.shift();if(Us)Us("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Qe(...i){i=uu(i);let e="THREE."+i.shift();if(Us)Us("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Qn(...i){let e=i.join(" ");e in rh||(rh[e]=!0,Ze(...i))}function fu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var du={[Ca]:Ca,[Pa]:La,[Ia]:Ia,[Fs]:Da,[Ns]:Ns,[La]:Pa,[Na]:Na,[Da]:Fs},ti=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var dc=Math.PI/180,Oa=180/Math.PI;function zr(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(pn[i&255]+pn[i>>8&255]+pn[i>>16&255]+pn[i>>24&255]+"-"+pn[e&255]+pn[e>>8&255]+"-"+pn[e>>16&15|64]+pn[e>>24&255]+"-"+pn[t&63|128]+pn[t>>8&255]+"-"+pn[t>>16&255]+pn[t>>24&255]+pn[n&255]+pn[n>>8&255]+pn[n>>16&255]+pn[n>>24&255]).toLowerCase()}function ut(i,e,t){return Math.max(e,Math.min(t,i))}function Hf(i,e){return(i%e+e)%e}function pc(i,e,t){return(1-t)*i+t*e}function Wo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function gl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Wf(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=gl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function qf(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=gl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Be=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Kt=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[a+0],d=r[a+1],v=r[a+2],_=r[a+3];if(u!==_||c!==f||l!==d||h!==v){let g=c*f+l*d+h*v+u*_;g<0&&(f=-f,d=-d,v=-v,_=-_,g=-g);let m=1-o;if(g<.9995){let b=Math.acos(g),M=Math.sin(b);m=Math.sin(m*b)/M,o=Math.sin(o*b)/M,c=c*m+f*o,l=l*m+d*o,h=h*m+v*o,u=u*m+_*o}else{c=c*m+f*o,l=l*m+d*o,h=h*m+v*o,u=u*m+_*o;let b=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=b,l*=b,h*=b,u*=b}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],f=r[a+1],d=r[a+2],v=r[a+3];return e[t]=o*v+h*u+c*d-l*f,e[t+1]=c*v+h*f+l*u-o*d,e[t+2]=l*v+h*d+o*f-c*u,e[t+3]=h*v-o*u-c*f-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),f=c(n/2),d=c(s/2),v=c(r/2);switch(a){case"XYZ":this._x=f*h*u+l*d*v,this._y=l*d*u-f*h*v,this._z=l*h*v+f*d*u,this._w=l*h*u-f*d*v;break;case"YXZ":this._x=f*h*u+l*d*v,this._y=l*d*u-f*h*v,this._z=l*h*v-f*d*u,this._w=l*h*u+f*d*v;break;case"ZXY":this._x=f*h*u-l*d*v,this._y=l*d*u+f*h*v,this._z=l*h*v+f*d*u,this._w=l*h*u-f*d*v;break;case"ZYX":this._x=f*h*u-l*d*v,this._y=l*d*u+f*h*v,this._z=l*h*v-f*d*u,this._w=l*h*u+f*d*v;break;case"YZX":this._x=f*h*u+l*d*v,this._y=l*d*u+f*h*v,this._z=l*h*v-f*d*u,this._w=l*h*u-f*d*v;break;case"XZY":this._x=f*h*u-l*d*v,this._y=l*d*u-f*h*v,this._z=l*h*v+f*d*u,this._w=l*h*u+f*d*v;break;default:Ze("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],u=t[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(a-s)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+l)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(r-l)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ut(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ah.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ah.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this.z=ut(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this.z=ut(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return mc.copy(this).projectOnVector(e),this.sub(mc)}reflect(e){return this.sub(mc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},mc=new D,ah=new Kt,it=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],v=n[8],_=s[0],g=s[3],m=s[6],b=s[1],M=s[4],x=s[7],w=s[2],y=s[5],p=s[8];return r[0]=a*_+o*b+c*w,r[3]=a*g+o*M+c*y,r[6]=a*m+o*x+c*p,r[1]=l*_+h*b+u*w,r[4]=l*g+h*M+u*y,r[7]=l*m+h*x+u*p,r[2]=f*_+d*b+v*w,r[5]=f*g+d*M+v*y,r[8]=f*m+d*x+v*p,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=h*a-o*l,f=o*c-h*r,d=l*r-a*c,v=t*u+n*f+s*d;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/v;return e[0]=u*_,e[1]=(s*l-h*n)*_,e[2]=(o*n-s*a)*_,e[3]=f*_,e[4]=(h*t-s*c)*_,e[5]=(s*r-o*t)*_,e[6]=d*_,e[7]=(n*c-l*t)*_,e[8]=(a*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return Qn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(gc.makeScale(e,t)),this}rotate(e){return Qn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(gc.makeRotation(-e)),this}translate(e,t){return Qn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(gc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},gc=new it,oh=new it().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ch=new it().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Xf(){let i={enabled:!0,workingColorSpace:is,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Et&&(s.r=bi(s.r),s.g=bi(s.g),s.b=bi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Et&&(s.r=Ls(s.r),s.g=Ls(s.g),s.b=Ls(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===wi?pr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[is]:{primaries:e,whitePoint:n,transfer:pr,toXYZ:oh,fromXYZ:ch,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Rn},outputColorSpaceConfig:{drawingBufferColorSpace:Rn}},[Rn]:{primaries:e,whitePoint:n,transfer:Et,toXYZ:oh,fromXYZ:ch,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Rn}}}),i}var xt=Xf();function bi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ls(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var bs,Ba=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{bs===void 0&&(bs=gr("canvas")),bs.width=e.width,bs.height=e.height;let s=bs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=bs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=gr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=bi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(bi(t[n]/255)*255):t[n]=bi(t[n]);return{data:t,width:e.width,height:e.height}}else return Ze("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Kf=0,Os=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Kf++}),this.uuid=zr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(vc(s[a].image)):r.push(vc(s[a]))}else r=vc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function vc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ba.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ze("Texture: Unable to serialize Texture."),{})}var jf=0,xc=new D,Sn=class i extends ti{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Nn,s=Nn,r=Ct,a=Kn,o=nn,c=Jt,l=i.DEFAULT_ANISOTROPY,h=wi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:jf++}),this.uuid=zr(),this.name="",this.source=new Os(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Be(0,0),this.repeat=new Be(1,1),this.center=new Be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new it,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(xc).x}get height(){return this.source.getSize(xc).y}get depth(){return this.source.getSize(xc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ze(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ze(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==il)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Xn:e.x=e.x-Math.floor(e.x);break;case Nn:e.x=e.x<0?0:1;break;case Fa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Xn:e.y=e.y-Math.floor(e.y);break;case Nn:e.y=e.y<0?0:1;break;case Fa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Sn.DEFAULT_IMAGE=null;Sn.DEFAULT_MAPPING=il;Sn.DEFAULT_ANISOTROPY=1;var mt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=ut(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],v=c[9],_=c[2],g=c[6],m=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(v-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(v+g)<.1&&Math.abs(l+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,x=(d+1)/2,w=(m+1)/2,y=(h+f)/4,p=(u+_)/4,S=(v+g)/4;return M>x&&M>w?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=y/n,r=p/n):x>w?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=y/s,r=S/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=p/r,s=S/r),this.set(n,s,r,t),this}let b=Math.sqrt((g-v)*(g-v)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(b)<.001&&(b=1),this.x=(g-v)/b,this.y=(u-_)/b,this.z=(f-h)/b,this.w=Math.acos((l+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ut(this.x,e.x,t.x),this.y=ut(this.y,e.y,t.y),this.z=ut(this.z,e.z,t.z),this.w=ut(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ut(this.x,e,t),this.y=ut(this.y,e,t),this.z=ut(this.z,e,t),this.w=ut(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},za=class extends ti{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ct,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new mt(0,0,e,t),this.scissorTest=!1,this.viewport=new mt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Sn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ct,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Os(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ht=class extends za{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},vr=class extends Sn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Rt,this.minFilter=Rt,this.wrapR=Nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Fi=class extends Sn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Rt,this.minFilter=Rt,this.wrapR=Nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var rt=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,c,l,h,u,f,d,v,_,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,u,f,d,v,_,g)}set(e,t,n,s,r,a,o,c,l,h,u,f,d,v,_,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=c,m[2]=l,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=v,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/_s.setFromMatrixColumn(e,0).length(),r=1/_s.setFromMatrixColumn(e,1).length(),a=1/_s.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,v=o*h,_=o*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=d+v*l,t[5]=f-_*l,t[9]=-o*c,t[2]=_-f*l,t[6]=v+d*l,t[10]=a*c}else if(e.order==="YXZ"){let f=c*h,d=c*u,v=l*h,_=l*u;t[0]=f+_*o,t[4]=v*o-d,t[8]=a*l,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-v,t[6]=_+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*h,d=c*u,v=l*h,_=l*u;t[0]=f-_*o,t[4]=-a*u,t[8]=v+d*o,t[1]=d+v*o,t[5]=a*h,t[9]=_-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*h,d=a*u,v=o*h,_=o*u;t[0]=c*h,t[4]=v*l-d,t[8]=f*l+_,t[1]=c*u,t[5]=_*l+f,t[9]=d*l-v,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,d=a*l,v=o*c,_=o*l;t[0]=c*h,t[4]=_-f*u,t[8]=v*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=d*u+v,t[10]=f-_*u}else if(e.order==="XZY"){let f=a*c,d=a*l,v=o*c,_=o*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=f*u+_,t[5]=a*h,t[9]=d*u-v,t[2]=v*u-d,t[6]=o*h,t[10]=_*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Yf,e,Jf)}lookAt(e,t,n){let s=this.elements;return Tn.subVectors(e,t),Tn.lengthSq()===0&&(Tn.z=1),Tn.normalize(),Ii.crossVectors(n,Tn),Ii.lengthSq()===0&&(Math.abs(n.z)===1?Tn.x+=1e-4:Tn.z+=1e-4,Tn.normalize(),Ii.crossVectors(n,Tn)),Ii.normalize(),ta.crossVectors(Tn,Ii),s[0]=Ii.x,s[4]=ta.x,s[8]=Tn.x,s[1]=Ii.y,s[5]=ta.y,s[9]=Tn.y,s[2]=Ii.z,s[6]=ta.z,s[10]=Tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],v=n[2],_=n[6],g=n[10],m=n[14],b=n[3],M=n[7],x=n[11],w=n[15],y=s[0],p=s[4],S=s[8],R=s[12],E=s[1],I=s[5],F=s[9],P=s[13],L=s[2],z=s[6],V=s[10],k=s[14],K=s[3],H=s[7],Y=s[11],fe=s[15];return r[0]=a*y+o*E+c*L+l*K,r[4]=a*p+o*I+c*z+l*H,r[8]=a*S+o*F+c*V+l*Y,r[12]=a*R+o*P+c*k+l*fe,r[1]=h*y+u*E+f*L+d*K,r[5]=h*p+u*I+f*z+d*H,r[9]=h*S+u*F+f*V+d*Y,r[13]=h*R+u*P+f*k+d*fe,r[2]=v*y+_*E+g*L+m*K,r[6]=v*p+_*I+g*z+m*H,r[10]=v*S+_*F+g*V+m*Y,r[14]=v*R+_*P+g*k+m*fe,r[3]=b*y+M*E+x*L+w*K,r[7]=b*p+M*I+x*z+w*H,r[11]=b*S+M*F+x*V+w*Y,r[15]=b*R+M*P+x*k+w*fe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],u=e[6],f=e[10],d=e[14],v=e[3],_=e[7],g=e[11],m=e[15],b=c*d-l*f,M=o*d-l*u,x=o*f-c*u,w=a*d-l*h,y=a*f-c*h,p=a*u-o*h;return t*(_*b-g*M+m*x)-n*(v*b-g*w+m*y)+s*(v*M-_*w+m*p)-r*(v*x-_*y+g*p)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],h=e[10];return t*(a*h-o*l)-n*(r*h-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=e[9],f=e[10],d=e[11],v=e[12],_=e[13],g=e[14],m=e[15],b=t*o-n*a,M=t*c-s*a,x=t*l-r*a,w=n*c-s*o,y=n*l-r*o,p=s*l-r*c,S=h*_-u*v,R=h*g-f*v,E=h*m-d*v,I=u*g-f*_,F=u*m-d*_,P=f*m-d*g,L=b*P-M*F+x*I+w*E-y*R+p*S;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/L;return e[0]=(o*P-c*F+l*I)*z,e[1]=(s*F-n*P-r*I)*z,e[2]=(_*p-g*y+m*w)*z,e[3]=(f*y-u*p-d*w)*z,e[4]=(c*E-a*P-l*R)*z,e[5]=(t*P-s*E+r*R)*z,e[6]=(g*x-v*p-m*M)*z,e[7]=(h*p-f*x+d*M)*z,e[8]=(a*F-o*E+l*S)*z,e[9]=(n*E-t*F-r*S)*z,e[10]=(v*y-_*x+m*b)*z,e[11]=(u*x-h*y-d*b)*z,e[12]=(o*R-a*I-c*S)*z,e[13]=(t*I-n*R+s*S)*z,e[14]=(_*M-v*w-g*b)*z,e[15]=(h*w-u*M+f*b)*z,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,u=o+o,f=r*l,d=r*h,v=r*u,_=a*h,g=a*u,m=o*u,b=c*l,M=c*h,x=c*u,w=n.x,y=n.y,p=n.z;return s[0]=(1-(_+m))*w,s[1]=(d+x)*w,s[2]=(v-M)*w,s[3]=0,s[4]=(d-x)*y,s[5]=(1-(f+m))*y,s[6]=(g+b)*y,s[7]=0,s[8]=(v+M)*p,s[9]=(g-b)*p,s[10]=(1-(f+_))*p,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=_s.set(s[0],s[1],s[2]).length(),o=_s.set(s[4],s[5],s[6]).length(),c=_s.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Vn.copy(this);let l=1/a,h=1/o,u=1/c;return Vn.elements[0]*=l,Vn.elements[1]*=l,Vn.elements[2]*=l,Vn.elements[4]*=h,Vn.elements[5]*=h,Vn.elements[6]*=h,Vn.elements[8]*=u,Vn.elements[9]*=u,Vn.elements[10]*=u,t.setFromRotationMatrix(Vn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=Fn,c=!1){let l=this.elements,h=2*r/(t-e),u=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s),v,_;if(c)v=r/(a-r),_=a*r/(a-r);else if(o===Fn)v=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===mr)v=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Fn,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s),v,_;if(c)v=1/(a-r),_=a/(a-r);else if(o===Fn)v=-2/(a-r),_=-(a+r)/(a-r);else if(o===mr)v=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=v,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},_s=new D,Vn=new rt,Yf=new D(0,0,0),Jf=new D(1,1,1),Ii=new D,ta=new D,Tn=new D,lh=new rt,hh=new Kt,Ui=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(ut(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ut(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ut(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ut(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(ut(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ut(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ze("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return lh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(lh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return hh.setFromEuler(this),this.setFromQuaternion(hh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ui.DEFAULT_ORDER="XYZ";var xr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Zf=0,uh=new D,ys=new Kt,di=new rt,na=new D,or=new D,$f=new D,Qf=new Kt,fh=new D(1,0,0),dh=new D(0,1,0),ph=new D(0,0,1),mh={type:"added"},ed={type:"removed"},Ms={type:"childadded",child:null},bc={type:"childremoved",child:null},_c=!0,yc=!0,ni=class i extends ti{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Zf++}),this.uuid=zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new Ui,n=new Kt,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new rt},normalMatrix:{value:new it}}),this.matrix=new rt,this.matrixWorld=new rt,this.matrixAutoUpdate=_c,this.matrixWorldAutoUpdate=yc,this.matrixWorldNeedsUpdate=!1,this.layers=new xr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.multiply(ys),this}rotateOnWorldAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.premultiply(ys),this}rotateX(e){return this.rotateOnAxis(fh,e)}rotateY(e){return this.rotateOnAxis(dh,e)}rotateZ(e){return this.rotateOnAxis(ph,e)}translateOnAxis(e,t){return uh.copy(e).applyQuaternion(this.quaternion),this.position.add(uh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(fh,e)}translateY(e){return this.translateOnAxis(dh,e)}translateZ(e){return this.translateOnAxis(ph,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(di.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?na.copy(e):na.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),or.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?di.lookAt(or,na,this.up):di.lookAt(na,or,this.up),this.quaternion.setFromRotationMatrix(di),s&&(di.extractRotation(s.matrixWorld),ys.setFromRotationMatrix(di),this.quaternion.premultiply(ys.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Qe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(mh),Ms.child=e,this.dispatchEvent(Ms),Ms.child=null):Qe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ed),bc.child=e,this.dispatchEvent(bc),bc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),di.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),di.multiply(e.parent.matrixWorld)),e.applyMatrix4(di),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(mh),Ms.child=e,this.dispatchEvent(Ms),Ms.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(or,e,$f),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(or,Qf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),v=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),v.length>0&&(n.nodes=v)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Qn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),_c}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Qn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),_c=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Qn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),yc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Qn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),yc=e}};ni.DEFAULT_UP=new D(0,1,0);var gn=class extends ni{constructor(){super(),this.isGroup=!0,this.type="Group"}},td={type:"move"},Bs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let _ of e.hand.values()){let g=t.getJointPose(_,n),m=this._getHandJoint(l,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,v=.005;l.inputState.pinching&&f>d+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=d-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(td)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new gn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},pu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hn={h:0,s:0,l:0},$i={h:0,s:0,l:0};function Mc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var bt=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Rn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,xt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=xt.workingColorSpace){return this.r=e,this.g=t,this.b=n,xt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=xt.workingColorSpace){if(e=Hf(e,1),t=ut(t,0,1),n=ut(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Mc(a,r,e+1/3),this.g=Mc(a,r,e),this.b=Mc(a,r,e-1/3)}return xt.colorSpaceToWorking(this,s),this}setStyle(e,t=Rn){function n(r){r!==void 0&&parseFloat(r)<1&&Ze("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ze("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ze("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Rn){let n=pu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ze("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bi(e.r),this.g=bi(e.g),this.b=bi(e.b),this}copyLinearToSRGB(e){return this.r=Ls(e.r),this.g=Ls(e.g),this.b=Ls(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Rn){return xt.workingToColorSpace(mn.copy(this),e),Math.round(ut(mn.r*255,0,255))*65536+Math.round(ut(mn.g*255,0,255))*256+Math.round(ut(mn.b*255,0,255))}getHexString(e=Rn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=xt.workingColorSpace){xt.workingToColorSpace(mn.copy(this),t);let n=mn.r,s=mn.g,r=mn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=xt.workingColorSpace){return xt.workingToColorSpace(mn.copy(this),t),e.r=mn.r,e.g=mn.g,e.b=mn.b,e}getStyle(e=Rn){xt.workingToColorSpace(mn.copy(this),e);let t=mn.r,n=mn.g,s=mn.b;return e!==Rn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Hn),this.setHSL(Hn.h+e,Hn.s+t,Hn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Hn),e.getHSL($i),Hn.s===0&&(Hn.h=$i.h),$i.s===0&&($i.h=Hn.h);let n=pc(Hn.h,$i.h,t),s=pc(Hn.s,$i.s,t),r=pc(Hn.l,$i.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mn=new bt;bt.NAMES=pu;var ii=class extends ni{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ui,this.environmentIntensity=1,this.environmentRotation=new Ui,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Wn=new D,pi=new D,Sc=new D,mi=new D,Ss=new D,ws=new D,gh=new D,wc=new D,Ac=new D,Tc=new D,Ec=new mt,Rc=new mt,Cc=new mt,br=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Wn.subVectors(e,t),s.cross(Wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Wn.subVectors(s,t),pi.subVectors(n,t),Sc.subVectors(e,t);let a=Wn.dot(Wn),o=Wn.dot(pi),c=Wn.dot(Sc),l=pi.dot(pi),h=pi.dot(Sc),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(l*c-o*h)*f,v=(a*h-o*c)*f;return r.set(1-d-v,v,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,mi)===null?!1:mi.x>=0&&mi.y>=0&&mi.x+mi.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,mi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,mi.x),c.addScaledVector(a,mi.y),c.addScaledVector(o,mi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Ec.setScalar(0),Rc.setScalar(0),Cc.setScalar(0),Ec.fromBufferAttribute(e,t),Rc.fromBufferAttribute(e,n),Cc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Ec,r.x),a.addScaledVector(Rc,r.y),a.addScaledVector(Cc,r.z),a}static isFrontFacing(e,t,n,s){return Wn.subVectors(n,t),pi.subVectors(e,t),Wn.cross(pi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Wn.subVectors(this.c,this.b),pi.subVectors(this.a,this.b),Wn.cross(pi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Ss.subVectors(s,n),ws.subVectors(r,n),wc.subVectors(e,n);let c=Ss.dot(wc),l=ws.dot(wc);if(c<=0&&l<=0)return t.copy(n);Ac.subVectors(e,s);let h=Ss.dot(Ac),u=ws.dot(Ac);if(h>=0&&u<=h)return t.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),t.copy(n).addScaledVector(Ss,a);Tc.subVectors(e,r);let d=Ss.dot(Tc),v=ws.dot(Tc);if(v>=0&&d<=v)return t.copy(r);let _=d*l-c*v;if(_<=0&&l>=0&&v<=0)return o=l/(l-v),t.copy(n).addScaledVector(ws,o);let g=h*v-d*u;if(g<=0&&u-h>=0&&d-v>=0)return gh.subVectors(r,s),o=(u-h)/(u-h+(d-v)),t.copy(s).addScaledVector(gh,o);let m=1/(g+_+f);return a=_*m,o=f*m,t.copy(n).addScaledVector(Ss,a).addScaledVector(ws,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Un=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(qn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(qn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=qn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,qn):qn.fromBufferAttribute(r,a),qn.applyMatrix4(e.matrixWorld),this.expandByPoint(qn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ia.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ia.copy(n.boundingBox)),ia.applyMatrix4(e.matrixWorld),this.union(ia)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,qn),qn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(cr),sa.subVectors(this.max,cr),As.subVectors(e.a,cr),Ts.subVectors(e.b,cr),Es.subVectors(e.c,cr),!Pc(nd,As,Ts,Es,sa)))return!1;Di.subVectors(Ts,As),Li.subVectors(Es,Ts),Qi.subVectors(As,Es);let t=[0,-Di.z,Di.y,0,-Li.z,Li.y,0,-Qi.z,Qi.y,Di.z,0,-Di.x,Li.z,0,-Li.x,Qi.z,0,-Qi.x,-Di.y,Di.x,0,-Li.y,Li.x,0,-Qi.y,Qi.x,0];return Pc(t,As,Ts,Es,sa)?(ra.crossVectors(Di,Li),t=[ra.x,ra.y,ra.z],Pc(t,As,Ts,Es,sa)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,qn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(qn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(gi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},gi=[new D,new D,new D,new D,new D,new D,new D,new D],qn=new D,ia=new Un,As=new D,Ts=new D,Es=new D,Di=new D,Li=new D,Qi=new D,cr=new D,sa=new D,ra=new D,es=new D,nd=[1,0,0,0,1,0,0,0,1];function Pc(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){es.fromArray(i,r);let o=s.x*Math.abs(es.x)+s.y*Math.abs(es.y)+s.z*Math.abs(es.z),c=e.dot(es),l=t.dot(es),h=n.dot(es);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Xt=new D,aa=new Be,id=0,At=class extends ti{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:id++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=lu,this.updateRanges=[],this.gpuType=ln,this.version=0,this._normalizationScale=e!==void 0?gl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)aa.fromBufferAttribute(this,t),aa.applyMatrix3(e),this.setXY(t,aa.x,aa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix3(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix4(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyNormalMatrix(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.transformDirection(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Wf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):qf(e,this.array)}};var zs=class extends At{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ks=class extends At{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Tt=class extends At{constructor(e,t,n){super(new Float32Array(e),t,n)}},sd=new Un,lr=new D,Ic=new D,si=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):sd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;lr.subVectors(e,this.center);let t=lr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(lr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ic.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(lr.copy(e.center).add(Ic)),this.expandByPoint(lr.copy(e.center).sub(Ic))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},rd=0,Ln=new rt,Dc=new ni,Rs=new D,En=new Un,hr=new Un,Zn=new D,oa=new D,ca=new D,zt=class i extends ti{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:rd++}),this.uuid=zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(kf(e)?ks:zs)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new it().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ln.makeRotationFromQuaternion(e),this.applyMatrix4(Ln),this}rotateX(e){return Ln.makeRotationX(e),this.applyMatrix4(Ln),this}rotateY(e){return Ln.makeRotationY(e),this.applyMatrix4(Ln),this}rotateZ(e){return Ln.makeRotationZ(e),this.applyMatrix4(Ln),this}translate(e,t,n){return Ln.makeTranslation(e,t,n),this.applyMatrix4(Ln),this}scale(e,t,n){return Ln.makeScale(e,t,n),this.applyMatrix4(Ln),this}lookAt(e){return Dc.lookAt(e),Dc.updateMatrix(),this.applyMatrix4(Dc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Tt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ze("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Un);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];En.setFromBufferAttribute(r),this.morphTargetsRelative?(oa.addVectors(this.boundingBox.min,En.min),ca.addVectors(this.boundingBox.max,En.max),this.boundingBox.expandByPoint(oa),this.boundingBox.expandByPoint(ca)):(this.boundingBox.expandByPoint(En.min),this.boundingBox.expandByPoint(En.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Qe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new si);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(En.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];hr.setFromBufferAttribute(o),this.morphTargetsRelative?(oa.addVectors(En.min,hr.min),ca.addVectors(En.max,hr.max),En.expandByPoint(oa),En.expandByPoint(ca)):(En.expandByPoint(hr.min),En.expandByPoint(hr.max))}En.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Zn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Zn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Zn.fromBufferAttribute(o,l),c&&(Rs.fromBufferAttribute(e,l),Zn.add(Rs)),s=Math.max(s,n.distanceToSquared(Zn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Qe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Qe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new At(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new D,c[R]=new D;let h=new D,u=new D,f=new D,d=new Be,v=new Be,_=new Be,g=new D,m=new D;function b(R,E,I){l[R]=l[E]=l[I]=1,h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,E),f.fromBufferAttribute(n,I),d.fromBufferAttribute(r,R),v.fromBufferAttribute(r,E),_.fromBufferAttribute(r,I),u.sub(h),f.sub(h),v.sub(d),_.sub(d);let F=1/(v.x*_.y-_.x*v.y);isFinite(F)&&(g.copy(u).multiplyScalar(_.y).addScaledVector(f,-v.y).multiplyScalar(F),m.copy(f).multiplyScalar(v.x).addScaledVector(u,-_.x).multiplyScalar(F),o[R].add(g),o[E].add(g),o[I].add(g),c[R].add(m),c[E].add(m),c[I].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let R=0,E=M.length;R<E;++R){let I=M[R],F=I.start,P=I.count;for(let L=F,z=Math.min(e.count,F+P);L<z;L+=3)b(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let x=new D,w=new D,y=new D,p=new D;function S(R){y.fromBufferAttribute(s,R),p.copy(y);let E=o[R];x.copy(E),x.sub(y.multiplyScalar(y.dot(E))).normalize(),x.lengthSq()===0&&(Math.abs(p.x)<.9?x.set(1,0,0):x.set(0,1,0),x.crossVectors(p,x).normalize()),w.crossVectors(p,E);let F=w.dot(c[R])<0?-1:1;a.setXYZW(R,x.x,x.y,x.z,F)}for(let R=0,E=n.count;R<E;++R)l[R]&&S(R);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new At(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new D,r=new D,a=new D,o=new D,c=new D,l=new D,h=new D,u=new D;if(e)for(let f=0,d=e.count;f<d;f+=3){let v=e.getX(f+0),_=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,v),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),o.add(h),c.add(h),l.add(h),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Zn.fromBufferAttribute(e,t),Zn.normalize(),e.setXYZ(t,Zn.x,Zn.y,Zn.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,u=o.normalized,f=new l.constructor(c.length*h),d=0,v=0;for(let _=0,g=c.length;_<g;_++){o.isInterleavedBufferAttribute?d=c[_]*o.data.stride+o.offset:d=c[_]*h;for(let m=0;m<h;m++)f[v++]=l[d++]}return new At(f,h,u)}if(this.index===null)return Ze("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=e(f,n);c.push(d)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Lc=new D,ad=new D,od=new it,Cn=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Lc.subVectors(n,t).cross(ad.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Lc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||od.getNormalMatrix(e),s=this.coplanarPoint(Lc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},cd=0,ss=class extends ti{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cd++}),this.uuid=zr(),this.name="",this.type="Material",this.blending=qs,this.side=ri,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=jc,this.blendDst=Cr,this.blendEquation=yi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new bt(0,0,0),this.blendAlpha=0,this.depthFunc=Fs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=iu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ra,this.stencilZFail=Ra,this.stencilZPass=Ra,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ze(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ze(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new bt().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Cn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Be().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Be().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var vi=new D,Nc=new D,la=new D,ha=new D,ka=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,vi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=vi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(vi.copy(this.origin).addScaledVector(this.direction,t),vi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Nc.copy(e).add(t).multiplyScalar(.5),la.copy(t).sub(e).normalize(),ha.copy(this.origin).sub(Nc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(la),o=ha.dot(this.direction),c=-ha.dot(la),l=ha.lengthSq(),h=Math.abs(1-a*a),u,f,d,v;if(h>0)if(u=a*c-o,f=a*o-c,v=r*h,u>=0)if(f>=-v)if(f<=v){let _=1/h;u*=_,f*=_,d=u*(u+a*f+2*o)+f*(a*u+f+2*c)+l}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;else f<=-v?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=v?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Nc).addScaledVector(la,f),d}intersectSphere(e,t){if(e.radius<0)return null;vi.subVectors(e.center,this.origin);let n=vi.dot(this.direction),s=vi.dot(vi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,c=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,c=(e.min.z-f.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,vi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,u=e.x-a.x,f=e.y-a.y,d=e.z-a.z,v=t.x-a.x,_=t.y-a.y,g=t.z-a.z,m=n.x-a.x,b=n.y-a.y,M=n.z-a.z,x=Math.abs(c),w=Math.abs(l),y=Math.abs(h),p,S,R,E,I,F,P,L,z,V,k,K;if(x>=w&&x>=y?(R=c,F=u,z=v,K=m,c>=0?(p=l,S=h,E=f,I=d,P=_,L=g,V=b,k=M):(p=h,S=l,E=d,I=f,P=g,L=_,V=M,k=b)):w>=y?(R=l,F=f,z=_,K=b,l>=0?(p=h,S=c,E=d,I=u,P=g,L=v,V=M,k=m):(p=c,S=h,E=u,I=d,P=v,L=g,V=m,k=M)):(R=h,F=d,z=g,K=M,h>=0?(p=c,S=l,E=u,I=f,P=v,L=_,V=m,k=b):(p=l,S=c,E=f,I=u,P=_,L=v,V=b,k=m)),R===0)return null;let H=p/R,Y=S/R,fe=1/R,Me=E-H*F,Ye=I-Y*F,Z=P-H*z,ne=L-Y*z,se=V-H*K,Pe=k-Y*K,he=se*ne-Pe*Z,De=Me*Pe-Ye*se,nt=Z*Ye-ne*Me;if(s){if(he<0||De<0||nt<0)return null}else if((he<0||De<0||nt<0)&&(he>0||De>0||nt>0))return null;let Le=he+De+nt;if(Le===0)return null;let He=fe*(he*F+De*z+nt*K);return(Le>0?He<0:He>0)?null:this.at(He/Le,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Gs=class extends ss{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ui,this.combine=Yc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},vh=new rt,ts=new ka,ua=new si,xh=new D,fa=new D,da=new D,pa=new D,bh=new D,_h=new D,yh=new D,ma=new Be,ga=new Be,va=new Be,Fc=new mt,xa=new mt,Mh=new D,ba=new D,Xe=class extends ni{constructor(e=new zt,t=new Gs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let c=this.morphTargetInfluences;if(a&&c){xa.setScalar(0);for(let l=0,h=a.length;l<h;l++){let u=c[l];u!==0&&(Fc.fromBufferAttribute(a[l],t),o?xa.addScaledVector(Fc,u):xa.addScaledVector(Fc.sub(n),u))}n.add(xa)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ua.copy(n.boundingSphere),ua.applyMatrix4(r),ts.copy(e.ray).recast(e.near),!(ua.containsPoint(ts.origin)===!1&&(ts.intersectSphere(ua,xh)===null||ts.origin.distanceToSquared(xh)>(e.far-e.near)**2))&&(vh.copy(r).invert(),ts.copy(e.ray).applyMatrix4(vh),!(n.boundingBox!==null&&ts.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ts)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,_=f.length;v<_;v++){let g=f[v],m=a[g.materialIndex],b=Math.max(g.start,d.start),M=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let x=b,w=M;x<w;x+=3){let y=o.getX(x),p=o.getX(x+1),S=o.getX(x+2);s=_a(this,m,e,n,l,h,u,y,p,S),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let g=v,m=_;g<m;g+=3){let b=o.getX(g),M=o.getX(g+1),x=o.getX(g+2);s=_a(this,a,e,n,l,h,u,b,M,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let v=0,_=f.length;v<_;v++){let g=f[v],m=a[g.materialIndex],b=Math.max(g.start,d.start),M=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let x=b,w=M;x<w;x+=3){let y=x,p=x+1,S=x+2;s=_a(this,m,e,n,l,h,u,y,p,S),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,d.start),_=Math.min(c.count,d.start+d.count);for(let g=v,m=_;g<m;g+=3){let b=g,M=g+1,x=g+2;s=_a(this,a,e,n,l,h,u,b,M,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function ld(i,e,t,n,s,r,a,o){let c;if(e.side===cn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===ri,o),c===null)return null;ba.copy(o),ba.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(ba);return l<t.near||l>t.far?null:{distance:l,point:ba.clone(),object:i}}function _a(i,e,t,n,s,r,a,o,c,l){i.getVertexAttribute("position",o,fa),i.getVertexAttribute("position",c,da),i.getVertexAttribute("position",l,pa);let h=ld(i,e,t,n,fa,da,pa,Mh);if(h){let u=new D;br.getBarycoord(Mh,fa,da,pa,u),s&&(i.getVertexAttribute("uv",o,ma),i.getVertexAttribute("uv",c,ga),i.getVertexAttribute("uv",l,va),h.uv=new Be().addScaledVector(ma,u.x).addScaledVector(ga,u.y).addScaledVector(va,u.z)),r&&(i.getVertexAttribute("uv1",o,ma),i.getVertexAttribute("uv1",c,ga),i.getVertexAttribute("uv1",l,va),h.uv1=new Be().addScaledVector(ma,u.x).addScaledVector(ga,u.y).addScaledVector(va,u.z)),a&&(i.getVertexAttribute("normal",o,bh),i.getVertexAttribute("normal",c,_h),i.getVertexAttribute("normal",l,yh),h.normal=new D().addScaledVector(bh,u.x).addScaledVector(_h,u.y).addScaledVector(yh,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new D,materialIndex:0};br.getNormal(fa,da,pa,f.normal),h.face=f,h.barycoord=u}return h}var rs=class extends Sn{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Rt,h=Rt,u,f){super(null,a,o,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Wt=class extends At{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Cs=new rt,Sh=new rt,ya=[],wh=new Un,hd=new rt,ur=new Xe,fr=new si,on=class extends Xe{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Wt(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,hd)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Un),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Cs),wh.copy(e.boundingBox).applyMatrix4(Cs),this.boundingBox.union(wh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new si),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Cs),fr.copy(e.boundingSphere).applyMatrix4(Cs),this.boundingSphere.union(fr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(ur.geometry=this.geometry,ur.material=this.material,ur.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fr.copy(this.boundingSphere),fr.applyMatrix4(n),e.ray.intersectsSphere(fr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Cs),Sh.multiplyMatrices(n,Cs),ur.matrixWorld=Sh,ur.raycast(e,ya);for(let a=0,o=ya.length;a<o;a++){let c=ya[a];c.instanceId=r,c.object=this,t.push(c)}ya.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Wt(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new rs(new Float32Array(s*this.count),s,this.count,Si,ln));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ns=new si,ud=new Be(.5,.5),Ma=new D,as=class{constructor(e=new Cn,t=new Cn,n=new Cn,s=new Cn,r=new Cn,a=new Cn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Fn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],u=r[5],f=r[6],d=r[7],v=r[8],_=r[9],g=r[10],m=r[11],b=r[12],M=r[13],x=r[14],w=r[15];if(s[0].setComponents(l-a,d-h,m-v,w-b).normalize(),s[1].setComponents(l+a,d+h,m+v,w+b).normalize(),s[2].setComponents(l+o,d+u,m+_,w+M).normalize(),s[3].setComponents(l-o,d-u,m-_,w-M).normalize(),n)s[4].setComponents(c,f,g,x).normalize(),s[5].setComponents(l-c,d-f,m-g,w-x).normalize();else if(s[4].setComponents(l-c,d-f,m-g,w-x).normalize(),t===Fn)s[5].setComponents(l+c,d+f,m+g,w+x).normalize();else if(t===mr)s[5].setComponents(c,f,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ns.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ns.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ns)}intersectsSprite(e){ns.center.set(0,0,0);let t=ud.distanceTo(e.center);return ns.radius=.7071067811865476+t,ns.applyMatrix4(e.matrixWorld),this.intersectsSphere(ns)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Ma.x=s.normal.x>0?e.max.x:e.min.x,Ma.y=s.normal.y>0?e.max.y:e.min.y,Ma.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ma)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ah=new rt,Ga=class i{constructor(){this.coordinateSystem=Fn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Ah.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new as),n[s].setFromProjectionMatrix(Ah,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new as),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var _r=class extends Sn{constructor(e=[],t=Mi,n,s,r,a,o,c,l,h){super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var Pn=class extends Sn{constructor(e,t,n=Dn,s,r,a,o=Rt,c=Rt,l,h=ei,u=1){if(h!==ei&&h!==ci)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Os(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},yr=class extends Pn{constructor(e,t=Dn,n=Mi,s,r,a=Rt,o=Rt,c,l=ei){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Mr=class extends Sn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Vs=class i extends zt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],u=[],f=0,d=0;v("z","y","x",-1,-1,n,t,e,a,r,0),v("z","y","x",1,-1,n,t,-e,a,r,1),v("x","z","y",1,1,e,n,t,s,a,2),v("x","z","y",1,-1,e,n,-t,s,a,3),v("x","y","z",1,-1,e,t,n,s,r,4),v("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Tt(l,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(u,2));function v(_,g,m,b,M,x,w,y,p,S,R){let E=x/p,I=w/S,F=x/2,P=w/2,L=y/2,z=p+1,V=S+1,k=0,K=0,H=new D;for(let Y=0;Y<V;Y++){let fe=Y*I-P;for(let Me=0;Me<z;Me++){let Ye=Me*E-F;H[_]=Ye*b,H[g]=fe*M,H[m]=L,l.push(H.x,H.y,H.z),H[_]=0,H[g]=0,H[m]=y>0?1:-1,h.push(H.x,H.y,H.z),u.push(Me/p),u.push(1-Y/S),k+=1}}for(let Y=0;Y<S;Y++)for(let fe=0;fe<p;fe++){let Me=f+fe+z*Y,Ye=f+fe+z*(Y+1),Z=f+(fe+1)+z*(Y+1),ne=f+(fe+1)+z*Y;c.push(Me,Ye,ne),c.push(Ye,Z,ne),K+=6}o.addGroup(d,K,R),d+=K,f+=k}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Sr=class i extends zt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],l=new D,h=new Be;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=n+u/t*s;l.x=e*Math.cos(d),l.y=e*Math.sin(d),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[f]/e+1)/2,h.y=(a[f+1]/e+1)/2,c.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Tt(a,3)),this.setAttribute("normal",new Tt(o,3)),this.setAttribute("uv",new Tt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},os=class i extends zt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],v=0,_=[],g=n/2,m=0;b(),a===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Tt(u,3)),this.setAttribute("normal",new Tt(f,3)),this.setAttribute("uv",new Tt(d,2));function b(){let x=new D,w=new D,y=0,p=(t-e)/n;for(let S=0;S<=r;S++){let R=[],E=S/r,I=E*(t-e)+e;for(let F=0;F<=s;F++){let P=F/s,L=P*c+o,z=Math.sin(L),V=Math.cos(L);w.x=I*z,w.y=-E*n+g,w.z=I*V,u.push(w.x,w.y,w.z),x.set(z,p,V).normalize(),f.push(x.x,x.y,x.z),d.push(P,1-E),R.push(v++)}_.push(R)}for(let S=0;S<s;S++)for(let R=0;R<r;R++){let E=_[R][S],I=_[R+1][S],F=_[R+1][S+1],P=_[R][S+1];(e>0||R!==0)&&(h.push(E,I,P),y+=3),(t>0||R!==r-1)&&(h.push(I,F,P),y+=3)}l.addGroup(m,y,0),m+=y}function M(x){let w=v,y=new Be,p=new D,S=0,R=x===!0?e:t,E=x===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,g*E,0),f.push(0,E,0),d.push(.5,.5),v++;let I=v;for(let F=0;F<=s;F++){let L=F/s*c+o,z=Math.cos(L),V=Math.sin(L);p.x=R*V,p.y=g*E,p.z=R*z,u.push(p.x,p.y,p.z),f.push(0,E,0),y.x=z*.5+.5,y.y=V*.5*E+.5,d.push(y.x,y.y),v++}for(let F=0;F<s;F++){let P=w+F,L=I+F;x===!0?h.push(L,L+1,P):h.push(L+1,L,P),S+=3}l.addGroup(m,S,x===!0?1:2),m+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Va=class i extends zt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new Tt(r,3)),this.setAttribute("normal",new Tt(r.slice(),3)),this.setAttribute("uv",new Tt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(b){let M=new D,x=new D,w=new D;for(let y=0;y<t.length;y+=3)d(t[y+0],M),d(t[y+1],x),d(t[y+2],w),c(M,x,w,b)}function c(b,M,x,w){let y=w+1,p=[];for(let S=0;S<=y;S++){p[S]=[];let R=b.clone().lerp(x,S/y),E=M.clone().lerp(x,S/y),I=y-S;for(let F=0;F<=I;F++)F===0&&S===y?p[S][F]=R:p[S][F]=R.clone().lerp(E,F/I)}for(let S=0;S<y;S++)for(let R=0;R<2*(y-S)-1;R++){let E=Math.floor(R/2);R%2===0?(f(p[S][E+1]),f(p[S+1][E]),f(p[S][E])):(f(p[S][E+1]),f(p[S+1][E+1]),f(p[S+1][E]))}}function l(b){let M=new D;for(let x=0;x<r.length;x+=3)M.x=r[x+0],M.y=r[x+1],M.z=r[x+2],M.normalize().multiplyScalar(b),r[x+0]=M.x,r[x+1]=M.y,r[x+2]=M.z}function h(){let b=new D;for(let M=0;M<r.length;M+=3){b.x=r[M+0],b.y=r[M+1],b.z=r[M+2];let x=g(b)/2/Math.PI+.5,w=m(b)/Math.PI+.5;a.push(x,1-w)}v(),u()}function u(){for(let b=0;b<a.length;b+=6){let M=a[b+0],x=a[b+2],w=a[b+4],y=Math.max(M,x,w),p=Math.min(M,x,w);y>.9&&p<.1&&(M<.2&&(a[b+0]+=1),x<.2&&(a[b+2]+=1),w<.2&&(a[b+4]+=1))}}function f(b){r.push(b.x,b.y,b.z)}function d(b,M){let x=b*3;M.x=e[x+0],M.y=e[x+1],M.z=e[x+2]}function v(){let b=new D,M=new D,x=new D,w=new D,y=new Be,p=new Be,S=new Be;for(let R=0,E=0;R<r.length;R+=9,E+=6){b.set(r[R+0],r[R+1],r[R+2]),M.set(r[R+3],r[R+4],r[R+5]),x.set(r[R+6],r[R+7],r[R+8]),y.set(a[E+0],a[E+1]),p.set(a[E+2],a[E+3]),S.set(a[E+4],a[E+5]),w.copy(b).add(M).add(x).divideScalar(3);let I=g(w);_(y,E+0,b,I),_(p,E+2,M,I),_(S,E+4,x,I)}}function _(b,M,x,w){w<0&&b.x===1&&(a[M]=b.x-1),x.x===0&&x.z===0&&(a[M]=w/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function m(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var Ha=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ze("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(a-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new Be:new D);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new D,s=[],r=[],a=[],o=new D,c=new rt;for(let d=0;d<=e;d++){let v=d/e;s[d]=this.getTangentAt(v,new D)}r[0]=new D,a[0]=new D;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let v=Math.acos(ut(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(o,v))}a[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(ut(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(d=-d);for(let v=1;v<=e;v++)r[v].applyMatrix4(c.makeRotationAxis(s[v],d*v)),a[v].crossVectors(s[v],r[v])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function vl(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,u){let f=(a-r)/l-(o-r)/(l+h)+(o-a)/h,d=(o-a)/h-(c-a)/(h+u)+(c-o)/u;f*=h,d*=h,s(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Th=new D,Eh=new D,Uc=new vl,Oc=new vl,Bc=new vl,wr=class extends Ha{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new D){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(Eh.subVectors(s[0],s[1]).add(s[0]),l=Eh);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Th.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Th),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,v=Math.pow(l.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);_<1e-4&&(_=1),v<1e-4&&(v=_),g<1e-4&&(g=_),Uc.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,v,_,g),Oc.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,v,_,g),Bc.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,v,_,g)}else this.curveType==="catmullrom"&&(Uc.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),Oc.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),Bc.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(Uc.calc(c),Oc.calc(c),Bc.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new D().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};var Hs=class i extends Va{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},cs=class i extends zt{constructor(e=[new Be(0,-.5),new Be(.5,0),new Be(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=ut(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],h=1/t,u=new D,f=new Be,d=new D,v=new D,_=new D,g=0,m=0;for(let b=0;b<=e.length-1;b++)switch(b){case 0:g=e[b+1].x-e[b].x,m=e[b+1].y-e[b].y,d.x=m*1,d.y=-g,d.z=m*0,_.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case e.length-1:_.normalize(),c.push(_.x,_.y,_.z);break;default:g=e[b+1].x-e[b].x,m=e[b+1].y-e[b].y,d.x=m*1,d.y=-g,d.z=m*0,v.copy(d),d.x+=_.x,d.y+=_.y,d.z+=_.z,d.normalize(),c.push(d.x,d.y,d.z),_.copy(v)}for(let b=0;b<=t;b++){let M=n+b*h*s,x=Math.sin(M),w=Math.cos(M);for(let y=0;y<=e.length-1;y++){u.x=e[y].x*x,u.y=e[y].y,u.z=e[y].x*w,a.push(u.x,u.y,u.z),f.x=b/t,f.y=y/(e.length-1),o.push(f.x,f.y);let p=c[3*y+0]*x,S=c[3*y+1],R=c[3*y+0]*w;l.push(p,S,R)}}for(let b=0;b<t;b++)for(let M=0;M<e.length-1;M++){let x=M+b*e.length,w=x,y=x+e.length,p=x+e.length+1,S=x+1;r.push(w,y,S),r.push(p,S,y)}this.setIndex(r),this.setAttribute("position",new Tt(a,3)),this.setAttribute("uv",new Tt(o,2)),this.setAttribute("normal",new Tt(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}};var Vt=class i extends zt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=e/o,f=t/c,d=[],v=[],_=[],g=[];for(let m=0;m<h;m++){let b=m*f-a;for(let M=0;M<l;M++){let x=M*u-r;v.push(x,-b,0),_.push(0,0,1),g.push(M/o),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let b=0;b<o;b++){let M=b+l*m,x=b+l*(m+1),w=b+1+l*(m+1),y=b+1+l*m;d.push(M,x,y),d.push(x,w,y)}this.setIndex(d),this.setAttribute("position",new Tt(v,3)),this.setAttribute("normal",new Tt(_,3)),this.setAttribute("uv",new Tt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var On=class i extends zt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],u=new D,f=new D,d=[],v=[],_=[],g=[];for(let m=0;m<=n;m++){let b=[],M=m/n,x=a+M*o,w=e*Math.cos(x),y=Math.sqrt(e*e-w*w),p=0;m===0&&a===0?p=.5/t:m===n&&c===Math.PI&&(p=-.5/t);for(let S=0;S<=t;S++){let R=S/t,E=s+R*r;u.x=-y*Math.cos(E),u.y=w,u.z=y*Math.sin(E),v.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),g.push(R+p,1-M),b.push(l++)}h.push(b)}for(let m=0;m<n;m++)for(let b=0;b<t;b++){let M=h[m][b+1],x=h[m][b],w=h[m+1][b],y=h[m+1][b+1];(m!==0||a>0)&&d.push(M,x,y),(m!==n-1||c<Math.PI)&&d.push(x,w,y)}this.setIndex(d),this.setAttribute("position",new Tt(v,3)),this.setAttribute("normal",new Tt(_,3)),this.setAttribute("uv",new Tt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ls=class i extends zt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],u=[],f=new D,d=new D,v=new D;for(let _=0;_<=n;_++){let g=a+_/n*o;for(let m=0;m<=s;m++){let b=m/s*r;d.x=(e+t*Math.cos(g))*Math.cos(b),d.y=(e+t*Math.cos(g))*Math.sin(b),d.z=t*Math.sin(g),l.push(d.x,d.y,d.z),f.x=e*Math.cos(b),f.y=e*Math.sin(b),v.subVectors(d,f).normalize(),h.push(v.x,v.y,v.z),u.push(m/s),u.push(_/n)}}for(let _=1;_<=n;_++)for(let g=1;g<=s;g++){let m=(s+1)*_+g-1,b=(s+1)*(_-1)+g-1,M=(s+1)*(_-1)+g,x=(s+1)*_+g;c.push(m,b,x),c.push(b,M,x)}this.setIndex(c),this.setAttribute("position",new Tt(l,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function us(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Rh(s))s.isRenderTargetTexture?(Ze("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Rh(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function vn(i){let e={};for(let t=0;t<i.length;t++){let n=us(i[t]);for(let s in n)e[s]=n[s]}return e}function Rh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function fd(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function xl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:xt.workingColorSpace}var mu={clone:us,merge:vn},dd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,pd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,gt=class extends ss{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=dd,this.fragmentShader=pd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=us(e.uniforms),this.uniformsGroups=fd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new bt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Be().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new mt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new it().fromArray(s.value);break;case"m4":this.uniforms[n].value=new rt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Wa=class extends gt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var qa=class extends ss{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=tu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Xa=class extends ss{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ps(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Sa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Oi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ka=class extends Oi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:kc,endingEnd:kc}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Gc:r=e,o=2*t-n;break;case Vc:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Gc:a=e,c=2*n-t;break;case Vc:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,v=(n-t)/(s-t),_=v*v,g=_*v,m=-f*g+2*f*_-f*v,b=(1+f)*g+(-1.5-2*f)*_+(-.5+f)*v+1,M=(-1-d)*g+(1.5+d)*_+.5*v,x=d*g-d*_;for(let w=0;w!==o;++w)r[w]=m*a[h+w]+b*a[l+w]+M*a[c+w]+x*a[u+w];return r}},ja=class extends Oi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[l+f]*u+a[c+f]*h;return r}},Ya=class extends Oi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ja=class extends Oi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let v=(n-t)/(s-t),_=1-v;for(let g=0;g!==o;++g)r[g]=a[l+g]*_+a[c+g]*v;return r}let f=o*2,d=e-1;for(let v=0;v!==o;++v){let _=a[l+v],g=a[c+v],m=d*f+v*2,b=u[m],M=u[m+1],x=e*f+v*2,w=h[x],y=h[x+1],p=gd(n,t,b,w,s);r[v]=gu(p,_,M,y,g)}return r}};function gu(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function md(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function gd(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=gu(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=md(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var In=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ps(t,this.TimeBufferType),this.values=Ps(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ps(e.times,Array),values:Ps(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Sa(e.settings)&&(n.settings={inTangents:Ps(e.settings.inTangents,Array),outTangents:Ps(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ya(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ja(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ka(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ja(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case dr:t=this.InterpolantFactoryMethodDiscrete;break;case Ua:t=this.InterpolantFactoryMethodLinear;break;case Ea:t=this.InterpolantFactoryMethodSmooth;break;case zc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ze("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return dr;case this.InterpolantFactoryMethodLinear:return Ua;case this.InterpolantFactoryMethodSmooth:return Ea;case this.InterpolantFactoryMethodBezier:return zc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Sa(this.settings)&&(Ch(this.settings.inTangents,e),Ch(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Sa(this.settings)&&(Ph(this.settings.inTangents,e),Ph(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Qe("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Qe("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Qe("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Qe("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Vf(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Qe("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ea,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let u=o*n,f=u-n,d=u+n;for(let v=0;v!==n;++v){let _=t[u+v];if(_!==t[f+v]||_!==t[d+v]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Sa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Ch(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Ph(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}In.prototype.ValueTypeName="";In.prototype.TimeBufferType=Float32Array;In.prototype.ValueBufferType=Float32Array;In.prototype.DefaultInterpolation=Ua;var Bi=class extends In{constructor(e,t,n){super(e,t,n)}};Bi.prototype.ValueTypeName="bool";Bi.prototype.ValueBufferType=Array;Bi.prototype.DefaultInterpolation=dr;Bi.prototype.InterpolantFactoryMethodLinear=void 0;Bi.prototype.InterpolantFactoryMethodSmooth=void 0;var Za=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};Za.prototype.ValueTypeName="color";var $a=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};$a.prototype.ValueTypeName="number";var Qa=class extends Oi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)Kt.slerpFlat(r,0,a,l-o,a,l,c);return r}},Ar=class extends In{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Qa(this.times,this.values,this.getValueSize(),e)}};Ar.prototype.ValueTypeName="quaternion";Ar.prototype.InterpolantFactoryMethodSmooth=void 0;var zi=class extends In{constructor(e,t,n){super(e,t,n)}};zi.prototype.ValueTypeName="string";zi.prototype.ValueBufferType=Array;zi.prototype.DefaultInterpolation=dr;zi.prototype.InterpolantFactoryMethodLinear=void 0;zi.prototype.InterpolantFactoryMethodSmooth=void 0;var eo=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};eo.prototype.ValueTypeName="vector";var to=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],v=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},vu=new to,no=class{constructor(e){this.manager=e!==void 0?e:vu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};no.DEFAULT_MATERIAL_NAME="__DEFAULT";var wa=new D,Aa=new Kt,$n=new D,Tr=class extends ni{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new rt,this.projectionMatrix=new rt,this.projectionMatrixInverse=new rt,this.coordinateSystem=Fn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(wa,Aa,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wa,Aa,$n.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(wa,Aa,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wa,Aa,$n.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Ni=new D,Ih=new Be,Dh=new Be,an=class extends Tr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Oa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(dc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Oa*2*Math.atan(Math.tan(dc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ni.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ni.x,Ni.y).multiplyScalar(-e/Ni.z),Ni.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ni.x,Ni.y).multiplyScalar(-e/Ni.z)}getViewSize(e,t){return this.getViewBounds(e,Ih,Dh),t.subVectors(Dh,Ih)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(dc*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var ki=class extends Tr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Gi=class extends zt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var Is=-90,Ds=1,Vi=class extends ni{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new an(Is,Ds,e,t);s.layers=this.layers,this.add(s);let r=new an(Is,Ds,e,t);r.layers=this.layers,this.add(r);let a=new an(Is,Ds,e,t);a.layers=this.layers,this.add(a);let o=new an(Is,Ds,e,t);o.layers=this.layers,this.add(o);let c=new an(Is,Ds,e,t);c.layers=this.layers,this.add(c);let l=new an(Is,Ds,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===Fn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===mr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},io=class extends an{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var bl="\\[\\]\\.:\\/",vd=new RegExp("["+bl+"]","g"),_l="[^"+bl+"]",xd="[^"+bl.replace("\\.","")+"]",bd=/((?:WC+[\/:])*)/.source.replace("WC",_l),_d=/(WCOD+)?/.source.replace("WCOD",xd),yd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",_l),Md=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",_l),Sd=new RegExp("^"+bd+_d+yd+Md+"$"),wd=["material","materials","bones","map"],Ta=["__proto__","constructor","prototype"],Hc=class{constructor(e,t,n){let s=n||Bt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Bt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(vd,"")}static parseTrackName(e){let t=Sd.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);wd.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ze("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ta.includes(n)||Ta.includes(t.objectIndex)||Ta.includes(s)||Ta.includes(r)){Qe("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Qe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Qe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Qe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Qe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Qe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Qe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;Qe("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Qe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Qe("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Bt.Composite=Hc;Bt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Bt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Bt.prototype.GetterByBindingType=[Bt.prototype._getValue_direct,Bt.prototype._getValue_array,Bt.prototype._getValue_arrayElement,Bt.prototype._getValue_toArray];Bt.prototype.SetterByBindingTypeAndVersioning=[[Bt.prototype._setValue_direct,Bt.prototype._setValue_direct_setNeedsUpdate,Bt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_array,Bt.prototype._setValue_array_setNeedsUpdate,Bt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_arrayElement,Bt.prototype._setValue_arrayElement_setNeedsUpdate,Bt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_fromArray,Bt.prototype._setValue_fromArray_setNeedsUpdate,Bt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var lx=new Float32Array(1);var Wc=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};var xi=Ad();function Ad(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,s[c]=24,s[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,s[c]=-l-1,s[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,s[c]=13,s[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,s[c]=24,s[c|256]=24):(n[c]=31744,n[c|256]=64512,s[c]=13,s[c|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,h=0;for(;(l&8388608)===0;)l<<=1,h-=8388608;l&=-8388609,h+=947912704,r[c]=l|h}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)a[c]=c<<23;a[31]=1199570944,a[32]=2147483648;for(let c=33;c<63;++c)a[c]=2147483648+(c-32<<23);a[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(o[c]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function Td(i){Math.abs(i)>65504&&Ze("DataUtils.toHalfFloat(): Value out of range."),i=ut(i,-65504,65504),xi.floatView[0]=i;let e=xi.uint32View[0],t=e>>23&511;return xi.baseTable[t]+((e&8388607)>>xi.shiftTable[t])}function Ed(i){let e=i>>10;return xi.uint32View[0]=xi.mantissaTable[xi.offsetTable[e]+(i&1023)]+xi.exponentTable[e],xi.floatView[0]}var Er=class{static toHalfFloat(e){return Td(e)}static fromHalfFloat(e){return Ed(e)}};function yl(i,e,t,n){let s=Rd(n);switch(t){case ll:return i*e;case Si:return i*e/s.components*s.byteLength;case ho:return i*e/s.components*s.byteLength;case Wi:return i*e*2/s.components*s.byteLength;case uo:return i*e*2/s.components*s.byteLength;case hl:return i*e*3/s.components*s.byteLength;case nn:return i*e*4/s.components*s.byteLength;case fo:return i*e*4/s.components*s.byteLength;case Dr:case Lr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Nr:case Fr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case mo:case vo:return Math.max(i,16)*Math.max(e,8)/4;case po:case go:return Math.max(i,8)*Math.max(e,8)/2;case xo:case bo:case yo:case Mo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _o:case Ur:case So:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case wo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ao:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case To:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Eo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Ro:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Co:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Po:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Io:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Do:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Lo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case No:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Fo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Uo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Oo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Bo:case zo:case ko:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Go:case Vo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Or:case Ho:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Rd(i){switch(i){case Jt:case rl:return{byteLength:1,components:1};case Xs:case al:case Zt:return{byteLength:2,components:1};case co:case lo:return{byteLength:2,components:4};case Dn:case oo:case ln:return{byteLength:4,components:1};case ol:case cl:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ze("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function zu(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Ud(i){let e=new WeakMap;function t(c,l){let h=c.array,u=c.usage,f=h.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,h,u),c.onUploadCallback();let v;if(h instanceof Float32Array)v=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)v=i.HALF_FLOAT;else if(h instanceof Uint16Array)v=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)v=i.SHORT;else if(h instanceof Uint32Array)v=i.UNSIGNED_INT;else if(h instanceof Int32Array)v=i.INT;else if(h instanceof Int8Array)v=i.BYTE;else if(h instanceof Uint8Array)v=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)v=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:v,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:f}}function n(c,l,h){let u=l.array,f=l.updateRanges;if(i.bindBuffer(h,c),f.length===0)i.bufferSubData(h,0,u);else{f.sort(s);let d=0;for(let v=1;v<f.length;v++){let _=f[d],g=f[v];g.start<=_.start+_.count+1?_.count=Math.max(_.count,g.start+g.count-_.start):(++d,f[d]=g)}f.length=d+1;for(let v=0,_=f.length;v<_;v++){let g=f[v];i.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=e.get(c);l&&(i.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let u=e.get(c);(!u||u.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=e.get(c);if(h===void 0)e.set(c,t(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:r,remove:a,update:o}}var Od=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bd=`#ifdef USE_ALPHAHASH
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
#endif`,zd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,kd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Hd=`#ifdef USE_AOMAP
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
#endif`,Wd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,qd=`#ifdef USE_BATCHING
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
#endif`,Xd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Kd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Yd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Jd=`#ifdef USE_IRIDESCENCE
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
#endif`,Zd=`#ifdef USE_BUMPMAP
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
#endif`,$d=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Qd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ep=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,tp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,np=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ip=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,sp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,rp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,ap=`#define PI 3.141592653589793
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
} // validated`,op=`vec3 transformedNormal = objectNormal;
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
#endif`,cp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,lp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,up=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fp="gl_FragColor = linearToOutputTexel( gl_FragColor );",dp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,pp=`#ifdef USE_ENVMAP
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
#endif`,mp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,gp=`#ifdef USE_ENVMAP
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
#endif`,vp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,xp=`#ifdef USE_ENVMAP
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
#endif`,bp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_p=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,yp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Mp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sp=`#ifdef USE_GRADIENTMAP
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
}`,wp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ap=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Tp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ep=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Rp=`#ifdef USE_ANISOTROPY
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
#endif`,Cp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Pp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ip=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Dp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Lp=`PhysicalMaterial material;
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
#endif`,Np=`uniform sampler2D dfgLUT;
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
}`,Fp=`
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
#endif`,Up=`#if defined( RE_IndirectDiffuse )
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
#endif`,Op=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,zp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,kp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Hp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Wp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,qp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Xp=`#if defined( USE_POINTS_UV )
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
#endif`,Kp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Yp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Jp=`#if defined( USE_MORPHCOLORS )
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
#endif`,Zp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$p=`#ifdef USE_MORPHTARGETS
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
#endif`,Qp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,em=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,tm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,nm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,im=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,rm=`#ifdef USE_NORMALMAP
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
#endif`,am=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,om=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,lm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,hm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,um=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,fm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,pm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,mm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,vm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,xm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,bm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,_m=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ym=`float getShadowMask() {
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
}`,Mm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Sm=`#ifdef USE_SKINNING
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
#endif`,wm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Am=`#ifdef USE_SKINNING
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
#endif`,Tm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Em=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Rm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pm=`#ifdef USE_TRANSMISSION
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
#endif`,Im=`#ifdef USE_TRANSMISSION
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
#endif`,Dm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Fm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Um=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Om=`uniform sampler2D t2D;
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
}`,Bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zm=`uniform float backgroundBlurriness;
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
}`,km=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vm=`#include <common>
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
}`,Hm=`#if DEPTH_PACKING == 3200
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
}`,Wm=`#define DISTANCE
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
}`,qm=`#define DISTANCE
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
}`,Xm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Km=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jm=`uniform float scale;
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
}`,Ym=`uniform vec3 diffuse;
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
}`,Jm=`#include <common>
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
}`,Zm=`uniform vec3 diffuse;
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
}`,$m=`#define LAMBERT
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
}`,Qm=`#define LAMBERT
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
}`,e0=`#define MATCAP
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
}`,t0=`#define MATCAP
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
}`,n0=`#define NORMAL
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
}`,i0=`#define NORMAL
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
}`,s0=`#define PHONG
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
}`,r0=`#define PHONG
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
}`,a0=`#define STANDARD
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
}`,o0=`#define STANDARD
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
}`,c0=`#define TOON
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
}`,l0=`#define TOON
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
}`,h0=`uniform float size;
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
}`,u0=`uniform vec3 diffuse;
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
}`,f0=`#include <common>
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
}`,d0=`uniform vec3 color;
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
}`,p0=`uniform float rotation;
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
}`,m0=`uniform vec3 diffuse;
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
}`,ft={alphahash_fragment:Od,alphahash_pars_fragment:Bd,alphamap_fragment:zd,alphamap_pars_fragment:kd,alphatest_fragment:Gd,alphatest_pars_fragment:Vd,aomap_fragment:Hd,aomap_pars_fragment:Wd,batching_pars_vertex:qd,batching_vertex:Xd,begin_vertex:Kd,beginnormal_vertex:jd,bsdfs:Yd,iridescence_fragment:Jd,bumpmap_pars_fragment:Zd,clipping_planes_fragment:$d,clipping_planes_pars_fragment:Qd,clipping_planes_pars_vertex:ep,clipping_planes_vertex:tp,color_fragment:np,color_pars_fragment:ip,color_pars_vertex:sp,color_vertex:rp,common:ap,defaultnormal_vertex:op,displacementmap_pars_vertex:cp,displacementmap_vertex:lp,emissivemap_fragment:hp,emissivemap_pars_fragment:up,colorspace_fragment:fp,colorspace_pars_fragment:dp,envmap_fragment:pp,envmap_common_pars_fragment:mp,envmap_pars_fragment:gp,envmap_pars_vertex:vp,envmap_physical_pars_fragment:Rp,envmap_vertex:xp,fog_vertex:bp,fog_pars_vertex:_p,fog_fragment:yp,fog_pars_fragment:Mp,gradientmap_pars_fragment:Sp,lightmap_pars_fragment:wp,lights_lambert_fragment:Ap,lights_lambert_pars_fragment:Tp,lights_pars_begin:Ep,lights_toon_fragment:Cp,lights_toon_pars_fragment:Pp,lights_phong_fragment:Ip,lights_phong_pars_fragment:Dp,lights_physical_fragment:Lp,lights_physical_pars_fragment:Np,lights_fragment_begin:Fp,lights_fragment_maps:Up,lights_fragment_end:Op,lightprobes_pars_fragment:Bp,logdepthbuf_fragment:zp,logdepthbuf_pars_fragment:kp,logdepthbuf_pars_vertex:Gp,logdepthbuf_vertex:Vp,map_fragment:Hp,map_pars_fragment:Wp,map_particle_fragment:qp,map_particle_pars_fragment:Xp,metalnessmap_fragment:Kp,metalnessmap_pars_fragment:jp,morphinstance_vertex:Yp,morphcolor_vertex:Jp,morphnormal_vertex:Zp,morphtarget_pars_vertex:$p,morphtarget_vertex:Qp,normal_fragment_begin:em,normal_fragment_maps:tm,normal_pars_fragment:nm,normal_pars_vertex:im,normal_vertex:sm,normalmap_pars_fragment:rm,clearcoat_normal_fragment_begin:am,clearcoat_normal_fragment_maps:om,clearcoat_pars_fragment:cm,iridescence_pars_fragment:lm,opaque_fragment:hm,packing:um,premultiplied_alpha_fragment:fm,project_vertex:dm,dithering_fragment:pm,dithering_pars_fragment:mm,roughnessmap_fragment:gm,roughnessmap_pars_fragment:vm,shadowmap_pars_fragment:xm,shadowmap_pars_vertex:bm,shadowmap_vertex:_m,shadowmask_pars_fragment:ym,skinbase_vertex:Mm,skinning_pars_vertex:Sm,skinning_vertex:wm,skinnormal_vertex:Am,specularmap_fragment:Tm,specularmap_pars_fragment:Em,tonemapping_fragment:Rm,tonemapping_pars_fragment:Cm,transmission_fragment:Pm,transmission_pars_fragment:Im,uv_pars_fragment:Dm,uv_pars_vertex:Lm,uv_vertex:Nm,worldpos_vertex:Fm,background_vert:Um,background_frag:Om,backgroundCube_vert:Bm,backgroundCube_frag:zm,cube_vert:km,cube_frag:Gm,depth_vert:Vm,depth_frag:Hm,distance_vert:Wm,distance_frag:qm,equirect_vert:Xm,equirect_frag:Km,linedashed_vert:jm,linedashed_frag:Ym,meshbasic_vert:Jm,meshbasic_frag:Zm,meshlambert_vert:$m,meshlambert_frag:Qm,meshmatcap_vert:e0,meshmatcap_frag:t0,meshnormal_vert:n0,meshnormal_frag:i0,meshphong_vert:s0,meshphong_frag:r0,meshphysical_vert:a0,meshphysical_frag:o0,meshtoon_vert:c0,meshtoon_frag:l0,points_vert:h0,points_frag:u0,shadow_vert:f0,shadow_frag:d0,sprite_vert:p0,sprite_frag:m0},fs=class extends Ht{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new _r(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Vs(5,5,5),r=new gt({name:"CubemapFromEquirect",uniforms:us(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:cn,blending:_i});r.uniforms.tEquirect.value=t;let a=new Xe(s,r),o=t.minFilter;return t.minFilter===Kn&&(t.minFilter=Ct),new Vi(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Ko=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Vi(1,10,null),this._boxMesh=new Xe(new Vs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Mi||e.mapping===Hi?(this._cubemapMaterial===null&&(this._cubemapMaterial=bu(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=xu(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=bu(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xu(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function jo(i,e,t){return new fs(i,{minFilter:Kn,generateMipmaps:e,type:Zt,colorSpace:is,depthBuffer:t})}function Ys(i,e,t){return new gt({name:i,uniforms:e,vertexShader:ft.cube_vert,fragmentShader:t,side:cn,blending:_i,depthTest:!1,depthWrite:!1})}function xu(i){return Ys(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function bu(i){return Ys(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var g0=256,_u=256,v0=512,wl=class{constructor(e){this._cubeMapGenerator=new Ko(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Wo(6/r),16),g0),o=Math.min(2*a,_u),c=2/o,l=2/a,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=jo(a,!1,!1),n.texture.minFilter=Ct);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=x0());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===Mi||e.mapping===Hi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Wo(s),_u),v0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=jo(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function x0(){return Ys("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Te={common:{diffuse:{value:new bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new it},alphaMap:{value:null},alphaMapTransform:{value:new it},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new it}},envmap:{envMap:{value:null},envMapRotation:{value:new it},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new it}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new it}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new it},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new it},normalScale:{value:new Be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new it},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new it}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new it}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new it}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new bt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new it},alphaTest:{value:0},uvTransform:{value:new it}},sprite:{diffuse:{value:new bt(16777215)},opacity:{value:1},center:{value:new Be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new it},alphaMap:{value:null},alphaMapTransform:{value:new it},alphaTest:{value:0}}},hi={basic:{uniforms:vn([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.fog]),vertexShader:ft.meshbasic_vert,fragmentShader:ft.meshbasic_frag},lambert:{uniforms:vn([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new bt(0)},envMapIntensity:{value:1}}]),vertexShader:ft.meshlambert_vert,fragmentShader:ft.meshlambert_frag},phong:{uniforms:vn([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new bt(0)},specular:{value:new bt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ft.meshphong_vert,fragmentShader:ft.meshphong_frag},standard:{uniforms:vn([Te.common,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.roughnessmap,Te.metalnessmap,Te.fog,Te.lights,{emissive:{value:new bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag},toon:{uniforms:vn([Te.common,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.gradientmap,Te.fog,Te.lights,{emissive:{value:new bt(0)}}]),vertexShader:ft.meshtoon_vert,fragmentShader:ft.meshtoon_frag},matcap:{uniforms:vn([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,{matcap:{value:null}}]),vertexShader:ft.meshmatcap_vert,fragmentShader:ft.meshmatcap_frag},points:{uniforms:vn([Te.points,Te.fog]),vertexShader:ft.points_vert,fragmentShader:ft.points_frag},dashed:{uniforms:vn([Te.common,Te.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ft.linedashed_vert,fragmentShader:ft.linedashed_frag},depth:{uniforms:vn([Te.common,Te.displacementmap]),vertexShader:ft.depth_vert,fragmentShader:ft.depth_frag},normal:{uniforms:vn([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,{opacity:{value:1}}]),vertexShader:ft.meshnormal_vert,fragmentShader:ft.meshnormal_frag},sprite:{uniforms:vn([Te.sprite,Te.fog]),vertexShader:ft.sprite_vert,fragmentShader:ft.sprite_frag},background:{uniforms:{uvTransform:{value:new it},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ft.background_vert,fragmentShader:ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new it}},vertexShader:ft.backgroundCube_vert,fragmentShader:ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ft.cube_vert,fragmentShader:ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ft.equirect_vert,fragmentShader:ft.equirect_frag},distance:{uniforms:vn([Te.common,Te.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ft.distance_vert,fragmentShader:ft.distance_frag},shadow:{uniforms:vn([Te.lights,Te.fog,{color:{value:new bt(0)},opacity:{value:1}}]),vertexShader:ft.shadow_vert,fragmentShader:ft.shadow_frag}};hi.physical={uniforms:vn([hi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new it},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new it},clearcoatNormalScale:{value:new Be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new it},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new it},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new it},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new it},sheen:{value:0},sheenColor:{value:new bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new it},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new it},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new it},transmissionSamplerSize:{value:new Be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new it},attenuationDistance:{value:0},attenuationColor:{value:new bt(0)},specularColor:{value:new bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new it},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new it},anisotropyVector:{value:new Be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new it}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag};var qo={r:0,b:0,g:0},b0=new rt,ku=new it;ku.set(-1,0,0,0,1,0,0,0,1);function _0(i,e,t,n,s,r){let a=new bt(0),o=s===!0?0:1,c,l,h=null,u=0,f=null,d=new WeakMap,v=null;function _(w){let y=w.isScene===!0?w.background:null;if(y&&y.isTexture){let p=y.mapping;(p===Mi||p===Hi||p===Pr||p===Ir)&&w.backgroundBlurriness>0&&y.isPMREMTexture===!1?y=g(w):y=e.get(y)}return y}function g(w){let y=w.background,p=d.get(w);p===void 0&&(p={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){p.texture.removeEventListener("dispose",p.onTextureDispose),p.texture=null,p.renderTarget.dispose(),p.renderTarget=null}},d.set(w,p));let S=w.backgroundBlurriness;if(p.texture!==y||p.version!==y.pmremVersion||p.blurriness!==S){let R=y.image;if(!(R&&(y.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;v===null&&(v=new wl(i)),p.renderTarget=v.fromTexture(y,S,p.renderTarget),p.texture!==y&&(p.texture!==null&&p.texture.removeEventListener("dispose",p.onTextureDispose),y.addEventListener("dispose",p.onTextureDispose),p.texture=y),p.version=y.pmremVersion,p.blurriness=S}return p.renderTarget.texture}function m(w){let y=!1,p=_(w);p===null?M(a,o):p&&p.isColor&&(M(p,1),y=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function b(w,y){let p=_(y);p&&p.isCubeTexture?(l===void 0&&(l=new Xe(new Vs(1,1,1),new gt({name:"BackgroundCubeMaterial",uniforms:us(hi.backgroundCube.uniforms),vertexShader:hi.backgroundCube.vertexShader,fragmentShader:hi.backgroundCube.fragmentShader,side:cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,R,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=p,l.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(b0.makeRotationFromEuler(y.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ku),l.material.toneMapped=xt.getTransfer(p.colorSpace)!==Et,(h!==p||u!==p.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=p,u=p.version,f=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null)):p&&p.isTexture&&(c===void 0&&(c=new Xe(new Vt(2,2),new gt({name:"BackgroundMaterial",uniforms:us(hi.background.uniforms),vertexShader:hi.background.vertexShader,fragmentShader:hi.background.fragmentShader,side:ri,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=p,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=xt.getTransfer(p.colorSpace)!==Et,p.matrixAutoUpdate===!0&&p.updateMatrix(),c.material.uniforms.uvTransform.value.copy(p.matrix),(h!==p||u!==p.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=p,u=p.version,f=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function M(w,y){w.getRGB(qo,xl(i)),t.buffers.color.setClear(qo.r,qo.g,qo.b,y,r)}function x(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,v!==null&&(v.dispose(),v=null)}return{getClearColor:function(){return a},setClearColor:function(w,y=1){a.set(w),o=y,M(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,M(a,o)},render:m,addToRenderList:b,dispose:x}}function y0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(I,F,P,L,z){let V=!1,k=u(I,L,P,F);r!==k&&(r=k,l(r.object)),V=d(I,L,P,z),V&&v(I,L,P,z),z!==null&&e.update(z,i.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,x(I,F,P,L),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function c(){return i.createVertexArray()}function l(I){return i.bindVertexArray(I)}function h(I){return i.deleteVertexArray(I)}function u(I,F,P,L){let z=L.wireframe===!0,V=n[F.id];V===void 0&&(V={},n[F.id]=V);let k=I.isInstancedMesh===!0?I.id:0,K=V[k];K===void 0&&(K={},V[k]=K);let H=K[P.id];H===void 0&&(H={},K[P.id]=H);let Y=H[z];return Y===void 0&&(Y=f(c()),H[z]=Y),Y}function f(I){let F=[],P=[],L=[];for(let z=0;z<t;z++)F[z]=0,P[z]=0,L[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:P,attributeDivisors:L,object:I,attributes:{},index:null}}function d(I,F,P,L){let z=r.attributes,V=F.attributes,k=0,K=P.getAttributes();for(let H in K)if(K[H].location>=0){let fe=z[H],Me=V[H];if(Me===void 0&&(H==="instanceMatrix"&&I.instanceMatrix&&(Me=I.instanceMatrix),H==="instanceColor"&&I.instanceColor&&(Me=I.instanceColor)),fe===void 0||fe.attribute!==Me||Me&&fe.data!==Me.data)return!0;k++}return r.attributesNum!==k||r.index!==L}function v(I,F,P,L){let z={},V=F.attributes,k=0,K=P.getAttributes();for(let H in K)if(K[H].location>=0){let fe=V[H];fe===void 0&&(H==="instanceMatrix"&&I.instanceMatrix&&(fe=I.instanceMatrix),H==="instanceColor"&&I.instanceColor&&(fe=I.instanceColor));let Me={};Me.attribute=fe,fe&&fe.data&&(Me.data=fe.data),z[H]=Me,k++}r.attributes=z,r.attributesNum=k,r.index=L}function _(){let I=r.newAttributes;for(let F=0,P=I.length;F<P;F++)I[F]=0}function g(I){m(I,0)}function m(I,F){let P=r.newAttributes,L=r.enabledAttributes,z=r.attributeDivisors;P[I]=1,L[I]===0&&(i.enableVertexAttribArray(I),L[I]=1),z[I]!==F&&(i.vertexAttribDivisor(I,F),z[I]=F)}function b(){let I=r.newAttributes,F=r.enabledAttributes;for(let P=0,L=F.length;P<L;P++)F[P]!==I[P]&&(i.disableVertexAttribArray(P),F[P]=0)}function M(I,F,P,L,z,V,k){k===!0?i.vertexAttribIPointer(I,F,P,z,V):i.vertexAttribPointer(I,F,P,L,z,V)}function x(I,F,P,L){_();let z=L.attributes,V=P.getAttributes(),k=F.defaultAttributeValues;for(let K in V){let H=V[K];if(H.location>=0){let Y=z[K];if(Y===void 0&&(K==="instanceMatrix"&&I.instanceMatrix&&(Y=I.instanceMatrix),K==="instanceColor"&&I.instanceColor&&(Y=I.instanceColor)),Y!==void 0){let fe=Y.normalized,Me=Y.itemSize,Ye=e.get(Y);if(Ye===void 0)continue;let Z=Ye.buffer,ne=Ye.type,se=Ye.bytesPerElement,Pe=ne===i.INT||ne===i.UNSIGNED_INT||Y.gpuType===oo;if(Y.isInterleavedBufferAttribute){let he=Y.data,De=he.isInterleavedBuffer===!0?he.stride:he.itemSize,nt=Y.offset;if(he.isInstancedInterleavedBuffer||he.isInstancedBufferAttribute){for(let Le=0;Le<H.locationSize;Le++)m(H.location+Le,he.meshPerAttribute);I.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let Le=0;Le<H.locationSize;Le++)g(H.location+Le);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Le=0;Le<H.locationSize;Le++)M(H.location+Le,Me/H.locationSize,ne,fe,De*se,(nt+Me/H.locationSize*Le)*se,Pe)}else{if(Y.isInstancedBufferAttribute){for(let he=0;he<H.locationSize;he++)m(H.location+he,Y.meshPerAttribute);I.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let he=0;he<H.locationSize;he++)g(H.location+he);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let he=0;he<H.locationSize;he++)M(H.location+he,Me/H.locationSize,ne,fe,Me*se,Me/H.locationSize*he*se,Pe)}}else if(k!==void 0){let fe=k[K];if(fe!==void 0)switch(fe.length){case 2:i.vertexAttrib2fv(H.location,fe);break;case 3:i.vertexAttrib3fv(H.location,fe);break;case 4:i.vertexAttrib4fv(H.location,fe);break;default:i.vertexAttrib1fv(H.location,fe)}}}}b()}function w(){R();for(let I in n){let F=n[I];for(let P in F){let L=F[P];for(let z in L){let V=L[z];for(let k in V)h(V[k].object),delete V[k];delete L[z]}}delete n[I]}}function y(I){if(n[I.id]===void 0)return;let F=n[I.id];for(let P in F){let L=F[P];for(let z in L){let V=L[z];for(let k in V)h(V[k].object),delete V[k];delete L[z]}}delete n[I.id]}function p(I){for(let F in n){let P=n[F];for(let L in P){let z=P[L];if(z[I.id]===void 0)continue;let V=z[I.id];for(let k in V)h(V[k].object),delete V[k];delete z[I.id]}}}function S(I){for(let F in n){let P=n[F],L=I.isInstancedMesh===!0?I.id:0,z=P[L];if(z!==void 0){for(let V in z){let k=z[V];for(let K in k)h(k[K].object),delete k[K];delete z[V]}delete P[L],Object.keys(P).length===0&&delete n[F]}}}function R(){E(),a=!0,r!==s&&(r=s,l(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:E,dispose:w,releaseStatesOfGeometry:y,releaseStatesOfObject:S,releaseStatesOfProgram:p,initAttributes:_,enableAttribute:g,disableUnusedAttributes:b}}function M0(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function o(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let f=0;for(let d=0;d<h;d++)f+=l[d];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function S0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let p=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(p){return!(p!==nn&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(p){let S=p===Zt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==Jt&&p!==ln&&!S&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(Ze("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ze("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ze("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),y=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:v,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:M,maxFragmentUniforms:x,maxSamples:w,samples:y}}function w0(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Cn,o=new it,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let v=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,m=i.get(u);if(!s||v===null||v.length===0||r&&!g)r?h(null):l();else{let b=r?0:n,M=b*4,x=m.clippingState||null;c.value=x,x=h(v,f,M,d);for(let w=0;w!==M;++w)x[w]=t[w];m.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,v){let _=u!==null?u.length:0,g=null;if(_!==0){if(g=c.value,v!==!0||g===null){let m=d+_*4,b=f.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let M=0,x=d;M!==_;++M,x+=4)a.copy(u[M]).applyMatrix4(b,o),a.normal.toArray(g,x),g[x+3]=a.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}var yu=256,A0=3,T0=20,Gu=256,Vu=16,E0=3,R0=new D,C0=new bt,js=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ko(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=R0}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,v=c.autoClearStencil,_=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,_===null&&(e.background=c.getClearColor(C0));let g=new Vi(n,s,h);return g.position.copy(o),g.update(c,e),c.autoClear=u,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=v,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(yu,Wo(e))}_fromTexture(e,t){e.mapping===Mi||e.mapping===Hi?this._setSize(e.image.length===0?yu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=jo(e,!1,!1),n=Math.log2(e)-A0;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=jo(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=P0(),this._integrationMaterial=I0());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Vu);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-E0)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(Gu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=D0());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function P0(){return Ys("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Gu}u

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
	`)}function I0(){return Ys("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Vu}},`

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
	`)}function D0(){return Ys("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${T0}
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
	`)}function L0(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Pr||d===Ir)if(e.has(f)){let v=e.get(f).texture;return o(v,f.mapping)}else{let v=f.image;if(v&&v.height>0){let _=new fs(v.height);return _.fromEquirectangularTexture(i,f),e.set(f,_),f.addEventListener("dispose",l),o(_.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,v=d===Pr||d===Ir,_=d===Mi||d===Hi;if(v||_){let g=t.get(f),m=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return n===null&&(n=new js(i)),g=v?n.fromEquirectangular(f,g):n.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let b=f.image;return v&&b&&b.height>0||_&&b&&c(b)?(n===null&&(n=new js(i)),g=v?n.fromEquirectangular(f):n.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function o(f,d){return d===Pr?f.mapping=Mi:d===Ir&&(f.mapping=Hi),f}function c(f){let d=0,v=6;for(let _=0;_<v;_++)f[_]!==void 0&&d++;return d===v}function l(f){let d=f.target;d.removeEventListener("dispose",l);let v=e.get(d);v!==void 0&&(e.delete(d),v.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let v=t.get(d);v!==void 0&&(t.delete(d),v.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function N0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Qn("WebGLRenderer: "+n+" extension not supported."),s}}}function F0(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(v=>delete s[v]);function o(v){c(v.target)}function c(v){v.index!==null&&e.remove(v.index);for(let g in v.attributes)e.remove(v.attributes[g]);v.removeEventListener("dispose",o),delete s[v.id],a.unregister(v);let _=r.get(v);_&&(e.remove(_),r.delete(v)),n.releaseStatesOfGeometry(v),v.isInstancedBufferGeometry===!0&&delete v._maxInstanceCount,t.memory.geometries--}function l(v,_){return s[_.id]!==void 0||(_.addEventListener("dispose",o),s[_.id]=new WeakRef(_),a.register(_,_.id,_),t.memory.geometries++),_}function h(v){let _=v.attributes;for(let g in _)e.update(_[g],i.ARRAY_BUFFER)}function u(v){let _=v.index,g=v.attributes.position,m=0;if(g===void 0)return;let b=_!==null?_.count:g.count-1,M=g.count>=65535?ks:zs,x=new M(Math.ceil(b/3)*6,1),w=x.array;if(_!==null){let p=_.array;m=_.version;for(let S=0,R=0;S<b;S+=3){let E=p[S+0],I=p[S+1],F=p[S+2];w[R++]=E,w[R++]=I,w[R++]=I,w[R++]=F,w[R++]=F,w[R++]=E}}else{m=g.version;for(let p=0,S=0;p<b;p+=3){let R=p+0,E=p+1,I=p+2;w[S++]=R,w[S++]=E,w[S++]=E,w[S++]=I,w[S++]=I,w[S++]=R}}x.version=m;let y=r.get(v);y&&e.remove(y),r.set(v,x)}function f(v){let _=r.get(v);if(_){let g=v.index;g!==null&&_.version<g.version&&u(v)}else u(v);return r.get(v)}function d(){for(let v in s){let _=s[v].deref();_!==void 0&&c(_)}}return{get:l,update:h,getWireframeAttribute:f,dispose:d}}function U0(i,e,t){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function c(u,f){i.drawElements(n,f,r,u*a),t.update(f,n,1)}function l(u,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,u*a,d),t.update(f,n,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let _=0;for(let g=0;g<d;g++)_+=f[g];t.update(_,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function O0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Qe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function B0(i,e,t){let n=new WeakMap,s=new mt;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==u){let R=function(){p.dispose(),n.delete(o),o.removeEventListener("dispose",R)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],M=0;d===!0&&(M=1),v===!0&&(M=2),_===!0&&(M=3);let x=o.attributes.position.count*M,w=1;x>e.maxTextureSize&&(w=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let y=new Float32Array(x*w*4*u),p=new vr(y,x,w,u);p.type=ln,p.needsUpdate=!0;let S=M*4;for(let E=0;E<u;E++){let I=g[E],F=m[E],P=b[E],L=x*w*4*E;for(let z=0;z<I.count;z++){let V=z*S;d===!0&&(s.fromBufferAttribute(I,z),y[L+V+0]=s.x,y[L+V+1]=s.y,y[L+V+2]=s.z,y[L+V+3]=0),v===!0&&(s.fromBufferAttribute(F,z),y[L+V+4]=s.x,y[L+V+5]=s.y,y[L+V+6]=s.z,y[L+V+7]=0),_===!0&&(s.fromBufferAttribute(P,z),y[L+V+8]=s.x,y[L+V+9]=s.y,y[L+V+10]=s.z,y[L+V+11]=P.itemSize===4?s.w:1)}}f={count:u,texture:p,size:new Be(x,w)},n.set(o,f),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let d=0;for(let _=0;_<l.length;_++)d+=l[_];let v=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function z0(i,e,t,n,s){let r=new WeakMap;function a(l){let h=s.render.frame,u=l.geometry,f=e.get(l,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var k0={[Jc]:"LINEAR_TONE_MAPPING",[Zc]:"REINHARD_TONE_MAPPING",[$c]:"CINEON_TONE_MAPPING",[Qc]:"ACES_FILMIC_TONE_MAPPING",[tl]:"AGX_TONE_MAPPING",[nl]:"NEUTRAL_TONE_MAPPING",[el]:"CUSTOM_TONE_MAPPING"};function G0(i,e,t,n,s,r){let a=new Ht(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new zt;h.setAttribute("position",new Tt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Tt([0,2,0,0,2,0],2));let u=new Wa({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Xe(h,u),d=new ki(-1,1,1,-1,0,1),v=null,_=null,g=!1,m,b=null,M=[],x=!1,w=performance.now();this.setSize=function(y,p){a.setSize(y,p),o!==null&&o.setSize(y,p),c!==null&&c.setSize(y,p);for(let S=0;S<M.length;S++){let R=M[S];R.setSize&&R.setSize(y,p)}},this.setEffects=function(y){M=y,x=M.length>0&&M[0].isRenderPass===!0;let p=a.width,S=a.height;M.length>0&&o===null&&(o=new Ht(p,S,{type:Zt,depthBuffer:!1,stencilBuffer:!1}),c=new Ht(p,S,{type:Zt,depthBuffer:!1,stencilBuffer:!1}));let R=s===!0&&M.some(E=>E.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&l===null&&(l=new Pn(p,S),r===!0&&(l.format=ci,l.type=hs)),a.dispose(),a.depthTexture=R?l:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let E=0;E<M.length;E++){let I=M[E];I.setSize&&I.setSize(p,S),R&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(l)}},this.begin=function(y,p){if(g||y.toneMapping===oi&&M.length===0)return!1;if(b=p,p!==null){let S=p.width,R=p.height;(a.width!==S||a.height!==R)&&this.setSize(S,R)}return x===!1&&y.setRenderTarget(a),m=y.toneMapping,y.toneMapping=oi,!0},this.hasRenderPass=function(){return x},this.end=function(y){y.toneMapping=m,g=!0;let p=performance.now(),S=(p-w)/1e3;w=p;let R=a,E=o;for(let I=0;I<M.length;I++){let F=M[I];F.enabled!==!1&&(F.render(y,E,R,S),F.needsSwap!==!1&&(R=E,E=E===o?c:o))}if(v!==y.outputColorSpace||_!==y.toneMapping){v=y.outputColorSpace,_=y.toneMapping,u.defines={},xt.getTransfer(v)===Et&&(u.defines.SRGB_TRANSFER="");let I=k0[_];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=R.texture,y.setRenderTarget(b),y.render(f,d),b=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Hu=new Sn,Wu=new Pn(1,1),qu=new yr(1),Xu=new vr,Ku=new Fi,ju=new _r,Mu=[],Su=[],wu=new Float32Array(16),Au=new Float32Array(9),Tu=new Float32Array(4);function Js(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Mu[s];if(r===void 0&&(r=new Float32Array(s),Mu[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function $t(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Qt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Jo(i,e){let t=Su[e];t===void 0&&(t=new Int32Array(e),Su[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function V0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function H0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if($t(t,e))return;i.uniform2fv(this.addr,e),Qt(t,e)}}function W0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if($t(t,e))return;i.uniform3fv(this.addr,e),Qt(t,e)}}function q0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if($t(t,e))return;i.uniform4fv(this.addr,e),Qt(t,e)}}function X0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if($t(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Qt(t,e)}else{if($t(t,n))return;Tu.set(n),i.uniformMatrix2fv(this.addr,!1,Tu),Qt(t,n)}}function K0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if($t(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Qt(t,e)}else{if($t(t,n))return;Au.set(n),i.uniformMatrix3fv(this.addr,!1,Au),Qt(t,n)}}function j0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if($t(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Qt(t,e)}else{if($t(t,n))return;wu.set(n),i.uniformMatrix4fv(this.addr,!1,wu),Qt(t,n)}}function Y0(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function J0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if($t(t,e))return;i.uniform2iv(this.addr,e),Qt(t,e)}}function Z0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if($t(t,e))return;i.uniform3iv(this.addr,e),Qt(t,e)}}function $0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if($t(t,e))return;i.uniform4iv(this.addr,e),Qt(t,e)}}function Q0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function eg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if($t(t,e))return;i.uniform2uiv(this.addr,e),Qt(t,e)}}function tg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if($t(t,e))return;i.uniform3uiv(this.addr,e),Qt(t,e)}}function ng(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if($t(t,e))return;i.uniform4uiv(this.addr,e),Qt(t,e)}}function Zo(i){return i.version===0&&(i.compareFunction=dl,i.needsUpdate=!0),i}function ig(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Zo(Wu):r=Hu,t.setTexture2D(e||r,s)}function sg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Ku,s)}function rg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Zo(qu):r=ju,t.setTextureCube(e||r,s)}function ag(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Xu,s)}function og(i){switch(i){case 5126:return V0;case 35664:return H0;case 35665:return W0;case 35666:return q0;case 35674:return X0;case 35675:return K0;case 35676:return j0;case 5124:case 35670:return Y0;case 35667:case 35671:return J0;case 35668:case 35672:return Z0;case 35669:case 35673:return $0;case 5125:return Q0;case 36294:return eg;case 36295:return tg;case 36296:return ng;case 35678:case 36198:case 36298:case 36306:case 35682:return ig;case 35679:case 36299:case 36307:return sg;case 35680:case 36300:case 36308:case 36293:return rg;case 36289:case 36303:case 36311:case 36292:return ag}}function cg(i,e){i.uniform1fv(this.addr,e)}function lg(i,e){let t=Js(e,this.size,2);i.uniform2fv(this.addr,t)}function hg(i,e){let t=Js(e,this.size,3);i.uniform3fv(this.addr,t)}function ug(i,e){let t=Js(e,this.size,4);i.uniform4fv(this.addr,t)}function fg(i,e){let t=Js(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function dg(i,e){let t=Js(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function pg(i,e){let t=Js(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function mg(i,e){i.uniform1iv(this.addr,e)}function gg(i,e){i.uniform2iv(this.addr,e)}function vg(i,e){i.uniform3iv(this.addr,e)}function xg(i,e){i.uniform4iv(this.addr,e)}function bg(i,e){i.uniform1uiv(this.addr,e)}function _g(i,e){i.uniform2uiv(this.addr,e)}function yg(i,e){i.uniform3uiv(this.addr,e)}function Mg(i,e){i.uniform4uiv(this.addr,e)}function Sg(i,e,t){let n=this.cache,s=e.length,r=Jo(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Zo(Wu):a=Hu;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function wg(i,e,t){let n=this.cache,s=e.length,r=Jo(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Ku,r[a])}function Ag(i,e,t){let n=this.cache,s=e.length,r=Jo(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Zo(qu):a=ju;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function Tg(i,e,t){let n=this.cache,s=e.length,r=Jo(t,s);$t(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Xu,r[a])}function Eg(i){switch(i){case 5126:return cg;case 35664:return lg;case 35665:return hg;case 35666:return ug;case 35674:return fg;case 35675:return dg;case 35676:return pg;case 5124:case 35670:return mg;case 35667:case 35671:return gg;case 35668:case 35672:return vg;case 35669:case 35673:return xg;case 5125:return bg;case 36294:return _g;case 36295:return yg;case 36296:return Mg;case 35678:case 36198:case 36298:case 36306:case 35682:return Sg;case 35679:case 36299:case 36307:return wg;case 35680:case 36300:case 36308:case 36293:return Ag;case 36289:case 36303:case 36311:case 36292:return Tg}}var Al=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=og(t.type)}},Tl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Eg(t.type)}},El=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Ml=/(\w+)(\])?(\[|\.)?/g;function Eu(i,e){i.seq.push(e),i.map[e.id]=e}function Rg(i,e,t){let n=i.name,s=n.length;for(Ml.lastIndex=0;;){let r=Ml.exec(n),a=Ml.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Eu(t,l===void 0?new Al(o,i,e):new Tl(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new El(o),Eu(t,u)),t=u}}}var Ks=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Rg(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Ru(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Cg=37297,Pg=0;function Ig(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Cu=new it;function Dg(i){xt._getMatrix(Cu,xt.workingColorSpace,i);let e=`mat3( ${Cu.elements.map(t=>t.toFixed(4))} )`;switch(xt.getTransfer(i)){case pr:return[e,"LinearTransferOETF"];case Et:return[e,"sRGBTransferOETF"];default:return Ze("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Pu(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Ig(i.getShaderSource(e),o)}else return r}function Lg(i,e){let t=Dg(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Ng={[Jc]:"Linear",[Zc]:"Reinhard",[$c]:"Cineon",[Qc]:"ACESFilmic",[tl]:"AgX",[nl]:"Neutral",[el]:"Custom"};function Fg(i,e){let t=Ng[e];return t===void 0?(Ze("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Xo=new D;function Ug(){xt.getLuminanceCoefficients(Xo);let i=Xo.x.toFixed(4),e=Xo.y.toFixed(4),t=Xo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Og(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Gr).join(`
`)}function Bg(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function zg(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Gr(i){return i!==""}function Iu(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Du(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var kg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Rl(i){return i.replace(kg,Gg)}function Gg(i,e){let t=ft[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Rl(t)}var Vg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Lu(i){return i.replace(Vg,Hg)}function Hg(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Nu(i){let e=`precision ${i.precision} float;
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
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Wg={[Rr]:"SHADOWMAP_TYPE_PCF",[Ws]:"SHADOWMAP_TYPE_VSM"};function qg(i){return Wg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Xg={[Hi]:"ENVMAP_MODE_REFRACTION"};function Kg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Xg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var jg={[Yc]:"ENVMAP_BLENDING_MULTIPLY",[$h]:"ENVMAP_BLENDING_MIX",[Qh]:"ENVMAP_BLENDING_ADD"};function Yg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":jg[i.combine]||"ENVMAP_BLENDING_NONE"}function Jg(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=qg(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Kg(t),u=Yg(t),f=Og(t),d=Bg(r),v=s.createProgram(),_,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Gr).join(`
`),_.length>0&&(_+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Gr).join(`
`),g.length>0&&(g+=`
`)):(_=[Nu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Gr).join(`
`),g=[Nu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==oi?"#define TONE_MAPPING":"",t.toneMapping!==oi?ft.tonemapping_pars_fragment:"",t.toneMapping!==oi?Fg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ft.colorspace_pars_fragment,Lg("linearToOutputTexel",t.outputColorSpace),Ug(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Gr).join(`
`)),a=Rl(a),a=Iu(a,t),a=Du(a,t),o=Rl(o),o=Iu(o,t),o=Du(o,t),a=Lu(a),o=Lu(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,_=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,g=["#define varying in",t.glslVersion===pl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===pl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let b=m+_+a,M=m+g+o,x=Ru(s,s.VERTEX_SHADER,b),w=Ru(s,s.FRAGMENT_SHADER,M);s.attachShader(v,x),s.attachShader(v,w),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function y(E){if(i.debug.checkShaderErrors){let I=s.getProgramInfoLog(v)||"",F=s.getShaderInfoLog(x)||"",P=s.getShaderInfoLog(w)||"",L=I.trim(),z=F.trim(),V=P.trim(),k=!0,K=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,x,w);else{let H=Pu(s,x,"vertex"),Y=Pu(s,w,"fragment");Qe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+L+`
`+H+`
`+Y)}else L!==""?Ze("WebGLProgram: Program Info Log:",L):(z===""||V==="")&&(K=!1);K&&(E.diagnostics={runnable:k,programLog:L,vertexShader:{log:z,prefix:_},fragmentShader:{log:V,prefix:g}})}s.deleteShader(x),s.deleteShader(w),p=new Ks(s,v),S=zg(s,v)}let p;this.getUniforms=function(){return p===void 0&&y(this),p};let S;this.getAttributes=function(){return S===void 0&&y(this),S};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(v,Cg)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Pg++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=x,this.fragmentShader=w,this}var Zg=0,Cl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Pl(e),t.set(e,n)),n}},Pl=class{constructor(e){this.id=Zg++,this.code=e,this.usedTimes=0}};function $g(i){return i===Wi||i===Ur||i===Or}function Qg(i,e,t,n,s,r){let a=new xr,o=new Cl,c=new Set,l=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(p){return c.add(p),p===0?"uv":`uv${p}`}function v(p,S,R,E,I,F){let P=E.fog,L=I.geometry,z=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?E.environment:null,V=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,k=e.get(p.envMap||z,V),K=f[p.type],H=n.precision;p.precision!==null&&(H=n.getMaxPrecision(p.precision),H!==p.precision&&Ze("WebGLProgram.getParameters:",p.precision,"not supported, using",H,"instead."));let Y=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,fe=Y!==void 0?Y.length:0,Me=0;L.morphAttributes.position!==void 0&&(Me=1),L.morphAttributes.normal!==void 0&&(Me=2),L.morphAttributes.color!==void 0&&(Me=3);let Ye,Z,ne,se;if(K){let we=hi[K];Ye=we.vertexShader,Z=we.fragmentShader}else{Ye=p.vertexShader,Z=p.fragmentShader;let we=o.getVertexShaderStage(p),ht=o.getFragmentShaderStage(p);o.update(p,we,ht),ne=we.id,se=ht.id}let Pe=i.getRenderTarget(),he=i.state.buffers.depth.getReversed(),De=I.isInstancedMesh===!0,nt=I.isBatchedMesh===!0,Le=!!p.map,He=!!p.matcap,dt=!!k,le=dt&&k.isPMREMTexture===!0,Ae=!!p.aoMap,B=!!p.lightMap,q=!!p.bumpMap&&p.wireframe===!1,J=!!p.normalMap,ue=!!p.displacementMap,_e=!!p.emissiveMap,Ie=!!p.metalnessMap,Ge=!!p.roughnessMap,Re=p.anisotropy>0,N=p.clearcoat>0,Ne=p.diffuseRoughness>0,st=p.dispersion>0,at=p.retroreflectivity>0,ae=p.iridescence>0,ot=p.sheen>0,Fe=p.transmission>0,Ve=Re&&!!p.anisotropyMap,C=N&&!!p.clearcoatMap,A=N&&!!p.clearcoatNormalMap,G=N&&!!p.clearcoatRoughnessMap,ie=Ne&&!!p.diffuseRoughnessMap,te=ae&&!!p.iridescenceMap,de=ae&&!!p.iridescenceThicknessMap,ge=ot&&!!p.sheenColorMap,ee=ot&&!!p.sheenRoughnessMap,$=!!p.specularMap,pe=!!p.specularColorMap,Ee=!!p.specularIntensityMap,U=Fe&&!!p.transmissionMap,Q=Fe&&!!p.thicknessMap,oe=!!p.gradientMap,me=!!p.alphaMap,ye=p.alphaTest>0,Se=!!p.alphaHash,$e=!!p.extensions,ce=oi;p.toneMapped&&(Pe===null||Pe.isXRRenderTarget===!0)&&(ce=i.toneMapping);let lt=le?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,ke={shaderID:K,shaderType:p.type,shaderName:p.name,vertexShader:Ye,fragmentShader:Z,defines:p.defines,customVertexShaderID:ne,customFragmentShaderID:se,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:H,batching:nt,batchingColor:nt&&I._colorsTexture!==null,instancing:De,instancingColor:De&&I.instanceColor!==null,instancingMorph:De&&I.morphTexture!==null,outputColorSpace:Pe===null?i.outputColorSpace:Pe.isXRRenderTarget===!0?Pe.texture.colorSpace:xt.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:Le,matcap:He,envMap:dt,envMapMode:dt&&k.mapping,envMapPMREM:le,envMapMaxLod:le?lt.length-1:null,envMapSize:le?lt[0].width:null,aoMap:Ae,lightMap:B,bumpMap:q,normalMap:J,displacementMap:ue,emissiveMap:_e,normalMapObjectSpace:J&&p.normalMapType===nu,normalMapTangentSpace:J&&p.normalMapType===ul,packedNormalMap:J&&p.normalMapType===ul&&$g(p.normalMap.format),metalnessMap:Ie,roughnessMap:Ge,anisotropy:Re,anisotropyMap:Ve,clearcoat:N,clearcoatMap:C,clearcoatNormalMap:A,clearcoatRoughnessMap:G,diffuseRoughness:Ne,diffuseRoughnessMap:ie,dispersion:st,retroreflection:at,iridescence:ae,iridescenceMap:te,iridescenceThicknessMap:de,sheen:ot,sheenColorMap:ge,sheenRoughnessMap:ee,specularMap:$,specularColorMap:pe,specularIntensityMap:Ee,transmission:Fe,transmissionMap:U,thicknessMap:Q,gradientMap:oe,opaque:p.transparent===!1&&p.blending===qs&&p.alphaToCoverage===!1,alphaMap:me,alphaTest:ye,alphaHash:Se,combine:p.combine,mapUv:Le&&d(p.map.channel),aoMapUv:Ae&&d(p.aoMap.channel),lightMapUv:B&&d(p.lightMap.channel),bumpMapUv:q&&d(p.bumpMap.channel),normalMapUv:J&&d(p.normalMap.channel),displacementMapUv:ue&&d(p.displacementMap.channel),emissiveMapUv:_e&&d(p.emissiveMap.channel),metalnessMapUv:Ie&&d(p.metalnessMap.channel),roughnessMapUv:Ge&&d(p.roughnessMap.channel),anisotropyMapUv:Ve&&d(p.anisotropyMap.channel),clearcoatMapUv:C&&d(p.clearcoatMap.channel),clearcoatNormalMapUv:A&&d(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&d(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ie&&d(p.diffuseRoughnessMap.channel),iridescenceMapUv:te&&d(p.iridescenceMap.channel),iridescenceThicknessMapUv:de&&d(p.iridescenceThicknessMap.channel),sheenColorMapUv:ge&&d(p.sheenColorMap.channel),sheenRoughnessMapUv:ee&&d(p.sheenRoughnessMap.channel),specularMapUv:$&&d(p.specularMap.channel),specularColorMapUv:pe&&d(p.specularColorMap.channel),specularIntensityMapUv:Ee&&d(p.specularIntensityMap.channel),transmissionMapUv:U&&d(p.transmissionMap.channel),thicknessMapUv:Q&&d(p.thicknessMap.channel),alphaMapUv:me&&d(p.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(J||Re),vertexNormals:!!L.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!L.attributes.uv&&(Le||me),fog:!!P,useFog:p.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||L.attributes.normal===void 0&&J===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:he,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:Me,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(we=>we.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:ce,decodeVideoTexture:Le&&p.map.isVideoTexture===!0&&xt.getTransfer(p.map.colorSpace)===Et,decodeVideoTextureEmissive:_e&&p.emissiveMap.isVideoTexture===!0&&xt.getTransfer(p.emissiveMap.colorSpace)===Et,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===kt,flipSided:p.side===cn,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:$e&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:($e&&p.extensions.multiDraw===!0||nt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return ke.vertexUv1s=c.has(1),ke.vertexUv2s=c.has(2),ke.vertexUv3s=c.has(3),c.clear(),ke}function _(p){let S=[];if(p.shaderID?S.push(p.shaderID):(S.push(p.customVertexShaderID),S.push(p.customFragmentShaderID)),p.defines!==void 0)for(let R in p.defines)S.push(R),S.push(p.defines[R]);return p.isRawShaderMaterial===!1&&(g(S,p),m(S,p)),S.push(p.customProgramCacheKey),S.join()}function g(p,S){p.push(S.precision),p.push(S.outputColorSpace),p.push(S.envMapMode),p.push(S.envMapPMREM),p.push(S.envMapMaxLod),p.push(S.envMapSize),p.push(S.mapUv),p.push(S.alphaMapUv),p.push(S.lightMapUv),p.push(S.aoMapUv),p.push(S.bumpMapUv),p.push(S.normalMapUv),p.push(S.displacementMapUv),p.push(S.emissiveMapUv),p.push(S.metalnessMapUv),p.push(S.roughnessMapUv),p.push(S.anisotropyMapUv),p.push(S.clearcoatMapUv),p.push(S.clearcoatNormalMapUv),p.push(S.clearcoatRoughnessMapUv),p.push(S.diffuseRoughnessMapUv),p.push(S.iridescenceMapUv),p.push(S.iridescenceThicknessMapUv),p.push(S.sheenColorMapUv),p.push(S.sheenRoughnessMapUv),p.push(S.specularMapUv),p.push(S.specularColorMapUv),p.push(S.specularIntensityMapUv),p.push(S.transmissionMapUv),p.push(S.thicknessMapUv),p.push(S.combine),p.push(S.fogExp2),p.push(S.sizeAttenuation),p.push(S.morphTargetsCount),p.push(S.numSunLights),p.push(S.numDirLights),p.push(S.numPointLights),p.push(S.numSpotLights),p.push(S.numSpotLightMaps),p.push(S.numHemiLights),p.push(S.numRectAreaLights),p.push(S.numSunLightShadows),p.push(S.numDirLightShadows),p.push(S.numPointLightShadows),p.push(S.numSpotLightShadows),p.push(S.numSpotLightShadowsWithMaps),p.push(S.numLightProbeGrids),p.push(S.shadowMapType),p.push(S.toneMapping),p.push(S.numClippingPlanes),p.push(S.numClipIntersection),p.push(S.depthPacking)}function m(p,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),p.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),p.push(a.mask)}function b(p){let S=f[p.type],R;if(S){let E=hi[S];R=mu.clone(E.uniforms)}else R=p.uniforms;return R}function M(p,S){let R=h.get(S);return R!==void 0?++R.usedTimes:(R=new Jg(i,S,p,s),l.push(R),h.set(S,R)),R}function x(p){if(--p.usedTimes===0){let S=l.indexOf(p);l[S]=l[l.length-1],l.pop(),h.delete(p.cacheKey),p.destroy()}}function w(p){o.remove(p)}function y(){o.dispose()}return{getParameters:v,getProgramCacheKey:_,getUniforms:b,acquireProgram:M,releaseProgram:x,releaseShaderCache:w,programs:l,dispose:y}}function ev(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function tv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Fu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Uu(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,v,_,g,m){let b=i[e];return b===void 0?(b={id:f.id,object:f,geometry:d,material:v,materialVariant:a(f),groupOrder:_,renderOrder:f.renderOrder,z:g,group:m},i[e]=b):(b.id=f.id,b.object=f,b.geometry=d,b.material=v,b.materialVariant=a(f),b.groupOrder=_,b.renderOrder=f.renderOrder,b.z=g,b.group=m),e++,b}function c(f,d,v,_,g,m,b){b.reversedDepth===!0&&(g=-g);let M=o(f,d,v,_,g,m);v.transmission>0?n.push(M):v.transparent===!0?s.push(M):t.push(M)}function l(f,d,v,_,g,m){let b=o(f,d,v,_,g,m);v.transmission>0?n.unshift(b):v.transparent===!0?s.unshift(b):t.unshift(b)}function h(f,d){t.length>1&&t.sort(f||tv),n.length>1&&n.sort(d||Fu),s.length>1&&s.sort(d||Fu)}function u(){for(let f=e,d=i.length;f<d;f++){let v=i[f];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function nv(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Uu,i.set(n,[a])):s>=r.length?(a=new Uu,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function iv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new D,color:new bt};break;case"SpotLight":t={position:new D,direction:new D,color:new bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new bt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new bt,groundColor:new bt};break;case"RectAreaLight":t={color:new bt,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function sv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var rv=0;function av(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function ov(i){let e=new iv,t=sv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new D,r=new rt,a=new rt;function o(l){let h=0,u=0,f=0,d=0,v=0,_=0,g=0,m=0,b=0,M=0,x=0,w=0,y=0,p=0,S=0,R=0;l.sort(av);for(let I=0,F=l.length;I<F;I++){let P=l[I],L=P.color,z=P.intensity,V=P.distance,k=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Wi?k=P.shadow.map.texture:k=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=L.r*z,u+=L.g*z,f+=L.b*z;else if(P.isSunLight){let K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let H=P.shadow,Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),n.sunShadow[v]=Y,n.sunShadowMap[v]=k;let fe=H.getViewportCount();for(let Me=0;Me<fe;Me++)n.sunShadowMatrix[_+Me]=H.getMatrix(Me),n.sunShadowCascade[_+Me]=H._cascadeData[Me];_+=fe,v++}n.sun[d]=K,d++}else if(P.isDirectionalLight){let K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let H=P.shadow,Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize=H.mapSize,n.directionalShadow[g]=Y,n.directionalShadowMap[g]=k,n.directionalShadowMatrix[g]=P.shadow.matrix,w++}n.directional[g]=K,g++}else if(P.isSpotLight){let K=e.get(P);K.position.setFromMatrixPosition(P.matrixWorld),K.color.copy(L).multiplyScalar(z),K.distance=V,K.coneCos=Math.cos(P.angle),K.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),K.decay=P.decay,n.spot[b]=K;let H=P.shadow;if(P.map&&(n.spotLightMap[S]=P.map,S++,H.updateMatrices(P),P.castShadow&&R++),n.spotLightMatrix[b]=H.matrix,P.castShadow){let Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize=H.mapSize,n.spotShadow[b]=Y,n.spotShadowMap[b]=k,p++}b++}else if(P.isRectAreaLight){let K=e.get(P);K.color.copy(L).multiplyScalar(z),K.halfWidth.set(P.width*.5,0,0),K.halfHeight.set(0,P.height*.5,0),n.rectArea[M]=K,M++}else if(P.isPointLight){let K=e.get(P);if(K.color.copy(P.color).multiplyScalar(P.intensity),K.distance=P.distance,K.decay=P.decay,P.castShadow){let H=P.shadow,Y=t.get(P);Y.shadowIntensity=H.intensity,Y.shadowBias=H.bias,Y.shadowNormalBias=H.normalBias,Y.shadowRadius=H.radius,Y.shadowMapSize=H.mapSize,Y.shadowCameraNear=H.camera.near,Y.shadowCameraFar=H.camera.far,n.pointShadow[m]=Y,n.pointShadowMap[m]=k,n.pointShadowMatrix[m]=P.shadow.matrix,y++}n.point[m]=K,m++}else if(P.isHemisphereLight){let K=e.get(P);K.skyColor.copy(P.color).multiplyScalar(z),K.groundColor.copy(P.groundColor).multiplyScalar(z),n.hemi[x]=K,x++}}M>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Te.LTC_FLOAT_1,n.rectAreaLTC2=Te.LTC_FLOAT_2):(n.rectAreaLTC1=Te.LTC_HALF_1,n.rectAreaLTC2=Te.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let E=n.hash;(E.sunLength!==d||E.directionalLength!==g||E.pointLength!==m||E.spotLength!==b||E.rectAreaLength!==M||E.hemiLength!==x||E.numSunShadows!==v||E.numDirectionalShadows!==w||E.numPointShadows!==y||E.numSpotShadows!==p||E.numSpotMaps!==S)&&(n.sun.length=d,n.directional.length=g,n.spot.length=b,n.rectArea.length=M,n.point.length=m,n.hemi.length=x,n.sunShadow.length=v,n.sunShadowMap.length=v,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=y,n.pointShadowMap.length=y,n.pointShadowMatrix.length=y,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+S-R,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=R,E.sunLength=d,E.directionalLength=g,E.pointLength=m,E.spotLength=b,E.rectAreaLength=M,E.hemiLength=x,E.numSunShadows=v,E.numDirectionalShadows=w,E.numPointShadows=y,E.numSpotShadows=p,E.numSpotMaps=S,n.version=rv++)}function c(l,h){let u=0,f=0,d=0,v=0,_=0,g=0,m=h.matrixWorldInverse;for(let b=0,M=l.length;b<M;b++){let x=l[b];if(x.isSunLight){let w=n.sun[u];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(m),u++}else if(x.isDirectionalLight){let w=n.directional[f];w.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),f++}else if(x.isSpotLight){let w=n.spot[v];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),v++}else if(x.isRectAreaLight){let w=n.rectArea[_];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),w.halfWidth.set(x.width*.5,0,0),w.halfHeight.set(0,x.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),_++}else if(x.isPointLight){let w=n.point[d];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(m),d++}else if(x.isHemisphereLight){let w=n.hemi[g];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(m),g++}}}return{setup:o,setupView:c,state:n}}function Ou(i){let e=new ov(i),t=[],n=[],s=[];function r(u){h.camera=u,t.length=0,n.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){n.push(u)}function c(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function l(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function cv(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Ou(i),e.set(s,[o])):r>=a.length?(o=new Ou(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var lv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,hv=`uniform sampler2D shadow_pass;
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
}`,uv=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],fv=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Bu=new rt,kr=new D,Sl=new D;function dv(i,e,t){let n=new as,s=new Be,r=new Be,a=new mt,o=new qa,c=new Xa,l={},h=t.maxTextureSize,u={[ri]:cn,[cn]:ri,[kt]:kt},f=new gt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Be},radius:{value:4}},vertexShader:lv,fragmentShader:hv}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let v=new zt;v.setAttribute("position",new At(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Xe(v,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Rr;let m=this.type;this.render=function(y,p,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||y.length===0)return;this.type===Fh&&(Ze("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Rr);let R=i.getRenderTarget(),E=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),F=i.state;F.setBlending(_i),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let P=m!==this.type;P&&p.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(z=>z.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,z=y.length;L<z;L++){let V=y[L],k=V.shadow;if(k===void 0){Ze("WebGLShadowMap:",V,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let K=k.getFrameExtents();s.multiply(K),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,k.mapSize.y=r.y));let H=i.state.buffers.depth.getReversed();if(k.camera._reversedDepth=H,k.map===null||P===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Ws){if(V.isPointLight){Ze("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new Ht(s.x,s.y,{format:Wi,type:Zt,minFilter:Ct,magFilter:Ct,generateMipmaps:!1}),k.map.texture.name=V.name+".shadowMap",k.map.depthTexture=new Pn(s.x,s.y,ln),k.map.depthTexture.name=V.name+".shadowMapDepth",k.map.depthTexture.format=ei,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Rt,k.map.depthTexture.magFilter=Rt}else V.isPointLight?(k.map=new fs(s.x),k.map.depthTexture=new yr(s.x,Dn)):(k.map=new Ht(s.x,s.y),k.map.depthTexture=new Pn(s.x,s.y,Dn)),k.map.depthTexture.name=V.name+".shadowMap",k.map.depthTexture.format=ei,this.type===Rr?(k.map.depthTexture.compareFunction=H?fl:Br,k.map.depthTexture.minFilter=Ct,k.map.depthTexture.magFilter=Ct):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=Rt,k.map.depthTexture.magFilter=Rt);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==s.x||k.map.height!==s.y)&&k.map.setSize(s.x,s.y);let Y=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();V.isPointLight!==!0&&k.updateMatrices(V,S);let fe=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:S.layers;for(let Me=0;Me<Y;Me++){let Ye=k.getCamera(Me);if(V.isPointLight){let Z=k.camera,ne=k.matrix,se=V.distance||Z.far;se!==Z.far&&(Z.far=se,Z.updateProjectionMatrix()),kr.setFromMatrixPosition(V.matrixWorld),Z.position.copy(kr),Sl.copy(Z.position),Sl.add(uv[Me]),Z.up.copy(fv[Me]),Z.lookAt(Sl),Z.updateMatrixWorld(),ne.makeTranslation(-kr.x,-kr.y,-kr.z),Bu.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),k._frustum.setFromProjectionMatrix(Bu,Z.coordinateSystem,Z.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)i.setRenderTarget(k.map,Me),i.clear();else{Me===0&&(i.setRenderTarget(k.map),i.clear());let Z=k.getViewport(Me);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),F.viewport(a)}n=k.getFrustum(Me),x(p,S,Ye,V,fe,this.type)}k.isPointLightShadow!==!0&&this.type===Ws&&b(k,S),k.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(R,E,I)};function b(y,p){let S=e.update(_);f.defines.VSM_SAMPLES!==y.blurSamples&&(f.defines.VSM_SAMPLES=y.blurSamples,d.defines.VSM_SAMPLES=y.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),y.mapPass===null?y.mapPass=new Ht(s.x,s.y,{format:Wi,type:Zt}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),f.uniforms.shadow_pass.value=y.map.depthTexture,f.uniforms.resolution.value.set(y.map.width,y.map.height),f.uniforms.radius.value=y.radius,i.setRenderTarget(y.mapPass),i.clear(),i.renderBufferDirect(p,null,S,f,_,null),d.uniforms.shadow_pass.value=y.mapPass.texture,d.uniforms.resolution.value.set(y.map.width,y.map.height),d.uniforms.radius.value=y.radius,i.setRenderTarget(y.map),i.clear(),i.renderBufferDirect(p,null,S,d,_,null)}function M(y,p,S,R){let E=null,I=S.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(I!==void 0)E=I;else if(E=S.isPointLight===!0?c:o,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let F=E.uuid,P=p.uuid,L=l[F];L===void 0&&(L={},l[F]=L);let z=L[P];z===void 0&&(z=E.clone(),L[P]=z,p.addEventListener("dispose",w)),E=z}if(E.visible=p.visible,E.wireframe=p.wireframe,R===Ws?E.side=p.shadowSide!==null?p.shadowSide:p.side:E.side=p.shadowSide!==null?p.shadowSide:u[p.side],E.alphaMap=p.alphaMap,E.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,E.map=p.map,E.clipShadows=p.clipShadows,E.clippingPlanes=p.clippingPlanes,E.clipIntersection=p.clipIntersection,E.displacementMap=p.displacementMap,E.displacementScale=p.displacementScale,E.displacementBias=p.displacementBias,E.wireframeLinewidth=p.wireframeLinewidth,E.linewidth=p.linewidth,S.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let F=i.properties.get(E);F.light=S}return E}function x(y,p,S,R,E,I){if(y.visible===!1)return;if(y.layers.test(E)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&I===Ws)&&(!y.frustumCulled||y.intersectsFrustum(n))){y.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,y.matrixWorld);let L=e.update(y),z=y.material;if(Array.isArray(z)){let V=L.groups;for(let k=0,K=V.length;k<K;k++){let H=V[k],Y=z[H.materialIndex];if(Y&&Y.visible){let fe=M(y,Y,R,I);y.onBeforeShadow(i,y,p,S,L,fe,H),i.renderBufferDirect(S,null,L,fe,y,H),y.onAfterShadow(i,y,p,S,L,fe,H)}}}else if(z.visible){let V=M(y,z,R,I);y.onBeforeShadow(i,y,p,S,L,V,null),i.renderBufferDirect(S,null,L,V,y,null),y.onAfterShadow(i,y,p,S,L,V,null)}}let P=y.children;for(let L=0,z=P.length;L<z;L++)x(P[L],p,S,R,E,I)}function w(y){y.target.removeEventListener("dispose",w);for(let S in l){let R=l[S],E=y.target.uuid;E in R&&(R[E].dispose(),delete R[E])}}}function pv(i,e){function t(){let U=!1,Q=new mt,oe=null,me=new mt(0,0,0,0);return{setMask:function(ye){oe!==ye&&!U&&(i.colorMask(ye,ye,ye,ye),oe=ye)},setLocked:function(ye){U=ye},setClear:function(ye,Se,$e,ce,lt){lt===!0&&(ye*=ce,Se*=ce,$e*=ce),Q.set(ye,Se,$e,ce),me.equals(Q)===!1&&(i.clearColor(ye,Se,$e,ce),me.copy(Q))},reset:function(){U=!1,oe=null,me.set(-1,0,0,0)}}}function n(){let U=!1,Q=!1,oe=null,me=null,ye=null;return{setReversed:function(Se){if(Q!==Se){let $e=e.get("EXT_clip_control");Se?$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.ZERO_TO_ONE_EXT):$e.clipControlEXT($e.LOWER_LEFT_EXT,$e.NEGATIVE_ONE_TO_ONE_EXT),Q=Se;let ce=ye;ye=null,this.setClear(ce)}},getReversed:function(){return Q},setTest:function(Se){Se?he(i.DEPTH_TEST):De(i.DEPTH_TEST)},setMask:function(Se){oe!==Se&&!U&&(i.depthMask(Se),oe=Se)},setFunc:function(Se){if(Q&&(Se=du[Se]),me!==Se){switch(Se){case Ca:i.depthFunc(i.NEVER);break;case Ns:i.depthFunc(i.ALWAYS);break;case Pa:i.depthFunc(i.LESS);break;case Fs:i.depthFunc(i.LEQUAL);break;case Ia:i.depthFunc(i.EQUAL);break;case Da:i.depthFunc(i.GEQUAL);break;case La:i.depthFunc(i.GREATER);break;case Na:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}me=Se}},setLocked:function(Se){U=Se},setClear:function(Se){ye!==Se&&(ye=Se,Q&&(Se=1-Se),i.clearDepth(Se))},reset:function(){U=!1,oe=null,me=null,ye=null,Q=!1}}}function s(){let U=!1,Q=null,oe=null,me=null,ye=null,Se=null,$e=null,ce=null,lt=null;return{setTest:function(ke){U||(ke?he(i.STENCIL_TEST):De(i.STENCIL_TEST))},setMask:function(ke){Q!==ke&&!U&&(i.stencilMask(ke),Q=ke)},setFunc:function(ke,we,ht){(oe!==ke||me!==we||ye!==ht)&&(i.stencilFunc(ke,we,ht),oe=ke,me=we,ye=ht)},setOp:function(ke,we,ht){(Se!==ke||$e!==we||ce!==ht)&&(i.stencilOp(ke,we,ht),Se=ke,$e=we,ce=ht)},setLocked:function(ke){U=ke},setClear:function(ke){lt!==ke&&(i.clearStencil(ke),lt=ke)},reset:function(){U=!1,Q=null,oe=null,me=null,ye=null,Se=null,$e=null,ce=null,lt=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,h={},u={},f={},d=new WeakMap,v=[],_=null,g=!1,m=null,b=null,M=null,x=null,w=null,y=null,p=null,S=new bt(0,0,0),R=0,E=!1,I=null,F=null,P=null,L=null,z=null,V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,K=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(H)[1]),k=K>=1):H.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),k=K>=2);let Y=null,fe={},Me=i.getParameter(i.SCISSOR_BOX),Ye=i.getParameter(i.VIEWPORT),Z=new mt().fromArray(Me),ne=new mt().fromArray(Ye);function se(U,Q,oe,me){let ye=new Uint8Array(4),Se=i.createTexture();i.bindTexture(U,Se),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let $e=0;$e<oe;$e++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(Q,0,i.RGBA,1,1,me,0,i.RGBA,i.UNSIGNED_BYTE,ye):i.texImage2D(Q+$e,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ye);return Se}let Pe={};Pe[i.TEXTURE_2D]=se(i.TEXTURE_2D,i.TEXTURE_2D,1),Pe[i.TEXTURE_CUBE_MAP]=se(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Pe[i.TEXTURE_2D_ARRAY]=se(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Pe[i.TEXTURE_3D]=se(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),he(i.DEPTH_TEST),a.setFunc(Fs),J(!1),ue(qc),he(i.CULL_FACE),B(_i);function he(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function De(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function nt(U,Q){return U===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===Q&&f[i.READ_FRAMEBUFFER]===Q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Q),f[i.DRAW_FRAMEBUFFER]=Q,f[i.READ_FRAMEBUFFER]=Q,!0):f[U]===Q?!1:(i.bindFramebuffer(U,Q),f[U]=Q,!0)}function Le(U){return U===i.FRAMEBUFFER&&(U=i.DRAW_FRAMEBUFFER),f[U]||null}function He(U,Q){let oe=v,me=!1;if(U){oe=d.get(Q),oe===void 0&&(oe=[],d.set(Q,oe));let ye=U.textures;if(oe.length!==ye.length||oe[0]!==i.COLOR_ATTACHMENT0){for(let Se=0,$e=ye.length;Se<$e;Se++)oe[Se]=i.COLOR_ATTACHMENT0+Se;oe.length=ye.length,me=!0}}else oe[0]!==i.BACK&&(oe[0]=i.BACK,me=!0);me&&i.drawBuffers(oe)}function dt(U){return _!==U?(i.useProgram(U),_=U,!0):!1}let le={[yi]:i.FUNC_ADD,[Uh]:i.FUNC_SUBTRACT,[Oh]:i.FUNC_REVERSE_SUBTRACT};le[Bh]=i.MIN,le[zh]=i.MAX;let Ae={[kh]:i.ZERO,[ro]:i.ONE,[Gh]:i.SRC_COLOR,[jc]:i.SRC_ALPHA,[Kh]:i.SRC_ALPHA_SATURATE,[qh]:i.DST_COLOR,[Hh]:i.DST_ALPHA,[Vh]:i.ONE_MINUS_SRC_COLOR,[Cr]:i.ONE_MINUS_SRC_ALPHA,[Xh]:i.ONE_MINUS_DST_COLOR,[Wh]:i.ONE_MINUS_DST_ALPHA,[jh]:i.CONSTANT_COLOR,[Yh]:i.ONE_MINUS_CONSTANT_COLOR,[Jh]:i.CONSTANT_ALPHA,[Zh]:i.ONE_MINUS_CONSTANT_ALPHA};function B(U,Q,oe,me,ye,Se,$e,ce,lt,ke){if(U===_i){g===!0&&(De(i.BLEND),g=!1);return}if(g===!1&&(he(i.BLEND),g=!0),U!==so){if(U!==m||ke!==E){if((b!==yi||w!==yi)&&(i.blendEquation(i.FUNC_ADD),b=yi,w=yi),ke)switch(U){case qs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ai:i.blendFunc(i.ONE,i.ONE);break;case Xc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Kc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Qe("WebGLState: Invalid blending: ",U);break}else switch(U){case qs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ai:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Xc:Qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Kc:Qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Qe("WebGLState: Invalid blending: ",U);break}M=null,x=null,y=null,p=null,S.set(0,0,0),R=0,m=U,E=ke}return}ye=ye||Q,Se=Se||oe,$e=$e||me,(Q!==b||ye!==w)&&(i.blendEquationSeparate(le[Q],le[ye]),b=Q,w=ye),(oe!==M||me!==x||Se!==y||$e!==p)&&(i.blendFuncSeparate(Ae[oe],Ae[me],Ae[Se],Ae[$e]),M=oe,x=me,y=Se,p=$e),(ce.equals(S)===!1||lt!==R)&&(i.blendColor(ce.r,ce.g,ce.b,lt),S.copy(ce),R=lt),m=U,E=!1}function q(U,Q){U.side===kt?De(i.CULL_FACE):he(i.CULL_FACE);let oe=U.side===cn;Q&&(oe=!oe),J(oe),U.blending===qs&&U.transparent===!1?B(_i):B(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);let me=U.stencilWrite;o.setTest(me),me&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Ie(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?he(i.SAMPLE_ALPHA_TO_COVERAGE):De(i.SAMPLE_ALPHA_TO_COVERAGE)}function J(U){I!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),I=U)}function ue(U){U!==Lh?(he(i.CULL_FACE),U!==F&&(U===qc?i.cullFace(i.BACK):U===Nh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):De(i.CULL_FACE),F=U}function _e(U){U!==P&&(k&&i.lineWidth(U),P=U)}function Ie(U,Q,oe){U?(he(i.POLYGON_OFFSET_FILL),(L!==Q||z!==oe)&&(L=Q,z=oe,a.getReversed()&&(Q=-Q,oe=-oe),i.polygonOffset(Q,oe))):De(i.POLYGON_OFFSET_FILL)}function Ge(U){U?he(i.SCISSOR_TEST):De(i.SCISSOR_TEST)}function Re(U){U===void 0&&(U=i.TEXTURE0+V-1),Y!==U&&(i.activeTexture(U),Y=U)}function N(U,Q,oe){oe===void 0&&(Y===null?oe=i.TEXTURE0+V-1:oe=Y);let me=fe[oe];me===void 0&&(me={type:void 0,texture:void 0},fe[oe]=me),(me.type!==U||me.texture!==Q)&&(Y!==oe&&(i.activeTexture(oe),Y=oe),i.bindTexture(U,Q||Pe[U]),me.type=U,me.texture=Q)}function Ne(){let U=fe[Y];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function st(){try{i.compressedTexImage2D(...arguments)}catch(U){Qe("WebGLState:",U)}}function at(){try{i.compressedTexImage3D(...arguments)}catch(U){Qe("WebGLState:",U)}}function ae(){try{i.texSubImage2D(...arguments)}catch(U){Qe("WebGLState:",U)}}function ot(){try{i.texSubImage3D(...arguments)}catch(U){Qe("WebGLState:",U)}}function Fe(){try{i.compressedTexSubImage2D(...arguments)}catch(U){Qe("WebGLState:",U)}}function Ve(){try{i.compressedTexSubImage3D(...arguments)}catch(U){Qe("WebGLState:",U)}}function C(){try{i.texStorage2D(...arguments)}catch(U){Qe("WebGLState:",U)}}function A(){try{i.texStorage3D(...arguments)}catch(U){Qe("WebGLState:",U)}}function G(){try{i.texImage2D(...arguments)}catch(U){Qe("WebGLState:",U)}}function ie(){try{i.texImage3D(...arguments)}catch(U){Qe("WebGLState:",U)}}function te(U){return u[U]!==void 0?u[U]:i.getParameter(U)}function de(U,Q){u[U]!==Q&&(i.pixelStorei(U,Q),u[U]=Q)}function ge(U){Z.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),Z.copy(U))}function ee(U){ne.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),ne.copy(U))}function $(U,Q){let oe=l.get(Q);oe===void 0&&(oe=new WeakMap,l.set(Q,oe));let me=oe.get(U);me===void 0&&(me=i.getUniformBlockIndex(Q,U.name),i.uniformBlockBinding(Q,me,me),oe.set(U,me))}function pe(U,Q,oe){let ye=l.get(Q).get(U);c[ye]!==oe&&(i.bindBufferBase(i.UNIFORM_BUFFER,ye,oe),c[ye]=oe)}function Ee(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},Y=null,fe={},f={},c={},d=new WeakMap,v=[],_=null,g=!1,m=null,b=null,M=null,x=null,w=null,y=null,p=null,S=new bt(0,0,0),R=0,E=!1,I=null,F=null,P=null,L=null,z=null,Z.set(0,0,i.canvas.width,i.canvas.height),ne.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:he,disable:De,bindFramebuffer:nt,getBoundFramebuffer:Le,drawBuffers:He,useProgram:dt,setBlending:B,setMaterial:q,setFlipSided:J,setCullFace:ue,setLineWidth:_e,setPolygonOffset:Ie,setScissorTest:Ge,activeTexture:Re,bindTexture:N,unbindTexture:Ne,compressedTexImage2D:st,compressedTexImage3D:at,texImage2D:G,texImage3D:ie,pixelStorei:de,getParameter:te,updateUBOMapping:$,uniformBlockBinding:pe,texStorage2D:C,texStorage3D:A,texSubImage2D:ae,texSubImage3D:ot,compressedTexSubImage2D:Fe,compressedTexSubImage3D:Ve,scissor:ge,viewport:ee,reset:Ee}}function mv(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Be,h=new WeakMap,u=new Set,f,d=new WeakMap,v=new Set,_=new FinalizationRegistry(C=>v.delete(C)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(C,A){return g?new OffscreenCanvas(C,A):gr("canvas")}function b(C,A,G){let ie=1,te=Ve(C);if((te.width>G||te.height>G)&&(ie=G/Math.max(te.width,te.height)),ie<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let de=Math.floor(ie*te.width),ge=Math.floor(ie*te.height);f===void 0&&(f=m(de,ge));let ee=A?m(de,ge):f;return ee.width=de,ee.height=ge,ee.getContext("2d").drawImage(C,0,0,de,ge),Ze("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+de+"x"+ge+")."),ee}else return"data"in C&&Ze("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),C;return C}function M(C){return C.type===ln&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function x(C){i.generateMipmap(C)}function w(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(C,A,G,ie,te,de=!1){if(C!==null){if(i[C]!==void 0)return i[C];Ze("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let ge;ie&&(ge=e.get("EXT_texture_norm16"),ge||Ze("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ee=A;if(A===i.RED&&(G===i.FLOAT&&(ee=i.R32F),G===i.HALF_FLOAT&&(ee=i.R16F),G===i.UNSIGNED_BYTE&&(ee=i.R8),G===i.UNSIGNED_SHORT&&ge&&(ee=ge.R16_EXT),G===i.SHORT&&ge&&(ee=ge.R16_SNORM_EXT)),A===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(ee=i.R8UI),G===i.UNSIGNED_SHORT&&(ee=i.R16UI),G===i.UNSIGNED_INT&&(ee=i.R32UI),G===i.BYTE&&(ee=i.R8I),G===i.SHORT&&(ee=i.R16I),G===i.INT&&(ee=i.R32I)),A===i.RG&&(G===i.FLOAT&&(ee=i.RG32F),G===i.HALF_FLOAT&&(ee=i.RG16F),G===i.UNSIGNED_BYTE&&(ee=i.RG8),G===i.UNSIGNED_SHORT&&ge&&(ee=ge.RG16_EXT),G===i.SHORT&&ge&&(ee=ge.RG16_SNORM_EXT)),A===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(ee=i.RG8UI),G===i.UNSIGNED_SHORT&&(ee=i.RG16UI),G===i.UNSIGNED_INT&&(ee=i.RG32UI),G===i.BYTE&&(ee=i.RG8I),G===i.SHORT&&(ee=i.RG16I),G===i.INT&&(ee=i.RG32I)),A===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(ee=i.RGB8UI),G===i.UNSIGNED_SHORT&&(ee=i.RGB16UI),G===i.UNSIGNED_INT&&(ee=i.RGB32UI),G===i.BYTE&&(ee=i.RGB8I),G===i.SHORT&&(ee=i.RGB16I),G===i.INT&&(ee=i.RGB32I)),A===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(ee=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(ee=i.RGBA16UI),G===i.UNSIGNED_INT&&(ee=i.RGBA32UI),G===i.BYTE&&(ee=i.RGBA8I),G===i.SHORT&&(ee=i.RGBA16I),G===i.INT&&(ee=i.RGBA32I)),A===i.RGB&&(G===i.UNSIGNED_SHORT&&ge&&(ee=ge.RGB16_EXT),G===i.SHORT&&ge&&(ee=ge.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&(ee=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(ee=i.R11F_G11F_B10F)),A===i.RGBA){let $=de?pr:xt.getTransfer(te);G===i.FLOAT&&(ee=i.RGBA32F),G===i.HALF_FLOAT&&(ee=i.RGBA16F),G===i.UNSIGNED_BYTE&&(ee=$===Et?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&ge&&(ee=ge.RGBA16_EXT),G===i.SHORT&&ge&&(ee=ge.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&(ee=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(ee=i.RGB5_A1)}return(ee===i.R16F||ee===i.R32F||ee===i.RG16F||ee===i.RG32F||ee===i.RGBA16F||ee===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function p(C,A){let G;return C?A===null||A===Dn||A===hs?G=i.DEPTH24_STENCIL8:A===ln?G=i.DEPTH32F_STENCIL8:A===Xs&&(G=i.DEPTH24_STENCIL8,Ze("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Dn||A===hs?G=i.DEPTH_COMPONENT24:A===ln?G=i.DEPTH_COMPONENT32F:A===Xs&&(G=i.DEPTH_COMPONENT16),G}function S(C,A){return M(C)===!0||C.isFramebufferTexture&&C.minFilter!==Rt&&C.minFilter!==Ct?Math.log2(Math.max(A.width,A.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?A.mipmaps.length:1}function R(C){let A=new WeakRef(C);n.get(C).__ref=A,v.add(A),_.register(C,A,A)}function E(C){let A=n.get(C).__ref;A!==void 0&&(v.delete(A),_.unregister(A))}function I(C){P(C.target)}function F(C){L(C.target)}function P(C){C.removeEventListener("dispose",I),E(C),V(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&u.delete(C)}function L(C){C.removeEventListener("dispose",F),E(C),K(C)}function z(){for(let C of v){let A=C.deref();A!==void 0&&(A.isRenderTarget===!0?L(A):P(A))}v.clear(),u.clear()}function V(C){let A=n.get(C);if(A.__webglInit===void 0)return;let G=C.source,ie=d.get(G);if(ie){let te=ie[A.__cacheKey];te.usedTimes--,te.usedTimes===0&&k(C),Object.keys(ie).length===0&&d.delete(G)}n.remove(C)}function k(C){let A=n.get(C);i.deleteTexture(A.__webglTexture);let G=C.source,ie=d.get(G);delete ie[A.__cacheKey],a.memory.textures--}function K(C){let A=n.get(C);A.__depthDisposeCallback&&A.__depthDisposeCallback();let G=C.depthTexture;if(G&&G.renderTarget===C&&P(G),C.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(A.__webglFramebuffer[te]))for(let de=0;de<A.__webglFramebuffer[te].length;de++)i.deleteFramebuffer(A.__webglFramebuffer[te][de]);else i.deleteFramebuffer(A.__webglFramebuffer[te]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[te])}else{if(Array.isArray(A.__webglFramebuffer))for(let te=0;te<A.__webglFramebuffer.length;te++)i.deleteFramebuffer(A.__webglFramebuffer[te]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let te=0;te<A.__webglColorRenderbuffer.length;te++)A.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[te]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let ie=C.textures;for(let te=0,de=ie.length;te<de;te++){let ge=n.get(ie[te]);ge.__webglTexture&&(i.deleteTexture(ge.__webglTexture),a.memory.textures--),n.remove(ie[te])}n.remove(C)}let H=0;function Y(){H=0}function fe(){return H}function Me(C){H=C}function Ye(){let C=H;return C>=s.maxTextures&&Ze("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),H+=1,C}function Z(C){let A=[];return A.push(C.wrapS),A.push(C.wrapT),A.push(C.wrapR||0),A.push(C.magFilter),A.push(C.minFilter),A.push(C.anisotropy),A.push(C.internalFormat),A.push(C.format),A.push(C.type),A.push(C.generateMipmaps),A.push(C.mipmapsAutoUpdate),A.push(C.premultiplyAlpha),A.push(C.flipY),A.push(C.unpackAlignment),A.push(C.colorSpace),A.join()}function ne(C,A){let G=n.get(C);if(C.isVideoTexture&&ot(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&G.__version!==C.version){let ie=C.image;if(ie===null)Ze("WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)Ze("WebGLRenderer: Texture marked for update but image is incomplete");else{B(G,C,A);return}}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+A)}function se(C,A){let G=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){B(G,C,A);return}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+A)}function Pe(C,A){let G=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){B(G,C,A);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+A)}function he(C,A){let G=n.get(C);if(C.version>0&&G.__version!==C.version){q(G,C,A);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+A)}let De={[Xn]:i.REPEAT,[Nn]:i.CLAMP_TO_EDGE,[Fa]:i.MIRRORED_REPEAT},nt={[Rt]:i.NEAREST,[ao]:i.NEAREST_MIPMAP_NEAREST,[sl]:i.NEAREST_MIPMAP_LINEAR,[Ct]:i.LINEAR,[eu]:i.LINEAR_MIPMAP_NEAREST,[Kn]:i.LINEAR_MIPMAP_LINEAR},Le={[su]:i.NEVER,[dl]:i.ALWAYS,[ru]:i.LESS,[Br]:i.LEQUAL,[au]:i.EQUAL,[fl]:i.GEQUAL,[ou]:i.GREATER,[cu]:i.NOTEQUAL};function He(C,A){let G=A.magFilter,ie=A.minFilter;if(A.type===ln&&A.format!==ei&&A.format!==ci&&e.has("OES_texture_float_linear")===!1&&((G!==Rt||ie!==Rt&&ie!==ao)&&Qn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=Rt,ie=ie!==Rt&&ie!==Ct&&A.mipmaps.length>0?ao:Rt),i.texParameteri(C,i.TEXTURE_WRAP_S,De[A.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,De[A.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,De[A.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,nt[G]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,nt[ie]),A.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,Le[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Rt||A.minFilter!==sl&&A.minFilter!==Kn||A.type===ln&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let te=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,te.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function dt(C,A){let G=!1;C.__webglInit===void 0&&(C.__webglInit=!0,A.addEventListener("dispose",I),R(A));let ie=A.source,te=d.get(ie);te===void 0&&(te={},d.set(ie,te));let de=Z(A);if(de!==C.__cacheKey){te[de]===void 0&&(te[de]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),te[de].usedTimes++;let ge=te[C.__cacheKey];ge!==void 0&&(te[C.__cacheKey].usedTimes--,ge.usedTimes===0&&k(A)),C.__cacheKey=de,C.__webglTexture=te[de].texture}return G}function le(C,A,G){return Math.floor(Math.floor(C/G)/A)}function Ae(C,A,G,ie){let de=C.updateRanges;if(de.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,A.width,A.height,G,ie,A.data);else{de.sort((Ee,U)=>Ee.start-U.start);let ge=0;for(let Ee=1;Ee<de.length;Ee++){let U=de[ge],Q=de[Ee],oe=U.start+U.count,me=le(Q.start,A.width,4),ye=le(U.start,A.width,4);Q.start<=oe+1&&me===ye&&le(Q.start+Q.count-1,A.width,4)===me?U.count=Math.max(U.count,Q.start+Q.count-U.start):(++ge,de[ge]=Q)}de.length=ge+1;let ee=t.getParameter(i.UNPACK_ROW_LENGTH),$=t.getParameter(i.UNPACK_SKIP_PIXELS),pe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,A.width);for(let Ee=0,U=de.length;Ee<U;Ee++){let Q=de[Ee],oe=Math.floor(Q.start/4),me=Math.ceil(Q.count/4),ye=oe%A.width,Se=Math.floor(oe/A.width),$e=me,ce=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,ye),t.pixelStorei(i.UNPACK_SKIP_ROWS,Se),t.texSubImage2D(i.TEXTURE_2D,0,ye,Se,$e,ce,G,ie,A.data)}C.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,ee),t.pixelStorei(i.UNPACK_SKIP_PIXELS,$),t.pixelStorei(i.UNPACK_SKIP_ROWS,pe)}}function B(C,A,G){let ie=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(ie=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(ie=i.TEXTURE_3D);let te=dt(C,A),de=A.source;t.bindTexture(ie,C.__webglTexture,i.TEXTURE0+G);let ge=n.get(de);if(de.version!==ge.__version||te===!0){if(t.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let ce=xt.getPrimaries(xt.workingColorSpace),lt=A.colorSpace===wi?null:xt.getPrimaries(A.colorSpace),ke=A.colorSpace===wi||ce===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ke)}t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment);let $=b(A.image,!1,s.maxTextureSize);$=Fe(A,$);let pe=r.convert(A.format,A.colorSpace),Ee=r.convert(A.type),U=y(A.internalFormat,pe,Ee,A.normalized,A.colorSpace,A.isVideoTexture);He(ie,A);let Q,oe=A.mipmaps,me=A.isVideoTexture!==!0,ye=ge.__version===void 0||te===!0,Se=de.dataReady,$e=S(A,$);if(A.isDepthTexture)U=p(A.format===ci,A.type),ye&&(me?t.texStorage2D(i.TEXTURE_2D,1,U,$.width,$.height):t.texImage2D(i.TEXTURE_2D,0,U,$.width,$.height,0,pe,Ee,null));else if(A.isDataTexture)if(oe.length>0){me&&ye&&t.texStorage2D(i.TEXTURE_2D,$e,U,oe[0].width,oe[0].height);for(let ce=0,lt=oe.length;ce<lt;ce++)Q=oe[ce],me?Se&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,Q.width,Q.height,pe,Ee,Q.data):t.texImage2D(i.TEXTURE_2D,ce,U,Q.width,Q.height,0,pe,Ee,Q.data);A.generateMipmaps=!1}else me?(ye&&t.texStorage2D(i.TEXTURE_2D,$e,U,$.width,$.height),Se&&Ae(A,$,pe,Ee)):t.texImage2D(i.TEXTURE_2D,0,U,$.width,$.height,0,pe,Ee,$.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){me&&ye&&t.texStorage3D(i.TEXTURE_2D_ARRAY,$e,U,oe[0].width,oe[0].height,$.depth);for(let ce=0,lt=oe.length;ce<lt;ce++)if(Q=oe[ce],A.format!==nn)if(pe!==null)if(me){if(Se)if(A.layerUpdates.size>0){let ke=yl(Q.width,Q.height,A.format,A.type);for(let we of A.layerUpdates){let ht=Q.data.subarray(we*ke/Q.data.BYTES_PER_ELEMENT,(we+1)*ke/Q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,we,Q.width,Q.height,1,pe,ht)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,Q.width,Q.height,$.depth,pe,Q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ce,U,Q.width,Q.height,$.depth,0,Q.data,0,0);else Ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else me?Se&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,Q.width,Q.height,$.depth,pe,Ee,Q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ce,U,Q.width,Q.height,$.depth,0,pe,Ee,Q.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{me&&ye&&t.texStorage2D(i.TEXTURE_2D,$e,U,oe[0].width,oe[0].height);for(let ce=0,lt=oe.length;ce<lt;ce++)Q=oe[ce],A.format!==nn?pe!==null?me?Se&&t.compressedTexSubImage2D(i.TEXTURE_2D,ce,0,0,Q.width,Q.height,pe,Q.data):t.compressedTexImage2D(i.TEXTURE_2D,ce,U,Q.width,Q.height,0,Q.data):Ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):me?Se&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,Q.width,Q.height,pe,Ee,Q.data):t.texImage2D(i.TEXTURE_2D,ce,U,Q.width,Q.height,0,pe,Ee,Q.data)}else if(A.isDataArrayTexture)if(me){if(ye&&t.texStorage3D(i.TEXTURE_2D_ARRAY,$e,U,$.width,$.height,$.depth),Se)if(A.layerUpdates.size>0){let ce=yl($.width,$.height,A.format,A.type);for(let lt of A.layerUpdates){let ke=$.data.subarray(lt*ce/$.data.BYTES_PER_ELEMENT,(lt+1)*ce/$.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,lt,$.width,$.height,1,pe,Ee,ke)}A.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,pe,Ee,$.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,U,$.width,$.height,$.depth,0,pe,Ee,$.data);else if(A.isData3DTexture)me?(ye&&t.texStorage3D(i.TEXTURE_3D,$e,U,$.width,$.height,$.depth),Se&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,pe,Ee,$.data)):t.texImage3D(i.TEXTURE_3D,0,U,$.width,$.height,$.depth,0,pe,Ee,$.data);else if(A.isFramebufferTexture){if(ye)if(me)t.texStorage2D(i.TEXTURE_2D,$e,U,$.width,$.height);else{let ce=$.width,lt=$.height;for(let ke=0;ke<$e;ke++)t.texImage2D(i.TEXTURE_2D,ke,U,ce,lt,0,pe,Ee,null),ce>>=1,lt>>=1}}else if(A.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let ce=i.canvas;if(ce.getAttribute("content")!=="drawable"&&ce.setAttribute("content","drawable"),$.hasAttribute("drawable")||$.setAttribute("drawable",""),$.parentNode!==ce){ce.appendChild($),u.add(A),ce.onpaint=ht=>{let qt=ht.changedElements;for(let kn of u)qt.includes(kn.image)&&(kn.needsUpdate=!0)},ce.requestPaint();return}let lt;try{lt=ce.getElementImageDefaultSize($)}catch(ht){if(ht.name!=="InvalidStateError")throw ht;ce.requestPaint();return}let ke=Math.ceil(lt.width),we=Math.ceil(lt.height);if(ke===0||we===0)return;(ye||C.__width!==ke||C.__height!==we)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,ke,we,0,i.RGBA,i.UNSIGNED_BYTE,null),C.__width=ke,C.__height=we),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,$,{width:ke,height:we}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(oe.length>0){if(me&&ye){let ce=Ve(oe[0]);t.texStorage2D(i.TEXTURE_2D,$e,U,ce.width,ce.height)}for(let ce=0,lt=oe.length;ce<lt;ce++)Q=oe[ce],me?Se&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,pe,Ee,Q):t.texImage2D(i.TEXTURE_2D,ce,U,pe,Ee,Q);A.generateMipmaps=!1}else if(me){if(ye){let ce=Ve($);t.texStorage2D(i.TEXTURE_2D,$e,U,ce.width,ce.height)}Se&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,pe,Ee,$)}else t.texImage2D(i.TEXTURE_2D,0,U,pe,Ee,$);M(A)&&A.mipmapsAutoUpdate===!0&&x(ie),ge.__version=de.version,A.onUpdate&&A.onUpdate(A)}C.__version=A.version}function q(C,A,G){if(A.image.length!==6)return;let ie=dt(C,A),te=A.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+G);let de=n.get(te);if(te.version!==de.__version||ie===!0){t.activeTexture(i.TEXTURE0+G);let ge=xt.getPrimaries(xt.workingColorSpace),ee=A.colorSpace===wi?null:xt.getPrimaries(A.colorSpace),$=A.colorSpace===wi||ge===ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,$);let pe=A.isCompressedTexture||A.image[0].isCompressedTexture,Ee=A.image[0]&&A.image[0].isDataTexture,U=[];for(let we=0;we<6;we++)!pe&&!Ee?U[we]=b(A.image[we],!0,s.maxCubemapSize):U[we]=Ee?A.image[we].image:A.image[we],U[we]=Fe(A,U[we]);let Q=U[0],oe=r.convert(A.format,A.colorSpace),me=r.convert(A.type),ye=y(A.internalFormat,oe,me,A.normalized,A.colorSpace),Se=A.isVideoTexture!==!0,$e=de.__version===void 0||ie===!0,ce=te.dataReady,lt=S(A,Q);He(i.TEXTURE_CUBE_MAP,A);let ke;if(A.isDepthTexture){if(ye=p(A.format===ci,A.type),$e)if(Se)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,ye,Q.width,Q.height);else for(let we=0;we<6;we++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,ye,Q.width,Q.height,0,oe,me,null)}else if(pe){Se&&$e&&t.texStorage2D(i.TEXTURE_CUBE_MAP,lt,ye,Q.width,Q.height);for(let we=0;we<6;we++){ke=U[we].mipmaps;for(let ht=0;ht<ke.length;ht++){let qt=ke[ht];A.format!==nn?oe!==null?Se?ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht,0,0,qt.width,qt.height,oe,qt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht,ye,qt.width,qt.height,0,qt.data):Ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Se?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht,0,0,qt.width,qt.height,oe,me,qt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht,ye,qt.width,qt.height,0,oe,me,qt.data)}}}else{if(ke=A.mipmaps,Se&&$e){ke.length>0&&lt++;let we=Ve(U[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,lt,ye,we.width,we.height)}for(let we=0;we<6;we++)if(Ee){Se?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,U[we].width,U[we].height,oe,me,U[we].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,ye,U[we].width,U[we].height,0,oe,me,U[we].data);for(let ht=0;ht<ke.length;ht++){let kn=ke[ht].image[we].image;Se?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht+1,0,0,kn.width,kn.height,oe,me,kn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht+1,ye,kn.width,kn.height,0,oe,me,kn.data)}}else{Se?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,oe,me,U[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,ye,oe,me,U[we]);for(let ht=0;ht<ke.length;ht++){let qt=ke[ht];Se?ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht+1,0,0,oe,me,qt.image[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ht+1,ye,oe,me,qt.image[we])}}}M(A)&&A.mipmapsAutoUpdate===!0&&x(i.TEXTURE_CUBE_MAP),de.__version=te.version,A.onUpdate&&A.onUpdate(A)}C.__version=A.version}function J(C,A,G,ie,te,de){let ge=r.convert(G.format,G.colorSpace),ee=r.convert(G.type),$=y(G.internalFormat,ge,ee,G.normalized,G.colorSpace),pe=n.get(A),Ee=n.get(G);if(Ee.__renderTarget=A,!pe.__hasExternalTextures){let U=Math.max(1,A.width>>de),Q=Math.max(1,A.height>>de);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,de,$,U,Q,A.depth,0,ge,ee,null):t.texImage2D(te,de,$,U,Q,0,ge,ee,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),ae(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ie,te,Ee.__webglTexture,0,at(A)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ie,te,Ee.__webglTexture,de),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ue(C,A,G){if(i.bindRenderbuffer(i.RENDERBUFFER,C),A.depthBuffer){let ie=A.depthTexture,te=ie&&ie.isDepthTexture?ie.type:null,de=p(A.stencilBuffer,te),ge=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ae(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at(A),de,A.width,A.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,at(A),de,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,de,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ge,i.RENDERBUFFER,C)}else{let ie=A.textures;for(let te=0;te<ie.length;te++){let de=ie[te],ge=r.convert(de.format,de.colorSpace),ee=r.convert(de.type),$=y(de.internalFormat,ge,ee,de.normalized,de.colorSpace);ae(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at(A),$,A.width,A.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,at(A),$,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,$,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function _e(C,A,G){let ie=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=n.get(A.depthTexture);te.__renderTarget=A;let de=ie?A.depthTexture.image[0]:A.depthTexture.image;(!te.__webglTexture||de.width!==A.width||de.height!==A.height)&&(de.width=A.width,de.height=A.height,A.depthTexture.needsUpdate=!0),ie?he(A.depthTexture,0):ne(A.depthTexture,0);let ge=te.__webglTexture,ee=at(A),$=ie?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,pe=A.depthTexture.format===ci?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(A.depthTexture.format===ei)ae(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,$,ge,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,pe,$,ge,0);else if(A.depthTexture.format===ci)ae(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,$,ge,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,pe,$,ge,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ie(C){let A=n.get(C),G=C.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==C.depthTexture){let ie=C.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),ie){let te=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,ie.removeEventListener("dispose",te)};ie.addEventListener("dispose",te),A.__depthDisposeCallback=te}A.__boundDepthTexture=ie}if(C.depthTexture&&!A.__autoAllocateDepthBuffer)if(G)for(let ie=0;ie<6;ie++)_e(A.__webglFramebuffer[ie],C,ie);else C.texture.mipmaps.length>0?_e(A.__webglFramebuffer[0],C,0):_e(A.__webglFramebuffer,C,0);else if(G){A.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)if(t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[ie]),A.__webglDepthbuffer[ie]===void 0)A.__webglDepthbuffer[ie]=i.createRenderbuffer(),ue(A.__webglDepthbuffer[ie],C,!1);else{let te=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=A.__webglDepthbuffer[ie];i.bindRenderbuffer(i.RENDERBUFFER,de),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,de)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),ue(A.__webglDepthbuffer,C,!1);else{let te=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,de),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,de)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ge(C,A,G){let ie=n.get(C);A!==void 0&&J(ie.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&Ie(C)}function Re(C){let A=C.texture,G=n.get(C),ie=n.get(A);C.addEventListener("dispose",F),R(C);let te=C.textures,de=C.isWebGLCubeRenderTarget===!0,ge=te.length>1;if(ge||(ie.__webglTexture===void 0&&(ie.__webglTexture=i.createTexture()),ie.__version=A.version,a.memory.textures++),de){G.__webglFramebuffer=[];for(let ee=0;ee<6;ee++)if(A.mipmaps.length>0){G.__webglFramebuffer[ee]=[];for(let $=0;$<A.mipmaps.length;$++)G.__webglFramebuffer[ee][$]=i.createFramebuffer()}else G.__webglFramebuffer[ee]=i.createFramebuffer()}else{if(A.mipmaps.length>0){G.__webglFramebuffer=[];for(let ee=0;ee<A.mipmaps.length;ee++)G.__webglFramebuffer[ee]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(ge)for(let ee=0,$=te.length;ee<$;ee++){let pe=n.get(te[ee]);pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&ae(C)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let ee=0;ee<te.length;ee++){let $=te[ee];G.__webglColorRenderbuffer[ee]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[ee]);let pe=r.convert($.format,$.colorSpace),Ee=r.convert($.type),U=y($.internalFormat,pe,Ee,$.normalized,$.colorSpace,C.isXRRenderTarget===!0),Q=at(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,U,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,G.__webglColorRenderbuffer[ee])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),ue(G.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(de){t.bindTexture(i.TEXTURE_CUBE_MAP,ie.__webglTexture),He(i.TEXTURE_CUBE_MAP,A);for(let ee=0;ee<6;ee++)if(A.mipmaps.length>0)for(let $=0;$<A.mipmaps.length;$++)J(G.__webglFramebuffer[ee][$],C,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,$);else J(G.__webglFramebuffer[ee],C,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0);M(A)?x(i.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(ge){for(let ee=0,$=te.length;ee<$;ee++){let pe=te[ee],Ee=n.get(pe),U=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(U=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(U,Ee.__webglTexture),He(U,pe),J(G.__webglFramebuffer,C,pe,i.COLOR_ATTACHMENT0+ee,U,0),M(pe)&&x(U)}t.unbindTexture()}else{let ee=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ee=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ee,ie.__webglTexture),He(ee,A),A.mipmaps.length>0)for(let $=0;$<A.mipmaps.length;$++)J(G.__webglFramebuffer[$],C,A,i.COLOR_ATTACHMENT0,ee,$);else J(G.__webglFramebuffer,C,A,i.COLOR_ATTACHMENT0,ee,0);M(A)?x(ee):A.mipmaps.length>0&&i.texParameteri(ee,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&Ie(C)}function N(C){let A=C.textures;for(let G=0,ie=A.length;G<ie;G++){let te=A[G];if(M(te)&&te.mipmapsAutoUpdate===!0){let de=w(C),ge=n.get(te).__webglTexture;t.bindTexture(de,ge),x(de),t.unbindTexture()}}}let Ne=[];function st(C){if(C.samples>0){if(ae(C)===!1){let A=C.textures,G=C.width,ie=C.height,te=i.COLOR_BUFFER_BIT,de=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=n.get(C),ee=A.length>1;if(ee)for(let pe=0;pe<A.length;pe++)t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ge.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let pe=0;pe<A.length;pe++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),ee){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ge.__webglColorRenderbuffer[pe]);let Ee=n.get(A[pe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ee,0)}i.blitFramebuffer(0,0,G,ie,0,0,G,ie,te,i.NEAREST),c===!0&&(Ne.length=0,Ne.push(i.COLOR_ATTACHMENT0+pe),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Ne.push(de),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ne))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ee)for(let pe=0;pe<A.length;pe++){t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,ge.__webglColorRenderbuffer[pe]);let Ee=n.get(A[pe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,Ee,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&c){let A=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function at(C){return Math.min(s.maxSamples,C.samples)}function ae(C){let A=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function ot(C){let A=a.render.frame;h.get(C)!==A&&(h.set(C,A),C.update())}function Fe(C,A){let G=C.colorSpace,ie=C.format,te=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||G!==is&&G!==wi&&(xt.getTransfer(G)===Et?(ie!==nn||te!==Jt)&&Ze("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Qe("WebGLTextures: Unsupported texture color space:",G)),A}function Ve(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=Ye,this.resetTextureUnits=Y,this.getTextureUnits=fe,this.setTextureUnits=Me,this.setTexture2D=ne,this.setTexture2DArray=se,this.setTexture3D=Pe,this.setTextureCube=he,this.rebindTextures=Ge,this.setupRenderTarget=Re,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=st,this.setupDepthRenderbuffer=Ie,this.setupFrameBufferTexture=J,this.useMultisampledRTT=ae,this.dispose=z}function gv(i,e){function t(n,s=wi){let r,a=xt.getTransfer(s);if(n===Jt)return i.UNSIGNED_BYTE;if(n===co)return i.UNSIGNED_SHORT_4_4_4_4;if(n===lo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ol)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===cl)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===rl)return i.BYTE;if(n===al)return i.SHORT;if(n===Xs)return i.UNSIGNED_SHORT;if(n===oo)return i.INT;if(n===Dn)return i.UNSIGNED_INT;if(n===ln)return i.FLOAT;if(n===Zt)return i.HALF_FLOAT;if(n===ll)return i.ALPHA;if(n===hl)return i.RGB;if(n===nn)return i.RGBA;if(n===ei)return i.DEPTH_COMPONENT;if(n===ci)return i.DEPTH_STENCIL;if(n===Si)return i.RED;if(n===ho)return i.RED_INTEGER;if(n===Wi)return i.RG;if(n===uo)return i.RG_INTEGER;if(n===fo)return i.RGBA_INTEGER;if(n===Dr||n===Lr||n===Nr||n===Fr)if(a===Et)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Dr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Dr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Lr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Fr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===po||n===mo||n===go||n===vo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===po)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===mo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===go)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===vo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===xo||n===bo||n===_o||n===yo||n===Mo||n===Ur||n===So)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===xo||n===bo)return a===Et?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===_o)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===yo)return r.COMPRESSED_R11_EAC;if(n===Mo)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ur)return r.COMPRESSED_RG11_EAC;if(n===So)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===wo||n===Ao||n===To||n===Eo||n===Ro||n===Co||n===Po||n===Io||n===Do||n===Lo||n===No||n===Fo||n===Uo||n===Oo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===wo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ao)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===To)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Eo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ro)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Co)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Po)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Io)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Do)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Lo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===No)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Fo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Uo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Oo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Bo||n===zo||n===ko)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Bo)return a===Et?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===zo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ko)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Go||n===Vo||n===Or||n===Ho)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Go)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Vo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Or)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ho)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===hs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var vv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,xv=`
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

}`,Il=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Mr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new gt({vertexShader:vv,fragmentShader:xv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Xe(new Vt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Dl=class extends ti{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,v=null,_=typeof XRWebGLBinding<"u",g=new Il,m={},b=t.getContextAttributes(),M=null,x=null,w=[],y=[],p=new Be,S=null,R=null,E=new an;E.viewport=new mt;let I=new an;I.viewport=new mt;let F=[E,I],P=new io,L=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ne=w[Z];return ne===void 0&&(ne=new Bs,w[Z]=ne),ne.getTargetRaySpace()},this.getControllerGrip=function(Z){let ne=w[Z];return ne===void 0&&(ne=new Bs,w[Z]=ne),ne.getGripSpace()},this.getHand=function(Z){let ne=w[Z];return ne===void 0&&(ne=new Bs,w[Z]=ne),ne.getHandSpace()};function V(Z){let ne=y.indexOf(Z.inputSource);if(ne===-1)return;let se=w[ne];se!==void 0&&(se.update(Z.inputSource,Z.frame,l||a),se.dispatchEvent({type:Z.type,data:Z.inputSource}))}function k(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",K);for(let Z=0;Z<w.length;Z++){let ne=y[Z];ne!==null&&(y[Z]=null,w[Z].disconnect(ne))}L=null,z=null,g.reset();for(let Z in m)delete m[Z];if(e.setRenderTarget(M),d=null,f=null,u=null,s=null,x=null,Ye.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(p.width,p.height,!1),R!==null){let Z=R.camera;Z.fov=R.fov,Z.zoom=R.zoom,Z.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Ze("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&Ze("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",k),s.addEventListener("inputsourceschange",K),b.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(p),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let se=null,Pe=null,he=null;b.depth&&(he=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,se=b.stencil?ci:ei,Pe=b.stencil?hs:Dn);let De={colorFormat:t.RGBA8,depthFormat:he,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(De),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),x=new Ht(f.textureWidth,f.textureHeight,{format:nn,type:Jt,depthTexture:new Pn(f.textureWidth,f.textureHeight,Pe,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let se={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,se),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),x=new Ht(d.framebufferWidth,d.framebufferHeight,{format:nn,type:Jt,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Ye.setContext(s),Ye.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function K(Z){for(let ne=0;ne<Z.removed.length;ne++){let se=Z.removed[ne],Pe=y.indexOf(se);Pe>=0&&(y[Pe]=null,w[Pe].disconnect(se))}for(let ne=0;ne<Z.added.length;ne++){let se=Z.added[ne],Pe=y.indexOf(se);if(Pe===-1){for(let De=0;De<w.length;De++)if(De>=y.length){y.push(se),Pe=De;break}else if(y[De]===null){y[De]=se,Pe=De;break}if(Pe===-1)break}let he=w[Pe];he&&he.connect(se)}}function H(Z,ne){ne===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ne.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let ne=Z.near,se=Z.far;g.texture!==null&&(g.depthNear>0&&(ne=g.depthNear),g.depthFar>0&&(se=g.depthFar)),P.near=I.near=E.near=ne,P.far=I.far=E.far=se,(L!==P.near||z!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),L=P.near,z=P.far),P.layers.mask=Z.layers.mask|6,E.layers.mask=P.layers.mask&-5,I.layers.mask=P.layers.mask&-3;let Pe=Z.parent,he=P.cameras;H(P,Pe);for(let De=0;De<he.length;De++)H(he[De],Pe);P.projectionMatrix.copy(E.projectionMatrix),P.projectionMatrixInverse.copy(E.projectionMatrixInverse),R===null&&Z.isPerspectiveCamera&&(R={camera:Z,fov:Z.fov,zoom:Z.zoom}),Y(Z,P,Pe)};function Y(Z,ne,se){se===null?Z.matrix.copy(ne.matrixWorld):(Z.matrix.copy(se.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ne.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ne.projectionMatrix),Z.projectionMatrixInverse.copy(ne.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Oa*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(Z){c=Z,f!==null&&(f.fixedFoveation=Z),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Z)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(P)},this.getCameraTexture=function(Z){return m[Z]};let fe=null;function Me(Z,ne){if(h=ne.getViewerPose(l||a),v=ne,h!==null){let se=h.views;d!==null&&(e.setRenderTargetFramebuffer(x,d.framebuffer),e.setRenderTarget(x));let Pe=!1;se.length!==P.cameras.length&&(P.cameras.length=0,Pe=!0);for(let Le=0;Le<se.length;Le++){let He=se[Le],dt=null;if(d!==null)dt=d.getViewport(He);else{let Ae=u.getViewSubImage(f,He);dt=Ae.viewport,Le===0&&(e.setRenderTargetTextures(x,Ae.colorTexture,Ae.depthStencilTexture),e.setRenderTarget(x))}let le=F[Le];le===void 0&&(le=new an,le.layers.enable(Le),le.viewport=new mt,F[Le]=le),le.matrix.fromArray(He.transform.matrix),le.matrix.decompose(le.position,le.quaternion,le.scale),le.projectionMatrix.fromArray(He.projectionMatrix),le.projectionMatrixInverse.copy(le.projectionMatrix).invert(),le.viewport.set(dt.x,dt.y,dt.width,dt.height),Le===0&&(P.matrix.copy(le.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Pe===!0&&P.cameras.push(le)}let he=s.enabledFeatures;if(he&&he.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){u=n.getBinding();let Le=u.getDepthInformation(se[0]);Le&&Le.isValid&&Le.texture&&g.init(Le,s.renderState)}if(he&&he.includes("camera-access")&&_){e.state.unbindTexture(),u=n.getBinding();for(let Le=0;Le<se.length;Le++){let He=se[Le].camera;if(He){let dt=m[He];dt||(dt=new Mr,m[He]=dt);let le=u.getCameraImage(He);dt.sourceTexture=le}}}}for(let se=0;se<w.length;se++){let Pe=y[se],he=w[se];Pe!==null&&he!==void 0&&he.update(Pe,ne,l||a)}fe&&fe(Z,ne),ne.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ne}),v=null}let Ye=new zu;Ye.setAnimationLoop(Me),this.setAnimationLoop=function(Z){fe=Z},this.dispose=function(){}}},bv=new rt,Yu=new it;Yu.set(-1,0,0,0,1,0,0,0,1);function _v(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,xl(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,M,x){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,x)):m.isMeshMatcapMaterial?(r(g,m),v(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?c(g,m,b,M):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===cn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===cn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=e.get(m),M=b.envMap,x=b.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(bv.makeRotationFromEuler(x)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Yu),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,b,M){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=M*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,b){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===cn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function v(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){let b=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function yv(i,e,t,n){let s={},r={};function a(b,M){let x=M.program;n.uniformBlockBinding(b,x,s[b.id])}function o(b,M){let x=s[b.id];x===void 0&&(v(b),x=c(b),s[b.id]=x,b.addEventListener("dispose",g));let w=M.program;n.updateUBOMapping(b,w);let y=e.render.frame;r[b.id]!==y&&(l(b),r[b.id]=y)}function c(b){let M=i.createBuffer(),x=b.__size,w=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,x,w),i.bindBuffer(i.UNIFORM_BUFFER,null),M}function l(b){let M=s[b.id],x=b.uniforms,w=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let y=0,p=x.length;y<p;y++){let S=x[y];if(Array.isArray(S))for(let R=0,E=S.length;R<E;R++)h(S[R],y,R,w);else h(S,y,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(b,M,x,w){if(f(b,M,x,w)===!0){let y=b.__offset,p=b.value;if(Array.isArray(p)){let S=0;for(let R=0;R<p.length;R++){let E=p[R],I=_(E,!0);u(E,b.__data,S),S+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else u(p,b.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,y,b.__data)}}function u(b,M,x){typeof b=="number"||typeof b=="boolean"?M[x]=b:b.isMatrix3?(M[x]=b.elements[0],M[x+1]=b.elements[1],M[x+2]=b.elements[2],M[x+3]=0,M[x+4]=b.elements[3],M[x+5]=b.elements[4],M[x+6]=b.elements[5],M[x+7]=0,M[x+8]=b.elements[6],M[x+9]=b.elements[7],M[x+10]=b.elements[8],M[x+11]=0):ArrayBuffer.isView(b)?M.set(b.subarray(0,M.length-x),x):b.toArray(M,x)}function f(b,M,x,w){let y=b.value,p=M+"_"+x;if(Array.isArray(y)){w[p]===void 0&&(w[p]=[]);let S=w[p],R=!1;for(let E=0;E<y.length;E++)d(y[E],S,E)===!0&&(R=!0);return R}return d(y,w,p)}function d(b,M,x){if(M[x]===void 0)return typeof b=="number"||typeof b=="boolean"?M[x]=b:ArrayBuffer.isView(b)?M[x]=b.slice():M[x]=b.clone(),!0;{let w=M[x];if(typeof b=="number"||typeof b=="boolean"){if(w!==b)return M[x]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(w.equals(b)===!1)return w.copy(b),!0}}return!1}function v(b){let M=b.uniforms,x=0,w=16;for(let p=0,S=M.length;p<S;p++){let R=Array.isArray(M[p])?M[p]:[M[p]];for(let E=0,I=R.length;E<I;E++){let F=R[E],P=Array.isArray(F.value)?F.value:[F.value],L=Array.isArray(M[p])||Array.isArray(F.value),z=x;for(let k=0,K=P.length;k<K;k++){let H=P[k],Y=_(H,L),fe=x%w,Me=fe%Y.boundary,Ye=fe+Me;x+=Me,Ye!==0&&w-Ye<Y.storage&&(x+=w-Ye),k===0&&(z=x),x+=Y.storage}let V=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new V((x-z)/Float32Array.BYTES_PER_ELEMENT),F.__offset=z}}let y=x%w;return y>0&&(x+=w-y),b.__size=x,b.__cache={},this}function _(b,M){let x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=16,x.storage=48):b.isMatrix4?(x.boundary=16,x.storage=64):b.isTexture?Ze("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(x.boundary=16,x.storage=b.byteLength):Ze("WebGLRenderer: Unsupported uniform value type.",b),M===!0&&(x.boundary=16,x.storage=Math.ceil(x.storage/16)*16),x}function g(b){let M=b.target;M.removeEventListener("dispose",g),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function m(){for(let b in s)i.deleteBuffer(s[b]);s={},r={}}return{bind:a,update:o,dispose:m}}var Mv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),li=null;function Sv(){return li===null&&(li=new rs(Mv,16,16,Wi,Zt),li.name="DFG_LUT",li.minFilter=Ct,li.magFilter=Ct,li.wrapS=Nn,li.wrapT=Nn,li.generateMipmaps=!1,li.needsUpdate=!0),li}var Yo=class{constructor(e={}){let{canvas:t=hu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Jt}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=a;let _=d,g=new Set([fo,uo,ho]),m=new Set([Jt,Dn,Xs,hs,co,lo]),b=new Uint32Array(4),M=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,y=null,p=[],S=[],R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=oi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,I=!1,F=null,P=null,L=null,z=null;this._outputColorSpace=Rn;let V=0,k=0,K=null,H=-1,Y=null,fe=new mt,Me=new mt,Ye=null,Z=new bt(0),ne=0,se=t.width,Pe=t.height,he=1,De=null,nt=null,Le=new mt(0,0,se,Pe),He=new mt(0,0,se,Pe),dt=!1,le=new as,Ae=new Ga,B=!1,q=!1,J=new rt,ue=new D,_e=new mt,Ie={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ge=!1;function Re(){return K===null?he:1}let N=n;function Ne(T,O){return t.getContext(T,O)}let st,at,ae,ot,Fe,Ve,C,A,G,ie,te,de,ge,ee,$,pe,Ee,U,Q,oe,me,ye,Se;try{let T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",lt,!1),t.addEventListener("webglcontextrestored",ke,!1),t.addEventListener("webglcontextcreationerror",we,!1),N===null){let O="webgl2";if(N=Ne(O,T),N===null)throw Ne(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}$e()}catch(T){throw t.removeEventListener("webglcontextlost",lt,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",we,!1),Qe("WebGLRenderer: "+T.message),T}function $e(){st=new N0(N),st.init(),me=new gv(N,st),at=new S0(N,st,e,me),ae=new pv(N,st),at.reversedDepthBuffer&&f&&ae.buffers.depth.setReversed(!0),P=N.createFramebuffer(),L=N.createFramebuffer(),z=N.createFramebuffer(),ot=new O0(N),Fe=new ev,Ve=new mv(N,st,ae,Fe,at,me,ot),C=new L0(E),A=new Ud(N),ye=new y0(N,A),G=new F0(N,A,ot,ye),ie=new z0(N,G,A,ye,ot),U=new B0(N,at,Ve),$=new w0(Fe),te=new Qg(E,C,st,at,ye,$),de=new _v(E,Fe),ge=new nv,ee=new cv(st),Ee=new _0(E,C,ae,ie,v,c),pe=new dv(E,ie,at),Se=new yv(N,ot,at,ae),Q=new M0(N,st,ot),oe=new U0(N,st,ot),ot.programs=te.programs,E.capabilities=at,E.extensions=st,E.properties=Fe,E.renderLists=ge,E.shadowMap=pe,E.state=ae,E.info=ot}_!==Jt&&(R=new G0(_,t.width,t.height,o,s,r));let ce=new Dl(E,N);this.xr=ce,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let T=st.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=st.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return he},this.setPixelRatio=function(T){T===void 0||T===he||(he=T,this.setSize(se,Pe,!1))},this.getSize=function(T){return T.set(se,Pe)},this.setSize=function(T,O,j=!0){if(ce.isPresenting){Ze("WebGLRenderer: Can't change size while VR device is presenting.");return}se=T,Pe=O,t.width=Math.floor(T*he),t.height=Math.floor(O*he),j===!0&&(t.style.width=T+"px",t.style.height=O+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(se*he,Pe*he).floor()},this.setDrawingBufferSize=function(T,O,j){se=T,Pe=O,he=j,t.width=Math.floor(T*j),t.height=Math.floor(O*j),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,T,O)},this.setEffects=function(T){if(_===Jt){Qe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let O=0;O<T.length;O++)if(T[O].isOutputPass===!0){Ze("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(fe)},this.getViewport=function(T){return T.copy(Le)},this.setViewport=function(T,O,j,W){T.isVector4?Le.set(T.x,T.y,T.z,T.w):Le.set(T,O,j,W),ae.viewport(fe.copy(Le).multiplyScalar(Re()).round())},this.getScissor=function(T){return T.copy(He)},this.setScissor=function(T,O,j,W){T.isVector4?He.set(T.x,T.y,T.z,T.w):He.set(T,O,j,W),ae.scissor(Me.copy(He).multiplyScalar(Re()).round())},this.getScissorTest=function(){return dt},this.setScissorTest=function(T){ae.setScissorTest(dt=T)},this.setOpaqueSort=function(T){De=T},this.setTransparentSort=function(T){nt=T},this.getClearColor=function(T){return T.copy(Ee.getClearColor())},this.setClearColor=function(){Ee.setClearColor(...arguments)},this.getClearAlpha=function(){return Ee.getClearAlpha()},this.setClearAlpha=function(){Ee.setClearAlpha(...arguments)},this.clear=function(T=!0,O=!0,j=!0){let W=0;if(T){let X=!1;if(K!==null){let ve=K.texture.format;X=g.has(ve)}if(X){let ve=K.texture.type,Ue=m.has(ve),xe=Ee.getClearColor(),Ce=Ee.getClearAlpha(),qe=xe.r,tt=xe.g,vt=xe.b;Ue?(b[0]=qe,b[1]=tt,b[2]=vt,b[3]=Ce,N.clearBufferuiv(N.COLOR,0,b)):(M[0]=qe,M[1]=tt,M[2]=vt,M[3]=Ce,N.clearBufferiv(N.COLOR,0,M))}else W|=N.COLOR_BUFFER_BIT}O&&(W|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),j&&(W|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&N.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),F=T},this.dispose=function(){t.removeEventListener("webglcontextlost",lt,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",we,!1),R!==null&&R.dispose(),Ee.dispose(),ge.dispose(),ee.dispose(),Ve.dispose(),Fe.dispose(),C.dispose(),ie.dispose(),G.dispose(),ye.dispose(),Se.dispose(),te.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",Yl),ce.removeEventListener("sessionend",Jl),Yi.stop()};function lt(T){T.preventDefault(),ml("WebGLRenderer: Context Lost."),I=!0}function ke(){ml("WebGLRenderer: Context Restored."),I=!1;let T=ot.autoReset,O=pe.enabled,j=pe.autoUpdate,W=pe.needsUpdate,X=pe.type;$e(),ot.autoReset=T,pe.enabled=O,pe.autoUpdate=j,pe.needsUpdate=W,pe.type=X}function we(T){Qe("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function ht(T){let O=T.target;O.removeEventListener("dispose",ht),qt(O)}function qt(T){kn(T),Fe.remove(T)}function kn(T){let O=Fe.get(T).programs;O!==void 0&&(O.forEach(function(j){te.releaseProgram(j)}),(T.isShaderMaterial||T.isNodeMaterial)&&te.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,j,W,X,ve){O===null&&(O=Ie);let Ue=X.isMesh&&X.matrixWorld.determinantAffine()<0,xe=Of(T,O,j,W,X);ae.setMaterial(W,Ue);let Ce=j.index,qe=1;if(W.wireframe===!0){if(Ce=G.getWireframeAttribute(j),Ce===void 0)return;qe=2}let tt=j.drawRange,vt=j.attributes.position,ze=tt.start*qe,pt=(tt.start+tt.count)*qe;ve!==null&&(ze=Math.max(ze,ve.start*qe),pt=Math.min(pt,(ve.start+ve.count)*qe)),Ce!==null?(ze=Math.max(ze,0),pt=Math.min(pt,Ce.count)):vt!=null&&(ze=Math.max(ze,0),pt=Math.min(pt,vt.count));let Gt=pt-ze;if(Gt<0||Gt===1/0)return;ye.setup(X,W,xe,j,Ce);let Ft,Pt=Q;if(Ce!==null&&(Ft=A.get(Ce),Pt=oe,Pt.setIndex(Ft)),X.isMesh)W.wireframe===!0?(ae.setLineWidth(W.wireframeLinewidth*Re()),Pt.setMode(N.LINES)):Pt.setMode(N.TRIANGLES);else if(X.isLine){let fn=W.linewidth;fn===void 0&&(fn=1),ae.setLineWidth(fn*Re()),X.isLineSegments?Pt.setMode(N.LINES):X.isLineLoop?Pt.setMode(N.LINE_LOOP):Pt.setMode(N.LINE_STRIP)}else X.isPoints?Pt.setMode(N.POINTS):X.isSprite&&Pt.setMode(N.TRIANGLES);if(X.isBatchedMesh)if(st.get("WEBGL_multi_draw"))Pt.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{let fn=X._multiDrawStarts,Oe=X._multiDrawCounts,bn=X._multiDrawCount,wt=Ce?A.get(Ce).bytesPerElement:1,Ji=Fe.get(W).currentProgram.getUniforms();for(let dn=0;dn<bn;dn++)Ji.setValue(N,"_gl_DrawID",dn),Pt.render(fn[dn]/wt,Oe[dn])}else if(X.isInstancedMesh)Pt.renderInstances(ze,Gt,X.count);else if(j.isInstancedBufferGeometry){let fn=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Oe=Math.min(j.instanceCount,fn);Pt.renderInstances(ze,Gt,Oe)}else Pt.render(ze,Gt)};function jl(T,O,j,W){F!==null&&T.isNodeMaterial&&F.setObject(W,T),B===!0&&$.setState(T,j,!1),T.transparent===!0&&T.side===kt&&T.forceSinglePass===!1?(T.side=cn,T.needsUpdate=!0,ar(T,O,W),T.side=ri,T.needsUpdate=!0,ar(T,O,W),T.side=kt):ar(T,O,W)}this.compile=function(T,O,j=null){j===null&&(j=T),F!==null&&F.renderStart(T,O,j),y=ee.get(j),y.init(O),S.push(y),j.traverseVisible(function(X){X.isLight&&X.layers.test(O.layers)&&(y.pushLight(X),X.castShadow&&y.pushShadow(X))}),T!==j&&T.traverseVisible(function(X){X.isLight&&X.layers.test(O.layers)&&(y.pushLight(X),X.castShadow&&y.pushShadow(X))}),y.setupLights(),F!==null&&F.updateLights(y.state.lightsArray),q=this.localClippingEnabled,B=$.init(this.clippingPlanes,q),B===!0&&$.setGlobalState(this.clippingPlanes,O),F!==null&&pe.render(y.state.shadowsArray,j,O);let W=new Set;return T.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;let ve=X.material;if(ve)if(Array.isArray(ve))for(let Ue=0;Ue<ve.length;Ue++){let xe=ve[Ue];jl(xe,j,O,X),W.add(xe)}else jl(ve,j,O,X),W.add(ve)}),y=S.pop(),F!==null&&F.renderEnd(),W},this.compileAsync=function(T,O,j=null){let W=this.compile(T,O,j);return new Promise(X=>{function ve(){if(W.forEach(function(Ue){let Ce=Fe.get(Ue).currentProgram;(Ce===void 0||Ce.isReady())&&W.delete(Ue)}),W.size===0){X(T);return}setTimeout(ve,10)}st.get("KHR_parallel_shader_compile")!==null?ve():setTimeout(ve,10)})};let uc=null;function Ff(T){uc&&uc(T)}function Yl(){Yi.stop()}function Jl(){Yi.start()}let Yi=new zu;Yi.setAnimationLoop(Ff),typeof self<"u"&&Yi.setContext(self),this.setAnimationLoop=function(T){uc=T,ce.setAnimationLoop(T),T===null?Yi.stop():Yi.start()},ce.addEventListener("sessionstart",Yl),ce.addEventListener("sessionend",Jl),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){Qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;F!==null&&F.renderStart(T,O);let j=ce.enabled===!0&&ce.isPresenting===!0,W=R!==null&&(K===null||j)&&R.begin(E,K);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(O),O=ce.getCamera()),T.isScene===!0&&T.onBeforeRender(E,T,O,K),y=ee.get(T,S.length),y.init(O),y.state.textureUnits=Ve.getTextureUnits(),S.push(y),J.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?Ae.setFromArrayCamera(O):le.setFromProjectionMatrix(J,Fn,O.reversedDepth),q=this.localClippingEnabled,B=$.init(this.clippingPlanes,q),w=ge.get(T,p.length),w.init(),p.push(w),this.info.render.frame++,ce.enabled===!0&&ce.isPresenting===!0){let Ue=E.xr.getDepthSensingMesh();Ue!==null&&fc(Ue,O,-1/0,E.sortObjects)}fc(T,O,0,E.sortObjects),w.finish(),F!==null&&F.updateLights(y.state.lightsArray),E.sortObjects===!0&&w.sort(De,nt),Ge=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,Ge&&Ee.addToRenderList(w,T),this.info.autoReset===!0&&this.info.reset(),B===!0&&$.beginShadows();let X=y.state.shadowsArray;if(pe.render(X,T,O),B===!0&&$.endShadows(),(W&&R.hasRenderPass())===!1){let Ue=w.opaque,xe=w.transmissive;if(y.setupLights(),O.isArrayCamera){let Ce=O.cameras;if(xe.length>0)for(let qe=0,tt=Ce.length;qe<tt;qe++){let vt=Ce[qe];$l(Ue,xe,T,vt)}Ge&&Ee.render(T);for(let qe=0,tt=Ce.length;qe<tt;qe++){let vt=Ce[qe];Zl(w,T,vt,vt.viewport)}}else xe.length>0&&$l(Ue,xe,T,O),Ge&&Ee.render(T),Zl(w,T,O)}K!==null&&k===0&&(Ve.updateMultisampleRenderTarget(K),Ve.updateRenderTargetMipmap(K)),W&&R.end(E),T.isScene===!0&&T.onAfterRender(E,T,O),ye.resetDefaultState(),H=-1,Y=null,S.pop(),S.length>0?(y=S[S.length-1],Ve.setTextureUnits(y.state.textureUnits),B===!0&&$.setGlobalState(E.clippingPlanes,y.state.camera)):y=null,p.pop(),p.length>0?w=p[p.length-1]:w=null,F!==null&&F.renderEnd()};function fc(T,O,j,W){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)j=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)y.pushLight(T),T.castShadow&&y.pushShadow(T);else if(T.isSprite){let Ue=O.isArrayCamera?Ae:le;if(!T.frustumCulled||T.intersectsFrustum(Ue)){W&&_e.setFromMatrixPosition(T.matrixWorld).applyMatrix4(J);let xe=ie.update(T),Ce=T.material;Ce.visible&&w.push(T,xe,Ce,j,_e.z,null,O)}}else if(T.isMesh||T.isLine||T.isPoints){let Ue=O.isArrayCamera?Ae:le;if(!T.frustumCulled||T.intersectsFrustum(Ue)){let xe=ie.update(T),Ce=T.material;if(W&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),_e.copy(T.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),_e.copy(xe.boundingSphere.center)),_e.applyMatrix4(T.matrixWorld).applyMatrix4(J)),Array.isArray(Ce)){let qe=xe.groups;for(let tt=0,vt=qe.length;tt<vt;tt++){let ze=qe[tt],pt=Ce[ze.materialIndex];pt&&pt.visible&&w.push(T,xe,pt,j,_e.z,ze,O)}}else Ce.visible&&w.push(T,xe,Ce,j,_e.z,null,O)}}}let ve=T.children;for(let Ue=0,xe=ve.length;Ue<xe;Ue++)fc(ve[Ue],O,j,W)}function Zl(T,O,j,W){let{opaque:X,transmissive:ve,transparent:Ue}=T;y.setupLightsView(j),B===!0&&$.setGlobalState(E.clippingPlanes,j),W&&ae.viewport(fe.copy(W)),X.length>0&&Qr(X,O,j),ve.length>0&&Qr(ve,O,j),Ue.length>0&&Qr(Ue,O,j),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function $l(T,O,j,W){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[W.id]===void 0){let ze=st.has("EXT_color_buffer_half_float")||st.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[W.id]=new Ht(1,1,{generateMipmaps:!0,type:ze?Zt:Jt,minFilter:Kn,samples:Math.max(4,at.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:xt.workingColorSpace})}let ve=y.state.transmissionRenderTarget[W.id],Ue=W.viewport||fe;ve.setSize(Ue.z*E.transmissionResolutionScale,Ue.w*E.transmissionResolutionScale);let xe=E.getRenderTarget(),Ce=E.getActiveCubeFace(),qe=E.getActiveMipmapLevel();E.setRenderTarget(ve),E.getClearColor(Z),ne=E.getClearAlpha(),ne<1&&E.setClearColor(16777215,.5),E.clear(),Ge&&Ee.render(j);let tt=E.toneMapping;E.toneMapping=oi;let vt=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),y.setupLightsView(W),B===!0&&$.setGlobalState(E.clippingPlanes,W),Qr(T,j,W),Ve.updateMultisampleRenderTarget(ve),Ve.updateRenderTargetMipmap(ve),st.has("WEBGL_multisampled_render_to_texture")===!1){let ze=!1;for(let pt=0,Gt=O.length;pt<Gt;pt++){let Ft=O[pt],{object:Pt,geometry:fn,material:Oe,group:bn}=Ft;if(Oe.side===kt&&Pt.layers.test(W.layers)){let wt=Oe.side;Oe.side=cn,Oe.needsUpdate=!0,Ql(Pt,j,W,fn,Oe,bn),Oe.side=wt,Oe.needsUpdate=!0,ze=!0}}ze===!0&&(Ve.updateMultisampleRenderTarget(ve),Ve.updateRenderTargetMipmap(ve))}E.setRenderTarget(xe,Ce,qe),E.setClearColor(Z,ne),vt!==void 0&&(W.viewport=vt),E.toneMapping=tt}function Qr(T,O,j){let W=O.isScene===!0?O.overrideMaterial:null;for(let X=0,ve=T.length;X<ve;X++){let Ue=T[X],{object:xe,geometry:Ce,group:qe}=Ue,tt=Ue.material;tt.allowOverride===!0&&W!==null&&(tt=W),xe.layers.test(j.layers)&&Ql(xe,O,j,Ce,tt,qe)}}function Ql(T,O,j,W,X,ve){F!==null&&X.isNodeMaterial&&F.setObject(T,X),T.onBeforeRender(E,O,j,W,X,ve),T.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),X.onBeforeRender(E,O,j,W,T,ve),X.transparent===!0&&X.side===kt&&X.forceSinglePass===!1?(X.side=cn,X.needsUpdate=!0,E.renderBufferDirect(j,O,W,X,T,ve),X.side=ri,X.needsUpdate=!0,E.renderBufferDirect(j,O,W,X,T,ve),X.side=kt):E.renderBufferDirect(j,O,W,X,T,ve),T.onAfterRender(E,O,j,W,X,ve)}function eh(T){let O=0;for(let j of T)j.texture!==null&&O++;return O}function ar(T,O,j){O.isScene!==!0&&(O=Ie);let W=Fe.get(T),X=y.state.lights,ve=y.state.shadowsArray,Ue=X.state.version,xe=te.getParameters(T,X.state,ve,O,j,y.state.lightProbeGridArray),Ce=te.getProgramCacheKey(xe),qe=W.programs;W.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?O.environment:null,W.fog=O.fog;let tt=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;W.envMap=C.get(T.envMap||W.environment,tt),W.envMapRotation=W.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,qe===void 0&&(T.addEventListener("dispose",ht),qe=new Map,W.programs=qe,W.programVariants=new Map);let vt=qe.get(Ce);if(vt!==void 0){if(W.currentProgram===vt&&W.lightsStateVersion===Ue)return nh(T,xe),vt}else xe.uniforms=te.getUniforms(T),F!==null&&T.isNodeMaterial&&F.build(T,j,xe),T.onBeforeCompile(xe,E),vt=te.acquireProgram(xe,Ce),qe.set(Ce,vt),W.uniforms=xe.uniforms;let ze=W.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(ze.clippingPlanes=$.uniform),nh(T,xe),W.needsLights=zf(T),W.lightsStateVersion=Ue,W.needsLights&&(ze.ambientLightColor.value=X.state.ambient,ze.sunLights.value=X.state.sun,ze.sunLightShadows.value=X.state.sunShadow,ze.directionalLights.value=X.state.directional,ze.directionalLightShadows.value=X.state.directionalShadow,ze.spotLights.value=X.state.spot,ze.spotLightShadows.value=X.state.spotShadow,ze.rectAreaLights.value=X.state.rectArea,ze.ltc_1.value=X.state.rectAreaLTC1,ze.ltc_2.value=X.state.rectAreaLTC2,ze.pointLights.value=X.state.point,ze.pointLightShadows.value=X.state.pointShadow,ze.hemisphereLights.value=X.state.hemi,ze.sunShadowMatrix.value=X.state.sunShadowMatrix,ze.sunShadowCascade.value=X.state.sunShadowCascade,ze.directionalShadowMatrix.value=X.state.directionalShadowMatrix,ze.spotLightMatrix.value=X.state.spotLightMatrix,ze.spotLightMap.value=X.state.spotLightMap,ze.pointShadowMatrix.value=X.state.pointShadowMatrix),W.numLightProbeGrids=eh(y.state.lightProbeGridArray),W.currentProgram=vt,W.uniformsList=null,vt}function Uf(T,O,j,W,X){let ve=Fe.get(T),Ue=ve.currentProgram.id+","+W+","+X,xe=ve.programVariants.get(Ue);return xe===void 0?(xe=ar(T,O,j),ve.programVariants.set(Ue,xe)):(ve.currentProgram=xe,ve.uniformsList=null,ve.outputColorSpace=W,ve.toneMapping=X),xe}function th(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=Ks.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function nh(T,O){let j=Fe.get(T);j.outputColorSpace=O.outputColorSpace,j.batching=O.batching,j.batchingColor=O.batchingColor,j.instancing=O.instancing,j.instancingColor=O.instancingColor,j.instancingMorph=O.instancingMorph,j.skinning=O.skinning,j.morphTargets=O.morphTargets,j.morphNormals=O.morphNormals,j.morphColors=O.morphColors,j.morphTargetsCount=O.morphTargetsCount,j.numClippingPlanes=O.numClippingPlanes,j.numIntersection=O.numClipIntersection,j.vertexAlphas=O.vertexAlphas,j.vertexTangents=O.vertexTangents,j.toneMapping=O.toneMapping}function Of(T,O,j,W,X){O.isScene!==!0&&(O=Ie),Ve.resetTextureUnits();let ve=O.fog,Ue=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?O.environment:null,xe=K===null?E.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:xt.workingColorSpace,Ce=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,qe=C.get(W.envMap||Ue,Ce),tt=W.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,vt=!!j.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),ze=!!j.morphAttributes.position,pt=!!j.morphAttributes.normal,Gt=!!j.morphAttributes.color,Ft=oi;W.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Ft=E.toneMapping);let Pt=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,fn=Pt!==void 0?Pt.length:0,Oe=Fe.get(W),bn=y.state.lights;if(B===!0&&(q===!0||T!==Y)){let Ot=T===Y&&W.id===H;$.setState(W,T,Ot)}let wt=!1,Ji=!1;W.version===Oe.__version?Oe.needsLights&&Oe.lightsStateVersion!==bn.state.version||X.isBatchedMesh&&Oe.batching===!1||!X.isBatchedMesh&&Oe.batching===!0||X.isBatchedMesh&&Oe.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Oe.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Oe.instancing===!1||!X.isInstancedMesh&&Oe.instancing===!0||X.isSkinnedMesh&&Oe.skinning===!1||!X.isSkinnedMesh&&Oe.skinning===!0||X.isInstancedMesh&&Oe.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Oe.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Oe.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Oe.instancingMorph===!1&&X.morphTexture!==null||Oe.envMap!==qe||W.fog===!0&&Oe.fog!==ve||Oe.numClippingPlanes!==void 0&&(Oe.numClippingPlanes!==$.numPlanes||Oe.numIntersection!==$.numIntersection)||Oe.vertexAlphas!==tt||Oe.vertexTangents!==vt||Oe.morphTargets!==ze||Oe.morphNormals!==pt||Oe.morphColors!==Gt||Oe.morphTargetsCount!==fn||Oe.numLightProbeGrids!==eh(y.state.lightProbeGridArray)?wt=!0:(Oe.outputColorSpace!==xe||Oe.toneMapping!==Ft)&&(Ji=!0):(wt=!0,Oe.__version=W.version);let dn=Oe.currentProgram;(wt===!0||Ji===!0)&&(dn=Ji===!0?Uf(W,O,X,xe,Ft):ar(W,O,X),F&&W.isNodeMaterial&&F.onUpdateProgram(W,dn,Oe));let ea=!1,Pi=!1,Zi=!1,Mt=dn.getUniforms(),tn=Oe.uniforms;if(ae.useProgram(dn.program)&&(ea=!0,Pi=!0,Zi=!0),W.id!==H&&(H=W.id,Pi=!0),ea||Y!==T){ae.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),Mt.setValue(N,"projectionMatrix",T.projectionMatrix),Mt.setValue(N,"viewMatrix",T.matrixWorldInverse);let Yt=Mt.map.cameraPosition;Yt!==void 0&&Yt.setValue(N,ue.setFromMatrixPosition(T.matrixWorld)),at.logarithmicDepthBuffer&&Mt.setValue(N,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Mt.setValue(N,"isOrthographic",T.isOrthographicCamera===!0),Y!==T&&(Y=T,Pi=!0,Zi=!0)}if(Oe.needsLights&&(bn.state.sunShadowMap.length>0&&Mt.setValue(N,"sunShadowMap",bn.state.sunShadowMap,Ve),bn.state.directionalShadowMap.length>0&&Mt.setValue(N,"directionalShadowMap",bn.state.directionalShadowMap,Ve),bn.state.spotShadowMap.length>0&&Mt.setValue(N,"spotShadowMap",bn.state.spotShadowMap,Ve),bn.state.pointShadowMap.length>0&&Mt.setValue(N,"pointShadowMap",bn.state.pointShadowMap,Ve)),X.isSkinnedMesh){Mt.setOptional(N,X,"bindMatrix"),Mt.setOptional(N,X,"bindMatrixInverse");let Ot=X.skeleton;Ot&&(Ot.boneTexture===null&&Ot.computeBoneTexture(),Mt.setValue(N,"boneTexture",Ot.boneTexture,Ve))}X.isBatchedMesh&&(Mt.setOptional(N,X,"batchingTexture"),Mt.setValue(N,"batchingTexture",X._matricesTexture,Ve),Mt.setOptional(N,X,"batchingIdTexture"),Mt.setValue(N,"batchingIdTexture",X._indirectTexture,Ve),Mt.setOptional(N,X,"batchingColorTexture"),X._colorsTexture!==null&&Mt.setValue(N,"batchingColorTexture",X._colorsTexture,Ve));let Gn=j.morphAttributes;if((Gn.position!==void 0||Gn.normal!==void 0||Gn.color!==void 0)&&U.update(X,j,dn),(Pi||Oe.receiveShadow!==X.receiveShadow)&&(Oe.receiveShadow=X.receiveShadow,Mt.setValue(N,"receiveShadow",X.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&O.environment!==null&&(tn.envMapIntensity.value=O.environmentIntensity),tn.dfgLUT!==void 0&&(tn.dfgLUT.value=Sv()),Pi){if(Mt.setValue(N,"toneMappingExposure",E.toneMappingExposure),Oe.needsLights&&Bf(tn,Zi),ve&&W.fog===!0&&de.refreshFogUniforms(tn,ve),de.refreshMaterialUniforms(tn,W,he,Pe,y.state.transmissionRenderTarget[T.id]),Oe.needsLights&&Oe.numLightProbeGrids>0){let Ot=x,Yt=0;for(let Jn of y.state.lightProbeGridArray)Jn.texture!==null&&(Ot.textures[Yt]=Jn.texture,Ot.min[Yt]=Jn.boundingBox.min,Ot.max[Yt]=Jn.boundingBox.max,Ot.resolution[Yt]=Jn.resolution,Ot.intensity[Yt]=Jn.intensity,Yt++);for(let Jn in Ot)Ot[Jn].length=Yt;tn.probesSH.value=Ot.textures,tn.probesMin.value=Ot.min,tn.probesMax.value=Ot.max,tn.probesResolution.value=Ot.resolution,tn.probesIntensity.value=Ot.intensity}Ks.upload(N,th(Oe),tn,Ve)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Ks.upload(N,th(Oe),tn,Ve),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Mt.setValue(N,"center",X.center),Mt.setValue(N,"modelViewMatrix",X.modelViewMatrix),Mt.setValue(N,"normalMatrix",X.normalMatrix),Mt.setValue(N,"modelMatrix",X.matrixWorld),W.uniformsGroups!==void 0){let Ot=W.uniformsGroups;for(let Yt=0,Jn=Ot.length;Yt<Jn;Yt++){let sh=Ot[Yt];Se.update(sh,dn),Se.bind(sh,dn)}}return dn}function Bf(T,O){T.ambientLightColor.needsUpdate=O,T.sunLights.needsUpdate=O,T.sunLightShadows.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function zf(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(T,O,j){let W=Fe.get(T);W.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),Fe.get(T.texture).__webglTexture=O,Fe.get(T.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:j,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,O){let j=Fe.get(T);j.__webglFramebuffer=O,j.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,j=0){K=T,V=O,k=j;let W=null,X=!1,ve=!1;if(T){let xe=Fe.get(T);if(xe.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(N.FRAMEBUFFER,xe.__webglFramebuffer),fe.copy(T.viewport),Me.copy(T.scissor),Ye=T.scissorTest,ae.viewport(fe),ae.scissor(Me),ae.setScissorTest(Ye),H=-1;return}else if(xe.__webglFramebuffer===void 0)Ve.setupRenderTarget(T);else if(xe.__hasExternalTextures)Ve.rebindTextures(T,Fe.get(T.texture).__webglTexture,Fe.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let tt=T.depthTexture;if(xe.__boundDepthTexture!==tt){if(tt!==null&&Fe.has(tt)&&(T.width!==tt.image.width||T.height!==tt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ve.setupDepthRenderbuffer(T)}}let Ce=T.texture;(Ce.isData3DTexture||Ce.isDataArrayTexture||Ce.isCompressedArrayTexture)&&(ve=!0);let qe=Fe.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(qe[O])?W=qe[O][j]:W=qe[O],X=!0):T.samples>0&&Ve.useMultisampledRTT(T)===!1?W=Fe.get(T).__webglMultisampledFramebuffer:Array.isArray(qe)?W=qe[j]:W=qe,fe.copy(T.viewport),Me.copy(T.scissor),Ye=T.scissorTest}else fe.copy(Le).multiplyScalar(he).round(),Me.copy(He).multiplyScalar(he).round(),Ye=dt;if(j!==0&&(W=P),ae.bindFramebuffer(N.FRAMEBUFFER,W)&&ae.drawBuffers(T,W),ae.viewport(fe),ae.scissor(Me),ae.setScissorTest(Ye),X){let xe=Fe.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+O,xe.__webglTexture,j)}else if(ve){let xe=O;for(let Ce=0;Ce<T.textures.length;Ce++){let qe=Fe.get(T.textures[Ce]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Ce,qe.__webglTexture,j,xe)}}else if(T!==null&&j!==0){let xe=Fe.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,xe.__webglTexture,j)}H=-1};function ih(T){let O=Fe.get(T);return(O.__readFormat!==T.format||O.__readType!==T.type)&&(O.__readFormat=T.format,O.__readType=T.type,O.__formatReadable=at.textureFormatReadable(T.format),O.__typeReadable=at.textureTypeReadable(T.type)),O}this.readRenderTargetPixels=function(T,O,j,W,X,ve,Ue,xe=0){if(!(T&&T.isWebGLRenderTarget)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=Fe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ue!==void 0&&(Ce=Ce[Ue]),Array.isArray(Ce)&&(Ce=Ce[0]),Ce){let qe=ae.getBoundFramebuffer(N.READ_FRAMEBUFFER);ae.bindFramebuffer(N.READ_FRAMEBUFFER,Ce);try{let tt=T.textures[xe],vt=tt.format,ze=tt.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+xe);let pt=ih(tt);if(pt.__formatReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(pt.__typeReadable===!1){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-W&&j>=0&&j<=T.height-X&&N.readPixels(O,j,W,X,me.convert(vt),me.convert(ze),ve)}finally{ae.bindFramebuffer(N.READ_FRAMEBUFFER,qe)}}},this.readRenderTargetPixelsAsync=async function(T,O,j,W,X,ve,Ue,xe=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=Fe.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ue!==void 0&&(Ce=Ce[Ue]),Array.isArray(Ce)&&(Ce=Ce[0]),Ce)if(O>=0&&O<=T.width-W&&j>=0&&j<=T.height-X){let qe=ae.getBoundFramebuffer(N.READ_FRAMEBUFFER);ae.bindFramebuffer(N.READ_FRAMEBUFFER,Ce);let tt=T.textures[xe],vt=tt.format,ze=tt.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+xe);let pt=ih(tt);if(pt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(pt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Gt=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Gt),N.bufferData(N.PIXEL_PACK_BUFFER,ve.byteLength,N.STREAM_READ),N.readPixels(O,j,W,X,me.convert(vt),me.convert(ze),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(N.READ_FRAMEBUFFER,qe);let Ft=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await fu(N,Ft,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Gt),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,ve),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(Gt),N.deleteSync(Ft),ve}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,O=null,j=0){let W=Math.pow(2,-j),X=Math.floor(T.image.width*W),ve=Math.floor(T.image.height*W),Ue=O!==null?O.x:0,xe=O!==null?O.y:0;Ve.setTexture2D(T,0),ae.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,j,0,0,Ue,xe,X,ve),ae.unbindTexture()},this.copyTextureToTexture=function(T,O,j=null,W=null,X=0,ve=0){let Ue,xe,Ce,qe,tt,vt,ze,pt,Gt,Ft=T.isCompressedTexture?T.mipmaps[ve]:T.image;if(j!==null)Ue=j.max.x-j.min.x,xe=j.max.y-j.min.y,Ce=j.isBox3?j.max.z-j.min.z:1,qe=j.min.x,tt=j.min.y,vt=j.isBox3?j.min.z:0;else{let Mt=Math.pow(2,-X);Ue=Math.floor(T.width*Mt),xe=Math.floor(T.height*Mt),T.isDataArrayTexture?Ce=Ft.depth:T.isData3DTexture?Ce=Math.floor(Ft.depth*Mt):Ce=1,qe=0,tt=0,vt=0}W!==null?(ze=W.x,pt=W.y,Gt=W.z):(ze=0,pt=0,Gt=0);let Pt=me.convert(O.format),fn=me.convert(O.type),Oe;O.isData3DTexture?(Ve.setTexture3D(O,0),Oe=N.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Ve.setTexture2DArray(O,0),Oe=N.TEXTURE_2D_ARRAY):(Ve.setTexture2D(O,0),Oe=N.TEXTURE_2D),ae.activeTexture(N.TEXTURE0),ae.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,O.flipY),ae.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ae.pixelStorei(N.UNPACK_ALIGNMENT,O.unpackAlignment);let bn=ae.getParameter(N.UNPACK_ROW_LENGTH),wt=ae.getParameter(N.UNPACK_IMAGE_HEIGHT),Ji=ae.getParameter(N.UNPACK_SKIP_PIXELS),dn=ae.getParameter(N.UNPACK_SKIP_ROWS),ea=ae.getParameter(N.UNPACK_SKIP_IMAGES);ae.pixelStorei(N.UNPACK_ROW_LENGTH,Ft.width),ae.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Ft.height),ae.pixelStorei(N.UNPACK_SKIP_PIXELS,qe),ae.pixelStorei(N.UNPACK_SKIP_ROWS,tt),ae.pixelStorei(N.UNPACK_SKIP_IMAGES,vt);let Pi=T.isDataArrayTexture||T.isData3DTexture,Zi=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let Mt=Fe.get(T),tn=Fe.get(O),Gn=Fe.get(Mt.__renderTarget),Ot=Fe.get(tn.__renderTarget);ae.bindFramebuffer(N.READ_FRAMEBUFFER,Gn.__webglFramebuffer),ae.bindFramebuffer(N.DRAW_FRAMEBUFFER,Ot.__webglFramebuffer);for(let Yt=0;Yt<Ce;Yt++)Pi&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Fe.get(T).__webglTexture,X,vt+Yt),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Fe.get(O).__webglTexture,ve,Gt+Yt)),N.blitFramebuffer(qe,tt,qe+Ue,tt+xe,ze,pt,ze+Ue,pt+xe,N.DEPTH_BUFFER_BIT,N.NEAREST);ae.bindFramebuffer(N.READ_FRAMEBUFFER,null),ae.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(X!==0||T.isRenderTargetTexture||Fe.has(T)){let Mt=Fe.get(T),tn=Fe.get(O);ae.bindFramebuffer(N.READ_FRAMEBUFFER,L),ae.bindFramebuffer(N.DRAW_FRAMEBUFFER,z);for(let Gn=0;Gn<Ce;Gn++)Pi?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Mt.__webglTexture,X,vt+Gn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Mt.__webglTexture,X),Zi?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,tn.__webglTexture,ve,Gt+Gn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,tn.__webglTexture,ve),X!==0?N.blitFramebuffer(qe,tt,qe+Ue,tt+xe,ze,pt,ze+Ue,pt+xe,N.COLOR_BUFFER_BIT,N.NEAREST):Zi?N.copyTexSubImage3D(Oe,ve,ze,pt,Gt+Gn,qe,tt,Ue,xe):N.copyTexSubImage2D(Oe,ve,ze,pt,qe,tt,Ue,xe);ae.bindFramebuffer(N.READ_FRAMEBUFFER,null),ae.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else Zi?T.isDataTexture||T.isData3DTexture?N.texSubImage3D(Oe,ve,ze,pt,Gt,Ue,xe,Ce,Pt,fn,Ft.data):O.isCompressedArrayTexture?N.compressedTexSubImage3D(Oe,ve,ze,pt,Gt,Ft.width,Ft.height,Ce,Pt,Ft.data):N.texSubImage3D(Oe,ve,ze,pt,Gt,Ue,xe,Ce,Pt,fn,Ft):T.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,ve,ze,pt,Ue,xe,Pt,fn,Ft.data):T.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,ve,ze,pt,Ft.width,Ft.height,Pt,Ft.data):N.texSubImage2D(N.TEXTURE_2D,ve,ze,pt,Ue,xe,Pt,fn,Ft);ae.pixelStorei(N.UNPACK_ROW_LENGTH,bn),ae.pixelStorei(N.UNPACK_IMAGE_HEIGHT,wt),ae.pixelStorei(N.UNPACK_SKIP_PIXELS,Ji),ae.pixelStorei(N.UNPACK_SKIP_ROWS,dn),ae.pixelStorei(N.UNPACK_SKIP_IMAGES,ea),ve===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&N.generateMipmap(Oe),ae.unbindTexture()},this.initRenderTarget=function(T){Fe.get(T).__webglFramebuffer===void 0&&Ve.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Ve.setTextureCube(T,0):T.isData3DTexture?Ve.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Ve.setTexture2DArray(T,0):Ve.setTexture2D(T,0),ae.unbindTexture()},this.resetState=function(){V=0,k=0,K=null,ae.reset(),ye.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Fn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=xt._getDrawingBufferColorSpace(e),t.unpackColorSpace=xt._getUnpackColorSpace()}};var re={floorY:-1.8,waterY:-1.7910000000000001,stairZ0:-1.3,stairZ1:-4.9,corrZ0:-4.9,corrZ1:-25,halfW:1.55,wallH:2.75,vaultH:4.7,bay:4.8,torchZ:[-7.6,-12.4,-17.2,-22],nicheZ:[-10,-14.8,-19.6],torchY:.21999999999999997,torchX:1.19,torchFar:11,slabZ:-25.2,slabT:.62,doorW:1.12,doorH:2.75,ch:{x:0,z:-36.4,r:9.8,wallH:5.2,top:10.4,oculus:1.35}};re.bayZ=re.torchZ;var $o=[0,.33];re.isl={x:0,z:re.ch.z-$o[1]*(re.ch.top-2.2)};var et=i=>({value:i}),St=8,be={uTime:et(0),uSunDir:et(new D(-.52,.78,.35).normalize()),uSunCol:et(new D),uSkyCol:et(new D),uGroundCol:et(new D),uSunMap:et(null),uSunMat:et(new rt),tGobo:et(null),uTorchP:et(Array.from({length:St},()=>new mt)),uTorchC:et(Array.from({length:St},()=>new D)),uTorchMap:et(null),uTorchJit:et(new D),uDayC:et(new D),uDoor:et(new mt(re.slabZ,9,re.doorW,.6)),uSpillP:et(new D(0,re.floorY+.66,-20.5)),uSpillC:et(new D),uBeamDir:et(new D),uBeamCol:et(new D),uOculus:et(new mt),uCover:et(new D(0,0,1)),uBeamMap:et(null),uBeamMat:et(new rt),uFillP:et(Array.from({length:3},()=>new mt)),uFillC:et(Array.from({length:3},()=>new D)),tGiA:et(null),tGiB:et(null),uGiMin:et(new D),uGiSize:et(new D(1,1,1)),tGiC:et(null),tGiD:et(null),uGi2Min:et(new D),uGi2Size:et(new D(1,1,1)),tEnv:et(null),uEnvI:et(0),uEnvLod:et(5),tStoneN:et(null),tStoneC:et(null),tMossN:et(null),tMossC:et(null),tBarkN:et(null),tBarkC:et(null),tLitterN:et(null),tLitterC:et(null),tReliefN:et(null),tCoinN:et(null),tHoardN:et(null),tNoise2:et(null),tNoise3:et(null),uWater:et(new Be(re.waterY,0))},en=`
#define PI 3.14159265
float sat(float x){ return clamp(x, 0., 1.); }
vec3 sat3(vec3 x){ return clamp(x, 0., 1.); }
float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
`,ds=`
uniform vec3 uSunDir, uSunCol, uSkyCol, uGroundCol; uniform highp sampler2DShadow uSunMap; uniform mat4 uSunMat; uniform sampler2D tGobo;
float gobo(vec3 P){
 vec2 q = P.xz + uSunDir.xz*((15. - P.y)/uSunDir.y);
 q += vec2(sin(uTime*.55 + q.y*.35), cos(uTime*.43 + q.x*.3))*.09;
 float g = textureLod(tGobo, q*.043 + vec2(.385,.30), 1.).x;
 float hero = smoothstep(3.3, 1.5, length((q - vec2(-7.15, 7.5))*vec2(.95,.8))); // \uB3CC \uC5BC\uAD74\uC5D0 \uB5A8\uC5B4\uC9C0\uB294 \uBE5B
 float calm = smoothstep(5.2, 2.2, abs(q.x + 7.9))*smoothstep(9.5, 12.5, q.y)*smoothstep(30., 22., q.y); // \uCE74\uBA54\uB77C\uAC00 \uC9C0\uB098\uB294 \uAE38\uC740 \uC5B4\uB451\uD558\uAC8C
 return max(g*(1. - .80*calm), hero*(.42 + .58*smoothstep(.1,.6,textureLod(tGobo, q*.11 + .2, 1.5).x)));
}
float sunShadow(vec3 P, float r, float ang){
 vec4 s = uSunMat*vec4(P,1.); vec3 c = s.xyz*.5+.5; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.) return 1.;
 c.z -= .0006; if(r <= 0.) return textureGrad(uSunMap, c, vec2(0.), vec2(0.));
 float sh = 0.; for(int i=0;i<5;i++){ float a = ang + float(i)*2.39996, k = sqrt((float(i)+.5)/5.)*r; sh += textureGrad(uSunMap, vec3(c.xy + vec2(cos(a),sin(a))*k, c.z), vec2(0.), vec2(0.)); }
 return sh/5.;
}`,Zs=`
uniform vec4 uTorchP[${St}]; uniform vec3 uTorchC[${St}]; uniform highp sampler2DShadow uTorchMap; uniform vec3 uTorchJit; uniform vec4 uDoor;
#define TFAR ${re.torchFar.toFixed(1)}
vec2 octUv(vec3 n){ n /= abs(n.x)+abs(n.y)+abs(n.z); vec2 o = n.z >= 0. ? n.xy : (1.-abs(n.yx))*vec2(n.x>=0.?1.:-1., n.y>=0.?1.:-1.); return o*.5+.5; }
float torchShadow(int i, vec3 d, float dist, float ang, float soft){
 vec3 n = d + uTorchJit*(.35 + .1*dist)*sin(float(i)*2.3+vec3(0.,2.,4.)); float s = uTorchP[i].w;
 vec3 a = normalize(vec3(n.z, n.y, -s*n.x)); vec2 o = octUv(a); float ref = (dist - .045 - dist*.006)/TFAR;
 vec2 tile = vec2(float(i & 3), float(i >> 2)); float sh = 0.;
 for(int k=0;k<4;k++){ float t = ang + float(k)*1.5708; vec2 uv = clamp(o + vec2(cos(t),sin(t))*soft*(k<2?1.:.45), .003, .997); sh += textureGrad(uTorchMap, vec3((tile+uv)*vec2(.25,.5), ref), vec2(0.), vec2(0.)); }
 return sh*.25;
}
// \uB0B4\uB824\uC624\uB294 \uC11D\uBB38\uC774 \uD683\uBD88 \uBE5B\uC744 \uC790\uB974\uB294 \uC815\uB3C4 (\uD574\uC11D\uC801 \uBD80\uB4DC\uB7EC\uC6B4 \uADF8\uB9BC\uC790)
float doorVis(vec3 Lp, vec3 P){
 if(P.z > uDoor.x - uDoor.w*.5) return 1.;
 float t = (uDoor.x - Lp.z)/(P.z - Lp.z); vec3 h = mix(Lp, P, t); float t2 = (uDoor.x - uDoor.w - Lp.z)/(P.z - Lp.z); vec3 h2 = mix(Lp, P, min(t2,1.));
 float w = .02 + .05*abs(P.z - uDoor.x);
 float top = min(smoothstep(w, -w, h.y - uDoor.y), smoothstep(w, -w, h2.y - uDoor.y));
 return top*smoothstep(w, -w, abs(h.x) - uDoor.z)*smoothstep(w,-w,abs(h2.x)-uDoor.z);
}`,Vr=`
uniform vec3 uBeamDir, uBeamCol; uniform vec4 uOculus; uniform vec3 uCover; uniform highp sampler2DShadow uBeamMap; uniform mat4 uBeamMat;
float beamMask(vec3 P){
 float t = (uOculus.y - P.y)/uBeamDir.y; if(t < 0.) return 0.; vec2 q = P.xz + uBeamDir.xz*t - uOculus.xz; float w = .035 + .012*t;
 return smoothstep(w, -w, length(q) - uOculus.w)*smoothstep(-w, w, length(q - uCover.xy) - uOculus.w*1.04);
}
float beamShadow(vec3 P, float r, float ang){
 vec4 s = uBeamMat*vec4(P,1.); vec3 c = s.xyz*.5+.5; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.) return 1.; c.z -= .0012;
 if(r <= 0.) return textureGrad(uBeamMap, c, vec2(0.), vec2(0.));
 float sh = 0.; for(int i=0;i<6;i++){ float a = ang + float(i)*2.39996, k = sqrt((float(i)+.5)/6.)*r; sh += textureGrad(uBeamMap, vec3(c.xy + vec2(cos(a),sin(a))*k, c.z), vec2(0.), vec2(0.)); }
 return sh/6.;
}`,Qo=(i,e,t,n)=>`
uniform highp sampler3D ${i}, ${e}; uniform vec3 ${t}, ${n};
vec3 giUv(vec3 P){ return (P - ${t})/${n}; }
vec3 giE(vec3 P, vec3 N){ vec3 u = giUv(P + N*.22); vec4 s = texture(${i}, u); vec3 c = texture(${e}, u).rgb; float l = max(s.w, 1e-4); return c*max(.12, 1. + dot(s.xyz/l, N)); }
vec3 giAmb(vec3 P){ return textureLod(${e}, giUv(P), 0.).rgb; }`,wv=`
uniform samplerCube tEnv; uniform float uEnvI, uEnvLod;
vec3 envMap(vec3 R, float r){ return textureLod(tEnv, R, uEnvLod*r*(2.-r)).rgb*uEnvI; }`,Av=`
struct Surf { vec3 albedo; float metal; float rough; vec3 N; float ao; vec3 emit; vec3 trans; float spec; float direct; };
vec3 lit(Surf s, vec3 V, vec3 Ld, vec3 E, vec3 dif, vec3 F0){
 float nl = dot(s.N, Ld); vec3 o = vec3(0.);
 #ifdef LEAF
 o += s.trans*E*(pow(sat(-nl*.75+.25), 1.4)*.9 + .35*pow(sat(dot(-V, Ld)), 6.)*sat(-nl+.3));
 #endif
 if(nl <= 0.) return o;
 vec3 H = normalize(Ld+V); float nh = sat(dot(s.N,H)), vh = sat(dot(V,H)), nv = max(dot(s.N,V), .02);
 float a = s.rough*s.rough, a2 = a*a, d = nh*nh*(a2-1.)+1., D = a2/(d*d), k = a*.5;
 float vis = .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)); vec3 F = F0+(1.-F0)*pow(1.-vh,5.);
 return o + (dif + min(D*vis, 60.)*F)*E*nl;
}`,Tv=`
vec3 shade(Surf s, vec3 P, vec3 V, vec3 Ng){
 float ang = ign(gl_FragCoord.xy)*6.28318; vec3 dif = s.albedo*(1.-s.metal), F0 = mix(vec3(.04*s.spec), s.albedo, s.metal), o = s.emit; vec3 amb = vec3(0.);
 #ifdef Z_EXT
 { float vis = gobo(P); if(vis > .003 && dot(Ng,uSunDir) > -.35) vis *= sunShadow(P + Ng*.035, .00045, ang);
 vec3 E = uSunCol*vis*s.direct; if(vis > .003) o += lit(s, V, uSunDir, E, dif, F0);
 float deep = (abs(P.x) < 1.25 && P.y < 2.6) ? smoothstep(-6.5, 3.2, P.z) : 1.;
 amb = mix(uGroundCol, uSkyCol, s.N.y*.5+.5)*deep; amb += uSunCol*.05*sat(s.N.z*.5+.5)*gobo(P+vec3(0.,0.,1.5))*deep;
 #ifdef LEAF
 amb += s.trans*.5*uSkyCol;
 #endif
 }
 #endif
 #ifdef Z_INT
 float inK = mix(.40, 1., smoothstep(.6, -3.6, P.z)); // \uC785\uAD6C \uCABD\uC740 \uBC14\uAE65 \uBC1D\uAE30\uC5D0 \uB9DE\uCD94\uACE0 \uC548\uCABD\uC740 \uC5B4\uB460\uC5D0 \uB208\uC774 \uC775\uC740 \uB9CC\uD07C \uC0B4\uB9B0\uB2E4
 amb = giE(P, s.N)*inK + vec3(.0035,.0062,.0078);
 { float k = smoothstep(-10.5, -2., P.z)*inK*inK; if(k > 0.){ vec3 d = vec3(0.,1.7,1.4) - P; float d2 = dot(d,d); o += lit(s, V, d/sqrt(d2), uDayC*k*s.ao/(1. + d2*.15), dif, F0); } }
 for(int i=0;i<${St};i++){
 vec3 d = uTorchP[i].xyz - P; float d2 = dot(d,d); if(d2 > TFAR*TFAR || uTorchC[i].x < .002) continue;
 float dist = sqrt(d2); vec3 Ld = d/dist; float w = sat(1. - d2/(TFAR*TFAR)); float att = w*w/(d2 + .55); // \uBD88\uAF43\uC740 \uC810\uC774 \uC544\uB2C8\uB77C \uB369\uC5B4\uB9AC\uB77C \uBC14\uB85C \uACC1\uC774 \uD558\uC597\uAC8C \uD0C0\uC9C0 \uC54A\uB294\uB2E4
 float sh = torchShadow(i, -d + Ng*.02, dist, ang, .006 + .004*dist)*s.direct;
 if(sh > .003) o += lit(s, V, Ld, uTorchC[i]*att*sh, dif, F0);
 }
 #endif
 #ifdef Z_CHB
 amb = giE(P, s.N) + vec3(.0022,.0036,.0042);
 if(uSpillC.x > .001){ vec3 d = uSpillP - P; float d2 = dot(d,d); float sh = doorVis(uSpillP, P); if(sh > .003) o += lit(s, V, d/sqrt(d2), uSpillC*sh/(1. + d2*.012), dif, F0); }
 { float b = beamMask(P); if(b > .003){ b *= beamShadow(P + Ng*.01, .0035, ang); o += lit(s, V, uBeamDir, uBeamCol*b*s.direct, dif, F0); } }
 for(int i=0;i<3;i++){ vec3 d = uFillP[i].xyz - P; float d2 = dot(d,d); o += lit(s, V, d/sqrt(d2), uFillC[i]*s.ao/(d2 + uFillP[i].w), dif, F0); }
 #endif
 o += amb*dif*s.ao;
 #ifdef ENV
 { vec3 R = reflect(-V, s.N); float nv = sat(dot(s.N,V)); vec3 F = F0 + (max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
 float so = sat(pow(nv + s.ao, exp2(-16.*s.rough-1.)) - 1. + s.ao); vec3 e = envMap(R, s.rough);
 o += F*so*(e*mix(1., min(lum(amb)*ENV, 1.6), .75) + amb*.55); }
 #else
 { vec3 R = reflect(-V, s.N); float nv = sat(dot(s.N,V)); vec3 F = F0 + (max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.); vec3 e = amb;
 #ifndef Z_EXT
 e = giE(P, R)*.8; // \uBC18\uC0AC \uBC29\uD5A5\uC758 \uAC04\uC811\uAD11
 #endif
 o += F*e*s.ao*(1.-s.rough*.6); }
 #endif
 return min(max(o, vec3(0.)), vec3(48.));
}`,Ev={ext:{def:"Z_EXT",glsl:ds,keys:["uSunDir","uSunCol","uSkyCol","uGroundCol","uSunMap","uSunMat","tGobo"]},int:{def:"Z_INT",glsl:Zs+"uniform vec3 uDayC;"+Qo("tGiA","tGiB","uGiMin","uGiSize"),keys:["uDayC","uTorchP","uTorchC","uTorchMap","uTorchJit","uDoor","tGiA","tGiB","uGiMin","uGiSize"]},chb:{def:"Z_CHB",glsl:Zs+Vr+"uniform vec4 uFillP[3]; uniform vec3 uFillC[3], uSpillP, uSpillC;"+Qo("tGiC","tGiD","uGi2Min","uGi2Size"),keys:["uTorchP","uTorchC","uTorchMap","uTorchJit","uDoor","uBeamDir","uBeamCol","uOculus","uCover","uBeamMap","uBeamMat","uFillP","uFillC","uSpillP","uSpillC","tGiC","tGiD","uGi2Min","uGi2Size"]}},Rv=({pars:i="",object:e="",world:t=""}={})=>`
varying vec3 vP; varying vec3 vN; varying vec2 vUv; uniform float uTime;
#ifdef AUX
attribute vec4 aAux; varying vec4 vA;
#endif
${i}
void main(){
 vec3 p = position, n = normal; vUv = uv;
 #ifdef AUX
 vA = aAux;
 #endif
 mat4 M = modelMatrix;
 #ifdef USE_INSTANCING
 M = modelMatrix*instanceMatrix;
 #endif
 ${e}
 vec4 wp = M*vec4(p, 1.); mat3 R = mat3(M); vec3 s2 = vec3(dot(R[0],R[0]), dot(R[1],R[1]), dot(R[2],R[2]));
 vec3 wn = normalize(R*(n/s2));
 ${t}
 vP = wp.xyz; vN = wn; gl_Position = projectionMatrix*viewMatrix*wp;
}`;function wn({name:i,zone:e,surface:t,pars:n="",vert:s,uniforms:r={},use:a=[],defines:o={},aux:c=!1,env:l=0,side:h=ri,...u}){let f=Ev[e],d={uTime:be.uTime};for(let _ of[...f.keys,...a])d[_]=be[_];l&&(d.tEnv=be.tEnv,d.uEnvI=be.uEnvI,d.uEnvLod=be.uEnvLod),Object.assign(d,r);let v=a.map(_=>`uniform ${_.startsWith("t")?"sampler2D":"vec2"} ${_};`).join("");return new gt({name:i,side:h,uniforms:d,defines:{[f.def]:"",...c?{AUX:""}:{},...l?{ENV:l.toFixed(2)}:{},...o},vertexShader:Rv(s),fragmentShader:`
varying vec3 vP; varying vec3 vN; varying vec2 vUv; uniform float uTime;
#ifdef AUX
varying vec4 vA;
#endif
${en}${v}${f.glsl}${l?wv:""}${Av}${Tv}${n}
void main(){
 Surf s; s.albedo = vec3(.4); s.metal = 0.; s.rough = .9; s.N = normalize(vN); s.ao = 1.; s.emit = vec3(0.); s.trans = vec3(0.); s.spec = 1.; s.direct = 1.;
 #ifdef DOUBLE_SIDED
 if(!gl_FrontFacing) s.N = -s.N;
 #endif
 vec3 Ng = s.N, V = normalize(cameraPosition - vP);
 #ifdef AUX
 vec4 auxc = clamp(vA, 0., 1.); // \uCE74\uBA54\uB77C \uBC14\uB85C \uC55E\uC758 \uC78E\uC740 MSAA \uAC00\uC7A5\uC790\uB9AC\uC5D0\uC11C \uBCF4\uAC04\uAC12\uC774 \uD288 \uC218 \uC788\uC5B4 \uAC00\uB454\uB2E4
 #define vA auxc
 #endif
 ${t}
 gl_FragColor = vec4(shade(s, vP, V, Ng), 1.);
}`,...u.opt,...Object.fromEntries(Object.entries(u).filter(([_])=>_!=="opt"))})}var Hr=`
void tri(sampler2D tn, sampler2D tc, vec3 p, vec3 n, float bump, out vec4 C, out vec3 wn, out float cav, out float h){
 vec3 w = pow(abs(n), vec3(5.)); w /= w.x+w.y+w.z; vec2 a = p.zy, b = p.xz, c = p.xy;
 vec4 x = texture2D(tn,a), y = texture2D(tn,b), z = texture2D(tn,c); C = texture2D(tc,a)*w.x + texture2D(tc,b)*w.y + texture2D(tc,c)*w.z; C.rgb *= C.rgb;
 vec2 tx = x.xy*2.-1., ty = y.xy*2.-1., tz = z.xy*2.-1.;
 wn = normalize(n + bump*(vec3(0.,tx.y,tx.x)*w.x + vec3(ty.x,0.,ty.y)*w.y + vec3(tz.x,tz.y,0.)*w.z)); cav = x.w*w.x+y.w*w.y+z.w*w.z; h = x.z*w.x+y.z*w.y+z.z*w.z;
}
float n2(vec2 p){ return texture2D(tNoise2, p/256.).x; }
float fb2(vec2 p){ return n2(p)*.5 + n2(p*2.03+17.)*.27 + n2(p*4.1+31.)*.15 + n2(p*8.3+7.)*.08; }`,Cv={pars:"varying vec3 vO; varying vec3 vON; varying vec3 vRx;",world:"vO = p; vON = n; vRx = normalize(M[0].xyz);"},Pv="varying vec3 vO; varying vec3 vON; varying vec3 vRx;",Ju=({scale:i=.62,moss:e=0,wet:t=0,tint:n="vec3(1.)",bump:s=1,obj:r=!1}={})=>{let a=r?"vO":"vP",o=r?"normalize(vON)":"Ng",c=l=>r?`normalize(Ng + mat3(vRx, vec3(0.,1.,0.), cross(vRx, vec3(0.,1.,0.)))*(${l} - Gn))`:l;return`
 float rnd = vA.z; vec4 C; vec3 n1, Gn = ${o}; float cav, h; vec3 q = ${a}*${i.toFixed(3)} + floor(rnd*64.)*vec3(.37,.71,.53);
 tri(tStoneN, tStoneC, q, Gn, ${s.toFixed(2)}, C, n1, cav, h);
 vec3 al = C.rgb*${n}*(.74 + .5*fract(rnd*7.31)); float macro = fb2(${a}.xz*1.7 + ${a}.y*vec2(1.3,2.1)); al *= .62 + .76*macro;
 al = mix(al, al*vec3(1.08,.93,.76), fract(rnd*3.7)*.6);
 float edge = smoothstep(.53, .78, vA.y); al = mix(al, al*1.45 + .012, edge*.55); al *= mix(.32, 1., smoothstep(0., .75, vA.x))*mix(.7,1.,smoothstep(.2,.5,vA.y));
 float streak = fb2(vec2((abs(Gn.x) > abs(Gn.z) ? ${a}.z : ${a}.x)*6., ${a}.y*.55)); al *= mix(1., .55, smoothstep(.5,.72,streak)*(1.-abs(Gn.y))*.8);
 s.rough = clamp(C.a*.95 + .04, .35, 1.); s.N = ${c("n1")}; s.ao = vA.x*mix(.55,1.,cav); s.direct = mix(.55,1.,cav);
 ${e?`{ float m = ${e.toFixed(2)}*(.35 + .9*Ng.y + vA.w) + (fb2(vP.xy*2.3+vP.z*1.7)-.5)*2.1 + (1.-vA.x)*.55 - h*.35; m = smoothstep(.12, .5, m);
 if(m > .01){ vec4 M; vec3 mn; float mc, mh; tri(tMossN, tMossC, ${a}*1.35, Gn, 1.3, M, mn, mc, mh); float mm = sat(m*1.7 - (1.-mh)*.75); al = mix(al, M.rgb*(.7+.6*macro), mm); s.N = normalize(mix(s.N, ${c("mn")}, mm)); s.rough = mix(s.rough, .97, mm); s.ao *= mix(1., mc, mm*.6); } }`:""}
 ${t?`{ float wl = vP.y - uWater.x; float ww = smoothstep(.16, .0, wl + (macro-.5)*.12)*${t.toFixed(2)}; al *= mix(1., .42, ww); s.rough = mix(s.rough, .22 + .2*(1.-cav), ww*.85); s.N = normalize(mix(s.N, Ng, ww*.45)); }`:""}
 s.albedo = al;`},Zu=["tStoneN","tStoneC","tMossN","tMossC","tNoise2","uWater"],Bn=(i,e,t={})=>wn({name:i,zone:e,aux:!0,use:Zu,pars:Hr+(t.obj?Pv:""),vert:t.obj?Cv:void 0,surface:Ju(t)+(t.extra??""),uniforms:t.uniforms,...t.opt??{}}),$s=(i,e,{moss:t=0,tint:n="vec3(1.)",rep:s="vec2(1.)",opt:r={}}={})=>wn({name:i,zone:e,aux:!0,use:["tBarkN","tBarkC","tMossN","tMossC","tNoise2"],pars:Hr,surface:`vec2 bu = vUv*${s} + vA.z*vec2(3.7,9.1); vec4 B = texture2D(tBarkN, bu), C = texture2D(tBarkC, bu); vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vUv), uy = dFdy(vUv);
 vec3 T = normalize(dx*uy.y - dy*ux.y + 1e-6), Bt = normalize(dy*ux.x - dx*uy.x + 1e-6); vec2 nn = (B.xy*2.-1.)*1.1; s.N = normalize(Ng + T*nn.x + Bt*nn.y);
 vec3 al = C.rgb*C.rgb*${n}*(.65+.7*fract(vA.z*5.3)); s.rough = C.a; s.ao = B.w*vA.x; s.direct = mix(.5,1.,B.w);
 ${t?`float m = smoothstep(.1,.6, ${t.toFixed(2)}*(.25+Ng.y) + (fb2(vP.xz*2.1+vP.y*1.3)-.5)*2.2); if(m > .01){ vec4 M; vec3 mn; float mc, mh; tri(tMossN, tMossC, vP*1.5, Ng, 1.2, M, mn, mc, mh); m = sat(m*1.6-(1.-mh)*.7); al = mix(al, M.rgb, m); s.N = normalize(mix(s.N, mn, m)); s.rough = mix(s.rough,.95,m); }`:""}
 s.albedo = al;`,...r}),Qs=(i,e,t={})=>wn({name:i,zone:e,use:[...Zu,"tReliefN"],vert:{pars:"attribute vec4 aWin; attribute float aRnd; uniform sampler2D tReliefN; varying vec2 vW; varying vec3 vT; varying vec3 vB; varying float vR; varying float vAo;",object:`vW = aWin.xy + uv*aWin.zw; vR = aRnd; vec4 rl = textureLod(tReliefN, vW, 1.); vec2 ed = smoothstep(vec2(0.), vec2(.02), min(uv, 1.-uv)); float dp = ${(t.depth??.055).toFixed(3)}; p.z += (rl.z - .16)*dp*ed.x*ed.y/length(M[2].xyz); vAo = 1.;`,world:"vT = normalize(M[0].xyz); vB = normalize(M[1].xyz);"},pars:`varying vec2 vW; varying vec3 vT; varying vec3 vB; varying float vR; varying float vAo;
`+Hr,surface:`vec4 rl = texture2D(tReliefN, vW); vec4 vA = vec4(smoothstep(.1,.95,rl.w), .5 + (rl.z-.35)*.9*rl.w, vR, 0.);
 ${Ju({scale:.8,bump:.8,...t})} vec2 rn = (rl.xy*2.-1.)*1.15; s.N = normalize(s.N + vT*rn.x + vB*rn.y); ${t.extra??""}`});var $u=(i,e,t)=>{let n=new Fi(new Uint16Array(i*e*t*4),i,e,t);return n.format=nn,n.type=Zt,n.minFilter=n.magFilter=Ct,n.wrapS=n.wrapT=n.wrapR=Nn,n.unpackAlignment=1,n.needsUpdate=!0,n},Wr=class{constructor(e,t,n){this.h=e;let[s,r,a]=e.n,o=this.N=s*r*a,c=e.groups.length;this.a=$u(s,r,a),this.b=$u(s,r,a),this.src=new Float32Array(c*o*4);for(let h=0;h<c;h++)for(let u=0;u<o;u++){let f=(h*o+u)*4,d=t[f+3]/255,v=d*d*e.scale[h];this.src[f+3]=v;for(let _=0;_<3;_++)this.src[f+_]=(t[f+_]-128)/127*2*v}this.mix=new Float32Array(o*4),this.rgb=new Float32Array(o*3),this.last="",be[n[0]].value=this.a,be[n[1]].value=this.b;let l=e.size.map((h,u)=>h/(e.n[u]-1));be[n[2]].value.set(...e.min.map((h,u)=>h-l[u]/2)),be[n[3]].value.set(...e.size.map((h,u)=>h+l[u]))}update(e){let t=e.map(h=>h.map(u=>u.toFixed(4)).join()).join("|");if(t===this.last)return;this.last=t;let{N:n,mix:s,rgb:r,src:a}=this;s.fill(0),r.fill(0),e.forEach((h,u)=>{let f=h[0]*.2126+h[1]*.7152+h[2]*.0722;if(!(f<1e-5))for(let d=0,v=u*n*4,_=0,g=0;d<n;d++,v+=4,_+=4,g+=3){let m=a[v+3];s[_]+=a[v]*f,s[_+1]+=a[v+1]*f,s[_+2]+=a[v+2]*f,s[_+3]+=m*f,r[g]+=m*h[0],r[g+1]+=m*h[1],r[g+2]+=m*h[2]}});let o=this.a.image.data,c=this.b.image.data,l=Er.toHalfFloat;for(let h=0;h<n;h++){let u=h*4,f=h*3;o[u]=l(s[u]),o[u+1]=l(s[u+1]),o[u+2]=l(s[u+2]),o[u+3]=l(s[u+3]),c[u]=l(r[f]),c[u+1]=l(r[f+1]),c[u+2]=l(r[f+2])}this.a.needsUpdate=this.b.needsUpdate=!0}};function Qu(i){let e=new DataView(i),t=e.getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,t))),s=4+t,r={};for(let a of n){let o=a.n[0]*a.n[1]*a.n[2]*4*a.groups.length;r[a.name]=[a,new Uint8Array(i,s,o)],s+=o}return r}var ec=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(m){r=m.instance,r.exports.__wasm_call_ctors()});function o(m){for(var b=new Uint8Array(m.length),M=0;M<m.length;++M){var x=m.charCodeAt(M);b[M]=x>96?x-97:x>64?x-39:x+4}for(var w=0,M=0;M<m.length;++M)b[w++]=b[M]<60?n[b[M]]:(b[M]-60)*64+b[++M];return b.buffer.slice(0,w)}function c(m,b,M,x,w,y,p){var S=m.exports.sbrk,R=x+3&-4,E=S(R*w),I=S(y.length),F=new Uint8Array(m.exports.memory.buffer);F.set(y,I);var P=b(E,x,w,I,y.length);if(P==0&&p&&p(E,R,w),M.set(F.subarray(E,E+x*w)),S(E-S(0)),P!=0)throw new Error("Malformed buffer data: "+P)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},u=[],f=0;function d(m){var b={object:new Worker(m),pending:0,requests:{}};return b.object.onmessage=function(M){var x=M.data;b.pending-=x.count,b.requests[x.id][x.action](x.value),delete b.requests[x.id]},b}function v(m){for(var b="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+g.name+";"+c.toString()+g.toString(),M=new Blob([b],{type:"text/javascript"}),x=URL.createObjectURL(M),w=u.length;w<m;++w)u[w]=d(x);for(var w=m;w<u.length;++w)u[w].object.postMessage({});u.length=m,URL.revokeObjectURL(x)}function _(m,b,M,x,w){for(var y=u[0],p=1;p<u.length;++p)u[p].pending<y.pending&&(y=u[p]);return new Promise(function(S,R){var E=new Uint8Array(M),I=++f;y.pending+=m,y.requests[I]={resolve:S,reject:R},y.object.postMessage({id:I,count:m,size:b,source:E,mode:x,filter:w},[E.buffer])})}function g(m){var b=m.data;self.ready.then(function(M){if(!b.id)return self.close();try{var x=new Uint8Array(b.count*b.size);c(M,M.exports[b.mode],x,b.count,b.size,b.source,M.exports[b.filter]),self.postMessage({id:b.id,count:b.count,action:"resolve",value:x},[x.buffer])}catch(w){self.postMessage({id:b.id,count:b.count,action:"reject",value:w})}})}return{ready:a,supported:!0,useWorkers:function(m){v(m)},decodeVertexBuffer:function(m,b,M,x,w){c(r,r.exports.meshopt_decodeVertexBuffer,m,b,M,x,r.exports[l[w]])},decodeIndexBuffer:function(m,b,M,x){c(r,r.exports.meshopt_decodeIndexBuffer,m,b,M,x)},decodeIndexSequence:function(m,b,M,x){c(r,r.exports.meshopt_decodeIndexSequence,m,b,M,x)},decodeGltfBuffer:function(m,b,M,x,w,y){c(r,r.exports[h[w]],m,b,M,x,r.exports[l[y]])},decodeGltfBufferAsync:function(m,b,M,x,w){return u.length>0?_(m,b,M,h[x],l[w]):a.then(function(){var y=new Uint8Array(m*b);return c(r,r.exports[h[x]],y,m,b,M,r.exports[l[w]]),y})}}})();async function ef(i){await ec.ready;let e=new DataView(i),t=e.getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,t))),s=4+t,r={};for(let a of n){let o=new Uint8Array(a.n*16),c=new Uint8Array(a.i*4);ec.decodeVertexBuffer(o,a.n,16,new Uint8Array(i,s+a.vo,a.vl)),ec.decodeIndexBuffer(c,a.i,4,new Uint8Array(i,s+a.io,a.il));let l=new Uint16Array(o.buffer),h=new Int16Array(o.buffer),u=new Float32Array(a.n*3),f=new Float32Array(a.n*3),d=new Uint8Array(a.n*4),v=new Uint8Array(a.n*4);for(let g=0;g<a.n;g++){for(let w=0;w<3;w++)u[g*3+w]=a.lo[w]+l[g*8+w]/65535*a.size[w];d[g*4]=o[g*16+6],d[g*4+1]=o[g*16+7];let m=h[g*8+4]/32752,b=h[g*8+5]/32752,M=1-Math.abs(m)-Math.abs(b);if(M<0){let w=(1-Math.abs(b))*(m>=0?1:-1);b=(1-Math.abs(m))*(b>=0?1:-1),m=w}let x=Math.hypot(m,b,M)||1;f[g*3]=m/x,f[g*3+1]=b/x,f[g*3+2]=M/x;for(let w=0;w<4;w++)v[g*4+w]=o[g*16+12+w]}let _=new zt;_.setAttribute("position",new At(u,3)),_.setAttribute("normal",new At(f,3)),_.setAttribute("aAux",new At(d,4,!0)),_.setAttribute("aMat",new At(v,4,!0)),_.setIndex(new At(new Uint32Array(c.buffer),1)),_.boundingBox=new Un(new D(...a.lo),new D(a.lo[0]+a.size[0],a.lo[1]+a.size[1],a.lo[2]+a.size[2])),_.boundingSphere=_.boundingBox.getBoundingSphere(new si),r[a.name]=_}return r}var It=(i,e=0,t=1)=>i<e?e:i>t?t:i,Ke=(i,e,t)=>i+(e-i)*t,We=(i,e,t)=>{let n=It((t-i)/(e-i));return n*n*(3-2*n)},yt=Math.PI*2;function Ut(i){let e=i>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var qi=(i,e,t)=>{let n=Math.imul(i,374761393)^Math.imul(e,668265263)^Math.imul(t,1440662683);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296};function _t(i,e,t){let n=Math.floor(i),s=Math.floor(e),r=Math.floor(t),a=i-n,o=e-s,c=t-r;a=a*a*(3-2*a),o=o*o*(3-2*o),c=c*c*(3-2*c);let l=qi(n,s,r),h=qi(n+1,s,r),u=qi(n,s+1,r),f=qi(n+1,s+1,r),d=qi(n,s,r+1),v=qi(n+1,s,r+1),_=qi(n,s+1,r+1),g=qi(n+1,s+1,r+1),m=l+(h-l)*a,b=u+(f-u)*a,M=d+(v-d)*a,x=_+(g-_)*a,w=m+(b-m)*o,y=M+(x-M)*o;return(w+(y-w)*c)*2-1}function Ll(i,e,t,n=3){let s=0,r=.5;for(let a=0;a<n;a++)s+=r*_t(i,e,t),i=i*2.03+11.3,e=e*2.03+5.7,t=t*2.03+3.1,r*=.5;return s}var tc=new zt;tc.setAttribute("position",new At(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tc.setAttribute("uv",new At(new Float32Array([0,0,2,0,0,2]),2));var Nl=new ki(-1,1,1,-1,0,1),nc=new ii,ic=new Xe(tc);ic.frustumCulled=!1;nc.add(ic);nc.matrixWorldAutoUpdate=!1;var Iv="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";function sn(i,e={},t={}){return new gt({vertexShader:Iv,fragmentShader:i,uniforms:e,depthTest:!1,depthWrite:!1,blending:_i,...t})}function hn(i,e,t){ic.material=t,i.setRenderTarget(e),i.render(nc,Nl)}function Fl(i,e,t=null){let n=new ii;for(let s of e){let r=new Xe(tc,s);r.frustumCulled=!1,n.add(r)}return i.setRenderTarget(t),Ul(i,n,Nl)}function Ul(i,e,t){return i.extensions.has("KHR_parallel_shader_compile")?i.compileAsync(e,t):(i.compile(e,t),Promise.resolve())}var tf=nc,nf=Nl,sf=ic;var jn=(i,e,t={})=>new Ht(i,e,{type:Zt,format:nn,depthBuffer:!1,minFilter:Ct,magFilter:Ct,...t}),je=i=>({value:i}),ct={exposure:je(1),fogExt:je(.03),fogInt:je(.016),fogCh:je(.03),fogCol:je(new D),dust:je(new mt(0,0,0,0)),daylight:je(new D),focus:je(new Be(6,0)),bloom:je(.06),vignette:je(.32),tint:je(new D(1,1,1)),lift:je(new D),sat:je(1),fade:je(0),ghost:je(0),ao:je(1),shutter:je(1/50)},Ol=`uniform sampler2D tDepth; uniform mat4 uInvVP; uniform vec3 uCam; uniform vec2 uNF; varying vec2 vUv;
vec3 wpos(vec2 uv, float d){ vec4 p = uInvVP*vec4(vec3(uv, d)*2.-1., 1.); return p.xyz/p.w; }
float linz(float d){ return uNF.x*uNF.y/(uNF.y - d*(uNF.y - uNF.x)); }`,Dv=`${en}${Ol}
uniform float uTime, uFrame, uSteps; uniform highp sampler3D tNoise3; uniform float uFogExt, uFogInt, uFogCh; uniform vec3 uFogCol, uDay, uSpillP, uSpillC; uniform vec4 uDust;
${ds}${Zs}${Vr}${Qo("tGiA","tGiB","uGiMin","uGiSize")}
uniform highp sampler3D tGiD; uniform vec3 uGi2Min, uGi2Size;
float n3(vec3 p){ return textureLod(tNoise3, p/32., 0.).x; }
float fb3(vec3 p){ return n3(p)*.55 + n3(p*2.1+5.)*.3 + n3(p*4.3+11.)*.15; }
void main(){
 float d = textureLod(tDepth, vUv, 0.).x; vec3 P = wpos(vUv, d), rd = P - uCam; float len = length(rd); rd /= len; float tmax = min(len, 46.);
 float j = fract(ign(gl_FragCoord.xy) + uFrame*.61803); vec3 S = vec3(0.); float T = 1.; float N = uSteps; float prev = 0.;
 float mu = dot(rd, uSunDir); float ph = .34 + .9*pow(sat(mu*.5+.5), 5.); float muB = dot(rd, uBeamDir); float phB = .55 + .45*pow(sat(muB*.5+.5),3.);
 for(int k0=0; k0<32; k0++){
 float i = float(k0); if(i >= N) break; float a = (i + j)/N, t = tmax*a*(.35+.65*a), dt = t - prev; prev = t; vec3 p = uCam + rd*t; float sig; vec3 li;
 float out1 = smoothstep(-1.2, 2.2, p.z);
 if(p.z > -6.){ // \uBC00\uB9BC \uC548\uAC1C + \uD587\uC0B4, \uC785\uAD6C \uC548\uC73C\uB85C \uC2A4\uBBF8\uB294 \uB0AE\uBE5B
 float n = fb3(p*vec3(.42,.6,.42) + vec3(uTime*.16, -uTime*.03, uTime*.10)); sig = uFogExt*(exp(-max(p.y-.2,0.)*.13)*(.35 + 1.5*n*n*2.))*out1 + uFogInt*(1.-out1);
 float vis = out1 > .001 ? gobo(p)*sunShadow(p, 0., 0.) : 0.; li = uSunCol*vis*ph*1.25*out1 + uFogCol*mix(.02, 1., out1*out1) + uDay*smoothstep(-7., .5, p.z)*(1.-out1);
 if(p.z < 1.) li += textureLod(tGiB, giUv(p), 0.).rgb*.8*(1.-out1);
 } else if(p.z > uDoor.x - uDoor.w*.5){ float n = fb3(p*1.1 + vec3(0., uTime*.05, uTime*.12)); sig = uFogInt*(.45 + 1.1*n); li = textureLod(tGiB, giUv(p), 0.).rgb; }
 else { float n = fb3(p*.9 + vec3(uTime*.04, -uTime*.09, 0.)); sig = uFogCh*(.35 + 1.3*n); li = textureLod(tGiD, (p-uGi2Min)/uGi2Size, 0.).rgb*.8;
 if(uSpillC.x > .001){ vec3 q = uSpillP - p; li += uSpillC*doorVis(uSpillP, p)*.34/(1.+dot(q,q)*.02); } }
 if(uDust.w > .001){ vec3 q = p - uDust.xyz; float g = exp(-dot(q*vec3(.5,.62,1.05), q*vec3(.5,.62,1.05))); sig += uDust.w*g*(.25 + 1.5*fb3(p*2.1 + vec3(0., uTime*.35, uTime*.1))); }
 float k = exp(-sig*dt); S += T*(1.-k)*li; T *= k; if(T < .01) break;
 }
 if(uBeamCol.x > .01 && uCam.z < 8.){ // \uBE5B\uAE30\uB465: \uAE30\uB465\uACFC \uB9CC\uB098\uB294 \uAD6C\uAC04\uB9CC \uCD18\uCD18\uD788
 float R = uOculus.w + .12; vec2 sl = uBeamDir.xz/uBeamDir.y; vec3 oc = vec3(uCam.x - uOculus.x - sl.x*(uCam.y-uOculus.y), 0., uCam.z - uOculus.z - sl.y*(uCam.y-uOculus.y)); vec2 o2 = oc.xz, d2 = rd.xz - sl*rd.y; float A = dot(d2,d2), Bq = dot(o2,d2), Cq = dot(o2,o2) - R*R, D = Bq*Bq - A*Cq;
 if(D > 0.){ float q = sqrt(D), t0 = max((-Bq-q)/A, 0.), t1 = min((-Bq+q)/A, len); if(t1 > t0){ float K = floor(uSteps*.65); float dt = (t1-t0)/K; vec3 acc = vec3(0.);
 for(int k0=0; k0<20; k0++){ float i = float(k0); if(i >= K) break; vec3 p = uCam + rd*(t0 + (i+j)*dt); if(p.z > uDoor.x - uDoor.w) continue; float b = beamMask(p); if(b < .002) continue; b *= beamShadow(p, 0., 0.); float n = fb3(p*vec3(1.3,.7,1.3) + vec3(uTime*.05, -uTime*.16, uTime*.03)); acc += uBeamCol*b*(.25 + 1.7*n*n*1.6); }
 S += acc*dt*uFogCh*phB*.26; } } }
 if(uCam.z > uDoor.x){ // \uD683\uBD88 \uB458\uB808\uC758 \uBE5B\uBB34\uB9AC (\uADE0\uC9C8 \uB9E4\uC9C8 \uD574\uC11D\uD574)
 for(int i=0;i<${St};i++){ if(uTorchC[i].x < .002) continue; vec3 q = uCam - uTorchP[i].xyz; float b = dot(rd,q), c = dot(q,q), s = inversesqrt(max(c - b*b, .012)); float I = s*(atan((len+b)*s) - atan(b*s)); S += uTorchC[i]*I*uFogInt*.42; } }
 gl_FragColor = vec4(min(S, vec3(30.)), T);
}`,Lv=`${en}${Ol} uniform vec2 uRes; uniform float uProjY;
void main(){
 float d0 = textureLod(tDepth, vUv, 0.).x; vec3 P = wpos(vUv, d0); vec2 e = 1./uRes; float z = linz(d0); if(z > 40.){ gl_FragColor = vec4(1.); return; }
 vec3 r = wpos(vUv+vec2(e.x,0.), textureLod(tDepth, vUv+vec2(e.x,0.),0.).x)-P, l = P-wpos(vUv-vec2(e.x,0.), textureLod(tDepth, vUv-vec2(e.x,0.),0.).x);
 vec3 u = wpos(vUv+vec2(0.,e.y), textureLod(tDepth, vUv+vec2(0.,e.y),0.).x)-P, b = P-wpos(vUv-vec2(0.,e.y), textureLod(tDepth, vUv-vec2(0.,e.y),0.).x);
 vec3 N = normalize(cross(dot(r,r)<dot(l,l)?r:l, dot(u,u)<dot(b,b)?u:b)); float R = .55, rs = R*uProjY/z*.5; rs = min(rs, .16); float ang = ign(gl_FragCoord.xy)*6.28318, s = 0.; const int K = 11;
 for(int i=0;i<K;i++){ float a = (float(i)+.5)/float(K), t = ang + float(i)*2.39996*2.; vec2 uv = vUv + vec2(cos(t),sin(t)*uRes.x/uRes.y)*rs*a*vec2(uRes.y/uRes.x,uRes.y/uRes.x); vec3 v = wpos(uv, textureLod(tDepth, uv, 0.).x)-P; float vv = dot(v,v), vn = dot(v,N)-.012-.002*z; float f = max(R*R-vv, 0.); s += f*f*f*max(vn/(vv+.01), 0.)*smoothstep(0.,1.,1.); }
 float ao = max(0., 1. - s*(5./float(K))/(R*R*R*R*R)*1.0); gl_FragColor = vec4(ao, z, 0., 1.);
}`,Nv="uniform sampler2D tA; uniform vec2 uPx; varying vec2 vUv; void main(){ vec2 c = texture2D(tA, vUv).xy; float s = c.x, w = 1.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; vec2 q = texture2D(tA, vUv+vec2(float(x),float(y))*uPx).xy; float k = exp(-abs(q.y-c.y)*9./(1.+c.y*.25)); s += q.x*k; w += k; } gl_FragColor = vec4(s/w, c.y, 0., 1.); }",Fv=`uniform sampler2D tF, tDepth; uniform vec2 uPx, uNF; varying vec2 vUv; float lz(vec2 u){ float d = textureLod(tDepth, u, 0.).x; return uNF.x*uNF.y/(uNF.y - d*(uNF.y-uNF.x)); }
void main(){ float z = lz(vUv); vec4 s = vec4(0.); float w = 0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 u = vUv + vec2(float(x),float(y))*uPx; float k = exp(-float(x*x+y*y)*.22)*exp(-abs(lz(u)-z)*6./(.3+z*.2)); s += textureLod(tF, u, 0.)*k; w += k; } gl_FragColor = s/w; }`,Uv=`${en}${Ol} uniform sampler2D tMain, tFog, tAo; uniform vec2 uHalf; uniform float uAo;
void main(){
 vec4 m = texture2D(tMain, vUv); m.rgb = min(max(m.rgb, 0.), 64.); float d = linz(texture2D(tDepth, vUv).x); vec2 q = vUv*uHalf - .5, i = floor(q), f = q - i; vec4 fog = vec4(0.); float ao = 0., w = 0.;
 for(int k=0;k<4;k++){ vec2 o = vec2(float(k&1), float(k>>1)), uv = (i+o+.5)/uHalf; float b = (o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y) + .02; float dz = linz(textureLod(tDepth, uv, 0.).x); b *= 1./(.02 + abs(dz-d)/(d*.05+.05)); fog += texture2D(tFog, uv)*b; ao += texture2D(tAo, uv).x*b; w += b; }
 fog /= w; ao = mix(1., ao/w, uAo*exp(-lum(m.rgb)*.35)); gl_FragColor = vec4(m.rgb*ao*fog.a + fog.rgb, d);
}`,rf="uniform vec2 uFocus; float coc(float z){ return clamp(abs(z - uFocus.x)/z*uFocus.y, 0., 1.); }",Ov=`${en} uniform sampler2D tSrc; uniform vec2 uPx; uniform float uStep; varying vec2 vUv; ${rf}
void main(){ vec4 c = texture2D(tSrc, vUv); float cs = coc(c.a)*11.; vec3 s = c.rgb; float n = 1., r = .9; float a0 = ign(gl_FragCoord.xy)*6.28318;
 for(int i=0;i<46;i++){ float a = a0 + float(i)*2.39996; vec4 q = textureLod(tSrc, vUv + vec2(cos(a),sin(a))*uPx*r, 0.); float z = coc(q.a)*11.; if(q.a > c.a) z = min(z, cs*2.); float m = smoothstep(r-.6, r+.6, z); vec3 qc = min(q.rgb, vec3(14.)); s += mix(s/n, qc, m); n += 1.; r += uStep/r; if(r > 11.) break; }
 gl_FragColor = vec4(s/n, cs); }`,Bv=`${en} uniform sampler2D tSrc, tBlur, tDepth; uniform mat4 uInvVP, uPrevVP; uniform float uDofOn, uFrame; varying vec2 vUv; ${rf}
vec3 pick(vec2 uv){ vec4 c = texture2D(tSrc, uv); if(uDofOn < .5) return c.rgb; vec4 b = texture2D(tBlur, uv); float k = smoothstep(.06, .24, max(coc(c.a), b.a/11.*.9)); return mix(c.rgb, b.rgb, k); }
void main(){ float d = texture2D(tDepth, vUv).x; vec4 p = uInvVP*vec4(vec3(vUv,d)*2.-1.,1.); vec4 q = uPrevVP*vec4(p.xyz/p.w,1.); vec2 vel = (vUv - (q.xy/q.w*.5+.5)); float l = length(vel); if(l > .05) vel *= .05/l;
 vec3 s = pick(vUv); float n = 1.; if(l > .0006){ float j = fract(ign(gl_FragCoord.xy)+uFrame*.618); for(int i=0;i<8;i++){ float t = (float(i)+j)/8. - .5; s += pick(clamp(vUv + vel*t, .001, .999)); n += 1.; } }
 gl_FragColor = vec4(s/n, 1.); }`,zv=`uniform sampler2D tSrc; uniform vec2 uPx; uniform float uFirst; varying vec2 vUv; float L(vec3 c){ return 1./(1.+max(c.r,max(c.g,c.b))*.25); }
void main(){ vec3 s = vec3(0.); float w = 0.; for(int i=0;i<4;i++){ vec2 o = vec2(float(i&1), float(i>>1))*2.-1.; vec3 c = texture2D(tSrc, vUv+o*uPx).rgb; float k = uFirst > .5 ? L(c) : 1.; s += c*k; w += k; } gl_FragColor = vec4(s/w, 1.); }`,kv="uniform sampler2D tSrc, tHi; uniform vec2 uPx; uniform float uMix; varying vec2 vUv; void main(){ vec3 s = vec3(0.); for(int i=0;i<4;i++) s += texture2D(tSrc, vUv+(vec2(float(i&1), float(i>>1))-.5)*1.34*uPx).rgb; gl_FragColor = vec4(mix(texture2D(tHi, vUv).rgb, s*.25, uMix), 1.); }",Gv=`${en} uniform sampler2D tSrc, tBloom, tGhost; uniform float uExp, uBloom, uVig, uSat, uFade, uGhost, uFrame; uniform vec3 uTint, uLift; uniform vec2 uRes; varying vec2 vUv;
vec3 film(vec3 x){ // ACES \uADFC\uC0AC(Hill)
 const mat3 A = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), B = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 x = A*x; vec3 a = x*(x+.0245786)-.000090537, b = x*(.983729*x+.4329510)+.238081; return clamp(B*(a/b), 0., 1.); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 c = vUv-.5; float r2 = dot(c*vec2(1.,.72), c*vec2(1.,.72)); vec2 ca = c*r2*.011; vec3 x; x.r = texture2D(tSrc, vUv-ca).r; x.g = texture2D(tSrc, vUv).g; x.b = texture2D(tSrc, vUv+ca).b;
 x = mix(x, texture2D(tBloom, vUv).rgb, uBloom); x *= uExp*uTint*mix(1., pow(sat(1.-r2*1.9), 2.), uVig*1.6); x += uLift; x = film(x);
 x = max(mix(vec3(lum(x)), x, uSat), 0.); x = pow(x, vec3(1./2.2)); x = mix(x, x*x*(3.-2.*x), .22);
 float g = h(gl_FragCoord.xy + fract(uFrame*.1379)*vec2(97.,53.)) + h(gl_FragCoord.yx + fract(uFrame*.2371)*vec2(31.,77.)) - 1.; x += g*.018*(1.-.55*lum(x));
 x *= 1.-uFade; if(uGhost > .001){ vec3 o = texture2D(tGhost, vUv).rgb; x = mix(x, max(o, x), uGhost); x = mix(x, o, uGhost*uGhost); } gl_FragColor = vec4(x, 1.); }`,sc=class{constructor(e,t){this.r=e,this.q=t,this.frame=0,this.w=this.h=0,this.bloom=[];let n={uInvVP:je(new rt),uCam:je(new D),uNF:je(new Be),tDepth:je(null)};this.cam=n,this.prevVP=je(new rt),this.uFrame=je(0);let s=(...r)=>Object.fromEntries(r.map(a=>[a,be[a]]));this.fog=sn(Dv,{...n,uSteps:je(t.steps),uTime:be.uTime,uFrame:this.uFrame,uFogExt:ct.fogExt,uFogInt:ct.fogInt,uFogCh:ct.fogCh,uFogCol:ct.fogCol,uDay:ct.daylight,uDust:ct.dust,...s("tNoise3","uSunDir","uSunCol","uSkyCol","uGroundCol","uSunMap","uSunMat","tGobo","uTorchP","uTorchC","uTorchMap","uTorchJit","uDoor","uBeamDir","uBeamCol","uOculus","uCover","uBeamMap","uBeamMat","uSpillP","uSpillC","tGiA","tGiB","uGiMin","uGiSize","tGiD","uGi2Min","uGi2Size")}),this.fog.name="fog",this.fogBlur=sn(Fv,{tF:je(null),tDepth:n.tDepth,uPx:je(new Be),uNF:n.uNF}),this.ao=sn(Lv,{...n,uRes:je(new Be),uProjY:je(1)}),this.aoBlur=sn(Nv,{tA:je(null),uPx:je(new Be)}),this.compose=sn(Uv,{...n,tMain:je(null),tFog:je(null),tAo:je(null),uHalf:je(new Be),uAo:ct.ao}),this.dof=sn(Ov,{uStep:je(1.32),tSrc:je(null),uPx:je(new Be),uFocus:ct.focus}),this.lens=sn(Bv,{...n,tSrc:je(null),tBlur:je(null),uPrevVP:this.prevVP,uFocus:ct.focus,uDofOn:je(0),uFrame:this.uFrame}),this.down=sn(zv,{tSrc:je(null),uPx:je(new Be),uFirst:je(0)}),this.up=sn(kv,{tSrc:je(null),tHi:je(null),uPx:je(new Be),uMix:je(.6)}),this.final=sn(Gv,{tSrc:je(null),tBloom:je(null),tGhost:je(null),uExp:ct.exposure,uBloom:ct.bloom,uVig:ct.vignette,uSat:ct.sat,uFade:ct.fade,uGhost:ct.ghost,uTint:ct.tint,uLift:ct.lift,uRes:je(new Be),uFrame:this.uFrame}),this.mirror=new an,this.reflMat=je(new rt),this.reflTex=je(null),this.ghost=new Ht(1280,720,{depthBuffer:!1,minFilter:Ct,magFilter:Ct}),this.final.uniforms.tGhost.value=this.ghost.texture,this.size(16,9)}get materials(){return[this.fog,this.fogBlur,this.ao,this.aoBlur,this.compose,this.dof,this.lens,this.down,this.up,this.final]}size(e,t,n=this.q){if(e=Math.max(16,Math.round(e)),t=Math.max(9,Math.round(t)),this.fog.uniforms.uSteps.value=n.steps,e===this.w&&t===this.h&&n===this.q)return;this.w=e,this.h=t,this.q=n,this.free();let s=Math.ceil(e/2),r=Math.ceil(t/2);this.main=jn(e,t,{depthBuffer:!0,samples:n.msaa}),this.main.depthTexture=new Pn(e,t,Dn),this.main.depthTexture.minFilter=this.main.depthTexture.magFilter=Rt,this.rFog=jn(s,r),this.rFog2=jn(s,r),this.rAo=jn(s,r),this.rAo2=jn(s,r),this.rA=jn(e,t),this.rB=jn(e,t),this.rHalf=jn(s,r),this.bloom=[];let a=s,o=r;for(let l=0;l<6&&o>4;l++)this.bloom.push([jn(a,o),jn(a,o)]),a=Math.ceil(a/2),o=Math.ceil(o/2);let c=n.reflect||.02;this.refl=jn(Math.ceil(e*c),Math.ceil(t*c),{depthBuffer:!0,generateMipmaps:!0,minFilter:Kn}),this.reflTex.value=this.refl.texture}free(){for(let e of[this.main,this.rFog,this.rFog2,this.rAo,this.rAo2,this.rA,this.rB,this.rHalf,this.refl,...this.bloom.flat()])e?.dispose()}reflect(e,t,n,s){let r=this.r,a=this.mirror,o=new D(0,1,0),c=t.position;a.copy(t,!1),a.position.set(c.x,2*n-c.y,c.z);let l=new D(0,0,-1).applyQuaternion(t.quaternion).add(c);l.y=2*n-l.y;let h=new D(0,1,0).applyQuaternion(t.quaternion);h.y*=-1,h.multiplyScalar(-1),a.up.copy(h),a.lookAt(l),a.updateMatrixWorld(),a.projectionMatrix.copy(t.projectionMatrix),this.reflMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(a.projectionMatrix).multiply(a.matrixWorldInverse);let u=new Cn().setFromNormalAndCoplanarPoint(o,new D(0,n,0)).applyMatrix4(a.matrixWorldInverse),f=new mt(u.normal.x,u.normal.y,u.normal.z,u.constant),d=a.projectionMatrix.elements,v=new mt((Math.sign(f.x)+d[8])/d[0],(Math.sign(f.y)+d[9])/d[5],-1,(1+d[10])/d[14]);f.multiplyScalar(2/f.dot(v)),d[2]=f.x,d[6]=f.y,d[10]=f.z+1-5e-4,d[14]=f.w,a.projectionMatrixInverse.copy(a.projectionMatrix).invert();for(let _ of s)_.visible=!1;r.setRenderTarget(this.refl),r.clear(),r.render(e,a);for(let _ of s)_.visible=!0}render(e,t,n,s=null){let r=this.r,{cam:a,w:o,h:c}=this;this.frame++,this.uFrame.value=this.frame%64,r.setRenderTarget(this.main),r.clear(),r.render(e,t),a.tDepth.value=this.main.depthTexture,a.uCam.value.copy(t.position),a.uNF.value.set(t.near,t.far),a.uInvVP.value.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse).invert(),this.prevVP.value.copy(n),hn(r,this.rFog,this.fog),this.fogBlur.uniforms.tF.value=this.rFog.texture,this.fogBlur.uniforms.uPx.value.set(1/this.rFog.width,1/this.rFog.height),hn(r,this.rFog2,this.fogBlur),ct.ao.value=this.q.ao?1:0,this.q.ao&&(this.ao.uniforms.uRes.value.set(this.rAo.width,this.rAo.height),this.ao.uniforms.uProjY.value=t.projectionMatrix.elements[5],hn(r,this.rAo,this.ao),this.aoBlur.uniforms.tA.value=this.rAo.texture,this.aoBlur.uniforms.uPx.value.set(1/this.rAo.width,1/this.rAo.height),hn(r,this.rAo2,this.aoBlur));let l=this.compose.uniforms;l.tMain.value=this.main.texture,l.tFog.value=this.rFog2.texture,l.tAo.value=this.rAo2.texture,l.uHalf.value.set(this.rFog.width,this.rFog.height),hn(r,this.rA,this.compose);let h=this.q.dof>0&&ct.focus.value.y>.062;if(h){let b=this.dof.uniforms;b.tSrc.value=this.rA.texture,b.uPx.value.set(1/this.rHalf.width,1/this.rHalf.height),b.uStep.value=this.q.dof,hn(r,this.rHalf,this.dof)}let u=this.lens.uniforms;u.tSrc.value=this.rA.texture,u.tBlur.value=this.rHalf.texture,u.uDofOn.value=h?1:0,hn(r,this.rB,this.lens);let f=this.bloom,d=this.down.uniforms,v=this.up.uniforms,_=this.rB;for(let b=0;b<f.length;b++)d.tSrc.value=_.texture,d.uPx.value.set(1/_.width,1/_.height),d.uFirst.value=b===0?1:0,hn(r,f[b][0],this.down),_=f[b][0];let g=f[f.length-1][0];for(let b=f.length-2;b>=0;b--)v.tSrc.value=g.texture,v.tHi.value=f[b][0].texture,v.uPx.value.set(1/g.width,1/g.height),v.uMix.value=.62,hn(r,f[b][1],this.up),g=f[b][1];let m=this.final.uniforms;m.tSrc.value=this.rB.texture,m.tBloom.value=g.texture,m.uRes.value.set(o,c),hn(r,s,this.final)}capture(){let e=ct.ghost.value,t=this.final.uniforms;ct.ghost.value=0,t.tGhost.value=null,hn(this.r,this.ghost,this.final),t.tGhost.value=this.ghost.texture,ct.ghost.value=e}};var ps=class{constructor(e,t=32768){this.a=new e(t),this.n=0}need(e){if(this.n+e>this.a.length){let t=new this.a.constructor(Math.max(this.a.length*2,this.n+e));t.set(this.a),this.a=t}}cut(){return this.a.slice(0,this.n)}},Bl=(i,e,t,n)=>{let s=n?[-i,-i+e*.45,-i+e]:[-i,-i+e],r=2*(i-e),a=Math.max(1,Math.round(r/t));for(let o=1;o<a;o++)s.push(-i+e+r*o/a);return n?s.push(i-e,i-e*.45,i):s.push(i-e,i),s},Dt=class{constructor(){this.P=new ps(Float32Array),this.N=new ps(Float32Array),this.A=new ps(Uint8Array),this.UV=new ps(Float32Array),this.I=new ps(Uint32Array)}get count(){return this.P.n/3}vert(e,t,n,s,r,a,o=1,c=.5,l=0,h=0,u=0,f=0){let{P:d,N:v,A:_,UV:g}=this;return d.need(3),v.need(3),_.need(4),g.need(2),d.a[d.n++]=e,d.a[d.n++]=t,d.a[d.n++]=n,v.a[v.n++]=s,v.a[v.n++]=r,v.a[v.n++]=a,_.a[_.n++]=It(o)*255,_.a[_.n++]=It(c)*255,_.a[_.n++]=It(l)*255,_.a[_.n++]=It(h)*255,g.a[g.n++]=u,g.a[g.n++]=f,d.n/3-1}tri(e,t,n){let s=this.I;s.need(3),s.a[s.n++]=e,s.a[s.n++]=t,s.a[s.n++]=n}block(e,t,n,s,r,a,o={}){let c=s/2,l=r/2,h=a/2,u=Math.min(o.r??.035,c*.49,l*.49,h*.49),f=o.seg??.32,d=o.fine??!0,v=o.rnd??.5,_=o.amp??.012,g=o.chip??.05,m=o.skip??0,b=o.moss??0,M=o.front,x=o.basis,[w,y,p]=x||[[1,0,0],[0,1,0],[0,0,1]],S=o.yaw??0,R=o.pitch??0,E=o.roll??0,I=Math.cos(S),F=Math.sin(S),P=Math.cos(R),L=Math.sin(R),z=Math.cos(E),V=Math.sin(E),k=[c,l,h],K=[Bl(c,u,f,d),Bl(l,u,f,d),Bl(h,u,f,d)],H=M?Math.abs(M[0])*c+Math.abs(M[1])*l+Math.abs(M[2])*h:0;for(let Y=0;Y<6;Y++){if(m&1<<Y)continue;let fe=Y>>1,Me=Y&1?1:-1,Ye=(fe+1)%3,Z=(fe+2)%3,ne=K[Ye],se=K[Z],Pe=this.count,he=[0,0,0];for(let nt=0;nt<se.length;nt++)for(let Le=0;Le<ne.length;Le++){he[fe]=Me*k[fe],he[Ye]=ne[Le],he[Z]=se[nt];let He=It(he[0],-c+u,c-u),dt=It(he[1],-l+u,l-u),le=It(he[2],-h+u,h-u),Ae=he[0]-He,B=he[1]-dt,q=he[2]-le,J=Math.hypot(Ae,B,q)||1;Ae/=J,B/=J,q/=J;let ue=He+Ae*u,_e=dt+B*u,Ie=le+q*u,Ge=It((1-Math.max(Math.abs(Ae),Math.abs(B),Math.abs(q)))/.29),Re=ue+e*3.1+v*37,N=_e+t*2.7+v*11,Ne=Ie+n*3.3,st=_t(Re*2.6,N*2.6,Ne*2.6)*_+_t(Re*7,N*7,Ne*7)*_*.35,at=Ge*g*Math.max(0,_t(Re*3.7+9,N*3.7,Ne*3.7)-.05),ae=.09,ot=_t((Re+ae)*2.6,N*2.6,Ne*2.6)*_-_t(Re*2.6,N*2.6,Ne*2.6)*_,Fe=_t(Re*2.6,(N+ae)*2.6,Ne*2.6)*_-_t(Re*2.6,N*2.6,Ne*2.6)*_,Ve=_t(Re*2.6,N*2.6,(Ne+ae)*2.6)*_-_t(Re*2.6,N*2.6,Ne*2.6)*_;ue+=Ae*(st-at),_e+=B*(st-at),Ie+=q*(st-at),Ae-=ot/ae,B-=Fe/ae,q-=Ve/ae;let C=1;if(M){let de=H-(ue*M[0]+_e*M[1]+Ie*M[2]);C=It(Math.exp(-Math.max(0,de-u*.35)*9))}let A=(de,ge,ee)=>{let $=de*z-ge*V,pe=de*V+ge*z,Ee=ee,U=pe*P-Ee*L;Ee=pe*L+Ee*P,pe=U;let Q=$*I+Ee*F;return Ee=-$*F+Ee*I,$=Q,[$*w[0]+pe*y[0]+Ee*p[0],$*w[1]+pe*y[1]+Ee*p[1],$*w[2]+pe*y[2]+Ee*p[2]]},G=A(ue,_e,Ie),ie=A(Ae,B,q),te=Math.hypot(...ie);this.vert(e+G[0],t+G[1],n+G[2],ie[0]/te,ie[1]/te,ie[2]/te,C,.5+.4*Ge,v,b)}let De=ne.length;for(let nt=0;nt<se.length-1;nt++)for(let Le=0;Le<De-1;Le++){let He=Pe+nt*De+Le;Me>0?(this.tri(He,He+1,He+De+1),this.tri(He,He+De+1,He+De)):(this.tri(He,He+De+1,He+1),this.tri(He,He+De,He+De+1))}}return this}tube(e,{sides:t=8,rnd:n=.5,lump:s=.12,lobes:r=0,uvU:a=1,uvV:o=.5,ao:c=null,cap:l=!1,flat:h=1,curv:u=.5}={}){let f=e.length,d=new D,v=new D,_=new D,g=new D,m=new D,b=0,M=this.count;for(let w=0;w<f;w++){let y=e[Math.max(0,w-1)],p=e[Math.min(f-1,w+1)],S=e[w];if(d.set(p[0]-y[0],p[1]-y[1],p[2]-y[2]).normalize(),w===0)v.set(Math.abs(d.y)<.9?0:1,Math.abs(d.y)<.9?1:0,0).cross(d).normalize();else{m.crossVectors(g,d);let E=m.length();E>1e-6&&(m.divideScalar(E),v.applyAxisAngle(m,Math.asin(It(E,-1,1)))),v.addScaledVector(d,-v.dot(d)).normalize()}_.crossVectors(d,v),g.copy(d),w&&(b+=Math.hypot(S[0]-e[w-1][0],S[1]-e[w-1][1],S[2]-e[w-1][2]));let R=(p[3]-y[3])/(Math.hypot(p[0]-y[0],p[1]-y[1],p[2]-y[2])||1);for(let E=0;E<=t;E++){let I=E/t*yt,F=Math.cos(I),P=Math.sin(I),L=S[3]*(1+s*_t(F*1.1+n*50,P*1.1,b*(.6/Math.max(S[3],.04))+n*9));r&&(L*=1+.16*Math.cos(I*r+n*9+b*.5));let z=v.x*F+_.x*P*h,V=v.y*F+_.y*P*h,k=v.z*F+_.z*P*h,K=z-d.x*R,H=V-d.y*R,Y=k-d.z*R,fe=Math.hypot(K,H,Y)||1;this.vert(S[0]+z*L,S[1]+V*L,S[2]+k*L,K/fe,H/fe,Y/fe,c?c(w/(f-1),S):1,u,n,0,E/t*a,b*o)}}let x=t+1;for(let w=0;w<f-1;w++)for(let y=0;y<t;y++){let p=M+w*x+y;this.tri(p,p+1,p+x+1),this.tri(p,p+x+1,p+x)}if(l){let w=e[f-1],y=this.vert(w[0],w[1],w[2],d.x,d.y,d.z,1,.5,n);for(let p=0;p<t;p++)this.tri(M+(f-1)*x+p,M+(f-1)*x+p+1,y)}return this}sheet(e,t,n,s=()=>[1,.5,.5,0],r=!1){let a=this.count,o=[];for(let h=0;h<=t;h++)for(let u=0;u<=e;u++)o.push(n(u/e,h/t));let c=(h,u)=>o[It(u,0,t)*(e+1)+It(h,0,e)],l=r?-1:1;for(let h=0;h<=t;h++)for(let u=0;u<=e;u++){let f=c(u-1,h),d=c(u+1,h),v=c(u,h-1),_=c(u,h+1),g=d[0]-f[0],m=d[1]-f[1],b=d[2]-f[2],M=_[0]-v[0],x=_[1]-v[1],w=_[2]-v[2],y=m*w-b*x,p=b*M-g*w,S=g*x-m*M,R=(Math.hypot(y,p,S)||1)*l,E=c(u,h),I=s(u/e,h/t,E);this.vert(E[0],E[1],E[2],y/R,p/R,S/R,I[0],I[1],I[2],I[3],u/e,h/t)}for(let h=0;h<t;h++)for(let u=0;u<e;u++){let f=a+h*(e+1)+u,d=e+1;r?(this.tri(f,f+d+1,f+1),this.tri(f,f+d,f+d+1)):(this.tri(f,f+1,f+d+1),this.tri(f,f+d+1,f+d))}return this}geometry({uv:e=!1}={}){let t=new zt;return t.setAttribute("position",new At(this.P.cut(),3)),t.setAttribute("normal",new At(this.N.cut(),3)),t.setAttribute("aAux",new At(this.A.cut(),4,!0)),e&&t.setAttribute("uv",new At(this.UV.cut(),2)),t.setIndex(new At(this.I.cut(),1)),t.computeBoundingSphere(),t}};function _n(i,e=8){let t=[],n=i.length;for(let s=0;s<n-1;s++){let r=i[Math.max(0,s-1)],a=i[s],o=i[s+1],c=i[Math.min(n-1,s+2)];for(let l=0;l<e;l++){let h=l/e,u=h*h,f=u*h;t.push([0,1,2,3].map(d=>.5*(2*a[d]+(o[d]-r[d])*h+(2*r[d]-5*a[d]+4*o[d]-c[d])*u+(3*a[d]-r[d]-3*o[d]+c[d])*f))),t[t.length-1][3]<.002&&(t[t.length-1][3]=.002)}}return t.push(i[n-1].slice()),t}var Lt=re.ch,xn=re.isl,rn=re.floorY,zl=[[4.35,.17],[3.5,.42],[2.7,.68],[1.9,.95]],af={r:.82,y:1.5},er={w:1.18,y:.085},Vv=(()=>{let i=Ut(611),e=[],t=(n,s,r,a=.56)=>e.push([Math.sin(n)*s,Math.cos(n)*s,r,a]);for(let[n,s,r]of[[.62,4.5,.92],[.95,3.75,1.42],[1.5,3.5,1.62],[2.1,3.5,1.5],[2.75,3.7,1.3],[.72,2.75,1.5],[.36,5.75,.44],[1.15,5.3,1.05]])t(n+(i()-.5)*.08,s,r+(i()-.5)*.12),t(-n+(i()-.5)*.08,s+.1,r+.06+(i()-.5)*.12);return t(.78,1.72,1.34,.62),t(-.82,1.7,1.4,.62),t(1.35,1.75,1.46,.6),t(-1.4,1.75,1.42,.6),t(2.3,1.9,1.5),t(-2.3,1.9,1.5),e})(),Hv=i=>{let e=-.35;for(let[t,n]of zl)i<t&&(e=n);return e};function zn(i,e){let t=-3;for(let[r,a,o,c]of Vv){let l=Math.sqrt((i-r)**2+(e-a)**2+.05),h=o+.12-c*l*(1+.05*l),u=Math.max(.22-Math.abs(t-h),0)/.22;t=Math.max(t,h)+u*u*.055}let n=Math.abs(i)+(e>1.6?0:(1.6-e)*1.6)+.1*_t(i*2,7,e*1.4),s=We(.98,1.95,n);return t=Ke(-.55,t,s),t+.05*_t(i*2.1,0,e*2.1)+.022*_t(i*5,3,e*5)}var kl=(i,e)=>zn(i,e)-Math.max(Hv(Math.hypot(i,e)),-.03);function of(){let i=Ut(9021),e=new Dt,t=new Dt,n=new Dt,s=new Dt,r=[],a=M=>(i()-.5)*2*M,o=(M,x,w,y,p,S,R={})=>{let E=Math.max(6,Math.round(yt*x/S)),I=i()*yt,F=R.out?-1:1;for(let P=0;P<E;P++){let L=I+P/E*yt,z=Math.sin(L),V=Math.cos(L),k=yt*x/E;if(R.test&&!R.test(L,k/x))continue;let K=x+F*(p/2)+a(R.jr??.015),H=R.cz??Lt.z,Y=[-z*F,0,-V*F],fe=[Y[2],0,-Y[0]];M.block(Lt.x+z*K,w+y/2,H+V*K,k*(1+p/x*.5*F),y,p,{basis:[fe,[0,1,0],Y],front:R.front??[0,0,1],rnd:i(),seg:.6,fine:!1,r:.05,chip:.1,amp:.02,roll:a(.006),pitch:a(.008),skip:16,...R})}},c=M=>(M=(M%yt+yt)%yt,M>Math.PI?M-yt:M),l=(re.doorW+.62)/Lt.r,h=M=>(x,w)=>M>re.doorH+.1||Math.abs(c(x))>l+w*.38,u=12,f=10,d=Lt.wallH/f;for(let M=0;M<f;M++)o(e,Lt.r+(M===0?-.12:0),rn+M*d,d,.5,1.05,{test:h(M*d)});for(let M=0;M<u;M++){let x=(M+.5)/u*yt,w=Math.sin(x),y=Math.cos(x),p=[-w,0,-y],S=[p[2],0,-p[0]],R=[S,[0,1,0],p],E=(F,P,L,z)=>e.block(Lt.x+w*(Lt.r-z/2+.1),rn+F+P/2,Lt.z+y*(Lt.r-z/2+.1),L,P,z,{basis:R,front:[0,0,1],rnd:i(),r:.055,seg:.5,fine:!1,chip:.1,skip:16,roll:a(.01)});E(0,.5,1.15,.85);for(let F=0;F<7;F++)E(.5+F*.6,.6,.86,.62);E(4.7,.28,1.1,.8),E(4.98,.3,1.35,1),M!==0&&u-1;let I=(M+1)/u*yt;Math.abs(c(I))>.3&&r.push({c:I,y:rn+2.35,w:1.9,h:2.25,k:M},{c:I,y:rn+4,w:2.9,h:.72,band:!0,k:M})}o(e,Lt.r-.2,rn+Lt.wallH,.34,.8,1.2,{});let v=12,_=Lt.wallH+.34,g=(Lt.top-_)/v,m=M=>Lt.oculus+(Lt.r-.35-Lt.oculus)*Math.pow(1-Math.pow(M/v,1.75),.62);for(let M=0;M<v;M++)o(e,m(M+.85),rn+_+M*g,g,Math.max(.75,m(M)-m(M+.85)+.35),1.1,{r:.06,front:[0,-.5,.85],skip:0,seg:.8});for(let M=0;M<3;M++)o(e,Lt.oculus+.02*M,rn+Lt.top+M*.42,.42,.7,.9,{r:.06,skip:0});for(let M=7.6,x=0;x<3;x++,M+=.85)o(t,M,rn-.14,.21,.85,1.15,{front:[0,1,0],skip:4,seg:.34,r:.04,jr:0,amp:.016});for(let M=Lt.z+Lt.r+.3;M>xn.z+zl[0][0]-.2;M-=.86)for(let x of[-1,1])t.block(x*er.w/2+a(.01),rn+er.y-.3+a(.01),M-.43,er.w,.6,.86,{front:[0,1,0],skip:4,rnd:i(),r:.045,seg:.2,chip:.1,amp:.016,pitch:a(.008),roll:a(.008)});let b=-.45;for(let[M,x]of zl)o(t,M,rn+b,x-b,1.05,.95,{out:!0,cz:xn.z,front:[0,.7,.7],skip:4,seg:.26,fine:!0,r:.05,chip:.12,jr:.012}),b=x-.3;n.block(xn.x,rn+.95+.08,xn.z,1.9,.16,1.5,{rnd:.4,r:.05,seg:.2,chip:.1}),n.block(xn.x,rn+.95+.28,xn.z,1.5,.28,1.1,{rnd:.6,r:.03,seg:.2,chip:.06}),n.block(xn.x,rn+.95+.485,xn.z,1.86,.13,1.42,{rnd:.2,r:.04,seg:.2,chip:.08}),n.block(xn.x,rn+1.5+.8,xn.z-.62,.9,1.7,.3,{rnd:.5,r:.05,seg:.25,chip:.1}),r.push({flat:[xn.x,rn+.95+.285,xn.z+.552],w:1.44,h:.24,band:!0,k:1});for(let M=0;M<46;M++){let x=i()*yt,w=i()<.3,y=Lt.x+Math.sin(x)*(Lt.oculus-.02),p=Lt.z+Math.cos(x)*(Lt.oculus-.02),S=rn+Lt.top+.5,R=[],E=8,I=w?2.2+i()*2.6:.6+i()*1.9,F=w?.045:.016,P=i()*6;for(let L=0;L<=E;L++){let z=L/E;R.push([y,S,p,F*(1-.85*z)]),P+=a(1),y+=Math.cos(P)*.06-Math.sin(x)*.02*(1-z),p+=Math.sin(P)*.06-Math.cos(x)*.02*(1-z),S-=(I+.5)/E}s.tube(_n(R,4),{sides:w?7:5,rnd:i(),lump:.2,uvU:.25,uvV:.9})}for(let M=0;M<16;M++){let x=i()*yt,w=[],y=12,p=.25+i()*.55;for(let S=0;S<=y;S++){let R=S/y,E=v*(1-R*(1-p*.2))*(1-R*p),I=m(Math.max(0,E-.2))-.06;w.push([Lt.x+Math.sin(x)*I,rn+_+E*g-.05,Lt.z+Math.cos(x)*I,Ke(.1,.02,R)*(.7+i()*.5)]),x+=a(.07)}s.tube(_n(w,5),{sides:8,rnd:i(),lump:.25,lobes:2,uvU:.75,uvV:.9})}return{wall:e.geometry(),floor:t.geometry(),altar:n.geometry(),root:s.geometry({uv:!0}),panels:r}}function cf(){let i=new Dt,e=150,t=7.2;return i.sheet(e,e,(n,s)=>{let r=(n-.5)*2*t,a=(s-.5)*2*t;return[xn.x+r,rn+Math.max(zn(r,a),-.5),xn.z+a]},(n,s,r)=>{let a=r[0]-xn.x,o=r[2]-xn.z;return[We(-.02,.2,kl(a,o))*.6+.4,.5,.5,0]},!0),i.geometry({uv:!0})}var Nt=re.floorY,un=re.halfW;function Ai(i,e,t,n,s,r){let a=t,o=Math.sign(n-t)||1,l=Math.abs(n-t);for(;l>.001;){let h=s*(.72+e()*.56);l-h<s*.45&&(h=l),r(a+o*h*.5,h),a+=o*h,l-=h}}function lf(){let i=Ut(4127),e=new Dt,t=new Dt,n=new Dt,s=[],r=re.corrZ0,a=re.corrZ1,o=.38,c=.64,l=()=>i(),h=x=>(i()-.5)*2*x;for(let x of[-1,1]){let w=[-x,0,0],y=x<0?1:2,p=(P,L,z,V,k,K,H={})=>e.block(x*(P+V/2)+h(.006),L+k/2,z,V,k,K,{front:w,skip:y,rnd:l(),r:.032,roll:h(.006),yaw:h(.008),amp:.014,...H}),S=P=>re.nicheZ.some(L=>Math.abs(P-L)<c),R=P=>re.torchZ.some(L=>Math.abs(P-L)<o),E=[r,a];for(let P of re.nicheZ)E.push(P-c,P+c);for(let P of re.torchZ)E.push(P-o,P+o);E.sort((P,L)=>L-P);for(let P=0;P<E.length-1;P++){let L=E[P],z=E[P+1],V=(L+z)/2,k=L-z;if(!(k<.02))if(S(V)){p(un-.05,Nt,V,.95,.3,k,{r:.045,seg:.25});for(let K=.3,H=0;H<5;H++,K+=.5){let Y=Ke(-.2,.2,i());p(un+.78,Nt+K,V+(Y+k/2)/2,.3,.48,k/2-Y,{seg:.5,fine:!1}),p(un+.78,Nt+K,V+(Y-k/2)/2,.3,.48,k/2+Y,{seg:.5,fine:!1})}for(let K of[-1,1])for(let H=.38,Y=0;Y<4;Y++,H+=.6)e.block(x*(un+.4),Nt+H+.3,V+K*(k/2+.1),.86,.6,.2,{front:[0,0,-K],rnd:l(),seg:.45,fine:!1});e.block(x*(un+.35),Nt+2.86,V,.95,.22,k+.3,{front:[0,-1,0],rnd:l(),seg:.5})}else if(R(V)){for(let K=0,H=0;H<6;H++,K+=.44)p(un-.22-(H===0?.05:0),Nt+K,V,.62,.44,k+(H===0?.08:0),{r:.04,seg:.22,chip:.07});p(un-.3,Nt+2.6,V,.7,.2,k+.16,{r:.045,seg:.25})}else{Ai(e,i,L,z,.7,(H,Y)=>p(un-.07,Nt,H,.5,.42,Y));let K=.055;s.push({p:[x*(un+.02),Nt+.42+.815,V],s:x,w:k-K*2,h:1.63-K*2,k:s.length});for(let[H,Y]of[[.42,K],[2.05-K,K]])p(un-.012,Nt+H,V,.3,Y,k,{r:.014,seg:.3,chip:.02,amp:.006});for(let H of[-1,1])p(un-.012,Nt+.42+K,V+H*(k/2-K/2),.3,1.63-K*2,K,{r:.014,seg:.3,chip:.02,amp:.006});s.push({p:[x*(un+0),Nt+2.05+.27,V],s:x,w:k,h:.54,band:!0,k:s.length}),p(un-.02,Nt+2.59,V,.5,.21,k,{seg:.35})}}Ai(e,i,r,a,.85,(P,L)=>p(un-.17,Nt+2.8,P,.7,.2,L,{r:.04}));let I=5,F=.36;for(let P=0;P<I;P++){let L=un-.14-.235*(P+.55),z=Nt+3+P*F;Ai(e,i,r,a,.8,(V,k)=>p(L,z,V,.66,F,k,{r:.045,seg:.5,chip:.08,yaw:h(.014),fine:P<2}));for(let V of re.torchZ)p(L-.15,z+.01,V,.5,F-.02,.5,{r:.05,seg:.3,chip:.08,fine:P<2})}for(let P=Nt,L=0;L<10;L++,P+=.46)Ai(e,i,-.35,r,.9,(z,V)=>p(Ke(1.22,1.5,We(-.6,-4.4,z))+h(.02),P,z,.6,.46,V,{r:.05,chip:.1,amp:.022,moss:.25*We(-4,-.5,z)}));for(let P=Nt+3,L=0;L<4;L++,P+=.46)e.block(x*1.25,P+.23,r+.15,1.2,.46,.3,{rnd:l(),fine:!1,seg:.6})}let u=(x,w,y,p,S,R,E)=>e.block(x,w,y,p,S,R,{rnd:l(),...E});Ai(e,i,r+.3,a,.75,(x,w)=>u(h(.02),Nt+4.9,x,1.3,.3,w,{front:[0,-1,0],roll:h(.02),r:.05})),Ai(e,i,-.3,r-.1,.62,(x,w)=>u(h(.03),2.42+.17+h(.03),x,3.3,.4,w,{front:[0,-1,0],roll:h(.02),r:.06,chip:.12,amp:.025,moss:.3}));let f=re.slabZ,d=a-.001;for(let x of[-1,1])for(let w=0,y=0;y<6;y++,w+=re.doorH/6)u(x*(re.doorW+.27),Nt+w+re.doorH/12,(d+f-0)/2+.03,.54,re.doorH/6,d-f+.06,{front:[0,0,1],r:.045,seg:.25,chip:.08}),u(x*(re.doorW+.3),Nt+w+re.doorH/12,f-re.slabT-.35,.6,re.doorH/6,.7,{front:[-x,0,0],r:.045,seg:.3}),u(x*(re.doorW+.34),Nt+w+re.doorH/12,f-re.slabT/2,.5,re.doorH/6,re.slabT,{front:[-x,0,0],fine:!1});let v=Nt+re.doorH;u(0,v+.2,(d+f)/2+.06,3.1,.4,d-f+.12,{front:[0,0,1],r:.06,seg:.25,chip:.1}),u(0,v+.25,f-re.slabT-.35,3.1,.5,.7,{front:[0,-1,0],r:.06,seg:.3});for(let x=0;x<4;x++)for(let w of[-1,1])u(w*.78,v+.4+.24+x*.48,(d+f)/2-.02,1.56,.48,d-f,{front:[0,0,1],fine:!1,seg:.4});s.push({p:[0,v+.4+.5,d+.045],s:0,w:.92,h:.98,k:2},{p:[-.86,v+.62,d+.045],s:0,w:.72,h:.4,band:!0,k:1},{p:[.86,v+.62,d+.045],s:0,w:.72,h:.4,band:!0,k:2});let _=(x,w,y,p,S,R={})=>t.block(x,Nt-.11+S+h(.016),w,y,.22,p,{front:[0,1,0],skip:4,rnd:l(),r:.032,seg:.16,amp:.02,chip:.06,pitch:h(.016),roll:h(.016),...R}),g=[-1.56,-.56,.48,1.56];for(let x=0;x<3;x++)Ai(t,i,r,a-.1,.92,(w,y)=>_((g[x]+g[x+1])/2,w,g[x+1]-g[x],y,.006+.018*_t(x*1.7,0,w*.42)));Ai(t,i,a-.1,-26.75,.75,(x,w)=>{for(let y of[-1,1])_(y*.6,x,1.2,w,.012)});let m=9,b=(re.stairZ0-re.stairZ1)/m;for(let x=0;x<m;x++){let w=re.stairZ0-b*(x+.5),y=-((x+1)*-Nt)/(m+0),p=h(.5);for(let S of[-1,1]){let R=S<0?-1.62:p,E=S<0?p:1.62;t.block((R+E)/2,y-.2+(x===m-1,0),w-.03,E-R,.4,b+.1,{front:[0,.8,.6],skip:20,rnd:l(),r:.05,seg:.16,amp:.02,chip:.14,moss:.35*We(-4,-1,w),pitch:h(.01),roll:h(.012)})}}Ai(t,i,1.9,re.stairZ0,.8,(x,w)=>{for(let y of[-1,1])t.block(y*.78,-.13+h(.015),x,1.56,.26,w,{front:[0,1,0],skip:4,rnd:l(),r:.045,seg:.16,amp:.02,chip:.1,moss:.3,pitch:h(.014),roll:h(.014)})});for(let x=0;x<70;x++){let w=i()<.5?-1:1,y=Ke(-5.2,-24.6,i()),p=.03+i()*i()*.13;t.block(w*Ke(.95,1.42,Math.sqrt(i())),Nt+p*.25,y,p*(1+i()),p*(.7+i()*.5),p*(1+i()),{rnd:l(),r:p*.3,seg:1,fine:!1,chip:.3*p,amp:p*.16,yaw:i()*6,pitch:h(.5),roll:h(.5)})}let M=(x,w,y,p,S,R,E,I=7)=>{let F=[],P=x,L=w,z=y,V=i()*6;for(let k=0;k<=I;k++){let K=k/I;F.push([P,L,z,E*(1-K*.86)]),V+=h(1.2),P+=p/I+Math.cos(V)*.045,z+=S/I+Math.sin(V)*.06,L-=R/I*(.7+i()*.6)}n.tube(_n(F,4),{sides:E>.03?7:5,rnd:l(),lump:.22,uvU:Math.max(1,Math.round(E*24))*.25,uvV:.9})};for(let x=0;x<26;x++){let w=i()<.5?-1:1,y=Ke(-.2,-4.6,i());M(w*Ke(.9,1.3,i()),2.45,y,w*.18,h(.3),.5+i()*2.4,.012+i()*i()*.045)}for(let x=0;x<34;x++){let w=Ke(-5.5,-24,i()),y=i()<.5?-1:1,p=Math.floor(i()*4);M(y*(un-.2-.235*p-.05),Nt+3.05+p*.36,w,-y*.06,h(.25),.35+i()*1.25,.006+i()*i()*.02,6)}for(let[x,w]of[[1,-5.9],[-1,-11.35],[1,-16.3],[-1,-20.9]])for(let y=0;y<5;y++){let p=[],S=w+h(.5),R=Nt+3.4,E=i()<.5?-1:1;for(let I=0;I<=8;I++){let F=I/8;p.push([x*(un-Ke(.34,.02,We(0,.28,F))-.02-i()*.03),R,S,Ke(.05,.012,F)*(.6+i()*.6)]),R-=.36+i()*.07,S+=E*.07*(1+F*2)*i()+h(.06)}n.tube(_n(p,5),{sides:7,rnd:l(),lump:.25,uvU:.5,uvV:.9})}return{wall:e.geometry(),floor:t.geometry(),root:n.geometry({uv:!0}),panels:s}}function hf(){let i=new Dt,e=3.1;return i.block(0,e/2,0,re.doorW*2-.05,e,re.slabT-.06,{front:null,rnd:.37,r:.055,seg:.14,amp:.02,chip:.16}),i.geometry()}var qr={value:Array.from({length:St},(i,e)=>new mt(0,0,0,e*.618%1))},Xr=(i,e)=>{let t=new Vt(1,1),n=new Gi;n.index=t.index,n.setAttribute("position",t.attributes.position),n.setAttribute("uv",t.attributes.uv),n.instanceCount=i;for(let[s,[r,a]]of Object.entries(e))n.setAttribute(s,new Wt(r,a));return n};function uf(){let i=Xr(St,{aId:[new Float32Array(St).map((n,s)=>s),1]}),e=new gt({name:"flame",transparent:!0,depthWrite:!1,blending:ai,uniforms:{uTime:be.uTime,uTorchP:be.uTorchP,uFlame:qr,tNoise2:be.tNoise2},vertexShader:`attribute float aId; uniform vec4 uTorchP[${St}], uFlame[${St}]; varying vec2 vUv; varying vec4 vF; varying float vI;
 void main(){ int i = int(aId + .5); vec4 f = uFlame[i]; vF = f; vI = aId; vUv = uv; vec3 c = uTorchP[i].xyz; vec3 v = normalize(vec3(cameraPosition.x - c.x, 0., cameraPosition.z - c.z)); vec3 r = vec3(v.z, 0., -v.x);
 vec2 s = vec2(.66, .92)*(.25 + .75*f.x + .45*f.y)*step(.004, f.x + f.y); vec3 p = c + r*(uv.x-.5)*s.x + vec3(0., (uv.y-.27)*s.y, 0.); p.z += f.z*uv.y*uv.y*.5; p += v*.04;
 gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`,fragmentShader:`${en} uniform float uTime; uniform sampler2D tNoise2; varying vec2 vUv; varying vec4 vF; varying float vI;
 float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return texture2D(tNoise2, (i+f+.5)/256.).x; }
 float fb(vec2 p){ return n(p)*.5+n(p*2.02+7.)*.27+n(p*4.1+3.)*.15+n(p*8.2)*.08; }
 void main(){ vec2 u = vec2(vUv.x-.5, vUv.y); float t = uTime*1.0 + vF.w*40.; float y = u.y; vec2 o = vec2(vI*17.3, vF.w*31.);
 float sway = (fb(vec2(y*1.7 - t*1.5, t*.55) + o) - .5)*.62*y; u.x += sway + (fb(vec2(u.x*5., y*3.4 - t*3.1)+o.yx) - .5)*.17*smoothstep(.06,.5,y);
 float w = .285*pow(smoothstep(.02,.2,y), .6)*pow(max(1.-smoothstep(.14,1.04,y), 0.), .78)+.001; float d = abs(u.x)/w;
 float tear = fb(vec2(u.x*7.+o.x, y*4.2 - t*3.6)); float tongues = fb(vec2(u.x*13.-o.y, y*6. - t*5.2));
 float body = smoothstep(1.05, .12, d + (tear-.47)*1.55*smoothstep(.12,.95,y) + (tongues-.5)*.9*smoothstep(.2,1.,y)); body *= smoothstep(.0,.09,y);
 float core = smoothstep(.80,.05, d*1.15 + y*.78 + (tear-.5)*.8); float heat = body*(.35 + .9*core);
 vec3 c = mix(vec3(1.,.105,.008), vec3(1.,.36,.05), smoothstep(.1,.55,heat)); c = mix(c, vec3(1.,.78,.36), smoothstep(.55,1.15,heat));
 float a = body*(1.5 + 8.5*core*core)*(.35+.65*vF.x + 1.1*vF.y); c += vec3(.08,.16,.5)*smoothstep(.14,.03,y)*.12;
 float halo = exp(-dot(vec2(u.x*3.4,(y-.34)*2.6), vec2(u.x*3.4,(y-.34)*2.6))*3.2)*.10; gl_FragColor = vec4(c*a + vec3(1.,.38,.09)*halo*vF.x*smoothstep(.5,.3,abs(vUv.x-.5))*smoothstep(1.,.8,vUv.y)*smoothstep(0.,.1,vUv.y), 1.); }`}),t=new Xe(i,e);return t.frustumCulled=!1,t.renderOrder=20,t}function ff(i){let t=Ut(31),n=St*70,s=new Float32Array(n*4),r=new Float32Array(n*4);for(let l=0;l<n;l++){let h=l%70,u=h<44;s.set([Math.floor(l/70),u?1:0,t(),t()],l*4),r.set([(t()-.5)*2,t(),(t()-.5)*2,t()],l*4)}let a=Xr(n,{aA:[s,4],aB:[r,4]}),o=new gt({name:"sparks",transparent:!0,depthWrite:!1,blending:ai,uniforms:{uTime:be.uTime,uTorchP:be.uTorchP,uFlame:qr,uIgnite:{value:i}},vertexShader:`attribute vec4 aA, aB; uniform float uTime; uniform vec4 uTorchP[${St}], uFlame[${St}]; uniform float uIgnite[${St}]; varying vec2 vUv; varying vec3 vC;
 void main(){ int i = int(aA.x + .5); vec3 o = uTorchP[i].xyz; float side = uTorchP[i].w; vUv = uv; float life, age; vec3 p, vel;
 if(aA.y > .5){ life = .55 + aA.z*1.15; age = uTime - uIgnite[i] - aA.w*.16; vel = vec3(aB.x*1.5 - side*1.1, .7 + aB.y*2.6, aB.z*1.9); p = o + vel*age*(1.-age*.22) + vec3(0., -1.9*age*age, 0.); }
 else { life = 1.1 + aA.z*1.4; age = mod(uTime + aA.w*life, life); vel = vec3(aB.x*.16 - side*.12, .55 + aB.y*.6, aB.z*.18); p = o + vel*age + vec3(sin(age*6.+aB.w*9.)*.05, .1, cos(age*5.+aB.w*7.)*.05)*(1.+age); if(uTime < uIgnite[i]+.3) age = -1.; }
 float k = age/life; float on = step(0., age)*step(k, 1.)*uFlame[i].x; float sz = (.0042 + .0052*aB.w)*(1.-k*.6)*on;
 vec4 c = viewMatrix*vec4(p, 1.); vec3 v2 = (viewMatrix*vec4(vel + vec3(0.,-3.8*max(age,0.)*aA.y,0.), 0.)).xyz; vec2 dir = normalize(v2.xy + 1e-4); vec2 q = (uv-.5); c.xy += (dir*q.y*(1.+length(v2.xy)*2.4*aA.y) + vec2(dir.y,-dir.x)*q.x)*sz*2.;
 vC = mix(vec3(1.,.48,.12)*15., vec3(1.,.14,.02)*3., k)*on; gl_Position = projectionMatrix*c; }`,fragmentShader:"varying vec2 vUv; varying vec3 vC; void main(){ float d = length(vUv-.5)*2.; gl_FragColor = vec4(vC*smoothstep(1.,.2,d), 1.); }"}),c=new Xe(a,o);return c.frustumCulled=!1,c.renderOrder=21,c}function Kr(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,c=new zt;c.morphTargetsRelative=o;let l=0;for(let h=0;h<i.length;++h){let u=i[h],f=0,d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let v in u.attributes){if(!n.has(v))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+v+'" attribute exists among all geometries, or in none of them.'),null;r[v]===void 0&&(r[v]=[]),r[v].push(u.attributes[v]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let v in u.morphAttributes){if(!s.has(v))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[v].length!==i[0].morphAttributes[v].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+v+'" morph attribute.'),null;a[v]===void 0&&(a[v]=[]),a[v].push(u.morphAttributes[v]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let v;if(t)v=u.index.count;else if(u.attributes.position!==void 0)v=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,v,h),l+=v}}if(t){let h=0,u=[];for(let f=0;f<i.length;++f){let d=i[f].index;for(let v=0;v<d.count;++v)u.push(d.getX(v)+h);h+=i[f].attributes.position.count}c.setIndex(u)}for(let h in r){let u=df(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let _=0;_<a[h].length;++_)d.push(a[h][_][f]);let v=df(d);if(!v)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(v)}}}return c}function df(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?ln:h.gpuType;if(s===-1&&(s=u),s!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new At(a,t,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let u=c/t;for(let f=0,d=h.count;f<d;f++)for(let v=0;v<t;v++){let _=h.getComponent(f,v);o.setComponent(f+u,v,_)}}else a.set(h.array,c);c+=h.count*t}return s!==void 0&&(o.gpuType=s),o}var Wv=new Float64Array(1),m1=new Int32Array(Wv.buffer);var Ti=3,mf=i=>`varying vec3 vP; void main(){ mat4 M = modelMatrix;
#ifdef USE_INSTANCING
 M = M*instanceMatrix;
#endif
 vec4 w = M*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; ${i}}`,qv=new gt({name:"shadowDepth",vertexShader:mf(""),fragmentShader:"void main(){ gl_FragColor = vec4(1.); }",side:kt}),pf=new gt({name:"shadowDist",uniforms:{uL:{value:new D}},vertexShader:mf(""),fragmentShader:`uniform vec3 uL; varying vec3 vP; void main(){ gl_FragColor = vec4(length(vP-uL)/${re.torchFar.toFixed(1)}); }`,side:kt}),gf=(i,e)=>{let t=new Ht(i,e,{type:Jt,format:Si,minFilter:Rt,magFilter:Rt});return t.depthTexture=new Pn(i,e,ln),t.depthTexture.compareFunction=Br,t.depthTexture.minFilter=t.depthTexture.magFilter=Ct,t};function Gl(i,e,{dir:t,center:n,w:s,h:r,near:a=1,far:o=60,dist:c=30,size:l}){let h=new ki(-s,s,r,-r,a,o);h.layers.set(Ti),h.position.copy(n).addScaledVector(t,c),h.up.set(0,0,-1),h.lookAt(n),h.updateMatrixWorld();let u=gf(l,Math.round(l*r/s)),f=e.overrideMaterial;return e.overrideMaterial=qv,i.setRenderTarget(u),i.clear(),i.render(e,h),e.overrideMaterial=f,{map:u.depthTexture,matrix:new rt().multiplyMatrices(h.projectionMatrix,h.matrixWorldInverse)}}function vf(i,e,t=1024,n=512){let s=new fs(n,{type:Zt,format:Si,minFilter:Rt,magFilter:Rt,generateMipmaps:!1}),r=new Vi(.03,40,s);r.layers.set(Ti);for(let h of r.children)h.layers.set(Ti);let a=gf(t*4,t*2),o=sn(`uniform samplerCube tCube; uniform float s; varying vec2 vUv; void main(){ vec2 f = vUv*2.-1.; vec3 a = vec3(f, 1.-abs(f.x)-abs(f.y)); if(a.z<0.) a.xy = (1.-abs(a.yx))*vec2(a.x>=0.?1.:-1., a.y>=0.?1.:-1.);
 a = normalize(a); vec3 d = vec3(-s*a.z, a.y, a.x); gl_FragDepth = min(textureLod(tCube, d, 0.).x, 1.); gl_FragColor = vec4(1.); }`,{tCube:{value:s.texture},s:{value:1}},{depthTest:!0,depthWrite:!0,depthFunc:Ns}),c=e.overrideMaterial,l=i.autoClear;for(let h=0;h<St;h++){let u=be.uTorchP.value[h];r.position.set(u.x,u.y,u.z),pf.uniforms.uL.value.set(u.x,u.y,u.z),r.updateMatrixWorld(),e.overrideMaterial=pf,i.autoClear=!0,r.update(i,e),e.overrideMaterial=c,o.uniforms.s.value=u.w,sf.material=o,a.viewport.set((h&3)*t,(h>>2)*t,t,t),a.scissor.copy(a.viewport),a.scissorTest=!0,i.autoClear=!1,i.setRenderTarget(a),i.render(tf,nf)}return i.autoClear=l,i.setRenderTarget(null),s.dispose(),o.dispose(),a.depthTexture}var Vl=re.floorY,gs=re.ch,Xv=`{ vec2 g = vec2(atan(vP.x, vP.z + 39.)*7., vP.y*.9); vec2 d = vec2(texture2D(tNoise2, (g*1.3 + uTime*vec2(.35,.22))/256.).x, texture2D(tNoise2, (g*1.3 - uTime*vec2(.27,.31) + 9.)/256.).y) - .5; g += d*1.5; float a = texture2D(tNoise2, (g*2.1 + uTime*.3)/256.).x, b = texture2D(tNoise2, (g*2.1 - uTime*.26 + 31.)/256.).z; float w = pow(sat(1.-abs(a-b)*1.35), 5.)*smoothstep(8.4, 1.5, vP.y)*smoothstep(-2.2,-.6,vP.y);
 s.emit = s.albedo*vec3(1.,.72,.34)*uBeamCol.x*w*.013*(1. - smoothstep(uOculus.w*1.6, .1, uCover.x)); }`,ui=i=>(i.layers.enable(Ti),i),Ei=i=>(i.updateMatrixWorld(),i.matrixAutoUpdate=!1,i);function ms(i,e,t,n){let s=new Vt(1,1,t,n),r=i.length,a=new Float32Array(r*4),o=new Float32Array(r),c=Ut(5),l=new on(s,e,r),h=new rt,u=new Kt,f=new D(0,1,0),d=new D,v=new D;return i.forEach((_,g)=>{if(_.c!==void 0){let m=gs.r-.03;d.set(gs.x+Math.sin(_.c)*m,_.y,gs.z+Math.cos(_.c)*m),u.setFromAxisAngle(f,_.c+Math.PI)}else _.flat?(d.set(..._.flat),u.identity()):(d.set(..._.p),u.setFromAxisAngle(f,_.s?-_.s*Math.PI/2:0));if(v.set(_.w,_.h,1),l.setMatrixAt(g,h.compose(d,u,v)),o[g]=c(),_.band){let m=_.w/_.h*.25*.94;a.set([_.k*.37%1,.5+.25*(_.k&1),m,.25],g*4)}else a.set([(_.k&3)*.25+.003,.002,.244,.496],g*4)}),s.setAttribute("aWin",new Wt(a,4)),s.setAttribute("aRnd",new Wt(o,1)),l.frustumCulled=!1,l}function xf(i,e){return new gt({name:e,transparent:!0,depthWrite:!1,blending:so,blendEquation:yi,blendSrc:ro,blendDst:Cr,uniforms:{uTime:be.uTime,tRefl:i.reflTex,uReflMat:i.reflMat,tNoise2:be.tNoise2,uRip:{value:new Be(.4,1)}},vertexShader:"varying vec3 vP; varying vec4 vR; uniform mat4 uReflMat; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; vR = uReflMat*w; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`${en} uniform float uTime; uniform sampler2D tRefl, tNoise2; uniform vec2 uRip; varying vec3 vP; varying vec4 vR;
 vec2 n(vec2 p){ return texture2D(tNoise2, p/256.).xy - .5; }
 float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
 vec2 drops(vec2 p){ vec2 g = vec2(0.); vec2 c = floor(p/1.3); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 i = c+vec2(x,y); float r = h1(i), per = 2.5+3.*r, ph = uTime/per + h1(i+3.); float k = floor(ph), a = fract(ph)*per; vec2 o = (i + .5 + .7*(vec2(h1(i+k), h1(i+k+7.))-.5))*1.3; vec2 d = p-o; float l = length(d)+1e-3, w = l - a*.55; g += d/l*sin(w*46.)*exp(-w*w*260.)*exp(-a*2.4)*smoothstep(0.,.05,a); } return g; }
 void main(){ vec3 V = cameraPosition - vP; float dist = length(V); V /= dist; vec2 r = n(vP.xz*9. + uTime*vec2(1.1,.7))*.5 + n(vP.xz*23. - uTime*vec2(1.7,2.1))*.22; r = r*.030*uRip.x + drops(vP.xz)*.05*uRip.y; r *= min(1., 5./dist);
 vec3 N = normalize(vec3(r.x, 1., r.y)); float F = .02 + .98*pow(1.-sat(dot(N,V)), 5.); F = min(F*1.5 + .015, 1.); vec2 uv = vR.xy/vR.w + r*vec2(.55, 1.5)*min(1., 3.5/dist)*1.4;
 vec3 c = textureLod(tRefl, uv, .6).rgb; float a = 1. - (1.-F)*.62; gl_FragColor = vec4(c*F, a); }`})}function bf({corr:i,chamber:e,slab:t,sculpt:n,pipe:s}){let r=new gn,a=new gn,o=new gn;r.add(a,o);let c={wallI:Bn("wallInt","int",{wet:.8,moss:1e-4}),floorI:Bn("floorInt","int",{wet:1,scale:.7}),rootI:$s("rootInt","int",{tint:"vec3(.9,.82,.72)"}),relI:Qs("reliefInt","int",{wet:0}),wallC:Bn("wallCh","chb",{wet:.7,tint:"vec3(1.0,1.,.95)",extra:Xv}),floorC:Bn("floorCh","chb",{wet:1,scale:.7,tint:"vec3(1.04,1.,.92)"}),altarC:Bn("altar","chb",{scale:.9,tint:"vec3(.060,.056,.060)",extra:"s.rough = .42 + .4*s.rough; s.spec = .7;"}),rootC:$s("rootCh","chb"),relC:Qs("reliefCh","chb",{depth:.09,tint:"vec3(1.04,1.,.92)"})};a.add(Ei(ui(new Xe(i.wall,c.wallI))),Ei(ui(new Xe(i.floor,c.floorI))),Ei(ui(new Xe(i.root,c.rootI))),c.fine=ms(i.panels,c.relI,52,64),c.coarse=ms(i.panels,c.relI,8,8)),o.add(Ei(new Xe(e.wall,c.wallC)),Ei(ui(new Xe(e.floor,c.floorC))),Ei(ui(new Xe(e.altar,c.altarC))),Ei(ui(new Xe(e.root,c.rootC))),c.fineCh=ms(e.panels,c.relC,48,48),c.coarseCh=ms(e.panels,c.relC,6,6));let l=Bn("slab","int",{obj:!0,scale:.6,tint:"vec3(.92,.9,.86)"}),h=Qs("slabFace","int",{depth:.1}),u=new gn,f=ms([{p:[0,0,0],s:0,w:1.74,h:1.72,k:0}],h,84,84);u.add(new Xe(t,l)),f.position.set(0,.97,re.slabT/2-.035),u.add(f);let d={value:0},v=new gt({name:"slabEye",uniforms:{uE:d},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"varying vec2 vUv; uniform float uE; void main(){ float r = length(vUv-.5)*2.; gl_FragColor = vec4(vec3(1.,.15,.02)*uE*(smoothstep(1.,.5,r)*.8 + 2.*smoothstep(.55,0.,r)) + vec3(1.,.6,.25)*uE*smoothstep(.35,0.,r)*1.5, smoothstep(1.,.7,r)); }",transparent:!0,depthWrite:!1});for(let ne of[-1,1]){let se=new Xe(new Vt(.17,.17),v);se.position.set(ne*.244,.97+.108,re.slabT/2+.012),se.renderOrder=6,u.add(se)}u.position.set(0,Vl,re.slabZ-re.slabT/2),a.add(u);let _=.93,g=[];for(let ne of re.nicheZ)for(let se of[-1,1])g.push({x:se*(re.halfW+.16),y:Vl+.3,z:ne,yaw:-se*Math.PI/2,s:se,zone:"int"});let m=Bn("guard","int",{obj:!0,scale:1.1,tint:"vec3(.9,.9,.88)"}),b=ui(new on(n.guardBody,m,g.length)),M=ui(new on(n.guardHead,m,g.length));b.frustumCulled=M.frustumCulled=!1;let x=new rt,w=new Kt,y=new D(0,1,0),p=new D(_,_,_),S=new D;g.forEach((ne,se)=>b.setMatrixAt(se,x.compose(S.set(ne.x,ne.y,ne.z),w.setFromAxisAngle(y,ne.yaw),p))),a.add(b,M);let R={value:new Float32Array(g.length)},E=new On(.047,14,10),I=new on(E,new gt({name:"eyes",uniforms:{uEye:R},vertexShader:`uniform float uEye[${g.length}]; varying float vE; varying vec3 vN; varying vec3 vV; void main(){ vE = uEye[gl_InstanceID >> 1]; vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vN = normalize(mat3(instanceMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,fragmentShader:"varying float vE; varying vec3 vN; varying vec3 vV; void main(){ float f = max(dot(normalize(vN), normalize(vV)), 0.); gl_FragColor = vec4(vec3(.012,.008,.006) + vec3(1.,.13,.02)*vE*(.35 + 2.6*f*f*f) + vec3(1.,.62,.25)*vE*pow(f, 14.)*2., 1.); }"}),g.length*2);I.frustumCulled=!1,a.add(I);let F=new Float32Array(g.length),P=()=>{g.forEach((ne,se)=>{let Pe=ne.yaw+F[se],he=Math.cos(Pe),De=Math.sin(Pe),nt=ne.y+1.78*_;w.setFromAxisAngle(y,Pe),M.setMatrixAt(se,x.compose(S.set(ne.x,nt,ne.z),w,p));for(let Le of[0,1]){let He=(Le?.085:-.085)*_,dt=.166*_;I.setMatrixAt(se*2+Le,x.compose(S.set(ne.x+He*he+dt*De,nt+.2*_,ne.z-He*De+dt*he),w,new D(1,1,1)))}}),M.instanceMatrix.needsUpdate=I.instanceMatrix.needsUpdate=!0};P();let L=new Dt,z=Ut(3);for(let ne=0;ne<St;ne++){let se=re.torchZ[ne>>1],Pe=ne&1?1:-1,he=Pe*(re.halfW-.24),De=Pe*re.torchX,nt=re.torchY;L.tube(_n([[he,nt-.62,se,.035],[he-Pe*.05,nt-.58,se,.03],[De-Pe*-.01,nt-.46,se,.026],[De,nt-.36,se,.034]],5),{sides:10,lump:0}),L.tube(_n([[De-Pe*0,nt-.55,se,.026],[De,nt-.3,se,.033],[De,nt-.1,se,.045],[De,nt+0,se,.058],[De,nt+.03,se,.03]],4),{sides:10,rnd:z(),lump:.16,cap:!0}),L.block(he+Pe*.02,nt-.6,se,.05,.34,.2,{r:.015,seg:.2,amp:.004})}let V=[[0,-.16],[.045,-.155],[.05,-.12],[.085,-.08],[.105,-.02],[.112,.03],[.1,.03],[.09,-.02],[0,-.04]].map(([ne,se])=>new Be(ne,se)),k=new cs(V,22),K=[];for(let ne=0;ne<St;ne++)K.push(k.clone().translate((ne&1?1:-1)*re.torchX,re.torchY-.1,re.torchZ[ne>>1]));let H=wn({name:"bronze",zone:"int",side:kt,use:["tNoise2","tStoneN","tStoneC"],pars:"",surface:"float n = texture2D(tNoise2, vP.xy*.06+vP.z*.05).x; s.albedo = mix(vec3(.30,.17,.07), vec3(.06,.10,.075), smoothstep(.45,.7,n)); s.metal = .85; s.rough = .38+.35*n;"});a.add(Ei(ui(new Xe(Kr(K),H))),Ei(ui(new Xe(L.geometry(),Bn("torchStick","int",{scale:2,tint:"vec3(.30,.20,.13)"})))));let Y=xf(s,"water"),fe=new Xe(new Vt(3.3,re.corrZ0-re.slabZ+1.2).rotateX(-Math.PI/2),Y);fe.position.set(0,re.waterY,(re.corrZ0+re.slabZ-1.2)/2);let Me=xf(s,"waterCh");Me.uniforms.uRip.value.set(.9,.7);let Ye=new Xe(new Vt(gs.r*2,gs.r*2).rotateX(-Math.PI/2),Me);Ye.position.set(gs.x,re.waterY,gs.z),fe.renderOrder=Ye.renderOrder=5,a.add(fe),o.add(Ye);let Z=new Xe(new Vt(4,4),new gt({name:"dark",vertexShader:"void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"void main(){ gl_FragColor = vec4(0.,0.,0.,1.); }"}));return Z.position.set(0,Vl+1.5,re.slabZ-1.3),a.add(Z),{group:r,cor:a,ch:o,dark:Z,door:u,slabEye:d,fine:c.fine,coarse:c.coarse,fineCh:c.fineCh,coarseCh:c.coarseCh,slabPanel:f,bodies:b,heads:M,spots:g,eyeU:R,headYaw:F,placeHeads:P,water:[fe,Ye],mats:c}}var jr=20,L1=re.floorY,N1=re.slabZ,tr=re.isl.z,yn=[[0,2.15,1.05,18.7,.05,3.55,1,40,0],[1.3,1.95,.98,17.3,.03,3.5,1,40.5,.3],[2.6,1.35,.98,13.9,0,3.25,1,42,.5],[3.7,.6,1.08,9.6,0,2.75,.5,45,.2],[4.6,.14,1.26,6,0,1.95,-1,49,-.4],[5.3,0,1.34,3.7,0,1.3,-4,53,-1.1],[6,.02,1.3,1.3,0,.5,-7,56,.5],[6.8,.05,.62,-1.9,0,-.55,-11,58,.3],[7.5,0,-.18,-4.3,0,-.75,-14,59,0],[8.1,0,-.38,-5.35,0,-.72,-16,60,0],[9.2,.02,-.4,-7.4,.02,-.66,-19,60,0],[10.4,.06,-.46,-11.2,.06,-.62,-23,59,-.5],[11.4,-.04,-.56,-15.3,0,-.7,-26,60,.4],[12.3,0,-.74,-19.3,0,-.62,-28,62,-.4],[12.9,0,-1.06,-22.3,0,-.62,-29,65,.5],[13.4,0,-1.38,-25,0,-1.24,-34,65,0],[14,0,-1.36,-27.6,0,-1.16,-37,59,0],[15,.02,-1.24,-28.9,0,-.5,tr,53,0],[16.2,.34,-.86,-30.2,0,.25,tr,47,.3],[17.4,.52,-.16,-31.8,0,.62,tr,42,.3],[18.5,.32,.44,-33.5,0,.76,tr,38,.1],[19.3,.07,.62,-34.5,0,.8,tr,34.6,0],[20,0,.66,-34.8,0,.8,tr,33.6,0]],ac=120,nr=jr*ac+1,fi=8,_f=(()=>{let i=new Float64Array(nr*fi),e=yn.length;for(let r=0;r<fi;r++){let a=[],o=[];for(let l=0;l<e-1;l++)a.push((yn[l+1][r+1]-yn[l][r+1])/(yn[l+1][0]-yn[l][0]));o.push(a[0]);for(let l=1;l<e-1;l++){let h=a[l-1],u=a[l],f=yn[l][0]-yn[l-1][0],d=yn[l+1][0]-yn[l][0];o.push(h*u<=0?0:3*(f+d)/((2*d+f)/h+(d+2*f)/u))}o.push(r<7?a[e-2]*.5:0);let c=0;for(let l=0;l<nr;l++){let h=l/ac;for(;c<e-2&&h>yn[c+1][0];)c++;let u=yn[c+1][0]-yn[c][0],f=It((h-yn[c][0])/u),d=f*f,v=d*f;i[l*fi+r]=(2*v-3*d+1)*yn[c][r+1]+(v-2*d+f)*u*o[c]+(-2*v+3*d)*yn[c+1][r+1]+(v-d)*u*o[c+1]}}let t=new Float64Array(nr*fi),n=.2*ac,s=Math.ceil(n*3);for(let r=0;r<nr;r++)for(let a=0;a<fi;a++){let o=0,c=0;for(let l=-s;l<=s;l++){let h=It(r+l,0,nr-1),u=Math.exp(-l*l/(2*n*n));o+=i[h*fi+a]*u,c+=u}t[r*fi+a]=o/c}return t})(),Xi=(i,e)=>{if(e<=i[0][0])return i[0][1];for(let t=1;t<i.length;t++)if(e<i[t][0])return Ke(i[t-1][1],i[t][1],We(0,1,(e-i[t-1][0])/(i[t][0]-i[t-1][0])));return i[i.length-1][1]},Yn=(i,e)=>_t(i,e*7.31,1.7),Je={inhale:2.2,bats:2.45,ignite:[7.55,8.2,8.7,9.1],door:11.15,slam:14.1,open:14.7,wide:17.2,gem:18.3},Hl=Float32Array.from({length:St},(i,e)=>Je.ignite[e>>1]+(e&1)*.07),Kv=i=>{let e=.012*Yn(i*26,3)*We(Je.door,Je.door+.15,i)*We(Je.slam,Je.slam-.3,i);return Math.max(0,Xi([[Je.door,2.58],[Je.door+.22,2.34],[Je.door+.6,2.28],[12.6,1.62],[13.4,1.06],[13.8,.74]],i)-(i>13.78?7.4*(i-13.78)*(i-13.78):0)+e)},jv=i=>Xi([[Je.open,0],[Je.open+.3,.13],[Je.open+.65,.17],[16.2,.95],[Je.wide,2.12]],i),Yv=i=>{let e=It(i/2);return It(1-2/Math.PI*(Math.acos(e)-e*Math.sqrt(1-e*e)))},rc=(i,e,t,n)=>i<e?0:t*Math.exp(-(i-e)*n);function Yr(i,e=1){let t=It(i,0,jr)*ac,n=Math.min(nr-2,Math.floor(t)),s=t-n,r=[];for(let u=0;u<fi;u++)r.push(Ke(_f[n*fi+u],_f[(n+1)*fi+u],s));let a=We(0,.5,i)*We(20,19.2,i),o=We(7.9,9,i)*We(13.2,12.4,i),c=(.016+.012*o)*a*e,l=(.01*We(Je.door,Je.door+.2,i)*We(14.05,13.7,i)*(1+We(12,13.6,i))+rc(i,Je.door,.03,5)+rc(i,Je.slam,.085,4.2)+rc(i,Je.ignite[0],.022,6)+rc(i,Je.open,.012,3)+.02*We(4.4,4.7,i)*We(5.8,5.2,i))*e;r[0]+=Yn(i*.62,1)*c*2.2+Yn(i*17,2)*l*.5,r[1]+=Yn(i*.8,3)*c*1.6+Yn(i*19,4)*l*.7+Math.sin(i*11.2)*.008*o*e;let h=Math.hypot(r[3]-r[0],r[4]-r[1],r[5]-r[2])*.1;return r[3]+=(Yn(i*.7,5)*c*1.5+Yn(i*21,6)*l*.5)*h,r[4]+=(Yn(i*.9,7)*c*1.3+Yn(i*23,8)*l*.7)*h,r[7]+=Yn(i*.5,9)*.35*a*e+Yn(i*15,10)*l*14,{p:[r[0],r[1],r[2]],q:[r[3],r[4],r[5]],fov:r[6],roll:r[7]*Math.PI/180}}function yf(i){let e={t:i,flame:[],eye:[]};for(let s=0;s<St;s++){let r=i-Hl[s],a=We(0,.16,r),o=r>0?Math.exp(-r*3.6)*We(0,.07,r):0,c=1-.5*We(Je.door,Je.door+.2,i)*We(Je.door+.75,Je.door+.35,i)+.85*We(Je.door+.7,Je.door+1.5,i),l=1+.17*_t(i*7.5,s*3.1,0)+.1*_t(i*17,s*5.3,4);e.flame.push({on:a*(.82+.18*c),burst:o,lean:.35*o+.5*(1-c)+.12*_t(i*1.7,s,8),light:a*(l*c+o*2.1)})}let t=[9.25,9.95,10.75],n=[7.16,6.96,6.74];for(let s=0;s<6;s++){let r=i-t[s>>1]-(s&1)*.12,a=We(0,.16,i-n[s>>1]-(s&1)*.05)*Ke(.5,.2,We(7.6,8.3,i));e.eye.push(Math.max(a,r<0?0:We(0,.5,r))*(1+.15*_t(i*9,s,2))+(r<0?0:1.4*Math.exp(-r*5)*We(0,.06,r)))}return e.slabEye=We(Je.door+.5,Je.door+1.1,i)*(1+.15*_t(i*9,11,2)),e.door=Kv(i),e.doorTremor=We(Je.door,Je.door+.2,i)*We(Je.slam+.9,Je.slam,i),e.cover=jv(i),e.beam=i<Je.open?0:Yv(e.cover),e.gem=We(Je.gem,Je.gem+.9,i)+.16*We(13.9,14.4,i)*We(16.2,15.2,i),e.flare=We(Je.gem+.1,Je.gem+.75,i)*(.55+.75*Math.exp(-Math.pow((i-Je.gem-.75)/.28,2))),e.exposure=Xi([[0,1],[4.6,1],[5.6,1.15],[6.6,1.7],[7.5,1.9],[7.72,.8],[9.5,.86],[12.5,.95],[13.3,1.2],[13.9,1.6],[14.9,1.6],[16.4,1.35],[18,1.12],[20,1.06]],i),e.focus=Xi([[0,15],[1.2,15.5],[3,11],[4.6,5.5],[5.6,6],[8,6],[11,7],[13.2,5],[14.4,8],[15.5,7.5],[17,6.6],[18.5,5.35],[19.3,4.45],[20,4.2]],i),e.aperture=Xi([[0,.34],[2.5,.26],[4.5,.12],[6,.05],[12,.05],[13.5,.06],[14.6,.1],[16,.12],[17.5,.3],[20,.62]],i),e.dust=Xi([[Je.door,0],[Je.door+.25,.16],[Je.door+1,.1],[13,.18],[13.5,.05],[Je.slam,.1],[Je.slam+.15,.7],[15.4,.2],[17.5,0]],i),e.bloom=Xi([[0,.075],[7,.06],[14,.06],[18,.055],[19,.06],[20,.055]],i),e.vignette=Xi([[0,.34],[7,.42],[14,.45],[18,.34],[20,.34]],i),e}var vs=i=>(i.layers.enable(Ti),i),ir=i=>(i.updateMatrixWorld(),i.matrixAutoUpdate=!1,i),sr={s:.93,z:.35};function Ki(i,e){let t=i-Ri(e),n=We(1.5,6.5,Math.abs(t));return-.05+n*(.55+.5*_t(i*.16,3,e*.16))+.11*Ll(i*.5,1,e*.5,3)*(.35+n)+.25*We(18,30,e)-.02}var Ri=i=>2.6*Math.pow(It((i-5)/17),1.6);function cc(i,e,t,n,s,r,{nu:a=2,nv:o=5,droop:c=.4,fold:l=.25,shape:h=0,rnd:u=.5,flex:f=[0,1],ao:d=[.55,1],wave:v=0}={}){let _=new D().crossVectors(t,n).normalize(),g=t.clone().normalize(),m=new D().crossVectors(_,g).normalize(),b=e.clone(),M=i.count,x=[];for(let S=0;S<=o;S++){let R=S/o,E;h===0?E=Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(R,.72))),.85):h===3?E=R<.3?Math.sqrt(Math.max(0,1-((.3-R)/.3)**2))*.97+.03:Math.pow(Math.max(0,1-Math.pow((R-.3)/.7,1.35)),.95):h===1?E=R<.18?Ke(.55,1,R/.18):Math.pow(Math.max(0,1-(R-.18)/.82),.72):E=Math.sin(Math.PI*Ke(.12,1,R))*.9,E=Math.max(E,.02)*r*.5,x.push({p:b.clone(),D:g.clone(),N:m.clone(),w:E,t:R});let I=-(c/o)*(.4+1.2*R),F=Math.cos(I),P=Math.sin(I),L=g.clone().multiplyScalar(F).addScaledVector(m,P);m.multiplyScalar(F).addScaledVector(g,-P),g.copy(L),b.addScaledVector(g,s/o)}let w=new D,y=new D;for(let S of x)for(let R=0;R<=a;R++){let E=R/a*2-1,I=Math.abs(E)*l*S.w+(v?Math.sin(S.t*17+E*2+u*9)*v*Math.abs(E)*S.w:0);y.copy(S.p).addScaledVector(_,E*S.w).addScaledVector(S.N,I),w.copy(S.N).addScaledVector(_,-Math.sign(E)*l*.8*Math.min(1,Math.abs(E)*2)).normalize(),i.vert(y.x,y.y,y.z,w.x,w.y,w.z,Ke(d[0],d[1],S.t),.5,u,Ke(f[0],f[1],S.t),R/a,S.t)}let p=a+1;for(let S=0;S<o;S++)for(let R=0;R<a;R++){let E=M+S*p+R;i.tri(E,E+1,E+p+1),i.tri(E,E+p+1,E+p)}}var jt=(i,e,t)=>new D(i,e,t);function Mf(i,e=0){let t=Ut(i),n=new Dt,s=11;for(let r=0;r<s;r++){let a=r/s*yt+t()*.5,o=.75+t()*.5,c=.72+t()*.42,l=jt(0,.02,0),h=jt(Math.cos(a)*Math.cos(o),Math.sin(o),Math.sin(a)*Math.cos(o)),u=17,f=jt(Math.cos(a),0,Math.sin(a)),d=t();for(let v=1;v<=u;v++){let _=v/u,g=jt(-Math.sin(a),0,Math.cos(a)),m=new D().crossVectors(g,h).multiplyScalar(-1).normalize();m.y<0&&m.negate();let b=c*.3*Math.pow(Math.sin(Math.PI*It(.1+_*.9)),.75)*(_<.14?.4:1);if(_>.1)for(let M of[-1,1])cc(n,l,g.clone().multiplyScalar(M).addScaledVector(h,.42).normalize(),m,b,.05*(.6+b),{nu:e?1:2,nv:e?1:2,droop:.55,fold:e?0:.3,rnd:d,flex:[_*.8,_],ao:[.35+.5*_,.55+.45*_],shape:1});l=l.clone().addScaledVector(h,c/u),h=h.clone().addScaledVector(jt(0,-1,0),.085+.06*_).addScaledVector(f,.03).normalize()}}return n.geometry({uv:!0})}function Sf(i,{n:e=7,tall:t=.75,L0:n=.62,lod:s=0}={}){let r=Ut(i),a=new Dt;for(let o=0;o<e;o++){let c=o/e*yt+r()*.7,l=t*(.55+r()*.7),h=.28+r()*.42,u=r(),f=jt(Math.cos(c)*h,l,Math.sin(c)*h),d=[[0,0,0,.014],[f.x*.22,l*.5,f.z*.22,.011],[f.x*.62,l*.88,f.z*.62,.009],[f.x,f.y,f.z,.007]],v=a.count;a.tube(_n(d,3),{sides:4,lump:0,rnd:u,curv:0});for(let m=v;m<a.count;m++)a.A.a[m*4+3]=It(a.P.a[m*3+1]/l)*120;let _=n*(.75+r()*.6),g=jt(Math.cos(c+(r()-.5)*.6),-.25-r()*.45,Math.sin(c+(r()-.5)*.6)).normalize();cc(a,f,g,jt(g.x*.35,1,g.z*.35).normalize(),_,_*(.62+r()*.2),{nu:s?2:6,nv:s?6:12,droop:.95,fold:.16,shape:3,rnd:u,flex:[.5,1],ao:[.75,1],wave:.1})}return a.geometry({uv:!0})}function Jv(i,e=0){let t=Ut(i),n=new Dt,s=8;for(let r=0;r<s;r++){let a=r/s*yt+t()*.6,o=1+t()*.3,c=1.9+t()*1,l=24,h=t(),u=jt(0,0,0),f=jt(Math.cos(a)*Math.cos(o),Math.sin(o),Math.sin(a)*Math.cos(o)),d=[];for(let _=0;_<=l;_++){let g=_/l,m=jt(-Math.sin(a),0,Math.cos(a)),b=new D().crossVectors(m,f).normalize();if(b.y<0&&b.negate(),d.push([u.x,u.y,u.z,Ke(.018,.003,g)]),g>.16)for(let M of[-1,1])cc(n,u,m.clone().multiplyScalar(M).addScaledVector(f,.75+g*.6).addScaledVector(b,.22).normalize(),b,.62*Math.pow(Math.sin(Math.PI*Ke(.2,.97,g)),.6)*(.85+t()*.25),.045,{nu:e?1:2,nv:e?2:3,droop:1,fold:.5,rnd:h,flex:[g,Math.min(1,g+.35)],ao:[.4+.5*g,.6+.4*g],shape:1});u=u.clone().addScaledVector(f,c/l),f=f.clone().addScaledVector(jt(0,-1,0),.028+.075*g).normalize()}let v=n.count;n.tube(d,{sides:4,lump:0,rnd:h,curv:0});for(let _=v;_<n.count;_++)n.A.a[_*4+3]=It(n.P.a[_*3+1]/2)*200}return n.geometry({uv:!0})}function wf(i,e,t,n,s){let r=Ut(i),a=new Dt;for(let o=0;o<e;o++){let c=r()*yt,l=r()*2-1,h=Math.sqrt(1-l*l),u=t*Math.cbrt(r()),f=jt(Math.cos(c)*h*u,l*u*.7,Math.sin(c)*h*u),d=jt(Math.cos(c)+(r()-.5),-.3-r()*.9,Math.sin(c)+(r()-.5)).normalize();cc(a,f,d,jt((r()-.5)*.9,1,(r()-.5)*.9).normalize(),n*(.6+r()*.7),s*(.7+r()*.5),{nu:2,nv:2,droop:.7,fold:.3,rnd:r(),flex:[.5,1],ao:[.55+.45*(u/t),1],shape:0})}return a.geometry({uv:!0})}var oc=(i,{tint:e=[.05,.13,.025],tint2:t=[.11,.2,.035],rough:n=.42,veins:s=9,amp:r=.05,part:a=1}={})=>wn({name:i,zone:"ext",aux:!0,side:kt,defines:{LEAF:""},use:["tNoise2"],uniforms:{uPart:Zv},vert:{pars:"varying float vI; uniform vec4 uPart;",world:`vI = fract(sin(dot(M[3].xz, vec2(12.9,78.2)))*437.5); { float ph = dot(wp.xyz, vec3(.6,.3,.5)); float w = (sin(uTime*1.15+ph*1.3)+.5*sin(uTime*2.7+ph*3.1))*${r.toFixed(3)} + sin(uTime*6.3+ph*9.+vA.z*20.)*${(r*.16).toFixed(4)}; wp.xyz += vec3(w*.8, -abs(w)*.35, w*.55)*vA.w;
 ${a?"vec3 d = wp.xyz - cameraPosition; float l = length(d); float k = smoothstep(1.35, .25, l)*vA.w; wp.xyz += normalize(d - uPart.xyz*dot(d,uPart.xyz) + vec3(0.,-.25,0.))*k*.62;":""} }`},pars:"varying float vI;",surface:`float r1 = fract(vA.z*7.7 + vI*3.1); vec3 c = mix(vec3(${e.join()}), vec3(${t.join()}), r1); float n = texture2D(tNoise2, vUv*vec2(.05,.09)+vI+vA.z).x; c *= .68 + .7*n; c = mix(c, vec3(.16,.125,.03), smoothstep(.80,.97, fract(vA.z*3.3+vI*5.))*.8);
 float u = vUv.x*2.-1., mid = exp(-abs(u)*26.); float vn = abs(fract(vUv.y*${s.toFixed(1)} - abs(u)*1.3)-.5); float v = smoothstep(.10,.0,vn)*(1.-abs(u)); c *= 1. + mid*.9 + v*.35; s.N = normalize(s.N + (dFdx(vP)*0.) + .10*vec3(n-.5, 0., v*.5-.2));
 s.albedo = c; s.trans = c*vec3(1.9,2.1,.75)*(.55+.6*n)*(1.-mid*.5); s.rough = ${n.toFixed(2)} + .2*n; s.ao = vA.x; s.direct = mix(.45, 1., vA.x);
 if(vA.y < .25){ s.albedo = vec3(.055,.060,.022)*(.7+.6*n); s.trans *= .04; s.rough = .6; s.N = normalize(vN); } // \uC904\uAE30`}),Zv={value:{x:0,y:0,z:-1,w:0,isVector4:!0}};function Af({sculpt:i}){let e=new gn,t=Ut(20270),n=B=>(t()-.5)*2*B,s=new rt,r=new Kt,a=new Kt,o=jt(0,1,0),c=jt(0,0,0),l=jt(1,1,1),h=new Dt,u=[],f=()=>t(),d=(B,q,J,ue,_e,Ie,Ge,Re={})=>{let N=B;for(;N<q-.02;){let Ne=Ge*(.7+t()*.6);q-N-Ne<Ge*.45&&(Ne=q-N);let st=N+Ne/2;!(Re.hole&&Re.hole(st,Ne))&&!(Re.drop&&t()<Re.drop)&&h.block(st,J+ue/2+n(.008),_e-Ie/2+n(Re.jz??.03),Ne,ue,Ie,{front:[0,0,1],skip:16,rnd:f(),r:.06,seg:.42,fine:J<5,chip:.13,amp:.028,moss:It(.15+(Re.moss??0)+J*.02),roll:n(.008),yaw:n(.012),...Re.b}),N+=Ne}},v=B=>(q,J)=>Math.abs(q)+J*.35<2.35&&B<6.2;for(let B=-.3,q=0;q<10;q++,B+=.62)d(-9.6,9.6,B,.62,0,.9,1.15,{hole:v(B),moss:.1*(q<2)});for(let B of[-1,1]){for(let q=0;q<2;q++)d(B<0?-9.9:2.7,B<0?-2.7:9.9,-.35+q*.5,.5,.55-q*.2,.9,1,{moss:.3,b:{r:.08}});for(let q of[4.35,6.7,9])for(let J=.55,ue=0;ue<9;ue++,J+=.56)h.block(B*q+n(.015),J+.28,.14,.95,.56,.62,{front:[0,0,1],skip:16,rnd:f(),r:.07,seg:.28,chip:.14,amp:.03,moss:.2});for(let q of[5.52,7.85])u.push({p:[B*q,2.2,.04],s:0,w:1.3,h:1.66,k:(q>6?0:1)+(B>0?1:0)},{p:[B*q,3.75,.04],s:0,w:1.3,h:.56,band:!0,k:3+B},{p:[B*q,4.65,.04],s:0,w:1.3,h:.9,k:2})}let _=(B,q,J,ue,_e)=>{d(-J-.5,J+.5,B,.3,q+2.15,2.6,1.3,{moss:.35,b:{front:[0,.6,.8]}}),d(-J-.75,J+.75,B+.3,.34,q+2.4,2.9,1.35,{moss:.5,drop:.05,b:{front:[0,.6,.8],r:.09}});for(let Ie=0;Ie<ue;Ie++)d(-J,J,B+.64+Ie*_e,_e,q,.9,1.1,{moss:.25,drop:Ie>ue-2?.12:0});for(let Ie=-3;Ie<=3;Ie++)for(let Ge=0;Ge<ue;Ge++)Math.abs(Ie)*1.9<J&&h.block(Ie*1.9+n(.02),B+.64+(Ge+.5)*_e,q+.16,.7,_e,.5,{front:[0,0,1],skip:16,rnd:f(),r:.07,seg:.3,chip:.14,amp:.03,moss:.3})};_(5.9,-1.9,7.4,5,.56),_(9.34,-3.9,5.4,5,.56),_(12.8,-5.9,3.4,4,.56);for(let B=0;B<46;B++){let q=t()<.5?-1:1,J=q*(2.9+t()*6.5),ue=.9+t()*t()*5.5,_e=.22+t()*t()*.62;Math.abs(J-Ri(ue))<1.9||h.block(J,Ki(J,ue)+_e*.2,ue,_e*(1+t()),_e*(.7+t()*.4),_e*(.8+t()*.6),{rnd:f(),r:.07*_e+.02,seg:.3,chip:.2,amp:.04,moss:.45,yaw:t()*6,pitch:n(.4),roll:n(.4)})}for(let B=1.9;B<26;){let q=.75+t()*.45,J=Ri(B+q/2),ue=Math.atan2(Ri(B+q)-Ri(B),q),_e=-1.35+n(.15);for(;_e<1.15;){let Ie=.65+t()*.65;if(t()>.1+.16*Math.abs(_e)){let Ge=J+_e+Ie/2;h.block(Ge,Ki(Ge,B)*.5-.055+n(.028),B+q/2,Ie-.05,.24,q-.05,{front:[0,1,0],skip:4,rnd:f(),r:.06,seg:.17,chip:.13,amp:.026,moss:.32,yaw:ue+n(.06),pitch:n(.03),roll:n(.035)})}_e+=Ie}B+=q}let g=Bn("temple","ext",{moss:.62,scale:.5,tint:"vec3(.86,.9,.86)"});e.add(ir(vs(new Xe(h.geometry(),g))));let m=ms(u,Qs("reliefExt","ext",{moss:.4,depth:.11,tint:"vec3(.86,.9,.86)",scale:.5}),60,72);e.add(m);let b=vs(new Xe(i.stoneFace,Bn("stoneFace","ext",{moss:.3,scale:.55,tint:"vec3(1.42,1.40,1.26)",bump:.9})));b.scale.setScalar(sr.s),b.position.z=sr.z,e.add(ir(b));let M=72,x=84,w=new Float32Array(M*x).fill(-9),y=i.stoneFace.attributes.position;for(let B=0;B<y.count;B++){let q=Math.round((y.getX(B)/3.8+1)*.5*(M-1)),J=Math.round((y.getY(B)+.5)/9*(x-1));if(q<0||J<0||q>=M||J>=x)continue;let ue=J*M+q;w[ue]=Math.max(w[ue],y.getZ(B))}let p=(B,q)=>{let J=q<5.9?.05:q<6.55?.55:q<9.34?-1.85:q<10?-1.4:-3.85;q<.65&&Math.abs(B)>2.6&&(J=.5);let ue=Math.round((B/sr.s/3.8+1)*.5*(M-1)),_e=Math.round((q/sr.s+.5)/9*(x-1));if(ue>=0&&_e>=0&&ue<M&&_e<x){let Ie=w[_e*M+ue];Ie>-5&&(J=Math.max(J,Ie*sr.s+sr.z))}return J},S=new Dt,R=(B,q,J,{drift:ue=0,meander:_e=.1,to:Ie=-.25,branch:Ge=0}={})=>{let Re=[],N=q,Ne=p(B,q)+J*.5,st=n(.05),at=.26+J*.5;for(;N>Math.max(Ie,Ie<0?Ki(B,Ne)-.12:Ie);){let ae=p(B,N)+J*.45;Ne=ae>Ne?Ke(Ne,ae,.75):Ke(Ne,ae,.38);let ot=It((q-N)/(q-Ie));Re.push([B,N,Ne,J*(1-.42*ot)*(.85+t()*.3)]),st=st*.75+n(_e),B+=st*.5+ue*at,Math.abs(B)<1.28&&N<3.1&&(B+=Math.sign(B||1)*.13,st=Math.sign(B||1)*.06),N-=at*(.8+t()*.4),Ge&&t()<Ge&&J>.05&&R(B,N+.1,J*(.35+t()*.25),{drift:n(.35),meander:_e*1.4,to:N-.8-t()*3,branch:Ge*.4})}if(Ie<0){let ae=Math.PI/2-B*.14+n(.6),ot=B,Fe=Ne;for(let Ve=1;Ve<6;Ve++)ot+=Math.cos(ae)*.34,Fe+=Math.sin(ae)*.34,Math.abs(ot)<1.35&&(ot=Math.sign(ot||1)*1.35),Re.push([ot,Ki(ot,Fe)+J*(.35-Ve*.16),Fe,J*.58*(1-Ve*.13)])}Re.length>2&&S.tube(_n(Re,3),{sides:J>.1?12:J>.04?8:5,rnd:f(),lump:.16,lobes:J>.09?3:0,uvU:Math.max(1,Math.round(J*16))*.5,uvV:.55})};for(let[B,q,J]of[[2.45,.15,.05],[2.95,.24,.015],[3.3,.2,.05],[3.9,.26,.06],[4.6,.16,.1],[1.15,.075,.1],[5.3,.13,.12],[-3.3,.14,-.04],[-3.9,.2,-.05],[-4.7,.12,-.1]])R(B,B>0?9.6:9,q,{drift:J,meander:.13,branch:.16});for(let B=0;B<46;B++){let q=t()<.62?1:-1;R(q*(2.5+t()*5.2),6.3+t()*3.4,.015+t()*t()*.05,{drift:n(.12),meander:.2,to:t()<.35?-.1:1+t()*4.5,branch:.06})}for(let B=0;B<30;B++){let q=n(1.15),J=[],ue=2.62-.28*q*q,_e=.25+t()*1+Math.abs(q)*.5,Ie=q,Ge=2.3+n(.25);for(let Re=0;Re<=6;Re++)J.push([Ie,ue-_e*Re/6,Ge,.011*(1-Re/7)]),Ie+=n(.03),Ge+=n(.03);S.tube(_n(J,3),{sides:4,rnd:f(),lump:.2,uvU:.25})}let E=new Dt,I=(B,q,J,ue,{but:_e=5,lean:Ie=0,base:Ge=null}={})=>{let Re=(Ge??Ki(B,q))-.35,N=t()*6,Ne=t(),st=34,at=30;E.sheet(st,at,(ot,Fe)=>{let Ve=Math.pow(Fe,1.7),C=Ve*ue,A=ot*yt,G=Math.exp(-C/(1.5*J+.5)),ie=Math.pow(Math.max(0,Math.cos(A*_e+N+_t(A,C*.2,Ne)*.6)),1.5),te=J*(1-.35*Ve)*(1+G*(.35+1.55*ie)+.07*_t(Math.cos(A)*2+Ne*9,C*.5,Math.sin(A)*2)),de=Ie*C+.3*_t(Ne*30,C*.12,0);return[B+de+Math.cos(A)*te,Re+C,q-Math.sin(A)*te+.2*_t(Ne*50,C*.1,5)]},(ot,Fe)=>[Ke(.45,1,We(0,.12,Fe)),.5,Ne,0],!1);let ae=E.UV.n;for(let ot=ae-(st+1)*(at+1)*2;ot<ae;ot+=2)E.UV.a[ot]*=Math.max(2,Math.round(J*5)),E.UV.a[ot+1]=Math.pow(E.UV.a[ot+1],1.7)*ue*.38},F=[[-8.7,10.4,.62,19],[7.4,6.4,.78,20],[-10.4,3.4,.7,20],[11.5,8.5,.6,19],[-5,14.6,.42,18],[7.9,14.2,.5,18],[-13.5,11,.8,20],[15,2.5,.8,21],[10.8,15.5,.5,18],[-9.5,17,.5,18],[-16,4,.7,20],[18,12,.7,20],[-2.2,21.8,.34,17]];for(let[B,q,J,ue]of F)I(B,q,J,ue,{lean:n(.02),but:4+Math.floor(t()*3)});for(let B=0;B<26;B++){let q=t()<.5?-1:1;I(q*(11+t()*17),-14+t()*26,.28+t()*.5,20,{lean:n(.03),base:0})}I(3.5,-2.9,1.05,13,{base:9.5,but:6,lean:.03});let P=new Dt,L=[],z=(B,q,J,ue)=>{let _e=[];for(let Ie=0;Ie<=12;Ie++){let Ge=Ie/12;_e.push([Ke(B[0],q[0],Ge)+n(.05),Ke(B[1],q[1],Ge)-J*4*Ge*(1-Ge)+n(.04),Ke(B[2],q[2],Ge)+n(.05),ue*(.8+t()*.4)])}P.tube(_n(_e,3),{sides:6,rnd:f(),lump:.2,uvU:.5,uvV:.8})},V=(B,q,J,ue,_e)=>{let Ie=[],Ge=B,Re=J;for(let N=0;N<=9;N++){let Ne=N/9;Ie.push([Ge,q-ue*Ne,Re,_e*(1-.6*Ne)]),Ne>.15&&t()<.75&&L.push([Ge,q-ue*Ne,Re]),Ge+=n(.07),Re+=n(.07)}P.tube(_n(Ie,3),{sides:5,rnd:f(),lump:.2,uvU:.25,uvV:.8})};z([-8.7,8.5,10.4],[-4.5,9.2,.6],2.2,.045),z([7.4,9,6.4],[3.2,9.3,.4],1.8,.05),z([-5,7.5,14.6],[-8.7,9,10.4],2,.035),z([7.9,9,14.2],[7.4,8,6.4],2.6,.04),z([-5,8.2,14.6],[1.5,11,12],2.6,.03),z([7.9,7.4,14.2],[3,10.5,17],2.2,.03),z([-8.7,8.5,10.4],[7.4,11.5,6.4],3,.028);for(let B=0;B<40;B++){let q=1.5+t()*20,J=Ri(q)+(t()<.5?-1:1)*(1.9+t()*6.5),ue=2+t()*5.5;V(J,11.5-t()*1.5,q,Math.min(ue+2.5,9.2),.01+t()*.016)}for(let B=0;B<34;B++){let q=n(8.5);V(q,6.3,.95+t()*.3,.7+t()*2.3,.008+t()*.008)}for(let B=0;B<22;B++){let q=n(6.5);V(q,9.75,-1,.7+t()*2,.01)}for(let B=0;B<16;B++){let q=n(2.7);V(q,k(q),p(q,k(q)-.3)+.12,.5+t()*1.5,.008)}function k(B){return 7.2-.12*B*B}let K=$s("bark","ext",{moss:.62,tint:"vec3(.82,.82,.72)"});e.add(ir(vs(new Xe(E.geometry({uv:!0}),K))),ir(vs(new Xe(S.geometry({uv:!0}),$s("figRoot","ext",{moss:.34,tint:"vec3(1.25,1.18,1.0)"})))),ir(vs(new Xe(P.geometry({uv:!0}),K))));let H=new Dt;H.sheet(170,130,(B,q)=>{let J=Ke(-26,26,B),ue=Ke(33,0,q);return[J,Ki(J,ue)-.05-(Math.abs(J)<1.5&&ue<2.4?.25:0),ue]},()=>[1,.5,.5,0]);let fe=wn({name:"ground",zone:"ext",use:["tLitterN","tLitterC","tMossN","tMossC","tNoise2"],pars:Hr,surface:`vec2 gu = vP.xz*.78; vec4 a = texture2D(tLitterN, gu), b = texture2D(tLitterC, gu); vec4 a2 = texture2D(tLitterN, gu*.63+.31), b2 = texture2D(tLitterC, gu*.63+.31); float pk = smoothstep(.0,.2,a2.z-a.z+.05); a = mix(a,a2,pk); b = mix(b,b2,pk); vec3 al = b.rgb*b.rgb; vec3 nn = vec3(a.x*2.-1.,0.,a.y*2.-1.);
 vec4 M; vec3 mn; float mc, mh; tri(tMossN, tMossC, vP*1.1, Ng, 1.3, M, mn, mc, mh); float m = smoothstep(.44,.62, fb2(vP.xz*1.5)+.25*(mh-.5)-.12*a.z); al = mix(al, M.rgb*.85, m); s.N = normalize(mix(normalize(Ng+nn*1.1), mn, m)); s.ao = mix(a.w, mc, m); s.rough = mix(b.a, .96, m); float wetp = smoothstep(.62,.42,fb2(vP.xz*.9+40.)); al *= mix(1.,.55,wetp); s.rough *= mix(1.,.62,wetp); s.albedo = al*.95; s.direct = mix(.5,1.,a.w);`}),Me=new Xe(H.geometry({uv:!0}),fe);e.add(ir(vs(Me)));let Ye=(B,q,J,ue=!0)=>{let _e=new on(B,q,J.length);return J.forEach(([Ie,Ge,Re,N,Ne,st=0,at=0],ae)=>{r.setFromAxisAngle(o,Ne).premultiply(a.setFromAxisAngle(jt(1,0,0),st)).premultiply(a.setFromAxisAngle(jt(0,0,1),at)),_e.setMatrixAt(ae,s.compose(c.set(Ie,Ge,Re),r,l.setScalar(N)))}),_e.frustumCulled=!1,e.add(ue?vs(_e):_e),_e},Z=Array.from({length:50},(B,q)=>Yr(q*.11,0).p).map(B=>[B[0],B[2]]),ne=(B,q,J,ue,_e,Ie=1.55,Ge=1.25)=>{let Re=[];for(let N=0;N<B*3&&Re.length<B;N++){let Ne=1+t()*24,st=t()<.5?-1:1,at=Ri(Ne)+st*(q+(J-q)*Math.pow(t(),1.35));if(Math.abs(at)<3.6&&Ne<3.6&&Math.abs(at)<3||Math.abs(at-Ri(Ne))<Ie||Z.some(([ot,Fe])=>Math.hypot(ot-at,Fe-Ne)<Ge)||F.some(([ot,Fe,Ve])=>Math.hypot(ot-at,Fe-Ne)<Ve*1.6))continue;let ae=Ke(ue,_e,t());Re.push([at,Ki(at,Ne)-.04,Ne,ae,t()*yt,n(.16),n(.16)])}return Re},se=(B,q,J,ue=3.4)=>{let _e=Re=>Math.min(...Z.map(([N,Ne])=>Math.hypot(N-Re[0],Ne-Re[2]))),Ie=J.filter(Re=>_e(Re)<ue),Ge=J.filter(Re=>_e(Re)>=ue);Ie.length&&Ye(B(0),q,Ie),Ge.length&&Ye(B(1),q,Ge)},Pe=oc("leafBroad",{tint:[.035,.105,.022],tint2:[.085,.175,.03],rough:.34,veins:8}),he=oc("leafFern",{tint:[.055,.14,.022],tint2:[.13,.22,.035],rough:.5,veins:3,amp:.035}),De=oc("leafPalm",{tint:[.04,.115,.022],tint2:[.1,.19,.03],rough:.4,veins:2,amp:.06}),nt=oc("leafCanopy",{tint:[.03,.09,.018],tint2:[.09,.17,.03],rough:.45,veins:6,amp:.05,part:0});se(B=>Mf(3,B),he,[...ne(190,1.5,9,.7,1.35),[-4.2,.1,3.1,1.3,.2],[4.6,.1,3,1.35,3],[3.5,.05,2,.9,1],[-3.3,.05,2,.95,2]]),se(B=>Mf(8,B),he,[...ne(150,1.5,6,.55,1.1),...Array.from({length:26},()=>{let B=n(7),q=t()<.5;return[B,q?6.5:9.9,q?.3+n(.3):-1.6,.5+t()*.5,t()*6,.25]})]);let Le=[[-.55,0,15.2,.9,.6],[4.3,.1,15,.95,2.2],[.55,.05,16.6,.62,4.1],[-2.3,.1,13.2,1.35,1.1],[4.1,.1,13,1.2,3.3],[-2.2,.1,9.2,1.2,5.1],[3.1,0,9,1.15,.3],[-3.6,.1,4.6,1.25,2],[3.8,.1,4.2,1.2,4]];se(B=>Sf(5,{lod:B}),Pe,[...ne(95,1.9,9,.8,1.7,1.9,2.7),...Le.map(B=>[B[0],Ki(B[0],B[2]),B[2],B[3],B[4]])]),se(B=>Sf(9,{n:6,tall:1.25,L0:.95,lod:B}),Pe,[...ne(46,2.9,10,.85,1.45,2.5,3.3),[-3,.1,15.6,1.05,.4],[6.4,.2,14.4,1.1,2.9]]),se(B=>Jv(4,B),De,[...ne(40,3.2,12,.8,1.5,2.9,3.2).filter(([B,,q])=>q>6.5||Math.abs(B)>8),[-3.9,.1,11,1.1,1],[5,.2,10.2,1.15,2.1]]);let He=wf(12,9,.17,.125,.085),dt=L.map(([B,q,J])=>[B,q,J,.7+t()*.8,t()*yt]);for(let B=0;B<620;B++){let q=t(),J,ue;q<.45?(J=n(8.8),ue=5.95+t()*.75):q<.65?(J=n(7.5),ue=9.5+t()*.6):(J=(t()<.66?1:-1)*(1.5+t()*5),ue=1+t()*6.8),dt.push([J,ue,p(J,ue)+.05+t()*.05,.75+t()*1.1,t()*yt,.7+t()*.7])}Ye(He,nt,dt);let le=[];for(let B=0;B<520;B++){let q=-8+t()*33,J=n(19),ue=10.2+t()*6+(q>14?-2.2:0)+Math.abs(J)*.05;Math.abs(J-Ri(q))<2.5&&ue<9.6||q<4&&Math.abs(J)<6.5&&ue<14||le.push([J,ue,q,1+t()*1.2,t()*yt,n(.5),n(.5)])}for(let[B,q,J]of F)for(let ue=0;ue<14;ue++)le.push([B+n(2.6),8.5+t()*5,q+n(2.6),1+t()*.9,t()*yt,n(.4),n(.4)]);Ye(wf(31,34,.85,.36,.15),nt,le,!1);let Ae=new Xe(new On(70,32,20),new gt({name:"sky",side:cn,depthWrite:!1,uniforms:{uFogCol:Wl,uSunDir:be.uSunDir,tNoise2:be.tNoise2},vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); }",fragmentShader:`${en} varying vec3 vD; uniform vec3 uFogCol, uSunDir; uniform sampler2D tNoise2; float n2(vec2 p){ return texture2D(tNoise2, p/256.).x; } float fb2(vec2 p){ return n2(p)*.5+n2(p*2.03+17.)*.27+n2(p*4.1+31.)*.15+n2(p*8.3+7.)*.08; }
 void main(){ vec3 d = normalize(vD); float a = atan(d.x,-d.z); float leaf = fb2(vec2(a*26., d.y*30.)); float gap = smoothstep(.50,.66, leaf + d.y*.22); float tr = smoothstep(.42,.5, fb2(vec2(a*44., 3.)))*.5+.5; float sun = pow(sat(dot(d,uSunDir)*.5+.5), 6.); vec3 c = uFogCol*(.35 + 1.4*gap*(.5+2.2*sun) + .5*sat(d.y))*mix(tr,1.,sat(d.y*2.)); gl_FragColor = vec4(c, 1.); }`}));return Ae.frustumCulled=!1,Ae.renderOrder=-10,e.add(Ae),{group:e,face:b,ground:Me}}var Wl={value:new D(.5,.62,.55)};function Tf(){let i=[],e=[],t=[],n=(M,x,w,y)=>(i.push(M,x,w),e.push(y),i.length/3-1),s=(...M)=>t.push(...M),r=n(0,.02,.085,0),a=n(0,0,-.08,0),o=n(0,.035,0,0),c=n(0,-.03,0,0),l=n(.016,.055,.07,0),h=n(-.016,.055,.07,0),u=n(.024,0,.01,0),f=n(-.024,0,.01,0);s(r,o,u,r,f,o,a,u,o,a,o,f,r,u,c,r,c,f,a,c,u,a,f,c,r,l,o,r,o,h);for(let M of[1,-1]){let x=n(M*.02,0,.045,1),w=n(M*.02,0,-.05,1),y=n(M*.15,0,.075,1),p=n(M*.13,0,-.035,1),S=n(M*.075,0,-.025,1);s(x,y,S,y,p,S,x,S,w);let R=n(M*.15,0,.075,2),E=n(M*.13,0,-.035,2),I=n(M*.33,0,-.01,2),F=n(M*.24,0,-.045,2),P=n(M*.19,0,-.012,2),L=n(M*.235,0,.065,2);s(R,L,P,L,I,F,L,F,P,R,P,E)}let d=150,v=Ut(909),_=new Float32Array(d*4),g=new Float32Array(d*4);for(let M=0;M<d;M++)_.set([Je.bats+Math.pow(v(),.9)*1.7,v()*2-1,v(),v()],M*4),g.set([v(),v()*2-1,v()*2-1,v()],M*4);let m=new Gi;m.setAttribute("position",new At(new Float32Array(i),3)),m.setAttribute("aK",new At(new Float32Array(e),1)),m.setIndex(t),m.setAttribute("aA",new Wt(_,4)),m.setAttribute("aB",new Wt(g,4)),m.instanceCount=d;let b=new Xe(m,new gt({name:"bats",side:kt,uniforms:Object.fromEntries(["uTime","uSkyCol","uSunCol","uSunDir","uGroundCol","uSunMap","uSunMat","tGobo"].map(M=>[M,be[M]])),vertexShader:`attribute float aK; attribute vec4 aA, aB; uniform float uTime; varying vec3 vN, vP; varying float vK, vS; float sat(float x){ return clamp(x,0.,1.); } ${ds}
 vec3 path(float a){ float sp = 5.2 + 2.9*aB.x; float d = a*sp*(1.+.10*a); float out1 = smoothstep(5.6, 12.5, d); float ang = aA.y*3.14159; vec2 dir = vec2(cos(ang)*1.25, abs(sin(ang))*.95 + .18); float w = .42 + .42*aA.z;
 vec3 p = vec3(dir.x*w*.85, 1.28 + (dir.y-.45)*w*1.05, -4.6 + d); p.xy += dir*vec2(3.4,3.3)*out1*(.35+aB.w)*(1.+max(d-6.,0.)*.10); p += vec3(sin(a*9.+aB.y*9.), sin(a*11.+aB.z*9.), 0.)*.11*(.6+out1); p.y -= .55*smoothstep(3.6,0.,d); return p; }
 void main(){ float a = uTime - aA.x; vec3 p0 = path(a), p1 = path(a+.03), f = normalize(p1-p0), r = normalize(cross(vec3(0.,1.,0.), f)), u = cross(f,r); float bank = sin(a*5.+aB.z*6.)*.7; vec3 r2 = r*cos(bank)+u*sin(bank); u = cross(f,r2); r = r2;
 float ph = uTime*(58.+16.*aB.w) + aB.x*40., fl = sin(ph)*.95+.12, fl2 = sin(ph-.95)*1.05; vec3 q = position; float s = sign(q.x); vec3 n = vec3(0.,1.,0.);
 if(aK > .5){ float x = abs(q.x); float x1 = min(x, .14), x2 = max(x-.14, 0.); q.x = s*(x1*cos(fl) + x2*cos(fl+fl2*.75)); q.y += x1*sin(fl) + x2*sin(fl+fl2*.75); n = vec3(-s*sin(fl),cos(fl),0.); }
 float on = step(0., a)*step(a, 3.6); float sc = (1.05+.5*aB.w)*on; vec3 w = p0 + (r*q.x + u*q.y + f*q.z)*sc; vN = r*n.x+u*n.y; vP = w; vK = aK; vS = p0.z > .5 ? gobo(p0)*sunShadow(p0,0.,0.) : 0.; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,fragmentShader:"varying vec3 vN, vP; varying float vK, vS; uniform vec3 uSkyCol, uSunCol, uSunDir; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; float out1 = smoothstep(-2.5, 3., vP.z); vec3 al = mix(vec3(.030,.024,.022), vec3(.050,.036,.031), step(.5,vK)); float inMouth = smoothstep(5.,2.,vP.z); vec3 c = al*uSkyCol*(.55+.5*n.y+.35*abs(n.z))*(out1*1.1+.3)*(.75+.65*inMouth); float d = dot(n,uSunDir); c += al*uSunCol*vS*(max(d,0.)*.26 + step(.5,vK)*max(-d,0.)*.2); gl_FragColor = vec4(c, 1.); }"}));return b.frustumCulled=!1,b}function Ef(i,e){let t=Ut(55),n=new Float32Array(i*4),s=new Float32Array(i*2);for(let a=0;a<i;a++)n.set([t(),t(),t(),t()],a*4),s.set([t(),t()],a*2);let r=new Xe(Xr(i,{aA:[n,4],aB:[s,2]}),new gt({name:"motes",transparent:!0,depthWrite:!1,blending:ai,uniforms:Object.fromEntries(["uTime","uSunDir","uSunCol","uSkyCol","uGroundCol","uSunMap","uSunMat","tGobo","uTorchP","uTorchC","uTorchMap","uTorchJit","uDoor","uBeamDir","uBeamCol","uOculus","uCover","uBeamMap","uBeamMat","uSpillP","uSpillC"].map(a=>[a,be[a]]).concat([["uFocus",e]])),vertexShader:`attribute vec4 aA; attribute vec2 aB; uniform float uTime; uniform vec3 uSpillP, uSpillC; uniform vec2 uFocus; varying vec2 vUv; varying vec3 vC; ${en.replace("float ign","float ignUnused")}${ds}${Zs}${Vr}
 void main(){ vec3 box = cameraPosition.z < -26. ? vec3(7.,5.,7.) : vec3(5.,3.6,9.); vec3 c = cameraPosition + vec3(0.,.3,-box.z*.5); vec3 v = vec3(aB.x-.5, aB.y-.62, aA.w-.5)*.16; vec3 p = aA.xyz*box + v*uTime + vec3(sin(uTime*.7+aA.x*40.), cos(uTime*.6+aA.y*40.), sin(uTime*.5+aA.z*40.))*.09;
 vec3 o = c - box*.5; p = o + mod(p - o, box); vec3 e = vec3(0.);
 if(p.z > -1.){ e = uSunCol*gobo(p)*sunShadow(p,0.,0.)*.55 + uSkyCol*.05; } else if(p.z > uDoor.x-uDoor.w){ for(int i=0;i<${St};i++){ vec3 d = uTorchP[i].xyz-p; e += uTorchC[i]/(dot(d,d)+.25)*.34; } } else { float b = beamMask(p); if(b>.002) b *= beamShadow(p,0.,0.); e = uBeamCol*b*.8; e += uSpillC*doorVis(uSpillP,p)*.5 + uBeamCol*.004; }
 vec4 q = viewMatrix*vec4(p,1.); float z = -q.z; float s = .0022 + .0042*aA.w*aA.w; float coc = clamp(abs(z-uFocus.x)/max(z,.05)*uFocus.y, 0., 1.); float s2 = s + z*(.00035 + coc*.0105); vC = e*(s*s)/(s2*s2)*smoothstep(.15,.6,z)*smoothstep(8.,4.5,z)*(.55+.45*sin(uTime*(1.5+3.*aB.x)+aB.y*30.)); vUv = uv; q.xy += (uv-.5)*2.*s2; gl_Position = projectionMatrix*q; }`,fragmentShader:"varying vec2 vUv; varying vec3 vC; void main(){ float d = length(vUv-.5)*2.; gl_FragColor = vec4(vC*smoothstep(1.,.35,d), 1.); }"}));return r.frustumCulled=!1,r.renderOrder=30,r}function Rf(){let e=Ut(414),t=new Float32Array(360),n=new Float32Array(360);for(let a=0;a<90;a++)t.set([e(),e(),e(),e()],a*4),n.set([e(),e(),e(),e()],a*4);let s=Xr(90,{aA:[t,4],aB:[n,4]}),r=new Xe(s,new gt({name:"fallLeaves",side:kt,uniforms:{uTime:be.uTime,uSkyCol:be.uSkyCol,uSunCol:be.uSunCol,uSunDir:be.uSunDir,uSunMap:be.uSunMap,uSunMat:be.uSunMat,tGobo:be.tGobo,uGroundCol:be.uGroundCol,uIn:{value:Je.inhale}},vertexShader:`attribute vec4 aA, aB; uniform float uTime, uIn; varying vec2 vUv; varying vec3 vC; varying vec3 vN; float sat(float x){ return clamp(x,0.,1.); } ${ds}
 void main(){ float life = 4.2 + aB.w*2.; float ph = uTime/life + aA.w; float k = fract(ph), cyc = floor(ph); vec3 r = fract(aA.xyz + cyc*vec3(.37,.71,.53)); vec3 s = vec3((r.x-.5)*9., 2.2 + r.y*4.8, 2.5 + r.z*14.); float age = k*life; vec3 p = s + vec3(sin(age*1.9+aB.x*9.)*.45, -age*(.5+.3*aB.y), cos(age*1.5+aB.z*9.)*.35);
 float pull = smoothstep(uIn, uIn+1.6, uTime)*smoothstep(0.,.8,k); vec3 mouth = vec3(0., 1.2, -2.5); vec3 d = mouth - p; float far = length(d); p = mix(p, mouth + (p-mouth)*vec3(.12,.2,.1), pow(pull, 2.2)*smoothstep(0.,1.,k)*smoothstep(18.,4.,far)); p.y = max(p.y, .10 + .05*aB.x);
 float spin = age*(2.5+3.*aB.x)*(1.+2.*pull) + aB.y*9.; vec3 ax = normalize(aB.xyz-.5+1e-3); vec3 q = vec3((uv.x-.5)*.055, 0., (uv.y-.5)*.12)*(.7+.7*aB.w)*smoothstep(0.,.06,k)*smoothstep(1.,.95,k); float c = cos(spin), sn = sin(spin); q = q*c + cross(ax,q)*sn + ax*dot(ax,q)*(1.-c); vec3 n = vec3(0.,1.,0.); n = n*c + cross(ax,n)*sn + ax*dot(ax,n)*(1.-c);
 vec3 w = p + q; float v = p.z > 0. ? gobo(p)*sunShadow(p,0.,0.) : 0.; vec3 al = mix(vec3(.20,.13,.035), vec3(.10,.15,.03), step(.55,aB.z)); vC = al*(uSkyCol*smoothstep(-2.,3.,p.z) + uSunCol*v*(.25+.75*abs(dot(n,uSunDir)))*.8); vUv = uv; vN = n; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,fragmentShader:"varying vec2 vUv; varying vec3 vC; varying vec3 vN; void main(){ vec2 p = vUv*2.-1.; if(abs(p.x) > (1.-p.y*p.y)*.95) discard; gl_FragColor = vec4(vC*(1.-.3*exp(-abs(p.x)*18.)), 1.); }"}));return r.frustumCulled=!1,r}function Cf(){let e=Ut(77),t=new Dt;t.block(0,0,0,1,.8,1.2,{r:.22,seg:1,fine:!1,amp:.1,chip:.1,rnd:.3});let n=t.geometry(),s=new Float32Array(920),r=new Float32Array(920);for(let c=0;c<230;c++){let l=e()<.62,h=e(),u=l?e()<.7?(e()<.5?-1:1)*Ke(.75,1.15,e()):Ke(-1,1,e()):Ke(-1.1,1.1,e()),f=l?re.slabZ+.06+e()*.3:Ke(-15,-25,e()),d=l?2.7:Ke(3.2,4.6,e());s.set([u,re.floorY+d,f,Je.door+(l?h*2.9:.05+h*h*2.6)],c*4),r.set([e(),e(),e(),e()],c*4)}let a=new Gi;a.index=n.index,a.setAttribute("position",n.attributes.position),a.setAttribute("normal",n.attributes.normal),a.setAttribute("aA",new Wt(s,4)),a.setAttribute("aB",new Wt(r,4)),a.instanceCount=230;let o=new Xe(a,new gt({name:"debris",uniforms:{uTime:be.uTime,uTorchP:be.uTorchP,uTorchC:be.uTorchC},vertexShader:`attribute vec4 aA, aB; uniform float uTime; varying vec3 vP, vN; varying float vS; void main(){ float t = uTime - aA.w, fl = ${(re.floorY+.02).toFixed(3)}, h = aA.y - fl, g = 9.4, t1 = sqrt(2.*h/g), v1 = g*t1*(.16+.14*aB.y), t2 = 2.*v1/g; float tt = clamp(t, 0., t1+t2); vec3 p = aA.xyz; vec2 dr = (aB.xz-.5)*vec2(.5,.7); if(tt < t1) p.y -= .5*g*tt*tt; else { float s = tt-t1; p.y = fl + v1*s - .5*g*s*s; } p.xz += dr*max(tt-t1*.1, 0.)*.8; float sp = tt*(6.+14.*aB.w), c = cos(sp), sn = sin(sp); vec3 ax = normalize(aB.zxy-.5+1e-3); float sc = (.010+.050*aB.y*aB.y*aB.y)*step(0., t); vec3 q = position*sc; q = q*c + cross(ax,q)*sn + ax*dot(ax,q)*(1.-c); vec3 n = normal*c + cross(ax,normal)*sn + ax*dot(ax,normal)*(1.-c); vP = p+q; vN = n; vS = aB.x; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`,fragmentShader:`varying vec3 vP, vN; varying float vS; uniform vec4 uTorchP[${St}]; uniform vec3 uTorchC[${St}]; void main(){ vec3 n = normalize(vN), c = vec3(.004); for(int i=0;i<${St};i++){ vec3 d = uTorchP[i].xyz-vP; float d2 = dot(d,d); c += uTorchC[i]*(.15+max(dot(n,d)/sqrt(d2),0.))/(d2+.12); } gl_FragColor = vec4(c*mix(.16,.34,vS), 1.); }`}));return o.frustumCulled=!1,o}var ql=`
uvec2 _h(uvec2 v){ v = v*1664525u+1013904223u; v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u; v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u; return v; }
vec2 h22(ivec2 p, ivec2 per, int s){ p = ((p % per) + per) % per; return vec2(_h(uvec2(p + ivec2(s*131, s*57)) + 7u) >> 8u) / 16777215.; }
float h21(ivec2 p, ivec2 per, int s){ return h22(p, per, s).x; }
float gn(vec2 p, ivec2 per, int s){
 ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i);
 vec2 u = f*f*f*(f*(f*6.-15.)+10.); float r[4];
 for(int k=0;k<4;k++){ ivec2 o = ivec2(k&1, k>>1); float a = h21(i+o, per, s)*6.2831853; r[k] = dot(vec2(cos(a), sin(a)), f - vec2(o)); }
 return mix(mix(r[0], r[1], u.x), mix(r[2], r[3], u.x), u.y) * 1.42;
}
float fbm(vec2 p, ivec2 per, int oct, int s){ float a=.5, v=0.; for(int i=0;i<oct;i++){ v += a*gn(p, per, s+i); p *= 2.; per *= 2; a *= .5; } return v; }
float ridged(vec2 p, ivec2 per, int oct, int s){ float a=.5, v=0.; for(int i=0;i<oct;i++){ v += a*(1.-abs(gn(p, per, s+i))*1.6); p *= 2.; per *= 2; a *= .5; } return v; }
// x: F1, y: F2, z: \uC140 \uB09C\uC218, w: \uC140 \uB09C\uC2182
vec4 wor(vec2 p, ivec2 per, int s, float jit){
 ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i); vec4 r = vec4(9.,9.,0.,0.);
 for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 o = ivec2(x,y); vec2 h = h22(i+o, per, s); float d = length(vec2(o) + .5 + (h-.5)*jit - f); if(d<r.x){ r.y=r.x; r.x=d; r.zw=h22(i+o, per, s+9); } else if(d<r.y) r.y=d; }
 return r;
}
float sst(float a, float b, float x){ return smoothstep(a,b,x); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
float bx(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
`,$v={stone:{size:1024,bump:7,glsl:`
 vec4 H(vec2 uv){
 vec2 w = vec2(fbm(uv*3., ivec2(3), 4, 11), fbm(uv*3., ivec2(3), 4, 23));
 vec2 p = uv + w*.07;
 float big = fbm(p*4., ivec2(4), 7, 1);
 float strata = fbm(vec2(p.x*3., p.y*22.), ivec2(3,22), 4, 41)*.35;
 vec4 a = wor(p*19., ivec2(19), 5, 1.); vec4 b = wor(p*47., ivec2(47), 6, 1.);
 float pa = sst(.34,.0,a.x)*step(.84,a.z)*(.4+.6*a.w); float pb = sst(.36,.04,b.x)*step(.72,b.z)*(.4+.6*b.w);
 vec2 w2 = vec2(fbm(uv*16., ivec2(16), 3, 17), fbm(uv*16., ivec2(16), 3, 19)); vec4 c = wor(uv*3.+w*.55+w2*.10, ivec2(3), 31, 1.);
 float crack = sst(.030+.03*w.x,.0,c.y-c.x)*sst(.08,.42,fbm(uv*2., ivec2(2), 3, 71)+w2.y*.3);
 float grain = gn(uv*95., ivec2(95), 2)*.6 + gn(uv*190., ivec2(190), 3)*.5 + gn(uv*380., ivec2(380), 4)*.35; big += ridged(p*6., ivec2(6), 4, 81)*.22-.12;
 float h = .55 + big*.42 + strata*.22 - pa*.15 - pb*.06 - crack*.26 + grain*.03;
 float lich = sst(.12,.34, fbm(uv*6.+w*2., ivec2(6), 5, 91))*sst(-.1,.25,fbm(uv*2., ivec2(2), 3, 95));
 return vec4(h, max(max(pa*.8,pb*.5),crack*.8), lich, sst(-.25,.45,fbm(vec2(uv.x*5.,uv.y*2.)+w, ivec2(5,2), 5, 61)));
 }
 vec4 C(vec2 uv, vec4 h, float cav){
 float t = fbm(uv*9., ivec2(9), 5, 51)*.5+.5;
 vec3 c = mix(vec3(.235,.212,.182), vec3(.44,.40,.34), t);
 c = mix(c, vec3(.33,.235,.15), h.w*.45);
 c *= mix(1., .36, h.y); c *= .72 + .5*h.x;
 c = mix(c, mix(vec3(.43,.45,.37), vec3(.50,.47,.34), t), h.z*.42);
 c *= mix(.68, 1.1, cav);
 return vec4(c, clamp(.86 - .16*t + h.y*.14 + h.z*.08, .0, 1.));
 }`},moss:{size:512,bump:5,glsl:`
 vec4 H(vec2 uv){
 vec2 w = vec2(fbm(uv*5., ivec2(5), 3, 11), fbm(uv*5., ivec2(5), 3, 13));
 vec4 a = wor(uv*34.+w*2., ivec2(34), 3, 1.), b = wor(uv*71.+w*3., ivec2(71), 4, 1.);
 float cl = fbm(uv*6.+w, ivec2(6), 5, 8);
 float h = .5 + cl*.35 + (1.-a.x)*.22 + (1.-b.x)*.13 + gn(uv*200., ivec2(200), 9)*.05;
 return vec4(h, a.z, b.z, cl*.5+.5);
 }
 vec4 C(vec2 uv, vec4 h, float cav){
 vec3 c = mix(vec3(.034,.058,.012), vec3(.115,.155,.030), h.x*h.x*1.3);
 c = mix(c, vec3(.17,.15,.045), sst(.72,1.,h.y)*.5); c *= mix(.45,1.15,cav);
 return vec4(c, .95);
 }`},bark:{size:1024,bump:9,glsl:`
 vec4 H(vec2 uv){
 vec2 w = vec2(fbm(uv*vec2(4.,2.), ivec2(4,2), 4, 21), 0.);
 vec2 p = uv + w*.09;
 float r = ridged(vec2(p.x*13., p.y*2.), ivec2(13,2), 5, 1);
 float f = fbm(vec2(p.x*60., p.y*5.), ivec2(60,5), 3, 5);
 vec4 k = wor(uv*vec2(5.,3.)+w, ivec2(5,3), 9, 1.);
 float knot = sst(.3,.0,k.x)*step(.72,k.z);
 float ring = sst(.5,.9,abs(gn(vec2(uv.x*2., uv.y*36.), ivec2(2,36), 44)));
 float h = r*.72 + f*.13 + knot*.16 - ring*.07;
 return vec4(h, knot, ring, fbm(uv*5., ivec2(5), 4, 77)*.5+.5);
 }
 vec4 C(vec2 uv, vec4 h, float cav){
 vec3 c = mix(vec3(.062,.046,.034), vec3(.27,.225,.175), clamp(h.x*1.15-.12,0.,1.));
 c = mix(c, vec3(.21,.215,.17), sst(.52,.8,h.w)*.45); c *= mix(.35,1.1,cav);
 return vec4(c, .86);
 }`},litter:{size:1024,bump:8,glsl:`
 vec4 H(vec2 uv){
 float base = fbm(uv*7., ivec2(7), 6, 3);
 vec4 best = vec4(.18+base*.18, 0., 0., 0.);
 for(int L=0; L<4; L++){
 int N = 9 + L*3; vec2 p = uv*float(N); ivec2 c = ivec2(floor(p));
 for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
 ivec2 q = c+ivec2(x,y); vec2 r = h22(q, ivec2(N), 100+L*7), r2 = h22(q, ivec2(N), 103+L*7);
 if(r2.y < .25) continue;
 vec2 d = rot(r.x*6.283 + r2.x*3.)*(p - vec2(q) - .5 - (r-.5)*.9);
 float len = mix(.42,.8,r2.x), wd = len*mix(.28,.5,r.y); float t = d.x/len;
 float e = abs(d.y) - wd*(1.-t*t)*(.75-.35*t);
 if(abs(t) < 1. && e < 0.){
 float curl = (-e/wd); float vein = sst(.045,.0,abs(d.y)) + .5*sst(.1,.0,abs(fract((d.x - abs(d.y)*.8)*9./len)-.5));
 float h = .36 + float(L)*.11 + (r2.x-.5)*.2 + d.x*(r.x-.5)*.5 + d.y*(r.y-.5)*.9 + curl*.05 - vein*.02;
 if(h > best.x) best = vec4(h, 1., r2.x, vein*.6);
 }
 }
 }
 return best;
 }
 vec4 C(vec2 uv, vec4 h, float cav){
 float n = fbm(uv*20., ivec2(20), 4, 15)*.5+.5;
 vec3 soil = mix(vec3(.022,.016,.010), vec3(.062,.044,.028), n);
 vec3 lf = mix(vec3(.105,.058,.022), vec3(.22,.135,.052), h.z); lf = mix(lf, vec3(.09,.105,.032), step(.8,h.z)*.8);
 vec3 c = mix(soil, lf*(.7+.5*n)*(1.-h.w*.3), h.y); c *= mix(.3,1.1,cav);
 return vec4(c, mix(.95,.7,h.y));
 }`},relief:{size:2048,bump:15,wrap:!0,glsl:`
 float eye(vec2 p, float r){ float d = length(p); return max(sst(.018,.0,abs(d-r)-.012), sst(.02,.0,d-r*.42)); }
 float glyph(vec2 p, float id, float id2){ // p\u2208\xB1.5
 float d = 9.;
 if(id < .16){ d = min(abs(length(p)-.24)-.045, length(p)-.09); d = min(d, bx(vec2(abs(p.x)-.34,p.y), vec2(.03,.22), .02)); }
 else if(id < .32){ float a = atan(p.y,p.x), r = length(p); d = abs(r-.06-.052*(a+3.1416)/1.5708*.72)-.032; d = min(d, abs(r-.36)-.03); }
 else if(id < .48){ d = min(eye(vec2(0.),0.)+9., min(abs(length(vec2(abs(p.x)-.16,p.y-.1))-.085)-.03, length(vec2(abs(p.x)-.16,p.y-.1))-.03)); d = min(d, bx(p-vec2(0.,-.18), vec2(.24,.05), .03)); d = min(d, bx(vec2(abs(p.x)-.08,p.y+.29), vec2(.035,.05), .02)); d = min(d, bx(p-vec2(0.,.01), vec2(.035,.09), .03)); d = min(d, bx(p-vec2(0.,.32), vec2(.3,.035), .02)); }
 else if(id < .64){ for(int i=0;i<3;i++) d = min(d, bx(p-vec2(0.,-.25+.18*float(i)), vec2(.32,.05), .03)); for(int i=0;i<3;i++) d = min(d, length(p-vec2(-.22+.22*float(i),.3))-.07); }
 else if(id < .8){ vec2 q = vec2(abs(p.x), p.y); d = bx(q-vec2(0.,-.3),vec2(.36,.05),.01); d = min(d, bx(q-vec2(0.,-.17),vec2(.27,.05),.01)); d = min(d, bx(q-vec2(0.,-.04),vec2(.18,.05),.01)); d = min(d, bx(q-vec2(0.,.12),vec2(.1,.09),.01)); d = min(d, length(p-vec2(0.,.33))-.07); }
 else { d = abs(bx(p, vec2(.3,.3), .05))-.03; d = min(d, abs(bx(rot(.785)*p, vec2(.15,.15), .02))-.03); d = min(d, length(p)-.055); }
 if(id2 > .6) d = min(d, length(p-vec2(.36,.36))-.05);
 return d;
 }
 float emb(float d, float w){ return sst(w, -w, d); }
 float band(vec2 uv, int row){ // \uAE00\uC790 8\uCE78 + \uB1CC\uBB38 \uD14C\uB450\uB9AC (uv.y 0..1)
 float h = 0.; vec2 p = uv*vec2(8.,1.);
 float y = uv.y;
 if(y > .22 && y < .78){
 vec2 q = vec2(p.x, (y-.22)/.56); ivec2 c = ivec2(floor(q)); vec2 f = fract(q)-.5; vec2 r = h22(ivec2(c.x, row), ivec2(8,4), 5);
 float fr = bx(f, vec2(.45,.46), .14); h = emb(fr,.012)*.55; h -= emb(abs(fr+.055)-.014,.008)*.3;
 h += emb(glyph(f*1.18, r.x, r.y),.02)*.4;
 } else {
 float s = y < .5 ? y/.22 : (1.-y)/.22; vec2 q = vec2(fract(uv.x*16.)-.5, s);
 h = emb(abs(s-.5)-.34,.02)*.35;
 float fx = q.x*(y<.5?1.:-1.); float d = min(bx(vec2(fx, s-.27),vec2(.4,.06),.01), min(bx(vec2(fx-.34,s-.5),vec2(.06,.28),.01), min(bx(vec2(fx-.06,s-.73),vec2(.33,.06),.01), min(bx(vec2(fx+.2,s-.6),vec2(.06,.17),.01), bx(vec2(fx-.02,s-.49),vec2(.17,.05),.01)))));
 h += emb(d,.02)*.45;
 }
 return h;
 }
 float skull(vec2 p){
 float d = length((p-vec2(0.,.1))/vec2(.33,.3))-1.; d *= .3; d = min(d, bx(p-vec2(0.,-.22), vec2(.19,.14), .08));
 float h = emb(d,.05)*.75 + .2*emb(d+.09,.08);
 vec2 q = vec2(abs(p.x),p.y); h -= emb(length((q-vec2(.135,.05))/vec2(1.,1.1))-.085,.02)*.7; h -= emb(bx(q-vec2(0.,-.085),vec2(.032,.045),.03),.014)*.6;
 float t = max(abs(p.y+.25)-.075, abs(p.x)-.16); h -= emb(max(abs(fract(p.x*13.)-.5)-.1, t),.03)*.35; h -= emb(max(abs(p.y+.25)-.009,abs(p.x)-.16),.01)*.35;
 return h;
 }
 float panel(vec2 p, int k){ // x\u2208\xB1.5, y\u2208\xB1.635
 float fr = bx(p, vec2(.475,.61), .03); float h = emb(abs(fr+.03)-.022,.008)*.6; h += emb(length(vec2((fract(p.x*12.)-.5)/12., abs(p.y)-.535))-.024,.01)*.45;
 if(fr > -.06) return h;
 if(k == 0){ // \uACE0\uB9AC\uB208 \uBE44\uC758 \uC2E0
 vec2 q = vec2(abs(p.x), p.y); float d = bx(p-vec2(0.,-.02), vec2(.3,.27), .12); h += emb(d,.03)*.35;
 float e = length(q-vec2(.14,.08)); h += emb(abs(e-.085)-.028,.012)*.45; h -= emb(e-.05,.02)*.3;
 h += emb(seg(p,vec2(0.,.1),vec2(0.,-.05))-.04,.02)*.35; h += emb(length(q-vec2(.045,-.07))-.035,.015)*.25;
 h += emb(abs(bx(p-vec2(0.,-.17), vec2(.19,.05),.05))-.018,.01)*.4; h += emb(bx(vec2(q.x-.15,p.y+.25),vec2(.022,.09),.02),.01)*.45; h += emb(bx(vec2(abs(q.x-.045)-.0,p.y+.235),vec2(.022,.05),.015),.01)*.4;
 float a = (p.x+.5)*11.; float top = .44-.35*p.x*p.x*1.4; h += emb(max(abs(fract(a)-.5)-.36, max(p.y-top,.27-p.y)*6.),.08)*.4; h += emb(abs(length(q-vec2(.385,-.02))-.05)-.02,.01)*.4;
 } else if(k == 1){ // \uB62C\uB9AC \uD2BC \uBC40
 float a = atan(p.y,p.x), r = length(p); float t = (r - .055*(a+3.14159)/6.28318)/.11; float ring = fract(t)-.5; float id = floor(t);
 if(r < .43 && id >= 0.){ h += emb(abs(ring)-.36,.1)*.55; h -= emb(abs(length(vec2(fract(a*(3.+id*3.)+.5)-.5, ring*1.1))-.3)-.05,.06)*.2; }
 h += emb(length(p)-.05,.02)*.35; vec2 q = p-vec2(.28,-.36); h = max(h, emb(bx(q,vec2(.15,.075),.05),.015)*.8 - emb(length(q-vec2(-.02,.02))-.022,.012)*.5 - emb(abs(q.y+.03)-.006,.006)*step(-.06,q.x)*.4);
 } else if(k == 2){ // \uD574\uACE8 \uBCBD
 vec2 q = p*2.16; vec2 f = fract(q)-.5; if(abs(q.x)<1. && abs(q.y)<1.) h += skull(f*1.04)*.95;
 } else { // \uD0DC\uC591 \uACC4\uB2E8
 float r = length(p-vec2(0.,.08)), a = atan(p.y-.08,p.x); h += emb(r-.13,.02)*.35; h += emb(abs(r-.17)-.014,.008)*.4; float ry = abs(fract(a*16./6.28318)-.5); h += emb(max(ry-.42*(1.-(r-.19)/.17), max(.2-r, r-.36)),.06)*.45;
 vec2 q = p-vec2(0.,.08); h += emb(min(abs(length(vec2(abs(q.x)-.05,q.y-.025))-.022)-.008, bx(q-vec2(0.,-.045),vec2(.055,.012),.01)),.008)*.35;
 for(int i=0;i<4;i++) h = max(h, emb(bx(p-vec2(0.,-.4+.055*float(i)),vec2(.4-.085*float(i),.028),.004),.006)*(.35+.1*float(i)));
 }
 return h;
 }
 vec4 H(vec2 uv){
 float h; float wear = fbm(uv*vec2(10.,10.), ivec2(10), 5, 3);
 vec2 w = vec2(fbm(uv*14., ivec2(14), 3, 5), fbm(uv*14., ivec2(14), 3, 6))*.0035; vec2 p = uv + w;
 if(uv.y > .5){ h = band(vec2(p.x, fract(p.y*4.)), int(floor(p.y*4.))); }
 else { vec2 q = vec2(p.x*4., p.y*2.); int k = int(floor(q.x)) & 3; h = panel(vec2(fract(q.x)-.5, (clamp(q.y,0.,1.)-.5)*1.27), k); }
 float ch = sst(.16,.42, fbm(uv*23., ivec2(23), 4, 33)); h = mix(h, h*.35, ch*.75);
 h = h*.52 + wear*.05 + gn(uv*300., ivec2(300), 7)*.012 + .1;
 vec4 b = wor(uv*90., ivec2(90), 6, 1.); h -= sst(.34,.06,b.x)*step(.7,b.z)*.035;
 return vec4(h, ch, wear*.5+.5, 0.);
 }
 vec4 C(vec2 uv, vec4 h, float cav){ return vec4(vec3(h.x), cav); }`},hoard:{size:1024,bump:7,glsl:`
 vec4 H(vec2 uv){ vec4 best = vec4(.1+.1*fbm(uv*9., ivec2(9), 4, 3), 0., 0., 0.);
 for(int L=0; L<5; L++){ int N = 11 + L; vec2 p = uv*float(N); ivec2 c = ivec2(floor(p)); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 q = c+ivec2(x,y); vec2 r = h22(q, ivec2(N), 200+L*7), r2 = h22(q, ivec2(N), 203+L*7); vec2 d = p - vec2(q) - .5 - (r-.5)*.95; vec2 tl = (r2-.5)*1.15; d *= 1.+abs(tl)*.55; float R = .40+.08*r.x, l = length(d)/R; if(l < 1.){ float rim = sst(.05,.0,abs(l-.9)-.045); float dots = sst(.2,.0,length(vec2((l-.7)*2.4,(fract(atan(d.y,d.x)*3.183)-.5)*.5))-.1); float in2 = sst(.06,-.02,l-.34); float h = .25 + float(L)*.1 + (r2.x-.5)*.16 + dot(d,tl)*.55 + rim*.03 + dots*.016 + in2*.018; if(h > best.x) best = vec4(h, 1., r2.y, rim); } } }
 return best; }
 vec4 C(vec2 uv, vec4 h, float cav){ return vec4(vec3(cav), .25+.3*h.z); }`},coin:{size:256,bump:5,glsl:`
 vec4 H(vec2 uv){ vec2 p = uv*2.-1.; float r = length(p), a = atan(p.y,p.x); float h = sst(.045,.0,abs(r-.9)-.05)*.5;
 vec2 q = vec2(abs(p.x),p.y); h += sst(.03,.0,length(vec2(r-.74, (fract(a*24./6.28318)-.5)*.17))-.035)*.35;
 float ry = abs(fract(a*12./6.28318)-.5); h += sst(.03,-.03,max((ry-.45*(1.-(r-.36)/.26)), max(.36-r,r-.62)))*.35; h += sst(.05,-.02,r-.33)*.28;
 h -= sst(.02,.0,length((q-vec2(.12,.07))/vec2(1.3,1.))-.05)*.25; h -= sst(.02,.0,bx(p-vec2(0.,-.13),vec2(.11,.02),.02))*.25; h += sst(.02,.0,seg(p,vec2(0.,.06),vec2(0.,-.04))-.025)*.16;
 h += fbm(uv*8., ivec2(8), 4, 3)*.12; return vec4(h, 0., 0., 0.); }
 vec4 C(vec2 uv, vec4 h, float cav){ return vec4(vec3(cav), .3); }`}},Qv=i=>`${ql}${i}
varying vec2 vUv; void main(){ gl_FragColor = H(vUv); }`,ex=`varying vec2 vUv; uniform sampler2D tH; uniform float px, bump; void main(){
 vec4 h = texture2D(tH, vUv);
 float l = texture2D(tH, vUv-vec2(px,0.)).x, r = texture2D(tH, vUv+vec2(px,0.)).x, d = texture2D(tH, vUv-vec2(0.,px)).x, u = texture2D(tH, vUv+vec2(0.,px)).x;
 vec2 g = vec2(l-r, d-u)*bump; vec3 n = normalize(vec3(g, 1.));
 float cav = 0., w = 0.;
 for(int i=0;i<24;i++){ float a = float(i)*2.39996, s = sqrt(float(i)+.5)*3.2; float k = 1./(1.+s*.08); cav += clamp((texture2D(tH, vUv+vec2(cos(a),sin(a))*s*px).x - h.x)*9., -1., 1.)*k; w += k; }
 cav = clamp(1. - max(cav/w, -.25)*1.15, 0., 1.);
 gl_FragColor = vec4(n.xy*.5+.5, h.x, cav); }`,tx=i=>`${ql}${i}
varying vec2 vUv; uniform sampler2D tH, tN; void main(){ vec4 h = texture2D(tH, vUv); vec4 c = C(vUv, h, texture2D(tN, vUv).w); gl_FragColor = vec4(sqrt(max(c.rgb,0.)), c.a); }`,nx=`${ql} varying vec2 vUv; void main(){ float s=0.; for(int i=0;i<16;i++){ float a=float(i)*2.39996, r=sqrt(float(i)+.5)*.0026; vec2 uv=vUv+vec2(cos(a),sin(a))*r;
 vec2 w = vec2(fbm(uv*9., ivec2(9), 3, 5), fbm(uv*9., ivec2(9), 3, 6)); float big = fbm(uv*3.+w*.25, ivec2(3), 3, 1); vec4 c = wor(uv*26.+w*1.5, ivec2(26), 3, 1.);
 s += sst(.02,.13, big + (c.x-.42)*.34); } gl_FragColor = vec4(vec3(s/16.),1.); }`,lc=class{constructor(e,t=1){this.r=e,this.k=t,this.sets=Object.entries($v).map(([n,s])=>({name:n,...s,h:sn(Qv(s.glsl)),c:sn(tx(s.glsl),{tH:{value:null},tN:{value:null}})})),this.n=sn(ex,{tH:{value:null},px:{value:0},bump:{value:1}}),this.gobo=sn(nx),this.materials=[this.n,this.gobo,...this.sets.flatMap(n=>[n.h,n.c])]}run(){let{r:e,k:t}=this,n=Math.min(4,e.capabilities.getMaxAnisotropy()),s={},r=f=>{let d=new Ht(f,f,{type:Jt,format:nn,depthBuffer:!1,generateMipmaps:!0,minFilter:Kn,magFilter:Ct,wrapS:Xn,wrapT:Xn});return d.texture.anisotropy=n,d};for(let f of this.sets){let d=Math.max(256,f.size*t),v=new Ht(d,d,{type:Zt,depthBuffer:!1,minFilter:Ct,magFilter:Ct,wrapS:Xn,wrapT:Xn}),_=r(d),g=r(d);hn(e,v,f.h),this.n.uniforms.tH.value=v.texture,this.n.uniforms.px.value=1/d,this.n.uniforms.bump.value=f.bump*(d/f.size),hn(e,_,this.n),f.c.uniforms.tH.value=v.texture,f.c.uniforms.tN.value=_.texture,hn(e,g,f.c),v.dispose(),s[f.name+"N"]=_.texture,s[f.name+"C"]=g.texture}let a=r(512);hn(e,a,this.gobo),s.gobo=a.texture;for(let f of this.materials)f.dispose();let o=Ut(77),c=new Uint8Array(256*256*4);for(let f=0;f<c.length;f++)c[f]=o()*256;let l=new rs(c,256,256,nn,Jt);l.wrapS=l.wrapT=Xn,l.minFilter=l.magFilter=Ct,l.needsUpdate=!0;let h=new Uint8Array(32**3);for(let f=0;f<h.length;f++)h[f]=o()*256;let u=new Fi(h,32,32,32);return u.format=Si,u.type=Jt,u.wrapS=u.wrapT=u.wrapR=Xn,u.minFilter=u.magFilter=Ct,u.unpackAlignment=1,u.needsUpdate=!0,s.noise2=l,s.noise3=u,s}};var An=re.isl,rr=re.floorY,Mn={s:.178,x:An.x,y:rr+af.y+.325,z:An.z-.02},xs=i=>(i.layers.enable(Ti),i);function If(i){let e=new ii,t=Ut(21);e.background=new bt(.012,.0095,.008);let n=(l,h,u,f,d,v,_=!0)=>{let g=new Xe(l,new Gs({color:new bt(h[0]*u,h[1]*u,h[2]*u),side:kt}));return g.position.set(f,d,v),_&&g.lookAt(0,0,0),e.add(g),g},s=[1,.66,.26],r=[1,.9,.7],a=[.35,.62,.72];n(new Sr(1.5,32),r,46,0,8.2,2.6),n(new Vt(1.5,7),r,1.6,-1.4,4,3.4),n(new Vt(1.2,6),r,1.1,2.1,4,2.4),n(new Vt(9,1.5),s,1.25,0,-2.1,5.2),n(new Vt(4,1.2),s,1.5,4.2,-1.2,2.2),n(new Vt(4,1.3),s,1.1,-4.4,-1.2,2);for(let l=0;l<90;l++){let h=t()*yt,u=3+t()*3;n(new Vt(.1+t()*.4,.06+t()*.3),s,2+t()*t()*26,Math.sin(h)*u,-2.6+t()*2.2,Math.cos(h)*u)}for(let l=0;l<9;l++){let h=l/9*yt+.3;n(new Vt(.9,5),l%3?s:a,.1+t()*.16,Math.sin(h)*8,1,Math.cos(h)*8)}let o=new js(i),c=o.fromScene(e,.012,.1,60,{size:256});return o.dispose(),c.texture}var Xl=`
 vec3 gold = vec3(1., .66, .235);
 float gn = texture2D(tNoise2, gp.xy*.11+gp.z*.07).x*.6 + texture2D(tNoise2, gp.yz*.31+gp.x*.2).y*.4;`,Pf=i=>`
 const int NP = 25; vec4 pl(int i){ float k = float(i);
 if(i == 0) return vec4(0.,0.,1.,.40); if(i < 9){ float a = (k-1.)*.785398; return vec4(vec2(cos(a),sin(a))*.60, .80, .66); } if(i < 17){ float a = (k-9.)*.785398 + .3927; return vec4(vec2(cos(a),sin(a))*.96, .28, .985); } float a = (k-17.)*.785398; return vec4(vec2(cos(a),sin(a))*.70, -.714, .70); }
 float enter(vec3 o, vec3 d, out vec3 n){ float t0 = -1e3, t1 = 1e3; for(int i=0;i<NP;i++){ vec4 p = pl(i); float l = length(p.xyz); p /= l; float dn = dot(p.xyz,d), h = p.w - dot(p.xyz,o); if(dn < 0.){ float t = h/dn; if(t > t0){ t0 = t; n = p.xyz; } } else t1 = min(t1, h/max(dn,1e-6)); } return t0 < t1 && t0 > 0. ? t0 : -1.; }
 float leave(vec3 o, vec3 d, out vec3 n){ float t1 = 1e3; for(int i=0;i<NP;i++){ vec4 p = pl(i); p /= length(p.xyz); float dn = dot(p.xyz,d); if(dn > 1e-5){ float t = (p.w - dot(p.xyz,o))/dn; if(t < t1){ t1 = t; n = p.xyz; } } } return max(t1, 0.); }
 vec3 gem(vec3 o, vec3 d, vec3 absorb, mat3 toW, out float hit){ vec3 n; float t = enter(o,d,n); hit = step(0.,t); if(t < 0.) return vec3(0.); vec3 p = o+d*t; float f = .05 + .95*pow(1.-abs(dot(n,d)),5.); vec3 col = envMap(toW*reflect(d,n), .04)*f; vec3 r = refract(d,n,1./1.58), thr = vec3(1.-f);
 for(int i=0;i<${i};i++){ vec3 m; float s = leave(p,r,m); p += r*s; thr *= exp(-absorb*s); vec3 q = refract(r,-m,1.58); if(dot(q,q) > 0.){ float g = .05 + .95*pow(1.-abs(dot(r,m)),5.); col += thr*(1.-g)*envMap(toW*q, .08)*1.25; thr *= g*1.6 + .25; } r = reflect(r,m); }
 return col + thr*envMap(toW*r, .3)*.5; }`;function Df({sculpt:i}){let e=new gn,t=Ut(70707),s=wn({name:"mask",zone:"chb",aux:!0,env:2.2,use:["tNoise2","tStoneN"],pars:"varying vec3 vO; varying vec4 vM;",vert:{pars:"attribute vec4 aMat; varying vec4 vM; varying vec3 vO;",world:"vO = position; vM = aMat;"},surface:`vec3 gp = vO*.9;${Xl}
 vec3 tn = (texture2D(tStoneN, vO.xy*.35).xyx*2.-1.)*vec3(1.,1.,0.); s.N = normalize(s.N + tn*.035 + (vec3(gn, fract(gn*7.), 0.)-.5)*.02);
 float cav = smoothstep(.15,.85,vA.x), edge = smoothstep(.5,.8,vA.y), dirt = (1.-cav)*.8 + smoothstep(.55,.8,gn)*.12;
 s.albedo = mix(gold, vec3(.30,.14,.04), clamp(dirt,0.,.85)); s.metal = 1.; s.rough = .20 + .16*gn + dirt*.35 - edge*.06; s.ao = mix(.25,1.,vA.x);
 float j = smoothstep(.35,.65,vM.x), sh = smoothstep(.35,.65,vM.z), co = smoothstep(.35,.65,vM.w), m = max(max(j,sh),co);
 vec3 jade = mix(vec3(.010,.155,.118), vec3(.045,.34,.25), gn); vec3 inlay = jade*j + vec3(.80,.74,.62)*sh + mix(vec3(.30,.022,.012), vec3(.50,.055,.025), gn)*co;
 s.albedo = mix(s.albedo, inlay*mix(.35,1.,cav), m); s.metal *= 1.-m; s.rough = mix(s.rough, .24, m); s.spec = 1.4;`}),r=xs(new Xe(i.goldMask,s));r.scale.setScalar(Mn.s),r.position.set(Mn.x,Mn.y,Mn.z),e.add(r);let a=(le,{rough:Ae=.26,aux:B=!1,extra:q="",use:J=[],pars:ue="",vert:_e,side:Ie,opt:Ge}={})=>wn({name:le,zone:"chb",aux:B,env:2.2,side:Ie,use:["tNoise2",...J],pars:ue,vert:_e,surface:`vec3 gp = vP*9.;${Xl} s.albedo = mix(gold, vec3(.38,.19,.06), smoothstep(.5,.85,gn)*.5); s.metal = 1.; s.rough = ${Ae.toFixed(2)} + .22*gn; ${q}`,opt:Ge}),o=xs(new Xe(i.sunDisc,a("disc",{aux:!0,rough:.33,extra:"s.ao = mix(.12,.9,vA.x*vA.x); s.albedo = mix(vec3(.13,.055,.018), vec3(.66,.38,.125)*(.8+.4*gn), smoothstep(.25,.95,vA.x)*(.55+.9*smoothstep(.45,.62,vA.y))); s.rough += (1.-vA.x)*.3;"})));o.scale.set(1.74,1.74,2.4),o.position.set(An.x,Mn.y+.78,An.z-.5),e.add(o);let c=(le,Ae,B)=>new D(Mn.x+le*Mn.s,Mn.y+Ae*Mn.s,Mn.z+B*Mn.s),l={value:0},h=new gt({name:"pupil",uniforms:{uGlow:l,tEnv:be.tEnv,uEnvI:be.uEnvI},vertexShader:"varying vec3 vN, vV; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal/vec3(1.,1.,.3)); vV = cameraPosition-w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:"varying vec3 vN, vV; uniform float uGlow, uEnvI; uniform samplerCube tEnv; void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = .04+.96*pow(1.-max(dot(n,v),0.),5.); gl_FragColor = vec4(vec3(.004,.006,.005) + textureLod(tEnv, reflect(-v,n), 1.).rgb*uEnvI*f*1.5 + vec3(.02,.9,.38)*uGlow*pow(max(dot(n,v),0.),5.), 1.); }"});for(let le of[-1,1]){let Ae=new Xe(new On(1,24,16),h);Ae.position.copy(c(le*1.06,4.255,1.5)),Ae.scale.set(.165*Mn.s,.165*Mn.s,.07*Mn.s),e.add(Ae)}let u=c(0,ix+.1,2.12),f=.475*Mn.s,d={uEnvI:be.uEnvI,tEnv:be.tEnv,uEnvLod:be.uEnvLod,uC:{value:u},uR:{value:f},uGlow:l},v=new Xe(new On(f*1.12,24,16),new gt({name:"emerald",uniforms:d,vertexShader:"varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`${en} uniform samplerCube tEnv; uniform float uEnvI, uEnvLod, uR, uGlow; uniform vec3 uC; varying vec3 vP; vec3 envMap(vec3 R, float r){ return textureLod(tEnv, R, uEnvLod*r*(2.-r)).rgb*uEnvI; } ${Pf(5)}
 void main(){ vec3 d = normalize(vP - cameraPosition), o = (cameraPosition - uC)/uR; o.z *= 1.; float h; vec3 c = gem(o, d, vec3(3.6,.30,1.5)*.9, mat3(1.), h); if(h < .5) discard; vec2 q = (vP.xy-uC.xy)/uR; float core = exp(-dot(q,q)*1.6); gl_FragColor = vec4(c*vec3(.5,1.5,.85) + vec3(.01,.55,.20)*uGlow*(.35+1.6*core), 1.); }`}));v.position.copy(u),e.add(v);let _=wn({name:"heap",zone:"chb",env:2.4,use:["tHoardN","tNoise2"],pars:"",surface:`vec3 hw = pow(abs(Ng), vec3(4.)); hw /= hw.x+hw.y+hw.z; vec3 hp = vP*1.02; vec4 Hy = texture2D(tHoardN, hp.xz), H2 = texture2D(tHoardN, hp.xz*.71+.37); Hy = H2.z > Hy.z+.12 ? H2 : Hy; vec4 Hx = texture2D(tHoardN, hp.zy), Hz = texture2D(tHoardN, hp.xy); vec4 H = Hx*hw.x + Hy*hw.y + Hz*hw.z; vec3 gp = vP*9.;${Xl} s.N = normalize(Ng + (vec3(0., Hx.y*2.-1., Hx.x*2.-1.)*hw.x + vec3(Hy.x*2.-1., 0., Hy.y*2.-1.)*hw.y + vec3(Hz.x*2.-1., Hz.y*2.-1., 0.)*hw.z)*1.25); s.albedo = mix(gold, vec3(.34,.16,.05), clamp(1.15-H.w,0.,1.)*.9); s.metal = 1.; s.rough = .30 + .2*gn; s.ao = H.w*H.w; s.direct = smoothstep(.3,.9,H.w);`}),g=xs(new Xe(cf(),_));e.add(g);let m=le=>{for(let Ae=0;Ae<60;Ae++){let B=le?(t()-.5)*3.9:t()*yt,q=1.2+5.2*Math.sqrt(t()),J=Math.sin(B)*q,ue=Math.cos(B)*q;if(kl(J,ue)>-.015)return[J,ue]}return[0,-3.4]},b=new D,M=new D(0,1,0),x=new Kt,w=new Kt,y=new rt,p=new D,S=new D,R=new D,E=(le,Ae,{front:B=!0,lift:q=0,tilt:J=.35,scale:ue=1,sink:_e=0,at:Ie=null,spin:Ge=!0})=>{let[Re,N]=Ie??m(B),Ne=.05,st=zn(Re,N);b.set(zn(Re-Ne,N)-zn(Re+Ne,N),2*Ne,zn(Re,N-Ne)-zn(Re,N+Ne)).normalize(),b.x+=(t()-.5)*2*J,b.y+=(t()-.5)*J,b.z+=(t()-.5)*2*J,b.normalize(),x.setFromUnitVectors(M,b),Ge&&x.multiply(w.setFromAxisAngle(M,t()*yt)),p.set(An.x+Re,rr+st+q*ue-_e,An.z+N),le.setMatrixAt(Ae,y.compose(p,x,S.setScalar(ue)))},I=7600,F=new os(1,1,.13,14,1);{let le=F.attributes.uv,Ae=F.attributes.normal;for(let B=0;B<le.count;B++)Math.abs(Ae.getY(B))<.5&&le.setXY(B,.5+.46*Math.cos(B),.5+.46*Math.sin(B))}let P=wn({name:"coin",zone:"chb",env:2.4,use:["tCoinN","tNoise2"],vert:{pars:"varying vec3 vT, vB; varying float vR;",world:"vT = normalize(M[0].xyz); vB = -normalize(M[2].xyz)*sign(normal.y+.01); vR = fract(dot(M[3].xyz, vec3(7.1,3.3,5.7)));"},pars:"varying vec3 vT, vB; varying float vR;",surface:"vec4 cn = texture2D(tCoinN, vUv); vec2 k = (cn.xy*2.-1.)*.9; float cap = step(.5, abs(dot(normalize(cross(vT,vB)), Ng))); s.N = normalize(Ng + (vT*k.x + vB*k.y)*cap); s.albedo = mix(vec3(1.,.69,.27), mix(vec3(1.,.60,.20), vec3(.95,.80,.50), step(.8,vR)), step(.45,vR)); s.albedo *= mix(.45,1.,cn.w); s.metal = 1.; s.rough = .20 + .2*fract(vR*13.); s.ao = .55 + .45*cn.w;"}),L=xs(new on(F,P,I));for(let le=0;le<I;le++){let Ae=le<I*.84;E(L,le,{front:Ae,tilt:t()<.16?1.1:.34,scale:.034+t()*.014,lift:.25+t()*.5})}for(let le=0;le<170;le++){let Ae=t()<.5?-1:1,B=Ae*(er.w*Ke(.45,.98,Math.sqrt(t()))),q=Ke(4.5,10.2,t()*t());x.setFromAxisAngle(R.set(t()-.5,0,t()-.5).normalize(),t()*.14),x.multiply(w.setFromAxisAngle(M,t()*yt)),L.setMatrixAt(I-1-le,y.compose(p.set(An.x+B,rr+er.y+.006+t()*.004,An.z+q),x,S.setScalar(.034+t()*.012)))}L.frustumCulled=!1,e.add(L);let z=(le,Ae=28)=>new cs(le.map(([B,q])=>new Be(B,q)),Ae),V=a("goldObj",{side:kt,rough:.18}),k=[[z([[0,0],[.34,0],[.36,.05],[.12,.12],[.08,.35],[.1,.5],[.09,.62],[.22,.72],[.42,.9],[.48,1.2],[.5,1.45],[.46,1.45],[.43,1.2],[.36,.95],[0,.82]]),26,.19,0,.7],[z([[0,0],[.3,0],[.32,.04],[.25,.1],[.42,.35],[.55,.7],[.5,1.05],[.28,1.3],[.2,1.42],[.2,1.6],[.32,1.7],[.3,1.72],[.17,1.6],[.16,1.4],[.4,1]]),12,.34,.08,.45],[z([[0,.02],[.5,.03],[.72,.09],[.95,.2],[1,.22],[1,.25],[.93,.235],[.7,.13],[.5,.07],[.2,.09],[0,.1]],44),20,.24,.02,.7],[z([[0,0],[.3,0],[.34,.05],[.62,.25],[.8,.55],[.86,.82],[.9,.84],[.84,.86],[.76,.56],[.56,.28],[0,.12]],40),12,.22,.03,.6],[Kr([new ls(1,.11,10,44).rotateX(Math.PI/2),new ls(1,.05,8,44).rotateX(Math.PI/2).translate(0,.16,0),new ls(1,.05,8,44).rotateX(Math.PI/2).translate(0,-.16,0)]),22,.075,.1,.8]];for(let[le,Ae,B,q,J]of k){let ue=xs(new on(le,V,Ae));ue.frustumCulled=!1;for(let _e=0;_e<Ae;_e++)E(ue,_e,{front:_e<Ae*.85,tilt:J,scale:B*(.8+t()*.45),sink:q+.01});e.add(ue)}let K=(()=>{let le=[new os(1,.94,.34,40,1,!0)];for(let Ae=0;Ae<10;Ae++){let B=Ae/10*yt,q=Ae%2?.5:.78,J=new os(.02,.26,q,4,1).scale(1,1,.22).translate(0,q/2+.15,.98).rotateY(B);le.push(J.toNonIndexed(),new On(.075,10,8).translate(0,q+.18,.98).rotateY(B).toNonIndexed(),new On(.07,8,6).translate(0,0,1).rotateY(B+.3).toNonIndexed())}return le[0]=le[0].toNonIndexed(),Kr(le)})(),H=xs(new on(K,V,6));H.frustumCulled=!1,[[-1.35,3.95],[1.95,3.35],[-2.6,2.6],[1.3,5.05],[2.9,1.9],[-3.2,1.2]].forEach((le,Ae)=>E(H,Ae,{at:le,tilt:.45,scale:.15+t()*.03,lift:.1})),e.add(H);let Y=a("goldHead",{aux:!0,rough:.22,extra:"s.ao = mix(.25,1.,vA.x); s.albedo = mix(vec3(.28,.13,.04), s.albedo, smoothstep(.15,.8,vA.x));"}),fe=xs(new on(i.guardHead,Y,5));fe.frustumCulled=!1,[[-1.72,4.35,.15],[1.62,4.1,-.3],[-3.3,3,.5],[3.1,3.2,-.6],[2.35,2.2,-.35]].forEach(([le,Ae,B],q)=>{let J=[.62,.72,.9,.85,.7][q];x.setFromAxisAngle(M,B).multiply(w.setFromAxisAngle(R.set(1,0,0),-.18+t()*.1)).multiply(new Kt().setFromAxisAngle(new D(0,0,1),(t()-.5)*.5)),fe.setMatrixAt(q,y.compose(p.set(An.x+le,rr+zn(le,Ae)+.1*J,An.z+Ae),x,S.setScalar(J)))}),e.add(fe);let Me=[];for(let le=0;le<9;le++){let[Ae,B]=m(!0),q=[],J=t()*yt,ue=Ae,_e=B;for(let Re=0;Re<9;Re++)q.push(new D(ue,zn(ue,_e)+.022,_e)),J+=(t()-.5)*1.7,ue+=Math.cos(J)*.09,_e+=Math.sin(J)*.09;let Ie=new wr(q),Ge=Math.floor(Ie.getLength()/.021);for(let Re=0;Re<Ge;Re++){let N=Ie.getPointAt(Re/Ge);Me.push([An.x+N.x,rr+Math.max(N.y,zn(N.x,N.z)+.012),An.z+N.z,le%3])}}let Ye=wn({name:"pearl",zone:"chb",env:2,pars:"varying float vK;",vert:{pars:"attribute float aK; varying float vK;",world:"vK = aK;"},surface:"s.albedo = vK < .5 ? vec3(.78,.72,.62) : (vK < 1.5 ? vec3(.02,.24,.17) : vec3(.42,.03,.02)); s.rough = .2; s.spec = 1.6;"}),Z=new Hs(.0115,1),ne=new on(Z,Ye,Me.length);Z.setAttribute("aK",new Wt(new Float32Array(Me.map(le=>le[3])),1)),Me.forEach((le,Ae)=>ne.setMatrixAt(Ae,y.compose(p.set(le[0],le[1],le[2]),x.identity(),S.setScalar(1)))),ne.frustumCulled=!1,e.add(ne);let se=64,Pe=new Float32Array(se*4),he=new Float32Array(se*3),De=new Float32Array(se*4),nt=[[3.4,.3,1.5],[.25,3.6,2.6],[3,1.5,.2],[.9,2.8,.35],[.3,.9,3.2]];for(let le=0;le<se;le++){let[Ae,B]=m(le<56),q=.022+t()*t()*.035;Pe.set([An.x+Ae,rr+zn(Ae,B)+q*.55,An.z+B,q],le*4),he.set(nt[Math.floor(t()*5)],le*3),x.setFromAxisAngle(R.set(t()-.5,t()-.5,t()-.5).normalize(),t()*6),De.set([x.x,x.y,x.z,x.w],le*4)}let Le=new Hs(1.25,1);Le.setAttribute("aG",new Wt(Pe,4)),Le.setAttribute("aC",new Wt(he,3)),Le.setAttribute("aQ",new Wt(De,4));let He=new on(Le,new gt({name:"gems",uniforms:{uEnvI:be.uEnvI,tEnv:be.tEnv,uEnvLod:be.uEnvLod},vertexShader:"attribute vec4 aG, aQ; attribute vec3 aC; varying vec3 vP, vA; flat varying vec4 vG, vQ; void main(){ vP = position*aG.w + aG.xyz; vG = aG; vQ = aQ; vA = aC; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }",fragmentShader:`${en} uniform samplerCube tEnv; uniform float uEnvI, uEnvLod; varying vec3 vP, vA; flat varying vec4 vG, vQ; vec3 envMap(vec3 R, float r){ return textureLod(tEnv, R, uEnvLod*r*(2.-r)).rgb*uEnvI; } ${Pf(3)}
 void main(){ vec4 q = vQ; mat3 m = mat3(1.-2.*(q.y*q.y+q.z*q.z), 2.*(q.x*q.y+q.w*q.z), 2.*(q.x*q.z-q.w*q.y), 2.*(q.x*q.y-q.w*q.z), 1.-2.*(q.x*q.x+q.z*q.z), 2.*(q.y*q.z+q.w*q.x), 2.*(q.x*q.z+q.w*q.y), 2.*(q.y*q.z-q.w*q.x), 1.-2.*(q.x*q.x+q.y*q.y)); mat3 iM = transpose(m); vec3 d = normalize(vP-cameraPosition); float h; vec3 c = gem(iM*(cameraPosition-vG.xyz)/vG.w, iM*d, vA, m, h); if(h < .5) discard; gl_FragColor = vec4(c*1.5, 1.); }`}),se);{let le=new rt;for(let Ae=0;Ae<se;Ae++)He.setMatrixAt(Ae,le)}He.frustumCulled=!1,e.add(He);let dt=new Xe(new Vt(1,1),new gt({name:"flare",transparent:!0,depthWrite:!1,depthTest:!1,blending:ai,uniforms:{uK:{value:0},uC:{value:u.clone().add(new D(0,0,f*.5))},uTime:be.uTime},vertexShader:"varying vec2 vUv; uniform vec3 uC; void main(){ vUv = uv*2.-1.; vec4 c = viewMatrix*vec4(uC,1.); c.xy += position.xy*2.6; gl_Position = projectionMatrix*c; }",fragmentShader:"varying vec2 vUv; uniform float uK, uTime; void main(){ vec2 p = vUv; float r = length(p); float a = atan(p.y,p.x); float st = exp(-abs(p.y)*130.)*exp(-abs(p.x)*3.4) + .7*exp(-abs(p.x)*150.)*exp(-abs(p.y)*6.); vec2 d = mat2(.7071,-.7071,.7071,.7071)*p; st += .30*(exp(-abs(d.y)*190.)*exp(-abs(d.x)*9.)+exp(-abs(d.x)*190.)*exp(-abs(d.y)*9.)); float core = exp(-r*r*900.)*3. + exp(-r*16.)*.35; vec3 c = mix(vec3(.25,1.,.55), vec3(1.), .45); float e = smoothstep(1.,.6,r); gl_FragColor = vec4((c*st*2.6 + vec3(.3,1.,.6)*core)*uK*e, 1.); }"}));return dt.frustumCulled=!1,dt.renderOrder=40,e.add(dt),{group:e,mask:r,disc:o,glow:l,flareK:dt.material.uniforms.uK,gemPos:u,lite:[L,ne,He,dt]}}var ix=6;var Jr=[7,3.2,1.08],ji=re.floorY,sx=[1,1.3,1.14],hc=class i{static async create(e,t,n,s=()=>{}){let r=new i,a=()=>new Promise(b=>setTimeout(b));r.r=e,r.q=t,r.scene=new ii,r.cam=new an(50,16/9,.06,110),r.prev=new rt,r.calm=1;let o=new lc(e,t.tex),c=Fl(e,o.materials);await a(),r.pipe=new sc(e,t);let l=Fl(e,r.pipe.materials);s("pass"),await a();let h=lf();await a();let u=of(),f=hf();await a(),s("geo");let{sculpt:d,gi:v}=await n;s("assets");let _=r.scene;r.inn=bf({corr:h,chamber:u,slab:f,sculpt:d,pipe:r.pipe}),await a(),r.jun=Af({sculpt:d,q:t}),await a(),s("jungle"),r.tre=Df({sculpt:d,q:t}),s("treasure"),r.inn.ch.add(r.tre.group),r.flames=uf(),r.sparks=ff(Hl),r.debris=Cf(),r.inn.cor.add(r.flames,r.sparks,r.debris),r.bats=Tf(),r.leaves=Rf(),r.motes=Ef(t.motes,ct.focus),r.jun.group.add(r.leaves),_.add(r.jun.group,r.inn.group,r.bats,r.motes),r.hideInMirror=[...r.inn.water,...r.tre.lite,r.motes,r.inn.fine,r.inn.fineCh],r.onlyInMirror=[r.inn.coarse,r.inn.coarseCh];for(let b of r.onlyInMirror)b.visible=!1;for(let b=0;b<St;b++){let M=b&1?1:-1;be.uTorchP.value[b].set(M*re.torchX,re.torchY+.16,re.torchZ[b>>1],M)}be.uBeamDir.value.set($o[0],1,$o[1]).normalize(),be.uOculus.value.set(re.ch.x,ji+re.ch.top,re.ch.z,re.ch.oculus),r.gi1=new Wr(...v.cor,["tGiA","tGiB","uGiMin","uGiSize"]),r.gi2=new Wr(...v.ch,["tGiC","tGiD","uGi2Min","uGi2Size"]),e.setRenderTarget(r.pipe.main);let g=Ul(e,_,r.cam);s("compile sent"),await a(),await c,s("bake shaders");let m=o.run();s("baked");for(let[b,M]of Object.entries({tStoneN:"stoneN",tStoneC:"stoneC",tMossN:"mossN",tMossC:"mossC",tBarkN:"barkN",tBarkC:"barkC",tLitterN:"litterN",tLitterC:"litterC",tReliefN:"reliefN",tCoinN:"coinN",tHoardN:"hoardN",tGobo:"gobo",tNoise2:"noise2",tNoise3:"noise3"}))be[b].value=m[M];return be.tEnv.value=If(e),be.uEnvLod.value=be.tEnv.value.mipmaps?.length>1?be.tEnv.value.mipmaps.length-1:Math.log2(256),s("env"),r.staticShadows(),s("shadows"),await Promise.all([g,l]),s("compiled"),r}staticShadows(){let{r:e,q:t,inn:n,scene:s}=this;n.door.position.y=ji+2.6,n.door.visible=!1,s.updateMatrixWorld();let r=(...c)=>{for(let l of s.children)l.visible=c.includes(l)};r(n.group),n.ch.visible=!1,be.uTorchMap.value=vf(e,s,t.torchTile,t.torchCube),n.ch.visible=!0,n.cor.visible=!1;let a=Gl(e,s,{dir:be.uBeamDir.value,center:new D(re.isl.x,ji+1.7,re.isl.z),w:2.05,h:2.05,size:t.beamMap,dist:20,far:40});be.uBeamMap.value=a.map,be.uBeamMat.value.copy(a.matrix),r(this.jun.group);let o=Gl(e,s,{dir:be.uSunDir.value,center:new D(0,3,9),w:19,h:19,size:t.sunMap,dist:40,far:90});be.uSunMap.value=o.map,be.uSunMat.value.copy(o.matrix),r(...s.children),n.door.visible=n.cor.visible=!0}set(e){let t=yf(e),{inn:n,jun:s,tre:r,cam:a}=this;be.uTime.value=e,this.s=t;let o=Yr(e,this.calm);a.fov=o.fov,a.position.set(...o.p),a.up.set(Math.sin(o.roll),Math.cos(o.roll),0),a.lookAt(...o.q),a.updateProjectionMatrix(),a.updateMatrixWorld();let c=Yr(Math.max(0,e-ct.shutter.value),this.calm),l=this.pcam??=a.clone();l.fov=c.fov,l.position.set(...c.p),l.up.set(Math.sin(c.roll),Math.cos(c.roll),0),l.lookAt(...c.q),l.updateProjectionMatrix(),l.updateMatrixWorld(),this.prev.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse);let h=a.position.z;s.group.visible=h>-.7,n.cor.visible=e<Je.slam+.12,n.ch.visible=e>11.5,n.dark.visible=!n.ch.visible,this.bats.visible=e>Je.bats-.1&&e<7.5,this.debris.visible=e>Je.door-.1&&e<Je.slam+1,this.leaves.visible=h>-.7,this.mirror=e>6.6,n.water[0].visible=n.cor.visible,n.water[1].visible=n.ch.visible;let u=1-.22*We(2,4.5,e);be.uSunCol.value.set(12*u,10.3*u,7.2*u),be.uSkyCol.value.set(.3,.43,.38),be.uGroundCol.value.set(.065,.085,.045),Wl.value.set(.5,.64,.56),be.uDayC.value.set(1.25,1.62,1.4),ct.fogCol.value.set(.3,.4,.345),ct.daylight.value.set(.2,.27,.24),ct.fogExt.value=.0165,ct.fogInt.value=.0062,ct.fogCh.value=Ke(.03,.017,We(16.2,18.5,e));let f=[0,0,0,0];for(let y=0;y<St;y++){let p=t.flame[y],S=p.light;qr.value[y].set(p.on,p.burst,p.lean,qr.value[y].w),be.uTorchC.value[y].set(Jr[0]*S,Jr[1]*S,Jr[2]*S),f[y>>1]+=S/2}{let y=f[3]/1.2*We(.02,.5,t.door)*We(12.5,13.25,e);be.uSpillC.value.set(4.7*y,2.2*y,.78*y)}be.uTorchJit.value.set(_t(e*6.1,1,0)*.03,_t(e*5.3,2,0)*.03,_t(e*6.7,3,0)*.03);let d=t.doorTremor;n.door.position.set(_t(e*31,4,0)*.006*d,ji+t.door,re.slabZ-re.slabT/2),be.uDoor.value.set(re.slabZ,ji+t.door,re.doorW,re.slabT),ct.dust.value.set(0,ji+.9,re.slabZ+.25-1.9*We(Je.slam,Je.slam+1.2,e),t.dust);for(let y=0;y<6;y++){n.eyeU.value[y]=t.eye[y]*5.5;let p=n.spots[y],S=a.position.x-p.x,R=a.position.z-p.z,E=Math.atan2(S,R)-p.yaw,I=.9*Math.tanh(Math.atan2(Math.sin(E),Math.cos(E))*1.1);n.headYaw[y]=I}n.slabEye.value=t.slabEye*7,n.cor.visible&&n.placeHeads();let v=t.beam,_=re.ch.oculus;be.uCover.value.set(_*t.cover,_*t.cover*-.12,1),be.uBeamCol.value.set(v>0?16:0,v>0?14.6:0,v>0?11.8:0),be.uEnvI.value=Ke(.015,1,Math.pow(v,.85)),r.glow.value=t.gem*1,r.flareK.value=t.flare;let g=be.uFillP.value,m=be.uFillC.value,b=re.isl;g[0].set(b.x+1.7,ji+1,b.z+2.5,.7),m[0].set(4.2*v,2.5*v,.82*v),g[1].set(b.x-2.6,ji+3.3,b.z+.4,.8),m[1].set(.9*v,1.7*v,1.9*v),g[2].set(r.gemPos.x,r.gemPos.y,r.gemPos.z+.3,.05),m[2].set(.02*t.gem,.2*t.gem,.1*t.gem);let M=(y,p)=>[y[0]*p,y[1]*p,y[2]*p];if(n.cor.visible){let p=S=>M(Jr,f[S]*.72);this.gi1.update([p(0),p(1),p(2),p(3),sx])}n.ch.visible&&this.gi2.update([M([25,30,29],v),M([84,53,18],v),M(Jr,f[3]*We(0,1.6,t.door)*We(12,13.2,e))]),ct.exposure.value=t.exposure,ct.focus.value.set(t.focus,t.aperture),ct.bloom.value=t.bloom,ct.vignette.value=t.vignette;let x=We(5.4,7.2,e),w=We(14.6,16.5,e);ct.tint.value.set(Ke(Ke(.97,1,x),1.02,w),Ke(Ke(1.02,1,x),1,w),Ke(Ke(.99,.97,x),.97,w)),ct.lift.value.set(5e-4,.0012,.002),ct.sat.value=Ke(1.03,Ke(.95,1.05,w),x)}draw(e=null){if(this.mirror&&this.pipe.q.reflect){let t=this.hideInMirror.filter(n=>n.visible);for(let n of this.onlyInMirror)n.visible=!0;this.pipe.reflect(this.scene,this.cam,re.waterY,t);for(let n of this.onlyInMirror)n.visible=!1}this.pipe.render(this.scene,this.cam,this.prev,e)}};var Lf=document.getElementById("stage"),Zr=document.getElementById("view"),Nf=document.getElementById("note"),Kl=i=>{try{if(i===void 0)return Number(sessionStorage.getItem("temple-lost")||0);i?sessionStorage.setItem("temple-lost",i):sessionStorage.removeItem("temple-lost")}catch{}return 0},$r=i=>{Nf.textContent=i,Nf.classList.toggle("on",!!i)},Ci=[{scale:1,msaa:4,steps:28,reflect:.5,ao:!0,dof:1.32},{scale:.85,msaa:4,steps:24,reflect:.4,ao:!0,dof:1.5},{scale:.75,msaa:2,steps:20,reflect:.35,ao:!0,dof:1.8},{scale:.66,msaa:2,steps:18,reflect:.3,ao:!0,dof:2.1},{scale:.55,msaa:2,steps:14,reflect:.25,ao:!0,dof:2.6},{scale:.44,msaa:0,steps:11,reflect:.2,ao:!1,dof:3.2},{scale:.33,msaa:0,steps:8,reflect:.15,ao:!1,dof:0},{scale:.22,msaa:0,steps:6,reflect:0,ao:!1,dof:0}],rx={motes:1100,torchTile:1024,torchCube:512,beamMap:2048,sunMap:4096,tex:1},ax={motes:300,torchTile:256,torchCube:128,beamMap:512,sunMap:1024,tex:.5},ox=2560*1440;async function cx(){let i,e=!1;try{i=new Yo({canvas:Zr,antialias:!1,alpha:!1,powerPreference:"high-performance"})}catch{return $r("\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 WebGL 2\uB97C \uC4F8 \uC218 \uC5C6\uC5B4 \uC7A5\uBA74\uC744 \uC7AC\uC0DD\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uD558\uB4DC\uC6E8\uC5B4 \uAC00\uC18D\uC744 \uCF1C\uAC70\uB098 \uCD5C\uC2E0 \uBE0C\uB77C\uC6B0\uC800\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694.")}i.outputColorSpace=is,i.debug.checkShaderErrors=!1;let t=i.getContext(),n=t.getExtension("WEBGL_debug_renderer_info"),s=String(t.getParameter(n?n.UNMASKED_RENDERER_WEBGL:t.RENDERER)),r=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(s),a=Kl(),o=r||a>0;Zr.addEventListener("webglcontextlost",I=>{I.preventDefault(),e=!0,a>=2&&(Kl(0),$r("\uADF8\uB798\uD53D \uC7A5\uCE58\uAC00 \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544 \uC7AC\uC0DD\uC744 \uBA48\uCDC4\uC2B5\uB2C8\uB2E4. \uC0C8\uB85C\uACE0\uCE68\uD558\uBA74 \uB2E4\uC2DC \uC2DC\uB3C4\uD569\uB2C8\uB2E4."))}),Zr.addEventListener("webglcontextrestored",()=>{a<2&&(Kl(a+1),location.reload())});let c=setTimeout(()=>$r("\uBD88\uB7EC\uC624\uB294 \uC911"),900),l=async I=>{let F=await fetch(new URL(I,import.meta.url));if(!F.ok)throw new Error(I);return F.arrayBuffer()},h=Promise.all([l("sculpt.bin"),l("gi.bin")]).then(async([I,F])=>({sculpt:await ef(I),gi:Qu(F)}));h.catch(()=>{});let u=r?Ci.length-2:a?3:0,f=await hc.create(i,{...o?ax:rx,...Ci[u]},h);matchMedia("(prefers-reduced-motion: reduce)").matches&&(f.calm=.3);let d=!0,v=1,_=0,g=()=>{d=!1;let I=Math.min(devicePixelRatio||1,2),F=Math.max(160,Lf.clientWidth*I),P=F*9/16,L=Math.min(1,Math.sqrt(ox/(F*P)));F=Math.round(F*L),P=Math.round(F*9/16),(Zr.width!==F||Zr.height!==P)&&i.setSize(F,P,!1),f.pipe.size(F*Ci[u].scale,P*Ci[u].scale,Ci[u])},m=0;new ResizeObserver(()=>{clearTimeout(m),m=setTimeout(()=>{d=!0},80)}).observe(Lf);let b=new Uint8Array(4),M=I=>{f.set(I);let F=performance.now();return f.draw(),t.readPixels(0,0,1,1,t.RGBA,t.UNSIGNED_BYTE,b),performance.now()-F};ct.fade.value=1,g();for(let I of r?[3,17]:[3,5,9,13.4,17])M(I);if(r)Math.max(M(1),M(16.5))>230&&(u=Ci.length-1,g());else{let I=[],F=P=>(u=P,g(),M(3),I[P]=Math.max(...[1,10.5,16.5].map(L=>Math.min(M(L),M(L)))));if(!a&&F(0)>15){let P=-1;for(let L=I[0]>32?3:1;L<=3;L++)if(F(L)<=15){P=L;break}for(let L=1;P<0&&L<Ci.length;L++)(I[L]??F(L))<=29&&(P=L);u=P<0?Ci.length-1:P,g(),v=I[u]>15?2:1}}clearTimeout(c),$r("");let x=-1,w=document.hidden?performance.now():0,y=0,p=0,S=0,R=0;document.addEventListener("visibilitychange",()=>{document.hidden?w=performance.now():w&&(x>=0&&(x+=performance.now()-w),p=performance.now(),w=0,S=R=0)});let E=I=>{if(e||(requestAnimationFrame(E),v>1&&++_%v))return;x<0&&(x=p=I),I=Math.max(I,x),d&&g();let F=(I-x)/1e3,P=Math.floor(F/jr),L=F-P*jr;P!==y&&(f.pipe.capture(),y=P),ct.fade.value=y?0:1-We(0,.7,L),ct.ghost.value=y?1-We(.05,1.15,L):0,f.set(L),f.draw();let z=I-p;p=I,z<400&&(S+=z,R++),R>=40&&(!r&&S/R>(v>1?44:23)&&u<Ci.length-1&&(u++,d=!0),S=R=0)};requestAnimationFrame(E)}cx().catch(i=>{console.error(i),$r("\uC7A5\uBA74\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC774 \uD3F4\uB354\uB97C \uC815\uC801 \uC6F9 \uC11C\uBC84\uB85C \uC5F4\uC5C8\uB294\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.")});
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
