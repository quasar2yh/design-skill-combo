/* three.js r188 | Copyright 2010-2026 three.js authors | MIT License | https://github.com/mrdoob/three.js/blob/r188/LICENSE */
var jp=Object.defineProperty;var af=(i,t)=>{for(var e in t)jp(i,e,{get:t[e],enumerable:!0})};var zf=0,hu=1,Hf=2;var yo=1,kf=2,xr=3,Mn=0,dn=1,xe=2,Rs=0,vr=1,fu=2,du=3,pu=4,Cs=5;var Bn=100,Vf=101,Gf=102,Wf=103,qf=104,Xf=200,es=201,Yf=202,Zf=203,mu=204,Ls=205,Jf=206,$f=207,Kf=208,Qf=209,jf=210,td=211,ed=212,nd=213,id=214,Na=0,Da=1,Ua=2,ar=3,Fa=4,Oa=5,Ba=6,za=7,gu=0,sd=1,rd=2,zn=0,xu=1,vu=2,_u=3,yu=4,Mu=5,Su=6,bu=7;var Eu=300,Ni=301,ns=302,Mo=303,So=304,Fn=1e3,Dn=1001,Ha=1002,ve=1003,cl=1004;var Tu=1005;var Ce=1006,od=1007;var tn=1008;var pn=1009,wu=1010,Au=1011,_r=1012,ul=1013,mn=1014,gn=1015,xn=1016,hl=1017,fl=1018,Ps=1020,Ru=35902,Cu=35899,Lu=1021,Pu=1022,en=1023,ui=1026,pi=1027,yr=1028,dl=1029,is=1030,pl=1031;var ml=1033,bo=33776,Eo=33777,To=33778,wo=33779,gl=35840,xl=35841,vl=35842,_l=35843,yl=36196,Ml=37492,Sl=37496,bl=37488,El=37489,Ao=37490,Tl=37491,wl=37808,Al=37809,Rl=37810,Cl=37811,Ll=37812,Pl=37813,Il=37814,Nl=37815,Dl=37816,Ul=37817,Fl=37818,Ol=37819,Bl=37820,zl=37821,Hl=36492,kl=36494,Vl=36495,Gl=36283,Wl=36284,Ro=36285,ql=36286;var no=2300,ka=2301,La=2302,su=2303,ru=2400,ou=2401,au=2402;var ad=3200;var Iu=0,ld=1,ti="",Qe="srgb",Ms="srgb-linear",io="linear",me="srgb";var Pa=7680;var cd=519,ud=512,hd=513,fd=514,Co=515,dd=516,pd=517,Nu=518,Du=519,md=35044,Xl=35048;var Le="300 es",Un=2e3,so=2001;function t0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var e0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(e0.Float16Array=Float16Array);function n0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function lr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function gd(){let i=lr("canvas");return i.style.display="block",i}var lf={},cr=null;function Uu(...i){let t="THREE."+i.shift();cr?cr("log",t,...i):console.log(t,...i)}function xd(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Vt(...i){i=xd(i);let t="THREE."+i.shift();if(cr)cr("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function kt(...i){i=xd(i);let t="THREE."+i.shift();if(cr)cr("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function ci(...i){let t=i.join(" ");t in lf||(lf[t]=!0,Vt(...i))}function vd(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var _d={[Na]:Na,[Ua]:Ba,[Fa]:Fa,[ar]:Oa,[Da]:Da,[Ba]:Ua,[za]:za,[Oa]:ar},hi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ic=Math.PI/180,Va=180/Math.PI;function Lo(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]+"-"+an[t&255]+an[t>>8&255]+"-"+an[t>>16&15|64]+an[t>>24&255]+"-"+an[e&63|128]+an[e>>8&255]+"-"+an[e>>16&255]+an[e>>24&255]+an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]).toLowerCase()}function te(i,t,e){return Math.max(t,Math.min(e,i))}function i0(i,t){return(i%t+t)%t}function Nc(i,t,e){return(1-e)*i+e*t}function Yl(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Fu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function s0(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Fu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function r0(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Fu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Rt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},On=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],u=n[s+2],f=n[s+3],h=r[o+0],d=r[o+1],p=r[o+2],v=r[o+3];if(f!==v||l!==h||c!==d||u!==p){let m=l*h+c*d+u*p+f*v;m<0&&(h=-h,d=-d,p=-p,v=-v,m=-m);let g=1-a;if(m<.9995){let _=Math.acos(m),T=Math.sin(_);g=Math.sin(g*_)/T,a=Math.sin(a*_)/T,l=l*g+h*a,c=c*g+d*a,u=u*g+p*a,f=f*g+v*a}else{l=l*g+h*a,c=c*g+d*a,u=u*g+p*a,f=f*g+v*a;let _=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=_,c*=_,u*=_,f*=_}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],f=r[o],h=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+u*f+l*d-c*h,t[e+1]=l*p+u*h+c*f-a*d,t[e+2]=c*p+u*d+a*h-l*f,t[e+3]=u*p-a*f-l*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),f=a(r/2),h=l(n/2),d=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"YXZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"ZXY":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"ZYX":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"YZX":this._x=h*u*f+c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f-h*d*p;break;case"XZY":this._x=h*u*f-c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f+h*d*p;break;default:Vt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=n+a+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>f){let d=2*Math.sqrt(1+n-a-f);this._w=(u-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>f){let d=2*Math.sqrt(1+a-n-f);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+u)/d}else{let d=2*Math.sqrt(1+f-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(te(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-n*c,this._z=r*u+o*c+n*l-s*a,this._w=o*u-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(cf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(cf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),u=2*(a*e-r*s),f=2*(r*n-o*e);return this.x=e+l*c+o*f-a*u,this.y=n+l*u+a*c-r*f,this.z=s+l*f+r*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Dc.copy(this).projectOnVector(t),this.sub(Dc)}reflect(t){return this.sub(Dc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Dc=new G,cf=new On,It=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],f=n[7],h=n[2],d=n[5],p=n[8],v=s[0],m=s[3],g=s[6],_=s[1],T=s[4],M=s[7],w=s[2],S=s[5],x=s[8];return r[0]=o*v+a*_+l*w,r[3]=o*m+a*T+l*S,r[6]=o*g+a*M+l*x,r[1]=c*v+u*_+f*w,r[4]=c*m+u*T+f*S,r[7]=c*g+u*M+f*x,r[2]=h*v+d*_+p*w,r[5]=h*m+d*T+p*S,r[8]=h*g+d*M+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*o*u-e*a*c-n*r*u+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],f=u*o-a*c,h=a*l-u*r,d=c*r-o*l,p=e*f+n*h+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return t[0]=f*v,t[1]=(s*c-u*n)*v,t[2]=(a*n-s*o)*v,t[3]=h*v,t[4]=(u*e-s*l)*v,t[5]=(s*r-a*e)*v,t[6]=d*v,t[7]=(n*l-c*e)*v,t[8]=(o*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return ci("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Uc.makeScale(t,e)),this}rotate(t){return ci("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Uc.makeRotation(-t)),this}translate(t,e){return ci("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Uc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Uc=new It,uf=new It().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hf=new It().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function o0(){let i={enabled:!0,workingColorSpace:Ms,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===me&&(s.r=Li(s.r),s.g=Li(s.g),s.b=Li(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===me&&(s.r=or(s.r),s.g=or(s.g),s.b=or(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ti?io:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ms]:{primaries:t,whitePoint:n,transfer:io,toXYZ:uf,fromXYZ:hf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Qe},outputColorSpaceConfig:{drawingBufferColorSpace:Qe}},[Qe]:{primaries:t,whitePoint:n,transfer:me,toXYZ:uf,fromXYZ:hf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Qe}}}),i}var oe=o0();function Li(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function or(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var qs,Ga=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{qs===void 0&&(qs=lr("canvas")),qs.width=t.width,qs.height=t.height;let s=qs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=qs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=lr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Li(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Li(e[n]/255)*255):e[n]=Li(e[n]);return{data:e,width:t.width,height:t.height}}else return Vt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},a0=0,ur=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:a0++}),this.uuid=Lo(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Fc(s[o].image)):r.push(Fc(s[o]))}else r=Fc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Fc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ga.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Vt("Texture: Unable to serialize Texture."),{})}var l0=0,Oc=new G,cn=class i extends hi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Dn,s=Dn,r=Ce,o=tn,a=en,l=pn,c=i.DEFAULT_ANISOTROPY,u=ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:l0++}),this.uuid=Lo(),this.name="",this.source=new ur(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Rt(0,0),this.repeat=new Rt(1,1),this.center=new Rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new It,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Oc).x}get height(){return this.source.getSize(Oc).y}get depth(){return this.source.getSize(Oc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Vt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Vt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Eu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Fn:t.x=t.x-Math.floor(t.x);break;case Dn:t.x=t.x<0?0:1;break;case Ha:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Fn:t.y=t.y-Math.floor(t.y);break;case Dn:t.y=t.y<0?0:1;break;case Ha:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};cn.DEFAULT_IMAGE=null;cn.DEFAULT_MAPPING=Eu;cn.DEFAULT_ANISOTROPY=1;var de=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=te(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],d=l[5],p=l[9],v=l[2],m=l[6],g=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-v)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+v)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let T=(c+1)/2,M=(d+1)/2,w=(g+1)/2,S=(u+h)/4,x=(f+v)/4,E=(p+m)/4;return T>M&&T>w?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=S/n,r=x/n):M>w?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=S/s,r=E/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=x/r,s=E/r),this.set(n,s,r,e),this}let _=Math.sqrt((m-p)*(m-p)+(f-v)*(f-v)+(h-u)*(h-u));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(f-v)/_,this.z=(h-u)/_,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this.w=te(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this.w=te(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Wa=class extends hi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ce,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new de(0,0,t,e),this.scissorTest=!1,this.viewport=new de(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new cn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ce,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new ur(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},je=class extends Wa{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ro=class extends cn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ve,this.minFilter=ve,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var qa=class extends cn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ve,this.minFilter=ve,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Ft=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,l,c,u,f,h,d,p,v,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,u,f,h,d,p,v,m)}set(t,e,n,s,r,o,a,l,c,u,f,h,d,p,v,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=u,g[10]=f,g[14]=h,g[3]=d,g[7]=p,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Xs.setFromMatrixColumn(t,0).length(),r=1/Xs.setFromMatrixColumn(t,1).length(),o=1/Xs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let h=o*u,d=o*f,p=a*u,v=a*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=d+p*c,e[5]=h-v*c,e[9]=-a*l,e[2]=v-h*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){let h=l*u,d=l*f,p=c*u,v=c*f;e[0]=h+v*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*f,e[5]=o*u,e[9]=-a,e[2]=d*a-p,e[6]=v+h*a,e[10]=o*l}else if(t.order==="ZXY"){let h=l*u,d=l*f,p=c*u,v=c*f;e[0]=h-v*a,e[4]=-o*f,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*u,e[9]=v-h*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let h=o*u,d=o*f,p=a*u,v=a*f;e[0]=l*u,e[4]=p*c-d,e[8]=h*c+v,e[1]=l*f,e[5]=v*c+h,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let h=o*l,d=o*c,p=a*l,v=a*c;e[0]=l*u,e[4]=v-h*f,e[8]=p*f+d,e[1]=f,e[5]=o*u,e[9]=-a*u,e[2]=-c*u,e[6]=d*f+p,e[10]=h-v*f}else if(t.order==="XZY"){let h=o*l,d=o*c,p=a*l,v=a*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+v,e[5]=o*u,e[9]=d*f-p,e[2]=p*f-d,e[6]=a*u,e[10]=v*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(c0,t,u0)}lookAt(t,e,n){let s=this.elements;return Tn.subVectors(t,e),Tn.lengthSq()===0&&(Tn.z=1),Tn.normalize(),Xi.crossVectors(n,Tn),Xi.lengthSq()===0&&(Math.abs(n.z)===1?Tn.x+=1e-4:Tn.z+=1e-4,Tn.normalize(),Xi.crossVectors(n,Tn)),Xi.normalize(),na.crossVectors(Tn,Xi),s[0]=Xi.x,s[4]=na.x,s[8]=Tn.x,s[1]=Xi.y,s[5]=na.y,s[9]=Tn.y,s[2]=Xi.z,s[6]=na.z,s[10]=Tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],f=n[5],h=n[9],d=n[13],p=n[2],v=n[6],m=n[10],g=n[14],_=n[3],T=n[7],M=n[11],w=n[15],S=s[0],x=s[4],E=s[8],I=s[12],R=s[1],q=s[5],U=s[9],N=s[13],B=s[2],D=s[6],k=s[10],V=s[14],J=s[3],C=s[7],F=s[11],W=s[15];return r[0]=o*S+a*R+l*B+c*J,r[4]=o*x+a*q+l*D+c*C,r[8]=o*E+a*U+l*k+c*F,r[12]=o*I+a*N+l*V+c*W,r[1]=u*S+f*R+h*B+d*J,r[5]=u*x+f*q+h*D+d*C,r[9]=u*E+f*U+h*k+d*F,r[13]=u*I+f*N+h*V+d*W,r[2]=p*S+v*R+m*B+g*J,r[6]=p*x+v*q+m*D+g*C,r[10]=p*E+v*U+m*k+g*F,r[14]=p*I+v*N+m*V+g*W,r[3]=_*S+T*R+M*B+w*J,r[7]=_*x+T*q+M*D+w*C,r[11]=_*E+T*U+M*k+w*F,r[15]=_*I+T*N+M*V+w*W,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],d=t[14],p=t[3],v=t[7],m=t[11],g=t[15],_=l*d-c*h,T=a*d-c*f,M=a*h-l*f,w=o*d-c*u,S=o*h-l*u,x=o*f-a*u;return e*(v*_-m*T+g*M)-n*(p*_-m*w+g*S)+s*(p*T-v*w+g*x)-r*(p*M-v*S+m*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],u=t[10];return e*(o*u-a*c)-n*(r*u-a*l)+s*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],d=t[11],p=t[12],v=t[13],m=t[14],g=t[15],_=e*a-n*o,T=e*l-s*o,M=e*c-r*o,w=n*l-s*a,S=n*c-r*a,x=s*c-r*l,E=u*v-f*p,I=u*m-h*p,R=u*g-d*p,q=f*m-h*v,U=f*g-d*v,N=h*g-d*m,B=_*N-T*U+M*q+w*R-S*I+x*E;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let D=1/B;return t[0]=(a*N-l*U+c*q)*D,t[1]=(s*U-n*N-r*q)*D,t[2]=(v*x-m*S+g*w)*D,t[3]=(h*S-f*x-d*w)*D,t[4]=(l*R-o*N-c*I)*D,t[5]=(e*N-s*R+r*I)*D,t[6]=(m*M-p*x-g*T)*D,t[7]=(u*x-h*M+d*T)*D,t[8]=(o*U-a*R+c*E)*D,t[9]=(n*R-e*U-r*E)*D,t[10]=(p*S-v*M+g*_)*D,t[11]=(f*M-u*S-d*_)*D,t[12]=(a*I-o*q-l*E)*D,t[13]=(e*q-n*I+s*E)*D,t[14]=(v*T-p*w-m*_)*D,t[15]=(u*w-f*T+h*_)*D,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,u=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,u=o+o,f=a+a,h=r*c,d=r*u,p=r*f,v=o*u,m=o*f,g=a*f,_=l*c,T=l*u,M=l*f,w=n.x,S=n.y,x=n.z;return s[0]=(1-(v+g))*w,s[1]=(d+M)*w,s[2]=(p-T)*w,s[3]=0,s[4]=(d-M)*S,s[5]=(1-(h+g))*S,s[6]=(m+_)*S,s[7]=0,s[8]=(p+T)*x,s[9]=(m-_)*x,s[10]=(1-(h+v))*x,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Xs.set(s[0],s[1],s[2]).length(),a=Xs.set(s[4],s[5],s[6]).length(),l=Xs.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Xn.copy(this);let c=1/o,u=1/a,f=1/l;return Xn.elements[0]*=c,Xn.elements[1]*=c,Xn.elements[2]*=c,Xn.elements[4]*=u,Xn.elements[5]*=u,Xn.elements[6]*=u,Xn.elements[8]*=f,Xn.elements[9]*=f,Xn.elements[10]*=f,e.setFromRotationMatrix(Xn),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Un,l=!1){let c=this.elements,u=2*r/(e-t),f=2*r/(n-s),h=(e+t)/(e-t),d=(n+s)/(n-s),p,v;if(l)p=r/(o-r),v=o*r/(o-r);else if(a===Un)p=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===so)p=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Un,l=!1){let c=this.elements,u=2/(e-t),f=2/(n-s),h=-(e+t)/(e-t),d=-(n+s)/(n-s),p,v;if(l)p=1/(o-r),v=o/(o-r);else if(a===Un)p=-2/(o-r),v=-(o+r)/(o-r);else if(a===so)p=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Xs=new G,Xn=new Ft,c0=new G(0,0,0),u0=new G(1,1,1),Xi=new G,na=new G,Tn=new G,ff=new Ft,df=new On,Ie=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],f=s[2],h=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(te(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-te(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(te(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-te(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(te(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-te(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:Vt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ff.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ff,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return df.setFromEuler(this),this.setFromQuaternion(df,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ie.DEFAULT_ORDER="XYZ";var oo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},h0=0,pf=new G,Ys=new On,Ti=new Ft,ia=new G,$r=new G,f0=new G,d0=new On,mf=new G(1,0,0),gf=new G(0,1,0),xf=new G(0,0,1),vf={type:"added"},p0={type:"removed"},Zs={type:"childadded",child:null},Bc={type:"childremoved",child:null},zc=!0,Hc=!0,Kn=class i extends hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:h0++}),this.uuid=Lo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new G,e=new Ie,n=new On,s=new G(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ft},normalMatrix:{value:new It}}),this.matrix=new Ft,this.matrixWorld=new Ft,this.matrixAutoUpdate=zc,this.matrixWorldAutoUpdate=Hc,this.matrixWorldNeedsUpdate=!1,this.layers=new oo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ys.setFromAxisAngle(t,e),this.quaternion.multiply(Ys),this}rotateOnWorldAxis(t,e){return Ys.setFromAxisAngle(t,e),this.quaternion.premultiply(Ys),this}rotateX(t){return this.rotateOnAxis(mf,t)}rotateY(t){return this.rotateOnAxis(gf,t)}rotateZ(t){return this.rotateOnAxis(xf,t)}translateOnAxis(t,e){return pf.copy(t).applyQuaternion(this.quaternion),this.position.add(pf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(mf,t)}translateY(t){return this.translateOnAxis(gf,t)}translateZ(t){return this.translateOnAxis(xf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ti.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ia.copy(t):ia.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),$r.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ti.lookAt($r,ia,this.up):Ti.lookAt(ia,$r,this.up),this.quaternion.setFromRotationMatrix(Ti),s&&(Ti.extractRotation(s.matrixWorld),Ys.setFromRotationMatrix(Ti),this.quaternion.premultiply(Ys.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(vf),Zs.child=t,this.dispatchEvent(Zs),Zs.child=null):kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(p0),Bc.child=t,this.dispatchEvent(Bc),Bc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ti.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ti.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ti),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(vf),Zs.child=t,this.dispatchEvent(Zs),Zs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,t,f0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,d0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),u=o(t.images),f=o(t.shapes),h=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ci('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),zc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){ci('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),zc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ci('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Hc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){ci('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Hc=t}};Kn.DEFAULT_UP=new G(0,1,0);var ze=class extends Kn{constructor(){super(),this.isGroup=!0,this.type="Group"}},m0={type:"move"},hr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let v of t.hand.values()){let m=e.getJointPose(v,n),g=this._getHandJoint(c,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=u.position.distanceTo(f.position),d=.02,p=.005;c.inputState.pinching&&h>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(m0)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ze;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},yd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yn={h:0,s:0,l:0},gs={h:0,s:0,l:0};function kc(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Xt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Qe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=i0(t,1),e=te(e,0,1),n=te(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=kc(o,r,t+1/3),this.g=kc(o,r,t),this.b=kc(o,r,t-1/3)}return oe.colorSpaceToWorking(this,s),this}setStyle(t,e=Qe){function n(r){r!==void 0&&parseFloat(r)<1&&Vt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Vt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Vt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Qe){let n=yd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Vt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Li(t.r),this.g=Li(t.g),this.b=Li(t.b),this}copyLinearToSRGB(t){return this.r=or(t.r),this.g=or(t.g),this.b=or(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Qe){return oe.workingToColorSpace(ln.copy(this),t),Math.round(te(ln.r*255,0,255))*65536+Math.round(te(ln.g*255,0,255))*256+Math.round(te(ln.b*255,0,255))}getHexString(t=Qe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.workingToColorSpace(ln.copy(this),e);let n=ln.r,s=ln.g,r=ln.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let f=o-a;switch(c=u<=.5?f/(o+a):f/(2-o-a),o){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=oe.workingColorSpace){return oe.workingToColorSpace(ln.copy(this),e),t.r=ln.r,t.g=ln.g,t.b=ln.b,t}getStyle(t=Qe){oe.workingToColorSpace(ln.copy(this),t);let e=ln.r,n=ln.g,s=ln.b;return t!==Qe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Yn),this.setHSL(Yn.h+t,Yn.s+e,Yn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Yn),t.getHSL(gs),Yn.s===0&&(Yn.h=gs.h),gs.s===0&&(gs.h=Yn.h);let n=Nc(Yn.h,gs.h,e),s=Nc(Yn.s,gs.s,e),r=Nc(Yn.l,gs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ln=new Xt;Xt.NAMES=yd;var Pi=class extends Kn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ie,this.environmentIntensity=1,this.environmentRotation=new Ie,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Zn=new G,wi=new G,Vc=new G,Ai=new G,Js=new G,$s=new G,_f=new G,Gc=new G,Wc=new G,qc=new G,Xc=new de,Yc=new de,Zc=new de,ao=class i{constructor(t=new G,e=new G,n=new G){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Zn.subVectors(t,e),s.cross(Zn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Zn.subVectors(s,e),wi.subVectors(n,e),Vc.subVectors(t,e);let o=Zn.dot(Zn),a=Zn.dot(wi),l=Zn.dot(Vc),c=wi.dot(wi),u=wi.dot(Vc),f=o*c-a*a;if(f===0)return r.set(0,0,0),null;let h=1/f,d=(c*l-a*u)*h,p=(o*u-a*l)*h;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ai)===null?!1:Ai.x>=0&&Ai.y>=0&&Ai.x+Ai.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Ai)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ai.x),l.addScaledVector(o,Ai.y),l.addScaledVector(a,Ai.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Xc.setScalar(0),Yc.setScalar(0),Zc.setScalar(0),Xc.fromBufferAttribute(t,e),Yc.fromBufferAttribute(t,n),Zc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Xc,r.x),o.addScaledVector(Yc,r.y),o.addScaledVector(Zc,r.z),o}static isFrontFacing(t,e,n,s){return Zn.subVectors(n,e),wi.subVectors(t,e),Zn.cross(wi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Zn.subVectors(this.c,this.b),wi.subVectors(this.a,this.b),Zn.cross(wi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Js.subVectors(s,n),$s.subVectors(r,n),Gc.subVectors(t,n);let l=Js.dot(Gc),c=$s.dot(Gc);if(l<=0&&c<=0)return e.copy(n);Wc.subVectors(t,s);let u=Js.dot(Wc),f=$s.dot(Wc);if(u>=0&&f<=u)return e.copy(s);let h=l*f-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return o=l/(l-u),e.copy(n).addScaledVector(Js,o);qc.subVectors(t,r);let d=Js.dot(qc),p=$s.dot(qc);if(p>=0&&d<=p)return e.copy(r);let v=d*c-l*p;if(v<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector($s,a);let m=u*p-d*f;if(m<=0&&f-u>=0&&d-p>=0)return _f.subVectors(r,s),a=(f-u)/(f-u+(d-p)),e.copy(s).addScaledVector(_f,a);let g=1/(m+v+h);return o=v*g,a=h*g,e.copy(n).addScaledVector(Js,o).addScaledVector($s,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},fi=class{constructor(t=new G(1/0,1/0,1/0),e=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Jn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Jn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Jn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Jn):Jn.fromBufferAttribute(r,o),Jn.applyMatrix4(t.matrixWorld),this.expandByPoint(Jn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),sa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),sa.copy(n.boundingBox)),sa.applyMatrix4(t.matrixWorld),this.union(sa)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Jn),Jn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Kr),ra.subVectors(this.max,Kr),Ks.subVectors(t.a,Kr),Qs.subVectors(t.b,Kr),js.subVectors(t.c,Kr),!Jc(g0,Ks,Qs,js,ra)))return!1;Yi.subVectors(Qs,Ks),Zi.subVectors(js,Qs),xs.subVectors(Ks,js);let e=[0,-Yi.z,Yi.y,0,-Zi.z,Zi.y,0,-xs.z,xs.y,Yi.z,0,-Yi.x,Zi.z,0,-Zi.x,xs.z,0,-xs.x,-Yi.y,Yi.x,0,-Zi.y,Zi.x,0,-xs.y,xs.x,0];return Jc(e,Ks,Qs,js,ra)?(oa.crossVectors(Yi,Zi),e=[oa.x,oa.y,oa.z],Jc(e,Ks,Qs,js,ra)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Jn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Jn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ri[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ri[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ri[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ri[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ri[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ri[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ri[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ri[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ri),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ri=[new G,new G,new G,new G,new G,new G,new G,new G],Jn=new G,sa=new fi,Ks=new G,Qs=new G,js=new G,Yi=new G,Zi=new G,xs=new G,Kr=new G,ra=new G,oa=new G,vs=new G,g0=[1,0,0,0,1,0,0,0,1];function Jc(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){vs.fromArray(i,r);let a=s.x*Math.abs(vs.x)+s.y*Math.abs(vs.y)+s.z*Math.abs(vs.z),l=t.dot(vs),c=e.dot(vs),u=n.dot(vs);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var Fe=new G,aa=new Rt,x0=0,Kt=class extends hi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:x0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=md,this.updateRanges=[],this.gpuType=gn,this.version=0,this._normalizationScale=t!==void 0?Fu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)aa.fromBufferAttribute(this,e),aa.applyMatrix3(t),this.setXY(e,aa.x,aa.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix3(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix4(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyNormalMatrix(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.transformDirection(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):s0(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):r0(t,this.array)}};var lo=class extends Kt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var co=class extends Kt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var We=class extends Kt{constructor(t,e,n){super(new Float32Array(t),e,n)}},v0=new fi,Qr=new G,$c=new G,Ii=class{constructor(t=new G,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):v0.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Qr.subVectors(t,this.center);let e=Qr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Qr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):($c.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Qr.copy(t.center).add($c)),this.expandByPoint(Qr.copy(t.center).sub($c))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},_0=0,Nn=new Ft,Kc=new Kn,tr=new G,wn=new fi,jr=new fi,ai=new G,la=new G,ca=new G,Ne=class i extends hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_0++}),this.uuid=Lo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(t0(t)?co:lo)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new It().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Nn.makeRotationFromQuaternion(t),this.applyMatrix4(Nn),this}rotateX(t){return Nn.makeRotationX(t),this.applyMatrix4(Nn),this}rotateY(t){return Nn.makeRotationY(t),this.applyMatrix4(Nn),this}rotateZ(t){return Nn.makeRotationZ(t),this.applyMatrix4(Nn),this}translate(t,e,n){return Nn.makeTranslation(t,e,n),this.applyMatrix4(Nn),this}scale(t,e,n){return Nn.makeScale(t,e,n),this.applyMatrix4(Nn),this}lookAt(t){return Kc.lookAt(t),Kc.updateMatrix(),this.applyMatrix4(Kc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(tr).negate(),this.translate(tr.x,tr.y,tr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new We(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Vt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];wn.setFromBufferAttribute(r),this.morphTargetsRelative?(la.addVectors(this.boundingBox.min,wn.min),ca.addVectors(this.boundingBox.max,wn.max),this.boundingBox.expandByPoint(la),this.boundingBox.expandByPoint(ca)):(this.boundingBox.expandByPoint(wn.min),this.boundingBox.expandByPoint(wn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ii);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(t){let n=this.boundingSphere.center;if(wn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];jr.setFromBufferAttribute(a),this.morphTargetsRelative?(la.addVectors(wn.min,jr.min),ca.addVectors(wn.max,jr.max),wn.expandByPoint(la),wn.expandByPoint(ca)):(wn.expandByPoint(jr.min),wn.expandByPoint(jr.max))}wn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)ai.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ai));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)ai.fromBufferAttribute(a,c),l&&(tr.fromBufferAttribute(t,c),ai.add(tr)),s=Math.max(s,n.distanceToSquared(ai))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Kt(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)a[I]=new G,l[I]=new G;let u=new G,f=new G,h=new G,d=new Rt,p=new Rt,v=new Rt,m=new G,g=new G;function _(I,R,q){c[I]=c[R]=c[q]=1,u.fromBufferAttribute(n,I),f.fromBufferAttribute(n,R),h.fromBufferAttribute(n,q),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,R),v.fromBufferAttribute(r,q),f.sub(u),h.sub(u),p.sub(d),v.sub(d);let U=1/(p.x*v.y-v.x*p.y);isFinite(U)&&(m.copy(f).multiplyScalar(v.y).addScaledVector(h,-p.y).multiplyScalar(U),g.copy(h).multiplyScalar(p.x).addScaledVector(f,-v.x).multiplyScalar(U),a[I].add(m),a[R].add(m),a[q].add(m),l[I].add(g),l[R].add(g),l[q].add(g))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let I=0,R=T.length;I<R;++I){let q=T[I],U=q.start,N=q.count;for(let B=U,D=Math.min(t.count,U+N);B<D;B+=3)_(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let M=new G,w=new G,S=new G,x=new G;function E(I){S.fromBufferAttribute(s,I),x.copy(S);let R=a[I];M.copy(R),M.sub(S.multiplyScalar(S.dot(R))).normalize(),M.lengthSq()===0&&(Math.abs(x.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(x,M).normalize()),w.crossVectors(x,R);let U=w.dot(l[I])<0?-1:1;o.setXYZW(I,M.x,M.y,M.z,U)}for(let I=0,R=n.count;I<R;++I)c[I]&&E(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Kt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);let s=new G,r=new G,o=new G,a=new G,l=new G,c=new G,u=new G,f=new G;if(t)for(let h=0,d=t.count;h<d;h+=3){let p=t.getX(h+0),v=t.getX(h+1),m=t.getX(h+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,m),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),a.add(u),l.add(u),c.add(u),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),o.fromBufferAttribute(e,h+2),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ai.fromBufferAttribute(t,e),ai.normalize(),t.setXYZ(e,ai.x,ai.y,ai.z)}toNonIndexed(){function t(a,l){let c=a.array,u=a.itemSize,f=a.normalized,h=new c.constructor(l.length*u),d=0,p=0;for(let v=0,m=l.length;v<m;v++){a.isInterleavedBufferAttribute?d=l[v]*a.data.stride+a.offset:d=l[v]*u;for(let g=0;g<u;g++)h[p++]=c[d++]}return new Kt(h,u,f)}if(this.index===null)return Vt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,f=c.length;u<f;u++){let h=c[u],d=t(h,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){let d=c[f];u.push(d.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],f=r[c];for(let h=0,d=f.length;h<d;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,u=o.length;c<u;c++){let f=o[c];this.addGroup(f.start,f.count,f.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Qc=new G,y0=new G,M0=new It,$n=class{constructor(t=new G(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Qc.subVectors(n,e).cross(y0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Qc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||M0.getNormalMatrix(t),s=this.coplanarPoint(Qc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},S0=0,$i=class extends hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:S0++}),this.uuid=Lo(),this.name="",this.type="Material",this.blending=vr,this.side=Mn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=mu,this.blendDst=Ls,this.blendEquation=Bn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xt(0,0,0),this.blendAlpha=0,this.depthFunc=ar,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=cd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Pa,this.stencilZFail=Pa,this.stencilZPass=Pa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Vt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Vt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Xt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new $n().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Rt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Rt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ci=new G,jc=new G,ua=new G,ha=new G,uo=class{constructor(t=new G,e=new G(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ci)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ci.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ci.copy(this.origin).addScaledVector(this.direction,e),Ci.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){jc.copy(t).add(e).multiplyScalar(.5),ua.copy(e).sub(t).normalize(),ha.copy(this.origin).sub(jc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(ua),a=ha.dot(this.direction),l=-ha.dot(ua),c=ha.lengthSq(),u=Math.abs(1-o*o),f,h,d,p;if(u>0)if(f=o*l-a,h=o*a-l,p=r*u,f>=0)if(h>=-p)if(h<=p){let v=1/u;f*=v,h*=v,d=f*(f+o*h+2*a)+h*(o*f+h+2*l)+c}else h=r,f=Math.max(0,-(o*h+a)),d=-f*f+h*(h+2*l)+c;else h=-r,f=Math.max(0,-(o*h+a)),d=-f*f+h*(h+2*l)+c;else h<=-p?(f=Math.max(0,-(-o*r+a)),h=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c):h<=p?(f=0,h=Math.min(Math.max(-r,-l),r),d=h*(h+2*l)+c):(f=Math.max(0,-(o*r+a)),h=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c);else h=o>0?-r:r,f=Math.max(0,-(o*h+a)),d=-f*f+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(jc).addScaledVector(ua,h),d}intersectSphere(t,e){if(t.radius<0)return null;Ci.subVectors(t.center,this.origin);let n=Ci.dot(this.direction),s=Ci.dot(Ci)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,s=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,s=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,o=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,o=(t.min.y-h.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(a=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Ci)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,f=t.x-o.x,h=t.y-o.y,d=t.z-o.z,p=e.x-o.x,v=e.y-o.y,m=e.z-o.z,g=n.x-o.x,_=n.y-o.y,T=n.z-o.z,M=Math.abs(l),w=Math.abs(c),S=Math.abs(u),x,E,I,R,q,U,N,B,D,k,V,J;if(M>=w&&M>=S?(I=l,U=f,D=p,J=g,l>=0?(x=c,E=u,R=h,q=d,N=v,B=m,k=_,V=T):(x=u,E=c,R=d,q=h,N=m,B=v,k=T,V=_)):w>=S?(I=c,U=h,D=v,J=_,c>=0?(x=u,E=l,R=d,q=f,N=m,B=p,k=T,V=g):(x=l,E=u,R=f,q=d,N=p,B=m,k=g,V=T)):(I=u,U=d,D=m,J=T,u>=0?(x=l,E=c,R=f,q=h,N=p,B=v,k=g,V=_):(x=c,E=l,R=h,q=f,N=v,B=p,k=_,V=g)),I===0)return null;let C=x/I,F=E/I,W=1/I,A=R-C*U,H=q-F*U,P=N-C*D,O=B-F*D,Y=k-C*J,$=V-F*J,et=Y*O-$*P,ot=A*$-H*Y,lt=P*H-O*A;if(s){if(et<0||ot<0||lt<0)return null}else if((et<0||ot<0||lt<0)&&(et>0||ot>0||lt>0))return null;let at=et+ot+lt;if(at===0)return null;let pt=W*(et*U+ot*D+lt*J);return(at>0?pt<0:pt>0)?null:this.at(pt/at,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},fr=class extends $i{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Xt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ie,this.combine=gu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},yf=new Ft,_s=new uo,fa=new Ii,Mf=new G,da=new G,pa=new G,ma=new G,Sf=new G,bf=new G,Ef=new G,ga=new Rt,xa=new Rt,va=new Rt,tu=new de,_a=new de,Tf=new G,ya=new G,Ot=class extends Kn{constructor(t=new Ne,e=new fr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(o&&l){_a.setScalar(0);for(let c=0,u=o.length;c<u;c++){let f=l[c];f!==0&&(tu.fromBufferAttribute(o[c],e),a?_a.addScaledVector(tu,f):_a.addScaledVector(tu.sub(n),f))}n.add(_a)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fa.copy(n.boundingSphere),fa.applyMatrix4(r),_s.copy(t.ray).recast(t.near),!(fa.containsPoint(_s.origin)===!1&&(_s.intersectSphere(fa,Mf)===null||_s.origin.distanceToSquared(Mf)>(t.far-t.near)**2))&&(yf.copy(r).invert(),_s.copy(t.ray).applyMatrix4(yf),!(n.boundingBox!==null&&_s.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,_s)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,v=h.length;p<v;p++){let m=h[p],g=o[m.materialIndex],_=Math.max(m.start,d.start),T=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let M=_,w=T;M<w;M+=3){let S=a.getX(M),x=a.getX(M+1),E=a.getX(M+2);s=Ma(this,g,t,n,c,u,f,S,x,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(a.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let _=a.getX(m),T=a.getX(m+1),M=a.getX(m+2);s=Ma(this,o,t,n,c,u,f,_,T,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,v=h.length;p<v;p++){let m=h[p],g=o[m.materialIndex],_=Math.max(m.start,d.start),T=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let M=_,w=T;M<w;M+=3){let S=M,x=M+1,E=M+2;s=Ma(this,g,t,n,c,u,f,S,x,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let _=m,T=m+1,M=m+2;s=Ma(this,o,t,n,c,u,f,_,T,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function b0(i,t,e,n,s,r,o,a){let l;if(t.side===dn?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Mn,a),l===null)return null;ya.copy(a),ya.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(ya);return c<e.near||c>e.far?null:{distance:c,point:ya.clone(),object:i}}function Ma(i,t,e,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,da),i.getVertexAttribute("position",l,pa),i.getVertexAttribute("position",c,ma);let u=b0(i,t,e,n,da,pa,ma,Tf);if(u){let f=new G;ao.getBarycoord(Tf,da,pa,ma,f),s&&(i.getVertexAttribute("uv",a,ga),i.getVertexAttribute("uv",l,xa),i.getVertexAttribute("uv",c,va),u.uv=new Rt().addScaledVector(ga,f.x).addScaledVector(xa,f.y).addScaledVector(va,f.z)),r&&(i.getVertexAttribute("uv1",a,ga),i.getVertexAttribute("uv1",l,xa),i.getVertexAttribute("uv1",c,va),u.uv1=new Rt().addScaledVector(ga,f.x).addScaledVector(xa,f.y).addScaledVector(va,f.z)),o&&(i.getVertexAttribute("normal",a,Sf),i.getVertexAttribute("normal",l,bf),i.getVertexAttribute("normal",c,Ef),u.normal=new G().addScaledVector(Sf,f.x).addScaledVector(bf,f.y).addScaledVector(Ef,f.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:l,c,normal:new G,materialIndex:0};ao.getNormal(da,pa,ma,h.normal),u.face=h,u.barycoord=f}return u}var di=class extends cn{constructor(t=null,e=1,n=1,s,r,o,a,l,c=ve,u=ve,f,h){super(null,o,a,l,c,u,s,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qn=class extends Kt{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},er=new Ft,wf=new Ft,Sa=[],Af=new fi,E0=new Ft,to=new Ot,eo=new Ii,jn=class extends Ot{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Qn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,E0)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new fi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,er),Af.copy(t.boundingBox).applyMatrix4(er),this.boundingBox.union(Af)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ii),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,er),eo.copy(t.boundingSphere).applyMatrix4(er),this.boundingSphere.union(eo)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(to.geometry=this.geometry,to.material=this.material,to.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),eo.copy(this.boundingSphere),eo.applyMatrix4(n),t.ray.intersectsSphere(eo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,er),wf.multiplyMatrices(n,er),to.matrixWorld=wf,to.raycast(t,Sa);for(let o=0,a=Sa.length;o<a;o++){let l=Sa[o];l.instanceId=r,l.object=this,e.push(l)}Sa.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Qn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new di(new Float32Array(s*this.count),s,this.count,yr,gn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ys=new Ii,T0=new Rt(.5,.5),ba=new G,Ss=class{constructor(t=new $n,e=new $n,n=new $n,s=new $n,r=new $n,o=new $n){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Un,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],f=r[5],h=r[6],d=r[7],p=r[8],v=r[9],m=r[10],g=r[11],_=r[12],T=r[13],M=r[14],w=r[15];if(s[0].setComponents(c-o,d-u,g-p,w-_).normalize(),s[1].setComponents(c+o,d+u,g+p,w+_).normalize(),s[2].setComponents(c+a,d+f,g+v,w+T).normalize(),s[3].setComponents(c-a,d-f,g-v,w-T).normalize(),n)s[4].setComponents(l,h,m,M).normalize(),s[5].setComponents(c-l,d-h,g-m,w-M).normalize();else if(s[4].setComponents(c-l,d-h,g-m,w-M).normalize(),e===Un)s[5].setComponents(c+l,d+h,g+m,w+M).normalize();else if(e===so)s[5].setComponents(l,h,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ys.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ys.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ys)}intersectsSprite(t){ys.center.set(0,0,0);let e=T0.distanceTo(t.center);return ys.radius=.7071067811865476+e,ys.applyMatrix4(t.matrixWorld),this.intersectsSphere(ys)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ba.x=s.normal.x>0?t.max.x:t.min.x,ba.y=s.normal.y>0?t.max.y:t.min.y,ba.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ba)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Rf=new Ft,Xa=class i{constructor(){this.coordinateSystem=Un,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Rf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ss),n[s].setFromProjectionMatrix(Rf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Ss),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Ya=class extends $i{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Xt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Cf=new Ft,lu=new uo,Ea=new Ii,Ta=new G,ho=class extends Kn{constructor(t=new Ne,e=new Ya){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ea.copy(n.boundingSphere),Ea.applyMatrix4(s),Ea.radius+=r,t.ray.intersectsSphere(Ea)===!1)return;Cf.copy(s).invert(),lu.copy(t.ray).applyMatrix4(Cf);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=n.index,f=n.attributes.position;if(c!==null){let h=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=h,v=d;p<v;p++){let m=c.getX(p);Ta.fromBufferAttribute(f,m),Lf(Ta,m,l,s,t,e,this)}}else{let h=Math.max(0,o.start),d=Math.min(f.count,o.start+o.count);for(let p=h,v=d;p<v;p++)Ta.fromBufferAttribute(f,p),Lf(Ta,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Lf(i,t,e,n,s,r,o){let a=lu.distanceSqToPoint(i);if(a<e){let l=new G;lu.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var fo=class extends cn{constructor(t=[],e=Ni,n,s,r,o,a,l,c,u){super(t,e,n,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},bs=class extends cn{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var An=class extends cn{constructor(t,e,n=mn,s,r,o,a=ve,l=ve,c,u=ui,f=1){if(u!==ui&&u!==pi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:f};super(h,s,r,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ur(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},po=class extends An{constructor(t,e=mn,n=Ni,s,r,o=ve,a=ve,l,c=ui){let u={width:t,height:t,depth:1},f=[u,u,u,u,u,u];super(t,t,e,n,s,r,o,a,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},mo=class extends cn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},dr=class i extends Ne{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],f=[],h=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new We(c,3)),this.setAttribute("normal",new We(u,3)),this.setAttribute("uv",new We(f,2));function p(v,m,g,_,T,M,w,S,x,E,I){let R=M/x,q=w/E,U=M/2,N=w/2,B=S/2,D=x+1,k=E+1,V=0,J=0,C=new G;for(let F=0;F<k;F++){let W=F*q-N;for(let A=0;A<D;A++){let H=A*R-U;C[v]=H*_,C[m]=W*T,C[g]=B,c.push(C.x,C.y,C.z),C[v]=0,C[m]=0,C[g]=S>0?1:-1,u.push(C.x,C.y,C.z),f.push(A/x),f.push(1-F/E),V+=1}}for(let F=0;F<E;F++)for(let W=0;W<x;W++){let A=h+W+D*F,H=h+W+D*(F+1),P=h+(W+1)+D*(F+1),O=h+(W+1)+D*F;l.push(A,H,O),l.push(H,P,O),J+=6}a.addGroup(d,J,I),d+=J,h+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var go=class i extends Ne{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],l=[],c=new G,u=new Rt;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let f=0,h=3;f<=e;f++,h+=3){let d=n+f/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),u.x=(o[h]/t+1)/2,u.y=(o[h+1]/t+1)/2,l.push(u.x,u.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new We(o,3)),this.setAttribute("normal",new We(a,3)),this.setAttribute("uv",new We(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}};var Za=class i extends Ne{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),u(),this.setAttribute("position",new We(r,3)),this.setAttribute("normal",new We(r.slice(),3)),this.setAttribute("uv",new We(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let T=new G,M=new G,w=new G;for(let S=0;S<e.length;S+=3)d(e[S+0],T),d(e[S+1],M),d(e[S+2],w),l(T,M,w,_)}function l(_,T,M,w){let S=w+1,x=[];for(let E=0;E<=S;E++){x[E]=[];let I=_.clone().lerp(M,E/S),R=T.clone().lerp(M,E/S),q=S-E;for(let U=0;U<=q;U++)U===0&&E===S?x[E][U]=I:x[E][U]=I.clone().lerp(R,U/q)}for(let E=0;E<S;E++)for(let I=0;I<2*(S-E)-1;I++){let R=Math.floor(I/2);I%2===0?(h(x[E][R+1]),h(x[E+1][R]),h(x[E][R])):(h(x[E][R+1]),h(x[E+1][R+1]),h(x[E+1][R]))}}function c(_){let T=new G;for(let M=0;M<r.length;M+=3)T.x=r[M+0],T.y=r[M+1],T.z=r[M+2],T.normalize().multiplyScalar(_),r[M+0]=T.x,r[M+1]=T.y,r[M+2]=T.z}function u(){let _=new G;for(let T=0;T<r.length;T+=3){_.x=r[T+0],_.y=r[T+1],_.z=r[T+2];let M=m(_)/2/Math.PI+.5,w=g(_)/Math.PI+.5;o.push(M,1-w)}p(),f()}function f(){for(let _=0;_<o.length;_+=6){let T=o[_+0],M=o[_+2],w=o[_+4],S=Math.max(T,M,w),x=Math.min(T,M,w);S>.9&&x<.1&&(T<.2&&(o[_+0]+=1),M<.2&&(o[_+2]+=1),w<.2&&(o[_+4]+=1))}}function h(_){r.push(_.x,_.y,_.z)}function d(_,T){let M=_*3;T.x=t[M+0],T.y=t[M+1],T.z=t[M+2]}function p(){let _=new G,T=new G,M=new G,w=new G,S=new Rt,x=new Rt,E=new Rt;for(let I=0,R=0;I<r.length;I+=9,R+=6){_.set(r[I+0],r[I+1],r[I+2]),T.set(r[I+3],r[I+4],r[I+5]),M.set(r[I+6],r[I+7],r[I+8]),S.set(o[R+0],o[R+1]),x.set(o[R+2],o[R+3]),E.set(o[R+4],o[R+5]),w.copy(_).add(T).add(M).divideScalar(3);let q=m(w);v(S,R+0,_,q),v(x,R+2,T,q),v(E,R+4,M,q)}}function v(_,T,M,w){w<0&&_.x===1&&(o[T]=_.x-1),M.x===0&&M.z===0&&(o[T]=w/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function g(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Ja=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Vt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let u=n[s],h=n[s+1]-u,d=(o-u)/h;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new Rt:new G);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new G,s=[],r=[],o=[],a=new G,l=new Ft;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new G)}r[0]=new G,o[0]=new G;let c=Number.MAX_VALUE,u=Math.abs(s[0].x),f=Math.abs(s[0].y),h=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),h<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(te(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,p))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(te(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function Ou(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,u,f){let h=(o-r)/c-(a-r)/(c+u)+(a-o)/u,d=(a-o)/u-(l-o)/(u+f)+(l-a)/f;h*=u,d*=u,s(o,a,h,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Pf=new G,If=new G,eu=new Ou,nu=new Ou,iu=new Ou,Es=class extends Ja{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new G){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,u;this.closed||a>0?c=s[(a-1)%r]:(If.subVectors(s[0],s[1]).add(s[0]),c=If);let f=s[a%r],h=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(Pf.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Pf),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(f),d),v=Math.pow(f.distanceToSquared(h),d),m=Math.pow(h.distanceToSquared(u),d);v<1e-4&&(v=1),p<1e-4&&(p=v),m<1e-4&&(m=v),eu.initNonuniformCatmullRom(c.x,f.x,h.x,u.x,p,v,m),nu.initNonuniformCatmullRom(c.y,f.y,h.y,u.y,p,v,m),iu.initNonuniformCatmullRom(c.z,f.z,h.z,u.z,p,v,m)}else this.curveType==="catmullrom"&&(eu.initCatmullRom(c.x,f.x,h.x,u.x,this.tension),nu.initCatmullRom(c.y,f.y,h.y,u.y,this.tension),iu.initCatmullRom(c.z,f.z,h.z,u.z,this.tension));return n.set(eu.calc(l),nu.calc(l),iu.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new G().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var xo=class i extends Za{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Ts=class i extends Ne{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,f=t/a,h=e/l,d=[],p=[],v=[],m=[];for(let g=0;g<u;g++){let _=g*h-o;for(let T=0;T<c;T++){let M=T*f-r;p.push(M,-_,0),v.push(0,0,1),m.push(T/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let _=0;_<a;_++){let T=_+c*g,M=_+c*(g+1),w=_+1+c*(g+1),S=_+1+c*g;d.push(T,M,S),d.push(M,w,S)}this.setIndex(d),this.setAttribute("position",new We(p,3)),this.setAttribute("normal",new We(v,3)),this.setAttribute("uv",new We(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};function Is(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Nf(s))s.isRenderTargetTexture?(Vt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Nf(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function un(i){let t={};for(let e=0;e<i.length;e++){let n=Is(i[e]);for(let s in n)t[s]=n[s]}return t}function Nf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function w0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Bu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Md={clone:Is,merge:un},A0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,R0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ge=class extends $i{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=A0,this.fragmentShader=R0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Is(t.uniforms),this.uniformsGroups=w0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Xt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Rt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new G().fromArray(s.value);break;case"v4":this.uniforms[n].value=new de().fromArray(s.value);break;case"m3":this.uniforms[n].value=new It().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Ft().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},pr=class extends ge{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var $a=class extends $i{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ad,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Ka=class extends $i{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function nr(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function wa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ki=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Qa=class extends Ki{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ru,endingEnd:ru}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ou:r=t,a=2*e-n;break;case au:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ou:o=t,l=2*n-e;break;case au:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),v=p*p,m=v*p,g=-h*m+2*h*v-h*p,_=(1+h)*m+(-1.5-2*h)*v+(-.5+h)*p+1,T=(-1-d)*m+(1.5+d)*v+.5*p,M=d*m-d*v;for(let w=0;w!==a;++w)r[w]=g*o[u+w]+_*o[c+w]+T*o[l+w]+M*o[f+w];return r}},ja=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=(n-e)/(s-e),f=1-u;for(let h=0;h!==a;++h)r[h]=o[c+h]*f+o[l+h]*u;return r}},tl=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},el=class extends Ki{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this.inTangents,f=this.outTangents;if(!u||!f){let p=(n-e)/(s-e),v=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*v+o[l+m]*p;return r}let h=a*2,d=t-1;for(let p=0;p!==a;++p){let v=o[c+p],m=o[l+p],g=d*h+p*2,_=f[g],T=f[g+1],M=t*h+p*2,w=u[M],S=u[M+1],x=L0(n,e,_,w,s);r[p]=Sd(x,v,T,S,m)}return r}};function Sd(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function C0(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function L0(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=Sd(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let l=C0(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Rn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=nr(e,this.TimeBufferType),this.values=nr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:nr(t.times,Array),values:nr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),wa(t.settings)&&(n.settings={inTangents:nr(t.settings.inTangents,Array),outTangents:nr(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new tl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ja(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Qa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new el(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case no:e=this.InterpolantFactoryMethodDiscrete;break;case ka:e=this.InterpolantFactoryMethodLinear;break;case La:e=this.InterpolantFactoryMethodSmooth;break;case su:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Vt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return no;case this.InterpolantFactoryMethodLinear:return ka;case this.InterpolantFactoryMethodSmooth:return La;case this.InterpolantFactoryMethodBezier:return su}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;wa(this.settings)&&(Df(this.settings.inTangents,t),Df(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;wa(this.settings)&&(Uf(this.settings.inTangents,t),Uf(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(kt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){kt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){kt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&n0(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){kt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===La,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],u=t[a+1];if(c!==u&&(a!==1||c!==t[0]))if(s)l=!0;else{let f=a*n,h=f-n,d=f+n;for(let p=0;p!==n;++p){let v=e[f+p];if(v!==e[h+p]||v!==e[d+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let f=a*n,h=o*n;for(let d=0;d!==n;++d)e[h+d]=e[f+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,wa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Df(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Uf(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Rn.prototype.ValueTypeName="";Rn.prototype.TimeBufferType=Float32Array;Rn.prototype.ValueBufferType=Float32Array;Rn.prototype.DefaultInterpolation=ka;var Qi=class extends Rn{constructor(t,e,n){super(t,e,n)}};Qi.prototype.ValueTypeName="bool";Qi.prototype.ValueBufferType=Array;Qi.prototype.DefaultInterpolation=no;Qi.prototype.InterpolantFactoryMethodLinear=void 0;Qi.prototype.InterpolantFactoryMethodSmooth=void 0;var nl=class extends Rn{constructor(t,e,n,s){super(t,e,n,s)}};nl.prototype.ValueTypeName="color";var il=class extends Rn{constructor(t,e,n,s){super(t,e,n,s)}};il.prototype.ValueTypeName="number";var sl=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let u=c+a;c!==u;c+=4)On.slerpFlat(r,0,o,c-a,o,c,l);return r}},vo=class extends Rn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new sl(this.times,this.values,this.getValueSize(),t)}};vo.prototype.ValueTypeName="quaternion";vo.prototype.InterpolantFactoryMethodSmooth=void 0;var ji=class extends Rn{constructor(t,e,n){super(t,e,n)}};ji.prototype.ValueTypeName="string";ji.prototype.ValueBufferType=Array;ji.prototype.DefaultInterpolation=no;ji.prototype.InterpolantFactoryMethodLinear=void 0;ji.prototype.InterpolantFactoryMethodSmooth=void 0;var rl=class extends Rn{constructor(t,e,n,s){super(t,e,n,s)}};rl.prototype.ValueTypeName="vector";var Ia={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(Ff(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!Ff(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Ff(i){try{let t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var ol=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){let f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=c.length;f<h;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},bd=new ol,mr=class{constructor(t){this.manager=t!==void 0?t:bd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};mr.DEFAULT_MATERIAL_NAME="__DEFAULT";var ir=new WeakMap,al=class extends mr{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Ia.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let f=ir.get(o);f===void 0&&(f=[],ir.set(o,f)),f.push({onLoad:e,onError:s})}return o}let a=lr("img");function l(){u(),e&&e(this);let f=ir.get(this)||[];for(let h=0;h<f.length;h++){let d=f[h];d.onLoad&&d.onLoad(this)}ir.delete(this),r.manager.itemEnd(t)}function c(f){u(),s&&s(f),Ia.remove(`image:${t}`);let h=ir.get(this)||[];for(let d=0;d<h.length;d++){let p=h[d];p.onError&&p.onError(f)}ir.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Ia.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}};var _o=class extends mr{constructor(t){super(t)}load(t,e,n,s){let r=new cn,o=new al(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}};var Aa=new G,Ra=new On,li=new G,ws=class extends Kn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ft,this.projectionMatrix=new Ft,this.projectionMatrixInverse=new Ft,this.coordinateSystem=Un,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Aa,Ra,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Aa,Ra,li.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Aa,Ra,li),li.x===1&&li.y===1&&li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Aa,Ra,li.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Ji=new G,Of=new Rt,Bf=new Rt,fn=class extends ws{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Va*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ic*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Va*2*Math.atan(Math.tan(Ic*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ji.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ji.x,Ji.y).multiplyScalar(-t/Ji.z),Ji.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ji.x,Ji.y).multiplyScalar(-t/Ji.z)}getViewSize(t,e){return this.getViewBounds(t,Of,Bf),e.subVectors(Bf,Of)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ic*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var gr=class extends ws{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var As=class extends Ne{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var sr=-90,rr=1,ts=class extends Kn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new fn(sr,rr,t,e);s.layers=this.layers,this.add(s);let r=new fn(sr,rr,t,e);r.layers=this.layers,this.add(r);let o=new fn(sr,rr,t,e);o.layers=this.layers,this.add(o);let a=new fn(sr,rr,t,e);a.layers=this.layers,this.add(a);let l=new fn(sr,rr,t,e);l.layers=this.layers,this.add(l);let c=new fn(sr,rr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Un)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===so)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(f,h,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ll=class extends fn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var zu="\\[\\]\\.:\\/",P0=new RegExp("["+zu+"]","g"),Hu="[^"+zu+"]",I0="[^"+zu.replace("\\.","")+"]",N0=/((?:WC+[\/:])*)/.source.replace("WC",Hu),D0=/(WCOD+)?/.source.replace("WCOD",I0),U0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Hu),F0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Hu),O0=new RegExp("^"+N0+D0+U0+F0+"$"),B0=["material","materials","bones","map"],Ca=["__proto__","constructor","prototype"],cu=class{constructor(t,e,n){let s=n||Ee.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ee=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(P0,"")}static parseTrackName(t){let e=O0.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);B0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Vt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ca.includes(n)||Ca.includes(e.objectIndex)||Ca.includes(s)||Ca.includes(r)){kt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;kt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){kt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ee.Composite=cu;Ee.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ee.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ee.prototype.GetterByBindingType=[Ee.prototype._getValue_direct,Ee.prototype._getValue_array,Ee.prototype._getValue_arrayElement,Ee.prototype._getValue_toArray];Ee.prototype.SetterByBindingTypeAndVersioning=[[Ee.prototype._setValue_direct,Ee.prototype._setValue_direct_setNeedsUpdate,Ee.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_array,Ee.prototype._setValue_array_setNeedsUpdate,Ee.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_arrayElement,Ee.prototype._setValue_arrayElement_setNeedsUpdate,Ee.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_fromArray,Ee.prototype._setValue_fromArray_setNeedsUpdate,Ee.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var M1=new Float32Array(1);var uu=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function ku(i,t,e,n){let s=z0(n);switch(e){case Lu:return i*t;case yr:return i*t/s.components*s.byteLength;case dl:return i*t/s.components*s.byteLength;case is:return i*t*2/s.components*s.byteLength;case pl:return i*t*2/s.components*s.byteLength;case Pu:return i*t*3/s.components*s.byteLength;case en:return i*t*4/s.components*s.byteLength;case ml:return i*t*4/s.components*s.byteLength;case bo:case Eo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case To:case wo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case xl:case _l:return Math.max(i,16)*Math.max(t,8)/4;case gl:case vl:return Math.max(i,8)*Math.max(t,8)/2;case yl:case Ml:case bl:case El:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Sl:case Ao:case Tl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case wl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Al:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Rl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Cl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Ll:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Pl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Il:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Nl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Dl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ul:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Fl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ol:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Bl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case zl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Hl:case kl:case Vl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Gl:case Wl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ro:case ql:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function z0(i){switch(i){case pn:case wu:return{byteLength:1,components:1};case _r:case Au:case xn:return{byteLength:2,components:1};case hl:case fl:return{byteLength:2,components:4};case mn:case ul:case gn:return{byteLength:4,components:1};case Ru:case Cu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Vt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function qd(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function k0(i){let t=new WeakMap;function e(l,c){let u=l.array,f=l.usage,h=u.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,u,f),l.onUploadCallback();let p;if(u instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=i.HALF_FLOAT;else if(u instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=i.SHORT;else if(u instanceof Uint32Array)p=i.UNSIGNED_INT;else if(u instanceof Int32Array)p=i.INT;else if(u instanceof Int8Array)p=i.BYTE;else if(u instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:d,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:h}}function n(l,c,u){let f=c.array,h=c.updateRanges;if(i.bindBuffer(u,l),h.length===0)i.bufferSubData(u,0,f);else{h.sort(s);let d=0;for(let p=1;p<h.length;p++){let v=h[d],m=h[p];m.start<=v.start+v.count+1?v.count=Math.max(v.count,m.start+m.count-v.start):(++d,h[d]=m)}h.length=d+1;for(let p=0,v=h.length;p<v;p++){let m=h[p];i.bufferSubData(u,m.start*f.BYTES_PER_ELEMENT,f,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let f=t.get(l);(!f||f.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let u=t.get(l);if(u===void 0)t.set(l,e(l,c));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,l,c),u.version=l.version}}return{get:r,remove:o,update:a}}var V0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,G0=`#ifdef USE_ALPHAHASH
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
#endif`,W0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,q0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,X0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Y0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Z0=`#ifdef USE_AOMAP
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
#endif`,J0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$0=`#ifdef USE_BATCHING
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
#endif`,K0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Q0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,j0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,tm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,em=`#ifdef USE_IRIDESCENCE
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
#endif`,nm=`#ifdef USE_BUMPMAP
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
#endif`,im=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,sm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,om=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,am=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,lm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,cm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,um=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,hm=`#define PI 3.141592653589793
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
} // validated`,fm=`vec3 transformedNormal = objectNormal;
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
#endif`,dm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,pm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,mm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,gm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,xm="gl_FragColor = linearToOutputTexel( gl_FragColor );",vm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_m=`#ifdef USE_ENVMAP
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
#endif`,ym=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Mm=`#ifdef USE_ENVMAP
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
#endif`,Sm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bm=`#ifdef USE_ENVMAP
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
#endif`,Em=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Tm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,wm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Am=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Rm=`#ifdef USE_GRADIENTMAP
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
}`,Cm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Lm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Pm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Im=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Nm=`#ifdef USE_ANISOTROPY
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
#endif`,Dm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Um=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Fm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Om=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Bm=`PhysicalMaterial material;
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
#endif`,zm=`uniform sampler2D dfgLUT;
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
}`,Hm=`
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
#endif`,km=`#if defined( RE_IndirectDiffuse )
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
#endif`,Vm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Gm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Wm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,qm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ym=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Zm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Jm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$m=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Km=`#if defined( USE_POINTS_UV )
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
#endif`,Qm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,tg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,eg=`#if defined( USE_MORPHCOLORS )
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
#endif`,ng=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ig=`#ifdef USE_MORPHTARGETS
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
#endif`,sg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,og=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ag=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ug=`#ifdef USE_NORMALMAP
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
#endif`,hg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,fg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,dg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,pg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,mg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,gg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,xg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,vg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,_g=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,yg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Mg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Sg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Eg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Tg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,wg=`float getShadowMask() {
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
}`,Ag=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Rg=`#ifdef USE_SKINNING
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
#endif`,Cg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Lg=`#ifdef USE_SKINNING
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
#endif`,Pg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ig=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ng=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Dg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ug=`#ifdef USE_TRANSMISSION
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
#endif`,Fg=`#ifdef USE_TRANSMISSION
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
#endif`,Og=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Bg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Hg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,kg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Vg=`uniform sampler2D t2D;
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
}`,Gg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Wg=`uniform float backgroundBlurriness;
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
}`,qg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yg=`#include <common>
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
}`,Zg=`#if DEPTH_PACKING == 3200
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
}`,Jg=`#define DISTANCE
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
}`,$g=`#define DISTANCE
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
}`,Kg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Qg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jg=`uniform float scale;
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
}`,tx=`uniform vec3 diffuse;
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
}`,ex=`#include <common>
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
}`,nx=`uniform vec3 diffuse;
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
}`,ix=`#define LAMBERT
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
}`,sx=`#define LAMBERT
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
}`,rx=`#define MATCAP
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
}`,ox=`#define MATCAP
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
}`,ax=`#define NORMAL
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
}`,lx=`#define NORMAL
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
}`,cx=`#define PHONG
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
}`,ux=`#define PHONG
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
}`,hx=`#define STANDARD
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
}`,fx=`#define STANDARD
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
}`,dx=`#define TOON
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
}`,px=`#define TOON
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
}`,mx=`uniform float size;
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
}`,gx=`uniform vec3 diffuse;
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
}`,xx=`#include <common>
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
}`,vx=`uniform vec3 color;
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
}`,_x=`uniform float rotation;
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
}`,yx=`uniform vec3 diffuse;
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
}`,Jt={alphahash_fragment:V0,alphahash_pars_fragment:G0,alphamap_fragment:W0,alphamap_pars_fragment:q0,alphatest_fragment:X0,alphatest_pars_fragment:Y0,aomap_fragment:Z0,aomap_pars_fragment:J0,batching_pars_vertex:$0,batching_vertex:K0,begin_vertex:Q0,beginnormal_vertex:j0,bsdfs:tm,iridescence_fragment:em,bumpmap_pars_fragment:nm,clipping_planes_fragment:im,clipping_planes_pars_fragment:sm,clipping_planes_pars_vertex:rm,clipping_planes_vertex:om,color_fragment:am,color_pars_fragment:lm,color_pars_vertex:cm,color_vertex:um,common:hm,defaultnormal_vertex:fm,displacementmap_pars_vertex:dm,displacementmap_vertex:pm,emissivemap_fragment:mm,emissivemap_pars_fragment:gm,colorspace_fragment:xm,colorspace_pars_fragment:vm,envmap_fragment:_m,envmap_common_pars_fragment:ym,envmap_pars_fragment:Mm,envmap_pars_vertex:Sm,envmap_physical_pars_fragment:Nm,envmap_vertex:bm,fog_vertex:Em,fog_pars_vertex:Tm,fog_fragment:wm,fog_pars_fragment:Am,gradientmap_pars_fragment:Rm,lightmap_pars_fragment:Cm,lights_lambert_fragment:Lm,lights_lambert_pars_fragment:Pm,lights_pars_begin:Im,lights_toon_fragment:Dm,lights_toon_pars_fragment:Um,lights_phong_fragment:Fm,lights_phong_pars_fragment:Om,lights_physical_fragment:Bm,lights_physical_pars_fragment:zm,lights_fragment_begin:Hm,lights_fragment_maps:km,lights_fragment_end:Vm,lightprobes_pars_fragment:Gm,logdepthbuf_fragment:Wm,logdepthbuf_pars_fragment:qm,logdepthbuf_pars_vertex:Xm,logdepthbuf_vertex:Ym,map_fragment:Zm,map_pars_fragment:Jm,map_particle_fragment:$m,map_particle_pars_fragment:Km,metalnessmap_fragment:Qm,metalnessmap_pars_fragment:jm,morphinstance_vertex:tg,morphcolor_vertex:eg,morphnormal_vertex:ng,morphtarget_pars_vertex:ig,morphtarget_vertex:sg,normal_fragment_begin:rg,normal_fragment_maps:og,normal_pars_fragment:ag,normal_pars_vertex:lg,normal_vertex:cg,normalmap_pars_fragment:ug,clearcoat_normal_fragment_begin:hg,clearcoat_normal_fragment_maps:fg,clearcoat_pars_fragment:dg,iridescence_pars_fragment:pg,opaque_fragment:mg,packing:gg,premultiplied_alpha_fragment:xg,project_vertex:vg,dithering_fragment:_g,dithering_pars_fragment:yg,roughnessmap_fragment:Mg,roughnessmap_pars_fragment:Sg,shadowmap_pars_fragment:bg,shadowmap_pars_vertex:Eg,shadowmap_vertex:Tg,shadowmask_pars_fragment:wg,skinbase_vertex:Ag,skinning_pars_vertex:Rg,skinning_vertex:Cg,skinnormal_vertex:Lg,specularmap_fragment:Pg,specularmap_pars_fragment:Ig,tonemapping_fragment:Ng,tonemapping_pars_fragment:Dg,transmission_fragment:Ug,transmission_pars_fragment:Fg,uv_pars_fragment:Og,uv_pars_vertex:Bg,uv_vertex:zg,worldpos_vertex:Hg,background_vert:kg,background_frag:Vg,backgroundCube_vert:Gg,backgroundCube_frag:Wg,cube_vert:qg,cube_frag:Xg,depth_vert:Yg,depth_frag:Zg,distance_vert:Jg,distance_frag:$g,equirect_vert:Kg,equirect_frag:Qg,linedashed_vert:jg,linedashed_frag:tx,meshbasic_vert:ex,meshbasic_frag:nx,meshlambert_vert:ix,meshlambert_frag:sx,meshmatcap_vert:rx,meshmatcap_frag:ox,meshnormal_vert:ax,meshnormal_frag:lx,meshphong_vert:cx,meshphong_frag:ux,meshphysical_vert:hx,meshphysical_frag:fx,meshtoon_vert:dx,meshtoon_frag:px,points_vert:mx,points_frag:gx,shadow_vert:xx,shadow_frag:vx,sprite_vert:_x,sprite_frag:yx},Ns=class extends je{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new fo(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new dr(5,5,5),r=new ge({name:"CubemapFromEquirect",uniforms:Is(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:dn,blending:Rs});r.uniforms.tEquirect.value=e;let o=new Ot(s,r),a=e.minFilter;return e.minFilter===tn&&(e.minFilter=Ce),new ts(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},$l=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new ts(1,10,null),this._boxMesh=new Ot(new dr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ni||t.mapping===ns?(this._cubemapMaterial===null&&(this._cubemapMaterial=Td(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ed(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Td(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ed(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Kl(i,t,e){return new Ns(i,{minFilter:tn,generateMipmaps:t,type:xn,colorSpace:Ms,depthBuffer:e})}function Sr(i,t,e){return new ge({name:i,uniforms:t,vertexShader:Jt.cube_vert,fragmentShader:e,side:dn,blending:Rs,depthTest:!1,depthWrite:!1})}function Ed(i){return Sr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Td(i){return Sr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Mx=256,wd=256,Sx=512,Wu=class{constructor(t){this._cubeMapGenerator=new $l(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(Yl(6/r),16),Mx),a=Math.min(2*o,wd),l=2/a,c=2/o,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=Kl(o,!1,!1),n.texture.minFilter=Ce);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=bx());let h=this._blurMaterial.uniforms;return h.envMap.value=f.texture,h.falloff.value=-.5/(u*u),h.level.value=Math.log2(f.width/a),h.sourceSize.value=a,h.radius.value=o>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Ni||t.mapping===ns?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Yl(s),wd),Sx);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Kl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function bx(){return Sr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Et={common:{diffuse:{value:new Xt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new It}},envmap:{envMap:{value:null},envMapRotation:{value:new It},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new It}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new It}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new It},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new It},normalScale:{value:new Rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new It},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new It}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new It}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new It}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Xt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0},uvTransform:{value:new It}},sprite:{diffuse:{value:new Xt(16777215)},opacity:{value:1},center:{value:new Rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}}},gi={basic:{uniforms:un([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:un([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Xt(0)},envMapIntensity:{value:1}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:un([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Xt(0)},specular:{value:new Xt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:un([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new Xt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:un([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new Xt(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:un([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:un([Et.points,Et.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:un([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:un([Et.common,Et.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:un([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:un([Et.sprite,Et.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new It},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new It}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distance:{uniforms:un([Et.common,Et.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distance_vert,fragmentShader:Jt.distance_frag},shadow:{uniforms:un([Et.lights,Et.fog,{color:{value:new Xt(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};gi.physical={uniforms:un([gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new It},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new It},clearcoatNormalScale:{value:new Rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new It},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new It},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new It},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new It},sheen:{value:0},sheenColor:{value:new Xt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new It},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new It},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new It},transmissionSamplerSize:{value:new Rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new It},attenuationDistance:{value:0},attenuationColor:{value:new Xt(0)},specularColor:{value:new Xt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new It},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new It},anisotropyVector:{value:new Rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new It}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};var Zl={r:0,b:0,g:0},Ex=new Ft,Xd=new It;Xd.set(-1,0,0,0,1,0,0,0,1);function Tx(i,t,e,n,s,r){let o=new Xt(0),a=s===!0?0:1,l,c,u=null,f=0,h=null,d=new WeakMap,p=null;function v(w){let S=w.isScene===!0?w.background:null;if(S&&S.isTexture){let x=S.mapping;(x===Ni||x===ns||x===Mo||x===So)&&w.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=m(w):S=t.get(S)}return S}function m(w){let S=w.background,x=d.get(w);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},d.set(w,x));let E=w.backgroundBlurriness;if(x.texture!==S||x.version!==S.pmremVersion||x.blurriness!==E){let I=S.image;if(!(I&&(S.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new Wu(i)),x.renderTarget=p.fromTexture(S,E,x.renderTarget),x.texture!==S&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),S.addEventListener("dispose",x.onTextureDispose),x.texture=S),x.version=S.pmremVersion,x.blurriness=E}return x.renderTarget.texture}function g(w){let S=!1,x=v(w);x===null?T(o,a):x&&x.isColor&&(T(x,1),S=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(w,S){let x=v(S);x&&x.isCubeTexture?(c===void 0&&(c=new Ot(new dr(1,1,1),new ge({name:"BackgroundCubeMaterial",uniforms:Is(gi.backgroundCube.uniforms),vertexShader:gi.backgroundCube.vertexShader,fragmentShader:gi.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,I,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Ex.makeRotationFromEuler(S.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Xd),c.material.toneMapped=oe.getTransfer(x.colorSpace)!==me,(u!==x||f!==x.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=x,f=x.version,h=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Ot(new Ts(2,2),new ge({name:"BackgroundMaterial",uniforms:Is(gi.background.uniforms),vertexShader:gi.background.vertexShader,fragmentShader:gi.background.fragmentShader,side:Mn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=oe.getTransfer(x.colorSpace)!==me,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||f!==x.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=x,f=x.version,h=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function T(w,S){w.getRGB(Zl,Bu(i)),e.buffers.color.setClear(Zl.r,Zl.g,Zl.b,S,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(w,S=1){o.set(w),a=S,T(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(w){a=w,T(o,a)},render:g,addToRenderList:_,dispose:M}}function wx(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,o=!1;function a(q,U,N,B,D){let k=!1,V=f(q,B,N,U);r!==V&&(r=V,c(r.object)),k=d(q,B,N,D),k&&p(q,B,N,D),D!==null&&t.update(D,i.ELEMENT_ARRAY_BUFFER),(k||o)&&(o=!1,M(q,U,N,B),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return i.createVertexArray()}function c(q){return i.bindVertexArray(q)}function u(q){return i.deleteVertexArray(q)}function f(q,U,N,B){let D=B.wireframe===!0,k=n[U.id];k===void 0&&(k={},n[U.id]=k);let V=q.isInstancedMesh===!0?q.id:0,J=k[V];J===void 0&&(J={},k[V]=J);let C=J[N.id];C===void 0&&(C={},J[N.id]=C);let F=C[D];return F===void 0&&(F=h(l()),C[D]=F),F}function h(q){let U=[],N=[],B=[];for(let D=0;D<e;D++)U[D]=0,N[D]=0,B[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:N,attributeDivisors:B,object:q,attributes:{},index:null}}function d(q,U,N,B){let D=r.attributes,k=U.attributes,V=0,J=N.getAttributes();for(let C in J)if(J[C].location>=0){let W=D[C],A=k[C];if(A===void 0&&(C==="instanceMatrix"&&q.instanceMatrix&&(A=q.instanceMatrix),C==="instanceColor"&&q.instanceColor&&(A=q.instanceColor)),W===void 0||W.attribute!==A||A&&W.data!==A.data)return!0;V++}return r.attributesNum!==V||r.index!==B}function p(q,U,N,B){let D={},k=U.attributes,V=0,J=N.getAttributes();for(let C in J)if(J[C].location>=0){let W=k[C];W===void 0&&(C==="instanceMatrix"&&q.instanceMatrix&&(W=q.instanceMatrix),C==="instanceColor"&&q.instanceColor&&(W=q.instanceColor));let A={};A.attribute=W,W&&W.data&&(A.data=W.data),D[C]=A,V++}r.attributes=D,r.attributesNum=V,r.index=B}function v(){let q=r.newAttributes;for(let U=0,N=q.length;U<N;U++)q[U]=0}function m(q){g(q,0)}function g(q,U){let N=r.newAttributes,B=r.enabledAttributes,D=r.attributeDivisors;N[q]=1,B[q]===0&&(i.enableVertexAttribArray(q),B[q]=1),D[q]!==U&&(i.vertexAttribDivisor(q,U),D[q]=U)}function _(){let q=r.newAttributes,U=r.enabledAttributes;for(let N=0,B=U.length;N<B;N++)U[N]!==q[N]&&(i.disableVertexAttribArray(N),U[N]=0)}function T(q,U,N,B,D,k,V){V===!0?i.vertexAttribIPointer(q,U,N,D,k):i.vertexAttribPointer(q,U,N,B,D,k)}function M(q,U,N,B){v();let D=B.attributes,k=N.getAttributes(),V=U.defaultAttributeValues;for(let J in k){let C=k[J];if(C.location>=0){let F=D[J];if(F===void 0&&(J==="instanceMatrix"&&q.instanceMatrix&&(F=q.instanceMatrix),J==="instanceColor"&&q.instanceColor&&(F=q.instanceColor)),F!==void 0){let W=F.normalized,A=F.itemSize,H=t.get(F);if(H===void 0)continue;let P=H.buffer,O=H.type,Y=H.bytesPerElement,$=O===i.INT||O===i.UNSIGNED_INT||F.gpuType===ul;if(F.isInterleavedBufferAttribute){let et=F.data,ot=et.isInterleavedBuffer===!0?et.stride:et.itemSize,lt=F.offset;if(et.isInstancedInterleavedBuffer||et.isInstancedBufferAttribute){for(let at=0;at<C.locationSize;at++)g(C.location+at,et.meshPerAttribute);q.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=et.meshPerAttribute*et.count)}else for(let at=0;at<C.locationSize;at++)m(C.location+at);i.bindBuffer(i.ARRAY_BUFFER,P);for(let at=0;at<C.locationSize;at++)T(C.location+at,A/C.locationSize,O,W,ot*Y,(lt+A/C.locationSize*at)*Y,$)}else{if(F.isInstancedBufferAttribute){for(let et=0;et<C.locationSize;et++)g(C.location+et,F.meshPerAttribute);q.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=F.meshPerAttribute*F.count)}else for(let et=0;et<C.locationSize;et++)m(C.location+et);i.bindBuffer(i.ARRAY_BUFFER,P);for(let et=0;et<C.locationSize;et++)T(C.location+et,A/C.locationSize,O,W,A*Y,A/C.locationSize*et*Y,$)}}else if(V!==void 0){let W=V[J];if(W!==void 0)switch(W.length){case 2:i.vertexAttrib2fv(C.location,W);break;case 3:i.vertexAttrib3fv(C.location,W);break;case 4:i.vertexAttrib4fv(C.location,W);break;default:i.vertexAttrib1fv(C.location,W)}}}}_()}function w(){I();for(let q in n){let U=n[q];for(let N in U){let B=U[N];for(let D in B){let k=B[D];for(let V in k)u(k[V].object),delete k[V];delete B[D]}}delete n[q]}}function S(q){if(n[q.id]===void 0)return;let U=n[q.id];for(let N in U){let B=U[N];for(let D in B){let k=B[D];for(let V in k)u(k[V].object),delete k[V];delete B[D]}}delete n[q.id]}function x(q){for(let U in n){let N=n[U];for(let B in N){let D=N[B];if(D[q.id]===void 0)continue;let k=D[q.id];for(let V in k)u(k[V].object),delete k[V];delete D[q.id]}}}function E(q){for(let U in n){let N=n[U],B=q.isInstancedMesh===!0?q.id:0,D=N[B];if(D!==void 0){for(let k in D){let V=D[k];for(let J in V)u(V[J].object),delete V[J];delete D[k]}delete N[B],Object.keys(N).length===0&&delete n[U]}}}function I(){R(),o=!0,r!==s&&(r=s,c(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:R,dispose:w,releaseStatesOfGeometry:S,releaseStatesOfObject:E,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:m,disableUnusedAttributes:_}}function Ax(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),e.update(c,n,u))}function a(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let h=0;for(let d=0;d<u;d++)h+=c[d];e.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Rx(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(x){return!(x!==en&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){let E=x===xn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==pn&&x!==gn&&!E&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(Vt("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Vt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Vt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:_,maxVaryings:T,maxFragmentUniforms:M,maxSamples:w,samples:S}}function Cx(i){let t=this,e=null,n=0,s=!1,r=!1,o=new $n,a=new It,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let d=f.length!==0||h||n!==0||s;return s=h,n=f.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){e=u(f,h,0)},this.setState=function(f,h,d){let p=f.clippingPlanes,v=f.clipIntersection,m=f.clipShadows,g=i.get(f);if(!s||p===null||p.length===0||r&&!m)r?u(null):c();else{let _=r?0:n,T=_*4,M=g.clippingState||null;l.value=M,M=u(p,h,T,d);for(let w=0;w!==T;++w)M[w]=e[w];g.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(f,h,d,p){let v=f!==null?f.length:0,m=null;if(v!==0){if(m=l.value,p!==!0||m===null){let g=d+v*4,_=h.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<g)&&(m=new Float32Array(g));for(let T=0,M=d;T!==v;++T,M+=4)o.copy(f[T]).applyMatrix4(_,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}var Ad=256,Lx=3,Px=20,Yd=256,Zd=16,Ix=3,Nx=new G,Dx=new Xt,Ql=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new $l(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=Nx}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,h=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor(Dx));let m=new ts(n,s,u);return m.position.copy(a),m.update(l,t),l.autoClear=f,l.autoClearColor=h,l.autoClearDepth=d,l.autoClearStencil=p,t.background=v,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Ad,Yl(t))}_fromTexture(t,e){t.mapping===Ni||t.mapping===ns?this._setSize(t.image.length===0?Ad:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Kl(t,!1,!1),n=Math.log2(t)-Lx;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Kl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ux(),this._integrationMaterial=Fx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Zd);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-Ix)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(Yd*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Ox());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function Ux(){return Sr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Yd}u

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
	`)}function Fx(){return Sr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Zd}},`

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
	`)}function Ox(){return Sr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Px}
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
	`)}function Bx(i){let t=new WeakMap,e=new WeakMap,n=null;function s(h,d=!1){return h==null?null:d?o(h):r(h)}function r(h){if(h&&h.isTexture){let d=h.mapping;if(d===Mo||d===So)if(t.has(h)){let p=t.get(h).texture;return a(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let v=new Ns(p.height);return v.fromEquirectangularTexture(i,h),t.set(h,v),h.addEventListener("dispose",c),a(v.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let d=h.mapping,p=d===Mo||d===So,v=d===Ni||d===ns;if(p||v){let m=e.get(h),g=m!==void 0?m.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==g)return n===null&&(n=new Ql(i)),m=p?n.fromEquirectangular(h,m):n.fromCubemap(h,m),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),m.texture;if(m!==void 0)return m.texture;{let _=h.image;return p&&_&&_.height>0||v&&_&&l(_)?(n===null&&(n=new Ql(i)),m=p?n.fromEquirectangular(h):n.fromCubemap(h),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),h.addEventListener("dispose",u),m.texture):null}}}return h}function a(h,d){return d===Mo?h.mapping=Ni:d===So&&(h.mapping=ns),h}function l(h){let d=0,p=6;for(let v=0;v<p;v++)h[v]!==void 0&&d++;return d===p}function c(h){let d=h.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function u(h){let d=h.target;d.removeEventListener("dispose",u);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function zx(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ci("WebGLRenderer: "+n+" extension not supported."),s}}}function Hx(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let v=r.get(p);v&&(t.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,v){return s[v.id]!==void 0||(v.addEventListener("dispose",a),s[v.id]=new WeakRef(v),o.register(v,v.id,v),e.memory.geometries++),v}function u(p){let v=p.attributes;for(let m in v)t.update(v[m],i.ARRAY_BUFFER)}function f(p){let v=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let _=v!==null?v.count:m.count-1,T=m.count>=65535?co:lo,M=new T(Math.ceil(_/3)*6,1),w=M.array;if(v!==null){let x=v.array;g=v.version;for(let E=0,I=0;E<_;E+=3){let R=x[E+0],q=x[E+1],U=x[E+2];w[I++]=R,w[I++]=q,w[I++]=q,w[I++]=U,w[I++]=U,w[I++]=R}}else{g=m.version;for(let x=0,E=0;x<_;x+=3){let I=x+0,R=x+1,q=x+2;w[E++]=I,w[E++]=R,w[E++]=R,w[E++]=q,w[E++]=q,w[E++]=I}}M.version=g;let S=r.get(p);S&&t.remove(S),r.set(p,M)}function h(p){let v=r.get(p);if(v){let m=p.index;m!==null&&v.version<m.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in s){let v=s[p].deref();v!==void 0&&l(v)}}return{get:c,update:u,getWireframeAttribute:h,dispose:d}}function kx(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,h){i.drawElements(n,h,r,f*o),e.update(h,n,1)}function c(f,h,d){d!==0&&(i.drawElementsInstanced(n,h,r,f*o,d),e.update(h,n,d))}function u(f,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,f,0,d);let v=0;for(let m=0;m<d;m++)v+=h[m];e.update(v,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Vx(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:kt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Gx(i,t,e){let n=new WeakMap,s=new de;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=u!==void 0?u.length:0,h=n.get(a);if(h===void 0||h.count!==f){let I=function(){x.dispose(),n.delete(a),a.removeEventListener("dispose",I)};h!==void 0&&h.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],T=0;d===!0&&(T=1),p===!0&&(T=2),v===!0&&(T=3);let M=a.attributes.position.count*T,w=1;M>t.maxTextureSize&&(w=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let S=new Float32Array(M*w*4*f),x=new ro(S,M,w,f);x.type=gn,x.needsUpdate=!0;let E=T*4;for(let R=0;R<f;R++){let q=m[R],U=g[R],N=_[R],B=M*w*4*R;for(let D=0;D<q.count;D++){let k=D*E;d===!0&&(s.fromBufferAttribute(q,D),S[B+k+0]=s.x,S[B+k+1]=s.y,S[B+k+2]=s.z,S[B+k+3]=0),p===!0&&(s.fromBufferAttribute(U,D),S[B+k+4]=s.x,S[B+k+5]=s.y,S[B+k+6]=s.z,S[B+k+7]=0),v===!0&&(s.fromBufferAttribute(N,D),S[B+k+8]=s.x,S[B+k+9]=s.y,S[B+k+10]=s.z,S[B+k+11]=N.itemSize===4?s.w:1)}}h={count:f,texture:x,size:new Rt(M,w)},n.set(a,h),a.addEventListener("dispose",I)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let v=0;v<c.length;v++)d+=c[v];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function Wx(i,t,e,n,s){let r=new WeakMap;function o(c){let u=s.render.frame,f=c.geometry,h=t.get(c,f);if(r.get(h)!==u&&(t.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return h}function a(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}var qx={[xu]:"LINEAR_TONE_MAPPING",[vu]:"REINHARD_TONE_MAPPING",[_u]:"CINEON_TONE_MAPPING",[yu]:"ACES_FILMIC_TONE_MAPPING",[Su]:"AGX_TONE_MAPPING",[bu]:"NEUTRAL_TONE_MAPPING",[Mu]:"CUSTOM_TONE_MAPPING"};function Xx(i,t,e,n,s,r){let o=new je(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,u=new Ne;u.setAttribute("position",new We([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new We([0,2,0,0,2,0],2));let f=new pr({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),h=new Ot(u,f),d=new gr(-1,1,1,-1,0,1),p=null,v=null,m=!1,g,_=null,T=[],M=!1,w=performance.now();this.setSize=function(S,x){o.setSize(S,x),a!==null&&a.setSize(S,x),l!==null&&l.setSize(S,x);for(let E=0;E<T.length;E++){let I=T[E];I.setSize&&I.setSize(S,x)}},this.setEffects=function(S){T=S,M=T.length>0&&T[0].isRenderPass===!0;let x=o.width,E=o.height;T.length>0&&a===null&&(a=new je(x,E,{type:xn,depthBuffer:!1,stencilBuffer:!1}),l=new je(x,E,{type:xn,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&T.some(R=>R.needsDepthTexture===!0);I!==(o.depthTexture!==null)&&(I===!0&&c===null&&(c=new An(x,E),r===!0&&(c.format=pi,c.type=Ps)),o.dispose(),o.depthTexture=I?c:null,o.resolveDepthBuffer=I,o.storeMultisampledDepthBuffer=I);for(let R=0;R<T.length;R++){let q=T[R];q.setSize&&q.setSize(x,E),I&&q.needsDepthTexture===!0&&q.setDepthTexture&&q.setDepthTexture(c)}},this.begin=function(S,x){if(m||S.toneMapping===zn&&T.length===0)return!1;if(_=x,x!==null){let E=x.width,I=x.height;(o.width!==E||o.height!==I)&&this.setSize(E,I)}return M===!1&&S.setRenderTarget(o),g=S.toneMapping,S.toneMapping=zn,!0},this.hasRenderPass=function(){return M},this.end=function(S){S.toneMapping=g,m=!0;let x=performance.now(),E=(x-w)/1e3;w=x;let I=o,R=a;for(let q=0;q<T.length;q++){let U=T[q];U.enabled!==!1&&(U.render(S,R,I,E),U.needsSwap!==!1&&(I=R,R=R===a?l:a))}if(p!==S.outputColorSpace||v!==S.toneMapping){p=S.outputColorSpace,v=S.toneMapping,f.defines={},oe.getTransfer(p)===me&&(f.defines.SRGB_TRANSFER="");let q=qx[v];q&&(f.defines[q]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=I.texture,S.setRenderTarget(_),S.render(h,d),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),u.dispose(),f.dispose()}}var Jd=new cn,$d=new An(1,1),Kd=new po(1),Qd=new ro,jd=new qa,tp=new fo,Rd=[],Cd=[],Ld=new Float32Array(16),Pd=new Float32Array(9),Id=new Float32Array(4);function br(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Rd[s];if(r===void 0&&(r=new Float32Array(s),Rd[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function He(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function ke(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function tc(i,t){let e=Cd[t];e===void 0&&(e=new Int32Array(t),Cd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Yx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Zx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(He(e,t))return;i.uniform2fv(this.addr,t),ke(e,t)}}function Jx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(He(e,t))return;i.uniform3fv(this.addr,t),ke(e,t)}}function $x(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(He(e,t))return;i.uniform4fv(this.addr,t),ke(e,t)}}function Kx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(He(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),ke(e,t)}else{if(He(e,n))return;Id.set(n),i.uniformMatrix2fv(this.addr,!1,Id),ke(e,n)}}function Qx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(He(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),ke(e,t)}else{if(He(e,n))return;Pd.set(n),i.uniformMatrix3fv(this.addr,!1,Pd),ke(e,n)}}function jx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(He(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),ke(e,t)}else{if(He(e,n))return;Ld.set(n),i.uniformMatrix4fv(this.addr,!1,Ld),ke(e,n)}}function tv(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ev(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(He(e,t))return;i.uniform2iv(this.addr,t),ke(e,t)}}function nv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(He(e,t))return;i.uniform3iv(this.addr,t),ke(e,t)}}function iv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(He(e,t))return;i.uniform4iv(this.addr,t),ke(e,t)}}function sv(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function rv(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(He(e,t))return;i.uniform2uiv(this.addr,t),ke(e,t)}}function ov(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(He(e,t))return;i.uniform3uiv(this.addr,t),ke(e,t)}}function av(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(He(e,t))return;i.uniform4uiv(this.addr,t),ke(e,t)}}function ec(i){return i.version===0&&(i.compareFunction=Du,i.needsUpdate=!0),i}function lv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=ec($d):r=Jd,e.setTexture2D(t||r,s)}function cv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||jd,s)}function uv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=ec(Kd):r=tp,e.setTextureCube(t||r,s)}function hv(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Qd,s)}function fv(i){switch(i){case 5126:return Yx;case 35664:return Zx;case 35665:return Jx;case 35666:return $x;case 35674:return Kx;case 35675:return Qx;case 35676:return jx;case 5124:case 35670:return tv;case 35667:case 35671:return ev;case 35668:case 35672:return nv;case 35669:case 35673:return iv;case 5125:return sv;case 36294:return rv;case 36295:return ov;case 36296:return av;case 35678:case 36198:case 36298:case 36306:case 35682:return lv;case 35679:case 36299:case 36307:return cv;case 35680:case 36300:case 36308:case 36293:return uv;case 36289:case 36303:case 36311:case 36292:return hv}}function dv(i,t){i.uniform1fv(this.addr,t)}function pv(i,t){let e=br(t,this.size,2);i.uniform2fv(this.addr,e)}function mv(i,t){let e=br(t,this.size,3);i.uniform3fv(this.addr,e)}function gv(i,t){let e=br(t,this.size,4);i.uniform4fv(this.addr,e)}function xv(i,t){let e=br(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function vv(i,t){let e=br(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function _v(i,t){let e=br(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function yv(i,t){i.uniform1iv(this.addr,t)}function Mv(i,t){i.uniform2iv(this.addr,t)}function Sv(i,t){i.uniform3iv(this.addr,t)}function bv(i,t){i.uniform4iv(this.addr,t)}function Ev(i,t){i.uniform1uiv(this.addr,t)}function Tv(i,t){i.uniform2uiv(this.addr,t)}function wv(i,t){i.uniform3uiv(this.addr,t)}function Av(i,t){i.uniform4uiv(this.addr,t)}function Rv(i,t,e){let n=this.cache,s=t.length,r=tc(e,s);He(n,r)||(i.uniform1iv(this.addr,r),ke(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=ec($d):o=Jd;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function Cv(i,t,e){let n=this.cache,s=t.length,r=tc(e,s);He(n,r)||(i.uniform1iv(this.addr,r),ke(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||jd,r[o])}function Lv(i,t,e){let n=this.cache,s=t.length,r=tc(e,s);He(n,r)||(i.uniform1iv(this.addr,r),ke(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=ec(Kd):o=tp;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function Pv(i,t,e){let n=this.cache,s=t.length,r=tc(e,s);He(n,r)||(i.uniform1iv(this.addr,r),ke(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Qd,r[o])}function Iv(i){switch(i){case 5126:return dv;case 35664:return pv;case 35665:return mv;case 35666:return gv;case 35674:return xv;case 35675:return vv;case 35676:return _v;case 5124:case 35670:return yv;case 35667:case 35671:return Mv;case 35668:case 35672:return Sv;case 35669:case 35673:return bv;case 5125:return Ev;case 36294:return Tv;case 36295:return wv;case 36296:return Av;case 35678:case 36198:case 36298:case 36306:case 35682:return Rv;case 35679:case 36299:case 36307:return Cv;case 35680:case 36300:case 36308:case 36293:return Lv;case 36289:case 36303:case 36311:case 36292:return Pv}}var qu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=fv(e.type)}},Xu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Iv(e.type)}},Yu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Vu=/(\w+)(\])?(\[|\.)?/g;function Nd(i,t){i.seq.push(t),i.map[t.id]=t}function Nv(i,t,e){let n=i.name,s=n.length;for(Vu.lastIndex=0;;){let r=Vu.exec(n),o=Vu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Nd(e,c===void 0?new qu(a,i,t):new Xu(a,i,t));break}else{let f=e.map[a];f===void 0&&(f=new Yu(a),Nd(e,f)),e=f}}}var Mr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);Nv(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Dd(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Dv=37297,Uv=0;function Fv(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Ud=new It;function Ov(i){oe._getMatrix(Ud,oe.workingColorSpace,i);let t=`mat3( ${Ud.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case io:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return Vt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Fd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Fv(i.getShaderSource(t),a)}else return r}function Bv(i,t){let e=Ov(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var zv={[xu]:"Linear",[vu]:"Reinhard",[_u]:"Cineon",[yu]:"ACESFilmic",[Su]:"AgX",[bu]:"Neutral",[Mu]:"Custom"};function Hv(i,t){let e=zv[t];return e===void 0?(Vt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Jl=new G;function kv(){oe.getLuminanceCoefficients(Jl);let i=Jl.x.toFixed(4),t=Jl.y.toFixed(4),e=Jl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Vv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Io).join(`
`)}function Gv(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Wv(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Io(i){return i!==""}function Od(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Bd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var qv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Zu(i){return i.replace(qv,Xv)}function Xv(i,t){let e=Jt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Zu(e)}var Yv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function zd(i){return i.replace(Yv,Zv)}function Zv(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Hd(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var Jv={[yo]:"SHADOWMAP_TYPE_PCF",[xr]:"SHADOWMAP_TYPE_VSM"};function $v(i){return Jv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Kv={[ns]:"ENVMAP_MODE_REFRACTION"};function Qv(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Kv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var jv={[gu]:"ENVMAP_BLENDING_MULTIPLY",[sd]:"ENVMAP_BLENDING_MIX",[rd]:"ENVMAP_BLENDING_ADD"};function t_(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":jv[i.combine]||"ENVMAP_BLENDING_NONE"}function e_(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=$v(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Qv(e),f=t_(e),h=Vv(e),d=Gv(r),p=s.createProgram(),v,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Io).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Io).join(`
`),m.length>0&&(m+=`
`)):(v=[Hd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Io).join(`
`),m=[Hd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==zn?"#define TONE_MAPPING":"",e.toneMapping!==zn?Jt.tonemapping_pars_fragment:"",e.toneMapping!==zn?Hv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,Bv("linearToOutputTexel",e.outputColorSpace),kv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Io).join(`
`)),o=Zu(o),o=Od(o,e),o=Bd(o,e),a=Zu(a),a=Od(a,e),a=Bd(a,e),o=zd(o),a=zd(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",e.glslVersion===Le?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Le?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=g+v+o,T=g+m+a,M=Dd(s,s.VERTEX_SHADER,_),w=Dd(s,s.FRAGMENT_SHADER,T);s.attachShader(p,M),s.attachShader(p,w),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function S(R){if(i.debug.checkShaderErrors){let q=s.getProgramInfoLog(p)||"",U=s.getShaderInfoLog(M)||"",N=s.getShaderInfoLog(w)||"",B=q.trim(),D=U.trim(),k=N.trim(),V=!0,J=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,M,w);else{let C=Fd(s,M,"vertex"),F=Fd(s,w,"fragment");kt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+B+`
`+C+`
`+F)}else B!==""?Vt("WebGLProgram: Program Info Log:",B):(D===""||k==="")&&(J=!1);J&&(R.diagnostics={runnable:V,programLog:B,vertexShader:{log:D,prefix:v},fragmentShader:{log:k,prefix:m}})}s.deleteShader(M),s.deleteShader(w),x=new Mr(s,p),E=Wv(s,p)}let x;this.getUniforms=function(){return x===void 0&&S(this),x};let E;this.getAttributes=function(){return E===void 0&&S(this),E};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,Dv)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Uv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=w,this}var n_=0,Ju=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new $u(t),e.set(t,n)),n}},$u=class{constructor(t){this.id=n_++,this.code=t,this.usedTimes=0}};function i_(i){return i===is||i===Ao||i===Ro}function s_(i,t,e,n,s,r){let o=new oo,a=new Ju,l=new Set,c=[],u=new Map,f=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,E,I,R,q,U){let N=R.fog,B=q.geometry,D=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?R.environment:null,k=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,V=t.get(x.envMap||D,k),J=h[x.type],C=n.precision;x.precision!==null&&(C=n.getMaxPrecision(x.precision),C!==x.precision&&Vt("WebGLProgram.getParameters:",x.precision,"not supported, using",C,"instead."));let F=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,W=F!==void 0?F.length:0,A=0;B.morphAttributes.position!==void 0&&(A=1),B.morphAttributes.normal!==void 0&&(A=2),B.morphAttributes.color!==void 0&&(A=3);let H,P,O,Y;if(J){let bt=gi[J];H=bt.vertexShader,P=bt.fragmentShader}else{H=x.vertexShader,P=x.fragmentShader;let bt=a.getVertexShaderStage(x),Zt=a.getFragmentShaderStage(x);a.update(x,bt,Zt),O=bt.id,Y=Zt.id}let $=i.getRenderTarget(),et=i.state.buffers.depth.getReversed(),ot=q.isInstancedMesh===!0,lt=q.isBatchedMesh===!0,at=!!x.map,pt=!!x.matcap,yt=!!V,wt=yt&&V.isPMREMTexture===!0,Bt=!!x.aoMap,ne=!!x.lightMap,$t=!!x.bumpMap&&x.wireframe===!1,le=!!x.normalMap,Gn=!!x.displacementMap,Ke=!!x.emissiveMap,En=!!x.metalnessMap,Ln=!!x.roughnessMap,Pn=x.anisotropy>0,Z=x.clearcoat>0,In=x.diffuseRoughness>0,Ae=x.dispersion>0,Re=x.retroreflectivity>0,gt=x.iridescence>0,Oe=x.sheen>0,zt=x.transmission>0,qt=Pn&&!!x.anisotropyMap,L=Z&&!!x.clearcoatMap,y=Z&&!!x.clearcoatNormalMap,K=Z&&!!x.clearcoatRoughnessMap,ct=In&&!!x.diffuseRoughnessMap,rt=gt&&!!x.iridescenceMap,dt=gt&&!!x.iridescenceThicknessMap,xt=Oe&&!!x.sheenColorMap,it=Oe&&!!x.sheenRoughnessMap,st=!!x.specularMap,mt=!!x.specularColorMap,At=!!x.specularIntensityMap,z=zt&&!!x.transmissionMap,nt=zt&&!!x.thicknessMap,ut=!!x.gradientMap,ft=!!x.alphaMap,Mt=x.alphaTest>0,St=!!x.alphaHash,Ht=!!x.extensions,ht=zn;x.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(ht=i.toneMapping);let Yt=wt?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Dt={shaderID:J,shaderType:x.type,shaderName:x.name,vertexShader:H,fragmentShader:P,defines:x.defines,customVertexShaderID:O,customFragmentShaderID:Y,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:C,batching:lt,batchingColor:lt&&q._colorsTexture!==null,instancing:ot,instancingColor:ot&&q.instanceColor!==null,instancingMorph:ot&&q.morphTexture!==null,outputColorSpace:$===null?i.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:oe.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:at,matcap:pt,envMap:yt,envMapMode:yt&&V.mapping,envMapPMREM:wt,envMapMaxLod:wt?Yt.length-1:null,envMapSize:wt?Yt[0].width:null,aoMap:Bt,lightMap:ne,bumpMap:$t,normalMap:le,displacementMap:Gn,emissiveMap:Ke,normalMapObjectSpace:le&&x.normalMapType===ld,normalMapTangentSpace:le&&x.normalMapType===Iu,packedNormalMap:le&&x.normalMapType===Iu&&i_(x.normalMap.format),metalnessMap:En,roughnessMap:Ln,anisotropy:Pn,anisotropyMap:qt,clearcoat:Z,clearcoatMap:L,clearcoatNormalMap:y,clearcoatRoughnessMap:K,diffuseRoughness:In,diffuseRoughnessMap:ct,dispersion:Ae,retroreflection:Re,iridescence:gt,iridescenceMap:rt,iridescenceThicknessMap:dt,sheen:Oe,sheenColorMap:xt,sheenRoughnessMap:it,specularMap:st,specularColorMap:mt,specularIntensityMap:At,transmission:zt,transmissionMap:z,thicknessMap:nt,gradientMap:ut,opaque:x.transparent===!1&&x.blending===vr&&x.alphaToCoverage===!1,alphaMap:ft,alphaTest:Mt,alphaHash:St,combine:x.combine,mapUv:at&&d(x.map.channel),aoMapUv:Bt&&d(x.aoMap.channel),lightMapUv:ne&&d(x.lightMap.channel),bumpMapUv:$t&&d(x.bumpMap.channel),normalMapUv:le&&d(x.normalMap.channel),displacementMapUv:Gn&&d(x.displacementMap.channel),emissiveMapUv:Ke&&d(x.emissiveMap.channel),metalnessMapUv:En&&d(x.metalnessMap.channel),roughnessMapUv:Ln&&d(x.roughnessMap.channel),anisotropyMapUv:qt&&d(x.anisotropyMap.channel),clearcoatMapUv:L&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:y&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:K&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ct&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:rt&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:dt&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:xt&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:it&&d(x.sheenRoughnessMap.channel),specularMapUv:st&&d(x.specularMap.channel),specularColorMapUv:mt&&d(x.specularColorMap.channel),specularIntensityMapUv:At&&d(x.specularIntensityMap.channel),transmissionMapUv:z&&d(x.transmissionMap.channel),thicknessMapUv:nt&&d(x.thicknessMap.channel),alphaMapUv:ft&&d(x.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(le||Pn),vertexNormals:!!B.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!B.attributes.uv&&(at||ft),fog:!!N,useFog:x.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||B.attributes.normal===void 0&&le===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:et,skinning:q.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:W,morphTextureStride:A,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(bt=>bt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:ht,decodeVideoTexture:at&&x.map.isVideoTexture===!0&&oe.getTransfer(x.map.colorSpace)===me,decodeVideoTextureEmissive:Ke&&x.emissiveMap.isVideoTexture===!0&&oe.getTransfer(x.emissiveMap.colorSpace)===me,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===xe,flipSided:x.side===dn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Ht&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&x.extensions.multiDraw===!0||lt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Dt.vertexUv1s=l.has(1),Dt.vertexUv2s=l.has(2),Dt.vertexUv3s=l.has(3),l.clear(),Dt}function v(x){let E=[];if(x.shaderID?E.push(x.shaderID):(E.push(x.customVertexShaderID),E.push(x.customFragmentShaderID)),x.defines!==void 0)for(let I in x.defines)E.push(I),E.push(x.defines[I]);return x.isRawShaderMaterial===!1&&(m(E,x),g(E,x)),E.push(x.customProgramCacheKey),E.join()}function m(x,E){x.push(E.precision),x.push(E.outputColorSpace),x.push(E.envMapMode),x.push(E.envMapPMREM),x.push(E.envMapMaxLod),x.push(E.envMapSize),x.push(E.mapUv),x.push(E.alphaMapUv),x.push(E.lightMapUv),x.push(E.aoMapUv),x.push(E.bumpMapUv),x.push(E.normalMapUv),x.push(E.displacementMapUv),x.push(E.emissiveMapUv),x.push(E.metalnessMapUv),x.push(E.roughnessMapUv),x.push(E.anisotropyMapUv),x.push(E.clearcoatMapUv),x.push(E.clearcoatNormalMapUv),x.push(E.clearcoatRoughnessMapUv),x.push(E.diffuseRoughnessMapUv),x.push(E.iridescenceMapUv),x.push(E.iridescenceThicknessMapUv),x.push(E.sheenColorMapUv),x.push(E.sheenRoughnessMapUv),x.push(E.specularMapUv),x.push(E.specularColorMapUv),x.push(E.specularIntensityMapUv),x.push(E.transmissionMapUv),x.push(E.thicknessMapUv),x.push(E.combine),x.push(E.fogExp2),x.push(E.sizeAttenuation),x.push(E.morphTargetsCount),x.push(E.numSunLights),x.push(E.numDirLights),x.push(E.numPointLights),x.push(E.numSpotLights),x.push(E.numSpotLightMaps),x.push(E.numHemiLights),x.push(E.numRectAreaLights),x.push(E.numSunLightShadows),x.push(E.numDirLightShadows),x.push(E.numPointLightShadows),x.push(E.numSpotLightShadows),x.push(E.numSpotLightShadowsWithMaps),x.push(E.numLightProbeGrids),x.push(E.shadowMapType),x.push(E.toneMapping),x.push(E.numClippingPlanes),x.push(E.numClipIntersection),x.push(E.depthPacking)}function g(x,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.retroreflection&&o.enable(24),E.diffuseRoughness&&o.enable(25),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),E.packedNormalMap&&o.enable(22),E.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),E.numLightProbeGrids>0&&o.enable(22),E.hasPositionAttribute&&o.enable(23),x.push(o.mask)}function _(x){let E=h[x.type],I;if(E){let R=gi[E];I=Md.clone(R.uniforms)}else I=x.uniforms;return I}function T(x,E){let I=u.get(E);return I!==void 0?++I.usedTimes:(I=new e_(i,E,x,s),c.push(I),u.set(E,I)),I}function M(x){if(--x.usedTimes===0){let E=c.indexOf(x);c[E]=c[c.length-1],c.pop(),u.delete(x.cacheKey),x.destroy()}}function w(x){a.remove(x)}function S(){a.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:_,acquireProgram:T,releaseProgram:M,releaseShaderCache:w,programs:c,dispose:S}}function r_(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function o_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function kd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Vd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h){let d=0;return h.isInstancedMesh&&(d+=2),h.isSkinnedMesh&&(d+=1),d}function a(h,d,p,v,m,g){let _=i[t];return _===void 0?(_={id:h.id,object:h,geometry:d,material:p,materialVariant:o(h),groupOrder:v,renderOrder:h.renderOrder,z:m,group:g},i[t]=_):(_.id=h.id,_.object=h,_.geometry=d,_.material=p,_.materialVariant=o(h),_.groupOrder=v,_.renderOrder=h.renderOrder,_.z=m,_.group=g),t++,_}function l(h,d,p,v,m,g,_){_.reversedDepth===!0&&(m=-m);let T=a(h,d,p,v,m,g);p.transmission>0?n.push(T):p.transparent===!0?s.push(T):e.push(T)}function c(h,d,p,v,m,g){let _=a(h,d,p,v,m,g);p.transmission>0?n.unshift(_):p.transparent===!0?s.unshift(_):e.unshift(_)}function u(h,d){e.length>1&&e.sort(h||o_),n.length>1&&n.sort(d||kd),s.length>1&&s.sort(d||kd)}function f(){for(let h=t,d=i.length;h<d;h++){let p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:u}}function a_(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Vd,i.set(n,[o])):s>=r.length?(o=new Vd,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function l_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new G,color:new Xt};break;case"SpotLight":e={position:new G,direction:new G,color:new Xt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new G,color:new Xt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new G,skyColor:new Xt,groundColor:new Xt};break;case"RectAreaLight":e={color:new Xt,position:new G,halfWidth:new G,halfHeight:new G};break}return i[t.id]=e,e}}}function c_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var u_=0;function h_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function f_(i){let t=new l_,e=c_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new G,r=new Ft,o=new Ft;function a(c){let u=0,f=0,h=0,d=0,p=0,v=0,m=0,g=0,_=0,T=0,M=0,w=0,S=0,x=0,E=0,I=0;c.sort(h_);for(let q=0,U=c.length;q<U;q++){let N=c[q],B=N.color,D=N.intensity,k=N.distance,V=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===is?V=N.shadow.map.texture:V=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)u+=B.r*D,f+=B.g*D,h+=B.b*D;else if(N.isSunLight){let J=t.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let C=N.shadow,F=e.get(N);F.shadowIntensity=C.intensity,F.shadowBias=C.bias,F.shadowNormalBias=C.normalBias,F.shadowRadius=C.radius,F.shadowMapSize.copy(C.mapSize).multiply(C.getFrameExtents()),n.sunShadow[p]=F,n.sunShadowMap[p]=V;let W=C.getViewportCount();for(let A=0;A<W;A++)n.sunShadowMatrix[v+A]=C.getMatrix(A),n.sunShadowCascade[v+A]=C._cascadeData[A];v+=W,p++}n.sun[d]=J,d++}else if(N.isDirectionalLight){let J=t.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let C=N.shadow,F=e.get(N);F.shadowIntensity=C.intensity,F.shadowBias=C.bias,F.shadowNormalBias=C.normalBias,F.shadowRadius=C.radius,F.shadowMapSize=C.mapSize,n.directionalShadow[m]=F,n.directionalShadowMap[m]=V,n.directionalShadowMatrix[m]=N.shadow.matrix,w++}n.directional[m]=J,m++}else if(N.isSpotLight){let J=t.get(N);J.position.setFromMatrixPosition(N.matrixWorld),J.color.copy(B).multiplyScalar(D),J.distance=k,J.coneCos=Math.cos(N.angle),J.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),J.decay=N.decay,n.spot[_]=J;let C=N.shadow;if(N.map&&(n.spotLightMap[E]=N.map,E++,C.updateMatrices(N),N.castShadow&&I++),n.spotLightMatrix[_]=C.matrix,N.castShadow){let F=e.get(N);F.shadowIntensity=C.intensity,F.shadowBias=C.bias,F.shadowNormalBias=C.normalBias,F.shadowRadius=C.radius,F.shadowMapSize=C.mapSize,n.spotShadow[_]=F,n.spotShadowMap[_]=V,x++}_++}else if(N.isRectAreaLight){let J=t.get(N);J.color.copy(B).multiplyScalar(D),J.halfWidth.set(N.width*.5,0,0),J.halfHeight.set(0,N.height*.5,0),n.rectArea[T]=J,T++}else if(N.isPointLight){let J=t.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),J.distance=N.distance,J.decay=N.decay,N.castShadow){let C=N.shadow,F=e.get(N);F.shadowIntensity=C.intensity,F.shadowBias=C.bias,F.shadowNormalBias=C.normalBias,F.shadowRadius=C.radius,F.shadowMapSize=C.mapSize,F.shadowCameraNear=C.camera.near,F.shadowCameraFar=C.camera.far,n.pointShadow[g]=F,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=N.shadow.matrix,S++}n.point[g]=J,g++}else if(N.isHemisphereLight){let J=t.get(N);J.skyColor.copy(N.color).multiplyScalar(D),J.groundColor.copy(N.groundColor).multiplyScalar(D),n.hemi[M]=J,M++}}T>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=h;let R=n.hash;(R.sunLength!==d||R.directionalLength!==m||R.pointLength!==g||R.spotLength!==_||R.rectAreaLength!==T||R.hemiLength!==M||R.numSunShadows!==p||R.numDirectionalShadows!==w||R.numPointShadows!==S||R.numSpotShadows!==x||R.numSpotMaps!==E)&&(n.sun.length=d,n.directional.length=m,n.spot.length=_,n.rectArea.length=T,n.point.length=g,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+E-I,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=I,R.sunLength=d,R.directionalLength=m,R.pointLength=g,R.spotLength=_,R.rectAreaLength=T,R.hemiLength=M,R.numSunShadows=p,R.numDirectionalShadows=w,R.numPointShadows=S,R.numSpotShadows=x,R.numSpotMaps=E,n.version=u_++)}function l(c,u){let f=0,h=0,d=0,p=0,v=0,m=0,g=u.matrixWorldInverse;for(let _=0,T=c.length;_<T;_++){let M=c[_];if(M.isSunLight){let w=n.sun[f];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(g),f++}else if(M.isDirectionalLight){let w=n.directional[h];w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),h++}else if(M.isSpotLight){let w=n.spot[p];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),p++}else if(M.isRectAreaLight){let w=n.rectArea[v];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),v++}else if(M.isPointLight){let w=n.point[d];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),d++}else if(M.isHemisphereLight){let w=n.hemi[m];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function Gd(i){let t=new f_(i),e=[],n=[],s=[];function r(f){u.camera=f,e.length=0,n.length=0,s.length=0}function o(f){f.isLightProbeGrid?s.push(f):e.push(f)}function a(f){n.push(f)}function l(){t.setup(e),s.sort((f,h)=>f.priority-h.priority||f.id-h.id)}function c(f){t.setupView(e,f)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function d_(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Gd(i),t.set(s,[a])):r>=o.length?(a=new Gd(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var p_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,m_=`uniform sampler2D shadow_pass;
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
}`,g_=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],x_=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],Wd=new Ft,Po=new G,Gu=new G;function v_(i,t,e){let n=new Ss,s=new Rt,r=new Rt,o=new de,a=new $a,l=new Ka,c={},u=e.maxTextureSize,f={[Mn]:dn,[dn]:Mn,[xe]:xe},h=new ge({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Rt},radius:{value:4}},vertexShader:p_,fragmentShader:m_}),d=h.clone();d.defines.HORIZONTAL_PASS=1;let p=new Ne;p.setAttribute("position",new Kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Ot(p,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=yo;let g=this.type;this.render=function(S,x,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;this.type===kf&&(Vt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=yo);let I=i.getRenderTarget(),R=i.getActiveCubeFace(),q=i.getActiveMipmapLevel(),U=i.state;U.setBlending(Rs),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let N=g!==this.type;N&&x.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(D=>D.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,D=S.length;B<D;B++){let k=S[B],V=k.shadow;if(V===void 0){Vt("WebGLShadowMap:",k,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let J=V.getFrameExtents();s.multiply(J),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/J.x),s.x=r.x*J.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/J.y),s.y=r.y*J.y,V.mapSize.y=r.y));let C=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=C,V.map===null||N===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===xr){if(k.isPointLight){Vt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new je(s.x,s.y,{format:is,type:xn,minFilter:Ce,magFilter:Ce,generateMipmaps:!1}),V.map.texture.name=k.name+".shadowMap",V.map.depthTexture=new An(s.x,s.y,gn),V.map.depthTexture.name=k.name+".shadowMapDepth",V.map.depthTexture.format=ui,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=ve,V.map.depthTexture.magFilter=ve}else k.isPointLight?(V.map=new Ns(s.x),V.map.depthTexture=new po(s.x,mn)):(V.map=new je(s.x,s.y),V.map.depthTexture=new An(s.x,s.y,mn)),V.map.depthTexture.name=k.name+".shadowMap",V.map.depthTexture.format=ui,this.type===yo?(V.map.depthTexture.compareFunction=C?Nu:Co,V.map.depthTexture.minFilter=Ce,V.map.depthTexture.magFilter=Ce):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=ve,V.map.depthTexture.magFilter=ve);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let F=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();k.isPointLight!==!0&&V.updateMatrices(k,E);let W=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:E.layers;for(let A=0;A<F;A++){let H=V.getCamera(A);if(k.isPointLight){let P=V.camera,O=V.matrix,Y=k.distance||P.far;Y!==P.far&&(P.far=Y,P.updateProjectionMatrix()),Po.setFromMatrixPosition(k.matrixWorld),P.position.copy(Po),Gu.copy(P.position),Gu.add(g_[A]),P.up.copy(x_[A]),P.lookAt(Gu),P.updateMatrixWorld(),O.makeTranslation(-Po.x,-Po.y,-Po.z),Wd.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Wd,P.coordinateSystem,P.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,A),i.clear();else{A===0&&(i.setRenderTarget(V.map),i.clear());let P=V.getViewport(A);o.set(r.x*P.x,r.y*P.y,r.x*P.z,r.y*P.w),U.viewport(o)}n=V.getFrustum(A),M(x,E,H,k,W,this.type)}V.isPointLightShadow!==!0&&this.type===xr&&_(V,E),V.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(I,R,q)};function _(S,x){let E=t.update(v);h.defines.VSM_SAMPLES!==S.blurSamples&&(h.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null?S.mapPass=new je(s.x,s.y,{format:is,type:xn}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),h.uniforms.shadow_pass.value=S.map.depthTexture,h.uniforms.resolution.value.set(S.map.width,S.map.height),h.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(x,null,E,h,v,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(x,null,E,d,v,null)}function T(S,x,E,I){let R=null,q=E.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(q!==void 0)R=q;else if(R=E.isPointLight===!0?l:a,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let U=R.uuid,N=x.uuid,B=c[U];B===void 0&&(B={},c[U]=B);let D=B[N];D===void 0&&(D=R.clone(),B[N]=D,x.addEventListener("dispose",w)),R=D}if(R.visible=x.visible,R.wireframe=x.wireframe,I===xr?R.side=x.shadowSide!==null?x.shadowSide:x.side:R.side=x.shadowSide!==null?x.shadowSide:f[x.side],R.alphaMap=x.alphaMap,R.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,R.map=x.map,R.clipShadows=x.clipShadows,R.clippingPlanes=x.clippingPlanes,R.clipIntersection=x.clipIntersection,R.displacementMap=x.displacementMap,R.displacementScale=x.displacementScale,R.displacementBias=x.displacementBias,R.wireframeLinewidth=x.wireframeLinewidth,R.linewidth=x.linewidth,E.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let U=i.properties.get(R);U.light=E}return R}function M(S,x,E,I,R,q){if(S.visible===!1)return;if(S.layers.test(R)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&q===xr)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,S.matrixWorld);let B=t.update(S),D=S.material;if(Array.isArray(D)){let k=B.groups;for(let V=0,J=k.length;V<J;V++){let C=k[V],F=D[C.materialIndex];if(F&&F.visible){let W=T(S,F,I,q);S.onBeforeShadow(i,S,x,E,B,W,C),i.renderBufferDirect(E,null,B,W,S,C),S.onAfterShadow(i,S,x,E,B,W,C)}}}else if(D.visible){let k=T(S,D,I,q);S.onBeforeShadow(i,S,x,E,B,k,null),i.renderBufferDirect(E,null,B,k,S,null),S.onAfterShadow(i,S,x,E,B,k,null)}}let N=S.children;for(let B=0,D=N.length;B<D;B++)M(N[B],x,E,I,R,q)}function w(S){S.target.removeEventListener("dispose",w);for(let E in c){let I=c[E],R=S.target.uuid;R in I&&(I[R].dispose(),delete I[R])}}}function __(i,t){function e(){let z=!1,nt=new de,ut=null,ft=new de(0,0,0,0);return{setMask:function(Mt){ut!==Mt&&!z&&(i.colorMask(Mt,Mt,Mt,Mt),ut=Mt)},setLocked:function(Mt){z=Mt},setClear:function(Mt,St,Ht,ht,Yt){Yt===!0&&(Mt*=ht,St*=ht,Ht*=ht),nt.set(Mt,St,Ht,ht),ft.equals(nt)===!1&&(i.clearColor(Mt,St,Ht,ht),ft.copy(nt))},reset:function(){z=!1,ut=null,ft.set(-1,0,0,0)}}}function n(){let z=!1,nt=!1,ut=null,ft=null,Mt=null;return{setReversed:function(St){if(nt!==St){let Ht=t.get("EXT_clip_control");St?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT),nt=St;let ht=Mt;Mt=null,this.setClear(ht)}},getReversed:function(){return nt},setTest:function(St){St?et(i.DEPTH_TEST):ot(i.DEPTH_TEST)},setMask:function(St){ut!==St&&!z&&(i.depthMask(St),ut=St)},setFunc:function(St){if(nt&&(St=_d[St]),ft!==St){switch(St){case Na:i.depthFunc(i.NEVER);break;case Da:i.depthFunc(i.ALWAYS);break;case Ua:i.depthFunc(i.LESS);break;case ar:i.depthFunc(i.LEQUAL);break;case Fa:i.depthFunc(i.EQUAL);break;case Oa:i.depthFunc(i.GEQUAL);break;case Ba:i.depthFunc(i.GREATER);break;case za:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ft=St}},setLocked:function(St){z=St},setClear:function(St){Mt!==St&&(Mt=St,nt&&(St=1-St),i.clearDepth(St))},reset:function(){z=!1,ut=null,ft=null,Mt=null,nt=!1}}}function s(){let z=!1,nt=null,ut=null,ft=null,Mt=null,St=null,Ht=null,ht=null,Yt=null;return{setTest:function(Dt){z||(Dt?et(i.STENCIL_TEST):ot(i.STENCIL_TEST))},setMask:function(Dt){nt!==Dt&&!z&&(i.stencilMask(Dt),nt=Dt)},setFunc:function(Dt,bt,Zt){(ut!==Dt||ft!==bt||Mt!==Zt)&&(i.stencilFunc(Dt,bt,Zt),ut=Dt,ft=bt,Mt=Zt)},setOp:function(Dt,bt,Zt){(St!==Dt||Ht!==bt||ht!==Zt)&&(i.stencilOp(Dt,bt,Zt),St=Dt,Ht=bt,ht=Zt)},setLocked:function(Dt){z=Dt},setClear:function(Dt){Yt!==Dt&&(i.clearStencil(Dt),Yt=Dt)},reset:function(){z=!1,nt=null,ut=null,ft=null,Mt=null,St=null,Ht=null,ht=null,Yt=null}}}let r=new e,o=new n,a=new s,l={},c=new WeakMap,u={},f={},h={},d=new WeakMap,p=[],v=null,m=!1,g=null,_=null,T=null,M=null,w=null,S=null,x=null,E=new Xt(0,0,0),I=0,R=!1,q=null,U=null,N=null,B=null,D=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,J=0,C=i.getParameter(i.VERSION);C.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(C)[1]),V=J>=1):C.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(C)[1]),V=J>=2);let F=null,W={},A=i.getParameter(i.SCISSOR_BOX),H=i.getParameter(i.VIEWPORT),P=new de().fromArray(A),O=new de().fromArray(H);function Y(z,nt,ut,ft){let Mt=new Uint8Array(4),St=i.createTexture();i.bindTexture(z,St),i.texParameteri(z,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(z,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ht=0;Ht<ut;Ht++)z===i.TEXTURE_3D||z===i.TEXTURE_2D_ARRAY?i.texImage3D(nt,0,i.RGBA,1,1,ft,0,i.RGBA,i.UNSIGNED_BYTE,Mt):i.texImage2D(nt+Ht,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Mt);return St}let $={};$[i.TEXTURE_2D]=Y(i.TEXTURE_2D,i.TEXTURE_2D,1),$[i.TEXTURE_CUBE_MAP]=Y(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[i.TEXTURE_2D_ARRAY]=Y(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),$[i.TEXTURE_3D]=Y(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),et(i.DEPTH_TEST),o.setFunc(ar),le(!1),Gn(hu),et(i.CULL_FACE),ne(Rs);function et(z){u[z]!==!0&&(i.enable(z),u[z]=!0)}function ot(z){u[z]!==!1&&(i.disable(z),u[z]=!1)}function lt(z,nt){return z===i.FRAMEBUFFER?h[i.DRAW_FRAMEBUFFER]===nt&&h[i.READ_FRAMEBUFFER]===nt?!1:(i.bindFramebuffer(i.FRAMEBUFFER,nt),h[i.DRAW_FRAMEBUFFER]=nt,h[i.READ_FRAMEBUFFER]=nt,!0):h[z]===nt?!1:(i.bindFramebuffer(z,nt),h[z]=nt,!0)}function at(z){return z===i.FRAMEBUFFER&&(z=i.DRAW_FRAMEBUFFER),h[z]||null}function pt(z,nt){let ut=p,ft=!1;if(z){ut=d.get(nt),ut===void 0&&(ut=[],d.set(nt,ut));let Mt=z.textures;if(ut.length!==Mt.length||ut[0]!==i.COLOR_ATTACHMENT0){for(let St=0,Ht=Mt.length;St<Ht;St++)ut[St]=i.COLOR_ATTACHMENT0+St;ut.length=Mt.length,ft=!0}}else ut[0]!==i.BACK&&(ut[0]=i.BACK,ft=!0);ft&&i.drawBuffers(ut)}function yt(z){return v!==z?(i.useProgram(z),v=z,!0):!1}let wt={[Bn]:i.FUNC_ADD,[Vf]:i.FUNC_SUBTRACT,[Gf]:i.FUNC_REVERSE_SUBTRACT};wt[Wf]=i.MIN,wt[qf]=i.MAX;let Bt={[Xf]:i.ZERO,[es]:i.ONE,[Yf]:i.SRC_COLOR,[mu]:i.SRC_ALPHA,[jf]:i.SRC_ALPHA_SATURATE,[Kf]:i.DST_COLOR,[Jf]:i.DST_ALPHA,[Zf]:i.ONE_MINUS_SRC_COLOR,[Ls]:i.ONE_MINUS_SRC_ALPHA,[Qf]:i.ONE_MINUS_DST_COLOR,[$f]:i.ONE_MINUS_DST_ALPHA,[td]:i.CONSTANT_COLOR,[ed]:i.ONE_MINUS_CONSTANT_COLOR,[nd]:i.CONSTANT_ALPHA,[id]:i.ONE_MINUS_CONSTANT_ALPHA};function ne(z,nt,ut,ft,Mt,St,Ht,ht,Yt,Dt){if(z===Rs){m===!0&&(ot(i.BLEND),m=!1);return}if(m===!1&&(et(i.BLEND),m=!0),z!==Cs){if(z!==g||Dt!==R){if((_!==Bn||w!==Bn)&&(i.blendEquation(i.FUNC_ADD),_=Bn,w=Bn),Dt)switch(z){case vr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case fu:i.blendFunc(i.ONE,i.ONE);break;case du:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case pu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:kt("WebGLState: Invalid blending: ",z);break}else switch(z){case vr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case fu:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case du:kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case pu:kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:kt("WebGLState: Invalid blending: ",z);break}T=null,M=null,S=null,x=null,E.set(0,0,0),I=0,g=z,R=Dt}return}Mt=Mt||nt,St=St||ut,Ht=Ht||ft,(nt!==_||Mt!==w)&&(i.blendEquationSeparate(wt[nt],wt[Mt]),_=nt,w=Mt),(ut!==T||ft!==M||St!==S||Ht!==x)&&(i.blendFuncSeparate(Bt[ut],Bt[ft],Bt[St],Bt[Ht]),T=ut,M=ft,S=St,x=Ht),(ht.equals(E)===!1||Yt!==I)&&(i.blendColor(ht.r,ht.g,ht.b,Yt),E.copy(ht),I=Yt),g=z,R=!1}function $t(z,nt){z.side===xe?ot(i.CULL_FACE):et(i.CULL_FACE);let ut=z.side===dn;nt&&(ut=!ut),le(ut),z.blending===vr&&z.transparent===!1?ne(Rs):ne(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),o.setFunc(z.depthFunc),o.setTest(z.depthTest),o.setMask(z.depthWrite),r.setMask(z.colorWrite);let ft=z.stencilWrite;a.setTest(ft),ft&&(a.setMask(z.stencilWriteMask),a.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),a.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),En(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?et(i.SAMPLE_ALPHA_TO_COVERAGE):ot(i.SAMPLE_ALPHA_TO_COVERAGE)}function le(z){q!==z&&(z?i.frontFace(i.CW):i.frontFace(i.CCW),q=z)}function Gn(z){z!==zf?(et(i.CULL_FACE),z!==U&&(z===hu?i.cullFace(i.BACK):z===Hf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ot(i.CULL_FACE),U=z}function Ke(z){z!==N&&(V&&i.lineWidth(z),N=z)}function En(z,nt,ut){z?(et(i.POLYGON_OFFSET_FILL),(B!==nt||D!==ut)&&(B=nt,D=ut,o.getReversed()&&(nt=-nt,ut=-ut),i.polygonOffset(nt,ut))):ot(i.POLYGON_OFFSET_FILL)}function Ln(z){z?et(i.SCISSOR_TEST):ot(i.SCISSOR_TEST)}function Pn(z){z===void 0&&(z=i.TEXTURE0+k-1),F!==z&&(i.activeTexture(z),F=z)}function Z(z,nt,ut){ut===void 0&&(F===null?ut=i.TEXTURE0+k-1:ut=F);let ft=W[ut];ft===void 0&&(ft={type:void 0,texture:void 0},W[ut]=ft),(ft.type!==z||ft.texture!==nt)&&(F!==ut&&(i.activeTexture(ut),F=ut),i.bindTexture(z,nt||$[z]),ft.type=z,ft.texture=nt)}function In(){let z=W[F];z!==void 0&&z.type!==void 0&&(i.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function Ae(){try{i.compressedTexImage2D(...arguments)}catch(z){kt("WebGLState:",z)}}function Re(){try{i.compressedTexImage3D(...arguments)}catch(z){kt("WebGLState:",z)}}function gt(){try{i.texSubImage2D(...arguments)}catch(z){kt("WebGLState:",z)}}function Oe(){try{i.texSubImage3D(...arguments)}catch(z){kt("WebGLState:",z)}}function zt(){try{i.compressedTexSubImage2D(...arguments)}catch(z){kt("WebGLState:",z)}}function qt(){try{i.compressedTexSubImage3D(...arguments)}catch(z){kt("WebGLState:",z)}}function L(){try{i.texStorage2D(...arguments)}catch(z){kt("WebGLState:",z)}}function y(){try{i.texStorage3D(...arguments)}catch(z){kt("WebGLState:",z)}}function K(){try{i.texImage2D(...arguments)}catch(z){kt("WebGLState:",z)}}function ct(){try{i.texImage3D(...arguments)}catch(z){kt("WebGLState:",z)}}function rt(z){return f[z]!==void 0?f[z]:i.getParameter(z)}function dt(z,nt){f[z]!==nt&&(i.pixelStorei(z,nt),f[z]=nt)}function xt(z){P.equals(z)===!1&&(i.scissor(z.x,z.y,z.z,z.w),P.copy(z))}function it(z){O.equals(z)===!1&&(i.viewport(z.x,z.y,z.z,z.w),O.copy(z))}function st(z,nt){let ut=c.get(nt);ut===void 0&&(ut=new WeakMap,c.set(nt,ut));let ft=ut.get(z);ft===void 0&&(ft=i.getUniformBlockIndex(nt,z.name),i.uniformBlockBinding(nt,ft,ft),ut.set(z,ft))}function mt(z,nt,ut){let Mt=c.get(nt).get(z);l[Mt]!==ut&&(i.bindBufferBase(i.UNIFORM_BUFFER,Mt,ut),l[Mt]=ut)}function At(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},f={},F=null,W={},h={},l={},d=new WeakMap,p=[],v=null,m=!1,g=null,_=null,T=null,M=null,w=null,S=null,x=null,E=new Xt(0,0,0),I=0,R=!1,q=null,U=null,N=null,B=null,D=null,P.set(0,0,i.canvas.width,i.canvas.height),O.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:et,disable:ot,bindFramebuffer:lt,getBoundFramebuffer:at,drawBuffers:pt,useProgram:yt,setBlending:ne,setMaterial:$t,setFlipSided:le,setCullFace:Gn,setLineWidth:Ke,setPolygonOffset:En,setScissorTest:Ln,activeTexture:Pn,bindTexture:Z,unbindTexture:In,compressedTexImage2D:Ae,compressedTexImage3D:Re,texImage2D:K,texImage3D:ct,pixelStorei:dt,getParameter:rt,updateUBOMapping:st,uniformBlockBinding:mt,texStorage2D:L,texStorage3D:y,texSubImage2D:gt,texSubImage3D:Oe,compressedTexSubImage2D:zt,compressedTexSubImage3D:qt,scissor:xt,viewport:it,reset:At}}function y_(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Rt,u=new WeakMap,f=new Set,h,d=new WeakMap,p=new Set,v=new FinalizationRegistry(L=>p.delete(L)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,y){return m?new OffscreenCanvas(L,y):lr("canvas")}function _(L,y,K){let ct=1,rt=qt(L);if((rt.width>K||rt.height>K)&&(ct=K/Math.max(rt.width,rt.height)),ct<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let dt=Math.floor(ct*rt.width),xt=Math.floor(ct*rt.height);h===void 0&&(h=g(dt,xt));let it=y?g(dt,xt):h;return it.width=dt,it.height=xt,it.getContext("2d").drawImage(L,0,0,dt,xt),Vt("WebGLRenderer: Texture has been resized from ("+rt.width+"x"+rt.height+") to ("+dt+"x"+xt+")."),it}else return"data"in L&&Vt("WebGLRenderer: Image in DataTexture is too big ("+rt.width+"x"+rt.height+")."),L;return L}function T(L){return L.type===gn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:L.generateMipmaps}function M(L){i.generateMipmap(L)}function w(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(L,y,K,ct,rt,dt=!1){if(L!==null){if(i[L]!==void 0)return i[L];Vt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let xt;ct&&(xt=t.get("EXT_texture_norm16"),xt||Vt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let it=y;if(y===i.RED&&(K===i.FLOAT&&(it=i.R32F),K===i.HALF_FLOAT&&(it=i.R16F),K===i.UNSIGNED_BYTE&&(it=i.R8),K===i.UNSIGNED_SHORT&&xt&&(it=xt.R16_EXT),K===i.SHORT&&xt&&(it=xt.R16_SNORM_EXT)),y===i.RED_INTEGER&&(K===i.UNSIGNED_BYTE&&(it=i.R8UI),K===i.UNSIGNED_SHORT&&(it=i.R16UI),K===i.UNSIGNED_INT&&(it=i.R32UI),K===i.BYTE&&(it=i.R8I),K===i.SHORT&&(it=i.R16I),K===i.INT&&(it=i.R32I)),y===i.RG&&(K===i.FLOAT&&(it=i.RG32F),K===i.HALF_FLOAT&&(it=i.RG16F),K===i.UNSIGNED_BYTE&&(it=i.RG8),K===i.UNSIGNED_SHORT&&xt&&(it=xt.RG16_EXT),K===i.SHORT&&xt&&(it=xt.RG16_SNORM_EXT)),y===i.RG_INTEGER&&(K===i.UNSIGNED_BYTE&&(it=i.RG8UI),K===i.UNSIGNED_SHORT&&(it=i.RG16UI),K===i.UNSIGNED_INT&&(it=i.RG32UI),K===i.BYTE&&(it=i.RG8I),K===i.SHORT&&(it=i.RG16I),K===i.INT&&(it=i.RG32I)),y===i.RGB_INTEGER&&(K===i.UNSIGNED_BYTE&&(it=i.RGB8UI),K===i.UNSIGNED_SHORT&&(it=i.RGB16UI),K===i.UNSIGNED_INT&&(it=i.RGB32UI),K===i.BYTE&&(it=i.RGB8I),K===i.SHORT&&(it=i.RGB16I),K===i.INT&&(it=i.RGB32I)),y===i.RGBA_INTEGER&&(K===i.UNSIGNED_BYTE&&(it=i.RGBA8UI),K===i.UNSIGNED_SHORT&&(it=i.RGBA16UI),K===i.UNSIGNED_INT&&(it=i.RGBA32UI),K===i.BYTE&&(it=i.RGBA8I),K===i.SHORT&&(it=i.RGBA16I),K===i.INT&&(it=i.RGBA32I)),y===i.RGB&&(K===i.UNSIGNED_SHORT&&xt&&(it=xt.RGB16_EXT),K===i.SHORT&&xt&&(it=xt.RGB16_SNORM_EXT),K===i.UNSIGNED_INT_5_9_9_9_REV&&(it=i.RGB9_E5),K===i.UNSIGNED_INT_10F_11F_11F_REV&&(it=i.R11F_G11F_B10F)),y===i.RGBA){let st=dt?io:oe.getTransfer(rt);K===i.FLOAT&&(it=i.RGBA32F),K===i.HALF_FLOAT&&(it=i.RGBA16F),K===i.UNSIGNED_BYTE&&(it=st===me?i.SRGB8_ALPHA8:i.RGBA8),K===i.UNSIGNED_SHORT&&xt&&(it=xt.RGBA16_EXT),K===i.SHORT&&xt&&(it=xt.RGBA16_SNORM_EXT),K===i.UNSIGNED_SHORT_4_4_4_4&&(it=i.RGBA4),K===i.UNSIGNED_SHORT_5_5_5_1&&(it=i.RGB5_A1)}return(it===i.R16F||it===i.R32F||it===i.RG16F||it===i.RG32F||it===i.RGBA16F||it===i.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function x(L,y){let K;return L?y===null||y===mn||y===Ps?K=i.DEPTH24_STENCIL8:y===gn?K=i.DEPTH32F_STENCIL8:y===_r&&(K=i.DEPTH24_STENCIL8,Vt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===mn||y===Ps?K=i.DEPTH_COMPONENT24:y===gn?K=i.DEPTH_COMPONENT32F:y===_r&&(K=i.DEPTH_COMPONENT16),K}function E(L,y){return T(L)===!0||L.isFramebufferTexture&&L.minFilter!==ve&&L.minFilter!==Ce?Math.log2(Math.max(y.width,y.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?y.mipmaps.length:1}function I(L){let y=new WeakRef(L);n.get(L).__ref=y,p.add(y),v.register(L,y,y)}function R(L){let y=n.get(L).__ref;y!==void 0&&(p.delete(y),v.unregister(y))}function q(L){N(L.target)}function U(L){B(L.target)}function N(L){L.removeEventListener("dispose",q),R(L),k(L),L.isVideoTexture&&u.delete(L),L.isHTMLTexture&&f.delete(L)}function B(L){L.removeEventListener("dispose",U),R(L),J(L)}function D(){for(let L of p){let y=L.deref();y!==void 0&&(y.isRenderTarget===!0?B(y):N(y))}p.clear(),f.clear()}function k(L){let y=n.get(L);if(y.__webglInit===void 0)return;let K=L.source,ct=d.get(K);if(ct){let rt=ct[y.__cacheKey];rt.usedTimes--,rt.usedTimes===0&&V(L),Object.keys(ct).length===0&&d.delete(K)}n.remove(L)}function V(L){let y=n.get(L);i.deleteTexture(y.__webglTexture);let K=L.source,ct=d.get(K);delete ct[y.__cacheKey],o.memory.textures--}function J(L){let y=n.get(L);y.__depthDisposeCallback&&y.__depthDisposeCallback();let K=L.depthTexture;if(K&&K.renderTarget===L&&N(K),L.isWebGLCubeRenderTarget)for(let rt=0;rt<6;rt++){if(Array.isArray(y.__webglFramebuffer[rt]))for(let dt=0;dt<y.__webglFramebuffer[rt].length;dt++)i.deleteFramebuffer(y.__webglFramebuffer[rt][dt]);else i.deleteFramebuffer(y.__webglFramebuffer[rt]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[rt])}else{if(Array.isArray(y.__webglFramebuffer))for(let rt=0;rt<y.__webglFramebuffer.length;rt++)i.deleteFramebuffer(y.__webglFramebuffer[rt]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let rt=0;rt<y.__webglColorRenderbuffer.length;rt++)y.__webglColorRenderbuffer[rt]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[rt]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let ct=L.textures;for(let rt=0,dt=ct.length;rt<dt;rt++){let xt=n.get(ct[rt]);xt.__webglTexture&&(i.deleteTexture(xt.__webglTexture),o.memory.textures--),n.remove(ct[rt])}n.remove(L)}let C=0;function F(){C=0}function W(){return C}function A(L){C=L}function H(){let L=C;return L>=s.maxTextures&&Vt("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),C+=1,L}function P(L){let y=[];return y.push(L.wrapS),y.push(L.wrapT),y.push(L.wrapR||0),y.push(L.magFilter),y.push(L.minFilter),y.push(L.anisotropy),y.push(L.internalFormat),y.push(L.format),y.push(L.type),y.push(L.generateMipmaps),y.push(L.mipmapsAutoUpdate),y.push(L.premultiplyAlpha),y.push(L.flipY),y.push(L.unpackAlignment),y.push(L.colorSpace),y.join()}function O(L,y){let K=n.get(L);if(L.isVideoTexture&&Oe(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&K.__version!==L.version){let ct=L.image;if(ct===null)Vt("WebGLRenderer: Texture marked for update but no image data found.");else if(ct.complete===!1)Vt("WebGLRenderer: Texture marked for update but image is incomplete");else{ne(K,L,y);return}}else L.isExternalTexture&&(K.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,K.__webglTexture,i.TEXTURE0+y)}function Y(L,y){let K=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&K.__version!==L.version){ne(K,L,y);return}else L.isExternalTexture&&(K.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,K.__webglTexture,i.TEXTURE0+y)}function $(L,y){let K=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&K.__version!==L.version){ne(K,L,y);return}e.bindTexture(i.TEXTURE_3D,K.__webglTexture,i.TEXTURE0+y)}function et(L,y){let K=n.get(L);if(L.version>0&&K.__version!==L.version){$t(K,L,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture,i.TEXTURE0+y)}let ot={[Fn]:i.REPEAT,[Dn]:i.CLAMP_TO_EDGE,[Ha]:i.MIRRORED_REPEAT},lt={[ve]:i.NEAREST,[cl]:i.NEAREST_MIPMAP_NEAREST,[Tu]:i.NEAREST_MIPMAP_LINEAR,[Ce]:i.LINEAR,[od]:i.LINEAR_MIPMAP_NEAREST,[tn]:i.LINEAR_MIPMAP_LINEAR},at={[ud]:i.NEVER,[Du]:i.ALWAYS,[hd]:i.LESS,[Co]:i.LEQUAL,[fd]:i.EQUAL,[Nu]:i.GEQUAL,[dd]:i.GREATER,[pd]:i.NOTEQUAL};function pt(L,y){let K=y.magFilter,ct=y.minFilter;if(y.type===gn&&y.format!==ui&&y.format!==pi&&t.has("OES_texture_float_linear")===!1&&((K!==ve||ct!==ve&&ct!==cl)&&ci("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),K=ve,ct=ct!==ve&&ct!==Ce&&y.mipmaps.length>0?cl:ve),i.texParameteri(L,i.TEXTURE_WRAP_S,ot[y.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,ot[y.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,ot[y.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,lt[K]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,lt[ct]),y.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,at[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===ve||y.minFilter!==Tu&&y.minFilter!==tn||y.type===gn&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let rt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,rt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function yt(L,y){let K=!1;L.__webglInit===void 0&&(L.__webglInit=!0,y.addEventListener("dispose",q),I(y));let ct=y.source,rt=d.get(ct);rt===void 0&&(rt={},d.set(ct,rt));let dt=P(y);if(dt!==L.__cacheKey){rt[dt]===void 0&&(rt[dt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,K=!0),rt[dt].usedTimes++;let xt=rt[L.__cacheKey];xt!==void 0&&(rt[L.__cacheKey].usedTimes--,xt.usedTimes===0&&V(y)),L.__cacheKey=dt,L.__webglTexture=rt[dt].texture}return K}function wt(L,y,K){return Math.floor(Math.floor(L/K)/y)}function Bt(L,y,K,ct){let dt=L.updateRanges;if(dt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,K,ct,y.data);else{dt.sort((At,z)=>At.start-z.start);let xt=0;for(let At=1;At<dt.length;At++){let z=dt[xt],nt=dt[At],ut=z.start+z.count,ft=wt(nt.start,y.width,4),Mt=wt(z.start,y.width,4);nt.start<=ut+1&&ft===Mt&&wt(nt.start+nt.count-1,y.width,4)===ft?z.count=Math.max(z.count,nt.start+nt.count-z.start):(++xt,dt[xt]=nt)}dt.length=xt+1;let it=e.getParameter(i.UNPACK_ROW_LENGTH),st=e.getParameter(i.UNPACK_SKIP_PIXELS),mt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let At=0,z=dt.length;At<z;At++){let nt=dt[At],ut=Math.floor(nt.start/4),ft=Math.ceil(nt.count/4),Mt=ut%y.width,St=Math.floor(ut/y.width),Ht=ft,ht=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(i.UNPACK_SKIP_ROWS,St),e.texSubImage2D(i.TEXTURE_2D,0,Mt,St,Ht,ht,K,ct,y.data)}L.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,it),e.pixelStorei(i.UNPACK_SKIP_PIXELS,st),e.pixelStorei(i.UNPACK_SKIP_ROWS,mt)}}function ne(L,y,K){let ct=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(ct=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(ct=i.TEXTURE_3D);let rt=yt(L,y),dt=y.source;e.bindTexture(ct,L.__webglTexture,i.TEXTURE0+K);let xt=n.get(dt);if(dt.version!==xt.__version||rt===!0){if(e.activeTexture(i.TEXTURE0+K),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let ht=oe.getPrimaries(oe.workingColorSpace),Yt=y.colorSpace===ti?null:oe.getPrimaries(y.colorSpace),Dt=y.colorSpace===ti||ht===Yt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt)}e.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment);let st=_(y.image,!1,s.maxTextureSize);st=zt(y,st);let mt=r.convert(y.format,y.colorSpace),At=r.convert(y.type),z=S(y.internalFormat,mt,At,y.normalized,y.colorSpace,y.isVideoTexture);pt(ct,y);let nt,ut=y.mipmaps,ft=y.isVideoTexture!==!0,Mt=xt.__version===void 0||rt===!0,St=dt.dataReady,Ht=E(y,st);if(y.isDepthTexture)z=x(y.format===pi,y.type),Mt&&(ft?e.texStorage2D(i.TEXTURE_2D,1,z,st.width,st.height):e.texImage2D(i.TEXTURE_2D,0,z,st.width,st.height,0,mt,At,null));else if(y.isDataTexture)if(ut.length>0){ft&&Mt&&e.texStorage2D(i.TEXTURE_2D,Ht,z,ut[0].width,ut[0].height);for(let ht=0,Yt=ut.length;ht<Yt;ht++)nt=ut[ht],ft?St&&e.texSubImage2D(i.TEXTURE_2D,ht,0,0,nt.width,nt.height,mt,At,nt.data):e.texImage2D(i.TEXTURE_2D,ht,z,nt.width,nt.height,0,mt,At,nt.data);y.generateMipmaps=!1}else ft?(Mt&&e.texStorage2D(i.TEXTURE_2D,Ht,z,st.width,st.height),St&&Bt(y,st,mt,At)):e.texImage2D(i.TEXTURE_2D,0,z,st.width,st.height,0,mt,At,st.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){ft&&Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ht,z,ut[0].width,ut[0].height,st.depth);for(let ht=0,Yt=ut.length;ht<Yt;ht++)if(nt=ut[ht],y.format!==en)if(mt!==null)if(ft){if(St)if(y.layerUpdates.size>0){let Dt=ku(nt.width,nt.height,y.format,y.type);for(let bt of y.layerUpdates){let Zt=nt.data.subarray(bt*Dt/nt.data.BYTES_PER_ELEMENT,(bt+1)*Dt/nt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ht,0,0,bt,nt.width,nt.height,1,mt,Zt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ht,0,0,0,nt.width,nt.height,st.depth,mt,nt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ht,z,nt.width,nt.height,st.depth,0,nt.data,0,0);else Vt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ft?St&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ht,0,0,0,nt.width,nt.height,st.depth,mt,At,nt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ht,z,nt.width,nt.height,st.depth,0,mt,At,nt.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{ft&&Mt&&e.texStorage2D(i.TEXTURE_2D,Ht,z,ut[0].width,ut[0].height);for(let ht=0,Yt=ut.length;ht<Yt;ht++)nt=ut[ht],y.format!==en?mt!==null?ft?St&&e.compressedTexSubImage2D(i.TEXTURE_2D,ht,0,0,nt.width,nt.height,mt,nt.data):e.compressedTexImage2D(i.TEXTURE_2D,ht,z,nt.width,nt.height,0,nt.data):Vt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ft?St&&e.texSubImage2D(i.TEXTURE_2D,ht,0,0,nt.width,nt.height,mt,At,nt.data):e.texImage2D(i.TEXTURE_2D,ht,z,nt.width,nt.height,0,mt,At,nt.data)}else if(y.isDataArrayTexture)if(ft){if(Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ht,z,st.width,st.height,st.depth),St)if(y.layerUpdates.size>0){let ht=ku(st.width,st.height,y.format,y.type);for(let Yt of y.layerUpdates){let Dt=st.data.subarray(Yt*ht/st.data.BYTES_PER_ELEMENT,(Yt+1)*ht/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Yt,st.width,st.height,1,mt,At,Dt)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,mt,At,st.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,z,st.width,st.height,st.depth,0,mt,At,st.data);else if(y.isData3DTexture)ft?(Mt&&e.texStorage3D(i.TEXTURE_3D,Ht,z,st.width,st.height,st.depth),St&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,mt,At,st.data)):e.texImage3D(i.TEXTURE_3D,0,z,st.width,st.height,st.depth,0,mt,At,st.data);else if(y.isFramebufferTexture){if(Mt)if(ft)e.texStorage2D(i.TEXTURE_2D,Ht,z,st.width,st.height);else{let ht=st.width,Yt=st.height;for(let Dt=0;Dt<Ht;Dt++)e.texImage2D(i.TEXTURE_2D,Dt,z,ht,Yt,0,mt,At,null),ht>>=1,Yt>>=1}}else if(y.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let ht=i.canvas;if(ht.getAttribute("content")!=="drawable"&&ht.setAttribute("content","drawable"),st.hasAttribute("drawable")||st.setAttribute("drawable",""),st.parentNode!==ht){ht.appendChild(st),f.add(y),ht.onpaint=Zt=>{let Ue=Zt.changedElements;for(let Wn of f)Ue.includes(Wn.image)&&(Wn.needsUpdate=!0)},ht.requestPaint();return}let Yt;try{Yt=ht.getElementImageDefaultSize(st)}catch(Zt){if(Zt.name!=="InvalidStateError")throw Zt;ht.requestPaint();return}let Dt=Math.ceil(Yt.width),bt=Math.ceil(Yt.height);if(Dt===0||bt===0)return;(Mt||L.__width!==Dt||L.__height!==bt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Dt,bt,0,i.RGBA,i.UNSIGNED_BYTE,null),L.__width=Dt,L.__height=bt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,st,{width:Dt,height:bt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ut.length>0){if(ft&&Mt){let ht=qt(ut[0]);e.texStorage2D(i.TEXTURE_2D,Ht,z,ht.width,ht.height)}for(let ht=0,Yt=ut.length;ht<Yt;ht++)nt=ut[ht],ft?St&&e.texSubImage2D(i.TEXTURE_2D,ht,0,0,mt,At,nt):e.texImage2D(i.TEXTURE_2D,ht,z,mt,At,nt);y.generateMipmaps=!1}else if(ft){if(Mt){let ht=qt(st);e.texStorage2D(i.TEXTURE_2D,Ht,z,ht.width,ht.height)}St&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,mt,At,st)}else e.texImage2D(i.TEXTURE_2D,0,z,mt,At,st);T(y)&&y.mipmapsAutoUpdate===!0&&M(ct),xt.__version=dt.version,y.onUpdate&&y.onUpdate(y)}L.__version=y.version}function $t(L,y,K){if(y.image.length!==6)return;let ct=yt(L,y),rt=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+K);let dt=n.get(rt);if(rt.version!==dt.__version||ct===!0){e.activeTexture(i.TEXTURE0+K);let xt=oe.getPrimaries(oe.workingColorSpace),it=y.colorSpace===ti?null:oe.getPrimaries(y.colorSpace),st=y.colorSpace===ti||xt===it?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let mt=y.isCompressedTexture||y.image[0].isCompressedTexture,At=y.image[0]&&y.image[0].isDataTexture,z=[];for(let bt=0;bt<6;bt++)!mt&&!At?z[bt]=_(y.image[bt],!0,s.maxCubemapSize):z[bt]=At?y.image[bt].image:y.image[bt],z[bt]=zt(y,z[bt]);let nt=z[0],ut=r.convert(y.format,y.colorSpace),ft=r.convert(y.type),Mt=S(y.internalFormat,ut,ft,y.normalized,y.colorSpace),St=y.isVideoTexture!==!0,Ht=dt.__version===void 0||ct===!0,ht=rt.dataReady,Yt=E(y,nt);pt(i.TEXTURE_CUBE_MAP,y);let Dt;if(y.isDepthTexture){if(Mt=x(y.format===pi,y.type),Ht)if(St)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Mt,nt.width,nt.height);else for(let bt=0;bt<6;bt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,Mt,nt.width,nt.height,0,ut,ft,null)}else if(mt){St&&Ht&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,Mt,nt.width,nt.height);for(let bt=0;bt<6;bt++){Dt=z[bt].mipmaps;for(let Zt=0;Zt<Dt.length;Zt++){let Ue=Dt[Zt];y.format!==en?ut!==null?St?ht&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt,0,0,Ue.width,Ue.height,ut,Ue.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt,Mt,Ue.width,Ue.height,0,Ue.data):Vt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):St?ht&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt,0,0,Ue.width,Ue.height,ut,ft,Ue.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt,Mt,Ue.width,Ue.height,0,ut,ft,Ue.data)}}}else{if(Dt=y.mipmaps,St&&Ht){Dt.length>0&&Yt++;let bt=qt(z[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,Mt,bt.width,bt.height)}for(let bt=0;bt<6;bt++)if(At){St?ht&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,z[bt].width,z[bt].height,ut,ft,z[bt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,Mt,z[bt].width,z[bt].height,0,ut,ft,z[bt].data);for(let Zt=0;Zt<Dt.length;Zt++){let Wn=Dt[Zt].image[bt].image;St?ht&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt+1,0,0,Wn.width,Wn.height,ut,ft,Wn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt+1,Mt,Wn.width,Wn.height,0,ut,ft,Wn.data)}}else{St?ht&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,ut,ft,z[bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,Mt,ut,ft,z[bt]);for(let Zt=0;Zt<Dt.length;Zt++){let Ue=Dt[Zt];St?ht&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt+1,0,0,ut,ft,Ue.image[bt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,Zt+1,Mt,ut,ft,Ue.image[bt])}}}T(y)&&y.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),dt.__version=rt.version,y.onUpdate&&y.onUpdate(y)}L.__version=y.version}function le(L,y,K,ct,rt,dt){let xt=r.convert(K.format,K.colorSpace),it=r.convert(K.type),st=S(K.internalFormat,xt,it,K.normalized,K.colorSpace),mt=n.get(y),At=n.get(K);if(At.__renderTarget=y,!mt.__hasExternalTextures){let z=Math.max(1,y.width>>dt),nt=Math.max(1,y.height>>dt);rt===i.TEXTURE_3D||rt===i.TEXTURE_2D_ARRAY?e.texImage3D(rt,dt,st,z,nt,y.depth,0,xt,it,null):e.texImage2D(rt,dt,st,z,nt,0,xt,it,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),gt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ct,rt,At.__webglTexture,0,Re(y)):(rt===i.TEXTURE_2D||rt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&rt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ct,rt,At.__webglTexture,dt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Gn(L,y,K){if(i.bindRenderbuffer(i.RENDERBUFFER,L),y.depthBuffer){let ct=y.depthTexture,rt=ct&&ct.isDepthTexture?ct.type:null,dt=x(y.stencilBuffer,rt),xt=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;gt(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Re(y),dt,y.width,y.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,Re(y),dt,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,dt,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,L)}else{let ct=y.textures;for(let rt=0;rt<ct.length;rt++){let dt=ct[rt],xt=r.convert(dt.format,dt.colorSpace),it=r.convert(dt.type),st=S(dt.internalFormat,xt,it,dt.normalized,dt.colorSpace);gt(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Re(y),st,y.width,y.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,Re(y),st,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,st,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ke(L,y,K){let ct=y.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let rt=n.get(y.depthTexture);rt.__renderTarget=y;let dt=ct?y.depthTexture.image[0]:y.depthTexture.image;(!rt.__webglTexture||dt.width!==y.width||dt.height!==y.height)&&(dt.width=y.width,dt.height=y.height,y.depthTexture.needsUpdate=!0),ct?et(y.depthTexture,0):O(y.depthTexture,0);let xt=rt.__webglTexture,it=Re(y),st=ct?i.TEXTURE_CUBE_MAP_POSITIVE_X+K:i.TEXTURE_2D,mt=y.depthTexture.format===pi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(y.depthTexture.format===ui)gt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,mt,st,xt,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,mt,st,xt,0);else if(y.depthTexture.format===pi)gt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,mt,st,xt,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,mt,st,xt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function En(L){let y=n.get(L),K=L.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==L.depthTexture){let ct=L.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),ct){let rt=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,ct.removeEventListener("dispose",rt)};ct.addEventListener("dispose",rt),y.__depthDisposeCallback=rt}y.__boundDepthTexture=ct}if(L.depthTexture&&!y.__autoAllocateDepthBuffer)if(K)for(let ct=0;ct<6;ct++)Ke(y.__webglFramebuffer[ct],L,ct);else L.texture.mipmaps.length>0?Ke(y.__webglFramebuffer[0],L,0):Ke(y.__webglFramebuffer,L,0);else if(K){y.__webglDepthbuffer=[];for(let ct=0;ct<6;ct++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[ct]),y.__webglDepthbuffer[ct]===void 0)y.__webglDepthbuffer[ct]=i.createRenderbuffer(),Gn(y.__webglDepthbuffer[ct],L,!1);else{let rt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,dt=y.__webglDepthbuffer[ct];i.bindRenderbuffer(i.RENDERBUFFER,dt),i.framebufferRenderbuffer(i.FRAMEBUFFER,rt,i.RENDERBUFFER,dt)}}else if(L.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),Gn(y.__webglDepthbuffer,L,!1);else{let rt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,dt=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,dt),i.framebufferRenderbuffer(i.FRAMEBUFFER,rt,i.RENDERBUFFER,dt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ln(L,y,K){let ct=n.get(L);y!==void 0&&le(ct.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),K!==void 0&&En(L)}function Pn(L){let y=L.texture,K=n.get(L),ct=n.get(y);L.addEventListener("dispose",U),I(L);let rt=L.textures,dt=L.isWebGLCubeRenderTarget===!0,xt=rt.length>1;if(xt||(ct.__webglTexture===void 0&&(ct.__webglTexture=i.createTexture()),ct.__version=y.version,o.memory.textures++),dt){K.__webglFramebuffer=[];for(let it=0;it<6;it++)if(y.mipmaps.length>0){K.__webglFramebuffer[it]=[];for(let st=0;st<y.mipmaps.length;st++)K.__webglFramebuffer[it][st]=i.createFramebuffer()}else K.__webglFramebuffer[it]=i.createFramebuffer()}else{if(y.mipmaps.length>0){K.__webglFramebuffer=[];for(let it=0;it<y.mipmaps.length;it++)K.__webglFramebuffer[it]=i.createFramebuffer()}else K.__webglFramebuffer=i.createFramebuffer();if(xt)for(let it=0,st=rt.length;it<st;it++){let mt=n.get(rt[it]);mt.__webglTexture===void 0&&(mt.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&gt(L)===!1){K.__webglMultisampledFramebuffer=i.createFramebuffer(),K.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let it=0;it<rt.length;it++){let st=rt[it];K.__webglColorRenderbuffer[it]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,K.__webglColorRenderbuffer[it]);let mt=r.convert(st.format,st.colorSpace),At=r.convert(st.type),z=S(st.internalFormat,mt,At,st.normalized,st.colorSpace,L.isXRRenderTarget===!0),nt=Re(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,z,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+it,i.RENDERBUFFER,K.__webglColorRenderbuffer[it])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(K.__webglDepthRenderbuffer=i.createRenderbuffer(),Gn(K.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(dt){e.bindTexture(i.TEXTURE_CUBE_MAP,ct.__webglTexture),pt(i.TEXTURE_CUBE_MAP,y);for(let it=0;it<6;it++)if(y.mipmaps.length>0)for(let st=0;st<y.mipmaps.length;st++)le(K.__webglFramebuffer[it][st],L,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,st);else le(K.__webglFramebuffer[it],L,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);T(y)?M(i.TEXTURE_CUBE_MAP):y.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),e.unbindTexture()}else if(xt){for(let it=0,st=rt.length;it<st;it++){let mt=rt[it],At=n.get(mt),z=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(z=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(z,At.__webglTexture),pt(z,mt),le(K.__webglFramebuffer,L,mt,i.COLOR_ATTACHMENT0+it,z,0),T(mt)&&M(z)}e.unbindTexture()}else{let it=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(it=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(it,ct.__webglTexture),pt(it,y),y.mipmaps.length>0)for(let st=0;st<y.mipmaps.length;st++)le(K.__webglFramebuffer[st],L,y,i.COLOR_ATTACHMENT0,it,st);else le(K.__webglFramebuffer,L,y,i.COLOR_ATTACHMENT0,it,0);T(y)?M(it):y.mipmaps.length>0&&i.texParameteri(it,i.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),e.unbindTexture()}L.depthBuffer&&En(L)}function Z(L){let y=L.textures;for(let K=0,ct=y.length;K<ct;K++){let rt=y[K];if(T(rt)&&rt.mipmapsAutoUpdate===!0){let dt=w(L),xt=n.get(rt).__webglTexture;e.bindTexture(dt,xt),M(dt),e.unbindTexture()}}}let In=[];function Ae(L){if(L.samples>0){if(gt(L)===!1){let y=L.textures,K=L.width,ct=L.height,rt=i.COLOR_BUFFER_BIT,dt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=n.get(L),it=y.length>1;if(it)for(let mt=0;mt<y.length;mt++)e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let mt=0;mt<y.length;mt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(rt|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(rt|=i.STENCIL_BUFFER_BIT)),it){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,xt.__webglColorRenderbuffer[mt]);let At=n.get(y[mt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,At,0)}i.blitFramebuffer(0,0,K,ct,0,0,K,ct,rt,i.NEAREST),l===!0&&(In.length=0,In.push(i.COLOR_ATTACHMENT0+mt),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&In.push(dt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,In))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),it)for(let mt=0;mt<y.length;mt++){e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,xt.__webglColorRenderbuffer[mt]);let At=n.get(y[mt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,At,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&l){let y=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function Re(L){return Math.min(s.maxSamples,L.samples)}function gt(L){let y=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Oe(L){let y=o.render.frame;u.get(L)!==y&&(u.set(L,y),L.update())}function zt(L,y){let K=L.colorSpace,ct=L.format,rt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||K!==Ms&&K!==ti&&(oe.getTransfer(K)===me?(ct!==en||rt!==pn)&&Vt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):kt("WebGLTextures: Unsupported texture color space:",K)),y}function qt(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=H,this.resetTextureUnits=F,this.getTextureUnits=W,this.setTextureUnits=A,this.setTexture2D=O,this.setTexture2DArray=Y,this.setTexture3D=$,this.setTextureCube=et,this.rebindTextures=Ln,this.setupRenderTarget=Pn,this.updateRenderTargetMipmap=Z,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=En,this.setupFrameBufferTexture=le,this.useMultisampledRTT=gt,this.dispose=D}function M_(i,t){function e(n,s=ti){let r,o=oe.getTransfer(s);if(n===pn)return i.UNSIGNED_BYTE;if(n===hl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===fl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ru)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Cu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===wu)return i.BYTE;if(n===Au)return i.SHORT;if(n===_r)return i.UNSIGNED_SHORT;if(n===ul)return i.INT;if(n===mn)return i.UNSIGNED_INT;if(n===gn)return i.FLOAT;if(n===xn)return i.HALF_FLOAT;if(n===Lu)return i.ALPHA;if(n===Pu)return i.RGB;if(n===en)return i.RGBA;if(n===ui)return i.DEPTH_COMPONENT;if(n===pi)return i.DEPTH_STENCIL;if(n===yr)return i.RED;if(n===dl)return i.RED_INTEGER;if(n===is)return i.RG;if(n===pl)return i.RG_INTEGER;if(n===ml)return i.RGBA_INTEGER;if(n===bo||n===Eo||n===To||n===wo)if(o===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===bo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Eo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===To)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===wo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===bo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Eo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===To)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===wo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===gl||n===xl||n===vl||n===_l)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===gl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===xl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===vl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===_l)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===yl||n===Ml||n===Sl||n===bl||n===El||n===Ao||n===Tl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===yl||n===Ml)return o===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Sl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===bl)return r.COMPRESSED_R11_EAC;if(n===El)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ao)return r.COMPRESSED_RG11_EAC;if(n===Tl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===wl||n===Al||n===Rl||n===Cl||n===Ll||n===Pl||n===Il||n===Nl||n===Dl||n===Ul||n===Fl||n===Ol||n===Bl||n===zl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===wl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Al)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Rl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Cl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ll)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Pl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Il)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Nl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Dl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ul)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Fl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ol)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Bl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===zl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Hl||n===kl||n===Vl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Hl)return o===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===kl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Vl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Gl||n===Wl||n===Ro||n===ql)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Gl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Wl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ro)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ql)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ps?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var S_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,b_=`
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

}`,Ku=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new mo(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new ge({vertexShader:S_,fragmentShader:b_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ot(new Ts(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Qu=class extends hi{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,f=null,h=null,d=null,p=null,v=typeof XRWebGLBinding<"u",m=new Ku,g={},_=e.getContextAttributes(),T=null,M=null,w=[],S=[],x=new Rt,E=null,I=null,R=new fn;R.viewport=new de;let q=new fn;q.viewport=new de;let U=[R,q],N=new ll,B=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(P){let O=w[P];return O===void 0&&(O=new hr,w[P]=O),O.getTargetRaySpace()},this.getControllerGrip=function(P){let O=w[P];return O===void 0&&(O=new hr,w[P]=O),O.getGripSpace()},this.getHand=function(P){let O=w[P];return O===void 0&&(O=new hr,w[P]=O),O.getHandSpace()};function k(P){let O=S.indexOf(P.inputSource);if(O===-1)return;let Y=w[O];Y!==void 0&&(Y.update(P.inputSource,P.frame,c||o),Y.dispatchEvent({type:P.type,data:P.inputSource}))}function V(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",J);for(let P=0;P<w.length;P++){let O=S[P];O!==null&&(S[P]=null,w[P].disconnect(O))}B=null,D=null,m.reset();for(let P in g)delete g[P];if(t.setRenderTarget(T),d=null,h=null,f=null,s=null,M=null,H.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(x.width,x.height,!1),I!==null){let P=I.camera;P.fov=I.fov,P.zoom=I.zoom,P.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(P){r=P,n.isPresenting===!0&&Vt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(P){a=P,n.isPresenting===!0&&Vt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(P){c=P},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return f===null&&v&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(P){if(s=P,s!==null){if(T=t.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",V),s.addEventListener("inputsourceschange",J),_.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Y=null,$=null,et=null;_.depth&&(et=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Y=_.stencil?pi:ui,$=_.stencil?Ps:mn);let ot={colorFormat:e.RGBA8,depthFormat:et,scaleFactor:r};f=this.getBinding(),h=f.createProjectionLayer(ot),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),M=new je(h.textureWidth,h.textureHeight,{format:en,type:pn,depthTexture:new An(h.textureWidth,h.textureHeight,$,void 0,void 0,void 0,void 0,void 0,void 0,Y),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let Y={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Y),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new je(d.framebufferWidth,d.framebufferHeight,{format:en,type:pn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),H.setContext(s),H.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function J(P){for(let O=0;O<P.removed.length;O++){let Y=P.removed[O],$=S.indexOf(Y);$>=0&&(S[$]=null,w[$].disconnect(Y))}for(let O=0;O<P.added.length;O++){let Y=P.added[O],$=S.indexOf(Y);if($===-1){for(let ot=0;ot<w.length;ot++)if(ot>=S.length){S.push(Y),$=ot;break}else if(S[ot]===null){S[ot]=Y,$=ot;break}if($===-1)break}let et=w[$];et&&et.connect(Y)}}function C(P,O){O===null?P.matrixWorld.copy(P.matrix):P.matrixWorld.multiplyMatrices(O.matrixWorld,P.matrix),P.matrixWorldInverse.copy(P.matrixWorld).invert()}this.updateCamera=function(P){if(s===null)return;let O=P.near,Y=P.far;m.texture!==null&&(m.depthNear>0&&(O=m.depthNear),m.depthFar>0&&(Y=m.depthFar)),N.near=q.near=R.near=O,N.far=q.far=R.far=Y,(B!==N.near||D!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),B=N.near,D=N.far),N.layers.mask=P.layers.mask|6,R.layers.mask=N.layers.mask&-5,q.layers.mask=N.layers.mask&-3;let $=P.parent,et=N.cameras;C(N,$);for(let ot=0;ot<et.length;ot++)C(et[ot],$);N.projectionMatrix.copy(R.projectionMatrix),N.projectionMatrixInverse.copy(R.projectionMatrixInverse),I===null&&P.isPerspectiveCamera&&(I={camera:P,fov:P.fov,zoom:P.zoom}),F(P,N,$)};function F(P,O,Y){Y===null?P.matrix.copy(O.matrixWorld):(P.matrix.copy(Y.matrixWorld),P.matrix.invert(),P.matrix.multiply(O.matrixWorld)),P.matrix.decompose(P.position,P.quaternion,P.scale),P.updateMatrixWorld(!0),P.projectionMatrix.copy(O.projectionMatrix),P.projectionMatrixInverse.copy(O.projectionMatrixInverse),P.isPerspectiveCamera&&(P.fov=Va*2*Math.atan(1/P.projectionMatrix.elements[5]),P.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(P){l=P,h!==null&&(h.fixedFoveation=P),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=P)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(P){return g[P]};let W=null;function A(P,O){if(u=O.getViewerPose(c||o),p=O,u!==null){let Y=u.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let $=!1;Y.length!==N.cameras.length&&(N.cameras.length=0,$=!0);for(let at=0;at<Y.length;at++){let pt=Y[at],yt=null;if(d!==null)yt=d.getViewport(pt);else{let Bt=f.getViewSubImage(h,pt);yt=Bt.viewport,at===0&&(t.setRenderTargetTextures(M,Bt.colorTexture,Bt.depthStencilTexture),t.setRenderTarget(M))}let wt=U[at];wt===void 0&&(wt=new fn,wt.layers.enable(at),wt.viewport=new de,U[at]=wt),wt.matrix.fromArray(pt.transform.matrix),wt.matrix.decompose(wt.position,wt.quaternion,wt.scale),wt.projectionMatrix.fromArray(pt.projectionMatrix),wt.projectionMatrixInverse.copy(wt.projectionMatrix).invert(),wt.viewport.set(yt.x,yt.y,yt.width,yt.height),at===0&&(N.matrix.copy(wt.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),$===!0&&N.cameras.push(wt)}let et=s.enabledFeatures;if(et&&et.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){f=n.getBinding();let at=f.getDepthInformation(Y[0]);at&&at.isValid&&at.texture&&m.init(at,s.renderState)}if(et&&et.includes("camera-access")&&v){t.state.unbindTexture(),f=n.getBinding();for(let at=0;at<Y.length;at++){let pt=Y[at].camera;if(pt){let yt=g[pt];yt||(yt=new mo,g[pt]=yt);let wt=f.getCameraImage(pt);yt.sourceTexture=wt}}}}for(let Y=0;Y<w.length;Y++){let $=S[Y],et=w[Y];$!==null&&et!==void 0&&et.update($,O,c||o)}W&&W(P,O),O.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:O}),p=null}let H=new qd;H.setAnimationLoop(A),this.setAnimationLoop=function(P){W=P},this.dispose=function(){}}},E_=new Ft,ep=new It;ep.set(-1,0,0,0,1,0,0,0,1);function T_(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Bu(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,_,T,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),f(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),h(m,g),g.isMeshPhysicalMaterial&&d(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),v(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,_,T):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===dn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===dn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let _=t.get(g),T=_.envMap,M=_.envMapRotation;T&&(m.envMap.value=T,m.envMapRotation.value.setFromMatrix4(E_.makeRotationFromEuler(M)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(ep),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,_,T){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*_,m.scale.value=T*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function f(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function h(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,_){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===dn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function v(m,g){let _=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function w_(i,t,e,n){let s={},r={};function o(_,T){let M=T.program;n.uniformBlockBinding(_,M,s[_.id])}function a(_,T){let M=s[_.id];M===void 0&&(p(_),M=l(_),s[_.id]=M,_.addEventListener("dispose",m));let w=T.program;n.updateUBOMapping(_,w);let S=t.render.frame;r[_.id]!==S&&(c(_),r[_.id]=S)}function l(_){let T=i.createBuffer(),M=_.__size,w=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,M,w),i.bindBuffer(i.UNIFORM_BUFFER,null),T}function c(_){let T=s[_.id],M=_.uniforms,w=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let S=0,x=M.length;S<x;S++){let E=M[S];if(Array.isArray(E))for(let I=0,R=E.length;I<R;I++)u(E[I],S,I,w);else u(E,S,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(_,T,M,w){if(h(_,T,M,w)===!0){let S=_.__offset,x=_.value;if(Array.isArray(x)){let E=0;for(let I=0;I<x.length;I++){let R=x[I],q=v(R,!0);f(R,_.__data,E),E+=q.storage/Float32Array.BYTES_PER_ELEMENT}}else f(x,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,S,_.__data)}}function f(_,T,M){typeof _=="number"||typeof _=="boolean"?T[M]=_:_.isMatrix3?(T[M]=_.elements[0],T[M+1]=_.elements[1],T[M+2]=_.elements[2],T[M+3]=0,T[M+4]=_.elements[3],T[M+5]=_.elements[4],T[M+6]=_.elements[5],T[M+7]=0,T[M+8]=_.elements[6],T[M+9]=_.elements[7],T[M+10]=_.elements[8],T[M+11]=0):ArrayBuffer.isView(_)?T.set(_.subarray(0,T.length-M),M):_.toArray(T,M)}function h(_,T,M,w){let S=_.value,x=T+"_"+M;if(Array.isArray(S)){w[x]===void 0&&(w[x]=[]);let E=w[x],I=!1;for(let R=0;R<S.length;R++)d(S[R],E,R)===!0&&(I=!0);return I}return d(S,w,x)}function d(_,T,M){if(T[M]===void 0)return typeof _=="number"||typeof _=="boolean"?T[M]=_:ArrayBuffer.isView(_)?T[M]=_.slice():T[M]=_.clone(),!0;{let w=T[M];if(typeof _=="number"||typeof _=="boolean"){if(w!==_)return T[M]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(w.equals(_)===!1)return w.copy(_),!0}}return!1}function p(_){let T=_.uniforms,M=0,w=16;for(let x=0,E=T.length;x<E;x++){let I=Array.isArray(T[x])?T[x]:[T[x]];for(let R=0,q=I.length;R<q;R++){let U=I[R],N=Array.isArray(U.value)?U.value:[U.value],B=Array.isArray(T[x])||Array.isArray(U.value),D=M;for(let V=0,J=N.length;V<J;V++){let C=N[V],F=v(C,B),W=M%w,A=W%F.boundary,H=W+A;M+=A,H!==0&&w-H<F.storage&&(M+=w-H),V===0&&(D=M),M+=F.storage}let k=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new k((M-D)/Float32Array.BYTES_PER_ELEMENT),U.__offset=D}}let S=M%w;return S>0&&(M+=w-S),_.__size=M,_.__cache={},this}function v(_,T){let M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=16,M.storage=48):_.isMatrix4?(M.boundary=16,M.storage=64):_.isTexture?Vt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(M.boundary=16,M.storage=_.byteLength):Vt("WebGLRenderer: Unsupported uniform value type.",_),T===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(_){let T=_.target;T.removeEventListener("dispose",m),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function g(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:o,update:a,dispose:g}}var A_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),mi=null;function R_(){return mi===null&&(mi=new di(A_,16,16,is,xn),mi.name="DFG_LUT",mi.minFilter=Ce,mi.magFilter=Ce,mi.wrapS=Dn,mi.wrapT=Dn,mi.generateMipmaps=!1,mi.needsUpdate=!0),mi}var jl=class{constructor(t={}){let{canvas:e=gd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:d=pn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let v=d,m=new Set([ml,pl,dl]),g=new Set([pn,mn,_r,Ps,hl,fl]),_=new Uint32Array(4),T=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,S=null,x=[],E=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=zn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,q=!1,U=null,N=null,B=null,D=null;this._outputColorSpace=Qe;let k=0,V=0,J=null,C=-1,F=null,W=new de,A=new de,H=null,P=new Xt(0),O=0,Y=e.width,$=e.height,et=1,ot=null,lt=null,at=new de(0,0,Y,$),pt=new de(0,0,Y,$),yt=!1,wt=new Ss,Bt=new Xa,ne=!1,$t=!1,le=new Ft,Gn=new G,Ke=new de,En={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ln=!1;function Pn(){return J===null?et:1}let Z=n;function In(b,X){return e.getContext(b,X)}let Ae,Re,gt,Oe,zt,qt,L,y,K,ct,rt,dt,xt,it,st,mt,At,z,nt,ut,ft,Mt,St;try{let b={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Yt,!1),e.addEventListener("webglcontextrestored",Dt,!1),e.addEventListener("webglcontextcreationerror",bt,!1),Z===null){let X="webgl2";if(Z=In(X,b),Z===null)throw In(X)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ht()}catch(b){throw e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),kt("WebGLRenderer: "+b.message),b}function Ht(){Ae=new zx(Z),Ae.init(),ft=new M_(Z,Ae),Re=new Rx(Z,Ae,t,ft),gt=new __(Z,Ae),Re.reversedDepthBuffer&&h&&gt.buffers.depth.setReversed(!0),N=Z.createFramebuffer(),B=Z.createFramebuffer(),D=Z.createFramebuffer(),Oe=new Vx(Z),zt=new r_,qt=new y_(Z,Ae,gt,zt,Re,ft,Oe),L=new Bx(R),y=new k0(Z),Mt=new wx(Z,y),K=new Hx(Z,y,Oe,Mt),ct=new Wx(Z,K,y,Mt,Oe),z=new Gx(Z,Re,qt),st=new Cx(zt),rt=new s_(R,L,Ae,Re,Mt,st),dt=new T_(R,zt),xt=new a_,it=new d_(Ae),At=new Tx(R,L,gt,ct,p,l),mt=new v_(R,ct,Re),St=new w_(Z,Oe,Re,gt),nt=new Ax(Z,Ae,Oe),ut=new kx(Z,Ae,Oe),Oe.programs=rt.programs,R.capabilities=Re,R.extensions=Ae,R.properties=zt,R.renderLists=xt,R.shadowMap=mt,R.state=gt,R.info=Oe}v!==pn&&(I=new Xx(v,e.width,e.height,a,s,r));let ht=new Qu(R,Z);this.xr=ht,this.getContext=function(){return Z},this.getContextAttributes=function(){return Z.getContextAttributes()},this.forceContextLoss=function(){let b=Ae.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=Ae.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return et},this.setPixelRatio=function(b){b===void 0||b===et||(et=b,this.setSize(Y,$,!1))},this.getSize=function(b){return b.set(Y,$)},this.setSize=function(b,X,tt=!0){if(ht.isPresenting){Vt("WebGLRenderer: Can't change size while VR device is presenting.");return}Y=b,$=X,e.width=Math.floor(b*et),e.height=Math.floor(X*et),tt===!0&&(e.style.width=b+"px",e.style.height=X+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,b,X)},this.getDrawingBufferSize=function(b){return b.set(Y*et,$*et).floor()},this.setDrawingBufferSize=function(b,X,tt){Y=b,$=X,et=tt,e.width=Math.floor(b*tt),e.height=Math.floor(X*tt),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,b,X)},this.setEffects=function(b){if(v===pn){kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let X=0;X<b.length;X++)if(b[X].isOutputPass===!0){Vt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(W)},this.getViewport=function(b){return b.copy(at)},this.setViewport=function(b,X,tt,Q){b.isVector4?at.set(b.x,b.y,b.z,b.w):at.set(b,X,tt,Q),gt.viewport(W.copy(at).multiplyScalar(Pn()).round())},this.getScissor=function(b){return b.copy(pt)},this.setScissor=function(b,X,tt,Q){b.isVector4?pt.set(b.x,b.y,b.z,b.w):pt.set(b,X,tt,Q),gt.scissor(A.copy(pt).multiplyScalar(Pn()).round())},this.getScissorTest=function(){return yt},this.setScissorTest=function(b){gt.setScissorTest(yt=b)},this.setOpaqueSort=function(b){ot=b},this.setTransparentSort=function(b){lt=b},this.getClearColor=function(b){return b.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor(...arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha(...arguments)},this.clear=function(b=!0,X=!0,tt=!0){let Q=0;if(b){let j=!1;if(J!==null){let vt=J.texture.format;j=m.has(vt)}if(j){let vt=J.texture.type,Ct=g.has(vt),_t=At.getClearColor(),Tt=At.getClearAlpha(),Ut=_t.r,Wt=_t.g,re=_t.b;Ct?(_[0]=Ut,_[1]=Wt,_[2]=re,_[3]=Tt,Z.clearBufferuiv(Z.COLOR,0,_)):(T[0]=Ut,T[1]=Wt,T[2]=re,T[3]=Tt,Z.clearBufferiv(Z.COLOR,0,T))}else Q|=Z.COLOR_BUFFER_BIT}X&&(Q|=Z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),tt&&(Q|=Z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Q!==0&&Z.clear(Q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),U=b},this.dispose=function(){e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),I!==null&&I.dispose(),At.dispose(),xt.dispose(),it.dispose(),qt.dispose(),zt.dispose(),L.dispose(),ct.dispose(),K.dispose(),Mt.dispose(),St.dispose(),rt.dispose(),ht.dispose(),ht.removeEventListener("sessionstart",$h),ht.removeEventListener("sessionend",Kh),ds.stop()};function Yt(b){b.preventDefault(),Uu("WebGLRenderer: Context Lost."),q=!0}function Dt(){Uu("WebGLRenderer: Context Restored."),q=!1;let b=Oe.autoReset,X=mt.enabled,tt=mt.autoUpdate,Q=mt.needsUpdate,j=mt.type;Ht(),Oe.autoReset=b,mt.enabled=X,mt.autoUpdate=tt,mt.needsUpdate=Q,mt.type=j}function bt(b){kt("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Zt(b){let X=b.target;X.removeEventListener("dispose",Zt),Ue(X)}function Ue(b){Wn(b),zt.remove(b)}function Wn(b){let X=zt.get(b).programs;X!==void 0&&(X.forEach(function(tt){rt.releaseProgram(tt)}),(b.isShaderMaterial||b.isNodeMaterial)&&rt.releaseShaderCache(b))}this.renderBufferDirect=function(b,X,tt,Q,j,vt){X===null&&(X=En);let Ct=j.isMesh&&j.matrixWorld.determinantAffine()<0,_t=$p(b,X,tt,Q,j);gt.setMaterial(Q,Ct);let Tt=tt.index,Ut=1;if(Q.wireframe===!0){if(Tt=K.getWireframeAttribute(tt),Tt===void 0)return;Ut=2}let Wt=tt.drawRange,re=tt.attributes.position,Nt=Wt.start*Ut,jt=(Wt.start+Wt.count)*Ut;vt!==null&&(Nt=Math.max(Nt,vt.start*Ut),jt=Math.min(jt,(vt.start+vt.count)*Ut)),Tt!==null?(Nt=Math.max(Nt,0),jt=Math.min(jt,Tt.count)):re!=null&&(Nt=Math.max(Nt,0),jt=Math.min(jt,re.count));let Pe=jt-Nt;if(Pe<0||Pe===1/0)return;Mt.setup(j,Q,_t,tt,Tt);let Se,_e=nt;if(Tt!==null&&(Se=y.get(Tt),_e=ut,_e.setIndex(Se)),j.isMesh)Q.wireframe===!0?(gt.setLineWidth(Q.wireframeLinewidth*Pn()),_e.setMode(Z.LINES)):_e.setMode(Z.TRIANGLES);else if(j.isLine){let rn=Q.linewidth;rn===void 0&&(rn=1),gt.setLineWidth(rn*Pn()),j.isLineSegments?_e.setMode(Z.LINES):j.isLineLoop?_e.setMode(Z.LINE_LOOP):_e.setMode(Z.LINE_STRIP)}else j.isPoints?_e.setMode(Z.POINTS):j.isSprite&&_e.setMode(Z.TRIANGLES);if(j.isBatchedMesh)if(Ae.get("WEBGL_multi_draw"))_e.renderMultiDraw(j._multiDrawStarts,j._multiDrawCounts,j._multiDrawCount);else{let rn=j._multiDrawStarts,Lt=j._multiDrawCounts,hn=j._multiDrawCount,fe=Tt?y.get(Tt).bytesPerElement:1,ps=zt.get(Q).currentProgram.getUniforms();for(let on=0;on<hn;on++)ps.setValue(Z,"_gl_DrawID",on),_e.render(rn[on]/fe,Lt[on])}else if(j.isInstancedMesh)_e.renderInstances(Nt,Pe,j.count);else if(tt.isInstancedBufferGeometry){let rn=tt._maxInstanceCount!==void 0?tt._maxInstanceCount:1/0,Lt=Math.min(tt.instanceCount,rn);_e.renderInstances(Nt,Pe,Lt)}else _e.render(Nt,Pe)};function Jh(b,X,tt,Q){U!==null&&b.isNodeMaterial&&U.setObject(Q,b),ne===!0&&st.setState(b,tt,!1),b.transparent===!0&&b.side===xe&&b.forceSinglePass===!1?(b.side=dn,b.needsUpdate=!0,Jr(b,X,Q),b.side=Mn,b.needsUpdate=!0,Jr(b,X,Q),b.side=xe):Jr(b,X,Q)}this.compile=function(b,X,tt=null){tt===null&&(tt=b),U!==null&&U.renderStart(b,X,tt),S=it.get(tt),S.init(X),E.push(S),tt.traverseVisible(function(j){j.isLight&&j.layers.test(X.layers)&&(S.pushLight(j),j.castShadow&&S.pushShadow(j))}),b!==tt&&b.traverseVisible(function(j){j.isLight&&j.layers.test(X.layers)&&(S.pushLight(j),j.castShadow&&S.pushShadow(j))}),S.setupLights(),U!==null&&U.updateLights(S.state.lightsArray),$t=this.localClippingEnabled,ne=st.init(this.clippingPlanes,$t),ne===!0&&st.setGlobalState(this.clippingPlanes,X),U!==null&&mt.render(S.state.shadowsArray,tt,X);let Q=new Set;return b.traverse(function(j){if(!(j.isMesh||j.isPoints||j.isLine||j.isSprite))return;let vt=j.material;if(vt)if(Array.isArray(vt))for(let Ct=0;Ct<vt.length;Ct++){let _t=vt[Ct];Jh(_t,tt,X,j),Q.add(_t)}else Jh(vt,tt,X,j),Q.add(vt)}),S=E.pop(),U!==null&&U.renderEnd(),Q},this.compileAsync=function(b,X,tt=null){let Q=this.compile(b,X,tt);return new Promise(j=>{function vt(){if(Q.forEach(function(Ct){let Tt=zt.get(Ct).currentProgram;(Tt===void 0||Tt.isReady())&&Q.delete(Ct)}),Q.size===0){j(b);return}setTimeout(vt,10)}Ae.get("KHR_parallel_shader_compile")!==null?vt():setTimeout(vt,10)})};let Lc=null;function Zp(b){Lc&&Lc(b)}function $h(){ds.stop()}function Kh(){ds.start()}let ds=new qd;ds.setAnimationLoop(Zp),typeof self<"u"&&ds.setContext(self),this.setAnimationLoop=function(b){Lc=b,ht.setAnimationLoop(b),b===null?ds.stop():ds.start()},ht.addEventListener("sessionstart",$h),ht.addEventListener("sessionend",Kh),this.render=function(b,X){if(X!==void 0&&X.isCamera!==!0){kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(q===!0)return;U!==null&&U.renderStart(b,X);let tt=ht.enabled===!0&&ht.isPresenting===!0,Q=I!==null&&(J===null||tt)&&I.begin(R,J);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),ht.enabled===!0&&ht.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ht.cameraAutoUpdate===!0&&ht.updateCamera(X),X=ht.getCamera()),b.isScene===!0&&b.onBeforeRender(R,b,X,J),S=it.get(b,E.length),S.init(X),S.state.textureUnits=qt.getTextureUnits(),E.push(S),le.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),X.isArrayCamera?Bt.setFromArrayCamera(X):wt.setFromProjectionMatrix(le,Un,X.reversedDepth),$t=this.localClippingEnabled,ne=st.init(this.clippingPlanes,$t),w=xt.get(b,x.length),w.init(),x.push(w),this.info.render.frame++,ht.enabled===!0&&ht.isPresenting===!0){let Ct=R.xr.getDepthSensingMesh();Ct!==null&&Pc(Ct,X,-1/0,R.sortObjects)}Pc(b,X,0,R.sortObjects),w.finish(),U!==null&&U.updateLights(S.state.lightsArray),R.sortObjects===!0&&w.sort(ot,lt),Ln=ht.enabled===!1||ht.isPresenting===!1||ht.hasDepthSensing()===!1,Ln&&At.addToRenderList(w,b),this.info.autoReset===!0&&this.info.reset(),ne===!0&&st.beginShadows();let j=S.state.shadowsArray;if(mt.render(j,b,X),ne===!0&&st.endShadows(),(Q&&I.hasRenderPass())===!1){let Ct=w.opaque,_t=w.transmissive;if(S.setupLights(),X.isArrayCamera){let Tt=X.cameras;if(_t.length>0)for(let Ut=0,Wt=Tt.length;Ut<Wt;Ut++){let re=Tt[Ut];jh(Ct,_t,b,re)}Ln&&At.render(b);for(let Ut=0,Wt=Tt.length;Ut<Wt;Ut++){let re=Tt[Ut];Qh(w,b,re,re.viewport)}}else _t.length>0&&jh(Ct,_t,b,X),Ln&&At.render(b),Qh(w,b,X)}J!==null&&V===0&&(qt.updateMultisampleRenderTarget(J),qt.updateRenderTargetMipmap(J)),Q&&I.end(R),b.isScene===!0&&b.onAfterRender(R,b,X),Mt.resetDefaultState(),C=-1,F=null,E.pop(),E.length>0?(S=E[E.length-1],qt.setTextureUnits(S.state.textureUnits),ne===!0&&st.setGlobalState(R.clippingPlanes,S.state.camera)):S=null,x.pop(),x.length>0?w=x[x.length-1]:w=null,U!==null&&U.renderEnd()};function Pc(b,X,tt,Q){if(b.visible===!1)return;if(b.layers.test(X.layers)){if(b.isGroup)tt=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(X);else if(b.isLight)S.pushLight(b),b.castShadow&&S.pushShadow(b);else if(b.isSprite){let Ct=X.isArrayCamera?Bt:wt;if(!b.frustumCulled||b.intersectsFrustum(Ct)){Q&&Ke.setFromMatrixPosition(b.matrixWorld).applyMatrix4(le);let _t=ct.update(b),Tt=b.material;Tt.visible&&w.push(b,_t,Tt,tt,Ke.z,null,X)}}else if(b.isMesh||b.isLine||b.isPoints){let Ct=X.isArrayCamera?Bt:wt;if(!b.frustumCulled||b.intersectsFrustum(Ct)){let _t=ct.update(b),Tt=b.material;if(Q&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Ke.copy(b.boundingSphere.center)):(_t.boundingSphere===null&&_t.computeBoundingSphere(),Ke.copy(_t.boundingSphere.center)),Ke.applyMatrix4(b.matrixWorld).applyMatrix4(le)),Array.isArray(Tt)){let Ut=_t.groups;for(let Wt=0,re=Ut.length;Wt<re;Wt++){let Nt=Ut[Wt],jt=Tt[Nt.materialIndex];jt&&jt.visible&&w.push(b,_t,jt,tt,Ke.z,Nt,X)}}else Tt.visible&&w.push(b,_t,Tt,tt,Ke.z,null,X)}}}let vt=b.children;for(let Ct=0,_t=vt.length;Ct<_t;Ct++)Pc(vt[Ct],X,tt,Q)}function Qh(b,X,tt,Q){let{opaque:j,transmissive:vt,transparent:Ct}=b;S.setupLightsView(tt),ne===!0&&st.setGlobalState(R.clippingPlanes,tt),Q&&gt.viewport(W.copy(Q)),j.length>0&&ta(j,X,tt),vt.length>0&&ta(vt,X,tt),Ct.length>0&&ta(Ct,X,tt),gt.buffers.depth.setTest(!0),gt.buffers.depth.setMask(!0),gt.buffers.color.setMask(!0),gt.setPolygonOffset(!1)}function jh(b,X,tt,Q){if((tt.isScene===!0?tt.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[Q.id]===void 0){let Nt=Ae.has("EXT_color_buffer_half_float")||Ae.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[Q.id]=new je(1,1,{generateMipmaps:!0,type:Nt?xn:pn,minFilter:tn,samples:Math.max(4,Re.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:oe.workingColorSpace})}let vt=S.state.transmissionRenderTarget[Q.id],Ct=Q.viewport||W;vt.setSize(Ct.z*R.transmissionResolutionScale,Ct.w*R.transmissionResolutionScale);let _t=R.getRenderTarget(),Tt=R.getActiveCubeFace(),Ut=R.getActiveMipmapLevel();R.setRenderTarget(vt),R.getClearColor(P),O=R.getClearAlpha(),O<1&&R.setClearColor(16777215,.5),R.clear(),Ln&&At.render(tt);let Wt=R.toneMapping;R.toneMapping=zn;let re=Q.viewport;if(Q.viewport!==void 0&&(Q.viewport=void 0),S.setupLightsView(Q),ne===!0&&st.setGlobalState(R.clippingPlanes,Q),ta(b,tt,Q),qt.updateMultisampleRenderTarget(vt),qt.updateRenderTargetMipmap(vt),Ae.has("WEBGL_multisampled_render_to_texture")===!1){let Nt=!1;for(let jt=0,Pe=X.length;jt<Pe;jt++){let Se=X[jt],{object:_e,geometry:rn,material:Lt,group:hn}=Se;if(Lt.side===xe&&_e.layers.test(Q.layers)){let fe=Lt.side;Lt.side=dn,Lt.needsUpdate=!0,tf(_e,tt,Q,rn,Lt,hn),Lt.side=fe,Lt.needsUpdate=!0,Nt=!0}}Nt===!0&&(qt.updateMultisampleRenderTarget(vt),qt.updateRenderTargetMipmap(vt))}R.setRenderTarget(_t,Tt,Ut),R.setClearColor(P,O),re!==void 0&&(Q.viewport=re),R.toneMapping=Wt}function ta(b,X,tt){let Q=X.isScene===!0?X.overrideMaterial:null;for(let j=0,vt=b.length;j<vt;j++){let Ct=b[j],{object:_t,geometry:Tt,group:Ut}=Ct,Wt=Ct.material;Wt.allowOverride===!0&&Q!==null&&(Wt=Q),_t.layers.test(tt.layers)&&tf(_t,X,tt,Tt,Wt,Ut)}}function tf(b,X,tt,Q,j,vt){U!==null&&j.isNodeMaterial&&U.setObject(b,j),b.onBeforeRender(R,X,tt,Q,j,vt),b.modelViewMatrix.multiplyMatrices(tt.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),j.onBeforeRender(R,X,tt,Q,b,vt),j.transparent===!0&&j.side===xe&&j.forceSinglePass===!1?(j.side=dn,j.needsUpdate=!0,R.renderBufferDirect(tt,X,Q,j,b,vt),j.side=Mn,j.needsUpdate=!0,R.renderBufferDirect(tt,X,Q,j,b,vt),j.side=xe):R.renderBufferDirect(tt,X,Q,j,b,vt),b.onAfterRender(R,X,tt,Q,j,vt)}function ef(b){let X=0;for(let tt of b)tt.texture!==null&&X++;return X}function Jr(b,X,tt){X.isScene!==!0&&(X=En);let Q=zt.get(b),j=S.state.lights,vt=S.state.shadowsArray,Ct=j.state.version,_t=rt.getParameters(b,j.state,vt,X,tt,S.state.lightProbeGridArray),Tt=rt.getProgramCacheKey(_t),Ut=Q.programs;Q.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?X.environment:null,Q.fog=X.fog;let Wt=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;Q.envMap=L.get(b.envMap||Q.environment,Wt),Q.envMapRotation=Q.environment!==null&&b.envMap===null?X.environmentRotation:b.envMapRotation,Ut===void 0&&(b.addEventListener("dispose",Zt),Ut=new Map,Q.programs=Ut,Q.programVariants=new Map);let re=Ut.get(Tt);if(re!==void 0){if(Q.currentProgram===re&&Q.lightsStateVersion===Ct)return sf(b,_t),re}else _t.uniforms=rt.getUniforms(b),U!==null&&b.isNodeMaterial&&U.build(b,tt,_t),b.onBeforeCompile(_t,R),re=rt.acquireProgram(_t,Tt),Ut.set(Tt,re),Q.uniforms=_t.uniforms;let Nt=Q.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Nt.clippingPlanes=st.uniform),sf(b,_t),Q.needsLights=Qp(b),Q.lightsStateVersion=Ct,Q.needsLights&&(Nt.ambientLightColor.value=j.state.ambient,Nt.sunLights.value=j.state.sun,Nt.sunLightShadows.value=j.state.sunShadow,Nt.directionalLights.value=j.state.directional,Nt.directionalLightShadows.value=j.state.directionalShadow,Nt.spotLights.value=j.state.spot,Nt.spotLightShadows.value=j.state.spotShadow,Nt.rectAreaLights.value=j.state.rectArea,Nt.ltc_1.value=j.state.rectAreaLTC1,Nt.ltc_2.value=j.state.rectAreaLTC2,Nt.pointLights.value=j.state.point,Nt.pointLightShadows.value=j.state.pointShadow,Nt.hemisphereLights.value=j.state.hemi,Nt.sunShadowMatrix.value=j.state.sunShadowMatrix,Nt.sunShadowCascade.value=j.state.sunShadowCascade,Nt.directionalShadowMatrix.value=j.state.directionalShadowMatrix,Nt.spotLightMatrix.value=j.state.spotLightMatrix,Nt.spotLightMap.value=j.state.spotLightMap,Nt.pointShadowMatrix.value=j.state.pointShadowMatrix),Q.numLightProbeGrids=ef(S.state.lightProbeGridArray),Q.currentProgram=re,Q.uniformsList=null,re}function Jp(b,X,tt,Q,j){let vt=zt.get(b),Ct=vt.currentProgram.id+","+Q+","+j,_t=vt.programVariants.get(Ct);return _t===void 0?(_t=Jr(b,X,tt),vt.programVariants.set(Ct,_t)):(vt.currentProgram=_t,vt.uniformsList=null,vt.outputColorSpace=Q,vt.toneMapping=j),_t}function nf(b){if(b.uniformsList===null){let X=b.currentProgram.getUniforms();b.uniformsList=Mr.seqWithValue(X.seq,b.uniforms)}return b.uniformsList}function sf(b,X){let tt=zt.get(b);tt.outputColorSpace=X.outputColorSpace,tt.batching=X.batching,tt.batchingColor=X.batchingColor,tt.instancing=X.instancing,tt.instancingColor=X.instancingColor,tt.instancingMorph=X.instancingMorph,tt.skinning=X.skinning,tt.morphTargets=X.morphTargets,tt.morphNormals=X.morphNormals,tt.morphColors=X.morphColors,tt.morphTargetsCount=X.morphTargetsCount,tt.numClippingPlanes=X.numClippingPlanes,tt.numIntersection=X.numClipIntersection,tt.vertexAlphas=X.vertexAlphas,tt.vertexTangents=X.vertexTangents,tt.toneMapping=X.toneMapping}function $p(b,X,tt,Q,j){X.isScene!==!0&&(X=En),qt.resetTextureUnits();let vt=X.fog,Ct=Q.isMeshStandardMaterial||Q.isMeshLambertMaterial||Q.isMeshPhongMaterial?X.environment:null,_t=J===null?R.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:oe.workingColorSpace,Tt=Q.isMeshStandardMaterial||Q.isMeshLambertMaterial&&!Q.envMap||Q.isMeshPhongMaterial&&!Q.envMap,Ut=L.get(Q.envMap||Ct,Tt),Wt=Q.vertexColors===!0&&!!tt.attributes.color&&tt.attributes.color.itemSize===4,re=!!tt.attributes.tangent&&(!!Q.normalMap||Q.anisotropy>0),Nt=!!tt.morphAttributes.position,jt=!!tt.morphAttributes.normal,Pe=!!tt.morphAttributes.color,Se=zn;Q.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Se=R.toneMapping);let _e=tt.morphAttributes.position||tt.morphAttributes.normal||tt.morphAttributes.color,rn=_e!==void 0?_e.length:0,Lt=zt.get(Q),hn=S.state.lights;if(ne===!0&&($t===!0||b!==F)){let be=b===F&&Q.id===C;st.setState(Q,b,be)}let fe=!1,ps=!1;Q.version===Lt.__version?Lt.needsLights&&Lt.lightsStateVersion!==hn.state.version||j.isBatchedMesh&&Lt.batching===!1||!j.isBatchedMesh&&Lt.batching===!0||j.isBatchedMesh&&Lt.batchingColor===!0&&j._colorsTexture===null||j.isBatchedMesh&&Lt.batchingColor===!1&&j._colorsTexture!==null||j.isInstancedMesh&&Lt.instancing===!1||!j.isInstancedMesh&&Lt.instancing===!0||j.isSkinnedMesh&&Lt.skinning===!1||!j.isSkinnedMesh&&Lt.skinning===!0||j.isInstancedMesh&&Lt.instancingColor===!0&&j.instanceColor===null||j.isInstancedMesh&&Lt.instancingColor===!1&&j.instanceColor!==null||j.isInstancedMesh&&Lt.instancingMorph===!0&&j.morphTexture===null||j.isInstancedMesh&&Lt.instancingMorph===!1&&j.morphTexture!==null||Lt.envMap!==Ut||Q.fog===!0&&Lt.fog!==vt||Lt.numClippingPlanes!==void 0&&(Lt.numClippingPlanes!==st.numPlanes||Lt.numIntersection!==st.numIntersection)||Lt.vertexAlphas!==Wt||Lt.vertexTangents!==re||Lt.morphTargets!==Nt||Lt.morphNormals!==jt||Lt.morphColors!==Pe||Lt.morphTargetsCount!==rn||Lt.numLightProbeGrids!==ef(S.state.lightProbeGridArray)?fe=!0:(Lt.outputColorSpace!==_t||Lt.toneMapping!==Se)&&(ps=!0):(fe=!0,Lt.__version=Q.version);let on=Lt.currentProgram;(fe===!0||ps===!0)&&(on=ps===!0?Jp(Q,X,j,_t,Se):Jr(Q,X,j),U&&Q.isNodeMaterial&&U.onUpdateProgram(Q,on,Lt));let ea=!1,qi=!1,ms=!1,ce=on.getUniforms(),Ge=Lt.uniforms;if(gt.useProgram(on.program)&&(ea=!0,qi=!0,ms=!0),Q.id!==C&&(C=Q.id,qi=!0),ea||F!==b){gt.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),ce.setValue(Z,"projectionMatrix",b.projectionMatrix),ce.setValue(Z,"viewMatrix",b.matrixWorldInverse);let Be=ce.map.cameraPosition;Be!==void 0&&Be.setValue(Z,Gn.setFromMatrixPosition(b.matrixWorld)),Re.logarithmicDepthBuffer&&ce.setValue(Z,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(Q.isMeshPhongMaterial||Q.isMeshToonMaterial||Q.isMeshLambertMaterial||Q.isMeshBasicMaterial||Q.isMeshStandardMaterial||Q.isShaderMaterial)&&ce.setValue(Z,"isOrthographic",b.isOrthographicCamera===!0),F!==b&&(F=b,qi=!0,ms=!0)}if(Lt.needsLights&&(hn.state.sunShadowMap.length>0&&ce.setValue(Z,"sunShadowMap",hn.state.sunShadowMap,qt),hn.state.directionalShadowMap.length>0&&ce.setValue(Z,"directionalShadowMap",hn.state.directionalShadowMap,qt),hn.state.spotShadowMap.length>0&&ce.setValue(Z,"spotShadowMap",hn.state.spotShadowMap,qt),hn.state.pointShadowMap.length>0&&ce.setValue(Z,"pointShadowMap",hn.state.pointShadowMap,qt)),j.isSkinnedMesh){ce.setOptional(Z,j,"bindMatrix"),ce.setOptional(Z,j,"bindMatrixInverse");let be=j.skeleton;be&&(be.boneTexture===null&&be.computeBoneTexture(),ce.setValue(Z,"boneTexture",be.boneTexture,qt))}j.isBatchedMesh&&(ce.setOptional(Z,j,"batchingTexture"),ce.setValue(Z,"batchingTexture",j._matricesTexture,qt),ce.setOptional(Z,j,"batchingIdTexture"),ce.setValue(Z,"batchingIdTexture",j._indirectTexture,qt),ce.setOptional(Z,j,"batchingColorTexture"),j._colorsTexture!==null&&ce.setValue(Z,"batchingColorTexture",j._colorsTexture,qt));let qn=tt.morphAttributes;if((qn.position!==void 0||qn.normal!==void 0||qn.color!==void 0)&&z.update(j,tt,on),(qi||Lt.receiveShadow!==j.receiveShadow)&&(Lt.receiveShadow=j.receiveShadow,ce.setValue(Z,"receiveShadow",j.receiveShadow)),(Q.isMeshStandardMaterial||Q.isMeshLambertMaterial||Q.isMeshPhongMaterial)&&Q.envMap===null&&X.environment!==null&&(Ge.envMapIntensity.value=X.environmentIntensity),Ge.dfgLUT!==void 0&&(Ge.dfgLUT.value=R_()),qi){if(ce.setValue(Z,"toneMappingExposure",R.toneMappingExposure),Lt.needsLights&&Kp(Ge,ms),vt&&Q.fog===!0&&dt.refreshFogUniforms(Ge,vt),dt.refreshMaterialUniforms(Ge,Q,et,$,S.state.transmissionRenderTarget[b.id]),Lt.needsLights&&Lt.numLightProbeGrids>0){let be=M,Be=0;for(let oi of S.state.lightProbeGridArray)oi.texture!==null&&(be.textures[Be]=oi.texture,be.min[Be]=oi.boundingBox.min,be.max[Be]=oi.boundingBox.max,be.resolution[Be]=oi.resolution,be.intensity[Be]=oi.intensity,Be++);for(let oi in be)be[oi].length=Be;Ge.probesSH.value=be.textures,Ge.probesMin.value=be.min,Ge.probesMax.value=be.max,Ge.probesResolution.value=be.resolution,Ge.probesIntensity.value=be.intensity}Mr.upload(Z,nf(Lt),Ge,qt)}if(Q.isShaderMaterial&&Q.uniformsNeedUpdate===!0&&(Mr.upload(Z,nf(Lt),Ge,qt),Q.uniformsNeedUpdate=!1),Q.isSpriteMaterial&&ce.setValue(Z,"center",j.center),ce.setValue(Z,"modelViewMatrix",j.modelViewMatrix),ce.setValue(Z,"normalMatrix",j.normalMatrix),ce.setValue(Z,"modelMatrix",j.matrixWorld),Q.uniformsGroups!==void 0){let be=Q.uniformsGroups;for(let Be=0,oi=be.length;Be<oi;Be++){let of=be[Be];St.update(of,on),St.bind(of,on)}}return on}function Kp(b,X){b.ambientLightColor.needsUpdate=X,b.sunLights.needsUpdate=X,b.sunLightShadows.needsUpdate=X,b.directionalLights.needsUpdate=X,b.directionalLightShadows.needsUpdate=X,b.pointLights.needsUpdate=X,b.pointLightShadows.needsUpdate=X,b.spotLights.needsUpdate=X,b.spotLightShadows.needsUpdate=X,b.rectAreaLights.needsUpdate=X,b.hemisphereLights.needsUpdate=X}function Qp(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(b,X,tt){let Q=zt.get(b);Q.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,Q.__autoAllocateDepthBuffer===!1&&(Q.__useRenderToTexture=!1),zt.get(b.texture).__webglTexture=X,zt.get(b.depthTexture).__webglTexture=Q.__autoAllocateDepthBuffer?void 0:tt,Q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,X){let tt=zt.get(b);tt.__webglFramebuffer=X,tt.__useDefaultFramebuffer=X===void 0},this.setRenderTarget=function(b,X=0,tt=0){J=b,k=X,V=tt;let Q=null,j=!1,vt=!1;if(b){let _t=zt.get(b);if(_t.__useDefaultFramebuffer!==void 0){gt.bindFramebuffer(Z.FRAMEBUFFER,_t.__webglFramebuffer),W.copy(b.viewport),A.copy(b.scissor),H=b.scissorTest,gt.viewport(W),gt.scissor(A),gt.setScissorTest(H),C=-1;return}else if(_t.__webglFramebuffer===void 0)qt.setupRenderTarget(b);else if(_t.__hasExternalTextures)qt.rebindTextures(b,zt.get(b.texture).__webglTexture,zt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let Wt=b.depthTexture;if(_t.__boundDepthTexture!==Wt){if(Wt!==null&&zt.has(Wt)&&(b.width!==Wt.image.width||b.height!==Wt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qt.setupDepthRenderbuffer(b)}}let Tt=b.texture;(Tt.isData3DTexture||Tt.isDataArrayTexture||Tt.isCompressedArrayTexture)&&(vt=!0);let Ut=zt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ut[X])?Q=Ut[X][tt]:Q=Ut[X],j=!0):b.samples>0&&qt.useMultisampledRTT(b)===!1?Q=zt.get(b).__webglMultisampledFramebuffer:Array.isArray(Ut)?Q=Ut[tt]:Q=Ut,W.copy(b.viewport),A.copy(b.scissor),H=b.scissorTest}else W.copy(at).multiplyScalar(et).round(),A.copy(pt).multiplyScalar(et).round(),H=yt;if(tt!==0&&(Q=N),gt.bindFramebuffer(Z.FRAMEBUFFER,Q)&&gt.drawBuffers(b,Q),gt.viewport(W),gt.scissor(A),gt.setScissorTest(H),j){let _t=zt.get(b.texture);Z.framebufferTexture2D(Z.FRAMEBUFFER,Z.COLOR_ATTACHMENT0,Z.TEXTURE_CUBE_MAP_POSITIVE_X+X,_t.__webglTexture,tt)}else if(vt){let _t=X;for(let Tt=0;Tt<b.textures.length;Tt++){let Ut=zt.get(b.textures[Tt]);Z.framebufferTextureLayer(Z.FRAMEBUFFER,Z.COLOR_ATTACHMENT0+Tt,Ut.__webglTexture,tt,_t)}}else if(b!==null&&tt!==0){let _t=zt.get(b.texture);Z.framebufferTexture2D(Z.FRAMEBUFFER,Z.COLOR_ATTACHMENT0,Z.TEXTURE_2D,_t.__webglTexture,tt)}C=-1};function rf(b){let X=zt.get(b);return(X.__readFormat!==b.format||X.__readType!==b.type)&&(X.__readFormat=b.format,X.__readType=b.type,X.__formatReadable=Re.textureFormatReadable(b.format),X.__typeReadable=Re.textureTypeReadable(b.type)),X}this.readRenderTargetPixels=function(b,X,tt,Q,j,vt,Ct,_t=0){if(!(b&&b.isWebGLRenderTarget)){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=zt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ct!==void 0&&(Tt=Tt[Ct]),Array.isArray(Tt)&&(Tt=Tt[0]),Tt){let Ut=gt.getBoundFramebuffer(Z.READ_FRAMEBUFFER);gt.bindFramebuffer(Z.READ_FRAMEBUFFER,Tt);try{let Wt=b.textures[_t],re=Wt.format,Nt=Wt.type;b.textures.length>1&&Z.readBuffer(Z.COLOR_ATTACHMENT0+_t);let jt=rf(Wt);if(jt.__formatReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(jt.__typeReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}X>=0&&X<=b.width-Q&&tt>=0&&tt<=b.height-j&&Z.readPixels(X,tt,Q,j,ft.convert(re),ft.convert(Nt),vt)}finally{gt.bindFramebuffer(Z.READ_FRAMEBUFFER,Ut)}}},this.readRenderTargetPixelsAsync=async function(b,X,tt,Q,j,vt,Ct,_t=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=zt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ct!==void 0&&(Tt=Tt[Ct]),Array.isArray(Tt)&&(Tt=Tt[0]),Tt)if(X>=0&&X<=b.width-Q&&tt>=0&&tt<=b.height-j){let Ut=gt.getBoundFramebuffer(Z.READ_FRAMEBUFFER);gt.bindFramebuffer(Z.READ_FRAMEBUFFER,Tt);let Wt=b.textures[_t],re=Wt.format,Nt=Wt.type;b.textures.length>1&&Z.readBuffer(Z.COLOR_ATTACHMENT0+_t);let jt=rf(Wt);if(jt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(jt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Pe=Z.createBuffer();Z.bindBuffer(Z.PIXEL_PACK_BUFFER,Pe),Z.bufferData(Z.PIXEL_PACK_BUFFER,vt.byteLength,Z.STREAM_READ),Z.readPixels(X,tt,Q,j,ft.convert(re),ft.convert(Nt),0),Z.bindBuffer(Z.PIXEL_PACK_BUFFER,null),gt.bindFramebuffer(Z.READ_FRAMEBUFFER,Ut);let Se=Z.fenceSync(Z.SYNC_GPU_COMMANDS_COMPLETE,0);return Z.flush(),await vd(Z,Se,4),Z.bindBuffer(Z.PIXEL_PACK_BUFFER,Pe),Z.getBufferSubData(Z.PIXEL_PACK_BUFFER,0,vt),Z.bindBuffer(Z.PIXEL_PACK_BUFFER,null),Z.deleteBuffer(Pe),Z.deleteSync(Se),vt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,X=null,tt=0){let Q=Math.pow(2,-tt),j=Math.floor(b.image.width*Q),vt=Math.floor(b.image.height*Q),Ct=X!==null?X.x:0,_t=X!==null?X.y:0;qt.setTexture2D(b,0),gt.activeTexture(Z.TEXTURE0),Z.copyTexSubImage2D(Z.TEXTURE_2D,tt,0,0,Ct,_t,j,vt),gt.unbindTexture()},this.copyTextureToTexture=function(b,X,tt=null,Q=null,j=0,vt=0){let Ct,_t,Tt,Ut,Wt,re,Nt,jt,Pe,Se=b.isCompressedTexture?b.mipmaps[vt]:b.image;if(tt!==null)Ct=tt.max.x-tt.min.x,_t=tt.max.y-tt.min.y,Tt=tt.isBox3?tt.max.z-tt.min.z:1,Ut=tt.min.x,Wt=tt.min.y,re=tt.isBox3?tt.min.z:0;else{let ce=Math.pow(2,-j);Ct=Math.floor(b.width*ce),_t=Math.floor(b.height*ce),b.isDataArrayTexture?Tt=Se.depth:b.isData3DTexture?Tt=Math.floor(Se.depth*ce):Tt=1,Ut=0,Wt=0,re=0}Q!==null?(Nt=Q.x,jt=Q.y,Pe=Q.z):(Nt=0,jt=0,Pe=0);let _e=ft.convert(X.format),rn=ft.convert(X.type),Lt;X.isData3DTexture?(qt.setTexture3D(X,0),Lt=Z.TEXTURE_3D):X.isDataArrayTexture||X.isCompressedArrayTexture?(qt.setTexture2DArray(X,0),Lt=Z.TEXTURE_2D_ARRAY):(qt.setTexture2D(X,0),Lt=Z.TEXTURE_2D),gt.activeTexture(Z.TEXTURE0),gt.pixelStorei(Z.UNPACK_FLIP_Y_WEBGL,X.flipY),gt.pixelStorei(Z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),gt.pixelStorei(Z.UNPACK_ALIGNMENT,X.unpackAlignment);let hn=gt.getParameter(Z.UNPACK_ROW_LENGTH),fe=gt.getParameter(Z.UNPACK_IMAGE_HEIGHT),ps=gt.getParameter(Z.UNPACK_SKIP_PIXELS),on=gt.getParameter(Z.UNPACK_SKIP_ROWS),ea=gt.getParameter(Z.UNPACK_SKIP_IMAGES);gt.pixelStorei(Z.UNPACK_ROW_LENGTH,Se.width),gt.pixelStorei(Z.UNPACK_IMAGE_HEIGHT,Se.height),gt.pixelStorei(Z.UNPACK_SKIP_PIXELS,Ut),gt.pixelStorei(Z.UNPACK_SKIP_ROWS,Wt),gt.pixelStorei(Z.UNPACK_SKIP_IMAGES,re);let qi=b.isDataArrayTexture||b.isData3DTexture,ms=X.isDataArrayTexture||X.isData3DTexture;if(b.isDepthTexture){let ce=zt.get(b),Ge=zt.get(X),qn=zt.get(ce.__renderTarget),be=zt.get(Ge.__renderTarget);gt.bindFramebuffer(Z.READ_FRAMEBUFFER,qn.__webglFramebuffer),gt.bindFramebuffer(Z.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let Be=0;Be<Tt;Be++)qi&&(Z.framebufferTextureLayer(Z.READ_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,zt.get(b).__webglTexture,j,re+Be),Z.framebufferTextureLayer(Z.DRAW_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,zt.get(X).__webglTexture,vt,Pe+Be)),Z.blitFramebuffer(Ut,Wt,Ut+Ct,Wt+_t,Nt,jt,Nt+Ct,jt+_t,Z.DEPTH_BUFFER_BIT,Z.NEAREST);gt.bindFramebuffer(Z.READ_FRAMEBUFFER,null),gt.bindFramebuffer(Z.DRAW_FRAMEBUFFER,null)}else if(j!==0||b.isRenderTargetTexture||zt.has(b)){let ce=zt.get(b),Ge=zt.get(X);gt.bindFramebuffer(Z.READ_FRAMEBUFFER,B),gt.bindFramebuffer(Z.DRAW_FRAMEBUFFER,D);for(let qn=0;qn<Tt;qn++)qi?Z.framebufferTextureLayer(Z.READ_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,ce.__webglTexture,j,re+qn):Z.framebufferTexture2D(Z.READ_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,Z.TEXTURE_2D,ce.__webglTexture,j),ms?Z.framebufferTextureLayer(Z.DRAW_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,Ge.__webglTexture,vt,Pe+qn):Z.framebufferTexture2D(Z.DRAW_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,Z.TEXTURE_2D,Ge.__webglTexture,vt),j!==0?Z.blitFramebuffer(Ut,Wt,Ut+Ct,Wt+_t,Nt,jt,Nt+Ct,jt+_t,Z.COLOR_BUFFER_BIT,Z.NEAREST):ms?Z.copyTexSubImage3D(Lt,vt,Nt,jt,Pe+qn,Ut,Wt,Ct,_t):Z.copyTexSubImage2D(Lt,vt,Nt,jt,Ut,Wt,Ct,_t);gt.bindFramebuffer(Z.READ_FRAMEBUFFER,null),gt.bindFramebuffer(Z.DRAW_FRAMEBUFFER,null)}else ms?b.isDataTexture||b.isData3DTexture?Z.texSubImage3D(Lt,vt,Nt,jt,Pe,Ct,_t,Tt,_e,rn,Se.data):X.isCompressedArrayTexture?Z.compressedTexSubImage3D(Lt,vt,Nt,jt,Pe,Se.width,Se.height,Tt,_e,Se.data):Z.texSubImage3D(Lt,vt,Nt,jt,Pe,Ct,_t,Tt,_e,rn,Se):b.isDataTexture?Z.texSubImage2D(Z.TEXTURE_2D,vt,Nt,jt,Ct,_t,_e,rn,Se.data):b.isCompressedTexture?Z.compressedTexSubImage2D(Z.TEXTURE_2D,vt,Nt,jt,Se.width,Se.height,_e,Se.data):Z.texSubImage2D(Z.TEXTURE_2D,vt,Nt,jt,Ct,_t,_e,rn,Se);gt.pixelStorei(Z.UNPACK_ROW_LENGTH,hn),gt.pixelStorei(Z.UNPACK_IMAGE_HEIGHT,fe),gt.pixelStorei(Z.UNPACK_SKIP_PIXELS,ps),gt.pixelStorei(Z.UNPACK_SKIP_ROWS,on),gt.pixelStorei(Z.UNPACK_SKIP_IMAGES,ea),vt===0&&X.generateMipmaps===!0&&X.mipmapsAutoUpdate===!0&&Z.generateMipmap(Lt),gt.unbindTexture()},this.initRenderTarget=function(b){zt.get(b).__webglFramebuffer===void 0&&qt.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?qt.setTextureCube(b,0):b.isData3DTexture?qt.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?qt.setTexture2DArray(b,0):qt.setTexture2D(b,0),gt.unbindTexture()},this.resetState=function(){k=0,V=0,J=null,gt.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}};var Di={};af(Di,{ALTAR_TOP:()=>Cr,ASPECT:()=>ju,COR_W:()=>Er,D1:()=>nc,DOOR_H:()=>oh,DOOR_W:()=>wr,DUR:()=>C_,ENT_H:()=>eh,ENT_S:()=>No,ENT_W:()=>th,GROUND_Y:()=>Ds,HALL_C:()=>vi,HALL_FLOOR:()=>ic,HALL_R:()=>Ar,HALL_WALL_TOP:()=>Do,MURAL_A:()=>_i,N_COR:()=>xi,N_PIL:()=>sc,OCULUS_Y:()=>L_,PIL_R:()=>Rr,RAD:()=>ye,SKIP:()=>Tr,TORCH_DS:()=>ih,TORCH_S0:()=>nh,TORCH_Y:()=>rh,TREASURE_Y:()=>vn,WALL_P:()=>sh,pillarAngle:()=>Us,pol:()=>Uo});var C_=20,ye=Math.PI/180,ju=16/9,Ds=-.34,No=5.9,Er=1.6,th=.98,eh=2.3,nh=7.7,ih=1,xi=21,Tr=17,sh=4,rh=1.72,wr=1.08,oh=2.62,nc=4.2,Ar=9,vi=9.7,ic=-2.6,Do=3.3,L_=6.6,sc=10,Rr=7.1,Us=i=>(72+36*i)*ye,_i=198*ye,Uo=(i,t)=>[i*Math.cos(t),vi-i*Math.sin(t)],Cr=ic+1.13,vn=Cr+.3;var Bs={};af(Bs,{CUE:()=>Lr,DURATION:()=>uc,HALL_S:()=>Oo,KD:()=>uh,O_FINAL:()=>rp,RET:()=>hh,S8:()=>fh,Spline:()=>Fi,brazier:()=>Mh,brazierCue:()=>cc,camera:()=>Os,clamp:()=>Pr,corridorCues:()=>xh,corridorTorch:()=>vh,doorCue:()=>gh,doorOpen:()=>Sh,doorS:()=>ei,expo:()=>wh,flick:()=>Mi,focus:()=>Th,hToMm:()=>Bo,hToV:()=>rc,hallCue:()=>lc,hallTorch:()=>_h,hfov:()=>Ir,ignite:()=>Nr,lerp:()=>qe,mmToH:()=>Fo,muralLamps:()=>yh,nervous:()=>ac,shaftGain:()=>bh,squeeze:()=>Ah,ss:()=>Gt,sss:()=>yi,torchPos:()=>Dr,white:()=>Eh});var{RAD:Fs,DUR:P_}=Di,Pr=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),qe=(i,t,e)=>i+(t-i)*e,Gt=(i,t,e)=>{let n=Pr((e-i)/(t-i));return n*n*(3-2*n)},yi=(i,t,e)=>{let n=Pr((e-i)/(t-i));return n*n*n*(n*(n*6-15)+10)},Fi=class{constructor(t,e,n=null,s=null){let r=t.length,o=new Float64Array(r),a=new Float64Array(r),l=new Float64Array(r),c=new Float64Array(r);for(let f=0;f<r;f++)if(f===0){let h=t[1]-t[0];n===null?(a[0]=1,l[0]=0,c[0]=0):(a[0]=2*h,l[0]=h,c[0]=6*((e[1]-e[0])/h-n))}else if(f===r-1){let h=t[f]-t[f-1];s===null?(a[f]=1,o[f]=0,c[f]=0):(o[f]=h,a[f]=2*h,c[f]=6*(s-(e[f]-e[f-1])/h))}else{let h=t[f]-t[f-1],d=t[f+1]-t[f];o[f]=h,a[f]=2*(h+d),l[f]=d,c[f]=6*((e[f+1]-e[f])/d-(e[f]-e[f-1])/h)}for(let f=1;f<r;f++){let h=o[f]/a[f-1];a[f]-=h*l[f-1],c[f]-=h*c[f-1]}let u=new Float64Array(r);u[r-1]=c[r-1]/a[r-1];for(let f=r-2;f>=0;f--)u[f]=(c[f]-l[f]*u[f+1])/a[f];this.ts=t,this.xs=e,this.M=u}at(t){let{ts:e,xs:n,M:s}=this,r=e.length;t=Pr(t,e[0],e[r-1]);let o=0;for(;o<r-2&&t>e[o+1];)o++;let a=e[o+1]-e[o],l=(e[o+1]-t)/a,c=(t-e[o])/a;return l*n[o]+c*n[o+1]+((l*l*l-l)*s[o]+(c*c*c-c)*s[o+1])*a*a/6}},Fo=i=>2*Math.atan(18/i),Bo=i=>18/Math.tan(i/2),rc=i=>2*Math.atan(Math.tan(i/2)/ju),ah=(i,t,e)=>i*Math.pow(t/i,e);function Ir(i){if(i<7.4)return Fo(ah(24,28,yi(3.5,4.5,i)));if(i<8)return qe(Fo(28),70*Fs,yi(7.4,8,i));if(i<12)return qe(70*Fs,30*Fs,yi(8,12,i));let t=Bo(30*Fs);return i<15.1?Fo(ah(t,35,yi(12,13.1,i))):Fo(ah(35,85,yi(15.1,16.15,i)))}var uh=nc*Math.tan(35*Fs),hh=3,fh=11,dh=1.5,ip=fh+6+uh/Math.tan(15*Fs),sp=i=>{let n=.5999999999999996,s=Pr((i-7.4)/n);return dh*n*(s*s*s-.5*s*s*s*s)},I_=fh+nc-sp(8),rp=ip+dh*.5*.5-hh;function ei(i){if(i<=8)return I_+sp(i);if(i<=12)return op.at(i)+uh/Math.tan(Ir(i)/2);let t=.5,e=Pr((i-12)/t),n=dh*t*(e-e*e*e+.5*e*e*e*e);return ip+n-hh*yi(12.05,13.35,i)}var Oo=rp,N_=(i,t)=>{let[e,n]=Uo(i,t*Fs);return[e,Oo+n]},zo=[[0,.62,1.02,0],[1,.5,1.05,1.1],[2,.28,1.1,2.28],[3,.08,1.2,3.58],[4,0,1.32,5],[5,0,1.35,6.5],[6,0,1.35,8],[7,0,1.35,9.5],[8,0,1.35,11],[9,0,1.35,12.5],[10,0,1.35,14],[11,0,1.35,15.5],[12,0,1.35,17],[12.55,0,1.35,19.2],[13.1,.02,1.34,Oo-.9],[13.6,.2,1.2,Oo+1.75]];for(let[i,t,e,n]of[[14.2,6.45,76,.8],[15,5.55,56,.06],[16,4.45,34.5,-.72],[17,3.6,27,-1.03],[18,2.85,22,-1.13],[19,2.17,18.2,-1.15],[20,1.62,15.2,-1.15]]){let[s,r]=N_(t,e);zo.push([i,s,n,r])}var ph=zo.map(i=>i[0]),D_=new Fi(ph,zo.map(i=>i[1]),-.06,-.5),U_=new Fi(ph,zo.map(i=>i[2]),.02,0),op=new Fi(ph,zo.map(i=>i[3]),1.05,.12),Ui=[0,Oo+vi],oc=[[0,-.16,1.98,7.5],[1.5,-.05,1.98,9],[3,0,1.7,12],[4.2,0,1.4,18],[6,0,1.35,26],[8,0,1.35,34],[10,0,1.35,35],[12,0,1.35,36],[12.8,.06,1.7,Ui[1]],[13.4,.42,4.25,Ui[1]],[14.25,.26,1.7,Ui[1]],[15.2,-.05,-.77,Ui[1]],[16.1,-.1,vn+.03,Ui[1]+.16],[17,-.1,vn+.08,Ui[1]+.26],[18,-.08,vn+.09,Ui[1]+.26],[19,-.04,vn+.05,Ui[1]+.15],[20,-.02,vn+.03,Ui[1]+.09]],mh=oc.map(i=>i[0]),F_=new Fi(mh,oc.map(i=>i[1])),O_=new Fi(mh,oc.map(i=>i[2])),B_=new Fi(mh,oc.map(i=>i[3])),z_=i=>.25+.75*(1-Gt(7.2,8,i)*(1-Gt(12.2,13.2,i)))*(1-.75*Gt(15.6,16.4,i));function Os(i,t={}){let e=z_(i),n=2*Math.PI,s=Gt(3.6,4.8,i)*(1-Gt(7.4,8.2,i));return t.x=D_.at(i)+e*(.007*Math.sin(n*.31*i+.4)+.004*Math.sin(n*.73*i+2.1))+s*.006*Math.sin(n*.95*i),t.y=U_.at(i)+e*(.006*Math.sin(n*.27*i+1.3)+.003*Math.sin(n*.89*i))+s*.007*Math.sin(n*1.9*i),t.s=op.at(i),t.lx=F_.at(i)+e*.02*Math.sin(n*.23*i+.7),t.ly=O_.at(i)+e*.018*Math.sin(n*.37*i+2.9),t.ls=B_.at(i),t.roll=e*.0035*Math.sin(n*.19*i+1.1),t}var np=i=>{let t=Math.sin(i*127.1+311.7)*43758.5453;return t-Math.floor(t)},Nr=i=>i<=0?0:(1-Math.exp(-i*9))*(1+.9*Math.exp(-i*5.5)),lh=i=>nh+ih*i,Lr=[];for(let i=0;i<xi;i++){if(i<6){Lr.push(4+.5*i);continue}let t=i===6?1.35:.42;if(ei(12)<lh(i)+t){Lr.push(99);continue}let e=8,n=12;for(let s=0;s<40;s++){let r=(e+n)/2;ei(r)>lh(i)+t?n=r:e=r}Lr.push(n)}var gh=[7,7.5],xh=Lr,Dr=i=>[(i%2?1:-1)*(Er-.34),rh,lh(i)];function ch(i){let t=Math.floor(i),e=i-t,n=e*e*(3-2*e);return np(t)*(1-n)+np(t+1)*n}function Mi(i,t,e){return 1-e*(.62*ch(t*7.3+i*17.3)+.38*ch(t*15.1+i*31.7))}var ac=i=>Gt(8,9.5,i)*(1-Gt(12.4,13.2,i));function vh(i,t){let e=Nr(t-Lr[i]);if(e<=0)return 0;let n=ac(t),s=.28+.3*n,r=1-n*.34*Gt(.55,.95,ch(t*1.7+5));return e*Mi(i,t,s)*r*(1-.14*n)}var H_=[0,0,1,2,3,4,4,3,2,1],lc=i=>12.5+.3*H_[i]+(i>=1&&i<=5?.12:0);function _h(i,t){let e=Nr(t-lc(i));if(e<=0)return 0;let n=i===3||i===4?1-.55*Gt(18.3,19.2,t):1;return e*Mi(40+i,t,.26)*n}var yh=i=>Gt(15.2,16.6,i)*(.55+.75*Gt(16.8,17.5,i)*(1-Gt(18.35,19,i))-.25*Gt(18.5,19.2,i)),cc=[15.2,14.8],Mh=(i,t)=>Nr(t-cc[i])*Mi(70+i,t,.22),Sh=i=>.075*Gt(10.9,12,i)+.925*yi(11.85,13,i),bh=i=>qe(.45,1,Gt(11.5,13.6,i))*(1+.25*Gt(18.6,19.6,i)),Eh=i=>{let t=Gt(19.5,19.97,i),e=1-Gt(0,.75,i);return Math.max(t,e*e)};function Th(i,t,e,n,s){let r=Math.max(s,2.2),o=Gt(2.5,4.4,i),a=qe(1/r,1/Math.max(n*.9,1.5),o),l=Gt(12.2,13.2,i);a=qe(a,1/8,l),a=qe(a,1/t,Gt(14,15.8,i));let c=yi(16.95,17.6,i)*(1-yi(18.35,19,i));a=qe(a,1/e,c);let u=qe(qe(.55,4,Gt(4,5,i)),qe(4,1.4,Gt(15,16.2,i)),Gt(12,13,i));return{dist:1/a,N:u,rack:c}}var wh=i=>(1+.75*Gt(2.2,3.7,i)*(1-Gt(4.1,5.3,i)))*qe(1,.86,Gt(15.2,16.4,i)),Ah=i=>Gt(8,11.6,i)*(1-Gt(12.3,13.3,i));var uc=P_;var Oi=14,ap=i=>Array.from({length:i},()=>new de),Pt={uT:{value:0},uCam:{value:new G},uNoise:{value:null},uTA:{value:ap(Oi)},uTB:{value:ap(Oi)},uNA:{value:0},uNB:{value:0},uTCol:{value:new Xt(1,.55,.245)},uSun:{value:new G(-.5,.8,.33).normalize()},uSunCol:{value:new Xt(1,.86,.6).multiplyScalar(7)},uSunMat:{value:new Ft},uSunMap:{value:null},uGobo:{value:null},uAmbHi:{value:new Xt(.4,.52,.4).multiplyScalar(.85)},uAmbLo:{value:new Xt(.05,.065,.035)},uJ:{value:1},uGx:{value:new G},uGy:{value:new G},uG0:{value:new Rt},uShP:{value:new G},uShD:{value:new G(0,-1,0)},uShC:{value:new Xt(0,0,0)},uShR:{value:1.3},uShMask:{value:null},uShX:{value:new G(1,0,0)},uShY:{value:new G(0,0,1)},uPool:{value:new de},uDoor:{value:new de(-15,0,0,0)},uHallC:{value:new G},uHush:{value:1},uGlow:{value:0},uClip:{value:-100},uStA:{value:null},uStN:{value:null},uStM:{value:null},uMoss:{value:null}};{let i=Pt.uSun.value;Pt.uGx.value.set(i.z,0,-i.x).normalize(),Pt.uGy.value.crossVectors(i,Pt.uGx.value);let t=new G(.1,2.95,-5.9);Pt.uG0.value.set(t.dot(Pt.uGx.value),t.dot(Pt.uGy.value))}var Xe=(...i)=>Object.fromEntries(i.map(t=>[t,Pt[t]]));function ie(i){let t=i>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var hc=new Uint8Array(512);{let i=ie(7),t=Array.from({length:256},(e,n)=>n);for(let e=255;e>0;e--){let n=Math.floor(i()*(e+1));[t[e],t[n]]=[t[n],t[e]]}for(let e=0;e<512;e++)hc[e]=t[e&255]}var k_=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];function ae(i,t,e){let n=Math.floor(i),s=Math.floor(t),r=Math.floor(e);i-=n,t-=s,e-=r;let o=v=>v*v*v*(v*(v*6-15)+10),a=o(i),l=o(t),c=o(e),u=n&255,f=s&255,h=r&255,d=(v,m,g,_,T,M)=>{let w=k_[hc[hc[hc[v&255]+(m&255)]+(g&255)]%12];return w[0]*_+w[1]*T+w[2]*M},p=(v,m,g)=>v+(m-v)*g;return p(p(p(d(u,f,h,i,t,e),d(u+1,f,h,i-1,t,e),a),p(d(u,f+1,h,i,t-1,e),d(u+1,f+1,h,i-1,t-1,e),a),l),p(p(d(u,f,h+1,i,t,e-1),d(u+1,f,h+1,i-1,t,e-1),a),p(d(u,f+1,h+1,i,t-1,e-1),d(u+1,f+1,h+1,i-1,t-1,e-1),a),l),c)}var lp=new Ne;lp.setAttribute("position",new Kt(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));var V_=new ws,cp=new Pi,Rh=new Ot(lp);Rh.frustumCulled=!1;cp.add(Rh);var G_="out vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }";function nn(i,t,e={},n=1){return new pr({glslVersion:Le,vertexShader:"in vec3 position;"+G_,uniforms:t,defines:e,fragmentShader:`precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
in vec2 vUv;
layout(location=0) out vec4 o0;
${n>1?`layout(location=1) out vec4 o1;
`:""}`+i,depthTest:!1,depthWrite:!1,toneMapped:!1})}function Ye(i,t,e){Rh.material=t,i.setRenderTarget(e),i.render(cp,V_)}function sn(i,t,e={}){return new je(Math.max(1,Math.round(i)),Math.max(1,Math.round(t)),{type:xn,format:en,minFilter:Ce,magFilter:Ce,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,...e})}function up(i=256){let t=new Uint8Array(i*i*4),e=ie(11),n=(d,p)=>{let v=new Float32Array(d*d),m=ie(p);for(let g=0;g<v.length;g++)v[g]=m();return v},s=(d,p,v,m)=>{let g=Math.floor(v),_=Math.floor(m),T=v-g,M=m-_,w=T*T*(3-2*T),S=M*M*(3-2*M),x=(E,I)=>d[(I%p+p)%p*p+(E%p+p)%p];return(x(g,_)*(1-w)+x(g+1,_)*w)*(1-S)+(x(g,_+1)*(1-w)+x(g+1,_+1)*w)*S},r=(d,p,v)=>Array.from({length:p},(m,g)=>[n(d<<g,v+g),d<<g,Math.pow(.52,g)]),o=r(8,5,100),a=r(8,5,200),l=r(3,4,300),c=14,u=Array.from({length:c*c},()=>[e(),e()]),f=(d,p,v)=>{let m=0,g=0;for(let[_,T,M]of d)m+=M*s(_,T,p*T,v*T),g+=M;return m/g};for(let d=0;d<i;d++)for(let p=0;p<i;p++){let v=p/i,m=d/i,g=(d*i+p)*4,_=S=>Math.max(0,Math.min(255,((S-.5)*1.9+.5)*255));t[g]=_(f(o,v,m)),t[g+1]=_(f(a,v,m)),t[g+3]=_(f(l,v,m));let T=9,M=Math.floor(v*c),w=Math.floor(m*c);for(let S=-1;S<=1;S++)for(let x=-1;x<=1;x++){let E=u[(w+S+c)%c*c+(M+x+c)%c],I=M+x+E[0]-v*c,R=w+S+E[1]-m*c;T=Math.min(T,I*I+R*R)}t[g+2]=Math.min(255,Math.sqrt(T)*210)}let h=new di(t,i,i,en);return h.wrapS=h.wrapT=Fn,h.minFilter=tn,h.magFilter=Ce,h.generateMipmaps=!0,h.needsUpdate=!0,h}var Bi=Math.PI*2;function zi(i,t){let e=document.createElement("canvas");return e.width=i,e.height=t,[e,e.getContext("2d",{willReadFrequently:!0})]}var Ho=class{constructor(t,e,n,s="#fff",r=.012){this.f=t,this.l=e,this.r=n,this.lc=s,this.lw=r,this.same=t===e}each(t){t(this.f),this.same||t(this.l)}at(t,e,n,s,r,o=0){this.each(a=>{a.save(),a.translate(t,e),a.rotate(o),a.scale(n*s,-n)}),r(),this.each(a=>a.restore())}shape(t,e,n=this.lw){e&&this.r[e]!==void 0&&(this.f.fillStyle=this.r[e],this.f.fill(t),this.same||(this.l.globalCompositeOperation="destination-out",this.l.fill(t),this.l.globalCompositeOperation="source-over")),n>0&&(this.l.strokeStyle=this.lc,this.l.lineWidth=n,this.l.lineJoin="round",this.l.lineCap="round",this.l.stroke(t))}line(t,e=this.lw){this.l.strokeStyle=this.lc,this.l.lineWidth=e,this.l.lineCap="round",this.l.lineJoin="round",this.l.stroke(t)}thick(t,e,n,s=this.lw){this.l.lineCap=this.f.lineCap="round",this.l.lineJoin=this.f.lineJoin="round",s>0&&(this.l.strokeStyle=this.lc,this.l.lineWidth=n+s*2,this.l.stroke(t)),this.same||(this.l.globalCompositeOperation="destination-out",this.l.lineWidth=n,this.l.stroke(t),this.l.globalCompositeOperation="source-over"),this.f.strokeStyle=this.r[e],this.f.lineWidth=n,this.f.stroke(t)}dot(t,e,n,s,r){let o=new Path2D;o.arc(t,e,n,0,Bi),this.shape(o,s,r)}},Me=(i,t=!0)=>{let e=new Path2D;return i.forEach((n,s)=>s?e.lineTo(n[0],n[1]):e.moveTo(n[0],n[1])),t&&e.closePath(),e};function Qt(i,t=!0,e=.5){let n=new Path2D,s=i.length,r=o=>t?i[(o+s)%s]:i[Math.max(0,Math.min(s-1,o))];n.moveTo(i[0][0],i[0][1]);for(let o=0;o<(t?s:s-1);o++){let a=r(o-1),l=r(o),c=r(o+1),u=r(o+2);n.bezierCurveTo(l[0]+(c[0]-a[0])*e/3,l[1]+(c[1]-a[1])*e/3,c[0]-(u[0]-l[0])*e/3,c[1]-(u[1]-l[1])*e/3,c[0],c[1])}return t&&n.closePath(),n}function Ur(i,t={}){let e=t.rays??16,n=i.lw;for(let r=0;r<e*2;r++){let o=(r+.5)/(e*2)*Bi,a=r%2,l=Math.cos(o),c=Math.sin(o),u=(f,h)=>[l*f-c*h,c*f+l*h];a?i.shape(Qt([u(.66,-.034),u(.74,-.058),u(.82,-.008),u(.91,-.03),u(.965,.012),u(.9,.02),u(.82,.048),u(.74,0),u(.66,.034)]),"ray2",n):i.shape(Me([u(.66,-.062),u(.86,-.045),u(1,0),u(.86,.045),u(.66,.062)]),"ray",n),a||i.line(Me([u(.72,0),u(.93,0)],!1),n*.8)}i.dot(0,0,.7,"ring",n*1.2),i.dot(0,0,.64,"band",n);for(let r=0;r<44;r++){let o=r/44*Bi;i.dot(Math.cos(o)*.67,Math.sin(o)*.67,.02,"bead",n*.5)}let s=ie(t.seed??5);for(let r=0;r<16;r++){let o=(r+.5)/16*Bi,a=Math.cos(o),l=Math.sin(o),c=(h,d)=>[a*h-l*d,l*h+a*d];i.line(Me([[Math.cos(o+Bi/32)*.475,Math.sin(o+Bi/32)*.475],[Math.cos(o+Bi/32)*.635,Math.sin(o+Bi/32)*.635]],!1),n);let u=Math.floor(s()*4),f=c(.555,0);u===0?(i.dot(...f,.045,"sign",n),i.dot(...f,.018,"sign2",n*.6)):u===1?(i.shape(Me([c(.6,-.05),c(.6,.05),c(.575,.05),c(.575,-.05)]),"sign",n*.7),i.shape(Me([c(.55,-.05),c(.55,.05),c(.525,.05),c(.525,-.05)]),"sign",n*.7),i.dot(...c(.5,0),.014,"sign",n*.5)):u===2?i.shape(Me([c(.61,0),c(.555,.05),c(.5,0),c(.555,-.05)]),"sign",n):(i.dot(...c(.58,-.026),.02,"sign",n*.6),i.dot(...c(.58,.026),.02,"sign",n*.6),i.shape(Qt([c(.54,-.05),c(.5,0),c(.54,.05),c(.525,0)]),"sign",n*.7))}i.dot(0,0,.465,"ring",n*1.2),i.dot(0,0,.43,"face",n);for(let r of[-1,1])i.dot(r*.425,-.02,.078,"ring",n),i.dot(r*.425,-.02,.04,"gem",n*.8);W_(i,n)}function W_(i,t){let e=(n,s)=>n.map(r=>[r[0]*s,r[1]]);for(let n of[-1,1])i.shape(Qt(e([[.035,.075],[.12,.145],[.24,.135],[.335,.055],[.25,.1],[.13,.1]],n)),"brow",t*.8),i.shape(Qt(e([[.065,.02],[.155,.075],[.275,.025],[.17,-.025]],n)),"eye",t),i.dot(n*.165,.022,.032,"pupil",t*.7),i.line(Qt(e([[.06,.03],[.155,.092],[.285,.035]],n),!1),t*1.1),i.dot(n*.25,-.125,.045,"cheek",t*.7);i.shape(Qt([[-.03,.1],[.03,.1],[.045,-.04],[.082,-.1],[.045,-.145],[0,-.13],[-.045,-.145],[-.082,-.1],[-.045,-.04]]),"nose",t),i.shape(Qt([[-.15,-.225],[-.06,-.19],[0,-.2],[.06,-.19],[.15,-.225],[.07,-.285],[0,-.295],[-.07,-.285]]),"lip",t),i.line(Qt([[-.145,-.226],[0,-.238],[.145,-.226]],!1),t*1.2),i.shape(Me([[0,.335],[.05,.265],[0,.195],[-.05,.265]]),"gem",t)}function ss(i,t={}){let e=i.lw,n=ie(t.seed??1),s=t.plumes??7;i.shape(Qt([[-.07,.47],[-.16,.36],[-.25,.14],[-.21,.1],[-.13,.22],[-.05,.36]]),"plume2",e),i.line(Qt([[-.09,.42],[-.155,.28],[-.215,.14]],!1),e*.8),i.shape(Qt([[-.07,.42],[-.115,.24],[-.185,.07],[-.2,0],[-.07,0],[-.075,.035],[-.13,.055],[-.055,.24],[.02,.4]],!0,.35),"skin2",e),i.shape(Qt([[-.02,.42],[.045,.24],[.035,.06],[.03,0],[.19,0],[.175,.035],[.105,.055],[.125,.24],[.085,.42]],!0,.35),"skin",e);for(let[c,u]of[[.08,.085],[-.155,.085]])i.shape(Me([[c-.045,u-.014],[c+.045,u-.014],[c+.045,u+.018],[c-.045,u+.018]]),"gold",e*.7);i.shape(Me([[-.09,.47],[.09,.47],[.15,.29],[.02,.255],[-.125,.29]]),"cloth",e);for(let c=1;c<5;c++){let u=c/5;i.line(Me([[-.09+.18*u,.455],[-.125+.275*u,.3-.03*Math.sin(u*3.14)]],!1),e*.7)}i.shape(Me([[.015,.46],[.07,.46],[.085,.2],[.045,.17],[.01,.2]]),"cloth2",e),i.shape(Me([[-.097,.452],[.1,.452],[.098,.492],[-.095,.492]]),"gold",e);let r=t.hand??[.27,.68];i.thick(Qt([[.03,.655],[.125,.565],[r[0]-.01,r[1]-.05]],!1,.6),"skin2",.042,e),i.shape(Qt([[-.085,.485],[.08,.485],[.092,.58],[.118,.665],[.055,.705],[-.06,.705],[-.122,.665],[-.095,.58]],!0,.4),"skin",e),i.thick(Qt([[-.075,.655],[-.015,.545],[.11,.53],[r[0],r[1]]],!1,.6),"skin",.046,e),i.thick(Me([[r[0]-.055,r[1]-.05],[r[0]-.035,r[1]-.033]],!1),"gold",.05,e*.7),i.shape(Qt([[-.105,.68],[0,.6],[.105,.68],[.045,.725],[-.04,.725]]),"gold",e),i.line(Qt([[-.075,.69],[0,.63],[.075,.69]],!1),e*.8);for(let c=0;c<s;c++){let u=c/(s-1),f=(52+118*u)*Math.PI/180,h=(.3+.09*Math.sin(u*3.1))*(t.big??1),d=-.02-.035*u,p=.868-.02*u,v=Math.cos(f),m=Math.sin(f),g=.1+.14*u,_=(T,M)=>[d+v*T-m*M-g*T*T*1.4,p+m*T+v*M-g*T*T*2.2];i.shape(Qt([_(0,-.008),_(h*.5,-.028),_(h*.88,-.036),_(h,0),_(h*.88,.036),_(h*.5,.028),_(0,.008)]),["plume1","plume2","plume3"][c%3],e*.9),i.line(Qt([_(.03,0),_(h*.5,0),_(h*.9,0)],!1),e*.6)}i.shape(Qt([[-.035,.7],[-.045,.745],[-.075,.8],[-.06,.862],[0,.888],[.05,.868],[.068,.83],[.112,.786],[.078,.772],[.088,.757],[.078,.745],[.068,.722],[.03,.718],[.03,.7]],!0,.42),"skin",e),i.shape(Me([[-.085,.826],[.07,.85],[.06,.892],[-.085,.872]]),"gold",e),i.shape(Qt([[.018,.812],[.042,.823],[.06,.81],[.04,.802]]),"eye",e*.6),i.dot(-.022,.785,.026,"gem",e*.8);let o=t.offer??"disc",[a,l]=r;if(o==="disc"){i.dot(a+.02,l+.085,.072,"gold",e),i.dot(a+.02,l+.085,.036,"plume1",e*.8);for(let c=0;c<10;c++){let u=c/10*Bi;i.line(Me([[a+.02+Math.cos(u)*.085,l+.085+Math.sin(u)*.085],[a+.02+Math.cos(u)*.11,l+.085+Math.sin(u)*.11]],!1),e*1.3)}}else if(o==="bowl"){i.shape(Qt([[a-.07,l+.045],[a+.1,l+.045],[a+.06,l-.005],[a+.015,l-.018],[a-.03,l-.005]],!0,.4),"gold",e);for(let c=0;c<4;c++)i.dot(a-.04+c*.037,l+.062+c%2*.012,.022,c%2?"plume1":"gem",e*.7)}else{i.thick(Me([[a+.01,.02],[a+.01,1.06]],!1),"wood",.02,e*.8),i.dot(a+.01,1.1,.06,"gold",e),i.dot(a+.01,1.1,.028,"gem",e*.7);for(let c of[-1,1])i.shape(Qt([[a+.01,1.03],[a+.01+c*.08,.98],[a+.01+c*.06,.88],[a+.01+c*.035,.96]]),"plume2",e*.8)}}function fp(i,t,e,n=i.lw){let s=Qt(t,!1,1),r=t.length,o=Math.atan2(t[r-1][1]-t[r-2][1],t[r-1][0]-t[r-2][0]);i.thick(s,"snake",e,n);for(let h=1;h<r*7;h++){let d=h/(r*7)*(r-1),p=Math.floor(d),v=d-p,m=t[p],g=t[Math.min(r-1,p+1)],_=m[0]+(g[0]-m[0])*v,T=m[1]+(g[1]-m[1])*v;h%2&&i.dot(_,T,e*.17,"snake2",n*.5)}let[a,l]=t[r-1],c=Math.cos(o),u=Math.sin(o),f=(h,d)=>[a+c*h*e-u*d*e,l+u*h*e+c*d*e];for(let h=0;h<6;h++){let d=-.5+h*.2;i.shape(Qt([f(-.3,.3+h*.05),f(-1.2-h*.12,.9+d),f(-1.5-h*.1,1.25+d*1.1),f(-.9,1+d)]),["plume1","plume2","plume3"][h%3],n*.7)}i.shape(Qt([f(-.5,-.62),f(.2,-.6),f(1.2,-.75),f(1.55,-.5),f(1,-.15),f(.5,0),f(1.1,.22),f(1.75,.35),f(1.7,.75),f(1.15,.95),f(.3,.9),f(-.5,.62)],!0,.5),"snake",n),i.dot(...f(.45,.5),e*.19,"eye",n*.8),i.dot(...f(.48,.5),e*.08,"pupil",n*.4);for(let h of[[1.35,.3],[1.05,.22]])i.shape(Me([f(h[0]-.1,h[1]),f(h[0]+.1,h[1]+.02),f(h[0]+.02,h[1]-.28)]),"eye",n*.5);i.line(Qt([f(.7,.02),f(1.6,0),f(2.1,-.15),f(2.3,.05)],!1),n*1.4)}function ko(i){let t=i.lw;for(let e of[-1,1])for(let n=8;n>=0;n--){let s=n/8,r=(18-62*s)*Math.PI/180,o=.92-.42*s,a=.1,l=.1,c=Math.cos(r),u=Math.sin(r),f=(h,d)=>[e*(a+c*h-u*d),l+u*h+c*d];i.shape(Qt([f(.05,-.03),f(o*.6,-.055),f(o*.95,-.04),f(o,0),f(o*.95,.045),f(o*.6,.05),f(.05,.03)]),["plume1","plume2","plume3"][n%3],t),i.line(Me([f(.25,0),f(o*.92,0)],!1),t*.6)}for(let e=-2;e<=2;e++){let n=-Math.PI/2+e*.2,s=Math.cos(n),r=Math.sin(n),o=(a,l)=>[s*a-r*l,r*a+s*l];i.shape(Qt([o(.1,-.03),o(.55,-.05),o(.72,0),o(.55,.05),o(.1,.03)]),e%2?"plume2":"plume1",t)}i.shape(Qt([[-.13,.12],[-.1,-.16],[0,-.28],[.1,-.16],[.13,.12],[.07,.24],[-.07,.24]]),"gold",t);for(let e=0;e<4;e++)for(let n=-1;n<=1;n++)i.line(Qt([[n*.06-.03,.1-e*.085],[n*.06,.065-e*.085],[n*.06+.03,.1-e*.085]],!1),t*.6);i.shape(Qt([[-.07,.22],[-.085,.34],[-.02,.42],[.07,.39],[.1,.33],[.24,.285],[.1,.275],[.07,.22]]),"skin",t),i.dot(.025,.345,.022,"eye",t*.7)}function Si(i,t){let e=i.lw*2.2,n=(r,o,a,l,c)=>{let u=new Path2D;return u.roundRect(r,o,a,l,c),u},s=Math.floor(t()*6);if(s===0){i.shape(n(-.44,-.44,.88,.88,.22),"sign",e),i.dot(-.06,.05,.22,"sign2",e),i.dot(-.06,.05,.09,"sign",e),i.line(Qt([[.26,.3],[.32,0],[.24,-.3]],!1),e);for(let r=0;r<3;r++)i.dot(-.28+r*.2,-.32,.055,"sign2",e*.6)}else if(s===1){for(let r=0;r<2;r++)i.shape(n(-.44,-.42+r*.25,.88,.18,.08),"sign",e);for(let r=0;r<3;r++)i.dot(-.28+r*.28,.27,.12,"sign",e)}else if(s===2)i.shape(n(-.44,-.44,.88,.88,.3),"sign",e),i.shape(Qt([[-.3,.1],[-.05,.3],[.25,.15],[.3,-.05],[.12,-.02],[.18,-.25],[-.15,-.32],[-.3,-.12]]),"sign2",e),i.dot(.02,.1,.06,"sign",e*.7);else if(s===3){let r=[];for(let o=0;o<26;o++){let a=o*.5,l=.05+o*.0155;r.push([Math.cos(a)*l,Math.sin(a)*l])}i.dot(0,0,.46,"sign",e),i.line(Qt(r,!1),e*1.3)}else s===4?(i.shape(n(-.44,-.05,.42,.49,.12),"sign",e),i.shape(n(.03,-.05,.42,.49,.12),"sign",e),i.shape(n(-.44,-.44,.88,.33,.14),"sign2",e),i.dot(-.23,.2,.09,"sign2",e),i.line(Me([[.13,.05],[.13,.33],[.35,.33],[.35,.05]],!1),e),i.dot(-.2,-.28,.06,"sign",e*.7),i.dot(.1,-.28,.06,"sign",e*.7)):(i.shape(Me([[0,.46],[.46,0],[0,-.46],[-.46,0]]),"sign",e),i.shape(Me([[0,.24],[.24,0],[0,-.24],[-.24,0]]),"sign2",e),i.dot(0,0,.08,"sign",e))}function hp(i,t,e,n,s){let r=0;n[0]=0,s[0]=-1e20,s[1]=1e20;for(let o=1;o<t;o++){let a;do{let l=n[r];a=(i[o]+o*o-(i[l]+l*l))/(2*o-2*l)}while(a<=s[r]&&--r>-1);r++,n[r]=o,s[r]=a,s[r+1]=1e20}r=0;for(let o=0;o<t;o++){for(;s[r+1]<o;)r++;e[o]=(o-n[r])*(o-n[r])+i[n[r]]}}function q_(i,t,e){let n=new Float32Array(t*e),s=Math.max(t,e),r=new Float32Array(s),o=new Float32Array(s),a=new Int32Array(s),l=new Float32Array(s+1);for(let c=0;c<n.length;c++)n[c]=i[c]?1e9:0;for(let c=0;c<t;c++){for(let u=0;u<e;u++)r[u]=n[u*t+c];hp(r,e,o,a,l);for(let u=0;u<e;u++)n[u*t+c]=o[u]}for(let c=0;c<e;c++){for(let u=0;u<t;u++)r[u]=n[c*t+u];hp(r,t,o,a,l);for(let u=0;u<t;u++)n[c*t+u]=Math.sqrt(o[u])}return n}function Vo(i,t,e,n=10){let[s,r]=zi(i,t),[o,a]=zi(i,t),l=_=>`rgb(${_},${_},${_})`,c={ray:l(190),ray2:l(150),ring:l(215),band:l(120),bead:l(245),sign:l(185),sign2:l(235),face:l(165),brow:l(225),eye:l(215),pupil:l(140),cheek:l(200),nose:l(255),lip:l(228),gem:l(250),skin:l(190),skin2:l(150),cloth:l(165),cloth2:l(215),gold:l(232),plume1:l(200),plume2:l(165),plume3:l(225),wood:l(180),snake:l(195),snake2:l(240)};r.filter="none",e(new Ho(r,a,c,"#fff",.016));let[u,f]=zi(i,t);f.filter=`blur(${Math.max(1,n*.16)}px)`,f.drawImage(s,0,0);let h=r.getImageData(0,0,i,t).data,d=f.getImageData(0,0,i,t).data,p=a.getImageData(0,0,i,t).data,v=new Uint8Array(i*t);for(let _=0;_<v.length;_++)v[_]=h[_*4+3]>127?1:0;let m=q_(v,i,t),g=new Uint8Array(i*t*4);for(let _=0;_<v.length;_++){let T=Math.min(1,m[_]/n),M=Math.sqrt(1-(1-T)*(1-T)),w=d[_*4]/255,S=p[_*4+3]/255*(v[_]?1:0);g[_*4]=Math.max(0,Math.min(255,255*(M*(.34+.66*w)*(1-.42*S)))),g[_*4+1]=v[_]*255,g[_*4+3]=255}return{data:g,w:i,h:t}}var X_=`
uniform sampler2D uNoise,uStN,uStM,uArt; uniform vec2 uSize;
float sat(float x){return clamp(x,0.,1.);} float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float J(float d,float w){return exp(-d*d/(w*w));}
float box(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
float roll(float x,float c,float w){float t=(x-c)/w;return abs(t)<1.?sqrt(1.-t*t):0.;}`;function fc(i,{px:t,size:e,hmax:n,art:s,frag:r,name:o,aniso:a=8}){let[l,c]=t,u=sn(l,c,{type:gn,format:yr,minFilter:ve,magFilter:ve}),f=new di(s.data,s.w,s.h,en);f.minFilter=f.magFilter=Ce,f.wrapS=Fn,f.flipY=!1,f.needsUpdate=!0;let h={uNoise:Pt.uNoise,uStN:Pt.uStN,uStM:Pt.uStM,uArt:{value:f},uSize:{value:new Rt(...e)}},d=nn(X_+r+"void main(){ o0=vec4(height(vUv*uSize),0.,0.,1.); }",h);Ye(i,d,u);let p=sn(l,c,{type:pn,generateMipmaps:!0,minFilter:tn,wrapS:Fn,wrapT:Dn,anisotropy:a}),v=nn(`uniform sampler2D tH; uniform vec2 uPx; uniform float uHmax;
    float H(ivec2 p){ ivec2 s=textureSize(tH,0); p.x=((p.x%s.x)+s.x)%s.x; p.y=clamp(p.y,0,s.y-1); return texelFetch(tH,p,0).r; }
    void main(){ ivec2 p=ivec2(gl_FragCoord.xy); float h=H(p);
      vec2 g=vec2(H(p+ivec2(1,0))-H(p-ivec2(1,0)),H(p+ivec2(0,1))-H(p-ivec2(0,1)))/(2.*uPx);
      vec3 n=normalize(vec3(-g,1.));
      float oc=0.,cv=0.; for(int r=0;r<4;r++){ float R=r==0?3.:r==1?8.:r==2?20.:46.; float a0=float(r)*.4; for(int i=0;i<8;i++){ float a=a0+float(i)*.7853982; float d=H(p+ivec2(vec2(cos(a),sin(a))*R))-h; float m=R*uPx.x; oc+=clamp(d/m,0.,1.2)*(r==3?.7:1.); cv+=clamp(-d/m,0.,.8)*(r<2?1.:0.); } }
      float ao=exp(-oc*.17)*.78+min(cv*.045,.22);
      o0=vec4(n.xy*.5+.5,clamp(h/uHmax,0.,1.),ao); }`,{tH:{value:u.texture},uPx:{value:new Rt(e[0]/l,e[1]/c)},uHmax:{value:n}});return Ye(i,v,p),i.setRenderTarget(null),u.dispose(),d.dispose(),v.dispose(),f.dispose(),{tex:p.texture,size:e,hmax:n,px:t,name:o}}var dp={size:[4,2.45],hmax:.26};function mp(i,t=1){let s=Math.round(627.2),r=Vo(1024,s,o=>{let a=(u,f,h,d,p=1)=>o.at(u*256,f*256,h*256,p,d);o.each(u=>{u.save(),u.translate(0,0)});let l=(u,f,h,d)=>{o.each(p=>{p.save(),p.translate(u*256,f*256),p.scale(h*256,h*256)}),d(),o.each(p=>p.restore())};l(.64,.6,1,()=>ss(o,{offer:"bowl",seed:2})),l(1.3,.6,1,()=>ss(o,{offer:"disc",seed:4})),l(2.62,.6,1,()=>ss(o,{offer:"staff",seed:7})),l(3.28,1.24,.47,()=>Ur(o,{rays:12,seed:9}));let c=ie(21);for(let u=0;u<16;u++)l(.125+u*.25,2.2,.215,()=>Si(o,c));for(let u=0;u<10;u++)l(u*.4+.2,.21,.18,()=>o.shape(Me([[-.9,-.8],[.9,-.8],[.9,.8],[-.15,.8],[-.15,.1],[.3,.1],[.3,.45],[.58,.45],[.58,-.35],[-.5,-.35],[-.5,.2],[-.9,.2]]),"sign",0));for(let u of[0,2,4]){l(u,1.4,.17,()=>{o.dot(0,0,.95,"ring",.08),o.dot(0,0,.62,"sign",.08),o.dot(0,0,.3,"gem",.08)});for(let f=0;f<4;f++)l(u,1.14-f*.15,.17,()=>o.shape(Me([[-.9,.25],[0,-.35],[.9,.25],[.9,.62],[0,.02],[-.9,.62]]),"sign",.05))}o.each(u=>u.restore())},9);return fc(i,{px:[2048*t,Math.round(2048*t*2.45/4)],size:dp.size,hmax:dp.hmax,art:r,name:"wall",frag:`
    float height(vec2 p){
      vec2 t=p/4.0; vec4 nb=texture(uNoise,t), nm=texture(uNoise,t*3.), nf=texture(uNoise,t*9.+.37);
      vec2 q=p+(vec2(nb.r,nb.g)-.5)*.016+(vec2(nf.g,nf.r)-.5)*.008; float y=q.y;
      float bite=smoothstep(.60,.84,nm.r*.62+nf.g*.38)*.045;                                     // pieces missing from the edges
      float du=abs(mod(q.x+1.,2.)-1.)+bite*.8, e=.006;
      float art=texture(uArt,vec2(p.x,p.y+.0)/uSize).r;
      float worn=smoothstep(.60,.82,nb.g*.55+nm.r*.45);                                       // whole patches rubbed away
      art*=1.-worn*.75;
      float pil=1.-smoothstep(.20,.214,du);
      float H=.078;
      float pan=box(y,.565,1.905,.006)*smoothstep(.262,.272,du);
      H=mix(H,.100,box(y,.535,1.935,.008)*smoothstep(.236,.25,du));                            // frame
      H=mix(H,.046+art*.052,pan);
      H=mix(H,.206+art*.022*step(du,.19),pil);                                                  // pilaster
      H=max(H,mix(.0,.232,box(y,1.83,1.96,.006)*(1.-smoothstep(.235,.25,du))));                 // its capital
      float pl=1.-smoothstep(.405,.418,y); H=mix(H,.140+art*.014+pil*.085,pl);                  // plinth
      H=max(H,(.10+.075*roll(y,.462,.048)+pil*.07)*step(.41,y)*step(y,.52));                    // torus moulding
      H=max(H,(.085+.07*roll(y,2.005,.045)+pil*.07)*step(1.955,y)*step(y,2.055));
      float fr=box(y,2.06,2.335,.005); H=mix(H,.088+art*.040+pil*.10,fr);                       // frieze
      H=mix(H,.205+pil*.04,smoothstep(2.338,2.35,y));                                           // cornice
      // the relief runs across big blocks: joints with broken lips
      float c=y<.215?0.:y<.418?1.:y<.95?2.:y<1.45?3.:y<1.945?4.:y<2.345?5.:6.;
      float hj=min(min(min(abs(y-.215),abs(y-.418)),min(abs(y-.95),abs(y-1.45))),min(abs(y-1.945),abs(y-2.345)));
      float L=c<2.?.80:.6667, n=floor(4.0/L+.5), vj=9.; float off=h1(c+3.)*L;
      for(int i=-1;i<=1;i++){ float id=floor((q.x-off)/L)+float(i); float xj=off+id*L+(h1(mod(id,n)*7.3+c*13.7)-.5)*.24; vj=min(vj,abs(q.x-xj)); }
      float chip=.45+1.9*smoothstep(.45,.95,nm.g); float d=min(hj,vj);
      float bid=mod(floor((q.x-off)/L),n)+c*17.;
      H+=(h1(bid*3.1)-.5)*.014;                                                                 // blocks sit a little proud or sunk
      H-=J(d,.0055)*.060+J(d,.013*chip)*.022+J(d,.034*chip)*.007;
      // knocked-out corners
      float kn=smoothstep(.66,.80,nm.r*.6+nf.g*.4)*smoothstep(.16,.02,d); H-=kn*.035;
      // long cracks + pits + grain
      float ck=texture(uStM,t*2.+.21).b; H-=(1.-smoothstep(.03,.16,ck))*.016;
      float pit=texture(uNoise,t*6.).b; H-=smoothstep(.26,.06,pit)*.012*smoothstep(.45,.7,nb.r);
      H+=(nf.r-.5)*.010+(nm.r-.5)*.012+(texture(uStN,t*4.).b-.5)*.007+(texture(uStN,t*11.).b-.5)*.0022;
      return max(H,0.);
    }`})}var pp={size:[2.16,2.62],hmax:.16};function gp(i){let e=474.074074074074,n=Math.round(2.62*e),s=Vo(1024,n,r=>{let o=(l,c,u,f,h=1,d=0)=>{r.each(p=>{p.save(),p.translate(l*e,c*e),p.rotate(d),p.scale(u*e*h,u*e)}),f(),r.each(p=>p.restore())};o(1.08,1.45,.8,()=>Ur(r,{rays:16,seed:5}));for(let l of[-1,1])o(1.08+l*.56,.3,.4,()=>{r.lw=.022,fp(r,[[-.75,.25],[-.45,.72],[-.1,.3],[.25,.22],[.55,.62],[.72,.92]].map(c=>[c[0],c[1]]),.17),r.lw=.016},-l),o(1.08+l*.79,2.3,.17,()=>ko(r),l);let a=ie(33);for(let l=0;l<10;l++)o(.075+(l+.5)*.201,.095,.155,()=>Si(r,a));for(let l=0;l<10;l++)o(.075+(l+.5)*.201,2.525,.155,()=>Si(r,a));for(let l=0;l<11;l++)for(let c of[.095,2.065])o(c,.27+l*.208,.155,()=>Si(r,a))},13);return fc(i,{px:[1280,Math.round(1280*2.62/2.16)],size:pp.size,hmax:pp.hmax,art:s,name:"door",frag:`
    float height(vec2 p){
      vec2 t=p/2.16; vec4 nb=texture(uNoise,t*.5+.2), nm=texture(uNoise,t*1.7), nf=texture(uNoise,t*5.3+.37);
      float art=texture(uArt,p/uSize).r; float worn=smoothstep(.66,.86,nb.r*.5+nm.g*.5); art*=1.-worn*.65;
      vec2 c=vec2(abs(p.x-1.08),p.y); float inx=min(c.x<1.5?1.08-c.x:0.,min(p.y,2.62-p.y));
      float H=.062; H=mix(H,.082,1.-smoothstep(.165,.18,inx));                    // glyph border
      H+=.022*box(inx,.168,.196,.005);                                             // bead between border and field
      H+=art*.066;
      float seam=c.x; H-=J(seam,.006)*.10+J(seam,.018)*.030;                       // where the leaves meet
      H-=(1.-smoothstep(0.,.016,inx))*.03;
      float ck=texture(uStM,t*.9+.55).b; H-=(1.-smoothstep(.02,.13,ck))*.020;
      H-=smoothstep(.24,.05,texture(uNoise,t*3.).b)*.012*smoothstep(.5,.75,nm.r);
      H+=(nf.r-.5)*.007+(nm.r-.5)*.012+(texture(uStN,t*2.).b-.5)*.007+(texture(uStN,t*6.).b-.5)*.002;
      return max(H,0.);
    }`})}var Fr={size:[5.65,5.9],hmax:.34};function xp(i){let e=181.23893805309734,n=Math.round(5.9*e),s=Vo(1024,n,r=>{let o=(l,c,u,f,h=1)=>{r.each(d=>{d.save(),d.translate(l*e,c*e),d.scale(u*e*h,u*e)}),f(),r.each(d=>d.restore())};o(2.45,.95,2.15,()=>ss(r,{offer:"staff",seed:3,plumes:8}));let a=ie(8);for(let l=0;l<14;l++)o((l+.5)*5.65/14,4.28,.35,()=>Si(r,a));for(let l=0;l<7;l++)for(let c of[1.02,4.63])o(c,1.05+l*.39,.3,()=>Si(r,a))},8);return fc(i,{px:[1536,Math.round(1536*5.9/5.65)],size:Fr.size,hmax:Fr.hmax,art:s,name:"hall",frag:`
    float height(vec2 p){
      vec2 t=p/5.65; vec4 nb=texture(uNoise,t), nm=texture(uNoise,t*3.), nf=texture(uNoise,t*9.+.37);
      vec2 q=p+(vec2(nb.r,nb.g)-.5)*.05+(vec2(nm.g,nm.r)-.5)*.02; float y=q.y, x=q.x-2.825;
      float art=texture(uArt,p/uSize).r*(1.-.7*smoothstep(.62,.84,nb.g*.55+nm.r*.45));
      float H=.15;
      float arch=max(abs(x)-1.45,(y-2.55)>0.?length(vec2(x,max(y-2.55,0.)))-1.45:-1.); arch=max(arch,.78-y);
      H=mix(H,.20+art*.05,1.-smoothstep(.34,.36,arch));
      H=mix(H,.055+art*.075,1.-smoothstep(-.01,.012,arch));
      H=mix(H,.24,1.-smoothstep(.50,.515,y)); H=max(H,(.13+.13*roll(y,.60,.085))*step(.5,y)*step(y,.69));
      H=mix(H,.17+art*.07,box(y,4.05,4.52,.008)); H=max(H,(.14+.12*roll(y,4.62,.085))*step(4.5,y)*step(y,4.72)); H=max(H,(.14+.09*roll(y,3.98,.06))*step(3.9,y)*step(y,4.05));
      float ch=.46, c=floor(y/ch), fy=y-c*ch, hj=min(fy,ch-fy), L=.942, n=6., vj=9., off=h1(c+5.)*L;
      for(int i=-1;i<=1;i++){ float id=floor((q.x-off)/L)+float(i); float xj=off+id*L+(h1(mod(id,n)*5.3+c*11.7)-.5)*.34; vj=min(vj,abs(q.x-xj)); }
      float d=min(hj,vj), chip=.5+2.*smoothstep(.45,.95,nm.g); float bid=mod(floor((q.x-off)/L),n)+c*17.;
      H+=(h1(bid*3.1)-.5)*.035; H-=J(d,.008)*.085+J(d,.019*chip)*.030+J(d,.05*chip)*.010;
      H-=smoothstep(.68,.80,nm.r*.6+nf.g*.4)*smoothstep(.24,.03,d)*.055;
      float ck=texture(uStM,t*2.+.3).b; H-=(1.-smoothstep(.03,.15,ck))*.022;
      H+=(nf.r-.5)*.014+(nm.r-.5)*.022+(texture(uStN,t*5.).b-.5)*.010;
      return max(H,0.);
    }`})}function vp(i){let e=ie(77),[n,s]=zi(512,512),r=(f,h,d,p)=>{s.save(),s.translate(f,h),s.rotate(p),s.beginPath(),s.moveTo(-d,0),s.quadraticCurveTo(0,-d*.42,d,0),s.quadraticCurveTo(0,d*.42,-d,0),s.fill(),s.restore()},o=(f,h,d)=>{s.globalCompositeOperation="source-over",s.fillStyle="#fff",s.fillRect(0,0,512,512),s.fillStyle="#000";for(let p=0;p<f;p++){let v=e()*512,m=e()*512,g=h+e()*(d-h),_=e()*6.28;for(let T of[-512,0,512])for(let M of[-512,0,512])v+T>-g&&v+T<512+g&&m+M>-g&&m+M<512+g&&r(v+T,m+M,g,_)}return s.getImageData(0,0,512,512).data},a=o(360,16,50),l=o(62,50,120),c=new Uint8Array(512*512*4);for(let f=0;f<512*512;f++)c[f*4]=a[f*4],c[f*4+1]=l[f*4],c[f*4+3]=255;let u=new di(c,512,512,en);return u.wrapS=u.wrapT=Fn,u.minFilter=tn,u.magFilter=Ce,u.generateMipmaps=!0,u.needsUpdate=!0,u}function _p(){let t=ie(5),[e,n]=zi(256,256);n.fillStyle="#000",n.fillRect(0,0,256,256);let s=[];for(let l=0;l<26;l++){let c=l/26*6.2832,u=256*.33*(.82+.32*t());s.push([256/2+Math.cos(c)*u,256/2+Math.sin(c)*u])}n.fillStyle="#fff",n.fill(Qt(s)),n.strokeStyle="#000",n.lineCap="round";for(let l=0;l<15;l++){let c=t()*6.28,u=c+1.2+t()*2.4,f=256*.42;n.lineWidth=1.5+t()*5,n.beginPath(),n.moveTo(256/2+Math.cos(c)*f,256/2+Math.sin(c)*f),n.quadraticCurveTo(256/2+(t()-.5)*90,256/2+(t()-.5)*90,256/2+Math.cos(u)*f,256/2+Math.sin(u)*f),n.stroke()}n.fillStyle="#000";for(let l=0;l<46;l++){let c=t()*6.28,u=256*(.2+.16*t());n.save(),n.translate(256/2+Math.cos(c)*u,256/2+Math.sin(c)*u),n.rotate(t()*6.28),n.beginPath(),n.ellipse(0,0,9+t()*8,4+t()*3,0,0,6.3),n.fill(),n.restore()}let[r,o]=zi(256,256);o.filter="blur(2.2px)",o.drawImage(e,0,0);let a=new bs(r);return a.generateMipmaps=!0,a.minFilter=tn,a}var zs={R:.235,size:[.34,.34],hmax:.092};function yp(i){let e=3011.7647058823527,n=Vo(1024,1024,s=>{s.each(r=>{r.save(),r.translate(1024/2,1024/2),r.scale(zs.R*e,zs.R*e)}),Ur(s,{rays:16,seed:5}),s.each(r=>r.restore())},6);return fc(i,{px:[1400,1400],size:zs.size,hmax:zs.hmax,art:n,name:"mask",frag:`
    float g(vec2 q, vec2 c, vec2 r){ vec2 d=(q-c)/r; return exp(-dot(d,d)); }
    float face(vec2 q){                                                       // q: radius of the face = 1
      float x=abs(q.x), y=q.y, r2=dot(q,q);
      float h=.40*pow(max(0.,1.-r2*.985),.40)+.05*g(q,vec2(0.,.45),vec2(.60,.26));
      vec2 e=vec2(x-.385,y-.055); h-=.150*exp(-pow(e.x/.27,2.)-pow(e.y/.150,2.));                     // sockets
      float bx=clamp((x-.07)/.68,0.,1.), yb=.165+.185*sin(bx*2.75+.12)-.02*bx, bw=mix(.056,.030,bx);
      h+=.090*exp(-pow((y-yb)/bw,2.))*smoothstep(.0,.10,x)*(1.-smoothstep(.70,.82,x));                // brow
      float al=1.-pow(abs(e.x)/.240,2.), up=.100*al, lo=-.080*al, ins=min(up-e.y,e.y-lo);
      h+=.118*sqrt(max(0.,1.-pow(e.x/.28,2.)-pow(e.y/.21,2.)))*smoothstep(-.006,.010,ins);            // eyeball
      h+=(e.y>.02?.052:.034)*exp(-pow((ins+.022)/.018,2.))*smoothstep(-.35,.05,al);                   // lids
      float ir=length(e-vec2(-.010,.016)); h-=.014*J(ir-.108,.010)*step(0.,ins);
      float t=clamp((.24-y)/.54,0.,1.), nw=mix(.060,.100,smoothstep(.2,1.,t)), nh=mix(.040,.310,pow(t,1.2))*smoothstep(-.365,-.285,y)*smoothstep(.36,.16,y);
      h+=nh/(1.+pow(x/nw,2.6));                                                                        // nose
      h+=.120*g(vec2(x,y),vec2(.118,-.275),vec2(.060,.066)); h-=.060*g(vec2(x,y),vec2(.060,-.350),vec2(.034,.022));
      h+=.085*g(vec2(x,y),vec2(.52,-.20),vec2(.25,.22));                                               // cheekbones
      h-=.035*exp(-pow((x-.20-.55*(-.24-y))/.035,2.))*smoothstep(-.60,-.40,y)*smoothstep(-.20,-.30,y); // fold beside the mouth
      h+=.060*g(q,vec2(0.,-.56),vec2(.40,.20)); h-=.022*g(q,vec2(0.,-.405),vec2(.035,.045));
      float my=-.560+.22*x*x, kk=1.-pow(x/.335,2.); if(kk>0.){ float uu=(y-my)/(.118*kk*(1.-.26*exp(-pow(x/.055,2.)))), ll=(my-y)/(.135*kk); if(uu>0.&&uu<1.) h+=.088*sin(3.14159*pow(uu,.75))*sqrt(kk); if(ll>0.&&ll<1.) h+=.104*sin(3.14159*pow(ll,.80))*sqrt(kk); }
      h-=.055*exp(-pow((y-my)/.015,2.))*smoothstep(-.20,.25,kk);
      h+=.090*g(q,vec2(0.,-.835),vec2(.20,.105)); h-=.030*g(q,vec2(0.,-.725),vec2(.16,.030));
      vec2 c=vec2(x-.640,y+.335); float cr=length(c); h+=.030*smoothstep(.108,.094,cr)-.030*J(cr-.066,.012)-.02*smoothstep(.030,.022,cr);   // discs on the cheeks
      float dy=y-(.520+.10*(1.-x*x*2.)); h+=.042*box(dy,-.050,.050,.006)*smoothstep(.72,.66,x); float ba=fract(x*9.5+.5)-.5; h+=.030*sqrt(max(0.,1.-pow(ba/.42,2.)-pow(dy/.036,2.)))*smoothstep(.70,.64,x)*smoothstep(.13,.16,x);   // diadem
      return h; }
    float height(vec2 p){
      vec2 q=(p-.17)/.235; float r=length(q), a=texture(uArt,p/uSize).r; vec4 nb=texture(uNoise,p*3.1), nm=texture(uNoise,p*9.);
      float H=.0042+.0058*smoothstep(.705,.785,a)*box(r,.474,.630,.003)+.0006*a;                            // band with signs
      H=max(H,(.0062+.0085*roll(r,.4490,.0175)));  H=max(H,.0055+.0070*roll(r,.6445,.0085)); H=max(H,.0055+.0060*roll(r,.6945,.0075));   // cords and rims
      H=mix(H,.0050,box(r,.655,.685,.002));
      float fr=r/.432; if(fr<1.) H=max(H,.0060+.1010*max(face(q/.432),0.)*smoothstep(1.,.985,fr));
      H+=((nb.r-.5)*.0011+(nm.g-.5)*.00050)*(1.-.4*smoothstep(.4,.5,r));     // beaten by hand
      H-=.0007*smoothstep(.70,.86,nm.b*.15+nb.g*.85)*step(r,.43);
      return max(H*smoothstep(.708,.700,r),0.); }`})}var De=`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
#define PI 3.14159265359
uniform float uT; uniform vec3 uCam; uniform sampler2D uNoise;
float sat(float x){ return clamp(x,0.,1.); }
vec3 sat3(vec3 x){ return clamp(x,0.,1.); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec3 hdr(vec3 c){ c=max(c,vec3(0.)); float l=max(c.r,max(c.g,c.b)); return l>14.? c*(14./l) : c; }   // single-pixel glints may not explode in the MSAA resolve
`,Mp=`
struct Surf { vec3 P, N, V, alb, tr; float r, f0, ao; };
vec3 lit(Surf s, vec3 L, vec3 c){
  float nl=dot(s.N,L);
  vec3 o=(nl>0.?s.alb*nl:s.tr*-nl)*c;
  if(nl>0.){
    vec3 H=normalize(L+s.V); float nh=sat(dot(s.N,H)), vh=sat(dot(s.V,H)), nv=abs(dot(s.N,s.V))+.05;
    float a=s.r*s.r, a2=a*a, d=nh*nh*(a2-1.)+1., k=a*.5;
    float D=a2/(PI*d*d), G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)), F=s.f0+(1.-s.f0)*pow(1.-vh,5.);
    float sp=D*G*F*nl; o+=c*(sp/(1.+sp*.12));
  }
  return o;
}`,Or=`
#define NL 14
#ifndef T_R2
#define T_R2 23.
#endif
uniform vec4 uTL[NL]; uniform int uCnt; uniform vec3 uTCol;
float torchAtt(float d2){ float w=sat(1.-d2*d2*(1./(T_R2*T_R2))); return w*w/(d2+.10); }
`,Br=`
uniform vec3 uSun, uSunCol; uniform mat4 uSunMat; uniform sampler2DShadow uSunMap; uniform sampler2D uGobo; uniform float uJ;
uniform vec3 uGx, uGy; uniform vec2 uG0;                                      // axes across the sun's rays; the one big gap that lights the carved sun
float gobo(vec3 p, float lod){
  vec2 q=vec2(dot(p,uGx),dot(p,uGy)); vec2 w1=vec2(sin(uT*.50),cos(uT*.41))*.07, w2=vec2(cos(uT*.37+1.),sin(uT*.58))*.11;
  float a=textureLod(uGobo,q*.118+w1*.118+vec2(.13,.07),lod).r, b=textureLod(uGobo,q.yx*.071+w2*.07+vec2(.61,.23),lod).g;
  vec2 h=(q-uG0)*vec2(.62,1.); return sat(a*(b*1.0+.95*smoothstep(1.15,.35,length(h))));
}
float sunShadow(vec3 p, float bias){
  vec4 c=uSunMat*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998)))) return 1.;
  q.z-=bias; return texture(uSunMap,q);
}
float sunShadowSoft(vec3 p, float bias){
  vec4 c=uSunMat*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q,vec3(.004)))||any(greaterThan(q,vec3(.996)))) return 1.;
  q.z-=bias; float e=1.25/2048.; return .25*(texture(uSunMap,q+vec3(-e,-e*.4,0.))+texture(uSunMap,q+vec3(e*.4,-e,0.))+texture(uSunMap,q+vec3(e,e*.4,0.))+texture(uSunMap,q+vec3(-e*.4,e,0.)));
}`,rs=`
uniform vec3 uShP, uShD, uShC, uShX, uShY; uniform float uShR; uniform sampler2D uShMask; uniform vec4 uPool;
float shaftMask(vec3 p, float lod){ vec3 q=p-uShP; vec2 c=vec2(dot(q,uShX),dot(q,uShY))/uShR; float e=max(abs(c.x),abs(c.y)); if(e>1.25) return 0.; return textureLod(uShMask,c*.4+.5,lod).r; }
`,dc=`
uniform vec3 uHallC;
float altarShadow(vec3 P){ vec3 q=P-uHallC; float s=1.; vec2 k=uShD.xz/uShD.y; 
  if(q.y<1.10&&dot(q.xz,q.xz)<6.){ vec2 a=q.xz+k*(1.13-q.y); mat2 R=mat2(.9553,-.2955,.2955,.9553); vec2 b=abs(R*a), m=abs(R*(q.xz+k*(.55-min(q.y,.5)))); float d=min(max(b.x,b.y),q.y<.5?max(m.x,m.y):9.)-.575; s=smoothstep(-.05,.07+.05*(1.-q.y),d); }
  vec3 N=vec3(.9436,.1908,.2706), C=vec3(0.,1.43,0.); float dn=-dot(uShD,N), t=dot(C-q,N)/max(dn,.05); if(t>.012){ vec3 h=q-uShD*t-C; float l=length(h); s*=smoothstep(.155,.155+.02+t*.05,l); }
  return s; }
`,Go=`
uniform sampler2D uStA, uStN, uStM, uMoss;
#ifndef MOSS_TONE
#define MOSS_TONE vec2(.52,.50)
#endif
struct Stone { vec3 alb, N; float r, cav; };
Stone stone(vec3 O, vec3 N, vec4 A, float scale){
  Stone s; vec3 w=abs(N); w=w*w; w*=w; w/=(w.x+w.y+w.z); w=max(w-.03,0.); w/=(w.x+w.y+w.z);
  // triplanar, but an axis without weight costs nothing (explicit gradients keep the branches legal)
  float ms=scale*.37; vec3 dx=dFdx(O), dy=dFdy(O), a=vec3(0.), m=vec3(0.), n=vec3(0.); float h=0.;
  if(w.x>0.){ vec2 u=O.zy*scale+vec2(.13,.37)*floor(O.x), v=O.zy*ms; vec2 gx=dx.zy, gy=dy.zy; vec3 t=textureGrad(uStN,u,gx*scale,gy*scale).xyz; a+=textureGrad(uStA,u,gx*scale,gy*scale).rgb*w.x; m+=textureGrad(uStM,v,gx*ms,gy*ms).rgb*w.x; h+=t.z*w.x; t.xy=(t.xy*2.-1.)*1.5; n+=vec3(N.x,N.y+t.y,N.z+t.x)*w.x; }
  if(w.y>0.){ vec2 u=O.xz*scale, v=O.xz*ms+.3; vec2 gx=dx.xz, gy=dy.xz; vec3 t=textureGrad(uStN,u,gx*scale,gy*scale).xyz; a+=textureGrad(uStA,u,gx*scale,gy*scale).rgb*w.y; m+=textureGrad(uStM,v,gx*ms,gy*ms).rgb*w.y; h+=t.z*w.y; t.xy=(t.xy*2.-1.)*1.5; n+=vec3(N.x+t.x,N.y,N.z+t.y)*w.y; }
  if(w.z>0.){ vec2 u=O.xy*scale+vec2(.41,.23), v=O.xy*ms+.6; vec2 gx=dx.xy, gy=dy.xy; vec3 t=textureGrad(uStN,u,gx*scale,gy*scale).xyz; a+=textureGrad(uStA,u,gx*scale,gy*scale).rgb*w.z; m+=textureGrad(uStM,v,gx*ms,gy*ms).rgb*w.z; h+=t.z*w.z; t.xy=(t.xy*2.-1.)*1.5; n+=vec3(N.x+t.x,N.y+t.y,N.z)*w.z; }
  s.N=normalize(n);
  float crack=smoothstep(.02,.24,m.b); s.cav=smoothstep(.06,.52,h)*mix(.45,1.,crack);
  // sandstone: less yellow than the scan, block-to-block variation, rain stains
  float g=lum(a); a=mix(vec3(g)*vec3(1.05,1.,.92),a,.60);
  a*=mix(vec3(.60,.63,.66),vec3(1.12,1.02,.90),A.y);
  a*=mix(.38,1.12,m.r); a*=mix(.30,1.,s.cav);
  float li=smoothstep(.45,.85,m.g)*smoothstep(.2,.7,A.z+.25); a=mix(a,vec3(.33,.36,.27)*(.5+.7*h),li*.45);   // lichen
  s.r=mix(.86,.72,s.cav);
  // moss: on ledges, in joints, where the block says so
  float up=N.y*.5+.5; vec2 mu=1.45*(w.y>w.x&&w.y>w.z?O.xz:w.x>w.z?O.zy:O.xy); vec3 mw=fwidth(O)*1.45*512.;
  float q=A.z*1.25-.62+up*.46+(1.-A.x)*.28+(1.-s.cav)*.16+(texture(uNoise,O.xz*.21+O.y*.17).r-.5)*.95;
  float mo=smoothstep(.02,.30,q);
  if(mo>.001){ vec4 t=textureLod(uMoss,mu,clamp(log2(length(mw)*.8),0.,7.)); float cover=smoothstep(0.,.55,mo*1.35-t.a*.35+.02);
    vec3 mc=t.rgb*mix(vec3(1.25,1.05,.9),vec3(1.9,1.75,1.1),sat(q*1.2)); mc=mix(vec3(lum(mc))*vec3(1.16,1.02,.62),mc,MOSS_TONE.x)*MOSS_TONE.y;
    a=mix(a,mc,cover*.94); s.r=mix(s.r,.95,cover); s.N=normalize(mix(s.N,normalize(N+(t.rgb-vec3(.12,.25,.03))*.9),cover*.55)); }
  // damp
  a*=mix(1.,.52,A.w); s.r=mix(s.r,.30+.25*(1.-s.cav),A.w);
  s.alb=a; return s;
}`,Wo=`
in vec4 aMat; uniform vec3 uOff; out vec3 vW, vO, vN; out vec4 vA;
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  #endif
  vec4 w=modelMatrix*p; vW=w.xyz; vO=w.xyz-uOff; vN=mat3(modelMatrix)*n; vA=aMat; gl_Position=projectionMatrix*viewMatrix*w;
}`;var Ch={value:null},Lh={value:new G(0,5,1080)},Y_={transparent:!0,depthWrite:!1,blending:Cs,blendEquation:Bn,blendSrc:es,blendDst:es,depthTest:!1},Z_=De+"in vec3 vC; in float vE; out vec4 o0; uniform sampler2D tDepth; void main(){ if(gl_FragCoord.z>texelFetch(tDepth,ivec2(gl_FragCoord.xy),0).r) discard; float r=length(gl_PointCoord-.5)*2.; float a=1.-smoothstep(1.-vE,1.,r); if(a<=0.) discard; o0=vec4(vC*a,0.); }",Ph=`uniform vec3 uLens; out vec3 vC; out float vE;
  void put(vec3 w, float size, vec3 col){ vec4 v=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*v; float z=max(-v.z,.05), px=size*projectionMatrix[1][1]*.5*uLens.z/z, coc=abs(uLens.x*(z-uLens.y)/z)*uLens.z*1.7778*2.; coc=min(coc,46.*uLens.z/1080.);
    float s=max(px,1.3)+coc; vE=clamp(3.2/s,.52,1.); vC=col*min(1.,px*px/(s*s))*mix(1.,.30,smoothstep(2.,13.,coc*1080./uLens.z))*smoothstep(.10,.45,z); if(z<.1||max(vC.r,max(vC.g,vC.b))<.0015) gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=s; }`;function Ih(i,t,e,n,s={}){let r=ie(t),o=new Float32Array(i*3),a=new Float32Array(i*4);for(let u=0;u<i;u++)o.set([r(),r(),r()],u*3),a.set([r(),r(),r(),r()],u*4);let l=new Ne;l.setAttribute("position",new Kt(o,3)),l.setAttribute("aR",new Kt(a,4));for(let u in s)l.setAttribute(u,s[u]);let c=new ho(l,new ge({glslVersion:Le,...Y_,uniforms:{uLens:Lh,tDepth:Ch,...e},vertexShader:n,fragmentShader:Z_}));return c.frustumCulled=!1,c.layers.set(1),c}function Sp(i=2600){return Ih(i,21,Xe("uT","uCam","uNoise","uShP","uShD","uShC","uShX","uShY","uShR","uShMask","uPool","uGlow"),De+rs+Ph+`in vec4 aR; uniform float uGlow;
    void main(){ float h=fract(position.y+uT*.0045*(.4+aR.x)), a=position.x*6.2832, r=sqrt(position.z)*uShR*.95; vec3 p=uShP+uShD*(h*9.4)+uShX*(cos(a)*r)+uShY*(sin(a)*r);
      p+=vec3(sin(uT*.43+aR.x*40.)+.5*sin(uT*1.13+aR.y*30.),.7*sin(uT*.37+aR.z*50.)+.3*sin(uT*.9+aR.w*20.),cos(uT*.39+aR.y*60.)+.5*cos(uT*1.01+aR.z*30.))*.13*(.4+aR.w);
      float m=shaftMask(p,1.)*smoothstep(0.,.05,h)*smoothstep(1.,.93,h), tw=.55+.45*sin(uT*(1.3+aR.x*2.4)+aR.y*40.); float s=mix(.0028,.0080,aR.w*aR.w*aR.w);
      vec3 q=p-uPool.xyz, col=uShC*m*tw*mix(.25,.95,aR.z*aR.z); col=mix(col,col.g*vec3(1.30,.86,.36),sat(uGlow*6.)*exp(-dot(q,q)*.8)*.85);            // around the treasure the dust picks up its gold
      put(p,s,col*(1.-.35*sat(uGlow*6.))); }`)}function bp(i=900){return Ih(i,22,Xe("uT","uCam","uNoise","uSun","uSunCol","uSunMat","uSunMap","uGobo","uJ","uGx","uGy","uG0"),De+Br+Ph+`in vec4 aR;
    void main(){ vec3 p=vec3((position.x-.5)*5.4,-.25+position.y*3.1,-position.z*6.2); p+=vec3(sin(uT*.5+aR.x*40.)+.6*sin(uT*1.3+aR.y*30.),sin(uT*.41+aR.z*50.)+.4*sin(uT*1.7+aR.w*20.),cos(uT*.46+aR.y*60.)+.6*cos(uT*1.2+aR.z*30.))*.12*(.3+aR.w);
      float m=gobo(p,1.)*sunShadow(p,.001); put(p,mix(.0025,.0065,aR.w*aR.w),uSunCol*m*uJ*mix(.10,.55,aR.z*aR.z)); }`)}function pc(i,t=12,e={value:-1e3}){let n=i.length*t,s=new Float32Array(n*4),r=new Float32Array(n);return i.forEach((o,a)=>{for(let l=0;l<t;l++)s.set(o.slice(0,4),(a*t+l)*4),r[a*t+l]=o[4]??1}),Ih(n,23+i.length,{...Xe("uT","uCam","uNoise"),uClip:e},De+Ph+`in vec4 aR, aT; in float aK; uniform float uClip;
    void main(){ float life=.55+aR.x*.9, t=(uT-aT.w)/life+aR.y, c=floor(t), f=t-c; float q=fract(sin(c*12.9898+aR.z*78.233)*43758.5), on=step(aT.w,uT)*step(c-aR.y,(uT-aT.w)/life);
      vec3 p=(modelMatrix*vec4(aT.xyz,1.)).xyz; float burst=exp(-max(uT-aT.w,0.)*3.5); float a=q*6.2832+aR.w*6.; vec2 d=vec2(cos(a),sin(a))*(.05+.16*f+burst*.35*f)*aK; p+=vec3(d.x+sin(f*9.+a)*.035*f,(.06+.95*f*(.5+.7*aR.x)-.25*burst*f*f)*aK,d.y+cos(f*8.+a)*.035*f);
      float e=(1.-f)*smoothstep(0.,.08,f); e*=step(q*.99,.34+burst); vec3 col=mix(vec3(1.,.10,.01),vec3(1.,.55,.16),e*e)*e*16.; if(p.z<uClip) col*=0.; put(p,.0046*(.6+.8*q)*aK,col*on); }`,{aT:new Kt(s,4),aK:new Kt(r,1)})}function Ep(i=34){let t=ie(61),e=new As;e.setAttribute("position",new Kt(new Float32Array([-.5,0,0,.5,0,0,.5,-1,0,-.5,-1,0]),3)),e.setIndex([0,2,1,0,3,2]);let n=new Float32Array(i*4),s=new Float32Array(i*4);for(let o=0;o<i;o++){let a=o<12;n.set([a?(t()-.5)*.18:(t()-.5)*2.1,2.6,.03+t()*.22,t()*50],o*4),s.set([.1+t()*.34,.9+t()*1.5,10.95+t()*1.35,.55+t()*.7],o*4)}e.setAttribute("iA",new Qn(n,4)),e.setAttribute("iB",new Qn(s,4)),e.instanceCount=i;let r=new Ot(e,new ge({glslVersion:Le,side:xe,transparent:!0,depthWrite:!1,blending:Cs,blendSrc:es,blendDst:Ls,blendEquation:Bn,uniforms:Xe("uT","uCam","uNoise","uDoor","uTCol"),vertexShader:"in vec4 iA,iB; out vec3 vQ; out float vS, vX; uniform float uT; void main(){ float t=uT-iB.z, f=clamp(t/iB.w,0.,1.); vQ=vec3(position.x*2.,-position.y,clamp(t/.25,0.,1.)*(1.-smoothstep(iB.w,iB.w+.9,t))); vS=iA.w; float len=iB.y*(f*f*.9+.1)*1.7; vec3 p=iA.xyz+vec3(position.x*iB.x*(1.+1.1*-position.y),position.y*len,0.); vX=p.x; vec4 v=modelViewMatrix*vec4(p,1.); vQ.z*=smoothstep(.8,2.6,-v.z); gl_Position=vQ.z<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v; }",fragmentShader:De+`in vec3 vQ; in float vS, vX; out vec4 o0; uniform vec4 uDoor; uniform vec3 uTCol; void main(){ float y=vQ.y, x=vQ.x; float n=texture(uNoise,vec2(x*.16+vS,y*.10-uT*.62+vS)).r, m=texture(uNoise,vec2(x*.85+vS*1.7,y*.30-uT*1.15)).g; float a=(1.-smoothstep(.25,1.,abs(x)))*smoothstep(0.,.03,y)*(1.-smoothstep(.55,1.,y))*smoothstep(.44,1.0,n*.62+m*.62)*vQ.z*.135; 
      float k=smoothstep(uDoor.y+.42,uDoor.y+.02,abs(vX));                                                   // in the gap the cold light catches it, beside the gap the torches do
      o0=vec4((uTCol*mix(vec3(.40,.37,.36),vec3(.30,.34,.42),k)*(.75+.35*abs(vX))+vec3(.50,.66,.80)*min(uDoor.z,3.)*mix(.012,.088,k))*a,a*.55); }`}));return r.frustumCulled=!1,r.renderOrder=12,r}var Tp=i=>i.replace(/precision[^;]*;/g,""),Nh="uniform sampler2D tDepth; uniform vec2 uNF; float linZ(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }",mc=class{constructor(t){this.r=t,this.w=this.h=0,this.samples=4;let e=()=>new G,n=this.c={tDepth:{value:null},uNF:{value:new Rt(.05,60)},uR:{value:e()},uUp:{value:e()},uF:{value:e()},uFog:{value:0},uFogC:{value:new Xt(.17,.235,.18)},uDust:{value:0},uHall:{value:0},uShVol:{value:1},uSteps:{value:1},uAO:{value:1}};this.mVol=nn(Tp(De)+Nh+Br+Tp(Or).replace("uniform vec4 uTL[NL];","uniform vec4 uTL[NL]; uniform vec4 uTL2[NL]; uniform int uCnt2;")+rs+`
      uniform vec3 uR,uUp,uF,uFogC; uniform float uFog,uDust,uHall,uShVol,uSteps,uAO; uniform vec4 uDoor;
      float halo(vec3 rd, vec3 lp, float d){ vec3 q=uCam-lp; float b=dot(rd,q), c=dot(q,q)+.012; float s=inversesqrt(max(c-b*b,.012)); return s*(atan((d+b)*s)-atan(b*s)); }
      vec3 posAt(vec2 uv){ float z=linZ(textureLod(tDepth,uv,0.).r); return (uF+uR*(uv.x*2.-1.)+uUp*(uv.y*2.-1.))*z; }
      void main(){
        float d0=textureLod(tDepth,vUv,0.).r; float z=linZ(d0); vec3 ray=uF+uR*(vUv.x*2.-1.)+uUp*(vUv.y*2.-1.); float len=length(ray); vec3 rd=ray/len; float dist=z*len;
        float j=ign(gl_FragCoord.xy); vec3 S=vec3(0.); float T=1.;
        if(uJ>.002){ // ---- jungle: damp air, sun through the leaves
          float tp=rd.z<-.02?max((-6.15-uCam.z)/rd.z,0.):99.; float tm=min(min(dist,tp),15.); if(uCam.z<-6.15) tm=0.;
          float n=uSteps, dt=tm/n, ph=.55+1.5*pow(sat(dot(rd,uSun)*.5+.5),3.);
          for(float i=0.;i<n;i++){ float t=(i+j)*dt; vec3 p=uCam+rd*t; 
            float nn=texture(uNoise,p.xz*.055+vec2(uT*.012,p.y*.045)).r; float den=uFog*(.45+1.15*nn)*mix(1.55,.75,smoothstep(-.4,2.6,p.y));
            float li=gobo(p,1.); li=mix(li*.35,li*1.45,smoothstep(.10,.62,li))*sunShadow(p,.001); float a=exp(-den*dt); S+=T*(1.-a)*(uSunCol*vec3(.86,1.,.84)*li*ph*.45+uFogC*.74)*uJ; T*=a; }   // the gaps between the leaves draw rays in the damp air
          if(dist>tm&&tp>=dist){ float a=exp(-uFog*(dist-tm)*.9); S+=T*(1.-a)*uFogC*1.15*uJ; T*=a; }
        }
        if(uDust>0.){ // ---- torch glow in dusty air: closed form, so it is free of noise
          float h=0.; for(int i=0;i<uCnt;i++) h+=uTL[i].w*min(halo(rd,uTL[i].xyz,dist),5.5); for(int i=0;i<uCnt2;i++) h+=uTL2[i].w*min(halo(rd,uTL2[i].xyz,dist),5.5)*uHall;
          float dn=.75+.5*texture(uNoise,vUv*vec2(1.7,1.)+vec2(uT*.010,-uT*.014)).r; S+=uTCol*h*uDust*dn; }
        if(uDoor.z>.001&&uCam.z>uDoor.x-.5){ // ---- blade of cold light through the opening door
          float tp=min(dist,(uDoor.x-uCam.z)/min(rd.z,-.01)); float t0=max(0.,tp-7.5), n=10., dt=(tp-t0)/n; vec3 q0=vec3(0.,1.9,uDoor.x-9.5); float a=0.;
          for(float i=0.;i<n;i++){ vec3 p=uCam+rd*(t0+(i+j)*dt); float k=(uDoor.x-p.z)/(q0.z-p.z); vec2 q=mix(p.xy,q0.xy,k); float so=.03+.75*k, w=uDoor.y;
            a+=sat((w+so-abs(q.x))/(2.*so))*min(1.,w/so)*(1.-smoothstep(2.2,2.7,q.y))*(.6+.8*texture(uNoise,p.xy*.23+vec2(p.z*.13,-uT*.03)).r)/(1.+(p.z-uDoor.x)*.16); }
          S+=vec3(.66,.84,1.)*a*dt*uDoor.z*.011; }
        if(uHall>.001){ // ---- the shaft: march only inside its cylinder
          vec3 o=uCam-uShP; float oy=dot(o,uShD), ry=dot(rd,uShD); vec3 op=o-uShD*oy, rp=rd-uShD*ry; float R=uShR*1.12, A=dot(rp,rp), B=dot(op,rp), C=dot(op,op)-R*R, D=B*B-A*C;
          if(D>0.){ D=sqrt(D); float t0=max((-B-D)/A,0.), t1=min((-B+D)/A,dist); if(t1>t0){ float n=uSteps, dt=(t1-t0)/n, a=0.;
            for(float i=0.;i<n;i++){ vec3 p=uCam+rd*(t0+(i+j)*dt); float y=dot(p-uShP,uShD); if(y<-.2) continue;
              float m=shaftMask(p,2.0+y*.16); float nn=texture(uNoise,vec2(dot(p,uShX)*.16+uT*.010,y*.055-uT*.016)).r*.65+texture(uNoise,vec2(dot(p,uShY)*.31-uT*.014,y*.13+uT*.02)).g*.35;
              a+=m*(.35+1.25*nn*nn*1.5)*mix(1.15,.62,sat(y/9.5)); }
            S+=uShC*a*dt*uShVol*uHall; } } }
        float ao=1.;
        if(uAO>.5&&d0<1.){ vec3 P=ray*z; vec3 N=normalize(cross(dFdx(P),dFdy(P))); float R=.42, rs=min(R/z*.5/length(uUp),.16), oc=0.; float an=j*6.2832;
          for(int i=0;i<8;i++){ float f=(float(i)+.6)/8.; float a=an+float(i)*2.39996; vec2 o=vec2(cos(a)*.5625,sin(a))*rs*f; vec3 q=posAt(vUv+o)-P; float l2=dot(q,q); oc+=max(0.,dot(q,N)-.012*z*.3-.006)/(l2+.012)*sat(1.-l2/(R*R)); }
          ao=sat(1.-oc*.30*R*1.35); }
        o0=vec4(S,T); o1=vec4(ao,clamp(z/60.,0.,1.),0.,1.);
      }`,{...n,...Xe("uGx","uGy","uG0","uT","uCam","uNoise","uTCol","uSun","uSunCol","uSunMat","uSunMap","uGobo","uJ","uShP","uShD","uShC","uShX","uShY","uShR","uShMask","uPool","uDoor"),uTL:Pt.uTA,uTL2:Pt.uTB,uCnt:Pt.uNA,uCnt2:Pt.uNB},{},2),this.mBlur=nn(`uniform sampler2D tA,tB; uniform vec2 uDir;
      void main(){ float z=texture(tB,vUv).g; vec4 s=vec4(0.); float a=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 q=vUv+uDir*float(i); vec4 b=texture(tB,q); float k=exp(-abs(b.g-z)*60./(.05+z*6.))*(abs(i)==3?.5:1.); s+=texture(tA,q)*k; a+=b.r*k; w+=k; } o0=s/w; o1=vec4(a/w,z,0.,1.); }`,{tA:{value:null},tB:{value:null},uDir:{value:new Rt}},{},2),this.mComp=nn(Nh+`uniform sampler2D tS,tA,tB; uniform vec2 uHpx; uniform vec4 uLens; uniform float uMaxC,uAOk;
      void main(){ float z=linZ(texture(tDepth,vUv).r), zn=clamp(z/60.,0.,1.); vec2 p=vUv/uHpx-.5, f=fract(p); vec2 b=(floor(p)+.5)*uHpx; vec4 s=vec4(0.); float a=0.,w=0.;
        for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1), q=b+o*uHpx; vec4 B=textureLod(tB,q,0.); float k=(o.x>0.?f.x:1.-f.x)*(o.y>0.?f.y:1.-f.y)*(.002+exp(-abs(B.g-zn)*60./(.03+zn*3.))); s+=textureLod(tA,q,0.)*k; a+=B.r*k; w+=k; }
        s/=w; a/=w; vec3 c=texture(tS,vUv).rgb*mix(1.,a,uAOk)*s.a+s.rgb; 
        float coc=uLens.x*(z-uLens.y)/max(z,.02); vec2 e=uHpx*.5; float zm=min(min(linZ(texture(tDepth,vUv+vec2(e.x,0.)).r),linZ(texture(tDepth,vUv-vec2(e.x,0.)).r)),min(linZ(texture(tDepth,vUv+vec2(0.,e.y)).r),linZ(texture(tDepth,vUv-vec2(0.,e.y)).r)));
        float cn=uLens.x*(zm-uLens.y)/max(zm,.02); if(cn<-1.&&cn<coc) coc=cn;                                          // antialiased rims belong to the nearer, blurred thing
        o0=vec4(max(c,vec3(0.)),clamp(coc,-uMaxC,uMaxC)); }`,{tDepth:n.tDepth,uNF:n.uNF,tS:{value:null},tA:{value:null},tB:{value:null},uHpx:{value:new Rt},uLens:{value:new de},uMaxC:{value:20},uAOk:{value:.85}}),this.mMB=nn(Nh+`uniform sampler2D tC; uniform mat4 uInv,uPrev; uniform vec2 uRes,uRail; uniform float uSh,uMaxV;
      float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }
      void main(){ vec4 c=texture(tC,vUv); float d=texture(tDepth,vUv).r; vec4 P=uInv*vec4(vUv*2.-1.,d*2.-1.,1.); P/=P.w; if(P.z<uRail.x) P.z+=uRail.y; vec4 q=uPrev*P;   // the door and the hall behind it ride on rails
        vec2 v=(vUv-(q.xy/q.w*.5+.5))*uSh; float l=length(v*uRes); if(l<1.){ o0=c; return; } v*=min(1.,uMaxV/l);
        float z=linZ(d), w=1., j=ign(gl_FragCoord.xy)-.5; vec4 s=c; for(int i=0;i<8;i++){ vec2 u=vUv+v*((float(i)+.5+j)/8.-.5); float k=step(z*.92,linZ(textureLod(tDepth,u,0.).r)); s+=textureLod(tC,u,0.)*k; w+=k; } o0=vec4(s.rgb/w,c.a); }`,{tDepth:n.tDepth,uNF:n.uNF,tC:{value:null},uInv:{value:new Ft},uPrev:{value:new Ft},uRail:{value:new Rt},uRes:{value:new Rt},uSh:{value:1},uMaxV:{value:40}}),this.mPre=nn(`uniform sampler2D tC; uniform vec2 uTx; void main(){ vec4 a=textureLod(tC,vUv+uTx*vec2(-.5,-.5),0.),b=textureLod(tC,vUv+uTx*vec2(.5,-.5),0.),c=textureLod(tC,vUv+uTx*vec2(-.5,.5),0.),d=textureLod(tC,vUv+uTx*vec2(.5,.5),0.);
      vec4 w=1./(1.+vec4(max(a.r,max(a.g,a.b)),max(b.r,max(b.g,b.b)),max(c.r,max(c.g,c.b)),max(d.r,max(d.g,d.b)))*.35); vec3 s=(a.rgb*w.x+b.rgb*w.y+c.rgb*w.z+d.rgb*w.w)/(w.x+w.y+w.z+w.w);
      float mn=min(min(a.a,b.a),min(c.a,d.a)), mx=max(max(a.a,b.a),max(c.a,d.a)); o0=vec4(s,(-mn>mx?mn:mx)*.5); }`,{tC:{value:null},uTx:{value:new Rt}});let s=[];for(let[r,o]of[[1,0],[8,.335],[16,.668],[24,1]])for(let a=0;a<r;a++){let l=(a+(r===16?.5:.25))/r*Math.PI*2;s.push(new Rt(Math.cos(l)*o,Math.sin(l)*o))}this.mTile=nn("uniform sampler2D tC; void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*8, z=textureSize(tC,0)-1; float m=0.; for(int y=0;y<8;y++) for(int x=0;x<8;x++) m=max(m,-texelFetch(tC,min(b+ivec2(x,y),z),0).a); o0=vec4(m); }",{tC:{value:null}}),this.mDil=nn("uniform sampler2D tC; void main(){ ivec2 p=ivec2(gl_FragCoord.xy), z=textureSize(tC,0)-1; float m=0.; for(int y=-4;y<=4;y++) for(int x=-4;x<=4;x++){ float v=texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),z),0).r; if(v>(float(max(abs(x),abs(y)))-1.5)*8.) m=max(m,v); } o0=vec4(m); }",{tC:{value:null}}),this.mBok=nn(`uniform sampler2D tC,tN; uniform vec2 uTx,uTS; uniform vec2 uK[49];
      void main(){ vec4 c=textureLod(tC,vUv,0.); float cf=max(c.a,0.), R=textureLod(tN,vUv*uTS,0.).r; vec3 bg=c.rgb; bool nr=c.a<-.4; o1=vec4(0.);
        if(cf>.3){ vec4 s0=vec4(c.rgb,1.); for(int i=1;i<49;i++){ vec2 o=uK[i]*cf; vec4 s=textureLod(tC,vUv+o*uTx,0.); s0+=vec4(s.rgb,1.)*clamp(min(cf,max(s.a,0.))-length(o)+1.,0.,1.); } bg=s0.rgb/s0.a; }
        if(R>.4){ vec4 fg=vec4(0.), b2=vec4(0.); float al=0.; for(int i=0;i<49;i++){ vec2 o=uK[i]*R; float d=length(o); vec4 s=textureLod(tC,vUv+o*uTx,0.); float sn=max(-s.a,0.);
            if(nr) b2+=vec4(s.rgb,1.)*(s.a>-.4?1./(1.+d*.15):.0005);
            float wf=clamp(sn-d+1.,0.,1.)*smoothstep(.35,1.1,sn); fg+=vec4(s.rgb,1.)*wf; al+=wf*min(R*R/max(sn*sn,.01),49.); }
          if(nr) bg=b2.rgb/b2.a; if(fg.a>0.){ al=clamp(al/49.*1.15,0.,1.); o1=vec4(fg.rgb/fg.a*al,al); } }
        o0=vec4(bg,1.); }`,{tC:{value:null},tN:{value:null},uTx:{value:new Rt},uTS:{value:new Rt},uK:{value:s}},{},2),this.mTent=nn(`uniform sampler2D tC,tF,tP,tN; uniform vec2 uTx,uTS; void main(){ vec4 s=vec4(textureLod(tC,vUv,0.).rgb,1.), f=textureLod(tF,vUv,0.); float q=textureLod(tP,vUv,0.).a, R=textureLod(tN,vUv*uTS,0.).r, rb=abs(q)*.27+.35, rf=R*.27+.35; bool far=abs(q)>.3, near=R>.4;
      if(far||near) for(int i=0;i<14;i++){ float a=i<9?float(i)*.69813:float(i)*1.25664+.35, k=i<9?1.:.5; vec2 o=vec2(cos(a),sin(a))*k;
        if(far){ vec2 u=vUv+o*rb*uTx; s+=vec4(textureLod(tC,u,0.).rgb,1.)*(q>0.?clamp(textureLod(tP,u,0.).a-rb*k+1.,0.,1.):1.); }
        if(near) f+=textureLod(tF,vUv+o*rf*uTx,0.); }
      o0=vec4(s.rgb/s.a,1.); o1=near?f/15.:f; }`,{tC:{value:null},tF:{value:null},tP:{value:null},tN:{value:null},uTx:{value:new Rt},uTS:{value:new Rt}},{},2),this.mB0=nn("uniform sampler2D tD,tF,tP,tM; void main(){ vec4 p=texture(tP,vUv), f=texture(tF,vUv); vec3 c=mix(p.rgb,texture(tD,vUv).rgb,smoothstep(.4,1.2,abs(p.a)))*(1.-f.a)+f.rgb+texture(tM,vUv).rgb; o0=vec4(min(c,vec3(20.)),1.); }",{tD:{value:null},tF:{value:null},tP:{value:null},tM:{value:null}}),this.mDown=nn("uniform sampler2D tC; uniform vec2 uTx; void main(){ vec3 a=texture(tC,vUv).rgb*4.; a+=texture(tC,vUv+uTx*vec2(-1.,-1.)).rgb+texture(tC,vUv+uTx*vec2(1.,-1.)).rgb+texture(tC,vUv+uTx*vec2(-1.,1.)).rgb+texture(tC,vUv+uTx*vec2(1.,1.)).rgb; o0=vec4(a/8.,1.); }",{tC:{value:null},uTx:{value:new Rt}}),this.mUp=nn("uniform sampler2D tC,tL; uniform vec2 uTx; uniform float uW; void main(){ vec3 a=vec3(0.); for(int i=0;i<8;i++){ float t=float(i)*.785398; vec2 o=vec2(cos(t),sin(t)); a+=texture(tL,vUv+o*uTx*(i%2==0?2.:1.42)).rgb*(i%2==0?1.:2.); } o0=vec4(texture(tC,vUv).rgb+a/12.*uW,1.); }",{tC:{value:null},tL:{value:null},uTx:{value:new Rt},uW:{value:1}}),this.mFin=nn(`uniform sampler2D tC,tD,tF,tB,tM; uniform vec2 uRes; uniform float uSharp,uT,uExp,uBloom,uWhite,uVig,uGrain,uFr; uniform vec3 uTint,uShadow;
      float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
      vec3 S(vec2 u){ vec4 c=textureLod(tC,u,0.), f=textureLod(tF,u,0.); float k=smoothstep(.9,2.4,abs(c.a)); if(k>0.) c.rgb=mix(c.rgb,textureLod(tD,u,0.).rgb,k); return c.rgb*(1.-f.a)+f.rgb; }
      vec3 film(vec3 x){ return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); }
      void main(){ vec2 p=vUv*2.-1.; float r2=dot(p*vec2(1.,.62),p*vec2(1.,.62)); vec2 ca=p*r2*.0011; 
        vec3 c=vec3(S(vUv-ca).r,S(vUv).g,S(vUv+ca).b); if(uSharp>.01){ vec2 e=1./vec2(textureSize(tC,0)); vec3 a=.25*(S(vUv+vec2(e.x,0.))+S(vUv-vec2(e.x,0.))+S(vUv+vec2(0.,e.y))+S(vUv-vec2(0.,e.y))); c=max(c+clamp(c-a,-.25*c-.02,.25*c+.02)*uSharp,0.); } c+=texture(tM,vUv).rgb; vec3 b=texture(tB,vUv).rgb; 
        c=mix(c,b,uBloom); c+=max(b-.9,0.)*vec3(1.,.36,.12)*.10;                                                  // bloom + halation
        c*=uExp*(1.-uVig*smoothstep(.15,1.75,r2*1.25));
        float w=uWhite; c*=1.+w*w*7.; c+=b*w*3.;                                                                   // the light overruns the picture
        c*=uTint; c=film(c*.92); float l=dot(c,vec3(.2126,.7152,.0722));
        c*=mix(vec3(.97,1.,1.02),vec3(1.035,1.,.93),smoothstep(.15,.75,l)); c=mix(c,c*uShadow,(1.-smoothstep(0.,.36,l))*.7);
        c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.34); l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.06);
        vec2 g=gl_FragCoord.xy*(1080./uRes.y)/1.25+vec2(h(vec2(uFr,2.3)),h(vec2(uFr,7.9)))*977.; float n=(gn(g)+gn(g*1.93+17.)*.62+gn(g*3.71+51.)*.38-1.)*1.3; c+=n*uGrain*mix(.45,1.,4.*l*(1.-l))*(1.-w);
        c=mix(c,vec3(1.),smoothstep(.35,1.,w)); c+=(h(gl_FragCoord.xy+uFr)-.5)/255.; o0=vec4(clamp(c,0.,1.),1.); }`,{tC:{value:null},tD:{value:null},tF:{value:null},tB:{value:null},tM:{value:null},uRes:{value:new Rt},uT:Pt.uT,uSharp:{value:0},uExp:{value:1},uBloom:{value:.1},uWhite:{value:0},uVig:{value:.34},uGrain:{value:.034},uFr:{value:0},uTint:{value:new G(1,1,1)},uShadow:{value:new G(.9,.98,1.1)}}),this.prevVP=new Ft,this.haveprev=!1,this.mbOn=!0,this.timer=null}resize(t,e,n,s,r=this.samples){if(t=Math.max(16,Math.round(t/2)*2),e=Math.max(16,Math.round(e/2)*2),this.mFin.uniforms.uRes.value.set(n,s),t===this.w&&e===this.h&&r===this.samples&&this.scene)return;this.dispose(),this.w=t,this.h=e,this.samples=r;let o=t/2,a=e/2,l=new An(t,e,mn);l.minFilter=l.magFilter=ve,this.scene=sn(t,e,{depthBuffer:!0,depthTexture:l,samples:r}),this.v1=sn(o,a,{count:2}),this.v2=sn(o,a,{count:2}),this.cA=sn(t,e),this.cB=sn(t,e),this.d1=sn(o,a),this.d2=sn(o,a,{count:2}),this.d3=sn(o,a,{count:2}),this.mo=sn(t,e);let c=Math.ceil(o/8),u=Math.ceil(a/8);this.t1=sn(c,u),this.t2=sn(c,u),this.ts=[o/8/c,a/8/u],this.bl=[];let f=o,h=a;for(let d=0;d<6;d++)this.bl.push([sn(f,h),sn(f,h)]),f=Math.max(2,Math.round(f/2)),h=Math.max(2,Math.round(h/2));this.haveprev=!1}dispose(){for(let t of["scene","v1","v2","cA","cB","d1","d2","d3","mo","t1","t2"])this[t]&&(this[t].depthTexture?.dispose(),this[t].dispose(),this[t]=null);for(let t of this.bl||[])t.forEach(e=>e.dispose());this.bl=[]}render(t,e=null){let{r:n,c:s,w:r,h:o}=this,a=t.camera,l=t.mark||(()=>{});n.setRenderTarget(this.scene),n.clear(),n.render(t.scene,a),l("scene");let c=a.matrixWorld.elements,u=Math.tan(t.fovV/2),f=16/9;s.uR.value.set(c[0],c[1],c[2]).multiplyScalar(u*f),s.uUp.value.set(c[4],c[5],c[6]).multiplyScalar(u),s.uF.value.set(-c[8],-c[9],-c[10]),s.uNF.value.set(a.near,a.far),s.tDepth.value=this.scene.depthTexture,Ye(n,this.mVol,this.v1);let h=this.mBlur.uniforms;h.tA.value=this.v1.textures[0],h.tB.value=this.v1.textures[1],h.uDir.value.set(2/r,0),Ye(n,this.mBlur,this.v2),h.tA.value=this.v2.textures[0],h.tB.value=this.v2.textures[1],h.uDir.value.set(0,2/o),Ye(n,this.mBlur,this.v1),l("vol");let d=t.fmm,p=Math.max(t.focus.dist*1e3,d*2),v=d*d/(t.focus.N*(p-d))/36*r*.5,m=Math.min(t.maxCoc??44,48)*o/1080,g=this.mComp.uniforms;g.tS.value=this.scene.texture,g.tA.value=this.v1.textures[0],g.tB.value=this.v1.textures[1],g.uHpx.value.set(2/r,2/o),g.uLens.value.set(v,t.focus.dist,0,0),g.uMaxC.value=m,Ye(n,this.mComp,this.cA),l("comp");let _=this.cA,T=this._vp||=new Ft;if(T.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),this.mbOn&&this.haveprev&&t.shutter>.01){let I=this.mMB.uniforms;I.tC.value=this.cA.texture,I.uInv.value.copy(T).invert(),I.uPrev.value.copy(this.prevVP),I.uRail.value.set(t.rail[0],t.rail[1]),I.uRes.value.set(r,o),I.uSh.value=t.shutter,I.uMaxV.value=46*o/1080,Ye(n,this.mMB,this.cB),_=this.cB,l("mb")}this.prevVP.copy(T),this.haveprev=!0,this.mPre.uniforms.tC.value=_.texture,this.mPre.uniforms.uTx.value.set(1/r,1/o),Ye(n,this.mPre,this.d1),this.mTile.uniforms.tC.value=this.d1.texture,Ye(n,this.mTile,this.t1),this.mDil.uniforms.tC.value=this.t1.texture,Ye(n,this.mDil,this.t2);let M=this.mBok.uniforms;M.tC.value=this.d1.texture,M.tN.value=this.t2.texture,M.uTx.value.set(2/r,2/o),M.uTS.value.set(...this.ts),Ye(n,this.mBok,this.d2);let w=this.mTent.uniforms;w.tC.value=this.d2.textures[0],w.tF.value=this.d2.textures[1],w.tP.value=this.d1.texture,w.tN.value=this.t2.texture,w.uTS.value.set(...this.ts),w.uTx.value.set(2/r,2/o),Ye(n,this.mTent,this.d3),Ch.value=this.scene.depthTexture,n.setRenderTarget(this.mo),n.setClearColor(0,0),n.clear(),a.layers.set(1),t.scene.matrixWorldAutoUpdate=!1,n.render(t.scene,a),t.scene.matrixWorldAutoUpdate=!0,a.layers.set(0),n.setClearColor(0,1),l("dof");let S=this.bl;this.mB0.uniforms.tD.value=this.d3.textures[0],this.mB0.uniforms.tF.value=this.d3.textures[1],this.mB0.uniforms.tP.value=this.d1.texture,this.mB0.uniforms.tM.value=this.mo.texture,Ye(n,this.mB0,S[0][0]);for(let I=1;I<6;I++){let R=S[I-1][0];this.mDown.uniforms.tC.value=R.texture,this.mDown.uniforms.uTx.value.set(1/R.width,1/R.height),Ye(n,this.mDown,S[I][0])}let x=S[5][0];for(let I=4;I>=0;I--){let R=this.mUp.uniforms;R.tC.value=S[I][0].texture,R.tL.value=x.texture,R.uTx.value.set(.5/x.width,.5/x.height),R.uW.value=.92,Ye(n,this.mUp,S[I][1]),x=S[I][1]}l("bloom");let E=this.mFin.uniforms;E.tC.value=_.texture,E.tD.value=this.d3.textures[0],E.tF.value=this.d3.textures[1],E.tB.value=x.texture,E.tM.value=this.mo.texture,Ye(n,this.mFin,e),l("film")}};var pe=class{constructor(){this.p=[],this.n=[],this.a=[],this.i=[],this.nv=0}push(t,e,n,s){for(let r=0;r<t.length;r++)this.p.push(t[r]),this.n.push(e[r]);for(let r=0;r<n.length;r++)this.a.push(n[r]);for(let r=0;r<s.length;r++)this.i.push(s[r]+this.nv);this.nv+=t.length/3}build(){let t=new Ne;return t.setAttribute("position",new Kt(new Float32Array(this.p),3)),t.setAttribute("normal",new Kt(new Float32Array(this.n),3)),t.setAttribute("aMat",new Kt(new Float32Array(this.a),4)),t.setIndex(this.nv>65535?new Kt(new Uint32Array(this.i),1):new Kt(new Uint16Array(this.i),1)),this.p=this.n=this.a=this.i=null,t}},Dh=new Map;function J_(i,t,e){let n=i+","+t+","+e;if(Dh.has(n))return Dh.get(n);let s=new Map,r=[],o=[],a=(u,f,h)=>{let d=u+f*64+h*4096,p=s.get(d);return p===void 0&&(p=r.length,s.set(d,p),r.push([u,f,h])),p},l=(u,f,h,d)=>o.push(u,f,h,u,h,d);for(let u=0;u<i;u++)for(let f=0;f<t;f++)l(a(u,f,e),a(u+1,f,e),a(u+1,f+1,e),a(u,f+1,e)),l(a(u+1,f,0),a(u,f,0),a(u,f+1,0),a(u+1,f+1,0));for(let u=0;u<t;u++)for(let f=0;f<e;f++)l(a(i,u,f+1),a(i,u,f),a(i,u+1,f),a(i,u+1,f+1)),l(a(0,u,f),a(0,u,f+1),a(0,u+1,f+1),a(0,u+1,f));for(let u=0;u<i;u++)for(let f=0;f<e;f++)l(a(u,t,f+1),a(u+1,t,f+1),a(u+1,t,f),a(u,t,f)),l(a(u,0,f),a(u+1,0,f),a(u+1,0,f+1),a(u,0,f+1));let c={v:r,q:o};return Dh.set(n,c),c}var Uh=(i,t,e,n)=>{let s=[0,t];for(let r=1;r<e;r++)s.push(t+(i-2*t)*r/e);return n&&i-n>t*1.5&&i-n<i-t*1.3&&(s.push(i-n),s.sort((r,o)=>r-o)),s.push(i-t,i),s};function ee(i,t,e){let[n,s,r]=e.size,o=Math.min(e.bevel??.018,n*.3,s*.3,r*.3),a=e.seg??[2,1,1],l=Uh(n,o,a[0]),c=Uh(s,o,a[1]),u=Uh(r,o,a[2],e.front?.055:0),{v:f,q:h}=J_(l.length-1,c.length-1,u.length-1),d=f.length,p=new Float32Array(d*3),v=new Float32Array(d*3),m=new Float32Array(d*4),g=e.rough??.008,_=t()*90,T=e.chip??.35,M=Array.from({length:8},()=>t()<T?(.35+t()*.9)*(e.chipSize??.05):0),w=e.rot?e.rot.elements:null,S=e.at,x=e.mat??[1,.5,.3,0];for(let E=0;E<d;E++){let I=l[f[E][0]],R=c[f[E][1]],q=u[f[E][2]],U=Math.min(n-o,Math.max(o,I)),N=Math.min(s-o,Math.max(o,R)),B=Math.min(r-o,Math.max(o,q)),D=I-U,k=R-N,V=q-B,J=Math.hypot(D,k,V);if(J>1e-6){let $=o/J;I=U+D*$,R=N+k*$,q=B+V*$}for(let $=0;$<8;$++)if(M[$]>0){let et=$&1?n:0,ot=$&2?s:0,lt=$&4?r:0,at=Math.hypot(I-et,R-ot,q-lt),pt=M[$]*2.6;if(at<pt){let yt=(1-at/pt)*M[$];I+=(n*.5-et)/n*2*yt,R+=(s*.5-ot)/s*2*yt,q+=(r*.5-lt)/r*2*yt}}let C=3.1,F=ae(I*C+_,R*C,q*C),W=ae(I*C,R*C+_,q*C+7),A=ae(I*C+3,R*C+9,q*C+_);I+=F*g*1.6-n/2,R+=W*g*1.6-s/2,q+=A*g*2.2-r/2;let H=x[0];if(e.soffit&&f[E][1]<=1)H*=.35+.65*u[f[E][2]]/r;else if(e.front){let $=r/2-q;H*=$<o*1.6?1:Math.max(.06,Math.exp(-($-o)/.035))}let P=I,O=R,Y=q;if(w&&(P=w[0]*I+w[3]*R+w[6]*q,O=w[1]*I+w[4]*R+w[7]*q,Y=w[2]*I+w[5]*R+w[8]*q),P+=S[0],O+=S[1],Y+=S[2],e.map){let $=e.map(P,O,Y);P=$[0],O=$[1],Y=$[2]}p[E*3]=P,p[E*3+1]=O,p[E*3+2]=Y,m[E*4]=H,m[E*4+1]=x[1],m[E*4+2]=x[2],m[E*4+3]=x[3]}ni(p,h,v),i.push(p,v,m,h)}function ni(i,t,e){for(let n=0;n<t.length;n+=3){let s=t[n]*3,r=t[n+1]*3,o=t[n+2]*3,a=i[r]-i[s],l=i[r+1]-i[s+1],c=i[r+2]-i[s+2],u=i[o]-i[s],f=i[o+1]-i[s+1],h=i[o+2]-i[s+2],d=l*h-c*f,p=c*u-a*h,v=a*f-l*u;for(let m of[s,r,o])e[m]+=d,e[m+1]+=p,e[m+2]+=v}for(let n=0;n<e.length;n+=3){let s=Math.hypot(e[n],e[n+1],e[n+2])||1;e[n]/=s,e[n+1]/=s,e[n+2]/=s}}var Fh=new Map;function $_(i){if(Fh.has(i))return Fh.get(i);let t=new xo(1,i),e=t.attributes.position,n=new Map,s=[],r=[];for(let a=0;a<e.count;a++){let l=[e.getX(a),e.getY(a),e.getZ(a)].map(u=>Math.round(u*1e4)).join(),c=n.get(l);c===void 0&&(c=s.length/3,n.set(l,c),s.push(e.getX(a),e.getY(a),e.getZ(a))),r.push(c)}let o={v:new Float32Array(s),q:r};return Fh.set(i,o),o}function Hs(i,t,e){let{v:n,q:s}=$_(e.detail??3),r=n.length/3,o=new Float32Array(r*3),a=new Float32Array(r*3),l=new Float32Array(r*4),c=t()*50,u=e.mat??[1,.5,.3,0],f=Array.from({length:7},()=>{let d=t()*6.283,p=t()*2-1,v=Math.sqrt(1-p*p);return[v*Math.cos(d),p,v*Math.sin(d),.62+t()*.3]}),h=new It().setFromMatrix4(new Ft().makeRotationFromEuler(new Ie(t()*6,t()*6,t()*6))).elements;for(let d=0;d<r;d++){let p=n[d*3],v=n[d*3+1],m=n[d*3+2],g=1;for(let[_,T,M,w]of f){let S=p*_+v*T+m*M;S>.001&&(g=Math.min(g,w/S))}g*=1+.1*ae(p*2.2+c,v*2.2,m*2.2)+.05*ae(p*5+c,v*5,m*5),p*=g*e.size[0],v*=g*e.size[1],m*=g*e.size[2],o[d*3]=h[0]*p+h[3]*v+h[6]*m+e.at[0],o[d*3+1]=h[1]*p+h[4]*v+h[7]*m+e.at[1],o[d*3+2]=h[2]*p+h[5]*v+h[8]*m+e.at[2],l.set(u,d*4)}ni(o,s,a),i.push(o,a,l,s)}function Te(i,t,e={}){let n=e.sides??7,s=t.length,r=new Float32Array(s*n*3),o=new Float32Array(s*n*3),a=new Float32Array(s*n*4),l=[],c=e.mat??[1,.5,.3,0],u=new G(0,0,1),f=new G,h=new G,d=e.seed??0,p=e.twist??0;for(let v=0;v<s;v++){let m=t[Math.max(0,v-1)],g=t[Math.min(s-1,v+1)];f.set(g[0]-m[0],g[1]-m[1],g[2]-m[2]).normalize(),u.addScaledVector(f,-u.dot(f)),u.lengthSq()<1e-6&&u.set(1,0,0).addScaledVector(f,-f.x),u.normalize(),h.crossVectors(f,u);for(let _=0;_<n;_++){let T=_/n*6.28318+v*p,M=Math.cos(T),w=Math.sin(T),S=1+(e.lump??.2)*ae(M*1.3+d,w*1.3,v*.45+d),x=t[v][3]*S,E=v*n+_;if(r[E*3]=t[v][0]+(u.x*M+h.x*w)*x,r[E*3+1]=t[v][1]+(u.y*M+h.y*w)*x,r[E*3+2]=t[v][2]+(u.z*M+h.z*w)*x,a.set(c,E*4),v<s-1){let I=(_+1)%n,R=E,q=v*n+I,U=(v+1)*n+I,N=(v+1)*n+_;l.push(R,q,U,R,U,N)}}}ni(r,l,o),i.push(r,o,a,l)}var Oh=`
vec3 torches(Surf f, float occ, inout float bounce){                         // only burning lights are in the list, nearest first
  vec3 c=vec3(0.);
  for(int i=0;i<uCnt;i++){ vec4 t=uTL[i]; vec3 d=t.xyz-f.P; float d2=dot(d,d); bounce+=t.w/(d2+1.4);
    if(d2<T_R2){ vec3 L=d*inversesqrt(d2); float nl=dot(f.N,L), a=t.w*torchAtt(d2);
      if(nl>0.||f.tr.g>0.){ if(a*nl>.035) a*=TORCH_SHADOW(f,t.xyz,L,sqrt(d2)); c+=lit(f,L,uTCol*a); } } }
  return c*mix(occ,1.,.10);
}`,Bh={out:`
#ifndef RELIEF
#define TORCH_SHADOW(f,t,L,d) 1.
#endif
${Oh}
uniform vec3 uAmbHi,uAmbLo;
vec3 shade(Surf f, float occ){
  float b=0.; vec3 c=vec3(0.);
  float ins=smoothstep(-5.95,-6.5,f.P.z);                                   // passage of the entrance: sky light dies
  float nl=dot(f.N,uSun);
  if(uJ>.001){ if(nl>0.||f.tr.g>0.) c+=lit(f,uSun,uSunCol*gobo(f.P,1.2)*sunShadowSoft(f.P,.0012)*mix(occ,1.,.3)*uJ); 
    float up=f.N.y*.5+.5; vec3 am=mix(uAmbLo,uAmbHi,up*up*.75+.25*(f.N.z*.5+.5)); c+=f.alb*am*f.ao*mix(1.,.10,ins)*uJ;
    c+=uAmbHi*pow(1.-abs(dot(f.N,f.V)),4.)*.10*(1.-f.r)*f.ao*uJ; }
  c+=torches(f,occ,b); c+=f.alb*uTCol*b*.05*f.ao;
  return c;
}`,cor:`
uniform vec3 uAmbHi; uniform vec4 uDoor;
#ifndef RELIEF
#define TORCH_SHADOW(f,t,L,d) 1.
#endif
${Oh}
vec3 shade(Surf f, float occ){
  float b=0.; vec3 c=torches(f,occ,b);
  c+=f.alb*uTCol*vec3(1.,.80,.62)*(b/(1.+b*.75))*.040*f.ao;                              // warm bounce between the walls: kept low, the dark belongs to the temple
  float s=max(-f.P.z-5.9,0.); vec3 E=normalize(vec3(0.,1.5,-5.6)-f.P);      // green daylight from the entrance behind us
  c+=f.alb*uAmbHi*(.12+.88*sat(dot(f.N,E)))*f.ao*.95/(1.+s*s*.20);
  c+=f.alb*vec3(.0070,.0100,.0140)*f.ao;
  if(uDoor.z>0.&&f.P.z>uDoor.x){ // cold light through the gap of the door
    vec3 S=vec3(0.,1.9,uDoor.x-9.5); float k=(uDoor.x-f.P.z)/(S.z-f.P.z); vec2 q=mix(f.P.xy,S.xy,k); float so=.04+.9*k;
    float w=uDoor.y, m=sat((w+so-abs(q.x))/(2.*so))*min(1.,w/so)*smoothstep(-.1,.15,q.y)*(1.-smoothstep(2.3,2.75,q.y));
    vec3 L=normalize(S-f.P); float dz=f.P.z-uDoor.x; c+=f.alb*vec3(.72,.88,1.)*uDoor.z*m*(.03+.97*max(dot(f.N,L),0.))*mix(occ,1.,.4)/(1.+dz*dz*.05);
    vec3 H=normalize(L+f.V); c+=vec3(.72,.88,1.)*uDoor.z*m*pow(sat(dot(f.N,H)),mix(90.,9.,f.r))*(1.-f.r)*.5/(1.+dz*dz*.05);
  }
  return c;
}`,hall:`
float pillarShadow(vec3 P, vec3 T){ // each torch hangs in front of its pillar: the pillar shades what is behind it
  vec2 o=T.xz-uHallC.xz; float l=length(o); if(l<5.||l>6.9) return 1.; o/=l; vec2 C=T.xz+o*.74; vec2 d=P.xz-T.xz; float t=clamp(dot(C-T.xz,d)/max(dot(d,d),1e-4),0.,1.);
  return smoothstep(.40,.62,length(T.xz+d*t-C)); }
#ifndef RELIEF
#define TORCH_SHADOW(f,t,L,d) pillarShadow(f.P,t)
#endif
${Oh}
uniform float uHush;
vec3 shade(Surf f, float occ){
  float b=0.; vec3 c=torches(f,occ,b);
  vec3 a=f.alb*uTCol*vec3(1.,.80,.64)*b*.060*f.ao;                                       // a = everything soft
  float m=shaftMask(f.P,1.5); if(m>0.) c+=lit(f,-uShD,uShC*.62*m*altarShadow(f.P)*mix(occ,1.,.25));
  { vec3 h=uShP+vec3(0.,1.15,0.)-f.P; float h2=dot(h,h); h*=inversesqrt(h2); a+=f.alb*uShC*sat(dot(f.N,h)*.85+.15)*sat(h.y*1.2)*f.ao*1.40/(h2+5.); }   // soft sky light around the hole
  { vec3 q=f.P-uShP, l=uShP+uShD*clamp(dot(q,uShD),.6,8.5)-f.P; float l1=length(l); a+=f.alb*uShC*(.15+.85*sat(dot(f.N,l)/l1))*f.ao*.034/(l1+.5); }          // the lit column of dust glows on whatever stands around it
  vec3 d=uPool.xyz-f.P; float d2=dot(d,d); a+=f.alb*vec3(.62,.78,1.)*uPool.w*(.25+.75*sat(dot(f.N,d*inversesqrt(d2))))*f.ao/(d2+2.2);   // bounce of the light pool
  a+=f.alb*vec3(.030,.042,.055)*(f.N.y*.35+.65)*f.ao*uPool.w*.085;
  return c+a*uHush;
}`},K_={out:["uGx","uGy","uG0","uSun","uSunCol","uSunMat","uSunMap","uGobo","uJ","uAmbHi","uAmbLo"],cor:["uAmbHi","uDoor","uClip"],hall:["uHallC","uShP","uShD","uShC","uShX","uShY","uShR","uShMask","uPool","uHush"]},os=i=>(i==="out"?`#define MOSS_TONE vec2(.80,.92)
`:"")+(i==="cor"?`#define T_R2 13.5
`:"")+(i==="out"?Br:"")+(i==="hall"?rs+dc:"")+Or+Mp,zr=i=>Bh[i],as=i=>({...Xe("uT","uCam","uNoise","uTCol",...K_[i]),uTL:i==="hall"?Pt.uTB:Pt.uTA,uCnt:i==="hall"?Pt.uNB:Pt.uNA}),gc=()=>Xe("uStA","uStN","uStM","uMoss");function bn(i,t={}){return new ge({glslVersion:Le,defines:{ZONE_COR:+(i==="cor"),...t.defines||{}},side:t.side??Mn,uniforms:{...as(i),...gc(),uOff:t.off??{value:new G},uScale:{value:t.scale??.72},uTint:{value:new G(...t.tint||[1,1,1])},...t.uniforms||{}},vertexShader:Wo,fragmentShader:De+os(i)+Go+Bh[i]+`
      in vec3 vW, vO, vN; in vec4 vA; out vec4 o0; uniform float uScale; uniform vec3 uTint;
      #if ZONE_COR
      uniform float uClip;
      #endif
      void main(){
        #if ZONE_COR
        if(vW.z<uClip) discard;
        #endif
        vec3 N=normalize(vN); Stone s=stone(vO,N,vA,uScale);
        Surf f; f.P=vW; f.N=s.N; f.V=normalize(uCam-vW); f.alb=s.alb*uTint; f.r=s.r; f.f0=.035; f.ao=vA.x*mix(.42,1.,s.cav); f.tr=vec3(0.);
        o0=vec4(hdr(shade(f,vA.x*mix(.5,1.,s.cav))),1.);
      }`})}var Q_=`
uniform sampler2D uRel; uniform vec2 uRelSize; uniform float uHmax;
vec2 gUV; float gH, gLod, gJit; vec3 gT, gNb;
float reliefShadow(vec3 L, float dist){
  vec3 l=vec3(dot(L,gT),L.y,dot(L,gNb)); if(l.z<=.0) return 1.;
  float tz=max(l.z,.05), tE=min((uHmax-gH)/tz,min(dist*.92,.95)), sh=1.;
  for(int i=0;i<RSTEPS;i++){ float f=(float(i)+.55+.20*gJit)/float(RSTEPS); f*=f; float t=.004+tE*f; vec2 q=(gUV+l.xy*t)/uRelSize;
    float h=textureLod(uRel,q,gLod+.35+f*2.6).b*uHmax; sh=min(sh,1.-(h-gH-l.z*t-.0015)/(.0055+t*.095)); }
  return sat(sh);
}
`;function ls(i,t,e={}){let n=i==="hall"?"(pillarShadow(f.P,t)*reliefShadow(L,d))":"reliefShadow(L,d)",s=Bh[i];return new ge({glslVersion:Le,side:xe,defines:{RELIEF:1,RSTEPS:e.steps??5,VLOD:(e.vlod??2.4).toFixed(1),ZONE_COR:+(i==="cor"),CURVED:+!!e.curved,"TORCH_SHADOW(f,t,L,d)":n,...e.defines||{}},uniforms:{...as(i),...gc(),uOff:e.off??{value:new G},uRel:{value:t.tex},uRelSize:{value:new Rt(...t.size)},uHmax:{value:t.hmax},uMossA:{value:e.moss??.3},...e.uniforms||{}},vertexShader:`
      uniform sampler2D uRel; uniform vec2 uRelSize; uniform float uHmax; uniform vec3 uOff; out vec3 vW,vO,vT,vNb; out vec2 vUV; out vec4 vA;
      in vec3 aT, aNb; 
      void main(){ vUV=uv; float h=textureLod(uRel,uv/uRelSize,VLOD).b*uHmax;
        vec3 p=position+aNb*h; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vO=w.xyz-uOff; vT=mat3(modelMatrix)*aT; vNb=mat3(modelMatrix)*aNb; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:De+os(i)+Go+Q_+s+`
      in vec3 vW,vO,vT,vNb; in vec2 vUV; out vec4 o0; uniform float uMossA; uniform vec3 uOff;
      #if ZONE_COR
      uniform float uClip;
      #endif
      ${e.head||""}
      void main(){
        #if ZONE_COR
        if(vW.z<uClip) discard;
        #endif
        vec2 st=vUV/uRelSize; vec4 R=texture(uRel,st); vec2 n2=R.xy*2.-1.; gT=normalize(vT); gNb=normalize(vNb);
        vec3 nt=vec3(n2,sqrt(max(.02,1.-dot(n2,n2)))); vec3 N=normalize(gT*nt.x+vec3(0.,1.,0.)*nt.y+gNb*nt.z);
        vec3 Ng=normalize(cross(dFdx(vW),dFdy(vW))); if(dot(Ng,uCam-vW)<0.) Ng=-Ng; float side=smoothstep(.40,.80,1.-abs(dot(Ng,gNb))); N=normalize(mix(N,Ng,side));   // flanks of pilasters: the map is stretched there, the mesh is not
        float ao=sat(R.a*1.28), edge=sat((R.a-.80)*5.);
        vec2 px=uRelSize/vec2(textureSize(uRel,0)); vec2 dx=dFdx(vUV)/px, dy=dFdy(vUV)/px; gLod=max(0.,.5*log2(min(dot(dx,dx),dot(dy,dy))+1e-6)); gUV=vUV; gH=R.b*uHmax; gJit=ign(gl_FragCoord.xy);
        float nA=texture(uNoise,vUV*.11+.3).r, y=vUV.y;
        vec4 A=vec4(ao, sat(.15+nA*.75+edge*.25), uMossA, sat((.30-y)*1.6+(texture(uNoise,vUV*.17+.6).a-.55)*1.4)*.75);
        ${e.tweak||""}
        Stone s=stone(vO,N,A,.72);
        Surf f; f.P=vW; f.N=s.N; f.V=normalize(uCam-vW); f.alb=s.alb*mix(1.,1.28,edge); f.r=s.r; f.f0=.035; f.ao=ao*ao*mix(.5,1.,s.cav); f.tr=vec3(0.);
        ${e.paint||""}
        o0=vec4(hdr(shade(f,mix(.35,1.,ao)*mix(.6,1.,s.cav))),1.);
      }`})}function Hn(i,t,e){let n=i.length*t.length,s=new Float32Array(n*3),r=new Float32Array(n*3),o=new Float32Array(n*3),a=new Float32Array(n*2),l=[],c=0;for(let f of t)for(let h of i){let d=e(h,f);s.set(d.p,c*3),r.set(d.t,c*3),o.set(d.n,c*3),a[c*2]=h,a[c*2+1]=f,c++}for(let f=0;f<t.length-1;f++)for(let h=0;h<i.length-1;h++){let d=f*i.length+h,p=d+i.length;l.push(d,d+1,p+1,d,p+1,p)}let u=new Ne;return u.setAttribute("position",new Kt(s,3)),u.setAttribute("aT",new Kt(r,3)),u.setAttribute("aNb",new Kt(o,3)),u.setAttribute("uv",new Kt(a,2)),u.setIndex(n>65535?new Kt(new Uint32Array(l),1):new Kt(new Uint16Array(l),1)),u.computeBoundingSphere(),u.boundingSphere.radius+=.4,u}function Ze(i,t,e,n=[],s=.007){let r=new Set,o=Math.round((t-i)/e);for(let a=0;a<=o;a++)r.add(+(i+(t-i)*a/o).toFixed(4));for(let a of n)for(let l of[-s,s])a+l>i&&a+l<t&&r.add(+(a+l).toFixed(4));return[...r].sort((a,l)=>a-l).filter((a,l,c)=>l===0||a-c[l-1]>.004||l===c.length-1)}var Hr=class{constructor(t,e=1){let n=new As;n.setAttribute("position",new Kt(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),n.setIndex([0,1,2,0,2,3]),this.pos=new Qn(new Float32Array(t*4),4),this.int=new Qn(new Float32Array(t*2),2),this.int.setUsage(Xl),this.pos.setUsage(Xl),n.setAttribute("iP",this.pos),n.setAttribute("iI",this.int),n.instanceCount=t,this.n=t,this.mat=new ge({glslVersion:Le,transparent:!0,depthWrite:!1,blending:Cs,blendEquation:Bn,blendSrc:es,blendDst:Ls,side:xe,uniforms:{...Xe("uT","uCam","uNoise"),uSize:{value:e},uWind:{value:new Rt(0,0)},uGain:{value:1}},vertexShader:`in vec4 iP; in vec2 iI; uniform vec3 uCam; uniform float uSize; uniform vec2 uWind; out vec2 vQ; out float vI, vS;
        void main(){ vI=iI.x; vS=iP.w; float k=uSize*iI.y*(.55+.45*min(iI.x,1.6)); vec3 c=(modelMatrix*vec4(iP.xyz,1.)).xyz; vec3 f=uCam-c; f.y=0.; f=normalize(f); vec3 r=vec3(f.z,0.,-f.x);
          vQ=vec2(position.x,position.y); vec3 p=c+r*position.x*.155*k+vec3(0.,1.,0.)*((position.y*.56-.055)*k); p+=vec3(uWind.x,0.,uWind.y)*position.y*position.y*k;
          p+=normalize(uCam-c)*.03; gl_Position=iI.x<.002?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.); }`,fragmentShader:De+`in vec2 vQ; in float vI, vS; out vec4 o0; uniform float uGain;
        void main(){ float y=vQ.y, x=vQ.x, t=uT*1.35+vS*7.;
          float n1=texture(uNoise,vec2(x*.10+vS*.37,y*.17-t*.42)).r, n2=texture(uNoise,vec2(x*.24+vS*.71,y*.36-t*.85)).g, n3=texture(uNoise,vec2(x*.5-vS,y*.62-t*1.35)).r;
          x+=((n1-.5)*1.25*y+(n2-.5)*.62*sqrt(y)+.16*sin(t*3.1+vS*9.)*y);
          float w=.66*pow(max(1.-y,0.),.72)*smoothstep(-.10,.26,y)+.02; float b=1.-abs(x)/w;                 // teardrop body
          float tear=(n2-.42)*1.25+(n3-.5)*.85; float f=b*1.15-max(y-.16,0.)*max(tear,0.)*3.1+(n3-.5)*.30;      // licks tear off towards the tip
          float e=smoothstep(.0,.42,f)*smoothstep(1.,.80,y); if(e<=.002) discard;
          float heat=sat(f*1.05)*(1.-y*.62);
          vec3 c=mix(vec3(1.0,.16,.018),vec3(1.0,.40,.07),smoothstep(.05,.45,heat)); c=mix(c,vec3(1.0,.72,.30),smoothstep(.38,.86,heat));
          float blue=smoothstep(.12,.0,y)*smoothstep(.0,.5,b); 
          float g=e*(1.0+heat*heat*7.5)*min(vI,1.5)*uGain; o0=vec4(hdr(c*g+vec3(.03,.06,.22)*blue*.5*min(vI,1.)),e*.55*min(vI*3.,1.)); }`}),this.mesh=new Ot(n,this.mat),this.mesh.frustumCulled=!1,this.mesh.renderOrder=10}set(t,e,n,s,r,o,a=1){this.pos.setXYZW(t,e,n,s,r),this.int.setXY(t,o,a)}commit(){this.pos.needsUpdate=!0,this.int.needsUpdate=!0}};function xc(){let i=new pe,t=ie(3),e=[.9,0,0,1],n=[1,1,0,0],s=.16,r=o=>[0,-.46+o*.44,-.07+s*o*.45+0];Te(i,[0,.35,.7,1].map(o=>[...r(o),.021+.007*o]),{sides:8,mat:n,lump:.25}),Te(i,[[0,-.05,0,.03],[0,-.03,0,.05],[0,.03,.006,.056],[0,.055,.008,.038]],{sides:9,mat:[.8,.5,0,0],lump:.5});for(let[o,a]of[[.93,.072],[.66,.052]]){let l=r(o),c=[];for(let u=0;u<=14;u++){let f=u/14*6.2832;c.push([l[0]+Math.cos(f)*a,l[1],l[2]+Math.sin(f)*a,.0085])}Te(i,c,{sides:5,mat:e,lump:0})}for(let o=0;o<6;o++){let a=o/6*6.2832,l=Math.cos(a),c=Math.sin(a),u=r(.55),f=r(.95);Te(i,[[u[0]+l*.035,u[1],u[2]+c*.035,.006],[u[0]+l*.06,(u[1]+f[1])/2,(u[2]+f[2])/2+c*.06,.007],[f[0]+l*.074,f[1],f[2]+c*.074,.007],[f[0]+l*.088,f[1]+.055,f[2]+c*.088,.003]],{sides:4,mat:e,lump:0})}return Te(i,[[0,-.3,-.155,.012],[0,-.33,-.09,.012],[0,-.26,-.02,.011],[0,-.16,0,.01]],{sides:5,mat:e,lump:.1}),ee(i,t,{size:[.075,.2,.02],at:[0,-.28,-.158],bevel:.006,seg:[1,1,1],chip:0,mat:e,rough:.001}),i.build()}var j_=new It().set(0,0,1,0,1,0,-1,0,0),t1=new It().set(0,0,-1,0,1,0,1,0,0),cs=new It().set(1,0,0,0,0,1,0,-1,0);function Rp(i){let t=new ze,e=ie(41),n=mp(i),s=bn("cor"),r=6.2,o=sh,a=D=>D.flatMap(k=>[k-.267,k-.243,k-.207,k+.207,k+.243,k+.267]).filter(k=>k>.01&&k<o-.01),l=Ze(0,o,.042,a([1.5,3.5])),c=Ze(0,o,.042,a([.5,2.5])),u=Ze(0,2.45,.047,[.412,.525,.565,1.905,1.955,2.06,2.344],.006),f=Hn(l,u,(D,k)=>({p:[-(Er+.05),k,-(r+D)],t:[0,0,-1],n:[1,0,0]})),h=Hn(c,u,(D,k)=>({p:[Er+.05,k,-(r+D)],t:[0,0,-1],n:[-1,0,0]}));Ap(f,-1.5),Ap(h,-2.5);let p=ls("cor",n,{...{tweak:"A.z=mix(.50,-.02,smoothstep(6.5,13.,-vW.z))+.20*(1.-smoothstep(0.,1.2,y)); A.w=max(A.w,.35*smoothstep(.5,.8,nA)*smoothstep(1.9,2.4,y));"}}),v=[];for(let D=0;D<6;D++)for(let k of[f,h]){let V=new Ot(k,p);V.position.z=-o*D,t.add(V),v.push(V)}for(let D=0;D<4;D++){let k=6.3+D*5.8,V=k+5.8,J=new pe,C=H=>.55-.5*Math.min(1,Math.max(0,(H-6.5)/8));for(let H of[-1,1])for(let[P,O,Y]of[[2.45,.35,1.36],[2.8,.34,1.05],[3.14,.35,.7]]){let $=k-(D?0:.2);for(;$<V;){let et=Math.min(.55+e()*.5,V-$+1e-4),ot=et<.3?.3:et,lt=.55+(1.36-Y)+.25,at=(e()-.5)*.05;ee(J,e,{size:[ot-.014,O-.012,lt],at:[H*(Y+at+lt/2),P+O/2,-($+ot/2)],rot:H<0?j_:t1,front:!0,soffit:!0,bevel:.02,seg:[3,1,2],chip:.45,chipSize:.075,rough:.014,mat:[1,e(),C($),e()<.3?.5:.1]}),$+=ot}}let F=k;for(;F<V;){let H=Math.min(.5+e()*.45,Math.max(.3,V-F));ee(J,e,{size:[1.9,H-.016,.3],at:[(e()-.5)*.05,3.49+.15+(e()-.5)*.03,-(F+H/2)],rot:new It().set(1,0,0,0,0,-1,0,1,0),front:!0,bevel:.022,seg:[4,2,1],chip:.4,chipSize:.08,rough:.016,mat:[.9,e(),C(F)*.7,.2]}),F+=H}F=k;let W=0;for(;F<V;){let H=Math.min(.62+e()*.34,Math.max(.35,V-F)),P=-1.66-W%2*.38;for(;P<1.66;){let O=.66+e()*.36,Y=new It().setFromMatrix4(new Ft().makeRotationFromEuler(new Ie((e()-.5)*.026,0,(e()-.5)*.026))).multiply(cs),$=Math.min(1,Math.abs(P+O/2)/1.5);ee(J,e,{size:[O-.016,H-.016,.14],at:[P+O/2,-.07+(e()-.5)*.02,-(F+H/2)],rot:Y,front:!0,bevel:.016,seg:[3,3,1],chip:.42,chipSize:.07,rough:.01,mat:[1,e()*.8,C(F)*.55+.25*$*$,Math.max(0,e()*1.35-.45)]}),P+=O}F+=H,W++}for(let H=0;H<46;H++){let P=e()<.5?-1:1,O=.018+Math.pow(e(),3.2)*.11;Hs(J,e,{size:[O*(1+e()),O*(.7+e()*.5),O*(1+e()*.6)],at:[P*(1.44-Math.pow(e(),2.2)*.75),O*.35,-(k+e()*5.8)],detail:O>.06?3:1,mat:[.9,e(),.15+e()*.35,.1]})}let A=new Ot(J.build(),s);t.add(A)}{let D=new pe;for(let k=0;k<12;k++)ee(D,e,{size:[3.4,2.1,.1],at:[0,-.13,-(6.9+k*2)],rot:cs,bevel:.01,seg:[2,2,1],mat:[.16,.1,.2,.4]});t.add(new Ot(D.build(),s))}{let D=new pe;for(let k=0;k<26;k++){let V=6.9+Math.pow(e(),1.7)*8,J=(e()-.5)*2.3,C=.25+e()*e()*1.25,F=9,W=[],A=Math.abs(J)>1.05?2.8:Math.abs(J)>.7?3.15:3.5;for(let H=0;H<F;H++){let P=H/(F-1);W.push([J+Math.sin(P*5+k)*.05*P,A+.02-P*C,-V+Math.cos(P*4+k*2)*.05*P,.01*(1-P)+.0016])}Te(D,W,{sides:4,mat:[.8,0,.25,.3],lump:.5})}t.add(new Ot(D.build(),s))}let m=xc(),g=bn("cor",{scale:2.2,tint:[.15,.12,.095]}),_=xi,T=new jn(m,g,_+2),M=new Ft,w=new Ie;for(let D=0;D<_;D++){let[k,V,J]=Dr(D);M.makeRotationY(k<0?Math.PI/2:-Math.PI/2),M.setPosition(k,D===Tr?-50:V-.02,-J),T.setMatrixAt(D,M)}T.frustumCulled=!1,t.add(T);let S=new Hr(_+2);t.add(S.mesh);let x=new ze;t.add(x);let E={value:new G},I=bn("cor",{off:E});I.defines.ZONE_COR=0;{let D=new pe;for(let k of[-1,1]){let V=0;for(let J of[.62,.5,.56,.44,.5])ee(D,e,{size:[.66,J-.012,1],at:[k*(wr+.66/2+(e()-.5)*.012),V+J/2,.14-.5],front:!0,bevel:.022,seg:[3,2,1],chip:.3,chipSize:.07,rough:.012,mat:[1,.35+e()*.5,.18,.1]}),V+=J}ee(D,e,{size:[3.5,.46,1],at:[0,2.62+.23,.18-.5],front:!0,bevel:.03,seg:[8,2,1],chip:.4,chipSize:.1,rough:.016,mat:[1,.55,.2,.05]});for(let k=0;k<4;k++)ee(D,e,{size:[.9,.5,.9],at:[-1.35+k*.9,3.33,.1-.45+(e()-.5)*.04],front:!0,bevel:.025,seg:[3,2,1],chip:.5,rough:.014,mat:[1,e(),.2,.1]});ee(D,e,{size:[3.4,.5,.9],at:[0,3.8,.06-.45],front:!0,bevel:.02,seg:[4,2,1],mat:[.6,.3,.2,.1]}),ee(D,e,{size:[2.3,1.1,.09],at:[0,0,-.42],rot:cs,front:!0,bevel:.016,seg:[6,2,1],chip:.6,rough:.01,mat:[1,.3,.1,.35]}),x.add(new Ot(D.build(),I))}let R=gp(i),q=[],U=ls("cor",R,{steps:7,moss:.1,off:E,tweak:"A.y=.30+nA*.5; A.w=.30*smoothstep(.25,.0,y); A.z=.02+.30*smoothstep(.9,.0,y)+.22*smoothstep(2.0,2.6,y);"});U.defines.ZONE_COR=0;for(let D of[-1,1]){let k=new ze;k.position.set(D*wr,0,-.06);let V=D<0?0:1.08,J=Ze(V,V+1.08,.045,[],.004),C=Ze(0,2.62,.05,[]),F=Hn(J,C,(A,H)=>({p:[A-1.08-D*wr,H,.06-.062],t:[1,0,0],n:[0,0,1]}));k.add(new Ot(F,U));let W=new pe;ee(W,e,{size:[1.076,2.61,.24],at:[-D*.54,1.31,-.13],bevel:.012,seg:[3,6,2],chip:0,rough:.006,mat:[.9,.5,.05,.05]}),k.add(new Ot(W.build(),I)),x.add(k),q.push([k,D])}let N=[[-1.34,1.74,.31],[1.34,1.74,.31]],B=[];return{group:t,set:x,off:E,flames:S,inst:T,wallRel:n,doorRel:R,update(D,k){t.visible=D<13.9;let V=ei(D);Pt.uClip.value=-(V+.55),x.position.z=-V,E.value.z=-V;let J=Sh(D);for(let[A,H]of q)A.rotation.y=-H*J*88*ye;let C=ac(D);B.length=0;let F=1-.5*Gt(11.9,12.7,D);for(let A=0;A<xi;A++){let H=vh(A,D),[P,O,Y]=Dr(A),$=Y<V-.1&&A!==Tr?F:0,et=(Math.sin(D*9.1+A*2.1)+Math.sin(D*14.7+A))*.02*(1+C*1.1),ot=(Math.sin(D*7.3+A*1.3)+Math.sin(D*12.1+A*3.1))*.028*(1+C*1.1),lt=Math.sin(D*10.3+A*5)*.022;S.set(A,P,O+.055,-Y,A*1.37+.2,H*$),H*$>.001&&B.push([P+et,O+.2+lt,-Y+ot,H*$])}let W=Mi(77,D,.26+.2*C)*F;N.forEach(([A,H,P],O)=>{let Y=W*Nr(D-gh[O])*Mi(60+O,D,.2);S.set(xi+O,A,H+.055,-V+P,31+O*3.3,Y),Y>.001&&B.push([A+Math.sin(D*8.7+O*2)*.03,H+.2,-V+P+Math.sin(D*11.9+O)*.03,Y*.6]),M.makeRotationY(0),M.setPosition(A,H-.02,-V+P),T.setMatrixAt(xi+O,M)}),T.instanceMatrix.needsUpdate=!0,S.mat.uniforms.uWind.value.set(0,.05+.1*C+.22*Gt(11.2,12.4,D)),S.commit(),B.sort((A,H)=>wp(A,k)-wp(H,k));for(let A=0;A<Oi;A++){let H=B[A],P=Pt.uTA.value[A];if(H){let O=1-Gt(.8,1,(A+1)/Oi)*(B.length>Oi?1:0);P.set(H[0],H[1],H[2],H[3]*e1*O)}else P.set(0,0,0,0)}Pt.uNA.value=Math.min(Oi,B.length),Pt.uDoor.value.set(-V,wr*Math.max(0,1-Math.cos(J*88*ye))+.004*Math.min(1,J*30),2.2*Gt(10.9,11.7,D)*(1-Gt(12.3,13,D)),0)}}}var e1=2.1,wp=(i,t)=>{let e=-(i[2]-t.z);return e<-1.2?100-e:e<0?2-e*3:e};function Ap(i,t){let e=i.attributes.uv;for(let n=0;n<e.count;n++)e.setX(n,e.getX(n)+t)}var qo=class{constructor(){this.p=[],this.uv=[],this.a=[],this.i=[],this.n=0}v(t,e,n,s,r,o,a,l,c=0){return this.p.push(t,e,n),this.uv.push(s,r),this.a.push(o,a,l,c),this.n++}q(t,e,n,s){this.i.push(t,e,n,t,n,s)}build(){let t=new Ne,e=new Float32Array(this.p),n=new Float32Array(e.length);return ni(e,this.i,n),t.setAttribute("position",new Kt(e,3)),t.setAttribute("normal",new Kt(n,3)),t.setAttribute("uv",new Kt(new Float32Array(this.uv),2)),t.setAttribute("aL",new Kt(new Float32Array(this.a),4)),t.setIndex(this.i),t}},ue=(i,t,e)=>new G(i,t,e);function zh(i,t,e,n,s,r,o,a=9){let l=new Es(t),c=5,u=null,f=ue(1,0,0);for(let h=0;h<=s;h++){let d=h/s,p=l.getPoint(d),v=l.getTangent(d);f.addScaledVector(v,-f.dot(v)).normalize();let m=ue().crossVectors(v,f),g=e+(n-e)*d,_=[];for(let T=0;T<c;T++){let M=T/c*6.2832;_.push(i.v(p.x+(f.x*Math.cos(M)+m.x*Math.sin(M))*g,p.y+(f.y*Math.cos(M)+m.y*Math.sin(M))*g,p.z+(f.z*Math.cos(M)+m.z*Math.sin(M))*g,d,0,r+(o-r)*d,.5+.4*d,a))}if(u)for(let T=0;T<c;T++)i.q(u[T],u[(T+1)%c],_[(T+1)%c],_[T]);u=_}}var vc=[[0,.74],[6,.66],[14,.565],[28,.475],[46,.425],[68,.405],[92,.4],[118,.395],[138,.375],[153,.33],[165,.25],[174,.13],[180,.055]],n1=i=>{i=Math.abs(i);for(let t=1;t<vc.length;t++)if(i<=vc[t][0]){let e=vc[t-1],n=vc[t],s=(i-e[0])/(n[0]-e[0]);return e[1]+(n[1]-e[1])*s}return .05};function ks(i,t={}){let e=new qo,n=t.size??.62,s=t.hang??.62,r=ue((i()-.5)*.06,1,.34),o=i()*40;t.noStem||zh(e,[ue(0,0,0),ue(0,.45,.06),ue(r.x*.6,.82,.19),r],.014,.007,6,0,.5);let a=t.noStem?ue(0,0,0):r,l=t.ang??32,c=t.rings??6,u=ue(0,-Math.sin(s),Math.cos(s)),f=ue(0,Math.cos(s),Math.sin(s)),h=[];for(let d=0;d<=c;d++){let p=[];for(let v=0;v<=l;v++){let m=-180+360*v/l,g=m*Math.PI/180,_=n1(m)*(d/c)*n,T=Math.sin(g)*_,M=Math.cos(g)*_,w=d/c,S=Math.abs(T)/n,x=M/n,E=w*w*(.03*Math.sin(g*7+o)+.022*Math.sin(g*13+o*2))*n,I=(.2*S-.55*S*S)*n,R=-(.3*Math.max(0,x)**2+.16*Math.max(0,-x)+.3*S*S)*n*(t.droop??1),q=I+R+E;p.push(e.v(a.x+T,a.y+u.y*M+f.y*q,a.z+u.z*M+f.z*q,T/n,M/n,.45+.55*w,.72+.28*w,0,w))}h.push(p)}for(let d=0;d<c;d++)for(let p=0;p<l;p++)d===0?e.i.push(h[0][p],h[1][p],h[1][p+1]):e.q(h[d][p],h[d+1][p],h[d+1][p+1],h[d][p+1]);return e.build()}function Cp(i,t={}){let e=new qo,n=2,s=[ue(0,0,0),ue(0,.62,.12),ue(0,1.14,.44),ue(0,1.34,.92),ue(0,1.16,1.4),ue(0,.84,1.7)],r=new Es(s);zh(e,s,.03,.006,12,0,1);let o=a=>.285*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,(a-.13)/.87))**.72),.62);for(let a of[-1,1]){let l=.135;for(;l<.985;){let c=Math.min(.035+i()*i()*.16,.99-l),u=.18+i()*.65*(c<.1?1.15:.6),f=Math.max(1,Math.round(c/.04)),h=5,d=[],p=.0025+i()*.01;for(let v=0;v<=f;v++){let m=[],g=l+c*v/f;for(let _=0;_<=h;_++){let T=_/h,M=g+.075*T-(v===f?p*1.6*T*T:0)+(v===0?p*1.6*T*T:0),w=r.getPoint(Math.min(1,M)),S=r.getTangent(Math.min(1,M)),x=ue(1,0,0),E=ue().crossVectors(S,x).multiplyScalar(-1),I=o(g)*T,R=.1*I-u*I*I*3.2+.01*Math.sin(g*90+a)*T;m.push(e.v(w.x+a*I,w.y+E.y*R,w.z+E.z*R,g,a*T,.25+.75*g,.7+.3*T,1,T))}d.push(m)}for(let v=0;v<f;v++)for(let m=0;m<h;m++)a>0?e.q(d[v][m],d[v+1][m],d[v+1][m+1],d[v][m+1]):e.q(d[v][m],d[v][m+1],d[v+1][m+1],d[v+1][m]);l+=c}}return e.build()}function Lp(i,t){let e=new qo,{n,leaf:s,width:r,sag:o=.2,pts:a,up:l=.25,seg:c=2,taper:u=.35,sweep:f=.35,t0:h=.12}=t,d=new Es(a);zh(e,a,t.r0??.008,.002,9,0,1);for(let p=0;p<n;p++)for(let v of[-1,1]){let m=h+(1-h)*(p+(v>0?.25:0))/n,g=d.getPoint(m),_=d.getTangent(m),T=ue(v,0,0),M=ue().crossVectors(_,ue(1,0,0)).multiplyScalar(-1),w=Math.pow(Math.sin(Math.PI*Math.min(1,u+(1-u)*m)*.985),.8),S=s*w*(.88+.24*i()),x=r*(.6+.4*w),E=T.clone().addScaledVector(_,f+.5*m).addScaledVector(M,l*(1-m)).normalize(),I=ue().crossVectors(E,M).normalize(),R=(i()-.5)*.12,q=null;for(let U=0;U<=c;U++){let N=U/c,B=x*(U===c?.04:Math.sin(Math.PI*(.3+.66*N))),D=-o*S*N*N+R*S*N,k=ue(g.x+E.x*S*N,g.y+E.y*S*N+D,g.z+E.z*S*N),V=.2+.8*m,J=e.v(k.x-I.x*B,k.y-I.y*B,k.z-I.z*B,N,-1,V,.55+.45*N,t.kind??2,N),C=e.v(k.x+I.x*B,k.y+I.y*B,k.z+I.z*B,N,1,V,.55+.45*N,t.kind??2,N);q&&e.q(q[0],q[1],C,J),q=[J,C]}}return e.build()}var _c=(i,t={})=>Lp(i,{n:26,leaf:.2,width:.018,seg:3,sag:.25,up:.1,taper:.3,sweep:.25,pts:[ue(0,0,0),ue(0,.38,.14),ue(0,.58,.42),ue(0,.5,.8),ue(0,.3,1.05)],...t}),Pp=(i,t={})=>Lp(i,{n:30,leaf:.58,width:.017,seg:3,sag:.55,up:.45,taper:.26,sweep:.55,r0:.016,t0:.16,pts:[ue(0,0,0),ue(0,.85,.28),ue(0,1.35,.95),ue(0,1.3,1.7),ue(0,.92,2.25)],kind:3,...t}),i1=i=>De+os(i)+zr(i)+`
in vec3 vW,vN,vC; in vec2 vUV; in vec4 vL; out vec4 o0; uniform float uWet,uTr;
vec3 bumpN(vec3 P, vec3 N, float h){ vec3 px=dFdx(P), py=dFdy(P); vec3 a=cross(py,N), b=cross(N,px); float d=dot(px,a); vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(d)*N-g); }
float vein(float c, float w){ float f=abs(fract(c)-.5)*2.; float a=fwidth(c)*2.; return 1.-smoothstep(w,w+a+.02,f); }
void main(){
  vec3 N=normalize(vN), V=normalize(uCam-vW); if(!gl_FrontFacing) N=-N;
  float k=vL.z, v=0., mid=0., h=0.; vec2 q=vUV;
  if(k<.5){ float ax=abs(q.x); float c=(q.y*1.-ax*.60-ax*ax*.5)*8.5; v=vein(c,.045)*smoothstep(.0,.02,ax)*.9; mid=1.-smoothstep(.004,.013+fwidth(q.x),ax); float fc=c*5.+ax*3., fine=vein(fc,.10)*.30*(1.-smoothstep(.12,.40,fwidth(fc))); v*=1.-smoothstep(.25,.7,fwidth(c)); h=(abs(fract(c)-.5)*.010+v*-.002+fine*.0006)*smoothstep(0.,.06,ax)*(1.-smoothstep(.10,.34,fwidth(c))); v=max(v,fine); }
  else if(k<1.5){ float c=q.x*46.-abs(q.y)*3.2; v=vein(c,.10)*.55; mid=1.-smoothstep(.02,.05,abs(q.y)); h=abs(fract(c)-.5)*.0035*(1.-smoothstep(.12,.40,fwidth(c))); v=max(v,vein(c*4.,.2)*.2*(1.-smoothstep(.10,.30,fwidth(c)))); }
  else if(k<5.){ mid=1.-smoothstep(.06,.20,abs(q.y)); h=abs(q.y)*.004*(1.-smoothstep(.25,.9,fwidth(q.y))); }
  else mid=1.;
  N=bumpN(vW,N,h);
  float n=texture(uNoise,vW.xz*.9+vW.y*.7+q*.3).r, old=smoothstep(.62,.9,n*.6+vC.z*.55)*step(k,4.);
  vec3 alb=mix(vec3(.022,.060,.014),vec3(.050,.110,.020),vC.x)*(.75+.5*n); alb=mix(alb,vec3(.20,.15,.035),old*.65*smoothstep(.35,1.,vL.w));
  vec3 tr=mix(vec3(.10,.26,.020),vec3(.25,.40,.035),vC.x); tr=mix(tr,vec3(.42,.27,.03),old*.5);
  alb=mix(alb,vec3(.13,.19,.06),max(v*.55,mid*.75)); tr*=1.-max(v*.35,mid*.8);
  if(k>8.){ alb=vec3(.05,.065,.022); tr=vec3(0.); }
  Surf f; f.P=vW; f.N=N; f.V=V; f.alb=alb*vC.y; f.tr=tr*vC.y*.9*uTr; f.alb*=mix(.62,1.,uTr); f.r=mix(.52,.30,uWet*(.6+.6*n)); f.f0=.045; f.ao=vL.y;
  vec3 c=shade(f,1.);
  #if OUTZ
  vec3 R=reflect(-V,N); float fr=.045+.95*pow(1.-sat(dot(N,V)),5.); c+=uAmbHi*fr*(.35+1.1*smoothstep(-.1,.9,R.y))*(1.-f.r)*f.ao*1.5*uJ;       // wet sheen of the bright canopy
  c+=f.tr*uAmbHi*.30*sat(.5-N.y*.5+.3)*f.ao*uJ;
  #endif
  o0=vec4(hdr(c),1.);
}`;function Xo(i,t={}){return new ge({glslVersion:Le,side:xe,defines:{OUTZ:+(i==="out"),BRUSH:+!!t.brush},uniforms:{...as(i),uWet:{value:t.wet??.6},uTr:{value:i==="out"?.78:.28},uSway:{value:t.sway??1}},vertexShader:`in vec4 aL; out vec3 vW,vN,vC; out vec2 vUV; out vec4 vL; uniform float uT,uSway; uniform vec3 uCam;
      void main(){ vec4 p=vec4(position,1.); vec3 n=normal, c=vec3(.5,1.,.3); vec3 b=vec3(0.);
        #ifdef USE_INSTANCING
        p=instanceMatrix*p; n=mat3(instanceMatrix)*n; b=instanceMatrix[3].xyz; 
        #ifdef USE_INSTANCING_COLOR
        c=instanceColor;
        #endif
        #endif
        vec4 w=modelMatrix*p; float ph=dot(b,vec3(1.7,2.3,1.1)), f=aL.x*aL.x*uSway; 
        w.xyz+=vec3(sin(uT*1.25+ph)+.45*sin(uT*2.9+ph*2.1),.55*sin(uT*1.7+ph*1.3)+.3*sin(uT*4.1+ph),.7*cos(uT*1.05+ph*1.7))*.022*f;
        #if BRUSH
        vec2 d=w.xy-uCam.xy; float l=length(d)+1e-4, near=1.-smoothstep(.15,1.15,abs(w.z-uCam.z+.12)); w.xy+=d/l*max(0.,.46-l)*near;   // the lens pushes leaves aside
        #endif
        vW=w.xyz; vN=mat3(modelMatrix)*n; vUV=uv; vL=aL; vC=c; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:i1(i)})}function Cn(i,t,e){let n=new jn(i,t,e.length),s=new Ft,r=new On,o=new Ie(0,0,0,"YXZ"),a=new G,l=new G,c=new Xt;return e.forEach((u,f)=>{o.set(u.rx||0,u.ry||0,u.rz||0),r.setFromEuler(o),a.set(...u.p);let h=u.s??1;Array.isArray(h)?l.set(...h):l.setScalar(h),s.compose(a,r,l),n.setMatrixAt(f,s),c.setRGB(...u.c||[.5,1,.3]),n.setColorAt(f,c)}),n.computeBoundingSphere(),n}function kr(i,t,e={}){let n=[],s=e.step??.055,r=0;for(let o=1;o<i.length;o++){let a=i[o-1],l=i[o],c=Math.hypot(l[0]-a[0],l[1]-a[1],l[2]-a[2]);for(r+=c;r>s;){r-=s*(.6+t()*.8);let u=1-r/c,f=t()*6.283;n.push({p:[a[0]+(l[0]-a[0])*u,a[1]+(l[1]-a[1])*u,a[2]+(l[2]-a[2])*u],ry:f,rx:.3+t()*.7,rz:(t()-.5)*.8,s:(e.s??.09)*(.55+t()*.8),c:[t(),.75+t()*.5,t()*.8]})}}return n}var Hi=(i,t=1)=>[i(),(.72+i()*.5)*t,i()*.9];var s1="vec4 w=modelMatrix*p; { vec2 d=w.xy-uCam.xy; float l=length(d)+1e-4, near=1.-smoothstep(.15,1.15,abs(w.z-uCam.z+.12)); w.xy+=d/l*max(0.,.46-l)*near; }";function Yo(i,t,e,n={}){return new ge({glslVersion:Le,side:n.side??Mn,uniforms:{...as(i),...Xe("uMoss","uStN"),uA:{value:t},uN:{value:e},uOff:n.off??{value:new G},uS:{value:n.scale??.6},uTint:{value:new G(...n.tint||[1,1,1])},uK:{value:n.bump??1.3}},vertexShader:n.brush?Wo.replace("in vec4 aMat;","in vec4 aMat; uniform vec3 uCam;").replace("vec4 w=modelMatrix*p;",s1):Wo,fragmentShader:De+os(i)+zr(i)+`in vec3 vW,vO,vN; in vec4 vA; out vec4 o0; uniform sampler2D uA,uN,uMoss; uniform float uS,uK; uniform vec3 uTint;
      void main(){ vec3 N=normalize(vN), w=abs(N); w=w*w; w*=w; w/=w.x+w.y+w.z; vec3 O=vO*uS; vec2 x=O.zy, y=O.xz, z=O.xy;
        vec3 a=texture(uA,x).rgb*w.x+texture(uA,y).rgb*w.y+texture(uA,z).rgb*w.z, nx=texture(uN,x).xyz, ny=texture(uN,y).xyz, nz=texture(uN,z).xyz; float h=nx.z*w.x+ny.z*w.y+nz.z*w.z;
        nx.xy=(nx.xy*2.-1.)*uK; ny.xy=(ny.xy*2.-1.)*uK; nz.xy=(nz.xy*2.-1.)*uK;
        vec3 n=normalize(vec3(N.x,N.y+nx.y,N.z+nx.x)*w.x+vec3(N.x+ny.x,N.y,N.z+ny.y)*w.y+vec3(N.x+nz.x,N.y+nz.y,N.z)*w.z);
        float cav=smoothstep(.05,.6,h); a*=uTint*mix(.35,1.1,cav)*mix(.65,1.2,vA.y);
        float q=vA.z*1.3-.75+(N.y*.5+.5)*.45+(texture(uNoise,vO.xz*.19+vO.y*.15).r-.5)*1.2+(1.-cav)*.15, mo=smoothstep(.02,.35,q); vec4 t=texture(uMoss,vO.xz*1.3*w.y+vO.zy*1.3*w.x+vO.xy*1.3*w.z); mo=smoothstep(0.,.5,mo*1.3-t.a*.3);
        a=mix(a,t.rgb*vec3(1.7,1.55,1.),mo*.9); n=normalize(mix(n,normalize(N+(t.rgb-vec3(.12,.25,.03))*.8),mo*.5));
        a*=mix(1.,.5,vA.w); Surf f; f.P=vW; f.N=n; f.V=normalize(uCam-vW); f.alb=a; f.tr=vec3(0.); f.r=mix(.85,.38,vA.w*(1.-mo)); f.f0=.035; f.ao=vA.x*mix(.4,1.,cav); o0=vec4(hdr(shade(f,vA.x)),1.); }`})}function Dp(i,t,e,n){let s=new ze,r=ie(2024),o=bn("out"),a=th,l=eh,c=No;{let U=new pe,N=F=>{let W=Math.abs(F);return(W<1.9?4.9:W<2.9?3.9:W<4.2?2.9:1.7)+ae(F*1.3,3,1)*1.3},B=-.5,D=0;for(;B<5.2;){let F=.34+r()*.13,W=-6.6+D%2*.4+r()*.3;for(;W<6.6;){let A=.5+r()*.62,H=W+A/2,P=Math.abs(H),O=B+F/2;if(W+=A,O>N(H)||P-A/2<1.62&&O<l+.5||P<1.35&&O>l+.45&&O<l+1.75||r()<.035&&O>1.5)continue;let Y=P<2.9?0:.25*(P-2.9),$=(r()-.5)*.09+(r()<.08?.06:0);ee(U,r,{size:[A-.016,F-.014,.55],at:[H,O,-(c+Y)-.275+$],front:!0,bevel:.024,seg:[3,2,1],chip:.5,chipSize:.085,rough:.016,mat:[1,r(),.34+.34*(1-Math.min(1,Math.max(0,O/2.4)))+r()*.15,.1+.3*r()]})}B+=F,D++}for(let F of[-1,1]){let W=-.02;for(let H of[.52,.44,.5,.4,.44])ee(U,r,{size:[.64,H-.012,1],at:[F*(a+.32+(r()-.5)*.02),W+H/2,-c-.4],front:!0,bevel:.026,seg:[3,2,3],chip:.45,chipSize:.09,rough:.015,mat:[1,r()*.8,.5,.2]}),W+=H;let A=[];for(let H=0;H<=46;H++){let P=H/46,O=-.05+P*(l+.1),Y=[.02,.07,.48,.53,.9,.96].some($=>Math.abs(P-$)<.018)?.035:0;A.push([F*(a+.8),O,-c+.14,.135+Y+.012*Math.sin(P*90)])}Te(U,A,{sides:14,mat:[.95,.6,.55,.15],lump:.08,seed:F*3}),ee(U,r,{size:[.46,.34,.5],at:[F*(a+.8),-.2,-c+.12],front:!0,bevel:.03,seg:[2,2,2],chip:.7,mat:[1,.5,.7,.3]})}ee(U,r,{size:[2.07,.46,1.05],at:[-.695,l+.226,-c-.38],front:!0,bevel:.026,seg:[18,3,5],chip:.6,chipSize:.055,rough:.02,rot:Ip(-.006),mat:[1,.55,.45,.15]}),ee(U,r,{size:[1.37,.45,1.05],at:[1.038,l+.213,-c-.36],front:!0,bevel:.026,seg:[12,3,5],chip:.6,chipSize:.055,rough:.02,rot:Ip(.012),mat:[1,.45,.45,.15]});for(let F=0;F<3;F++)ee(U,r,{size:[3.7-F*.15,.55,.17],at:[(r()-.5)*.1,Ds+.02+F*.13,-(c-.72+F*.42)],rot:cs,front:!0,bevel:.03,seg:[10,2,1],chip:.7,chipSize:.14,rough:.02,mat:[1,.3+r()*.4,.62,.3]});ee(U,r,{size:[2.2,1.2,.12],at:[0,-.065,-(c+.45)],rot:cs,front:!0,bevel:.02,seg:[6,4,1],chip:.5,mat:[.9,.3,.45,.4]}),s.add(new Ot(U.build(),o));let k=ls("out",e,{moss:.34,steps:1}),V=Hn(Ze(0,2.9,.05),Ze(0,.4,.035),(F,W)=>({p:[F-1.45,l+.03+W,-c+.055],t:[1,0,0],n:[0,0,1]}));Np(V,.64,.02,.7,2.055),s.add(new Ot(V,k));let J=ls("out",n,{moss:.3,steps:1}),C=Hn(Ze(0,1.9,.045),Ze(0,1.42,.045),(F,W)=>({p:[F-.95,l+.47+W,-c-.02],t:[1,0,0],n:[0,0,1]}));Np(C,1,.13,1,.7),s.add(new Ot(C,J))}{let U=new pe,N=(D,k,V,J,C,F,W=.62)=>{let A=new Ft().makeRotationFromEuler(new Ie(...F)),H=[],P=new G(0,1,0).applyMatrix4(A);for(let O=0;O<=9;O++){let Y=O/9-.5,$=O===0||O===9?.02:O===1||O===8?.93:1+.02*Math.sin(O*2);H.push([D+P.x*C*Y,k+P.y*C*Y,-V+P.z*C*Y,J*$])}Te(U,H,{sides:18,mat:[1,r(),W,.2],lump:.1,seed:r()*9})},B=Ds;N(-2.05,B+.27,3.55,.31,.95,[.2,.5,1.5]),N(-2.75,B+.24,4.35,.3,.8,[1.45,.9,.3]),N(-1.75,B+.16,4.75,.28,.5,[.1,0,.14]);for(let[D,k,V,J]of[[2.02,4.3,1.95,.3],[-2.3,4.95,2.45,.31],[3.25,5.15,2.9,.31]]){let C=B+.2,F=0;for(;C<B+V;){let W=Math.min(.5+r()*.24,B+V-C+.01),A=C+W>=B+V-.05,H=(r()-.5)*.03,P=(r()-.5)*.03,O=[];for(let Y=0;Y<=9;Y++){let $=Y/9;O.push([D+H+(A?.05*$*$:0),C+W*$,-k+P,J*(Y===0||Y===9?.92:Y===1||Y===8?.985:1)*(A&&$>.45?1-.75*($-.45)*(.7+.5*r()):1)])}A&&O.push([D+H+.02,C+W-.02,-k+P,.03]),Te(U,O,{sides:22,mat:[1,r(),.46+.1*r(),.15],lump:.07,seed:D*9+F}),C+=W-.004,F++}ee(U,r,{size:[.82,.3,.82],at:[D,B+.06,-k],bevel:.03,seg:[3,2,3],chip:.8,chipSize:.1,mat:[1,.5,.62,.3]})}N(2.9,B+.2,3.2,.29,.7,[1.5,.4,.2]),ee(U,r,{size:[.7,.26,.5],at:[1.55,B+.05,-3.55],bevel:.03,seg:[3,2,3],chip:.8,mat:[1,.5,.7,.3]});for(let D=0;D<46;D++){let k=(r()<.5?-1:1)*(1+Math.pow(r(),.8)*3.4),V=.04+r()*r()*.26;Hs(U,r,{size:[V*(1+r()),V*(.6+r()*.5),V*(1+r()*.7)],at:[k,B+V*.2,-(2.6+r()*3.1)],detail:V>.12?3:2,mat:[.9,r(),.6+r()*.25,.25]})}s.add(new Ot(U.build(),o))}let u=Yo("out",t.bark,t.barkN,{scale:.9,tint:[1.35,1.25,1.15]});{let U=new pe,N=(B,D,k,V,J)=>{let C=[],W=B,A=4.9+r()*.6;for(let H=0;H<=34;H++){let P=H/34,O=A+(Ds+.03-A)*Math.min(1,P*1.16);W+=ae(H*.24,k*3.1,1.7)*V;let Y=a+.16+D;O<l+.25&&Math.abs(W)<Y&&(W+=(Math.sign(W||1)*Y-W)*.55);let $=D*(1.15-.62*P)*(1+.12*ae(H*.5,k,4)),et=-c+.05+$*.45+(O>l-.15&&O<l+.55?.07:0)+.06*ae(H*.33,k*2,9);if(P>.8){let ot=(P-.8)/.2;et+=ot*ot*J}C.push([W,O+(P>.86?$*.3:0),et,$])}Te(U,C,{sides:9,mat:[1,.55+r()*.4,.36+r()*.2,.1],lump:.35,seed:k*7})};[[1.35,.15,1.1,.1,.5],[1.72,.19,2.3,.13,.9],[2.2,.13,3.7,.12,.7],[1.05,.085,4.4,.15,.35],[.5,.06,5.2,.19,.3],[2.65,.1,6.1,.15,.8],[-1.5,.11,7.3,.12,.6],[-2.05,.08,8.9,.14,.5],[-.3,.045,9.4,.2,.2],[-1.15,.05,10.6,.16,.3],[3.1,.15,11.8,.1,1],[-2.9,.12,12.7,.12,.7],[.9,.035,13.5,.22,.2],[1.9,.045,14.1,.2,.4],[-1.8,.035,15.3,.22,.3]].forEach(B=>N(...B));for(let B=0;B<11;B++){let D=1.2+B*.42+r()*.3,k=(r()-.5)*.9,V=18,J=.018+r()*.032,C=[];for(let F=0;F<=V;F++){let W=F/V-.5,A=W*7,H=D+W*7*Math.sin(k)+ae(F*.3,B,2)*.5;C.push([A,ki(A,H)-J*.25+.05*Math.max(0,ae(F*.4,B,7)),-H,J*(.75+.5*(.5-Math.abs(W)))])}Te(U,C,{sides:7,mat:[.9,.5,.45,.3],lump:.3,seed:B})}for(let[B,D,k]of[[-4.6,7.6,.55],[4.9,6.4,.62],[-6.8,5.2,.45],[6.7,9.5,.7],[-3.7,11,.6],[3.4,12,.5],[-5.4,2.4,.34],[5.2,2.2,.3],[-8.5,10,.7],[8.8,5.5,.55]]){let V=[];for(let J=0;J<=18;J++){let C=J/18,F=Ds-.1+C*11;V.push([B+ae(J*.2,B,1)*.5,F,-D+ae(J*.2,B,5)*.4,k*(.72+.9*Math.exp(-C*16)+.05*Math.sin(J))])}Te(U,V,{sides:14,mat:[.9,.3+r()*.3,.45,.2],lump:.45,seed:B*3})}s.add(new Ot(U.build(),u))}{let B=new pe,D=[],k=[],V=[],J=[];for(let C=0;C<=80;C++)for(let F=0;F<=96;F++){let W=(F/96-.5)*22,A=-3+C/80*17,H=ki(W,A),P=.05,O=(ki(W+P,A)-ki(W-P,A))/(2*P),Y=(ki(W,A+P)-ki(W,A-P))/(2*P),$=Math.hypot(O,1,Y);D.push(W,H,-A),k.push(-O/$,1/$,Y/$),V.push(1,.4+.3*ae(W,A,2),.28+.3*Math.min(1,Math.abs(W)/3),.35)}for(let C=0;C<80;C++)for(let F=0;F<96;F++){let W=C*97+F,A=W+96+1;J.push(W,W+1,A+1,W,A+1,A)}B.push(D,k,V,J),s.add(new Ot(B.build(),Yo("out",t.ground,t.groundN,{scale:.62,bump:1.6,tint:[1.15,1.12,1.1]})))}let f=Xo("out",{brush:!0,wet:.8,sway:1.1}),h=Xo("out",{wet:.55}),d=[0,1,2].map(U=>ks(ie(50+U),{hang:[.55,.8,1.05][U],size:[.64,.58,.68][U],ang:52})),p=[0,1].map(U=>Cp(ie(60+U))),v=[0,1].map(U=>_c(ie(70+U))),m=[0,1].map(U=>Pp(ie(80+U))),g=[[],[],[]],_=[[],[],[]],T=[[],[]],M=[[],[]],w=[[],[]],S=(U,N,B,D,k,V=1,J=null)=>{let C=ki(U,N)-.03,F=r()*6.28;for(let W=0;W<D;W++){let A=J!==null?J+(W/(D-1||1)-.5)*2.6+(r()-.5)*.4:F+W*2.4;k[Math.floor(r()*3)].push({p:[U+Math.sin(A)*.04,C,-N+Math.cos(A)*.04],ry:A,rx:.1+r()*.3,rz:(r()-.5)*.25,s:B*(.72+r()*.42),c:Hi(r,V)})}};for(let[U,N,B,D]of[[-.55,.85,1.16,4],[1.72,.7,1.2,4],[-.8,1.85,1.22,4],[1.52,1.85,1.1,4],[-1.12,2.9,1.15,4],[1.25,3,1.08,4],[-1.35,3.95,.95,4],[1.45,4.15,.88,4],[-.05,.55,.6,3],[1.15,.5,.58,3]])S(U,N,B,D,_,.95,U<Hh(N)?1.3:-1.3);for(let U=0;U<46;U++){let N=U%2?1:-1,B=.6+r()*7.5,D=1.9+r()*3.9+(B>5.6?1.6:0);S(N*D,B,.7+r()*.8,4+Math.floor(r()*3),g,.9)}for(let[U,N,B,D]of[[-3.1,1.7,1.45,1.5],[3.6,1.9,1.5,1.5],[-3.9,3.8,1.6,1.3],[4.1,4.3,1.6,1.3],[-5.4,5.6,1.9,1.2],[5.6,7.4,2,1.2],[-2.6,-.3,1.3,1.9],[3.1,.1,1.3,1.9],[-5.6,8.6,2.2,1.2],[5.9,9.4,2.2,1.2]]){let V=Math.sign(U)*Math.PI/2;for(let J=0;J<7;J++)T[J%2].push({p:[U,ki(U,N),-N],ry:V+(J/6-.5)*2*D+(r()-.5)*.3,rx:-.05+r()*.35,rz:(r()-.5)*.3,s:B*(.75+r()*.4),c:Hi(r,.95)})}for(let U=0;U<62;U++){let N=r()<.5?-1:1,B=.9+r()*5.2,D=Hh(B)+N*(.62+Math.pow(r(),.8)*3),k=ki(D,B),V=5,J=r()*6,C=.38+r()*.5;if(!(Math.abs(D)<1.9&&B>5))for(let F=0;F<V;F++)M[F%2].push({p:[D,k,-B],ry:J+F*1.3,rx:.15+r()*.5,s:C*(.8+r()*.4),c:Hi(r,.9)})}for(let[U,N,B,D,k,V,J]of[[-3,3,2.4,1.1,1.35,1.1,0],[3.3,3.2,2.7,-1.2,1.3,1.15,1],[-2.6,3.9,4,.9,1.5,1,1],[2.9,4,4.4,-.9,1.5,1.05,0],[-4,3.6,5.2,1.2,1.2,1.3,0],[4.1,3.7,5.4,-1,1.25,1.3,1]])w[J].push({p:[U,N,-B],ry:D,rx:k,s:V,c:Hi(r,.85)});for(let U=0;U<26;U++){let N=U%2?1:-1,B=3.2+r()*5,D=1.4+r()*3.6,k=4+r()*8;w[U%2].push({p:[N*(k>5.6?Math.max(B,5.2):B),D,-k],ry:r()*6.28,rx:.2+r()*.9,s:1.1+r()*.7,c:Hi(r,.8)})}g.forEach((U,N)=>s.add(Cn(d[N],h,U))),_.forEach((U,N)=>U.length&&s.add(Cn(d[N],f,U))),T.forEach((U,N)=>s.add(Cn(p[N],h,U))),M.forEach((U,N)=>s.add(Cn(v[N],h,U))),w.forEach((U,N)=>s.add(Cn(m[N],h,U)));{let U=new pe,N=[],B=ks(ie(5),{noStem:!0,size:1,hang:1.1,ang:14,rings:2}),D=(C,F,W,A,H,P=.008)=>{let O=[];for(let $=0;$<=16;$++){let et=$/16;O.push([C+ae($*.22,H,1)*.22*et,W+(A-W)*et,-F+ae($*.22,H,6)*.22*et,P*(1.1-.5*et)])}Te(U,O,{sides:5,mat:[.8,.3,.5,.2],lump:.3,seed:H}),N.push(...kr(O,r,{s:.085,step:.05}))};for(let[C,F,W,A]of[[-.35,1.15,3.2,1.62],[1.15,1.45,3.2,1.42],[-.75,2.2,3.4,1.55],[.75,2.6,3.4,1.78],[-.55,3.3,3.7,1.9],[.95,3.7,3.7,1.7],[-1.5,2.8,3.8,1.2],[1.9,3.3,3.9,1.3]])D(C,F,W,A,C*9+F);for(let[C,F,W]of[[-2.45,3,.7],[-1.28,5,.9],[-.62,2,1.95],[.55,3,1.85],[1.22,5,.7],[2.35,4,.5]])for(let A=0;A<F;A++)D(C+(r()-.5)*.34,c-.16-r()*.16,4.6-r()*1.3,W+Math.pow(r(),1.5)*1.3,C*7+A*3.3,.006+r()*.004);s.add(new Ot(U.build(),u)),s.add(Cn(B,h,N));let k=new pe,V=[];for(let[C,F]of[[-.84,.35],[-.74,1.15],[-.66,.75],[-.5,1.55],[-.22,1.98],[.1,2.06],[.44,1.7],[.6,.95],[.72,.55],[.8,1.35],[.88,.25]]){let W=C*11,A=[],H=18,P=c+.3+(r()-.5)*.35;for(let O=0;O<=H;O++){let Y=O/H;A.push([C+ae(O*.22,W*3.3,1)*.12*Y,l+.02+(F-l)*Y,-P+ae(O*.22,W*3.3,6)*.12*Y,.0065*(1.1-.5*Y)])}Te(k,A,{sides:5,mat:[.8,.3,.5,.2],lump:.3,seed:W}),V.push(...kr(A,r,{s:.1,step:.046}))}let J=Yo("out",t.bark,t.barkN,{scale:.9,tint:[1.35,1.25,1.15],brush:!0});s.add(new Ot(k.build(),J)),s.add(Cn(B,f,V))}{let U=[0,1].map(B=>ks(ie(90+B),{noStem:!0,size:1,hang:0,ang:64,rings:7,droop:.9})),N=[[],[]];for(let[B,D,k,V,J,C,F,W]of[[0,-1,-.02,.52,.62,.62,.5,.35],[0,1,.3,.66,.7,.6,-2.3,-.3],[.55,-1,.34,.5,.34,.55,2.2,.25],[.9,1,-.26,.48,.3,.58,-.7,.3],[1.5,-1,-.24,.46,.3,.6,.9,.2],[1.95,1,.24,.46,.3,.56,-2,.1],[2.5,-1,.2,.48,.28,.54,1.9,-.2],[3,1,-.2,.5,.26,.52,-.9,.2],[3.45,-1,-.16,.56,.24,.48,1,.3]])Os(B,yc),N[D>0?1:0].push({p:[yc.x+D*V,yc.y+k,-(yc.s+J)],rx:-Math.PI/2+W,ry:D*.45,rz:F,s:C,c:[r()*.6,.62+r()*.25,r()*.3]});N.forEach((B,D)=>{let k=Cn(U[D],f,B);k.userData.ro=-6,k.userData.noShadow=!0,k.frustumCulled=!1,s.add(k)})}s.children.forEach((U,N)=>{U.renderOrder=U.userData.ro??-2});let x=2048,E=new je(x,x,{depthBuffer:!0});E.depthTexture=new An(x,x,mn),E.depthTexture.compareFunction=Co,E.depthTexture.minFilter=E.depthTexture.magFilter=Ce;let I=new gr(-7.5,7.5,7.5,-7.5,.5,30),R=new G(0,1.2,-3.6);return I.position.copy(R).addScaledVector(Pt.uSun.value,15),I.lookAt(R),I.updateMatrixWorld(!0),I.matrixWorldInverse.copy(I.matrixWorld).invert(),Pt.uSunMat.value.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),Pt.uSunMap.value=E.depthTexture,{group:s,bakeShadow:()=>{let U=new Pi,N=s.parent,B=s.visible;U.add(s),s.visible=!0,s.children.forEach(D=>{D.userData.noShadow&&(D.visible=!1)}),U.overrideMaterial=new fr({colorWrite:!1,side:xe}),i.setRenderTarget(E),i.clear(),i.render(U,I),i.setRenderTarget(null),U.overrideMaterial.dispose(),s.children.forEach(D=>{D.userData.noShadow&&(D.visible=!0)}),s.visible=B,N&&N.add(s)},update(U){s.visible=U<5.3}}}var yc={},Ip=i=>new It().set(Math.cos(i),-Math.sin(i),0,Math.sin(i),Math.cos(i),0,0,0,1);function Np(i,t,e,n,s){let r=i.attributes.uv;for(let o=0;o<r.count;o++)r.setXY(o,r.getX(o)*t+e,r.getY(o)*n+s)}var Mc=[[-3,.8],[0,.62],[1.1,.5],[2.28,.28],[3.58,.08],[5,0],[12,0]];function Hh(i){for(let t=1;t<Mc.length;t++)if(i<=Mc[t][0]){let e=Mc[t-1],n=Mc[t];return e[1]+(n[1]-e[1])*(i-e[0])/(n[0]-e[0])}return 0}function ki(i,t){let e=Math.abs(i-Hh(t)),n=Math.min(1,Math.max(0,(e-.6)/2.2));return Ds+.05*ae(i*.9,t*.9,3)+.022*ae(i*2.7,t*2.7,8)+n*n*.2+(t>5.6?-.15:0)}function Up(){let t=Math.round(2337.9823008849553),e=3072/5.65,[n,s]=zi(3072,t),r=ie(12),o={ray:"#d9a02c",ray2:"#b8431f",ring:"#e7b43c",band:"#1f6f6b",bead:"#f3e2b4",sign:"#efd9a0",sign2:"#b8431f",face:"#e9b53e",brow:"#8a3316",eye:"#f6ecd2",pupil:"#2a140c",cheek:"#c6512a",nose:"#dca02f",lip:"#b23c1e",gem:"#1f8a80",skin:"#a5502b",skin2:"#8a3f22",cloth:"#efe2bd",cloth2:"#1f6f6b",gold:"#e0a932",plume1:"#1d7d6c",plume2:"#c04a24",plume3:"#e3b244",wood:"#5b3018",snake:"#2c7a63",snake2:"#e0b040"},a=s.createLinearGradient(0,0,0,t);a.addColorStop(0,"#24504f"),a.addColorStop(.3,"#3b6a62"),a.addColorStop(.46,"#c9ae78"),a.addColorStop(.8,"#d8bd86"),a.addColorStop(.81,"#8c3a1e"),a.addColorStop(1,"#6d2a16"),s.fillStyle=a,s.fillRect(0,0,3072,t);let l=new Ho(s,s,o,"#2a130b",.0125),c=(h,d,p,v,m=1,g=0)=>l.at(h*e,t-d*e,p*e,m,v,g);s.fillStyle="rgba(247,228,170,.55)",s.beginPath(),s.moveTo(2.3*e,0),s.lineTo(3.35*e,0),s.lineTo(4.1*e,t-.86*e),s.lineTo(1.55*e,t-.86*e),s.fill(),s.fillStyle="rgba(250,236,190,.45)",s.beginPath(),s.moveTo(2.55*e,0),s.lineTo(3.1*e,0),s.lineTo(3.55*e,t-.86*e),s.lineTo(2.1*e,t-.86*e),s.fill();for(let h=0;h<46;h++){let d=r()*5.65,p=2.9+r()*1.2;d>1.9&&d<3.75||c(d,p,.035+r()*.03,()=>l.shape(Me([[0,1],[.25,.25],[1,0],[.25,-.25],[0,-1],[-.25,-.25],[-1,0],[-.25,.25]]),"bead",0))}c(1.05,3.02,.46,()=>ko(l),1,-.12),c(4.62,3.06,.46,()=>ko(l),-1,.12);for(let h=0;h<3;h++)c(2.825,.86+h*.13,1,()=>l.shape(Me([[-.62+h*.15,0],[.62-h*.15,0],[.62-h*.15,.125],[-.62+h*.15,.125]]),["gold","cloth","sign2"][h],.011));l.lw=.014,c(2.825,1.98,.74,()=>Ur(l,{rays:16,seed:5})),l.lw=.0125;let u=["bowl","disc","staff"];for(let h=0;h<3;h++)c(1.72-h*.66,.86,1.28-h*.05,()=>ss(l,{offer:u[h],seed:h+2,plumes:6+h})),c(3.93+h*.66,.86,1.28-h*.05,()=>ss(l,{offer:u[(h+1)%3],seed:h+7,plumes:7-h%2}),-1);for(let h=0;h<24;h++)c(.12+h*.236,.66,.2,()=>l.shape(Qt([[-.55,-.1],[-.3,.35],[.1,.3],[.2,0],[0,-.12],[.3,-.25],[.55,-.1],[.3,-.42],[-.3,-.42]]),h%2?"cloth2":"gem",.05));for(let h=0;h<20;h++)c(.15+h*.282,.33,.235,()=>Si(l,r));s.fillStyle="#7a2f18",s.fillRect(0,0,3072,.34*e);for(let h=0;h<20;h++)c(.15+h*.282,4.13,.235,()=>Si(l,r));for(let h of[.5,.83,3.94])s.fillStyle="#e3b244",s.fillRect(0,t-h*e-.018*e,3072,.03*e),s.fillStyle="#2a130b",s.fillRect(0,t-h*e+.012*e,3072,.008*e);s.globalAlpha=.05;for(let h=0;h<900;h++){s.strokeStyle=r()<.5?"#fff":"#201008",s.lineWidth=4+r()*22;let d=r()*3072,p=r()*t,v=r()*6.28,m=40+r()*180;s.beginPath(),s.moveTo(d,p),s.quadraticCurveTo(d+Math.cos(v)*m*.5+15,p+Math.sin(v)*m*.5,d+Math.cos(v)*m,p+Math.sin(v)*m),s.stroke()}s.globalAlpha=1;let f=new bs(n);return f.colorSpace=Qe,f.anisotropy=8,f.generateMipmaps=!0,f.minFilter=tn,f}var bi=Math.PI*2,Fp=-vi,kn=Cr,Vi=16*ye,Zo=11*ye,Ve=zs.R,Sc={value:null},r1=`
uniform samplerCube uEnv; uniform float uEnvK, uGlow;
float ggx(vec3 N, vec3 V, vec3 Ld, float r){ vec3 H=normalize(Ld+V); float nl=sat(dot(N,Ld)), nh=sat(dot(N,H)), nv=abs(dot(N,V))+.06, a=r*r, a2=a*a, d=nh*nh*(a2-1.)+1., k=a*.5; return a2/(PI*d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k))*nl; }
// worn gold: a tight polished lobe over a broad, scratched one
vec3 metal(vec3 P, vec3 N, vec3 V, vec3 F0, float r, float ao){
  float nv=sat(dot(N,V)), so=mix(ao*ao,1.,.10); vec3 F=F0+(vec3(1.,.93,.78)-F0)*pow(1.-nv,5.)*.7, Rf=reflect(-V,N);
  vec3 c=(textureLod(uEnv,Rf,1.+r*7.5).rgb*.80+textureLod(uEnv,normalize(mix(Rf,N,.35)),5.2).rgb*.42)*F*uEnvK*so;
  for(int i=0;i<uCnt;i++){ vec3 d=uTL[i].xyz-P; float d2=dot(d,d); vec3 Ld=d*inversesqrt(d2); c+=uTCol*(uTL[i].w*.72/(d2+.15))*F0*(min(ggx(N,V,Ld,r),9.)+.45*ggx(N,V,Ld,.62))*so; }
  float m=shaftMask(P,1.5)*altarShadow(P); c+=uShC*m*F0*(min(ggx(N,V,-uShD,r),18.)+.50*ggx(N,V,-uShD,.60))*so;
  return c; }
vec3 stoneGem(vec3 P, vec3 N, vec3 V, vec3 body, float r, float ao, float clear){                     // turquoise, jade, garnet
  float nv=sat(dot(N,V)), fr=.05+.95*pow(1.-nv,5.); vec3 c=vec3(0.), sp=vec3(0.);
  for(int i=0;i<uCnt;i++){ vec3 d=uTL[i].xyz-P; float d2=dot(d,d); vec3 Ld=d*inversesqrt(d2); vec3 l=uTCol*(uTL[i].w/(d2+.15)); c+=l*body*(sat(dot(N,Ld))*.34+clear*pow(sat(dot(-N,Ld)*.6+.4),3.)*.55); sp+=l*min(ggx(N,V,Ld,r),30.)*.05; }
  float m=shaftMask(P,1.5)*altarShadow(P); c+=uShC*m*body*(sat(dot(N,-uShD))*.32+clear*pow(sat(dot(-N,-uShD)*.6+.4),2.)*.6); sp+=uShC*m*min(ggx(N,V,-uShD,r),30.)*.05;
  c+=body*textureLod(uEnv,N,5.).rgb*.5*uEnvK+body*clear*textureLod(uEnv,refract(-V,N,.66),2.5).rgb*1.2*uEnvK; return (c+sp+textureLod(uEnv,reflect(-V,N),1.+r*6.).rgb*fr*uEnvK)*mix(ao,1.,.2); }
const vec3 AU=vec3(1.0,.665,.215), AU2=vec3(.93,.50,.120);
`,Bp=()=>({...Xe("uT","uCam","uNoise","uTCol","uShP","uShD","uShC","uShX","uShY","uShR","uShMask","uPool","uGlow","uHallC"),uTL:Pt.uTB,uCnt:Pt.uNB,uEnv:Sc,uEnvK:{value:1}}),zp=De+rs+dc+Or+r1;function bc(i={}){return new ge({glslVersion:Le,uniforms:Bp(),defines:{COIN:+!!i.coin},side:i.side??Mn,vertexShader:`in vec4 aMat; out vec3 vW,vN,vO; out vec4 vA; out vec2 vC; flat out mat3 vM;
      void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vO=position; vC=position.xz; mat3 m=mat3(modelMatrix);
        #ifdef USE_INSTANCING
        p=instanceMatrix*p; m=m*mat3(instanceMatrix); vO+=instanceMatrix[3].xyz*7.;
        #endif
        vec4 w=modelMatrix*p; vW=w.xyz; vM=m; vN=m*n; vA=aMat; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:zp+`in vec3 vW,vN,vO; in vec4 vA; in vec2 vC; flat in mat3 vM; out vec4 o0;
      #if COIN
      float coinH(vec2 p){ p/=.0235; float r=length(p), a=atan(p.y,p.x); float h=.5*exp(-pow((r-.90)/.055,2.))+.35*exp(-pow((r-.76)/.018,2.)); h+=.55*smoothstep(.34,.30,r)+.5*smoothstep(.70,.40,r)*step(.36,r)*smoothstep(.10,.34,cos(a*12.)*(1.1-r));
        vec2 e=vec2(abs(p.x)-.11,p.y-.06); h-=.45*smoothstep(.055,.035,length(e)); h-=.4*smoothstep(.03,.01,abs(p.y+.12+p.x*p.x*-1.2))*step(abs(p.x),.14); return h; }
      #endif
      void main(){ vec3 N=normalize(vN), V=normalize(uCam-vW); float n=texture(uNoise,vO.xy*3.+vO.z*2.3).r, n2=texture(uNoise,vO.zy*17.+vO.x*9.).g, n3=texture(uNoise,vO.xz*41.).r;
        #if COIN
        { vec3 a=normalize(vM[1]); float fc=abs(dot(N,a)); if(fc>.9){ float e=.00035; vec2 g=vec2(coinH(vC+vec2(e,0.))-coinH(vC-vec2(e,0.)),coinH(vC+vec2(0.,e))-coinH(vC-vec2(0.,e)))/(2.*e)*.00085; N=normalize(N-vM[0]*g.x-vM[2]*g.y); } }
        #endif
        N=normalize(N+(vec3(n,n2,n3)-.5)*.16);
        float k=vA.y, r=vA.z+(n2-.5)*.14+(n-.5)*.10; vec3 c;
        if(k<.5){ float old=smoothstep(.45,.8,n*.6+(1.-vA.x)*.7); c=metal(vW,N,V,mix(mix(AU,AU2,vA.w),vec3(.42,.20,.07),old*.6),clamp(r,.16,.7),vA.x); }
        else if(k<1.5) c=stoneGem(vW,N,V,mix(vec3(.010,.230,.215),vec3(.020,.330,.260),n2)*mix(.6,1.1,n),.26,vA.x,.10);
        else if(k<2.5){ float rim=pow(sat(dot(N,V)),1.5); c=stoneGem(vW,N,V,mix(vec3(.060,.0015,.004),vec3(.34,.008,.012),rim),.09,vA.x,.75); }
        else if(k<3.5) c=metal(vW,N,V,mix(vec3(.105,.062,.036),vec3(.030,.036,.028),smoothstep(.40,.65,n2)),clamp(r+.2,.3,.8),vA.x);
        else c=stoneGem(vW,N,V,mix(vec3(.030,.200,.070),vec3(.070,.300,.120),n2),.20,vA.x,.35);
        o0=vec4(hdr(c),1.); }`})}function o1(i){return new ge({glslVersion:Le,side:xe,uniforms:{...Bp(),uRel:{value:i.tex},uHmax:{value:i.hmax}},vertexShader:`in vec3 aT,aNb; uniform sampler2D uRel; uniform float uHmax; out vec3 vW,vT,vB,vNb; out vec2 vUV; void main(){ vUV=uv; float h=textureLod(uRel,uv/${zs.size[0].toFixed(3)},0.).b*uHmax; mat3 m=mat3(modelMatrix); vT=m*vec3(1.,0.,0.); vB=m*vec3(0.,1.,0.); vNb=m*vec3(0.,0.,1.); vec4 w=modelMatrix*vec4(position+vec3(0.,0.,h),1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:zp+`in vec3 vW,vT,vB,vNb; in vec2 vUV; out vec4 o0; uniform sampler2D uRel; uniform float uHmax;
      void main(){ vec2 q=(vUV-.17)/.235; float r=length(q); if(r>.704) discard; vec4 H=texture(uRel,vUV/.34); vec2 n2=H.xy*2.-1.; float n=texture(uNoise,vUV*5.).r, m=texture(uNoise,vUV*21.).g, s=texture(uNoise,vUV*vec2(90.,13.)).r, s2=texture(uNoise,vUV.yx*vec2(74.,17.)+.3).g;
        n2+=(vec2(m,texture(uNoise,vUV*21.+.5).r)-.5)*.10+(vec2(s,s2)-.5)*.035; vec3 N=normalize(vT*n2.x+vB*n2.y+vNb*sqrt(max(.03,1.-dot(n2,n2)))), V=normalize(uCam-vW); float ao=sat(H.a*1.28);
        float h=H.b*uHmax, band=smoothstep(.470,.474,r)*(1.-smoothstep(.632,.636,r)), tile=band*(1.-smoothstep(.0060,.0072,h));
        vec2 f=q/.432; vec2 e=vec2(abs(f.x)-.385,f.y-.055); float al=1.-pow(abs(e.x)/.240,2.), ins=min(.100*al-e.y,e.y+.080*al), ir=length(e-vec2(-.010,.016));
        float crev=1.-smoothstep(.30,.82,ao); vec3 F0=mix(mix(AU,AU2,smoothstep(.35,.75,n)*.55),vec3(.26,.115,.035),crev*.85);
        float rg=mix(.24,.40,smoothstep(.3,.8,n*.5+m*.5))+crev*.25;
        vec3 c=metal(vW,N,V,F0,rg,ao);
        if(tile>.01){ vec2 w=vec2(n-.5,m-.5)*.012; float rr=(r+w.x-.474)/.156*6., row=floor(rr), cnt=92.+row*7., aa=(atan(q.y+w.y,q.x)/6.28318+.5)*cnt+row*.37, col=floor(aa); vec2 f2=vec2(fract(aa),fract(rr)); float e=min(min(f2.x,1.-f2.x),min(f2.y,1.-f2.y)), h1=fract(sin(col*12.9+row*78.2)*43758.5), h2=fract(sin(col*39.3+row*11.1)*24634.6);
          vec3 tb=mix(vec3(.006,.105,.125),vec3(.022,.300,.245),h1); tb=mix(tb,vec3(.010,.055,.110),step(.90,h2)); tb=mix(tb,vec3(.10,.24,.16),step(h2,.07)); vec3 tn=normalize(mix(N,vNb,.5)+(vT*(h1-.5)+vB*(h2-.5))*.16); vec3 t=stoneGem(vW,tn,V,tb*mix(.7,1.1,m),.20,ao,.06); t=mix(vec3(.10,.065,.030)*lum(t),t,smoothstep(.02,.11,e)); c=mix(c,t,tile); }
        if(ins>0.){ vec3 Ng=normalize(mix(N,normalize(vNb+vT*(f.x>0.?1.:-1.)*e.x*1.8+vB*e.y*2.4),.75)); vec3 shell=stoneGem(vW,Ng,V,vec3(.40,.31,.20),.20,ao,.05), obs=stoneGem(vW,Ng,V,mix(vec3(.006,.045,.040),vec3(.0015),smoothstep(.088,.076,ir)),.07,ao,.0); c=mix(c,mix(obs,shell,smoothstep(.104,.112,ir)),smoothstep(.004,.014,ins)); }
        float dust=smoothstep(.45,.95,N.y)*smoothstep(.35,.75,n*.6+m*.4)*.30; c=mix(c,vec3(.20,.15,.10)*lum(c)*1.6,dust);
        o0=vec4(hdr(c),1.); }`})}function Vr(i,t,e,n,s,r=0){let o=[],a=[],l=[],c=new G,u=t.length;for(let h=0;h<u;h++)for(let d=0;d<e;d++){let p=d/e*bi,v=t[h][0]*(1+r*Math.cos(p*12)*(t[h][3]??0));c.set(Math.cos(p)*v,t[h][1],Math.sin(p)*v).applyMatrix4(n),o.push(c.x,c.y,c.z),a.push(...t[h][2]||s)}for(let h=0;h<u-1;h++)for(let d=0;d<e;d++){let p=h*e+d,v=h*e+(d+1)%e;l.push(p,p+e,v+e,p,v+e,v)}let f=new Float32Array(o.length);ni(o,l,f),i.push(o,f,a,l)}function Vs(i,t,e,n,s=null,r=10){let o=[],a=[],l=[],c=[],u=new G,f=r>>1,h=Array.isArray(e)?e:[e,e,e];for(let d=0;d<=f;d++)for(let p=0;p<=r;p++){let v=p/r*bi,m=d/f*Math.PI,g=Math.sin(m)*Math.cos(v),_=Math.cos(m),T=Math.sin(m)*Math.sin(v);u.set(t[0]+g*h[0],t[1]+_*h[1],t[2]+T*h[2]),s&&u.applyMatrix4(s),o.push(u.x,u.y,u.z),u.set(g/h[0],_/h[1],T/h[2]).normalize(),s&&u.transformDirection(s),a.push(u.x,u.y,u.z),l.push(...n)}for(let d=0;d<f;d++)for(let p=0;p<r;p++){let v=d*(r+1)+p,m=v+r+1;c.push(v,v+1,m+1,v,m+1,m)}i.push(o,a,l,c)}function kh(i,t,e,n,s,r=40,o=null,a=1){let l=[],c=[],u=[],f=[],h=new G,d=8;for(let p=0;p<=r;p++){let v=p/r*bi,m=Math.cos(v),g=Math.sin(v);for(let _=0;_<=d;_++){let T=_/d*bi;h.set(t[0]+m*(e+n*Math.cos(T)),t[1]+g*(e*a+n*Math.cos(T)),t[2]+n*Math.sin(T)),o&&h.applyMatrix4(o),l.push(h.x,h.y,h.z),h.set(m*Math.cos(T),g*Math.cos(T),Math.sin(T)),o&&h.transformDirection(o),c.push(h.x,h.y,h.z),u.push(...s)}}for(let p=0;p<r;p++)for(let v=0;v<d;v++){let m=p*(d+1)+v,g=m+d+1;f.push(m,g,g+1,m,g+1,m+1)}i.push(l,c,u,f)}function Op(i,t,e,n,s,r,o,a,l){let c=r?14:7,u=Math.cos(t),f=Math.sin(t),h=[];for(let p=0;p<=c;p++){let v=p/c,m=r?s*(1-Math.pow(v,1.6))*(1+.25*Math.sin(v*9))+6e-4:s*(v<.72?1-.18*v/.72:.82*(1-(v-.72)/.28))+5e-4,g=r*Math.sin(v*7.2)*(.35+v*.65),_=e+n*v,T=.006+o*v*v,M=(w,S)=>[u*_-f*w,f*_+u*w,T+S];h.push([M(g-m,0),M(g,a*(1-.55*v)),M(g+m,0),M(g-m,-.0035),M(g+m,-.0035)])}let d=(p,v)=>{let m=[],g=[],_=[];for(let M=0;M<=c;M++)m.push(...h[M][p],...h[M][v]),_.push(...l,...l);for(let M=0;M<c;M++){let w=M*2;g.push(w,w+2,w+3,w,w+3,w+1)}let T=new Float32Array(m.length);ni(m,g,T),i.push(m,T,_,g)};d(0,1),d(1,2),d(2,4),d(3,0),d(4,3)}function Hp(i,t){let e=new ze,n=ie(314),s=yp(i);e.position.set(0,0,Fp);let r=new G(Math.cos(Vi)*Math.cos(Zo),Math.sin(Zo),Math.sin(Vi)*Math.cos(Zo)),o=new G(Math.sin(Vi),0,-Math.cos(Vi)),a=new G().crossVectors(r,o),l=new ze;l.matrixAutoUpdate=!1,l.matrix.makeBasis(o,a,r).setPosition(0,vn,0),e.add(l);let c=Ze(0,.34,.34/150),u=new Ot(Hn(c,c,(C,F)=>({p:[C-.17,F-.17,0],t:[1,0,0],n:[0,0,1]})),o1(s));l.add(u);let f=bc({side:xe}),h=new pe;for(let C=0;C<32;C++){let F=(C+.5)/32*bi;C%2?Op(h,F,Ve*.675,Ve*.275,.0066,.005,.01,.0058,[1,0,.26,.55+.3*n()]):Op(h,F,Ve*.675,Ve*.335,.0118,0,-.006,.0088,[1,0,.22,.25*n()])}for(let C=0;C<52;C++){let F=C/52*bi;Vs(h,[Math.cos(F)*Ve*.67,Math.sin(F)*Ve*.67,.0068],.0054,[.9,C%4===0?1:0,.2,.2],null,10)}let d=.432*Ve;Vs(h,[0,.655*d,.046],[.0105,.0135,.0095],[1,2,.1,0],null,18),kh(h,[0,.655*d,.0445],.0112,.0022,[.95,0,.2,.1],30,null,1.27);for(let C of[-1,1]){Vs(h,[C*.44*Ve,-.03*Ve,.0165],[.0125,.0125,.0085],[1,1,.1,0],null,18),kh(h,[C*.44*Ve,-.03*Ve,.016],.014,.0032,[.95,0,.2,.1],30),kh(h,[C*.44*Ve,-.03*Ve,.013],.0195,.0026,[.9,0,.22,.3],34);for(let F=0;F<4;F++){let W=-.03*Ve-.026-F*.0125;Vs(h,[C*.44*Ve,W,.0185-F*6e-4],F===3?[.005,.0085,.005]:.0048,[1,F%2?4:0,.2,0],null,10)}}Vr(h,[[.02,-.006],[Ve*.69,-.006],[Ve*.705,-.002],[Ve*.705,.005],[Ve*.69,.006]],64,new Ft().makeRotationX(Math.PI/2),[.5,0,.4,.7]),l.add(new Ot(h.build(),f));{let C=new pe,F=new It().set(o.x,0,r.x/Math.cos(Zo),0,1,0,o.z,0,r.z/Math.cos(Zo)),W=(A,H,P)=>[o.x*A+Math.cos(Vi)*P,kn+H,o.z*A+Math.sin(Vi)*P];for(let A of[-.085,.085])ee(C,n,{size:[.05,.12,.155],at:W(A,.06,-.015),rot:F,bevel:.01,seg:[2,3,3],chip:.6,chipSize:.018,rough:.003,mat:[1,.5,.05,.1]});ee(C,n,{size:[.3,.04,.19],at:W(0,.02,-.01),rot:F,bevel:.008,seg:[6,1,3],chip:.7,chipSize:.018,rough:.003,mat:[1,.55,.05,.05]}),e.add(new Ot(C.build(),bn("hall",{off:t,scale:2.4,tint:[.5,.47,.43]})))}let p=96,v=1.2,m=new Float32Array(p*p).fill(kn),g=C=>Math.max(0,Math.min(p-1,Math.round((C/v+.5)*(p-1)))),_=(C,F)=>Math.abs(C)>.57||Math.abs(F)>.57?kn:m[g(F)*p+g(C)],T=(C,F,W,A)=>{let H=v/(p-1);for(let P=g(F-W);P<=g(F+W);P++)for(let O=g(C-W);O<=g(C+W);O++){let Y=(O/(p-1)-.5)*v,$=(P/(p-1)-.5)*v;if(Math.hypot(Y-C,$-F)<=W+H*.3){let et=P*p+O,ot=A(Y-C,$-F);ot>m[et]&&(m[et]=ot)}}},M=new It().set(Math.cos(.3),0,-Math.sin(.3),0,1,0,Math.sin(.3),0,Math.cos(.3));T(0,0,.11,()=>kn+.1),T(o.x*.1,o.z*.1,.06,()=>kn+.1),T(-o.x*.1,-o.z*.1,.06,()=>kn+.1);let w=new pe,S=new Ft,x=new Ie,E=new G,I=(C,F)=>[o.x*C+Math.cos(Vi)*F,o.z*C+Math.sin(Vi)*F],R=(C,F,W,A,H,P=0)=>{let[O,Y]=I(C,F),$=kn;S.makeRotationFromEuler(x.set(A,H,0,"YXZ"));let et=A?.05*W:0;S.setPosition(O,$+et,Y);let ot=[1,P,.24,.3],lt=[.25,P,.45,.7],at=[.9,1,.2,0];Vr(w,[[5e-4,5e-4,lt],[.036,0,ot],[.038,.004,ot],[.03,.01,ot],[.012,.02,ot],[.0085,.034,ot],[.0125,.041,ot],[.0125,.046,ot],[.0085,.053,ot],[.013,.062,ot],[.03,.07,ot,1],[.042,.083,ot,1],[.047,.099,ot,1],[.0478,.103,at],[.0478,.113,at],[.0482,.116,ot],[.049,.132,ot],[.0515,.138,ot],[.0495,.1385,ot],[.0465,.13,lt],[.044,.098,lt],[.03,.078,lt],[5e-4,.072,lt]].map(pt=>[pt[0]*W,pt[1]*W,pt[2],pt[3]]),48,S,ot,.045),T(O,Y,.055*W,()=>kn+(A?.075:.13)*W)};R(-.235,.085,1.12,0,.3),R(.265,.175,1,1.5,2.3),R(.3,-.13,.9,0,1.2);{let[C,F]=I(.215,.015),W=[1,0,.25,.35],A=[.35,0,.45,.7];S.makeTranslation(C,kn,F),Vr(w,[[5e-4,5e-4,A],[.034,0,W],[.036,.006,W],[.034,.01,W],[.058,.022,W,.6],[.076,.044,W,.6],[.083,.062,W],[.0855,.064,W],[.082,.066,W],[.072,.045,A],[.05,.026,A],[5e-4,.02,A]],56,S,W,.03);for(let H=0;H<44;H++){let P=n()*bi,O=Math.sqrt(n())*.062,Y=.0075+n()*.0055;Vs(w,[C+Math.cos(P)*O,kn+.05+(.062-O)*.42+n()*.007,F+Math.sin(P)*O],[Y*(1+n()*.5),Y,Y],[.95,[4,1,4,2,0][Math.floor(n()*5)],.18,n()],null,12)}T(C,F,.085,()=>kn+.075)}let q=[],U=.0235,N=.0026,B=[[...I(.215,.015),.098],[...I(-.235,.085),.05],[...I(.3,-.13),.045]];for(let C=0;C<330;C++){let F=C<240,W=(n()-.5)*(F?3:5.6),A=F?.135+Math.pow(n(),1.5)*.34:.15+Math.pow(n(),.8)*.34,[H,P]=I(Math.sin(W)*A*1.05,Math.cos(W)*A),O=.88+n()*.22,Y=U*O;if(Math.max(Math.abs(H),Math.abs(P))>.535||B.some($t=>Math.hypot(H-$t[0],P-$t[1])<$t[2]))continue;let $=0,et=0,ot=0,lt=[[0,0]];for(let $t=0;$t<10;$t++)lt.push([Math.cos($t*bi/10)*Y*.92,Math.sin($t*bi/10)*Y*.92]);let at=lt.map($t=>_(H+$t[0],P+$t[1])),pt=at.reduce(($t,le)=>$t+le,0)/at.length;lt.forEach(($t,le)=>{$+=(at[le]-pt)*$t[0],et+=(at[le]-pt)*$t[1],ot+=$t[0]*$t[0]});let yt=$/ot+(n()-.5)*.05,wt=et/ot+(n()-.5)*.05,Bt=Math.hypot(yt,wt);Bt>.62&&(yt*=.62/Bt,wt*=.62/Bt);let ne=-9;lt.forEach(($t,le)=>{ne=Math.max(ne,at[le]-yt*$t[0]-wt*$t[1])}),!(ne>kn+.085)&&(q.push([H,ne+N/2*O,P,yt,wt,O,n()*bi]),T(H,P,Y,($t,le)=>ne+yt*$t+wt*le+N*O))}{let C=new pe,F=[[2e-4,-N/2],[U*.95,-N/2],[U,-N*.28],[U,N*.28],[U*.95,N/2],[2e-4,N/2]],W=[];Vr(C,[[2e-4,-N/2],[U*.955,-N/2]],30,new Ft,[.8,0,.3,.4]),Vr(C,[[U*.955,-N/2],[U,-N*.26],[U,N*.26],[U*.955,N/2]],30,new Ft,[.9,0,.26,.4]),Vr(C,[[U*.955,N/2],[2e-4,N/2]],30,new Ft,[1,0,.27,.35]);let A=new jn(C.build(),bc({coin:!0,side:xe}),q.length),H=new G,P=new G,O=new G;q.forEach(([Y,$,et,ot,lt,at,pt],yt)=>{H.set(-ot,1,-lt).normalize(),P.set(Math.cos(pt),0,Math.sin(pt)),P.addScaledVector(H,-P.dot(H)).normalize(),O.crossVectors(P,H),S.makeBasis(P,H,O).scale(E.set(at,at,at)).setPosition(Y,$,et),A.setMatrixAt(yt,S)}),A.frustumCulled=!1,e.add(A)}{let C=[];for(let W=0;W<=90;W++){let A=W/90,[H,P]=I(-.13-.1*Math.sin(A*5)-.06*A,.17+A*.4);C.push([H,P])}let F=0;for(let W=1;W<C.length;W++){let A=Math.hypot(C[W][0]-C[W-1][0],C[W][1]-C[W-1][1]);if(F+=A,F>.0165){F=0;let[H,P]=C[W],O=.0078,Y=_(H,P)+O;if(Math.max(Math.abs(H),Math.abs(P))>.56)break;Vs(w,[H,Y,P],W%3===0?O*1.15:O,[.95,W%3===0?0:W%2?1:4,.2,.2],null,12)}}}for(let C=0;C<26;C++){let F=(n()-.5)*3.4,W=.17+n()*.3,[A,H]=I(Math.sin(F)*W,Math.cos(F)*W),P=.006+n()*.007;Math.max(Math.abs(A),Math.abs(H))>.53||Vs(w,[A,_(A,H)+P*.8,H],[P*1.3,P*.85,P],[.95,[2,1,4][C%3],.14,0],null,14)}e.add(new Ot(w.build(),f));let D=new ze,k=(C,F,W,A,H,P)=>{let O=new Ot(new Ts(A,H),new ge({glslVersion:Le,side:xe,uniforms:{c:{value:new G(...P)}},vertexShader:"out vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"precision highp float; in vec2 u; out vec4 o; uniform vec3 c; void main(){ vec2 e=smoothstep(1.,.55,abs(u)); o=vec4(c*(.25+.75*e.x*e.y),1.); }"})),Y=Vi+C*ye,$=F*ye;O.position.set(Math.cos(Y)*Math.cos($)*W,vn+Math.sin($)*W,Math.sin(Y)*Math.cos($)*W),O.lookAt(0,vn,0),D.add(O)};k(-38,42,2.4,1.5,.9,[3.4,2.5,1.55]),k(52,18,2.6,.45,2.1,[1.5,1.9,2.3]),k(8,78,2.6,1.6,1.6,[5,5.6,6]),k(-80,5,2.4,.5,1.8,[3,1.45,.55]),k(10,-22,2,1.8,.35,[1.3,.62,.22]),k(95,25,2.5,.4,1.5,[2.2,1.2,.5]),D.visible=!1,e.add(D);let V=new Ns(256,{type:xn,generateMipmaps:!0,minFilter:tn}),J=new ts(.05,40,V);return Sc.value=V.texture,{group:e,sun:l,normal:r,capture(C,F){let W=[];e.children.forEach(A=>{W.push(A.visible),A.visible=A===D}),D.traverse(A=>{A.visible=!0}),Sc.value=null,J.position.set(0,vn,Fp-F),C.add(J),J.updateMatrixWorld(!0),J.update(i,C),C.remove(J),Sc.value=V.texture,e.children.forEach((A,H)=>{A.visible=W[H]}),D.visible=!1},update(C){e.visible=C>11.5,Pt.uGlow.value=.16*Gt(15.6,17,C)*(1+.5*Gt(18.8,19.7,C))}}}var he=ic,_n=-vi,Je=Math.PI*2,Vn=(i,t,e)=>[i*Math.cos(t),e,_n+i*Math.sin(t)],ii=[1.75,0];function kp(i,t){let e=new ze,n={value:new G},s=ie(99),r=bn("hall",{off:n,scale:.62}),o=xp(i),a=ls("hall",o,{off:n,curved:!0,steps:6,tweak:"A.z=.22+.30*smoothstep(1.2,.0,y)+.22*smoothstep(4.6,5.8,y); A.w=max(A.w*.6,.5*smoothstep(.56,.8,nA)*smoothstep(1.5,5.,y));"}),l=Ze(0,Fr.size[0],.16,[1.375,1.46,4.19,4.275]),c=Ze(0,Fr.size[1],.16,[.505,.69,3.9,4.05,4.52,4.72]),u=Ar+.16,f=18*ye;for(let A=1;A<10;A++){let H=(90+36*A)*ye;Math.abs(H-_i)<.01||e.add(new Ot(Hn(l,c,(P,O)=>{let Y=H+f-P/Fr.size[0]*2*f;return{p:[u*Math.cos(Y),he+O,_n+u*Math.sin(Y)],t:[Math.sin(Y),0,-Math.cos(Y)],n:[-Math.cos(Y),0,-Math.sin(Y)]}}),a))}let h=new pe,d=5.9,p={2:3.35,6:1.5,7:4.3},v=(A,H,P,O,Y,$,et,ot={})=>ee(A,s,{size:[et*H-.018,Y-.014,P],at:[$*H,O+Y/2,-P/2],front:!0,bevel:.03,seg:[3,2,1],chip:.5,chipSize:.1,rough:.018,mat:[1,s(),.25,.1],...ot,map:(lt,at,pt)=>{let yt=lt/H,wt=H-pt;return[wt*Math.cos(yt),at,_n+wt*Math.sin(yt)]}});for(let A=0;A<sc;A++){let H=Us(A),[P,,O]=Vn(Rr,H,0),Y=p[A]??d,$=he;for(ee(h,s,{size:[1.36,.34,1.36],at:[P,$+.17,O],rot:Jo(-H),bevel:.04,seg:[3,2,3],chip:.7,chipSize:.14,rough:.02,mat:[1,s(),.42,.2]}),$+=.34;$<he+Y-.05;){let et=Math.min(.72+s()*.3,he+Y-$),ot=[],lt=8,at=.5-.028*($-he)/2,pt=(s()-.5)*.035,yt=(s()-.5)*.035,wt=$+et>=he+Y-.06&&p[A];for(let Bt=0;Bt<=lt;Bt++){let ne=Bt/lt;ot.push([P+pt,$+et*ne,O+yt,at*(Bt===0||Bt===lt?.93:Bt===1||Bt===lt-1?.985:1)*(wt&&ne>.5?1-.34*(ne-.5)*2*(.5+s()):1)])}l1(h,ot,32,[1,s(),.3+.25*Math.max(0,1-($-he)/2),.15*s()],s()*9),$+=et}if(!p[A])ee(h,s,{size:[1.24,.36,1.24],at:[P,Do-.16,O],rot:Jo(-H),bevel:.05,seg:[3,2,3],chip:.5,chipSize:.12,rough:.02,mat:[1,s(),.2,.1]});else for(let et=0;et<3;et++)c1(A===6?new pe:h,s,Vn(Rr-1-et*.75-s()*.3,H+(s()-.5)*.42,he+.36),.44,.7+s()*.3)}{let A=ie(613),H=Vn(6.35,276*ye,0),P=Vn(3.05,303*ye,0),O=P[0]-H[0],Y=P[2]-H[2],$=Math.hypot(O,Y),et=4;for(let ot=0;ot<et;ot++){let lt=1-(ot+.5)/et,at=(A()-.5)*.14,pt=(A()-.5)*.2;u1(h,A,[H[0]+O*lt-Y/$*at,he+.45-.03*ot*A(),H[2]+Y*lt+O/$*at],[O-Y*pt,(A()-.5)*.25,Y+O*pt],.48-.012*ot,$/et-.05)}}for(let A=0;A<20;A++){let H=(A+.5)/20*Je;[2,6,7].some(P=>Math.abs(Vh(H,Us(P)))<.3)||v(h,6.62,.95,Do,.55,H,Je/20)}for(let A=0;A<9;A++){let H=A/9*80*ye,P=(A+1)/9*80*ye,O=1.15+7.3*Math.cos(P),Y=Do+.55+3.25*Math.sin(H),$=3.25*(Math.sin(P)-Math.sin(H))+.02,et=Math.max(9,Math.round(Je*O/1.05)),ot=s();for(let lt=0;lt<et;lt++){let at=(lt+ot)/et*Je,pt=O*Math.cos(at)-ii[0],yt=O*Math.sin(at)-ii[1];Math.hypot(pt,yt)<1.45+.45*s()||v(h,O,7.3*(Math.cos(H)-Math.cos(P))+.75,Y,Math.max($,.16),at,Je/et,{soffit:!0,mat:[1,s(),.18+.35*Math.exp(-Math.hypot(pt,yt)*.6),.25*s()]})}}for(let[A,H,P]of[[2.25,3.2,14],[3.2,4.2,20],[4.2,5.25,26],[5.25,6.35,30],[6.35,7.6,34],[7.6,9.1,38]])for(let O=0;O<P;O++){let Y=(A+H)/2,$=(O+A*7%1)/P*Je,et=Math.exp(-Math.pow(Math.max(0,Y-1.5),2)/6);ee(h,s,{size:[Je*Y/P-.02,H-A-.02,.16],at:[$*Y,Y,he-.08+(s()-.5)*.03],front:!0,bevel:.02,seg:[3,3,1],chip:.5,chipSize:.1,rough:.012,mat:[1,s()*.8,.26+.42*et*s(),Math.max(0,s()*1.3-.45)],map:(ot,lt,at)=>{let pt=ot/Y;return[lt*Math.cos(pt),at,_n+lt*Math.sin(pt)]}})}ee(h,s,{size:[19,19,.1],at:[0,he-.16,_n],rot:cs,seg:[2,2,1],mat:[.16,.1,.2,.5]});for(let[A,H,P]of[[0,1.55,2.26],[1,1.1,1.78],[2,0,1.3]]){let O=A===2?9:15-A*3,Y=A===2?.95:(H+P)/2;for(let $=0;$<O;$++){let et=($+A*.37)/O*Je,ot=A===2?.7:P-H,lt=A===2?.95:Y;ee(h,s,{size:[Je*lt/O-.016,ot,.17],at:[et*lt,A===2?.95:Y,he+.16*A+.075],front:!0,bevel:.026,seg:[4,3,1],chip:.6,chipSize:.09,rough:.012,mat:[1,.4+s()*.5,.34+.2*s(),.15],map:(at,pt,yt)=>{let wt=at/lt;return[pt*Math.cos(wt),yt,_n+pt*Math.sin(wt)]}})}}for(let A=0;A<120;A++){let H=A<70,P=s()*Je,O=H?2.5+s()*3.4:7.6+s()*1,Y=.04+s()*s()*(H?.3:.36);if(H&&Math.abs(Vh(P,24*ye))<.5)continue;let $=Vn(O,P,he+Y*.3);Hs(h,s,{size:[Y*(1+s()),Y*(.6+s()*.5),Y*(1+s()*.7)],at:$,detail:Y>.14?3:2,mat:[.95,s(),.3+s()*.35,.15]})}for(let[A,H,P]of[[4.1,150,.9],[5,262,.7],[3.6,302,.6],[5.6,236,.8],[4.9,118,.7]]){let O=Vn(A,H*ye,he+P*.26);ee(h,s,{size:[P,P*.55,P*.7],at:O,rot:new It().setFromMatrix4(new Ft().makeRotationFromEuler(new Ie(.25*s(),s()*6,.35*s()))),bevel:.05,seg:[3,2,3],chip:.9,chipSize:.16,rough:.03,mat:[1,s(),.5,.15]})}for(let A=0;A<13;A++)ee(h,s,{size:[2.7,.34,.5],at:[(s()-.5)*.04,-.13-A*.2,-(1.15+A*.27)],bevel:.025,seg:[5,1,1],chip:.6,chipSize:.1,rough:.014,mat:[1,s(),.25,.15]});e.add(new Ot(h.build(),r));{let A=new pe;ee(A,s,{size:[1.04,.56,1.04],at:[0,he+.49+.27,_n],rot:Jo(-.3),bevel:.03,seg:[6,4,6],chip:.7,chipSize:.06,rough:.01,mat:[1,.55,.2,.05]}),ee(A,s,{size:[1.16,.115,1.16],at:[0,Cr-.055,_n],rot:Jo(-.3),bevel:.022,seg:[8,2,8],chip:.9,chipSize:.05,rough:.007,mat:[1,.62,-.25,0]}),e.add(new Ot(A.build(),bn("hall",{off:n,scale:1.25,tint:[.62,.6,.57]})))}let m=Up(),g=5.65,_=4.3,T=h1(m,n),M=Ze(0,_,.2),w=Ze(0,g,.2),S=Ar+.02;e.add(new Ot(Hn(w,M,(A,H)=>{let P=_i+f-A/g*2*f;return{p:[S*Math.cos(P),he+.42+H,_n+S*Math.sin(P)],t:[Math.sin(P),0,-Math.cos(P)],n:[-Math.cos(P),0,-Math.sin(P)]}}),T));{let A=new pe;for(let H=0;H<7;H++)v(A,8.62,.5,he-.02,.46,_i-f+(H+.5)/7*2*f,2*f/7,{mat:[1,s(),.25,.1]});for(let H=0;H<7;H++)v(A,8.78,.4,he+.42+_-.02,.5,_i-f+(H+.5)/7*2*f,2*f/7);e.add(new Ot(A.build(),r))}let x=Xo("hall",{wet:.5,sway:.8}),E=Yo("hall",t.bark,t.barkN,{scale:.9,off:n,tint:[1.2,1.15,1.05]});{let A=new pe,H=[],P=ks(ie(5),{noStem:!0,size:1,hang:1.1,ang:14,rings:2});for(let O=0;O<30;O++){let Y=s()*Je,$=1.15+s()*.55,et=ii[0]+$*Math.cos(Y),ot=_n+ii[1]+$*Math.sin(Y),lt=.5+s()*s()*3.4,at=[],pt=14;for(let yt=0;yt<=pt;yt++){let wt=yt/pt;at.push([et+ae(yt*.24,O,1)*.3*wt,6.75-lt*wt,ot+ae(yt*.24,O,7)*.3*wt,.014*(1.1-.7*wt)])}Te(A,at,{sides:5,mat:[.9,.3,.4,.1],lump:.3,seed:O}),H.push(...kr(at,s,{s:.14,step:.085}))}for(let O of[2,7,4,9])for(let Y=0;Y<3;Y++){let $=Us(O),et=p[O]??5.7,ot=[],lt=$+Math.PI+[-1.25,1,1.55][Y],[at,,pt]=Vn(Rr,$,0),yt=at+Math.cos(lt)*.53,wt=pt+Math.sin(lt)*.53;for(let Bt=0;Bt<=20;Bt++){let ne=Bt/20;ot.push([yt+ae(Bt*.3,O+Y,3)*.16,he+et-ne*et*(.55+.3*Y/2),wt+ae(Bt*.3,O+Y,8)*.16,.016*(1.1-.6*ne)])}Te(A,ot,{sides:5,mat:[.9,.3,.4,.1],lump:.3,seed:O+Y}),H.push(...kr(ot,s,{s:.13,step:.1}))}for(let O=0;O<11;O++){let Y=s()*Je,$=[],et=.4+s()*1.2,ot=.026+s()*.03;for(let lt=0;lt<=44;lt++){let at=lt/44,pt=Math.max(0,1-at/.24),yt=Math.max(0,at-.06),wt=yt*yt/(yt+.07),Bt=1.66-.22*pt+6.7*Math.sin(wt*1.72),ne=3.95+3*Math.cos(wt*1.74),$t=ae(lt*.15,O,2);$.push([Bt*Math.cos(Y+$t*.35)+ii[0]*(1-at)+ae(lt*.55,O,9)*.09,ne-.1-et*pt*pt+ae(lt*.5,O,5)*.06,_n+Bt*Math.sin(Y+$t*.35)+ae(lt*.55,O,13)*.09,ot*(1.15-at)*(.2+.8*Math.min(1,at/.24))])}Te(A,$,{sides:6,mat:[.9,.5,.35,.1],lump:.35,seed:O*2})}e.add(new Ot(A.build(),E)),e.add(Cn(P,x,H))}{let A=[0,1].map(Y=>_c(ie(70+Y))),H=ks(ie(51),{hang:.8}),P=[[],[]],O=[];for(let Y=0;Y<24;Y++){let $=s()*Je,et=2.45+s()*2.2,[ot,,lt]=Vn(et,$,0),at=.3+s()*.42,pt=s()*6;if(!(Math.abs(Vh($,24*ye))<.55)){for(let yt=0;yt<6;yt++)P[yt%2].push({p:[ot,he+.02,lt],ry:pt+yt*1.05,rx:.15+s()*.5,s:at*(.8+s()*.4),c:Hi(s,.9)});if(Y%4===0)for(let yt=0;yt<4;yt++)O.push({p:[ot,he,lt],ry:pt+yt*1.6,rx:.2+s()*.3,s:.5+s()*.35,c:Hi(s,.9)})}}P.forEach((Y,$)=>e.add(Cn(A[$],x,Y))),e.add(Cn(H,x,O))}let I=new Ot(new go(16,40),new ge({glslVersion:Le,side:xe,uniforms:{...Xe("uShC","uNoise","uGobo","uT")},vertexShader:"out vec2 vU; void main(){ vU=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`precision highp float; in vec2 vU; out vec4 o0; uniform vec3 uShC; uniform float uT; uniform sampler2D uNoise,uGobo;
      void main(){ vec2 w=vec2(sin(uT*.5),cos(uT*.43))*.04; float n=texture(uNoise,vU*.07).r, r=length(vU); float a=textureLod(uGobo,vU*.17+w*.3+.2,2.3).r, a2=textureLod(uGobo,vU.yx*.31+w*.4+.7,2.6).r, b=textureLod(uGobo,vU.yx*.085+w*.2+.53,2.4).g; float open=clamp(b*.75+(a*.6+a2*.4)*.55+smoothstep(2.4,.3,r+(n-.5)*2.)*.38,0.,1.);
        vec3 leaf=vec3(.020,.040,.014)*(.5+1.5*a2)+vec3(.045,.075,.022)*a*b; o0=vec4(min(uShC*mix(leaf,vec3(.34,.37,.35)*(.72+.5*n),smoothstep(.18,.95,open)),vec3(9.)),1.); }`}));I.rotation.x=Math.PI/2,I.position.set(ii[0],10.2,_n+ii[1]),e.add(I);let R=[];for(let A=0;A<sc;A++)(p[A]??9)>2.9&&R.push(A);let q=new jn(xc(),bn("hall",{off:n,scale:2.2,tint:[.15,.12,.095]}),R.length),U=new Ft,N=Rr-.74,B=he+2.35,D=R.map(A=>Vn(N,Us(A),B));R.forEach((A,H)=>{U.makeRotationY(-Us(A)-Math.PI/2),U.setPosition(D[H][0],B-.02,D[H][2]),q.setMatrixAt(H,U)}),q.frustumCulled=!1,e.add(q);let k=[84,-50].map(A=>Vn(1.98,A*ye,he+1.1));{let A=new pe,H=new pe;for(let[P,O,Y]of k){ee(A,s,{size:[.44,.13,.44],at:[P,he+.225,Y],rot:Jo(.4),bevel:.02,seg:[2,1,2],chip:.6,chipSize:.05,rough:.006,mat:[1,.5,.2,.1]}),Te(A,[[.1,.28],[.135,.285],[.14,.32],[.105,.34],[.1,.36],[.088,.6],[.1,.8],[.125,.82],[.13,.85],[.1,.865]].map(([et,ot])=>[P,he+ot,Y,et]),{sides:20,mat:[1,.55,.12,.1],lump:.05}),a1(H,P,he,Y,[[.05,.865],[.12,.875],[.2,.93],[.245,1.01],[.262,1.06],[.275,1.075],[.262,1.085],[.24,1.06],[.2,1.02],[.02,1]]);for(let et=0;et<20;et++){let ot=s()*6.28,lt=Math.sqrt(s())*.19,at=.035+s()*.03;Hs(A,s,{size:[at*1.3,at,at],at:[P+Math.cos(ot)*lt,he+1.045+(.19-lt)*.18,Y+Math.sin(ot)*lt],detail:1,mat:[.25,0,0,.9]})}}e.add(new Ot(A.build(),bn("hall",{off:n,scale:1.5}))),e.add(new Ot(H.build(),bc({side:xe})))}let V=[];{let A=new pe;for(let H=0;H<7;H++){let P=_i+(H-3)*4.3*ye+(H%2?.006:-.006),[O,,Y]=Vn(8.38,P,0),$=he+.44;Te(A,[[O,$,Y,.045],[O,$+.02,Y,.07],[O,$+.05,Y,.078],[O,$+.062,Y,.06]],{sides:12,mat:[1,.5,0,.2],lump:.06}),V.push([O,$+.075,Y])}e.add(new Ot(A.build(),bn("hall",{off:n,scale:2.5,tint:[.5,.32,.2]})))}let J=R.length,C=new Hr(J+6+7,1.15);e.add(C.mesh),e.add(Sp()),e.add(pc([...R.map((A,H)=>[D[H][0],B+.12,D[H][2],lc(A),1]),...k.map(([A,H,P],O)=>[A,H+.1,P,cc[O],1.5])],14));let F=Hp(i,n);e.add(F.group);let W=new G(-ii[0],he+1-6.4,-ii[1]).normalize();return Pt.uShD.value.copy(W),Pt.uShX.value.set(-W.y,W.x,0).normalize(),Pt.uShY.value.crossVectors(W,Pt.uShX.value),Pt.uShR.value=1.55,{group:e,off:n,treasure:F,flames:C,sky:I,update(A){e.visible=A>10.8;let H=ei(A),P=bh(A)*(e.visible?1:0);e.position.z=-H,n.value.set(0,0,-H),Pt.uHallC.value.set(0,he,_n-H),Pt.uShP.value.set(ii[0],6.4,_n+ii[1]-H),Pt.uShC.value.setRGB(.8,.92,1).multiplyScalar(8.5*P),Pt.uPool.value.set(0,he+1.3,_n-H,2.6*P);let O=0,Y=0,$=Pt.uTB.value,et=(lt,at,pt,yt)=>{yt>.002&&e.visible&&O<Oi&&$[O++].set(lt,at,pt-H,yt)};for(let[lt,[at,pt,yt]]of k.entries()){let wt=Mh(lt,A);for(let Bt=0;Bt<3;Bt++)C.set(Y++,at+[-.09,.085,.01][Bt],pt-.02,yt+[.03,.05,-.08][Bt],lt*5.1+Bt*2.3,wt*[.9,.85,1.05][Bt],[.95,.85,1.22][Bt]);et(at+Math.sin(A*8.3+lt*2)*.05,pt+.34+Math.sin(A*10+lt)*.03,yt+Math.cos(A*7.7+lt)*.05,wt*[2.7,1.5][lt])}R.forEach((lt,at)=>{let[pt,yt,wt]=D[at],Bt=_h(lt,A);C.set(Y++,pt,yt+.055,wt,lt*2.17+.6,Bt),et(pt+Math.sin(A*9+lt*2)*.03,yt+.22+Math.sin(A*11+lt)*.02,wt+Math.cos(A*8+lt*3)*.03,Bt*3.2)});let ot=yh(A);V.forEach(([lt,at,pt],yt)=>C.set(Y++,lt,at,pt,yt*3.1+5,ot*Mi(90+yt,A,.2),.3));for(let lt of[-1,1]){let[at,,pt]=Vn(8.2,_i+lt*8*ye,0);et(at,he+.95,pt,ot*.62*Mi(96+lt,A,.16))}Pt.uNB.value=O,C.commit(),F.update(A)}}}function a1(i,t,e,n,s){let r=[],o=[],a=[];s.forEach(([u,f],h)=>{for(let d=0;d<40;d++){let p=d/40*Je;r.push(t+Math.cos(p)*u,e+f,n+Math.sin(p)*u),a.push(h>6?.35:1,3,.3,0)}});for(let u=0;u<s.length-1;u++)for(let f=0;f<40;f++){let h=u*40+f,d=u*40+(f+1)%40;o.push(h,h+40,d+40,h,d+40,d)}let c=new Float32Array(r.length);ni(r,o,c),i.push(r,c,a,o)}var Jo=i=>new It().set(Math.cos(i),0,Math.sin(i),0,1,0,-Math.sin(i),0,Math.cos(i)),Vh=(i,t)=>{let e=(i-t)%Je;return e>Math.PI&&(e-=Je),e<-Math.PI&&(e+=Je),e};function l1(i,t,e,n,s){Te(i,t,{sides:e,mat:n,lump:.055,seed:s})}function c1(i,t,e,n,s){let r=new Ft().makeRotationFromEuler(new Ie(Math.PI/2+(t()-.5)*.3,t()*6.28,(t()-.5)*.3,"YXZ")),o=new G(0,1,0).applyMatrix4(r),a=[];for(let l=0;l<=9;l++){let c=l/9-.5;a.push([e[0]+o.x*s*c,e[1]+o.y*s*c,e[2]+o.z*s*c,n*(l===0||l===9?.04:l===1||l===8?.94:1)])}Te(i,a,{sides:22,mat:[1,t(),.45,.15],lump:.09,seed:t()*9})}function u1(i,t,e,n,s,r){let o=new G(...n).normalize().negate(),a=new G(0,1,0).cross(o).normalize(),l=new G().crossVectors(o,a),c=56,u=t()*90,f=.45+t()*.5,h=[],d=[],p=[],v=[[.1,.01],[.09,.055],[.004,.066],[0,.2],[0,s*.7],[.004,s-.045],[.018,s-.014],[.055,s],[r*.33,s*1.006],[r*.67,s*1.006],[r-.05,s],[r-.015,s-.016],[r,s-.05],[r,.01]];v.forEach(([g,_],T)=>{for(let M=0;M<c;M++){let w=M/c*Je,S=Math.cos(w),x=Math.sin(w),E=T>4&&T<8||T>9&&T<13?1:0,I=E*Math.max(0,ae(S*2.1+u,x*2.1,T>8?9:2)-.1)*.34,R=_*(1+.05*ae(S*1.2+u,x*1.2,g*1.4)-I),q=g-r/2+(T>1&&T<7?I*.16+.012*ae(S*_*9+u,x*_*9,4):0);h.push(e[0]+o.x*q+(a.x*S+l.x*x)*R,e[1]+o.y*q+(a.y*S+l.y*x)*R,e[2]+o.z*q+(a.z*S+l.z*x)*R),d.push(T<2?.15:1,f,.1+.22*(a.y*S+l.y*x>.5?1:0),.05)}});for(let g=0;g<v.length-1;g++)for(let _=0;_<c;_++){let T=g*c+_,M=g*c+(_+1)%c;p.push(T,M,M+c,T,M+c,T+c)}let m=new Float32Array(h.length);ni(h,p,m),i.push(h,m,d,p)}function h1(i,t){return new ge({glslVersion:Le,side:xe,uniforms:{...as("hall"),...gc(),uM:{value:i},uOff:t,uGlow:Pt.uGlow},vertexShader:"in vec3 aT,aNb; uniform vec3 uOff; out vec3 vW,vO,vT,vNb; out vec2 vUV; void main(){ vUV=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vO=w.xyz-uOff; vT=aT; vNb=aNb; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:De+os("hall")+Go+zr("hall")+`in vec3 vW,vO,vT,vNb; in vec2 vUV; out vec4 o0; uniform sampler2D uM; uniform float uGlow;
      void main(){ vec3 T=normalize(vT), B=vec3(0.,1.,0.), Nb=normalize(vNb); vec2 u=vUV/vec2(5.65,4.3); vec4 p=texture(uM,u);
        vec3 a=texture(uStN,vUV*.55).xyz, b=texture(uStN,vUV*1.9+.3).xyz; float n1=texture(uNoise,vUV*.16).r, n2=texture(uNoise,vUV*.47+.4).g, n3=texture(uNoise,vUV*1.9).r;
        float ck=texture(uStM,vUV*.27+.11).b; float fl=n1*.45+n2*.38+n3*.17-.10*exp(-dot((u-vec2(.5,.46))*vec2(1.,.8),(u-vec2(.5,.46))*vec2(1.,.8))*16.)-.012+.10*(1.-smoothstep(0.,.5,min(min(u.x,1.-u.x)*3.,min(u.y,1.-u.y)*3.)));
        float lost=smoothstep(.628,.640,fl), rim=smoothstep(.604,.628,fl)*(1.-lost);                                 // plaster that has fallen off
        vec3 pl=p.rgb*mix(.72,1.06,n3)*mix(.72,1.,smoothstep(.02,.20,ck)); pl=mix(pl,pl*vec3(.62,.55,.48),smoothstep(.52,.75,n2)*.55); pl=mix(pl,vec3(.60,.52,.40)*(.7+.5*n3),smoothstep(.55,.9,texture(uNoise,vUV*.9+.7).r)*.50);  // worn pigment
        pl=mix(pl,vec3(.74,.66,.52),rim*.7);
        Stone s=stone(vO,Nb,vec4(.8,.35,.15,.1),.7); vec3 n=normalize(Nb+(T*(a.x*2.-1.)+B*(a.y*2.-1.))*.42+(T*(b.x*2.-1.)+B*(b.y*2.-1.))*.30+T*rim*.35);
        Surf f; f.P=vW; f.N=normalize(mix(n,s.N,lost)); f.V=normalize(uCam-vW); f.alb=mix(pl,s.alb*.8,lost); f.tr=vec3(0.); f.r=mix(.62,s.r,lost); f.f0=.035; f.ao=mix(1.,.6,lost)*smoothstep(0.,.10,min(u.y,1.-u.y)+.03);
        vec3 c=shade(f,1.); float gd=p.a; c+=f.alb*vec3(1.,.72,.30)*uGlow*(1.-lost)*(.30+.9*gd)*exp(-dot(u-vec2(.5,.36),u-vec2(.5,.36))*5.);                                                    // light thrown back by the gold
        o0=vec4(hdr(c),1.); }`})}var Wi=i=>document.getElementById(i),ri=new URLSearchParams(location.search),Xr=Wi("stage"),Ac=ri.has("t"),Xh=i=>{Wi("msg").textContent=i},we;try{we=new jl({canvas:Wi("c"),antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:Ac})}catch(i){throw Xh("\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 WebGL 2\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4 \uC7A5\uBA74\uC744 \uC7AC\uC0DD\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4."),i}we.outputColorSpace=Ms;we.toneMapping=zn;we.autoClear=!1;we.info.autoReset=!1;we.setClearColor(0,1);we.setPixelRatio(1);we.debug.checkShaderErrors=ri.has("dbg");Wi("c").addEventListener("webglcontextlost",i=>{i.preventDefault(),we.setAnimationLoop(null),Xr.classList.remove("on"),Xh("\uADF8\uB798\uD53D \uC7A5\uCE58\uAC00 \uCD08\uAE30\uD654\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uD398\uC774\uC9C0\uB97C \uC0C8\uB85C\uACE0\uCE68\uD574 \uC8FC\uC138\uC694.")});var us=(i,t)=>new Promise((e,n)=>new _o().load(i,s=>{s.wrapS=s.wrapT=Fn,s.colorSpace=t?Qe:ti,s.anisotropy=4,e(s)},void 0,()=>n(new Error("\uD14D\uC2A4\uCC98\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: "+i)))),Gs=()=>new Promise(i=>setTimeout(i,0)),Gi=new Pi,yn=new fn(40,16/9,.05,60),si={},Wp=[],f1=new G,qp=new G,$e,$o,qr=[1920,1080],se={scale:1,msaa:4,steps:20},Vp=(i,t,e)=>f1.set(i,t,e).sub(yn.position).dot(qp),Gp=0;function Yh(i){Pt.uT.value=i,Os(i,si);let t=Ir(i),e=rc(t),n=ei(i);yn.position.set(si.x,si.y,-si.s),yn.up.set(Math.sin(si.roll),Math.cos(si.roll),0),yn.lookAt(si.lx,si.ly,-si.ls),yn.fov=e/ye,yn.updateProjectionMatrix(),yn.updateMatrixWorld(!0),yn.matrixWorldInverse.copy(yn.matrixWorld).invert(),yn.getWorldDirection(qp),Pt.uCam.value.copy(yn.position),Pt.uJ.value=1-Gt(4.6,5.6,i);for(let v of Wp)v.update(i,yn.position);let s=$e.c;s.uFog.value=.024,s.uDust.value=.0022*Gt(4,5,i)*qe(1,.66,Gt(6,7.5,i)*(1-Gt(11.4,12.6,i)))*qe(1,.24,Gt(15.2,16.6,i)),s.uHall.value=Gt(10.9,11.6,i)*qe(.3,1,Gt(12.4,13.3,i)),s.uShVol.value=qe(.03,.0036,Gt(14.6,16.3,i)),Pt.uHush.value=qe(1,.4,Gt(14.9,16.4,i)),s.uSteps.value=se.steps;let r=$o.treasure.normal,[o,a]=Uo(Ar,_i),l=Vp(r.x*.035,vn,-n-vi+r.z*.035),c=Vp(o,vn+.3,-n-a),u=Th(i,l,c,n-si.s,No+.2-si.s),f=Bo(t),h=Math.max(u.dist*1e3,f*2);Lh.value.set(f*f/(u.N*(h-f))/36*.5,u.dist,$e.h||1080);let d=$e.mFin.uniforms;d.uWhite.value=ri.has("nowhite")||Rc&&i<1?0:Eh(i),d.uExp.value=wh(i),d.uVig.value=.34+.34*Ah(i),d.uFr.value=Math.floor(i*24)%97;let p={scene:Gi,camera:yn,fovV:e,fmm:f,focus:u,shutter:0,rail:[i>7?-(n-.66):-1e3,n-Gp],S:n};return Gp=n,p}function fs(i,t=0){let e=Yh(i);return e.shutter=t,we.info.reset(),$e.render(e,null),we.info.render}function Ws(){let i=Math.min(innerWidth,innerHeight*16/9),t=Math.min(devicePixelRatio||1,2);Xr.style.width=i+"px",Xr.style.height=i*9/16+"px",Xr.style.fontSize=i/120+"px";let e=Math.max(320,Math.round(Math.min(i*t,se.cap||1920)/2)*2),n=Math.round(e*9/32)*2;qr=[e,n],(Wi("c").width!==e||Wi("c").height!==n)&&we.setSize(e,n,!1),Wh()}function Wh(){$e&&($e.resize(qr[0]*se.scale,qr[1]*se.scale,qr[0],qr[1],se.msaa),$e.mFin.uniforms.uSharp.value=.55*Math.min(1,Math.max(0,1-se.scale)*2.2))}function Ko(i){let t=we.getContext(),e=new Uint8Array(4),n=performance.now();for(let s=0;s<i;s++)fs(11.2+s*.017,1);return t.readPixels(0,0,1,1,t.RGBA,t.UNSIGNED_BYTE,e),(performance.now()-n)/i}function qh(i){se.scale=i,se.msaa=0,se.steps=10,$e.c.uAO.value=0,Ws()}function d1(){qh(.3),Ko(1);let i=Ko(1);return i>45?(qh(.5),se.soft=!0,se.ms=i,!0):(se.scale=1,se.msaa=4,se.steps=20,$e.c.uAO.value=1,Ws(),!1)}function p1(){let t=Ko(3);if(t<300&&(t=Math.min(Ko(5),Ko(5))),se.ms=t,t>12.2){let e=Math.sqrt(11.2/(t-1));e<.8&&(se.msaa=2,e*=1.07),e<.42&&(e*=1.15,qh(1)),se.scale=Math.max(.3,Math.min(1,e))}else{let e=11.2/Math.max(t-.5,.5);se.cap=Math.min(2560,Math.round(1920*Math.sqrt(Math.min(e*.8,4)))),se.cap<2e3&&(se.cap=1920)}Ws()}var Ei=0,Zr=0,Rc=!0,Yr=!1,Gr=1/60,Wr=0,Gh=0,Tc=0,Zh=60,Qo=0,m1=()=>{let i=we.getContext(),t=i.getExtension("EXT_disjoint_timer_query_webgl2"),e=null,n=null;return t?{ok:!0,begin(){if(n){i.getQueryParameter(n,i.QUERY_RESULT_AVAILABLE)&&(i.getParameter(t.GPU_DISJOINT_EXT)||(Qo=i.getQueryParameter(n,i.QUERY_RESULT)/1e6),i.deleteQuery(n),n=null);return}e=i.createQuery(),i.beginQuery(t.TIME_ELAPSED_EXT,e)},end(){e&&(i.endQuery(t.TIME_ELAPSED_EXT),n=e,e=null)}}:{ok:!1,begin(){},end(){}}},wc,Ec=0;function hs(i){let t=i-Zr;Zr=i,hs.t+=t,hs.ok=t>0&&t<24?hs.ok+1:0,fs(0,0),!(hs.ok<6&&hs.t<700&&!se.soft)&&(jo.T=0,Tc=i,we.setAnimationLoop(jo),Xr.classList.add("on"),setTimeout(()=>Wi("load")?.remove(),1600),document.body.dataset.playing="1")}hs.t=hs.ok=0;function jo(i){let t=Math.max(0,(i-Zr)/1e3);Zr=i;let e=Math.min(t,Gr>.08?.5:.1);Gr+=(Math.min(t,.5)-Gr)*.06,Yr||(Ei+=e);let n=Ei%uc;Ei>=uc&&Rc&&(Rc=!1);let s=n<jo.T;(s||Math.abs(n-jo.T)>.3)&&($e.haveprev=!1),jo.T=n,wc.begin(),fs(n,Yr?0:Math.min(1.6,1/48/Math.max(Gr,1/240))),wc.end(),Ec=Math.max(Ec,Qo),Ei>1.5&&Gr>1/50&&(!wc.ok||Qo>13)?Wr+=t:Wr=Math.max(0,Wr-t*2),Wr>1.2&&se.scale>.34&&!se.soft&&(se.scale=Math.max(.33,se.scale*(Gr>1/30?.72:.86)),se.scale<.7&&(se.msaa=Math.min(se.msaa,2)),Wr=-.5,Wh()),s&&!Yr&&(Qo>0&&Ec<8.5&&se.scale<1&&(se.scale=Math.min(1,se.scale*1.12),Wh()),Ec=0),Gh++,i-Tc>500&&(Zh=Gh*1e3/(i-Tc),Gh=0,Tc=i),Cc&&x1(n)}var Cc=ri.has("hud"),g1=[[0,"\uBC00\uB9BC"],[4,"\uD683\uBD88 \uBCF5\uB3C4"],[8,"\uB3CC\uB9AC \uC90C"],[12,"\uC6D0\uD615 \uD640"],[16,"\uBCF4\uBB3C"]];function Xp(i){let t=ei(i),e=Os(i,{});return 100*oh/(2*(t-e.s)*Math.tan(rc(Ir(i))/2))}function x1(i){let t=g1.filter(r=>i>=r[0]).pop()[1],e=Ir(i),n=Os(i,{}),s=Xp(i);Wi("hud").textContent=`${i.toFixed(2).padStart(5,"0")}\uCD08  ${t}
\uB80C\uC988 ${Bo(e).toFixed(0)}mm \xB7 \uC218\uD3C9 \uD654\uAC01 ${(e/ye).toFixed(1)}\xB0
\uCE74\uBA54\uB77C \uC88C\uC6B0 ${n.x.toFixed(2)} \xB7 \uB192\uC774 ${n.y.toFixed(2)} \xB7 \uC804\uC9C4 ${n.s.toFixed(2)}m
\uB3CC\uBB38 \uD06C\uAE30 ${i<12.2&&i>4?"\uD654\uBA74 \uB192\uC774\uC758 "+s.toFixed(1)+"%":"\u2014"}
${Zh.toFixed(0)}fps \xB7 ${$e.w}\xD7${$e.h}`}function Yp(i){Cc=i,Wi("hud").hidden=!i}addEventListener("keydown",i=>{if(i.ctrlKey||i.metaKey||i.altKey)return;let t=i.key.toLowerCase();if(t==="h")Yp(!Cc);else if(t===" ")Yr=!Yr,i.preventDefault();else if(t==="arrowright"||t==="arrowleft"){let e=(t==="arrowright"?1:-1)*(i.shiftKey?.041666666666666664:.5);Ei=Math.max(0,Ei+e),i.preventDefault()}else t==="r"?Ei=0:t==="f"&&(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())});addEventListener("resize",()=>{clearTimeout(Ws.t),Ws.t=setTimeout(Ws,120)});document.addEventListener("visibilitychange",()=>{Zr=performance.now(),Wr=0});async function v1(){let i="./assets/tex/",[t,e,n,s,r,o,a,l]=await Promise.all([us(i+"stone_a.webp",1),us(i+"stone_n.jpg"),us(i+"stone_mix.jpg"),us(i+"moss.webp",1),us(i+"bark.webp",1),us(i+"bark_n.jpg"),us(i+"ground.webp",1),us(i+"ground_n.jpg")]);Pt.uStA.value=t,Pt.uStN.value=e,Pt.uStM.value=n,Pt.uMoss.value=s,Pt.uNoise.value=up(),Pt.uGobo.value=vp(we),Pt.uShMask.value=_p(),await Gs();let c=Rp(we);Gi.add(c.group),await Gs();let u=Dp(we,{bark:r,barkN:o,ground:a,groundN:l},c.wallRel,c.doorRel);if(Gi.add(u.group),await Gs(),$o=kp(we,{bark:r,barkN:o}),Gi.add($o.group),Wp.push(c,u,$o),u.group.add(bp()),c.group.add(pc(Array.from({length:xi},(f,h)=>{let[d,p,v]=Dr(h);return[d,h===Tr?-50:p+.12,-v,xh[h],1]}),12,Pt.uClip)),c.set.add(Ep()),await Gs(),$e=new mc(we),ri.has("scale")&&(se.scale=+ri.get("scale")),ri.has("msaa")&&(se.msaa=+ri.get("msaa")),Ws(),Rc=!Ac,Gi.traverse(f=>{f.parent===Gi&&(f.visible=!0)}),await we.compileAsync(Gi,yn),u.bakeShadow(),await Gs(),Yh(17.4),$o.treasure.capture(Gi,ei(17.4)),await Gs(),!Ac){let f=async()=>{for(let h of[.5,2.6,4.4,6.5,9.5,11,11.7,12.6,13.2,14,15.4,17.3,19.2])fs(h-.02,1),fs(h,1),await Gs()};(ri.has("scale")||!d1())&&(await f(),ri.has("scale")||p1(),await f(),we.getContext().finish())}wc=m1()}var _1=async(i,t=12)=>{let e=we.getContext(),n=e.getExtension("EXT_disjoint_timer_query_webgl2");if(!n)return null;let s={},r=()=>new Promise(l=>setTimeout(l,4));for(let l=0;l<t;l++){let c=[],u=e.createQuery();e.beginQuery(n.TIME_ELAPSED_EXT,u);let f=Yh(i+l*.0167);f.shutter=1,f.mark=h=>{e.endQuery(n.TIME_ELAPSED_EXT),c.push([h,u]),u=e.createQuery(),e.beginQuery(n.TIME_ELAPSED_EXT,u)},$e.render(f,null),e.endQuery(n.TIME_ELAPSED_EXT);for(let[h,d]of c){let p=0;for(;!e.getQueryParameter(d,e.QUERY_RESULT_AVAILABLE)&&p++<2e3;)await r();let v=e.getQueryParameter(d,e.QUERY_RESULT)/1e6;l>2&&(s[h]||=[]).push(v),e.deleteQuery(d)}}let o={},a=0;for(let l in s){let c=s[l].sort((f,h)=>f-h),u=c[c.length>>1];o[l]=+u.toFixed(2),a+=u}return o.total=+a.toFixed(2),o};v1().then(()=>{window.__temple={perf:_1,q:se,TL:Bs,L:Di,U:Pt,post:$e,scene:Gi,cam:yn,doorPct:Xp,state:()=>({T:Ei%20,clock:Ei,fps:Zh,gpu:Qo,scale:se.scale,msaa:se.msaa,w:$e.w,h:$e.h,out:qr,ms:se.ms}),play(i){Ei=i,Yr=!1},seek(i,t=0,e=1.25){$e.haveprev=!1,t&&fs(i-t,0);let n=fs(i,t?e:0);return we.getContext().finish(),{calls:n.calls,tris:n.triangles}}},Cc&&Yp(!0),Ac?(fs(+ri.get("t")),Xr.classList.add("on","still")):(Zr=performance.now(),we.setAnimationLoop(hs)),document.body.dataset.ready="1"}).catch(i=>{console.error(i),Xh(i.message||"\uC7A5\uBA74\uC744 \uC900\uBE44\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.")});
