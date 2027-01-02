"use strict";
(()=>{var Eh=0,Uc=1,Ah=2;var fs=1,Th=2,Pa=3,En=0,Jt=1,Pt=2,ia=0,Na=1,kc=2,Oc=3,Bc=4,Da=5;var kn=100,Rh=101,Ch=102,Ih=103,Ph=104,Nh=200,aa=201,Dh=202,Fh=203,zc=204,sa=205,Lh=206,Uh=207,kh=208,Oh=209,Bh=210,zh=211,Hh=212,Vh=213,Gh=214,ur=0,fr=1,pr=2,Ta=3,mr=4,gr=5,br=6,vr=7,Hc=0,Wh=1,jh=2,An=0,Vc=1,Gc=2,Wc=3,jc=4,qc=5,Xc=6,Kc=7;var Jc=300,pi=301,Fi=302,ps=303,ms=304,Ki=1e3,qn=1001,xr=1002,lt=1003,jr=1004;var Yc=1005;var xt=1006,qh=1007;var On=1008;var Yt=1009,Zc=1010,Qc=1011,Fa=1012,qr=1013,cn=1014,un=1015,sn=1016,Xr=1017,Kr=1018,ra=1020,$c=35902,el=35899,tl=1021,nl=1022,Wt=1023,Kn=1026,Qn=1027,oa=1028,Jr=1029,Bn=1030,Yr=1031;var Zr=1033,gs=33776,bs=33777,vs=33778,xs=33779,Qr=35840,$r=35841,eo=35842,to=35843,no=36196,io=37492,ao=37496,so=37488,ro=37489,ys=37490,oo=37491,co=37808,lo=37809,ho=37810,uo=37811,fo=37812,po=37813,mo=37814,go=37815,bo=37816,vo=37817,xo=37818,yo=37819,_o=37820,Mo=37821,So=36492,wo=36494,Eo=36495,Ao=36283,To=36284,_s=36285,Ro=36286;var Qa=2300,yr=2301,hr=2302,Ic=2303,Pc=2400,Nc=2401,Dc=2402;var Xh=3200;var il=0,Kh=1,mi="",gn="srgb",Ji="srgb-linear",$a="linear",gt="srgb";var dr=7680;var Jh=519,Yh=512,Zh=513,Qh=514,Ms=515,$h=516,ed=517,al=518,sl=519,td=35044;var rl="300 es",Sn=2e3,es=2001;function Vu(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var Gu={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Gu.Float16Array=Float16Array);function Wu(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ts(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function nd(){let i=ts("canvas");return i.style.display="block",i}var $l={},Ra=null;function ol(...i){let e="THREE."+i.shift();Ra?Ra("log",e,...i):console.log(e,...i)}function id(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ze(...i){i=id(i);let e="THREE."+i.shift();if(Ra)Ra("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Be(...i){i=id(i);let e="THREE."+i.shift();if(Ra)Ra("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Xn(...i){let e=i.join(" ");e in $l||($l[e]=!0,ze(...i))}function ad(i,e,t){return new Promise(function(n,a){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:a();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}var sd={[ur]:ur,[pr]:br,[mr]:mr,[Ta]:gr,[fr]:fr,[br]:pr,[vr]:vr,[gr]:Ta},Jn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let a=n[e];if(a!==void 0){let s=a.indexOf(t);s!==-1&&a.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let a=n.slice(0);for(let s=0,r=a.length;s<r;s++)a[s].call(this,e);e.target=null}}},nn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ac=Math.PI/180,_r=180/Math.PI;function Ss(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(nn[i&255]+nn[i>>8&255]+nn[i>>16&255]+nn[i>>24&255]+"-"+nn[e&255]+nn[e>>8&255]+"-"+nn[e>>16&15|64]+nn[e>>24&255]+"-"+nn[t&63|128]+nn[t>>8&255]+"-"+nn[t>>16&255]+nn[t>>24&255]+nn[n&255]+nn[n>>8&255]+nn[n>>16&255]+nn[n>>24&255]).toLowerCase()}function Qe(i,e,t){return Math.max(e,Math.min(t,i))}function ju(i,e){return(i%e+e)%e}function sc(i,e,t){return(1-t)*i+t*e}function Co(i){return Math.pow(2,Math.floor(Math.log2(i)))}function cl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function qu(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=cl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Xu(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=cl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Re=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,a=e.elements;return this.x=a[0]*t+a[3]*n+a[6],this.y=a[1]*t+a[4]*n+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),a=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*n-r*a+e.x,this.y=s*a+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Vt=class{constructor(e=0,t=0,n=0,a=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=a}static slerpFlat(e,t,n,a,s,r,o){let c=n[a+0],l=n[a+1],h=n[a+2],f=n[a+3],d=s[r+0],u=s[r+1],v=s[r+2],y=s[r+3];if(f!==y||c!==d||l!==u||h!==v){let b=c*d+l*u+h*v+f*y;b<0&&(d=-d,u=-u,v=-v,y=-y,b=-b);let g=1-o;if(b<.9995){let m=Math.acos(b),_=Math.sin(m);g=Math.sin(g*m)/_,o=Math.sin(o*m)/_,c=c*g+d*o,l=l*g+u*o,h=h*g+v*o,f=f*g+y*o}else{c=c*g+d*o,l=l*g+u*o,h=h*g+v*o,f=f*g+y*o;let m=1/Math.sqrt(c*c+l*l+h*h+f*f);c*=m,l*=m,h*=m,f*=m}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,a,s,r){let o=n[a],c=n[a+1],l=n[a+2],h=n[a+3],f=s[r],d=s[r+1],u=s[r+2],v=s[r+3];return e[t]=o*v+h*f+c*u-l*d,e[t+1]=c*v+h*d+l*f-o*u,e[t+2]=l*v+h*u+o*d-c*f,e[t+3]=h*v-o*f-c*d-l*u,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,a){return this._x=e,this._y=t,this._z=n,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,a=e._y,s=e._z,r=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(a/2),f=o(s/2),d=c(n/2),u=c(a/2),v=c(s/2);switch(r){case"XYZ":this._x=d*h*f+l*u*v,this._y=l*u*f-d*h*v,this._z=l*h*v+d*u*f,this._w=l*h*f-d*u*v;break;case"YXZ":this._x=d*h*f+l*u*v,this._y=l*u*f-d*h*v,this._z=l*h*v-d*u*f,this._w=l*h*f+d*u*v;break;case"ZXY":this._x=d*h*f-l*u*v,this._y=l*u*f+d*h*v,this._z=l*h*v+d*u*f,this._w=l*h*f-d*u*v;break;case"ZYX":this._x=d*h*f-l*u*v,this._y=l*u*f+d*h*v,this._z=l*h*v-d*u*f,this._w=l*h*f+d*u*v;break;case"YZX":this._x=d*h*f+l*u*v,this._y=l*u*f+d*h*v,this._z=l*h*v-d*u*f,this._w=l*h*f-d*u*v;break;case"XZY":this._x=d*h*f-l*u*v,this._y=l*u*f-d*h*v,this._z=l*h*v+d*u*f,this._w=l*h*f+d*u*v;break;default:ze("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,a=Math.sin(n);return this._x=e.x*a,this._y=e.y*a,this._z=e.z*a,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],a=t[4],s=t[8],r=t[1],o=t[5],c=t[9],l=t[2],h=t[6],f=t[10],d=n+o+f;if(d>0){let u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(h-c)*u,this._y=(s-l)*u,this._z=(r-a)*u}else if(n>o&&n>f){let u=2*Math.sqrt(1+n-o-f);this._w=(h-c)/u,this._x=.25*u,this._y=(a+r)/u,this._z=(s+l)/u}else if(o>f){let u=2*Math.sqrt(1+o-n-f);this._w=(s-l)/u,this._x=(a+r)/u,this._y=.25*u,this._z=(c+h)/u}else{let u=2*Math.sqrt(1+f-n-o);this._w=(r-a)/u,this._x=(s+l)/u,this._y=(c+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let a=Math.min(1,t/n);return this.slerp(e,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,a=e._y,s=e._z,r=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+r*o+a*l-s*c,this._y=a*h+r*c+s*o-n*l,this._z=s*h+r*l+n*c-a*o,this._w=r*h-n*o-a*c-s*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,a=e._y,s=e._z,r=e._w,o=this.dot(e);o<0&&(n=-n,a=-a,s=-s,r=-r,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+a*t,this._z=this._z*c+s*t,this._w=this._w*c+r*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+a*t,this._z=this._z*c+s*t,this._w=this._w*c+r*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),a=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(a*Math.sin(e),a*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(eh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(eh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*a,this.y=s[1]*t+s[4]*n+s[7]*a,this.z=s[2]*t+s[5]*n+s[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,a=this.z,s=e.elements,r=1/(s[3]*t+s[7]*n+s[11]*a+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*a+s[12])*r,this.y=(s[1]*t+s[5]*n+s[9]*a+s[13])*r,this.z=(s[2]*t+s[6]*n+s[10]*a+s[14])*r,this}applyQuaternion(e){let t=this.x,n=this.y,a=this.z,s=e.x,r=e.y,o=e.z,c=e.w,l=2*(r*a-o*n),h=2*(o*t-s*a),f=2*(s*n-r*t);return this.x=t+c*l+r*f-o*h,this.y=n+c*h+o*l-s*f,this.z=a+c*f+s*h-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*a,this.y=s[1]*t+s[5]*n+s[9]*a,this.z=s[2]*t+s[6]*n+s[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,a=e.y,s=e.z,r=t.x,o=t.y,c=t.z;return this.x=a*c-s*o,this.y=s*r-n*c,this.z=n*o-a*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return rc.copy(this).projectOnVector(e),this.sub(rc)}reflect(e){return this.sub(rc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,a=this.z-e.z;return t*t+n*n+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let a=Math.sin(t)*e;return this.x=a*Math.sin(n),this.y=Math.cos(t)*e,this.z=a*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=a,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},rc=new O,eh=new Vt,qe=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,a,s,r,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,a,s,r,o,c,l)}set(e,t,n,a,s,r,o,c,l){let h=this.elements;return h[0]=e,h[1]=a,h[2]=o,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,a=t.elements,s=this.elements,r=n[0],o=n[3],c=n[6],l=n[1],h=n[4],f=n[7],d=n[2],u=n[5],v=n[8],y=a[0],b=a[3],g=a[6],m=a[1],_=a[4],x=a[7],w=a[2],M=a[5],p=a[8];return s[0]=r*y+o*m+c*w,s[3]=r*b+o*_+c*M,s[6]=r*g+o*x+c*p,s[1]=l*y+h*m+f*w,s[4]=l*b+h*_+f*M,s[7]=l*g+h*x+f*p,s[2]=d*y+u*m+v*w,s[5]=d*b+u*_+v*M,s[8]=d*g+u*x+v*p,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],a=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*r*h-t*o*l-n*s*h+n*o*c+a*s*l-a*r*c}invert(){let e=this.elements,t=e[0],n=e[1],a=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8],f=h*r-o*l,d=o*c-h*s,u=l*s-r*c,v=t*f+n*d+a*u;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/v;return e[0]=f*y,e[1]=(a*l-h*n)*y,e[2]=(o*n-a*r)*y,e[3]=d*y,e[4]=(h*t-a*c)*y,e[5]=(a*s-o*t)*y,e[6]=u*y,e[7]=(n*c-l*t)*y,e[8]=(r*t-n*s)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,a,s,r,o){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*r+l*o)+r+e,-a*l,a*c,-a*(-l*r+c*o)+o+t,0,0,1),this}scale(e,t){return Xn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(oc.makeScale(e,t)),this}rotate(e){return Xn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(oc.makeRotation(-e)),this}translate(e,t){return Xn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(oc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let a=0;a<9;a++)if(t[a]!==n[a])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},oc=new qe,th=new qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),nh=new qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ku(){let i={enabled:!0,workingColorSpace:Ji,spaces:{},convert:function(a,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===gt&&(a.r=ui(a.r),a.g=ui(a.g),a.b=ui(a.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(a.applyMatrix3(this.spaces[s].toXYZ),a.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===gt&&(a.r=Aa(a.r),a.g=Aa(a.g),a.b=Aa(a.b))),a},workingToColorSpace:function(a,s){return this.convert(a,this.workingColorSpace,s)},colorSpaceToWorking:function(a,s){return this.convert(a,s,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===mi?$a:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,s=this.workingColorSpace){return a.fromArray(this.spaces[s].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,s,r){return a.copy(this.spaces[r].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ji]:{primaries:e,whitePoint:n,transfer:$a,toXYZ:th,fromXYZ:nh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:e,whitePoint:n,transfer:gt,toXYZ:th,fromXYZ:nh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),i}var it=Ku();function ui(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Aa(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var fa,Mr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{fa===void 0&&(fa=ts("canvas")),fa.width=e.width,fa.height=e.height;let a=fa.getContext("2d");e instanceof ImageData?a.putImageData(e,0,0):a.drawImage(e,0,0,e.width,e.height),n=fa}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ts("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let a=n.getImageData(0,0,e.width,e.height),s=a.data;for(let r=0;r<s.length;r++)s[r]=ui(s[r]/255)*255;return n.putImageData(a,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ui(t[n]/255)*255):t[n]=ui(t[n]);return{data:t,width:e.width,height:e.height}}else return ze("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ju=0,Ca=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ju++}),this.uuid=Ss(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},a=this.data;if(a!==null){let s;if(Array.isArray(a)){s=[];for(let r=0,o=a.length;r<o;r++)a[r].isDataTexture?s.push(cc(a[r].image)):s.push(cc(a[r]))}else s=cc(a);n.url=s}return t||(e.images[this.uuid]=n),n}};function cc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Mr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ze("Texture: Unable to serialize Texture."),{})}var Yu=0,lc=new O,hn=class i extends Jn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=qn,a=qn,s=xt,r=On,o=Wt,c=Yt,l=i.DEFAULT_ANISOTROPY,h=mi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yu++}),this.uuid=Ss(),this.name="",this.source=new Ca(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=a,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Re(0,0),this.repeat=new Re(1,1),this.center=new Re(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(lc).x}get height(){return this.source.getSize(lc).y}get depth(){return this.source.getSize(lc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){ze(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let a=this[t];if(a===void 0){ze(`Texture.setValues(): property '${t}' does not exist.`);continue}a&&n&&a.isVector2&&n.isVector2||a&&n&&a.isVector3&&n.isVector3||a&&n&&a.isMatrix3&&n.isMatrix3?a.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Jc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ki:e.x=e.x-Math.floor(e.x);break;case qn:e.x=e.x<0?0:1;break;case xr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ki:e.y=e.y-Math.floor(e.y);break;case qn:e.y=e.y<0?0:1;break;case xr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};hn.DEFAULT_IMAGE=null;hn.DEFAULT_MAPPING=Jc;hn.DEFAULT_ANISOTROPY=1;var ot=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,a=1){this.x=e,this.y=t,this.z=n,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,a){return this.x=e,this.y=t,this.z=n,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,a=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*a+r[12]*s,this.y=r[1]*t+r[5]*n+r[9]*a+r[13]*s,this.z=r[2]*t+r[6]*n+r[10]*a+r[14]*s,this.w=r[3]*t+r[7]*n+r[11]*a+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Qe(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,a,s,c=e.elements,l=c[0],h=c[4],f=c[8],d=c[1],u=c[5],v=c[9],y=c[2],b=c[6],g=c[10];if(Math.abs(h-d)<.01&&Math.abs(f-y)<.01&&Math.abs(v-b)<.01){if(Math.abs(h+d)<.1&&Math.abs(f+y)<.1&&Math.abs(v+b)<.1&&Math.abs(l+u+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(l+1)/2,x=(u+1)/2,w=(g+1)/2,M=(h+d)/4,p=(f+y)/4,S=(v+b)/4;return _>x&&_>w?_<.01?(n=0,a=.707106781,s=.707106781):(n=Math.sqrt(_),a=M/n,s=p/n):x>w?x<.01?(n=.707106781,a=0,s=.707106781):(a=Math.sqrt(x),n=M/a,s=S/a):w<.01?(n=.707106781,a=.707106781,s=0):(s=Math.sqrt(w),n=p/s,a=S/s),this.set(n,a,s,t),this}let m=Math.sqrt((b-v)*(b-v)+(f-y)*(f-y)+(d-h)*(d-h));return Math.abs(m)<.001&&(m=1),this.x=(b-v)/m,this.y=(f-y)/m,this.z=(d-h)/m,this.w=Math.acos((l+u+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Sr=class extends Jn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ot(0,0,e,t),this.scissorTest=!1,this.viewport=new ot(0,0,e,t),this.textures=[];let a=n.count;for(let s=0;s<a;s++)this.textures[s]=new hn({width:e,height:t,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:xt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++){let o=this.textures[s],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let a=this._depthTexture;this.textures.length===0&&a!==null&&a.renderTarget===this&&(a.image.width=e,a.image.height=t,a.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let a=Object.assign({},e.textures[t].image);this.textures[t].source=new Ca(a)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Dt=class extends Sr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ns=class extends hn{constructor(e=null,t=1,n=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:a},this.magFilter=lt,this.minFilter=lt,this.wrapR=qn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var wr=class extends hn{constructor(e=null,t=1,n=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:a},this.magFilter=lt,this.minFilter=lt,this.wrapR=qn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Je=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,a,s,r,o,c,l,h,f,d,u,v,y,b){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,a,s,r,o,c,l,h,f,d,u,v,y,b)}set(e,t,n,a,s,r,o,c,l,h,f,d,u,v,y,b){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=a,g[1]=s,g[5]=r,g[9]=o,g[13]=c,g[2]=l,g[6]=h,g[10]=f,g[14]=d,g[3]=u,g[7]=v,g[11]=y,g[15]=b,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,a=1/pa.setFromMatrixColumn(e,0).length(),s=1/pa.setFromMatrixColumn(e,1).length(),r=1/pa.setFromMatrixColumn(e,2).length();return t[0]=n[0]*a,t[1]=n[1]*a,t[2]=n[2]*a,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,a=e.y,s=e.z,r=Math.cos(n),o=Math.sin(n),c=Math.cos(a),l=Math.sin(a),h=Math.cos(s),f=Math.sin(s);if(e.order==="XYZ"){let d=r*h,u=r*f,v=o*h,y=o*f;t[0]=c*h,t[4]=-c*f,t[8]=l,t[1]=u+v*l,t[5]=d-y*l,t[9]=-o*c,t[2]=y-d*l,t[6]=v+u*l,t[10]=r*c}else if(e.order==="YXZ"){let d=c*h,u=c*f,v=l*h,y=l*f;t[0]=d+y*o,t[4]=v*o-u,t[8]=r*l,t[1]=r*f,t[5]=r*h,t[9]=-o,t[2]=u*o-v,t[6]=y+d*o,t[10]=r*c}else if(e.order==="ZXY"){let d=c*h,u=c*f,v=l*h,y=l*f;t[0]=d-y*o,t[4]=-r*f,t[8]=v+u*o,t[1]=u+v*o,t[5]=r*h,t[9]=y-d*o,t[2]=-r*l,t[6]=o,t[10]=r*c}else if(e.order==="ZYX"){let d=r*h,u=r*f,v=o*h,y=o*f;t[0]=c*h,t[4]=v*l-u,t[8]=d*l+y,t[1]=c*f,t[5]=y*l+d,t[9]=u*l-v,t[2]=-l,t[6]=o*c,t[10]=r*c}else if(e.order==="YZX"){let d=r*c,u=r*l,v=o*c,y=o*l;t[0]=c*h,t[4]=y-d*f,t[8]=v*f+u,t[1]=f,t[5]=r*h,t[9]=-o*h,t[2]=-l*h,t[6]=u*f+v,t[10]=d-y*f}else if(e.order==="XZY"){let d=r*c,u=r*l,v=o*c,y=o*l;t[0]=c*h,t[4]=-f,t[8]=l*h,t[1]=d*f+y,t[5]=r*h,t[9]=u*f-v,t[2]=v*f-u,t[6]=o*h,t[10]=y*f+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Zu,e,Qu)}lookAt(e,t,n){let a=this.elements;return pn.subVectors(e,t),pn.lengthSq()===0&&(pn.z=1),pn.normalize(),_i.crossVectors(n,pn),_i.lengthSq()===0&&(Math.abs(n.z)===1?pn.x+=1e-4:pn.z+=1e-4,pn.normalize(),_i.crossVectors(n,pn)),_i.normalize(),Bs.crossVectors(pn,_i),a[0]=_i.x,a[4]=Bs.x,a[8]=pn.x,a[1]=_i.y,a[5]=Bs.y,a[9]=pn.y,a[2]=_i.z,a[6]=Bs.z,a[10]=pn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,a=t.elements,s=this.elements,r=n[0],o=n[4],c=n[8],l=n[12],h=n[1],f=n[5],d=n[9],u=n[13],v=n[2],y=n[6],b=n[10],g=n[14],m=n[3],_=n[7],x=n[11],w=n[15],M=a[0],p=a[4],S=a[8],T=a[12],R=a[1],P=a[5],D=a[9],C=a[13],I=a[2],F=a[6],k=a[10],L=a[14],G=a[3],V=a[7],K=a[11],ce=a[15];return s[0]=r*M+o*R+c*I+l*G,s[4]=r*p+o*P+c*F+l*V,s[8]=r*S+o*D+c*k+l*K,s[12]=r*T+o*C+c*L+l*ce,s[1]=h*M+f*R+d*I+u*G,s[5]=h*p+f*P+d*F+u*V,s[9]=h*S+f*D+d*k+u*K,s[13]=h*T+f*C+d*L+u*ce,s[2]=v*M+y*R+b*I+g*G,s[6]=v*p+y*P+b*F+g*V,s[10]=v*S+y*D+b*k+g*K,s[14]=v*T+y*C+b*L+g*ce,s[3]=m*M+_*R+x*I+w*G,s[7]=m*p+_*P+x*F+w*V,s[11]=m*S+_*D+x*k+w*K,s[15]=m*T+_*C+x*L+w*ce,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],a=e[8],s=e[12],r=e[1],o=e[5],c=e[9],l=e[13],h=e[2],f=e[6],d=e[10],u=e[14],v=e[3],y=e[7],b=e[11],g=e[15],m=c*u-l*d,_=o*u-l*f,x=o*d-c*f,w=r*u-l*h,M=r*d-c*h,p=r*f-o*h;return t*(y*m-b*_+g*x)-n*(v*m-b*w+g*M)+a*(v*_-y*w+g*p)-s*(v*x-y*M+b*p)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],a=e[8],s=e[1],r=e[5],o=e[9],c=e[2],l=e[6],h=e[10];return t*(r*h-o*l)-n*(s*h-o*c)+a*(s*l-r*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=t,a[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],a=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8],f=e[9],d=e[10],u=e[11],v=e[12],y=e[13],b=e[14],g=e[15],m=t*o-n*r,_=t*c-a*r,x=t*l-s*r,w=n*c-a*o,M=n*l-s*o,p=a*l-s*c,S=h*y-f*v,T=h*b-d*v,R=h*g-u*v,P=f*b-d*y,D=f*g-u*y,C=d*g-u*b,I=m*C-_*D+x*P+w*R-M*T+p*S;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let F=1/I;return e[0]=(o*C-c*D+l*P)*F,e[1]=(a*D-n*C-s*P)*F,e[2]=(y*p-b*M+g*w)*F,e[3]=(d*M-f*p-u*w)*F,e[4]=(c*R-r*C-l*T)*F,e[5]=(t*C-a*R+s*T)*F,e[6]=(b*x-v*p-g*_)*F,e[7]=(h*p-d*x+u*_)*F,e[8]=(r*D-o*R+l*S)*F,e[9]=(n*R-t*D-s*S)*F,e[10]=(v*M-y*x+g*m)*F,e[11]=(f*x-h*M-u*m)*F,e[12]=(o*T-r*P-c*S)*F,e[13]=(t*P-n*T+a*S)*F,e[14]=(y*_-v*w-b*m)*F,e[15]=(h*w-f*_+d*m)*F,this}scale(e){let t=this.elements,n=e.x,a=e.y,s=e.z;return t[0]*=n,t[4]*=a,t[8]*=s,t[1]*=n,t[5]*=a,t[9]*=s,t[2]*=n,t[6]*=a,t[10]*=s,t[3]*=n,t[7]*=a,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,a))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),a=Math.sin(t),s=1-n,r=e.x,o=e.y,c=e.z,l=s*r,h=s*o;return this.set(l*r+n,l*o-a*c,l*c+a*o,0,l*o+a*c,h*o+n,h*c-a*r,0,l*c-a*o,h*c+a*r,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,a,s,r){return this.set(1,n,s,0,e,1,r,0,t,a,1,0,0,0,0,1),this}compose(e,t,n){let a=this.elements,s=t._x,r=t._y,o=t._z,c=t._w,l=s+s,h=r+r,f=o+o,d=s*l,u=s*h,v=s*f,y=r*h,b=r*f,g=o*f,m=c*l,_=c*h,x=c*f,w=n.x,M=n.y,p=n.z;return a[0]=(1-(y+g))*w,a[1]=(u+x)*w,a[2]=(v-_)*w,a[3]=0,a[4]=(u-x)*M,a[5]=(1-(d+g))*M,a[6]=(b+m)*M,a[7]=0,a[8]=(v+_)*p,a[9]=(b-m)*p,a[10]=(1-(d+y))*p,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,t,n){let a=this.elements;e.x=a[12],e.y=a[13],e.z=a[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),t.identity(),this;let r=pa.set(a[0],a[1],a[2]).length(),o=pa.set(a[4],a[5],a[6]).length(),c=pa.set(a[8],a[9],a[10]).length();s<0&&(r=-r),Dn.copy(this);let l=1/r,h=1/o,f=1/c;return Dn.elements[0]*=l,Dn.elements[1]*=l,Dn.elements[2]*=l,Dn.elements[4]*=h,Dn.elements[5]*=h,Dn.elements[6]*=h,Dn.elements[8]*=f,Dn.elements[9]*=f,Dn.elements[10]*=f,t.setFromRotationMatrix(Dn),n.x=r,n.y=o,n.z=c,this}makePerspective(e,t,n,a,s,r,o=Sn,c=!1){let l=this.elements,h=2*s/(t-e),f=2*s/(n-a),d=(t+e)/(t-e),u=(n+a)/(n-a),v,y;if(c)v=s/(r-s),y=r*s/(r-s);else if(o===Sn)v=-(r+s)/(r-s),y=-2*r*s/(r-s);else if(o===es)v=-r/(r-s),y=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=f,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,a,s,r,o=Sn,c=!1){let l=this.elements,h=2/(t-e),f=2/(n-a),d=-(t+e)/(t-e),u=-(n+a)/(n-a),v,y;if(c)v=1/(r-s),y=r/(r-s);else if(o===Sn)v=-2/(r-s),y=-(r+s)/(r-s);else if(o===es)v=-1/(r-s),y=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=f,l[9]=0,l[13]=u,l[2]=0,l[6]=0,l[10]=v,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let a=0;a<16;a++)if(t[a]!==n[a])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},pa=new O,Dn=new Je,Zu=new O(0,0,0),Qu=new O(1,1,1),_i=new O,Bs=new O,pn=new O,ih=new Je,ah=new Vt,Gt=class i{constructor(e=0,t=0,n=0,a=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,a=this._order){return this._x=e,this._y=t,this._z=n,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let a=e.elements,s=a[0],r=a[4],o=a[8],c=a[1],l=a[5],h=a[9],f=a[2],d=a[6],u=a[10];switch(t){case"XYZ":this._y=Math.asin(Qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(Qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,u),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Qe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Qe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-Qe(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,u),this._y=0);break;default:ze("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ih.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ih,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ah.setFromEuler(this),this.setFromQuaternion(ah,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Gt.DEFAULT_ORDER="XYZ";var is=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},$u=0,sh=new O,ma=new Vt,oi=new Je,zs=new O,Ka=new O,ef=new O,tf=new Vt,rh=new O(1,0,0),oh=new O(0,1,0),ch=new O(0,0,1),lh={type:"added"},nf={type:"removed"},ga={type:"childadded",child:null},hc={type:"childremoved",child:null},dc=!0,uc=!0,Yn=class i extends Jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$u++}),this.uuid=Ss(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new O,t=new Gt,n=new Vt,a=new O(1,1,1);function s(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new Je},normalMatrix:{value:new qe}}),this.matrix=new Je,this.matrixWorld=new Je,this.matrixAutoUpdate=dc,this.matrixWorldAutoUpdate=uc,this.matrixWorldNeedsUpdate=!1,this.layers=new is,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ma.setFromAxisAngle(e,t),this.quaternion.multiply(ma),this}rotateOnWorldAxis(e,t){return ma.setFromAxisAngle(e,t),this.quaternion.premultiply(ma),this}rotateX(e){return this.rotateOnAxis(rh,e)}rotateY(e){return this.rotateOnAxis(oh,e)}rotateZ(e){return this.rotateOnAxis(ch,e)}translateOnAxis(e,t){return sh.copy(e).applyQuaternion(this.quaternion),this.position.add(sh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(rh,e)}translateY(e){return this.translateOnAxis(oh,e)}translateZ(e){return this.translateOnAxis(ch,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(oi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?zs.copy(e):zs.set(e,t,n);let a=this.parent;this.updateWorldMatrix(!0,!1),Ka.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?oi.lookAt(Ka,zs,this.up):oi.lookAt(zs,Ka,this.up),this.quaternion.setFromRotationMatrix(oi),a&&(oi.extractRotation(a.matrixWorld),ma.setFromRotationMatrix(oi),this.quaternion.premultiply(ma.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Be("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(lh),ga.child=e,this.dispatchEvent(ga),ga.child=null):Be("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(nf),hc.child=e,this.dispatchEvent(hc),hc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),oi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),oi.multiply(e.parent.matrixWorld)),e.applyMatrix4(oi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(lh),ga.child=e,this.dispatchEvent(ga),ga.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,a=this.children.length;n<a;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let a=this.children;for(let s=0,r=a.length;s<r;s++)a[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ka,e,ef),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ka,tf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,a=t.length;n<a;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,a=t.length;n<a;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,a=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*n-s[8]*a,s[13]+=n-s[1]*t-s[5]*n-s[9]*a,s[14]+=a-s[2]*t-s[6]*n-s[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,a=t.length;n<a;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let a=this.parent;if(e===!0&&a!==null&&a.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let a={};a.uuid=this.uuid,a.type=this.type,a.name=this.name,a.castShadow=this.castShadow,a.receiveShadow=this.receiveShadow,a.visible=this.visible,a.frustumCulled=this.frustumCulled,a.renderOrder=this.renderOrder,a.static=this.static,a.matrixAutoUpdate=this.matrixAutoUpdate,a.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(a.count=this.count),this.isInstancedMesh&&(a.type="InstancedMesh",a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(a.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(o=>({...o})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(e),a.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let f=c[l];s(e.shapes,f)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));a.material=o}else a.material=s(e.materials,this.material);if(this.children.length>0){a.children=[];for(let o=0;o<this.children.length;o++)a.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];a.animations.push(s(e.animations,c))}}if(t){let o=r(e.geometries),c=r(e.materials),l=r(e.textures),h=r(e.images),f=r(e.shapes),d=r(e.skeletons),u=r(e.animations),v=r(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),d.length>0&&(n.skeletons=d),u.length>0&&(n.animations=u),v.length>0&&(n.nodes=v)}return n.object=a,n;function r(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let a=e.children[n];this.add(a.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Xn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),dc}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Xn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),dc=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Xn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),uc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Xn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),uc=e}};Yn.DEFAULT_UP=new O(0,1,0);var wn=class extends Yn{constructor(){super(),this.isGroup=!0,this.type="Group"}},af={type:"move"},Ia=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new wn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new wn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new wn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let a=null,s=null,r=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){r=!0;for(let y of e.hand.values()){let b=t.getJointPose(y,n),g=this._getHandJoint(l,y);b!==null&&(g.matrix.fromArray(b.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=b.radius),g.visible=b!==null}let h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],d=h.position.distanceTo(f.position),u=.02,v=.005;l.inputState.pinching&&d>u+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=u-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(a=t.getPose(e.targetRaySpace,n),a===null&&s!==null&&(a=s),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(af)))}return o!==null&&(o.visible=a!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new wn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},rd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fn={h:0,s:0,l:0},Gi={h:0,s:0,l:0};function fc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var ht=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let a=e;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=gn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,it.colorSpaceToWorking(this,t),this}setRGB(e,t,n,a=it.workingColorSpace){return this.r=e,this.g=t,this.b=n,it.colorSpaceToWorking(this,a),this}setHSL(e,t,n,a=it.workingColorSpace){if(e=ju(e,1),t=Qe(t,0,1),n=Qe(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,r=2*n-s;this.r=fc(r,s,e+1/3),this.g=fc(r,s,e),this.b=fc(r,s,e-1/3)}return it.colorSpaceToWorking(this,a),this}setStyle(e,t=gn){function n(s){s!==void 0&&parseFloat(s)<1&&ze("Color: Alpha component of "+e+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=a[1],o=a[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:ze("Color: Unknown color model "+e)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=a[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);ze("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=gn){let n=rd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ze("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ui(e.r),this.g=ui(e.g),this.b=ui(e.b),this}copyLinearToSRGB(e){return this.r=Aa(e.r),this.g=Aa(e.g),this.b=Aa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=gn){return it.workingToColorSpace(an.copy(this),e),Math.round(Qe(an.r*255,0,255))*65536+Math.round(Qe(an.g*255,0,255))*256+Math.round(Qe(an.b*255,0,255))}getHexString(e=gn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=it.workingColorSpace){it.workingToColorSpace(an.copy(this),t);let n=an.r,a=an.g,s=an.b,r=Math.max(n,a,s),o=Math.min(n,a,s),c,l,h=(o+r)/2;if(o===r)c=0,l=0;else{let f=r-o;switch(l=h<=.5?f/(r+o):f/(2-r-o),r){case n:c=(a-s)/f+(a<s?6:0);break;case a:c=(s-n)/f+2;break;case s:c=(n-a)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=it.workingColorSpace){return it.workingToColorSpace(an.copy(this),t),e.r=an.r,e.g=an.g,e.b=an.b,e}getStyle(e=gn){it.workingToColorSpace(an.copy(this),e);let t=an.r,n=an.g,a=an.b;return e!==gn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(a*255)})`}offsetHSL(e,t,n){return this.getHSL(Fn),this.setHSL(Fn.h+e,Fn.s+t,Fn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Fn),e.getHSL(Gi),Fn.s===0&&(Fn.h=Gi.h),Gi.s===0&&(Gi.h=Fn.h);let n=sc(Fn.h,Gi.h,t),a=sc(Fn.s,Gi.s,t),s=sc(Fn.l,Gi.l,t);return this.setHSL(n,a,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,a=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*a,this.g=s[1]*t+s[4]*n+s[7]*a,this.b=s[2]*t+s[5]*n+s[8]*a,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},an=new ht;ht.NAMES=rd;var Ei=class extends Yn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Gt,this.environmentIntensity=1,this.environmentRotation=new Gt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ln=new O,ci=new O,pc=new O,li=new O,ba=new O,va=new O,hh=new O,mc=new O,gc=new O,bc=new O,vc=new ot,xc=new ot,yc=new ot,as=class i{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,a){a.subVectors(n,t),Ln.subVectors(e,t),a.cross(Ln);let s=a.lengthSq();return s>0?a.multiplyScalar(1/Math.sqrt(s)):a.set(0,0,0)}static getBarycoord(e,t,n,a,s){Ln.subVectors(a,t),ci.subVectors(n,t),pc.subVectors(e,t);let r=Ln.dot(Ln),o=Ln.dot(ci),c=Ln.dot(pc),l=ci.dot(ci),h=ci.dot(pc),f=r*l-o*o;if(f===0)return s.set(0,0,0),null;let d=1/f,u=(l*c-o*h)*d,v=(r*h-o*c)*d;return s.set(1-u-v,v,u)}static containsPoint(e,t,n,a){return this.getBarycoord(e,t,n,a,li)===null?!1:li.x>=0&&li.y>=0&&li.x+li.y<=1}static getInterpolation(e,t,n,a,s,r,o,c){return this.getBarycoord(e,t,n,a,li)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,li.x),c.addScaledVector(r,li.y),c.addScaledVector(o,li.z),c)}static getInterpolatedAttribute(e,t,n,a,s,r){return vc.setScalar(0),xc.setScalar(0),yc.setScalar(0),vc.fromBufferAttribute(e,t),xc.fromBufferAttribute(e,n),yc.fromBufferAttribute(e,a),r.setScalar(0),r.addScaledVector(vc,s.x),r.addScaledVector(xc,s.y),r.addScaledVector(yc,s.z),r}static isFrontFacing(e,t,n,a){return Ln.subVectors(n,t),ci.subVectors(e,t),Ln.cross(ci).dot(a)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,a){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[a]),this}setFromAttributeAndIndices(e,t,n,a){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,a),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ln.subVectors(this.c,this.b),ci.subVectors(this.a,this.b),Ln.cross(ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,a,s){return i.getInterpolation(e,this.a,this.b,this.c,t,n,a,s)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,a=this.b,s=this.c,r,o;ba.subVectors(a,n),va.subVectors(s,n),mc.subVectors(e,n);let c=ba.dot(mc),l=va.dot(mc);if(c<=0&&l<=0)return t.copy(n);gc.subVectors(e,a);let h=ba.dot(gc),f=va.dot(gc);if(h>=0&&f<=h)return t.copy(a);let d=c*f-h*l;if(d<=0&&c>=0&&h<=0&&c-h>0)return r=c/(c-h),t.copy(n).addScaledVector(ba,r);bc.subVectors(e,s);let u=ba.dot(bc),v=va.dot(bc);if(v>=0&&u<=v)return t.copy(s);let y=u*l-c*v;if(y<=0&&l>=0&&v<=0)return o=l/(l-v),t.copy(n).addScaledVector(va,o);let b=h*v-u*f;if(b<=0&&f-h>=0&&u-v>=0)return hh.subVectors(s,a),o=(f-h)/(f-h+(u-v)),t.copy(a).addScaledVector(hh,o);let g=1/(b+y+d);return r=y*g,o=d*g,t.copy(n).addScaledVector(ba,r).addScaledVector(va,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Zn=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Un.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Un.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Un.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,Un):Un.fromBufferAttribute(s,r),Un.applyMatrix4(e.matrixWorld),this.expandByPoint(Un);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Hs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Hs.copy(n.boundingBox)),Hs.applyMatrix4(e.matrixWorld),this.union(Hs)}let a=e.children;for(let s=0,r=a.length;s<r;s++)this.expandByObject(a[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Un),Un.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Ja),Vs.subVectors(this.max,Ja),xa.subVectors(e.a,Ja),ya.subVectors(e.b,Ja),_a.subVectors(e.c,Ja),!_c(sf,xa,ya,_a,Vs)))return!1;Mi.subVectors(ya,xa),Si.subVectors(_a,ya),Wi.subVectors(xa,_a);let t=[0,-Mi.z,Mi.y,0,-Si.z,Si.y,0,-Wi.z,Wi.y,Mi.z,0,-Mi.x,Si.z,0,-Si.x,Wi.z,0,-Wi.x,-Mi.y,Mi.x,0,-Si.y,Si.x,0,-Wi.y,Wi.x,0];return _c(t,xa,ya,_a,Vs)?(Gs.crossVectors(Mi,Si),t=[Gs.x,Gs.y,Gs.z],_c(t,xa,ya,_a,Vs)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Un).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Un).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(hi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},hi=[new O,new O,new O,new O,new O,new O,new O,new O],Un=new O,Hs=new Zn,xa=new O,ya=new O,_a=new O,Mi=new O,Si=new O,Wi=new O,Ja=new O,Vs=new O,Gs=new O,ji=new O,sf=[1,0,0,0,1,0,0,0,1];function _c(i,e,t,n,a){for(let s=0,r=i.length-3;s<=r;s+=3){ji.fromArray(i,s);let o=a.x*Math.abs(ji.x)+a.y*Math.abs(ji.y)+a.z*Math.abs(ji.z),c=e.dot(ji),l=t.dot(ji),h=n.dot(ji);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var zt=new O,Ws=new Re,rf=0,He=class extends Jn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:rf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=td,this.updateRanges=[],this.gpuType=un,this.version=0,this._normalizationScale=e!==void 0?cl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let a=0,s=this.itemSize;a<s;a++)this.array[e+a]=t.array[n+a];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ws.fromBufferAttribute(this,t),Ws.applyMatrix3(e),this.setXY(t,Ws.x,Ws.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix3(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyMatrix4(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.applyNormalMatrix(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zt.fromBufferAttribute(this,t),zt.transformDirection(e),this.setXYZ(t,zt.x,zt.y,zt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,a){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),a=this._normalize(a)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=a,this}setXYZW(e,t,n,a,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),a=this._normalize(a),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=a,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):qu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Xu(e,this.array)}};var ss=class extends He{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var rs=class extends He{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ve=class extends He{constructor(e,t,n){super(new Float32Array(e),t,n)}},of=new Zn,Ya=new O,Mc=new O,Ai=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):of.setFromPoints(e).getCenter(n);let a=0;for(let s=0,r=e.length;s<r;s++)a=Math.max(a,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(a),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ya.subVectors(e,this.center);let t=Ya.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),a=(n-this.radius)*.5;this.center.addScaledVector(Ya,a/n),this.radius+=a}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Mc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ya.copy(e.center).add(Mc)),this.expandByPoint(Ya.copy(e.center).sub(Mc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},cf=0,Mn=new Je,Sc=new Yn,Ma=new O,mn=new Zn,Za=new Zn,Wn=new O,js=new O,qs=new O,st=class i extends Jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:cf++}),this.uuid=Ss(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Vu(e)?rs:ss)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new qe().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(e),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Mn.makeRotationFromQuaternion(e),this.applyMatrix4(Mn),this}rotateX(e){return Mn.makeRotationX(e),this.applyMatrix4(Mn),this}rotateY(e){return Mn.makeRotationY(e),this.applyMatrix4(Mn),this}rotateZ(e){return Mn.makeRotationZ(e),this.applyMatrix4(Mn),this}translate(e,t,n){return Mn.makeTranslation(e,t,n),this.applyMatrix4(Mn),this}scale(e,t,n){return Mn.makeScale(e,t,n),this.applyMatrix4(Mn),this}lookAt(e){return Sc.lookAt(e),Sc.updateMatrix(),this.applyMatrix4(Sc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ma).negate(),this.translate(Ma.x,Ma.y,Ma.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let a=0,s=e.length;a<s;a++){let r=e[a];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Ve(n,3))}else{let n=Math.min(e.length,t.count);for(let a=0;a<n;a++){let s=e[a];t.setXYZ(a,s.x,s.y,s.z||0)}e.length>t.count&&ze("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,a=t.length;n<a;n++){let s=t[n];mn.setFromBufferAttribute(s),this.morphTargetsRelative?(js.addVectors(this.boundingBox.min,mn.min),qs.addVectors(this.boundingBox.max,mn.max),this.boundingBox.expandByPoint(js),this.boundingBox.expandByPoint(qs)):(this.boundingBox.expandByPoint(mn.min),this.boundingBox.expandByPoint(mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Be('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ai);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let n=this.boundingSphere.center;if(mn.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let o=t[s];Za.setFromBufferAttribute(o),this.morphTargetsRelative?(js.addVectors(mn.min,Za.min),qs.addVectors(mn.max,Za.max),mn.expandByPoint(js),mn.expandByPoint(qs)):(mn.expandByPoint(Za.min),mn.expandByPoint(Za.max))}mn.getCenter(n);let a=0;for(let s=0,r=e.count;s<r;s++)Wn.fromBufferAttribute(e,s),a=Math.max(a,n.distanceToSquared(Wn));if(t)for(let s=0,r=t.length;s<r;s++){let o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Wn.fromBufferAttribute(o,l),c&&(Ma.fromBufferAttribute(e,l),Wn.add(Ma)),a=Math.max(a,n.distanceToSquared(Wn))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&Be('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Be("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,a=t.normal,s=t.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==n.count)&&(r=new He(new Float32Array(4*n.count),4),this.setAttribute("tangent",r));let o=[],c=[],l=new Uint8Array(n.count);for(let T=0;T<n.count;T++)o[T]=new O,c[T]=new O;let h=new O,f=new O,d=new O,u=new Re,v=new Re,y=new Re,b=new O,g=new O;function m(T,R,P){l[T]=l[R]=l[P]=1,h.fromBufferAttribute(n,T),f.fromBufferAttribute(n,R),d.fromBufferAttribute(n,P),u.fromBufferAttribute(s,T),v.fromBufferAttribute(s,R),y.fromBufferAttribute(s,P),f.sub(h),d.sub(h),v.sub(u),y.sub(u);let D=1/(v.x*y.y-y.x*v.y);isFinite(D)&&(b.copy(f).multiplyScalar(y.y).addScaledVector(d,-v.y).multiplyScalar(D),g.copy(d).multiplyScalar(v.x).addScaledVector(f,-y.x).multiplyScalar(D),o[T].add(b),o[R].add(b),o[P].add(b),c[T].add(g),c[R].add(g),c[P].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let T=0,R=_.length;T<R;++T){let P=_[T],D=P.start,C=P.count;for(let I=D,F=Math.min(e.count,D+C);I<F;I+=3)m(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let x=new O,w=new O,M=new O,p=new O;function S(T){M.fromBufferAttribute(a,T),p.copy(M);let R=o[T];x.copy(R),x.sub(M.multiplyScalar(M.dot(R))).normalize(),x.lengthSq()===0&&(Math.abs(p.x)<.9?x.set(1,0,0):x.set(0,1,0),x.crossVectors(p,x).normalize()),w.crossVectors(p,R);let D=w.dot(c[T])<0?-1:1;r.setXYZW(T,x.x,x.y,x.z,D)}for(let T=0,R=n.count;T<R;++T)l[T]&&S(T);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new He(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,u=n.count;d<u;d++)n.setXYZ(d,0,0,0);let a=new O,s=new O,r=new O,o=new O,c=new O,l=new O,h=new O,f=new O;if(e)for(let d=0,u=e.count;d<u;d+=3){let v=e.getX(d+0),y=e.getX(d+1),b=e.getX(d+2);a.fromBufferAttribute(t,v),s.fromBufferAttribute(t,y),r.fromBufferAttribute(t,b),h.subVectors(r,s),f.subVectors(a,s),h.cross(f),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,y),l.fromBufferAttribute(n,b),o.add(h),c.add(h),l.add(h),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(y,c.x,c.y,c.z),n.setXYZ(b,l.x,l.y,l.z)}else for(let d=0,u=t.count;d<u;d+=3)a.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),r.fromBufferAttribute(t,d+2),h.subVectors(r,s),f.subVectors(a,s),h.cross(f),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Wn.fromBufferAttribute(e,t),Wn.normalize(),e.setXYZ(t,Wn.x,Wn.y,Wn.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,f=o.normalized,d=new l.constructor(c.length*h),u=0,v=0;for(let y=0,b=c.length;y<b;y++){o.isInterleavedBufferAttribute?u=c[y]*o.data.stride+o.offset:u=c[y]*h;for(let g=0;g<h;g++)d[v++]=l[u++]}return new He(d,h,f)}if(this.index===null)return ze("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,a=this.attributes;for(let o in a){let c=a[o],l=e(c,n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let c=[],l=s[o];for(let h=0,f=l.length;h<f;h++){let d=l[h],u=e(d,n);c.push(u)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,c=r.length;o<c;o++){let l=r[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let a={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let f=0,d=l.length;f<d;f++){let u=l[f];h.push(u.toJSON(e.data))}h.length>0&&(a[c]=h,s=!0)}s&&(e.data.morphAttributes=a,e.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let a=e.attributes;for(let l in a){let h=a[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],f=s[l];for(let d=0,u=f.length;d<u;d++)h.push(f[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let l=0,h=r.length;l<h;l++){let f=r[l];this.addGroup(f.start,f.count,f.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var wc=new O,lf=new O,hf=new qe,bn=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,a){return this.normal.set(e,t,n),this.constant=a,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let a=wc.subVectors(n,t).cross(lf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(a,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let a=e.delta(wc),s=this.normal.dot(a);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return n===!0&&(r<0||r>1)?null:t.copy(e.start).addScaledVector(a,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||hf.getNormalMatrix(e),a=this.coplanarPoint(wc).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-a.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},df=0,Yi=class extends Jn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:df++}),this.uuid=Ss(),this.name="",this.type="Material",this.blending=Na,this.side=En,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=zc,this.blendDst=sa,this.blendEquation=kn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ht(0,0,0),this.blendAlpha=0,this.depthFunc=Ta,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Jh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=dr,this.stencilZFail=dr,this.stencilZPass=dr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){ze(`Material: parameter '${t}' has value of undefined.`);continue}let a=this[t];if(a===void 0){ze(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}a&&a.isColor?a.set(n):a&&a.isVector2&&n&&n.isVector2||a&&a.isEuler&&n&&n.isEuler||a&&a.isVector3&&n&&n.isVector3?a.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function a(s){let r=[];for(let o in s){let c=s[o];delete c.metadata,r.push(c)}return r}if(t){let s=a(e.textures),r=a(e.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ht().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new bn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Re().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Re().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let a=t.length;n=new Array(a);for(let s=0;s!==a;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var di=new O,Ec=new O,Xs=new O,Ks=new O,Er=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,di)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=di.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(di.copy(this.origin).addScaledVector(this.direction,t),di.distanceToSquared(e))}distanceSqToSegment(e,t,n,a){Ec.copy(e).add(t).multiplyScalar(.5),Xs.copy(t).sub(e).normalize(),Ks.copy(this.origin).sub(Ec);let s=e.distanceTo(t)*.5,r=-this.direction.dot(Xs),o=Ks.dot(this.direction),c=-Ks.dot(Xs),l=Ks.lengthSq(),h=Math.abs(1-r*r),f,d,u,v;if(h>0)if(f=r*c-o,d=r*o-c,v=s*h,f>=0)if(d>=-v)if(d<=v){let y=1/h;f*=y,d*=y,u=f*(f+r*d+2*o)+d*(r*f+d+2*c)+l}else d=s,f=Math.max(0,-(r*d+o)),u=-f*f+d*(d+2*c)+l;else d=-s,f=Math.max(0,-(r*d+o)),u=-f*f+d*(d+2*c)+l;else d<=-v?(f=Math.max(0,-(-r*s+o)),d=f>0?-s:Math.min(Math.max(-s,-c),s),u=-f*f+d*(d+2*c)+l):d<=v?(f=0,d=Math.min(Math.max(-s,-c),s),u=d*(d+2*c)+l):(f=Math.max(0,-(r*s+o)),d=f>0?s:Math.min(Math.max(-s,-c),s),u=-f*f+d*(d+2*c)+l);else d=r>0?-s:s,f=Math.max(0,-(r*d+o)),u=-f*f+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),a&&a.copy(Ec).addScaledVector(Xs,d),u}intersectSphere(e,t){if(e.radius<0)return null;di.subVectors(e.center,this.origin);let n=di.dot(this.direction),a=di.dot(di)-n*n,s=e.radius*e.radius;if(a>s)return null;let r=Math.sqrt(s-a),o=n-r,c=n+r;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,a,s,r,o,c,l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,a=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,a=(e.min.x-d.x)*l),h>=0?(s=(e.min.y-d.y)*h,r=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,r=(e.min.y-d.y)*h),n>r||s>a||((s>n||isNaN(n))&&(n=s),(r<a||isNaN(a))&&(a=r),f>=0?(o=(e.min.z-d.z)*f,c=(e.max.z-d.z)*f):(o=(e.max.z-d.z)*f,c=(e.min.z-d.z)*f),n>c||o>a)||((o>n||n!==n)&&(n=o),(c<a||a!==a)&&(a=c),a<0)?null:this.at(n>=0?n:a,t)}intersectsBox(e){return this.intersectBox(e,di)!==null}intersectTriangle(e,t,n,a,s){let r=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,f=e.x-r.x,d=e.y-r.y,u=e.z-r.z,v=t.x-r.x,y=t.y-r.y,b=t.z-r.z,g=n.x-r.x,m=n.y-r.y,_=n.z-r.z,x=Math.abs(c),w=Math.abs(l),M=Math.abs(h),p,S,T,R,P,D,C,I,F,k,L,G;if(x>=w&&x>=M?(T=c,D=f,F=v,G=g,c>=0?(p=l,S=h,R=d,P=u,C=y,I=b,k=m,L=_):(p=h,S=l,R=u,P=d,C=b,I=y,k=_,L=m)):w>=M?(T=l,D=d,F=y,G=m,l>=0?(p=h,S=c,R=u,P=f,C=b,I=v,k=_,L=g):(p=c,S=h,R=f,P=u,C=v,I=b,k=g,L=_)):(T=h,D=u,F=b,G=_,h>=0?(p=c,S=l,R=f,P=d,C=v,I=y,k=g,L=m):(p=l,S=c,R=d,P=f,C=y,I=v,k=m,L=g)),T===0)return null;let V=p/T,K=S/T,ce=1/T,oe=R-V*D,Se=P-K*D,W=C-V*F,se=I-K*F,he=k-V*G,ue=L-K*G,ie=he*se-ue*W,be=oe*ue-Se*he,Oe=W*Se-se*oe;if(a){if(ie<0||be<0||Oe<0)return null}else if((ie<0||be<0||Oe<0)&&(ie>0||be>0||Oe>0))return null;let we=ie+be+Oe;if(we===0)return null;let Te=ce*(ie*D+be*F+Oe*G);return(we>0?Te<0:Te>0)?null:this.at(Te/we,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ar=class extends Yi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ht(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gt,this.combine=Hc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},dh=new Je,qi=new Er,Js=new Ai,uh=new O,Ys=new O,Zs=new O,Qs=new O,fh=new O,ph=new O,mh=new O,$s=new Re,er=new Re,tr=new Re,Ac=new ot,nr=new ot,gh=new O,ir=new O,ke=class extends Yn{constructor(e=new st,t=new Ar){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let a=t[n[0]];if(a!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=a.length;s<r;s++){let o=a[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let a=this.geometry,s=a.attributes[e],r=a.morphAttributes[e],o=a.morphTargetsRelative;n.fromBufferAttribute(s,t);let c=this.morphTargetInfluences;if(r&&c){nr.setScalar(0);for(let l=0,h=r.length;l<h;l++){let f=c[l];f!==0&&(Ac.fromBufferAttribute(r[l],t),o?nr.addScaledVector(Ac,f):nr.addScaledVector(Ac.sub(n),f))}n.add(nr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,a=this.material,s=this.matrixWorld;a!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Js.copy(n.boundingSphere),Js.applyMatrix4(s),qi.copy(e.ray).recast(e.near),!(Js.containsPoint(qi.origin)===!1&&(qi.intersectSphere(Js,uh)===null||qi.origin.distanceToSquared(uh)>(e.far-e.near)**2))&&(dh.copy(s).invert(),qi.copy(e.ray).applyMatrix4(dh),!(n.boundingBox!==null&&qi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,qi)))}_computeIntersections(e,t,n){let a,s=this.geometry,r=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,f=s.attributes.normal,d=s.groups,u=s.drawRange;if(o!==null)if(Array.isArray(r))for(let v=0,y=d.length;v<y;v++){let b=d[v],g=r[b.materialIndex],m=Math.max(b.start,u.start),_=Math.min(o.count,Math.min(b.start+b.count,u.start+u.count));for(let x=m,w=_;x<w;x+=3){let M=o.getX(x),p=o.getX(x+1),S=o.getX(x+2);a=ar(this,g,e,n,l,h,f,M,p,S),a&&(a.faceIndex=Math.floor(x/3),a.face.materialIndex=b.materialIndex,t.push(a))}}else{let v=Math.max(0,u.start),y=Math.min(o.count,u.start+u.count);for(let b=v,g=y;b<g;b+=3){let m=o.getX(b),_=o.getX(b+1),x=o.getX(b+2);a=ar(this,r,e,n,l,h,f,m,_,x),a&&(a.faceIndex=Math.floor(b/3),t.push(a))}}else if(c!==void 0)if(Array.isArray(r))for(let v=0,y=d.length;v<y;v++){let b=d[v],g=r[b.materialIndex],m=Math.max(b.start,u.start),_=Math.min(c.count,Math.min(b.start+b.count,u.start+u.count));for(let x=m,w=_;x<w;x+=3){let M=x,p=x+1,S=x+2;a=ar(this,g,e,n,l,h,f,M,p,S),a&&(a.faceIndex=Math.floor(x/3),a.face.materialIndex=b.materialIndex,t.push(a))}}else{let v=Math.max(0,u.start),y=Math.min(c.count,u.start+u.count);for(let b=v,g=y;b<g;b+=3){let m=b,_=b+1,x=b+2;a=ar(this,r,e,n,l,h,f,m,_,x),a&&(a.faceIndex=Math.floor(b/3),t.push(a))}}}};function uf(i,e,t,n,a,s,r,o){let c;if(e.side===Jt?c=n.intersectTriangle(r,s,a,!0,o):c=n.intersectTriangle(a,s,r,e.side===En,o),c===null)return null;ir.copy(o),ir.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(ir);return l<t.near||l>t.far?null:{distance:l,point:ir.clone(),object:i}}function ar(i,e,t,n,a,s,r,o,c,l){i.getVertexAttribute("position",o,Ys),i.getVertexAttribute("position",c,Zs),i.getVertexAttribute("position",l,Qs);let h=uf(i,e,t,n,Ys,Zs,Qs,gh);if(h){let f=new O;as.getBarycoord(gh,Ys,Zs,Qs,f),a&&(i.getVertexAttribute("uv",o,$s),i.getVertexAttribute("uv",c,er),i.getVertexAttribute("uv",l,tr),h.uv=new Re().addScaledVector($s,f.x).addScaledVector(er,f.y).addScaledVector(tr,f.z)),s&&(i.getVertexAttribute("uv1",o,$s),i.getVertexAttribute("uv1",c,er),i.getVertexAttribute("uv1",l,tr),h.uv1=new Re().addScaledVector($s,f.x).addScaledVector(er,f.y).addScaledVector(tr,f.z)),r&&(i.getVertexAttribute("normal",o,fh),i.getVertexAttribute("normal",c,ph),i.getVertexAttribute("normal",l,mh),h.normal=new O().addScaledVector(fh,f.x).addScaledVector(ph,f.y).addScaledVector(mh,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new O,materialIndex:0};as.getNormal(Ys,Zs,Qs,d.normal),h.face=d,h.barycoord=f}return h}var Tr=class extends hn{constructor(e=null,t=1,n=1,a,s,r,o,c,l=lt,h=lt,f,d){super(null,r,o,c,l,h,a,s,f,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Lt=class extends He{constructor(e,t,n,a=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=a}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}};var Xi=new Ai,ff=new Re(.5,.5),sr=new O,Zi=class{constructor(e=new bn,t=new bn,n=new bn,a=new bn,s=new bn,r=new bn){this.planes=[e,t,n,a,s,r]}set(e,t,n,a,s,r){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(a),o[4].copy(s),o[5].copy(r),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Sn,n=!1){let a=this.planes,s=e.elements,r=s[0],o=s[1],c=s[2],l=s[3],h=s[4],f=s[5],d=s[6],u=s[7],v=s[8],y=s[9],b=s[10],g=s[11],m=s[12],_=s[13],x=s[14],w=s[15];if(a[0].setComponents(l-r,u-h,g-v,w-m).normalize(),a[1].setComponents(l+r,u+h,g+v,w+m).normalize(),a[2].setComponents(l+o,u+f,g+y,w+_).normalize(),a[3].setComponents(l-o,u-f,g-y,w-_).normalize(),n)a[4].setComponents(c,d,b,x).normalize(),a[5].setComponents(l-c,u-d,g-b,w-x).normalize();else if(a[4].setComponents(l-c,u-d,g-b,w-x).normalize(),t===Sn)a[5].setComponents(l+c,u+d,g+b,w+x).normalize();else if(t===es)a[5].setComponents(c,d,b,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Xi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Xi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Xi)}intersectsSprite(e){Xi.center.set(0,0,0);let t=ff.distanceTo(e.center);return Xi.radius=.7071067811865476+t,Xi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Xi)}intersectsSphere(e){let t=this.planes,n=e.center,a=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<a)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let a=t[n];if(sr.x=a.normal.x>0?e.max.x:e.min.x,sr.y=a.normal.y>0?e.max.y:e.min.y,sr.z=a.normal.z>0?e.max.z:e.min.z,a.distanceToPoint(sr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},bh=new Je,Rr=class i{constructor(){this.coordinateSystem=Sn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let a=0;a<t.length;a++){let s=t[a];bh.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[a]===void 0&&(n[a]=new Zi),n[a].setFromProjectionMatrix(bh,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let a=0;a<e._count;a++)t[a]===void 0&&(t[a]=new Zi),t[a].copy(n[a]);return this._count=e._count,this}clone(){return new i().copy(this)}};var os=class extends hn{constructor(e=[],t=pi,n,a,s,r,o,c,l,h){super(e,t,n,a,s,r,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var vn=class extends hn{constructor(e,t,n=cn,a,s,r,o=lt,c=lt,l,h=Kn,f=1){if(h!==Kn&&h!==Qn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:f};super(d,a,s,r,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ca(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},cs=class extends vn{constructor(e,t=cn,n=pi,a,s,r=lt,o=lt,c,l=Kn){let h={width:e,height:e,depth:1},f=[h,h,h,h,h,h];super(e,e,t,n,a,s,r,o,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ls=class extends hn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ti=class i extends st{constructor(e=1,t=1,n=1,a=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:a,heightSegments:s,depthSegments:r};let o=this;a=Math.floor(a),s=Math.floor(s),r=Math.floor(r);let c=[],l=[],h=[],f=[],d=0,u=0;v("z","y","x",-1,-1,n,t,e,r,s,0),v("z","y","x",1,-1,n,t,-e,r,s,1),v("x","z","y",1,1,e,n,t,a,r,2),v("x","z","y",1,-1,e,n,-t,a,r,3),v("x","y","z",1,-1,e,t,n,a,s,4),v("x","y","z",-1,-1,e,t,-n,a,s,5),this.setIndex(c),this.setAttribute("position",new Ve(l,3)),this.setAttribute("normal",new Ve(h,3)),this.setAttribute("uv",new Ve(f,2));function v(y,b,g,m,_,x,w,M,p,S,T){let R=x/p,P=w/S,D=x/2,C=w/2,I=M/2,F=p+1,k=S+1,L=0,G=0,V=new O;for(let K=0;K<k;K++){let ce=K*P-C;for(let oe=0;oe<F;oe++){let Se=oe*R-D;V[y]=Se*m,V[b]=ce*_,V[g]=I,l.push(V.x,V.y,V.z),V[y]=0,V[b]=0,V[g]=M>0?1:-1,h.push(V.x,V.y,V.z),f.push(oe/p),f.push(1-K/S),L+=1}}for(let K=0;K<S;K++)for(let ce=0;ce<p;ce++){let oe=d+ce+F*K,Se=d+ce+F*(K+1),W=d+(ce+1)+F*(K+1),se=d+(ce+1)+F*K;c.push(oe,Se,se),c.push(Se,W,se),G+=6}o.addGroup(u,G,T),u+=G,d+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Ri=class i extends st{constructor(e=1,t=32,n=0,a=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:a},t=Math.max(3,t);let s=[],r=[],o=[],c=[],l=new O,h=new Re;r.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let f=0,d=3;f<=t;f++,d+=3){let u=n+f/t*a;l.x=e*Math.cos(u),l.y=e*Math.sin(u),r.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(r[d]/e+1)/2,h.y=(r[d+1]/e+1)/2,c.push(h.x,h.y)}for(let f=1;f<=t;f++)s.push(f,f+1,0);this.setIndex(s),this.setAttribute("position",new Ve(r,3)),this.setAttribute("normal",new Ve(o,3)),this.setAttribute("uv",new Ve(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Qi=class i extends st{constructor(e=1,t=1,n=1,a=32,s=1,r=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:a,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:c};let l=this;a=Math.floor(a),s=Math.floor(s);let h=[],f=[],d=[],u=[],v=0,y=[],b=n/2,g=0;m(),r===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new Ve(f,3)),this.setAttribute("normal",new Ve(d,3)),this.setAttribute("uv",new Ve(u,2));function m(){let x=new O,w=new O,M=0,p=(t-e)/n;for(let S=0;S<=s;S++){let T=[],R=S/s,P=R*(t-e)+e;for(let D=0;D<=a;D++){let C=D/a,I=C*c+o,F=Math.sin(I),k=Math.cos(I);w.x=P*F,w.y=-R*n+b,w.z=P*k,f.push(w.x,w.y,w.z),x.set(F,p,k).normalize(),d.push(x.x,x.y,x.z),u.push(C,1-R),T.push(v++)}y.push(T)}for(let S=0;S<a;S++)for(let T=0;T<s;T++){let R=y[T][S],P=y[T+1][S],D=y[T+1][S+1],C=y[T][S+1];(e>0||T!==0)&&(h.push(R,P,C),M+=3),(t>0||T!==s-1)&&(h.push(P,D,C),M+=3)}l.addGroup(g,M,0),g+=M}function _(x){let w=v,M=new Re,p=new O,S=0,T=x===!0?e:t,R=x===!0?1:-1;for(let D=1;D<=a;D++)f.push(0,b*R,0),d.push(0,R,0),u.push(.5,.5),v++;let P=v;for(let D=0;D<=a;D++){let I=D/a*c+o,F=Math.cos(I),k=Math.sin(I);p.x=T*k,p.y=b*R,p.z=T*F,f.push(p.x,p.y,p.z),d.push(0,R,0),M.x=F*.5+.5,M.y=k*.5*R+.5,u.push(M.x,M.y),v++}for(let D=0;D<a;D++){let C=w+D,I=P+D;x===!0?h.push(I,I+1,C):h.push(I+1,I,C),S+=3}l.addGroup(g,S,x===!0?1:2),g+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Cr=class i extends st{constructor(e=[],t=[],n=1,a=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:a};let s=[],r=[];o(a),l(n),h(),this.setAttribute("position",new Ve(s,3)),this.setAttribute("normal",new Ve(s.slice(),3)),this.setAttribute("uv",new Ve(r,2)),a===0?this.computeVertexNormals():this.normalizeNormals();function o(m){let _=new O,x=new O,w=new O;for(let M=0;M<t.length;M+=3)u(t[M+0],_),u(t[M+1],x),u(t[M+2],w),c(_,x,w,m)}function c(m,_,x,w){let M=w+1,p=[];for(let S=0;S<=M;S++){p[S]=[];let T=m.clone().lerp(x,S/M),R=_.clone().lerp(x,S/M),P=M-S;for(let D=0;D<=P;D++)D===0&&S===M?p[S][D]=T:p[S][D]=T.clone().lerp(R,D/P)}for(let S=0;S<M;S++)for(let T=0;T<2*(M-S)-1;T++){let R=Math.floor(T/2);T%2===0?(d(p[S][R+1]),d(p[S+1][R]),d(p[S][R])):(d(p[S][R+1]),d(p[S+1][R+1]),d(p[S+1][R]))}}function l(m){let _=new O;for(let x=0;x<s.length;x+=3)_.x=s[x+0],_.y=s[x+1],_.z=s[x+2],_.normalize().multiplyScalar(m),s[x+0]=_.x,s[x+1]=_.y,s[x+2]=_.z}function h(){let m=new O;for(let _=0;_<s.length;_+=3){m.x=s[_+0],m.y=s[_+1],m.z=s[_+2];let x=b(m)/2/Math.PI+.5,w=g(m)/Math.PI+.5;r.push(x,1-w)}v(),f()}function f(){for(let m=0;m<r.length;m+=6){let _=r[m+0],x=r[m+2],w=r[m+4],M=Math.max(_,x,w),p=Math.min(_,x,w);M>.9&&p<.1&&(_<.2&&(r[m+0]+=1),x<.2&&(r[m+2]+=1),w<.2&&(r[m+4]+=1))}}function d(m){s.push(m.x,m.y,m.z)}function u(m,_){let x=m*3;_.x=e[x+0],_.y=e[x+1],_.z=e[x+2]}function v(){let m=new O,_=new O,x=new O,w=new O,M=new Re,p=new Re,S=new Re;for(let T=0,R=0;T<s.length;T+=9,R+=6){m.set(s[T+0],s[T+1],s[T+2]),_.set(s[T+3],s[T+4],s[T+5]),x.set(s[T+6],s[T+7],s[T+8]),M.set(r[R+0],r[R+1]),p.set(r[R+2],r[R+3]),S.set(r[R+4],r[R+5]),w.copy(m).add(_).add(x).divideScalar(3);let P=b(w);y(M,R+0,m,P),y(p,R+2,_,P),y(S,R+4,x,P)}}function y(m,_,x,w){w<0&&m.x===1&&(r[_]=m.x-1),x.x===0&&x.z===0&&(r[_]=w/2/Math.PI+.5)}function b(m){return Math.atan2(m.z,-m.x)}function g(m){return Math.atan2(-m.y,Math.sqrt(m.x*m.x+m.z*m.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var Ir=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ze("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,a=this.getPoint(0),s=0;t.push(0);for(let r=1;r<=e;r++)n=this.getPoint(r/e),s+=n.distanceTo(a),t.push(s),a=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),a=0,s=n.length,r;t?r=t:r=e*n[s-1];let o=0,c=s-1,l;for(;o<=c;)if(a=Math.floor(o+(c-o)/2),l=n[a]-r,l<0)o=a+1;else if(l>0)c=a-1;else{c=a;break}if(a=c,n[a]===r)return a/(s-1);let h=n[a],d=n[a+1]-h,u=(r-h)/d;return(a+u)/(s-1)}getTangent(e,t){let a=e-1e-4,s=e+1e-4;a<0&&(a=0),s>1&&(s=1);let r=this.getPoint(a),o=this.getPoint(s),c=t||(r.isVector2?new Re:new O);return c.copy(o).sub(r).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new O,a=[],s=[],r=[],o=new O,c=new Je;for(let u=0;u<=e;u++){let v=u/e;a[u]=this.getTangentAt(v,new O)}s[0]=new O,r[0]=new O;let l=Number.MAX_VALUE,h=Math.abs(a[0].x),f=Math.abs(a[0].y),d=Math.abs(a[0].z);h<=l&&(l=h,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),d<=l&&n.set(0,0,1),o.crossVectors(a[0],n).normalize(),s[0].crossVectors(a[0],o),r[0].crossVectors(a[0],s[0]);for(let u=1;u<=e;u++){if(s[u]=s[u-1].clone(),r[u]=r[u-1].clone(),o.crossVectors(a[u-1],a[u]),o.length()>Number.EPSILON){o.normalize();let v=Math.acos(Qe(a[u-1].dot(a[u]),-1,1));s[u].applyMatrix4(c.makeRotationAxis(o,v))}r[u].crossVectors(a[u],s[u])}if(t===!0){let u=Math.acos(Qe(s[0].dot(s[e]),-1,1));u/=e,a[0].dot(o.crossVectors(s[0],s[e]))>0&&(u=-u);for(let v=1;v<=e;v++)s[v].applyMatrix4(c.makeRotationAxis(a[v],u*v)),r[v].crossVectors(a[v],s[v])}return{tangents:a,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function ll(){let i=0,e=0,t=0,n=0;function a(s,r,o,c){i=s,e=o,t=-3*s+3*r-2*o-c,n=2*s-2*r+o+c}return{initCatmullRom:function(s,r,o,c,l){a(r,o,l*(o-s),l*(c-r))},initNonuniformCatmullRom:function(s,r,o,c,l,h,f){let d=(r-s)/l-(o-s)/(l+h)+(o-r)/h,u=(o-r)/h-(c-r)/(h+f)+(c-o)/f;d*=h,u*=h,a(r,o,d,u)},calc:function(s){let r=s*s,o=r*s;return i+e*s+t*r+n*o}}}var vh=new O,xh=new O,Tc=new ll,Rc=new ll,Cc=new ll,Ci=class extends Ir{constructor(e=[],t=!1,n="centripetal",a=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=a}getPoint(e,t=new O){let n=t,a=this.points,s=a.length,r=(s-(this.closed?0:1))*e,o=Math.floor(r),c=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:c===0&&o===s-1&&(o=s-2,c=1);let l,h;this.closed||o>0?l=a[(o-1)%s]:(xh.subVectors(a[0],a[1]).add(a[0]),l=xh);let f=a[o%s],d=a[(o+1)%s];if(this.closed||o+2<s?h=a[(o+2)%s]:(vh.subVectors(a[s-1],a[s-2]).add(a[s-1]),h=vh),this.curveType==="centripetal"||this.curveType==="chordal"){let u=this.curveType==="chordal"?.5:.25,v=Math.pow(l.distanceToSquared(f),u),y=Math.pow(f.distanceToSquared(d),u),b=Math.pow(d.distanceToSquared(h),u);y<1e-4&&(y=1),v<1e-4&&(v=y),b<1e-4&&(b=y),Tc.initNonuniformCatmullRom(l.x,f.x,d.x,h.x,v,y,b),Rc.initNonuniformCatmullRom(l.y,f.y,d.y,h.y,v,y,b),Cc.initNonuniformCatmullRom(l.z,f.z,d.z,h.z,v,y,b)}else this.curveType==="catmullrom"&&(Tc.initCatmullRom(l.x,f.x,d.x,h.x,this.tension),Rc.initCatmullRom(l.y,f.y,d.y,h.y,this.tension),Cc.initCatmullRom(l.z,f.z,d.z,h.z,this.tension));return n.set(Tc.calc(c),Rc.calc(c),Cc.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let a=e.points[t];this.points.push(a.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let a=this.points[t];e.points.push(a.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let a=e.points[t];this.points.push(new O().fromArray(a))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};var hs=class i extends Cr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,a=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(a,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},$i=class i extends st{constructor(e=[new Re(0,-.5),new Re(.5,0),new Re(0,.5)],t=12,n=0,a=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:a},t=Math.floor(t),a=Qe(a,0,Math.PI*2);let s=[],r=[],o=[],c=[],l=[],h=1/t,f=new O,d=new Re,u=new O,v=new O,y=new O,b=0,g=0;for(let m=0;m<=e.length-1;m++)switch(m){case 0:b=e[m+1].x-e[m].x,g=e[m+1].y-e[m].y,u.x=g*1,u.y=-b,u.z=g*0,y.copy(u),u.normalize(),c.push(u.x,u.y,u.z);break;case e.length-1:y.normalize(),c.push(y.x,y.y,y.z);break;default:b=e[m+1].x-e[m].x,g=e[m+1].y-e[m].y,u.x=g*1,u.y=-b,u.z=g*0,v.copy(u),u.x+=y.x,u.y+=y.y,u.z+=y.z,u.normalize(),c.push(u.x,u.y,u.z),y.copy(v)}for(let m=0;m<=t;m++){let _=n+m*h*a,x=Math.sin(_),w=Math.cos(_);for(let M=0;M<=e.length-1;M++){f.x=e[M].x*x,f.y=e[M].y,f.z=e[M].x*w,r.push(f.x,f.y,f.z),d.x=m/t,d.y=M/(e.length-1),o.push(d.x,d.y);let p=c[3*M+0]*x,S=c[3*M+1],T=c[3*M+0]*w;l.push(p,S,T)}}for(let m=0;m<t;m++)for(let _=0;_<e.length-1;_++){let x=_+m*e.length,w=x,M=x+e.length,p=x+e.length+1,S=x+1;s.push(w,M,S),s.push(p,S,M)}this.setIndex(s),this.setAttribute("position",new Ve(r,3)),this.setAttribute("uv",new Ve(o,2)),this.setAttribute("normal",new Ve(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}};var fi=class i extends st{constructor(e=1,t=1,n=1,a=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:a};let s=e/2,r=t/2,o=Math.floor(n),c=Math.floor(a),l=o+1,h=c+1,f=e/o,d=t/c,u=[],v=[],y=[],b=[];for(let g=0;g<h;g++){let m=g*d-r;for(let _=0;_<l;_++){let x=_*f-s;v.push(x,-m,0),y.push(0,0,1),b.push(_/o),b.push(1-g/c)}}for(let g=0;g<c;g++)for(let m=0;m<o;m++){let _=m+l*g,x=m+l*(g+1),w=m+1+l*(g+1),M=m+1+l*g;u.push(_,x,M),u.push(x,w,M)}this.setIndex(u),this.setAttribute("position",new Ve(v,3)),this.setAttribute("normal",new Ve(y,3)),this.setAttribute("uv",new Ve(b,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},ds=class i extends st{constructor(e=.5,t=1,n=32,a=1,s=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:a,thetaStart:s,thetaLength:r},n=Math.max(3,n),a=Math.max(1,a);let o=[],c=[],l=[],h=[],f=e,d=(t-e)/a,u=new O,v=new Re;for(let y=0;y<=a;y++){for(let b=0;b<=n;b++){let g=s+b/n*r;u.x=f*Math.cos(g),u.y=f*Math.sin(g),c.push(u.x,u.y,u.z),l.push(0,0,1),v.x=(u.x/t+1)/2,v.y=(u.y/t+1)/2,h.push(v.x,v.y)}f+=d}for(let y=0;y<a;y++){let b=y*(n+1);for(let g=0;g<n;g++){let m=g+b,_=m,x=m+n+1,w=m+n+2,M=m+1;o.push(_,x,M),o.push(x,w,M)}}this.setIndex(o),this.setAttribute("position",new Ve(c,3)),this.setAttribute("normal",new Ve(l,3)),this.setAttribute("uv",new Ve(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var ea=class i extends st{constructor(e=1,t=32,n=16,a=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:a,phiLength:s,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(r+o,Math.PI),l=0,h=[],f=new O,d=new O,u=[],v=[],y=[],b=[];for(let g=0;g<=n;g++){let m=[],_=g/n,x=r+_*o,w=e*Math.cos(x),M=Math.sqrt(e*e-w*w),p=0;g===0&&r===0?p=.5/t:g===n&&c===Math.PI&&(p=-.5/t);for(let S=0;S<=t;S++){let T=S/t,R=a+T*s;f.x=-M*Math.cos(R),f.y=w,f.z=M*Math.sin(R),v.push(f.x,f.y,f.z),d.copy(f).normalize(),y.push(d.x,d.y,d.z),b.push(T+p,1-_),m.push(l++)}h.push(m)}for(let g=0;g<n;g++)for(let m=0;m<t;m++){let _=h[g][m+1],x=h[g][m],w=h[g+1][m],M=h[g+1][m+1];(g!==0||r>0)&&u.push(_,x,M),(g!==n-1||c<Math.PI)&&u.push(x,w,M)}this.setIndex(u),this.setAttribute("position",new Ve(v,3)),this.setAttribute("normal",new Ve(y,3)),this.setAttribute("uv",new Ve(b,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function ca(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let a=i[t][n];if(yh(a))a.isRenderTargetTexture?(ze("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=a.clone();else if(Array.isArray(a))if(yh(a[0])){let s=[];for(let r=0,o=a.length;r<o;r++)s[r]=a[r].clone();e[t][n]=s}else e[t][n]=a.slice();else e[t][n]=a}}return e}function rn(i){let e={};for(let t=0;t<i.length;t++){let n=ca(i[t]);for(let a in n)e[a]=n[a]}return e}function yh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function pf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function hl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:it.workingColorSpace}var od={clone:ca,merge:rn},mf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,At=class extends Yi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=mf,this.fragmentShader=gf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ca(e.uniforms),this.uniformsGroups=pf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let a in this.uniforms){let r=this.uniforms[a].value;r&&r.isTexture?t.uniforms[a]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[a]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[a]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[a]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[a]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[a]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[a]={type:"m4",value:r.toArray()}:t.uniforms[a]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let a in this.extensions)this.extensions[a]===!0&&(n[a]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let a=e.uniforms[n];switch(this.uniforms[n]={},a.type){case"t":this.uniforms[n].value=t[a.value]||null;break;case"c":this.uniforms[n].value=new ht().setHex(a.value);break;case"v2":this.uniforms[n].value=new Re().fromArray(a.value);break;case"v3":this.uniforms[n].value=new O().fromArray(a.value);break;case"v4":this.uniforms[n].value=new ot().fromArray(a.value);break;case"m3":this.uniforms[n].value=new qe().fromArray(a.value);break;case"m4":this.uniforms[n].value=new Je().fromArray(a.value);break;default:this.uniforms[n].value=a.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Pr=class extends At{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Nr=class extends Yi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Xh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Dr=class extends Yi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Sa(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function rr(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ii=class{constructor(e,t,n,a){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=a!==void 0?a:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,a=t[n],s=t[n-1];n:{e:{let r;t:{i:if(!(e<a)){for(let o=n+2;;){if(a===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=a,a=t[++n],e<a)break e}r=t.length;break t}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(a=s,s=t[--n-1],e>=s)break e}r=n,n=0;break t}break n}for(;n<r;){let o=n+r>>>1;e<t[o]?r=o:n=o+1}if(a=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(a===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,a)}return this.interpolate_(n,s,e,a)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,a=this.valueSize,s=e*a;for(let r=0;r!==a;++r)t[r]=n[s+r];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Fr=class extends Ii{constructor(e,t,n,a){super(e,t,n,a),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Pc,endingEnd:Pc}}intervalChanged_(e,t,n){let a=this.parameterPositions,s=e-2,r=e+1,o=a[s],c=a[r];if(o===void 0)switch(this.getSettings_().endingStart){case Nc:s=e,o=2*t-n;break;case Dc:s=a.length-2,o=t+a[s]-a[s+1];break;default:s=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Nc:r=e,c=2*n-t;break;case Dc:r=1,c=n+a[1]-a[0];break;default:r=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(e,t,n,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,f=this._offsetNext,d=this._weightPrev,u=this._weightNext,v=(n-t)/(a-t),y=v*v,b=y*v,g=-d*b+2*d*y-d*v,m=(1+d)*b+(-1.5-2*d)*y+(-.5+d)*v+1,_=(-1-u)*b+(1.5+u)*y+.5*v,x=u*b-u*y;for(let w=0;w!==o;++w)s[w]=g*r[h+w]+m*r[l+w]+_*r[c+w]+x*r[f+w];return s}},Lr=class extends Ii{constructor(e,t,n,a){super(e,t,n,a)}interpolate_(e,t,n,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(a-t),f=1-h;for(let d=0;d!==o;++d)s[d]=r[l+d]*f+r[c+d]*h;return s}},Ur=class extends Ii{constructor(e,t,n,a){super(e,t,n,a)}interpolate_(e){return this.copySampleValue_(e-1)}},kr=class extends Ii{interpolate_(e,t,n,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let v=(n-t)/(a-t),y=1-v;for(let b=0;b!==o;++b)s[b]=r[l+b]*y+r[c+b]*v;return s}let d=o*2,u=e-1;for(let v=0;v!==o;++v){let y=r[l+v],b=r[c+v],g=u*d+v*2,m=f[g],_=f[g+1],x=e*d+v*2,w=h[x],M=h[x+1],p=vf(n,t,m,w,a);s[v]=cd(p,y,_,M,b)}return s}};function cd(i,e,t,n,a){let s=1-i;return s*s*s*e+3*s*s*i*t+3*s*i*i*n+i*i*i*a}function bf(i,e,t,n,a){let s=1-i;return 3*s*s*(t-e)+6*s*i*(n-t)+3*i*i*(a-n)}function vf(i,e,t,n,a){let s=(i-e)/(a-e);for(let r=0;r<8;r++){let o=cd(s,e,t,n,a)-i;if(Math.abs(o)<1e-10)break;let c=bf(s,e,t,n,a);if(Math.abs(c)<1e-10)break;s=Math.max(0,Math.min(1,s-o/c))}return s}var xn=class{constructor(e,t,n,a){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Sa(t,this.TimeBufferType),this.values=Sa(n,this.ValueBufferType),this.setInterpolation(a||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Sa(e.times,Array),values:Sa(e.values,Array)};let a=e.getInterpolation();a!==e.DefaultInterpolation&&(n.interpolation=a),rr(e.settings)&&(n.settings={inTangents:Sa(e.settings.inTangents,Array),outTangents:Sa(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ur(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Lr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Fr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new kr(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Qa:t=this.InterpolantFactoryMethodDiscrete;break;case yr:t=this.InterpolantFactoryMethodLinear;break;case hr:t=this.InterpolantFactoryMethodSmooth;break;case Ic:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ze("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Qa;case this.InterpolantFactoryMethodLinear:return yr;case this.InterpolantFactoryMethodSmooth:return hr;case this.InterpolantFactoryMethodBezier:return Ic}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,a=t.length;n!==a;++n)t[n]+=e;rr(this.settings)&&(_h(this.settings.inTangents,e),_h(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,a=t.length;n!==a;++n)t[n]*=e;rr(this.settings)&&(Mh(this.settings.inTangents,e),Mh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,a=n.length,s=0,r=a-1;for(;s!==a&&n[s]<e;)++s;for(;r!==-1&&n[r]>t;)--r;if(++r,s!==0||r!==a){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Be("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,a=this.values,s=n.length;s===0&&(Be("KeyframeTrack: Track is empty.",this),e=!1);let r=null;for(let o=0;o!==s;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Be("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(r!==null&&r>c){Be("KeyframeTrack: Out of order keys.",this,o,c,r),e=!1;break}r=c}if(a!==void 0&&Wu(a))for(let o=0,c=a.length;o!==c;++o){let l=a[o];if(isNaN(l)){Be("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),a=this.getInterpolation()===hr,s=e.length-1,r=1;for(let o=1;o<s;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(a)c=!0;else{let f=o*n,d=f-n,u=f+n;for(let v=0;v!==n;++v){let y=t[f+v];if(y!==t[d+v]||y!==t[u+v]){c=!0;break}}}if(c){if(o!==r){e[r]=e[o];let f=o*n,d=r*n;for(let u=0;u!==n;++u)t[d+u]=t[f+u]}++r}}if(s>0){e[r]=e[s];for(let o=s*n,c=r*n,l=0;l!==n;++l)t[c+l]=t[o+l];++r}return r!==e.length?(this.times=e.slice(0,r),this.values=t.slice(0,r*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,a=new n(this.name,e,t);return a.createInterpolant=this.createInterpolant,rr(this.settings)&&(a.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),a}};function _h(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Mh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}xn.prototype.ValueTypeName="";xn.prototype.TimeBufferType=Float32Array;xn.prototype.ValueBufferType=Float32Array;xn.prototype.DefaultInterpolation=yr;var Pi=class extends xn{constructor(e,t,n){super(e,t,n)}};Pi.prototype.ValueTypeName="bool";Pi.prototype.ValueBufferType=Array;Pi.prototype.DefaultInterpolation=Qa;Pi.prototype.InterpolantFactoryMethodLinear=void 0;Pi.prototype.InterpolantFactoryMethodSmooth=void 0;var Or=class extends xn{constructor(e,t,n,a){super(e,t,n,a)}};Or.prototype.ValueTypeName="color";var Br=class extends xn{constructor(e,t,n,a){super(e,t,n,a)}};Br.prototype.ValueTypeName="number";var zr=class extends Ii{constructor(e,t,n,a){super(e,t,n,a)}interpolate_(e,t,n,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=(n-t)/(a-t),l=e*o;for(let h=l+o;l!==h;l+=4)Vt.slerpFlat(s,0,r,l-o,r,l,c);return s}},us=class extends xn{constructor(e,t,n,a){super(e,t,n,a)}InterpolantFactoryMethodLinear(e){return new zr(this.times,this.values,this.getValueSize(),e)}};us.prototype.ValueTypeName="quaternion";us.prototype.InterpolantFactoryMethodSmooth=void 0;var Ni=class extends xn{constructor(e,t,n){super(e,t,n)}};Ni.prototype.ValueTypeName="string";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Qa;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var Hr=class extends xn{constructor(e,t,n,a){super(e,t,n,a)}};Hr.prototype.ValueTypeName="vector";var Vr=class{constructor(e,t,n){let a=this,s=!1,r=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,s===!1&&a.onStart!==void 0&&a.onStart(h,r,o),s=!0},this.itemEnd=function(h){r++,a.onProgress!==void 0&&a.onProgress(h,r,o),r===o&&(s=!1,a.onLoad!==void 0&&a.onLoad())},this.itemError=function(h){a.onError!==void 0&&a.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,f){return l.push(h,f),this},this.removeHandler=function(h){let f=l.indexOf(h);return f!==-1&&l.splice(f,2),this},this.getHandler=function(h){for(let f=0,d=l.length;f<d;f+=2){let u=l[f],v=l[f+1];if(u.global&&(u.lastIndex=0),u.test(h))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ld=new Vr,Gr=class{constructor(e){this.manager=e!==void 0?e:ld,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(a,s){n.load(e,a,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Gr.DEFAULT_MATERIAL_NAME="__DEFAULT";var or=new O,cr=new Vt,jn=new O,ta=class extends Yn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Je,this.projectionMatrix=new Je,this.projectionMatrixInverse=new Je,this.coordinateSystem=Sn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(or,cr,jn),jn.x===1&&jn.y===1&&jn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(or,cr,jn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let a=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(or,cr,jn),jn.x===1&&jn.y===1&&jn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(or,cr,jn.set(1,1,1)).invert(),a}clone(){return new this.constructor().copy(this)}},wi=new O,Sh=new Re,wh=new Re,Ht=class extends ta{constructor(e=50,t=1,n=.1,a=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=a,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=_r*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ac*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return _r*2*Math.atan(Math.tan(ac*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){wi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(wi.x,wi.y).multiplyScalar(-e/wi.z),wi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(wi.x,wi.y).multiplyScalar(-e/wi.z)}getViewSize(e,t){return this.getViewBounds(e,Sh,wh),t.subVectors(wh,Sh)}setViewOffset(e,t,n,a,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ac*.5*this.fov)/this.zoom,n=2*t,a=this.aspect*n,s=-.5*a,r=this.view;if(this.view!==null&&this.view.enabled){let c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*a/c,t-=r.offsetY*n/l,a*=r.width/c,n*=r.height/l}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+a,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var na=class extends ta{constructor(e=-1,t=1,n=1,a=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=a,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,a,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,a=(this.top+this.bottom)/2,s=n-e,r=n+e,o=a+t,c=a-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var dn=class extends st{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var wa=-90,Ea=1,Di=class extends Yn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let a=new Ht(wa,Ea,e,t);a.layers=this.layers,this.add(a);let s=new Ht(wa,Ea,e,t);s.layers=this.layers,this.add(s);let r=new Ht(wa,Ea,e,t);r.layers=this.layers,this.add(r);let o=new Ht(wa,Ea,e,t);o.layers=this.layers,this.add(o);let c=new Ht(wa,Ea,e,t);c.layers=this.layers,this.add(c);let l=new Ht(wa,Ea,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,a,s,r,o,c]=t;for(let l of t)this.remove(l);if(e===Sn)n.up.set(0,1,0),n.lookAt(1,0,0),a.up.set(0,1,0),a.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===es)n.up.set(0,-1,0),n.lookAt(-1,0,0),a.up.set(0,-1,0),a.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:a}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,r,o,c,l,h]=this.children,f=e.getRenderTarget(),d=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let b=!1;e.isWebGLRenderer===!0?b=e.state.buffers.depth.getReversed():b=e.reversedDepthBuffer,e.setRenderTarget(n,0,a),b&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,1,a),b&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,2,a),b&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,a),b&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,a),b&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=y,e.setRenderTarget(n,5,a),b&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(f,d,u),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},Wr=class extends Ht{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var dl="\\[\\]\\.:\\/",xf=new RegExp("["+dl+"]","g"),ul="[^"+dl+"]",yf="[^"+dl.replace("\\.","")+"]",_f=/((?:WC+[\/:])*)/.source.replace("WC",ul),Mf=/(WCOD+)?/.source.replace("WCOD",yf),Sf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ul),wf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ul),Ef=new RegExp("^"+_f+Mf+Sf+wf+"$"),Af=["material","materials","bones","map"],lr=["__proto__","constructor","prototype"],Fc=class{constructor(e,t,n){let a=n||It.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,a)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,a=this._bindings[n];a!==void 0&&a.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let a=this._targetGroup.nCachedObjects_,s=n.length;a!==s;++a)n[a].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},It=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(xf,"")}static parseTrackName(e){let t=Ef.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},a=n.nodeName&&n.nodeName.lastIndexOf(".");if(a!==void 0&&a!==-1){let s=n.nodeName.substring(a+1);Af.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,a),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},a=n(e.children);if(a)return a}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let a=0,s=n.length;a!==s;++a)e[t++]=n[a]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let a=0,s=n.length;a!==s;++a)n[a]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let a=0,s=n.length;a!==s;++a)n[a]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let a=0,s=n.length;a!==s;++a)n[a]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,a=t.propertyName,s=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ze("PropertyBinding: No target node found for track: "+this.path+".");return}if(lr.includes(n)||lr.includes(t.objectIndex)||lr.includes(a)||lr.includes(s)){Be("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Be("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Be("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Be("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Be("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Be("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let r=e[a];if(r===void 0){let l=t.nodeName;Be("PropertyBinding: Trying to update property for track: "+l+"."+a+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(a==="morphTargetInfluences"){if(!e.geometry){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}if(r[s]===void 0){Be("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=a;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};It.Composite=Fc;It.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};It.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};It.prototype.GetterByBindingType=[It.prototype._getValue_direct,It.prototype._getValue_array,It.prototype._getValue_arrayElement,It.prototype._getValue_toArray];It.prototype.SetterByBindingTypeAndVersioning=[[It.prototype._setValue_direct,It.prototype._setValue_direct_setNeedsUpdate,It.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[It.prototype._setValue_array,It.prototype._setValue_array_setNeedsUpdate,It.prototype._setValue_array_setMatrixWorldNeedsUpdate],[It.prototype._setValue_arrayElement,It.prototype._setValue_arrayElement_setNeedsUpdate,It.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[It.prototype._setValue_fromArray,It.prototype._setValue_fromArray_setNeedsUpdate,It.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var bv=new Float32Array(1);var Lc=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,a){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,a)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,a){let s=this.elements;return s[0]=e,s[2]=t,s[1]=n,s[3]=a,this}};function fl(i,e,t,n){let a=Tf(n);switch(t){case tl:return i*e;case oa:return i*e/a.components*a.byteLength;case Jr:return i*e/a.components*a.byteLength;case Bn:return i*e*2/a.components*a.byteLength;case Yr:return i*e*2/a.components*a.byteLength;case nl:return i*e*3/a.components*a.byteLength;case Wt:return i*e*4/a.components*a.byteLength;case Zr:return i*e*4/a.components*a.byteLength;case gs:case bs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case vs:case xs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case $r:case to:return Math.max(i,16)*Math.max(e,8)/4;case Qr:case eo:return Math.max(i,8)*Math.max(e,8)/2;case no:case io:case so:case ro:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ao:case ys:case oo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case co:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case lo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ho:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case uo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case fo:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case po:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case mo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case go:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case bo:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case vo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case xo:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case yo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case _o:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Mo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case So:case wo:case Eo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Ao:case To:return Math.ceil(i/4)*Math.ceil(e/4)*8;case _s:case Ro:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Tf(i){switch(i){case Yt:case Zc:return{byteLength:1,components:1};case Fa:case Qc:case sn:return{byteLength:2,components:1};case Xr:case Kr:return{byteLength:2,components:4};case cn:case qr:case un:return{byteLength:4,components:1};case $c:case el:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?ze("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Pd(){let i=null,e=!1,t=null,n=null;function a(s,r){n=i.requestAnimationFrame(a),t(s,r)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(a),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function Cf(i){let e=new WeakMap;function t(c,l){let h=c.array,f=c.usage,d=h.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,h,f),c.onUploadCallback();let v;if(h instanceof Float32Array)v=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)v=i.HALF_FLOAT;else if(h instanceof Uint16Array)v=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)v=i.SHORT;else if(h instanceof Uint32Array)v=i.UNSIGNED_INT;else if(h instanceof Int32Array)v=i.INT;else if(h instanceof Int8Array)v=i.BYTE;else if(h instanceof Uint8Array)v=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)v=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:v,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:d}}function n(c,l,h){let f=l.array,d=l.updateRanges;if(i.bindBuffer(h,c),d.length===0)i.bufferSubData(h,0,f);else{d.sort(a);let u=0;for(let v=1;v<d.length;v++){let y=d[u],b=d[v];b.start<=y.start+y.count+1?y.count=Math.max(y.count,b.start+b.count-y.start):(++u,d[u]=b)}d.length=u+1;for(let v=0,y=d.length;v<y;v++){let b=d[v];i.bufferSubData(h,b.start*f.BYTES_PER_ELEMENT,f,b.start,b.count)}l.clearUpdateRanges()}l.onUploadCallback()}function a(c,l){return c.start-l.start}function s(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function r(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=e.get(c);l&&(i.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let f=e.get(c);(!f||f.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=e.get(c);if(h===void 0)e.set(c,t(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:s,remove:r,update:o}}var If=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Pf=`#ifdef USE_ALPHAHASH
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
#endif`,Nf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Df=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ff=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Uf=`#ifdef USE_AOMAP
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
#endif`,kf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Of=`#ifdef USE_BATCHING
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
#endif`,Bf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Hf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Vf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Gf=`#ifdef USE_IRIDESCENCE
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
#endif`,Wf=`#ifdef USE_BUMPMAP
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
#endif`,jf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Kf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Jf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Yf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Zf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Qf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,$f=`#define PI 3.141592653589793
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
} // validated`,ep=`vec3 transformedNormal = objectNormal;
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
#endif`,tp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,np=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ip=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ap=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,sp="gl_FragColor = linearToOutputTexel( gl_FragColor );",rp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,op=`#ifdef USE_ENVMAP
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
#endif`,cp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,lp=`#ifdef USE_ENVMAP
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
#endif`,hp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,dp=`#ifdef USE_ENVMAP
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
#endif`,up=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,mp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gp=`#ifdef USE_GRADIENTMAP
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
}`,bp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,vp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,xp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,_p=`#ifdef USE_ANISOTROPY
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
#endif`,Mp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Sp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ep=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ap=`PhysicalMaterial material;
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
#endif`,Tp=`uniform sampler2D dfgLUT;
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
}`,Rp=`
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
#endif`,Cp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ip=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Np=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Dp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Up=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,kp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Op=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Bp=`#if defined( USE_POINTS_UV )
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
#endif`,zp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Hp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Vp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gp=`#if defined( USE_MORPHCOLORS )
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
#endif`,Wp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jp=`#ifdef USE_MORPHTARGETS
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
#endif`,qp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Xp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Kp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Zp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Qp=`#ifdef USE_NORMALMAP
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
#endif`,$p=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,em=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,nm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,im=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,am=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,sm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,om=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,hm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,dm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,um=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,fm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,pm=`float getShadowMask() {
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
}`,mm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gm=`#ifdef USE_SKINNING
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
#endif`,bm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vm=`#ifdef USE_SKINNING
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
#endif`,xm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ym=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_m=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Sm=`#ifdef USE_TRANSMISSION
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
#endif`,wm=`#ifdef USE_TRANSMISSION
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
#endif`,Em=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Am=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Rm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Cm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Im=`uniform sampler2D t2D;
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
}`,Pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Nm=`uniform float backgroundBlurriness;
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
}`,Dm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lm=`#include <common>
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
}`,Um=`#if DEPTH_PACKING == 3200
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
}`,km=`#define DISTANCE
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
}`,Om=`#define DISTANCE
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
}`,Bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hm=`uniform float scale;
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
}`,Vm=`uniform vec3 diffuse;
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
}`,Gm=`#include <common>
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
}`,Wm=`uniform vec3 diffuse;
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
}`,jm=`#define LAMBERT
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
}`,qm=`#define LAMBERT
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
}`,Xm=`#define MATCAP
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
}`,Km=`#define MATCAP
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
}`,Jm=`#define NORMAL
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
}`,Ym=`#define NORMAL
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
}`,Zm=`#define PHONG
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
}`,Qm=`#define PHONG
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
}`,$m=`#define STANDARD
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
}`,e0=`#define STANDARD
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
}`,t0=`#define TOON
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
}`,n0=`#define TOON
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
}`,i0=`uniform float size;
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
}`,a0=`uniform vec3 diffuse;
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
}`,s0=`#include <common>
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
}`,r0=`uniform vec3 color;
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
}`,o0=`uniform float rotation;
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
}`,c0=`uniform vec3 diffuse;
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
}`,Ze={alphahash_fragment:If,alphahash_pars_fragment:Pf,alphamap_fragment:Nf,alphamap_pars_fragment:Df,alphatest_fragment:Ff,alphatest_pars_fragment:Lf,aomap_fragment:Uf,aomap_pars_fragment:kf,batching_pars_vertex:Of,batching_vertex:Bf,begin_vertex:zf,beginnormal_vertex:Hf,bsdfs:Vf,iridescence_fragment:Gf,bumpmap_pars_fragment:Wf,clipping_planes_fragment:jf,clipping_planes_pars_fragment:qf,clipping_planes_pars_vertex:Xf,clipping_planes_vertex:Kf,color_fragment:Jf,color_pars_fragment:Yf,color_pars_vertex:Zf,color_vertex:Qf,common:$f,defaultnormal_vertex:ep,displacementmap_pars_vertex:tp,displacementmap_vertex:np,emissivemap_fragment:ip,emissivemap_pars_fragment:ap,colorspace_fragment:sp,colorspace_pars_fragment:rp,envmap_fragment:op,envmap_common_pars_fragment:cp,envmap_pars_fragment:lp,envmap_pars_vertex:hp,envmap_physical_pars_fragment:_p,envmap_vertex:dp,fog_vertex:up,fog_pars_vertex:fp,fog_fragment:pp,fog_pars_fragment:mp,gradientmap_pars_fragment:gp,lightmap_pars_fragment:bp,lights_lambert_fragment:vp,lights_lambert_pars_fragment:xp,lights_pars_begin:yp,lights_toon_fragment:Mp,lights_toon_pars_fragment:Sp,lights_phong_fragment:wp,lights_phong_pars_fragment:Ep,lights_physical_fragment:Ap,lights_physical_pars_fragment:Tp,lights_fragment_begin:Rp,lights_fragment_maps:Cp,lights_fragment_end:Ip,lightprobes_pars_fragment:Pp,logdepthbuf_fragment:Np,logdepthbuf_pars_fragment:Dp,logdepthbuf_pars_vertex:Fp,logdepthbuf_vertex:Lp,map_fragment:Up,map_pars_fragment:kp,map_particle_fragment:Op,map_particle_pars_fragment:Bp,metalnessmap_fragment:zp,metalnessmap_pars_fragment:Hp,morphinstance_vertex:Vp,morphcolor_vertex:Gp,morphnormal_vertex:Wp,morphtarget_pars_vertex:jp,morphtarget_vertex:qp,normal_fragment_begin:Xp,normal_fragment_maps:Kp,normal_pars_fragment:Jp,normal_pars_vertex:Yp,normal_vertex:Zp,normalmap_pars_fragment:Qp,clearcoat_normal_fragment_begin:$p,clearcoat_normal_fragment_maps:em,clearcoat_pars_fragment:tm,iridescence_pars_fragment:nm,opaque_fragment:im,packing:am,premultiplied_alpha_fragment:sm,project_vertex:rm,dithering_fragment:om,dithering_pars_fragment:cm,roughnessmap_fragment:lm,roughnessmap_pars_fragment:hm,shadowmap_pars_fragment:dm,shadowmap_pars_vertex:um,shadowmap_vertex:fm,shadowmask_pars_fragment:pm,skinbase_vertex:mm,skinning_pars_vertex:gm,skinning_vertex:bm,skinnormal_vertex:vm,specularmap_fragment:xm,specularmap_pars_fragment:ym,tonemapping_fragment:_m,tonemapping_pars_fragment:Mm,transmission_fragment:Sm,transmission_pars_fragment:wm,uv_pars_fragment:Em,uv_pars_vertex:Am,uv_vertex:Tm,worldpos_vertex:Rm,background_vert:Cm,background_frag:Im,backgroundCube_vert:Pm,backgroundCube_frag:Nm,cube_vert:Dm,cube_frag:Fm,depth_vert:Lm,depth_frag:Um,distance_vert:km,distance_frag:Om,equirect_vert:Bm,equirect_frag:zm,linedashed_vert:Hm,linedashed_frag:Vm,meshbasic_vert:Gm,meshbasic_frag:Wm,meshlambert_vert:jm,meshlambert_frag:qm,meshmatcap_vert:Xm,meshmatcap_frag:Km,meshnormal_vert:Jm,meshnormal_frag:Ym,meshphong_vert:Zm,meshphong_frag:Qm,meshphysical_vert:$m,meshphysical_frag:e0,meshtoon_vert:t0,meshtoon_frag:n0,points_vert:i0,points_frag:a0,shadow_vert:s0,shadow_frag:r0,sprite_vert:o0,sprite_frag:c0},Li=class extends Dt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},a=[n,n,n,n,n,n];this.texture=new os(a),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},a=new Ti(5,5,5),s=new At({name:"CubemapFromEquirect",uniforms:ca(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Jt,blending:ia});s.uniforms.tEquirect.value=t;let r=new ke(a,s),o=t.minFilter;return t.minFilter===On&&(t.minFilter=xt),new Di(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,n=!0,a=!0){let s=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,a);e.setRenderTarget(s)}},No=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Di(1,10,null),this._boxMesh=new ke(new Ti(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===pi||e.mapping===Fi?(this._cubemapMaterial===null&&(this._cubemapMaterial=dd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=hd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let a=this._boxMesh,s=this._cubeCamera;a.material=n,s.renderTarget=e,s.activeMipmapLevel=t;let r=e.width>>t;e.viewport.set(0,0,r,r),s.update(this._renderer,a),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=dd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Do(i,e,t){return new Li(i,{minFilter:On,generateMipmaps:e,type:sn,colorSpace:Ji,depthBuffer:t})}function Ua(i,e,t){return new At({name:i,uniforms:e,vertexShader:Ze.cube_vert,fragmentShader:t,side:Jt,blending:ia,depthTest:!1,depthWrite:!1})}function hd(i){return Ua(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function dd(i){return Ua(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var l0=256,ud=256,h0=512,gl=class{constructor(e){this._cubeMapGenerator=new No(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let a=t*9-1,s=(a<0?Math.max(a+1,0):Math.pow(2,a))/64,r=Math.min(Math.max(Co(6/s),16),l0),o=Math.min(2*r,ud),c=2/o,l=2/r,h=Math.max(Math.sqrt(Math.max(s*s-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==r&&(n.dispose(),n=null),n===null&&(n=Do(r,!1,!1),n.texture.minFilter=xt);let f=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=d0());let d=this._blurMaterial.uniforms;return d.envMap.value=f.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(f.width/o),d.sourceSize.value=o,d.radius.value=r>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,a=e.mapping===pi||e.mapping===Fi?t[0].width||t[0].image.width:t.width/8,s=Math.min(Math.max(Co(a),ud),h0);return this._sourceTarget!==null&&this._sourceTarget.width!==s&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Do(s,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function d0(){return Ua("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Me={common:{diffuse:{value:new ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qe}},envmap:{envMap:{value:null},envMapRotation:{value:new qe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qe},normalScale:{value:new Re(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ht(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0},uvTransform:{value:new qe}},sprite:{diffuse:{value:new ht(16777215)},opacity:{value:1},center:{value:new Re(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}}},ei={basic:{uniforms:rn([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.fog]),vertexShader:Ze.meshbasic_vert,fragmentShader:Ze.meshbasic_frag},lambert:{uniforms:rn([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,Me.lights,{emissive:{value:new ht(0)},envMapIntensity:{value:1}}]),vertexShader:Ze.meshlambert_vert,fragmentShader:Ze.meshlambert_frag},phong:{uniforms:rn([Me.common,Me.specularmap,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,Me.lights,{emissive:{value:new ht(0)},specular:{value:new ht(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphong_vert,fragmentShader:Ze.meshphong_frag},standard:{uniforms:rn([Me.common,Me.envmap,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.roughnessmap,Me.metalnessmap,Me.fog,Me.lights,{emissive:{value:new ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag},toon:{uniforms:rn([Me.common,Me.aomap,Me.lightmap,Me.emissivemap,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.gradientmap,Me.fog,Me.lights,{emissive:{value:new ht(0)}}]),vertexShader:Ze.meshtoon_vert,fragmentShader:Ze.meshtoon_frag},matcap:{uniforms:rn([Me.common,Me.bumpmap,Me.normalmap,Me.displacementmap,Me.fog,{matcap:{value:null}}]),vertexShader:Ze.meshmatcap_vert,fragmentShader:Ze.meshmatcap_frag},points:{uniforms:rn([Me.points,Me.fog]),vertexShader:Ze.points_vert,fragmentShader:Ze.points_frag},dashed:{uniforms:rn([Me.common,Me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ze.linedashed_vert,fragmentShader:Ze.linedashed_frag},depth:{uniforms:rn([Me.common,Me.displacementmap]),vertexShader:Ze.depth_vert,fragmentShader:Ze.depth_frag},normal:{uniforms:rn([Me.common,Me.bumpmap,Me.normalmap,Me.displacementmap,{opacity:{value:1}}]),vertexShader:Ze.meshnormal_vert,fragmentShader:Ze.meshnormal_frag},sprite:{uniforms:rn([Me.sprite,Me.fog]),vertexShader:Ze.sprite_vert,fragmentShader:Ze.sprite_frag},background:{uniforms:{uvTransform:{value:new qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ze.background_vert,fragmentShader:Ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qe}},vertexShader:Ze.backgroundCube_vert,fragmentShader:Ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ze.cube_vert,fragmentShader:Ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ze.equirect_vert,fragmentShader:Ze.equirect_frag},distance:{uniforms:rn([Me.common,Me.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ze.distance_vert,fragmentShader:Ze.distance_frag},shadow:{uniforms:rn([Me.lights,Me.fog,{color:{value:new ht(0)},opacity:{value:1}}]),vertexShader:Ze.shadow_vert,fragmentShader:Ze.shadow_frag}};ei.physical={uniforms:rn([ei.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qe},clearcoatNormalScale:{value:new Re(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new qe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qe},sheen:{value:0},sheenColor:{value:new ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qe},transmissionSamplerSize:{value:new Re},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qe},attenuationDistance:{value:0},attenuationColor:{value:new ht(0)},specularColor:{value:new ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qe},anisotropyVector:{value:new Re},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qe}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag};var Io={r:0,b:0,g:0},u0=new Je,Nd=new qe;Nd.set(-1,0,0,0,1,0,0,0,1);function f0(i,e,t,n,a,s){let r=new ht(0),o=a===!0?0:1,c,l,h=null,f=0,d=null,u=new WeakMap,v=null;function y(w){let M=w.isScene===!0?w.background:null;if(M&&M.isTexture){let p=M.mapping;(p===pi||p===Fi||p===ps||p===ms)&&w.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=b(w):M=e.get(M)}return M}function b(w){let M=w.background,p=u.get(w);p===void 0&&(p={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){p.texture.removeEventListener("dispose",p.onTextureDispose),p.texture=null,p.renderTarget.dispose(),p.renderTarget=null}},u.set(w,p));let S=w.backgroundBlurriness;if(p.texture!==M||p.version!==M.pmremVersion||p.blurriness!==S){let T=M.image;if(!(T&&(M.isCubeTexture===!0?T.length===6&&T.includes(void 0)===!1:T.height>0)))return null;v===null&&(v=new gl(i)),p.renderTarget=v.fromTexture(M,S,p.renderTarget),p.texture!==M&&(p.texture!==null&&p.texture.removeEventListener("dispose",p.onTextureDispose),M.addEventListener("dispose",p.onTextureDispose),p.texture=M),p.version=M.pmremVersion,p.blurriness=S}return p.renderTarget.texture}function g(w){let M=!1,p=y(w);p===null?_(r,o):p&&p.isColor&&(_(p,1),M=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,s):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(i.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(w,M){let p=y(M);p&&p.isCubeTexture?(l===void 0&&(l=new ke(new Ti(1,1,1),new At({name:"BackgroundCubeMaterial",uniforms:ca(ei.backgroundCube.uniforms),vertexShader:ei.backgroundCube.vertexShader,fragmentShader:ei.backgroundCube.fragmentShader,side:Jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,T,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=p,l.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(u0.makeRotationFromEuler(M.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Nd),l.material.toneMapped=it.getTransfer(p.colorSpace)!==gt,(h!==p||f!==p.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=p,f=p.version,d=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null)):p&&p.isTexture&&(c===void 0&&(c=new ke(new fi(2,2),new At({name:"BackgroundMaterial",uniforms:ca(ei.background.uniforms),vertexShader:ei.background.vertexShader,fragmentShader:ei.background.fragmentShader,side:En,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=p,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=it.getTransfer(p.colorSpace)!==gt,p.matrixAutoUpdate===!0&&p.updateMatrix(),c.material.uniforms.uvTransform.value.copy(p.matrix),(h!==p||f!==p.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=p,f=p.version,d=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function _(w,M){w.getRGB(Io,hl(i)),t.buffers.color.setClear(Io.r,Io.g,Io.b,M,s)}function x(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),u=new WeakMap,v!==null&&(v.dispose(),v=null)}return{getClearColor:function(){return r},setClearColor:function(w,M=1){r.set(w),o=M,_(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,_(r,o)},render:g,addToRenderList:m,dispose:x}}function p0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},a=d(null),s=a,r=!1;function o(P,D,C,I,F){let k=!1,L=f(P,I,C,D);s!==L&&(s=L,l(s.object)),k=u(P,I,C,F),k&&v(P,I,C,F),F!==null&&e.update(F,i.ELEMENT_ARRAY_BUFFER),(k||r)&&(r=!1,x(P,D,C,I),F!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function c(){return i.createVertexArray()}function l(P){return i.bindVertexArray(P)}function h(P){return i.deleteVertexArray(P)}function f(P,D,C,I){let F=I.wireframe===!0,k=n[D.id];k===void 0&&(k={},n[D.id]=k);let L=P.isInstancedMesh===!0?P.id:0,G=k[L];G===void 0&&(G={},k[L]=G);let V=G[C.id];V===void 0&&(V={},G[C.id]=V);let K=V[F];return K===void 0&&(K=d(c()),V[F]=K),K}function d(P){let D=[],C=[],I=[];for(let F=0;F<t;F++)D[F]=0,C[F]=0,I[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:C,attributeDivisors:I,object:P,attributes:{},index:null}}function u(P,D,C,I){let F=s.attributes,k=D.attributes,L=0,G=C.getAttributes();for(let V in G)if(G[V].location>=0){let ce=F[V],oe=k[V];if(oe===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(oe=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(oe=P.instanceColor)),ce===void 0||ce.attribute!==oe||oe&&ce.data!==oe.data)return!0;L++}return s.attributesNum!==L||s.index!==I}function v(P,D,C,I){let F={},k=D.attributes,L=0,G=C.getAttributes();for(let V in G)if(G[V].location>=0){let ce=k[V];ce===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(ce=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(ce=P.instanceColor));let oe={};oe.attribute=ce,ce&&ce.data&&(oe.data=ce.data),F[V]=oe,L++}s.attributes=F,s.attributesNum=L,s.index=I}function y(){let P=s.newAttributes;for(let D=0,C=P.length;D<C;D++)P[D]=0}function b(P){g(P,0)}function g(P,D){let C=s.newAttributes,I=s.enabledAttributes,F=s.attributeDivisors;C[P]=1,I[P]===0&&(i.enableVertexAttribArray(P),I[P]=1),F[P]!==D&&(i.vertexAttribDivisor(P,D),F[P]=D)}function m(){let P=s.newAttributes,D=s.enabledAttributes;for(let C=0,I=D.length;C<I;C++)D[C]!==P[C]&&(i.disableVertexAttribArray(C),D[C]=0)}function _(P,D,C,I,F,k,L){L===!0?i.vertexAttribIPointer(P,D,C,F,k):i.vertexAttribPointer(P,D,C,I,F,k)}function x(P,D,C,I){y();let F=I.attributes,k=C.getAttributes(),L=D.defaultAttributeValues;for(let G in k){let V=k[G];if(V.location>=0){let K=F[G];if(K===void 0&&(G==="instanceMatrix"&&P.instanceMatrix&&(K=P.instanceMatrix),G==="instanceColor"&&P.instanceColor&&(K=P.instanceColor)),K!==void 0){let ce=K.normalized,oe=K.itemSize,Se=e.get(K);if(Se===void 0)continue;let W=Se.buffer,se=Se.type,he=Se.bytesPerElement,ue=se===i.INT||se===i.UNSIGNED_INT||K.gpuType===qr;if(K.isInterleavedBufferAttribute){let ie=K.data,be=ie.isInterleavedBuffer===!0?ie.stride:ie.itemSize,Oe=K.offset;if(ie.isInstancedInterleavedBuffer||ie.isInstancedBufferAttribute){for(let we=0;we<V.locationSize;we++)g(V.location+we,ie.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let we=0;we<V.locationSize;we++)b(V.location+we);i.bindBuffer(i.ARRAY_BUFFER,W);for(let we=0;we<V.locationSize;we++)_(V.location+we,oe/V.locationSize,se,ce,be*he,(Oe+oe/V.locationSize*we)*he,ue)}else{if(K.isInstancedBufferAttribute){for(let ie=0;ie<V.locationSize;ie++)g(V.location+ie,K.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let ie=0;ie<V.locationSize;ie++)b(V.location+ie);i.bindBuffer(i.ARRAY_BUFFER,W);for(let ie=0;ie<V.locationSize;ie++)_(V.location+ie,oe/V.locationSize,se,ce,oe*he,oe/V.locationSize*ie*he,ue)}}else if(L!==void 0){let ce=L[G];if(ce!==void 0)switch(ce.length){case 2:i.vertexAttrib2fv(V.location,ce);break;case 3:i.vertexAttrib3fv(V.location,ce);break;case 4:i.vertexAttrib4fv(V.location,ce);break;default:i.vertexAttrib1fv(V.location,ce)}}}}m()}function w(){T();for(let P in n){let D=n[P];for(let C in D){let I=D[C];for(let F in I){let k=I[F];for(let L in k)h(k[L].object),delete k[L];delete I[F]}}delete n[P]}}function M(P){if(n[P.id]===void 0)return;let D=n[P.id];for(let C in D){let I=D[C];for(let F in I){let k=I[F];for(let L in k)h(k[L].object),delete k[L];delete I[F]}}delete n[P.id]}function p(P){for(let D in n){let C=n[D];for(let I in C){let F=C[I];if(F[P.id]===void 0)continue;let k=F[P.id];for(let L in k)h(k[L].object),delete k[L];delete F[P.id]}}}function S(P){for(let D in n){let C=n[D],I=P.isInstancedMesh===!0?P.id:0,F=C[I];if(F!==void 0){for(let k in F){let L=F[k];for(let G in L)h(L[G].object),delete L[G];delete F[k]}delete C[I],Object.keys(C).length===0&&delete n[D]}}}function T(){R(),r=!0,s!==a&&(s=a,l(s.object))}function R(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:o,reset:T,resetDefaultState:R,dispose:w,releaseStatesOfGeometry:M,releaseStatesOfObject:S,releaseStatesOfProgram:p,initAttributes:y,enableAttribute:b,disableUnusedAttributes:m}}function m0(i,e,t){let n;function a(c){n=c}function s(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function r(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function o(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let d=0;for(let u=0;u<h;u++)d+=l[u];t.update(d,n,1)}this.setMode=a,this.render=s,this.renderInstances=r,this.renderMultiDraw=o}function g0(i,e,t,n){let a;function s(){if(a!==void 0)return a;if(e.has("EXT_texture_filter_anisotropic")===!0){let p=e.get("EXT_texture_filter_anisotropic");a=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function r(p){return!(p!==Wt&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(p){let S=p===sn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==Yt&&p!==un&&!S&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(ze("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&ze("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&ze("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),b=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),m=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),M=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:u,maxVertexTextures:v,maxTextureSize:y,maxCubemapSize:b,maxAttributes:g,maxVertexUniforms:m,maxVaryings:_,maxFragmentUniforms:x,maxSamples:w,samples:M}}function b0(i){let e=this,t=null,n=0,a=!1,s=!1,r=new bn,o=new qe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){let u=f.length!==0||d||n!==0||a;return a=d,n=f.length,u},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,d){t=h(f,d,0)},this.setState=function(f,d,u){let v=f.clippingPlanes,y=f.clipIntersection,b=f.clipShadows,g=i.get(f);if(!a||v===null||v.length===0||s&&!b)s?h(null):l();else{let m=s?0:n,_=m*4,x=g.clippingState||null;c.value=x,x=h(v,d,_,u);for(let w=0;w!==_;++w)x[w]=t[w];g.clippingState=x,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=m}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(f,d,u,v){let y=f!==null?f.length:0,b=null;if(y!==0){if(b=c.value,v!==!0||b===null){let g=u+y*4,m=d.matrixWorldInverse;o.getNormalMatrix(m),(b===null||b.length<g)&&(b=new Float32Array(g));for(let _=0,x=u;_!==y;++_,x+=4)r.copy(f[_]).applyMatrix4(m,o),r.normal.toArray(b,x),b[x+3]=r.constant}c.value=b,c.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,b}}var fd=256,v0=3,x0=20,Dd=256,Fd=16,y0=3,_0=new O,M0=new ht,Fo=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new No(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,a=100,s={}){let{size:r=256,position:o=_0}=s,c=this._renderer;this._setSize(r);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let f=c.autoClear,d=c.autoClearColor,u=c.autoClearDepth,v=c.autoClearStencil,y=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,y===null&&(e.background=c.getClearColor(M0));let b=new Di(n,a,h);return b.position.copy(o),b.update(c,e),c.autoClear=f,c.autoClearColor=d,c.autoClearDepth=u,c.autoClearStencil=v,e.background=y,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(fd,Co(e))}_fromTexture(e,t){e.mapping===pi||e.mapping===Fi?this._setSize(e.image.length===0?fd:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Do(e,!1,!1),n=Math.log2(e)-v0;for(let a=0;a<=n;a++)t.texture.mipmaps.push({width:e>>a,height:e>>a});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Do(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=S0(),this._integrationMaterial=w0());let t=this._cubeSize,n=e.texture.mipmaps.length-1,a=this._ggxMaterial.uniforms;a.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/Fd);for(let r=0;r<=n;r++){let o=i.lodToRoughness(r,n);if(r>n-y0)s.roughness.value=o,this._cubeMapGenerator.render(e,r,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(Dd*Math.pow(o,4)))+.5:0;a.roughness.value=o,a.lodBias.value=c,this._cubeMapGenerator.render(e,r,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=E0());let n=this._blurMaterial,a=n.uniforms,s=this._sourceTarget;a.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,a.envMap.value=s.texture,this._cubeMapGenerator.render(e,0,n),a.envMap.value=e.texture,this._cubeMapGenerator.render(s,0,n)}};function S0(){return Ua("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Dd}u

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
	`)}function w0(){return Ua("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Fd}},`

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
	`)}function E0(){return Ua("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${x0}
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
	`)}function A0(i){let e=new WeakMap,t=new WeakMap,n=null;function a(d,u=!1){return d==null?null:u?r(d):s(d)}function s(d){if(d&&d.isTexture){let u=d.mapping;if(u===ps||u===ms)if(e.has(d)){let v=e.get(d).texture;return o(v,d.mapping)}else{let v=d.image;if(v&&v.height>0){let y=new Li(v.height);return y.fromEquirectangularTexture(i,d),e.set(d,y),d.addEventListener("dispose",l),o(y.texture,d.mapping)}else return null}}return d}function r(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let u=d.mapping,v=u===ps||u===ms,y=u===pi||u===Fi;if(v||y){let b=t.get(d),g=b!==void 0?b.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Fo(i)),b=v?n.fromEquirectangular(d,b):n.fromCubemap(d,b),b.texture.pmremVersion=d.pmremVersion,t.set(d,b),b.texture;if(b!==void 0)return b.texture;{let m=d.image;return v&&m&&m.height>0||y&&m&&c(m)?(n===null&&(n=new Fo(i)),b=v?n.fromEquirectangular(d):n.fromCubemap(d),b.texture.pmremVersion=d.pmremVersion,t.set(d,b),d.addEventListener("dispose",h),b.texture):null}}}return d}function o(d,u){return u===ps?d.mapping=pi:u===ms&&(d.mapping=Fi),d}function c(d){let u=0,v=6;for(let y=0;y<v;y++)d[y]!==void 0&&u++;return u===v}function l(d){let u=d.target;u.removeEventListener("dispose",l);let v=e.get(u);v!==void 0&&(e.delete(u),v.dispose())}function h(d){let u=d.target;u.removeEventListener("dispose",h);let v=t.get(u);v!==void 0&&(t.delete(u),v.dispose())}function f(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:a,dispose:f}}function T0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let a=i.getExtension(n);return e[n]=a,a}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let a=t(n);return a===null&&Xn("WebGLRenderer: "+n+" extension not supported."),a}}}function R0(i,e,t,n){let a={},s=new WeakMap,r=new FinalizationRegistry(v=>delete a[v]);function o(v){c(v.target)}function c(v){v.index!==null&&e.remove(v.index);for(let b in v.attributes)e.remove(v.attributes[b]);v.removeEventListener("dispose",o),delete a[v.id],r.unregister(v);let y=s.get(v);y&&(e.remove(y),s.delete(v)),n.releaseStatesOfGeometry(v),v.isInstancedBufferGeometry===!0&&delete v._maxInstanceCount,t.memory.geometries--}function l(v,y){return a[y.id]!==void 0||(y.addEventListener("dispose",o),a[y.id]=new WeakRef(y),r.register(y,y.id,y),t.memory.geometries++),y}function h(v){let y=v.attributes;for(let b in y)e.update(y[b],i.ARRAY_BUFFER)}function f(v){let y=v.index,b=v.attributes.position,g=0;if(b===void 0)return;let m=y!==null?y.count:b.count-1,_=b.count>=65535?rs:ss,x=new _(Math.ceil(m/3)*6,1),w=x.array;if(y!==null){let p=y.array;g=y.version;for(let S=0,T=0;S<m;S+=3){let R=p[S+0],P=p[S+1],D=p[S+2];w[T++]=R,w[T++]=P,w[T++]=P,w[T++]=D,w[T++]=D,w[T++]=R}}else{g=b.version;for(let p=0,S=0;p<m;p+=3){let T=p+0,R=p+1,P=p+2;w[S++]=T,w[S++]=R,w[S++]=R,w[S++]=P,w[S++]=P,w[S++]=T}}x.version=g;let M=s.get(v);M&&e.remove(M),s.set(v,x)}function d(v){let y=s.get(v);if(y){let b=v.index;b!==null&&y.version<b.version&&f(v)}else f(v);return s.get(v)}function u(){for(let v in a){let y=a[v].deref();y!==void 0&&c(y)}}return{get:l,update:h,getWireframeAttribute:d,dispose:u}}function C0(i,e,t){let n;function a(f){n=f}let s,r;function o(f){s=f.type,r=f.bytesPerElement}function c(f,d){i.drawElements(n,d,s,f*r),t.update(d,n,1)}function l(f,d,u){u!==0&&(i.drawElementsInstanced(n,d,s,f*r,u),t.update(d,n,u))}function h(f,d,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,s,f,0,u);let y=0;for(let b=0;b<u;b++)y+=d[b];t.update(y,n,1)}this.setMode=a,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function I0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,r,o){switch(t.calls++,r){case i.TRIANGLES:t.triangles+=o*(s/3);break;case i.LINES:t.lines+=o*(s/2);break;case i.LINE_STRIP:t.lines+=o*(s-1);break;case i.LINE_LOOP:t.lines+=o*s;break;case i.POINTS:t.points+=o*s;break;default:Be("WebGLInfo: Unknown draw mode:",r);break}}function a(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:a,update:n}}function P0(i,e,t){let n=new WeakMap,a=new ot;function s(r,o,c){let l=r.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==f){let T=function(){p.dispose(),n.delete(o),o.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();let u=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,b=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],m=o.morphAttributes.color||[],_=0;u===!0&&(_=1),v===!0&&(_=2),y===!0&&(_=3);let x=o.attributes.position.count*_,w=1;x>e.maxTextureSize&&(w=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let M=new Float32Array(x*w*4*f),p=new ns(M,x,w,f);p.type=un,p.needsUpdate=!0;let S=_*4;for(let R=0;R<f;R++){let P=b[R],D=g[R],C=m[R],I=x*w*4*R;for(let F=0;F<P.count;F++){let k=F*S;u===!0&&(a.fromBufferAttribute(P,F),M[I+k+0]=a.x,M[I+k+1]=a.y,M[I+k+2]=a.z,M[I+k+3]=0),v===!0&&(a.fromBufferAttribute(D,F),M[I+k+4]=a.x,M[I+k+5]=a.y,M[I+k+6]=a.z,M[I+k+7]=0),y===!0&&(a.fromBufferAttribute(C,F),M[I+k+8]=a.x,M[I+k+9]=a.y,M[I+k+10]=a.z,M[I+k+11]=C.itemSize===4?a.w:1)}}d={count:f,texture:p,size:new Re(x,w)},n.set(o,d),o.addEventListener("dispose",T)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",r.morphTexture,t);else{let u=0;for(let y=0;y<l.length;y++)u+=l[y];let v=o.morphTargetsRelative?1:1-u;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:s}}function N0(i,e,t,n,a){let s=new WeakMap;function r(l){let h=a.render.frame,f=l.geometry,d=e.get(l,f);if(s.get(d)!==h&&(e.update(d),s.set(d,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),s.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,h))),l.isSkinnedMesh){let u=l.skeleton;s.get(u)!==h&&(u.update(),s.set(u,h))}return d}function o(){s=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:r,dispose:o}}var D0={[Vc]:"LINEAR_TONE_MAPPING",[Gc]:"REINHARD_TONE_MAPPING",[Wc]:"CINEON_TONE_MAPPING",[jc]:"ACES_FILMIC_TONE_MAPPING",[Xc]:"AGX_TONE_MAPPING",[Kc]:"NEUTRAL_TONE_MAPPING",[qc]:"CUSTOM_TONE_MAPPING"};function F0(i,e,t,n,a,s){let r=new Dt(e,t,{type:i,depthBuffer:a,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new st;h.setAttribute("position",new Ve([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ve([0,2,0,0,2,0],2));let f=new Pr({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new ke(h,f),u=new na(-1,1,1,-1,0,1),v=null,y=null,b=!1,g,m=null,_=[],x=!1,w=performance.now();this.setSize=function(M,p){r.setSize(M,p),o!==null&&o.setSize(M,p),c!==null&&c.setSize(M,p);for(let S=0;S<_.length;S++){let T=_[S];T.setSize&&T.setSize(M,p)}},this.setEffects=function(M){_=M,x=_.length>0&&_[0].isRenderPass===!0;let p=r.width,S=r.height;_.length>0&&o===null&&(o=new Dt(p,S,{type:sn,depthBuffer:!1,stencilBuffer:!1}),c=new Dt(p,S,{type:sn,depthBuffer:!1,stencilBuffer:!1}));let T=a===!0&&_.some(R=>R.needsDepthTexture===!0);T!==(r.depthTexture!==null)&&(T===!0&&l===null&&(l=new vn(p,S),s===!0&&(l.format=Qn,l.type=ra)),r.dispose(),r.depthTexture=T?l:null,r.resolveDepthBuffer=T,r.storeMultisampledDepthBuffer=T);for(let R=0;R<_.length;R++){let P=_[R];P.setSize&&P.setSize(p,S),T&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(M,p){if(b||M.toneMapping===An&&_.length===0)return!1;if(m=p,p!==null){let S=p.width,T=p.height;(r.width!==S||r.height!==T)&&this.setSize(S,T)}return x===!1&&M.setRenderTarget(r),g=M.toneMapping,M.toneMapping=An,!0},this.hasRenderPass=function(){return x},this.end=function(M){M.toneMapping=g,b=!0;let p=performance.now(),S=(p-w)/1e3;w=p;let T=r,R=o;for(let P=0;P<_.length;P++){let D=_[P];D.enabled!==!1&&(D.render(M,R,T,S),D.needsSwap!==!1&&(T=R,R=R===o?c:o))}if(v!==M.outputColorSpace||y!==M.toneMapping){v=M.outputColorSpace,y=M.toneMapping,f.defines={},it.getTransfer(v)===gt&&(f.defines.SRGB_TRANSFER="");let P=D0[y];P&&(f.defines[P]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=T.texture,M.setRenderTarget(m),M.render(d,u),m=null,b=!1},this.isCompositing=function(){return b},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),f.dispose()}}var Ld=new hn,Ud=new vn(1,1),kd=new cs(1),Od=new ns,Bd=new wr,zd=new os,pd=[],md=[],gd=new Float32Array(16),bd=new Float32Array(9),vd=new Float32Array(4);function ka(i,e,t){let n=i[0];if(n<=0||n>0)return i;let a=e*t,s=pd[a];if(s===void 0&&(s=new Float32Array(a),pd[a]=s),e!==0){n.toArray(s,0);for(let r=1,o=0;r!==e;++r)o+=t,i[r].toArray(s,o)}return s}function qt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Xt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Uo(i,e){let t=md[e];t===void 0&&(t=new Int32Array(e),md[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function L0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function U0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2fv(this.addr,e),Xt(t,e)}}function k0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(qt(t,e))return;i.uniform3fv(this.addr,e),Xt(t,e)}}function O0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4fv(this.addr,e),Xt(t,e)}}function B0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Xt(t,e)}else{if(qt(t,n))return;vd.set(n),i.uniformMatrix2fv(this.addr,!1,vd),Xt(t,n)}}function z0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Xt(t,e)}else{if(qt(t,n))return;bd.set(n),i.uniformMatrix3fv(this.addr,!1,bd),Xt(t,n)}}function H0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(qt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Xt(t,e)}else{if(qt(t,n))return;gd.set(n),i.uniformMatrix4fv(this.addr,!1,gd),Xt(t,n)}}function V0(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function G0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2iv(this.addr,e),Xt(t,e)}}function W0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;i.uniform3iv(this.addr,e),Xt(t,e)}}function j0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4iv(this.addr,e),Xt(t,e)}}function q0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function X0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(qt(t,e))return;i.uniform2uiv(this.addr,e),Xt(t,e)}}function K0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(qt(t,e))return;i.uniform3uiv(this.addr,e),Xt(t,e)}}function J0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(qt(t,e))return;i.uniform4uiv(this.addr,e),Xt(t,e)}}function ko(i){return i.version===0&&(i.compareFunction=sl,i.needsUpdate=!0),i}function Y0(i,e,t){let n=this.cache,a=t.allocateTextureUnit();n[0]!==a&&(i.uniform1i(this.addr,a),n[0]=a);let s;this.type===i.SAMPLER_2D_SHADOW?s=ko(Ud):s=Ld,t.setTexture2D(e||s,a)}function Z0(i,e,t){let n=this.cache,a=t.allocateTextureUnit();n[0]!==a&&(i.uniform1i(this.addr,a),n[0]=a),t.setTexture3D(e||Bd,a)}function Q0(i,e,t){let n=this.cache,a=t.allocateTextureUnit();n[0]!==a&&(i.uniform1i(this.addr,a),n[0]=a);let s;this.type===i.SAMPLER_CUBE_SHADOW?s=ko(kd):s=zd,t.setTextureCube(e||s,a)}function $0(i,e,t){let n=this.cache,a=t.allocateTextureUnit();n[0]!==a&&(i.uniform1i(this.addr,a),n[0]=a),t.setTexture2DArray(e||Od,a)}function eg(i){switch(i){case 5126:return L0;case 35664:return U0;case 35665:return k0;case 35666:return O0;case 35674:return B0;case 35675:return z0;case 35676:return H0;case 5124:case 35670:return V0;case 35667:case 35671:return G0;case 35668:case 35672:return W0;case 35669:case 35673:return j0;case 5125:return q0;case 36294:return X0;case 36295:return K0;case 36296:return J0;case 35678:case 36198:case 36298:case 36306:case 35682:return Y0;case 35679:case 36299:case 36307:return Z0;case 35680:case 36300:case 36308:case 36293:return Q0;case 36289:case 36303:case 36311:case 36292:return $0}}function tg(i,e){i.uniform1fv(this.addr,e)}function ng(i,e){let t=ka(e,this.size,2);i.uniform2fv(this.addr,t)}function ig(i,e){let t=ka(e,this.size,3);i.uniform3fv(this.addr,t)}function ag(i,e){let t=ka(e,this.size,4);i.uniform4fv(this.addr,t)}function sg(i,e){let t=ka(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function rg(i,e){let t=ka(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function og(i,e){let t=ka(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function cg(i,e){i.uniform1iv(this.addr,e)}function lg(i,e){i.uniform2iv(this.addr,e)}function hg(i,e){i.uniform3iv(this.addr,e)}function dg(i,e){i.uniform4iv(this.addr,e)}function ug(i,e){i.uniform1uiv(this.addr,e)}function fg(i,e){i.uniform2uiv(this.addr,e)}function pg(i,e){i.uniform3uiv(this.addr,e)}function mg(i,e){i.uniform4uiv(this.addr,e)}function gg(i,e,t){let n=this.cache,a=e.length,s=Uo(t,a);qt(n,s)||(i.uniform1iv(this.addr,s),Xt(n,s));let r;this.type===i.SAMPLER_2D_SHADOW?r=ko(Ud):r=Ld;for(let o=0;o!==a;++o)t.setTexture2D(e[o]||r,s[o])}function bg(i,e,t){let n=this.cache,a=e.length,s=Uo(t,a);qt(n,s)||(i.uniform1iv(this.addr,s),Xt(n,s));for(let r=0;r!==a;++r)t.setTexture3D(e[r]||Bd,s[r])}function vg(i,e,t){let n=this.cache,a=e.length,s=Uo(t,a);qt(n,s)||(i.uniform1iv(this.addr,s),Xt(n,s));let r;this.type===i.SAMPLER_CUBE_SHADOW?r=ko(kd):r=zd;for(let o=0;o!==a;++o)t.setTextureCube(e[o]||r,s[o])}function xg(i,e,t){let n=this.cache,a=e.length,s=Uo(t,a);qt(n,s)||(i.uniform1iv(this.addr,s),Xt(n,s));for(let r=0;r!==a;++r)t.setTexture2DArray(e[r]||Od,s[r])}function yg(i){switch(i){case 5126:return tg;case 35664:return ng;case 35665:return ig;case 35666:return ag;case 35674:return sg;case 35675:return rg;case 35676:return og;case 5124:case 35670:return cg;case 35667:case 35671:return lg;case 35668:case 35672:return hg;case 35669:case 35673:return dg;case 5125:return ug;case 36294:return fg;case 36295:return pg;case 36296:return mg;case 35678:case 36198:case 36298:case 36306:case 35682:return gg;case 35679:case 36299:case 36307:return bg;case 35680:case 36300:case 36308:case 36293:return vg;case 36289:case 36303:case 36311:case 36292:return xg}}var bl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=eg(t.type)}},vl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=yg(t.type)}},xl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let a=this.seq;for(let s=0,r=a.length;s!==r;++s){let o=a[s];o.setValue(e,t[o.id],n)}}},pl=/(\w+)(\])?(\[|\.)?/g;function xd(i,e){i.seq.push(e),i.map[e.id]=e}function _g(i,e,t){let n=i.name,a=n.length;for(pl.lastIndex=0;;){let s=pl.exec(n),r=pl.lastIndex,o=s[1],c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&r+2===a){xd(t,l===void 0?new bl(o,i,e):new vl(o,i,e));break}else{let f=t.map[o];f===void 0&&(f=new xl(o),xd(t,f)),t=f}}}var La=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let o=e.getActiveUniform(t,r),c=e.getUniformLocation(t,o.name);_g(o,c,this)}let a=[],s=[];for(let r of this.seq)r.type===e.SAMPLER_2D_SHADOW||r.type===e.SAMPLER_CUBE_SHADOW||r.type===e.SAMPLER_2D_ARRAY_SHADOW?a.push(r):s.push(r);a.length>0&&(this.seq=a.concat(s))}setValue(e,t,n,a){let s=this.map[t];s!==void 0&&s.setValue(e,n,a)}setOptional(e,t,n){let a=t[n];a!==void 0&&this.setValue(e,n,a)}static upload(e,t,n,a){for(let s=0,r=t.length;s!==r;++s){let o=t[s],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,a)}}static seqWithValue(e,t){let n=[];for(let a=0,s=e.length;a!==s;++a){let r=e[a];r.id in t&&n.push(r)}return n}};function yd(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Mg=37297,Sg=0;function wg(i,e){let t=i.split(`
`),n=[],a=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let r=a;r<s;r++){let o=r+1;n.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return n.join(`
`)}var _d=new qe;function Eg(i){it._getMatrix(_d,it.workingColorSpace,i);let e=`mat3( ${_d.elements.map(t=>t.toFixed(4))} )`;switch(it.getTransfer(i)){case $a:return[e,"LinearTransferOETF"];case gt:return[e,"sRGBTransferOETF"];default:return ze("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Md(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=(i.getShaderInfoLog(e)||"").trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+wg(i.getShaderSource(e),o)}else return s}function Ag(i,e){let t=Eg(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Tg={[Vc]:"Linear",[Gc]:"Reinhard",[Wc]:"Cineon",[jc]:"ACESFilmic",[Xc]:"AgX",[Kc]:"Neutral",[qc]:"Custom"};function Rg(i,e){let t=Tg[e];return t===void 0?(ze("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Po=new O;function Cg(){it.getLuminanceCoefficients(Po);let i=Po.x.toFixed(4),e=Po.y.toFixed(4),t=Po.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ig(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Es).join(`
`)}function Pg(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ng(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let a=0;a<n;a++){let s=i.getActiveAttrib(e,a),r=s.name,o=1;s.type===i.FLOAT_MAT2&&(o=2),s.type===i.FLOAT_MAT3&&(o=3),s.type===i.FLOAT_MAT4&&(o=4),t[r]={type:s.type,location:i.getAttribLocation(e,r),locationSize:o}}return t}function Es(i){return i!==""}function Sd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function wd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Dg=/^[ \t]*#include +<([\w\d./]+)>/gm;function yl(i){return i.replace(Dg,Fg)}function Fg(i,e){let t=Ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return yl(t)}var Lg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ed(i){return i.replace(Lg,Ug)}function Ug(i,e,t,n){let a="";for(let s=parseInt(e);s<parseInt(t);s++)a+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return a}function Ad(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var kg={[fs]:"SHADOWMAP_TYPE_PCF",[Pa]:"SHADOWMAP_TYPE_VSM"};function Og(i){return kg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Bg={[Fi]:"ENVMAP_MODE_REFRACTION"};function zg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Bg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Hg={[Hc]:"ENVMAP_BLENDING_MULTIPLY",[Wh]:"ENVMAP_BLENDING_MIX",[jh]:"ENVMAP_BLENDING_ADD"};function Vg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Hg[i.combine]||"ENVMAP_BLENDING_NONE"}function Gg(i,e,t,n){let a=i.getContext(),s=t.defines,r=t.vertexShader,o=t.fragmentShader,c=Og(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=zg(t),f=Vg(t),d=Ig(t),u=Pg(s),v=a.createProgram(),y,b,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(Es).join(`
`),y.length>0&&(y+=`
`),b=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(Es).join(`
`),b.length>0&&(b+=`
`)):(y=[Ad(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Es).join(`
`),b=[Ad(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==An?"#define TONE_MAPPING":"",t.toneMapping!==An?Ze.tonemapping_pars_fragment:"",t.toneMapping!==An?Rg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ze.colorspace_pars_fragment,Ag("linearToOutputTexel",t.outputColorSpace),Cg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Es).join(`
`)),r=yl(r),r=Sd(r,t),r=wd(r,t),o=yl(o),o=Sd(o,t),o=wd(o,t),r=Ed(r),o=Ed(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,b=["#define varying in",t.glslVersion===rl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===rl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+b);let m=g+y+r,_=g+b+o,x=yd(a,a.VERTEX_SHADER,m),w=yd(a,a.FRAGMENT_SHADER,_);a.attachShader(v,x),a.attachShader(v,w),t.index0AttributeName!==void 0?a.bindAttribLocation(v,0,t.index0AttributeName):t.hasPositionAttribute===!0&&a.bindAttribLocation(v,0,"position"),a.linkProgram(v);function M(R){if(i.debug.checkShaderErrors){let P=a.getProgramInfoLog(v)||"",D=a.getShaderInfoLog(x)||"",C=a.getShaderInfoLog(w)||"",I=P.trim(),F=D.trim(),k=C.trim(),L=!0,G=!0;if(a.getProgramParameter(v,a.LINK_STATUS)===!1)if(L=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(a,v,x,w);else{let V=Md(a,x,"vertex"),K=Md(a,w,"fragment");Be("WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(v,a.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+I+`
`+V+`
`+K)}else I!==""?ze("WebGLProgram: Program Info Log:",I):(F===""||k==="")&&(G=!1);G&&(R.diagnostics={runnable:L,programLog:I,vertexShader:{log:F,prefix:y},fragmentShader:{log:k,prefix:b}})}a.deleteShader(x),a.deleteShader(w),p=new La(a,v),S=Ng(a,v)}let p;this.getUniforms=function(){return p===void 0&&M(this),p};let S;this.getAttributes=function(){return S===void 0&&M(this),S};let T=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=a.getProgramParameter(v,Mg)),T},this.destroy=function(){n.releaseStatesOfProgram(this),a.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Sg++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=x,this.fragmentShader=w,this}var Wg=0,_l=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let a=this._getShaderCacheForMaterial(e);return a.has(t)===!1&&(a.add(t),t.usedTimes++),a.has(n)===!1&&(a.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ml(e),t.set(e,n)),n}},Ml=class{constructor(e){this.id=Wg++,this.code=e,this.usedTimes=0}};function jg(i){return i===Bn||i===ys||i===_s}function qg(i,e,t,n,a,s){let r=new is,o=new _l,c=new Set,l=[],h=new Map,f=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(p){return c.add(p),p===0?"uv":`uv${p}`}function v(p,S,T,R,P,D){let C=R.fog,I=P.geometry,F=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?R.environment:null,k=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,L=e.get(p.envMap||F,k),G=d[p.type],V=n.precision;p.precision!==null&&(V=n.getMaxPrecision(p.precision),V!==p.precision&&ze("WebGLProgram.getParameters:",p.precision,"not supported, using",V,"instead."));let K=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,ce=K!==void 0?K.length:0,oe=0;I.morphAttributes.position!==void 0&&(oe=1),I.morphAttributes.normal!==void 0&&(oe=2),I.morphAttributes.color!==void 0&&(oe=3);let Se,W,se,he;if(G){let ge=ei[G];Se=ge.vertexShader,W=ge.fragmentShader}else{Se=p.vertexShader,W=p.fragmentShader;let ge=o.getVertexShaderStage(p),Ye=o.getFragmentShaderStage(p);o.update(p,ge,Ye),se=ge.id,he=Ye.id}let ue=i.getRenderTarget(),ie=i.state.buffers.depth.getReversed(),be=P.isInstancedMesh===!0,Oe=P.isBatchedMesh===!0,we=!!p.map,Te=!!p.matcap,_e=!!L,Xe=_e&&L.isPMREMTexture===!0,_t=!!p.aoMap,ut=!!p.lightMap,Ot=!!p.bumpMap&&p.wireframe===!1,tt=!!p.normalMap,Ut=!!p.displacementMap,$e=!!p.emissiveMap,Mt=!!p.metalnessMap,Rt=!!p.roughnessMap,St=p.anisotropy>0,B=p.clearcoat>0,Nt=p.diffuseRoughness>0,vt=p.dispersion>0,rt=p.retroreflectivity>0,me=p.iridescence>0,mt=p.sheen>0,De=p.transmission>0,Fe=St&&!!p.anisotropyMap,N=B&&!!p.clearcoatMap,E=B&&!!p.clearcoatNormalMap,j=B&&!!p.clearcoatRoughnessMap,le=Nt&&!!p.diffuseRoughnessMap,ee=me&&!!p.iridescenceMap,te=me&&!!p.iridescenceThicknessMap,de=mt&&!!p.sheenColorMap,Z=mt&&!!p.sheenRoughnessMap,$=!!p.specularMap,fe=!!p.specularColorMap,Ee=!!p.specularIntensityMap,U=De&&!!p.transmissionMap,Q=De&&!!p.thicknessMap,H=!!p.gradientMap,Y=!!p.alphaMap,ae=p.alphaTest>0,pe=!!p.alphaHash,Ce=!!p.extensions,re=An;p.toneMapped&&(ue===null||ue.isXRRenderTarget===!0)&&(re=i.toneMapping);let je=Xe?L.isCompressedCubeTexture?L.image[0].mipmaps:L.mipmaps:null,ve={shaderID:G,shaderType:p.type,shaderName:p.name,vertexShader:Se,fragmentShader:W,defines:p.defines,customVertexShaderID:se,customFragmentShaderID:he,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:V,batching:Oe,batchingColor:Oe&&P._colorsTexture!==null,instancing:be,instancingColor:be&&P.instanceColor!==null,instancingMorph:be&&P.morphTexture!==null,outputColorSpace:ue===null?i.outputColorSpace:ue.isXRRenderTarget===!0?ue.texture.colorSpace:it.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:we,matcap:Te,envMap:_e,envMapMode:_e&&L.mapping,envMapPMREM:Xe,envMapMaxLod:Xe?je.length-1:null,envMapSize:Xe?je[0].width:null,aoMap:_t,lightMap:ut,bumpMap:Ot,normalMap:tt,displacementMap:Ut,emissiveMap:$e,normalMapObjectSpace:tt&&p.normalMapType===Kh,normalMapTangentSpace:tt&&p.normalMapType===il,packedNormalMap:tt&&p.normalMapType===il&&jg(p.normalMap.format),metalnessMap:Mt,roughnessMap:Rt,anisotropy:St,anisotropyMap:Fe,clearcoat:B,clearcoatMap:N,clearcoatNormalMap:E,clearcoatRoughnessMap:j,diffuseRoughness:Nt,diffuseRoughnessMap:le,dispersion:vt,retroreflection:rt,iridescence:me,iridescenceMap:ee,iridescenceThicknessMap:te,sheen:mt,sheenColorMap:de,sheenRoughnessMap:Z,specularMap:$,specularColorMap:fe,specularIntensityMap:Ee,transmission:De,transmissionMap:U,thicknessMap:Q,gradientMap:H,opaque:p.transparent===!1&&p.blending===Na&&p.alphaToCoverage===!1,alphaMap:Y,alphaTest:ae,alphaHash:pe,combine:p.combine,mapUv:we&&u(p.map.channel),aoMapUv:_t&&u(p.aoMap.channel),lightMapUv:ut&&u(p.lightMap.channel),bumpMapUv:Ot&&u(p.bumpMap.channel),normalMapUv:tt&&u(p.normalMap.channel),displacementMapUv:Ut&&u(p.displacementMap.channel),emissiveMapUv:$e&&u(p.emissiveMap.channel),metalnessMapUv:Mt&&u(p.metalnessMap.channel),roughnessMapUv:Rt&&u(p.roughnessMap.channel),anisotropyMapUv:Fe&&u(p.anisotropyMap.channel),clearcoatMapUv:N&&u(p.clearcoatMap.channel),clearcoatNormalMapUv:E&&u(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&u(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&u(p.diffuseRoughnessMap.channel),iridescenceMapUv:ee&&u(p.iridescenceMap.channel),iridescenceThicknessMapUv:te&&u(p.iridescenceThicknessMap.channel),sheenColorMapUv:de&&u(p.sheenColorMap.channel),sheenRoughnessMapUv:Z&&u(p.sheenRoughnessMap.channel),specularMapUv:$&&u(p.specularMap.channel),specularColorMapUv:fe&&u(p.specularColorMap.channel),specularIntensityMapUv:Ee&&u(p.specularIntensityMap.channel),transmissionMapUv:U&&u(p.transmissionMap.channel),thicknessMapUv:Q&&u(p.thicknessMap.channel),alphaMapUv:Y&&u(p.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(tt||St),vertexNormals:!!I.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!I.attributes.uv&&(we||Y),fog:!!C,useFog:p.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||I.attributes.normal===void 0&&tt===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:ie,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:ce,morphTextureStride:oe,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:D.filter(ge=>ge.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&T.length>0,shadowMapType:i.shadowMap.type,toneMapping:re,decodeVideoTexture:we&&p.map.isVideoTexture===!0&&it.getTransfer(p.map.colorSpace)===gt,decodeVideoTextureEmissive:$e&&p.emissiveMap.isVideoTexture===!0&&it.getTransfer(p.emissiveMap.colorSpace)===gt,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===Pt,flipSided:p.side===Jt,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:Ce&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ce&&p.extensions.multiDraw===!0||Oe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return ve.vertexUv1s=c.has(1),ve.vertexUv2s=c.has(2),ve.vertexUv3s=c.has(3),c.clear(),ve}function y(p){let S=[];if(p.shaderID?S.push(p.shaderID):(S.push(p.customVertexShaderID),S.push(p.customFragmentShaderID)),p.defines!==void 0)for(let T in p.defines)S.push(T),S.push(p.defines[T]);return p.isRawShaderMaterial===!1&&(b(S,p),g(S,p)),S.push(p.customProgramCacheKey),S.join()}function b(p,S){p.push(S.precision),p.push(S.outputColorSpace),p.push(S.envMapMode),p.push(S.envMapPMREM),p.push(S.envMapMaxLod),p.push(S.envMapSize),p.push(S.mapUv),p.push(S.alphaMapUv),p.push(S.lightMapUv),p.push(S.aoMapUv),p.push(S.bumpMapUv),p.push(S.normalMapUv),p.push(S.displacementMapUv),p.push(S.emissiveMapUv),p.push(S.metalnessMapUv),p.push(S.roughnessMapUv),p.push(S.anisotropyMapUv),p.push(S.clearcoatMapUv),p.push(S.clearcoatNormalMapUv),p.push(S.clearcoatRoughnessMapUv),p.push(S.diffuseRoughnessMapUv),p.push(S.iridescenceMapUv),p.push(S.iridescenceThicknessMapUv),p.push(S.sheenColorMapUv),p.push(S.sheenRoughnessMapUv),p.push(S.specularMapUv),p.push(S.specularColorMapUv),p.push(S.specularIntensityMapUv),p.push(S.transmissionMapUv),p.push(S.thicknessMapUv),p.push(S.combine),p.push(S.fogExp2),p.push(S.sizeAttenuation),p.push(S.morphTargetsCount),p.push(S.numSunLights),p.push(S.numDirLights),p.push(S.numPointLights),p.push(S.numSpotLights),p.push(S.numSpotLightMaps),p.push(S.numHemiLights),p.push(S.numRectAreaLights),p.push(S.numSunLightShadows),p.push(S.numDirLightShadows),p.push(S.numPointLightShadows),p.push(S.numSpotLightShadows),p.push(S.numSpotLightShadowsWithMaps),p.push(S.numLightProbeGrids),p.push(S.shadowMapType),p.push(S.toneMapping),p.push(S.numClippingPlanes),p.push(S.numClipIntersection),p.push(S.depthPacking)}function g(p,S){r.disableAll(),S.instancing&&r.enable(0),S.instancingColor&&r.enable(1),S.instancingMorph&&r.enable(2),S.matcap&&r.enable(3),S.envMap&&r.enable(4),S.normalMapObjectSpace&&r.enable(5),S.normalMapTangentSpace&&r.enable(6),S.clearcoat&&r.enable(7),S.iridescence&&r.enable(8),S.alphaTest&&r.enable(9),S.vertexColors&&r.enable(10),S.vertexAlphas&&r.enable(11),S.vertexUv1s&&r.enable(12),S.vertexUv2s&&r.enable(13),S.vertexUv3s&&r.enable(14),S.vertexTangents&&r.enable(15),S.anisotropy&&r.enable(16),S.alphaHash&&r.enable(17),S.batching&&r.enable(18),S.dispersion&&r.enable(19),S.retroreflection&&r.enable(24),S.diffuseRoughness&&r.enable(25),S.batchingColor&&r.enable(20),S.gradientMap&&r.enable(21),S.packedNormalMap&&r.enable(22),S.vertexNormals&&r.enable(23),p.push(r.mask),r.disableAll(),S.fog&&r.enable(0),S.useFog&&r.enable(1),S.flatShading&&r.enable(2),S.logarithmicDepthBuffer&&r.enable(3),S.reversedDepthBuffer&&r.enable(4),S.skinning&&r.enable(5),S.morphTargets&&r.enable(6),S.morphNormals&&r.enable(7),S.morphColors&&r.enable(8),S.premultipliedAlpha&&r.enable(9),S.shadowMapEnabled&&r.enable(10),S.doubleSided&&r.enable(11),S.flipSided&&r.enable(12),S.useDepthPacking&&r.enable(13),S.dithering&&r.enable(14),S.transmission&&r.enable(15),S.sheen&&r.enable(16),S.opaque&&r.enable(17),S.pointsUvs&&r.enable(18),S.decodeVideoTexture&&r.enable(19),S.decodeVideoTextureEmissive&&r.enable(20),S.alphaToCoverage&&r.enable(21),S.numLightProbeGrids>0&&r.enable(22),S.hasPositionAttribute&&r.enable(23),p.push(r.mask)}function m(p){let S=d[p.type],T;if(S){let R=ei[S];T=od.clone(R.uniforms)}else T=p.uniforms;return T}function _(p,S){let T=h.get(S);return T!==void 0?++T.usedTimes:(T=new Gg(i,S,p,a),l.push(T),h.set(S,T)),T}function x(p){if(--p.usedTimes===0){let S=l.indexOf(p);l[S]=l[l.length-1],l.pop(),h.delete(p.cacheKey),p.destroy()}}function w(p){o.remove(p)}function M(){o.dispose()}return{getParameters:v,getProgramCacheKey:y,getUniforms:m,acquireProgram:_,releaseProgram:x,releaseShaderCache:w,programs:l,dispose:M}}function Xg(){let i=new WeakMap;function e(r){return i.has(r)}function t(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function n(r){i.delete(r)}function a(r,o,c){i.get(r)[o]=c}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:a,dispose:s}}function Kg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Td(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Rd(){let i=[],e=0,t=[],n=[],a=[];function s(){e=0,t.length=0,n.length=0,a.length=0}function r(d){let u=0;return d.isInstancedMesh&&(u+=2),d.isSkinnedMesh&&(u+=1),u}function o(d,u,v,y,b,g){let m=i[e];return m===void 0?(m={id:d.id,object:d,geometry:u,material:v,materialVariant:r(d),groupOrder:y,renderOrder:d.renderOrder,z:b,group:g},i[e]=m):(m.id=d.id,m.object=d,m.geometry=u,m.material=v,m.materialVariant=r(d),m.groupOrder=y,m.renderOrder=d.renderOrder,m.z=b,m.group=g),e++,m}function c(d,u,v,y,b,g,m){m.reversedDepth===!0&&(b=-b);let _=o(d,u,v,y,b,g);v.transmission>0?n.push(_):v.transparent===!0?a.push(_):t.push(_)}function l(d,u,v,y,b,g){let m=o(d,u,v,y,b,g);v.transmission>0?n.unshift(m):v.transparent===!0?a.unshift(m):t.unshift(m)}function h(d,u){t.length>1&&t.sort(d||Kg),n.length>1&&n.sort(u||Td),a.length>1&&a.sort(u||Td)}function f(){for(let d=e,u=i.length;d<u;d++){let v=i[d];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:a,init:s,push:c,unshift:l,finish:f,sort:h}}function Jg(){let i=new WeakMap;function e(n,a){let s=i.get(n),r;return s===void 0?(r=new Rd,i.set(n,[r])):a>=s.length?(r=new Rd,s.push(r)):r=s[a],r}function t(){i=new WeakMap}return{get:e,dispose:t}}function Yg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new ht};break;case"SpotLight":t={position:new O,direction:new O,color:new ht,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new ht,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new ht,groundColor:new ht};break;case"RectAreaLight":t={color:new ht,position:new O,halfWidth:new O,halfHeight:new O};break}return i[e.id]=t,t}}}function Zg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Qg=0;function $g(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function eb(i){let e=new Yg,t=Zg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},a=new O,s=new Je,r=new Je;function o(l){let h=0,f=0,d=0,u=0,v=0,y=0,b=0,g=0,m=0,_=0,x=0,w=0,M=0,p=0,S=0,T=0;l.sort($g);for(let P=0,D=l.length;P<D;P++){let C=l[P],I=C.color,F=C.intensity,k=C.distance,L=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Bn?L=C.shadow.map.texture:L=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=I.r*F,f+=I.g*F,d+=I.b*F;else if(C.isSunLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let V=C.shadow,K=t.get(C);K.shadowIntensity=V.intensity,K.shadowBias=V.bias,K.shadowNormalBias=V.normalBias,K.shadowRadius=V.radius,K.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[v]=K,n.sunShadowMap[v]=L;let ce=V.getViewportCount();for(let oe=0;oe<ce;oe++)n.sunShadowMatrix[y+oe]=V.getMatrix(oe),n.sunShadowCascade[y+oe]=V._cascadeData[oe];y+=ce,v++}n.sun[u]=G,u++}else if(C.isDirectionalLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let V=C.shadow,K=t.get(C);K.shadowIntensity=V.intensity,K.shadowBias=V.bias,K.shadowNormalBias=V.normalBias,K.shadowRadius=V.radius,K.shadowMapSize=V.mapSize,n.directionalShadow[b]=K,n.directionalShadowMap[b]=L,n.directionalShadowMatrix[b]=C.shadow.matrix,w++}n.directional[b]=G,b++}else if(C.isSpotLight){let G=e.get(C);G.position.setFromMatrixPosition(C.matrixWorld),G.color.copy(I).multiplyScalar(F),G.distance=k,G.coneCos=Math.cos(C.angle),G.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),G.decay=C.decay,n.spot[m]=G;let V=C.shadow;if(C.map&&(n.spotLightMap[S]=C.map,S++,V.updateMatrices(C),C.castShadow&&T++),n.spotLightMatrix[m]=V.matrix,C.castShadow){let K=t.get(C);K.shadowIntensity=V.intensity,K.shadowBias=V.bias,K.shadowNormalBias=V.normalBias,K.shadowRadius=V.radius,K.shadowMapSize=V.mapSize,n.spotShadow[m]=K,n.spotShadowMap[m]=L,p++}m++}else if(C.isRectAreaLight){let G=e.get(C);G.color.copy(I).multiplyScalar(F),G.halfWidth.set(C.width*.5,0,0),G.halfHeight.set(0,C.height*.5,0),n.rectArea[_]=G,_++}else if(C.isPointLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),G.distance=C.distance,G.decay=C.decay,C.castShadow){let V=C.shadow,K=t.get(C);K.shadowIntensity=V.intensity,K.shadowBias=V.bias,K.shadowNormalBias=V.normalBias,K.shadowRadius=V.radius,K.shadowMapSize=V.mapSize,K.shadowCameraNear=V.camera.near,K.shadowCameraFar=V.camera.far,n.pointShadow[g]=K,n.pointShadowMap[g]=L,n.pointShadowMatrix[g]=C.shadow.matrix,M++}n.point[g]=G,g++}else if(C.isHemisphereLight){let G=e.get(C);G.skyColor.copy(C.color).multiplyScalar(F),G.groundColor.copy(C.groundColor).multiplyScalar(F),n.hemi[x]=G,x++}}_>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Me.LTC_FLOAT_1,n.rectAreaLTC2=Me.LTC_FLOAT_2):(n.rectAreaLTC1=Me.LTC_HALF_1,n.rectAreaLTC2=Me.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=d;let R=n.hash;(R.sunLength!==u||R.directionalLength!==b||R.pointLength!==g||R.spotLength!==m||R.rectAreaLength!==_||R.hemiLength!==x||R.numSunShadows!==v||R.numDirectionalShadows!==w||R.numPointShadows!==M||R.numSpotShadows!==p||R.numSpotMaps!==S)&&(n.sun.length=u,n.directional.length=b,n.spot.length=m,n.rectArea.length=_,n.point.length=g,n.hemi.length=x,n.sunShadow.length=v,n.sunShadowMap.length=v,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+S-T,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=T,R.sunLength=u,R.directionalLength=b,R.pointLength=g,R.spotLength=m,R.rectAreaLength=_,R.hemiLength=x,R.numSunShadows=v,R.numDirectionalShadows=w,R.numPointShadows=M,R.numSpotShadows=p,R.numSpotMaps=S,n.version=Qg++)}function c(l,h){let f=0,d=0,u=0,v=0,y=0,b=0,g=h.matrixWorldInverse;for(let m=0,_=l.length;m<_;m++){let x=l[m];if(x.isSunLight){let w=n.sun[f];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(g),f++}else if(x.isDirectionalLight){let w=n.directional[d];w.direction.setFromMatrixPosition(x.matrixWorld),a.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(a),w.direction.transformDirection(g),d++}else if(x.isSpotLight){let w=n.spot[v];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(x.matrixWorld),a.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(a),w.direction.transformDirection(g),v++}else if(x.isRectAreaLight){let w=n.rectArea[y];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(g),r.identity(),s.copy(x.matrixWorld),s.premultiply(g),r.extractRotation(s),w.halfWidth.set(x.width*.5,0,0),w.halfHeight.set(0,x.height*.5,0),w.halfWidth.applyMatrix4(r),w.halfHeight.applyMatrix4(r),y++}else if(x.isPointLight){let w=n.point[u];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(g),u++}else if(x.isHemisphereLight){let w=n.hemi[b];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(g),b++}}}return{setup:o,setupView:c,state:n}}function Cd(i){let e=new eb(i),t=[],n=[],a=[];function s(f){h.camera=f,t.length=0,n.length=0,a.length=0}function r(f){f.isLightProbeGrid?a.push(f):t.push(f)}function o(f){n.push(f)}function c(){e.setup(t),a.sort((f,d)=>f.priority-d.priority||f.id-d.id)}function l(f){e.setupView(t,f)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:a,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:c,setupLightsView:l,pushLight:r,pushShadow:o}}function tb(i){let e=new WeakMap;function t(a,s=0){let r=e.get(a),o;return r===void 0?(o=new Cd(i),e.set(a,[o])):s>=r.length?(o=new Cd(i),r.push(o)):o=r[s],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var nb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ib=`uniform sampler2D shadow_pass;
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
}`,ab=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],sb=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Id=new Je,ws=new O,ml=new O;function rb(i,e,t){let n=new Zi,a=new Re,s=new Re,r=new ot,o=new Nr,c=new Dr,l={},h=t.maxTextureSize,f={[En]:Jt,[Jt]:En,[Pt]:Pt},d=new At({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Re},radius:{value:4}},vertexShader:nb,fragmentShader:ib}),u=d.clone();u.defines.HORIZONTAL_PASS=1;let v=new st;v.setAttribute("position",new He(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new ke(v,d),b=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fs;let g=this.type;this.render=function(M,p,S){if(b.enabled===!1||b.autoUpdate===!1&&b.needsUpdate===!1||M.length===0)return;this.type===Th&&(ze("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fs);let T=i.getRenderTarget(),R=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),D=i.state;D.setBlending(ia),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let C=g!==this.type;C&&p.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(F=>F.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,F=M.length;I<F;I++){let k=M[I],L=k.shadow;if(L===void 0){ze("WebGLShadowMap:",k,"has no shadow.");continue}if(L.autoUpdate===!1&&L.needsUpdate===!1)continue;a.copy(L.mapSize);let G=L.getFrameExtents();a.multiply(G),s.copy(L.mapSize),(a.x>h||a.y>h)&&(a.x>h&&(s.x=Math.floor(h/G.x),a.x=s.x*G.x,L.mapSize.x=s.x),a.y>h&&(s.y=Math.floor(h/G.y),a.y=s.y*G.y,L.mapSize.y=s.y));let V=i.state.buffers.depth.getReversed();if(L.camera._reversedDepth=V,L.map===null||C===!0){if(L.map!==null&&(L.map.depthTexture!==null&&(L.map.depthTexture.dispose(),L.map.depthTexture=null),L.map.dispose()),this.type===Pa){if(k.isPointLight){ze("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}L.map=new Dt(a.x,a.y,{format:Bn,type:sn,minFilter:xt,magFilter:xt,generateMipmaps:!1}),L.map.texture.name=k.name+".shadowMap",L.map.depthTexture=new vn(a.x,a.y,un),L.map.depthTexture.name=k.name+".shadowMapDepth",L.map.depthTexture.format=Kn,L.map.depthTexture.compareFunction=null,L.map.depthTexture.minFilter=lt,L.map.depthTexture.magFilter=lt}else k.isPointLight?(L.map=new Li(a.x),L.map.depthTexture=new cs(a.x,cn)):(L.map=new Dt(a.x,a.y),L.map.depthTexture=new vn(a.x,a.y,cn)),L.map.depthTexture.name=k.name+".shadowMap",L.map.depthTexture.format=Kn,this.type===fs?(L.map.depthTexture.compareFunction=V?al:Ms,L.map.depthTexture.minFilter=xt,L.map.depthTexture.magFilter=xt):(L.map.depthTexture.compareFunction=null,L.map.depthTexture.minFilter=lt,L.map.depthTexture.magFilter=lt);L.camera.updateProjectionMatrix()}L.map.isWebGLCubeRenderTarget!==!0&&(L.map.width!==a.x||L.map.height!==a.y)&&L.map.setSize(a.x,a.y);let K=L.map.isWebGLCubeRenderTarget?6:L.getViewportCount();k.isPointLight!==!0&&L.updateMatrices(k,S);let ce=(L.camera.layers.mask&4294967294)!==0?L.camera.layers:S.layers;for(let oe=0;oe<K;oe++){let Se=L.getCamera(oe);if(k.isPointLight){let W=L.camera,se=L.matrix,he=k.distance||W.far;he!==W.far&&(W.far=he,W.updateProjectionMatrix()),ws.setFromMatrixPosition(k.matrixWorld),W.position.copy(ws),ml.copy(W.position),ml.add(ab[oe]),W.up.copy(sb[oe]),W.lookAt(ml),W.updateMatrixWorld(),se.makeTranslation(-ws.x,-ws.y,-ws.z),Id.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),L._frustum.setFromProjectionMatrix(Id,W.coordinateSystem,W.reversedDepth)}if(L.map.isWebGLCubeRenderTarget)i.setRenderTarget(L.map,oe),i.clear();else{oe===0&&(i.setRenderTarget(L.map),i.clear());let W=L.getViewport(oe);r.set(s.x*W.x,s.y*W.y,s.x*W.z,s.y*W.w),D.viewport(r)}n=L.getFrustum(oe),x(p,S,Se,k,ce,this.type)}L.isPointLightShadow!==!0&&this.type===Pa&&m(L,S),L.needsUpdate=!1}g=this.type,b.needsUpdate=!1,i.setRenderTarget(T,R,P)};function m(M,p){let S=e.update(y);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,u.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),M.mapPass===null?M.mapPass=new Dt(a.x,a.y,{format:Bn,type:sn}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(p,null,S,d,y,null),u.uniforms.shadow_pass.value=M.mapPass.texture,u.uniforms.resolution.value.set(M.map.width,M.map.height),u.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(p,null,S,u,y,null)}function _(M,p,S,T){let R=null,P=S.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)R=P;else if(R=S.isPointLight===!0?c:o,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let D=R.uuid,C=p.uuid,I=l[D];I===void 0&&(I={},l[D]=I);let F=I[C];F===void 0&&(F=R.clone(),I[C]=F,p.addEventListener("dispose",w)),R=F}if(R.visible=p.visible,R.wireframe=p.wireframe,T===Pa?R.side=p.shadowSide!==null?p.shadowSide:p.side:R.side=p.shadowSide!==null?p.shadowSide:f[p.side],R.alphaMap=p.alphaMap,R.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,R.map=p.map,R.clipShadows=p.clipShadows,R.clippingPlanes=p.clippingPlanes,R.clipIntersection=p.clipIntersection,R.displacementMap=p.displacementMap,R.displacementScale=p.displacementScale,R.displacementBias=p.displacementBias,R.wireframeLinewidth=p.wireframeLinewidth,R.linewidth=p.linewidth,S.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let D=i.properties.get(R);D.light=S}return R}function x(M,p,S,T,R,P){if(M.visible===!1)return;if(M.layers.test(R)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&P===Pa)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,M.matrixWorld);let I=e.update(M),F=M.material;if(Array.isArray(F)){let k=I.groups;for(let L=0,G=k.length;L<G;L++){let V=k[L],K=F[V.materialIndex];if(K&&K.visible){let ce=_(M,K,T,P);M.onBeforeShadow(i,M,p,S,I,ce,V),i.renderBufferDirect(S,null,I,ce,M,V),M.onAfterShadow(i,M,p,S,I,ce,V)}}}else if(F.visible){let k=_(M,F,T,P);M.onBeforeShadow(i,M,p,S,I,k,null),i.renderBufferDirect(S,null,I,k,M,null),M.onAfterShadow(i,M,p,S,I,k,null)}}let C=M.children;for(let I=0,F=C.length;I<F;I++)x(C[I],p,S,T,R,P)}function w(M){M.target.removeEventListener("dispose",w);for(let S in l){let T=l[S],R=M.target.uuid;R in T&&(T[R].dispose(),delete T[R])}}}function ob(i,e){function t(){let U=!1,Q=new ot,H=null,Y=new ot(0,0,0,0);return{setMask:function(ae){H!==ae&&!U&&(i.colorMask(ae,ae,ae,ae),H=ae)},setLocked:function(ae){U=ae},setClear:function(ae,pe,Ce,re,je){je===!0&&(ae*=re,pe*=re,Ce*=re),Q.set(ae,pe,Ce,re),Y.equals(Q)===!1&&(i.clearColor(ae,pe,Ce,re),Y.copy(Q))},reset:function(){U=!1,H=null,Y.set(-1,0,0,0)}}}function n(){let U=!1,Q=!1,H=null,Y=null,ae=null;return{setReversed:function(pe){if(Q!==pe){let Ce=e.get("EXT_clip_control");pe?Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT):Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT),Q=pe;let re=ae;ae=null,this.setClear(re)}},getReversed:function(){return Q},setTest:function(pe){pe?ie(i.DEPTH_TEST):be(i.DEPTH_TEST)},setMask:function(pe){H!==pe&&!U&&(i.depthMask(pe),H=pe)},setFunc:function(pe){if(Q&&(pe=sd[pe]),Y!==pe){switch(pe){case ur:i.depthFunc(i.NEVER);break;case fr:i.depthFunc(i.ALWAYS);break;case pr:i.depthFunc(i.LESS);break;case Ta:i.depthFunc(i.LEQUAL);break;case mr:i.depthFunc(i.EQUAL);break;case gr:i.depthFunc(i.GEQUAL);break;case br:i.depthFunc(i.GREATER);break;case vr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Y=pe}},setLocked:function(pe){U=pe},setClear:function(pe){ae!==pe&&(ae=pe,Q&&(pe=1-pe),i.clearDepth(pe))},reset:function(){U=!1,H=null,Y=null,ae=null,Q=!1}}}function a(){let U=!1,Q=null,H=null,Y=null,ae=null,pe=null,Ce=null,re=null,je=null;return{setTest:function(ve){U||(ve?ie(i.STENCIL_TEST):be(i.STENCIL_TEST))},setMask:function(ve){Q!==ve&&!U&&(i.stencilMask(ve),Q=ve)},setFunc:function(ve,ge,Ye){(H!==ve||Y!==ge||ae!==Ye)&&(i.stencilFunc(ve,ge,Ye),H=ve,Y=ge,ae=Ye)},setOp:function(ve,ge,Ye){(pe!==ve||Ce!==ge||re!==Ye)&&(i.stencilOp(ve,ge,Ye),pe=ve,Ce=ge,re=Ye)},setLocked:function(ve){U=ve},setClear:function(ve){je!==ve&&(i.clearStencil(ve),je=ve)},reset:function(){U=!1,Q=null,H=null,Y=null,ae=null,pe=null,Ce=null,re=null,je=null}}}let s=new t,r=new n,o=new a,c={},l=new WeakMap,h={},f={},d={},u=new WeakMap,v=[],y=null,b=!1,g=null,m=null,_=null,x=null,w=null,M=null,p=null,S=new ht(0,0,0),T=0,R=!1,P=null,D=null,C=null,I=null,F=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),L=!1,G=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(V)[1]),L=G>=1):V.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),L=G>=2);let K=null,ce={},oe=i.getParameter(i.SCISSOR_BOX),Se=i.getParameter(i.VIEWPORT),W=new ot().fromArray(oe),se=new ot().fromArray(Se);function he(U,Q,H,Y){let ae=new Uint8Array(4),pe=i.createTexture();i.bindTexture(U,pe),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ce=0;Ce<H;Ce++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(Q,0,i.RGBA,1,1,Y,0,i.RGBA,i.UNSIGNED_BYTE,ae):i.texImage2D(Q+Ce,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ae);return pe}let ue={};ue[i.TEXTURE_2D]=he(i.TEXTURE_2D,i.TEXTURE_2D,1),ue[i.TEXTURE_CUBE_MAP]=he(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[i.TEXTURE_2D_ARRAY]=he(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ue[i.TEXTURE_3D]=he(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ie(i.DEPTH_TEST),r.setFunc(Ta),tt(!1),Ut(Uc),ie(i.CULL_FACE),ut(ia);function ie(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function be(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function Oe(U,Q){return U===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===Q&&d[i.READ_FRAMEBUFFER]===Q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Q),d[i.DRAW_FRAMEBUFFER]=Q,d[i.READ_FRAMEBUFFER]=Q,!0):d[U]===Q?!1:(i.bindFramebuffer(U,Q),d[U]=Q,!0)}function we(U){return U===i.FRAMEBUFFER&&(U=i.DRAW_FRAMEBUFFER),d[U]||null}function Te(U,Q){let H=v,Y=!1;if(U){H=u.get(Q),H===void 0&&(H=[],u.set(Q,H));let ae=U.textures;if(H.length!==ae.length||H[0]!==i.COLOR_ATTACHMENT0){for(let pe=0,Ce=ae.length;pe<Ce;pe++)H[pe]=i.COLOR_ATTACHMENT0+pe;H.length=ae.length,Y=!0}}else H[0]!==i.BACK&&(H[0]=i.BACK,Y=!0);Y&&i.drawBuffers(H)}function _e(U){return y!==U?(i.useProgram(U),y=U,!0):!1}let Xe={[kn]:i.FUNC_ADD,[Rh]:i.FUNC_SUBTRACT,[Ch]:i.FUNC_REVERSE_SUBTRACT};Xe[Ih]=i.MIN,Xe[Ph]=i.MAX;let _t={[Nh]:i.ZERO,[aa]:i.ONE,[Dh]:i.SRC_COLOR,[zc]:i.SRC_ALPHA,[Bh]:i.SRC_ALPHA_SATURATE,[kh]:i.DST_COLOR,[Lh]:i.DST_ALPHA,[Fh]:i.ONE_MINUS_SRC_COLOR,[sa]:i.ONE_MINUS_SRC_ALPHA,[Oh]:i.ONE_MINUS_DST_COLOR,[Uh]:i.ONE_MINUS_DST_ALPHA,[zh]:i.CONSTANT_COLOR,[Hh]:i.ONE_MINUS_CONSTANT_COLOR,[Vh]:i.CONSTANT_ALPHA,[Gh]:i.ONE_MINUS_CONSTANT_ALPHA};function ut(U,Q,H,Y,ae,pe,Ce,re,je,ve){if(U===ia){b===!0&&(be(i.BLEND),b=!1);return}if(b===!1&&(ie(i.BLEND),b=!0),U!==Da){if(U!==g||ve!==R){if((m!==kn||w!==kn)&&(i.blendEquation(i.FUNC_ADD),m=kn,w=kn),ve)switch(U){case Na:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case kc:i.blendFunc(i.ONE,i.ONE);break;case Oc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Bc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Be("WebGLState: Invalid blending: ",U);break}else switch(U){case Na:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case kc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Oc:Be("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Bc:Be("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Be("WebGLState: Invalid blending: ",U);break}_=null,x=null,M=null,p=null,S.set(0,0,0),T=0,g=U,R=ve}return}ae=ae||Q,pe=pe||H,Ce=Ce||Y,(Q!==m||ae!==w)&&(i.blendEquationSeparate(Xe[Q],Xe[ae]),m=Q,w=ae),(H!==_||Y!==x||pe!==M||Ce!==p)&&(i.blendFuncSeparate(_t[H],_t[Y],_t[pe],_t[Ce]),_=H,x=Y,M=pe,p=Ce),(re.equals(S)===!1||je!==T)&&(i.blendColor(re.r,re.g,re.b,je),S.copy(re),T=je),g=U,R=!1}function Ot(U,Q){U.side===Pt?be(i.CULL_FACE):ie(i.CULL_FACE);let H=U.side===Jt;Q&&(H=!H),tt(H),U.blending===Na&&U.transparent===!1?ut(ia):ut(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),r.setFunc(U.depthFunc),r.setTest(U.depthTest),r.setMask(U.depthWrite),s.setMask(U.colorWrite);let Y=U.stencilWrite;o.setTest(Y),Y&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Mt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?ie(i.SAMPLE_ALPHA_TO_COVERAGE):be(i.SAMPLE_ALPHA_TO_COVERAGE)}function tt(U){P!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),P=U)}function Ut(U){U!==Eh?(ie(i.CULL_FACE),U!==D&&(U===Uc?i.cullFace(i.BACK):U===Ah?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):be(i.CULL_FACE),D=U}function $e(U){U!==C&&(L&&i.lineWidth(U),C=U)}function Mt(U,Q,H){U?(ie(i.POLYGON_OFFSET_FILL),(I!==Q||F!==H)&&(I=Q,F=H,r.getReversed()&&(Q=-Q,H=-H),i.polygonOffset(Q,H))):be(i.POLYGON_OFFSET_FILL)}function Rt(U){U?ie(i.SCISSOR_TEST):be(i.SCISSOR_TEST)}function St(U){U===void 0&&(U=i.TEXTURE0+k-1),K!==U&&(i.activeTexture(U),K=U)}function B(U,Q,H){H===void 0&&(K===null?H=i.TEXTURE0+k-1:H=K);let Y=ce[H];Y===void 0&&(Y={type:void 0,texture:void 0},ce[H]=Y),(Y.type!==U||Y.texture!==Q)&&(K!==H&&(i.activeTexture(H),K=H),i.bindTexture(U,Q||ue[U]),Y.type=U,Y.texture=Q)}function Nt(){let U=ce[K];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function vt(){try{i.compressedTexImage2D(...arguments)}catch(U){Be("WebGLState:",U)}}function rt(){try{i.compressedTexImage3D(...arguments)}catch(U){Be("WebGLState:",U)}}function me(){try{i.texSubImage2D(...arguments)}catch(U){Be("WebGLState:",U)}}function mt(){try{i.texSubImage3D(...arguments)}catch(U){Be("WebGLState:",U)}}function De(){try{i.compressedTexSubImage2D(...arguments)}catch(U){Be("WebGLState:",U)}}function Fe(){try{i.compressedTexSubImage3D(...arguments)}catch(U){Be("WebGLState:",U)}}function N(){try{i.texStorage2D(...arguments)}catch(U){Be("WebGLState:",U)}}function E(){try{i.texStorage3D(...arguments)}catch(U){Be("WebGLState:",U)}}function j(){try{i.texImage2D(...arguments)}catch(U){Be("WebGLState:",U)}}function le(){try{i.texImage3D(...arguments)}catch(U){Be("WebGLState:",U)}}function ee(U){return f[U]!==void 0?f[U]:i.getParameter(U)}function te(U,Q){f[U]!==Q&&(i.pixelStorei(U,Q),f[U]=Q)}function de(U){W.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),W.copy(U))}function Z(U){se.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),se.copy(U))}function $(U,Q){let H=l.get(Q);H===void 0&&(H=new WeakMap,l.set(Q,H));let Y=H.get(U);Y===void 0&&(Y=i.getUniformBlockIndex(Q,U.name),i.uniformBlockBinding(Q,Y,Y),H.set(U,Y))}function fe(U,Q,H){let ae=l.get(Q).get(U);c[ae]!==H&&(i.bindBufferBase(i.UNIFORM_BUFFER,ae,H),c[ae]=H)}function Ee(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},K=null,ce={},d={},c={},u=new WeakMap,v=[],y=null,b=!1,g=null,m=null,_=null,x=null,w=null,M=null,p=null,S=new ht(0,0,0),T=0,R=!1,P=null,D=null,C=null,I=null,F=null,W.set(0,0,i.canvas.width,i.canvas.height),se.set(0,0,i.canvas.width,i.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:ie,disable:be,bindFramebuffer:Oe,getBoundFramebuffer:we,drawBuffers:Te,useProgram:_e,setBlending:ut,setMaterial:Ot,setFlipSided:tt,setCullFace:Ut,setLineWidth:$e,setPolygonOffset:Mt,setScissorTest:Rt,activeTexture:St,bindTexture:B,unbindTexture:Nt,compressedTexImage2D:vt,compressedTexImage3D:rt,texImage2D:j,texImage3D:le,pixelStorei:te,getParameter:ee,updateUBOMapping:$,uniformBlockBinding:fe,texStorage2D:N,texStorage3D:E,texSubImage2D:me,texSubImage3D:mt,compressedTexSubImage2D:De,compressedTexSubImage3D:Fe,scissor:de,viewport:Z,reset:Ee}}function cb(i,e,t,n,a,s,r){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Re,h=new WeakMap,f=new Set,d,u=new WeakMap,v=new Set,y=new FinalizationRegistry(N=>v.delete(N)),b=!1;try{b=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(N,E){return b?new OffscreenCanvas(N,E):ts("canvas")}function m(N,E,j){let le=1,ee=Fe(N);if((ee.width>j||ee.height>j)&&(le=j/Math.max(ee.width,ee.height)),le<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let te=Math.floor(le*ee.width),de=Math.floor(le*ee.height);d===void 0&&(d=g(te,de));let Z=E?g(te,de):d;return Z.width=te,Z.height=de,Z.getContext("2d").drawImage(N,0,0,te,de),ze("WebGLRenderer: Texture has been resized from ("+ee.width+"x"+ee.height+") to ("+te+"x"+de+")."),Z}else return"data"in N&&ze("WebGLRenderer: Image in DataTexture is too big ("+ee.width+"x"+ee.height+")."),N;return N}function _(N){return N.type===un&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:N.generateMipmaps}function x(N){i.generateMipmap(N)}function w(N){return N.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?i.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(N,E,j,le,ee,te=!1){if(N!==null){if(i[N]!==void 0)return i[N];ze("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let de;le&&(de=e.get("EXT_texture_norm16"),de||ze("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=E;if(E===i.RED&&(j===i.FLOAT&&(Z=i.R32F),j===i.HALF_FLOAT&&(Z=i.R16F),j===i.UNSIGNED_BYTE&&(Z=i.R8),j===i.UNSIGNED_SHORT&&de&&(Z=de.R16_EXT),j===i.SHORT&&de&&(Z=de.R16_SNORM_EXT)),E===i.RED_INTEGER&&(j===i.UNSIGNED_BYTE&&(Z=i.R8UI),j===i.UNSIGNED_SHORT&&(Z=i.R16UI),j===i.UNSIGNED_INT&&(Z=i.R32UI),j===i.BYTE&&(Z=i.R8I),j===i.SHORT&&(Z=i.R16I),j===i.INT&&(Z=i.R32I)),E===i.RG&&(j===i.FLOAT&&(Z=i.RG32F),j===i.HALF_FLOAT&&(Z=i.RG16F),j===i.UNSIGNED_BYTE&&(Z=i.RG8),j===i.UNSIGNED_SHORT&&de&&(Z=de.RG16_EXT),j===i.SHORT&&de&&(Z=de.RG16_SNORM_EXT)),E===i.RG_INTEGER&&(j===i.UNSIGNED_BYTE&&(Z=i.RG8UI),j===i.UNSIGNED_SHORT&&(Z=i.RG16UI),j===i.UNSIGNED_INT&&(Z=i.RG32UI),j===i.BYTE&&(Z=i.RG8I),j===i.SHORT&&(Z=i.RG16I),j===i.INT&&(Z=i.RG32I)),E===i.RGB_INTEGER&&(j===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),j===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),j===i.UNSIGNED_INT&&(Z=i.RGB32UI),j===i.BYTE&&(Z=i.RGB8I),j===i.SHORT&&(Z=i.RGB16I),j===i.INT&&(Z=i.RGB32I)),E===i.RGBA_INTEGER&&(j===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),j===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),j===i.UNSIGNED_INT&&(Z=i.RGBA32UI),j===i.BYTE&&(Z=i.RGBA8I),j===i.SHORT&&(Z=i.RGBA16I),j===i.INT&&(Z=i.RGBA32I)),E===i.RGB&&(j===i.UNSIGNED_SHORT&&de&&(Z=de.RGB16_EXT),j===i.SHORT&&de&&(Z=de.RGB16_SNORM_EXT),j===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),j===i.UNSIGNED_INT_10F_11F_11F_REV&&(Z=i.R11F_G11F_B10F)),E===i.RGBA){let $=te?$a:it.getTransfer(ee);j===i.FLOAT&&(Z=i.RGBA32F),j===i.HALF_FLOAT&&(Z=i.RGBA16F),j===i.UNSIGNED_BYTE&&(Z=$===gt?i.SRGB8_ALPHA8:i.RGBA8),j===i.UNSIGNED_SHORT&&de&&(Z=de.RGBA16_EXT),j===i.SHORT&&de&&(Z=de.RGBA16_SNORM_EXT),j===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),j===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function p(N,E){let j;return N?E===null||E===cn||E===ra?j=i.DEPTH24_STENCIL8:E===un?j=i.DEPTH32F_STENCIL8:E===Fa&&(j=i.DEPTH24_STENCIL8,ze("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===cn||E===ra?j=i.DEPTH_COMPONENT24:E===un?j=i.DEPTH_COMPONENT32F:E===Fa&&(j=i.DEPTH_COMPONENT16),j}function S(N,E){return _(N)===!0||N.isFramebufferTexture&&N.minFilter!==lt&&N.minFilter!==xt?Math.log2(Math.max(E.width,E.height))+1:N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?E.mipmaps.length:1}function T(N){let E=new WeakRef(N);n.get(N).__ref=E,v.add(E),y.register(N,E,E)}function R(N){let E=n.get(N).__ref;E!==void 0&&(v.delete(E),y.unregister(E))}function P(N){C(N.target)}function D(N){I(N.target)}function C(N){N.removeEventListener("dispose",P),R(N),k(N),N.isVideoTexture&&h.delete(N),N.isHTMLTexture&&f.delete(N)}function I(N){N.removeEventListener("dispose",D),R(N),G(N)}function F(){for(let N of v){let E=N.deref();E!==void 0&&(E.isRenderTarget===!0?I(E):C(E))}v.clear(),f.clear()}function k(N){let E=n.get(N);if(E.__webglInit===void 0)return;let j=N.source,le=u.get(j);if(le){let ee=le[E.__cacheKey];ee.usedTimes--,ee.usedTimes===0&&L(N),Object.keys(le).length===0&&u.delete(j)}n.remove(N)}function L(N){let E=n.get(N);i.deleteTexture(E.__webglTexture);let j=N.source,le=u.get(j);delete le[E.__cacheKey],r.memory.textures--}function G(N){let E=n.get(N);E.__depthDisposeCallback&&E.__depthDisposeCallback();let j=N.depthTexture;if(j&&j.renderTarget===N&&C(j),N.isWebGLCubeRenderTarget)for(let ee=0;ee<6;ee++){if(Array.isArray(E.__webglFramebuffer[ee]))for(let te=0;te<E.__webglFramebuffer[ee].length;te++)i.deleteFramebuffer(E.__webglFramebuffer[ee][te]);else i.deleteFramebuffer(E.__webglFramebuffer[ee]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[ee])}else{if(Array.isArray(E.__webglFramebuffer))for(let ee=0;ee<E.__webglFramebuffer.length;ee++)i.deleteFramebuffer(E.__webglFramebuffer[ee]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let ee=0;ee<E.__webglColorRenderbuffer.length;ee++)E.__webglColorRenderbuffer[ee]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[ee]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let le=N.textures;for(let ee=0,te=le.length;ee<te;ee++){let de=n.get(le[ee]);de.__webglTexture&&(i.deleteTexture(de.__webglTexture),r.memory.textures--),n.remove(le[ee])}n.remove(N)}let V=0;function K(){V=0}function ce(){return V}function oe(N){V=N}function Se(){let N=V;return N>=a.maxTextures&&ze("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+a.maxTextures),V+=1,N}function W(N){let E=[];return E.push(N.wrapS),E.push(N.wrapT),E.push(N.wrapR||0),E.push(N.magFilter),E.push(N.minFilter),E.push(N.anisotropy),E.push(N.internalFormat),E.push(N.format),E.push(N.type),E.push(N.generateMipmaps),E.push(N.mipmapsAutoUpdate),E.push(N.premultiplyAlpha),E.push(N.flipY),E.push(N.unpackAlignment),E.push(N.colorSpace),E.join()}function se(N,E){let j=n.get(N);if(N.isVideoTexture&&mt(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&j.__version!==N.version){let le=N.image;if(le===null)ze("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)ze("WebGLRenderer: Texture marked for update but image is incomplete");else{ut(j,N,E);return}}else N.isExternalTexture&&(j.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,j.__webglTexture,i.TEXTURE0+E)}function he(N,E){let j=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&j.__version!==N.version){ut(j,N,E);return}else N.isExternalTexture&&(j.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,j.__webglTexture,i.TEXTURE0+E)}function ue(N,E){let j=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&j.__version!==N.version){ut(j,N,E);return}t.bindTexture(i.TEXTURE_3D,j.__webglTexture,i.TEXTURE0+E)}function ie(N,E){let j=n.get(N);if(N.version>0&&j.__version!==N.version){Ot(j,N,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture,i.TEXTURE0+E)}let be={[Ki]:i.REPEAT,[qn]:i.CLAMP_TO_EDGE,[xr]:i.MIRRORED_REPEAT},Oe={[lt]:i.NEAREST,[jr]:i.NEAREST_MIPMAP_NEAREST,[Yc]:i.NEAREST_MIPMAP_LINEAR,[xt]:i.LINEAR,[qh]:i.LINEAR_MIPMAP_NEAREST,[On]:i.LINEAR_MIPMAP_LINEAR},we={[Yh]:i.NEVER,[sl]:i.ALWAYS,[Zh]:i.LESS,[Ms]:i.LEQUAL,[Qh]:i.EQUAL,[al]:i.GEQUAL,[$h]:i.GREATER,[ed]:i.NOTEQUAL};function Te(N,E){let j=E.magFilter,le=E.minFilter;if(E.type===un&&E.format!==Kn&&E.format!==Qn&&e.has("OES_texture_float_linear")===!1&&((j!==lt||le!==lt&&le!==jr)&&Xn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),j=lt,le=le!==lt&&le!==xt&&E.mipmaps.length>0?jr:lt),i.texParameteri(N,i.TEXTURE_WRAP_S,be[E.wrapS]),i.texParameteri(N,i.TEXTURE_WRAP_T,be[E.wrapT]),(N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY)&&i.texParameteri(N,i.TEXTURE_WRAP_R,be[E.wrapR]),i.texParameteri(N,i.TEXTURE_MAG_FILTER,Oe[j]),i.texParameteri(N,i.TEXTURE_MIN_FILTER,Oe[le]),E.compareFunction&&(i.texParameteri(N,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(N,i.TEXTURE_COMPARE_FUNC,we[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===lt||E.minFilter!==Yc&&E.minFilter!==On||E.type===un&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let ee=e.get("EXT_texture_filter_anisotropic");i.texParameterf(N,ee.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,a.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function _e(N,E){let j=!1;N.__webglInit===void 0&&(N.__webglInit=!0,E.addEventListener("dispose",P),T(E));let le=E.source,ee=u.get(le);ee===void 0&&(ee={},u.set(le,ee));let te=W(E);if(te!==N.__cacheKey){ee[te]===void 0&&(ee[te]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,j=!0),ee[te].usedTimes++;let de=ee[N.__cacheKey];de!==void 0&&(ee[N.__cacheKey].usedTimes--,de.usedTimes===0&&L(E)),N.__cacheKey=te,N.__webglTexture=ee[te].texture}return j}function Xe(N,E,j){return Math.floor(Math.floor(N/j)/E)}function _t(N,E,j,le){let te=N.updateRanges;if(te.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,j,le,E.data);else{te.sort((Ee,U)=>Ee.start-U.start);let de=0;for(let Ee=1;Ee<te.length;Ee++){let U=te[de],Q=te[Ee],H=U.start+U.count,Y=Xe(Q.start,E.width,4),ae=Xe(U.start,E.width,4);Q.start<=H+1&&Y===ae&&Xe(Q.start+Q.count-1,E.width,4)===Y?U.count=Math.max(U.count,Q.start+Q.count-U.start):(++de,te[de]=Q)}te.length=de+1;let Z=t.getParameter(i.UNPACK_ROW_LENGTH),$=t.getParameter(i.UNPACK_SKIP_PIXELS),fe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let Ee=0,U=te.length;Ee<U;Ee++){let Q=te[Ee],H=Math.floor(Q.start/4),Y=Math.ceil(Q.count/4),ae=H%E.width,pe=Math.floor(H/E.width),Ce=Y,re=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,ae),t.pixelStorei(i.UNPACK_SKIP_ROWS,pe),t.texSubImage2D(i.TEXTURE_2D,0,ae,pe,Ce,re,j,le,E.data)}N.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Z),t.pixelStorei(i.UNPACK_SKIP_PIXELS,$),t.pixelStorei(i.UNPACK_SKIP_ROWS,fe)}}function ut(N,E,j){let le=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(le=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(le=i.TEXTURE_3D);let ee=_e(N,E),te=E.source;t.bindTexture(le,N.__webglTexture,i.TEXTURE0+j);let de=n.get(te);if(te.version!==de.__version||ee===!0){if(t.activeTexture(i.TEXTURE0+j),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let re=it.getPrimaries(it.workingColorSpace),je=E.colorSpace===mi?null:it.getPrimaries(E.colorSpace),ve=E.colorSpace===mi||re===je?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ve)}t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let $=m(E.image,!1,a.maxTextureSize);$=De(E,$);let fe=s.convert(E.format,E.colorSpace),Ee=s.convert(E.type),U=M(E.internalFormat,fe,Ee,E.normalized,E.colorSpace,E.isVideoTexture);Te(le,E);let Q,H=E.mipmaps,Y=E.isVideoTexture!==!0,ae=de.__version===void 0||ee===!0,pe=te.dataReady,Ce=S(E,$);if(E.isDepthTexture)U=p(E.format===Qn,E.type),ae&&(Y?t.texStorage2D(i.TEXTURE_2D,1,U,$.width,$.height):t.texImage2D(i.TEXTURE_2D,0,U,$.width,$.height,0,fe,Ee,null));else if(E.isDataTexture)if(H.length>0){Y&&ae&&t.texStorage2D(i.TEXTURE_2D,Ce,U,H[0].width,H[0].height);for(let re=0,je=H.length;re<je;re++)Q=H[re],Y?pe&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,Q.width,Q.height,fe,Ee,Q.data):t.texImage2D(i.TEXTURE_2D,re,U,Q.width,Q.height,0,fe,Ee,Q.data);E.generateMipmaps=!1}else Y?(ae&&t.texStorage2D(i.TEXTURE_2D,Ce,U,$.width,$.height),pe&&_t(E,$,fe,Ee)):t.texImage2D(i.TEXTURE_2D,0,U,$.width,$.height,0,fe,Ee,$.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){Y&&ae&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,U,H[0].width,H[0].height,$.depth);for(let re=0,je=H.length;re<je;re++)if(Q=H[re],E.format!==Wt)if(fe!==null)if(Y){if(pe)if(E.layerUpdates.size>0){let ve=fl(Q.width,Q.height,E.format,E.type);for(let ge of E.layerUpdates){let Ye=Q.data.subarray(ge*ve/Q.data.BYTES_PER_ELEMENT,(ge+1)*ve/Q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,ge,Q.width,Q.height,1,fe,Ye)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,0,Q.width,Q.height,$.depth,fe,Q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,re,U,Q.width,Q.height,$.depth,0,Q.data,0,0);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Y?pe&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,re,0,0,0,Q.width,Q.height,$.depth,fe,Ee,Q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,re,U,Q.width,Q.height,$.depth,0,fe,Ee,Q.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{Y&&ae&&t.texStorage2D(i.TEXTURE_2D,Ce,U,H[0].width,H[0].height);for(let re=0,je=H.length;re<je;re++)Q=H[re],E.format!==Wt?fe!==null?Y?pe&&t.compressedTexSubImage2D(i.TEXTURE_2D,re,0,0,Q.width,Q.height,fe,Q.data):t.compressedTexImage2D(i.TEXTURE_2D,re,U,Q.width,Q.height,0,Q.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Y?pe&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,Q.width,Q.height,fe,Ee,Q.data):t.texImage2D(i.TEXTURE_2D,re,U,Q.width,Q.height,0,fe,Ee,Q.data)}else if(E.isDataArrayTexture)if(Y){if(ae&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ce,U,$.width,$.height,$.depth),pe)if(E.layerUpdates.size>0){let re=fl($.width,$.height,E.format,E.type);for(let je of E.layerUpdates){let ve=$.data.subarray(je*re/$.data.BYTES_PER_ELEMENT,(je+1)*re/$.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,je,$.width,$.height,1,fe,Ee,ve)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,fe,Ee,$.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,U,$.width,$.height,$.depth,0,fe,Ee,$.data);else if(E.isData3DTexture)Y?(ae&&t.texStorage3D(i.TEXTURE_3D,Ce,U,$.width,$.height,$.depth),pe&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,fe,Ee,$.data)):t.texImage3D(i.TEXTURE_3D,0,U,$.width,$.height,$.depth,0,fe,Ee,$.data);else if(E.isFramebufferTexture){if(ae)if(Y)t.texStorage2D(i.TEXTURE_2D,Ce,U,$.width,$.height);else{let re=$.width,je=$.height;for(let ve=0;ve<Ce;ve++)t.texImage2D(i.TEXTURE_2D,ve,U,re,je,0,fe,Ee,null),re>>=1,je>>=1}}else if(E.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let re=i.canvas;if(re.getAttribute("content")!=="drawable"&&re.setAttribute("content","drawable"),$.hasAttribute("drawable")||$.setAttribute("drawable",""),$.parentNode!==re){re.appendChild($),f.add(E),re.onpaint=Ye=>{let Bt=Ye.changedElements;for(let Pn of f)Bt.includes(Pn.image)&&(Pn.needsUpdate=!0)},re.requestPaint();return}let je;try{je=re.getElementImageDefaultSize($)}catch(Ye){if(Ye.name!=="InvalidStateError")throw Ye;re.requestPaint();return}let ve=Math.ceil(je.width),ge=Math.ceil(je.height);if(ve===0||ge===0)return;(ae||N.__width!==ve||N.__height!==ge)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,ve,ge,0,i.RGBA,i.UNSIGNED_BYTE,null),N.__width=ve,N.__height=ge),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,$,{width:ve,height:ge}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(H.length>0){if(Y&&ae){let re=Fe(H[0]);t.texStorage2D(i.TEXTURE_2D,Ce,U,re.width,re.height)}for(let re=0,je=H.length;re<je;re++)Q=H[re],Y?pe&&t.texSubImage2D(i.TEXTURE_2D,re,0,0,fe,Ee,Q):t.texImage2D(i.TEXTURE_2D,re,U,fe,Ee,Q);E.generateMipmaps=!1}else if(Y){if(ae){let re=Fe($);t.texStorage2D(i.TEXTURE_2D,Ce,U,re.width,re.height)}pe&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,fe,Ee,$)}else t.texImage2D(i.TEXTURE_2D,0,U,fe,Ee,$);_(E)&&E.mipmapsAutoUpdate===!0&&x(le),de.__version=te.version,E.onUpdate&&E.onUpdate(E)}N.__version=E.version}function Ot(N,E,j){if(E.image.length!==6)return;let le=_e(N,E),ee=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+j);let te=n.get(ee);if(ee.version!==te.__version||le===!0){t.activeTexture(i.TEXTURE0+j);let de=it.getPrimaries(it.workingColorSpace),Z=E.colorSpace===mi?null:it.getPrimaries(E.colorSpace),$=E.colorSpace===mi||de===Z?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,$);let fe=E.isCompressedTexture||E.image[0].isCompressedTexture,Ee=E.image[0]&&E.image[0].isDataTexture,U=[];for(let ge=0;ge<6;ge++)!fe&&!Ee?U[ge]=m(E.image[ge],!0,a.maxCubemapSize):U[ge]=Ee?E.image[ge].image:E.image[ge],U[ge]=De(E,U[ge]);let Q=U[0],H=s.convert(E.format,E.colorSpace),Y=s.convert(E.type),ae=M(E.internalFormat,H,Y,E.normalized,E.colorSpace),pe=E.isVideoTexture!==!0,Ce=te.__version===void 0||le===!0,re=ee.dataReady,je=S(E,Q);Te(i.TEXTURE_CUBE_MAP,E);let ve;if(E.isDepthTexture){if(ae=p(E.format===Qn,E.type),Ce)if(pe)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,ae,Q.width,Q.height);else for(let ge=0;ge<6;ge++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,ae,Q.width,Q.height,0,H,Y,null)}else if(fe){pe&&Ce&&t.texStorage2D(i.TEXTURE_CUBE_MAP,je,ae,Q.width,Q.height);for(let ge=0;ge<6;ge++){ve=U[ge].mipmaps;for(let Ye=0;Ye<ve.length;Ye++){let Bt=ve[Ye];E.format!==Wt?H!==null?pe?re&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,0,0,Bt.width,Bt.height,H,Bt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,ae,Bt.width,Bt.height,0,Bt.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):pe?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,0,0,Bt.width,Bt.height,H,Y,Bt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye,ae,Bt.width,Bt.height,0,H,Y,Bt.data)}}}else{if(ve=E.mipmaps,pe&&Ce){ve.length>0&&je++;let ge=Fe(U[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,je,ae,ge.width,ge.height)}for(let ge=0;ge<6;ge++)if(Ee){pe?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,U[ge].width,U[ge].height,H,Y,U[ge].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,ae,U[ge].width,U[ge].height,0,H,Y,U[ge].data);for(let Ye=0;Ye<ve.length;Ye++){let Pn=ve[Ye].image[ge].image;pe?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,0,0,Pn.width,Pn.height,H,Y,Pn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,ae,Pn.width,Pn.height,0,H,Y,Pn.data)}}else{pe?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,H,Y,U[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,ae,H,Y,U[ge]);for(let Ye=0;Ye<ve.length;Ye++){let Bt=ve[Ye];pe?re&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,0,0,H,Y,Bt.image[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ye+1,ae,H,Y,Bt.image[ge])}}}_(E)&&E.mipmapsAutoUpdate===!0&&x(i.TEXTURE_CUBE_MAP),te.__version=ee.version,E.onUpdate&&E.onUpdate(E)}N.__version=E.version}function tt(N,E,j,le,ee,te){let de=s.convert(j.format,j.colorSpace),Z=s.convert(j.type),$=M(j.internalFormat,de,Z,j.normalized,j.colorSpace),fe=n.get(E),Ee=n.get(j);if(Ee.__renderTarget=E,!fe.__hasExternalTextures){let U=Math.max(1,E.width>>te),Q=Math.max(1,E.height>>te);ee===i.TEXTURE_3D||ee===i.TEXTURE_2D_ARRAY?t.texImage3D(ee,te,$,U,Q,E.depth,0,de,Z,null):t.texImage2D(ee,te,$,U,Q,0,de,Z,null)}t.bindFramebuffer(i.FRAMEBUFFER,N),me(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,ee,Ee.__webglTexture,0,rt(E)):(ee===i.TEXTURE_2D||ee>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ee<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,le,ee,Ee.__webglTexture,te),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ut(N,E,j){if(i.bindRenderbuffer(i.RENDERBUFFER,N),E.depthBuffer){let le=E.depthTexture,ee=le&&le.isDepthTexture?le.type:null,te=p(E.stencilBuffer,ee),de=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;me(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt(E),te,E.width,E.height):j?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt(E),te,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,te,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,N)}else{let le=E.textures;for(let ee=0;ee<le.length;ee++){let te=le[ee],de=s.convert(te.format,te.colorSpace),Z=s.convert(te.type),$=M(te.internalFormat,de,Z,te.normalized,te.colorSpace);me(E)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt(E),$,E.width,E.height):j?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt(E),$,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,$,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function $e(N,E,j){let le=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,N),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ee=n.get(E.depthTexture);ee.__renderTarget=E;let te=le?E.depthTexture.image[0]:E.depthTexture.image;(!ee.__webglTexture||te.width!==E.width||te.height!==E.height)&&(te.width=E.width,te.height=E.height,E.depthTexture.needsUpdate=!0),le?ie(E.depthTexture,0):se(E.depthTexture,0);let de=ee.__webglTexture,Z=rt(E),$=le?i.TEXTURE_CUBE_MAP_POSITIVE_X+j:i.TEXTURE_2D,fe=E.depthTexture.format===Qn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===Kn)me(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,$,de,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,fe,$,de,0);else if(E.depthTexture.format===Qn)me(E)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,$,de,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,fe,$,de,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Mt(N){let E=n.get(N),j=N.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==N.depthTexture){let le=N.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),le){let ee=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,le.removeEventListener("dispose",ee)};le.addEventListener("dispose",ee),E.__depthDisposeCallback=ee}E.__boundDepthTexture=le}if(N.depthTexture&&!E.__autoAllocateDepthBuffer)if(j)for(let le=0;le<6;le++)$e(E.__webglFramebuffer[le],N,le);else N.texture.mipmaps.length>0?$e(E.__webglFramebuffer[0],N,0):$e(E.__webglFramebuffer,N,0);else if(j){E.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[le]),E.__webglDepthbuffer[le]===void 0)E.__webglDepthbuffer[le]=i.createRenderbuffer(),Ut(E.__webglDepthbuffer[le],N,!1);else{let ee=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=E.__webglDepthbuffer[le];i.bindRenderbuffer(i.RENDERBUFFER,te),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,te)}}else if(N.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),Ut(E.__webglDepthbuffer,N,!1);else{let ee=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,te),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,te)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Rt(N,E,j){let le=n.get(N);E!==void 0&&tt(le.__webglFramebuffer,N,N.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),j!==void 0&&Mt(N)}function St(N){let E=N.texture,j=n.get(N),le=n.get(E);N.addEventListener("dispose",D),T(N);let ee=N.textures,te=N.isWebGLCubeRenderTarget===!0,de=ee.length>1;if(de||(le.__webglTexture===void 0&&(le.__webglTexture=i.createTexture()),le.__version=E.version,r.memory.textures++),te){j.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(E.mipmaps.length>0){j.__webglFramebuffer[Z]=[];for(let $=0;$<E.mipmaps.length;$++)j.__webglFramebuffer[Z][$]=i.createFramebuffer()}else j.__webglFramebuffer[Z]=i.createFramebuffer()}else{if(E.mipmaps.length>0){j.__webglFramebuffer=[];for(let Z=0;Z<E.mipmaps.length;Z++)j.__webglFramebuffer[Z]=i.createFramebuffer()}else j.__webglFramebuffer=i.createFramebuffer();if(de)for(let Z=0,$=ee.length;Z<$;Z++){let fe=n.get(ee[Z]);fe.__webglTexture===void 0&&(fe.__webglTexture=i.createTexture(),r.memory.textures++)}if(N.samples>0&&me(N)===!1){j.__webglMultisampledFramebuffer=i.createFramebuffer(),j.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,j.__webglMultisampledFramebuffer);for(let Z=0;Z<ee.length;Z++){let $=ee[Z];j.__webglColorRenderbuffer[Z]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,j.__webglColorRenderbuffer[Z]);let fe=s.convert($.format,$.colorSpace),Ee=s.convert($.type),U=M($.internalFormat,fe,Ee,$.normalized,$.colorSpace,N.isXRRenderTarget===!0),Q=rt(N);i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,U,N.width,N.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,j.__webglColorRenderbuffer[Z])}i.bindRenderbuffer(i.RENDERBUFFER,null),N.depthBuffer&&(j.__webglDepthRenderbuffer=i.createRenderbuffer(),Ut(j.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(te){t.bindTexture(i.TEXTURE_CUBE_MAP,le.__webglTexture),Te(i.TEXTURE_CUBE_MAP,E);for(let Z=0;Z<6;Z++)if(E.mipmaps.length>0)for(let $=0;$<E.mipmaps.length;$++)tt(j.__webglFramebuffer[Z][$],N,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,$);else tt(j.__webglFramebuffer[Z],N,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);_(E)?x(i.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(de){for(let Z=0,$=ee.length;Z<$;Z++){let fe=ee[Z],Ee=n.get(fe),U=i.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(U=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(U,Ee.__webglTexture),Te(U,fe),tt(j.__webglFramebuffer,N,fe,i.COLOR_ATTACHMENT0+Z,U,0),_(fe)&&x(U)}t.unbindTexture()}else{let Z=i.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Z=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Z,le.__webglTexture),Te(Z,E),E.mipmaps.length>0)for(let $=0;$<E.mipmaps.length;$++)tt(j.__webglFramebuffer[$],N,E,i.COLOR_ATTACHMENT0,Z,$);else tt(j.__webglFramebuffer,N,E,i.COLOR_ATTACHMENT0,Z,0);_(E)?x(Z):E.mipmaps.length>0&&i.texParameteri(Z,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}N.depthBuffer&&Mt(N)}function B(N){let E=N.textures;for(let j=0,le=E.length;j<le;j++){let ee=E[j];if(_(ee)&&ee.mipmapsAutoUpdate===!0){let te=w(N),de=n.get(ee).__webglTexture;t.bindTexture(te,de),x(te),t.unbindTexture()}}}let Nt=[];function vt(N){if(N.samples>0){if(me(N)===!1){let E=N.textures,j=N.width,le=N.height,ee=i.COLOR_BUFFER_BIT,te=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=n.get(N),Z=E.length>1;if(Z)for(let fe=0;fe<E.length;fe++)t.bindFramebuffer(i.FRAMEBUFFER,de.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,de.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,de.__webglMultisampledFramebuffer),N.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,de.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,de.__webglFramebuffer);for(let fe=0;fe<E.length;fe++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(ee|=i.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(ee|=i.STENCIL_BUFFER_BIT)),Z){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,de.__webglColorRenderbuffer[fe]);let Ee=n.get(E[fe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ee,0)}i.blitFramebuffer(0,0,j,le,0,0,j,le,ee,i.NEAREST),c===!0&&(Nt.length=0,Nt.push(i.COLOR_ATTACHMENT0+fe),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&Nt.push(te),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Nt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Z)for(let fe=0;fe<E.length;fe++){t.bindFramebuffer(i.FRAMEBUFFER,de.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.RENDERBUFFER,de.__webglColorRenderbuffer[fe]);let Ee=n.get(E[fe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,de.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+fe,i.TEXTURE_2D,Ee,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,de.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&c){let E=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function rt(N){return Math.min(a.maxSamples,N.samples)}function me(N){let E=n.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function mt(N){let E=r.render.frame;h.get(N)!==E&&(h.set(N,E),N.update())}function De(N,E){let j=N.colorSpace,le=N.format,ee=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||j!==Ji&&j!==mi&&(it.getTransfer(j)===gt?(le!==Wt||ee!==Yt)&&ze("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Be("WebGLTextures: Unsupported texture color space:",j)),E}function Fe(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(l.width=N.naturalWidth||N.width,l.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(l.width=N.displayWidth,l.height=N.displayHeight):(l.width=N.width,l.height=N.height),l}this.allocateTextureUnit=Se,this.resetTextureUnits=K,this.getTextureUnits=ce,this.setTextureUnits=oe,this.setTexture2D=se,this.setTexture2DArray=he,this.setTexture3D=ue,this.setTextureCube=ie,this.rebindTextures=Rt,this.setupRenderTarget=St,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=vt,this.setupDepthRenderbuffer=Mt,this.setupFrameBufferTexture=tt,this.useMultisampledRTT=me,this.dispose=F}function lb(i,e){function t(n,a=mi){let s,r=it.getTransfer(a);if(n===Yt)return i.UNSIGNED_BYTE;if(n===Xr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Kr)return i.UNSIGNED_SHORT_5_5_5_1;if(n===$c)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===el)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Zc)return i.BYTE;if(n===Qc)return i.SHORT;if(n===Fa)return i.UNSIGNED_SHORT;if(n===qr)return i.INT;if(n===cn)return i.UNSIGNED_INT;if(n===un)return i.FLOAT;if(n===sn)return i.HALF_FLOAT;if(n===tl)return i.ALPHA;if(n===nl)return i.RGB;if(n===Wt)return i.RGBA;if(n===Kn)return i.DEPTH_COMPONENT;if(n===Qn)return i.DEPTH_STENCIL;if(n===oa)return i.RED;if(n===Jr)return i.RED_INTEGER;if(n===Bn)return i.RG;if(n===Yr)return i.RG_INTEGER;if(n===Zr)return i.RGBA_INTEGER;if(n===gs||n===bs||n===vs||n===xs)if(r===gt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===gs)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===bs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===vs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===xs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===gs)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===bs)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===vs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===xs)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Qr||n===$r||n===eo||n===to)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Qr)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===$r)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===eo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===to)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===no||n===io||n===ao||n===so||n===ro||n===ys||n===oo)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===no||n===io)return r===gt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===ao)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===so)return s.COMPRESSED_R11_EAC;if(n===ro)return s.COMPRESSED_SIGNED_R11_EAC;if(n===ys)return s.COMPRESSED_RG11_EAC;if(n===oo)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===co||n===lo||n===ho||n===uo||n===fo||n===po||n===mo||n===go||n===bo||n===vo||n===xo||n===yo||n===_o||n===Mo)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===co)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===lo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ho)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===uo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===fo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===po)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===mo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===go)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===bo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===vo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===xo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===yo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===_o)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Mo)return r===gt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===So||n===wo||n===Eo)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===So)return r===gt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===wo)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Eo)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ao||n===To||n===_s||n===Ro)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===Ao)return s.COMPRESSED_RED_RGTC1_EXT;if(n===To)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===_s)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ro)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ra?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var hb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,db=`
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

}`,Sl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ls(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new At({vertexShader:hb,fragmentShader:db,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ke(new fi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},wl=class extends Jn{constructor(e,t){super();let n=this,a=null,s=1,r=null,o="local-floor",c=1,l=null,h=null,f=null,d=null,u=null,v=null,y=typeof XRWebGLBinding<"u",b=new Sl,g={},m=t.getContextAttributes(),_=null,x=null,w=[],M=[],p=new Re,S=null,T=null,R=new Ht;R.viewport=new ot;let P=new Ht;P.viewport=new ot;let D=[R,P],C=new Wr,I=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let se=w[W];return se===void 0&&(se=new Ia,w[W]=se),se.getTargetRaySpace()},this.getControllerGrip=function(W){let se=w[W];return se===void 0&&(se=new Ia,w[W]=se),se.getGripSpace()},this.getHand=function(W){let se=w[W];return se===void 0&&(se=new Ia,w[W]=se),se.getHandSpace()};function k(W){let se=M.indexOf(W.inputSource);if(se===-1)return;let he=w[se];he!==void 0&&(he.update(W.inputSource,W.frame,l||r),he.dispatchEvent({type:W.type,data:W.inputSource}))}function L(){a.removeEventListener("select",k),a.removeEventListener("selectstart",k),a.removeEventListener("selectend",k),a.removeEventListener("squeeze",k),a.removeEventListener("squeezestart",k),a.removeEventListener("squeezeend",k),a.removeEventListener("end",L),a.removeEventListener("inputsourceschange",G);for(let W=0;W<w.length;W++){let se=M[W];se!==null&&(M[W]=null,w[W].disconnect(se))}I=null,F=null,b.reset();for(let W in g)delete g[W];if(e.setRenderTarget(_),u=null,d=null,f=null,a=null,x=null,Se.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(p.width,p.height,!1),T!==null){let W=T.camera;W.fov=T.fov,W.zoom=T.zoom,W.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){s=W,n.isPresenting===!0&&ze("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,n.isPresenting===!0&&ze("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(W){l=W},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return f===null&&y&&(f=new XRWebGLBinding(a,t)),f},this.getFrame=function(){return v},this.getSession=function(){return a},this.setSession=async function(W){if(a=W,a!==null){if(_=e.getRenderTarget(),a.addEventListener("select",k),a.addEventListener("selectstart",k),a.addEventListener("selectend",k),a.addEventListener("squeeze",k),a.addEventListener("squeezestart",k),a.addEventListener("squeezeend",k),a.addEventListener("end",L),a.addEventListener("inputsourceschange",G),m.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(p),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let he=null,ue=null,ie=null;m.depth&&(ie=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,he=m.stencil?Qn:Kn,ue=m.stencil?ra:cn);let be={colorFormat:t.RGBA8,depthFormat:ie,scaleFactor:s};f=this.getBinding(),d=f.createProjectionLayer(be),a.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new Dt(d.textureWidth,d.textureHeight,{format:Wt,type:Yt,depthTexture:new vn(d.textureWidth,d.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,he),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let he={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};u=new XRWebGLLayer(a,t,he),a.updateRenderState({baseLayer:u}),e.setPixelRatio(1),e.setSize(u.framebufferWidth,u.framebufferHeight,!1),x=new Dt(u.framebufferWidth,u.framebufferHeight,{format:Wt,type:Yt,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await a.requestReferenceSpace(o),Se.setContext(a),Se.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(a!==null)return a.environmentBlendMode},this.getDepthTexture=function(){return b.getDepthTexture()};function G(W){for(let se=0;se<W.removed.length;se++){let he=W.removed[se],ue=M.indexOf(he);ue>=0&&(M[ue]=null,w[ue].disconnect(he))}for(let se=0;se<W.added.length;se++){let he=W.added[se],ue=M.indexOf(he);if(ue===-1){for(let be=0;be<w.length;be++)if(be>=M.length){M.push(he),ue=be;break}else if(M[be]===null){M[be]=he,ue=be;break}if(ue===-1)break}let ie=w[ue];ie&&ie.connect(he)}}function V(W,se){se===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(se.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(a===null)return;let se=W.near,he=W.far;b.texture!==null&&(b.depthNear>0&&(se=b.depthNear),b.depthFar>0&&(he=b.depthFar)),C.near=P.near=R.near=se,C.far=P.far=R.far=he,(I!==C.near||F!==C.far)&&(a.updateRenderState({depthNear:C.near,depthFar:C.far}),I=C.near,F=C.far),C.layers.mask=W.layers.mask|6,R.layers.mask=C.layers.mask&-5,P.layers.mask=C.layers.mask&-3;let ue=W.parent,ie=C.cameras;V(C,ue);for(let be=0;be<ie.length;be++)V(ie[be],ue);C.projectionMatrix.copy(R.projectionMatrix),C.projectionMatrixInverse.copy(R.projectionMatrixInverse),T===null&&W.isPerspectiveCamera&&(T={camera:W,fov:W.fov,zoom:W.zoom}),K(W,C,ue)};function K(W,se,he){he===null?W.matrix.copy(se.matrixWorld):(W.matrix.copy(he.matrixWorld),W.matrix.invert(),W.matrix.multiply(se.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(se.projectionMatrix),W.projectionMatrixInverse.copy(se.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=_r*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(d===null&&u===null))return c},this.setFoveation=function(W){c=W,d!==null&&(d.fixedFoveation=W),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=W)},this.hasDepthSensing=function(){return b.texture!==null},this.getDepthSensingMesh=function(){return b.getMesh(C)},this.getCameraTexture=function(W){return g[W]};let ce=null;function oe(W,se){if(h=se.getViewerPose(l||r),v=se,h!==null){let he=h.views;u!==null&&(e.setRenderTargetFramebuffer(x,u.framebuffer),e.setRenderTarget(x));let ue=!1;he.length!==C.cameras.length&&(C.cameras.length=0,ue=!0);for(let we=0;we<he.length;we++){let Te=he[we],_e=null;if(u!==null)_e=u.getViewport(Te);else{let _t=f.getViewSubImage(d,Te);_e=_t.viewport,we===0&&(e.setRenderTargetTextures(x,_t.colorTexture,_t.depthStencilTexture),e.setRenderTarget(x))}let Xe=D[we];Xe===void 0&&(Xe=new Ht,Xe.layers.enable(we),Xe.viewport=new ot,D[we]=Xe),Xe.matrix.fromArray(Te.transform.matrix),Xe.matrix.decompose(Xe.position,Xe.quaternion,Xe.scale),Xe.projectionMatrix.fromArray(Te.projectionMatrix),Xe.projectionMatrixInverse.copy(Xe.projectionMatrix).invert(),Xe.viewport.set(_e.x,_e.y,_e.width,_e.height),we===0&&(C.matrix.copy(Xe.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),ue===!0&&C.cameras.push(Xe)}let ie=a.enabledFeatures;if(ie&&ie.includes("depth-sensing")&&a.depthUsage=="gpu-optimized"&&y){f=n.getBinding();let we=f.getDepthInformation(he[0]);we&&we.isValid&&we.texture&&b.init(we,a.renderState)}if(ie&&ie.includes("camera-access")&&y){e.state.unbindTexture(),f=n.getBinding();for(let we=0;we<he.length;we++){let Te=he[we].camera;if(Te){let _e=g[Te];_e||(_e=new ls,g[Te]=_e);let Xe=f.getCameraImage(Te);_e.sourceTexture=Xe}}}}for(let he=0;he<w.length;he++){let ue=M[he],ie=w[he];ue!==null&&ie!==void 0&&ie.update(ue,se,l||r)}ce&&ce(W,se),se.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:se}),v=null}let Se=new Pd;Se.setAnimationLoop(oe),this.setAnimationLoop=function(W){ce=W},this.dispose=function(){}}},ub=new Je,Hd=new qe;Hd.set(-1,0,0,0,1,0,0,0,1);function fb(i,e){function t(b,g){b.matrixAutoUpdate===!0&&b.updateMatrix(),g.value.copy(b.matrix)}function n(b,g){g.color.getRGB(b.fogColor.value,hl(i)),g.isFog?(b.fogNear.value=g.near,b.fogFar.value=g.far):g.isFogExp2&&(b.fogDensity.value=g.density)}function a(b,g,m,_,x){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?s(b,g):g.isMeshLambertMaterial?(s(b,g),g.envMap&&(b.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(s(b,g),f(b,g)):g.isMeshPhongMaterial?(s(b,g),h(b,g),g.envMap&&(b.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(s(b,g),d(b,g),g.isMeshPhysicalMaterial&&u(b,g,x)):g.isMeshMatcapMaterial?(s(b,g),v(b,g)):g.isMeshDepthMaterial?s(b,g):g.isMeshDistanceMaterial?(s(b,g),y(b,g)):g.isMeshNormalMaterial?s(b,g):g.isLineBasicMaterial?(r(b,g),g.isLineDashedMaterial&&o(b,g)):g.isPointsMaterial?c(b,g,m,_):g.isSpriteMaterial?l(b,g):g.isShadowMaterial?(b.color.value.copy(g.color),b.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function s(b,g){b.opacity.value=g.opacity,g.color&&b.diffuse.value.copy(g.color),g.emissive&&b.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(b.map.value=g.map,t(g.map,b.mapTransform)),g.alphaMap&&(b.alphaMap.value=g.alphaMap,t(g.alphaMap,b.alphaMapTransform)),g.bumpMap&&(b.bumpMap.value=g.bumpMap,t(g.bumpMap,b.bumpMapTransform),b.bumpScale.value=g.bumpScale,g.side===Jt&&(b.bumpScale.value*=-1)),g.normalMap&&(b.normalMap.value=g.normalMap,t(g.normalMap,b.normalMapTransform),b.normalScale.value.copy(g.normalScale),g.side===Jt&&b.normalScale.value.negate()),g.displacementMap&&(b.displacementMap.value=g.displacementMap,t(g.displacementMap,b.displacementMapTransform),b.displacementScale.value=g.displacementScale,b.displacementBias.value=g.displacementBias),g.emissiveMap&&(b.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,b.emissiveMapTransform)),g.specularMap&&(b.specularMap.value=g.specularMap,t(g.specularMap,b.specularMapTransform)),g.alphaTest>0&&(b.alphaTest.value=g.alphaTest);let m=e.get(g),_=m.envMap,x=m.envMapRotation;_&&(b.envMap.value=_,b.envMapRotation.value.setFromMatrix4(ub.makeRotationFromEuler(x)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&b.envMapRotation.value.premultiply(Hd),b.reflectivity.value=g.reflectivity,b.ior.value=g.ior,b.refractionRatio.value=g.refractionRatio),g.lightMap&&(b.lightMap.value=g.lightMap,b.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,b.lightMapTransform)),g.aoMap&&(b.aoMap.value=g.aoMap,b.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,b.aoMapTransform))}function r(b,g){b.diffuse.value.copy(g.color),b.opacity.value=g.opacity,g.map&&(b.map.value=g.map,t(g.map,b.mapTransform))}function o(b,g){b.dashSize.value=g.dashSize,b.totalSize.value=g.dashSize+g.gapSize,b.scale.value=g.scale}function c(b,g,m,_){b.diffuse.value.copy(g.color),b.opacity.value=g.opacity,b.size.value=g.size*m,b.scale.value=_*.5,g.map&&(b.map.value=g.map,t(g.map,b.uvTransform)),g.alphaMap&&(b.alphaMap.value=g.alphaMap,t(g.alphaMap,b.alphaMapTransform)),g.alphaTest>0&&(b.alphaTest.value=g.alphaTest)}function l(b,g){b.diffuse.value.copy(g.color),b.opacity.value=g.opacity,b.rotation.value=g.rotation,g.map&&(b.map.value=g.map,t(g.map,b.mapTransform)),g.alphaMap&&(b.alphaMap.value=g.alphaMap,t(g.alphaMap,b.alphaMapTransform)),g.alphaTest>0&&(b.alphaTest.value=g.alphaTest)}function h(b,g){b.specular.value.copy(g.specular),b.shininess.value=Math.max(g.shininess,1e-4)}function f(b,g){g.gradientMap&&(b.gradientMap.value=g.gradientMap)}function d(b,g){b.metalness.value=g.metalness,g.metalnessMap&&(b.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,b.metalnessMapTransform)),b.roughness.value=g.roughness,g.roughnessMap&&(b.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,b.roughnessMapTransform)),g.envMap&&(b.envMapIntensity.value=g.envMapIntensity)}function u(b,g,m){b.ior.value=g.ior,g.diffuseRoughness>0&&(b.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(b.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,b.diffuseRoughnessMapTransform))),g.sheen>0&&(b.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),b.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(b.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,b.sheenColorMapTransform)),g.sheenRoughnessMap&&(b.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,b.sheenRoughnessMapTransform))),g.clearcoat>0&&(b.clearcoat.value=g.clearcoat,b.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(b.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,b.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(b.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,b.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(b.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,b.clearcoatNormalMapTransform),b.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Jt&&b.clearcoatNormalScale.value.negate())),g.dispersion>0&&(b.dispersion.value=g.dispersion),g.retroreflectivity>0&&(b.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(b.iridescence.value=g.iridescence,b.iridescenceIOR.value=g.iridescenceIOR,b.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,b.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(b.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,b.iridescenceMapTransform)),g.iridescenceThicknessMap&&(b.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,b.iridescenceThicknessMapTransform))),g.transmission>0&&(b.transmission.value=g.transmission,b.transmissionSamplerMap.value=m.texture,b.transmissionSamplerSize.value.set(m.width,m.height),g.transmissionMap&&(b.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,b.transmissionMapTransform)),b.thickness.value=g.thickness,g.thicknessMap&&(b.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,b.thicknessMapTransform)),b.attenuationDistance.value=g.attenuationDistance,b.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(b.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(b.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,b.anisotropyMapTransform))),b.specularIntensity.value=g.specularIntensity,b.specularColor.value.copy(g.specularColor),g.specularColorMap&&(b.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,b.specularColorMapTransform)),g.specularIntensityMap&&(b.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,b.specularIntensityMapTransform))}function v(b,g){g.matcap&&(b.matcap.value=g.matcap)}function y(b,g){let m=e.get(g).light;b.referencePosition.value.setFromMatrixPosition(m.matrixWorld),b.nearDistance.value=m.shadow.camera.near,b.farDistance.value=m.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:a}}function pb(i,e,t,n){let a={},s={};function r(m,_){let x=_.program;n.uniformBlockBinding(m,x,a[m.id])}function o(m,_){let x=a[m.id];x===void 0&&(v(m),x=c(m),a[m.id]=x,m.addEventListener("dispose",b));let w=_.program;n.updateUBOMapping(m,w);let M=e.render.frame;s[m.id]!==M&&(l(m),s[m.id]=M)}function c(m){let _=i.createBuffer(),x=m.__size,w=m.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,x,w),i.bindBuffer(i.UNIFORM_BUFFER,null),_}function l(m){let _=a[m.id],x=m.uniforms,w=m.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let M=0,p=x.length;M<p;M++){let S=x[M];if(Array.isArray(S))for(let T=0,R=S.length;T<R;T++)h(S[T],M,T,w);else h(S,M,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(m,_,x,w){if(d(m,_,x,w)===!0){let M=m.__offset,p=m.value;if(Array.isArray(p)){let S=0;for(let T=0;T<p.length;T++){let R=p[T],P=y(R,!0);f(R,m.__data,S),S+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else f(p,m.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,M,m.__data)}}function f(m,_,x){typeof m=="number"||typeof m=="boolean"?_[x]=m:m.isMatrix3?(_[x]=m.elements[0],_[x+1]=m.elements[1],_[x+2]=m.elements[2],_[x+3]=0,_[x+4]=m.elements[3],_[x+5]=m.elements[4],_[x+6]=m.elements[5],_[x+7]=0,_[x+8]=m.elements[6],_[x+9]=m.elements[7],_[x+10]=m.elements[8],_[x+11]=0):ArrayBuffer.isView(m)?_.set(m.subarray(0,_.length-x),x):m.toArray(_,x)}function d(m,_,x,w){let M=m.value,p=_+"_"+x;if(Array.isArray(M)){w[p]===void 0&&(w[p]=[]);let S=w[p],T=!1;for(let R=0;R<M.length;R++)u(M[R],S,R)===!0&&(T=!0);return T}return u(M,w,p)}function u(m,_,x){if(_[x]===void 0)return typeof m=="number"||typeof m=="boolean"?_[x]=m:ArrayBuffer.isView(m)?_[x]=m.slice():_[x]=m.clone(),!0;{let w=_[x];if(typeof m=="number"||typeof m=="boolean"){if(w!==m)return _[x]=m,!0}else{if(ArrayBuffer.isView(m))return!0;if(w.equals(m)===!1)return w.copy(m),!0}}return!1}function v(m){let _=m.uniforms,x=0,w=16;for(let p=0,S=_.length;p<S;p++){let T=Array.isArray(_[p])?_[p]:[_[p]];for(let R=0,P=T.length;R<P;R++){let D=T[R],C=Array.isArray(D.value)?D.value:[D.value],I=Array.isArray(_[p])||Array.isArray(D.value),F=x;for(let L=0,G=C.length;L<G;L++){let V=C[L],K=y(V,I),ce=x%w,oe=ce%K.boundary,Se=ce+oe;x+=oe,Se!==0&&w-Se<K.storage&&(x+=w-Se),L===0&&(F=x),x+=K.storage}let k=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new k((x-F)/Float32Array.BYTES_PER_ELEMENT),D.__offset=F}}let M=x%w;return M>0&&(x+=w-M),m.__size=x,m.__cache={},this}function y(m,_){let x={boundary:0,storage:0};return typeof m=="number"||typeof m=="boolean"?(x.boundary=4,x.storage=4):m.isVector2?(x.boundary=8,x.storage=8):m.isVector3||m.isColor?(x.boundary=16,x.storage=12):m.isVector4?(x.boundary=16,x.storage=16):m.isMatrix3?(x.boundary=16,x.storage=48):m.isMatrix4?(x.boundary=16,x.storage=64):m.isTexture?ze("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(m)?(x.boundary=16,x.storage=m.byteLength):ze("WebGLRenderer: Unsupported uniform value type.",m),_===!0&&(x.boundary=16,x.storage=Math.ceil(x.storage/16)*16),x}function b(m){let _=m.target;_.removeEventListener("dispose",b),i.deleteBuffer(a[_.id]),delete a[_.id],delete s[_.id]}function g(){for(let m in a)i.deleteBuffer(a[m]);a={},s={}}return{bind:r,update:o,dispose:g}}var mb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),$n=null;function gb(){return $n===null&&($n=new Tr(mb,16,16,Bn,sn),$n.name="DFG_LUT",$n.minFilter=xt,$n.magFilter=xt,$n.wrapS=qn,$n.wrapT=qn,$n.generateMipmaps=!1,$n.needsUpdate=!0),$n}var Lo=class{constructor(e={}){let{canvas:t=nd(),context:n=null,depth:a=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:d=!1,outputBufferType:u=Yt}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=r;let y=u,b=new Set([Zr,Yr,Jr]),g=new Set([Yt,cn,Fa,ra,Xr,Kr]),m=new Uint32Array(4),_=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,M=null,p=[],S=[],T=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=An,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,P=!1,D=null,C=null,I=null,F=null;this._outputColorSpace=gn;let k=0,L=0,G=null,V=-1,K=null,ce=new ot,oe=new ot,Se=null,W=new ht(0),se=0,he=t.width,ue=t.height,ie=1,be=null,Oe=null,we=new ot(0,0,he,ue),Te=new ot(0,0,he,ue),_e=!1,Xe=new Zi,_t=new Rr,ut=!1,Ot=!1,tt=new Je,Ut=new O,$e=new ot,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Rt=!1;function St(){return G===null?ie:1}let B=n;function Nt(A,z){return t.getContext(A,z)}let vt,rt,me,mt,De,Fe,N,E,j,le,ee,te,de,Z,$,fe,Ee,U,Q,H,Y,ae,pe;try{let A={alpha:!0,depth:a,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",je,!1),t.addEventListener("webglcontextrestored",ve,!1),t.addEventListener("webglcontextcreationerror",ge,!1),B===null){let z="webgl2";if(B=Nt(z,A),B===null)throw Nt(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ce()}catch(A){throw t.removeEventListener("webglcontextlost",je,!1),t.removeEventListener("webglcontextrestored",ve,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),Be("WebGLRenderer: "+A.message),A}function Ce(){vt=new T0(B),vt.init(),Y=new lb(B,vt),rt=new g0(B,vt,e,Y),me=new ob(B,vt),rt.reversedDepthBuffer&&d&&me.buffers.depth.setReversed(!0),C=B.createFramebuffer(),I=B.createFramebuffer(),F=B.createFramebuffer(),mt=new I0(B),De=new Xg,Fe=new cb(B,vt,me,De,rt,Y,mt),N=new A0(R),E=new Cf(B),ae=new p0(B,E),j=new R0(B,E,mt,ae),le=new N0(B,j,E,ae,mt),U=new P0(B,rt,Fe),$=new b0(De),ee=new qg(R,N,vt,rt,ae,$),te=new fb(R,De),de=new Jg,Z=new tb(vt),Ee=new f0(R,N,me,le,v,c),fe=new rb(R,le,rt),pe=new pb(B,mt,rt,me),Q=new m0(B,vt,mt),H=new C0(B,vt,mt),mt.programs=ee.programs,R.capabilities=rt,R.extensions=vt,R.properties=De,R.renderLists=de,R.shadowMap=fe,R.state=me,R.info=mt}y!==Yt&&(T=new F0(y,t.width,t.height,o,a,s));let re=new wl(R,B);this.xr=re,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let A=vt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=vt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(A){A===void 0||A===ie||(ie=A,this.setSize(he,ue,!1))},this.getSize=function(A){return A.set(he,ue)},this.setSize=function(A,z,J=!0){if(re.isPresenting){ze("WebGLRenderer: Can't change size while VR device is presenting.");return}he=A,ue=z,t.width=Math.floor(A*ie),t.height=Math.floor(z*ie),J===!0&&(t.style.width=A+"px",t.style.height=z+"px"),T!==null&&T.setSize(t.width,t.height),this.setViewport(0,0,A,z)},this.getDrawingBufferSize=function(A){return A.set(he*ie,ue*ie).floor()},this.setDrawingBufferSize=function(A,z,J){he=A,ue=z,ie=J,t.width=Math.floor(A*J),t.height=Math.floor(z*J),T!==null&&T.setSize(t.width,t.height),this.setViewport(0,0,A,z)},this.setEffects=function(A){if(y===Yt){Be("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let z=0;z<A.length;z++)if(A[z].isOutputPass===!0){ze("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ce)},this.getViewport=function(A){return A.copy(we)},this.setViewport=function(A,z,J,q){A.isVector4?we.set(A.x,A.y,A.z,A.w):we.set(A,z,J,q),me.viewport(ce.copy(we).multiplyScalar(St()).round())},this.getScissor=function(A){return A.copy(Te)},this.setScissor=function(A,z,J,q){A.isVector4?Te.set(A.x,A.y,A.z,A.w):Te.set(A,z,J,q),me.scissor(oe.copy(Te).multiplyScalar(St()).round())},this.getScissorTest=function(){return _e},this.setScissorTest=function(A){me.setScissorTest(_e=A)},this.setOpaqueSort=function(A){be=A},this.setTransparentSort=function(A){Oe=A},this.getClearColor=function(A){return A.copy(Ee.getClearColor())},this.setClearColor=function(){Ee.setClearColor(...arguments)},this.getClearAlpha=function(){return Ee.getClearAlpha()},this.setClearAlpha=function(){Ee.setClearAlpha(...arguments)},this.clear=function(A=!0,z=!0,J=!0){let q=0;if(A){let X=!1;if(G!==null){let xe=G.texture.format;X=b.has(xe)}if(X){let xe=G.texture.type,Ie=g.has(xe),ye=Ee.getClearColor(),Ae=Ee.getClearAlpha(),Le=ye.r,We=ye.g,nt=ye.b;Ie?(m[0]=Le,m[1]=We,m[2]=nt,m[3]=Ae,B.clearBufferuiv(B.COLOR,0,m)):(_[0]=Le,_[1]=We,_[2]=nt,_[3]=Ae,B.clearBufferiv(B.COLOR,0,_))}else q|=B.COLOR_BUFFER_BIT}z&&(q|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(q|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&B.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){t.removeEventListener("webglcontextlost",je,!1),t.removeEventListener("webglcontextrestored",ve,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),T!==null&&T.dispose(),Ee.dispose(),de.dispose(),Z.dispose(),Fe.dispose(),De.dispose(),N.dispose(),le.dispose(),j.dispose(),ae.dispose(),pe.dispose(),ee.dispose(),re.dispose(),re.removeEventListener("sessionstart",Gl),re.removeEventListener("sessionend",Wl),zi.stop()};function je(A){A.preventDefault(),ol("WebGLRenderer: Context Lost."),P=!0}function ve(){ol("WebGLRenderer: Context Restored."),P=!1;let A=mt.autoReset,z=fe.enabled,J=fe.autoUpdate,q=fe.needsUpdate,X=fe.type;Ce(),mt.autoReset=A,fe.enabled=z,fe.autoUpdate=J,fe.needsUpdate=q,fe.type=X}function ge(A){Be("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Ye(A){let z=A.target;z.removeEventListener("dispose",Ye),Bt(z)}function Bt(A){Pn(A),De.remove(A)}function Pn(A){let z=De.get(A).programs;z!==void 0&&(z.forEach(function(J){ee.releaseProgram(J)}),(A.isShaderMaterial||A.isNodeMaterial)&&ee.releaseShaderCache(A))}this.renderBufferDirect=function(A,z,J,q,X,xe){z===null&&(z=Mt);let Ie=X.isMesh&&X.matrixWorld.determinantAffine()<0,ye=Bu(A,z,J,q,X);me.setMaterial(q,Ie);let Ae=J.index,Le=1;if(q.wireframe===!0){if(Ae=j.getWireframeAttribute(J),Ae===void 0)return;Le=2}let We=J.drawRange,nt=J.attributes.position,Ne=We.start*Le,et=(We.start+We.count)*Le;xe!==null&&(Ne=Math.max(Ne,xe.start*Le),et=Math.min(et,(xe.start+xe.count)*Le)),Ae!==null?(Ne=Math.max(Ne,0),et=Math.min(et,Ae.count)):nt!=null&&(Ne=Math.max(Ne,0),et=Math.min(et,nt.count));let Ft=et-Ne;if(Ft<0||Ft===1/0)return;ae.setup(X,q,ye,J,Ae);let Et,wt=Q;if(Ae!==null&&(Et=E.get(Ae),wt=H,wt.setIndex(Et)),X.isMesh)q.wireframe===!0?(me.setLineWidth(q.wireframeLinewidth*St()),wt.setMode(B.LINES)):wt.setMode(B.TRIANGLES);else if(X.isLine){let en=q.linewidth;en===void 0&&(en=1),me.setLineWidth(en*St()),X.isLineSegments?wt.setMode(B.LINES):X.isLineLoop?wt.setMode(B.LINE_LOOP):wt.setMode(B.LINE_STRIP)}else X.isPoints?wt.setMode(B.POINTS):X.isSprite&&wt.setMode(B.TRIANGLES);if(X.isBatchedMesh)if(vt.get("WEBGL_multi_draw"))wt.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{let en=X._multiDrawStarts,Pe=X._multiDrawCounts,on=X._multiDrawCount,ft=Ae?E.get(Ae).bytesPerElement:1,Hi=De.get(q).currentProgram.getUniforms();for(let tn=0;tn<on;tn++)Hi.setValue(B,"_gl_DrawID",tn),wt.render(en[tn]/ft,Pe[tn])}else if(X.isInstancedMesh)wt.renderInstances(Ne,Ft,X.count);else if(J.isInstancedBufferGeometry){let en=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Pe=Math.min(J.instanceCount,en);wt.renderInstances(Ne,Ft,Pe)}else wt.render(Ne,Ft)};function Vl(A,z,J,q){D!==null&&A.isNodeMaterial&&D.setObject(q,A),ut===!0&&$.setState(A,J,!1),A.transparent===!0&&A.side===Pt&&A.forceSinglePass===!1?(A.side=Jt,A.needsUpdate=!0,Xa(A,z,q),A.side=En,A.needsUpdate=!0,Xa(A,z,q),A.side=Pt):Xa(A,z,q)}this.compile=function(A,z,J=null){J===null&&(J=A),D!==null&&D.renderStart(A,z,J),M=Z.get(J),M.init(z),S.push(M),J.traverseVisible(function(X){X.isLight&&X.layers.test(z.layers)&&(M.pushLight(X),X.castShadow&&M.pushShadow(X))}),A!==J&&A.traverseVisible(function(X){X.isLight&&X.layers.test(z.layers)&&(M.pushLight(X),X.castShadow&&M.pushShadow(X))}),M.setupLights(),D!==null&&D.updateLights(M.state.lightsArray),Ot=this.localClippingEnabled,ut=$.init(this.clippingPlanes,Ot),ut===!0&&$.setGlobalState(this.clippingPlanes,z),D!==null&&fe.render(M.state.shadowsArray,J,z);let q=new Set;return A.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;let xe=X.material;if(xe)if(Array.isArray(xe))for(let Ie=0;Ie<xe.length;Ie++){let ye=xe[Ie];Vl(ye,J,z,X),q.add(ye)}else Vl(xe,J,z,X),q.add(xe)}),M=S.pop(),D!==null&&D.renderEnd(),q},this.compileAsync=function(A,z,J=null){let q=this.compile(A,z,J);return new Promise(X=>{function xe(){if(q.forEach(function(Ie){let Ae=De.get(Ie).currentProgram;(Ae===void 0||Ae.isReady())&&q.delete(Ie)}),q.size===0){X(A);return}setTimeout(xe,10)}vt.get("KHR_parallel_shader_compile")!==null?xe():setTimeout(xe,10)})};let nc=null;function ku(A){nc&&nc(A)}function Gl(){zi.stop()}function Wl(){zi.start()}let zi=new Pd;zi.setAnimationLoop(ku),typeof self<"u"&&zi.setContext(self),this.setAnimationLoop=function(A){nc=A,re.setAnimationLoop(A),A===null?zi.stop():zi.start()},re.addEventListener("sessionstart",Gl),re.addEventListener("sessionend",Wl),this.render=function(A,z){if(z!==void 0&&z.isCamera!==!0){Be("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;D!==null&&D.renderStart(A,z);let J=re.enabled===!0&&re.isPresenting===!0,q=T!==null&&(G===null||J)&&T.begin(R,G);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(re.cameraAutoUpdate===!0&&re.updateCamera(z),z=re.getCamera()),A.isScene===!0&&A.onBeforeRender(R,A,z,G),M=Z.get(A,S.length),M.init(z),M.state.textureUnits=Fe.getTextureUnits(),S.push(M),tt.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?_t.setFromArrayCamera(z):Xe.setFromProjectionMatrix(tt,Sn,z.reversedDepth),Ot=this.localClippingEnabled,ut=$.init(this.clippingPlanes,Ot),w=de.get(A,p.length),w.init(),p.push(w),this.info.render.frame++,re.enabled===!0&&re.isPresenting===!0){let Ie=R.xr.getDepthSensingMesh();Ie!==null&&ic(Ie,z,-1/0,R.sortObjects)}ic(A,z,0,R.sortObjects),w.finish(),D!==null&&D.updateLights(M.state.lightsArray),R.sortObjects===!0&&w.sort(be,Oe),Rt=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,Rt&&Ee.addToRenderList(w,A),this.info.autoReset===!0&&this.info.reset(),ut===!0&&$.beginShadows();let X=M.state.shadowsArray;if(fe.render(X,A,z),ut===!0&&$.endShadows(),(q&&T.hasRenderPass())===!1){let Ie=w.opaque,ye=w.transmissive;if(M.setupLights(),z.isArrayCamera){let Ae=z.cameras;if(ye.length>0)for(let Le=0,We=Ae.length;Le<We;Le++){let nt=Ae[Le];ql(Ie,ye,A,nt)}Rt&&Ee.render(A);for(let Le=0,We=Ae.length;Le<We;Le++){let nt=Ae[Le];jl(w,A,nt,nt.viewport)}}else ye.length>0&&ql(Ie,ye,A,z),Rt&&Ee.render(A),jl(w,A,z)}G!==null&&L===0&&(Fe.updateMultisampleRenderTarget(G),Fe.updateRenderTargetMipmap(G)),q&&T.end(R),A.isScene===!0&&A.onAfterRender(R,A,z),ae.resetDefaultState(),V=-1,K=null,S.pop(),S.length>0?(M=S[S.length-1],Fe.setTextureUnits(M.state.textureUnits),ut===!0&&$.setGlobalState(R.clippingPlanes,M.state.camera)):M=null,p.pop(),p.length>0?w=p[p.length-1]:w=null,D!==null&&D.renderEnd()};function ic(A,z,J,q){if(A.visible===!1)return;if(A.layers.test(z.layers)){if(A.isGroup)J=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(z);else if(A.isLight)M.pushLight(A),A.castShadow&&M.pushShadow(A);else if(A.isSprite){let Ie=z.isArrayCamera?_t:Xe;if(!A.frustumCulled||A.intersectsFrustum(Ie)){q&&$e.setFromMatrixPosition(A.matrixWorld).applyMatrix4(tt);let ye=le.update(A),Ae=A.material;Ae.visible&&w.push(A,ye,Ae,J,$e.z,null,z)}}else if(A.isMesh||A.isLine||A.isPoints){let Ie=z.isArrayCamera?_t:Xe;if(!A.frustumCulled||A.intersectsFrustum(Ie)){let ye=le.update(A),Ae=A.material;if(q&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),$e.copy(A.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),$e.copy(ye.boundingSphere.center)),$e.applyMatrix4(A.matrixWorld).applyMatrix4(tt)),Array.isArray(Ae)){let Le=ye.groups;for(let We=0,nt=Le.length;We<nt;We++){let Ne=Le[We],et=Ae[Ne.materialIndex];et&&et.visible&&w.push(A,ye,et,J,$e.z,Ne,z)}}else Ae.visible&&w.push(A,ye,Ae,J,$e.z,null,z)}}}let xe=A.children;for(let Ie=0,ye=xe.length;Ie<ye;Ie++)ic(xe[Ie],z,J,q)}function jl(A,z,J,q){let{opaque:X,transmissive:xe,transparent:Ie}=A;M.setupLightsView(J),ut===!0&&$.setGlobalState(R.clippingPlanes,J),q&&me.viewport(ce.copy(q)),X.length>0&&ks(X,z,J),xe.length>0&&ks(xe,z,J),Ie.length>0&&ks(Ie,z,J),me.buffers.depth.setTest(!0),me.buffers.depth.setMask(!0),me.buffers.color.setMask(!0),me.setPolygonOffset(!1)}function ql(A,z,J,q){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[q.id]===void 0){let Ne=vt.has("EXT_color_buffer_half_float")||vt.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[q.id]=new Dt(1,1,{generateMipmaps:!0,type:Ne?sn:Yt,minFilter:On,samples:Math.max(4,rt.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:it.workingColorSpace})}let xe=M.state.transmissionRenderTarget[q.id],Ie=q.viewport||ce;xe.setSize(Ie.z*R.transmissionResolutionScale,Ie.w*R.transmissionResolutionScale);let ye=R.getRenderTarget(),Ae=R.getActiveCubeFace(),Le=R.getActiveMipmapLevel();R.setRenderTarget(xe),R.getClearColor(W),se=R.getClearAlpha(),se<1&&R.setClearColor(16777215,.5),R.clear(),Rt&&Ee.render(J);let We=R.toneMapping;R.toneMapping=An;let nt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),M.setupLightsView(q),ut===!0&&$.setGlobalState(R.clippingPlanes,q),ks(A,J,q),Fe.updateMultisampleRenderTarget(xe),Fe.updateRenderTargetMipmap(xe),vt.has("WEBGL_multisampled_render_to_texture")===!1){let Ne=!1;for(let et=0,Ft=z.length;et<Ft;et++){let Et=z[et],{object:wt,geometry:en,material:Pe,group:on}=Et;if(Pe.side===Pt&&wt.layers.test(q.layers)){let ft=Pe.side;Pe.side=Jt,Pe.needsUpdate=!0,Xl(wt,J,q,en,Pe,on),Pe.side=ft,Pe.needsUpdate=!0,Ne=!0}}Ne===!0&&(Fe.updateMultisampleRenderTarget(xe),Fe.updateRenderTargetMipmap(xe))}R.setRenderTarget(ye,Ae,Le),R.setClearColor(W,se),nt!==void 0&&(q.viewport=nt),R.toneMapping=We}function ks(A,z,J){let q=z.isScene===!0?z.overrideMaterial:null;for(let X=0,xe=A.length;X<xe;X++){let Ie=A[X],{object:ye,geometry:Ae,group:Le}=Ie,We=Ie.material;We.allowOverride===!0&&q!==null&&(We=q),ye.layers.test(J.layers)&&Xl(ye,z,J,Ae,We,Le)}}function Xl(A,z,J,q,X,xe){D!==null&&X.isNodeMaterial&&D.setObject(A,X),A.onBeforeRender(R,z,J,q,X,xe),A.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),X.onBeforeRender(R,z,J,q,A,xe),X.transparent===!0&&X.side===Pt&&X.forceSinglePass===!1?(X.side=Jt,X.needsUpdate=!0,R.renderBufferDirect(J,z,q,X,A,xe),X.side=En,X.needsUpdate=!0,R.renderBufferDirect(J,z,q,X,A,xe),X.side=Pt):R.renderBufferDirect(J,z,q,X,A,xe),A.onAfterRender(R,z,J,q,X,xe)}function Kl(A){let z=0;for(let J of A)J.texture!==null&&z++;return z}function Xa(A,z,J){z.isScene!==!0&&(z=Mt);let q=De.get(A),X=M.state.lights,xe=M.state.shadowsArray,Ie=X.state.version,ye=ee.getParameters(A,X.state,xe,z,J,M.state.lightProbeGridArray),Ae=ee.getProgramCacheKey(ye),Le=q.programs;q.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?z.environment:null,q.fog=z.fog;let We=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;q.envMap=N.get(A.envMap||q.environment,We),q.envMapRotation=q.environment!==null&&A.envMap===null?z.environmentRotation:A.envMapRotation,Le===void 0&&(A.addEventListener("dispose",Ye),Le=new Map,q.programs=Le,q.programVariants=new Map);let nt=Le.get(Ae);if(nt!==void 0){if(q.currentProgram===nt&&q.lightsStateVersion===Ie)return Yl(A,ye),nt}else ye.uniforms=ee.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,J,ye),A.onBeforeCompile(ye,R),nt=ee.acquireProgram(ye,Ae),Le.set(Ae,nt),q.uniforms=ye.uniforms;let Ne=q.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ne.clippingPlanes=$.uniform),Yl(A,ye),q.needsLights=Hu(A),q.lightsStateVersion=Ie,q.needsLights&&(Ne.ambientLightColor.value=X.state.ambient,Ne.sunLights.value=X.state.sun,Ne.sunLightShadows.value=X.state.sunShadow,Ne.directionalLights.value=X.state.directional,Ne.directionalLightShadows.value=X.state.directionalShadow,Ne.spotLights.value=X.state.spot,Ne.spotLightShadows.value=X.state.spotShadow,Ne.rectAreaLights.value=X.state.rectArea,Ne.ltc_1.value=X.state.rectAreaLTC1,Ne.ltc_2.value=X.state.rectAreaLTC2,Ne.pointLights.value=X.state.point,Ne.pointLightShadows.value=X.state.pointShadow,Ne.hemisphereLights.value=X.state.hemi,Ne.sunShadowMatrix.value=X.state.sunShadowMatrix,Ne.sunShadowCascade.value=X.state.sunShadowCascade,Ne.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Ne.spotLightMatrix.value=X.state.spotLightMatrix,Ne.spotLightMap.value=X.state.spotLightMap,Ne.pointShadowMatrix.value=X.state.pointShadowMatrix),q.numLightProbeGrids=Kl(M.state.lightProbeGridArray),q.currentProgram=nt,q.uniformsList=null,nt}function Ou(A,z,J,q,X){let xe=De.get(A),Ie=xe.currentProgram.id+","+q+","+X,ye=xe.programVariants.get(Ie);return ye===void 0?(ye=Xa(A,z,J),xe.programVariants.set(Ie,ye)):(xe.currentProgram=ye,xe.uniformsList=null,xe.outputColorSpace=q,xe.toneMapping=X),ye}function Jl(A){if(A.uniformsList===null){let z=A.currentProgram.getUniforms();A.uniformsList=La.seqWithValue(z.seq,A.uniforms)}return A.uniformsList}function Yl(A,z){let J=De.get(A);J.outputColorSpace=z.outputColorSpace,J.batching=z.batching,J.batchingColor=z.batchingColor,J.instancing=z.instancing,J.instancingColor=z.instancingColor,J.instancingMorph=z.instancingMorph,J.skinning=z.skinning,J.morphTargets=z.morphTargets,J.morphNormals=z.morphNormals,J.morphColors=z.morphColors,J.morphTargetsCount=z.morphTargetsCount,J.numClippingPlanes=z.numClippingPlanes,J.numIntersection=z.numClipIntersection,J.vertexAlphas=z.vertexAlphas,J.vertexTangents=z.vertexTangents,J.toneMapping=z.toneMapping}function Bu(A,z,J,q,X){z.isScene!==!0&&(z=Mt),Fe.resetTextureUnits();let xe=z.fog,Ie=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?z.environment:null,ye=G===null?R.outputColorSpace:G.isXRRenderTarget===!0?G.texture.colorSpace:it.workingColorSpace,Ae=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,Le=N.get(q.envMap||Ie,Ae),We=q.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,nt=!!J.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Ne=!!J.morphAttributes.position,et=!!J.morphAttributes.normal,Ft=!!J.morphAttributes.color,Et=An;q.toneMapped&&(G===null||G.isXRRenderTarget===!0)&&(Et=R.toneMapping);let wt=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,en=wt!==void 0?wt.length:0,Pe=De.get(q),on=M.state.lights;if(ut===!0&&(Ot===!0||A!==K)){let Ct=A===K&&q.id===V;$.setState(q,A,Ct)}let ft=!1,Hi=!1;q.version===Pe.__version?Pe.needsLights&&Pe.lightsStateVersion!==on.state.version||X.isBatchedMesh&&Pe.batching===!1||!X.isBatchedMesh&&Pe.batching===!0||X.isBatchedMesh&&Pe.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Pe.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Pe.instancing===!1||!X.isInstancedMesh&&Pe.instancing===!0||X.isSkinnedMesh&&Pe.skinning===!1||!X.isSkinnedMesh&&Pe.skinning===!0||X.isInstancedMesh&&Pe.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Pe.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Pe.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Pe.instancingMorph===!1&&X.morphTexture!==null||Pe.envMap!==Le||q.fog===!0&&Pe.fog!==xe||Pe.numClippingPlanes!==void 0&&(Pe.numClippingPlanes!==$.numPlanes||Pe.numIntersection!==$.numIntersection)||Pe.vertexAlphas!==We||Pe.vertexTangents!==nt||Pe.morphTargets!==Ne||Pe.morphNormals!==et||Pe.morphColors!==Ft||Pe.morphTargetsCount!==en||Pe.numLightProbeGrids!==Kl(M.state.lightProbeGridArray)?ft=!0:(Pe.outputColorSpace!==ye||Pe.toneMapping!==Et)&&(Hi=!0):(ft=!0,Pe.__version=q.version);let tn=Pe.currentProgram;(ft===!0||Hi===!0)&&(tn=Hi===!0?Ou(q,z,X,ye,Et):Xa(q,z,X),D&&q.isNodeMaterial&&D.onUpdateProgram(q,tn,Pe));let Os=!1,yi=!1,Vi=!1,ct=tn.getUniforms(),Kt=Pe.uniforms;if(me.useProgram(tn.program)&&(Os=!0,yi=!0,Vi=!0),q.id!==V&&(V=q.id,yi=!0),Os||K!==A){me.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),ct.setValue(B,"projectionMatrix",A.projectionMatrix),ct.setValue(B,"viewMatrix",A.matrixWorldInverse);let jt=ct.map.cameraPosition;jt!==void 0&&jt.setValue(B,Ut.setFromMatrixPosition(A.matrixWorld)),rt.logarithmicDepthBuffer&&ct.setValue(B,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&ct.setValue(B,"isOrthographic",A.isOrthographicCamera===!0),K!==A&&(K=A,yi=!0,Vi=!0)}if(Pe.needsLights&&(on.state.sunShadowMap.length>0&&ct.setValue(B,"sunShadowMap",on.state.sunShadowMap,Fe),on.state.directionalShadowMap.length>0&&ct.setValue(B,"directionalShadowMap",on.state.directionalShadowMap,Fe),on.state.spotShadowMap.length>0&&ct.setValue(B,"spotShadowMap",on.state.spotShadowMap,Fe),on.state.pointShadowMap.length>0&&ct.setValue(B,"pointShadowMap",on.state.pointShadowMap,Fe)),X.isSkinnedMesh){ct.setOptional(B,X,"bindMatrix"),ct.setOptional(B,X,"bindMatrixInverse");let Ct=X.skeleton;Ct&&(Ct.boneTexture===null&&Ct.computeBoneTexture(),ct.setValue(B,"boneTexture",Ct.boneTexture,Fe))}X.isBatchedMesh&&(ct.setOptional(B,X,"batchingTexture"),ct.setValue(B,"batchingTexture",X._matricesTexture,Fe),ct.setOptional(B,X,"batchingIdTexture"),ct.setValue(B,"batchingIdTexture",X._indirectTexture,Fe),ct.setOptional(B,X,"batchingColorTexture"),X._colorsTexture!==null&&ct.setValue(B,"batchingColorTexture",X._colorsTexture,Fe));let Nn=J.morphAttributes;if((Nn.position!==void 0||Nn.normal!==void 0||Nn.color!==void 0)&&U.update(X,J,tn),(yi||Pe.receiveShadow!==X.receiveShadow)&&(Pe.receiveShadow=X.receiveShadow,ct.setValue(B,"receiveShadow",X.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&z.environment!==null&&(Kt.envMapIntensity.value=z.environmentIntensity),Kt.dfgLUT!==void 0&&(Kt.dfgLUT.value=gb()),yi){if(ct.setValue(B,"toneMappingExposure",R.toneMappingExposure),Pe.needsLights&&zu(Kt,Vi),xe&&q.fog===!0&&te.refreshFogUniforms(Kt,xe),te.refreshMaterialUniforms(Kt,q,ie,ue,M.state.transmissionRenderTarget[A.id]),Pe.needsLights&&Pe.numLightProbeGrids>0){let Ct=x,jt=0;for(let Gn of M.state.lightProbeGridArray)Gn.texture!==null&&(Ct.textures[jt]=Gn.texture,Ct.min[jt]=Gn.boundingBox.min,Ct.max[jt]=Gn.boundingBox.max,Ct.resolution[jt]=Gn.resolution,Ct.intensity[jt]=Gn.intensity,jt++);for(let Gn in Ct)Ct[Gn].length=jt;Kt.probesSH.value=Ct.textures,Kt.probesMin.value=Ct.min,Kt.probesMax.value=Ct.max,Kt.probesResolution.value=Ct.resolution,Kt.probesIntensity.value=Ct.intensity}La.upload(B,Jl(Pe),Kt,Fe)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(La.upload(B,Jl(Pe),Kt,Fe),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&ct.setValue(B,"center",X.center),ct.setValue(B,"modelViewMatrix",X.modelViewMatrix),ct.setValue(B,"normalMatrix",X.normalMatrix),ct.setValue(B,"modelMatrix",X.matrixWorld),q.uniformsGroups!==void 0){let Ct=q.uniformsGroups;for(let jt=0,Gn=Ct.length;jt<Gn;jt++){let Ql=Ct[jt];pe.update(Ql,tn),pe.bind(Ql,tn)}}return tn}function zu(A,z){A.ambientLightColor.needsUpdate=z,A.sunLights.needsUpdate=z,A.sunLightShadows.needsUpdate=z,A.directionalLights.needsUpdate=z,A.directionalLightShadows.needsUpdate=z,A.pointLights.needsUpdate=z,A.pointLightShadows.needsUpdate=z,A.spotLights.needsUpdate=z,A.spotLightShadows.needsUpdate=z,A.rectAreaLights.needsUpdate=z,A.hemisphereLights.needsUpdate=z}function Hu(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return L},this.getRenderTarget=function(){return G},this.setRenderTargetTextures=function(A,z,J){let q=De.get(A);q.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),De.get(A.texture).__webglTexture=z,De.get(A.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:J,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,z){let J=De.get(A);J.__webglFramebuffer=z,J.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(A,z=0,J=0){G=A,k=z,L=J;let q=null,X=!1,xe=!1;if(A){let ye=De.get(A);if(ye.__useDefaultFramebuffer!==void 0){me.bindFramebuffer(B.FRAMEBUFFER,ye.__webglFramebuffer),ce.copy(A.viewport),oe.copy(A.scissor),Se=A.scissorTest,me.viewport(ce),me.scissor(oe),me.setScissorTest(Se),V=-1;return}else if(ye.__webglFramebuffer===void 0)Fe.setupRenderTarget(A);else if(ye.__hasExternalTextures)Fe.rebindTextures(A,De.get(A.texture).__webglTexture,De.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let We=A.depthTexture;if(ye.__boundDepthTexture!==We){if(We!==null&&De.has(We)&&(A.width!==We.image.width||A.height!==We.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Fe.setupDepthRenderbuffer(A)}}let Ae=A.texture;(Ae.isData3DTexture||Ae.isDataArrayTexture||Ae.isCompressedArrayTexture)&&(xe=!0);let Le=De.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Le[z])?q=Le[z][J]:q=Le[z],X=!0):A.samples>0&&Fe.useMultisampledRTT(A)===!1?q=De.get(A).__webglMultisampledFramebuffer:Array.isArray(Le)?q=Le[J]:q=Le,ce.copy(A.viewport),oe.copy(A.scissor),Se=A.scissorTest}else ce.copy(we).multiplyScalar(ie).round(),oe.copy(Te).multiplyScalar(ie).round(),Se=_e;if(J!==0&&(q=C),me.bindFramebuffer(B.FRAMEBUFFER,q)&&me.drawBuffers(A,q),me.viewport(ce),me.scissor(oe),me.setScissorTest(Se),X){let ye=De.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+z,ye.__webglTexture,J)}else if(xe){let ye=z;for(let Ae=0;Ae<A.textures.length;Ae++){let Le=De.get(A.textures[Ae]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Ae,Le.__webglTexture,J,ye)}}else if(A!==null&&J!==0){let ye=De.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ye.__webglTexture,J)}V=-1};function Zl(A){let z=De.get(A);return(z.__readFormat!==A.format||z.__readType!==A.type)&&(z.__readFormat=A.format,z.__readType=A.type,z.__formatReadable=rt.textureFormatReadable(A.format),z.__typeReadable=rt.textureTypeReadable(A.type)),z}this.readRenderTargetPixels=function(A,z,J,q,X,xe,Ie,ye=0){if(!(A&&A.isWebGLRenderTarget)){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ae=De.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ie!==void 0&&(Ae=Ae[Ie]),Array.isArray(Ae)&&(Ae=Ae[0]),Ae){let Le=me.getBoundFramebuffer(B.READ_FRAMEBUFFER);me.bindFramebuffer(B.READ_FRAMEBUFFER,Ae);try{let We=A.textures[ye],nt=We.format,Ne=We.type;A.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+ye);let et=Zl(We);if(et.__formatReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(et.__typeReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=A.width-q&&J>=0&&J<=A.height-X&&B.readPixels(z,J,q,X,Y.convert(nt),Y.convert(Ne),xe)}finally{me.bindFramebuffer(B.READ_FRAMEBUFFER,Le)}}},this.readRenderTargetPixelsAsync=async function(A,z,J,q,X,xe,Ie,ye=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ae=De.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Ie!==void 0&&(Ae=Ae[Ie]),Array.isArray(Ae)&&(Ae=Ae[0]),Ae)if(z>=0&&z<=A.width-q&&J>=0&&J<=A.height-X){let Le=me.getBoundFramebuffer(B.READ_FRAMEBUFFER);me.bindFramebuffer(B.READ_FRAMEBUFFER,Ae);let We=A.textures[ye],nt=We.format,Ne=We.type;A.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+ye);let et=Zl(We);if(et.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(et.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ft=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Ft),B.bufferData(B.PIXEL_PACK_BUFFER,xe.byteLength,B.STREAM_READ),B.readPixels(z,J,q,X,Y.convert(nt),Y.convert(Ne),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),me.bindFramebuffer(B.READ_FRAMEBUFFER,Le);let Et=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await ad(B,Et,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Ft),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,xe),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(Ft),B.deleteSync(Et),xe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,z=null,J=0){let q=Math.pow(2,-J),X=Math.floor(A.image.width*q),xe=Math.floor(A.image.height*q),Ie=z!==null?z.x:0,ye=z!==null?z.y:0;Fe.setTexture2D(A,0),me.activeTexture(B.TEXTURE0),B.copyTexSubImage2D(B.TEXTURE_2D,J,0,0,Ie,ye,X,xe),me.unbindTexture()},this.copyTextureToTexture=function(A,z,J=null,q=null,X=0,xe=0){let Ie,ye,Ae,Le,We,nt,Ne,et,Ft,Et=A.isCompressedTexture?A.mipmaps[xe]:A.image;if(J!==null)Ie=J.max.x-J.min.x,ye=J.max.y-J.min.y,Ae=J.isBox3?J.max.z-J.min.z:1,Le=J.min.x,We=J.min.y,nt=J.isBox3?J.min.z:0;else{let ct=Math.pow(2,-X);Ie=Math.floor(A.width*ct),ye=Math.floor(A.height*ct),A.isDataArrayTexture?Ae=Et.depth:A.isData3DTexture?Ae=Math.floor(Et.depth*ct):Ae=1,Le=0,We=0,nt=0}q!==null?(Ne=q.x,et=q.y,Ft=q.z):(Ne=0,et=0,Ft=0);let wt=Y.convert(z.format),en=Y.convert(z.type),Pe;z.isData3DTexture?(Fe.setTexture3D(z,0),Pe=B.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(Fe.setTexture2DArray(z,0),Pe=B.TEXTURE_2D_ARRAY):(Fe.setTexture2D(z,0),Pe=B.TEXTURE_2D),me.activeTexture(B.TEXTURE0),me.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,z.flipY),me.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),me.pixelStorei(B.UNPACK_ALIGNMENT,z.unpackAlignment);let on=me.getParameter(B.UNPACK_ROW_LENGTH),ft=me.getParameter(B.UNPACK_IMAGE_HEIGHT),Hi=me.getParameter(B.UNPACK_SKIP_PIXELS),tn=me.getParameter(B.UNPACK_SKIP_ROWS),Os=me.getParameter(B.UNPACK_SKIP_IMAGES);me.pixelStorei(B.UNPACK_ROW_LENGTH,Et.width),me.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Et.height),me.pixelStorei(B.UNPACK_SKIP_PIXELS,Le),me.pixelStorei(B.UNPACK_SKIP_ROWS,We),me.pixelStorei(B.UNPACK_SKIP_IMAGES,nt);let yi=A.isDataArrayTexture||A.isData3DTexture,Vi=z.isDataArrayTexture||z.isData3DTexture;if(A.isDepthTexture){let ct=De.get(A),Kt=De.get(z),Nn=De.get(ct.__renderTarget),Ct=De.get(Kt.__renderTarget);me.bindFramebuffer(B.READ_FRAMEBUFFER,Nn.__webglFramebuffer),me.bindFramebuffer(B.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let jt=0;jt<Ae;jt++)yi&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,De.get(A).__webglTexture,X,nt+jt),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,De.get(z).__webglTexture,xe,Ft+jt)),B.blitFramebuffer(Le,We,Le+Ie,We+ye,Ne,et,Ne+Ie,et+ye,B.DEPTH_BUFFER_BIT,B.NEAREST);me.bindFramebuffer(B.READ_FRAMEBUFFER,null),me.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(X!==0||A.isRenderTargetTexture||De.has(A)){let ct=De.get(A),Kt=De.get(z);me.bindFramebuffer(B.READ_FRAMEBUFFER,I),me.bindFramebuffer(B.DRAW_FRAMEBUFFER,F);for(let Nn=0;Nn<Ae;Nn++)yi?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ct.__webglTexture,X,nt+Nn):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ct.__webglTexture,X),Vi?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Kt.__webglTexture,xe,Ft+Nn):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Kt.__webglTexture,xe),X!==0?B.blitFramebuffer(Le,We,Le+Ie,We+ye,Ne,et,Ne+Ie,et+ye,B.COLOR_BUFFER_BIT,B.NEAREST):Vi?B.copyTexSubImage3D(Pe,xe,Ne,et,Ft+Nn,Le,We,Ie,ye):B.copyTexSubImage2D(Pe,xe,Ne,et,Le,We,Ie,ye);me.bindFramebuffer(B.READ_FRAMEBUFFER,null),me.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Vi?A.isDataTexture||A.isData3DTexture?B.texSubImage3D(Pe,xe,Ne,et,Ft,Ie,ye,Ae,wt,en,Et.data):z.isCompressedArrayTexture?B.compressedTexSubImage3D(Pe,xe,Ne,et,Ft,Et.width,Et.height,Ae,wt,Et.data):B.texSubImage3D(Pe,xe,Ne,et,Ft,Ie,ye,Ae,wt,en,Et):A.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,xe,Ne,et,Ie,ye,wt,en,Et.data):A.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,xe,Ne,et,Et.width,Et.height,wt,Et.data):B.texSubImage2D(B.TEXTURE_2D,xe,Ne,et,Ie,ye,wt,en,Et);me.pixelStorei(B.UNPACK_ROW_LENGTH,on),me.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ft),me.pixelStorei(B.UNPACK_SKIP_PIXELS,Hi),me.pixelStorei(B.UNPACK_SKIP_ROWS,tn),me.pixelStorei(B.UNPACK_SKIP_IMAGES,Os),xe===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&B.generateMipmap(Pe),me.unbindTexture()},this.initRenderTarget=function(A){De.get(A).__webglFramebuffer===void 0&&Fe.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Fe.setTextureCube(A,0):A.isData3DTexture?Fe.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Fe.setTexture2DArray(A,0):Fe.setTexture2D(A,0),me.unbindTexture()},this.resetState=function(){k=0,L=0,G=null,me.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=it._getDrawingBufferColorSpace(e),t.unpackColorSpace=it._getUnpackColorSpace()}};var Oa=[.62,.62,.42],bb=[[2.5,7.3,2.7,1.5],[3.2,4.7,2.2,1.15],[-.15,5.4,3.8,1],[-2.3,7.4,2.8,.9],[.2,8.5,2.4,1.35],[-7.6,8.9,.8,1.7],[7.3,8.6,.7,1.8],[.8,11,0,1.9],[1.1,0,7,1.1],[1.3,0,9.4,.9],[-1,0,11,1],[3.8,.6,7.6,1.1],[-4.6,1.2,9.4,1.2],[5.6,1.5,5,1.3],[.9,0,12.8,.8],[-3.2,.5,12.2,.9],[1.85,1.3,1.9,.75]],Oo=bb.map(([i,e,t,n])=>`vec3(${(i-e*Oa[0]/Oa[1]).toFixed(3)},${(t-e*Oa[2]/Oa[1]).toFixed(3)},${n.toFixed(3)})`),Bo={size:768,frag:`precision highp float; precision highp int; varying vec2 vUv; uniform sampler2D tNoise;
const vec3 SPOT[${Oo.length}]=vec3[${Oo.length}](${Oo.join(",")});
void main(){ vec2 q=vec2(-19.5,-10.5)+vUv*vec2(26.5,25.5); float a=textureLod(tNoise,q*.115+.31,1.).g, b=textureLod(tNoise,q*.33,1.5).r; vec2 w=q+(vec2(a,b)-.5)*1.1; float o=0.; for(int i=0;i<${Oo.length};i++){ vec2 d=(w-SPOT[i].xy)/SPOT[i].z; o=max(o,1.-dot(d,d)*.62); } vec2 e=min(vUv,1.-vUv); gl_FragColor=vec4(smoothstep(.32,.62,o*(.66+.50*b+.16*a))*step(.004,min(e.x,e.y)),0.,0.,1.); }`},zn=`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform float uT; uniform vec3 uCam; uniform vec2 uRes;
uniform float uSunI, uSkyI, uTorchI, uShaftI, uBeamI, uOpen, uCoolI, uDoorI, uDoorY;
uniform vec3 uSunDir, uTorchPos, uTorchDir, uBeamDir; uniform vec4 uHole; uniform vec3 uLid;
uniform mat4 uSunM, uTorchM, uBeamM;
uniform sampler2DShadow tSunS, tTorchS, tBeamS; uniform sampler2D tNoise, tStone, tMoss, tCanopy;
`,gi=`
#ifndef DOOR_K
#define DOOR_K 1. // \uBB38 \uB108\uBA38 \uD478\uB978 \uBE5B\uC744 \uBC1B\uB294 \uC815\uB3C4(\uC11D\uBB38\uC740 \uAD11\uC6D0 \uBC14\uB85C \uC606\uC774\uB77C \uC904\uC778\uB2E4)
#endif
#ifndef SH_N
#define SH_N 6
#endif
#define PI 3.14159265359
#define CANOPY_BOX vec4(-19.5,-10.5,26.5,25.5)
#define sat(x) clamp(x,0.,1.)
#define WATER_Y (-1.55)
// \uBCA0\uC774\uD06C \uAC12 \u2192 E/pi \uD658\uC0B0(\uBD80\uD638\uD654 \uBC30\uC728 x \uC5F0\uCD9C\uC6A9 \uC99D\uD3ED)
#define BK_SKY (1.20*1.15)
#define BK_SHAFT .55
#define BK_BEAM (.1019*2.15)
#define BK_OCU 2.5
const vec3 SUNC=vec3(1.,.80,.50), SKYC=vec3(.60,.86,.80), TORCHC=vec3(1.,.62,.315), COOLC=vec3(.20,.62,.66), BEAMC=vec3(1.,.83,.55), SHAFTC=vec3(.72,.90,.86);
float luma(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
// ---- \uADF8\uB9BC\uC790 ----
float shadow4(sampler2DShadow m, vec3 c, float r, float a){ // \uD68C\uC804\uD55C 4\uD0ED + \uD558\uB4DC\uC6E8\uC5B4 PCF
  if(any(greaterThan(abs(c-.5),vec3(.5)))) return 1.;
  float s=0.; float ca=cos(a)*r, sa=sin(a)*r; mat2 R=mat2(ca,sa,-sa,ca);
  for(int i=0;i<SH_N;i++){ float fi=float(i); float t=fi*2.39996, q=sqrt((fi+.5)/float(SH_N)); s+=textureLod(m,vec3(c.xy+R*(vec2(cos(t),sin(t))*q),c.z),0.); }
  return s/float(SH_N); }
// \uB098\uBB47\uC78E \uC0AC\uC774\uB85C \uC0C8\uB294 \uBE5B: \uD574 \uBC29\uD5A5\uC73C\uB85C \uD22C\uC601\uD55C \uC5BC\uB8E9(\uB85C\uB4DC\uD560 \uB54C \uD55C \uC7A5\uC73C\uB85C \uAD6C\uC6CC \uB454 tCanopy\uB97C \uC77D\uB294\uB2E4)
float canopy(vec3 P){ vec2 q=(P-uSunDir*(P.y/uSunDir.y)).xz; q+=.07*vec2(sin(uT*.5+q.y*.5),cos(uT*.43+q.x*.5)); return textureLod(tCanopy,(q-CANOPY_BOX.xy)/CANOPY_BOX.zw,0.).r; }
// ---- \uBCF4\uBB3C\uC2E4 \uBE5B\uAE30\uB465: \uB465\uADFC \uAD6C\uBA4D - \uBBF8\uB044\uB7EC\uC9C0\uB294 \uB3CC\uB69C\uAED1 ----
vec2 beamQ(vec3 P){ return P.xz+uBeamDir.xz*((uHole.y-P.y)/uBeamDir.y)-uHole.xz; }
float beamCookie(vec3 P){ float h=uHole.y-P.y; if(h<0.) return 0.; vec2 q=beamQ(P); float soft=.030+.0075*h;
  float a=atan(q.y,q.x); float R=uHole.w*(1.+.035*sin(a*5.+1.)+.022*sin(a*11.)); float d=length(q); if(d>R+soft) return 0.; float o=smoothstep(R+soft,R-soft,d); float l=length(q-uLid.xy);
  vec2 w=q+.03*vec2(sin(uT*.8+q.y*3.),cos(uT*.66+q.x*3.)); float lf=textureLod(tNoise,w*.17+.13,1.6).r*.6+textureLod(tNoise,w*.41+.52,1.6).g*.4; // \uAD6C\uBA4D \uC704\uB85C \uB4DC\uB9AC\uC6B4 \uB098\uBB47\uC78E
  o*=mix(1.,smoothstep(.34,.52,lf),smoothstep(.30,1.05,d/R)*.9);
  return o*smoothstep(uLid.z-soft,uLid.z+soft,l); }
// ---- \uD68C\uB791 \uCC9C\uC7A5 \uAD6C\uBA4D\uC73C\uB85C \uB5A8\uC5B4\uC9C0\uB294 \uBE5B ----
float shaftCookie(vec3 P){ vec2 q=P.xz-vec2(.62,-10.7)+vec2(.10,-.05)*(P.y-4.); float a=atan(q.y,q.x); return smoothstep(.60,.36,length(q*vec2(1.,.72))*(1.+.13*sin(a*3.+.6)+.07*sin(a*7.)))*smoothstep(4.4,3.6,P.y); }
// ---- \uD558\uB298(\uC815\uAE00 \uC548\uAC1C) ----
vec3 fogSky(vec3 d){ float s=max(dot(d,uSunDir),0.); vec3 c=mix(vec3(.050,.085,.072),vec3(.30,.40,.355),smoothstep(-.12,.62,d.y)); c+=vec3(1.,.80,.50)*(.30*s*s*s+.95*pow(s,14.)+2.2*pow(s,90.)); return c*uSkyI; }
vec3 skyRefl(vec3 r){ float t=smoothstep(.05,.85,r.y+.25*r.z); return mix(vec3(.030,.050,.040),vec3(.62,.80,.74),t*t)*uSkyI+SUNC*pow(max(dot(r,uSunDir),0.),40.)*uSkyI*1.5; }
// \uBB3C\uC5D0 \uBE44\uCCD0 \uC77C\uB801\uC774\uB294 \uBE5B\uADF8\uBB3C
vec3 causticC(vec2 p){ float a=textureLod(tNoise,p*.33+vec2(uT*.021,uT*.013),0.).g, b=textureLod(tNoise,p*.33*1.13+vec2(-uT*.017,uT*.019)+.5,0.).g; float k=1.-abs(a-b)*3.2; return vec3(pow(max(k,0.),7.)); }
// \uC0AC\uAC01 \uBC1C\uAD11\uBA74(\uBB38 \uB108\uBA38\uC758 \uBE5B)\uC774 \uC8FC\uB294 \uC870\uB3C4
float rectE(vec3 P,vec3 N,vec3 C,vec2 h,float face){ vec3 q=vec3(clamp(P.xy,C.xy-h,C.xy+h),C.z); vec3 L=mix(q,C,.5)-P; float d2=dot(L,L)+.05; L*=inversesqrt(d2); float A=4.*h.x*h.y; return A*sat(dot(N,L)*.75+.25)*sat(-L.z*face)/(PI*d2+A); }
`,Vd=`
struct Surf { vec3 P,N,V,alb; float rough,metal,ao,thin; vec4 bake; };
vec3 gSpec; // \uB9C8\uC9C0\uB9C9 \uC815\uBC18\uC0AC \uB204\uC801
void addL(Surf s, vec3 L, vec3 Li, vec3 F0, inout vec3 dif, inout vec3 spe){
  float nl=dot(s.N,L); float w=sat(nl); dif+=Li*(vec3(w)+s.thin*sat(-nl*.8+.15)*vec3(1.7,1.45,.45));
  if(w>0.){ vec3 H=normalize(L+s.V); float nh=sat(dot(s.N,H)), nv=max(dot(s.N,s.V),.02), vh=sat(dot(s.V,H)); float a=max(s.rough*s.rough,.006), a2=a*a; float d=nh*nh*(a2-1.)+1.; float D=a2/(PI*d*d); float k=a*.5; float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.); vec3 F=F0+(1.-F0)*pow(1.-vh,5.); spe+=Li*w*min(D*G,40.)*F; } }
#if ZONE==2
uniform samplerCube tProbe; uniform float uProbeI;
vec3 probe(vec3 P, vec3 R, float rough){ // \uC12C \uC704\uC5D0\uC11C \uCC0D\uC740 \uD658\uACBD\uC744 \uB3D4 \uD06C\uAE30\uC5D0 \uB9DE\uCDB0 \uC2DC\uCC28 \uBCF4\uC815
  vec3 c=vec3(0.,.55,-31.2); vec3 o=P-vec3(-1.3,-1.,-29.8); float b=dot(o,R), q=dot(o,o)-8.9*8.9; float t=-b+sqrt(max(b*b-q,0.)); vec3 d=P+R*t-c; d.x=-d.x; return textureLod(tProbe,d,.6+rough*6.4).rgb; }
// \uAE08\uC5D0 \uBE44\uCE58\uB294 \uBE5B\uAE30\uB465: \uBC18\uC0AC \uAD11\uC120\uC774 \uAE30\uB465 \uCD95\uC5D0 \uAC00\uAE4C\uC774 \uC9C0\uB0A0\uC218\uB85D \uBC1D\uC740 \uC138\uB85C\uC904\uC774 \uC120\uB2E4
vec3 beamRefl(vec3 P, vec3 R, float rough){ vec3 A=uHole.xyz, b=uBeamDir, oc=P-A; float bd=dot(b,R), bo=dot(b,oc), a=max(1.-bd*bd,.03), t=max(-(dot(oc,R)-bo*bd)/a,0.); vec3 q=oc+R*t; float d2=max(dot(q,q)-pow(dot(q,b),2.),0.), w=1.1+rough*1.6;
  return BEAMC*uBeamI*uOpen*.020*exp(-d2*1.3/(w*w))*smoothstep(.1,2.2,t)*smoothstep(WATER_Y-.4,WATER_Y+.6,q.y+A.y)/sqrt(a); }
#endif
vec3 shade(Surf s){
  vec3 dif=vec3(0), spe=vec3(0), amb=vec3(0), asp=vec3(0); vec3 F0=mix(vec3(.04),s.alb,s.metal); vec3 R=reflect(-s.V,s.N); float rn=ign(gl_FragCoord.xy)*6.2831; float nv=sat(dot(s.N,s.V));
  vec3 Fr=F0+(max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
#if ZONE==0
  // \uBC14\uAE65: \uAD6C\uC6CC \uB454 \uD558\uB298\uBE5B + \uB098\uBB47\uC78E \uC0AC\uC774 \uD587\uC0B4
  amb+=SKYC*uSkyI*s.bake.x*BK_SKY; asp+=skyRefl(R)*min(s.bake.x*1.6,1.)*mix(1.,.35,s.rough);
  if(uSunI>0.){ float c=canopy(s.P); if(c>0.){ vec4 q=uSunM*vec4(s.P+s.N*.05,1.); addL(s,uSunDir,SUNC*uSunI*c*shadow4(tSunS,q.xyz*.5+.5,.0011,rn),F0,dif,spe); } }
#endif
#if ZONE==1
  amb+=SKYC*uSkyI*s.bake.x*BK_SKY; amb+=SHAFTC*uShaftI*s.bake.y*BK_SHAFT;
  { float c=shaftCookie(s.P); if(c>0.) addL(s,normalize(vec3(.10,1.,.05)),SHAFTC*uShaftI*c*4.2,F0,dif,spe); }
  if(uDoorI>0.){ float y0=-1.02, y1=max(uDoorY,y0+.02); vec3 C=vec3(0.,(y0+y1)*.5,-20.75); vec2 h=vec2(1.2,(y1-y0)*.5); amb+=COOLC*uDoorI*rectE(s.P,s.N,C,h,1.)*2.2*DOOR_K;
    if(R.z<-.02){ vec3 q=s.P+R*((C.z-s.P.z)/R.z); float bl=.06+s.rough*s.rough*1.6*length(q-s.P); vec2 e=(h+bl*.5-abs(q.xy-C.xy))/bl; vec2 cv=min(vec2(1.),2.*h/bl); asp+=COOLC*uDoorI*sat(e.x)*sat(e.y)*cv.x*cv.y*1.25*DOOR_K; } }
#endif
#if ZONE==2
  { float r=s.bake.y; amb+=BEAMC*vec3(1.,mix(r,1.,.52),max(r,.10))*uBeamI*uOpen*s.bake.z*BK_BEAM; // \uAE30\uB465\uBE5B\uC774 \uB3CC\uACFC \uAE08\uC5D0 \uD295\uAE34 \uBE5B
    amb+=vec3(.50,.84,.90)*uSkyI*uOpen*s.bake.x*BK_OCU;                                              // \uAD6C\uBA4D\uC73C\uB85C \uB0B4\uB824\uC624\uB294 \uD558\uB298\uBE5B
    amb+=mix(COOLC,vec3(.34,.56,.60),.4)*uCoolI*(s.bake.x/(1.+14.*s.bake.x)*.62+.017*s.bake.w*(.7+.3*s.N.y)); }                                  // \uC5B4\uB460 \uC18D\uC758 \uC605\uC740 \uCCAD\uB85D
  if(uBeamI*uOpen>0.){ float c=beamCookie(s.P); if(c>0.){ vec4 q=uBeamM*vec4(s.P+s.N*.018,1.); addL(s,uBeamDir,BEAMC*uBeamI*c*shadow4(tBeamS,q.xyz*.5+.5,.0022,rn),F0,dif,spe); } }
  if(uOpen>0.){ vec3 q=s.P-vec3(-1.3,0.,-29.8); float w=smoothstep(WATER_Y,WATER_Y+.4,s.P.y)*exp(-(s.P.y-WATER_Y)*.20); vec2 cu=vec2(atan(q.z,q.x)*7.,s.P.y*1.1); amb+=vec3(1.,.80,.46)*causticC(mix(cu,s.P.xz*1.1,step(.6,s.N.y)))*w*uBeamI*uOpen*.0105*(.35+.65*sat(-s.N.y*.5+.8)); }
  asp+=(probe(s.P,R,s.rough)*mix(vec3(.030,.055,.060)*uCoolI,vec3(1.),uOpen)+beamRefl(s.P,R,s.rough))*mix(1.,s.bake.w,.6)*uProbeI;
#endif
  if(uTorchI>0.){ vec3 L=uTorchPos-s.P; float d2=dot(L,L); L*=inversesqrt(d2); float cone=smoothstep(.10,.55,dot(-L,uTorchDir)); float at=uTorchI/(d2+.55)*cone;
    if(at>.002){ vec4 q=uTorchM*vec4(s.P+s.N*.022,1.); vec3 c=q.xyz/q.w*.5+.5; addL(s,L,TORCHC*at*shadow4(tTorchS,c,.0042,rn),F0,dif,spe); }
    // \uD1B5\uB85C \uC548\uC5D0\uC11C \uD55C \uBC88 \uD295\uAE34 \uD683\uBD88\uBE5B
    vec3 B=uTorchPos+uTorchDir*1.5+vec3(0.,-.5,0.)-s.P; float b2=dot(B,B); amb+=TORCHC*vec3(1.,.82,.62)*uTorchI*.085/(b2*.55+1.)*(.55+.45*dot(s.N,B*inversesqrt(b2)))*(ZONE==0?.16:1.); }
  vec3 aoc=mix(vec3(s.ao),pow(vec3(max(s.ao,1e-4)),1.2-.6*sat(s.alb)),.6);
  vec3 kd=s.alb*(1.-s.metal)/PI; vec3 c=kd*(dif*mix(1.,s.ao,.55)+amb*aoc*PI*.9);
  if(s.metal>.5) c+=F0*amb*aoc*.16; // \uAC70\uCE5C \uAE08\uC18D\uC758 \uB113\uC740 \uBC18\uC0AC \uBCF4\uC815
  gSpec=spe*mix(1.,s.ao,.5)+(asp+amb*.10*(1.-s.rough))*Fr*s.ao; 
  return c+gSpec; }
// ---- \uC548\uAC1C ----
vec3 applyFog(vec3 c, vec3 P){
#if ZONE==2
  if(P.y<WATER_Y){ float dp=(WATER_Y-P.y)*(1.+length(uCam-P)/max(uCam.y-WATER_Y,.15)*.55); c*=exp(-dp*vec3(1.9,.62,.55)); c+=(COOLC*uCoolI*.004+vec3(.012,.040,.036)*uOpen*uBeamI*.030)*(1.-exp(-dp*.9)); }
#endif
 vec3 d=P-uCam; float Ln=length(d); d/=Ln; float z0=.4; float Le=uCam.z>z0?(P.z<z0?Ln*(uCam.z-z0)/(uCam.z-P.z):Ln):0.;
  if(Le>0.){ float hy=.5*(uCam.y+P.y); float de=.019*exp(-max(hy,0.)*.07)+.020*exp(-max(hy,0.)*.9); float n=textureLod(tNoise,vec2(P.x*.035+uT*.012,P.z*.05+P.y*.03),1.).r; float f=1.-exp(-pow(Le*de*(.65+.75*n),1.22)); c=mix(c,fogSky(d)*(.55+.45*smoothstep(0.,22.,Le)),f); }
  float Li=Ln-Le; if(Li>0.){ float k=1.-exp(-Li*(P.z<-21.?.013:.012)); vec3 g=vec3(0);
#if ZONE==2
    g=COOLC*uCoolI*.06+vec3(.58,.76,.72)*uBeamI*uOpen*.0078;
#else
    g=SKYC*uSkyI*.05*exp(min(P.z,0.)*.35)+TORCHC*uTorchI*.0016+COOLC*uDoorI*.10*smoothstep(-12.,-20.,P.z);
#endif
    c=mix(c,g,k); }
  return min(c,vec3(60.)); }
`,As=`
struct Mat { vec3 alb; float rough; vec3 n; float h; };
// s: \uB3CC \uD14D\uC2A4\uCC98(\uD569\uC131), ms: \uC774\uB07C \uD14D\uC2A4\uCC98, joint: \uC904\uB208 \uADFC\uC811\uB3C4 0..1, up: \uBC95\uC120 y, seed
void stoneMat(vec3 P, vec3 N, vec4 s, vec4 s2, vec4 ms, float joint, float tint, float tint2, out vec3 alb, out float rough, out vec2 slope, out float cav){
  vec4 m1=texture2D(tNoise,vec2(P.x+P.z,P.y*.9+P.z*.35)*.11+tint*.37); vec4 m2=texture2D(tNoise,vec2(P.x-P.z*.8,P.y+P.x*.3)*.37+.2);
  float h=s.r*.75+s2.r*.25; cav=smoothstep(.20,.62,h); slope=(s.gb*2.-1.)*1.05+(s2.gb*2.-1.)*.55;
  float fine=mix(s.a,s2.a,.5);
#if ZONE==0
  vec3 a=mix(vec3(.115,.105,.082),vec3(.235,.215,.172),sat(m1.g*1.2-.1+.25*(tint-.5))); a*=mix(.62,1.12,cav)*(.72+.56*fine); a=mix(a,a*vec3(1.16,.98,.78),tint2*.6);
  // \uAC80\uC740 \uC870\uB958 \uBB3C\uC790\uAD6D, \uC9C0\uC758\uB958
  float st=smoothstep(.42,.74,texture2D(tNoise,vec2((P.x+P.z)*.16,P.y*.055)).a*.75+m1.r*.35)*sat(1.15-N.y); a=mix(a,vec3(.022,.025,.019)*(.8+.5*fine),st*.80);
  float li=m2.b*smoothstep(.48,.66,m1.g); a=mix(a,mix(vec3(.30,.33,.25),vec3(.34,.24,.10),step(.72,tint2)),li*.62*cav);
  float inn=smoothstep(2.7,1.0,P.z)*smoothstep(3.4,2.4,abs(P.x)); a=mix(a,mix(vec3(.150,.128,.098),vec3(.300,.250,.182),sat(m1.g*1.2-.1))*mix(.50,1.12,cav)*(.66+.68*fine)*(1.-.45*st),inn); 
  float wet=(smoothstep(.50,.80,m1.r+.25*st)*.9+smoothstep(.5,-.1,P.y)*.5)*(1.-.4*inn); 
  float mo=sat(N.y*.75+.18)*1.15+joint*.75+(m1.r-.5)*1.7+(m2.g-.5)*.9-.52+smoothstep(2.2,-.2,P.y)*.42-.25*cav+.25*(1.-h)-inn*.75;
#endif
#if ZONE==1
  float dz=smoothstep(-1.,-9.,P.z); vec3 a=mix(vec3(.150,.128,.098),vec3(.315,.262,.190),sat(m1.g*1.15-.05+.30*(tint-.5))); a*=mix(.58,1.10,cav)*(.70+.60*fine); a=mix(a,a*vec3(1.14,.95,.74),tint2*.55);
  float st=smoothstep(.50,.78,texture2D(tNoise,vec2((P.x+P.z)*.20,P.y*.06+.4)).a*.8+m1.r*.30)*sat(1.1-abs(N.y)); a=mix(a,a*vec3(.26,.27,.24),st*.85);
  a=mix(a,vec3(.40,.38,.32),smoothstep(.70,.86,m2.r)*smoothstep(.55,.7,m1.g)*.45*(1.-st)); a*=mix(1.,.55,smoothstep(1.6,3.2,P.y-max(-1.02,0.)));
  float wet=smoothstep(.56,.80,m1.r+.2*st)*.85; 
  float mo=sat(N.y*.7+.15)+joint*.55+(m1.r-.5)*1.6+(m2.g-.5)*.9-.78-dz*.72-.2*cav+.55*smoothstep(1.7,.4,length((P.xz-vec2(.9,-10.7))*vec2(1.,.7)));
#endif
#if ZONE==2
  vec3 a=mix(vec3(.190,.168,.132),vec3(.36,.315,.245),sat(m1.g*1.2-.08+.30*(tint-.5))); a*=mix(.58,1.10,cav)*(.70+.60*fine); a=mix(a,a*vec3(1.12,.95,.76),tint2*.5);
  float st=smoothstep(.47,.74,texture2D(tNoise,vec2(atan(P.z+29.8,P.x+1.3)*.62,P.y*.045)).a*.8+m1.r*.32)*sat(1.15-N.y); a=mix(a,a*vec3(.22,.25,.21),st*.85);
  float wl=smoothstep(.75,.0,P.y-WATER_Y+.25*(m1.r-.5)); a=mix(a,vec3(.050,.066,.040)*(.7+.6*fine),wl*.75);
  float wet=smoothstep(.55,.80,m1.r+.2*st)*.8+wl*.9;
  float mo=sat(N.y*.6+.1)+joint*.45+(m1.r-.5)*1.6+(m2.g-.5)*.8-.92+wl*.35+smoothstep(4.,7.5,P.y)*.35-.2*cav; mo*=smoothstep(1.6,3.2,length(P-vec3(0.,0.,-33.1)));
#endif
  // \uC904\uB208: \uD759\uC774 \uB080 \uC5B4\uB450\uC6B4 \uD2C8
  a*=mix(1.,.30,joint*joint*.9); rough=mix(.94,.74,cav*.5)-.10*(fine-.5); 
  wet=sat(wet); a*=mix(1.,.60,wet); rough=mix(rough,.34+.22*(1.-cav),wet*.85);
  // \uC774\uB07C: \uB3C4\uD1B0\uD55C \uCFE0\uC158
  float mk=smoothstep(.02,.34,mo+(ms.r-.5)*.55); vec3 mc=mix(vec3(.018,.030,.006),mix(vec3(.060,.094,.018),vec3(.125,.135,.030),ms.a),ms.r)*(ZONE==0?1.25:.85); mc=mix(mc,mc*vec3(1.35,1.1,.8),smoothstep(.55,.8,m2.r));
  a=mix(a,mc,mk); rough=mix(rough,.93,mk); slope=mix(slope,(ms.gb*2.-1.)*1.5,mk*.9); cav=mix(cav,.35+.65*ms.r,mk);
  alb=a; }
`;var fn={lod:1,leaves:1,SH_N:6},Gd=[{lod:.22,aniso:1,SH_N:3,px:230400,canvas:93e4,msaa:0,ao:0,vol:8,volDiv:4,dof:16,mb:6,torch:512,sun:1536,beam:768,refl:.4,tex:.5,probe:96,leaves:.34,coins:[.5,9],motes:.3,farCoins:!1,reflFrom:14.7,reflOut:!1,warm:[1,6.2,9.8,13,15.2,18.6],probeAt:[],slow:1e9,min:1},{lod:.4,aniso:4,SH_N:4,px:62e4,canvas:13e5,msaa:2,ao:8,vol:12,volDiv:2,dof:32,mb:8,torch:768,sun:2048,beam:1024,refl:.4,tex:1,probe:128,leaves:.6,coins:[.8,12],motes:.6,farCoins:!1,reflFrom:10.6,reflOut:!0,warm:[.6,2.9,6.2,9.8,12.9,15.2,18.6],probeAt:[1,11],slow:30,min:.6},{lod:1,aniso:4,SH_N:6,px:105e4,canvas:21e5,msaa:4,ao:10,vol:18,volDiv:2,dof:48,mb:10,torch:1024,sun:3072,beam:1536,refl:.45,tex:1,probe:192,leaves:1,coins:[1,14],motes:1,farCoins:!1,reflFrom:10.6,reflOut:!0,warm:[.6,2.9,6.2,9.8,12.9,15.2,18.6],probeAt:[1,11],slow:30,min:.6},{lod:1,aniso:8,SH_N:6,px:21e5,canvas:37e5,msaa:4,ao:12,vol:24,volDiv:2,dof:56,mb:14,torch:1536,sun:4096,beam:2048,refl:.5,tex:1,probe:256,leaves:1,coins:[1,18],motes:1,farCoins:!0,reflFrom:10.6,reflOut:!0,warm:[.6,2.9,6.2,9.8,12.9,15.2,18.6],probeAt:[1,11],slow:30,min:.5}];function Wd(i){let e="";try{let t=i.getExtension("WEBGL_debug_renderer_info");e=String(i.getParameter(t?t.UNMASKED_RENDERER_WEBGL:i.RENDERER)).toLowerCase()}catch{}return/swiftshader|llvmpipe|softpipe|software|basic render/.test(e)?0:/mali|adreno|powervr|videocore/.test(e)||/android|iphone/i.test(navigator.userAgent)?1:/nvidia|geforce|rtx|quadro|radeon (rx|pro)|apple/.test(e)?3:2}var Ge={uT:{value:0},uCam:{value:new O},uRes:{value:new Re(1,1)},uSunI:{value:0},uSkyI:{value:1},uTorchI:{value:0},uShaftI:{value:0},uBeamI:{value:0},uOpen:{value:0},uCoolI:{value:0},uDoorI:{value:0},uDoorY:{value:1.43},uSunDir:{value:new O(...Oa).normalize()},uTorchPos:{value:new O},uTorchDir:{value:new O(0,0,-1)},uBeamDir:{value:new O(0,1,0)},uHole:{value:new ot},uLid:{value:new O(0,0,1.42)},uSunM:{value:new Je},uTorchM:{value:new Je},uBeamM:{value:new Je},tSunS:{value:null},tTorchS:{value:null},tBeamS:{value:null},tNoise:{value:null},tStone:{value:null},tMoss:{value:null},tCanopy:{value:null},tProbe:{value:null},uProbeI:{value:1},uEyeS:{value:0}},vb=zn+gi+Vd,xb=[];function kt({vs:i,fs:e,zone:t=0,defines:n={},uniforms:a={},side:s=En,depth:r=!0,...o}){let c={ZONE:t,SH_N:fn.SH_N,...n},l={...Ge,...a},h=new At({vertexShader:zn+i,fragmentShader:vb+e,defines:c,uniforms:l,side:s,...o});return r&&(h.userData.depth=new At({vertexShader:`#define DEPTH_ONLY
`+zn+i,fragmentShader:"void main(){ gl_FragColor=vec4(1.); }",defines:c,uniforms:l,side:Pt,colorWrite:!1})),xb.push(h),h}var yb=`
attribute vec4 aTan, aUVH, aSeed, aBake; varying vec3 vP, vN; varying vec4 vT, vUV, vSeed, vBake;
void main(){ vP=position; vN=normal; vT=aTan; vUV=aUVH*4.; vSeed=aSeed; vBake=aBake; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,_b=`
// \uACC4\uB2E8 \uB1CC\uBB38: \uC18C\uC6A9\uB3CC\uC774 \uAC08\uACE0\uB9AC\uC640 \uCE35\uACC4\uAC00 \uB9DE\uBB3C\uB9B0 12x8 \uBB38\uC591
float frc(ivec2 c){ c.x=((c.x%12)+12)%12; if(c.y<0||c.y>7) return 0.; const int R0[8]=int[8](0x000,0xFFE,0xF02,0xE7A,0xC4A,0x85A,0x042,0x07E); return float((R0[c.y]>>c.x)&1); }
float fret(vec2 p){ vec2 q=p-.5, i=floor(q), f=q-i; f=smoothstep(.22,.78,f); ivec2 c=ivec2(i); return mix(mix(frc(c),frc(c+ivec2(1,0)),f.x),mix(frc(c+ivec2(0,1)),frc(c+ivec2(1,1)),f.x),f.y); }
`,Mb=As+_b+`
varying vec3 vP, vN; varying vec4 vT, vUV, vSeed, vBake;
void main(){ vec3 N=normalize(vN), T=normalize(vT.xyz-N*dot(vT.xyz,N)), B=cross(N,T)*sign(vT.w); vec2 uv=vUV.xy+vSeed.xy*7.3; bool rt=vSeed.x>.5; if(rt) uv=uv.yx;
  vec4 s=texture2D(tStone,uv*.60), s2=texture2D(tStone,uv*2.7+.37), ms=texture2D(tMoss,uv*1.7);
  float de=min(vUV.z-abs(vUV.x),vUV.w-abs(vUV.y))+(s.r-.5)*.035; float joint=1.-smoothstep(.0,.060,de);
  vec3 a; float ro,cav; vec2 sl; stoneMat(vP,N,s,s2,ms,joint,vSeed.x,vSeed.y,a,ro,sl,cav); if(rt) sl=sl.yx;
  float hao=1.;
#if ZONE==2
  if(vSeed.w>.2){ // \uC0C8\uAE34 \uBB34\uB2AC: \uCC9C\uC7A5 \uC544\uB798 \uB760(w .3/.4)\uC640 \uC81C\uB2E8(w .8/1)
    bool al=vSeed.w>.7; float cs=al?.0212:.062; vec2 p=vec2(vUV.x+vUV.z,vUV.y)/cs+vec2(0.,4.); if(!al) p.y+=vSeed.w>.35?-5.:5.; float on=(al?1.:smoothstep(.0,.02,vUV.w-abs(vUV.y)))*step(abs(N.y),.5); const float e=.35; float h0=fret(p), hx=fret(p+vec2(e,0.))-fret(p-vec2(e,0.)), hy=fret(p+vec2(0.,e))-fret(p-vec2(0.,e)); float k=on*(al?1.:.8)*smoothstep(1.6,.5,fwidth(p.x)); sl=mix(sl,sl*.4,on*(al?1.:.3)); sl-=vec2(hx,hy)*k*.85; hao=mix(1.,mix(.42,1.,h0),k); a*=mix(1.,mix(.62,1.08,h0),k); if(al) a=mix(a,vec3(.40,.345,.26)*mix(.55,1.05,h0),.55); }
#endif
  Surf f; f.P=vP; f.N=normalize(N-(T*sl.x+B*sl.y)*.85); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=ro; f.metal=0.; f.thin=0.; vec4 bk=clamp(vBake,0.,1.); f.bake=bk*bk; f.bake.w=bk.w; f.ao=(.10+.90*bk.w)*mix(.45,1.,cav)*(1.-.55*joint*joint)*hao;
  gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`,Sb=`
attribute float aMat; attribute vec4 aBake; varying vec3 vP, vN; varying vec4 vBake; flat varying float vM;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vBake=aBake; vM=floor(aMat+.5); gl_Position=projectionMatrix*viewMatrix*w; }`,wb=`
void trip(vec3 P, vec3 N, float seed, out vec4 s, out vec4 s2, out vec4 ms, out mat3 ax, out vec3 w){
  vec3 dx=dFdx(P), dy=dFdy(P); w=max(pow(abs(N),vec3(5.))-.015,0.); w/=(w.x+w.y+w.z); s=vec4(0); s2=vec4(0); ms=vec4(0);
  for(int k=0;k<3;k++){ float q=k==0?w.x:k==1?w.y:w.z; if(q>0.){ vec2 u=k==0?P.zy:k==1?P.xz:P.xy, a=k==0?dx.zy:k==1?dx.xz:dx.xy, b=k==0?dy.zy:k==1?dy.xz:dy.xy; u+=seed;
    vec4 t=textureGrad(tStone,u*.60,a*.60,b*.60), t2=textureGrad(tStone,u*2.7+.37,a*2.7,b*2.7), t3=textureGrad(tMoss,u*1.7,a*1.7,b*1.7); s+=t*q; s2+=t2*q; ms+=t3*q; } } }
vec3 slopeN(vec3 N, vec3 w, vec2 sl){ return normalize(N-(w.x*vec3(0.,sl.y,sl.x)+w.y*vec3(sl.x,0.,sl.y)+w.z*vec3(sl.x,sl.y,0.))*.85); }
`,Eb=As+wb+`
varying vec3 vP, vN; varying vec4 vBake; flat varying float vM; uniform float uSeed, uEyeS;
void main(){ vec3 N=normalize(vN); vec4 s,s2,ms; mat3 ax; vec3 w; trip(vP,N,uSeed,s,s2,ms,ax,w);
  float joint=0., t1=fract(uSeed*.731), t2=fract(uSeed*.387);
#ifdef FACADE
  { float row=floor(vP.y/.78); float cx=(vP.x+.55*mod(row,2.))/1.34; vec2 b=vec2((.5-abs(fract(cx)-.5))*1.34,(.5-abs(fract(vP.y/.78)-.5))*.78); vec2 id=vec2(floor(cx),row); float fz=smoothstep(.35,.7,abs(N.z)); t1=mix(.5,fract(sin(dot(id,vec2(12.9,78.2)))*437.5),fz); t2=mix(.4,fract(t1*57.3),fz); float d=min(b.x,b.y)+(s.r-.5)*.05; joint=(1.-smoothstep(.006,.050,d))*smoothstep(.45,.75,abs(N.z))*.9; }
#endif
  vec3 a; float ro,cav; vec2 sl; stoneMat(vP,N,s,s2,ms,joint,t1,t2,a,ro,sl,cav);
#ifdef EYES
  float ey=vM>.5&&vM<1.5?1.:0.; a=mix(a,vec3(.010,.009,.008),ey); ro=mix(ro,.13,ey); sl*=1.-ey; cav=mix(cav,1.,ey);
#endif
  Surf f; f.P=vP; f.N=slopeN(N,w,sl); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=ro; f.metal=0.; f.thin=0.; vec4 bk=clamp(vBake,0.,1.); f.bake=bk*bk; f.bake.w=bk.w; f.ao=(.06+.94*bk.w)*mix(.45,1.,cav)*(1.-.5*joint);
  vec3 c=shade(f);
#ifdef EYES
  c+=ey*uTorchI*.05*vec3(1.,.55,.18)*pow(sat(dot(reflect(-f.V,N),normalize(uTorchPos-vP))),60.);
#if ZONE==2
  c+=ey*uEyeS*vec3(.07,1.,.55)*.42*pow(sat(dot(N,f.V)),7.); // \uAC70\uC0C1\uC758 \uB208
#endif
#endif
  gl_FragColor=vec4(applyFog(c,vP),1.); }`,zo=i=>kt({vs:yb,fs:Mb,zone:i}),Ba=(i,e,t={})=>kt({vs:Sb,fs:Eb,zone:i,defines:t,uniforms:{uSeed:{value:e}}});var Ho=`
precision highp float; precision highp int; varying vec2 vUv;
vec2 h22(vec2 p, float per){ p=mod(p,per); vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
float h21(vec2 p, float per){ p=mod(p,per); vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float gn(vec2 p, float per){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*f*(f*(f*6.-15.)+10.); vec4 g;
  for(int k=0;k<4;k++){ vec2 o=vec2(k&1,k>>1); g[k]=dot(normalize(h22(i+o,per)-.4999),f-o); }
  return mix(mix(g.x,g.y,u.x),mix(g.z,g.w,u.x),u.y)*1.41; }
float fbm(vec2 p, float per, int oct){ float a=.5,s=0.; for(int i=0;i<oct;i++){ s+=a*gn(p,per); p*=2.; per*=2.; a*=.5; } return s; }
vec3 wor(vec2 p, float per){ vec2 i=floor(p), f=fract(p); float a=9.,b=9.; vec2 q=vec2(0); for(int k=0;k<9;k++){ vec2 o=vec2(k%3,k/3)-1.; vec2 r=o+h22(i+o,per)-f; float d=dot(r,r); if(d<a){b=a;a=d;q=o;} else b=min(b,d); } return vec3(sqrt(a),sqrt(b),h21(i+q+7.,per)); }
`,Ab=Ho+`
void main(){ vec2 u=vUv; vec2 w=u+.020*vec2(fbm(u*6.+3.,6.,3),fbm(u*6.+9.,6.,3));
  float h=.62*fbm(u*3.,3.,4)+.16*fbm(w*14.,14.,4);
  float m=smoothstep(-.12,.26,fbm(u*5.+5.,5.,3));
  float P=13., G=.20, lo=.05, hi=.34, th=.42;              // \uD48D\uD654\uB85C \uD328\uC778 \uAD6C\uBA4D: \uD06C\uAE30\uAC00 \uB2E4\uB978 \uC138 \uBB34\uB9AC
  for(int i=0;i<3;i++){ vec3 a=wor(w*P+float(i)*.3,P); h-=G*mix(.25,1.,i<2?m:1.)*smoothstep(hi,lo,a.x)*step(th,a.z); P=i==0?31.:67.; G*=.48; hi+=.04; lo+=.03; th-=.06; }
  h+=.050*fbm(vec2(u.x*9.+u.y*3.,u.y*46.),92.,2)*smoothstep(.06,-.14,fbm(u*4.+1.7,4.,2)); // \uC815 \uC790\uAD6D
  vec3 k=wor(w*4.+.5*vec2(fbm(u*9.,9.,3),fbm(u*9.+4.,9.,3)),4.); h-=.16*smoothstep(.040,.0,k.y-k.x)*smoothstep(-.02,.16,fbm(u*3.+8.,3.,2)); // \uAE08
  h+=.034*mix(.45,1.3,m)*fbm(u*90.,90.,3)+.010*gn(u*256.,256.);
  gl_FragColor=vec4(h,0.,0.,1.); }`,Tb=Ho+`
void main(){ vec2 u=vUv; vec2 w=u+.03*vec2(fbm(u*8.,8.,3),fbm(u*8.+4.,8.,3)); float h=.35*fbm(u*4.,4.,3),P=8.,G=.62;
  for(int i=0;i<3;i++){ vec3 a=wor(w*P,P); h+=G*(1.-a.x*a.x*1.1)*(.6+.4*a.z); P=i==0?19.:47.; G*=.52; }
  h+=.11*fbm(u*128.,128.,2); gl_FragColor=vec4(h,0.,0.,1.); }`,jd=Ho+`
uniform sampler2D tH; uniform vec4 uP; // x \uB192\uC774\uBC30\uC728, y \uAE30\uC6B8\uAE30\uBC30\uC728, z \uACB0 \uC8FC\uD30C\uC218, w \uB192\uC774 \uC624\uD504\uC14B
void main(){ ivec2 s=textureSize(tH,0), p=ivec2(gl_FragCoord.xy); ivec2 X=ivec2(1,0),Y=ivec2(0,1);
  #define T(o) texelFetch(tH,(p+(o)+s)%s,0).r
  float h=T(ivec2(0)); vec2 d=vec2(T(X)-T(-X),T(Y)-T(-Y))*float(s.x)*.5;
  float f=.5+.9*fbm(vUv*uP.z,uP.z,4)+.35*gn(vUv*uP.z*4.,uP.z*4.);
  gl_FragColor=clamp(vec4(uP.w+h*uP.x,.5+d*uP.y,f),0.,1.); }`,qd={size:1024,height:Ab,pack:jd,p:[.72,.03,48,.5]},Xd={size:512,height:Tb,pack:jd,p:[.62,.022,16,0]},Kd={size:512,frag:Ho+`
void main(){ vec2 u=vUv; float r=.5+1.05*fbm(u*4.,4.,6); float g=.5+1.05*fbm(u*9.+3.3,9.,6);
  vec2 w=u+.03*vec2(fbm(u*7.,7.,4),fbm(u*7.+2.,7.,4)); vec3 a=wor(w*11.,11.),b=wor(w*23.,23.); float sp=max(smoothstep(.44,.30,a.x)*step(.55,a.z),.8*smoothstep(.42,.28,b.x)*step(.62,b.z)); sp*=.72+.5*fbm(u*40.,40.,3);
  float s=.5+1.1*(fbm(vec2(u.x*26.,u.y*2.),26.,2)*.6+fbm(vec2(u.x*58.+u.y,u.y*3.),58.,2)*.4+.35*fbm(u*6.,6.,3));
  gl_FragColor=clamp(vec4(r,g,sp,s),0.,1.); }`};var Go=new st;Go.setAttribute("position",new He(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));Go.setAttribute("uv",new He(new Float32Array([0,0,2,0,0,2]),2));var Jd=Go,Yd=new Ei,Rb=new ta,El=new ke(Go);El.frustumCulled=!1;Yd.add(El);function Zt(i,e,t){El.material=e,i.setRenderTarget(t),i.render(Yd,Rb)}var Wo="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",Vo=(i,e={})=>new At({vertexShader:Wo,fragmentShader:i,uniforms:e,depthTest:!1,depthWrite:!1});function Zd(i=1,e=8){return[qd,Xd,Kd].map(t=>{let n=Math.max(256,Math.round(t.size*i)),a=t.height&&Vo(t.height),s=t.height?Vo(t.pack,{tH:{value:null},uP:{value:new ot(...t.p)}}):Vo(t.frag);return{mats:a?[a,s]:[s],run(r){let o=new Dt(n,n,{type:Yt,format:Wt,depthBuffer:!1,generateMipmaps:!0,minFilter:On,magFilter:xt,wrapS:Ki,wrapT:Ki,anisotropy:e}),c;return a&&(c=new Dt(n,n,{type:un,format:oa,depthBuffer:!1,minFilter:lt,magFilter:lt}),Zt(r,a,c),s.uniforms.tH.value=c.texture),Zt(r,s,o),c&&(c.dispose(),a.dispose()),s.dispose(),o.texture}}})}function Qd(){let i=Vo(Bo.frag,{tNoise:{value:null}});return{mats:[i],run(e,t){let n=new Dt(Bo.size,Bo.size,{type:Yt,format:Wt,depthBuffer:!1,minFilter:xt,magFilter:xt});return i.uniforms.tNoise.value=t,Zt(e,i,n),i.dispose(),n.texture}}}var Ts=`
#ifndef VDIV
#define VDIV 2
#endif
uniform highp sampler2D tDepth; uniform vec2 uNF; uniform mat4 uInvVP; uniform vec4 uProj; // uProj: 1/P00, 1/P11, -, -
float linZ(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
float halfD(){ const int e=VDIV-1; ivec2 h=ivec2(gl_FragCoord.xy), p=h*VDIV, m=textureSize(tDepth,0)-1; float a=texelFetch(tDepth,min(p,m),0).r, b=texelFetch(tDepth,min(p+ivec2(e,0),m),0).r, c=texelFetch(tDepth,min(p+ivec2(0,e),m),0).r, d=texelFetch(tDepth,min(p+e,m),0).r; return ((h.x+h.y)&1)==0?min(min(a,b),min(c,d)):max(max(a,b),max(c,d)); }
`,$d=`uniform mat4 uReproj; uniform vec2 uRes2; uniform float uMB,uTS;
vec2 vel(vec2 uv,float d){ vec4 p=uReproj*vec4(uv*2.-1.,d*2.-1.,1.); vec2 v=(uv-(p.xy/p.w*.5+.5))*uMB*uRes2; return v*min(1.,uRes2.y*.05/max(length(v),1e-4)); }
`,yn=(i,e,t={})=>new At({vertexShader:Wo,fragmentShader:`precision highp float; precision highp int; varying vec2 vUv;
`+i,uniforms:e,defines:t,depthTest:!1,depthWrite:!1}),Ue=i=>({value:i}),jo=class{constructor(e,t){this.r=e,this.q=t,this.size=new Re;let n=this.S={tDepth:Ue(null),uNF:Ue(new Re(.05,90)),uInvVP:Ue(new Je),uProj:Ue(new ot),uView:Ue(new Je),uTex:Ue(new Re),tN:Ue(null),uTS:Ue(32),uRes2:Ue(new Re),uReproj:Ue(new Je),uMB:Ue(1),uDof:Ue(new O(20,5,20))};this.mAO=yn(Ts+`
      uniform vec2 uTex; uniform float uR; 
      vec3 vp(vec2 uv){ float z=linZ(textureLod(tDepth,uv,0.).r); return vec3((uv*2.-1.)*uProj.xy*z,z); }
      void main(){ vec3 p=vp(vUv); if(p.z>40.){ gl_FragColor=vec4(1.,p.z,0.,1.); return; }
        vec3 l=vp(vUv-vec2(uTex.x,0.)),r=vp(vUv+vec2(uTex.x,0.)),b=vp(vUv-vec2(0.,uTex.y)),t=vp(vUv+vec2(0.,uTex.y));
        vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p; vec3 n=normalize(cross(dy,dx));
        float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831; float R=mix(.35,.9,smoothstep(3.,14.,p.z)); float sr=min(R/(p.z*uProj.y*2.),.16); float o=0.;
        for(int i=0;i<AO_N;i++){ float f=(float(i)+.5)/float(AO_N); float an=a+f*6.2831*7.; vec2 q=vUv+vec2(cos(an)*uTex.x/uTex.y,sin(an))*sr*f; vec3 v=vp(q)-p; float vv=dot(v,v), vn=dot(v,n); float g=max(R*R-vv,0.); o+=g*g*g*max((vn-.012-.0025*p.z)/(vv+.006),0.); }
        float A=max(0.,1.-o*5./(pow(R,6.)*float(AO_N))*R*.62); gl_FragColor=vec4(A,p.z,0.,1.); }`,{...n,uR:Ue(.5)},{AO_N:t.ao||10}),this.mAOb=yn("uniform sampler2D tA; uniform vec2 uD; void main(){ vec2 c=textureLod(tA,vUv,0.).rg; float s=c.r,w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 t=textureLod(tA,vUv+uD*float(i),0.).rg; float k=exp(-float(i*i)*.12)*max(0.,1.-abs(t.g-c.g)/(c.g*.035+.02)); s+=t.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,0.,1.); }",{tA:Ue(null),uD:Ue(new Re)}),this.mVol=new At({vertexShader:Wo,defines:{ZONE:3,NS:t.vol||20,VDIV:t.volDiv||2},uniforms:{...Ge,...n},depthTest:!1,depthWrite:!1,fragmentShader:zn+gi+`varying vec2 vUv;
`+Ts+`
      float hg(float c,float g){ float k=1.+g*g-2.*g*c; return (1.-g*g)/(12.566*k*sqrt(k)); }
      void main(){ float dz=halfD(); vec4 w=uInvVP*vec4(vUv*2.-1.,dz*2.-1.,1.); vec3 e=w.xyz/w.w-uCam; float L=length(e); vec3 d=e/L; float j=ign(gl_FragCoord.xy+uT*0.); vec3 s=vec3(0.); float n=float(NS);
        if(uSunI>0.&&uCam.z>2.5){ float m=min(L,30.); if(d.z<0.) m=min(m,(uCam.z+.6)/-d.z); float a=0.; for(int i=0;i<NS;i++){ float u=(float(i)+j)/n; float t=m*u; vec3 P=uCam+d*t; float c=canopy(P); if(c>0.){ vec4 q=uSunM*vec4(P,1.); vec3 k=q.xyz*.5+.5; float sh=any(greaterThan(abs(k-.5),vec3(.5)))?1.:textureLod(tSunS,k,0.); a+=c*sh*exp(-t*.030)*(.45+1.1*textureLod(tNoise,P.xz*.06+vec2(P.y*.08-uT*.01,uT*.016),1.).r)*exp(-max(P.y-2.,0.)*.05); } } s+=SUNC*uSunI*a*m/n*.0098*smoothstep(2.6,5.5,uCam.z)*(hg(dot(d,uSunDir),.62)*2.6+.045); }
        if(uTorchI>0.&&uCam.z<4.){ float m=min(L,11.); float a=0.; for(int i=0;i<NS/2;i++){ float u=(float(i)+j)/(n*.5); u*=u; float t=.25+m*u; if(t>L) break; vec3 P=uCam+d*t; vec3 l=uTorchPos-P; float d2=dot(l,l); vec4 q=uTorchM*vec4(P,1.); vec3 k=q.xyz/q.w*.5+.5; a+=textureLod(tTorchS,k,0.)/(d2+.8)*(.35+1.3*textureLod(tNoise,P.zy*.21+vec2(uT*.05,-uT*.03),0.).g)*2.*sqrt(max(u,.004))*m/(n*.5); } s+=TORCHC*uTorchI*a*.0016*smoothstep(4.,1.5,uCam.z)*mix(.3,1.,smoothstep(-21.,-19.6,uCam.z)); }
        if(uShaftI>0.&&uCam.z>-11.65&&d.z<0.){ float t0=max((uCam.z+9.7)/-d.z,0.), t1=min(L,(uCam.z+11.7)/-d.z); if(t1>t0){ float a=0.; for(int i=0;i<10;i++){ float t=mix(t0,t1,(float(i)+j)*.1); vec3 P=uCam+d*t; a+=shaftCookie(P)*(.4+1.2*textureLod(tNoise,P.xy*vec2(.35,.16)+vec2(P.z*.3,uT*.03),0.).g); } s+=SHAFTC*uShaftI*a*(t1-t0)*.1*.085; } }
        if(uDoorI>0.&&uCam.z<4.){ float y0=-1.02; vec3 C=vec3(0.,(y0+uDoorY)*.5,-20.7); float hh=max((uDoorY-y0)*.5,.01); float t=clamp(dot(C+vec3(0.,0.,2.2)-uCam,d),0.,L); vec3 q=uCam+d*t-C; float g=exp(-dot(q*vec3(.9,.8,.42),q)*.32); s+=COOLC*uDoorI*g*.055*hh*smoothstep(-20.7,-16.5,uCam.z)*smoothstep(4.,2.,uCam.z); }
        if(uBeamI>0.&&uCam.z<-7.){ vec3 A=uHole.xyz, b=uBeamDir; vec3 oc=uCam-A; float bd=dot(b,d),bo=dot(b,oc); float a=1.-bd*bd, h=dot(oc,d)-bo*bd, c=dot(oc,oc)-bo*bo-1.75*1.75; float q=h*h-a*c;
          float near=max(c,0.); // \uAE30\uB465 \uB458\uB808\uC758 \uC605\uC740 \uC0B0\uB780\uAD11
          if(q>0.&&uOpen>0.){ q=sqrt(q); float t0=max((-h-q)/a,0.), t1=min((-h+q)/a,L); if(t1>t0){ float v=0.; for(int i=0;i<NS;i++){ float t=mix(t0,t1,(float(i)+j)/n); vec3 P=uCam+d*t; if(P.y<WATER_Y) break; float k=beamCookie(P); if(k>0.){ vec4 m=uBeamM*vec4(P,1.); vec3 r=m.xyz*.5+.5; float sh=any(greaterThan(abs(r-.5),vec3(.5)))?1.:textureLod(tBeamS,r,0.); vec2 bq=beamQ(P); float sk=textureLod(tNoise,bq*.30+vec2(uT*.004,0.),1.).r*.55+textureLod(tNoise,bq*.85+.3,1.).g*.45; float du=textureLod(tNoise,P.xy*vec2(.21,.17)+vec2(P.z*.13+uT*.010,uT*.016),1.).r; float f=smoothstep(.22,.78,sk)*(.55+.9*du); v+=k*sh*(.10+1.05*f)*mix(.30,1.,smoothstep(.6,3.2,P.y)); } } s+=BEAMC*uBeamI*v*(t1-t0)/n*.0072; } }
          float tc=clamp(-h/max(a,.02),0.,L); vec3 P=uCam+d*tc; vec3 ax=P-A; float r2=dot(ax,ax)-pow(dot(ax,b),2.); s+=mix(vec3(1.,.72,.38),vec3(1.),.25)*uBeamI*uOpen*.0060/(1.+r2*.55)*smoothstep(-2.,0.,P.y+.6); }
        gl_FragColor=vec4(min(s,vec3(30.)),linZ(dz)); }`}),this.mVolB=yn("uniform sampler2D tA; uniform vec2 uD; void main(){ vec4 c=textureLod(tA,vUv,0.); vec3 s=c.rgb; float w=1.; for(int i=-4;i<=4;i++){ if(i==0) continue; vec4 t=textureLod(tA,vUv+uD*float(i),0.); float k=exp(-float(i*i)*.10)*max(0.,1.-abs(t.a-c.a)/(c.a*.10+.05)); s+=t.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }",{tA:Ue(null),uD:Ue(new Re)}),this.mComp=yn(Ts+`uniform sampler2D tC,tAO,tV; uniform vec2 uTex; uniform vec3 uDof; uniform float uAOk;
      vec3 scat(float z){ vec2 hs=vec2(textureSize(tV,0)), p=vUv*hs-.5, f=fract(p); ivec2 b=ivec2(floor(p)); vec3 v=vec3(0.); float W=0.; // \uB0AE\uC740 \uD574\uC0C1\uB3C4 \uBC84\uD37C\uC758 \uAE4A\uC774 \uC778\uC9C0 \uC5C5\uC0D8\uD50C
        for(int i=0;i<4;i++){ ivec2 o=ivec2(i&1,i>>1); vec2 w2=mix(1.-f,f,vec2(o)); vec4 t=texelFetch(tV,clamp(b+o,ivec2(0),ivec2(hs)-1),0); float k=(w2.x*w2.y+.001)/(.008+abs(t.a-z)/z); v+=t.rgb*k; W+=k; } return v/W; }
      float zAt(ivec2 p){ return linZ(texelFetch(tDepth,clamp(p,ivec2(0),textureSize(tDepth,0)-1),0).r); }
      void main(){ ivec2 ip=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(tC,ip,0); float z=zAt(ip), ao=1.; vec3 v=scat(z);
        // \uC0B0\uB780\uAD11\uC740 \uAE4A\uC774 \uD55C \uAC12\uC73C\uB85C \uAC08\uB824 \uC724\uACFD\uC5D0 \uACC4\uB2E8\uC774 \uC9C4\uB2E4. \uAE4A\uC774\uAC00 \uB04A\uAE30\uB294 \uACF3\uC5D0\uC11C\uB294 \uC774\uC6C3\uC758 \uAE4A\uC774\uB85C\uB3C4 \uACC4\uC0B0\uD574 \uC11E\uB294\uB2E4
        vec4 n=vec4(zAt(ip+ivec2(1,0)),zAt(ip-ivec2(1,0)),zAt(ip+ivec2(0,1)),zAt(ip-ivec2(0,1))), r=abs(n-z)/min(n,vec4(z)); if(max(max(r.x,r.y),max(r.z,r.w))>.08) v=v*.4+(scat(n.x)+scat(n.y)+scat(n.z)+scat(n.w))*.15;
#if AO_ON
        vec2 hs=vec2(textureSize(tAO,0)), p=vUv*hs-.5, f=fract(p); ivec2 b=ivec2(floor(p)); float W=0.; ao=0.;
        for(int i=0;i<4;i++){ ivec2 o=ivec2(i&1,i>>1); vec2 w2=mix(1.-f,f,vec2(o)); vec2 a=texelFetch(tAO,clamp(b+o,ivec2(0),ivec2(hs)-1),0).rg; float k=(w2.x*w2.y+.001)/(.02+abs(a.g-z)/z); ao+=a.r*k; W+=k; } ao/=W;
#endif
        float ak=uAOk*exp(-z*.035); vec3 col=c.rgb*mix(1.,ao,ak)+v; col=mix(vec3(0.),col,greaterThanEqual(col,vec3(0.))); float coc=uDof.x*(1./uDof.y-1./z); gl_FragColor=vec4(clamp(col,0.,80.),clamp(coc,-uDof.z,uDof.z)); }`,{...n,tC:Ue(null),tAO:Ue(null),tV:Ue(null),uAOk:Ue(.8)},{AO_ON:t.ao?1:0}),this.mHalf=yn("uniform sampler2D tC; uniform vec2 uTex; void main(){ vec4 s=vec4(0.); float cm=0.,wn=0.; for(int i=0;i<4;i++){ vec4 t=textureLod(tC,vUv+(vec2(i&1,i>>1)-.5)*uTex,0.); float w=1./(1.+max(t.r,max(t.g,t.b))*.25); s+=vec4(t.rgb*w,w); cm=abs(t.a)>abs(cm)?t.a:cm; } gl_FragColor=vec4(s.rgb/s.w,cm*.5); }",{tC:Ue(null),uTex:Ue(new Re)}),this.mTile=yn(Ts+$d+`uniform vec3 uDof; void main(){ vec2 t=floor(gl_FragCoord.xy), bv=vec2(0.); float bl=-1., nc=0.; ivec2 m=ivec2(uRes2)-1;
        for(int y=0;y<TN;y++)for(int x=0;x<TN;x++){ ivec2 p=min(ivec2((t+(vec2(x,y)+.5)/float(TN))*uTS),m); float d=texelFetch(tDepth,p,0).r; vec2 v=vel((vec2(p)+.5)/uRes2,d); float l=dot(v,v); if(l>bl){ bl=l; bv=v; } nc=max(nc,uDof.x*(1./linZ(d)-1./uDof.y)); } gl_FragColor=vec4(bv,min(nc,uDof.z)*.5,1.); }`,n,{TN:t.dof>20?8:5}),this.mNbr=yn("uniform sampler2D tC; void main(){ ivec2 p=ivec2(gl_FragCoord.xy), m=textureSize(tC,0)-1; vec2 bv=vec2(0.); float bl=-1., nc=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 t=texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),m),0).xyz; float l=dot(t.xy,t.xy); if(l>bl){ bl=l; bv=t.xy; } nc=max(nc,t.z); } gl_FragColor=vec4(bv,nc,1.); }",{tC:Ue(null)}),this.mDof=yn(`uniform sampler2D tC,tN; uniform vec2 uPx; uniform float uMax,uEdge,uTS;
      float ed(vec2 uv){ vec2 p=uv*2.-1.; return uEdge*smoothstep(.45,1.5,p.x*p.x+p.y*p.y*.5); }
      void main(){ vec4 c=textureLod(tC,vUv,0.); float e=ed(vUv), c0=abs(c.a)+e, kx=smoothstep(.25,.9,-c.a), nt=texelFetch(tN,min(ivec2(gl_FragCoord.xy*2./uTS),textureSize(tN,0)-1),0).z; float R=min(uMax,max(c0,nt>.25?nt+e:0.)); if(R<.35){ gl_FragColor=vec4(0.); return; }
        float n=clamp(R*R*2.2,min(12.,float(DOF_N)),float(DOF_N)), st=R*R/(2.*n), rad=sqrt(st), A=R*R/n, a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;
        vec3 fc=c.rgb*(1.-kx), nc=c.rgb*kx; float ft=1.-kx, nw=kx, cov=kx*min(1.,A/(c0*c0+1e-3));
        for(int i=0;i<DOF_N;i++){ if(rad>R) break; a+=2.39996323; vec4 t=textureLod(tC,vUv+vec2(cos(a)*.84,sin(a))*rad*uPx,0.); float cs=abs(t.a)+e, kn=smoothstep(.25,.9,-t.a);
          float w=kn*smoothstep(rad-.6,rad+.6,cs); nc+=t.rgb*w; nw+=w; cov+=w*min(1.,A/(cs*cs+1e-3));
          float q=1.-kn, cf=t.a>c.a?min(cs,c0*2.):cs, m=max(smoothstep(rad-.6,rad+.6,cf),kx); fc+=mix(fc/max(ft,1e-3),t.rgb,m)*q; ft+=q; rad+=st/rad; }
        cov=ft<.02?1.:min(1.,cov*1.12); float af=max(smoothstep(.35,1.1,c0),kx), al=1.-(1.-af)*(1.-cov); gl_FragColor=vec4(fc/max(ft,1e-3)*af*(1.-cov)+nc/max(nw,1e-3)*cov,al); }`,{tC:Ue(null),tN:n.tN,uTS:n.uTS,uPx:Ue(new Re),uMax:Ue(12),uEdge:Ue(.9)},{DOF_N:t.dof||56}),this.mDofB=yn("uniform sampler2D tC,tN; uniform float uTS; void main(){ ivec2 p=ivec2(gl_FragCoord.xy), m=textureSize(tC,0)-1; vec4 c=texelFetch(tC,p,0); if(c.a<.02&&texelFetch(tN,min(ivec2(gl_FragCoord.xy*2./uTS),textureSize(tN,0)-1),0).z<.25){ gl_FragColor=c; return; } vec4 s=vec4(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) s+=texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),m),0); gl_FragColor=s/9.; }",{tC:Ue(null),tN:n.tN,uTS:n.uTS}),this.mMB=yn(Ts+$d+`uniform sampler2D tC,tD,tN;
#define sat(x) clamp(x,0.,1.)
      vec3 col(vec2 uv){ vec4 d=textureLod(tD,uv,0.), c=textureLod(tC,uv,0.); return d.a<.004?c.rgb:mix(c.rgb,d.rgb/d.a,max(d.a,smoothstep(.7,2.2,abs(c.a)))); }
      void main(){ float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec2 vn=texelFetch(tN,clamp(ivec2(gl_FragCoord.xy/uTS+(vec2(j,fract(j*7.31))-.5)*.5),ivec2(0),textureSize(tN,0)-1),0).xy; vec3 s=col(vUv); if(dot(vn,vn)<1.){ gl_FragColor=vec4(s,1.); return; }
        float dz=textureLod(tDepth,vUv,0.).r, z0=linZ(dz); vec2 v0=vel(vUv,dz); float h0=max(length(v0),.5)*.5; vec2 dc=h0>.6?v0:vn; float w=float(MB_N)/(60.*h0); s*=w;
        for(int i=0;i<MB_N;i++){ vec2 o=((i&1)==0?vn:dc)*((float(i)+j)/float(MB_N)-.5), q=vUv+o/uRes2; float d=textureLod(tDepth,q,0.).r, z=linZ(d), hq=max(length(vel(q,d)),.5)*.5, r=length(o), k=(z-z0)*12./min(z,z0);
          float a=sat(1.-k)*sat(1.-r/hq)+sat(1.+k)*sat(1.-r/h0)+2.*(1.-smoothstep(.95*hq,1.05*hq,r))*(1.-smoothstep(.95*h0,1.05*h0,r)); s+=col(q)*a; w+=a; } gl_FragColor=vec4(s/w,1.); }`,{...n,tC:Ue(null),tD:Ue(null)},{MB_N:t.mb||12}),this.mDown=yn(`uniform sampler2D tC; uniform vec2 uPx; uniform float uFirst; vec3 S(vec2 o){ return textureLod(tC,vUv+o*uPx,0.).rgb; } float K(vec3 c){ return 1./(1.+max(c.r,max(c.g,c.b))); }
      void main(){ vec3 a=S(vec2(-1,-1)),b=S(vec2(1,-1)),c=S(vec2(-1,1)),d=S(vec2(1,1)),e=S(vec2(0)),f=S(vec2(-2,0)),g=S(vec2(2,0)),h=S(vec2(0,-2)),i=S(vec2(0,2)); vec3 r;
        if(uFirst>.5){ float ka=K(a),kb=K(b),kc=K(c),kd=K(d),ke=K(e); r=(a*ka+b*kb+c*kc+d*kd+e*ke)/(ka+kb+kc+kd+ke); r=min(r,vec3(24.)); } else r=(a+b+c+d)*.15+e*.16+(f+g+h+i)*.06; gl_FragColor=vec4(r,1.); }`,{tC:Ue(null),uPx:Ue(new Re),uFirst:Ue(0)}),this.mUp=yn("uniform sampler2D tC,tB; uniform vec2 uPx; uniform float uK; void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; s+=textureLod(tC,vUv+vec2(x,y)*uPx*1.2,0.).rgb*w; } gl_FragColor=vec4(mix(textureLod(tB,vUv,0.).rgb,s,uK),1.); }",{tC:Ue(null),tB:Ue(null),uPx:Ue(new Re),uK:Ue(.6)}),this.mFilm=yn(`uniform sampler2D tC,tB,tB2; uniform vec2 uRes2,uSrc; uniform float uSharp,uExp,uTime,uFade,uGrain,uWarm,uCoolG,uVig,uFlash;
      float h(vec2 p){ vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
      float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
#if FXAA
      vec3 sq(vec2 uv){ vec3 c=textureLod(tC,uv,0.).rgb*uExp; return c/(1.+max(c.r,max(c.g,c.b))); } // \uBC1D\uAE30\uB97C \uB20C\uB7EC \uACBD\uACC4\uB97C \uACE0\uB974\uAC8C \uC7B0\uB2E4
      vec3 fxaa(vec2 uv){ const vec3 K=vec3(.3,.6,.1); vec2 e=uSrc*.5; float a=sqrt(dot(sq(uv-e),K)), b=sqrt(dot(sq(uv+vec2(e.x,-e.y)),K)), c=sqrt(dot(sq(uv+vec2(-e.x,e.y)),K)), d=sqrt(dot(sq(uv+e),K)); vec2 g=vec2((c+d)-(a+b),(a+c)-(b+d)); g.x=-((a+b)-(c+d));
        float lo=min(min(a,b),min(c,d)), hi=max(max(a,b),max(c,d)); vec2 D=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078)),-6.,6.)*uSrc; vec3 p=.5*(sq(uv-D*.16667)+sq(uv+D*.16667)), q=p*.5+.25*(sq(uv-D*.5)+sq(uv+D*.5)); float l=sqrt(dot(q,K)); vec3 r=l<lo||l>hi?p:q; return r/max(1.-max(r.r,max(r.g,r.b)),.01)/uExp; }
#endif
      vec3 rrt(vec3 v){ vec3 a=v*(v+.0245786)-.000090537; vec3 b=v*(.983729*v+.4329510)+.238081; return a/b; }
      vec3 aces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=rrt(c); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
      void main(){ vec2 p=vUv*2.-1.; float asp=uRes2.x/uRes2.y; float r2=p.x*p.x*.62+p.y*p.y*.38; vec2 uv=(p*(1.+.030*r2)/1.030)*.5+.5; vec2 ca=p*r2*.0016;
#if FXAA
        vec3 c=fxaa(uv);
#else
        vec3 c=vec3(textureLod(tC,uv+ca,0.).r,textureLod(tC,uv,0.).g,textureLod(tC,uv-ca,0.).b);
#endif
        if(uSharp>0.){ vec3 n=(textureLod(tC,uv+vec2(uSrc.x,0.),0.).rgb+textureLod(tC,uv-vec2(uSrc.x,0.),0.).rgb+textureLod(tC,uv+vec2(0.,uSrc.y),0.).rgb+textureLod(tC,uv-vec2(0.,uSrc.y),0.).rgb)*.25; float a=dot(c,vec3(.3,.6,.1)), b=dot(n,vec3(.3,.6,.1)); c*=clamp(1.+uSharp*(a-b)/(a+b+.004)*2.,.75,1.3); } // \uD655\uB300\uD560 \uB54C\uB9CC: \uACBD\uACC4\uB97C \uC870\uAE08 \uB610\uB837\uD558\uAC8C
        vec3 b=textureLod(tB,uv,0.).rgb, b2=textureLod(tB2,uv,0.).rgb; c=mix(c,b,.055)+max(b2-.9,0.)*vec3(1.,.42,.16)*.022; c+=b2*.018;
        c*=uExp; c*=1.-uVig*smoothstep(.15,1.35,r2); c+=uFlash;
        // \uB178\uCD9C \uB4A4 \uD654\uC774\uD2B8\uBC38\uB7F0\uC2A4: \uBC14\uAE65\uC740 \uC11C\uB298\uD558\uAC8C, \uBCF4\uBB3C\uC740 \uB530\uB73B\uD558\uAC8C
        c*=mix(vec3(1.),vec3(.93,1.0,1.03),uCoolG); c*=mix(vec3(1.),vec3(1.045,1.0,.93),uWarm);
        c=aces(c*1.05); float l=dot(c,vec3(.2126,.7152,.0722));
        c=mix(c,c*mix(vec3(.84,1.03,1.05),vec3(.93,1.0,1.06),uWarm),(1.-smoothstep(0.,.34,l))*.55);  // \uADF8\uB298\uC740 \uCC28\uAC11\uAC8C
        c*=mix(vec3(1.),vec3(1.035,1.0,.93),smoothstep(.30,.85,l)*.8);                                 // \uD558\uC774\uB77C\uC774\uD2B8\uB294 \uB530\uB73B\uD558\uAC8C
        c=mix(c,c*c*(3.-2.*c),.34); l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.10),0.);
        c=pow(c,vec3(1./2.2));
        float fr=floor(uTime*24.); vec2 gp=gl_FragCoord.xy*(1080./uRes2.y)/1.35+vec2(h(vec2(fr,2.3)),h(vec2(fr,7.9)))*977.; float g=(gn(gp)+gn(gp*1.93+17.)*.62+gn(gp*3.71+51.)*.38-1.)*1.35; float lg=clamp(l*1.6,0.,1.); c+=g*uGrain*mix(.45,1.,4.*lg*(1.-lg)); 
        c+=(h(gl_FragCoord.xy+fr)-.5)/255.; gl_FragColor=vec4(c*uFade,1.); }`,{tC:Ue(null),tB:Ue(null),tB2:Ue(null),uRes2:Ue(new Re),uSrc:Ue(new Re),uSharp:Ue(0),uExp:Ue(1),uTime:Ue(0),uFade:Ue(1),uGrain:Ue(.034),uWarm:Ue(0),uCoolG:Ue(0),uVig:Ue(.42),uFlash:Ue(0)},{FXAA:t.msaa?0:1}),this.materials=[...t.ao?[this.mAO,this.mAOb]:[],this.mVol,this.mVolB,this.mComp,this.mTile,this.mNbr,this.mHalf,this.mDof,this.mDofB,this.mMB,this.mDown,this.mUp,this.mFilm]}setSize(e,t,n=e,a=t){if(this.cw=n,this.ch=a,this.w===e&&this.h===t)return;this.w=e,this.h=t,this.dispose();let s=sn,r=(y,b,g={})=>new Dt(Math.max(1,y),Math.max(1,b),{type:s,format:Wt,depthBuffer:!1,minFilter:xt,magFilter:xt,...g}),o=Math.ceil(e/2),c=Math.ceil(t/2);this.main=new Dt(e,t,{type:s,format:Wt,samples:this.q.msaa,minFilter:xt,magFilter:xt,depthTexture:new vn(e,t,cn)}),this.main.depthTexture.minFilter=this.main.depthTexture.magFilter=lt;let l=this.q.volDiv||2,h=Math.ceil(e/l),f=Math.ceil(t/l);this.ao=this.q.ao?[r(o,c,{format:Bn}),r(o,c,{format:Bn})]:[],this.vol=[r(h,f),r(h,f)],this.ts=Math.max(8,32*t/1080);let d={type:s,minFilter:lt,magFilter:lt};this.tile=[0,1].map(()=>r(Math.ceil(e/this.ts),Math.ceil(t/this.ts),d)),this.comp=r(e,t),this.half=r(o,c),this.dof=r(o,c),this.dofB=r(o,c),this.mb=r(e,t),this.bloom=[];let u=o,v=c;for(let y=0;y<6;y++)this.bloom.push({d:r(u,v),u:r(u,v)}),u=Math.max(2,Math.ceil(u/2)),v=Math.max(2,Math.ceil(v/2))}dispose(){for(let e of[this.main,...this.ao||[],...this.vol||[],...this.tile||[],this.comp,this.half,this.dof,this.dofB,this.mb,...(this.bloom||[]).flatMap(t=>[t.d,t.u])])e&&(e.depthTexture?.dispose(),e.dispose())}render(e,t,n,a=null){let s=this.r,r=this.S,{w:o,h:c}=this,l=this.half.width,h=this.half.height;r.tDepth.value=this.main.depthTexture,r.uNF.value.set(e.near,e.far);let f=new Je().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse);r.uInvVP.value.copy(f).invert(),r.uProj.value.set(1/e.projectionMatrix.elements[0],1/e.projectionMatrix.elements[5],0,0),r.uTex.value.set(1/l,1/h),r.uRes2.value.set(o,c),r.uTS.value=this.ts,r.uReproj.value.multiplyMatrices(t,r.uInvVP.value),r.uMB.value=n.mb??1;let d=(x,w,M)=>{x.uniforms.tA.value=w.texture,x.uniforms.uD.value.set(1/w.width,0),Zt(s,x,M),x.uniforms.tA.value=M.texture,x.uniforms.uD.value.set(0,1/w.height),Zt(s,x,w)};this.q.ao&&(Zt(s,this.mAO,this.ao[0]),d(this.mAOb,this.ao[0],this.ao[1])),Zt(s,this.mVol,this.vol[0]),d(this.mVolB,this.vol[0],this.vol[1]);let u=c/1080,v=this.mComp.uniforms;v.tC.value=this.main.texture,this.q.ao&&(v.tAO.value=this.ao[0].texture),v.tV.value=this.vol[0].texture,r.uDof.value.set(n.aperture*u,n.focus,(n.maxCoc||26)*u),Zt(s,this.mComp,this.comp),Zt(s,this.mTile,this.tile[0]),this.mNbr.uniforms.tC.value=this.tile[0].texture,Zt(s,this.mNbr,this.tile[1]),r.tN.value=this.tile[1].texture,this.mHalf.uniforms.tC.value=this.comp.texture,this.mHalf.uniforms.uTex.value.set(1/o,1/c),Zt(s,this.mHalf,this.half);let y=this.mDof.uniforms;y.tC.value=this.half.texture,y.uPx.value.set(1/l,1/h),y.uMax.value=Math.max(3,(n.maxCoc||26)*u*.5),y.uEdge.value=1.1*u,Zt(s,this.mDof,this.dof),this.mDofB.uniforms.tC.value=this.dof.texture,Zt(s,this.mDofB,this.dofB);let b=this.mMB.uniforms;b.tC.value=this.comp.texture,b.tD.value=this.dofB.texture,Zt(s,this.mMB,this.mb);let g=this.mb;this.bloom.forEach((x,w)=>{let M=this.mDown.uniforms;M.tC.value=g.texture,M.uPx.value.set(1/g.width,1/g.height),M.uFirst.value=w===0?1:0,Zt(s,this.mDown,x.d),g=x.d});let m=this.bloom[5].d;for(let x=4;x>=0;x--){let w=this.mUp.uniforms;w.tC.value=m.texture,w.tB.value=this.bloom[x].d.texture,w.uPx.value.set(1/m.width,1/m.height),w.uK.value=.62,Zt(s,this.mUp,this.bloom[x].u),m=this.bloom[x].u}let _=this.mFilm.uniforms;_.tC.value=this.mb.texture,_.tB.value=this.bloom[0].u.texture,_.tB2.value=this.bloom[2].u.texture,_.uRes2.value.set(this.cw,this.ch),_.uSrc.value.set(1/o,1/c),_.uSharp.value=Math.min(.9,Math.max(0,this.cw/o-1.05)*.9),_.uExp.value=n.exposure,_.uTime.value=n.t,_.uFade.value=n.fade,_.uWarm.value=n.warm||0,_.uCoolG.value=n.coolGrade||0,_.uFlash.value=n.flash||0,Zt(s,this.mFilm,a)}};var ne={ribs:[-3.35,-6.2,-9.1,-12,-14.9,-17.8],doorZ:-20,halfW:1.5,wallH:2.3,vaultH:2,lv:[0,-.51,-1.02],stepA:[-6.6,-6.95,-7.3],stepB:[-12.4,-12.75,-13.1],slabZ:-20.55,slabW:2.5,doorH:2.45,doorW:1.22,cha:{x:-1.3,z:-29.8,R:8.6,H:9.6},water:-1.55,hole:[-1.3,7.9,-29.8],holeR:1.3,aim:[.2,.55,-33.1],isl:{x:0,z:-33.2,R:3.2,top:-.86},mask:{x:0,y:1,z:-33.15,s:.44,tilt:-.14},shaft:{x:.35,z:-10.7,r:.42}};function Hn(i){let e=0;for(let t of ne.stepA)i<t&&(e-=.17);for(let t of ne.stepB)i<t&&(e-=.17);return e}var Tn=i=>i<ne.ribs[3]?ne.lv[2]:i<ne.ribs[1]?ne.lv[1]:ne.lv[0];function Rs(i){let e=Math.min(.999,Math.max(0,(i-ne.water)/ne.cha.H));return ne.cha.R*Math.pow(1-Math.pow(e,2.2),.75)}function bt(i){let e=i>>>0,t=()=>{e=e+1831565813|0;let n=Math.imul(e^e>>>15,1|e);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296};return t.range=(n,a)=>n+(a-n)*t(),t.sign=()=>t()<.5?-1:1,t.pick=n=>n[Math.floor(t()*n.length)],t}var Ui=(i,e,t)=>{let n=Math.imul(i,374761393)^Math.imul(e,668265263)^Math.imul(t,607000170);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296};function la(i,e,t){let n=Math.floor(i),a=Math.floor(e),s=Math.floor(t),r=i-n,o=e-a,c=t-s,l=r*r*(3-2*r),h=o*o*(3-2*o),f=c*c*(3-2*c),d=Ui(n,a,s),u=Ui(n+1,a,s),v=Ui(n,a+1,s),y=Ui(n+1,a+1,s),b=Ui(n,a,s+1),g=Ui(n+1,a,s+1),m=Ui(n,a+1,s+1),_=Ui(n+1,a+1,s+1),x=d+(u-d)*l,w=v+(y-v)*l,M=b+(g-b)*l,p=m+(_-m)*l,S=x+(w-x)*h,T=M+(p-M)*h;return(S+(T-S)*f)*2-1}var ln=(i,e,t,n=3)=>{let a=0,s=.5;for(let r=0;r<n;r++)a+=s*la(i,e,t),i=i*2.03+17.1,e=e*2.03+3.7,t=t*2.03+9.2,s*=.5;return a},Tt=(i,e,t)=>i<e?e:i>t?t:i,at=(i,e,t)=>i+(e-i)*t,Ke=(i,e,t)=>{let n=Tt((t-i)/(e-i),0,1);return n*n*(3-2*n)};var Cs=20;function bi(i){let e=i.length,t=i.map(h=>h[0]),n=i.map(h=>h[1]),a=new Array(e).fill(0),s=new Array(e).fill(2),r=new Array(e).fill(0),o=new Array(e).fill(0),c=[];for(let h=0;h<e-1;h++)c.push(t[h+1]-t[h]);for(let h=1;h<e-1;h++)a[h]=c[h-1]/(c[h-1]+c[h]),r[h]=1-a[h],o[h]=6*((n[h+1]-n[h])/c[h]-(n[h]-n[h-1])/c[h-1])/(c[h-1]+c[h]);r[0]=1,o[0]=0,a[e-1]=1,o[e-1]=0,r[0]=0,a[e-1]=0;for(let h=1;h<e;h++){let f=a[h]/s[h-1];s[h]-=f*r[h-1],o[h]-=f*o[h-1]}let l=new Array(e);l[e-1]=o[e-1]/s[e-1];for(let h=e-2;h>=0;h--)l[h]=(o[h]-r[h]*l[h+1])/s[h];return h=>{h=Tt(h,t[0],t[e-1]);let f=0;for(;f<e-2&&h>t[f+1];)f++;let d=(t[f+1]-h)/c[f],u=1-d;return d*n[f]+u*n[f+1]+((d*d*d-d)*l[f]+(u*u*u-u)*l[f+1])*c[f]*c[f]/6}}var Cb=bi([[0,14.7],[1.2,12.7],[2.6,9],[4,4.5],[4.9,1.75],[6,-1.4],[7.2,-4],[8.3,-5.85],[9.2,-6.85],[9.75,-7.35],[10.4,-9.3],[11.2,-13.3],[12,-18.35],[12.45,-20.9],[13.2,-22.9],[14.2,-23.85],[15.6,-24.35],[16.5,-24.85],[17.6,-25.95],[18.8,-27.2],[20,-27.95]]),Ib=bi([[0,1.9],[1.4,1.45],[2.8,.75],[4.2,.1],[5,0],[6.2,.1],[7.8,.16],[9.2,-.02],[10.6,-.05],[11.8,.1],[12.45,.06],[13.6,.15],[15.4,.5],[17,.46],[18.6,.3],[20,.12]]),Pb=bi([[0,.8],[1.3,.95],[2.8,1.25],[4.2,1.52],[5.2,1.58],[6.3,1.56],[7.4,1.38],[8.4,1.05],[9.2,1],[9.7,.93],[10.5,.98],[11.3,.66],[11.9,.22],[12.45,-.27],[13.1,-.32],[14,-.5],[15.4,-.74],[16.4,-.68],[17.4,-.28],[18.5,.22],[19.3,.52],[20,.66]]),Nb=bi([[0,17],[1.4,15.5],[2.8,10.5],[4.2,5],[5.6,-1],[7.2,-3],[8.6,-1],[9.2,-2],[9.55,3],[10.1,1],[11,-3],[11.9,-1.5],[12.4,7.5],[12.8,11],[13.4,28],[13.95,40.5],[14.45,39.5],[15,25],[15.65,4],[16.3,-4.2],[17.1,-3],[18.4,1.6],[20,4.6]]),Db=bi([[0,9.5],[1.6,7.5],[3.2,3.6],[4.6,.2],[6,-2],[7,3],[8,12],[8.9,7],[9.4,0],[10.4,.6],[11.6,0],[12.45,-.6],[13.3,6],[14,12],[14.6,10.5],[15.5,5],[16.4,3.2],[17.6,3.2],[19,2.2],[20,1.2]]),Fb=bi([[0,-.8],[2,.6],[4.5,0],[7.6,.8],[9.2,-.4],[10.2,.8],[11.4,-1.2],[12.3,3.4],[13.1,.4],[14.4,-.8],[16.5,.5],[20,0]]),Lb=bi([[0,55],[2,52],[4,48],[5.4,46],[7,47],[9.3,46],[10.6,53],[12.2,60],[13.6,57],[15.4,53],[16.4,51],[17.4,45.5],[18.4,40],[19.3,36.5],[20,35.5]]),Ub=bi([[0,11.5],[2.4,7.5],[4.2,5],[6,3.6],[8,3],[9.4,5],[11,6],[12.2,2.6],[13.4,6],[15.2,7.4],[17,6.6],[20,4.85]]),kb=bi([[0,2.1],[2,2.15],[3,2.6],[3.9,3.2],[4.7,3.5],[5.8,2.8],[7,2.15],[8,2.3],[12,2.1],[12.3,2.45],[12.7,4.1],[13.25,7.2],[13.9,4],[14.4,2.4],[14.8,1.9],[15.8,1.22],[16.4,1.08],[17.2,1],[20,.98]]),za=(i,e)=>Math.sin(i*1.13+e)*.5+Math.sin(i*2.37+e*2.1)*.28+Math.sin(i*4.1+e*3.7)*.14+Math.sin(i*7.3+e*1.3)*.08,ki=(i,e,t,n)=>i<e?0:i<e+t?(i-e)/t:Math.exp(-(i-e-t)/n);function Ha(i,e={}){let t=(i%Cs+Cs)%Cs,n=e;n.t=t;let a=at(at(.55,.8,Ke(4,6,t)),.28,Ke(12.8,15.5,t))+.9*Ke(9.7,10.4,t)*(1-Ke(12.3,13.2,t)),s=.55*ki(t,9.2,.05,.16)+.22*Ke(9.3,9.6,t)*(1-Ke(12.5,12.75,t))+1.5*ki(t,12.72,.03,.15)+.35*ki(t,13.38,.04,.1)+.45*ki(t,13.88,.04,.1)+.14*Ke(14.1,14.4,t)*(1-Ke(16,16.6,t)),r=Ke(9.9,10.5,t)*(1-Ke(12,12.35,t)),o=Ke(4.6,5.6,t)*(1-Ke(8.8,9.3,t)),c=b=>Math.sin(t*61+b)*.6+Math.sin(t*97.3+b*2.7)*.4,l=t*(o>0?1.75:0)*Math.PI*2,h=(t-9.9)*3.1*Math.PI*2;n.x=Ib(t)+.035*a*za(t*1.1,1.7)+s*.011*c(1)+.012*o*Math.sin(l*.5)+.03*r*Math.sin(h*.5),n.y=Pb(t)+.026*a*za(t*1.3,4.1)+s*.014*c(5)-.012*o*Math.cos(l)-.034*r*Math.cos(h)-.07*ki(t,9.2,.07,.22),n.z=Cb(t)+.02*a*za(t,7.7),n.pitch=Nb(t)+.55*a*za(t*1.2,2.2)+s*.42*c(9)+.35*r*Math.sin(h+.6)-1.3*ki(t,9.2,.07,.2),n.yaw=Db(t)+.6*a*za(t*.9,5.9)+s*.34*c(13)+.45*r*Math.sin(h*.5+.4),n.roll=Fb(t)+.35*a*za(t*.8,9.1)+s*.35*c(17),n.fov=Lb(t),n.focus=Math.max(.5,Ub(t)),n.exposure=kb(t),n.rumble=s,n.aperture=at(at(30,8,Ke(3.3,4.7,t)),30,Ke(15.5,18,t)),n.mb=.85-Ke(3.2,4.2,t)*(1-Ke(12.6,13.2,t))*(.27+.08*Ke(9.1,9.6,t));let f=1+.16*Math.sin(t*11.3)*Math.sin(t*7.1+1)+.1*Math.sin(t*23.7+2)+.07*Math.sin(t*41.1),d=1-.72*ki(t,9.18,.1,.34)-.3*ki(t,7.05,.08,.16);n.torch=Ke(3.2,4.9,t)*f*d*(t<12.74?1:t<13.1?Math.pow(1-(t-12.74)/.36,1.6)*(.66+.34*Math.cos((t-12.74)*40)):0);let u=ne.lv[2],v=u+2.26;n.slab=t<9.35?v:t<12.42?at(v,.14,Math.pow((t-9.35)/3.07,1.18)):Math.max(u-.03,.14-6.5*(t-12.42)*(t-12.42)*2.1),n.slabShake=t>9.35&&t<12.72?.006*Math.sin(t*77):0,n.doorGlow=(1-Ke(12.3,12.6,t))*at(.45,1,Ke(3.5,6,t)),n.shaft=at(.1,1,Ke(3.3,6.4,t)),n.sun=1-Ke(6.2,7.5,t),n.sky=1,n.cool=at(1,.35,Ke(14.2,16,t));let y=.045*Ke(13.38,13.5,t)+.09*Ke(13.88,14.02,t)+.865*Ke(14.2,16.6,t);return n.lid=y*2.78,n.open=Ke(.02,.85,y),n.beam=1,n.eye=Ke(17.5,18.3,t),n.eye2=Ke(18.35,19.1,t),n.lidShake=.008*Math.sin(t*83)*Ke(13.3,13.4,t)*(1-Ke(16.2,16.7,t)),n.fade=Ke(0,.55,t)*(1-Ke(19.62,19.98,t)),n}var qo=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var a=WebAssembly.validate(t)?o(e):o(i),s,r=WebAssembly.instantiate(a,{}).then(function(g){s=g.instance,s.exports.__wasm_call_ctors()});function o(g){for(var m=new Uint8Array(g.length),_=0;_<g.length;++_){var x=g.charCodeAt(_);m[_]=x>96?x-97:x>64?x-39:x+4}for(var w=0,_=0;_<g.length;++_)m[w++]=m[_]<60?n[m[_]]:(m[_]-60)*64+m[++_];return m.buffer.slice(0,w)}function c(g,m,_,x,w,M,p){var S=g.exports.sbrk,T=x+3&-4,R=S(T*w),P=S(M.length),D=new Uint8Array(g.exports.memory.buffer);D.set(M,P);var C=m(R,x,w,P,M.length);if(C==0&&p&&p(R,T,w),_.set(D.subarray(R,R+x*w)),S(R-S(0)),C!=0)throw new Error("Malformed buffer data: "+C)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},f=[],d=0;function u(g){var m={object:new Worker(g),pending:0,requests:{}};return m.object.onmessage=function(_){var x=_.data;m.pending-=x.count,m.requests[x.id][x.action](x.value),delete m.requests[x.id]},m}function v(g){for(var m="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(a)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+b.name+";"+c.toString()+b.toString(),_=new Blob([m],{type:"text/javascript"}),x=URL.createObjectURL(_),w=f.length;w<g;++w)f[w]=u(x);for(var w=g;w<f.length;++w)f[w].object.postMessage({});f.length=g,URL.revokeObjectURL(x)}function y(g,m,_,x,w){for(var M=f[0],p=1;p<f.length;++p)f[p].pending<M.pending&&(M=f[p]);return new Promise(function(S,T){var R=new Uint8Array(_),P=++d;M.pending+=g,M.requests[P]={resolve:S,reject:T},M.object.postMessage({id:P,count:g,size:m,source:R,mode:x,filter:w},[R.buffer])})}function b(g){var m=g.data;self.ready.then(function(_){if(!m.id)return self.close();try{var x=new Uint8Array(m.count*m.size);c(_,_.exports[m.mode],x,m.count,m.size,m.source,_.exports[m.filter]),self.postMessage({id:m.id,count:m.count,action:"resolve",value:x},[x.buffer])}catch(w){self.postMessage({id:m.id,count:m.count,action:"reject",value:w})}})}return{ready:r,supported:!0,useWorkers:function(g){v(g)},decodeVertexBuffer:function(g,m,_,x,w){c(s,s.exports.meshopt_decodeVertexBuffer,g,m,_,x,s.exports[l[w]])},decodeIndexBuffer:function(g,m,_,x){c(s,s.exports.meshopt_decodeIndexBuffer,g,m,_,x)},decodeIndexSequence:function(g,m,_,x){c(s,s.exports.meshopt_decodeIndexSequence,g,m,_,x)},decodeGltfBuffer:function(g,m,_,x,w,M){c(s,s.exports[h[w]],g,m,_,x,s.exports[l[M]])},decodeGltfBufferAsync:function(g,m,_,x,w){return f.length>0?y(g,m,_,h[x],l[w]):r.then(function(){var M=new Uint8Array(g*m);return c(s,s.exports[h[x]],M,g,m,_,s.exports[l[w]]),M})}}})();async function eu(i,e){let t=s=>Object.assign(new Error(`${i} ${s}`),{name:"FileError"}),n;try{n=await fetch(i)}catch(s){throw t(s.message)}if(!n.ok)throw t(n.status);let a=new Uint8Array(await n.arrayBuffer());return a[0]===31&&a[1]===139&&(a=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())),e?.(),a}function Ob(i,e){let t=new Uint32Array(e+1);for(let o=0;o<i.length;o+=3){let c=i[o],l=i[o+1],h=i[o+2];t[c<l?l:c]++,t[l<h?h:l]++,t[c<h?h:c]++}let n=0;for(let o=0;o<=e;o++){let c=t[o];t[o]=n,n+=c}let a=t.slice(),s=new Uint32Array(n),r=(o,c)=>{o<c?s[a[c]++]=o:s[a[o]++]=c};for(let o=0;o<i.length;o+=3){let c=i[o],l=i[o+1],h=i[o+2];r(c,l),r(l,h),r(c,h)}return{start:t,list:s}}function tu(i,e,t,n){let a=i.length/4,s=new Uint8Array(n*4),{start:r,list:o}=Ob(t,n);for(let c=0;c<n;c++){let l=r[c],h=r[c+1],f=0,d=0,u=0,v=0;for(let m=l;m<h;m++){let _=o[m]*4;f+=s[_],d+=s[_+1],u+=s[_+2],v+=s[_+3]}let y=h-l,b=c*4,g=e+c;y?(f=Math.round(f/y),d=Math.round(d/y),u=Math.round(u/y),v=Math.round(v/y)):c&&(f=s[b-4],d=s[b-3],u=s[b-2],v=s[b-1]),s[b]=i[g]+f&255,s[b+1]=i[a+g]+d&255,s[b+2]=i[2*a+g]+u&255,s[b+3]=i[3*a+g]+v&255}for(let c=0;c<s.length;c++)s[c]=Math.round(s[c]*255/127);return s}async function nu(i){await qo.ready;let t=new DataView(i.buffer,i.byteOffset).getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(i.subarray(4,4+t))),a=4+t,s={};for(let[r,o]of Object.entries(n)){let c=new Uint8Array(o.nv*12);qo.decodeVertexBuffer(c,o.nv,12,i.subarray(a+o.v[0],a+o.v[0]+o.v[1]));let l=new Uint8Array(o.ni*4);qo.decodeIndexBuffer(l,o.ni,4,i.subarray(a+o.i[0],a+o.i[0]+o.i[1]));let h=new Uint16Array(c.buffer),f=new Int8Array(c.buffer),d=new Float32Array(o.nv*3),u=new Int8Array(o.nv*4),v=new Uint8Array(o.nv);for(let y=0;y<o.nv;y++){d[y*3]=h[y*6]*o.sc+o.mn[0],d[y*3+1]=h[y*6+1]*o.sc+o.mn[1],d[y*3+2]=h[y*6+2]*o.sc+o.mn[2];let b=f[y*12+6]/127,g=f[y*12+7]/127,m=1-Math.abs(b)-Math.abs(g),_=Math.max(-m,0);b+=b>=0?-_:_,g+=g>=0?-_:_;let x=Math.hypot(b,g,m)||1;u[y*4]=Math.round(b/x*127),u[y*4+1]=Math.round(g/x*127),u[y*4+2]=Math.round(m/x*127),v[y]=c[y*12+8]}s[r]={nv:o.nv,pos:d,nrm:u,mat:v,idx:new Uint32Array(l.buffer)}}return s}function Xo(i){let e=new st;return i.a||={p:new He(i.pos,3),n:new He(i.nrm,4,!0),m:new He(Float32Array.from(i.mat,t=>t/40),1),i:new He(i.idx,1)},e.setAttribute("position",i.a.p),e.setAttribute("normal",i.a.n),e.setAttribute("aMat",i.a.m),e.setIndex(i.a.i),e}var Bb=4,Va=class{constructor(e=32768){this.cap=e,this.icap=e*4,this.nv=0,this.ni=0,this.pos=new Float32Array(e*3),this.nrm=new Int8Array(e*4),this.tan=new Int8Array(e*4),this.uvh=new Int16Array(e*4),this.sd=new Uint8Array(e*4),this.idx=new Uint32Array(this.icap)}grow(e,t){if(this.nv+e>this.cap){for(;this.nv+e>this.cap;)this.cap*=2;for(let[n,a,s]of[["pos",3,Float32Array],["nrm",4,Int8Array],["tan",4,Int8Array],["uvh",4,Int16Array],["sd",4,Uint8Array]]){let r=new s(this.cap*a);r.set(this[n]),this[n]=r}}if(this.ni+t>this.icap){for(;this.ni+t>this.icap;)this.icap*=2;let n=new Uint32Array(this.icap);n.set(this.idx),this.idx=n}}vert(e,t,n,a,s,r,o,c,l,h,f,d,u,v,y,b,g){let m=this.nv++,_=m*3,x=m*4;this.pos[_]=e,this.pos[_+1]=t,this.pos[_+2]=n,this.nrm[x]=Math.round(a*127),this.nrm[x+1]=Math.round(s*127),this.nrm[x+2]=Math.round(r*127),this.tan[x]=Math.round(o*127),this.tan[x+1]=Math.round(c*127),this.tan[x+2]=Math.round(l*127);let w=32767/Bb;return this.uvh[x]=Tt(h*w,-32767,32767),this.uvh[x+1]=Tt(f*w,-32767,32767),this.uvh[x+2]=d*w,this.uvh[x+3]=u*w,this.sd[x]=v*255,this.sd[x+1]=y*255,this.sd[x+2]=b*255,this.sd[x+3]=g*255,m}block(e,t,n,a={}){let{r:s=.03,amp:r=.012,seed:o=1,skip:c=0,chips:l=1,skew:h=.012,cell:f=.42,wear:d=.5,flag:u=0,taper:v=0}=a,y=bt(o*7919+13),b=Math.min(s,t[0]*.45,t[1]*.45,t[2]*.45),g=y(),m=y(),_=[y()*50,y()*50,y()*50],x=[];for(let F=0;F<24;F++)x.push((y()*2-1)*h);let w=[];for(let F=0;F<l;F++)w.push([y.sign()*t[0],y.sign()*t[1],y.sign()*t[2],y.range(.06,.2)*Math.min(1,Math.min(t[0],t[1],t[2])*4)]);let M=[n[0],n[1],n[2]],p=[n[3],n[4],n[5]],S=[n[6],n[7],n[8]],T=[[1,2,0],[2,0,1],[0,1,2]],R=[[0,1,1],[0,-1,2],[1,1,4],[1,-1,8],[2,1,16],[2,-1,32]],P=F=>{let k=Math.max(1,Math.round(F*2/f)),L=[-1,-(1-b/F)];for(let G=1;G<k;G++)L.push(-1+2*G/k);return L.push(1-b/F,1),L},D=[0,0,0],C=[0,0,0],I=[0,0,0];for(let[F,k,L]of R){if(c&L)continue;let[G,V]=F===0?[2,1]:F===1?[0,2]:[0,1],K=P(t[G]),ce=P(t[V]),oe=K.length,Se=ce.length;this.grow(oe*Se,(oe-1)*(Se-1)*6);let W=this.nv;for(let he=0;he<Se;he++)for(let ue=0;ue<oe;ue++){D[G]=K[ue]*t[G],D[V]=ce[he]*t[V],D[F]=k*t[F];let ie=0;for(let te=0;te<3;te++)C[te]=Tt(D[te],-(t[te]-b),t[te]-b),I[te]=D[te]-C[te],ie+=I[te]*I[te];ie=Math.sqrt(ie)||1,I[0]/=ie,I[1]/=ie,I[2]/=ie;let be=C[0]+I[0]*b,Oe=C[1]+I[1]*b,we=C[2]+I[2]*b,Te=(be/t[0]+1)*.5,_e=(Oe/t[1]+1)*.5,Xe=(we/t[2]+1)*.5,_t=0,ut=0,Ot=0;for(let te=0;te<8;te++){let de=(te&1?Te:1-Te)*(te&2?_e:1-_e)*(te&4?Xe:1-Xe);_t+=de*x[te*3],ut+=de*x[te*3+1],Ot+=de*x[te*3+2]}let tt=2.1,Ut=be*tt+_[0],$e=Oe*tt+_[1],Mt=we*tt+_[2],Rt=(te,de,Z)=>la(te,de,Z)+.45*la(te*2.7+9,de*2.7,Z*2.7),St=Rt(Ut,$e,Mt),B=.12,Nt=(Rt(Ut+B,$e,Mt)-St)/B*tt,vt=(Rt(Ut,$e+B,Mt)-St)/B*tt,rt=(Rt(Ut,$e,Mt+B)-St)/B*tt,me=Nt*I[0]+vt*I[1]+rt*I[2],mt=I[0]-r*(Nt-I[0]*me),De=I[1]-r*(vt-I[1]*me),Fe=I[2]-r*(rt-I[2]*me);be+=_t+I[0]*r*St,Oe+=ut+I[1]*r*St,we+=Ot+I[2]*r*St,v&&(we*=1+v*(be/t[0]+1)*.5);for(let te of w){let de=be-te[0],Z=Oe-te[1],$=we-te[2],fe=Math.sqrt(de*de+Z*Z+$*$);if(fe<te[3]){let Ee=(te[3]-fe)*.75,U=Math.sqrt(te[0]*te[0]+te[1]*te[1]+te[2]*te[2]),Q=-te[0]/U,H=-te[1]/U,Y=-te[2]/U;be+=Q*Ee,Oe+=H*Ee,we+=Y*Ee,mt-=Q*.6,De-=H*.6,Fe-=Y*.6}}let N=Math.sqrt(mt*mt+De*De+Fe*Fe)||1;mt/=N,De/=N,Fe/=N;let E=e[0]+M[0]*be+p[0]*Oe+S[0]*we,j=e[1]+M[1]*be+p[1]*Oe+S[1]*we,le=e[2]+M[2]*be+p[2]*Oe+S[2]*we,ee=G===0?M:G===1?p:S;this.vert(E,j,le,M[0]*mt+p[0]*De+S[0]*Fe,M[1]*mt+p[1]*De+S[1]*Fe,M[2]*mt+p[2]*De+S[2]*Fe,ee[0],ee[1],ee[2],D[G],D[V],t[G],t[V],g,m,d,u),this.tan[(this.nv-1)*4+3]=(F===2?k:-k)*127}let se=(G===2&&V===1||G===0&&V===2?-1:1)*k>0;for(let he=0;he<Se-1;he++)for(let ue=0;ue<oe-1;ue++){let ie=W+he*oe+ue,be=ie+1,Oe=ie+oe,we=Oe+1,Te=this.idx,_e=this.ni;se?(Te[_e++]=ie,Te[_e++]=be,Te[_e++]=we,Te[_e++]=ie,Te[_e++]=we,Te[_e++]=Oe):(Te[_e++]=ie,Te[_e++]=we,Te[_e++]=be,Te[_e++]=ie,Te[_e++]=Oe,Te[_e++]=we),this.ni=_e}}}geometry(){let e=new st,t=this.nv;return e.setAttribute("position",new He(this.pos.slice(0,t*3),3)),e.setAttribute("normal",new He(this.nrm.slice(0,t*4),4,!0)),e.setAttribute("aTan",new He(this.tan.slice(0,t*4),4,!0)),e.setAttribute("aUVH",new He(this.uvh.slice(0,t*4),4,!0)),e.setAttribute("aSeed",new He(this.sd.slice(0,t*4),4,!0)),e.setIndex(new He(this.idx.slice(0,this.ni),1)),e}},Is=[1,0,0,0,1,0,0,0,1];function yt(i,e=0,t=0){let n=Math.cos(i),a=Math.sin(i),s=[n,0,-a],r=[a,0,n],o=[0,1,0],c=[o[0]+s[0]*t+r[0]*e,1,o[2]+s[2]*t+r[2]*e],l=Math.hypot(...c);c[0]/=l,c[1]/=l,c[2]/=l;let h=s[0]*c[0]+s[1]*c[1]+s[2]*c[2],f=[s[0]-c[0]*h,s[1]-c[1]*h,s[2]-c[2]*h],d=Math.hypot(...f);f[0]/=d,f[1]/=d,f[2]/=d;let u=[f[1]*c[2]-f[2]*c[1],f[2]*c[0]-f[0]*c[2],f[0]*c[1]-f[1]*c[0]];return[...f,...c,...u]}var Vn=class{constructor(){this.p=[],this.n=[],this.u=[],this.i=[]}tube(e,t=8,n={}){let{lump:a=.12,seed:s=1,cap:r=!1,flutes:o=0}=n,c=e.length;if(c<2)return;let l=this.p.length/3,h=0,f=1,d=0,u=0;for(let v=0;v<c;v++){let y=e[Math.max(0,v-1)],b=e[Math.min(c-1,v+1)],g=e[v],m=b[0]-y[0],_=b[1]-y[1],x=b[2]-y[2],w=Math.hypot(m,_,x)||1;m/=w,_/=w,x/=w,v===0&&Math.abs(m)>.8&&(f=0,u=1);let M=f*m+d*_+u*x;f-=M*m,d-=M*_,u-=M*x;let p=Math.hypot(f,d,u)||1;f/=p,d/=p,u/=p;let S=_*u-x*d,T=x*f-m*u,R=m*d-_*f;v>0&&(h+=Math.hypot(g[0]-e[v-1][0],g[1]-e[v-1][1],g[2]-e[v-1][2]));for(let P=0;P<=t;P++){let D=P%t/t*Math.PI*2,C=Math.cos(D),I=Math.sin(D),F=f*C+S*I,k=d*C+T*I,L=u*C+R*I,G=o?1+.16*Math.sin(D*o+s)*Math.min(1,g[3]*3):1,V=g[3]*G*(1+a*la(F*1.7+s*3.1,k*1.7+h*1.3,L*1.7+h*.9));this.p.push(g[0]+F*V,g[1]+k*V,g[2]+L*V),this.n.push(F,k,L),this.u.push(P/t*Math.max(1,Math.round(g[3]*14)),h,g[3],s%7)}}for(let v=0;v<c-1;v++)for(let y=0;y<t;y++){let b=l+v*(t+1)+y,g=b+t+1;this.i.push(b,b+1,g,b+1,g+1,g)}}geometry(){let e=new st;return e.setAttribute("position",new Ve(this.p,3)),e.setAttribute("normal",new Ve(this.n,3)),e.setAttribute("aTube",new Ve(this.u,4)),e.setIndex(new He(new Uint32Array(this.i),1)),e}};function Al(i,e){let t=[],n=i.length;for(let a=0;a<e;a++){let s=a/(e-1)*(n-1),r=Math.min(n-2,Math.floor(s)),o=s-r,c=i[Math.max(0,r-1)],l=i[r],h=i[r+1],f=i[Math.min(n-1,r+2)],d=[];for(let u=0;u<4;u++)d.push(.5*(2*l[u]+(-c[u]+h[u])*o+(2*c[u]-5*l[u]+4*h[u]-f[u])*o*o+(-c[u]+3*l[u]-3*h[u]+f[u])*o*o*o));t.push(d)}return t}var Ko=1,dt=()=>Ko++;function au(){Ko=1e3;let i=new Va,e=bt(11),t=4.1;for(;t<15.5;){let a=e.range(.62,1.05),s=-1.75+e.range(-.2,.2);for(;s<1.75;){let r=e.range(.7,1.35),o=s+r/2,c=t+a/2,l=Math.abs(o)/1.8,h=e()<.12+l*.18?e.range(.05,.13):0;e()<.05+.13*l||i.block([o,-.17-h+e.range(-.022,.018),c],[r/2-.022,.17,a/2-.022],yt(e.range(-.035,.035),e.range(-.022,.022),e.range(-.03,.03)),{r:.05,amp:.022,seed:dt(),skip:8,chips:2,skew:.035,cell:.3,wear:.8}),s+=r}t+=a}let n=[[-2.55,.12,6.4,.5,.3,.38,.4],[-2.9,.1,7.6,.36,.26,.3,1.1],[2.5,.14,5.3,.44,.34,.4,-.5],[2.85,.1,8.7,.55,.28,.34,.25],[-2.45,.06,9.9,.34,.24,.3,.9],[2.55,.05,10.9,.3,.22,.26,-.8],[3.3,.2,6.6,.42,.42,.42,.7],[-3.4,.2,5.2,.5,.36,.42,-.3]];for(let a of n)i.block([a[0],a[1],a[2]],[a[3],a[4],a[5]],yt(a[6],e.range(-.25,.25),e.range(-.25,.25)),{r:.07,amp:.035,seed:dt(),chips:3,skew:.05,cell:.24,wear:1});for(let a of[-1,1])for(let s=0;s<(a<0?4:2);s++){let r=.36-s*.01;i.block([a*3.05+e.range(-.03,.03),.3+s*.72,4.9+e.range(-.03,.03)],[.46-.03*s,r,.46-.03*s],yt(.1*a+e.range(-.06,.06),s*.012,a*.012*s),{r:.06,amp:.03,seed:dt(),chips:2,skew:.03,cell:.24,wear:1})}return i}var iu=[[-8.25,1],[-14.05,1]],Ps=[],Jo=[];function su(){Ko=5e3;let i=new Va(1<<17),e=bt(23),t=ne.halfW,n=[...ne.ribs,ne.doorZ];for(let s=0;s<n.length-1;s++){let r=n[s]+.12,o=n[s+1]+(s===n.length-2?0:-.12),c=Tn((n[s]+n[s+1])/2),l=Tn(n[s]-.01),h=ne.shaft.z<n[s]&&ne.shaft.z>n[s+1];for(let f of[-1,1]){let d=iu.find(u=>u[0]<n[s]&&u[0]>n[s+1]);for(let u=-3;u<10;u++){let v=u>=5,y=v?.4:.46,b=v?c+2.3+(u-5)*.4:c+u*.46;if(b+y<Hn(o)-.35)continue;let g=v?(u-4)*.236:0,m=r+e.range(0,.3);for(;m>o;){let _=Math.min(e.range(.5,1.02),m-o<.45?.7:9),x=m-_/2;if(m-=_,!v&&d&&Math.abs(x-d[0])<.72+_*.28&&b+y*.5>c-.1&&b<c+2.25||h&&u>=8&&Math.abs(x-ne.shaft.z)<.55&&f>0)continue;let w=e.range(-.018,.026)+(e()<.06?e.range(.02,.06):0),M=v?.42:.26,p=f*(t-g+M+w);i.block([p,b+y/2+e.range(-.004,.004),x],[M,y/2-.005,_/2-.006],yt(e.range(-.014,.014),e.range(-.008,.008),e.range(-.01,.01)),{r:.032+e()*.014,amp:.013+e()*.008,seed:dt(),skip:(f>0?1:2)|(v?4:0),chips:e()<.55?1:2,skew:.012,cell:.34,wear:.5})}}if(f>0){let u=r;for(;u>o;){let v=e.range(.6,.95),y=u-v/2;u-=v,!(h&&Math.abs(y-ne.shaft.z)<.62)&&i.block([0,c+4.3+.16,y],[.62,.17,v/2-.006],yt(e.range(-.02,.02)),{r:.03,amp:.016,seed:dt(),skip:4,chips:1,cell:.34})}}if(d){let u=d[0],v=c;for(let y=0;y<5;y++){let b=u+.95;for(;b>u-.95;){let g=e.range(.5,.85);i.block([f*(t+.72+.2),v+.23+y*.46,b-g/2],[.2,.225,g/2-.006],yt(e.range(-.01,.01)),{r:.03,amp:.014,seed:dt(),skip:f>0?1:2,cell:.4}),b-=g}for(let g of[-1,1])i.block([f*(t+.36),v+.23+y*.46,u+g*.98],[.38,.225,.2],yt(e.range(-.01,.01)),{r:.035,amp:.014,seed:dt(),skip:0,cell:.4})}i.block([f*(t+.3),v+2.3+.1,u],[.4,.12,1.15],Is,{r:.04,amp:.02,seed:dt(),cell:.3,chips:2}),i.block([f*(t+.25),v+.07,u],[.62,.1,.8],Is,{r:.04,amp:.014,seed:dt(),cell:.3,chips:2}),Ps.push({x:f*(t+.06),y:v+.165,z:u,ry:-f*.62,s:.9+.03*((s*2+(f>0?1:0))%3),flip:f})}}if(!iu.find(f=>f[0]<n[s]&&f[0]>n[s+1])&&s<5){let f=(n[s]+n[s+1])/2;for(let d of[-1,1])Jo.push({x:d*(t-.005),y:c+1.36,z:f,ry:-d*Math.PI/2,flip:(s+(d>0?1:0))%2?-1:1})}}ne.ribs.forEach((s,r)=>{let o=Tn(s+.01),c=Tn(s-.01),l=.27,h=.25;for(let f of[-1,1]){let d=Math.min(o,c);i.block([f*(t-.02),d+.2,s],[.4,.34,h+.07],yt(e.range(-.02,.02)),{r:.045,amp:.02,seed:dt(),skip:f>0?1:2,chips:2,cell:.24,wear:.8});let u=d+.54,v=o+2.3,y=0;for(;u<v-.02;){let b=Math.min(e.range(.36,.5),v-u<.5?v-u:9);i.block([f*(t-l/2+.13),u+b/2,s],[.27+e.range(-.008,.012),b/2-.004,h+e.range(-.012,.012)],yt(e.range(-.025,.025),e.range(-.008,.008),e.range(-.01,.01)),{r:.036,amp:.015,seed:dt(),skip:f>0?1:2,chips:2,cell:.25}),u+=b,y++}i.block([f*(t-.05),v+.1,s],[.42,.11,h+.08],yt(e.range(-.01,.01)),{r:.04,amp:.016,seed:dt(),skip:f>0?1:2,chips:2,cell:.24});for(let b=0;b<5;b++){let g=(b+.9)*.236;r===2&&f>0&&b>=3||i.block([f*(t-g-l*.6+.42),v+.21+b*.385+.19,s],[.42,.188,h+e.range(-.015,.015)],yt(e.range(-.02,.02)),{r:.036,amp:.016,seed:dt(),skip:f>0?1:2,chips:2,cell:.25})}}r!==2&&i.block([e.range(-.02,.02),o+2.3+.21+5*.385+0,s],[.5,.2,h+.02],yt(.01),{r:.04,amp:.02,seed:dt(),skip:4,chips:2,cell:.24})});{let s=-2.6;for(;s>ne.doorZ-1.2;){let o=e.range(.55,.92);for(let f of[...ne.stepA,...ne.stepB])s>f+.02&&s-o<f+.18&&(o=Math.max(.3,s-f));let c=Hn(s-o*.5),l=-1.62,h=[...ne.stepA,...ne.stepB].some(f=>Math.abs(s-o-f)<.03);for(;l<1.6;){let f=Math.min(e.range(.6,1.25),(1.66-l<.5,9)),d=Math.min(f,1.66-l+.05),u=l+d/2,v=.03*Math.exp(-u*u*2.2),y=Math.abs(s-o/2+7.9)<.3&&Math.abs(u)<.6;i.block([u,c-.16-v+e.range(-.012,.012),s-o/2],[d/2-.009,.16,o/2-.009],yt(e.range(-.012,.012),e.range(-.012,.012),e.range(-.012,.012)),{r:.034,amp:.016,seed:dt(),skip:8,chips:2,skew:.02,cell:.28,wear:1}),l+=d}s-=o}}for(let s=0;s<26;s++){let r=e()*6.283,o=Math.pow(e(),.6)*.95,c=e.range(.05,.17)*(1.15-o*.5),l=1.02+Math.cos(r)*o*.55,h=ne.shaft.z+Math.sin(r)*o*1.1;l<.55||i.block([l,Hn(h)+c*.55+Math.max(0,.35-o*.4)*e(),h],[c*e.range(.8,1.5),c*e.range(.6,1),c*e.range(.8,1.3)],yt(e()*6.28,e.range(-.6,.6),e.range(-.6,.6)),{r:c*.28,amp:.02,seed:dt(),chips:2,cell:.2,skew:.03,wear:1})}for(let s=0;s<70;s++){let r=e.range(-3,-19.5),c=e.sign()*e.range(.78,1.25),l=e.range(.018,.06);Ps.some(h=>Math.abs(h.z-r)<.8)||i.block([c,Hn(r)+l*.5,r],[l*1.3,l*.8,l],yt(e()*6.28,e.range(-.4,.4),e.range(-.4,.4)),{r:l*.3,amp:.008,seed:dt(),chips:1,cell:.2,skew:.01,wear:1})}let a=ne.lv[2];for(let[s,r]of[[ne.doorZ-.13,.15],[ne.slabZ-.48,.17]]){for(let c of[-1,1]){let l=a;for(;l<a+ne.doorH-.02;){let f=Math.min(e.range(.42,.62),a+ne.doorH-l);i.block([c*(ne.doorW+.34),l+f/2,s],[.34,f/2-.004,r],yt(e.range(-.01,.01)),{r:.035,amp:.014,seed:dt(),chips:2,cell:.24,skip:0}),l+=f}let h=a;for(;h<a+5.6;)i.block([c*(ne.doorW+.68+.6),h+.52/2,s],[.62,.52/2-.004,r-.03],Is,{r:.03,amp:.014,seed:dt(),cell:.3,skip:0}),h+=.52}i.block([0,a+ne.doorH+.25,s],[ne.doorW+.72,.25,r+.05],yt(.004),{r:.045,amp:.02,seed:dt(),chips:3,cell:.24,wear:.9});let o=a+ne.doorH+.5;for(;o<a+5.6;){let c=-1.9;for(;c<1.9;){let l=Math.min(e.range(.55,.95),1.95-c);i.block([c+l/2,o+.22,s],[l/2-.005,.217,r],yt(e.range(-.008,.008)),{r:.032,amp:.014,seed:dt(),cell:.3}),c+=l}o+=.44}}return i}var ru=Math.atan2(-8.5,1.3),Tl=14,zb=()=>Array.from({length:Tl},(i,e)=>ru+(e+.5)/Tl*Math.PI*2),Rl=[-2,-1,1,2].map(i=>{let e=ru+i/Tl*Math.PI*2,t=ne.cha.R-.72,n=ne.cha.x+Math.cos(e)*t,a=ne.cha.z+Math.sin(e)*t;return{x:n,z:a,y:ne.water+.18,ry:Math.atan2(.1-n,-29.2-a),s:1.34+.05*(i&1),flip:i<0?1:-1}});function ou(){Ko=2e4;let i=new Va(1<<17),e=bt(37),t=ne.cha,n=ne.water,a=n-1.5,s=0,r=null,o=[];for(;;){let y=a<n+5?.62:.54,b=a+y/2,g=Rs(Math.max(n,a+y*.3));if(g<ne.holeR+.02)break;let m=Math.max(10,Math.round(Math.PI*2*g/1.06)),_=s%2*(Math.PI/m)+e.range(0,.05),x=Math.max(a<n+5?.36:.5,r===null?0:(r-g)/2+.26);o.push([a,y,g,x]);for(let w=0;w<m;w++){let M=_+w/m*Math.PI*2,p=s===7||s===8,S=e()<.02&&a>n+1&&!p,T=g+e.range(-.035,.035)+x+(S?.42:0)-(p?.07:0),R=t.x+Math.cos(M)*T,P=t.z+Math.sin(M)*T;if(P>t.z+5&&Math.abs(R)<1.75&&a<ne.lv[2]+ne.doorH+.35&&a+y>ne.lv[2]-.4)continue;let D=Math.PI*(T-x+.02)/m;i.block([R,b,P],[x,y/2-.005,D-.004],yt(-M+e.range(-.012,.012),e.range(-.01,.01),e.range(-.008,.008)),{r:.045,amp:.022,seed:dt(),skip:1,chips:2,skew:.02,cell:.42,taper:2*x/(T-x),flag:p?s===7?.3:.4:0})}r=g,a+=y,s++}let c=a;for(let y of zb()){let b=Math.cos(y),g=Math.sin(y);t.z+g*8.6>-22.6&&Math.abs(t.x+b*8.6)<2.4||(i.block([t.x+b*(t.R-.3),n-.05,t.z+g*(t.R-.3)],[.58,.42,.52],yt(-y),{r:.06,amp:.03,seed:dt(),skip:1,chips:3,cell:.24,wear:1}),o.forEach(([m,_,x],w)=>{if(m+_<n)return;let M=o[w-1]?o[w-1][2]:x,p=at(.33,.2,Tt((m-n)/9,0,1)),S=Math.max(.34,(M-x)/2+.28),T=Math.max(ne.holeR+.05,x-.48);i.block([t.x+b*(T+S),m+_/2,t.z+g*(T+S)],[S,_/2-.004,p+e.range(-.012,.012)],yt(-y+e.range(-.01,.01),0,e.range(-.008,.008)),{r:.04,amp:.018,seed:dt(),skip:1,chips:2,cell:.28,wear:.7})}))}for(let y of Rl)for(let b=0;b<2;b++)i.block([y.x-Math.sin(y.ry)*.05,n-.42+b*.42,y.z-Math.cos(y.ry)*.05],[1.1-b*.16,.22,.86-b*.14],yt(y.ry+e.range(-.02,.02)),{r:.07,amp:.03,seed:dt(),skip:8,chips:3,cell:.26,wear:1});{let y=(r-ne.holeR)/2+.35;for(let b=0;b<12;b++){let g=b/12*Math.PI*2,m=ne.holeR+y+e.range(-.03,.03);i.block([t.x+Math.cos(g)*m,c+.08,t.z+Math.sin(g)*m],[y,.13,Math.PI*(ne.holeR+.03)/12],yt(-g+e.range(-.01,.01)),{r:.05,amp:.03,seed:dt(),chips:2,cell:.25,taper:2*y/ne.holeR})}}for(let y=0;y<3;y++){let b=ne.lv[2]-y*.22,g=-21.15-(y===0?0:1.25+(y-1)*.42),m=y===0?1.25:.42,_=-2.1-y*.2;for(;_<2.1+y*.2;){let x=e.range(.7,1.2);i.block([_+x/2,b-.3,g-m/2],[x/2-.008,.3,m/2-.006],yt(e.range(-.012,.012),e.range(-.01,.01),e.range(-.01,.01)),{r:.045,amp:.02,seed:dt(),skip:8,chips:2,cell:.28,wear:1}),_+=x}}for(let[y,b,g]of[[-1.05,-24.15,.46],[-1.55,-25.35,.42],[-1.2,-26.55,.48],[-1.62,-27.75,.4],[-1.1,-28.9,.44],[2.5,-26.9,.5]])i.block([y,n-.42,b],[g,.5,g*.9],yt(e()*3,e.range(-.03,.03),e.range(-.03,.03)),{r:.14,amp:.05,seed:dt(),skip:8,chips:3,cell:.2,skew:.05,wear:1});let l=ne.isl,h=[[l.R,-1.34],[l.R-.55,-1.1],[l.R-1.08,l.top]];for(let[y,b]of h){let g=Math.round(Math.PI*2*y/.95),m=e();for(let _=0;_<g;_++){let x=m+_/g*Math.PI*2,w=.42;i.block([l.x+Math.cos(x)*(y-w),b-.45,l.z+Math.sin(x)*(y-w)],[w,.45,Math.PI*y/g-.006],yt(-x+e.range(-.01,.01),e.range(-.008,.008),e.range(-.008,.008)),{r:.045,amp:.018,seed:dt(),skip:8,chips:2,cell:.26,wear:1})}}for(let y=-2;y<=2;y++)for(let b=-2;b<=2;b++){let g=l.x+y*.66,m=l.z+b*.66;Math.hypot(y,b)*.66>l.R-1.35||i.block([g,l.top-.16,m],[.325,.16,.325],yt(e.range(-.01,.01)),{r:.035,amp:.014,seed:dt(),skip:8,cell:.3,wear:1})}let f=ne.mask,d=f.x,u=f.z-.12,v=l.top;for(let[y,b,g]of[[1.02,.14,.72],[.84,.3,.54],[.98,.11,.68]]){let m=y>.9?3:2;for(let _=0;_<m;_++){let x=y*2/m;i.block([d-y+x*(_+.5),v+b,u],[x/2-.004,b,g],Is,{r:.03,amp:.008,seed:dt(),skip:8,chips:2,cell:.2,wear:.9,flag:b<.12?1:.8})}v+=b*2}for(let y=0;y<20;y++){let b=e.range(2.9,6.4),g=e.range(5.6,8),m=e.range(.14,.5),_=t.x+Math.cos(b)*g,x=t.z+Math.sin(b)*g;Math.hypot(_-l.x,x-l.z)<l.R+.5||i.block([_,n-.3+e.range(-.2,.25),x],[m*e.range(.9,1.5),m*.8,m],yt(e()*6.28,e.range(-.5,.5),e.range(-.5,.5)),{r:m*.2,amp:.04,seed:dt(),chips:3,cell:.25,skew:.05,wear:1})}return{B:i,topY:c,altarTop:v}}var Ns=ne.isl;function ha(i,e){let t=i-Ns.x,n=e-Ns.z,a=(o,c,l,h,f=1)=>{let d=(t-o)/(h*f),u=(n-c)/h;return l*Math.exp(-(d*d+u*u)*1.1)},s=Ns.top-.22+a(-1.3,.55,.78,.92)+a(1.34,.42,.7,.95)+a(-.55,1.35,.44,.85,1.3)+a(.75,1.4,.4,.9,1.2)+a(-1.9,-.5,.6,.9)+a(1.95,-.6,.62,.95)+a(0,-1.3,.5,1.1,1.6);s+=.1*ln(i*1.9,2.2,e*1.9,3);let r=Math.hypot(t,n);return s-=Ke(1.95,3.6,r)*1.15+Ke(3,4.3,r)*.9,s}function cu(){let n=[],a=[];for(let r=0;r<=42;r++)for(let o=0;o<96;o++){let c=r/42*4.3,l=o/96*Math.PI*2,h=Ns.x+Math.cos(l)*c,f=Ns.z+Math.sin(l)*c;n.push(h,ha(h,f),f)}for(let r=0;r<42;r++)for(let o=0;o<96;o++){let c=r*96+o,l=r*96+(o+1)%96,h=c+96,f=l+96;a.push(c,l,h,l,f,h)}let s=new st;return s.setAttribute("position",new Ve(n,3)),s.setIndex(a),s.computeVertexNormals(),s}function Ga(i,e){let t=Math.abs(i),n=Ke(1.7,4.6,t),a=-.16+n*(.3+.34*ln(i*.32+7,0,e*.32,3))+Ke(5,12,t)*.9;return a+=.1*ln(i*1.3,3.1,e*1.3,3)*(.35+.65*n)+.028*la(i*5.1,1.7,e*5.1),a}function lu(){let s=new Float32Array(30303),r=[];for(let c=0;c<=90;c++)for(let l=0;l<=110;l++){let h=l/110*2-1,f=17*Math.sign(h)*Math.pow(Math.abs(h),1.5),d=at(-2.2,19,c/90),u=(c*111+l)*3;s[u]=f,s[u+1]=Ga(f,d),s[u+2]=d}for(let c=0;c<90;c++)for(let l=0;l<110;l++){let h=c*111+l,f=h+1,d=h+110+1,u=d+1;r.push(h,d,f,f,d,u)}let o=new st;return o.setAttribute("position",new He(s,3)),o.setIndex(r),o.computeVertexNormals(),o}var Cl=(function(){var i="b9H79Tebbbe:6eO9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gouuuuuue999Gvuuuuueu9Gzuuuuuuuuuuu99uuuub9Gquuuuuuu99uueu9GPuuuuuuuuuuu99uueu9Gquuuuuuuu99ueu9Gruuuuuu99eu9Gwuuuuuu99ueu9Giuuue999Gluuuueu9Gluuuub9GiuuueuiLQdilvorlwDiqkxmPszbHHbelve9Weiiviebeoweuecj:Gdkr:Bdxo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95bw8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bD8A9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9O9v9W9K9HtWbqQ9TW79O9V9Wt9F79P9T9W29P9M959t29V9W9W95bkX9TW79O9V9Wt9F79P9T9W29P9M959qV919UWbxQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bmX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2WbPa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9Wbs59TW79O9V9Wt9F9NW9UWV9HtW9q9V79Pt9P9V9U9sW9T9H9Wbzl79IV9RbHDwebcekdCXq;y;WeQdbk;r:herYue99iuY99Xue9:D998Jjjjjbcj;sb9Rgs8Kjjjjbcbhzasc:Cefcbc;Kbz:tjjjb8AdnabaeSmbabaeadcdtzMjjjb8AkdnamcdGTmbalcrfci4cbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egecdtfaHBdbasaecefBd;8ecbhlcbhednadTmbabheadhOinaHaeydbci4fcb86bbaeclfheaOcufgOmbkcbhlabheadhOinaHaeydbgAci4fgCaCRbbgCceaAcrGgAtV86bbaCcu7aA4ceGalfhlaeclfheaOcufgOmbkcualcdtalcFFFFi0Ehekaecbyd1:H:cjbHjjjjbbhzasc:Cefasyd;8egecdtfazBdbasaecefBd;8ealcd4alfhOcehHinaHgecethHaeaO6mbkcbhXcuaecdtgOaecFFFFi0Ecbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8eaHcFeaOz:tjjjbhQdnadTmbaecufhLcbhKindndnaQabaKcdtfgYydbgAc:v;t;h;Ev2aLGgOcdtfgCydbgHcuSmbceheinazaHcdtfydbaASmdaOaefhHaecefheaQaHaLGgOcdtfgCydbgHcu9hmbkkazaXcdtfaABdbaCaXBdbaXhHaXcefhXkaYaHBdbaKcefgKad9hmbkkaQcbyd:m:H:cjbH:bjjjbbasasyd;8ecufBd;8ekcbh8AcualcefgecdtaecFFFFi0Ecbyd1:H:cjbHjjjjbbhLasc:Cefasyd;8egecdtfaLBdbasaLBdNeasaecefBd;8ecuadcitadcFFFFe0Ecbyd1:H:cjbHjjjjbbhEasc:Cefasyd;8egecdtfaEBdbasaEBd:yeasaecefBd;8eascNefabadalcbz:cjjjbcualcdtgealcFFFFi0Eg3cbyd1:H:cjbHjjjjbbhOasc:Cefasyd;8egHcdtfaOBdbasaHcefBd;8ea3cbyd1:H:cjbHjjjjbbhQasc:Cefasyd;8egHcdtfaQBdbasaHcefBd;8eaOaQaialavazasc:Cefz:djjjbalcbyd1:H:cjbHjjjjbbhYasc:Cefasyd;8egHcdtfaYBdbasaHcefBd;8ea3cbyd1:H:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8ea3cbyd1:H:cjbHjjjjbbhAasc:Cefasyd;8egCcdtfaABdbasaCcefBd;8eaHcFeaez:tjjjbh5aAcFeaez:tjjjbh8EdnalTmbindnaLa8AgAcefg8AcdtfydbgCaLaAcdtgefydbgHSmbaCaH9Rh8FaEaHcitfhaa8Eaefhha5aefhKcbhCindndnaaaCcitfydbgXaA9hmbaKaABdbahaABdbxekdnaLaXcdtggfgeclfydbgHaeydbgeSmbaHae9RhHaEaecitfheinaeydbaASmdaecwfheaHcufgHmbkka8EagfgeaAaXaeydbcuSEBdbaKaXaAaKydbcuSEBdbkaCcefgCa8F9hmbkka8Aal9hmbkaOhHaQhAa5hXa8EhCcbheindndnaeaHydbgK9hmbdnaeaAydbgK9hmbaXydbhKdnaCydbg8Fcu9hmbaKcu9hmbaYaefcb86bbxikdna8FcuSmbaKcuSmbaea8FSmbaOa8FcdtfydbaOaKcdtfydb9hmbaYaefcd86bbxikaYaefhadnaea8FSmbaeaKSmbaace86bbxikaacl86bbxdkdnaeaQaKcdtg8Ffydb9hmbdnaCydbgacuSmbaeaaSmbaXydbggcuSmbaeagSmba8Ea8FfydbghcuSmbahaKSmba5a8Ffydbg8FcuSmba8FaKSmbdnaOaacdtfydbgKaOa8Fcdtfydb9hmbaKaOagcdtfydbg8FSmba8FaOahcdtfydb9hmbaYaefcd86bbxlkaYaefcl86bbxikaYaefcl86bbxdkaYaefcl86bbxekaYaefaYaKfRbb86bbkaHclfhHaAclfhAaXclfhXaCclfhCalaecefge9hmbkdnamcaGTmbcbh8JindndnaYa8Jfg8KRbbg8Lc9:fPibebekdndndnaOa8Jcdtfydbgea8J9hmbdnaqmbcbh8FxdkdnazTmbcbh8Fa8JheinaqazaecdtgefydbfRbbce4a8FVceGh8FaQaefydbgea8J9hmbxikkcbh8Fa8JheinaqaefRbbce4a8FVceGh8FaQaecdtfydbgea8J9hmbxdkkaYaefRbbhexeka8JheindnaLaecdtg8AfgeclfydbgHaeydbgeSmbaHae9RhgaEaecitfhhaOa8AfhacbhKinahaKcitfydbgXhednindnaLaecdtgCfgeclfydbgHaeydbgeSmbaHae9RhHaEaecitfheaaydbhAdninaOaeydbcdtfydbaASmeaecwfheaHcufgHTmdxbkkcbhexdkaQaCfydbgeaX9hmbkceheka8FaeVh8FaKcefgKag9hmbkkaQa8Afydbgea8J9hmbka8Lcia8FceGEheka8Kae86bbka8Jcefg8Jal9hmbkkdnaqTmbdndnazTmbazheaOhHalhAindnaqaeydbfRbbceGTmbaYaHydbfcl86bbkaeclfheaHclfhHaAcufgAmbxdkkaqheaOhHalhAindnaeRbbceGTmbaYaHydbfcl86bbkaecefheaHclfhHaAcufgAmbkkaOhealhAaYhHindnaYaeydbfRbbcl9hmbaHcl86bbkaeclfheaHcefhHaAcufgAmbkkamceGTmbaYhealhHindnaeRbbce9hmbaecl86bbkaecefheaHcufgHmbkkcbh8Mcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbh8Nasc:Cefasyd;8egecdtfa8NBdbasaecefBd;8eascbBd:qeas9cb83i1ea8Naialavazasc1efz:ejjjbhydndnaDmbcbh8PcbhCxekcbhCawhecbhHindnaeIdbJbbbb9ETmbasaCcdtfaHBdbaCcefhCkaeclfheaDaHcefgH9hmbkcuaCal2gecdtaecFFFFi0Ecbyd1:H:cjbHjjjjbbh8Pasc:Cefasyd;8egecdtfa8PBdbasaecefBd;8ealTmbdnaCmbcbhCxekarcd4hgdnazTmbaCcdthhcbh8Fa8Phainaoaza8Fcdtfydbag2cdtfhKasheaahHaChAinaHaKaeydbcdtgXfIdbawaXfIdbNUdbaeclfheaHclfhHaAcufgAmbkaaahfhaa8Fcefg8Fal9hmbxdkkaCcdthhcbh8Fa8Phainaoa8Fag2cdtfhKasheaahHaChAinaHaKaeydbcdtgXfIdbawaXfIdbNUdbaeclfheaHclfhHaAcufgAmbkaaahfhaa8Fcefg8Fal9hmbkkcualc8S2gHalc;D;O;f8U0EgXcbyd1:H:cjbHjjjjbbheasc:Cefasyd;8egAcdtfaeBdbasaAcefBd;8eaecbaHz:tjjjbhIcbh8RcbhgdnaCTmbcbh8MaXcbyd1:H:cjbHjjjjbbhgasc:Cefasyd;8egecdtfagBdbasaecefBd;8eagcbaHz:tjjjb8AcuaCal2gecltgHaecFFFFb0Ecbyd1:H:cjbHjjjjbbh8Rasc:Cefasyd;8egecdtfa8RBdbasaecefBd;8ea8RcbaHz:tjjjb8AamcjjjjdGTmbcualcltgealcFFFFb0Ecbyd1:H:cjbHjjjjbbh8Masc:Cefasyd;8egHcdtfa8MBdbasaHcefBd;8ea8Mcbaez:tjjjb8AkdnadTmbcbhKabhHina8NaHclfydbg8Fcx2fgeIdba8NaHydbgacx2fgAIdbg8S:tgRa8NaHcwfydbghcx2fgXIdlaAIdlg8U:tg8VNaeIdla8U:tg8WaXIdba8S:tg8XN:tg8Ya8YNa8WaXIdwaAIdwg8Z:tg80NaeIdwa8Z:tg8Wa8VN:tg81a81Na8Wa8XNaRa80N:tg80a80NMMg8V:rhBa8Yh8Xa80h8Wa81hRdna8VJbbbb9EgATmba8YaB:vh8Xa80aB:vh8Wa81aB:vhRkaIaOaacdtfydbgXc8S2fgeaRaB:rg8VaRNNg83aeIdbMUdbaea8Wa8Va8WNgUNg85aeIdlMUdlaea8Xa8Va8XNg86Ng87aeIdwMUdwaeaRaUNgUaeIdxMUdxaea86aRNg88aeIdzMUdzaea8Wa86Ng89aeIdCMUdCaeaRa8Va8Xa8ZNaRa8SNa8Ua8WNMM:mg8:Ng86NgRaeIdKMUdKaea8Wa86Ng8WaeId3MUd3aea8Xa86Ng8XaeIdaMUdaaea86a8:Ng86aeId8KMUd8Kaea8VaeIdyMUdyaIaOa8Fcdtfydbg8Fc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdyaIaOahcdtfydbgac8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdydna8MTmbdnaATmba8YaB:vh8Ya80aB:vh80a81aB:vh81ka8MaXcltfgeaBJbbbZNgRa80Ng8VaeIdlMUdlaeaRa8YNg8WaeIdwMUdwaeaRa81Ng8XaeIdbMUdbaeaRa8S:ma81Na8Ua80N:ta8Za8YN:tNgRaeIdxMUdxa8Ma8Fcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxa8Maacltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxkaHcxfhHaKcifgKad6mbkkdnalTmbJq;x8J88J;n;m;m89J:v:;;w8ZamczGEamc;abGEh80cbhHaOhXazhKaIhea8NhAindnaHaXydb9hmbaHh8FdnazTmbaKydbh8Fka80hRdnaqTmbJbbjZa80aqa8FfRbbclGEhRkaecxfg8Fa8FIdbJbbbbMUdbaeczfg8Fa8FIdbJbbbbMUdbaecCfg8Fa8FIdbJbbbbMUdbaeaRaecyfg8FIdbg8YNgRaeIdbMUdbaeclfgaaRaaIdbMUdbaecwfgaaRaaIdbMUdbaecKfgaaaIdbaAIdbg8WaRN:tUdbaAcwfIdbh8Vaec3fgaaaIdbaRaAclfIdbg8XN:tUdbaecafgaaaIdbaRa8VN:tUdbaec8KfgaIdbh81a8Fa8YaRMUdbaaa81aRa8Va8VNa8Wa8WNa8Xa8XNMMNMUdbkaXclfhXaKclfhKaec8SfheaAcxfhAalaHcefgH9hmbkkdnadTmbcbh8Aabhainaba8Acdtfh8FcbhHinaYa8FaHc:G:G:cjbfydbcdtfydbgAfRbbhedndnaYaaaHfydbgXfRbbgKc99fcFeGcpe0mbaec99fcFeGc;:e6mekdnaKcufcFeGce0mba5aXcdtfydbaA9hmekdnaecufcFeGce0mba8EaAcdtfydbaX9hmekJbbacJbbacJbbbZaecFeGceSEaKcFeGceSEhUdna8Na8FaHc:K:G:cjbfydbcdtfydbcx2fgeIdwa8NaXcx2fgKIdwg86:tg8Sa8NaAcx2fghIdwa86:tg8Xa8XNahIdbaKIdbg8U:tg80a80NahIdlaKIdlg8Z:tg8Va8VNMMg81Na8Xa8Sa8XNaeIdba8U:tg83a80Na8VaeIdla8Z:tg85NMMg8WN:tg8Ya8YNa83a81Na80a8WN:tgRaRNa85a81Na8Va8WN:tg8Wa8WNMMgBJbbbb9ETmba8YaB:rgB:vh8Ya8WaB:vh8WaRaB:vhRkaUa81:rNgBa8Ya86NaRa8UNa8Za8WNMM:mg81Ng87a81Nh88a80a85Na8Va83N:tg81a81Na8Va8SNa8Xa85N:tg8Va8VNa8Xa83Na80a8SN:tg8Xa8XNMMg83:rh80a8Ya87Nh85a8Wa87Nh89aRa87Nh87a8WaBa8YNg8SNh8:a8SaRNhZaRaBa8WNgnNhca8Ya8SNh8Ya8WanNh8WaRaBaRNNh8Sdna83Jbbbb9ETmba81a80:vh81a8Xa80:vh8Xa8Va80:vh8VkaIaOaXcdtfydbc8S2fgeaeIdba8Sa8VaUa80:rNgRa8VNNMg80MUdbaea8Wa8XaRa8XNg8SNMg83aeIdlMUdlaea8Ya81aRa81Ng8WNMg8YaeIdwMUdwaeaca8Va8SNMg8SaeIdxMUdxaeaZa8Wa8VNMgUaeIdzMUdzaea8:a8Xa8WNMg8WaeIdCMUdCaea87a8VaRa81a86Na8Va8UNa8Za8XNMMg86:mNgRNMg8VaeIdKMUdKaea89a8XaRNMg8XaeId3MUd3aea85a81aRNMg81aeIdaMUdaaea88a86aRN:tgRaeId8KMUd8KaeaBaeIdyMUdyaIaOaAcdtfydbc8S2fgea80aeIdbMUdbaea83aeIdlMUdlaea8YaeIdwMUdwaea8SaeIdxMUdxaeaUaeIdzMUdzaea8WaeIdCMUdCaea8VaeIdKMUdKaea8XaeId3MUd3aea81aeIdaMUdaaeaRaeId8KMUd8KaeaBaeIdyMUdykaHclfgHcx9hmbkaacxfhaa8Acifg8Aad6mbkaCTmbcbhainJbbbbh80a8Nabaacdtfgeclfydbg8Fcx2fgHIdwa8Naeydbghcx2fgAIdwg8Z:tg8Va8VNaHIdbaAIdbg83:tg8Wa8WNaHIdlaAIdlg85:tg8Xa8XNMMg8Sa8Naecwfydbg8Acx2fgeIdwa8Z:tg8YNa8Va8YNa8WaeIdba83:tg81Na8XaeIdla85:tgBNMMgRa8VN:tJbbbbJbbjZa8Sa8Ya8YNa81a81NaBaBNMMg8UNaRaRN:tg86:va86Jbbbb9BEg86Nh88a8Ua8VNaRa8YN:ta86Nh89a8SaBNaRa8XN:ta86Nh8:a8Ua8XNaRaBN:ta86NhZa8Sa81NaRa8WN:ta86Nhna8Ua8WNaRa81N:ta86Nhca8WaBNa8Xa81N:tgRaRNa8Xa8YNa8VaBN:tgRaRNa8Va81Na8Wa8YN:tgRaRNMM:rJbbbZNhRa8PahaC2g8JcdtfhHa8Pa8AaC2gDcdtfhAa8Pa8FaC2g8KcdtfhXa8Z:mh9ca85:mhJa83:mh9eascjdfheaChKJbbbbhBJbbbbh86Jbbbbh8SJbbbbh8UJbbbbh8ZJbbbbh83Jbbbbh85Jbbbbh87JbbbbhUinaecwfaRa89aXIdbaHIdbg8Y:tg8XNa88aAIdba8Y:tg81NMg8VNUdbaeclfaRaZa8XNa8:a81NMg8WNUdbaeaRaca8XNana81NMg8XNUdbaecxfaRa9ca8VNaJa8WNa8Ya9ea8XNMMMg8YNUdbaRa8Va8WNNa8ZMh8ZaRa8Va8XNNa8UMh8UaRa8Wa8XNNa8SMh8SaRa8Ya8YNNaUMhUaRa8Va8YNNa87Mh87aRa8Wa8YNNa85Mh85aRa8Xa8YNNa83Mh83aRa8Va8VNNa86Mh86aRa8Wa8WNNaBMhBaRa8Xa8XNNa80Mh80aHclfhHaXclfhXaAclfhAaeczfheaKcufgKmbkagahc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Fc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Ac8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdya8Ra8Jcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8Ra8Kcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8RaDcltfh8FcbhHaChXina8FaHfgeascjdfaHfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbkaacifgaad6mbkkcbhAdndnamcwGgTmbJbbbbh8ScbhScbh9hcbh9ixekcbhSa3cbyd1:H:cjbHjjjjbbh9iasc:Cefasyd;8egecdtfa9iBdbasaecefBd;8ecua9ialabadaOz:fjjjbgXcltaXcjjjjiGEcbyd1:H:cjbHjjjjbbh9hasc:Cefasyd;8egecdtfa9hBdbasaecefBd;8ea9haXa9ia8Nalz:gjjjbJFFuuh8SaXTmba9hheaXhHinaeIdbgRa8Sa8SaR9EEh8SaeclfheaHcufgHmbkaXhSkdnalTmbaLclfheaLydbhXaYhHalhKcbhAincbaeydbg8FaX9RaHRbbcpeGEaAfhAaHcefhHaeclfhea8FhXaKcufgKmbkaAce4hAkcuadaA9Rcifg6cx2a6c;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbh9kasc:Cefasyd;8egecdtfa9kBdbasaecefBd;8ecua6cdta6cFFFFi0Ecbyd1:H:cjbHjjjjbbh0asc:Cefasyd;8egecdtfa0BdbasaecefBd;8ea3cbyd1:H:cjbHjjjjbbh9masc:Cefasyd;8egecdtfa9mBdbasaecefBd;8ealcbyd1:H:cjbHjjjjbbh9nasc:Cefasyd;8egecdtfa9nBdbasaecefBd;8eaxaxNayJbbjZamclGEgZaZN:vh87JbbbbhUdnadak9nmbdna6ci6mbaCclth9oa9kcwfh9pJbbbbh85JbbbbhUinascNefabadalaOz:cjjjbabh8Acbh9qcbh9rinaba9rcdtfhDcbheindnaOa8AaefydbgAcdtghfydbgXaOaDaec:W:G:cjbfydbcdtfydbgHcdtg8JfydbgKSmbaYaHfRbbgacv2aYaAfRbbg8FfRb;a:G:cjbg8La8Fcv2aafg8KRb;a:G:cjbg3VcFeGTmbdnaKaX9nmba8KRb;G:G:cjbcFeGmekdna8FcufcFeGce0mbaaTmba5ahfydbaH9hmekdna8FTmbaacufcFeGce0mba8Ea8JfydbaA9hmeka9ka9qcx2fgXaHaAa3cFeGgKEBdlaXaAaHaKEBdbaXaKa8LGcb9hBdwa9qcefh9qkaeclfgecx9hmbkdna9rcifg9rad9pmba8Acxfh8Aa9qcifa69nmekka9qTmdcbh8KinaIaOa9ka8Kcx2fghydbgKcdtgXfydbg8Ac8S2fgeIdwa8Nahydlg8Fcx2fgHIdwg8WNaeIdzaHIdbg8XNaeIdaMgRaRMMa8WNaeIdlaHIdlg8YNaeIdCa8WNaeId3MgRaRMMa8YNaeIdba8XNaeIdxa8YNaeIdKMgRaRMMa8XNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8V:va8VJbbbb9BEh8VdndnahydwgDmbJFFuuh86xekJbbbbJbbjZaIaOa8Fcdtfydbc8S2fgeIdyg81:va81Jbbbb9BEaeIdwa8NaKcx2fgHIdwg81NaeIdzaHIdbg80NaeIdaMgBaBMMa81NaeIdlaHIdlgBNaeIdCa81NaeId3Mg81a81MMaBNaeIdba80NaeIdxaBNaeIdKMg81a81MMa80NaeId8KMMM:lNh86ka8VaRNhBdnaCTmbagaKc8S2fgAIdwa8WNaAIdza8XNaAIdaMgRaRMMa8WNaAIdla8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8FaC2gacdtfhHa8RaKaC2g8JcltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkdndnaDmbJbbbbh8Vxekaga8Fc8S2fgAIdwa8NaKcx2fgeIdwg8XNaAIdzaeIdbg8YNaAIdaMg8Va8VMMa8XNaAIdlaeIdlg81NaAIdCa8XNaAId3Mg8Va8VMMa81NaAIdba8YNaAIdxa81NaAIdKMg8Va8VMMa8YNaAId8KMMMh8Va8Pa8JcdtfhHa8RaacltfheaAIdyh80aChAinaHIdbg8Wa8Wa80NaecxfIdba8XaecwfIdbNa8YaeIdbNa81aeclfIdbNMMMg8Wa8WM:tNa8VMh8VaHclfhHaeczfheaAcufgAmbka8V:lh8VkaBaR:lMhBa86a8VMh86dndndnaYaKfRbbc9:fPddbekaQaXfydbgXaKSmbaOa8Fcdtfydbh8Jindndna5aXcdtgafydbgecuSmbaOaecdtfydba8JSmekdna8EaafydbgecuSmbaOaecdtfydba8JSmeka8FhekagaXc8S2fgAIdwa8Naecx2fgHIdwg8WNaAIdzaHIdbg8XNaAIdaMgRaRMMa8WNaAIdlaHIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaeaC2cdtfhHa8RaXaC2cltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkaBaR:lMhBaQaafydbgXaK9hmbkkaYa8FfRbbci9hmeaDTmeaQa8FcdtfydbgXa8FSmeindndna5aXcdtgafydbgecuSmbaOaecdtfydba8ASmekdna8EaafydbgecuSmbaOaecdtfydba8ASmekaKhekagaXc8S2fgAIdwa8Naecx2fgHIdwg8WNaAIdzaHIdbg8XNaAIdaMgRaRMMa8WNaAIdlaHIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaeaC2cdtfhHa8RaXaC2cltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbka86aR:lMh86aQaafydbgXa8F9hmbxdkkdna8Ea5a5aXfydba8FSEaQaXfydbgacdtfydbgXcu9hmbaQa8FcdtfydbhXkagaac8S2fgAIdwa8NaXcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaXaC2g8AcdtfhHa8RaaaC2g8JcltfheaAIdyh81aChAinaHIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaHclfhHaeczfheaAcufgAmbkdndnaDmbJbbbbh8VxekagaXc8S2fgAIdwa8Naacx2fgeIdwg8XNaAIdzaeIdbg8YNaAIdaMg8Va8VMMa8XNaAIdlaeIdlg81NaAIdCa8XNaAId3Mg8Va8VMMa81NaAIdba8YNaAIdxa81NaAIdKMg8Va8VMMa8YNaAId8KMMMh8Va8Pa8JcdtfhHa8Ra8AcltfheaAIdyh80aChAinaHIdbg8Wa8Wa80NaecxfIdba8XaecwfIdbNa8YaeIdbNa81aeclfIdbNMMMg8Wa8WM:tNa8VMh8VaHclfhHaeczfheaAcufgAmbka8V:lh8VkaBaR:lMhBa86a8VMh86kaha86aBa86aB9DgeEUdwahaKa8FaeaDcb9hGgeEBdlaha8FaKaeEBdba8Kcefg8Ka9q9hmbkascjdfcbcj;qbz:tjjjb8Aa9phea9qhHinascjdfaeydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbcefBdbaecxfheaHcufgHmbkcbhecbhHinascjdfaefgAydbhXaAaHBdbaXaHfhHaeclfgecj;qb9hmbkcbhea9phHinascjdfaHydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbgAcefBdba0aAcdtfaeBdbaHcxfhHa9qaecefge9hmbkadak9RgAci9Uh9sdnalTmbcbhea9mhHinaHaeBdbaHclfhHalaecefge9hmbkkcbh9ta9ncbalz:tjjjbh3aAcO9Uh9ua9sce4h9rcbh8Lcbh8Kdnina9ka0a8Kcdtfydbcx2fg8JIdwgRa879Emea8La9s9pmeJFFuuh8Vdna9ra9q9pmba9ka0a9rcdtfydbcx2fIdwJbb;aZNh8VkdnaRa8V9ETmbaRaU9ETmba8La9u0mdkdna3aOa8JydlgDcdtg9vfg8AydbgAfg9wRbba3aOa8Jydbghcdtg9xfydbgefg9yRbbVmbaYahfRbbh9zdndnaLaecdtfgHclfydbgXaHydbgHSmbaXaH9RhXa8NaAcx2fh8Fa8Naecx2fhaaEaHcitfheindna9maeydbcdtfydbgHaASmba9maeclfydbcdtfydbgKaASmbaHaKSmba8NaKcx2fgKIdba8NaHcx2fgHIdbg8W:tgRaaIdlaHIdlg8X:tg80NaKIdla8X:tg8VaaIdba8W:tgBN:tg8YaRa8FIdla8X:tg86Na8Va8FIdba8W:tg8UN:tg8XNa8VaaIdwaHIdwg81:tg8ZNaKIdwa81:tg8Wa80N:tg80a8Va8FIdwa81:tg83Na8Wa86N:tg8VNa8WaBNaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmikaecwfheaXcufgXmbkkdndndndna9zc9:fPdebdkahheina8AydbhAdndna5aecdtgHfydbgecuSmbaOaecdtfydbaASmekdna8EaHfydbgecuSmbaOaecdtfydbaASmekaDheka9maHfaeBdbaQaHfydbgeah9hmbxikkdna8Ea5a5a9xfydbaDSEaQa9xfydbghcdtfydbgecu9hmbaQa9vfydbheka9ma9xfaDBdbaehDka9mahcdtfaDBdbka9yce86bba9wce86bba8JIdwgRaUaUaR9DEhUa9tcefh9tcecda9zceSEa8Lfh8Lxeka9rcefh9rka8Kcefg8Ka9q9hmbkka9tTmddnalTmbcbh8Fcbhhindna9mahcdtgefydbgAahSmbaOaAcdtfydbh8AdnahaOaefydb9hg8JmbaIa8Ac8S2fgeaIahc8S2fgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxaeaHIdzaeIdzMUdzaeaHIdCaeIdCMUdCaeaHIdKaeIdKMUdKaeaHId3aeId3MUd3aeaHIdaaeIdaMUdaaeaHId8KaeId8KMUd8KaeaHIdyaeIdyMUdya8MTmba8Ma8Acltfgea8MahcltfgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxkaCTmbagaAc8S2fgeagahc8S2gDfgHIdbaeIdbMUdbaeaHIdlaeIdlMUdlaeaHIdwaeIdwMUdwaeaHIdxaeIdxMUdxaeaHIdzaeIdzMUdzaeaHIdCaeIdCMUdCaeaHIdKaeIdKMUdKaeaHId3aeId3MUd3aeaHIdaaeIdaMUdaaeaHId8KaeId8KMUd8KaeaHIdyaeIdyMUdya9oaA2haa8RhHaChXinaHaafgeaHa8FfgAIdbaeIdbMUdbaeclfgKaAclfIdbaKIdbMUdbaecwfgKaAcwfIdbaKIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaHczfhHaXcufgXmbka8JmbJbbbbJbbjZaIaDfgeIdygR:vaRJbbbb9BEaeIdwa8Na8Acx2fgHIdwgRNaeIdzaHIdbg8VNaeIdaMg8Wa8WMMaRNaeIdlaHIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8VNaeIdxa8WNaeIdKMgRaRMMa8VNaeId8KMMM:lNgRa85a85aR9DEh85ka8Fa9ofh8Fahcefghal9hmbkcbhHa5heindnaeydbgAcuSmbdnaHa9maAcdtgXfydbgA9hmbcuhAa5aXfydbgXcuSmba9maXcdtfydbhAkaeaABdbkaeclfhealaHcefgH9hmbkcbhHa8EheindnaeydbgAcuSmbdnaHa9maAcdtgXfydbgA9hmbcuhAa8EaXfydbgXcuSmba9maXcdtfydbhAkaeaABdbkaeclfhealaHcefgH9hmbkka85aUaCEh85cbhHabhecbhAindnaOa9maeydbcdtfydbg8FcdtfydbgXaOa9maeclfydbcdtfydbgacdtfydbgKSmbaXaOa9maecwfydbcdtfydbg8AcdtfydbghSmbaKahSmbabaHcdtfgXa8FBdbaXcwfa8ABdbaXclfaaBdbaHcifhHkaecxfheaAcifgAad6mbkdndnaTmbaHhdxekdnaHak0mbaHhdxekdna8Sa859FmbaHhdxekJFFuuh8ScbhdabhecbhAindna9ha9iaeydbgXcdtfydbcdtfIdbgRa859ETmbaeclf8Pdbh9AabadcdtfgKaXBdbaKclfa9A83dbaRa8Sa8SaR9EEh8SadcifhdkaecxfheaAcifgAaH6mbkkadak0mbxdkkascNefabadalaOz:cjjjbkdndnadak0mbadhaxekdnaTmbadhaxekdna8Sa879FmbadhaxekcehKina8SJbb;aZNgRa87aRa879DEh8WJbbbbhRdnaSTmba9hheaShHinaeIdbg8VaRa8Va8W9FEaRa8VaR9EEhRaeclfheaHcufgHmbkkJFFuuh8ScbhaabhecbhHindna9ha9iaeydbgAcdtfydbcdtfIdbg8Va8W9ETmbaeclf8Pdbh9AabaacdtfgXaABdbaXclfa9A83dba8Va8Sa8Sa8V9EEh8SaacifhakaecxfheaHcifgHad6mbkdnaKaaad9hVceGmbadhaxdkaRaUaUaR9DEhUaaak9nmecbhKaahda8Sa879FmbkkdnamcjjjjdGTmba9ncbalz:tjjjbh8AdnaaTmbabheaahHina8AaeydbgAfce86bba8AaOaAcdtfydbfce86bbaeclfheaHcufgHmbkkascNefabaaalaOz:cjjjbdndnalTmbcbhXindna8AaXfRbbTmbdnaYaXfRbbgecl0mbceaetcQGmekdnaOaXcdtg8FfydbgeaXSmba8NaXcx2fgHa8Naecx2fgeydwBdwaHae8Pdb83dbxekaIaXc8S2fgKIdygcacJL:3;rUNgRMh87aKIdwg9BaRMh8SaKIdlg9CaRMh8UaKIdbg9DaRMh81aKIdag9EaRa8NaXcx2fg8JIdwg88N:th8ZaKId3g9FaRa8JIdlg89N:th83aKIdKg9Ga8JIdbg8:aRN:th80JbbbbhnaKIdCg9HJbbbbMh85aKIdzg9IJbbbbMhBaKIdxg9JJbbbbMh86dndnaCTmbaXhAinJbbbba87agaAc8S2fgHIdygR:vaRJbbbb9BEhRa8RaAaC2cltfheaHIdaa87Na8ZMh8ZaHId3a87Na83Mh83aHIdKa87Na80Mh80aHIdCa87Na85Mh85aHIdza87NaBMhBaHIdxa87Na86Mh86aHIdwa87Na8SMh8SaHIdla87Na8UMh8UaHIdba87Na81Mh81aChHina8ZaecwfIdbg8VaecxfIdbg8YNaRN:th8Za83aeclfIdbg8Wa8YNaRN:th83a85a8Wa8VNaRN:th85a81aeIdbg8Xa8XNaRN:th81a80a8Xa8YNaRN:th80aBa8Xa8VNaRN:thBa86a8Xa8WNaRN:th86a8Sa8Va8VNaRN:th8Sa8Ua8Wa8WNaRN:th8UaeczfheaHcufgHmbkaQaAcdtfydbgAaX9hmbka8MTmba8MaXcltfgeIdxhxaeIdwh9caeIdlhJaeIdbhRxekJbbbbhxJbbbbh9cJbbbbhJJbbbbhRkaBa81:vg8Wa80Na8Z:ta85aBa86a81:vg8VN:tg8Za8Ua86a8VN:tg8Y:vg8Xa8Va80Na83:tg8UN:th83a9caRa8WN:taJaRa8VN:tg86a8XN:tg85a8SaBa8WN:ta8Za8XN:tgB:vg8S:mh8Za86a8Y:vg9c:mhJdnJbbbbaRaRa81:vg9eN:ta86a9cN:ta85a8SN:tg86:la87J:983:g81NgR9ETmba8Za83NaJa8UNa9ea80Nax:tMMa86:vhnka81:laR9ETmba8Y:laR9ETmbaB:laR9ETmba9e:manNa8W:ma8ZanNa83aB:vMgBNa8V:maJanNa8X:maBNa8Ua8Y:vMMg85Na80:ma81:vMMMh87aLa8FfgeclfydbgHaeydbge9RhhaEaecitfh8FJbbbbhRdnaHaeSgDmbJbbbbhRa8FheahhAina8Naeclfydbcx2fgHIdwa88:tg8Va8VNaHIdba8::tg8Va8VNaHIdla89:tg8Va8VNMMg8Va8Naeydbcx2fgHIdwa88:tg8Wa8WNaHIdba8::tg8Wa8WNaHIdla89:tg8Wa8WNMMg8WaRaRa8W9DEgRaRa8V9DEhRaecwfheaAcufgAmbkaR:rgRaRNhRkaBa88:tg8Va8VNa87a8::tg8Va8VNa85a89:tg8Va8VNMMaR9EmbaKId8KhndnaDmbina8Na8Fclfydbcx2fgeIdba8Na8Fydbcx2fgHIdbg8W:tgRa89aHIdlg8X:tg80NaeIdla8X:tg8Va8:a8W:tg86N:tg8YaRa85a8X:tg8SNa8Va87a8W:tg8UN:tg8XNa8Va88aHIdwg81:tg8ZNaeIdwa81:tg8Wa80N:tg80a8VaBa81:tg83Na8Wa8SN:tg8VNa8Wa86NaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9Fmda8Fcwfh8FahcufghmbkkJbbbbJbbjZac:vacJbbbb9BEgRa9BaBNa9Ia87Na9EMg8Va8VMMaBNa9Ca85Na9HaBNa9FMg8Va8VMMa85Na9Da87Na9Ja85Na9GMg8Va8VMMa87NanMMM:lNaRa9Ba88Na9Ia8:Na9EMg8Va8VMMa88Na9Ca89Na9Ha88Na9FMg8Va8VMMa89Na9Da8:Na9Ja89Na9GMg8Va8VMMa8:NanMMM:lNJbb;aZNJ:983:g81M9Emba8JaBUdwa8Ja85Udla8Ja87UdbkaXcefgXal9hmbkdnaCmbcbhCxdkcbhXindna8AaXfRbbTmbaOaXcdtgefydbaX9hmbaYaXfhhaQaefh8Ja8NaXcx2fhAa8PaXaC2cdtfhDcbhEincuhLdnahRbbci9hmbaXhLa8JydbgeaXSmba8PaEcdtgHfhKaDaHfIdbhRaXhLinaLhHcuhLdnaKaeaC2cdtfIdbaR9CmbaHcuSmbaHhLagaec8S2fIdyagaHc8S2fIdy9ETmbaehLkaQaecdtfydbgeaX9hmbkka8PaEcdtfhKa8RaEcltfh8FaXheinaKaeaC2cdtfJbbbbJbbjZagaeaLaLcuSEgHc8S2fIdygR:vaRJbbbb9BEa8FaHaC2cltfgHIdwaAIdwNaHIdbaAIdbNaHIdlaAIdlNMMaHIdxMNUdbaQaecdtfydbgeaX9hmbkaEcefgEaC9hmbkkaXcefgXal9hmbxdkkaCmbcbhCkaiavaoarawaCala8Na8Pazasayasc1efaYa8Aaqz:hjjjbkdnamcjjjjlGTmbazmbaaTmbabhecbhLinaYaeydbgAfRbbc3thQaecwfgXydbhHcjjjj94hCdna5aAcdtgEfydbaeclfgKydbgOSmbcjjjj94cba8EaOcdtfydbaASEhCkaeaQaCVaAVBdbaYaOfRbbc3th8Fcjjjj94hCcjjjj94hQdna5aOcdtfydbaHSmbcjjjj94cba8EaHcdtfydbaOSEhQkaKa8FaQVaOVBdbaYaHfRbbc3thOdna5aHcdtfydbaASmbcjjjj94cba8EaEfydbaHSEhCkaXaOaCVaHVBdbaecxfheaLcifgLaa6mbkkdnazTmbaaTmbaaheinabazabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPaZaU:rNUdbkdnasyd;8egHTmbaHcdtasc:Ceffc98fheinaeydbcbyd:m:H:cjbH:bjjjbbaec98fheaHcufgHmbkkascj;sbf8Kjjjjbaak;Yieouabydlhvabydbclfcbaicdtz:tjjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd1:H:cjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:tjjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd:m:H:cjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkabclfhbawclfhwaiaDcefgD9hmbkkk;:odvuv998Jjjjjbca9Rgocbyd1:G:cjbBdKaocb8Pdj:G:cjb83izaocbydN:G:cjbBdwaocb8Pd:m:G:cjb83ibdnadTmbaicd4hrdnabmbdnalTmbcbhwinaealawcdtfydbar2cdtfhDcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxikkarcdthwcbhDincbhiinaoczfaifgqaeaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaeawfheaDcefgDad9hmbxdkkdnalTmbcbhwinabawcx2fgiaealawcdtfydbar2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxdkkarcdthlcbhwaehDinabawcx2fgiaeawar2cdtfgqIdbUdbaiaqIdlUdlaiaqIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaDalfhDawcefgwad9hmbkkJbbbbaoIdbaoIdzgx:tgkakJbbbb9DEgkaoIdlaoIdCgm:tgPaPak9DEgkaoIdwaoIdKgP:tgsasak9DEhsdnabTmbadTmbJbbbbJbbjZas:vasJbbbb9BEhkinabakabIdbax:tNUdbabclfgoakaoIdbam:tNUdbabcwfgoakaoIdbaP:tNUdbabcxfhbadcufgdmbkkdnavTmbavaPUdwavamUdlavaxUdbkask:WlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvyd:G:G:cjbcdtfydbcdtfydbhodnalawavfydbcdtfydbgqabaqcdtfgkydbgvSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnaoabaocdtfgkydbgvSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnaxabavfgDydbgvSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhkabhvcbhoindndnaoalydbgq9hmbdnaoavydbgq9hmbavakBdbakcefhkxdkavabaqcdtfydbBdbxekavabaqcdtfydbBdbkalclfhlavclfhvaeaocefgo9hmbkakk;jiilud99euabcbaecltz:tjjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakaqakIdlMUdlakaDakIdwMUdwakakIdxJbbjZMUdxaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhkaehrinakcxfgoIdbhDaocbBdbakakIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbakclfgoaDaoIdbNUdbakcwfgoaDaoIdbNUdbakczfhkarcufgrmbkkdnalTmbinavadydbcltfgkaicwfIdbakIdw:tgDaDNaiIdbakIdb:tgDaDNaiclfIdbakIdl:tgDaDNMMgDakIdxgqaqaD9DEUdxadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhkinabakIdbUdbakczfhkabclfhbaecufgembkkk:moerudnaoTmbaecd4hzdnavTmbaicd4hHavcdthOcbhAindnaPaAfRbbTmbaAhednaDTmbaDaAcdtfydbhekdnasTmbasaefRbbceGmekdnamaAfRbbclSmbabaeaz2cdtfgiaraAcx2fgCIdbakNaxIdbMUdbaiaCIdlakNaxIdlMUdlaiaCIdwakNaxIdwMUdwkadaeaH2cdtfhXaqheawhiavhCinaXaeydbcdtgQfaiIdbalaQfIdb:vUdbaeclfheaiclfhiaCcufgCmbkkawaOfhwaAcefgAao9hmbxdkkdnasmbcbheaDhiindnaPaefRbbTmbaehCdnaDTmbaiydbhCkamaefRbbclSmbabaCaz2cdtfgCarIdbakNaxIdbMUdbaCarclfIdbakNaxIdlMUdlaCarcwfIdbakNaxIdwMUdwkaiclfhiarcxfhraoaecefge9hmbxdkkdnaDTmbindnaPRbbTmbasaDydbgefRbbceGmbamRbbclSmbabaeaz2cdtfgearIdbakNaxIdbMUdbaearclfIdbakNaxIdlMUdlaearcwfIdbakNaxIdwMUdwkaPcefhPaDclfhDamcefhmarcxfhraocufgombxdkkazcdthicbheindnaPaefRbbTmbasaefRbbceGmbamaefRbbclSmbabarIdbakNaxIdbMUdbabclfarclfIdbakNaxIdlMUdbabcwfarcwfIdbakNaxIdwMUdbkarcxfhrabaifhbaoaecefge9hmbkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbkRbababaeadaialavaoarawaDaqakaxcjjjjdVamz:bjjjbk:g8Koque99due99duq998Jjjjjbc;Wb9Rgq8Kjjjjbcbhkaqcxfcbc;Kbz:tjjjb8Aaqcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbgxBdxaqceBd2axaialavcbcbz:ejjjb8AaqcualcdtalcFFFFi0Egmcbyd1:H:cjbHjjjjbbgiBdzaqcdBd2dndnJFF959eJbbjZawJbbjZawJbbjZ9DE:vawJ9VO:d869DEgw:lJbbb9p9DTmbaw:OhPxekcjjjj94hPkadci9Uhsarco9UhzdndnaombaPcd9imekdnalTmbaPcuf:YhwdnaoTmbcbhvaihHaxhOindndnaoavfRbbceGTmbavcjjjjlVhAxekdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHaOcxfhOalavcefgv9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkadTmbcbhkaehvcbhOinakaiavclfydbcdtfydbgHaiavcwfydbcdtfydbgA9haiavydbcdtfydbgXaH9haXaA9hGGfhkavcxfhvaOcifgOad6mbkkarci9UhQdndnaz:Z:rJbbbZMgw:lJbbb9p9DTmbaw:Ohvxekcjjjj94hvkaQ:ZhLcbhKc:bwhzdninakaQ9pmeazaP9Rcd9imeavazcufgOavaO9iEaPcefavaP9kEhYdnalTmbaYcuf:YhwdnaoTmbcbhOaihHaxhvindndnaoaOfRbbceGTmbaOcjjjjlVhAxekdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHavcxfhvalaOcefgO9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkcbhOdnadTmbaehvcbhHinaOaiavclfydbcdtfydbgAaiavcwfydbcdtfydbgX9haiavydbcdtfydbgraA9haraX9hGGfhOavcxfhvaHcifgHad6mbkkdnas:ZgCaL:taY:Ygwaz:Y:tg8ANak:ZgEaO:Zg3:tNaEaL:tawaP:Y:tg5Na3aC:tNMg8EJbbbb9BmbaCaE:ta5a8Aa3aL:tNNNa8E:vawMhwkdndnaOaQ0mbaOhkaYhPxekaOhsaYhzkdndnaKcl0mbdnawJbbbZMgw:lJbbb9p9DTmbaw:Ohvxdkcjjjj94hvxekaPazfcd9ThvkaKcefgKcs9hmbkkdndndnakmbJbbjZhwcbhOcdhvaDmexdkalcd4alfhHcehOinaOgvcethOavaH6mbkcbhOaqcuavcdtgYavcFFFFi0Ecbyd1:H:cjbHjjjjbbgKBdCaqciBd2aqamcbyd1:H:cjbHjjjjbbgzBdKaqclBd2dndndndnalTmbaPcuf:YhwaoTmecbhOaihAaxhHindndnaoaOfRbbceGTmbaOcjjjjlVhXxekdndnaHclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqthXdndnaHcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarVhXdndnaHIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarcCtVhXkaAaXBdbaAclfhAaHcxfhHalaOcefgO9hmbxikkaKcFeaYz:tjjjb8AcbhPcbhvxdkaxhOaihHalhAindndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcCthXdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkarcqtaXVhXdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaHaXarVBdbaOcxfhOaHclfhHaAcufgAmbkkaKcFeaYz:tjjjbhravcufhocbhPcbhYindndndnaraiaYcdtgKfydbgAcm4aA7c:v;t;h;Ev2gvcs4av7aoGgHcdtfgXydbgOcuSmbcehvinaiaOcdtgOfydbaASmdaHavfhOavcefhvaraOaoGgHcdtfgXydbgOcu9hmbkkaXaYBdbaPhvaPcefhPxekazaOfydbhvkazaKfavBdbaYcefgYal9hmbkcuaPc8S2gOaPc;D;O;f8U0EhvkcbhXaqavcbyd1:H:cjbHjjjjbbgvBd3aqcvBd2avcbaOz:tjjjbhOdnadTmbaehiinaxaiclfydbgrcx2fgvIdbaxaiydbgocx2fgHIdbg3:tgCaxaicwfydbgYcx2fgAIdlaHIdlg8A:tgwNavIdla8A:tgEaAIdba3:tg8EN:tgLaLNaEaAIdwaHIdwg5:tg8FNavIdwa5:tgEawN:tgwawNaEa8ENaCa8FN:tgCaCNMMg8E:rhEJbbnnJbbjZazaocdtfydbgvazarcdtfydbgASavazaYcdtfydbgrSGgHEh8Fdna8EJbbbb9ETmbaLaE:vhLaCaE:vhCawaE:vhwkaOavc8S2fgvavIdbawa8FaE:rNgEawNNg8FMUdbavaCaEaCNgaNghavIdlMUdlavaLaEaLNg8ENggavIdwMUdwavawaaNgaavIdxMUdxava8EawNg8JavIdzMUdzavaCa8ENg8EavIdCMUdCavawaEaLa5Nawa3Na8AaCNMM:mg8ANg3NgwavIdKMUdKavaCa3NgCavId3MUd3avaLa3NgLavIdaMUdaava3a8ANg3avId8KMUd8KavaEavIdyMUdydnaHmbaOaAc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdyaOarc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdykaicxfhiaXcifgXad6mbkkcbhAaqcuaPcdtgvaPcFFFFi0Egicbyd1:H:cjbHjjjjbbgHBdaaqcoBd2aqaicbyd1:H:cjbHjjjjbbgiBd8KaqcrBd2aHcFeavz:tjjjbhYdnalTmbazhHinJbbbbJbbjZaOaHydbgXc8S2fgvIdygw:vawJbbbb9BEavIdwaxcwfIdbgwNavIdzaxIdbgCNavIdaMgLaLMMawNavIdlaxclfIdbgLNavIdCawNavId3MgwawMMaLNavIdbaCNavIdxaLNavIdKMgwawMMaCNavId8KMMM:lNhwdndnaYaXcdtgvfgXydbcuSmbaiavfIdbaw9ETmekaXaABdbaiavfawUdbkaHclfhHaxcxfhxalaAcefgA9hmbkkdndnaPmbJbbbbhwxekJbbbbhwinaiIdbgCawawaC9DEhwaiclfhiaPcufgPmbkaw:rhwkakcd4akfhOcehiinaigvcethiavaO6mbkcbhOaqcuavcdtgiavcFFFFi0Ecbyd1:H:cjbHjjjjbbgHBdyaHcFeaiz:tjjjbhXdnadTmbavcufhrcbhPcbhxindnazaeaxcdtfgvydbcdtfydbgiazavclfydbcdtfydbgOSmbaiazavcwfydbcdtfydbgvSmbaOavSmbaYavcdtfydbhAdndnaYaOcdtfydbgvaYaicdtfydbgi9pmbavaA9pmbaAhlaihoavhAxekdnaAai9pmbaAav9pmbaihlavhoxekavhlaAhoaihAkabaPcx2fgvaABdbavcwfaoBdbavclfalBdbdnaXaoc:3F;N8N2alc:F:b:DD27aAc;D;O:B8J27arGgOcdtfgvydbgicuSmbcehHinaHhvdnabaicx2fgiydbaA9hmbaiydlal9hmbaiydwaoSmikavcefhHaXaOavfarGgOcdtfgvydbgicu9hmbkkavaPBdbaPcefhPkaxcifgxad6mbkaPci2hOkcwhvaDTmekaDawUdbkavcdthvaqcxfc98fhiinaiavfydbcbyd:m:H:cjbH:bjjjbbavc98fgvmbkaqc;Wbf8KjjjjbaOk:3ldrue9:8Jjjjjbc;Wb9Rgr8Kjjjjbcbhwarcxfcbc;Kbz:tjjjb8AdnabaeSmbabaeadcdtzMjjjb8AkarcualcdtalcFFFFi0EgDcbyd1:H:cjbHjjjjbbgqBdxarceBd2aqcbaialavcbarcxfz:djjjbcualcx2alc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbhkarcxfaryd2gxcdtfakBdbaraxcefgmBd2akaialavcbcbz:ejjjb8AarcxfamcdtfaDcbyd1:H:cjbHjjjjbbgiBdbaraxcdfgvBd2arcxfavcdtfcuaialaeadaqz:fjjjbgecltaecjjjjiGEcbyd1:H:cjbHjjjjbbgqBdbaqaeaiakalz:gjjjbaxcifhkdnadTmbaoaoNhocbhwabhlcbheindnaqaialydbgvcdtfydbcdtfIdbao9ETmbalclf8PdbhPabawcdtfgDavBdbaDclfaP83dbawcifhwkalcxfhlaecifgead6mbkkdnakTmbaxcdtarcxffcwfhlinalydbcbyd:m:H:cjbH:bjjjbbalc98fhlakcufgkmbkkarc;Wbf8Kjjjjbawk:WCoDud99vue99vuv998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:tjjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd1:H:cjbHjjjjbbgqBdxawceBd2aqaeadaicbcbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd1:H:cjbHjjjjbbgxBdzawcdBd2adcd4adfhmceheinaegicetheaiam6mbkcbhPawcuaicdtgsaicFFFFi0Ecbyd1:H:cjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohexekcjjjj94hekaicufhAc:bwhCcbhXadhQcbhLinaeaCcufgiaeai9iEaPcefaeaP9kEhDdndnadTmbaDcuf:YhOaqhiaxheadhmindndnaiIdbaONJbbbZMgK:lJbbb9p9DTmbaK:OhYxekcjjjj94hYkaYcCthYdndnaiclfIdbaONJbbbZMgK:lJbbb9p9DTmbaK:Oh8Axekcjjjj94h8Aka8AcqtaYVhYdndnaicwfIdbaONJbbbZMgK:lJbbb9p9DTmbaK:Oh8Axekcjjjj94h8AkaeaYa8AVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:tjjjbhEcbh3cbh5indnaEaxa5cdtfydbgYcm4aY7c:v;t;h;Ev2gics4ai7aAGgmcdtfg8AydbgecuSmbaeaYSmbcehiinaEamaifaAGgmcdtfg8AydbgecuSmeaicefhiaeaY9hmbkka8AaYBdba3aecuSfh3a5cefg5ad9hmbxdkkazcFeasz:tjjjb8Acbh3kdnaQ:ZgKaH:taD:YgOaC:Y:tg8ENaX:Zg8Fa3:Zga:tNa8FaH:taOaP:Y:tghNaaaK:tNMggJbbbb9BmbaKa8F:taha8EaaaH:tNNNag:vaOMhOkaPaDa3ar0giEhPaXa3aiEhXdna3arSmbaDaCaiEgCaP9Rcd9imbdndnaLcl0mbdnaOJbbbZMgO:lJbbb9p9DTmbaO:Ohexdkcjjjj94hexekaPaCfcd9Theka3aQaiEhQaLcefgLcs9hmekkdndnaXmbcihicbhDxekcbhiawakcbyd1:H:cjbHjjjjbbg5BdKawclBd2aPcuf:YhKdndnadTmbaqhiaxheadhmindndnaiIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:OhYxekcjjjj94hYkaYcCthYdndnaiclfIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:Oh8Axekcjjjj94h8Aka8AcqtaYVhYdndnaicwfIdbaKNJbbbZMgO:lJbbb9p9DTmbaO:Oh8Axekcjjjj94h8AkaeaYa8AVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:tjjjbhEcbhDcbh3indndndnaEaxa3cdtgCfydbgYcm4aY7c:v;t;h;Ev2gics4ai7aAGgmcdtfg8AydbgecuSmbcehiinaxaecdtgefydbaYSmdamaifheaicefhiaEaeaAGgmcdtfg8Aydbgecu9hmbkka8Aa3BdbaDhiaDcefhDxeka5aefydbhika5aCfaiBdba3cefg3ad9hmbkcuaDc32giaDc;j:KM;jb0EhexekazcFeasz:tjjjb8AcbhDcbhekawaecbyd1:H:cjbHjjjjbbgeBd3awcvBd2aecbaiz:tjjjbh8Aavcd4hxdnadTmbdnalTmbaxcdthEa5hYaqhealhmadhAina8AaYydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiamIdbaiIdxMUdxaiamclfIdbaiIdzMUdzaiamcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaYclfhYaecxfheamaEfhmaAcufgAmbxdkka5hmaqheadhYina8Aamydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKamclfhmaecxfheaYcufgYmbkkdnaDTmba8AhiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgmaOamIdbNUdbaicwfgmaOamIdbNUdbaicxfgmaOamIdbNUdbaiczfgmaOamIdbNUdbaicCfgmaOamIdbNUdbaic3fhiaecufgembkkcbhYawcuaDcdtgCaDcFFFFi0Egicbyd1:H:cjbHjjjjbbgeBdaawcoBd2awaicbyd1:H:cjbHjjjjbbgEBd8KaecFeaCz:tjjjbh3dnadTmbaoJbbjZJbbjZaK:vaPceSENgOaONhKaxcdthxalheinaKaec;8:G:cjbalEgmIdwa8Aa5ydbgAc32fgiIdC:tgOaONamIdbaiIdx:tgOaONamIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndna3aAcdtgifgmydbcuSmbaEaifIdbaO9ETmekamaYBdbaEaifaOUdbka5clfh5aqcxfhqaeaxfheadaYcefgY9hmbkkaba3aCzMjjjb8Acrhikaicdthiawcxfc98fheinaeaifydbcbyd:m:H:cjbH:bjjjbbaic98fgimbkkawc;Wbf8KjjjjbaDk:Pdidui99ducbhi8Jjjjjbca9Rglcbyd1:G:cjbBdKalcb8Pdj:G:cjb83izalcbydN:G:cjbBdwalcb8Pd:m:G:cjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk9DeeuabcFeaicdtz:tjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk;Bidqui998Jjjjjbc;Wb9Rgl8Kjjjjbalcxfcbc;Kbz:tjjjb8Aadcd4adfhvcehoinaogrcethoarav6mbkalcuarcdtgoarcFFFFi0Ecbyd1:H:cjbHjjjjbbgvBdxavcFeaoz:tjjjbhwdnadTmbaicd4hDarcufhqcbhkindndnawcbaeakaD2cdtfgrydlgiaicjjjj94SEgocH4ao7c:F:b:DD2cbarydbgxaxcjjjj94SEgocH4ao7c;D;O:B8J27cbarydwgmamcjjjj94SEgrcH4ar7c:3F;N8N27aqGgvcdtfgrydbgocuSmbam::hPai::hsax::hzcehiinaihrdnaeaoaD2cdtfgiIdbaz9CmbaiIdlas9CmbaiIdwaP9BmikarcefhiawavarfaqGgvcdtfgrydbgocu9hmbkkarakBdbakhokabakcdtfaoBdbakcefgkad9hmbkkalydxcbyd:m:H:cjbH:bjjjbbalc;Wbf8Kjjjjbk9teiucbcbyd:q:H:cjbgeabcifc98GfgbBd:q:H:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:q:H:cjbgeabcrfc94GfgbBd:q:H:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd:q:H:cjbge9Rcifc98GaefgbBd:q:H:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akkk:Kedbcj:Gdk1eFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeebebbebbebebbbeebbbbbbbbbbbbeeeeeebebbeeebeebbbbebebbbbbbbbbbbbbbbbbbc1:Hdkxebbbdbbb:G:qbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,n=WebAssembly.instantiate(a(i),{}).then(function(m){t=m.instance,t.exports.__wasm_call_ctors()});function a(m){for(var _=new Uint8Array(m.length),x=0;x<m.length;++x){var w=m.charCodeAt(x);_[x]=w>96?w-97:w>64?w-39:w+4}for(var M=0,x=0;x<m.length;++x)_[M++]=_[x]<60?e[_[x]]:(_[x]-60)*64+_[++x];return _.buffer.slice(0,M)}function s(m){if(!m)throw new Error("Assertion failed")}function r(m){return new Uint8Array(m.buffer,m.byteOffset,m.byteLength)}function o(m,_,x,w){var M=t.exports.sbrk,p=M(x*4),S=M(x*w*4),T=new Uint8Array(t.exports.memory.buffer);T.set(r(_),S),m(p,S,x,w*4),T=new Uint8Array(t.exports.memory.buffer);var R=new Uint32Array(x);return new Uint8Array(R.buffer).set(T.subarray(p,p+x*4)),M(p-M(0)),R}function c(m,_,x){var w=t.exports.sbrk,M=w(_.length*4),p=w(x*4),S=new Uint8Array(t.exports.memory.buffer),T=r(_);S.set(T,M);var R=m(p,M,_.length,x);S=new Uint8Array(t.exports.memory.buffer);var P=new Uint32Array(x);new Uint8Array(P.buffer).set(S.subarray(p,p+x*4)),w(M-w(0));for(var D=0;D<_.length;++D)_[D]=P[_[D]];return[P,R]}function l(m){for(var _=0,x=0;x<m.length;++x){var w=m[x];_=_<w?w:_}return _}function h(m,_,x,w,M,p,S,T,R){var P=t.exports.sbrk,D=P(4),C=P(x*4),I=P(M*p),F=P(x*4),k=new Uint8Array(t.exports.memory.buffer);k.set(r(w),I),k.set(r(_),F);var L=m(C,F,x,I,M,p,S,T,R,D);k=new Uint8Array(t.exports.memory.buffer);var G=new Uint32Array(L);r(G).set(k.subarray(C,C+L*4));var V=new Float32Array(1);return r(V).set(k.subarray(D,D+4)),P(D-P(0)),[G,V[0]]}function f(m,_,x,w,M,p,S,T,R,P,D,C,I){var F=t.exports.sbrk,k=F(4),L=F(x*4),G=F(M*p),V=F(M*T),K=F(R.length*4),ce=F(x*4),oe=P?F(M):0,Se=new Uint8Array(t.exports.memory.buffer);Se.set(r(w),G),Se.set(r(S),V),Se.set(r(R),K),Se.set(r(_),ce),P&&Se.set(r(P),oe);var W=m(L,ce,x,G,M,p,V,T,K,R.length,oe,D,C,I,k);Se=new Uint8Array(t.exports.memory.buffer);var se=new Uint32Array(W);r(se).set(Se.subarray(L,L+W*4));var he=new Float32Array(1);return r(he).set(Se.subarray(k,k+4)),F(k-F(0)),[se,he[0]]}function d(m,_,x,w,M,p,S,T,R,P,D,C,I){var F=t.exports.sbrk,k=F(4),L=F(M*p),G=F(M*T),V=F(R.length*4),K=F(x*4),ce=P?F(M):0,oe=new Uint8Array(t.exports.memory.buffer);oe.set(r(w),L),oe.set(r(S),G),oe.set(r(R),V),oe.set(r(_),K),P&&oe.set(r(P),ce);var Se=m(K,x,L,M,p,G,T,V,R.length,ce,D,C,I,k);oe=new Uint8Array(t.exports.memory.buffer),r(_).set(oe.subarray(K,K+Se*4)),r(w).set(oe.subarray(L,L+M*p)),r(S).set(oe.subarray(G,G+M*T));var W=new Float32Array(1);return r(W).set(oe.subarray(k,k+4)),F(k-F(0)),[Se,W[0]]}function u(m,_,x,w){var M=t.exports.sbrk,p=M(x*w),S=new Uint8Array(t.exports.memory.buffer);S.set(r(_),p);var T=m(p,x,w);return M(p-M(0)),T}function v(m,_,x,w,M,p,S,T){var R=t.exports.sbrk,P=R(T*4),D=R(x*w),C=M?R(x*p):0,I=new Uint8Array(t.exports.memory.buffer);I.set(r(_),D),M&&I.set(r(M),C);var F=m(P,D,x,w,C,p,S,T);I=new Uint8Array(t.exports.memory.buffer);var k=new Uint32Array(F);return r(k).set(I.subarray(P,P+F*4)),R(P-R(0)),k}function y(m,_,x,w,M,p,S,T,R){var P=t.exports.sbrk,D=P(4),C=P(x*4),I=P(M*p),F=P(x*4),k=S?P(M):0,L=new Uint8Array(t.exports.memory.buffer);L.set(r(w),I),L.set(r(_),F),S&&L.set(r(S),k);var G=m(C,F,x,I,M,p,k,T,R,D);L=new Uint8Array(t.exports.memory.buffer);var V=new Uint32Array(G);r(V).set(L.subarray(C,C+G*4));var K=new Float32Array(1);return r(K).set(L.subarray(D,D+4)),P(D-P(0)),[V,K[0]]}function b(m,_,x,w,M,p,S){var T=t.exports.sbrk,R=T(x*4),P=T(M*p),D=T(x*4),C=new Uint8Array(t.exports.memory.buffer);C.set(r(w),P),C.set(r(_),D);var I=m(R,D,x,P,M,p,S);C=new Uint8Array(t.exports.memory.buffer);var F=new Uint32Array(I);return r(F).set(C.subarray(R,R+I*4)),T(R-T(0)),F}var g={LockBorder:1,Sparse:2,ErrorAbsolute:4,Prune:8,Regularize:16,Permissive:32,RegularizeLight:64,_InternalDebug:1<<30};return{ready:n,supported:!0,compactMesh:function(m){s(m instanceof Uint32Array||m instanceof Int32Array||m instanceof Uint16Array||m instanceof Int16Array),s(m.length%3==0);var _=m.BYTES_PER_ELEMENT==4?m:new Uint32Array(m),x=c(t.exports.meshopt_optimizeVertexFetchRemap,_,l(m)+1);if(m!==_)for(var w=0;w<_.length;++w)m[w]=_[w];return x},generatePositionRemap:function(m,_){return s(m instanceof Float32Array),s(m.length%_==0),s(_>=3),o(t.exports.meshopt_generatePositionRemap,m,m.length/_,_)},simplify:function(m,_,x,w,M,p){s(m instanceof Uint32Array||m instanceof Int32Array||m instanceof Uint16Array||m instanceof Int16Array),s(m.length%3==0),s(_ instanceof Float32Array),s(_.length%x==0),s(x>=3),s(w>=0&&w<=m.length),s(w%3==0),s(M>=0);for(var S=0,T=0;T<(p?p.length:0);++T)s(p[T]in g),S|=g[p[T]];var R=m.BYTES_PER_ELEMENT==4?m:new Uint32Array(m),P=h(t.exports.meshopt_simplify,R,m.length,_,_.length/x,x*4,w,M,S);return P[0]=m instanceof Uint32Array?P[0]:new m.constructor(P[0]),P},simplifyWithAttributes:function(m,_,x,w,M,p,S,T,R,P){s(m instanceof Uint32Array||m instanceof Int32Array||m instanceof Uint16Array||m instanceof Int16Array),s(m.length%3==0),s(_ instanceof Float32Array),s(_.length%x==0),s(x>=3),s(w instanceof Float32Array),s(w.length==M*(_.length/x)),s(M>=0),s(S==null||S instanceof Uint8Array),s(S==null||S.length==_.length/x),s(T>=0&&T<=m.length),s(T%3==0),s(R>=0),s(Array.isArray(p)),s(M>=p.length),s(p.length<=32);for(var D=0;D<p.length;++D)s(p[D]>=0);for(var C=0,D=0;D<(P?P.length:0);++D)s(P[D]in g),C|=g[P[D]];var I=m.BYTES_PER_ELEMENT==4?m:new Uint32Array(m),F=f(t.exports.meshopt_simplifyWithAttributes,I,m.length,_,_.length/x,x*4,w,M*4,new Float32Array(p),S,T,R,C);return F[0]=m instanceof Uint32Array?F[0]:new m.constructor(F[0]),F},simplifyWithUpdate:function(m,_,x,w,M,p,S,T,R,P){s(m instanceof Uint32Array||m instanceof Int32Array||m instanceof Uint16Array||m instanceof Int16Array),s(m.length%3==0),s(_ instanceof Float32Array),s(_.length%x==0),s(x>=3),s(w instanceof Float32Array),s(w.length==M*(_.length/x)),s(M>=0),s(S==null||S instanceof Uint8Array),s(S==null||S.length==_.length/x),s(T>=0&&T<=m.length),s(T%3==0),s(R>=0),s(Array.isArray(p)),s(M>=p.length),s(p.length<=32);for(var D=0;D<p.length;++D)s(p[D]>=0);for(var C=0,D=0;D<(P?P.length:0);++D)s(P[D]in g),C|=g[P[D]];var I=m.BYTES_PER_ELEMENT==4?m:new Uint32Array(m),F=d(t.exports.meshopt_simplifyWithUpdate,I,m.length,_,_.length/x,x*4,w,M*4,new Float32Array(p),S,T,R,C);if(m!==I)for(var D=0;D<F[0];++D)m[D]=I[D];return F},getScale:function(m,_){return s(m instanceof Float32Array),s(m.length%_==0),s(_>=3),u(t.exports.meshopt_simplifyScale,m,m.length/_,_*4)},simplifyPoints:function(m,_,x,w,M,p){return s(m instanceof Float32Array),s(m.length%_==0),s(_>=3),s(x>=0&&x<=m.length/_),w?(s(w instanceof Float32Array),s(w.length%M==0),s(M>=3),s(m.length/_==w.length/M),v(t.exports.meshopt_simplifyPoints,m,m.length/_,_*4,w,M*4,p||0,x)):v(t.exports.meshopt_simplifyPoints,m,m.length/_,_*4,void 0,0,0,x)},simplifySloppy:function(m,_,x,w,M,p){s(m instanceof Uint32Array||m instanceof Int32Array||m instanceof Uint16Array||m instanceof Int16Array),s(m.length%3==0),s(_ instanceof Float32Array),s(_.length%x==0),s(x>=3),s(w==null||w instanceof Uint8Array),s(w==null||w.length==_.length/x),s(M>=0&&M<=m.length),s(M%3==0),s(p>=0);var S=m.BYTES_PER_ELEMENT==4?m:new Uint32Array(m),T=y(t.exports.meshopt_simplifySloppy,S,m.length,_,_.length/x,x*4,w,M,p);return T[0]=m instanceof Uint32Array?T[0]:new m.constructor(T[0]),T},simplifyPrune:function(m,_,x,w){s(m instanceof Uint32Array||m instanceof Int32Array||m instanceof Uint16Array||m instanceof Int16Array),s(m.length%3==0),s(_ instanceof Float32Array),s(_.length%x==0),s(x>=3),s(w>=0);var M=m.BYTES_PER_ELEMENT==4?m:new Uint32Array(m),p=b(t.exports.meshopt_simplifyPrune,M,m.length,_,_.length/x,x*4,w);return p=m instanceof Uint32Array?p:new m.constructor(p),p}}})();var hu=()=>fn.lod<1?Cl.ready:null;function _n(i,e=fn.lod,t=.02){if(e>=1||!i.index)return i;let n=i.attributes.position.count,a=new Float32Array(i.attributes.position.array),s=i.attributes.normal,r=i.attributes.aBake,o=i.attributes.aMat,c=[.25,.25,.25];r&&c.push(.6,.4),o&&c.push(.5);let l=c.length,h=new Float32Array(n*l);for(let u=0;u<n;u++)h[u*l]=s.getX(u),h[u*l+1]=s.getY(u),h[u*l+2]=s.getZ(u),r&&(h[u*l+3]=r.getW(u),h[u*l+4]=r.getZ(u)),o&&(h[u*l+l-1]=o.getX(u));let f=new Uint32Array(i.index.array),[d]=Cl.simplifyWithAttributes(f,a,3,h,l,c,null,Math.floor(f.length*e/3)*3,t,[]);return i.setIndex(new He(d,1)),i}function Il(i,e){let t=i.geometry,n=t.index.array,a=t.attributes.position.array,s=new Map;for(let l=0;l<n.length;l+=3){let h=n[l]*3,f=n[l+1]*3,d=n[l+2]*3,u=e((a[h]+a[f]+a[d])/3,(a[h+1]+a[f+1]+a[d+1])/3,(a[h+2]+a[f+2]+a[d+2])/3),v=s.get(u);v||s.set(u,v=[]),v.push(n[l],n[l+1],n[l+2])}let r=new Zn,o=new O,c=[];for(let[l,h]of s){let f=new st;for(let u in t.attributes)f.setAttribute(u,t.attributes[u]);f.setIndex(new He(new Uint32Array(h),1)),r.makeEmpty();for(let u of h)r.expandByPoint(o.fromArray(a,u*3));f.boundingSphere=r.getBoundingSphere(new Ai);let d=new ke(f,i.material);d.name=i.name+l,d.renderOrder=i.renderOrder,c.push(d)}return c}var Pl={amphora:[[0,0],[.13,0],[.145,.02],[.12,.05],[.16,.12],[.235,.26],[.262,.4],[.245,.43],[.252,.45],[.238,.47],[.2,.57],[.125,.66],[.095,.7],[.092,.78],[.125,.83],[.165,.85],[.165,.868],[.13,.862],[.085,.8],[.08,.7],[.1,.62],[0,.5]],goblet:[[0,0],[.105,0],[.112,.012],[.09,.03],[.035,.055],[.026,.09],[.044,.115],[.026,.14],[.03,.17],[.085,.205],[.115,.26],[.122,.33],[.13,.37],[.122,.372],[.108,.3],[.09,.23],[0,.21]],bowl:[[0,0],[.1,0],[.11,.012],[.085,.03],[.17,.075],[.235,.14],[.262,.2],[.285,.212],[.285,.224],[.25,.218],[.215,.15],[.14,.085],[0,.062]],urn:[[0,0],[.15,0],[.165,.02],[.15,.045],[.22,.13],[.275,.25],[.28,.32],[.25,.42],[.19,.48],[.165,.5],[.2,.53],[.215,.55],[.2,.57],[.15,.6],[.08,.64],[.035,.66],[.045,.69],[.03,.725],[0,.735]]},Rn=(i,e,t)=>{let n=new Vt().setFromEuler(new Gt(i,e,t));return[n.x,n.y,n.z,n.w]},ti=(i,e,t)=>[i,ha(i,e)+t,e],ni=ne.isl.z,du=[{k:"amphora",p:ti(-1.42,ni+.35,-.1),q:Rn(.1,.4,.13),s:1},{k:"amphora",p:ti(1.86,ni+.85,.2),q:Rn(1.35,.9,.35),s:.82},{k:"urn",p:ti(1.28,ni+.15,-.1),q:Rn(-.05,.2,-.12),s:1.05},{k:"goblet",p:ti(-.72,ni+1.55,0),q:Rn(.16,0,.2),s:1.05},{k:"goblet",p:ti(.4,ni+1.72,.075),q:Rn(1.42,.3,-.5),s:1},{k:"goblet",p:ti(1.05,ni+1.18,0),q:Rn(-.12,0,-.18),s:.95},{k:"bowl",p:ti(-1.95,ni+1.1,0),q:Rn(.42,0,.3),s:1},{k:"bowl",p:ti(.95,ni+1.95,.02),q:Rn(.38,0,-.22),s:.86},{k:"urn",p:ti(-2.15,ni-.35,-.08),q:Rn(.05,1,.1),s:1.1},{k:"amphora",p:ti(2.15,ni-.45,-.08),q:Rn(.02,1,-.14),s:1.1},{k:"bowl",p:[-.66,.245,ne.mask.z+.18],q:Rn(0,0,0),s:.62},{k:"goblet",p:[.7,.245,ne.mask.z+.2],q:Rn(0,0,0),s:.8}].map(i=>{let e=Pl[i.k],t=Math.max(...e.map(s=>s[1])),n=Math.max(...e.map(s=>s[0])),a=new O(0,t*i.s*.5,0).applyQuaternion(new Vt(...i.q));return{...i,h:t,r:n,c:[a.x,a.y,a.z]}});var Hb=`
varying vec3 vP, vN; flat varying float vM; varying vec4 vBake; uniform float uEye, uWorn;
#ifdef HEAP
// \uCF1C\uCF1C\uC774 \uC313\uC778 \uB3D9\uC804 \uBA74: \uCE78\uB9C8\uB2E4 \uC6D0\uD310 \uD558\uB098\uC529, \uACB9\uCE58\uBA74 \uC704\uC5D0 \uB193\uC778 \uCABD\uC774 \uC774\uAE34\uB2E4
float coins(vec2 p, out vec3 n, out float id){ float best=-1.; n=vec3(0.,1.,0.); id=0.; vec2 i0=floor(p); for(int k=0;k<9;k++){ vec2 c=i0+vec2(k%3,k/3)-1.; float a=h13(vec3(c,1.7)),b=h13(vec3(c,9.2)),z=h13(vec3(c,23.1)); vec2 d=p-(c+.5+(vec2(a,b)-.5)*.95); float r=length(d); if(r<.63&&z>best){ best=z; id=a; vec2 t=(vec2(b,fract(a*7.3))-.5)*1.25; float e=smoothstep(.52,.63,r), f=exp(-pow((r-.46)/.045,2.)); n=vec3(t.x+d.x/max(r,.01)*(e*1.4-f*.35),1.,t.y+d.y/max(r,.01)*(e*1.4-f*.35)); } } return best; }
#endif
#ifdef VESSEL
varying vec2 vUvL;
vec3 bumpN(vec3 P, vec3 N, float h){ vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); return normalize(abs(det)*N-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)); }
float band(float v, float a, float b){ return smoothstep(a-.006,a,v)*smoothstep(b+.006,b,v); }
float relief(vec2 u){ float h=0.; h-=.0022*(1.-abs(cos(u.x*3.14159*26.)))*band(u.y,.13,.30); float z=abs(fract(u.x*15.)-.5)*2., y=(u.y-.415)/.055; h+=.0024*smoothstep(.30,.12,abs(y-(z*2.-1.)*.8))*band(u.y,.35,.48); h+=.0020*(smoothstep(.007,.003,abs(u.y-.335))+smoothstep(.007,.003,abs(u.y-.495))+smoothstep(.006,.003,abs(u.y-.315))); vec2 g=vec2(fract(u.x*30.)-.5,(u.y-.53)*26.); h+=.0026*smoothstep(.34,.10,length(g*vec2(1.,.9))); return h; }
#endif
void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 an=abs(N); vec2 u=an.y>max(an.x,an.z)?vP.xz:an.x>an.z?vP.zy:vP.xy; vec4 s=texture2D(tStone,u*1.9), s2=texture2D(tStone,u*6.1+.4), m=texture2D(tNoise,u*.9);
  vec4 bk=clamp(vBake,0.,1.); float ao=bk.w; float cr=smoothstep(.75,.15,ao);
  vec3 a=vec3(1.,.69,.275); float ro=.13+.17*m.g+.12*(1.-s2.a), me=1.; vec2 sl=((s.gb*2.-1.)*.16+(s2.gb*2.-1.)*.10)*(.6+uWorn);
  a*=mix(vec3(1.),vec3(.50,.27,.12),cr*.85); ro=mix(ro,.58,cr*.8); float du=smoothstep(.35,.95,N.y)*smoothstep(.45,.75,m.r)*.55*uWorn; a=mix(a,vec3(.33,.25,.15),du); ro=mix(ro,.8,du); me=mix(1.,.35,du);
  float th=0., hao=1.;
#ifdef HEAP
  { vec3 cn; float id; float z=coins(vP.xz*16.7,cn,id); N=normalize(mix(N,normalize(cn),.62)+N*.25); sl*=.3; hao=z<0.?.18:mix(.50,1.,z); a=vec3(1.,mix(.60,.70,id),mix(.20,.28,id))*mix(.62,1.,fract(id*13.7)); ro=.22+.26*fract(id*29.); me=1.; }
#endif
#ifdef VESSEL
  { float h=relief(vUvL); N=bumpN(vP,N,h); ro=mix(.13+.16*m.g,.40,smoothstep(.0005,-.0016,h)*.7); a*=mix(1.,.55,smoothstep(.0,-.002,h)); sl*=.55; }
#endif
  if(vM>.5){ sl*=.25; me=0.; ro=.14+.10*m.g; if(vM<1.5){ a=mix(vec3(.012,.155,.085),vec3(.060,.330,.200),sat(m.r*1.5-.3)); th=.35; } else if(vM<2.5){ a=vec3(.008); ro=.07; } else if(vM<3.5){ a=vec3(.62,.57,.47)*(.7+.4*m.g); ro=.32; } else { a=mix(vec3(.030,.270,.290),vec3(.085,.420,.400),m.g)*(.72+.5*s2.a); ro=.34; } a*=mix(.35,1.,ao); }
  Surf f; f.P=vP; vec3 T=normalize(cross(an.y>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),N)), B=cross(N,T); f.N=normalize(N-T*sl.x-B*sl.y); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=ro; f.metal=me; f.thin=th; f.bake=bk*bk; f.bake.w=bk.w; f.ao=(.14+.86*ao)*hao;
  vec3 c=shade(f);
#ifdef EYE_GLOW
  // \uB208: \uBE5B\uC774 \uB2FF\uC740 \uB4A4 \uC625\uBE5B \uD64D\uCC44\uAC00 \uC548\uCABD\uC5D0\uC11C \uC0B4\uC544\uB09C\uB2E4
  if(vM>.5&&vM<1.5){ vec2 e=vec2(abs(vP.x-${ne.mask.x.toFixed(3)})-.187,vP.y-${(ne.mask.y+.086).toFixed(3)}); float g=exp(-dot(e,e)*900.); c+=vec3(.10,1.,.52)*g*uEye*(1.9+.35*sin(uT*9.)); }
#endif
  gl_FragColor=vec4(applyFog(c,vP),1.); }`,Vb=`
attribute float aMat; attribute vec4 aBake; varying vec3 vP, vN; flat varying float vM; varying vec4 vBake;
#ifdef VESSEL
varying vec2 vUvL;
#endif
void main(){
#ifdef VESSEL
  vUvL=uv;
#endif
  vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vBake=aBake; vM=floor(aMat+.5); gl_Position=projectionMatrix*viewMatrix*w; }`,Nl={value:0},Ds=(i=.3,e="",t=En)=>kt({vs:Vb,fs:Hb,zone:2,defines:e?{[e]:1,...e==="EYE_GLOW"?{SH_N:fn.SH_N>4?16:6}:{}}:{},uniforms:{uEye:Nl,uWorn:{value:i}},side:t}),Gb=`
attribute vec3 iPos; attribute vec4 iQ; attribute float iV; varying vec3 vP, vN, vR; varying vec3 vL; varying float vV;
vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){ vec4 q=normalize(iQ); float s=.90+.20*fract(iV*7.31); vL=position; vP=iPos+qr(q,position*vec3(s,1.,s)); vN=qr(q,normal); vR=qr(q,vec3(position.x,0.,position.z)); vV=iV; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,Wb=`
varying vec3 vP, vN, vR, vL; varying float vV;
void main(){ vec3 N=normalize(vN); float r=length(vL.xz)/.037, a=atan(vL.z,vL.x)+vV*6.28; vec3 Rd=normalize(vR), Tn=cross(N,Rd); float cap=step(.5,abs(dot(N,N)))*step(.0036,abs(vL.y)); float fw=fwidth(r);
  float k=smoothstep(.35,.10,fw)*cap; float x=(r-.84)/.055, y=(r-.34)/.06; float sr=(-x*exp(-x*x)*1.1-y*exp(-y*y)*.9)*k; float sa=sin(a*(vV>.5?10.:8.))*smoothstep(.36,.46,r)*smoothstep(.78,.66,r)*.55*k; N=normalize(N-Rd*sr-Tn*sa+Rd*smoothstep(.90,1.,r)*.55*cap);
  float n=texture2D(tNoise,vL.xz*3.+vV*9.).g; vec3 al=mix(vec3(1.,.69,.27),vec3(1.,.60,.21),fract(vV*3.7)); float ti=fract(vV*13.7); al*=mix(.62,1.05,ti); al*=1.-.30*exp(-pow((r-.72)/.07,2.))*cap; float ro=.14+.24*fract(vV*29.)+.14*n;
  Surf f; f.P=vP; f.N=N; f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=al; f.rough=ro; f.metal=1.; f.thin=0.; f.bake=vec4(.05,.45,.13,.72); f.ao=.80; gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`;function uu(i,e,t=1,n=18){let a=new DataView(e.buffer,e.byteOffset),s=a.getUint32(0,!0),r=[];for(let v=0;v<s;v++)v*.6180339887%1<t&&r.push(v);let o=r.length,c=new Float32Array(o*3),l=new Int8Array(o*4),h=new Float32Array(o);for(let v=0;v<o;v++){let y=4+r[v]*12;c[v*3]=a.getUint16(y,!0)/65535*12-6,c[v*3+1]=a.getUint16(y+2,!0)/65535*6-3,c[v*3+2]=a.getUint16(y+4,!0)/65535*12-39;for(let b=0;b<4;b++)l[v*4+b]=a.getInt8(y+6+b);h[v]=a.getUint16(y+10,!0)/65535}let f=new Qi(.037,.037,.0084,n,1),d=new dn;d.index=f.index,d.setAttribute("position",f.attributes.position),d.setAttribute("normal",f.attributes.normal),d.setAttribute("iPos",new Lt(c,3)),d.setAttribute("iQ",new Lt(l,4,!0)),d.setAttribute("iV",new Lt(h,1)),d.instanceCount=o;let u=new ke(d,kt({vs:Gb,fs:Wb,zone:2}));return u.frustumCulled=!1,u.name="coins",u.renderOrder=2,i.add(u),u}var jb=(i,e,t)=>{let n=i.attributes.position.count,a=new Uint8Array(n*4);for(let s=0;s<n;s++)a[s*4]=50,a[s*4+1]=180,a[s*4+2]=e,a[s*4+3]=t;return i.setAttribute("aBake",new He(a,4,!0)),i.attributes.aMat||i.setAttribute("aMat",new He(new Float32Array(n),1)),i};function fu(i){let e=Ds(.35,"VESSEL",Pt),t={};for(let n of du){let a=t[n.k]||=(()=>{let r=Pl[n.k].map(d=>new Re(Math.max(d[0],5e-4),d[1])),o=new Ci(r.map(d=>new O(d.x,d.y,0)),!1,"centripetal").getPoints(r.length*3).map(d=>new Re(Math.max(5e-4,d.x),d.y)),c=new $i(o,40),l=c.attributes.position,h=new Uint8Array(l.count*4),f=n.h;for(let d=0;d<l.count;d++){let u=l.getY(d)/f;h[d*4]=60,h[d*4+1]=190,h[d*4+2]=84,h[d*4+3]=130+105*u}return c.setAttribute("aBake",new He(h,4,!0)),c.setAttribute("aMat",new He(new Float32Array(l.count),1)),_n(c)})(),s=new ke(a,e);s.position.set(...n.p),s.quaternion.set(...n.q),s.scale.setScalar(n.s),s.renderOrder=2,i.add(s)}}var qb=`
varying vec3 vP, vN, vC; void main(){ vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); vec3 V=normalize(uCam-vP); if(dot(N,V)<0.) N=-N; float c=beamCookie(vP); vec4 q=uBeamM*vec4(vP+N*.02,1.); c*=shadow4(tBeamS,q.xyz*.5+.5,.002,0.);
  vec3 r=refract(-V,N,.62), R=reflect(-V,N); float F=.05+.95*pow(1.-sat(dot(N,V)),5.); float k=pow(.5+.5*dot(r,normalize(vec3(.3,-.7,.4))),3.); vec3 pk=mix(vec3(.03,.055,.06)*uCoolI,vec3(1.),uOpen); vec3 in1=vC*(probe(vP,r,.15)*pk*1.5+BEAMC*uBeamI*c*(.05+.55*k*k)); vec3 H=normalize(V+uBeamDir); float sp=pow(sat(dot(N,H)),420.)*c*uBeamI*9.; vec3 col=in1+probe(vP,R,.05)*pk*F*1.4+sp; gl_FragColor=vec4(applyFog(col,vP),1.); }`,Xb="attribute vec3 iPos,iC; attribute vec4 iQ; attribute vec3 iS; varying vec3 vP,vN,vC; vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); } void main(){ vP=iPos+qr(normalize(iQ),position*iS); vN=qr(normalize(iQ),normal); vC=iC; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }";function Kb(i,e,t,n){let a=new dn;a.index=i.index;for(let o of["position","normal"])a.setAttribute(o,i.attributes[o]);let s={};t(s,e);for(let o in s)a.setAttribute(o,new Lt(s[o][0],s[o][1]));a.instanceCount=e;let r=new ke(a,n);return r.frustumCulled=!1,r}function pu(i){let e=bt(91),t=64,n=ne.isl.z,a=[[.02,.62,.24],[.75,.02,.06],[.02,.62,.24],[.04,.16,.8],[.78,.03,.05],[.9,.42,.06]],s=new Qi(.62,1,.45,8,1).toNonIndexed(),r=new Qi(1,.12,.8,8,1).toNonIndexed();s.translate(0,.225,0),r.translate(0,-.4,0);let o=new Float32Array([...s.attributes.position.array,...r.attributes.position.array]),c=new Float32Array([...s.attributes.normal.array,...r.attributes.normal.array]),l=new st;l.setAttribute("position",new He(o,3)),l.setAttribute("normal",new He(c,3));let h=Kb(l,t,f=>{let d=new Float32Array(t*3),u=new Float32Array(t*3),v=new Float32Array(t*4),y=new Float32Array(t*3);for(let b=0;b<t;b++){let g,m;for(let w=0;w<30;w++){let M=e.range(.15,Math.PI-.15),p=e.range(.9,2.5);if(g=ne.isl.x+Math.cos(M)*p,m=n+Math.sin(M)*p,ha(g,m)>-1.15)break}let _=e.range(.02,.043);d.set([g,ha(g,m)+.052,m],b*3),u.set(e.pick(a),b*3);let x=new Vt().setFromEuler(new Gt(e.range(-.9,.9),e()*6.28,e.range(-.9,.9)));v.set([x.x,x.y,x.z,x.w],b*4),y.set([_*1.25,_,_],b*3)}f.iPos=[d,3],f.iC=[u,3],f.iQ=[v,4],f.iS=[y,3]},kt({vs:Xb,fs:qb,zone:2,side:Pt}));h.name="gems",h.renderOrder=2,i.add(h)}function mu(i){let e=ne.isl.z,t=[[[-1.55,e+.95],[-1,e+1.35],[-.5,e+1.2],[0,e+1.62]],[[.62,e+1.05],[1,e+1.55],[1.5,e+1.3],[1.75,e+1.7]],[[-.3,e+1.95],[-.85,e+2.05],[-1.3,e+1.75]]],n=[];t.forEach((f,d)=>{let u=new Ci(f.map(y=>new O(y[0],0,y[1]))),v=Math.floor(u.getLength()/.034);for(let y=0;y<=v;y++){let b=u.getPointAt(y/v);n.push([b.x,ha(b.x,b.z)+.058+.008*Math.sin(y*1.7),b.z,d===1?3:y%5===0?4:0])}});let a=new ea(.0165,12,8),s=[],r=[],o=[],c=[];n.forEach((f,d)=>{let u=s.length/3;for(let v=0;v<a.attributes.position.count;v++)s.push(a.attributes.position.getX(v)+f[0],a.attributes.position.getY(v)+f[1],a.attributes.position.getZ(v)+f[2]),r.push(a.attributes.normal.getX(v),a.attributes.normal.getY(v),a.attributes.normal.getZ(v)),o.push(f[3]);for(let v of a.index.array)c.push(v+u)});let l=new st;l.setAttribute("position",new Ve(s,3)),l.setAttribute("normal",new Ve(r,3)),l.setAttribute("aMat",new Ve(o,1)),l.setIndex(c),jb(l,115,210);let h=new ke(l,Ds(.1));h.renderOrder=2,i.add(h)}var Jb=`
attribute vec4 aTube; varying vec3 vP, vN; varying vec4 vTu; uniform float uSway;
void main(){ vec3 p=position; float px=2.*length(p-cameraPosition)/(projectionMatrix[1][1]*uRes.y); p+=normal*max(0.,px*.62-aTube.z); /* \uD55C \uD53D\uC140\uBCF4\uB2E4 \uAC00\uB298\uC5B4\uC838 \uB04A\uACA8 \uBCF4\uC774\uC9C0 \uC54A\uAC8C */ float hang=uSway*smoothstep(0.,2.5,aTube.y)/(1.+aTube.z*60.); p.x+=hang*.05*sin(uT*.9+p.y*.8+aTube.w*2.); p.z+=hang*.04*sin(uT*.7+p.y*.6+aTube.w*3.1); vP=p; vN=normal; vTu=aTube; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,Yb=`
varying vec3 vP, vN; varying vec4 vTu; uniform vec3 uTint; uniform float uSway;
void main(){ vec3 N=normalize(vN); vec2 uv=vTu.xy; vec4 a=texture2D(tNoise,vec2(uv.x*.42+vTu.w*.3,uv.y*.33)), b=texture2D(tNoise,vec2(uv.x*1.3,uv.y*1.9+vTu.w)); vec4 ms=texture2D(tMoss,vP.xz*1.6+vP.yy*.9), s=texture2D(tStone,vec2(uv.x*.5,uv.y*.9));
  float f=a.a*.65+b.g*.35; vec3 al=mix(vec3(.030,.024,.017),vec3(.170,.140,.104),smoothstep(.25,.85,f))*(.65+.6*s.a)*uTint; float ro=.82-.25*smoothstep(.6,.9,b.r);
  vec3 T=normalize(cross(N,vec3(0.,1.,.01))); float sl=(a.a-.5)*1.3+(s.g*2.-1.)*.6; N=normalize(N+T*sl*.55-vec3(0.,(s.b*2.-1.)*.35,0.));
  float mo=smoothstep(.05,.45,N.y*.55+(b.r-.5)*1.5+(a.g-.5)+(ZONE==0?.02:-.42)); al=mix(al,mix(vec3(.022,.036,.008),vec3(.095,.120,.026),ms.r),mo); ro=mix(ro,.93,mo);
  if(uSway>0.){ al=vec3(.046,.039,.029)*uTint; ro=.85; vec3 v=normalize(uCam-vP); N=normalize(vec3(v.x,0.,v.z)+uBeamDir*.35); f=.7; } // \uC2E4\uBFCC\uB9AC: \uAD75\uAE30\uAC00 \uD55C \uD53D\uC140 \uC548\uD30E\uC774\uB77C \uACB0\uC744 \uC9C0\uC6B0\uACE0 \uACE0\uB974\uAC8C \uCE60\uD55C\uB2E4
  Surf q; q.P=vP; q.N=N; q.V=normalize(uCam-vP); q.N=normalize(q.N+q.V*max(0.,.02-dot(q.N,q.V))); q.alb=al; q.rough=ro; q.metal=0.; q.thin=0.; q.ao=.55+.45*smoothstep(.2,.7,f);
#if ZONE==0
  float sk=(.16+.34*sat(N.y*.6+.5)+.28*sat(N.z))*smoothstep(-.3,5.,vP.y+2.); q.bake=vec4(sk,0.,0.,.8);
#elif ZONE==1
  q.bake=vec4(.12*exp(min(vP.z,0.)*.45),.06*smoothstep(5.,0.,abs(vP.z+10.7)),0.,.8);
#else
  q.bake=vec4(0.,0.,.05+.16*smoothstep(7.,1.,length(vP-vec3(0.,0.,-33.))),.8);
#endif
  gl_FragColor=vec4(applyFog(shade(q),vP),1.); }`,Dl=(i,e,t=0)=>kt({vs:Jb,fs:Yb,zone:i,depthWrite:!t,uniforms:{uTint:{value:new O(...e)},uSway:{value:t}}}),Wa=Dl,Fl=7;function Zb(i){let o=new Float32Array(28e3).fill(-3.2);for(let c=0;c<i.length;c+=3){let l=Math.round((i[c]- -9.9)/19.8*199),h=Math.round((i[c+1]- -.4)/(13- -.4)*139);if(!(l<0||h<0||l>=200||h>=140))for(let f=-1;f<=1;f++)for(let d=-1;d<=1;d++){let u=Tt(h+f,0,139)*200+Tt(l+d,0,199);i[c+2]>o[u]&&(o[u]=i[c+2])}}return(c,l)=>{let h=Tt((c- -9.9)/19.8,0,1)*199,f=Tt((l- -.4)/(13- -.4),0,1)*139,d=Math.min(198,Math.floor(h)),u=Math.min(138,Math.floor(f)),v=h-d,y=f-u;return at(at(o[u*200+d],o[u*200+d+1],v),at(o[(u+1)*200+d],o[(u+1)*200+d+1],v),y)}}function gu(i,e){let t=Zb(e.facade.pos),n=bt(404),a=new Vn,s=[],r=(d,u,v,y,b,g=.02,m=-.35)=>{let _=[],x=t(d,u)+v*.4,w=v,M=y,p=.16,S=u;for(;u>m&&_.length<160;){let T=t(d,u)+w*.45;x=x>T?Math.max(T,x-.1):T,_.push([d,u,x,w]),M+=(ln(d*.7+b,u*.5,b*3.1,2)*.9-M*.35+y*.3)*.35;let R=t(d+.25,u-.2)-t(d-.25,u-.2);M-=Tt(R,-1.2,1.2)*.07;{let P=d/3.9,D=(u-5.2)/3.5,C=1-P*P-D*D;C>0&&(M+=Math.sign(d||1)*Math.min(.9,.35+C*1.3))}Math.abs(d)<2.9&&u<3.4&&(M+=Math.sign(d||1)*.35),d+=M*p,u-=p*(1-.25*Math.min(1,Math.abs(M))),w=Math.max(g,v*(.42+.58*Tt((u-m)/(S-m),0,1))*(.9+.2*ln(u*1.1,b,0,2)))}return _};[[5.9,12.4,.34,-.1],[5,12.6,.24,.05],[6.9,12.2,.3,.22],[4.4,12.9,.17,.25],[7.7,11.4,.22,.05],[8.6,10.4,.2,-.1],[-5.4,12,.27,.1],[-6.6,11.6,.3,-.12],[-4.5,12.4,.16,-.2],[-7.5,11,.19,.08],[-8.6,10.2,.22,.05],[2.6,12.8,.1,.5],[-2.3,12.6,.1,-.4]].forEach((d,u)=>{let v=r(d[0],d[1],d[2],d[3],u+1);s.push([v,d[2]]);for(let y=0;y<5;y++){let b=v[Math.floor(n.range(.08,.72)*v.length)];if(!b)continue;let g=r(b[0],b[1],b[3]*n.range(.28,.55),n.range(-.9,.9),u*7+y+20,.012,n.range(-.3,4.2));if(s.push([g,b[3]*.4]),n()<.6&&g.length>8){let m=g[Math.floor(g.length*.4)];s.push([r(m[0],m[1],m[3]*.5,n.range(-1,1),u*9+y+90,.008,n.range(0,5)),.03])}}});let c=[];s.forEach(([d,u],v)=>{d.length<5||(a.tube(d,u>.15?14:u>.06?9:6,{lump:.2,seed:v*1.3,flutes:u>.15?4:0}),v%1===0&&c.push(...d.filter((y,b)=>b%3===1)))});let l=new Vn;for(let d=0;d<40;d++){let u=n()<.62,v=n.range(-3.3,3.3),y=u?n.range(3.55,4.4):n.range(7,7.9);if(Math.abs(v)<1&&u&&n()<.55)continue;let b=t(v,y)+.02,g=Math.pow(n(),1.4)*(u?1.5:1.9)+.35,m=n.range(.006,.013),_=10,x=[],w=n.range(-.05,.05),M=n.range(-.02,.06);for(let p=0;p<=_;p++){let S=p/_;x.push([v+w*S*S+.01*Math.sin(p*.9+d)*S,y-g*S,b+M*S*(2-S)+.008*Math.sin(p*.7+d*2)*S,m*(1-.72*S)])}l.tube(x,4,{lump:0,seed:d})}let h=new ke(_n(a.geometry()),Wa(0,[1.15,1.05,.92]));h.name="facadeRoots",h.userData.noShadow=!0,i.add(h);let f=new ke(l.geometry(),Wa(0,[.7,.65,.55],1));return f.userData.noShadow=!0,f.renderOrder=Fl,i.add(f),{pts:c,hz:t}}function bu(i){let e=bt(505),t=new Vn;for(let s=0;s<9;s++){let r=e()*6.28,o=.5+Math.cos(r)*.35,c=ne.shaft.z+Math.sin(r)*.5,l=4.3,h=e.range(.02,.075),f=e()<.65?1:-.3,d=e.range(1.4,4.2),u=[],v=e()*50,y=0;for(;y<d;)u.push([o,l,c,h*Math.pow(1-y/d,.6)+.003]),o+=f*.05*Ke(0,1.2,y)*(o<1.3?1:0)+.05*ln(y*1.3,v,1,2),c+=.07*ln(y*1.1,v,7,2),l-=.15,y+=.15;t.tube(u,h>.045?9:6,{lump:.2,seed:s})}let n=new Vn;for(let s=0;s<150;s++){let r=e()<.45,o=r?ne.shaft.z+e.range(-1.1,1.1):e.range(-3.2,-19),c=Tn(o),l=r?e.range(-.3,.9):e.range(-1.05,1.05),h=c+4.3-Math.max(0,Math.abs(l)-.33)/.236*.4,f=r?e.range(.5,2.1):e.range(.15,1),d=[];for(let u=0;u<=7;u++)d.push([l+.05*Math.sin(u*.9+s),h-f*u/7,o+.05*Math.cos(u*.8+s*1.7),at(r?.01:.006,.0022,u/7)]);n.tube(d,4,{lump:0,seed:s})}i.add(new ke(_n(t.geometry()),Wa(1,[1,.95,.85])));let a=new ke(n.geometry(),Wa(1,[.8,.72,.6],1));a.renderOrder=Fl,i.add(a)}function vu(i,e){let t=bt(606),n=ne.cha,a=new Vn,s=new Vn;for(let c=0;c<17;c++){let l=c/17*6.283+t.range(-.15,.15),h=t.pick([.07,.1,.16,.05]),f=e+.1,d=l,u=[],v=t()*90,y=t()<.6?ne.water-.4:t.range(0,4.5),b=0;for(;f>y;){let g=Math.max(ne.holeR-.1,Rs(Math.min(e-.05,f))-.05-h*.3),m=.35*Ke(0,1,(e-f)/3);u.push([n.x+Math.cos(d)*(g-m*.5),f,n.z+Math.sin(d)*(g-m*.5),h*at(.45,1,Tt((f-y)/(e-y),0,1))]),b+=ln(f*.7,v,2,2)*.05-b*.2,d+=b*.5,f-=.17}a.tube(u,h>.09?12:8,{lump:.22,seed:c,flutes:h>.12?3:0});for(let g=0;g<3;g++){let m=u[Math.floor(t.range(.1,.6)*u.length)];if(!m)continue;let _=t.range(.8,3.2),x=[],w=Math.atan2(m[2]-n.z,m[0]-n.x),M=m[1],p=t.sign()*t.range(.01,.045),S=0;for(;S<_;){let T=Rs(M)-.06;x.push([n.x+Math.cos(w)*T,M,n.z+Math.sin(w)*T,m[3]*.42*(1-.7*S/_)]),w+=p+.02*ln(S,v+g,3,2),M-=.15,S+=.16}x.length>3&&a.tube(x,6,{lump:.2,seed:c*3+g})}}for(let c=0;c<74;c++){let l=t()*6.283,h=ne.holeR*t.range(.72,1.12),f=n.x+Math.cos(l)*h,d=n.z+Math.sin(l)*h,u=Math.pow(t(),1.5)*6.6+.8,v=t.range(.004,.013),y=16,b=[];for(let g=0;g<=y;g++){let m=g/y;b.push([f+.07*m*Math.sin(g*.7+c),e+.1-u*m,d+.07*m*Math.cos(g*.6+c*1.3),v*(1-.7*m)])}s.tube(b,4,{lump:0,seed:c})}let r=new ke(_n(a.geometry()),Wa(2,[1,.95,.85]));r.name="chRoots",r.renderOrder=2,i.add(r);let o=new ke(s.geometry(),Wa(2,[.56,.46,.33],1));o.name="chHair",o.userData.noShadow=!0,o.renderOrder=Fl,i.add(o)}var Mu=()=>kt({vs:"attribute vec4 aBake; varying vec3 vP,vN; varying vec4 vBake; void main(){ vP=position; vN=normal; vBake=aBake; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",fs:As+`varying vec3 vP,vN; varying vec4 vBake; void main(){ vec3 N=normalize(vN); vec2 u=vP.xz; vec4 s=texture2D(tStone,u*.55), s2=texture2D(tStone,u*2.1+.3), ms=texture2D(tMoss,u*1.3), m=texture2D(tNoise,u*.13), m2=texture2D(tNoise,u*.9);
  vec3 a=mix(vec3(.030,.023,.014),vec3(.085,.064,.038),s2.a*.6+m2.g*.5); float mo=smoothstep(.42,.70,m.r+.35*(m2.g-.5)+.25*(ms.r-.5)); a=mix(a,mix(vec3(.014,.022,.005),vec3(.070,.092,.020),ms.r*ms.a*1.6),mo); float we=smoothstep(.02,-.14,vP.y); a*=mix(1.,.45,we); vec2 sl=mix((s.gb*2.-1.)*1.3+(s2.gb*2.-1.),(ms.gb*2.-1.)*1.8,mo);
  Surf f; f.P=vP; f.N=normalize(N-vec3(sl.x,0.,sl.y)*.8); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=mix(.92,.38,we); f.metal=0.; f.thin=0.; vec4 bk=clamp(vBake,0.,1.); f.bake=bk*bk*.55; f.bake.w=bk.w; f.ao=bk.w*(.5+.5*s.r); gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`,zone:0}),Qb=`
attribute vec4 aLf, aLs, iPs, iQ, iCo; varying vec3 vP, vN; varying vec4 vLf, vLs, vCo;
vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){ vec3 p=iPs.xyz+qr(iQ,position*iPs.w); vN=qr(iQ,normal); float f=aLf.z*iCo.z*iPs.w; float a=uT*1.15+p.x*.55+p.z*.35, b=uT*2.9+aLs.x*17.+p.y*1.3;
  p+=vec3(sin(a)*.045+sin(a*2.3+1.)*.018,-.012*sin(a*1.3+.6),cos(a*.8+.7)*.030)*f+vec3(.35,1.,.3)*sin(b)*.010*f*aLf.z;
  vP=p; vLf=aLf; vLs=aLs; vCo=iCo; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,$b=`
varying vec3 vP, vN; varying vec4 vLf, vLs, vCo;
void main(){ vec3 N=normalize(vN); float bk=gl_FrontFacing?0.:1.; if(bk>.5) N=-N; float sd=fract(vLs.x*7.13+vCo.x*3.71), s2=fract(sd*17.3+vCo.x*5.1); vec4 n=texture2D(tNoise,vLf.xy*.9+sd*3.), n2=texture2D(tNoise,vP.xz*.9+vP.yy*.7);
  float blade=step(vLf.w,.5), dead=step(1.5,vLf.w); float ay=abs(vLf.y);
  vec3 a=mix(vec3(.011,.040,.009),vec3(.048,.112,.018),clamp(vCo.x*.75+sd*.45-.1,0.,1.))*(.72+.56*n.g); float ro=.34+.22*n.r, th=.85;
  // \uC78E\uB9E5: \uC8FC\uB9E5\uACFC \uBE44\uC2A4\uB4EC\uD55C \uCE21\uB9E5, \uADF8 \uC0AC\uC774\uB294 \uC0B4\uC9DD \uBD80\uD47C\uB2E4
  float vk=vLs.y, sv=(vLf.x-ay*.85)*vk, fw=fwidth(sv); float ph=fract(sv)-.5; float det=smoothstep(.55,.12,fw)*blade; float side=smoothstep(.075,.02,abs(ph))*smoothstep(.0,.03,ay); float mid=smoothstep(.014,.005,ay);
  vec3 T=dFdx(vP)*dFdy(vLf.x)-dFdy(vP)*dFdx(vLf.x); float tl=length(T); T=tl>1e-9?T/tl:vec3(1.,0.,0.); vec3 B=cross(N,T);
  N=normalize(N+B*(sin(ph*6.283)*.20*det)+T*(mid*sign(vLf.y+1e-5)*.25*det*0.)+(n2.rgb-.5)*.10);
  a=mix(a,a*1.5+vec3(.020,.030,.006),max(side*.55,mid*.9)*det);
  // \uBC8C\uB808 \uBA39\uC740 \uC790\uB9AC, \uB204\uB807\uAC8C \uB9C8\uB978 \uAC00\uC7A5\uC790\uB9AC
  float old=smoothstep(.86,1.,s2)*(1.-step(.95,vCo.w)); a=mix(a,mix(vec3(.16,.13,.022),vec3(.085,.048,.018),n.b),blade*old*smoothstep(.35,.75,n.r+ay*.6)); a=mix(a,vec3(.035,.026,.010),smoothstep(.62,.78,n.b)*.5*blade*(1.-step(.95,vCo.w)));
  a=mix(a,a*vec3(1.25,1.18,1.30)+.006,bk*blade*.7); ro=mix(ro,.62,bk*.8);
  if(vLf.w>.5&&dead<.5){ a=mix(vec3(.035,.055,.016),vec3(.060,.048,.022),sd)*(.7+.5*n.g); th=.1; ro=.55; }
  if(dead>.5){ a=mix(mix(vec3(.070,.036,.013),vec3(.135,.082,.026),sd),vec3(.085,.100,.020),step(.80,s2))*(.55+.8*n.g); th=.35; ro=.6; }
  Surf f; f.P=vP; f.N=N; f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.04-dot(f.N,f.V))); f.alb=a; f.rough=clamp(ro-.10*vCo.w,.16,.95); f.metal=0.; f.thin=th; float oc=vLs.z*vCo.y; f.bake=vec4(oc*(.42+.34*N.y+.20*N.z),0.,0.,.9); f.ao=.35+.65*vLs.z;
  gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`,ev=null,tv=()=>ev||=kt({vs:Qb,fs:$b,zone:0,side:Pt}),pt=O,Yo=i=>e=>{let t=0;for(;t<i.length-2&&e>i[t+1][0];)t++;let n=i[t],a=i[t+1],s=Tt((e-n[0])/(a[0]-n[0]),0,1),r=s*s*(3-2*s)*.5+s*.5;return[at(n[1],a[1],r),at(n[2],a[2],r)]},ua={taro:Yo([[-.34,.1,.115],[-.3,.045,.19],[-.2,.022,.3],[-.06,.008,.385],[0,0,.405],[.12,0,.415],[.3,0,.375],[.5,0,.285],[.7,0,.175],[.87,0,.07],[1,0,0]]),paddle:Yo([[0,0,.015],[.05,0,.07],[.16,0,.125],[.45,0,.15],[.75,0,.13],[.92,0,.07],[1,0,0]]),heart:Yo([[-.18,.06,.07],[-.14,.02,.24],[0,0,.4],[.2,0,.42],[.5,0,.28],[.8,0,.1],[1,0,0]]),lance:Yo([[0,0,.02],[.2,0,.13],[.45,0,.17],[.75,0,.1],[1,0,0]])},ai=class{constructor(){this.p=[],this.f=[],this.s=[],this.i=[]}vert(e,t,n,a,s,r,o,c){return this.p.push(e.x,e.y,e.z),this.f.push(t,n,a,s),this.s.push(r,o,c,0),this.p.length/3-1}blade(e,t,n,a,s,{N:r=9,M:o=3,v0:c=0,bend:l=.9,cup:h=.2,ruf:f=.03,seed:d=0,vein:u=7,fx:v=.6,ao:y=1,tear:b=0,part:g=0}={}){t=t.clone().normalize(),n=n.clone().addScaledVector(t,-n.dot(t)).normalize();let m=new pt().crossVectors(n,t),_=[],x=[],w=[],M=e.clone(),p=new pt;for(let S=0;S<=r;S++){let T=c+(1-c)*(S/r),R=l*Math.pow(Math.max(0,T),1.25),P=t.clone().multiplyScalar(Math.cos(R)).addScaledVector(n,-Math.sin(R)),D=n.clone().multiplyScalar(Math.cos(R)).addScaledVector(t,Math.sin(R));T<=0?M.copy(e).addScaledVector(t,T*a):S>0&&M.addScaledVector(P,Math.min(T,(1-c)/r)*a),_.push(M.clone()),x.push(P),w.push(D)}for(let S of[-1,1]){let T=-1;for(let R=0;R<=r;R++){let P=c+(1-c)*(R/r),[D,C]=s(P),I=this.p.length/3,F=b?Math.sin(R*12.9+d*31+S*4):0;for(let k=0;k<=o;k++){let L=k/o,G=at(D,C,L),V=h*G*(1-.35*L)+f*Math.sin(P*15+d*9+S*2)*L*L+(b?-Math.abs(F)*b*L*L:0);p.copy(_[R]).addScaledVector(m,S*G*a).addScaledVector(w[R],V*a),this.vert(p,P,S*G,v+.5*Math.max(0,P)+.25*L,g,d,u,y*(.82+.18*L))}if(T>=0)for(let k=0;k<o;k++){let L=T+k,G=I+k;b&&F>.55&&k>0||(S>0?this.i.push(L,G,L+1,L+1,G,G+1):this.i.push(L,L+1,G,L+1,G+1,G))}T=I}}}stem(e,t,n,{seed:a=0,f0:s=0,f1:r=.6,ao0:o=.35,ao1:c=1,sides:l=5}={}){let h=new Ci(e),f=Math.max(4,e.length*3),d=-1,u=new pt(.3,.1,1);for(let v=0;v<=f;v++){let y=v/f,b=h.getPoint(y),g=h.getTangent(y),m=new pt().crossVectors(g,u).normalize(),_=new pt().crossVectors(g,m),x=at(t,n,y),w=this.p.length/3;for(let M=0;M<=l;M++){let p=M/l*Math.PI*2;this.vert(b.clone().addScaledVector(m,Math.cos(p)*x).addScaledVector(_,Math.sin(p)*x),y,.3,at(s,r,y*y),1,a,1,at(o,c,y))}if(d>=0)for(let M=0;M<l;M++)this.i.push(d+M,d+M+1,w+M,d+M+1,w+M+1,w+M);d=w}return h}geometry(){let e=new st;return e.setAttribute("position",new Ve(this.p,3)),e.setAttribute("aLf",new Ve(this.f,4)),e.setAttribute("aLs",new Ve(this.s,4)),e.setIndex(this.i),e.computeVertexNormals(),e}},vi=(i,e)=>new pt(Math.cos(i)*Math.cos(e),Math.sin(e),Math.sin(i)*Math.cos(e));function da(i,e=7,t=1){let n=bt(i),a=new ai;for(let s=0;s<e;s++){let r=s*2.4+n.range(-.3,.3),o=t*n.range(.55,1.1)*(.6+.4*s/e),c=t*n.range(.28,.62),l=new pt(Math.cos(r)*c,o,Math.sin(r)*c);a.stem([new pt(Math.cos(r)*.04,0,Math.sin(r)*.04),new pt(Math.cos(r)*c*.32,o*.55,Math.sin(r)*c*.32),l],.02*t,.009*t,{seed:n(),f1:.7});let h=n.range(-1.05,-.45);a.blade(l,vi(r+n.range(-.3,.3),h),vi(r,h+1.57),t*n.range(.5,.82),ua.taro,{N:11,M:4,v0:-.34,bend:n.range(.35,.8),cup:n.range(.05,.25),ruf:.018,seed:n(),vein:6.5,fx:.7,ao:at(.62,1,s/e)})}return a.geometry()}function xu(i,e=6,t=2.1){let n=bt(i),a=new ai;for(let s=0;s<e;s++){let r=s*2.4+n.range(-.25,.25),o=t*n.range(.42,.62),c=t*.1,l=new pt(Math.cos(r)*c,o,Math.sin(r)*c);a.stem([new pt(0,0,0),new pt(Math.cos(r)*c*.4,o*.5,Math.sin(r)*c*.4),l],.035,.014,{seed:n(),f1:.35});let h=n.range(.75,1.25);a.blade(l,vi(r,h),vi(r+Math.PI,1.57-h),t*n.range(.55,.78),ua.paddle,{N:18,M:3,bend:n.range(1,1.9),cup:.28,ruf:.016,seed:n(),vein:26,fx:.4,ao:at(.7,1,s/e),tear:.1})}return a.geometry()}function Su(i,e,t,n,a,s,{n:r=20,wid:o=.26,bend:c=1.5,lw:l=.075,ang:h=1.15,droop:f=.35,ao:d=1,seed:u=e()}){let v=vi(n,a),y=vi(n+Math.PI,1.57-a),b=new pt().crossVectors(y,v),g=t.clone(),m=[t.clone()];for(let _=1;_<=r;_++){let x=_/r,w=c*Math.pow(x,1.3),M=v.clone().multiplyScalar(Math.cos(w)).addScaledVector(y,-Math.sin(w)),p=y.clone().multiplyScalar(Math.cos(w)).addScaledVector(v,Math.sin(w));g.addScaledVector(M,s/r),m.push(g.clone());let S=s*o*Math.pow(Math.sin(Math.PI*Math.min(1,x*.93+.07)),.75)*(x>.06?1:0);if(S>.01)for(let T of[-1,1]){let R=M.clone().multiplyScalar(Math.cos(h)).addScaledVector(b,T*Math.sin(h)).addScaledVector(p,-f+e.range(-.08,.08));i.blade(g,R,p,S,P=>[0,l/o*.5*Math.pow(Math.max(0,1-P),.55)*(.35+.65*Math.min(1,P*6))],{N:3,M:1,bend:.35,cup:.3,ruf:0,seed:u+_*.01,vein:1,fx:.25+.7*x,ao:d*at(.6,1,x)})}}i.stem(m.filter((_,x)=>x%4===0||x===r),s*.0075,s*.002,{seed:u,f0:0,f1:.9,sides:4})}function yu(i,e=11,t=.8){let n=bt(i),a=new ai;for(let s=0;s<e;s++)Su(a,n,new pt(0,.03,0),s*2.4+n.range(-.2,.2),n.range(.75,1.25),t*n.range(.75,1.15),{n:17,wid:.24,lw:.06,bend:n.range(1.2,1.9),ao:at(.65,1,s/e)});return a.geometry()}function Ll(i,e=8,t=1.8){let n=bt(i),a=new ai;for(let s=0;s<e;s++){let r=s*2.4+n.range(-.2,.2),o=t*n.range(.25,.5),c=new pt(Math.cos(r)*.08,o,Math.sin(r)*.08);a.stem([new pt,new pt(Math.cos(r)*.03,o*.5,Math.sin(r)*.03),c],.02,.012,{seed:n(),f1:.2}),Su(a,n,c,r,n.range(.7,1.2),t*n.range(.7,1),{n:22,wid:.34,lw:.04,bend:n.range(1.1,1.7),ang:.85,droop:.45,ao:at(.7,1,s/e)})}return a.geometry()}function Ul(i,e=9,t=ua.lance,n=.26){let a=bt(i),s=new ai,r=[new pt,new pt(.16,.03,.02),new pt(.34,0,-.02),new pt(.52,-.08,.02)],o=s.stem(r,.007,.002,{seed:a(),f1:.5,sides:3,ao0:.6});for(let c=0;c<e;c++){let l=.15+.85*(c/(e-1)),h=o.getPoint(l),f=(c%2?1:-1)*a.range(.5,1.2)*(c===e-1?.1:1),d=a.range(-.5,.25);s.blade(h,vi(f,d),new pt(a.range(-.3,.3),1,a.range(-.3,.3)),n*a.range(.7,1.15),t,{N:4,M:1,v0:t===ua.heart?-.18:0,bend:a.range(.2,.9),cup:.25,ruf:0,seed:a(),vein:8,fx:.4,ao:a.range(.7,1)})}return s.geometry()}function kl(i){let e=bt(i),t=new ai;return t.blade(new pt(0,0,.1),new pt(0,-.9,.35),new pt(0,.35,.9),1,ua.heart,{N:5,M:2,v0:-.18,bend:.5,cup:.22,ruf:.02,seed:e(),vein:6,fx:.35}),t.stem([new pt(0,.25,-.05),new pt(0,0,.1)],.018,.012,{sides:3,f1:.1}),t.geometry()}function _u(i){let e=bt(i),t=new ai;for(let n=0;n<16;n++){let a=e()*6.28,s=e.range(.9,1.45);t.blade(new pt(e.range(-.05,.05),0,e.range(-.05,.05)),vi(a,s),vi(a+3.14,1.57-s),e.range(.25,.6),r=>[0,.018*Math.pow(1-r,.6)],{N:5,M:1,bend:e.range(.6,1.8),cup:.4,ruf:0,seed:e(),vein:1,fx:.3,ao:.8})}return t.geometry()}function Ol(i){let e=bt(i),t=new ai;return t.blade(new pt(-.5,0,0),new pt(1,.05,0),new pt(0,1,0),1,ua.lance,{N:5,M:1,bend:e.range(-.5,.5),cup:e.range(-.5,.7),ruf:.05,seed:e(),vein:7,fx:0,part:2}),t.geometry()}var Fs=new Vt,nv=new Gt,Cn=(i,e,t)=>(Fs.setFromEuler(nv.set(i,e,t,"YXZ")),[Fs.x,Fs.y,Fs.z,Fs.w]),iv=/sprig|ivy|litter|grass/;function ii(i,e,t,n,a={}){let s=fn.leaves;if(s<1&&iv.test(n)){let r=Math.pow(s,-.38);t=t.filter((o,c)=>c*.6180339887%1<s).map(o=>({...o,s:o.s*r}))}e.forEach(r=>_n(r,Math.min(1,fn.lod*1.5),.03)),e.forEach((r,o)=>{let c=t.filter((y,b)=>b%e.length===o);if(!c.length)return;let l=c.length,h=new Float32Array(l*4),f=new Float32Array(l*4),d=new Float32Array(l*4);c.forEach((y,b)=>{h.set([...y.p,y.s],b*4),f.set(y.q,b*4),d.set([y.c??.5,y.sky??.6,y.sw??1,y.wet??0],b*4)});let u=new dn;u.index=r.index;for(let y of["position","normal","aLf","aLs"])u.setAttribute(y,r.attributes[y]);u.setAttribute("iPs",new Lt(h,4)),u.setAttribute("iQ",new Lt(f,4)),u.setAttribute("iCo",new Lt(d,4)),u.instanceCount=l;let v=new ke(u,tv());v.frustumCulled=!1,v.name=n+o,v.userData.noTorch=!0,a.noShadow&&(v.userData.noShadow=!0),a.noRefl&&(v.userData.noRefl=!0),i.add(v)})}function wu(i,e,t){let n=bt(777),{hz:a,pts:s}=e,r=(C,I)=>I<a(C,.25)+.35,o=(C,I)=>Ga(C,I)-.02,c=[],l=[],h=[],f=[],d=[],u=[],v=(C,I,F,k)=>{for(let L=0;L<20;L++){let G=n.sign()*n.range(C,I),V=n.range(F,k);if(!r(G,V))return[G,V]}return null};for(let C=0;C<52;C++){let I=v(1.95,4.2,3.6,15.5);I&&c.push({p:[I[0],o(...I),I[1]],s:n.range(.55,1.25),q:Cn(n.range(-.12,.12),n()*6.28,n.range(-.12,.12)),c:n.range(.2,.9),sky:n.range(.5,.8)})}for(let C=0;C<130;C++){let I=v(1.55,3.6,3.2,15.5);I&&l.push({p:[I[0],o(...I),I[1]],s:n.range(.5,1.2),q:Cn(0,n()*6.28,0),c:n.range(.4,1),sky:n.range(.5,.75)})}for(let C=0;C<26;C++){let I=v(2.1,3.9,4.2,14.5);I&&h.push({p:[I[0],o(...I),I[1]],s:n.range(.45,.85),q:Cn(n.range(-.1,.1),n()*6.28,n.range(-.1,.1)),c:n.range(.1,.8),sky:n.range(.5,.8),wet:n()})}for(let C=0;C<24;C++){let I=v(3.6,7.6,3,14);I&&f.push({p:[I[0],o(...I),I[1]],s:n.range(1.1,1.9),q:Cn(n.range(-.1,.1),n()*6.28,n.range(-.1,.1)),c:n.range(.1,.7),sky:n.range(.55,.9),wet:n()})}for(let C=0;C<17;C++){let I=v(4.3,9.5,2.6,13);I&&d.push({p:[I[0],o(...I),I[1]],s:n.range(.8,1.5),q:Cn(n.range(-.08,.08),n()*6.28,n.range(-.08,.08)),c:n.range(.3,.9),sky:n.range(.6,.95),sw:.8})}for(let C=0;C<20;C++){let I=v(3.3,9,2.6,14.5);I&&u.push({p:[I[0],o(...I),I[1]],s:n.range(.7,1.45),q:Cn(n.range(-.1,.1),n()*6.28,n.range(-.1,.1)),c:n.range(.2,.8),sky:n.range(.55,.9),sw:.8})}for(let C=0;C<46;C++){let I=n.range(-7.5,7.5),F=n.range(1.2,11.6);if(Math.abs(I)<4&&F>2.2&&F<9.6)continue;let k=a(I,F),L=a(I,F+.45);if(k-L<.22)continue;let G=n();(G<.55?c:G<.8?h:l).push({p:[I,F+.12,k-.12],s:n.range(.5,.95),q:Cn(n.range(.1,.5),n()*6.28,0),c:n.range(.3,.9),sky:n.range(.55,.85)})}ii(i,[yu(11),yu(12,9,.9)],c,"fern"),ii(i,[_u(21),_u(22)],l,"grass",{noShadow:!0}),ii(i,[da(31),da(32,6)],h,"taroS"),ii(i,[da(33,8),da(34,6),da(35,7)],f,"taroL"),ii(i,[xu(41),xu(42,5)],d,"banana"),ii(i,[Ll(51),Ll(52,7)],u,"palm");let y=[];[[.5,-1.45,-.35,1],[.62,1.02,-.62,.9],[.45,1.3,.35,1.1],[1.15,-1.5,-.55,1],[1.3,1.18,-.25,1],[1.75,-1.45,-.2,1.1],[2.2,1.25,-.55,1],[2.6,-1.45,-.5,1]].forEach(([C,I,F,k],L)=>{let[G,V,K]=t(C);y.push({p:[G+I,V+F-.75*k,K-.1],s:k,q:Cn(n.range(-.15,.25),n()*6.28,I>0?.35:-.35),c:n.range(.1,.5),sky:.55,sw:1.3,wet:1})}),ii(i,[da(61,5),Ll(62,5,1.2),da(63,4)],y,"near",{noShadow:!0,noRefl:!0});let g=[];for(let C=0;C<3300;C++){let I=s[Math.floor(n()*s.length)],F=ln(I[0]*.8,I[1]*.8,3.7,2);if(F<-.04||Math.abs(I[0])<3.5&&I[1]>2.4&&I[1]<8.6)continue;let k=I[0]+n.range(-.28,.28),L=I[1]+n.range(-.2,.2),G=Math.max(a(k,L)+.03,I[2]+I[3]*.6-.06);g.push({p:[k,L,G+.02],s:n.range(.07,.17)*(.8+F),q:Cn(n.range(-.5,.3),n.range(-.9,.9),n.range(-.9,.9)),c:n.range(.2,1),sky:n.range(.45,.8),sw:1.5})}ii(i,[kl(71),kl(72),kl(73)],g,"ivy",{noShadow:!0});let m=new Vn,_=(C,I,F,k,L,G,V)=>{let K=bt(V),ce=Ga(C,I)-.3;for(let oe=0;oe<G;oe++){let Se=oe/G*6.283+K.range(-.2,.2),W=K.range(-.5,.5),se=F*K.range(.18,.36),he=[];for(let ue=0;ue<=22;ue++){let ie=ue/22,be=k*ie,Oe=1+1.9*Math.exp(-be/.7)+.35*Math.exp(-be/2.5),we=Se+W*ie*3+.25*ln(be*.6,V+oe,0,2),Te=F*.72*Oe*(1-.25*ie);he.push([C+L[0]*ie*ie*k+Math.cos(we)*Te,ce+be,I+L[1]*ie*ie*k+Math.sin(we)*Te,se*(1-.35*ie)*(.55+.45*Math.min(1,be/.8))])}m.tube(he,F>.3?10:7,{lump:.22,seed:V+oe,flutes:se>.12?3:0})}m.tube(Array.from({length:12},(oe,Se)=>{let W=Se/11;return[C+L[0]*W*W*k,ce+k*W,I+L[1]*W*W*k,F*.72*(1-.25*W)]}),12,{lump:.15,seed:V})};[[-5.3,8.4,.62,13,[.05,-.02],13,1],[6.3,9.8,.55,13,[-.06,0],12,2],[-8.2,4.6,.5,14,[.02,0],10,3],[9.4,4,.6,15,[-.02,0],10,4],[-4.2,13.2,.3,12,[.06,0],8,5],[-11.5,9.5,.7,15,[0,0],9,6],[12.5,9,.7,15,[0,0],9,7]].forEach(C=>_(...C));let w=[[-9.5,-7,.45,17],[-5.5,-11,.5,21],[1.5,-13,.5,23],[7.5,-9,.45,19],[12.5,-5,.5,18],[-14,-3,.5,18],[-17,3,.55,18],[16.5,1.5,.55,18],[4.5,-17,.5,25],[-11,-16,.6,24],[13,-15,.6,24],[-21,-6,.6,22],[21,-6,.6,22]];w.forEach(([C,I,F,k],L)=>{let G=bt(900+L);m.tube(Array.from({length:10},(V,K)=>{let ce=K/9;return[C+.6*Math.sin(ce*3+L),-1+k*ce,I,F*(1.5-.9*ce)*(1+.8*Math.exp(-ce*14))]}),9,{lump:.1,seed:L});for(let V=0;V<4;V++){let K=G()*6.28,ce=G.range(.55,.8),oe=G.range(2.5,4.5);m.tube(Array.from({length:6},(Se,W)=>{let se=W/5;return[C+.6*Math.sin(ce*3+L)+Math.cos(K)*oe*se,-1+k*ce+oe*.75*se*(1-.3*se),I+Math.sin(K)*oe*se*.7,F*.42*(1-.75*se)]}),5,{lump:.1,seed:L+V})}});let M=(C,I,F,k)=>m.tube(Al(C.map((L,G)=>[...L,at(I,F,G/(C.length-1))]),26),8,{lump:.2,seed:k}),p=[[[-5,8.6,8.3],[-3.2,7.6,7.9],[-1,7.5,7.6],[1.2,6.9,7.9],[2.6,7.2,8.3]],[[6,8.8,9.8],[4.2,7.9,9.2],[2.4,7.9,8.6],[.4,8.5,8]],[[-4.1,7.2,13],[-2.9,5.5,12.1],[-1.6,5,11.2],[-.6,5.2,10.4]],[[6.2,7,10],[4.6,5.4,10.6],[3.6,5,11]]];p.forEach((C,I)=>M(C,.15-.02*I,.03,40+I)),[[[-5.2,9.5,8],[-3.9,5.2,7.4],[-2.9,4.3,7],[-1.9,6.8,7.2]],[[5.9,10,9.4],[4.4,5,8.2],[3.4,3.9,7.4],[2.9,7,7]],[[-2.6,7.8,7.9],[-2.7,4.5,7.8],[-2.55,1.2,7.9],[-2.7,0,7.7]],[[3.3,8,8.8],[3.25,4.2,8.9],[3.45,.6,8.7],[3.3,0,8.8]],[[-6.2,10,6],[-4.9,6,5.6],[-4.3,2,5.5],[-4.4,0,5.5]],[[4.9,10,6.5],[4.7,5.5,6.2],[4.95,1.5,6.1],[4.8,0,6.1]]].forEach((C,I)=>M(C,.035+.012*(I%3),.022,60+I));let T=new ke(_n(m.geometry()),Dl(0,[1,.95,.85]));T.name="trees",T.userData.noTorch=!0,T.userData.noShadow=!0,i.add(T);let R=[],P=(C,I,F,k,L,G,V,K,ce,oe=.4)=>{for(let Se=0;Se<V;Se++){let W=n()*6.283,se=Math.acos(n.range(-1,1)),he=Math.cbrt(n.range(.15,1)),ue=[Math.sin(se)*Math.cos(W),Math.cos(se),Math.sin(se)*Math.sin(W)];R.push({p:[C+ue[0]*k*he,I+ue[1]*L*he,F+ue[2]*G*he],s:K*n.range(.7,1.4),q:Cn(n.range(-.5,.5),-W+n.range(-.6,.6),n.range(-.7,.3)),c:oe+n.range(-.25,.45),sky:ce*at(.55,1,he)*(.8+.3*ue[1]),sw:.8})}};p.forEach((C,I)=>Al(C.map(F=>[...F,0]),7).slice(1).forEach(F=>P(F[0],F[1]+.1,F[2],.95,.5,.8,26,.95,.55))),P(-3.4,6.6,12,1.4,.7,1.2,60,1,.5),P(4.9,6.3,11,1.5,.9,1.2,70,1.1,.5),P(-5.4,10,7,2.6,1.4,2.4,110,1.6,.7),P(6.4,10.4,8,2.8,1.5,2.6,120,1.6,.7),w.forEach(([C,I,F,k],L)=>{for(let V=0;V<5;V++){let K=V*2.4+L,ce=2.6+V%2*1.2;P(C+Math.cos(K)*ce,-1+k*n.range(.72,1.02),I+Math.sin(K)*ce*.7,2.4,1.3,2,30,4.2,.9,.3)}});for(let C=0;C<18;C++){let F=(C%2?1:-1)*n.range(6.2,11),k=n.range(3,12.5);P(F,Ga(F,k)+n.range(.6,2.6),k,1.3,1.1,1.3,34,1.7,.6)}ii(i,[Ul(81),Ul(82,8),Ul(83,7,ua.heart,.22)],R,"sprig",{noShadow:!0});let D=[];for(let C=0;C<620;C++){let I=n.range(-3.4,3.4)*(.55+.45*n()),F=n.range(3.9,15.5),k=Math.abs(I)<1.75;D.push({p:[I,(k?.012:Ga(I,F))+.012,F],s:n.range(.05,.13),q:Cn(n.range(-.3,.3),n()*6.28,n.range(-.3,.3)),c:n(),sky:n.range(.5,.75),sw:0})}for(let C=0;C<90;C++){let I=n.range(-3,3.6),F=n.range(-1.3,1.3);D.push({p:[F,.02+(I>1?.03:0),I],s:n.range(.05,.11),q:Cn(n.range(-.3,.3),n()*6.28,n.range(-.3,.3)),c:n(),sky:.5*Ke(-3.5,3,I)+.08,sw:0})}ii(i,[Ol(91),Ol(92),Ol(93)],D,"litter",{noShadow:!0})}function av(i){Ps.length=0,Jo.length=0;let e=[],t=s=>{let r=new Gt(0,s.ry,0);return new Je().compose(new O(s.x,s.y,s.z),new Vt().setFromEuler(r),new O((s.s||1)*(s.flip||1),s.s||1,s.s||1))};e.push({name:"path",zone:0,builder:au()}),e.push({name:"facade",zone:0,sculpt:"facade",m:new Je,seed:0}),e.push({name:"corridor",zone:1,builder:su()}),Ps.forEach((s,r)=>e.push({name:"guard"+r,zone:1,sculpt:"guardian",m:t(s),seed:1.3+r*2.1})),Jo.forEach((s,r)=>e.push({name:"panel"+r,zone:1,sculpt:"panel",m:t(s),seed:3.7+r*1.7}));let n=ou();e.push({name:"chamber",zone:2,builder:n.B,topY:n.topY,altarTop:n.altarTop}),Rl.forEach((s,r)=>e.push({name:"giant"+r,zone:2,sculpt:"guardian",m:t(s),seed:6.1+r*1.9}));let a=ne.mask;e.push({name:"mask",zone:2,gold:1,sculpt:"mask",m:new Je().compose(new O(a.x,a.y,a.z),new Vt().setFromEuler(new Gt(a.tilt,0,0)),new O(a.s,a.s,a.s))});for(let s of[-1,1])e.push({name:"idol"+(s<0?"L":"R"),zone:2,gold:2,sculpt:"guardian",m:t({x:s*1.52,y:ne.isl.top+.3,z:a.z-.1,ry:-s*.3,s:.5,flip:s})});return e.push({name:"heap",zone:2,gold:3,geom:cu()}),e.push({name:"ground",zone:0,ground:1,geom:lu()}),e}var sv=(i,e)=>i.builder?[i.builder.idx.subarray(0,i.builder.ni),i.builder.nv]:i.geom?[i.geom.index.array,i.geom.attributes.position.count]:[e[i.sculpt].idx,e[i.sculpt].nv],rv={facade:1,ground:1,corridor:1,chamber:3};function Eu(i,e,t){let n=av(e),a={b0:zo(0),b1:zo(1),b2:zo(2)},s={},r=0;for(let l of n){let h,f,d=l.builder?l.builder.nv:l.geom?l.geom.attributes.position.count:e[l.sculpt].nv;l.builder?(h=l.builder.geometry(),f=a["b"+l.zone]):l.geom?(h=l.geom,l.gold?(h.setAttribute("aMat",new He(new Float32Array(d),1)),f=Ds(.6,"HEAP")):f=Mu()):l.gold?(h=Xo(e[l.sculpt]),l.gold===2&&h.setAttribute("aMat",new He(e[l.sculpt].a.m.array.map(y=>y>.6&&y<1.3?2:0),1)),f=Ds(l.gold===1?.12:.4,l.gold===1?"EYE_GLOW":"")):(h=Xo(e[l.sculpt]),f=Ba(l.zone,l.seed,l.sculpt==="facade"?{FACADE:1}:l.sculpt==="guardian"?{EYES:1}:{}));let u=t?tu(t,r,sv(l,e)[0],d):new Uint8Array(d*4).fill(150);if(r+=d,h.setAttribute("aBake",new He(u,4,!0)),l.sculpt){let y=e[l.sculpt];y.lod?h.setIndex(y.lod):(_n(h,Math.min(1,fn.lod*({mask:1.9,guardian:1.6}[l.sculpt]||1))),y.lod=h.index)}else _n(h);let v=new ke(h,f);v.renderOrder=rv[l.name]??[0,0,2][l.zone],l.m&&(v.matrixAutoUpdate=!1,v.matrix.copy(l.m)),v.name=l.name,i[["ext","cor","cha"][l.zone]].add(...l.name==="corridor"?Il(v,(y,b,g)=>ne.ribs.filter(m=>g<m+.3).length):l.name==="chamber"?Il(v,(y,b,g)=>Math.hypot(y-ne.isl.x,g-ne.isl.z)<ne.isl.R+.3&&b<1.2?9:Math.floor((Math.atan2(g-ne.cha.z,y-ne.cha.x)/Math.PI+1)*3.999)):[v]),s[l.name]=v,l.topY&&(s.topY=l.topY,s.altarTop=l.altarTop)}let o=Xo(e.door);o.setAttribute("aBake",new He(new Uint8Array(e.door.nv*4).map((l,h)=>h%4===3?235:0),4,!0)),_n(o);let c=new ke(o,Ba(1,9.1,{DOOR_K:".16"}));return c.position.set(0,1,ne.slabZ),c.frustumCulled=!1,i.cor.add(c),s.door=c,s}var Us={tRefl:{value:null},uReflM:{value:new Je},uReflOn:{value:1}},ov="varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }",cv=`
varying vec3 vP; uniform sampler2D tRefl; uniform mat4 uReflM; uniform float uReflOn;
float hw(vec2 q){ return textureLod(tNoise,q*.19+vec2(uT*.010,uT*.008),1.5).r+.45*textureLod(tNoise,q*.55-vec2(uT*.018,-uT*.011),1.).g; }
vec2 ring(vec2 p, vec2 c, float t0, float a){ float t=uT-t0; if(t<0.) return vec2(0.); vec2 d=p-c; float r=length(d)+1e-4, w=r-t*.95; return d/r*cos(w*26.)*exp(-w*w*14.)*exp(-t*.75)*a; }
void main(){ vec3 V=uCam-vP; float D=length(V); V/=D; vec2 p=vP.xz; const float e=.035; float h=hw(p); vec2 g=(vec2(hw(p+vec2(e,0.)),hw(p+vec2(0.,e)))-h)/e*(ZONE==2?.013:.014);
#if ZONE==2
  g+=ring(p,vec2(0.,-23.4),12.76,.11)+ring(p,vec2(-2.2,-27.6),13.4,.05)+ring(p,vec2(1.9,-26.2),14.7,.045)+ring(p,vec2(-1.5,-25.4),16.1,.045)+ring(p,vec2(2.4,-28.4),17.4,.045)+ring(p,vec2(-2.9,-30.2),18.5,.04);
#else
  g+=ring(p,vec2(-1.95,8.6),.2,.05)+ring(p,vec2(2.05,6.9),1.1,.05)+ring(p,vec2(-2.1,6.1),2.,.05)+ring(p,vec2(1.95,9.4),.6,.05);
#endif
  vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec4 q=uReflM*vec4(vP,1.); vec2 uv=q.xy/q.w+N.xz*vec2(.55,.9)/(1.+.10*D); vec3 rc=uReflOn>.5?textureLod(tRefl,uv,0.).rgb:COOLC*uCoolI*.010; float F=.02+.98*pow(1.-max(dot(N,V),0.),ZONE==2?3.4:5.);
#if ZONE==2
  vec3 H=normalize(V+uBeamDir); float c=beamCookie(vP); vec3 sp=BEAMC*uBeamI*c*pow(sat(dot(N,H)),500.)*6.; float a=F+(1.-F)*.10; vec3 col=rc*F+sp+(COOLC*uCoolI*.0035+vec3(.02,.035,.03)*uOpen*.12)*(1.-F);
#else
  F=mix(F,1.,.10); if(uReflOn<.5) rc=skyRefl(reflect(-V,N)); float a=F+(1.-F)*.55; vec3 col=rc*F+vec3(.010,.014,.008)*uSkyI*(1.-F);
#endif
  vec3 fg=applyFog(col/max(a,.05),vP); gl_FragColor=vec4(min(fg,vec3(40.))*a,a); }`;function Bl(i,e){let t=e===2?new Ri(8.9,64):new fi(13,11.5);t.rotateX(-Math.PI/2);let n=new ke(t,kt({vs:ov,fs:cv,zone:e,depth:!1,uniforms:Us,transparent:!0,depthWrite:!1,blending:Da,blendSrc:aa,blendDst:sa,blendEquation:kn}));return e===2?n.position.set(ne.cha.x,ne.water,ne.cha.z):n.position.set(0,-.095,8.6),n.userData.noShadow=!0,n.userData.noRefl=!0,n.renderOrder=5,i.add(n),n}var Qt=new Ht,ja=new bn,xi=new ot,Ls=new ot,lv=new Je().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);function Au(i,e,t,n,a,s){let r=t.position;Qt.position.set(r.x,2*n-r.y,r.z);let o=new O(0,0,-1).applyQuaternion(t.quaternion),c=new O(0,1,0).applyQuaternion(t.quaternion);o.y=-o.y,c.y=-c.y,Qt.up.copy(c),Qt.lookAt(Qt.position.x+o.x,Qt.position.y+o.y,Qt.position.z+o.z),Qt.far=t.far,Qt.near=t.near,Qt.updateMatrixWorld(),Qt.projectionMatrix.copy(t.projectionMatrix),Us.uReflM.value.copy(lv).multiply(Qt.projectionMatrix).multiply(Qt.matrixWorldInverse),ja.setComponents(0,1,0,-(n-.01)),ja.applyMatrix4(Qt.matrixWorldInverse),xi.set(ja.normal.x,ja.normal.y,ja.normal.z,ja.constant);let l=Qt.projectionMatrix.elements;Ls.x=(Math.sign(xi.x)+l[8])/l[0],Ls.y=(Math.sign(xi.y)+l[9])/l[5],Ls.z=-1,Ls.w=(1+l[10])/l[14],xi.multiplyScalar(2/xi.dot(Ls)),l[2]=xi.x,l[6]=xi.y,l[10]=xi.z+1,l[14]=xi.w,Qt.projectionMatrixInverse.copy(Qt.projectionMatrix).invert();let h=s.uCam.value.clone();s.uCam.value.copy(Qt.position);let f=[];e.traverseVisible(d=>{d.userData.noRefl&&f.push(d)}),f.forEach(d=>d.visible=!1),i.setRenderTarget(a),i.clear(),i.render(e,Qt),f.forEach(d=>d.visible=!0),s.uCam.value.copy(h),Us.tRefl.value=a.texture}function Tu(i,e){let t=[[5e-4,.05],[.16,.05],[.18,0],[.24,0],[.26,.05],[.52,.05],[.54,.01],[.6,.01],[.62,.05],[1.08,.05],[1.11,0],[1.2,0],[1.23,.05],[1.37,.04],[1.41,.06],[1.42,.1],[1.42,.34],[1.38,.38],[5e-4,.38]].map(g=>new Re(...g)),n=new $i(t,72),a=n.attributes.position,s=a.count,r=new Float32Array(s),o=new Uint8Array(s*4);for(let g=0;g<s;g++){let m=a.getX(g),_=a.getZ(g),x=Math.hypot(m,_),w=Math.atan2(_,m);x>.64&&x<1.06&&a.getY(g)<.1&&a.setY(g,a.getY(g)+.02*Math.sin(w*16));let M=1+.012*Math.sin(w*7+1)+.008*Math.sin(w*19);a.setX(g,m*M),a.setZ(g,_*M),o.set([70,200,90,215],g*4)}n.computeVertexNormals(),n.setAttribute("aMat",new He(r,1)),n.setAttribute("aBake",new He(o,4,!0));let c=Ba(2,4.4);c.side=Pt;let l=new ke(n,c);l.position.set(ne.hole[0],e+.205,ne.hole[2]),l.userData.noShadow=!0,l.renderOrder=3,i.add(l);let h=new Ri(9,32);h.rotateX(Math.PI/2);let f=new ke(h,kt({zone:2,depth:!1,vs:"varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }",fs:`varying vec3 vP;
      float fringe(float y){ vec2 p=uCam.xz+(vP.xz-uCam.xz)*((y-uCam.y)/(vP.y-uCam.y))-uHole.xz; float a=atan(p.y,p.x)/6.2831853+.5, d=uHole.w+.065-.06*texture2D(tNoise,p*.42).r-.05*texture2D(tNoise,p*1.3).g-length(p), m=smoothstep(-.006,.006,d);
        for(int i=0;i<3;i++){ float c=a*(61.+float(i)*43.), h=fract(sin(floor(c)*12.9898+float(i)*78.2)*43758.5453), f=fract(c)-.5+(h-.5)*d*4.; m*=1.-smoothstep(-.005,.005,(.012+.10*h*h*h)*(1.-abs(f)*3.2)-d); } return m; } // \uAD6C\uBA4D \uD14C\uB450\uB9AC\uC5D0 \uAC78\uB9B0 \uD759\uACFC \uD480\uC758 \uC724\uACFD
      void main(){ vec2 p=vP.xz-uHole.xz; p+=.05*vec2(sin(uT*.8+p.y*2.),cos(uT*.7+p.x*2.)); float n=texture2D(tNoise,p*.085+.13).r*.55+texture2D(tNoise,p*.24+.52).g*.45; float lf=smoothstep(.43,.50,n); vec3 c=mix(vec3(.045,.085,.022)+vec3(.20,.30,.05)*smoothstep(.30,.48,n),vec3(1.,.94,.80)*2.4,lf); vec2 hq=uCam.xz+(vP.xz-uCam.xz)*((uHole.y-uCam.y)/(vP.y-uCam.y))-uHole.xz; float op=smoothstep(uLid.z-.03,uLid.z+.10,length(hq-uLid.xy))*fringe(uHole.y)*fringe(uHole.y-.25); gl_FragColor=vec4(c*mix(vec3(.030,.024,.015),vec3(1.),smoothstep(.01,.10,-uLid.y))*uBeamI*.11*op,1.); }`}));f.position.set(ne.hole[0],e+2.2,ne.hole[2]),f.userData.noShadow=!0,f.renderOrder=4,i.add(f);let d=new ds(ne.holeR+.24,9,48,1);d.rotateX(Math.PI/2);let u=new ke(d,new At({vertexShader:"void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"void main(){ gl_FragColor=vec4(.002,.003,.002,1.); }",side:Pt}));u.position.set(ne.hole[0],e+.235,ne.hole[2]),u.userData.noShadow=!0,u.renderOrder=4,i.add(u);let v=new Ri(8.8,48);v.rotateX(-Math.PI/2);let y=v.attributes.position.count;v.setAttribute("aMat",new He(new Float32Array(y),1)),v.setAttribute("aBake",new He(new Uint8Array(y*4).map((g,m)=>[60,170,60,190][m%4]),4,!0));let b=new ke(v,Ba(2,2.2));return b.position.set(ne.cha.x,ne.water-1.05,ne.cha.z),b.userData.noShadow=!0,b.userData.noRefl=!0,b.renderOrder=4,i.add(b),{lid:l,sky:f}}var Cu=`
vec3 litP(vec3 P){ vec3 c=SKYC*uSkyI*.07*smoothstep(-3.,4.,P.z);
  if(uSunI>0.&&P.z>1.){ c+=SUNC*uSunI*canopy(P)*.16; /* \uC815\uC810 \uC170\uC774\uB354\uC5D0\uC11C\uB294 \uBE44\uAD50 \uC0D8\uD50C\uB7EC\uB97C \uC4F8 \uC218 \uC5C6\uB2E4(D3D) */ }
  if(uTorchI>0.){ vec3 l=uTorchPos-P; c+=TORCHC*uTorchI/(dot(l,l)+.40)*.16; }
  if(uShaftI>0.) c+=SHAFTC*uShaftI*shaftCookie(P)*2.2;
  if(uDoorI>0.&&P.z<-3.) c+=COOLC*uDoorI*.22*exp(-max(P.z+20.,0.)*.25);
  if(P.z<-20.8){ c+=COOLC*uCoolI*.030+vec3(1.,.80,.50)*uOpen*.07; if(uOpen>0.) c+=BEAMC*uBeamI*beamCookie(P)*.17; }
  return c; }
float px1(float d){ return 2.*d/(projectionMatrix[1][1]*uRes.y); } // \uAC70\uB9AC d\uC5D0\uC11C 1\uD53D\uC140\uC758 \uD06C\uAE30(m)
`,Zo=(i,e,t={})=>new At({vertexShader:zn+gi+Cu+i,fragmentShader:`precision highp float; precision highp int; uniform sampler2D tNoise; uniform float uT;
`+e,defines:{ZONE:3},uniforms:t.uniforms?{...Ge,...t.uniforms}:Ge,transparent:!0,depthWrite:!1,side:Pt,blending:Da,blendSrc:aa,blendDst:t.over?sa:aa,blendEquation:kn}),Ru=(()=>{let i=new st;return i.setAttribute("position",new Ve([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),i.setIndex([0,1,2,0,2,3]),i})();function Qo(i,e,t){let n=new dn;n.index=Ru.index,n.setAttribute("position",Ru.attributes.position);let a=0;for(let r in i){let[o,c]=i[r];n.setAttribute(r,new Lt(o instanceof Float32Array?o:new Float32Array(o),c)),a=o.length/c}n.instanceCount=a;let s=new ke(n,e);return s.frustumCulled=!1,s.name=t,s.userData.noShadow=!0,s.userData.noRefl=!0,s.renderOrder=10,s}function Iu(i,e,t,n={motes:1}){let a=[],s=(p,S,T,R=10)=>(p.renderOrder=R,i.add(p),a.push([p,S,T]),p),r=bt(4242),o=[],c=[],l=[],h=[],f=(p,S,T,R,P,D,C,I,F=-99,k=0)=>{o.push(...p,S),c.push(...T,R),l.push(P,D,C,I),h.push(F,k,r(),0)};for(let p=0;p<270;p++){let S=p<40?at(3.3,4.7,r()):at(4.6,12.7,r()),T=e(S),R=S>10?1:0;f([T[0]+r.range(-.05,.05),T[1]+r.range(-.02,.1),T[2]+r.range(-.05,.05)],S,[r.range(-.5,.15),r.range(.3,1.2),r.range(-.4,.3)-R*1.5],r.range(.5,1.5),-.7,1.3,r.range(.0016,.0036),r.range(.5,1.4),-99,1)}let d=[];for(let p=0;p<17;p++)d.push([r.range(-1.05,1.05),r.range(-8.2,-19.4)]);d.push([-.3,-9.2],[.45,-8.4],[-.7,-7.9]);for(let[p,S]of d){let T=Tt(9.25+(-S-7.5)*.17,9.22,11.6),R=Tn(S)+4.28-Math.max(0,Math.abs(p)-.33)/.236*.4;for(let P=0;P<62;P++)f([p+r.range(-.07,.07),R,S+r.range(-.16,.16)],T+Math.pow(r(),1.6)*1.5,[r.range(-.16,.16),r.range(-.4,0),r.range(-.16,.16)],1.4,9.8,1.1,r.range(.002,.0055),r.range(.5,1.3),Hn(S))}for(let p=0;p<170;p++){let S=r.sign();f([r.range(-1.2,1.2),ne.lv[2]+.03,-20.75],12.71+r()*.03,[r.range(-1.2,1.2),r.range(.4,3.2),-r.range(1.5,6)],1.2,9.8,1.4,r.range(.002,.006),r.range(.5,1.2),ne.water)}for(let[p,S,T,R]of[[-.62,3.2,3.15,3],[.55,3.1,3.2,3.35],[-.2,3.3,3.3,3.7],[.9,2.9,3,2.6],[.2,1.4,4.2,4.3],[-.5,-6,3.9,5.6],[.4,-8,3.6,7.2],[-.45,-9.3,3.6,8]])f([p,T,S],R,[0,0,0],1.1,9.8,.05,.005,5,Hn(S));for(let[p,S,T]of[[-2.2,-27.6,13.4],[1.9,-26.2,14.7],[-1.5,-25.4,16.1],[2.4,-28.4,17.4],[-2.9,-30.2,18.5]])f([p,ne.water+8.4,S],T-1.325,[0,0,0],1.33,9.8,.02,.006,7,ne.water);for(let p=0;p<1500;p++){let S=Math.floor(r()*7),T=[1.35,1.9,.75,2.5,4.4,5.3,.1][S]+r.range(-.1,.1)*(S<3?1.6:1),R=(r()<.16?13.4:13.9)+(S<3?Math.pow(r(),1.35)*3.2:.35+Math.pow(r(),1.2)*2.6),P=ne.holeR*r.range(.93,1);f([ne.hole[0]+Math.cos(T)*P,t+.05,ne.hole[2]+Math.sin(T)*P],R,[r.range(-.16,.16)-Math.cos(T)*.1,r.range(-.5,0),r.range(-.16,.16)-Math.sin(T)*.1],1.9,9.8,.75,r.range(.0025,.0075),r.range(.5,1.5),ne.water)}let u=Zo(`attribute vec4 aA,aB,aC,aD; varying vec2 vQ; varying vec3 vC;
    void main(){ float t=uT-aA.w; vQ=position.xy; vC=vec3(0.); gl_Position=vec4(2.,2.,2.,1.); if(t<0.||t>aB.w) return; float k=max(aC.y,.02), e=exp(-k*t); vec3 g=vec3(0.,-aC.x,0.)/k; vec3 p=aA.xyz+(aB.xyz-g)*(1.-e)/k+g*t, v=(aB.xyz-g)*e+g;
      if(aD.y>.5){ float w=aD.z*40.; p+=vec3(sin(t*7.+w),sin(t*5.+w*2.)*.5,cos(t*6.+w*3.))*.035*t; } if(p.y<aD.x) return;
      float ds=length(p-uCam); float px=px1(ds), r=max(aC.z,px*.75), gain=min(1.,(aC.z*aC.z)/(r*r)*1.6+.10); vec4 c0=projectionMatrix*viewMatrix*vec4(p,1.), c1=projectionMatrix*viewMatrix*vec4(p-v*.020,1.); if(c0.w<.08||c1.w<.05) return;
      vec2 a0=c0.xy/c0.w, a1=c1.xy/c1.w, asp=vec2(uRes.x/uRes.y,1.); vec2 dv=(a0-a1)*asp; float l=length(dv); vec2 T=l>1e-5?dv/l:vec2(0.,1.), N=vec2(-T.y,T.x); float h=r/(ds)*projectionMatrix[1][1]; vec2 o=T*(position.y*(l*.5+h)-l*.5)+N*position.x*h; gl_Position=vec4(c0.xy+o/asp*c0.w,c0.zw);
      float fade=smoothstep(0.,.04,t)*(aD.y>.5?pow(1.-t/aB.w,1.3)*(.6+.6*sin(t*50.+aD.z*60.)):smoothstep(aB.w,aB.w-.25,t))*smoothstep(.12,.5,ds); vC=(aD.y>.5?mix(vec3(1.,.50,.14),vec3(1.,.20,.03),t/aB.w)*7.*step(.02,uTorchI+.5):litP(p)*1.5)*aC.w*gain*fade*h/(h+l*.5*.65); }`,"varying vec2 vQ; varying vec3 vC; void main(){ float d=dot(vQ,vQ); gl_FragColor=vec4(vC*exp(-d*2.6)*smoothstep(1.,.6,max(abs(vQ.x),abs(vQ.y))),0.); }");s(Qo({aA:[o,4],aB:[c,4],aC:[l,4],aD:[h,4]},u,"sparks"),2.5,19);{let p=[],S=[],T=bt(515),R=(k,L,G,V,K,ce,oe,Se)=>{p.push(k,L,G,V),S.push(K,ce,oe,Se)};for(let[k,L]of d)R(k,Tn(L)+4.28-Math.max(0,Math.abs(k)-.33)/.236*.4,L,Hn(L),T.range(.03,.1),Tt(9.25+(-L-7.5)*.17,9.22,11.6),Tt(9.25+(-L-7.5)*.17,9.22,11.6)+T.range(1.2,2.4),T.range(.5,1));for(let[k,L,G,V,K]of[[1.25,.13,13.42,16.3,1],[1.72,.08,13.9,15.6,.9],[.86,.1,13.98,15.9,.8],[2.15,.06,14.25,15.8,.8],[.35,.06,14.6,16,.7],[2.75,.07,14.9,15.9,.6]])R(ne.hole[0]+Math.cos(k)*ne.holeR*.97,t+.05,ne.hole[2]+Math.sin(k)*ne.holeR*.97,ne.water,L,G,V,K);let P=26,D=new dn,C=[],I=[];for(let k=0;k<=P;k++)C.push(-1,k/P,0,1,k/P,0),k<P&&I.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2);D.setAttribute("position",new Ve(C,3)),D.setIndex(I),D.setAttribute("aA",new Lt(new Float32Array(p),4)),D.setAttribute("aB",new Lt(new Float32Array(S),4)),D.instanceCount=p.length/4;let F=new ke(D,Zo(`attribute vec4 aA,aB; varying vec3 vC; varying vec4 vF; varying float vQx; // vF: \uAC00\uB85C, \uB099\uD558 \uC2DC\uAC04, \uC904\uAE30 \uC704 \uAC70\uB9AC, \uC528
      void main(){ vC=vec3(0.); vF=vec4(0.); vQx=position.x*1.25; gl_Position=vec4(2.,2.,2.,1.); float t=uT-aB.y; if(t<0.||uT>aB.z+1.6) return; float H=aA.y-aA.w, h=H*position.y*position.y, tf=sqrt(2.*h/9.8)*1.08; // \uADF8 \uB192\uC774\uAE4C\uC9C0 \uB5A8\uC5B4\uC9C0\uB294 \uB370 \uAC78\uB9AC\uB294 \uC2DC\uAC04
        vec3 p=vec3(aA.x,aA.y-h,aA.z); vec3 to=p-uCam; vec2 s=normalize(vec2(-to.z,to.x)+1e-5); float ds=length(to); float w=aB.x*(.55+.75*position.y); p.xz+=s*position.x*max(w,px1(ds)*1.5); vF=vec4(position.x*w,uT-tf,h,aA.x*7.+aA.z); float env=smoothstep(0.,.12,t-tf)*(1.-smoothstep(aB.z-.5,aB.z,uT-tf))*smoothstep(1.1,2.9,ds)*smoothstep(0.,.03,position.y)*(1.-.45*position.y); vC=litP(p)*aB.w*env; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,`varying vec3 vC; varying vec4 vF; varying float vQx; void main(){ // \uB5A8\uC5B4\uC9C0\uB294 \uC2DC\uAC04\uC774 \uAC19\uC740 \uC54C\uAC31\uC774\uB294 \uAC19\uC740 \uC21C\uAC04\uC5D0 \uCD9C\uBC1C\uD588\uB2E4 \u2192 \uBB34\uB2AC\uAC00 \uC911\uB825\uB300\uB85C \uB298\uC5B4\uB09C\uB2E4
        float a=textureLod(tNoise,vec2(vF.x*2.6+vF.w*.31,vF.y*1.15),0.).r, b=textureLod(tNoise,vec2(vF.x*7.+vF.w*.17,vF.y*2.7),0.).g, c=textureLod(tNoise,vec2(vF.x*19.,vF.y*5.2+vF.w),0.).r; float e=abs(vQx); float d=(.30+.95*smoothstep(.36,.80,a*.40+b*.32+c*.34))*exp(-e*e*3.2); gl_FragColor=vec4(vC*d*.72,d*.30*step(1e-5,dot(vC,vC))); }`,{over:!0}));F.frustumCulled=!1,F.userData.noShadow=!0,F.userData.noRefl=!0,F.name="sand",s(F,9.2,19.6,9)}let v=Math.round(1100*n.motes),y=new Float32Array(v*4);for(let p=0;p<v*4;p++)y[p]=r();let b=Zo(`attribute vec4 aM; uniform vec3 uDofP; varying vec2 vQ; varying vec4 vC;
    void main(){ vQ=position.xy; vC=vec4(0.); vec3 B=vec3(7.,4.6,8.); vec3 w=vec3(sin(uT*.31+aM.y*40.)*.25+uT*.05,sin(uT*.23+aM.x*30.)*.20-uT*.035,cos(uT*.27+aM.z*50.)*.25); vec3 fw=-vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z); vec3 cc=uCam+fw*3.2; vec3 p=cc+(fract(aM.xyz+(w-cc)/B)-.5)*B; gl_Position=vec4(2.,2.,2.,1.);
      vec3 e=abs(p-cc)/B*2.; float ef=smoothstep(1.,.75,max(e.x,max(e.y,e.z))); float ds=length(p-uCam); vec4 c0=projectionMatrix*viewMatrix*vec4(p,1.); if(c0.w<.15) return; vec3 L0=litP(p); if(dot(L0,L0)<1e-5) return;
      float s=mix(.0011,.0034,aM.w*aM.w), px=px1(ds), co=abs(uDofP.x*(1./uDofP.y-1./c0.w)); co=min(co,uDofP.z*.9)*px*.42; float r=sqrt(s*s+co*co+px*px*.45); gl_Position=c0; gl_Position.xy+=position.xy*vec2(uRes.y/uRes.x,1.)*r*projectionMatrix[1][1]; L0=L0/(1.+luma(L0)*1.6); vC=vec4(L0*2.1*ef*min(1.,s*s/(r*r)*1.8)*smoothstep(.35,1.3,ds)*(.7+.5*sin(uT*3.+aM.x*90.)),co/r); }`,"varying vec2 vQ; varying vec4 vC; void main(){ float d=length(vQ); float a=mix(exp(-d*d*3.),smoothstep(1.,.85,d)*.75,vC.a); gl_FragColor=vec4(vC.rgb*a,0.); }",{uniforms:{uDofP:{value:new O(20,5,20)}}}),g=s(Qo({aM:[y,4]},b,"motes"),0,20,11);a.mote=g.material.uniforms.uDofP;let m=[],_=[],x=[],w=(p,S,T,R,P,D,C)=>{m.push(...p,S),_.push(...T,R),x.push(P,D,C,r()*10)};for(let[p,S]of d){let T=Tt(9.25+(-S-7.5)*.17,9.22,11.6),R=Tn(S)+3.7-Math.abs(p)*.9;w([p,R,S],T+.05,[0,-.9,0],2.4,.22,.8,.13)}for(let p=0;p<12;p++)w([r.range(-1,1),Hn(-7.1)+.1,-7.1-r()*.9],9.21+r()*.06,[r.range(-.7,.7),r.range(.2,.7),r.range(-.9,.7)],2,.15,.85,.34);for(let p=0;p<30;p++){let S=r.range(-1,1);w([S*1.1,ne.lv[2]+r.range(.02,.5),-20.8-r()*.2],12.7+r()*.1,[S*1.6,r.range(.2,1.3),-r.range(2,6)],r.range(1.8,2.8),.2,r.range(.9,1.6),.42)}for(let p=0;p<9;p++){let S=.4+p*.28;w([ne.hole[0]+Math.cos(S)*1.15,t-.1,ne.hole[2]+Math.sin(S)*1.15],13.9+p*.06,[0,-1.1,0],3,.3,1.25,.03)}for(let p=0;p<14;p++)w([r.range(-1,1),r.range(.4,2.6),r.range(.6,2.6)],.95+p*.07,[r.range(-.9,.9),r.range(.1,1),r.range(3,6.5)],r.range(2.6,3.6),.5,r.range(1.3,2.3),.16);let M=Zo(`attribute vec4 aA,aB,aC; varying vec2 vQ; varying vec4 vC; varying float vS;
    void main(){ float t=uT-aA.w; vQ=position.xy; vC=vec4(0.); vS=aC.w; gl_Position=vec4(2.,2.,2.,1.); if(t<0.||t>aB.w) return; float k=1.7; vec3 p=aA.xyz+aB.xyz*(1.-exp(-k*t))/k; float u=t/aB.w, r=mix(aC.x,aC.y,1.-exp(-2.2*u)/1.); vec4 c=viewMatrix*vec4(p,1.); float ds=-c.z; float an=aC.w+t*.25; vec2 o=mat2(cos(an),sin(an),-sin(an),cos(an))*position.xy*r; c.xy+=o; gl_Position=projectionMatrix*c; float al=aC.z*smoothstep(0.,aA.w<9.?.7:.10,t)*pow(1.-u,1.6)*smoothstep(.1,.9,ds); vec3 lc=litP(p)*1.25; vC=vec4(aA.w<9.?lc/(1.+luma(lc)*9.):lc,al); }`,"varying vec2 vQ; varying vec4 vC; varying float vS; void main(){ float d=length(vQ); vec2 w=vQ*.16+vS*.37; float n=textureLod(tNoise,w+uT*.012,0.).r*.55+textureLod(tNoise,w*2.3-uT*.02,0.).g*.45; float a=vC.a*smoothstep(1.15,.0,d+(.5-n)*1.25)*smoothstep(1.,.35,d); gl_FragColor=vec4(vC.rgb*a,a); }",{over:!0});s(Qo({aA:[m,4],aB:[_,4],aC:[x,4]},M,"puffs"),.9,17.5,9);{let p=new hs(1,1),S=p.attributes.position,T=bt(77);for(let I=0;I<S.count;I++){let F=S.getX(I),k=S.getY(I),L=S.getZ(I),G=1+.22*Math.sin(F*5+k*3)*Math.cos(L*4+1)-.12*Math.sin(k*7+L);S.setXYZ(I,F*G,k*G*.72,L*G*.9)}p.computeVertexNormals();let R=new dn;R.setAttribute("position",S),R.setAttribute("normal",p.attributes.normal);let P=[],D=[];for(let I=0;I<64;I++){let F=T.range(-7.4,-19.3),k=T.range(-1.15,1.15),L=Tt(9.3+(-F-7.5)*.17+T.range(-.1,.9),9.25,12.4);P.push(k,Tn(F)+4.1-Math.abs(k)*1.5,F,L),D.push(T.range(.012,.055),Hn(F),T.range(-.5,.5),T.range(4,14))}R.setAttribute("aA",new Lt(new Float32Array(P),4)),R.setAttribute("aB",new Lt(new Float32Array(D),4)),R.instanceCount=64;let C=new ke(R,kt({zone:1,vs:"attribute vec4 aA,aB; varying vec3 vP,vN; void main(){ float t=uT-aA.w; vP=vec3(0.); vN=normal; gl_Position=vec4(2.,2.,2.,1.); if(t<0.) return; float h=aA.y-aB.y-aB.x*.6, th=sqrt(2.*h/9.8), v=9.8*th*.28, t2=2.*v/9.8; float y=t<th?h-4.9*t*t:t<th+t2?v*(t-th)-4.9*(t-th)*(t-th):0.; float tm=min(t,th+t2), a=aB.w*tm; float lat=aB.z*(t<th?t*.3:th*.3+(tm-th)*1.4); vec3 q=position*aB.x*smoothstep(.55,1.05,distance(vec3(aA.x+lat,aB.y+y,aA.z+lat*.5),uCam)); /* \uB80C\uC988\uC5D0 \uBC14\uC9DD \uBD99\uB294 \uB3CC\uC740 \uADF8\uB9AC\uC9C0 \uC54A\uB294\uB2E4 */ q=vec3(cos(a)*q.x+sin(a)*q.y,-sin(a)*q.x+cos(a)*q.y,q.z); vN=vec3(cos(a)*vN.x+sin(a)*vN.y,-sin(a)*vN.x+cos(a)*vN.y,vN.z); vP=q+vec3(aA.x+lat,aB.y+aB.x*.6+y,aA.z+lat*.5); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }",fs:"varying vec3 vP,vN; void main(){ Surf f; f.P=vP; f.N=normalize(vN); f.V=normalize(uCam-vP); f.alb=vec3(.085,.074,.058); f.rough=.95; f.metal=0.; f.thin=0.; f.bake=vec4(.02,.1,0.,.8); f.ao=.9; gl_FragColor=vec4(applyFog(shade(f),vP),1.); }"}));C.frustumCulled=!1,C.name="pebbles",C.userData.noRefl=!0,s(C,9.2,13.4,0)}{let p=[],S=[],T=(W,se,he,ue)=>(p.push(W,se,he),S.push(ue),p.length/3-1),R=[];[[-.1,.012],[-.06,.034],[.02,.04],[.08,.03],[.115,.022],[.135,.008]].forEach(([W,se],he)=>{for(let ue=0;ue<6;ue++){let ie=ue/6*6.283;T(Math.cos(ie)*se,Math.sin(ie)*se*.9,W,0)}if(he)for(let ue=0;ue<6;ue++){let ie=(he-1)*6+ue,be=(he-1)*6+(ue+1)%6;R.push(ie,be,ie+6,be,be+6,ie+6)}});for(let W of[-1,1]){let se=T(W*.016,.022,.108,0),he=T(W*.03,.026,.1,0),ue=T(W*.03,.064,.1,0);R.push(se,he,ue);let ie=T(W*.03,.01,.05,0),be=T(W*.15,.015,.025,1),Oe=T(W*.27,.01,.078,1),we=T(W*.6,0,-.005,2),Te=T(W*.45,-.012,-.022,2),_e=T(W*.44,0,-.072,2),Xe=T(W*.325,-.014,-.036,1),_t=T(W*.28,0,-.1,1),ut=T(W*.155,-.012,-.05,1),Ot=T(W*.025,0,-.075,0);for(let[tt,Ut,$e]of[[ie,be,Ot],[ie,Oe,be],[be,ut,Ot],[be,_t,ut],[be,Oe,_t],[Oe,Xe,_t],[Oe,_e,Xe],[Oe,Te,_e],[Oe,we,Te]])R.push(tt,Ut,$e)}let D=new dn;D.setAttribute("position",new Ve(p,3)),D.setAttribute("aW",new Ve(S,1)),D.setIndex(R);let C=bt(1313),I=230,F=[],k=[],L=[],G=[];for(let W=0;W<I;W++){let se=.85+Math.pow(C(),1.25)*2.2,he=C.range(1.6,2.3),ue=C()<.26,ie=C.sign(),be=C.range(-.7,.7),Oe=Tt(be*.7+ie*C.range(0,.75),-1.1,1.1);F.push(be,C.range(.9,2.6),C.range(-5,-2.4),se),k.push(Oe,C.range(1.3,3.1),3.4,he),L.push(ue?ie*C.range(1.3,2.8):Oe+ie*C.range(.2,3.4),ue?C.range(1.2,2.6):C.range(3.2,7.2),C.range(5.4,7.6),C.range(.44,.8)),G.push(ue?ie*C.range(3,6.5):ie*C.range(1.5,8.5),ue?C.range(1.6,4.5):C.range(6.5,13),C.range(12,17),C())}let V=5,K=[];for(let W=0;W<V;W++)for(let se=0;se<I;se++)K.push(W/(V-1));for(let[W,se]of[["aA",F],["aB",k],["aC",L],["aD",G]]){let he=[];for(let ue=0;ue<V;ue++)he.push(...se);D.setAttribute(W,new Lt(new Float32Array(he),4))}D.setAttribute("aK",new Lt(new Float32Array(K),1)),D.instanceCount=I*V;let ce=new ke(D,kt({zone:0,side:Pt,depth:!1,transparent:!0,depthWrite:!1,vs:`attribute float aW,aK; attribute vec4 aA,aB,aC,aD; varying vec3 vP; varying float vW; varying vec2 vO;
      vec3 pth(float u){ float f=1.-u; vec3 c1=aB.xyz+(aB.xyz-aA.xyz)*.35, c2=aC.xyz; vec3 a=mix(aA.xyz,aB.xyz,u*3.33), q=mix(mix(mix(aB.xyz,c1,0.),c2,0.),aC.xyz,0.); // \uC138 \uAD6C\uAC04\uC744 \uBD80\uB4DC\uB7FD\uAC8C \uC787\uB294 \uCEA3\uBA40\uB86C
        float s=u*3.; int i=int(min(floor(s),2.)); float t=s-float(i); vec3 p0,p1,p2,p3; vec3 A0=aA.xyz*2.-aB.xyz, A4=aD.xyz*2.-aC.xyz; if(i==0){p0=A0;p1=aA.xyz;p2=aB.xyz;p3=aC.xyz;} else if(i==1){p0=aA.xyz;p1=aB.xyz;p2=aC.xyz;p3=aD.xyz;} else {p0=aB.xyz;p1=aC.xyz;p2=aD.xyz;p3=A4;}
        return .5*(2.*p1+(p2-p0)*t+(2.*p0-5.*p1+4.*p2-p3)*t*t+(3.*p1-p0-3.*p2+p3)*t*t*t); }
      vec3 part(vec3 p, float sd){ vec2 d=p.xy-uCam.xy; float w=exp(-pow((p.z-uCam.z+.5)/2.4,2.)), r=length(d)+1e-3; float R=1.25+.9*fract(sd*7.3); p.xy=uCam.xy+d/r*sqrt(r*r+R*R*w); return p; } // \uCE74\uBA54\uB77C\uC5D0 \uAC00\uAE4C\uC6CC\uC9C0\uBA74 \uB458\uB808\uB85C \uAC08\uB77C\uC9C4\uB2E4
      void main(){ float tm=uT-aK*.0032; float u=(tm-aA.w)/aB.w; vW=aW; vO=vec2(abs(position.x),position.z); vP=vec3(0.); gl_Position=vec4(2.,2.,2.,1.); if(u<0.||u>1.) return; float sd=aD.w; vec3 c=part(pth(u),sd), c2=part(pth(min(u+.02,1.)),sd); vec3 F=normalize(c2-c+vec3(0.,0.,1e-4)); { vec3 r0=normalize(cross(vec3(0.,1.,0.),F)), u0=cross(F,r0); float tl=.38+.42*sin(tm*3.+sd*50.); F=F*cos(tl)+u0*sin(tl); } c+=vec3(sin(tm*9.+sd*40.)*.10,sin(tm*11.+sd*70.)*.09,0.); vec3 Rr=normalize(cross(vec3(0.,1.,0.),F)+vec3(1e-4,0.,0.)), Up=cross(F,Rr); { float bk=sin(sd*90.+tm*3.)*.85; vec3 r1=Rr*cos(bk)+Up*sin(bk); Up=Up*cos(bk)-Rr*sin(bk); Rr=r1; }
        float ph=tm*(62.+18.*sd)+sd*30.; float a1=sin(ph)*.98+.16, a2=sin(ph-.95)*.80; vec3 q=position; float sx=sign(q.x), ax=abs(q.x); if(aW>.5){ float r=min(ax,.25)-.03; vec2 j=vec2(.03+cos(a1)*r,sin(a1)*r); if(ax>.25){ float r2=ax-.25; j+=vec2(cos(a1+a2),sin(a1+a2))*r2; } float ty=q.y; q=vec3(sx*j.x,j.y+ty,q.z); } q.y+=-sin(ph)*.035; q*=aC.w;
        vP=c+Rr*q.x+Up*q.y+F*q.z; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,fs:`varying vec3 vP; varying float vW; varying vec2 vO;
      float sg(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 d=b-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return smoothstep(1.,.35,length(p-a-d*h)/mix(r0,r1,h)); }
      void main(){ vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); Surf f; f.P=vP; f.N=N; f.V=normalize(uCam-vP); if(dot(f.N,f.V)<0.) f.N=-f.N; float w=step(.06,vO.x);
        float bo=max(max(sg(vO,vec2(.03,.05),vec2(.15,.025),.017,.012),sg(vO,vec2(.15,.025),vec2(.27,.078),.013,.011)),max(max(sg(vO,vec2(.27,.078),vec2(.60,-.005),.011,.005),sg(vO,vec2(.27,.078),vec2(.44,-.072),.009,.005)),sg(vO,vec2(.27,.078),vec2(.28,-.100),.009,.005)));
        float n=textureLod(tNoise,vO*1.7,1.).r, tr=smoothstep(.07,-.10,vO.y); vec3 fur=vec3(.066,.050,.039)*(.55+.9*n), mem=mix(vec3(.030,.023,.019),vec3(.080,.058,.045),tr)*(.6+.8*n); f.alb=mix(fur,mix(mem,vec3(.016,.012,.010),bo),w); f.rough=.5; f.metal=0.; f.thin=.55*w*(1.-bo); f.bake=vec4(smoothstep(-3.,4.,vP.z)*(.55+.25*f.N.y+.20*f.N.z),0.,0.,1.); f.ao=1.; gl_FragColor=vec4(applyFog(shade(f),vP),.60); }`}));ce.frustumCulled=!1,ce.name="bats",ce.userData.noShadow=!0,s(ce,.85,5.4,8);let oe=new dn;oe.index=D.index;for(let W of["position","aW"])oe.setAttribute(W,D.attributes[W]);for(let[W,se]of[["aA",F],["aB",k],["aC",L],["aD",G]])oe.setAttribute(W,new Lt(new Float32Array(se),4));oe.setAttribute("aK",new Lt(new Float32Array(I).fill(.5),1)),oe.instanceCount=I;let Se=new ke(oe,new At({vertexShader:ce.material.vertexShader,fragmentShader:"void main(){ gl_FragColor=vec4(0.); }",defines:ce.material.defines,uniforms:Ge,side:Pt,transparent:!0,colorWrite:!1}));Se.frustumCulled=!1,Se.name="batsZ",Se.userData.noShadow=Se.userData.noRefl=!0,s(Se,.85,5.4,8.5)}{let p=bt(99),S=[],T=[];for(let P=0;P<16;P++)S.push(p.range(-3.4,3.4),p.range(4.5,8.5),p.range(4.8,11.5),p.range(-3.5,1.5)),T.push(p.range(.05,.1),p.range(.55,.9),p(),0);for(let P=0;P<13;P++){let D=p()*6.28,C=p.range(.2,1.05);S.push(ne.hole[0]+Math.cos(D)*C,t+.1,ne.hole[2]+Math.sin(D)*C,14.6+P*.34),T.push(p.range(.045,.085),p.range(.85,1.3),p(),1)}let R=Qo({aA:[S,4],aB:[T,4]},new At({vertexShader:zn+gi+Cu+`attribute vec4 aA,aB; varying vec2 vQ; varying vec3 vC; varying float vS;
      void main(){ float t=uT-aA.w; vQ=position.xy; vC=vec3(0.); vS=aB.z; gl_Position=vec4(2.,2.,2.,1.); if(t<0.||t>9.) return; float w=aB.z*30.; float ph=t*2.3+w; vec3 p=aA.xyz+vec3(sin(ph)*.28,-aB.y*(t+.10*sin(ph*2.)),cos(ph*.8)*.22); if(aB.w>.5) p+=vec3(.17,0.,-.42)*t; if(p.y<(aB.w>.5?-1.5:.05)) return;
        float a=sin(ph)*1.1, b=t*1.7+w, cc=cos(ph*.7)*.9; vec3 q=vec3(position.x*.42,position.y,0.)*aB.x; q.z=(position.y*position.y-.3)*.35*aB.x; q=vec3(q.x*cos(a)+q.z*sin(a),q.y,-q.x*sin(a)+q.z*cos(a)); q=vec3(q.x,q.y*cos(cc)-q.z*sin(cc),q.y*sin(cc)+q.z*cos(cc)); q=vec3(q.x*cos(b)+q.z*sin(b),q.y,-q.x*sin(b)+q.z*cos(b)); p+=q; vC=litP(p); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,fragmentShader:"precision highp float; varying vec2 vQ; varying vec3 vC; varying float vS; void main(){ float w=.92*pow(max(1.-vQ.y*vQ.y,0.),.8)*(1.-.25*vQ.y); if(abs(vQ.x)>w) discard; vec3 a=mix(vec3(.30,.34,.06),vec3(.42,.22,.05),step(.5,vS))*(.7+.3*smoothstep(.06,.0,abs(vQ.x))); gl_FragColor=vec4(a*vC*2.6,1.); }",defines:{ZONE:3},uniforms:Ge,side:Pt}),"fall");s(R,0,20,0)}return a.update=p=>{for(let[S,T,R]of a)S.visible=p>=T&&p<=R},a}var In=new URLSearchParams(location.search),hv=In.has("dev")||In.has("t"),qa=Math.PI/180,tc=i=>document.getElementById(i),Hl=tc("veil"),Nu=tc("msg"),dv=tc("bar"),Bi=tc("scene"),zl=0,Oi=i=>{zl=Math.max(zl,i),dv.style.transform=`scaleX(${zl})`},$o=i=>{Nu.textContent=i,Hl.className="notice"},ri=(i=0)=>new Promise(e=>setTimeout(e,i)),Du={},si=i=>{Du[i]=Math.round(performance.now())},Fu=location.protocol==="file:",uv=new URL("./assets/",document.currentScript.src),fv=0,Lu=Fu?null:Promise.all(["sculpt.bin","coins.bin","bake.bin"].map(i=>eu(new URL(i,uv),()=>Oi(++fv/3*.35))));Lu?.catch(()=>{});var ec=0,pv=0;function Pu(i){if(i===ec){if(ec++,++pv>4){$o("\uADF8\uB798\uD53D \uC7A5\uCE58\uB97C \uACC4\uC18D \uC4F8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uBE0C\uB77C\uC6B0\uC800\uB97C \uB2E4\uC2DC \uC2DC\uC791\uD574 \uC8FC\uC138\uC694.");return}Nu.textContent="\uB2E4\uC2DC \uC900\uBE44\uD558\uB294 \uC911",Hl.className="",setTimeout(Uu,300)}}async function mv(){for(let i=0;i<6;i++){if(i){await ri(100*i);let t=Bi.cloneNode(!1);Bi.replaceWith(t),Bi=t}let e=Bi.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:In.get("pp")==="low"?"low-power":"high-performance",preserveDrawingBuffer:!0});if(!e){if(i)return null;continue}for(let t=0;t<3&&!e.isContextLost();t++)e.clear(e.COLOR_BUFFER_BIT),e.getParameter(e.VERSION),e.getError(),await ri(8);if(!e.isContextLost())return new Lo({canvas:Bi,context:e})}return null}async function Uu(){let i=++ec,e,t=()=>i!==ec;try{if(si("start"),e=await mv(),!e){$o("\uC774 \uC7A5\uBA74\uC744 \uBCF4\uB824\uBA74 WebGL 2\uB97C \uC9C0\uC6D0\uD558\uB294 \uBE0C\uB77C\uC6B0\uC800\uAC00 \uD544\uC694\uD569\uB2C8\uB2E4.");return}Bi.addEventListener("webglcontextlost",n=>{n.preventDefault(),Pu(i)}),await gv(e,t),t()||(Oi(1),Hl.className="gone",window.__ready=!0)}catch(n){if(t())return;if(e?.getContext().isContextLost()){Pu(i);return}console.error(n),window.__err=String(n&&n.stack||n),$o(n.name==="FileError"?"\uC7A5\uBA74 \uD30C\uC77C\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC774 \uD3F4\uB354\uB97C \uC815\uC801 \uC6F9 \uC11C\uBC84\uB85C \uC5F4\uC5C8\uB294\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.":"\uC7A5\uBA74\uC744 \uC2DC\uC791\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uBE0C\uB77C\uC6B0\uC800\uB97C \uCD5C\uC2E0 \uBC84\uC804\uC73C\uB85C \uBC14\uAFBC \uB4A4 \uB2E4\uC2DC \uC5F4\uC5B4 \uC8FC\uC138\uC694.")}}async function gv(i,e){let t=i.getContext();i.outputColorSpace=Ji,i.toneMapping=An,i.info.autoReset=!1,i.setPixelRatio(1),i.setClearColor(0,1),i.debug.checkShaderErrors=In.has("dev");let n=In.has("q")?+In.get("q"):Wd(t),a=Object.assign(fn,Gd[n]);Ge.uRes.value.set(1280,720);let s=async()=>{let H=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);for(;!e()&&H&&t.clientWaitSync(H,t.SYNC_FLUSH_COMMANDS_BIT,0)===t.TIMEOUT_EXPIRED;)await ri();t.deleteSync(H)},r=new Ht,o=t.getSupportedExtensions().includes("KHR_parallel_shader_compile"),c=async(H,Y=()=>{})=>{let ae=new Ei,pe=([Ce,re])=>{let je=new ke(Ce,re);je.frustumCulled=!1,ae.add(je)};if(o){H.forEach(pe),await i.compileAsync(ae,r);return}for(let Ce=0;Ce<H.length&&!e();Ce++){ae.clear(),pe(H[Ce]),i.compile(ae,r);let re=i.properties.get(H[Ce][1]).currentProgram;re&&t.getProgramParameter(re.program,t.LINK_STATUS),Y((Ce+1)/H.length),await ri()}},l=new jo(i,a),h=Zd(a.tex,a.aniso),f=Qd(),d=c([...l.materials,...[...h,f].flatMap(H=>H.mats)].map(H=>[Jd,H])),[u,v,y]=await Lu;si("fetch");let b=await nu(u);if(await hu(),si("decode"),await ri(),e())return;let g=new Ei,m={ext:new wn,cor:new wn,cha:new wn,fx:new wn};g.add(m.ext,m.cor,m.cha,m.fx);let _=Eu(m,b,y);if(si("stone"),Oi(.5),await ri(),e())return;let x=uu(m.cha,v,a.coins[0],a.coins[1]);fu(m.cha),pu(m.cha),mu(m.cha);let w=gu(m.ext,b);if(wu(m.ext,w,H=>{let Y=Ha(H,{});return[Y.x,Y.y,Y.z]}),si("jungle"),Oi(.6),await ri(),e())return;bu(m.cor),vu(m.cha,_.topY);let M=Tu(m.cha,_.topY),p=Bl(m.ext,0),S=Bl(m.cha,2),T=new Ht,R=new Gt(0,0,0,"YXZ"),P=new O,D=new O,C=(H,Y,ae)=>(R.set(H.pitch*qa,H.yaw*qa,H.roll*qa),T.quaternion.setFromEuler(R),P.set(1,0,0).applyQuaternion(T.quaternion),D.set(0,0,-1).applyQuaternion(T.quaternion),Y.set(H.x,H.y,H.z).addScaledVector(P,.66+Math.sin(H.t*13.1)*.02).addScaledVector(D,.34),Y.y+=.1+Math.sin(H.t*9.7+1)*.02,ae&&(ae.copy(D),ae.y*=.4,ae.normalize()),Y),I=Iu(m.fx,H=>C(Ha(H,{}),new O).toArray(),_.topY,a),F="varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }",k=new ke(new fi(6,7),kt({zone:1,depth:!1,vs:F,fs:"varying vec3 vP; void main(){ vec2 q=vP.xy-vec2(0.,-.3); gl_FragColor=vec4(applyFog(COOLC*uDoorI*(.010+.022*exp(-dot(q,q)*.5)),vP),1.); }"}));k.position.set(0,.5,-21.4),k.userData.noShadow=!0,k.renderOrder=4,m.cor.add(k);let L=new ke(new Ti(4,.95,4),kt({zone:1,depth:!1,side:Jt,vs:F,fs:"varying vec3 vP; void main(){ vec2 p=vP.xz+.04*vec2(sin(uT*.8+vP.z*3.),cos(uT*.7)); float n=texture2D(tNoise,p*.16).r*.6+texture2D(tNoise,p*.52).g*.4; vec3 c=mix(vec3(.03,.07,.03),vec3(.72,.90,.86)*3.2,smoothstep(.44,.52,n))*uShaftI*uShaftI*smoothstep(8.6,5.,uCam.z+10.7); gl_FragColor=vec4(mix(vec3(.006,.008,.006),c,step(5.28,vP.y)),1.); }"}));L.position.set(.6,4.825,ne.shaft.z),L.userData.noShadow=!0,L.renderOrder=4,m.cor.add(L);let G=new ke(new ea(70,24,16),new At({side:Jt,depthWrite:!1,uniforms:Ge,vertexShader:"varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position.z=gl_Position.w*.99999; }",fragmentShader:zn+gi+"varying vec3 vD; void main(){ gl_FragColor=vec4(fogSky(normalize(vD)),1.); }"}));G.userData.noShadow=!0,G.frustumCulled=!1,G.renderOrder=5,m.ext.add(G),si("build"),Oi(.68);let V=new Map;if(g.traverse(H=>{if(H.isMesh){V.set(H.material,H.geometry);let Y=H.material.userData.depth;Y&&!H.userData.noShadow&&V.set(Y,H.geometry)}}),await ri(),e())return;let K=c([...V].map(([H,Y])=>[Y,H]),H=>Oi(.68+H*.25));if(await Promise.all([d,K]),si("compile"),Oi(.82),await ri(),e())return;[Ge.tStone.value,Ge.tMoss.value,Ge.tNoise.value]=h.map(H=>H.run(i)),Ge.tCanopy.value=f.run(i,Ge.tNoise.value),si("tex");let ce=H=>{let Y=new vn(H,H,cn);return Y.compareFunction=Ms,Y.minFilter=Y.magFilter=xt,new Dt(H,H,{depthTexture:Y,format:oa,type:Yt,minFilter:lt,magFilter:lt})},oe=ce(a.sun),Se=ce(a.torch),W=ce(a.beam);Ge.tSunS.value=oe.depthTexture,Ge.tTorchS.value=Se.depthTexture,Ge.tBeamS.value=W.depthTexture;for(let H of[oe,Se,W])i.setRenderTarget(H),i.clear();let se=new na(-15,15,17,-13,1,70);se.position.copy(Ge.uSunDir.value).multiplyScalar(38).add(new O(0,2,5)),se.lookAt(0,2,5),se.updateMatrixWorld(),Ge.uSunM.value.multiplyMatrices(se.projectionMatrix,se.matrixWorldInverse);let he=new O(ne.hole[0],_.topY+.2,ne.hole[2]),ue=new O(...ne.aim);Ge.uBeamDir.value.copy(he).sub(ue).normalize(),Ge.uHole.value.set(he.x,he.y,he.z,ne.holeR);let ie=new na(-2.6,2.6,2.6,-2.6,.5,16);ie.position.copy(ue).addScaledVector(Ge.uBeamDir.value,12.5),ie.up.set(0,0,-1),ie.lookAt(ue),ie.updateMatrixWorld(),Ge.uBeamM.value.multiplyMatrices(ie.projectionMatrix,ie.matrixWorldInverse);let be=new Ht(122,1,.12,26),Oe=Object.entries(m).filter(([H])=>H!=="fx"),we=(H,Y,ae,pe=!1)=>{let Ce=[],re=Oe.map(([,ve])=>ve.visible),je=m.fx.visible;m.fx.visible=pe,Oe.forEach(([ve,ge])=>{ge.visible=ae.includes(ve)}),g.traverseVisible(ve=>{if(!ve.isMesh)return;let ge=ve.material.userData.depth;Ce.push([ve,ve.material]),ve.userData.cast=!!ge&&!ve.userData.noShadow&&!(pe&&ve.userData.noTorch)});for(let[ve]of Ce)ve.userData.cast?ve.material=ve.material.userData.depth:ve.visible=!1;i.setRenderTarget(Y),i.clear(),i.render(g,H);for(let[ve,ge]of Ce)ve.material=ge,ve.visible=!0;Oe.forEach(([,ve],ge)=>{ve.visible=re[ge]}),m.fx.visible=je},Te=new Ht(45,16/9,.05,90),_e={},Xe={},_t=new Je,ut=new Gt(0,0,0,"YXZ"),Ot=new O,tt=null,Ut=H=>{Te.position.set(H.x,H.y,H.z),ut.set(H.pitch*qa,H.yaw*qa,H.roll*qa),Te.quaternion.setFromEuler(ut),Te.fov=H.fov,Te.updateProjectionMatrix(),Te.updateMatrixWorld()},$e=In.get("cam")?.split(",").map(Number);function Mt(H){Ha(H,_e),Ha(Math.max(0,_e.t-1/48),Xe),Ut(Xe),$e&&(Te.position.set($e[0],$e[1],$e[2]),Te.lookAt($e[3],$e[4],$e[5]),Te.fov=$e[6],Te.updateProjectionMatrix(),Te.updateMatrixWorld()),_t.multiplyMatrices(Te.projectionMatrix,Te.matrixWorldInverse),$e||Ut(_e),Ge.uT.value=_e.t,Ge.uCam.value.copy(Te.position),Ge.uSunI.value=21*_e.sun,Ge.uSkyI.value=_e.sky,Ge.uTorchI.value=9.5*_e.torch,Ge.uShaftI.value=_e.shaft,Ge.uDoorI.value=_e.doorGlow,Ge.uDoorY.value=_e.slab+.12,Ge.uCoolI.value=_e.cool,Ge.uBeamI.value=24*_e.beam,Ge.uOpen.value=_e.open,Ge.uLid.value.set(0,-_e.lid,1.39),_.door.position.y=_e.slab+_e.slabShake,Nl.value=_e.eye,Ge.uEyeS.value=_e.eye2,M.lid.position.z=ne.hole[2]-_e.lid,M.lid.position.x=ne.hole[0]+_e.lidShake;let Y=Ge.uTorchDir.value,ae=Ge.uTorchPos.value;C(_e,ae,Y),$e&&ae.copy(Te.position),be.position.copy(ae),be.lookAt(Ot.copy(ae).add(Y)),be.updateMatrixWorld(),Ge.uTorchM.value.multiplyMatrices(be.projectionMatrix,be.matrixWorldInverse),m.ext.visible=_e.t<6||!!$e,m.cor.visible=_e.t<13.4||!!$e,m.cha.visible=_e.t>5.3||!!$e,k.visible=!m.cha.visible,x.visible=a.farCoins||_e.t>9.3,I.update(_e.t)}function Rt(H=null){let Y=_e.t>a.reflFrom,ae=a.reflOut&&_e.t<4.45;Us.uReflOn.value=Y||ae?1:0,(Y||ae)&&Au(i,g,Te,Y?ne.water:p.position.y,tt,Ge),_e.torch>.001&&we(be,Se,_e.t<5.6?["ext","cor"]:["cor"],!0);let pe=l.h/1080;I.mote.value.set(_e.aperture*pe,_e.focus,(_e.maxCoc||26)*pe),i.setRenderTarget(l.main),i.clear(),i.render(g,Te),l.render(Te,_t,_e,H)}let St=1,B=0,Nt=0,vt=+(In.get("px")||a.px),rt=H=>{St=H;let Y=Math.min(1,Math.sqrt(vt/(B*Nt)))*H,ae=Math.max(160,Math.round(B*Y/2)*2),pe=Math.round(ae*9/16);l.setSize(ae,pe,B,Nt),tt?.dispose(),tt=new Dt(Math.round(ae*a.refl),Math.round(pe*a.refl),{type:sn,format:Wt,samples:a.msaa?2:0,minFilter:xt,magFilter:xt}),Ge.uRes.value.set(ae,pe)},me=()=>{let H=Math.min(innerWidth,innerHeight*16/9),Y=H*9/16,ae=Math.min(devicePixelRatio||1,2);Bi.style.width=`${H}px`,Bi.style.height=`${Y}px`;let pe=Math.min(1,Math.sqrt(a.canvas/(H*ae*Y*ae))),Ce=Math.max(320,Math.round(H*ae*pe)),re=Math.round(Ce*9/16);Ce===B&&re===Nt||(B=Ce,Nt=re,i.setSize(B,Nt,!1),rt(St))},mt=new Li(a.probe,{type:sn,format:Wt,generateMipmaps:!0,minFilter:On,magFilter:xt}),De=new Li(4);Ge.tProbe.value=De.texture,Mt(0),we(se,oe,["ext"]),we(ie,W,["cha"]);{Mt(18),m.ext.visible=!1,m.cor.visible=!0;let H=[_.mask,S,m.fx];H.forEach(ae=>{ae.visible=!1});let Y=new Di(.05,60,mt);Y.position.set(0,.55,-31.2),Ge.uCam.value.copy(Y.position),Ge.uTorchI.value=0,Ge.uDoorI.value=0,Y.update(i,g),Ge.tProbe.value=mt.texture,H.forEach(ae=>{ae.visible=!0})}B=320,Nt=180,i.setSize(B,Nt,!1),rt(1);for(let H of a.warm)if(Mt(H),Rt(),await ri(),e())return;if(await s(),si("warm"),Oi(.95),e())return;B=0,me();let Fe=()=>{e()?removeEventListener("resize",Fe):me()};addEventListener("resize",Fe);let N=async H=>{Mt(H),Rt(),await s();let Y=performance.now();return Mt(H),Rt(),Mt(H),Rt(),await s(),(performance.now()-Y)/2},E=0;if(a.probeAt.length&&!In.has("px")&&!In.has("t")){for(let ae of a.probeAt)E=Math.max(E,await N(ae));let H=ae=>Math.sqrt(ae/E),Y=H(13.5);Y<.66&&(Y=Math.max(H(a.slow),a.min)),Y<1&&rt(Math.max(a.min,Math.min(1,Y)))}if(si("first"),e())return;let j=()=>({tier:n,scale:+St.toFixed(2),w:l.w,h:l.h,cw:B,ch:Nt,ms:+E.toFixed(1)}),le=!1;if(hv&&Object.assign(window,{__marks:Du,__scene:{r:i,scene:g,G:m,U:Ge,post:l,cam:Te,s:_e,info:_,update:Mt,render:Rt,state:Ha,prevVP:_t,stats:j,setScale:rt},__seek:H=>{le=!0,Mt(H),Rt(),t.finish()}}),In.has("t")){window.__seek(+In.get("t"));return}let ee=0,te=0,de=0,Z=0,$=0,fe=0,Ee=1,U=H=>{if(fe>5||H>400||(de++,Z+=H,Z<900||de<5))return;let Y=Z/de;de=Z=0,$&&Y>$*.93?++fe>1&&Ee!==St&&(rt(Ee),fe=9):$&&(fe=0,Ee=St),$=0,fe<9&&Y>21&&St>a.min&&(fe||(Ee=St),$=Y,rt(Math.max(a.min,St*(Y>30?.8:.9))))},Q=H=>{e()||(requestAnimationFrame(Q),!le&&(ee||(ee=H),te&&H-ee>400&&U(H-te),te=H,Mt((H-ee)/1e3%Cs),Rt()))};requestAnimationFrame(Q)}Fu?$o("\uD30C\uC77C\uC744 \uC9C1\uC811 \uC5F4\uBA74 \uBE0C\uB77C\uC6B0\uC800\uAC00 \uC7A5\uBA74\uC744 \uC77D\uC9C0 \uBABB\uD569\uB2C8\uB2E4. \uC774 \uD3F4\uB354\uB97C \uC815\uC801 \uC6F9 \uC11C\uBC84\uB85C \uC5F4\uC5B4 \uC8FC\uC138\uC694."):Uu();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
/* meshoptimizer decoder & simplifier: Copyright (C) 2016-2026 Arseny Kapoulkine, MIT License */
